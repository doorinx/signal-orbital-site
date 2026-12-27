/* ════════════════════════════════════════════════════════════════════════
   POST /api/event   { "type": "copy_subscribe" } → INCR sig:copy_clicks
   · 모달에서 "이 문구 복사하기" 버튼이 눌린 횟수만 가볍게 세는 카운터.
   · Redis 환경변수가 없으면 no-op 200 · Redis가 실패해도 200 (fire-and-forget).
   · 개인정보(IP · UA · 쿠키)는 읽지도 저장하지도 않는다. CORS *
   ════════════════════════════════════════════════════════════════════════ */

const CLICK_KEY = 'sig:copy_clicks';
const REDIS_TIMEOUT_MS = 2500;
const MAX_BODY_BYTES = 2048;

function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  if (!url || !token) { return null; }
  return { url: String(url).replace(/\/+$/, ''), token: String(token) };
}

async function redisPipeline(cfg, commands) {
  const ctrl = new AbortController();
  const timer = setTimeout(function () { ctrl.abort(); }, REDIS_TIMEOUT_MS);
  try {
    const res = await fetch(cfg.url + '/pipeline', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + cfg.token, 'Content-Type': 'application/json' },
      body: JSON.stringify(commands),
      signal: ctrl.signal
    });
    if (!res.ok) { throw new Error('upstash http ' + res.status); }
    const out = await res.json();
    if (!Array.isArray(out)) { throw new Error('upstash bad response'); }
    return out;
  } finally {
    clearTimeout(timer);
  }
}

function setCommonHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');
}

function parseJsonLoose(v) {
  if (v == null) { return null; }
  if (typeof v === 'object' && !Buffer.isBuffer(v)) { return v; }
  try { return JSON.parse(String(v)); } catch (e) { return null; }
}

/* Vercel Node 런타임은 JSON 본문을 req.body 로 미리 파싱해 주지만,
   파싱되지 않은 스트림(req)으로 들어오는 경우도 같이 받아 준다. */
function readBody(req) {
  return new Promise(function (resolve) {
    if (req.body !== undefined) { resolve(parseJsonLoose(req.body)); return; }
    let raw = '';
    let finished = false;
    function finish() { if (finished) { return; } finished = true; resolve(parseJsonLoose(raw)); }
    try {
      req.on('data', function (chunk) {
        raw += chunk;
        if (raw.length > MAX_BODY_BYTES) { finish(); try { req.destroy(); } catch (e) {} }
      });
      req.on('end', finish);
      req.on('error', finish);
    } catch (e) { finish(); }
  });
}

module.exports = async function handler(req, res) {
  setCommonHeaders(res);
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return; }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'method_not_allowed' }));
    return;
  }

  let payload = null;
  try { payload = await readBody(req); } catch (e) { payload = null; }
  const type = payload && typeof payload === 'object' ? payload.type : '';

  /* 이 엔드포인트는 copy_subscribe 하나만 센다 — 다른 type 은 조용히 무시 */
  if (type !== 'copy_subscribe') {
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, counted: false }));
    return;
  }

  const cfg = redisConfig();
  if (!cfg) {
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, counted: false }));
    return;
  }

  try {
    await redisPipeline(cfg, [['INCR', CLICK_KEY]]);
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, counted: true }));
  } catch (e) {
    console.error('[api/event] redis failed:', e && e.message ? e.message : e);
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, counted: false }));
  }
};
