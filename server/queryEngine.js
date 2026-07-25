// Generic whitelisted query engine backing the supabase-js shim.
// Accepts one JSON payload per request:
// { table, action, columns, values, filters:[{type,column,value,op}], order:{column,ascending},
//   limit, single, maybeSingle, count, head, onConflict }
const crypto = require('crypto');
const pool = require('./db');

const TABLES = {
  articles: { pk: 'uuid', json: ['tags'] },
  gallery: { pk: 'uuid', json: [] },
  page_seo: { pk: 'uuid', json: ['keywords'] },
  payments: { pk: 'uuid', json: [] },
  profiles: { pk: 'uuid', json: [] },
  shipments: { pk: 'uuid', json: [] },
  about_content: { pk: 'auto', json: ['features'] },
  about_page_content: { pk: 'auto', json: [] },
  services: { pk: 'uuid', json: [] },
  service_page_content: { pk: 'auto', json: [] },
  contact_page_content: { pk: 'auto', json: ['recipient_emails'] },
  contact_form_settings: { pk: 'auto', json: [] },
  office_locations: { pk: 'uuid', json: [] },
  office_locations_global: { pk: 'uuid', json: [] },
  hero_slides: { pk: 'uuid', json: [] },
  portal_links: { pk: 'auto', json: [] },
  header_content: { pk: 'auto', json: [] },
  homepage_about: { pk: 'auto', json: [] },
  homepage_stats: { pk: 'uuid', json: [] },
  homepage_features: { pk: 'uuid', json: [] },
  homepage_workflow: { pk: 'uuid', json: [] },
  homepage_global_presence: { pk: 'auto', json: [] },
  certification_content: { pk: 'auto', json: [] },
  footer_content: { pk: 'auto', json: [] },
  countries: { pk: 'uuid', json: [] },
  testimonials: { pk: 'uuid', json: [] },
  projects: { pk: 'uuid', json: [] },
};

const IDENT = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

function q(ident) {
  if (!IDENT.test(ident)) throw new Error(`Invalid identifier: ${ident}`);
  return '`' + ident + '`';
}

function normalizeValue(table, column, value) {
  const meta = TABLES[table];
  if (value === undefined) return null;
  if (meta.json.includes(column) && value !== null && typeof value !== 'string') {
    return JSON.stringify(value);
  }
  if (typeof value === 'boolean') return value ? 1 : 0;
  // MySQL rejects ISO-8601 'T'/'Z' datetimes — normalize.
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) {
    const d = new Date(value);
    if (!isNaN(d)) return d.toISOString().slice(0, 19).replace('T', ' ');
  }
  return value;
}

function rowOut(table, row) {
  if (!row) return row;
  const meta = TABLES[table];
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    if (v instanceof Date) {
      out[k] = v.toISOString();
    } else if (meta.json.includes(k) && typeof v === 'string') {
      try { out[k] = JSON.parse(v); } catch { out[k] = v; }
    } else {
      out[k] = v;
    }
  }
  return out;
}

// Parse a PostgREST or() string: "label.is.null,label.neq.private"
function buildOrClause(orStr, params) {
  const parts = String(orStr).split(',').map((cond) => {
    const m = cond.trim().match(/^([a-zA-Z_][a-zA-Z0-9_]*)\.(eq|neq|is|gt|gte|lt|lte|like|ilike)\.(.*)$/);
    if (!m) throw new Error(`Unsupported or() condition: ${cond}`);
    const [, col, op, raw] = m;
    if (op === 'is') {
      if (raw === 'null') return `${q(col)} IS NULL`;
      if (raw === 'true') return `${q(col)} = 1`;
      if (raw === 'false') return `${q(col)} = 0`;
      throw new Error(`Unsupported is value: ${raw}`);
    }
    const sqlOp = { eq: '=', neq: '<>', gt: '>', gte: '>=', lt: '<', lte: '<=', like: 'LIKE', ilike: 'LIKE' }[op];
    params.push(raw);
    return `${q(col)} ${sqlOp} ?`;
  });
  return `(${parts.join(' OR ')})`;
}

function buildWhere(table, filters, params) {
  if (!filters || !filters.length) return '';
  const clauses = filters.map((f) => {
    switch (f.type) {
      case 'eq':
        if (f.value === null) return `${q(f.column)} IS NULL`;
        params.push(normalizeValue(table, f.column, f.value));
        return `${q(f.column)} = ?`;
      case 'neq':
        params.push(normalizeValue(table, f.column, f.value));
        return `${q(f.column)} <> ?`;
      case 'in': {
        const vals = Array.isArray(f.value) ? f.value : [];
        if (!vals.length) return '1=0';
        vals.forEach((v) => params.push(normalizeValue(table, f.column, v)));
        return `${q(f.column)} IN (${vals.map(() => '?').join(',')})`;
      }
      case 'not': {
        // .not(column, op, value)
        const op = { eq: '=', neq: '<>', gt: '>', gte: '>=', lt: '<', lte: '<=' }[f.op || 'eq'];
        if (!op) throw new Error(`Unsupported not() op: ${f.op}`);
        if (f.value === null) return `${q(f.column)} IS NOT NULL`;
        params.push(normalizeValue(table, f.column, f.value));
        return `NOT (${q(f.column)} ${op} ?)`;
      }
      case 'or':
        return buildOrClause(f.value, params);
      default:
        throw new Error(`Unsupported filter type: ${f.type}`);
    }
  });
  return ' WHERE ' + clauses.join(' AND ');
}

// Parse select columns; supports "*", "a, b", and one embedded
// relation "profiles:user_id(email, first_name)" (PostgREST embed).
function parseColumns(columnsStr) {
  const result = { cols: [], embed: null, star: false };
  if (!columnsStr || columnsStr.trim() === '*') {
    result.star = true;
    return result;
  }
  let s = columnsStr.replace(/\s+/g, ' ');
  const embedMatch = s.match(/([a-zA-Z_][a-zA-Z0-9_]*):([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)/);
  if (embedMatch) {
    result.embed = {
      table: embedMatch[1],
      fk: embedMatch[2],
      fields: embedMatch[3].split(',').map((x) => x.trim()).filter(Boolean),
    };
    s = s.replace(embedMatch[0], '');
  }
  result.cols = s.split(',').map((x) => x.trim()).filter(Boolean);
  if (!result.cols.length && !result.embed) result.star = true;
  return result;
}

async function execute(payload) {
  const { table, action } = payload || {};
  if (!TABLES[table]) throw new Error(`Table not allowed: ${table}`);
  const meta = TABLES[table];

  if (action === 'select') {
    const params = [];
    const parsed = parseColumns(payload.columns);

    if (payload.count === 'exact' && payload.head) {
      let sql = `SELECT COUNT(*) AS cnt FROM ${q(table)}`;
      sql += buildWhere(table, payload.filters, params);
      const [rows] = await pool.query(sql, params);
      return { data: null, count: rows[0].cnt };
    }

    let selectList;
    if (parsed.star) selectList = 't.*';
    else selectList = parsed.cols.map((c) => `t.${q(c)}`).join(', ') || 't.*';

    let joinSql = '';
    if (parsed.embed) {
      const e = parsed.embed;
      if (!TABLES[e.table]) throw new Error(`Embed table not allowed: ${e.table}`);
      joinSql = ` LEFT JOIN ${q(e.table)} e ON e.${q('id')} = t.${q(e.fk)}`;
      const embedCols = e.fields.length ? e.fields : ['id'];
      selectList += ', ' + embedCols.map((c) => `e.${q(c)} AS ${'`__embed_' + c + '`'}`).join(', ');
    }

    let sql = `SELECT ${selectList} FROM ${q(table)} t${joinSql}`;
    const whereParams = [];
    const where = buildWhere(table, payload.filters, whereParams);
    // Qualify bare columns in WHERE with t. to avoid ambiguity after join
    sql += where.replace(/`([a-zA-Z_][a-zA-Z0-9_]*)`/g, 't.`$1`');
    params.push(...whereParams);

    if (payload.order && payload.order.column) {
      sql += ` ORDER BY t.${q(payload.order.column)} ${payload.order.ascending === false ? 'DESC' : 'ASC'}`;
    }
    if (payload.limit) sql += ` LIMIT ${Number(payload.limit)}`;
    else if (payload.single || payload.maybeSingle) sql += ' LIMIT 2';

    const [rows] = await pool.query(sql, params);
    let data = rows.map((r) => {
      if (!parsed.embed) return rowOut(table, r);
      const base = {};
      const embedObj = {};
      let embedHas = false;
      for (const [k, v] of Object.entries(r)) {
        if (k.startsWith('__embed_')) {
          embedObj[k.slice(8)] = v instanceof Date ? v.toISOString() : v;
          if (v !== null) embedHas = true;
        } else {
          base[k] = v;
        }
      }
      const out = rowOut(table, base);
      out[parsed.embed.table] = embedHas ? embedObj : null;
      return out;
    });

    if (payload.single || payload.maybeSingle) {
      if (data.length === 0) {
        if (payload.maybeSingle) return { data: null };
        return { error: { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned' } };
      }
      return { data: data[0] };
    }
    return { data };
  }

  if (action === 'insert' || action === 'upsert') {
    const rows = Array.isArray(payload.values) ? payload.values : [payload.values];
    const inserted = [];
    for (const row of rows) {
      const r = { ...row };
      if (meta.pk === 'uuid' && (r.id === undefined || r.id === null || r.id === '')) {
        r.id = crypto.randomUUID();
      }
      const cols = Object.keys(r).filter((k) => r[k] !== undefined);
      const vals = cols.map((c) => normalizeValue(table, c, r[c]));
      let sql = `INSERT INTO ${q(table)} (${cols.map(q).join(',')}) VALUES (${cols.map(() => '?').join(',')})`;
      const params = [...vals];
      if (action === 'upsert') {
        const updatable = cols.filter((c) => c !== 'id' && c !== (payload.onConflict || ''));
        const updates = updatable.length
          ? updatable.map((c) => `${q(c)} = VALUES(${q(c)})`).join(', ')
          : `${q(cols[0])} = VALUES(${q(cols[0])})`;
        sql += ` ON DUPLICATE KEY UPDATE ${updates}`;
      }
      await pool.query(sql, params);
      inserted.push(r);
    }
    if (payload.returning) {
      return { data: Array.isArray(payload.values) ? inserted : inserted };
    }
    return { data: inserted };
  }

  if (action === 'update') {
    const r = { ...payload.values };
    delete r.id;
    const cols = Object.keys(r).filter((k) => r[k] !== undefined);
    if (!cols.length) return { data: [] };
    const params = cols.map((c) => normalizeValue(table, c, r[c]));
    let sql = `UPDATE ${q(table)} SET ${cols.map((c) => `${q(c)} = ?`).join(', ')}`;
    const whereParams = [];
    const where = buildWhere(table, payload.filters, whereParams);
    if (!where) throw new Error('update requires at least one filter');
    sql += where;
    params.push(...whereParams);
    await pool.query(sql, params);
    return { data: [] };
  }

  if (action === 'delete') {
    const params = [];
    const where = buildWhere(table, payload.filters, params);
    if (!where) throw new Error('delete requires at least one filter');
    await pool.query(`DELETE FROM ${q(table)}${where}`, params);
    return { data: [] };
  }

  throw new Error(`Unsupported action: ${action}`);
}

module.exports = { execute, TABLES };
