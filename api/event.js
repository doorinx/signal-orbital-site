/* ════════════════════════════════════════════════════════════════════════
   POST /api/event
   · { "type": "copy_subscribe" }                → INCR sig:copy_clicks
       모달에서 "이 문구 복사하기" 버튼이 눌린 횟수만 가볍게 세는 카운터.
   · { "type": "pageview", "vid": "<8~32자>" }   → KST 오늘 날짜 기준 방문 집계
       SADD  sig:uv:<KST_YYYY-MM-DD> <vid>   → 오늘 고유 방문자(UV)
       EXPIRE sig:uv:<KST_YYYY-MM-DD> 2592000 (30일 보관)
       INCR  sig:pv_total                    → 전체 페이지뷰(PV)
       · vid 는 기기 localStorage 에 저장된 익명 랜덤 ID 이며 /^[a-zA-Z0-9_-]{8,32}$/ 만 받는다.
   · Redis 환경변수가 없으면 no-op 200 · Redis가 실패해도 200 (fire-and-forget).
   · 개인정보(IP · UA · 쿠키)는 읽지도 저장하지도 않는다. CORS *
   ════════════════════════════════════════════════════════════════════════ */

const CLICK_KEY = 'sig:copy_clicks';
const UV_KEY_PREFIX = 'sig:uv:';
const UV_TTL_SEC = 2592000; // 30일
const PV_TOTAL_KEY = 'sig:pv_total';
const VID_RE = /^[a-zA-Z0-9_-]{8,32}$/;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000; // Asia/Seoul = UTC+9 (고정 오프셋 · 서머타임 없음)
const REDIS_TIMEOUT_MS = 2500;
const MAX_BODY_BYTES = 2048;

/* KST 기준 날짜 문자열 YYYY-MM-DD (offsetDays: 0=오늘, -1=어제) */
function kstDateStr(offsetDays) {
  const d = new Date(Date.now() + KST_OFFSET_MS + (offsetDays || 0) * 86400000);
  return d.toISOString().slice(0, 10);
}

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

  /* copy_subscribe · pageview 두 가지만 센다 — 다른 type 은 조용히 무시 */
  if (type !== 'copy_subscribe' && type !== 'pageview') {
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, counted: false }));
    return;
  }

  /* pageview 는 vid 형식이 맞을 때만 — 형식이 어긋나면 아무것도 기록하지 않는다 */
  let vid = '';
  if (type === 'pageview') {
    vid = payload && typeof payload.vid === 'string' ? payload.vid : '';
    if (!VID_RE.test(vid)) {
      res.statusCode = 200;
      res.end(JSON.stringify({ ok: true, counted: false }));
      return;
    }
  }

  const cfg = redisConfig();
  if (!cfg) {
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, counted: false }));
    return;
  }

  try {
    if (type === 'copy_subscribe') {
      await redisPipeline(cfg, [['INCR', CLICK_KEY]]);
    } else {
      const uvKey = UV_KEY_PREFIX + kstDateStr(0);
      await redisPipeline(cfg, [
        ['SADD', uvKey, vid],
        ['EXPIRE', uvKey, UV_TTL_SEC],
        ['INCR', PV_TOTAL_KEY]
      ]);
    }
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, counted: true }));
  } catch (e) {
    console.error('[api/event] redis failed:', e && e.message ? e.message : e);
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, counted: false }));
  }
};
