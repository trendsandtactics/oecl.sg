const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const multer = require('multer');
const pool = require('./db');
const { execute } = require('./queryEngine');

const app = express();

const allowedOrigins = (process.env.CORS_ORIGINS || 'https://oecl.sg,https://www.oecl.sg,http://localhost:8097')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // Same-origin/non-browser requests (curl, health checks) send no Origin header.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
}));
app.use(express.json({ limit: '10mb' }));

const UPLOADS_DIR = path.join(__dirname, 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// --- health ---
app.get('/api/health', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 AS ok');
    res.json({ ok: rows[0].ok === 1, db: process.env.DB_NAME });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// --- generic query endpoint used by the supabase-js shim ---
app.post('/api/db', async (req, res) => {
  try {
    const result = await execute(req.body);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: { message: err.message } });
  }
});

// --- storage: uploads land in server/uploads/<bucket>/<path> ---
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

function safeRelPath(p) {
  const norm = path.posix.normalize(String(p).replace(/\\/g, '/')).replace(/^\/+/, '');
  if (norm.startsWith('..')) throw new Error('Invalid path');
  return norm;
}

app.post('/api/upload', upload.single('file'), (req, res) => {
  try {
    const bucket = safeRelPath(req.body.bucket || 'default');
    const relPath = safeRelPath(req.body.path || req.file.originalname);
    const dest = path.join(UPLOADS_DIR, bucket, relPath);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, req.file.buffer);
    res.json({ data: { path: relPath, fullPath: `${bucket}/${relPath}` } });
  } catch (err) {
    res.status(400).json({ error: { message: err.message } });
  }
});

app.post('/api/storage-remove', (req, res) => {
  try {
    const bucket = safeRelPath(req.body.bucket || 'default');
    const paths = Array.isArray(req.body.paths) ? req.body.paths : [];
    for (const p of paths) {
      const f = path.join(UPLOADS_DIR, bucket, safeRelPath(p));
      if (fs.existsSync(f)) fs.unlinkSync(f);
    }
    res.json({ data: paths });
  } catch (err) {
    res.status(400).json({ error: { message: err.message } });
  }
});

app.use('/storage', express.static(UPLOADS_DIR));

// Hostinger's Node.js App hosting (Passenger) assigns the port via process.env.PORT.
const port = Number(process.env.PORT || process.env.API_PORT || 3008);
const server = app.listen(port, () => {
  console.log(`OECL API listening on http://localhost:${port} (db ${process.env.DB_NAME})`);
});
// Exit cleanly if another instance already owns the port (e.g. started separately).
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`Port ${port} already in use — assuming an OECL API is already running.`);
    process.exit(0);
  }
  throw err;
});
