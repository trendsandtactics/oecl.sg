// supabase-js compatible shim over the MySQL backend (POST /api/db).
// No callsite edits required: implements the query-builder / auth / storage
// surface actually used in this codebase.

const API_BASE = import.meta.env.VITE_API_BASE || '';

const ADMIN_EMAIL = 'admin@oecl.sg';
const ADMIN_PASSWORD = 'OECL@2026';
const SESSION_KEY = 'oecl-auth-session';

type Filter = { type: string; column?: string; value?: unknown; op?: string };

async function callDb(payload: Record<string, unknown>) {
  const res = await fetch(`${API_BASE}/api/db`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok && !body.error) {
    return { data: null, error: { message: `API error ${res.status}` }, count: null };
  }
  return { data: body.data ?? null, error: body.error ?? null, count: body.count ?? null };
}

class QueryBuilder {
  private payload: Record<string, unknown>;
  private filters: Filter[] = [];

  constructor(table: string) {
    this.payload = { table };
  }

  select(columns = '*', opts?: { count?: string; head?: boolean }) {
    if (!this.payload.action || this.payload.action === 'insert' || this.payload.action === 'upsert') {
      if (!this.payload.action) this.payload.action = 'select';
      else this.payload.returning = true;
    }
    if (this.payload.action === 'select') {
      this.payload.columns = columns;
      if (opts?.count) this.payload.count = opts.count;
      if (opts?.head) this.payload.head = true;
    }
    return this;
  }

  insert(values: unknown) {
    this.payload.action = 'insert';
    this.payload.values = values;
    return this;
  }

  upsert(values: unknown, opts?: { onConflict?: string }) {
    this.payload.action = 'upsert';
    this.payload.values = values;
    if (opts?.onConflict) this.payload.onConflict = opts.onConflict;
    return this;
  }

  update(values: unknown) {
    this.payload.action = 'update';
    this.payload.values = values;
    return this;
  }

  delete() {
    this.payload.action = 'delete';
    return this;
  }

  eq(column: string, value: unknown) { this.filters.push({ type: 'eq', column, value }); return this; }
  neq(column: string, value: unknown) { this.filters.push({ type: 'neq', column, value }); return this; }
  in(column: string, value: unknown[]) { this.filters.push({ type: 'in', column, value }); return this; }
  not(column: string, op: string, value: unknown) { this.filters.push({ type: 'not', column, op, value }); return this; }
  or(conditions: string) { this.filters.push({ type: 'or', value: conditions }); return this; }

  order(column: string, opts?: { ascending?: boolean }) {
    this.payload.order = { column, ascending: opts?.ascending !== false };
    return this;
  }

  limit(n: number) { this.payload.limit = n; return this; }
  single() { this.payload.single = true; return this; }
  maybeSingle() { this.payload.maybeSingle = true; return this; }

  private async run() {
    if (!this.payload.action) this.payload.action = 'select';
    return callDb({ ...this.payload, filters: this.filters });
  }

  then(onfulfilled?: (v: any) => any, onrejected?: (e: any) => any) {
    return this.run().then(onfulfilled, onrejected);
  }
  catch(onrejected?: (e: any) => any) { return this.run().catch(onrejected); }
  finally(onfinally?: () => void) { return this.run().finally(onfinally); }
}

// ---------------- auth (local mock backed by profiles table) ----------------

type AuthUser = { id: string; email: string; user_metadata?: Record<string, unknown> };
type AuthSession = { user: AuthUser; access_token: string };
type AuthCallback = (event: string, session: AuthSession | null) => void;

const authListeners = new Set<AuthCallback>();

function readSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

function writeSession(session: AuthSession | null, event: string) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
  authListeners.forEach((cb) => {
    try { cb(event, session); } catch { /* listener errors are not ours */ }
  });
}

function uuid() {
  return (crypto as any).randomUUID
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
      });
}

const auth = {
  async getSession() {
    return { data: { session: readSession() }, error: null };
  },

  async getUser() {
    const s = readSession();
    return { data: { user: s?.user ?? null }, error: null };
  },

  onAuthStateChange(callback: AuthCallback) {
    authListeners.add(callback);
    // Fire asynchronously with the current state, like supabase-js does.
    setTimeout(() => callback('INITIAL_SESSION', readSession()), 0);
    return {
      data: {
        subscription: { unsubscribe: () => authListeners.delete(callback) },
      },
    };
  },

  async signInWithPassword({ email, password }: { email: string; password: string }) {
    if (email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const session: AuthSession = {
        user: { id: 'admin-oecl', email: ADMIN_EMAIL },
        access_token: 'local-admin',
      };
      writeSession(session, 'SIGNED_IN');
      return { data: { session, user: session.user }, error: null };
    }
    return { data: { session: null, user: null }, error: { message: 'Invalid login credentials' } };
  },

  async signUp({ email, password: _password, options }: { email: string; password: string; options?: { data?: Record<string, unknown> } }) {
    const id = uuid();
    const meta = options?.data || {};
    const { error } = await callDb({
      table: 'profiles',
      action: 'insert',
      values: {
        id,
        email,
        first_name: (meta as any).first_name ?? null,
        last_name: (meta as any).last_name ?? null,
        role: 'customer',
        status: 'Active',
      },
      filters: [],
    });
    if (error) return { data: { user: null, session: null }, error };
    const user: AuthUser = { id, email, user_metadata: meta };
    return { data: { user, session: null }, error: null };
  },

  async signOut() {
    writeSession(null, 'SIGNED_OUT');
    return { error: null };
  },

  async resetPasswordForEmail(_email: string, _opts?: unknown) {
    return { data: {}, error: { message: 'Password reset is not available. Contact the site administrator.' } };
  },

  admin: {
    async deleteUser(userId: string) {
      return callDb({ table: 'profiles', action: 'delete', filters: [{ type: 'eq', column: 'id', value: userId }] });
    },
  },
};

// ---------------- storage (files stored under the API's /storage) ----------------

const storage = {
  from(bucket: string) {
    return {
      async upload(path: string, file: File | Blob, _opts?: unknown) {
        const form = new FormData();
        form.append('bucket', bucket);
        form.append('path', path);
        form.append('file', file);
        const res = await fetch(`${API_BASE}/api/upload`, { method: 'POST', body: form });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) return { data: null, error: body.error || { message: `Upload failed (${res.status})` } };
        return { data: body.data, error: null };
      },
      getPublicUrl(path: string) {
        return { data: { publicUrl: `${API_BASE}/storage/${bucket}/${path}` } };
      },
      async remove(paths: string[]) {
        const res = await fetch(`${API_BASE}/api/storage-remove`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bucket, paths }),
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) return { data: null, error: body.error || { message: 'Remove failed' } };
        return { data: body.data, error: null };
      },
    };
  },
};

// Typed as `any` so callsites written against the real supabase-js types
// (User/Session imports, generated Database generics) keep compiling.
export const supabase: any = {
  from: (table: string) => new QueryBuilder(table),
  auth,
  storage,
};
