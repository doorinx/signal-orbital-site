/* ════════════════════════════════════════════════════════════════════════
   GET /api/latest?id=<subId> — AI 비서·구독자가 매일 아침 읽는 최신 피드(latest.json)
   · 응답은 latest.json 그대로(Content-Type: application/json; charset=utf-8) · CORS *
   · 유효한 구독 id(/^[a-zA-Z0-9_-]{6,32}$/)가 오고 Upstash Redis REST 환경변수가 있으면
     Sorted Set sig:ai_subs 에 "지금 시각(ms) → id" 만 기록한다 (ZADD) + 7일 지난 멤버 정리.
   · 저장하는 것은 익명 구독 id 와 마지막으로 읽은 시각뿐 — IP · UA · 쿠키 · 개인정보 저장 0개.
   · Redis 환경변수가 없거나 Redis 호출이 실패해도 구독자 AI는 언제나 200 OK + latest.json 을 받는다.
   · 외부 npm 의존성 0개 (전역 fetch + Node 내장 모듈만).
   ════════════════════════════════════════════════════════════════════════ */

const fs = require('fs');
const path = require('path');

const SET_KEY = 'sig:ai_subs';
const ACTIVE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000; // 604,800,000ms — 7일
const ID_RE = /^[a-zA-Z0-9_-]{6,32}$/;
const REDIS_TIMEOUT_MS = 2500;

/* Vercel Upstash 통합(UPSTASH_REDIS_REST_*) 또는 예전 Vercel KV 이름(KV_REST_API_*) 둘 다 지원 */
function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  if (!url || !token) { return null; }
  return { url: String(url).replace(/\/+$/, ''), token: String(token) };
}

function readLatestJson() {
  // Vercel Node 런타임의 작업 폴더는 프로젝트 루트 — __dirname 기준 한 단계 위와 같은 파일
  const candidates = [path.join(process.cwd(), 'latest.json'), path.join(__dirname, '..', 'latest.json')];
  for (let i = 0; i < candidates.length; i++) {
    try { return fs.readFileSync(candidates[i], 'utf8'); } catch (e) { /* 다음 경로 */ }
  }
  return null;
}

/* Upstash REST 파이프라인 — 명령 배열을 한 번의 POST 로 보낸다 */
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

function queryId(req) {
  if (req.query && typeof req.query.id === 'string') { return req.query.id; }
  try { return new URL(req.url, 'http://localhost').searchParams.get('id') || ''; } catch (e) { return ''; }
}

module.exports = async function handler(req, res) {
  setCommonHeaders(res);
  if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return; }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD, OPTIONS');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'method_not_allowed' }));
    return;
  }

  /* 1) 유효한 구독 id → 7일 활성 AI 집계에 기록 (실패해도 응답은 그대로) */
  const id = queryId(req);
  const cfg = redisConfig();
  if (cfg && typeof id === 'string' && ID_RE.test(id)) {
    try {
      const now = Date.now();
      const cutoff = now - ACTIVE_WINDOW_MS;
      await redisPipeline(cfg, [
        ['ZADD', SET_KEY, now, id],
        ['ZREMRANGEBYSCORE', SET_KEY, '-inf', cutoff]
      ]);
    } catch (e) {
      console.error('[api/latest] redis record failed:', e && e.message ? e.message : e);
    }
  }

  /* 2) latest.json 그대로 반환 — 항상 200 */
  const body = readLatestJson();
  if (body == null) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.statusCode = 500;
    res.end(JSON.stringify({ error: 'latest_json_missing' }));
    return;
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.end(req.method === 'HEAD' ? undefined : body);
};
