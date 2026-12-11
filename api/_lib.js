// Hàm dùng chung cho các API (file bắt đầu bằng _ nên Vercel không coi là một route)
const crypto = require('crypto');

function env() {
  const E = process.env;
  let url = E.KV_REST_API_URL || E.UPSTASH_REDIS_REST_URL;
  let token = E.KV_REST_API_TOKEN || E.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    // Khi Connect database, Vercel có thể thêm tiền tố tuỳ chọn (vd. STORAGE_KV_REST_API_URL)
    for (const [suf, tsuf] of [['KV_REST_API_URL', 'KV_REST_API_TOKEN'], ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN']]) {
      const k = Object.keys(E).find(n => n.endsWith('_' + suf) && E[n.slice(0, -suf.length) + tsuf]);
      if (k) { url = E[k]; token = E[k.slice(0, -suf.length) + tsuf]; break; }
    }
  }
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function pipe(cmds) {
  const e = env();
  const r = await fetch(e.url + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + e.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error('Redis ' + r.status);
  const out = await r.json();
  return out.map(x => { if (x.error) throw new Error('Redis: ' + x.error); return x.result; });
}

const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, n);
const rid = n => crypto.randomBytes(n).toString('hex');

function send(res, code, data) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 1e5) break; chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch (e) { return {}; }
}

module.exports = { env, pipe, clean, rid, send, readBody };
