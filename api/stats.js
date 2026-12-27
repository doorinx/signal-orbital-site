/* ════════════════════════════════════════════════════════════════════════
   GET /api/stats — 실시간 활성 AI 구독자 · 방문자 집계
   · active_ai_7d = 최근 7일 안에 /api/latest?id= 를 한 번이라도 읽어간 고유 구독 id 수 (ZCARD sig:ai_subs)
   · copy_clicks  = 모달에서 복사 버튼이 눌린 횟수 (GET sig:copy_clicks)
   · uv_today     = KST 오늘 고유 방문자 수 (SCARD sig:uv:<KST_YYYY-MM-DD>)
   · uv_yesterday = KST 어제 고유 방문자 수 (SCARD sig:uv:<어제 YYYY-MM-DD>)
   · pv_total     = 전체 페이지뷰 누적 (GET sig:pv_total · 아직 없으면 0)
   · Redis 환경변수가 없으면 { configured:false, active_ai_7d:null, copy_clicks:null,
                               uv_today:null, uv_yesterday:null, pv_total:null } — 가짜 0을 만들지 않는다.
   · 호출 전에 7일 지난 멤버를 정리한다 (ZREMRANGEBYSCORE).
   · CORS * · Cache-Control: s-maxage=60, stale-while-revalidate=120
   ════════════════════════════════════════════════════════════════════════ */

const SET_KEY = 'sig:ai_subs';
const CLICK_KEY = 'sig:copy_clicks';
const UV_KEY_PREFIX = 'sig:uv:';
const PV_TOTAL_KEY = 'sig:pv_total';
const ACTIVE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000; // 604,800,000ms — 7일
const KST_OFFSET_MS = 9 * 60 * 60 * 1000; // Asia/Seoul = UTC+9 (고정 오프셋 · 서머타임 없음)
const REDIS_TIMEOUT_MS = 2500;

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
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');
}

/* 파이프라인 결과 항목에서 정수 꺼내기 — 항목이 없거나 error 면 null */
function resultInt(out, idx) {
  const item = out && out[idx];
  if (!item || typeof item !== 'object' || item.error != null || item.result == null) { return null; }
  const n = Number(item.result);
  return isFinite(n) ? n : null;
}

module.exports = async function handler(req, res) {
  setCommonHeaders(res);
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
  if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return; }

  const unconfigured = {
    configured: false,
    active_ai_7d: null,
    copy_clicks: null,
    uv_today: null,
    uv_yesterday: null,
    pv_total: null
  };

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD, OPTIONS');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'method_not_allowed' }));
    return;
  }

  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const cfg = redisConfig();
  if (!cfg) {
    res.statusCode = 200;
    res.end(req.method === 'HEAD' ? undefined : JSON.stringify(unconfigured));
    return;
  }

  try {
    const cutoff = Date.now() - ACTIVE_WINDOW_MS;
    const uvTodayKey = UV_KEY_PREFIX + kstDateStr(0);
    const uvYesterdayKey = UV_KEY_PREFIX + kstDateStr(-1);
    const out = await redisPipeline(cfg, [
      ['ZREMRANGEBYSCORE', SET_KEY, '-inf', cutoff],
      ['ZCARD', SET_KEY],
      ['GET', CLICK_KEY],
      ['SCARD', uvTodayKey],
      ['SCARD', uvYesterdayKey],
      ['GET', PV_TOTAL_KEY]
    ]);
    const active = resultInt(out, 1);
    const clicks = resultInt(out, 2);
    const uvToday = resultInt(out, 3);
    const uvYesterday = resultInt(out, 4);
    const pvTotal = resultInt(out, 5);
    if (active == null) { throw new Error('unexpected pipeline result'); }
    const payload = {
      configured: true,
      active_ai_7d: active,
      copy_clicks: clicks == null ? 0 : clicks,
      uv_today: uvToday == null ? 0 : uvToday,
      uv_yesterday: uvYesterday == null ? 0 : uvYesterday,
      pv_total: pvTotal == null ? 0 : pvTotal
    };
    res.statusCode = 200;
    res.end(req.method === 'HEAD' ? undefined : JSON.stringify(payload));
  } catch (e) {
    console.error('[api/stats] redis failed:', e && e.message ? e.message : e);
    res.statusCode = 200;
    res.end(req.method === 'HEAD' ? undefined : JSON.stringify(unconfigured));
  }
};
