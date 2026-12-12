// Máy chủ chạy thử trên máy cá nhân, KHÔNG cần Upstash:  node dev/server.js
// Mở http://localhost:3000/host.html (chủ phòng) và http://localhost:3000/?room=MÃ (người chơi).
// Redis được giả lập trong bộ nhớ (mất khi tắt). Khi deploy lên Vercel thì dùng Upstash thật.
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const PORT = +process.env.PORT || 3000, RPORT = PORT + 1;

// --- Redis REST giả lập (chỉ các lệnh API dùng) ---
const db = new Map();
const hash = k => { if (!db.has(k)) db.set(k, new Map()); return db.get(k); };
function run([cmd, key, ...a]) {
  cmd = String(cmd).toUpperCase();
  const h = db.get(key);
  switch (cmd) {
    case 'HGETALL': return h ? [...h].flat() : [];
    case 'HGET': return h && h.has(String(a[0])) ? h.get(String(a[0])) : null;
    case 'HLEN': return h ? h.size : 0;
    case 'HSET': { const m = hash(key); let n = 0; for (let i = 0; i < a.length; i += 2) { if (!m.has(String(a[i]))) n++; m.set(String(a[i]), String(a[i + 1])); } return n; }
    case 'HSETNX': { const m = hash(key); if (m.has(String(a[0]))) return 0; m.set(String(a[0]), String(a[1])); return 1; }
    case 'GET': { const v = db.get(key); return v == null ? null : v; }
    case 'INCR': { const v = (+db.get(key) || 0) + 1; db.set(key, String(v)); return v; }
    case 'EXPIRE': return db.has(key) ? 1 : 0;
    case 'DEL': return db.delete(key) ? 1 : 0;
  }
  throw new Error('ERR unknown command ' + cmd);
}
// DEV_LAG=200 node dev/server.js : mỗi lệnh Redis trễ ngẫu nhiên 0..200 ms (để thử tranh chấp khi nhiều người gửi điểm cùng lúc)
const LAG = +process.env.DEV_LAG || 0;
http.createServer((req, res) => {
  let b = ''; req.on('data', c => b += c); req.on('end', async () => {
    if (LAG) await new Promise(r => setTimeout(r, Math.random() * LAG));
    const body = JSON.parse(b || '[]');
    const out = req.url === '/pipeline' ? body.map(c => { try { return { result: run(c) }; } catch (e) { return { error: e.message }; } }) : (() => { try { return { result: run(body) }; } catch (e) { return { error: e.message }; } })();
    res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(out));
  });
}).listen(RPORT, '127.0.0.1');
process.env.KV_REST_API_URL = 'http://127.0.0.1:' + RPORT;
process.env.KV_REST_API_TOKEN = 'dev';

// --- Web + API ---
const api = require('../api/room.js'), adminApi = require('../api/admin.js');
if (!process.env.ADMIN_KEY) process.env.ADMIN_KEY = 'admin';  // khoá admin khi chạy thử trên máy
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/api/room') return api(req, res);
  if (u.pathname === '/api/admin') return adminApi(req, res);
  let p = decodeURIComponent(u.pathname);
  if (p === '/') p = '/index.html';
  if (p === '/host') p = '/host.html';
  const f = path.join(ROOT, path.normalize(p));
  if (!f.startsWith(ROOT) || /[\\/](\.|node_modules|dev|api)/.test(p) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.statusCode = 404; return res.end('Not found'); }
  res.setHeader('Content-Type', TYPES[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(res);
}).listen(PORT, () => console.log(`Chủ phòng: http://localhost:${PORT}/host.html\nChơi một mình: http://localhost:${PORT}/\nAdmin: http://localhost:${PORT}/?admin (khoá: ${process.env.ADMIN_KEY === 'admin' ? 'admin' : 'theo ADMIN_KEY'})`));
