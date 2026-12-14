// API phòng chơi kiểu Kahoot cho "Về Dinh Độc Lập".
// Chạy dạng Vercel Function (Node.js), lưu trạng thái trong Upstash Redis qua REST API.
// Biến môi trường (Vercel tự thêm khi kết nối Upstash Redis từ Marketplace):
//   KV_REST_API_URL + KV_REST_API_TOKEN   hoặc   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
//
// GET  /api/room?code=123456[&lb=1][&me=MSSV][&key=hostKey]
// POST /api/room  {action:'create', minutes}                       -> {code, key}
//                 {action:'start'|'end', code, key}
//                 {action:'join', code, name, sid, tk?}            -> {sid, tk, resume?}
//                 {action:'score', code, sid, tk, score, si, sb, cb, done, q}   (cb = hệ số combo 1..3; q = số thứ tự lần gửi, tăng dần)

const crypto = require('crypto');
const { env, pipe, clean, rid, send, readBody } = require('./_lib');

const TTL = 6 * 3600;          // phòng tự xoá sau 6 giờ
const MAX_PLAYERS = 300;
const MAX_SCORE = 20000;
const GRACE = 6000;            // nhận điểm trễ tối đa 6 giây sau khi hết giờ hoặc chủ phòng bấm kết thúc sớm (mạng chậm)

const obj = a => { const o = {}; if (Array.isArray(a)) for (let i = 0; i + 1 < a.length; i += 2) o[a[i]] = a[i + 1]; else if (a) Object.assign(o, a); return o; };
const K = c => 'room:' + c, P = c => 'room:' + c + ':p';
const normSid = s => clean(s, 20).toUpperCase().replace(/\s+/g, '');

// Trạng thái thật của phòng (tự chuyển sang "ended" khi quá giờ)
function view(room, now) {
  let state = room.state || 'lobby';
  const endsAt = +room.endsAt || 0;
  if (state === 'playing' && endsAt && now > endsAt) state = 'ended';
  return { state, minutes: +room.minutes || 10, startAt: +room.startAt || 0, endsAt, now };
}

function board(pmap) {
  return Object.values(pmap).map(v => { try { return JSON.parse(v); } catch (e) { return null; } })
    .filter(Boolean)
    .sort((a, b) => b.s - a.s || (a.t || 0) - (b.t || 0) || (a.sid < b.sid ? -1 : a.sid > b.sid ? 1 : 0));  // bằng điểm: ai đạt trước xếp trên; cuối cùng theo MSSV để thứ tự không nhảy qua lại
}

module.exports = async function handler(req, res) {
  if (!env()) return send(res, 503, { error: 'Máy chủ chưa được kết nối Upstash Redis. Xem hướng dẫn trong README.md của repo.' });
  try {
    const now = Date.now();
    const url = new URL(req.url, 'http://x');

    if (req.method === 'GET') {
      const code = clean(url.searchParams.get('code'), 6);
      if (!/^\d{6}$/.test(code)) return send(res, 400, { error: 'Mã phòng phải gồm 6 chữ số.' });
      const lb = url.searchParams.get('lb') === '1';
      const key = url.searchParams.get('key') || '';
      const me = normSid(url.searchParams.get('me'));
      const r = await pipe([['HGETALL', K(code)], lb ? ['HGETALL', P(code)] : ['HLEN', P(code)]]);
      const room = obj(r[0]);
      if (!room.key) return send(res, 404, { error: 'Không tìm thấy phòng ' + code + '. Phòng có thể đã hết hạn.' });
      const v = view(room, now);
      if (!lb) return send(res, 200, { ...v, count: +r[1] || 0 });
      const all = board(obj(r[1]));
      const isHost = key && key === room.key;
      const out = { ...v, count: all.length };
      if (isHost) out.players = all.map(p => ({ n: p.n, sid: p.sid, s: p.s, si: p.si, cb: p.cb || 1, d: p.d ? 1 : 0, t: p.t || 0 }));
      else out.top = all.slice(0, 10).map(p => ({ n: p.n, s: p.s, me: me && p.sid === me ? 1 : 0 }));
      if (me) { const i = all.findIndex(p => p.sid === me); out.rank = i < 0 ? 0 : i + 1; }
      return send(res, 200, out);
    }

    if (req.method !== 'POST') return send(res, 405, { error: 'Phương thức không hỗ trợ.' });
    const b = await readBody(req);
    const action = b.action;

    if (action === 'create') {
      const minutes = Math.max(1, Math.min(10, Math.round(+b.minutes || 10)));
      const key = rid(12);
      for (let i = 0; i < 8; i++) {
        const code = String(crypto.randomInt(100000, 1000000));
        const [ok] = await pipe([['HSETNX', K(code), 'key', key]]);
        if (ok === 1) {
          await pipe([['HSET', K(code), 'state', 'lobby', 'minutes', minutes, 'created', now], ['EXPIRE', K(code), TTL]]);
          return send(res, 200, { code, key, state: 'lobby', minutes, now });
        }
      }
      return send(res, 500, { error: 'Không tạo được mã phòng, thử lại.' });
    }

    const code = clean(b.code, 6);
    if (!/^\d{6}$/.test(code)) return send(res, 400, { error: 'Mã phòng phải gồm 6 chữ số.' });

    if (action === 'start' || action === 'end') {
      const [r0] = await pipe([['HGETALL', K(code)]]);
      const room = obj(r0);
      if (!room.key) return send(res, 404, { error: 'Không tìm thấy phòng.' });
      if (b.key !== room.key) return send(res, 403, { error: 'Bạn không phải chủ phòng này.' });
      if (action === 'start') {
        if (room.state !== 'lobby') return send(res, 200, view(room, now));
        if (b.minutes) room.minutes = Math.max(1, Math.min(10, Math.round(+b.minutes)));
        room.minutes = +room.minutes || 10;
        const endsAt = now + room.minutes * 60000;
        await pipe([['HSET', K(code), 'state', 'playing', 'startAt', now, 'endsAt', endsAt, 'minutes', room.minutes], ['EXPIRE', K(code), TTL], ['EXPIRE', P(code), TTL]]);
        return send(res, 200, { state: 'playing', minutes: +room.minutes, startAt: now, endsAt, now });
      }
      await pipe([['HSET', K(code), 'state', 'ended', 'endsAt', Math.min(+room.endsAt || now, now)]]);
      return send(res, 200, { state: 'ended', endsAt: now, now });
    }

    if (action === 'join') {
      const name = clean(b.name, 60), sid = normSid(b.sid), tk = clean(b.tk, 64);
      if (!name || !sid) return send(res, 400, { error: 'Cần nhập họ tên và MSSV.' });
      const r = await pipe([['HGETALL', K(code)], ['HGET', P(code), sid], ['HLEN', P(code)]]);
      const room = obj(r[0]);
      if (!room.key) return send(res, 404, { error: 'Không tìm thấy phòng ' + code + '.' });
      const v = view(room, now);
      if (r[1]) {
        const p = JSON.parse(r[1]);
        if (!tk || tk !== p.tk) return send(res, 409, { error: 'MSSV ' + sid + ' đã vào phòng trên một máy khác. Hãy dùng lại máy đó, hoặc kiểm tra lại MSSV.' });
        if (p.n !== name) { p.n = name; await pipe([['HSET', P(code), sid, JSON.stringify(p)]]); }
        return send(res, 200, { ...v, sid, tk, resume: { score: p.s, si: p.si, sb: p.sb, d: p.d ? 1 : 0 } });
      }
      if (v.state === 'ended') return send(res, 200, { ...v, sid, tk: '', resume: null });
      if ((+r[2] || 0) >= MAX_PLAYERS) return send(res, 403, { error: 'Phòng đã đủ ' + MAX_PLAYERS + ' người.' });
      const ntk = rid(10);
      // HSETNX: hai máy cùng nhập một MSSV cùng lúc thì chỉ máy đầu tiên được nhận, máy sau báo trùng (không ghi đè nhau)
      const [ok] = await pipe([['HSETNX', P(code), sid, JSON.stringify({ n: name, sid, tk: ntk, s: 0, si: 0, sb: 0, d: 0, t: now, q: 0 })], ['EXPIRE', P(code), TTL]]);
      if (ok !== 1) return send(res, 409, { error: 'MSSV ' + sid + ' đã vào phòng trên một máy khác. Hãy dùng lại máy đó, hoặc kiểm tra lại MSSV.' });
      return send(res, 200, { ...v, sid, tk: ntk, resume: null });
    }

    if (action === 'score') {
      const sid = normSid(b.sid), tk = clean(b.tk, 64);
      const r = await pipe([['HGETALL', K(code)], ['HGET', P(code), sid]]);
      const room = obj(r[0]);
      if (!room.key) return send(res, 404, { error: 'Không tìm thấy phòng.' });
      if (!r[1]) return send(res, 404, { error: 'Bạn chưa vào phòng này.' });
      const p = JSON.parse(r[1]);
      if (tk !== p.tk) return send(res, 403, { error: 'Sai mã phiên chơi.' });
      const v = view(room, now);
      // Nhận điểm khi phòng đã bắt đầu và chưa quá hạn chót + GRACE. Kể cả khi chủ phòng bấm "Kết thúc sớm"
      // (state = ended, endsAt = lúc bấm) vẫn nhận lần gửi chốt điểm của người chơi trong vài giây.
      const open = (room.state === 'playing' || room.state === 'ended') && +room.startAt > 0 && now <= (+room.endsAt || 0) + GRACE;
      // q tăng dần theo từng lần gửi của một máy: gói đến muộn (cũ hơn gói đã ghi) bị bỏ qua, không kéo điểm lùi lại
      const q = Math.max(0, +b.q || 0), stale = q > 0 && q <= (+p.q || 0);
      let pmap;
      if (open && !stale) {
        const s = Math.max(0, Math.min(MAX_SCORE, Math.round(+b.score || 0)));
        const si = Math.max(0, Math.min(3, Math.round(+b.si || 0)));
        const sb = Math.max(0, Math.min(s, Math.round(+b.sb || 0)));
        if (s !== p.s) p.t = now;          // ai đạt điểm đó trước thì xếp trên
        const cb = Math.max(1, Math.min(3, Math.round(+b.cb || 1)));
        Object.assign(p, { s, si, sb, cb, d: b.done ? 1 : p.d });
        if (q) p.q = q;
        const r2 = await pipe([['HSET', P(code), sid, JSON.stringify(p)], ['HGETALL', P(code)]]);
        pmap = obj(r2[1]);
      } else {
        pmap = obj((await pipe([['HGETALL', P(code)]]))[0]);
      }
      const all = board(pmap);
      const i = all.findIndex(x => x.sid === sid);
      return send(res, 200, {
        ...v, accepted: open && !stale, score: p.s, rank: i + 1, count: all.length,
        top: all.slice(0, 10).map(x => ({ n: x.n, s: x.s, me: x.sid === sid ? 1 : 0 })),
      });
    }

    return send(res, 400, { error: 'Thao tác không hợp lệ.' });
  } catch (e) {
    return send(res, 500, { error: 'Lỗi máy chủ: ' + (e && e.message || e) });
  }
};
