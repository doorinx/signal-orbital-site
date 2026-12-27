
/* ════════════════════════════════════════════════════════════════════════
   ART — 자체 제작 인라인 SVG/CSS 모션 장면 (개인용)
   · 공식 WebP 클립이 있는 카드는 그걸 쓰고(media.type === 'webp'),
     나머지 카드는 이 장면(media.type === 'motion')을 쓴다.
     나중에 공식 .webp 클립이 구해지면 CARDS의 media만 {type:'webp', src:'...'}로
     바꾸면 바로 교체된다.
   · 모든 장면은 viewBox 0 0 420 236. 움직임은 CSS(@keyframes a-*)로만 주고,
     prefers-reduced-motion에서는 정지 화면(기본 속성값)으로 보인다.
   ════════════════════════════════════════════════════════════════════════ */
const ART = (function () {
  'use strict';

  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rnd(seed) { let t = seed >>> 0; return function () { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }

  function stars(key, col, n) {
    const r = rnd(hash(key)); let s = '';
    for (let i = 0; i < (n || 16); i++) {
      const x = (r() * 420).toFixed(0), y = (r() * 236).toFixed(0), o = (0.12 + r() * 0.45).toFixed(2), rad = (0.5 + r() * 1.1).toFixed(2);
      s += '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + col + '" opacity="' + o + '"' + (i % 5 === 0 ? ' class="a-p" style="animation-delay:-' + (r() * 2).toFixed(1) + 's"' : '') + '/>';
    }
    return s;
  }
  function gridLines(col, step) {
    let d = '';
    for (let x = step || 42; x < 420; x += (step || 42)) d += 'M' + x + ',0 V236 ';
    for (let y = 39; y < 236; y += 39) d += 'M0,' + y + ' H420 ';
    return '<path d="' + d + '" stroke="' + col + '" stroke-width="1" opacity=".075" fill="none"/>';
  }
  function wrap(key, o, body) {
    const c1 = o.c1 || '#14222f', c2 = o.c2 || '#070b12', acc = o.acc || '#e8b85c';
    return '<svg viewBox="0 0 420 236" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="' + key + '-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>' +
        '<radialGradient id="' + key + '-gl" cx=".5" cy=".46" r=".58"><stop offset="0" stop-color="' + acc + '" stop-opacity=".34"/><stop offset="1" stop-color="' + acc + '" stop-opacity="0"/></radialGradient>' +
        (o.defs || '') +
      '</defs>' +
      '<rect width="420" height="236" fill="url(#' + key + '-bg)"/>' +
      '<rect width="420" height="236" fill="url(#' + key + '-gl)"/>' +
      gridLines(acc) + stars(key, '#f7efe0', o.stars == null ? 14 : o.stars) +
      body +
      '<text x="15" y="224" font-size="8" letter-spacing=".17em" fill="#f7efe0" opacity=".58" font-family="JetBrains Mono, ui-monospace, monospace">' + String(o.lab || '').replace(/&/g, '&amp;') + '</text>' +
    '</svg>';
  }
  function txt(x, y, s, size, fill, extra) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 10) + '" fill="' + (fill || '#f7efe0') + '" font-family="Pretendard, sans-serif"' + (extra || '') + '>' + s + '</text>';
  }
  function mono(x, y, s, size, fill, extra) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 8) + '" font-family="JetBrains Mono, ui-monospace, monospace" fill="' + (fill || '#f7efe0') + '"' + (extra || '') + '>' + s + '</text>';
  }

  /* ── small reusable objects ── */
  function car(x, y, col, scale) {
    const s = scale || 1;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M8,44 Q10,28 34,24 L58,10 Q64,6 76,6 L112,6 Q124,6 130,14 L146,26 Q166,28 170,42 L170,50 Q170,54 164,54 L14,54 Q8,54 8,48 Z" fill="' + col + '" opacity=".92"/>' +
      '<path d="M66,12 L108,12 Q116,12 121,18 L132,26 L62,26 Z" fill="#0a121c" opacity=".8"/>' +
      '<circle cx="44" cy="54" r="13" fill="#0b1119" stroke="#f7efe0" stroke-opacity=".55" stroke-width="2.5"/>' +
      '<circle cx="44" cy="54" r="4.5" fill="#f7efe0" opacity=".75"/>' +
      '<circle cx="138" cy="54" r="13" fill="#0b1119" stroke="#f7efe0" stroke-opacity=".55" stroke-width="2.5"/>' +
      '<circle cx="138" cy="54" r="4.5" fill="#f7efe0" opacity=".75"/>' +
    '</g>';
  }
  function coin(x, y, r, col, ch, ring) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<circle r="' + r + '" fill="' + col + '" opacity=".95"/>' +
      '<circle r="' + (r - 5) + '" fill="none" stroke="#0a1018" stroke-opacity=".35" stroke-width="2"/>' +
      (ring ? '<circle r="' + (r + 7) + '" fill="none" stroke="' + col + '" stroke-opacity=".5" stroke-width="1.4" class="a-p"/>' : '') +
      '<text y="' + (r * 0.34) + '" text-anchor="middle" font-size="' + (r * 0.95) + '" font-weight="800" fill="#0b1017" font-family="Pretendard, sans-serif">' + ch + '</text>' +
    '</g>';
  }
  function chip(x, y, w, col) {
    let pins = '';
    for (let i = 0; i < 7; i++) { pins += 'M' + (x + 14 + i * (w / 7.4)).toFixed(1) + ',' + (y - 12) + ' V' + y + ' M' + (x + 14 + i * (w / 7.4)).toFixed(1) + ',' + (y + w) + ' V' + (y + w + 12); }
    for (let i = 0; i < 7; i++) { pins += 'M' + (x - 12) + ',' + (y + 14 + i * (w / 7.4)).toFixed(1) + ' H' + x + ' M' + (x + w) + ',' + (y + 14 + i * (w / 7.4)).toFixed(1) + ' H' + (x + w + 12); }
    let traces = '';
    for (let i = 0; i < 5; i++) traces += 'M' + (x + 16) + ',' + (y + 16 + i * ((w - 32) / 4)).toFixed(1) + ' H' + (x + w - 16);
    return '<path d="' + pins + '" stroke="' + col + '" stroke-width="2" stroke-linecap="round" opacity=".55"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '" rx="8" fill="#0b1420" stroke="' + col + '" stroke-width="2"/>' +
      '<rect class="a-p" x="' + (x + w * 0.18) + '" y="' + (y + w * 0.18) + '" width="' + (w * 0.64) + '" height="' + (w * 0.64) + '" rx="4" fill="' + col + '" opacity=".22"/>' +
      '<path d="' + traces + '" stroke="' + col + '" stroke-width="1.4" opacity=".45" class="a-d"/>';
  }

  const S = {};

  /* ═══════════════ 2026 새 카드 20 ═══════════════ */

  /* sp-eth — 리스크 1점 방패 + 눈금 */
  S['sp-eth'] = function () {
    let dots = '';
    for (let i = 0; i < 6; i++) dots += '<circle cx="' + (92 + i * 36) + '" cy="188" r="' + (i === 0 ? 8 : 6) + '" fill="' + (i === 0 ? '#9cc2ff' : '#f7efe0') + '" opacity="' + (i === 0 ? 1 : 0.25) + '"' + (i === 0 ? ' class="a-p"' : '') + '/>' + mono(92 + i * 36, 172, String(i + 1), 8, i === 0 ? '#9cc2ff' : '#8b9ab5', ' text-anchor="middle"');
    return wrap('sp-eth', { c1: '#101c33', c2: '#070b14', acc: '#8cb6ff', lab: 'S&P GLOBAL · CHAIN RISK 1 / 6' },
      '<path d="M186,36 L246,56 V118 Q246,164 186,192 Q126,164 126,118 V56 Z" fill="#0d1628" stroke="#8cb6ff" stroke-width="2.4"/>' +
      '<path d="M186,36 L246,56 V118 Q246,164 186,192 Z" fill="#8cb6ff" opacity=".12"/>' +
      txt(186, 124, '1', 62, '#dbe7ff', ' text-anchor="middle" font-weight="800"') +
      mono(186, 146, 'LOW RISK', 8, '#9cc2ff', ' text-anchor="middle"') +
      mono(300, 70, 'ETH', 9, '#f7efe0') + mono(300, 84, '1 · AA', 8, '#9cc2ff') +
      mono(300, 108, 'SOL · 2', 9, '#f7efe0') + mono(300, 130, 'BASE · 3', 9, '#f7efe0') +
      '<path d="M286,60 V140" stroke="#8cb6ff" stroke-opacity=".35"/>' + dots
    );
  };

  /* helium — 토큰 40% 절감 궤도 */
  S.helium = function () {
    let bars = '';
    for (let i = 0; i < 6; i++) bars += '<rect class="a-g" x="' + (268 + i * 15) + '" y="' + (120 - i * 9) + '" width="9" height="' + (58 + i * 9) + '" rx="3" fill="#7fd3ff" opacity="' + (0.9 - i * 0.1).toFixed(2) + '" style="animation-delay:-' + (i * 0.25).toFixed(1) + 's;transform-origin:50% 100%"/>';
    return wrap('helium', { c1: '#101d31', c2: '#070b13', acc: '#7fd3ff', lab: 'GEMINI HELIUM · −40% OUTPUT TOKENS' },
      '<circle cx="132" cy="112" r="70" fill="none" stroke="#7fd3ff" stroke-opacity=".3" stroke-width="1.6" class="a-s" stroke-dasharray="4 10"/>' +
      '<circle cx="132" cy="112" r="38" fill="#7fd3ff" opacity=".18" class="a-p"/>' +
      '<circle cx="132" cy="112" r="22" fill="#d9f4ff" opacity=".9"/>' +
      '<path d="M132,42 A70,70 0 0 1 202,112" fill="none" stroke="#7fd3ff" stroke-width="4" stroke-linecap="round"/>' +
      mono(132, 152, 'AA 55', 9, '#bfe9ff', ' text-anchor="middle"') +
      '<path d="M214,112 H256" stroke="#7fd3ff" stroke-width="1.6" class="a-d" stroke-dasharray="4 8"/>' +
      bars + mono(268, 150, 'TOKENS ↓40%', 8, '#bfe9ff')
    );
  };

  /* tesla-ca — 도로 + 카메라 + CA DMV */
  S['tesla-ca'] = function () {
    let dash = '';
    for (let i = 0; i < 10; i++) dash += '<rect x="' + (i * 52) + '" y="176" width="26" height="4" rx="2" fill="#ffb09c" opacity=".65" class="a-dr" style="animation-delay:-' + (i * 0.7).toFixed(1) + 's"/>';
    return wrap('tesla-ca', { c1: '#1d1420', c2: '#0a070c', acc: '#ff7c6a', lab: 'TESLA · CALIFORNIA DRIVERLESS TEST' },
      '<path d="M0,170 H420" stroke="#ff7c6a" stroke-opacity=".35" stroke-width="2"/>' + dash +
      car(86, 104, '#ff8f7c', 1.15) +
      '<path d="M150,142 Q112,160 88,168" stroke="#ffc9bc" fill="none" stroke-width="1.5" class="a-d" stroke-dasharray="4 8"/>' +
      '<path d="M118,146 Q108,156 102,162" stroke="#ffc9bc" fill="none" stroke-width="1.2" opacity=".6" class="a-p"/>' +
      '<g transform="translate(302,52)"><rect x="0" y="0" width="96" height="52" rx="8" fill="#0b0d12" stroke="#ff7c6a" stroke-width="1.6"/>' +
      mono(10, 20, 'CA DMV', 9, '#ffb09c') + mono(10, 36, 'DRIVERLESS', 8, '#f7efe0') + mono(10, 47, 'TEST · REVIEW', 7.5, '#9aa5b5') +
      '<circle cx="80" cy="15" r="5" fill="#ffb09c" class="a-b"/></g>' +
      mono(300, 130, '50,000 mi', 9, '#f7efe0') + mono(300, 144, 'PERMIT GATE', 7.5, '#c9b0aa')
    );
  };

  /* tad — EU 별고리 + 보조주행 */
  S.tad = function () {
    let eu = '';
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; eu += '<circle cx="' + (86 + Math.cos(a) * 46).toFixed(1) + '" cy="' + (104 + Math.sin(a) * 46).toFixed(1) + '" r="2.6" fill="#9db9ff" class="a-p" style="animation-delay:-' + (i * 0.2).toFixed(1) + 's"/>'; }
    return wrap('tad', { c1: '#0f1b36', c2: '#070b16', acc: '#7fa8ff', lab: 'TESLA TAD · EU TYPE APPROVAL · 22 YES' },
      eu + txt(86, 112, 'EU', 24, '#dbe7ff', ' text-anchor="middle" font-weight="800"') +
      '<path d="M170,154 H420" stroke="#7fa8ff" stroke-opacity=".3"/>' +
      car(206, 94, '#8fb2ff', 1.05) +
      '<path d="M372,140 Q406,128 412,104" fill="none" stroke="#bcd2ff" stroke-width="1.6" class="a-d" stroke-dasharray="4 8"/>' +
      '<circle cx="410" cy="102" r="4" fill="#bcd2ff" class="a-p"/>' +
      mono(298, 190, '22 YES · 1 ABSTAIN', 7.5, '#bcd2ff')
    );
  };

  /* casgevy — DNA 절단 */
  S.casgevy = function () {
    let rungs = '';
    for (let i = 0; i < 9; i++) { const y = 30 + i * 19; rungs += '<path d="M' + (168 + i * 8) + ',' + y + ' L' + (232 + i * 8) + ',' + y + '" stroke="#67e0a3" stroke-opacity=".5" stroke-width="2"/>'; }
    return wrap('casgevy', { c1: '#0d2622', c2: '#06100e', acc: '#67e0a3', lab: 'CASGEVY · CRISPR · 750 PATIENTS / 3 YRS' },
      '<path d="M168,26 C208,60 208,96 248,124 C288,152 288,186 328,214" fill="none" stroke="#9df0c4" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M232,26 C192,60 192,96 152,124 C112,152 112,186 72,214" fill="none" stroke="#4cc98b" stroke-width="5" stroke-linecap="round"/>' +
      rungs +
      '<g transform="translate(210,112) rotate(-28)" class="a-sw">' +
        '<circle cx="-10" cy="0" r="7" fill="none" stroke="#ffe27a" stroke-width="2.4"/><circle cx="10" cy="0" r="7" fill="none" stroke="#ffe27a" stroke-width="2.4"/>' +
        '<path d="M-15,-7 L-26,-16 M15,-7 L26,-16" stroke="#ffe27a" stroke-width="2.6" stroke-linecap="round"/></g>' +
      '<circle cx="210" cy="112" r="18" fill="none" stroke="#ffe27a" stroke-width="1.4" class="a-p"/>' +
      mono(292, 60, '$2.2M', 10, '#c9ffe4') + mono(292, 76, 'PER DOSE', 7.5, '#8fd8b4') +
      mono(292, 104, '3 YEARS', 8, '#8fd8b4') + mono(292, 117, '750 PEOPLE', 8, '#c9ffe4')
    );
  };

  /* stable — 스테이블코인·RWA 원장 */
  S.stable = function () {
    let blocks = '';
    for (let i = 0; i < 5; i++) blocks += '<rect x="' + (28 + i * 44) + '" y="' + (150 - (i % 2) * 16) + '" width="36" height="36" rx="6" fill="#0c1c1c" stroke="#5fe0c8" stroke-width="1.4" opacity="' + (0.55 + i * 0.09).toFixed(2) + '"' + (i === 4 ? ' class="a-p"' : '') + '/>' + mono(46 + i * 44, 173 - (i % 2) * 16, '#', 8, '#5fe0c8', ' text-anchor="middle"');
    return wrap('stable', { c1: '#0b2525', c2: '#050f10', acc: '#5fe0c8', lab: 'STABLECOIN & TOKENIZED RWA · $40.89B' },
      coin(92, 74, 26, '#5fe0c8', '$', false) + coin(150, 74, 26, '#a9f3e2', 'U', true) +
      blocks +
      '<path d="M28,150 H240" stroke="#5fe0c8" stroke-opacity=".35"/>' +
      mono(272, 58, 'GENIUS ACT', 8, '#9ef0dd') + mono(272, 72, '2027-01-18', 9, '#f7efe0') +
      mono(272, 102, 'USDC · BUIDL', 8, '#9ef0dd') + mono(272, 116, 'ETH L1+L2 41.8%', 8, '#f7efe0') +
      '<rect x="272" y="130" width="112" height="8" rx="4" fill="#f7efe0" opacity=".14"/><rect x="272" y="130" width="47" height="8" rx="4" fill="#5fe0c8" class="a-p"/>'
    );
  };

  /* skydive — 실시간 화면 + 커서 */
  S.skydive = function () {
    let lines = '';
    for (let i = 0; i < 5; i++) lines += '<rect x="46" y="' + (70 + i * 15) + '" width="' + (110 + (i * 37) % 70) + '" height="5" rx="2.5" fill="#ffb47d" opacity="' + (0.55 - i * 0.07).toFixed(2) + '"/>';
    return wrap('skydive', { c1: '#24180f', c2: '#0c0806', acc: '#ffab6b', lab: 'SKYDIVE · REALTIME SCREEN · ×26 FASTER' },
      '<rect x="30" y="44" width="278" height="152" rx="10" fill="#0d1118" stroke="#ffab6b" stroke-opacity=".65" stroke-width="1.6"/>' +
      '<rect x="30" y="44" width="278" height="20" rx="10" fill="#ffab6b" opacity=".16"/>' +
      '<circle cx="44" cy="54" r="3" fill="#ffab6b"/><circle cx="54" cy="54" r="3" fill="#ffab6b" opacity=".5"/><circle cx="64" cy="54" r="3" fill="#ffab6b" opacity=".5"/>' +
      lines +
      '<path d="M44,60 V182" stroke="#ffab6b" stroke-opacity=".25"/>' +
      '<g class="a-sc"><path d="M150,96 L150,126 L159,119 L166,134 L173,131 L166,116 L178,115 Z" fill="#fff3df" stroke="#0b0d12" stroke-width="1.2"/></g>' +
      '<rect x="44" y="176" width="250" height="2" fill="#ffab6b" opacity=".25"/>' +
      '<path d="M44,168 q8,-12 16,0 t16,0 t16,0 t16,0 t16,0 t16,0" fill="none" stroke="#ffab6b" stroke-width="1.4" class="a-d" stroke-dasharray="4 6"/>' +
      '<g transform="translate(326,54)"><rect width="72" height="40" rx="8" fill="#1a110b" stroke="#ffab6b"/><text x="36" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#ffd5ad">×26</text><text x="36" y="35" text-anchor="middle" font-size="6.5" fill="#c9a082" font-family="JetBrains Mono, monospace">SPEED</text></g>' +
      mono(326, 116, '11min', 9, '#e8c7a6') + mono(326, 130, '→ 2min', 9, '#ffd5ad')
    );
  };

  /* math — Lean 형식증명 */
  S.math = function () {
    let checks = '';
    for (let i = 0; i < 4; i++) checks += '<g transform="translate(' + (286) + ',' + (52 + i * 24) + ')"><circle cx="8" cy="0" r="7" fill="none" stroke="#f0cf7a" stroke-width="1.5"/><path d="M4.5,0 L7,2.6 L12,-3" fill="none" stroke="#f0cf7a" stroke-width="1.8" class="a-p" style="animation-delay:-' + (i * 0.4).toFixed(1) + 's"/></g>' + mono(304, 4, ['41 PAPERS', '14.5M LINES', 'LEAN ✓', 'BEAL · ABC'][i], 8, '#f0cf7a');
    return wrap('math', { c1: '#231d10', c2: '#0c0904', acc: '#f0cf7a', lab: 'OPENAI MATH · LEAN VERIFIED' },
      '<path d="M34,52 H272 V186 H34 Z" fill="#0e1018" fill-opacity=".5" stroke="#f0cf7a" stroke-opacity=".4"/>' +
      '<path d="M34,86 H272 M34,120 H272 M34,154 H272 M94,52 V186 M154,52 V186 M214,52 V186" stroke="#f0cf7a" stroke-opacity=".16"/>' +
      '<path d="M48,168 C86,150 96,96 132,104 C168,112 176,146 204,110 C230,78 238,70 258,64" fill="none" stroke="#f0cf7a" stroke-width="2.4" class="a-d" stroke-dasharray="6 10"/>' +
      txt(62, 84, '∑ 1/n² = π²/6', 13, '#fbe8b6') +
      txt(100, 140, 'xⁿ + yⁿ = zⁿ', 13, '#fbe8b6') +
      txt(160, 178, 'abc', 15, '#fbe8b6') +
      checks +
      '<path d="M286,36 V176" stroke="#f0cf7a" stroke-opacity=".3"/>'
    );
  };

  /* astra — 24시간 퍼시스턴트 에이전트 */
  S.astra = function () {
    let rows = '';
    for (let i = 0; i < 4; i++) rows += mono(48, 76 + i * 20, ['> run task', '  retry 3 ⋯', '  verify ✓', '  done 24h'][i], 9, i === 3 ? '#ffd98a' : '#d9b98a') + '<rect x="46" y="' + (82 + i * 20) + '" width="' + (130 + i * 24) + '" height="1" fill="#ffc76b" opacity=".12"/>';
    return wrap('astra', { c1: '#241c10', c2: '#0c0905', acc: '#ffc76b', lab: 'GPT-6.3 ASTRA · PERSISTENT AGENT' },
      '<rect x="34" y="44" width="250" height="146" rx="10" fill="#0d0f15" stroke="#ffc76b" stroke-opacity=".6"/>' +
      '<rect x="34" y="44" width="250" height="18" rx="10" fill="#ffc76b" opacity=".14"/>' +
      rows +
      '<circle cx="240" cy="150" r="22" fill="none" stroke="#ffc76b" stroke-width="1.6" class="a-s" stroke-dasharray="4 6"/>' +
      mono(240, 154, '24h', 10, '#ffe2ad', ' text-anchor="middle"') +
      mono(306, 64, 'T-BENCH 4.1', 7.5, '#ffc76b') + txt(306, 88, '67.3%', 20, '#ffe2ad', ' font-weight="800"') +
      mono(306, 110, '$1.01 / TASK', 8, '#ffc76b') + mono(306, 132, 'AAII 64', 8, '#d9b98a')
    );
  };

  /* neuralink — 뇌 신호 → 커서·로봇팔 */
  S.neuralink = function () {
    let dots = '';
    for (let i = 0; i < 9; i++) dots += '<circle cx="' + (56 + (i * 13) % 40 + (i > 4 ? 6 : 0)) + '" cy="' + (84 + (i * 17) % 60) + '" r="3" fill="#b99cff" class="a-p" style="animation-delay:-' + (i * 0.3).toFixed(1) + 's"/>';
    return wrap('neuralink', { c1: '#1b1533', c2: '#0a0714', acc: '#b99cff', lab: 'NEURALINK · TELEPATHY · 35 PATIENTS' },
      '<path d="M64,152 C48,124 52,90 78,74 C100,60 132,66 140,88 C150,112 136,136 120,150 C104,162 82,164 64,152 Z" fill="#2a2148" stroke="#b99cff" stroke-width="2"/>' +
      dots +
      '<path d="M124,104 H210" stroke="#b99cff" stroke-width="1.6" class="a-d" stroke-dasharray="5 9"/>' +
      '<g transform="translate(222,66)"><rect width="66" height="40" rx="8" fill="#120e24" stroke="#b99cff"/><path d="M16,26 L26,14 L36,26" fill="none" stroke="#d9ccff" stroke-width="2.4"/><path d="M46,24 H58" stroke="#d9ccff" stroke-width="2.4"/></g>' +
      '<g transform="translate(232,130)"><path d="M0,26 L22,8 L46,22" fill="none" stroke="#d9ccff" stroke-width="3" stroke-linecap="round"/><circle cx="22" cy="8" r="5" fill="#b99cff" class="a-p"/><circle cx="46" cy="22" r="4" fill="#b99cff"/></g>' +
      mono(310, 76, '40 WPM', 9, '#d9ccff') + mono(310, 92, 'CURSOR · ARM', 7.5, '#9b8cc9') + mono(310, 118, 'N1 CHIP', 8, '#d9ccff')
    );
  };

  /* neon — 3사 종합지능 65·62·61 */
  S.neon = function () {
    let bars = '';
    const vals = [65, 62, 61], cols = ['#ff9b7a', '#b48cff', '#7fd3ff'], names = ['FABLE', 'NEON', 'ASTRA'];
    for (let i = 0; i < 3; i++) {
      const h = vals[i] * 1.5;
      bars += '<rect class="a-g" x="' + (112 + i * 70) + '" y="' + (176 - h) + '" width="44" height="' + h + '" rx="6" fill="' + cols[i] + '" opacity=".85" style="animation-delay:-' + (i * 0.3).toFixed(1) + 's;transform-origin:50% 100%"/>' +
        txt(134 + i * 70, 168 - h, String(vals[i]), 13, cols[i], ' text-anchor="middle" font-weight="800"') +
        mono(134 + i * 70, 190, names[i], 7.5, '#c8c0dd', ' text-anchor="middle"') +
        '<rect x="' + (112 + i * 70) + '" y="176" width="44" height="1" fill="' + cols[i] + '" opacity=".4"/>';
    }
    return wrap('neon', { c1: '#1a1533', c2: '#090712', acc: '#b48cff', lab: 'GEMINI 4 NEON · 3-WAY TIE' },
      bars +
      '<path d="M36,64 H96" stroke="#b48cff" stroke-width="1.5" class="a-d" stroke-dasharray="5 8"/>' +
      mono(36, 56, '4th MODEL', 8, '#b48cff') + mono(36, 82, 'IN 7 WEEKS', 7.5, '#9b8cc9') +
      mono(320, 64, 'TERMINAL', 7.5, '#b48cff') + mono(320, 78, '65.2%', 9, '#e6dcff')
    );
  };

  /* terra — 컨투어 지형 + 1/10 가격 */
  S.terra = function () {
    let c = '';
    for (let i = 0; i < 4; i++) c += '<path d="M30,' + (176 - i * 22) + ' C90,' + (140 - i * 20) + ' 120,' + (170 - i * 18) + ' 176,' + (132 - i * 20) + ' C232,' + (98 - i * 18) + ' 270,' + (130 - i * 14) + ' 330,' + (90 - i * 16) + '" fill="none" stroke="#7be0a8" stroke-width="' + (1.6 - i * 0.15).toFixed(2) + '" opacity="' + (0.55 - i * 0.08).toFixed(2) + '"/>';
    return wrap('terra', { c1: '#0e2620', c2: '#060f0c', acc: '#7be0a8', lab: 'GPT-6.1 TERRA · 1/10 COST' },
      c +
      '<g transform="translate(282,52)"><rect width="96" height="60" rx="8" fill="#0a1412" stroke="#7be0a8"/><text x="12" y="24" font-size="9" fill="#9ef0c0" font-family="JetBrains Mono, monospace">IN $1 · OUT $5</text><text x="12" y="42" font-size="9" fill="#9ef0c0" font-family="JetBrains Mono, monospace">CACHE $0.05</text><circle cx="82" cy="14" r="4" fill="#7be0a8" class="a-b"/></g>' +
      '<path d="M300,128 V184" stroke="#7be0a8" stroke-opacity=".4" class="a-d" stroke-dasharray="5 8"/>' +
      mono(300, 202, '−50% VS 5.6', 7.5, '#9ef0c0') +
      '<circle cx="140" cy="150" r="5" fill="#f7efe0" class="a-p"/><circle cx="140" cy="150" r="15" fill="none" stroke="#f7efe0" stroke-opacity=".4" class="a-p"/>'
    );
  };

  /* optimus — 공장 라인 위 휴머노이드 */
  S.optimus = function () {
    return wrap('optimus', { c1: '#22141a', c2: '#0b0708', acc: '#ff7b6e', lab: 'TESLA OPTIMUS · LINE START' },
      '<path d="M0,186 H420" stroke="#ff7b6e" stroke-opacity=".4" stroke-width="2"/>' +
      '<g class="a-f">' +
        '<circle cx="170" cy="54" r="19" fill="#1a1116" stroke="#ffb2a8" stroke-width="2"/>' +
        '<rect x="150" y="76" width="40" height="62" rx="14" fill="#2a1a20" stroke="#ffb2a8" stroke-width="2"/>' +
        '<path d="M150,88 L124,122 L116,150 M190,88 L216,122 L224,150" fill="none" stroke="#ffb2a8" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M160,138 L156,180 M180,138 L184,180" stroke="#ffb2a8" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="170" cy="104" r="5" fill="#ff7b6e" class="a-p"/>' +
        '<circle cx="170" cy="126" r="4" fill="#ff7b6e" class="a-p" style="animation-delay:-.8s"/>' +
      '</g>' +
      '<rect x="256" y="118" width="46" height="46" rx="6" fill="#1a1116" stroke="#ff7b6e" stroke-width="1.5" class="a-p"/>' +
      '<rect x="308" y="118" width="46" height="46" rx="6" fill="#1a1116" stroke="#ff7b6e" stroke-width="1.5" class="a-p" style="animation-delay:-1.1s"/>' +
      mono(256, 108, 'PRODUCTION LINE', 7.5, '#ffb2a8') +
      mono(256, 182, 'UNITS · UNDISCLOSED', 7.5, '#c9a0a0')
    );
  };

  /* waymo — 도시 지도 + 핑 */
  S.waymo = function () {
    let roads = '';
    for (let i = 0; i < 5; i++) roads += '<path d="M0,' + (54 + i * 32) + ' H420" stroke="#5fd9c4" stroke-opacity=".18"/>';
    for (let i = 0; i < 8; i++) roads += '<path d="M' + (36 + i * 50) + ',30 V216" stroke="#5fd9c4" stroke-opacity=".18"/>';
    return wrap('waymo', { c1: '#0d2426', c2: '#061011', acc: '#5fd9c4', lab: 'WAYMO · 15 CITIES · 500K RIDES / WEEK' },
      roads +
      '<path d="M44,180 C110,150 130,96 190,110 C246,122 280,70 366,60" fill="none" stroke="#5fd9c4" stroke-width="2.6" class="a-d" stroke-dasharray="6 10"/>' +
      '<circle cx="44" cy="180" r="5" fill="#c9fff4"/><circle cx="190" cy="110" r="5" fill="#c9fff4" class="a-p"/><circle cx="366" cy="60" r="5" fill="#c9fff4" class="a-p" style="animation-delay:-.8s"/>' +
      '<g transform="translate(166,86)"><rect x="0" y="0" width="48" height="24" rx="12" fill="#0b1516" stroke="#5fd9c4"/><circle cx="14" cy="12" r="4" fill="#5fd9c4" class="a-p"/><circle cx="26" cy="12" r="4" fill="#5fd9c4" class="a-p" style="animation-delay:-.5s"/><circle cx="38" cy="12" r="4" fill="#5fd9c4" class="a-p" style="animation-delay:-1s"/></g>' +
      mono(292, 186, '300M MILES', 8, '#9ef0e4') + mono(292, 170, '4,000 CARS', 7.5, '#6fb9ae')
    );
  };

  /* starlink-mobile — 위성 → 스마트폰 */
  S['starlink-mobile'] = function () {
    return wrap('starlink-mobile', { c1: '#101c33', c2: '#070b15', acc: '#7fb9ff', lab: 'STARLINK MOBILE · DIRECT TO CELL' },
      '<g transform="translate(196,44)">' +
        '<rect x="-26" y="-8" width="52" height="16" rx="3" fill="#9cc6ff"/>' +
        '<rect x="-44" y="-12" width="16" height="24" rx="2" fill="#5d8fd6" class="a-f"/>' +
        '<rect x="28" y="-12" width="16" height="24" rx="2" fill="#5d8fd6" class="a-f"/>' +
        '<rect x="-8" y="-22" width="16" height="8" rx="2" fill="#d9e9ff"/>' +
      '</g>' +
      '<path d="M196,70 L142,154 M196,70 L236,146 M196,70 L196,156" stroke="#7fb9ff" stroke-width="1.4" class="a-d" stroke-dasharray="4 8" opacity=".8"/>' +
      '<g transform="translate(150,150)"><rect x="0" y="0" width="30" height="54" rx="6" fill="#0d1118" stroke="#bfe0ff" stroke-width="2"/><rect x="4" y="6" width="22" height="38" rx="3" fill="#7fb9ff" opacity=".35"/><circle cx="15" cy="49" r="2" fill="#bfe0ff"/></g>' +
      '<path d="M60,190 q20,-24 40,0 t40,0 t40,0 t40,0 t40,0 t40,0" fill="none" stroke="#7fb9ff" stroke-width="1.4" opacity=".4" class="a-d" stroke-dasharray="4 8"/>' +
      mono(282, 74, '650 SATS', 8, '#bfe0ff') + mono(282, 90, '22M USERS', 8, '#f7efe0') + mono(282, 112, '30 COUNTRIES', 7.5, '#8ea9c9')
    );
  };

  /* megapack — 계통 배터리 랙 */
  S.megapack = function () {
    let racks = '';
    for (let i = 0; i < 4; i++) {
      const h = 40 + i * 22;
      racks += '<rect x="' + (52 + i * 74) + '" y="' + (176 - h) + '" width="58" height="' + h + '" rx="6" fill="#0c1a12" stroke="#7de08f" stroke-width="1.5"/>' +
        '<rect class="a-g" x="' + (58 + i * 74) + '" y="' + (182 - h * 0.8) + '" width="46" height="' + (h * 0.7) + '" rx="3" fill="#7de08f" opacity=".5" style="animation-delay:-' + (i * 0.35).toFixed(1) + 's;transform-origin:50% 100%"/>' +
        mono(81 + i * 74, 196, (i + 1) + '×', 7.5, '#9ef0aa', ' text-anchor="middle"');
    }
    return wrap('megapack', { c1: '#0e2418', c2: '#060f0a', acc: '#7de08f', lab: 'TESLA MEGAPACK · GRID STORAGE · 13.7GWh / Q3' },
      racks +
      '<path d="M360,64 L348,88 H362 L350,112" fill="none" stroke="#c9ffd4" stroke-width="2.4" stroke-linejoin="round" class="a-p"/>' +
      mono(346, 132, '5MWh', 8, '#c9ffd4') + mono(346, 146, 'PER UNIT', 7, '#8fbf99') +
      mono(40, 60, '110 GWh / YR CAPACITY', 7.5, '#9ef0aa')
    );
  };

  /* opus55 — 코딩 단가 40%↓ */
  S.opus55 = function () {
    let lines = '';
    for (let i = 0; i < 5; i++) lines += '<rect x="44" y="' + (70 + i * 16) + '" width="' + (90 + (i * 53) % 86) + '" height="4.5" rx="2.2" fill="#ffb08a" opacity="' + (0.5 - i * 0.06).toFixed(2) + '"/>';
    return wrap('opus55', { c1: '#26160e', c2: '#0d0705', acc: '#ffb08a', lab: 'CLAUDE OPUS 5.5 · AGENT CODING · −40% COST' },
      '<rect x="30" y="44" width="224" height="148" rx="10" fill="#0f0e12" stroke="#ffb08a" stroke-opacity=".55"/>' +
      '<rect x="30" y="44" width="224" height="18" rx="10" fill="#ffb08a" opacity=".13"/>' + lines +
      '<path d="M64,170 C110,170 120,146 150,152 C182,158 196,120 228,110" fill="none" stroke="#ffd9c4" stroke-width="2.2" class="a-d" stroke-dasharray="5 9"/>' +
      '<g transform="translate(282,50)"><rect width="100" height="64" rx="8" fill="#1a120d" stroke="#ffb08a"/><text x="12" y="24" font-size="8" fill="#e8c4ae" font-family="JetBrains Mono, monospace">T-BENCH 4.0</text><text x="12" y="48" font-size="20" font-weight="800" fill="#ffd9c4">66.4%</text></g>' +
      '<g transform="translate(282,132)"><rect width="100" height="46" rx="8" fill="#1a120d" stroke="#ffb08a" opacity=".7"/><text x="12" y="19" font-size="8" fill="#e8c4ae" font-family="JetBrains Mono, monospace">$4 / $20</text><text x="12" y="36" font-size="9" fill="#ffd9c4">−40% COST</text></g>'
    );
  };

  /* gpt6-astra — AGI 궤도 + 위험 고리 */
  S['gpt6-astra'] = function () {
    return wrap('gpt6-astra', { c1: '#251c0c', c2: '#0b0804', acc: '#ffd166', lab: 'GPT-6 ASTRA · AGI ERA · CRITICAL CYBER' },
      '<circle cx="150" cy="118" r="84" fill="none" stroke="#ffd166" stroke-opacity=".25" stroke-width="1.4" class="a-s" stroke-dasharray="3 9"/>' +
      '<circle cx="150" cy="118" r="60" fill="none" stroke="#ffd166" stroke-opacity=".5" stroke-width="1.8" class="a-s" style="animation-direction:reverse;animation-duration:12s" stroke-dasharray="10 7"/>' +
      '<circle cx="150" cy="118" r="34" fill="#ffd166" opacity=".18" class="a-p"/>' +
      '<circle cx="150" cy="118" r="24" fill="#fff1c8"/>' +
      '<path d="M150,34 A84,84 0 0 1 226,86" fill="none" stroke="#ffd166" stroke-width="3.5" stroke-linecap="round"/>' +
      '<circle cx="226" cy="86" r="5" fill="#fff1c8" class="a-p"/>' +
      mono(268, 62, 'FRONTIERMATH', 7.5, '#ffd166') + txt(268, 82, '98%', 16, '#fff1c8', ' font-weight="800"') +
      mono(268, 108, 'ARC-AGI-3', 7.5, '#ffd166') + txt(268, 126, '99.9%', 16, '#fff1c8', ' font-weight="800"') +
      '<rect x="266" y="146" width="112" height="24" rx="6" fill="#2a1210" stroke="#ff7b6e"/><circle cx="280" cy="158" r="4" fill="#ff7b6e" class="a-b"/><text x="292" y="162" font-size="8" fill="#ffb2a8" font-family="JetBrains Mono, monospace">CYBER · CRITICAL</text>'
    );
  };

  /* rubin — 칩 다이 + 웨이퍼/전력 */
  S.rubin = function () {
    return wrap('rubin', { c1: '#0d2418', c2: '#060f0a', acc: '#76e08a', lab: 'NVIDIA RUBIN · WAFER & POWER BOUND' },
      chip(136, 76, 112, '#76e08a') +
      '<path d="M136,108 H248" stroke="#76e08a" stroke-opacity=".4" stroke-dasharray="3 6"/>' +
      '<circle cx="192" cy="132" r="14" fill="none" stroke="#76e08a" class="a-p"/>' +
      '<g transform="translate(296,44)">' +
        '<rect x="0" y="0" width="90" height="10" rx="3" fill="#9ef0aa" opacity=".5"/><rect x="0" y="18" width="74" height="10" rx="3" fill="#9ef0aa" opacity=".7"/><rect x="0" y="36" width="56" height="10" rx="3" fill="#9ef0aa" opacity=".9" class="a-p"/>' +
        mono(0, 66, 'TSMC N3 · 60%', 8, '#c9ffd4') + mono(0, 82, 'CoWoS BOTTLENECK', 7, '#7fbf8e') +
        mono(0, 106, 'CAPEX 2026', 7.5, '#9ef0aa') + txt(0, 124, '$660–690B', 14, '#f7efe0', ' font-weight="800"') +
      '</g>' +
      mono(36, 60, 'RUBIN', 8, '#9ef0aa')
    );
  };

  /* fable5 — 문서 + 수출통제 자물쇠 + 나흘 */
  S.fable5 = function () {
    return wrap('fable5', { c1: '#261611', c2: '#0d0705', acc: '#ff9b7a', lab: 'CLAUDE FABLE 5 · EXPORT CONTROL · 4 DAYS' },
      '<g transform="translate(72,44)"><rect width="124" height="152" rx="8" fill="#141014" stroke="#ff9b7a" stroke-opacity=".6"/>' +
        '<rect x="16" y="22" width="92" height="6" rx="3" fill="#ffb8a0" opacity=".5"/><rect x="16" y="38" width="74" height="6" rx="3" fill="#ffb8a0" opacity=".35"/><rect x="16" y="54" width="86" height="6" rx="3" fill="#ffb8a0" opacity=".35"/><rect x="16" y="70" width="60" height="6" rx="3" fill="#ffb8a0" opacity=".35"/>' +
        '<rect x="34" y="100" width="56" height="42" rx="6" fill="#24130e" stroke="#ffd0bd" stroke-width="2"/><path d="M46,100 V88 Q46,74 62,74 Q78,74 78,88 V100" fill="none" stroke="#ffd0bd" stroke-width="4"/><circle cx="62" cy="120" r="5" fill="#ffd0bd"/>' +
      '</g>' +
      '<path d="M68,212 H336" stroke="#ff9b7a" stroke-width="1.5" stroke-dasharray="6 8" class="a-d"/>' +
      '<circle cx="300" cy="76" r="34" fill="none" stroke="#ff9b7a" stroke-width="2" class="a-s" stroke-dasharray="4 8"/>' +
      txt(300, 82, 'D+4', 18, '#ffd0bd', ' text-anchor="middle" font-weight="800"') +
      mono(262, 140, 'JUN 12–13', 8, '#ff9b7a') + mono(262, 156, 'ACCESS HALTED', 7, '#c9a092') + mono(262, 176, 'JUN 30 LIFTED', 7.5, '#9ef0aa')
    );
  };

  /* ═══════════════ 인류 혁신 18 ═══════════════ */

  S['t1-genai'] = function () {
    return wrap('t1-genai', { c1: '#10233a', c2: '#070d16', acc: '#6fd0ff', lab: '2022.11 · CHATGPT' },
      '<rect x="40" y="60" width="150" height="40" rx="16" fill="#23415e"/><rect x="54" y="74" width="90" height="5" rx="2.5" fill="#9fd8ff" opacity=".7"/>' +
      '<rect x="122" y="112" width="190" height="46" rx="18" fill="#e8f2fb" opacity=".92" class="a-f"/>' +
      '<rect x="140" y="126" width="120" height="5" rx="2.5" fill="#35546f"/><rect x="140" y="138" width="80" height="5" rx="2.5" fill="#35546f" opacity=".7"/>' +
      '<circle cx="272" cy="134" r="4" fill="#23415e" class="a-p"/><circle cx="284" cy="134" r="4" fill="#23415e" class="a-p" style="animation-delay:-.5s"/><circle cx="296" cy="134" r="4" fill="#23415e" class="a-p" style="animation-delay:-1s"/>' +
      mono(40, 50, 'PROMPT → CONVERSATION', 7.5, '#9fd8ff')
    );
  };

  S['t1-comirnaty'] = function () {
    let rungs = '';
    for (let i = 0; i < 10; i++) rungs += '<path d="M' + (62 + i * 12) + ',44 L' + (62 + i * 12) + ',90" stroke="#7ff0c0" stroke-opacity=".5" stroke-width="2"/>';
    return wrap('t1-comirnaty', { c1: '#0e2a26', c2: '#061210', acc: '#7ff0c0', lab: '2020 · mRNA VACCINE · 95%' },
      '<path d="M62,44 C86,60 38,74 62,90 H194 C170,74 218,60 194,44 Z" fill="none" stroke="#b9ffe0" stroke-width="3"/>' + rungs +
      '<g transform="translate(238,48)"><rect width="44" height="112" rx="8" fill="#0e1a1a" stroke="#7ff0c0" stroke-width="2"/><rect x="8" y="8" width="28" height="22" rx="4" fill="#7ff0c0" opacity=".6"/><rect class="a-g" x="8" y="40" width="28" height="64" rx="4" fill="#7ff0c0" opacity=".3" style="transform-origin:50% 100%"/></g>' +
      '<circle cx="340" cy="110" r="34" fill="none" stroke="#7ff0c0" stroke-width="1.8" class="a-p" stroke-dasharray="4 6"/>' +
      txt(340, 116, '95%', 16, '#d0ffe9', ' text-anchor="middle" font-weight="800"') +
      mono(296, 70, '3RD PHASE', 7.5, '#9fdcbf') + mono(296, 166, '44,000 PEOPLE', 7, '#6fb39a')
    );
  };

  S['t1-starlink'] = function () {
    let sats = '';
    for (let i = 0; i < 3; i++) sats += '<ellipse cx="210" cy="126" rx="' + (178 - i * 44) + '" ry="' + (44 - i * 10) + '" fill="none" stroke="#7fb9ff" stroke-opacity=".35" stroke-width="1.2" transform="rotate(' + (-18 + i * 16) + ' 210 126)"/>';
    for (let i = 0; i < 12; i++) { const a = i * 0.62, rr = 120 + (i % 3) * 38; sats += '<circle cx="' + (210 + Math.cos(a) * rr).toFixed(0) + '" cy="' + (126 + Math.sin(a) * rr * 0.34).toFixed(0) + '" r="2.6" fill="#c9e2ff" class="a-p" style="animation-delay:-' + (i * 0.25).toFixed(1) + 's"/>'; }
    return wrap('t1-starlink', { c1: '#0c1b36', c2: '#060a14', acc: '#7fb9ff', lab: '2019→2021 · LEO CONSTELLATION' },
      '<circle cx="210" cy="126" r="46" fill="#12345e"/>' +
      '<path d="M164,118 Q210,98 256,118" fill="none" stroke="#bfe0ff" stroke-opacity=".5" stroke-width="2"/>' +
      '<path d="M168,140 Q210,128 252,140" fill="none" stroke="#bfe0ff" stroke-opacity=".35" stroke-width="2"/>' +
      sats +
      '<circle cx="120" cy="86" r="4" fill="#fff" class="a-p"/>' +
      mono(300, 52, '60 → 10,000+', 8, '#bfe0ff') + mono(300, 68, 'SATELLITES', 7, '#7f9bc0')
    );
  };

  S['t1-model3'] = function () {
    return wrap('t1-model3', { c1: '#1d1620', c2: '#09070b', acc: '#ff8d7a', lab: '2016→2017 · ELECTRIC CAR · 320K ORDERS' },
      '<path d="M0,170 H420" stroke="#ff8d7a" stroke-opacity=".35" stroke-width="2"/>' +
      car(74, 92, '#ff9d8c', 1.35) +
      '<g transform="translate(330,94)"><path d="M0,32 L0,10 L14,-4 L30,-4 L30,32 Z" fill="#ffd0c6" opacity=".75" class="a-p"/><path d="M15,0 L15,-12 L24,-12 L24,0" fill="none" stroke="#ffd0c6" stroke-width="3"/></g>' +
      mono(268, 68, '320,000', 15, '#ffe0d8') + mono(268, 84, 'RESERVATIONS / WEEK', 7, '#c9a09a') +
      mono(268, 110, 'FIRST DELIVERY', 7.5, '#ffb8ac') + mono(268, 126, '2017.07', 9, '#f7efe0')
    );
  };

  S['t1-falcon9'] = function () {
    return wrap('t1-falcon9', { c1: '#101a2c', c2: '#06090f', acc: '#8fc2ff', lab: '2015→2017 · FALCON 9 · REUSABLE' },
      '<path d="M0,188 H420" stroke="#8fc2ff" stroke-opacity=".45" stroke-width="2"/>' +
      '<g class="a-sw"><rect x="184" y="40" width="26" height="100" rx="4" fill="#dbe9fb"/><path d="M184,60 L170,88 H184 M210,60 L224,88 H210" fill="#7fa8dd"/>' +
        '<path d="M197,140 q-8,18 0,34 q8,-16 0,-34 Z" fill="#ffb36b" class="a-p"/></g>' +
      '<path d="M120,188 L150,176 L150,188 M240,188 L264,176 L264,188" stroke="#8fc2ff" stroke-width="2" fill="none"/>' +
      mono(262, 60, 'ORBITAL', 7.5, '#9fc9ff') + mono(262, 76, 'REFLIGHT', 7.5, '#9fc9ff') + txt(262, 104, '2017.03', 14, '#dbe9fb', ' font-weight="800"') +
      mono(48, 92, '1ST LANDING', 7, '#7fa8dd') + mono(48, 106, '2015.12.21', 8, '#dbe9fb')
    );
  };

  S['t1-alphago'] = function () {
    let stones = '';
    const pos = [[3, 3, '#e8eef5'], [4, 4, '#20242c'], [2, 4, '#20242c'], [5, 3, '#e8eef5'], [3, 6, '#20242c'], [6, 5, '#e8eef5'], [1, 2, '#20242c'], [5, 6, '#e8eef5']];
    pos.forEach(function (p, i) { stones += '<circle cx="' + (92 + p[0] * 24) + '" cy="' + (64 + p[1] * 24) + '" r="10" fill="' + p[2] + '" stroke="#8a94a3" stroke-width="1"' + (i === 1 ? ' class="a-p"' : '') + '/>'; });
    let lines = '';
    for (let i = 0; i <= 8; i++) lines += 'M' + (92 + i * 24) + ',64 V256 M92,' + (64 + i * 24) + ' H284 ';
    return wrap('t1-alphago', { c1: '#241f14', c2: '#0c0a05', acc: '#e8c97a', lab: '2016.03 · ALPHAGO · MOVE 37' },
      '<rect x="84" y="56" width="208" height="160" fill="#1a160e" stroke="#e8c97a" stroke-opacity=".5"/>' +
      '<path d="' + lines + '" stroke="#e8c97a" stroke-opacity=".2" fill="none"/>' + stones +
      '<circle cx="188" cy="136" r="14" fill="none" stroke="#ffe9a8" class="a-p" stroke-width="1.6"/>' +
      mono(304, 72, 'MOVE 37', 8, '#ffe9a8') + mono(304, 88, '4–1 vs LEE', 8, '#e8c97a') + mono(304, 112, '10⁷⁰', 12, '#f7efe0') + mono(304, 126, 'POSITIONS?', 6.5, '#b9a57a')
    );
  };

  S['t1-ethereum-genesis'] = function () {
    return wrap('t1-ethereum-genesis', { c1: '#151b36', c2: '#080a14', acc: '#9aa8ff', lab: '2015.07 · ETHEREUM GENESIS' },
      '<g transform="translate(150,118)"><path d="M0,-70 L54,0 L0,26 L-54,0 Z" fill="#9aa8ff" opacity=".85" class="a-f"/><path d="M0,32 L54,4 L0,70 L-54,4 Z" fill="#c9d2ff" opacity=".7"/><path d="M0,-70 L54,0 L0,26 Z" fill="#6f7be0" opacity=".6"/></g>' +
      '<g transform="translate(258,64)"><rect width="112" height="26" rx="5" fill="#0d1224" stroke="#9aa8ff"/><text x="10" y="17" font-size="8" fill="#c9d2ff" font-family="JetBrains Mono, monospace">BLOCK #0</text></g>' +
      '<g transform="translate(258,104)"><rect width="112" height="26" rx="5" fill="#0d1224" stroke="#6f7be0"/><text x="10" y="17" font-size="8" fill="#aeb8ee" font-family="JetBrains Mono, monospace">SMART CONTRACT</text></g>' +
      '<g transform="translate(258,144)"><rect width="112" height="26" rx="5" fill="#0d1224" stroke="#6f7be0"/><text x="10" y="17" font-size="8" fill="#aeb8ee" font-family="JetBrains Mono, monospace">WORLD COMPUTER</text></g>' +
      '<path d="M204,118 H258 M204,118 C228,118 228,77 258,77 M204,118 C228,118 228,157 258,157" stroke="#9aa8ff" stroke-opacity=".45" fill="none" class="a-d" stroke-dasharray="4 8"/>'
    );
  };

  S['t1-crispr'] = function () {
    let rungs = '';
    for (let i = 0; i < 10; i++) rungs += '<path d="M' + (120 + i * 14) + ',58 L' + (120 + i * 14) + ',178" stroke="#7ff0c0" stroke-opacity=".45" stroke-width="2"/>';
    return wrap('t1-crispr', { c1: '#0e2a22', c2: '#06110d', acc: '#7ff0c0', lab: '2012 · CRISPR-CAS9 · GENE EDITING' },
      '<path d="M120,50 C160,80 160,110 200,128 C240,146 240,176 280,206" fill="none" stroke="#b9ffe0" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M280,50 C240,80 240,110 200,128 C160,146 160,176 120,206" fill="none" stroke="#4fc797" stroke-width="4.5" stroke-linecap="round"/>' +
      rungs +
      '<g transform="translate(200,128) rotate(-30)" class="a-sw"><circle cx="-10" cy="0" r="7" fill="none" stroke="#ffe27a" stroke-width="2.4"/><circle cx="10" cy="0" r="7" fill="none" stroke="#ffe27a" stroke-width="2.4"/><path d="M-15,-7 L-26,-16 M15,-7 L26,-16" stroke="#ffe27a" stroke-width="2.6" stroke-linecap="round"/></g>' +
      '<circle cx="200" cy="128" r="20" fill="none" stroke="#ffe27a" class="a-p"/>' +
      mono(300, 66, 'CUT → EDIT → PASTE', 7.5, '#9fdcbf') + mono(300, 90, '2 GENES', 8, '#d0ffe9')
    );
  };

  S['t1-bitcoin-genesis'] = function () {
    return wrap('t1-bitcoin-genesis', { c1: '#241c0d', c2: '#0c0903', acc: '#f0b95c', lab: '2009.01 · BITCOIN GENESIS' },
      '<g class="a-f">' + coin(160, 112, 56, '#f0b95c', '₿', true) + '</g>' +
      '<g transform="translate(240,52)"><rect width="132" height="22" rx="5" fill="#120f08" stroke="#f0b95c" opacity=".9"/><text x="8" y="15" font-size="7.5" fill="#ffe1a8" font-family="JetBrains Mono, monospace">GENESIS · 0000000000</text></g>' +
      '<g transform="translate(240,84)"><rect width="132" height="22" rx="5" fill="#120f08" stroke="#f0b95c" opacity=".7"/><text x="8" y="15" font-size="7.5" fill="#ffe1a8" font-family="JetBrains Mono, monospace">BLOCK 1 · HALVING</text></g>' +
      '<g transform="translate(240,116)"><rect width="132" height="22" rx="5" fill="#120f08" stroke="#f0b95c" opacity=".55"/><text x="8" y="15" font-size="7.5" fill="#ffe1a8" font-family="JetBrains Mono, monospace">21,000,000 CAP</text></g>' +
      '<g transform="translate(240,148)"><rect width="132" height="22" rx="5" fill="#120f08" stroke="#f0b95c" opacity=".4"/><text x="8" y="15" font-size="7.5" fill="#ffe1a8" font-family="JetBrains Mono, monospace">NO BANK · CODE ONLY</text></g>' +
      '<path d="M216,112 H240" stroke="#f0b95c" class="a-d" stroke-dasharray="4 7"/>'
    );
  };

  S['t1-smartphone'] = function () {
    return wrap('t1-smartphone', { c1: '#1a1c26', c2: '#08090d', acc: '#9fd0ff', lab: '2007~2010 · iPHONE · ALWAYS ONLINE' },
      '<g transform="translate(126,36)"><rect width="94" height="168" rx="16" fill="#0d1016" stroke="#9fd0ff" stroke-width="2"/><rect x="8" y="22" width="78" height="118" rx="4" fill="#152235"/>' +
      '<circle cx="24" cy="42" r="7" fill="#9fd0ff" class="a-p"/><circle cx="46" cy="42" r="7" fill="#7fa8d8" class="a-p" style="animation-delay:-.5s"/><circle cx="68" cy="42" r="7" fill="#5d80ad" class="a-p" style="animation-delay:-1s"/>' +
      '<rect x="14" y="62" width="18" height="18" rx="4" fill="#2b4568"/><rect x="38" y="62" width="18" height="18" rx="4" fill="#3a5d88"/><rect x="62" y="62" width="18" height="18" rx="4" fill="#2b4568"/>' +
      '<rect x="14" y="88" width="66" height="6" rx="3" fill="#3a5d88"/><rect x="14" y="102" width="48" height="6" rx="3" fill="#2b4568"/>' +
      '<circle cx="47" cy="154" r="5" fill="none" stroke="#9fd0ff"/></g>' +
      '<path d="M228,92 q20,-22 40,0 t40,0 t40,0" fill="none" stroke="#9fd0ff" stroke-width="2" class="a-d" stroke-dasharray="4 8"/>' +
      mono(232, 64, '3G · APP STORE', 8, '#bfe0ff') + mono(232, 132, '2007 → 2010', 8, '#9fd0ff') + mono(232, 150, 'POCKET COMPUTER', 7, '#6f90b3')
    );
  };

  S['t1-aws'] = function () {
    let leds = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) leds += '<circle cx="' + (118 + c * 22) + '" cy="' + (76 + r * 38) + '" r="3.4" fill="#7ff0c0" class="a-b" style="animation-delay:-' + ((r + c) * 0.3).toFixed(1) + 's"/>';
    return wrap('t1-aws', { c1: '#10242c', c2: '#060f13', acc: '#7ff0c0', lab: '2006→2015 · AWS · CLOUD BY DEFAULT' },
      '<g transform="translate(96,48)"><rect width="122" height="130" rx="8" fill="#0c1519" stroke="#7ff0c0" stroke-width="1.6"/>' +
      '<path d="M0,38 H122 M0,76 H122" stroke="#7ff0c0" stroke-opacity=".35"/>' + leds + '</g>' +
      '<path d="M236,96 a26,26 0 0 1 10,-50 a34,34 0 0 1 64,8 a22,22 0 0 1 -4,42 Z" fill="#0c1d21" stroke="#9ff5d6" stroke-width="2" class="a-f"/>' +
      mono(252, 82, 'EC2 · S3', 8, '#c9ffe9') +
      mono(252, 128, 'RENT', 8, '#7ff0c0') + mono(252, 142, 'NOT BUY', 8, '#f7efe0') +
      '<path d="M218,112 H240" stroke="#7ff0c0" class="a-d" stroke-dasharray="4 7"/>'
    );
  };

  S['t1-gps'] = function () {
    return wrap('t1-gps', { c1: '#0e1f2e', c2: '#060b12', acc: '#8fd3ff', lab: '2000 · GPS · SELECTIVE AVAILABILITY OFF' },
      '<g transform="translate(86,40)"><rect x="-20" y="-8" width="40" height="16" rx="3" fill="#9fd0ff"/><rect x="-34" y="-12" width="12" height="24" rx="2" fill="#5d8fcc" class="a-f"/><rect x="22" y="-12" width="12" height="24" rx="2" fill="#5d8fcc" class="a-f"/></g>' +
      '<path d="M86,64 L170,150 M86,64 L214,120 M86,64 L120,164" stroke="#8fd3ff" stroke-width="1.3" class="a-d" stroke-dasharray="4 8" opacity=".75"/>' +
      '<path d="M200,186 C190,170 190,158 200,148 C210,158 210,170 200,186 Z" fill="#c9e9ff"/><circle cx="200" cy="162" r="4" fill="#12324a"/>' +
      '<circle cx="200" cy="164" r="20" fill="none" stroke="#8fd3ff" class="a-p"/><circle cx="200" cy="164" r="34" fill="none" stroke="#8fd3ff" opacity=".4" class="a-p" style="animation-delay:-.7s"/>' +
      '<path d="M40,196 H380" stroke="#8fd3ff" stroke-opacity=".3"/>' +
      mono(258, 74, '24 SATS', 8, '#c9e9ff') + mono(258, 92, '1→3 m ACCURACY', 7, '#7fa8c9') + mono(258, 116, 'MAP · LOGISTICS', 7.5, '#9fd0ff') + mono(258, 130, 'RIDE-HAILING', 7.5, '#9fd0ff')
    );
  };

  S['t1-internet'] = function () {
    return wrap('t1-internet', { c1: '#1a2130', c2: '#080b11', acc: '#9fc4ff', lab: '1995 · WINDOWS 95 · GUI + BROWSER' },
      '<rect x="52" y="44" width="290" height="160" rx="6" fill="#0d1119" stroke="#9fc4ff" stroke-width="1.8"/>' +
      '<rect x="52" y="44" width="290" height="22" rx="6" fill="#2a4a7a"/>' +
      '<rect x="256" y="48" width="16" height="14" fill="#9fc4ff" opacity=".5"/><rect x="276" y="48" width="16" height="14" fill="#9fc4ff" opacity=".5"/><rect x="296" y="48" width="16" height="14" fill="#ff8f7c"/>' +
      '<rect x="72" y="82" width="80" height="66" rx="4" fill="#1c2c46" stroke="#9fc4ff" opacity=".6"/>' + mono(82, 106, 'MY PC', 7.5, '#bfe0ff') +
      '<rect x="168" y="82" width="80" height="66" rx="4" fill="#1c2c46" stroke="#9fc4ff" opacity=".6" class="a-p"/>' + mono(178, 106, 'BROWSER', 7.5, '#bfe0ff') +
      '<rect x="264" y="82" width="62" height="66" rx="4" fill="#1c2c46" stroke="#9fc4ff" opacity=".35"/>' +
      '<rect x="72" y="162" width="250" height="10" rx="5" fill="#9fc4ff" opacity=".25"/><rect class="a-p" x="72" y="162" width="120" height="10" rx="5" fill="#9fc4ff" opacity=".55"/>' +
      mono(70, 60, 'START', 8, '#dbe9ff')
    );
  };

  S['t1-li-ion'] = function () {
    let cells = '';
    for (let i = 0; i < 4; i++) cells += '<rect class="a-g" x="' + (70 + i * 66) + '" y="' + (150 - i * 16) + '" width="50" height="' + (46 + i * 16) + '" rx="6" fill="#7de08f" opacity="' + (0.5 + i * 0.12).toFixed(2) + '" style="animation-delay:-' + (i * 0.3).toFixed(1) + 's;transform-origin:50% 100%"/>';
    return wrap('t1-li-ion', { c1: '#0f2716', c2: '#06100a', acc: '#7de08f', lab: '1991 · SONY LI-ION · RECHARGEABLE' },
      '<rect x="56" y="64" width="268" height="122" rx="10" fill="none" stroke="#7de08f" stroke-width="2"/>' +
      '<rect x="324" y="104" width="14" height="42" rx="4" fill="#7de08f" opacity=".7"/>' +
      cells +
      '<path d="M350,62 L334,96 H356 L340,132" fill="none" stroke="#c9ffd4" stroke-width="2.4" stroke-linejoin="round" class="a-p"/>' +
      mono(70, 52, 'ENERGY · POCKET → CAR', 7.5, '#9ef0aa')
    );
  };

  S['t1-pc'] = function () {
    return wrap('t1-pc', { c1: '#1c1f28', c2: '#090a0e', acc: '#c9c4b6', lab: '1981 · IBM PC · DESKTOP COMPUTER' },
      '<rect x="96" y="42" width="150" height="104" rx="8" fill="#0d1016" stroke="#c9c4b6" stroke-width="2"/>' +
      '<rect x="110" y="56" width="122" height="72" rx="3" fill="#0f2a24" stroke="#7ff0c0" opacity=".8"/>' +
      mono(120, 78, 'A> DIR', 8, '#9ff5d6') + mono(120, 94, 'IBM PC 1981', 8, '#9ff5d6', ' class="a-b"') + mono(120, 110, '16K RAM · 4.77MHz', 7, '#6fbfa5') +
      '<rect x="150" y="146" width="42" height="14" fill="#2a2e38"/>' +
      '<rect x="70" y="160" width="230" height="34" rx="5" fill="#171a22" stroke="#c9c4b6" opacity=".65"/>' +
      '<path d="M86,172 H284 M86,182 H284" stroke="#c9c4b6" opacity=".22"/>' +
      '<rect x="300" y="52" width="76" height="30" rx="4" fill="#10141b" stroke="#c9c4b6" opacity=".5"/><rect x="300" y="90" width="76" height="30" rx="4" fill="#10141b" stroke="#c9c4b6" opacity=".35"/>' +
      mono(310, 71, 'KEYBOARD', 7, '#d8d4c8') + mono(310, 109, 'MONITOR', 7, '#d8d4c8')
    );
  };

  S['t1-cpu'] = function () {
    return wrap('t1-cpu', { c1: '#1a2410', c2: '#080c04', acc: '#c8e06a', lab: '1971 · INTEL 4004 · 2,300 TRANSISTORS' },
      chip(142, 66, 136, '#c8e06a') +
      txt(210, 142, '4004', 24, '#e9f5b0', ' text-anchor="middle" font-weight="800"') +
      mono(300, 72, '4-BIT', 8, '#d8eb9a') + mono(300, 88, '740 kHz', 8, '#f7efe0') + mono(300, 110, '2,300', 9, '#d8eb9a') + mono(300, 124, 'TRANSISTORS', 7, '#9fb06a') +
      mono(40, 72, 'FIRST', 8, '#c8e06a') + mono(40, 86, 'MICROPROCESSOR', 7.5, '#f7efe0')
    );
  };

  S['t1-container'] = function () {
    let boxes = '';
    const cols = ['#ff9b7a', '#7fb9ff', '#7de08f', '#f0cf7a', '#b99cff'];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) boxes += '<rect x="' + (96 + c * 32) + '" y="' + (94 + r * 22) + '" width="28" height="18" rx="2" fill="' + cols[(r + c) % 5] + '" opacity=".78"/>';
    return wrap('t1-container', { c1: '#101c2a', c2: '#060b11', acc: '#8fc2ff', lab: '1956 · IDEAL-X CONTAINER · 1 BOX' },
      boxes +
      '<path d="M60,160 H330 L360,190 H40 Z" fill="#16283c" stroke="#8fc2ff" stroke-width="1.6"/>' +
      '<path d="M196,160 V118 H214 V160" fill="#0d1824" stroke="#8fc2ff"/>' +
      '<path d="M0,198 q20,-8 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0" fill="none" stroke="#8fc2ff" stroke-width="1.6" opacity=".5" class="a-d" stroke-dasharray="5 9"/>' +
      '<path d="M196,118 L300,64 M196,118 L96,72" stroke="#8fc2ff" stroke-width="2"/>' +
      mono(304, 54, 'STANDARD BOX', 7.5, '#bfe0ff') + mono(40, 76, 'US$ · DAYS', 7.5, '#8fc2ff')
    );
  };

  S['t1-ford'] = function () {
    return wrap('t1-ford', { c1: '#241c12', c2: '#0c0804', acc: '#e8b85c', lab: '1913 · FORD MODEL T · 12h28m → 93min' },
      '<path d="M0,170 H420" stroke="#e8b85c" stroke-opacity=".4" stroke-width="2"/>' +
      '<g class="a-dr">' +
        '<g transform="translate(60,98)"><path d="M6,54 V22 Q6,14 14,14 H40 V30 H76 Q90,30 96,42 L104,54 Z" fill="#2a1f12" stroke="#e8b85c" stroke-width="2"/><circle cx="30" cy="58" r="10" fill="#0b0906" stroke="#e8b85c" stroke-width="2"/><circle cx="82" cy="58" r="10" fill="#0b0906" stroke="#e8b85c" stroke-width="2"/></g>' +
        '<g transform="translate(222,98)"><path d="M6,54 V22 Q6,14 14,14 H40 V30 H76 Q90,30 96,42 L104,54 Z" fill="#2a1f12" stroke="#e8b85c" stroke-width="2"/><circle cx="30" cy="58" r="10" fill="#0b0906" stroke="#e8b85c" stroke-width="2"/><circle cx="82" cy="58" r="10" fill="#0b0906" stroke="#e8b85c" stroke-width="2"/></g>' +
        '<g transform="translate(384,98)"><path d="M6,54 V22 Q6,14 14,14 H40 V30 H76 Q90,30 96,42 L104,54 Z" fill="#2a1f12" stroke="#e8b85c" stroke-width="2"/><circle cx="30" cy="58" r="10" fill="#0b0906" stroke="#e8b85c" stroke-width="2"/><circle cx="82" cy="58" r="10" fill="#0b0906" stroke="#e8b85c" stroke-width="2"/></g>' +
      '</g>' +
      '<path d="M0,188 H420" stroke="#e8b85c" stroke-dasharray="10 10" opacity=".45"/>' +
      mono(46, 60, 'ASSEMBLY LINE', 7.5, '#f0cf8a') + txt(300, 64, '93 MIN', 20, '#ffe1a8', ' font-weight="800"') + mono(300, 78, 'FROM 12h 28m', 7, '#b99e6a')
    );
  };

  /* fallback */
  S.fallback = function () {
    return wrap('fallback', { c1: '#121a26', c2: '#070b12', acc: '#e8b85c', lab: 'TECH OBSERVATORY' },
      '<circle cx="210" cy="118" r="56" fill="none" stroke="#f7efe0" stroke-opacity=".35" stroke-width="1.4" class="a-p"/>' +
      '<circle cx="210" cy="118" r="24" fill="none" stroke="#c33d28" stroke-width="2"/>' +
      '<circle cx="210" cy="118" r="5" fill="#f7efe0"/>'
    );
  };

  return S;
})();

