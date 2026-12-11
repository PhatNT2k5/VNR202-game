// Kiểm tra khoá chế độ quản trị (admin mode).
// Khoá đặt ở biến môi trường ADMIN_KEY trên Vercel, không nằm trong mã nguồn hay trình duyệt người chơi.
// POST /api/admin {key} -> {ok:true} hoặc 403. Sai quá 8 lần trong 15 phút từ một địa chỉ IP thì bị khoá tạm.
const crypto = require('crypto');
const { env, pipe, send, readBody } = require('./_lib');

const MAX_FAIL = 8, WINDOW = 900;
const h = s => crypto.createHash('sha256').update(String(s)).digest();

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Phương thức không hỗ trợ.' });
  const want = process.env.ADMIN_KEY;
  if (!want) return send(res, 503, { error: 'Chưa đặt biến môi trường ADMIN_KEY trên Vercel. Xem README.' });
  const b = await readBody(req);
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'x').split(',')[0].trim().slice(0, 64);
  const fk = 'admin:fail:' + ip;
  const useRedis = !!env();
  try {
    if (useRedis) {
      const [n] = await pipe([['GET', fk]]);
      if (+n >= MAX_FAIL) return send(res, 429, { error: 'Nhập sai quá nhiều lần. Thử lại sau 15 phút.' });
    }
    const ok = typeof b.key === 'string' && b.key.length > 0 && crypto.timingSafeEqual(h(b.key), h(want));
    if (!ok) {
      if (useRedis) await pipe([['INCR', fk], ['EXPIRE', fk, WINDOW]]);
      await new Promise(r => setTimeout(r, 400));
      return send(res, 403, { error: 'Sai khoá quản trị.' });
    }
    return send(res, 200, { ok: true });
  } catch (e) {
    return send(res, 500, { error: 'Lỗi máy chủ: ' + (e && e.message || e) });
  }
};
