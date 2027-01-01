/* ════════════════════════════════════════════════════════════════════════
   요즘 세상 어디까지 왔지? × THESE DAYS — 화면 만들기 (좌우 스플릿 매거진 + 모바일 피드)
   · 요즘 생태계 3체제 — 채널 스위처(요즘 미장 · 요즘 세상 · 요즘 캠핑 /plaza).
     요즘 미장(yomi)·요즘 세상(yose, includes:["yogi"] 로 기존 요기 카드·필름 통합) 2채널은 이 페이지 안에서 필터,
     요즘 캠핑은 /plaza. 각 카드의 channel 필드로 채널을 가르고 ?ch=<key> · #<id> 딥링크를 지원한다.
     (기존 요기 요청 ?ch=yogi · 해시 #yogi-… 는 자동으로 요즘 세상(yose) 탭으로 해석한다) — v2.14
   · 3단 반응형 — PC(≥1100px): 상단 한 줄 타이틀 바 · 왼쪽 뷰어(영상 고정 + 옆 독립 스크롤 설명) · 오른쪽 큰 목록 패널
   · 폴드 펼침·태블릿(700~1099px): 같은 스플릿을 쓰되 왼쪽 칸은 영상 → 컨트롤 → 설명 한 줄기 세로 스크롤 · 오른쪽 목록 42%
   · 폰(<700px): 최신 필름 #017 → #012 피드 → 아카이브 33장(아코디언)
   · 데이터: CARDS(전체 54 = 요미 4 + 요세 5 + 요기 45(필름 12 + 아카이브 33)) · T1(18)
   · '봤어요' 는 카드별 localStorage(seen_<id>), 탭은 sessionStorage(witw_tab)
   ════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function stripTags(s) { return String(s == null ? '' : s).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); }
  function catLabel(key) { for (var i = 0; i < CATS.length; i++) { if (CATS[i].key === key) { return CATS[i].label; } } return key; }
  function dotDate(d) { return String(d).replace(/-/g, '.'); }
  function ariaDate(d) { var p = String(d).split('-'); return p[0] + '년 ' + parseInt(p[1], 10) + '월 ' + parseInt(p[2], 10) + '일'; }
  function sceneHTML(key) { var fn = ART[key] || ART.fallback; return '<div class="art" data-art="' + key + '" aria-hidden="true">' + fn() + '</div>'; }
  function reducedMotion() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  /* 스플릿(데스크톱 뷰어 + 오른쪽 목록) 모드 = 700px 이상(폴드 펼침·태블릿·PC). 그 아래(<700px)는 피드형 */
  function mqDesktop() { return window.matchMedia('(min-width:700px)'); }

  /* ── localStorage / sessionStorage helpers ── */
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) {} }
  function ssGet(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) {} }
  function readSeen(id) { return lsGet('seen_' + id) === '1'; }
  function writeSeen(id, val) { if (val) { lsSet('seen_' + id, '1'); } else { lsDel('seen_' + id); } }

  /* ── 데이터 파생 ── */
  var ALL = CARDS.slice();
  var FILMS = ALL.filter(function (c) { return !!c.video; });
  var ARCH = ALL.filter(function (c) { return !c.video; });
  var CARD_BY = {};
  ALL.forEach(function (c) { CARD_BY[c.id] = c; });
  var T1_BY = {};
  T1.forEach(function (t) { t._sid = 't1-' + t.id; T1_BY[t._sid] = t; });

  /* ── 요즘 생태계 3체제 — 요즘 미장(yomi) · 요즘 세상(yose) 2채널은 이 페이지 안에서, 요즘 캠핑은 /plaza ──
     v2.14 — CHANNELS[i].includes 로 합친 자리(예: yose.includes=["yogi"])는 탭·채널 카드 필터에서 같은 탭으로 본다.
     데이터의 card.channel 값은 그대로 두어 기존 #yogi-… 해시·필름 번호가 깨지지 않게 한다. */
  var CHAN_BY = {};
  var CHAN_ALIAS = {};
  CHANNELS.forEach(function (c) { CHAN_BY[c.key] = c; (c.includes || []).forEach(function (k) { CHAN_ALIAS[k] = c.key; }); });
  function tabKeyOf(k) { return CHAN_ALIAS[k] || k; }
  function chanOf(c) { return tabKeyOf((c && c.channel) || 'yose'); }
  function chanByKey(k) { return CHAN_BY[tabKeyOf(k)] || CHAN_BY.yose; }
  function channelCards(k) { var key = tabKeyOf(k); return ALL.filter(function (c) { return chanOf(c) === key; }); }

  var state = { tab: 't2026', channel: 'yose', open2026: '', openT1: T1[0] ? T1[0]._sid : '', filter: 'all', filterM: 'all' };

  var viewer = $('viewer'), listpanel = $('listpanel'), feed = $('feed');
  var vp2026 = $('vp2026'), vpT1 = $('vpT1');
  var lp2026 = $('lp2026'), lpT1 = $('lpT1');
  var fp2026 = $('fp2026'), fpT1 = $('fpT1');
  var listToggle = $('listToggle'), drawerScrim = $('drawerScrim');

  /* ══════════════ 공통 조각 ══════════════ */
  function mediaOf(c) { return c.media || { type: 'motion', scene: c.scene || c.id }; }
  function filmNo(c) { return String(c.film || '').replace(/^SIGNAL\s*/, ''); }
  function fullTitle(c) { return String(c.title).replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ').trim(); }
  function shortTitle(c) { var first = String(c.title).split(/<br\s*\/?>/i)[0]; return stripTags(first).replace(/[,\s·]+$/g, ''); }
  function dateText(c) { return c.monthOnly ? (c.ym || dotDate(c.date)) : dotDate(c.date); }
  function dowText(c) { return c.monthOnly ? '' : (c.dow || ''); }
  function thumbHTML(c) {
    var m = mediaOf(c);
    if (m.type === 'webp') { return '<img src="' + esc(m.src) + '" alt="' + esc(m.alt || '') + '" loading="lazy" decoding="async">'; }
    return sceneHTML(m.scene || c.scene || c.id);
  }
  function badgeFilmHTML(c) {
    return '<span class="lc-badge"><i aria-hidden="true">▶</i>' + esc(filmNo(c)) + (c.filmLen ? '<em>' + esc(c.filmLen) + '</em>' : '') + '</span>';
  }
  function linksHTML(links) {
    if (!links || !links.length) { return ''; }
    var h = '<div class="links">';
    links.forEach(function (l) {
      h += '<a class="btn-link' + (l.ghost ? ' ghost' : '') + '" href="' + esc(l.href) + '" target="_blank" rel="noopener noreferrer">' +
        '<span>' + l.label + '<small>' + l.sub + '</small></span><span class="arr" aria-hidden="true">↗</span></a>';
    });
    return h + '</div>';
  }
  function whyList(arr) { return '<ul class="why-list">' + (arr || []).map(function (w) { return '<li>' + w + '</li>'; }).join('') + '</ul>'; }
  function watchList(arr) { return '<ul class="watch-list">' + (arr || []).map(function (w) { return '<li>' + w + '</li>'; }).join('') + '</ul>'; }

  /* v2.10 — 한 줄 핵심: points(짧은 번호 리스트 3~4줄)가 있으면 번호 리스트로, 없으면 기존 한 줄 문장 */
  function coreHTML(c) {
    var h = '<div class="core-box"><span class="core-k">한 줄 핵심</span>';
    if (c.points && c.points.length) {
      h += '<ol class="core-list">' + c.points.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ol>';
    } else {
      h += '<p class="core">' + c.one + '</p>';
    }
    return h + '</div>';
  }
  /* v2.10 — 본문: 굵은 소제목 + 짧은 불릿 2~3개 (통문단 금지) */
  function sectHTML(arr) {
    var h = '';
    (arr || []).forEach(function (s) {
      h += '<div class="wsec"><h4 class="wh">' + s.h + '</h4><ul class="wbul">' +
        (s.b || []).map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul></div>';
    });
    return h;
  }
  function descHTML(c) {
    var h = '<div class="desc">';
    h += coreHTML(c);
    if (c.sections && c.sections.length) {
      h += '<span class="sec">' + esc(c.whatTitle || '핵심') + '</span>' + sectHTML(c.sections);
    } else if (c.what && c.what.length) {
      h += '<span class="sec">' + esc(c.whatTitle || '이게 뭐냐면') + '</span>';
      c.what.forEach(function (p) { h += '<p class="txt">' + p + '</p>'; });
    }
    if (c.fp) { h += '<span class="sec blue">제1원칙 한 줄</span><p class="fpbox">' + c.fp + '</p>'; }
    if (c.life) { h += '<span class="sec">그래서 내 삶엔?</span><p class="life">' + c.life + '</p>'; }
    if (c.watch && c.watch.length) { h += '<span class="sec green">앞으로 볼 것</span>' + watchList(c.watch); }
    if (c.note && c.note.length) { h += '<span class="sec">참고</span>' + watchList(c.note); }
    h += linksHTML(c.links);
    h += '<p class="source"><b>출처</b> · ' + c.source + '</p>';
    return h + '</div>';
  }
  function descT1HTML(t) {
    var h = '<div class="desc">';
    h += '<div class="core-box"><span class="core-k">한 줄 요약</span><p class="core">' + t.sub + '</p></div>';
    h += '<span class="sec">핵심 근거</span>' + whyList(t.why);
    h += '<span class="sec blue">제1원칙 포인트</span><p class="fpbox">' + t.fp + '</p>';
    if (t.crit && t.crit.length) { h += '<span class="sec green">' + esc(t.extraTitle || '검증 지표') + '</span>' + watchList(t.crit); }
    h += '<p class="source"><b>출처</b> · ' + t.src + '</p>';
    return h + '</div>';
  }
  function seenBigHTML(id) {
    return '<div class="vw-end"><button class="seen-btn seen-big" type="button" data-seen="' + id + '" aria-pressed="false">' +
      '<span class="sb-txt"><b>봤어요</b><small>다 봤으면 체크해 두세요 — 이 브라우저에 저장돼요</small></span>' +
      '<span class="box" aria-hidden="true"></span></button></div>';
  }

  /* ══════════════ 2026 변화 — 다음 이야기 ══════════════ */
  function pool2026() {
    var base = channelCards(state.channel);
    if (state.filter !== 'all') {
      var f = base.filter(function (x) { return x.cat === state.filter; });
      if (f.length) { return f; }
    }
    return base;
  }
  function nextCard(c) {
    var pool = pool2026();
    if (!pool.length) { return c; }
    var i = pool.indexOf(c);
    if (i < 0) { pool = channelCards(state.channel); i = pool.indexOf(c); }
    if (i < 0) { return pool[0]; }
    return pool[(i + 1) % pool.length];
  }
  function prevCard(c) {
    var pool = pool2026();
    if (!pool.length) { return c; }
    var i = pool.indexOf(c);
    if (i < 0) { pool = channelCards(state.channel); i = pool.indexOf(c); }
    if (i < 0) { return pool[0]; }
    return pool[(i - 1 + pool.length) % pool.length];
  }
  function nextHTML(c) {
    var n = nextCard(c);
    var label = n.video ? (esc(filmNo(n)) + ' ' + esc(shortTitle(n))) : (esc(dotDate(n.date).slice(5)) + ' ' + esc(shortTitle(n)));
    return '<a class="next-story" href="#" data-next="' + esc(n.id) + '">' +
      '<span class="ns-k">NEXT STORY · 다음 이야기</span>' +
      '<span class="ns-t">' + label + '</span>' +
      '<span class="ns-arr" aria-hidden="true">→</span></a>';
  }
  function nextT1(t) {
    var i = T1.indexOf(t);
    return T1[(i + 1) % T1.length];
  }
  function prevT1(t) {
    var i = T1.indexOf(t);
    return T1[(i - 1 + T1.length) % T1.length];
  }
  function nextT1HTML(t) {
    var n = nextT1(t);
    return '<a class="next-story" href="#" data-next1="' + esc(n._sid) + '">' +
      '<span class="ns-k">NEXT TIMELINE · 다음 관측점</span>' +
      '<span class="ns-t"><i>' + esc(n.num) + '</i>' + esc(n.year) + ' ' + esc(shortTitle(n)) + '</span>' +
      '<span class="ns-arr" aria-hidden="true">→</span></a>';
  }

  /* ══════════════ 후보 2 — 뷰어 공통 조각 (영상 칸 + 옆 설명 칸) ══════════════ */
  var ICON_SOUND = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor"/><path class="i-off" d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="i-on" d="M15.5 9a4.2 4.2 0 010 6M18 6.5a7.6 7.6 0 010 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  var ICON_FS = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M14 4h6v6M20 4l-7.5 7.5M10 20H4v-6M4 20l7.5-7.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function soundBtnHTML(extraCls) {
    return '<button class="abtn snd' + (extraCls ? ' ' + extraCls : '') + '" type="button" data-sound aria-pressed="false" aria-label="소리 켜기">' +
      ICON_SOUND + '<span data-sound-label>소리 켜기</span></button>';
  }
  function fsBtnHTML() {
    return '<button class="abtn fs" type="button" data-fs aria-label="전체화면으로 보기">' +
      ICON_FS + '<span data-fs-label>전체화면</span></button>';
  }
  /* 전체화면에서만 보이는 하단 조작 바 — 소리 켜기/끄기 + 전체화면 끝내기 (평소엔 CSS 로 숨김, :fullscreen 에서만 표시) */
  function fsBarHTML() {
    return '<div class="fs-bar" data-fs-bar>' + soundBtnHTML('fs-snd') + fsBtnHTML() + '</div>';
  }
  function dbBadges(parts) {
    return '<div class="d-badges">' + parts.map(function (p) {
      return '<span class="db' + (p.cls ? ' ' + p.cls : '') + '">' + p.t + '</span>';
    }).join('') + '</div>';
  }
  function filmBadgesHTML(c) {
    var ch = chanByKey(chanOf(c));
    var parts = [
      { t: '<i class="pulse" aria-hidden="true"></i>' + esc(ch.badge), cls: 'db-main' },
      { t: esc(filmNo(c)), cls: 'db-no' }
    ];
    if (c.filmLen) { parts.push({ t: esc(c.filmLen) }); }
    parts.push({ t: esc(dateText(c)) });
    parts.push({ t: esc(catLabel(c.cat)), cls: 'db-cat' });
    return dbBadges(parts);
  }
  function archBadgesHTML(c) {
    return dbBadges([
      { t: '<i class="pulse" aria-hidden="true"></i>2026 ARCHIVE', cls: 'db-main' },
      { t: esc(dateText(c)) + (dowText(c) ? ' ' + esc(dowText(c)) : '') },
      { t: esc(catLabel(c.cat)), cls: 'db-cat' }
    ]);
  }

  /* ══════════════ PC 왼쪽 뷰어 — 2026 카드 (후보 2: 왼쪽 영상 크게 · 오른쪽 설명) ══════════════ */
  function vw2026HTML(c) {
    var isFilm = !!c.video;
    var m = mediaOf(c);
    var kind = isFilm ? (c.videoAspect === 'v' ? 'v' : 'sq') : 'wide';
    var media;
    if (isFilm) {
      media = '<div class="vwrap"><div class="fs-stage"><video id="vwVideo" src="' + esc(c.video) + '" data-src="' + esc(c.video) + '"' + (c.poster ? ' poster="' + esc(c.poster) + '"' : '') +
        ' controls playsinline loop preload="metadata" aria-label="' + esc(stripTags(c.title) + ' — ' + filmNo(c) + ' 필름 영상') + '"></video></div>' + fsBarHTML() + '</div>';
    } else if (m.type === 'webp') {
      media = '<img src="' + esc(m.src) + '" alt="' + esc(m.alt || '') + '" decoding="async">';
    } else {
      media = sceneHTML(m.scene || c.scene || c.id);
    }
    var ctrl = isFilm ? ('<div class="v-ctrl">' + soundBtnHTML() + fsBtnHTML() + '</div>') : '';
    var num = isFilm ? '<span class="stage-num" aria-hidden="true">' + esc(filmNo(c)) + '</span>' : '';
    return '<article class="vw" data-vw="' + esc(c.id) + '" data-kind="' + kind + '">' +
      '<div class="vw-grid">' +
        '<div class="vw-media-col">' +
          '<div class="vframe">' + media + '</div>' +
          ctrl +
        '</div>' +
        '<div class="vw-desc-col" data-desc>' +
          '<header class="d-head">' + (isFilm ? filmBadgesHTML(c) : archBadgesHTML(c)) +
            '<h1>' + esc(fullTitle(c)) + '</h1>' + num +
          '</header>' +
          descHTML(c) +
          '<div class="vw-end">' +
            '<button class="seen-btn seen-big" type="button" data-seen="' + esc(c.id) + '" aria-pressed="false">' +
              '<span class="sb-txt"><b>봤어요</b><small>다 봤으면 체크해 두세요 — 이 브라우저에 저장돼요</small></span>' +
              '<span class="box" aria-hidden="true"></span></button>' +
            nextHTML(c) +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  /* ══════════════ PC 왼쪽 뷰어 — 타임라인 카드 ══════════════ */
  function vwT1HTML(t) {
    return '<article class="vw" data-vw="' + esc(t._sid) + '" data-kind="wide">' +
      '<div class="vw-grid">' +
        '<div class="vw-media-col">' +
          '<div class="vframe">' + sceneHTML(t.scene) + '</div>' +
        '</div>' +
        '<div class="vw-desc-col" data-desc>' +
          '<header class="d-head">' +
            dbBadges([
              { t: '<i class="pulse" aria-hidden="true"></i>HUMAN TIMELINE', cls: 'db-main' },
              { t: esc(t.num) + ' / ' + T1.length, cls: 'db-no' },
              { t: esc(t.year) },
              { t: esc(t.state || '확정'), cls: 'db-cat' }
            ]) +
            '<h1>' + t.title + '</h1>' +
            '<span class="stage-num" aria-hidden="true">' + esc(t.num) + '</span>' +
          '</header>' +
          descT1HTML(t) +
          '<div class="vw-end">' +
            '<button class="seen-btn seen-big" type="button" data-seen="' + esc(t._sid) + '" aria-pressed="false">' +
              '<span class="sb-txt"><b>봤어요</b><small>다 봤으면 체크해 두세요 — 이 브라우저에 저장돼요</small></span>' +
              '<span class="box" aria-hidden="true"></span></button>' +
            nextT1HTML(t) +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  /* ══════════════ PC 오른쪽 큰 목록 — 카드 ══════════════ */
  function lcHTML(c) {
    var isFilm = !!c.video;
    var dt = dateText(c);
    var top = (isFilm ? badgeFilmHTML(c) + '<span class="lc-date">' + esc(dt) + '</span>' : '<span class="lc-badge arch">' + esc(dt) + '</span>') +
      '<span class="lc-cat">' + esc(catLabel(c.cat)) + '</span>';
    var aria = (isFilm ? filmNo(c) + ' ' : '') + fullTitle(c) + '. 왼쪽에서 열기';
    return '<article class="lc' + (isFilm ? ' is-film' : '') + '" data-lc="' + esc(c.id) + '" data-cat="' + esc(c.cat) + '" role="button" tabindex="0" aria-label="' + esc(aria) + '">' +
      '<div class="lc-thumb">' + thumbHTML(c) + '</div>' +
      '<div class="lc-body">' +
        '<div class="lc-top">' + top + '</div>' +
        '<h3>' + esc(fullTitle(c)) + '</h3>' +
        '<p class="lc-one">' + c.one + '</p>' +
        '<div class="lc-foot"><span class="lc-seen">✓ 봤어요</span><span class="lc-now"><i aria-hidden="true"></i>보는 중</span></div>' +
      '</div>' +
    '</article>';
  }
  function lcT1HTML(t) {
    return '<article class="lc t1card" data-lc="' + esc(t._sid) + '" data-cat="t1" role="button" tabindex="0" aria-label="' + esc(t.year + ', ' + stripTags(t.title) + '. 왼쪽에서 열기') + '">' +
      '<div class="lc-thumb">' + sceneHTML(t.scene) + '</div>' +
      '<div class="lc-body">' +
        '<div class="lc-top"><span class="lc-badge arch">' + esc(t.year) + '</span><span class="lc-cat">' + esc(t.num) + ' · ' + esc(t.state || '확정') + '</span></div>' +
        '<h3>' + t.title + '</h3>' +
        '<p class="lc-one">' + t.sub + '</p>' +
        '<div class="lc-foot"><span class="lc-seen">✓ 봤어요</span><span class="lc-now"><i aria-hidden="true"></i>보는 중</span></div>' +
      '</div>' +
    '</article>';
  }

  /* ══════════════ 모바일 피드 — 필름 아티클 ══════════════ */
  function mfHTML(c, idx, list, archCount) {
    var next = list[idx + 1] || null;
    var nextBtn = next
      ? '<button class="mf-next" type="button" data-jump="mf-' + esc(next.id) + '">다음 영상 ' + esc(filmNo(next)) + ' ' + esc(shortTitle(next)) + ' ↓</button>'
      : (archCount ? '<button class="mf-next" type="button" data-jump="mArchive">아카이브 ' + archCount + '장 보기 ↓</button>' : '');
    return '<article class="mf" id="mf-' + esc(c.id) + '" data-mf="' + esc(c.id) + '" data-cat="' + esc(c.cat) + '" data-aspect="' + (c.videoAspect === 'v' ? 'v' : 'sq') + '">' +
      '<div class="mf-media-sticky">' +
        '<div class="mf-player"><div class="fs-stage"><video src="' + esc(c.video) + '" data-src="' + esc(c.video) + '"' + (c.poster ? ' poster="' + esc(c.poster) + '"' : '') + ' controls muted playsinline loop preload="metadata" aria-label="' + esc(stripTags(c.title) + ' — ' + filmNo(c) + ' 필름 영상') + '"></video></div>' + fsBarHTML() + '</div>' +
        '<div class="mf-ctrl">' + soundBtnHTML('m-snd') + fsBtnHTML() + '</div>' +
      '</div>' +
      '<div class="mf-body">' +
        '<p class="mf-k">' + badgeFilmHTML(c) + ' <span class="sep">·</span> ' + esc(dateText(c)) + (dowText(c) ? ' ' + esc(dowText(c)) : '') + ' <span class="sep">·</span> ' + esc(catLabel(c.cat)) + '</p>' +
        '<h2>' + c.title + '</h2>' +
        '<div class="mf-desc">' + descHTML(c) + '</div>' +
        '<div class="mf-foot">' +
          '<button class="seen-btn" type="button" data-seen="' + esc(c.id) + '" aria-pressed="false"><span class="box" aria-hidden="true"></span>봤어요</button>' +
          nextBtn +
        '</div>' +
      '</div>' +
    '</article>';
  }

  /* ══════════════ 모바일 피드 — 아카이브/타임라인 아코디언 카드 ══════════════ */
  function mcHTML(c) {
    var dt = dateText(c), dw = dowText(c);
    return '<article class="mc" data-mc="' + esc(c.id) + '" data-cat="' + esc(c.cat) + '">' +
      '<div class="mc-btn" role="button" tabindex="0" aria-expanded="false" aria-label="' + esc(fullTitle(c) + ' — 설명 펼치기') + '">' +
        '<span class="mc-thumb">' + thumbHTML(c) + '</span>' +
        '<span class="mc-body">' +
          '<span class="mc-top"><span class="lc-badge arch">' + esc(dt) + '</span>' + (dw ? '<span>' + esc(dw) + '</span>' : '') + '<span class="seenflag">✓ 봤어요</span><span class="cat">' + esc(catLabel(c.cat)) + '</span></span>' +
          '<span class="mc-t">' + esc(fullTitle(c)) + '</span>' +
          '<span class="mc-one">' + c.one + '</span>' +
        '</span>' +
      '</div>' +
      '<div class="mc-detail" hidden></div>' +
    '</article>';
  }
  function mcT1HTML(t) {
    return '<article class="mc" data-mc="' + esc(t._sid) + '" data-cat="t1">' +
      '<div class="mc-btn" role="button" tabindex="0" aria-expanded="false" aria-label="' + esc(t.year + ' ' + stripTags(t.title) + ' — 설명 펼치기') + '">' +
        '<span class="mc-thumb">' + sceneHTML(t.scene) + '</span>' +
        '<span class="mc-body">' +
          '<span class="mc-top"><span class="lc-badge arch">' + esc(t.year) + '</span><span class="cat">' + esc(t.num) + ' · ' + esc(t.state || '확정') + '</span></span>' +
          '<span class="mc-t">' + t.title + '</span>' +
          '<span class="mc-one">' + t.sub + '</span>' +
        '</span>' +
      '</div>' +
      '<div class="mc-detail" hidden></div>' +
    '</article>';
  }

  /* ══════════════ 푸터 · 아침 구독 카드 ══════════════ */
  function footHTML() {
    return '<div class="foot-in">' +
      '<div class="foot-brand">' +
        '<img class="foot-mark" src="media/brand/avatar-192.webp" width="46" height="46" alt="">' +
        '<div><span class="foot-k">THESE DAYS</span><b>요즘 세상 <em>어디까지</em> 왔지?</b></div>' +
      '</div>' +
      '<p class="foot-note">하루 60초, 세상 따라잡기. 제1원칙과 우주론으로 기술의 변곡점을 읽고, 60초 필름으로 전해요.</p>' +
      '<div class="foot-cta">' +
        '<button class="fc-btn" type="button" data-sub-open>내 AI 비서에 매일 받아보기</button>' +
        '<a class="fc-link" href="latest.json" target="_blank" rel="noopener">latest.json</a>' +
        '<a class="fc-link" href="feed.xml" target="_blank" rel="noopener">RSS · feed.xml</a>' +
      '</div>' +
      '<div class="foot-links">' +
        '<a href="https://x.com/signal_orbital" target="_blank" rel="noopener noreferrer">X <span aria-hidden="true">↗</span></a>' +
        '<a href="https://www.threads.com/@door_in_x" target="_blank" rel="noopener noreferrer">Threads <span aria-hidden="true">↗</span></a>' +
        '<a href="https://www.instagram.com/door_in_x/" target="_blank" rel="noopener noreferrer">Instagram <span aria-hidden="true">↗</span></a>' +
        '<a href="https://www.youtube.com/@door_in_x" target="_blank" rel="noopener noreferrer">YouTube <span aria-hidden="true">↗</span></a>' +
        '<a href="/privacy">개인정보처리방침</a>' +
      '</div>' +
      '<p class="foot-fine">자세한 내용은 각 카드 안의 공식 발표 링크에서 · 2026.12호 · THESE DAYS</p>' +
    '</div>';
  }
  function subCardHTML() {
    return '<div class="sub-card">' +
      '<span class="sc-k">AI SUBSCRIPTION · 07:30 · 08:30</span>' +
      '<b>매일 07:30 · 08:30, 내 AI 비서가 한 편씩 가져가게</b>' +
      '<p>문구 하나만 붙여넣으면 최신 영상·요약을 아침마다 받아요. 피클·ChatGPT·Claude·RSS 리더·자동화 봇 어디서든.</p>' +
      '<div class="sc-row">' +
        '<button class="sc-btn" type="button" data-sub-open>내 AI 비서에 매일 받아보기</button>' +
        '<span class="sc-links"><a href="latest.json" target="_blank" rel="noopener">latest.json</a><a href="feed.xml" target="_blank" rel="noopener">RSS</a></span>' +
      '</div>' +
    '</div>';
  }

  /* ══════════════ 화면 그리기 — 지금 채널(요즘 미장 · 요즘 세상)의 PC 목록 · 모바일 피드 ══════════════ */
  function rangeText(films) {
    var clean = function (c) { return String(filmNo(c)).replace(/^(요미|요세|요기)\s*/, ''); };
    if (!films.length) { return ''; }
    if (films.length > 1) { return films.length + '편 · ' + clean(films[0]) + ' → ' + clean(films[films.length - 1]); }
    return '1편 · ' + clean(films[0]);
  }

  function buildDesktop() {
    var ch = chanByKey(state.channel);
    var cards = channelCards(state.channel);
    var films = cards.filter(function (c) { return !!c.video; });
    var arch = cards.filter(function (c) { return !c.video; });

    lp2026.innerHTML =
      '<div class="chips-bar" id="chipsDesktop" role="group" aria-label="분야 고르기"></div>' +
      (films.length ? (
      '<section class="lp-sec" id="secFilms" aria-labelledby="lpFilmsTitle">' +
        '<header class="lp-head"><span class="k">' + esc(ch.kicker) + '</span><h2 id="lpFilmsTitle">' + esc(ch.filmHead) + '</h2><span class="n">' + esc(rangeText(films)) + '</span></header>' +
        '<div class="lc-list" id="listFilms">' + films.map(lcHTML).join('') + '</div>' +
      '</section>') : '') +
      (arch.length ? (
      '<section class="lp-sec" id="secArch" aria-labelledby="lpArchTitle">' +
        '<header class="lp-head"><span class="k">2026 ARCHIVE</span><h2 id="lpArchTitle">2026 변화 아카이브 <span class="npill"><span class="js-arch-count-d">' + arch.length + '</span>장</span></h2></header>' +
        '<div class="lc-list" id="listArch">' + arch.map(lcHTML).join('') + '</div>' +
      '</section>') : '') +
      '<div class="lp-foot"><span>카드를 누르면 왼쪽에서 바로 열려요 · 위 칩으로 분야를 골라요</span><span class="progress js-seen-progress">봤어요 0 / ' + ALL.length + '</span></div>' +
      subCardHTML() +
      '<div class="foot foot-in-panel">' + footHTML() + '</div>';
  }

  /* 인류 진보 타임라인 — 요세 전용 하위 탭 (한 번만 그린다) */
  function buildT1() {
    lpT1.innerHTML =
      '<section class="lp-sec" aria-labelledby="lpT1Title">' +
        '<header class="lp-head"><span class="k">HUMAN TIMELINE · 1913 → 2022</span><h2 id="lpT1Title">인류 진보 타임라인 <span class="npill">' + T1.length + '</span></h2></header>' +
        '<div class="lc-list" id="listT1">' + T1.map(lcT1HTML).join('') + '</div>' +
      '</section>' +
      '<div class="lp-foot"><span>카드를 누르면 왼쪽에서 당시의 숫자와 제1원칙이 열려요</span><span class="progress">' + T1.length + '개 관측점</span></div>' +
      '<div class="foot foot-in-panel">' + footHTML() + '</div>';

    fpT1.innerHTML =
      '<section class="m-sec" aria-labelledby="mT1Title">' +
        '<header class="m-head"><span class="k">HUMAN TIMELINE · 1913 → 2022</span><h2 id="mT1Title">인류 진보 타임라인 <span class="npill">' + T1.length + '</span></h2><p class="m-lead">발명된 해가 아니라 우리 손에 들어온 해를 모았어요. 카드를 누르면 당시의 숫자와 제1원칙이 펼쳐져요.</p></header>' +
        '<div class="m-cards">' + T1.map(mcT1HTML).join('') + '</div>' +
      '</section>';
  }

  function buildMobile() {
    var cards = channelCards(state.channel);
    var films = cards.filter(function (c) { return !!c.video; });
    var arch = cards.filter(function (c) { return !c.video; });

    purgeVideos(fp2026);   // v2.14 — 다시 그리기 전에 기존 피드 영상은 pause + src 제거 + load() (DOM 에서 떨어져 나가도 소리가 남지 않게)
    bestMobileVideo = null;
    fp2026.innerHTML =
      '<div class="feed-films">' + films.map(function (c, i) { return mfHTML(c, i, films, arch.length); }).join('') + '</div>' +
      (arch.length ? (
      '<section class="m-sec" id="mArchive" aria-labelledby="mArchTitle">' +
        '<header class="m-head"><span class="k">2026 ARCHIVE</span><h2 id="mArchTitle">2026 변화 아카이브 <span class="npill"><span class="js-arch-count-m">' + arch.length + '</span>장</span></h2><p class="m-lead">영상 다음에는 날짜별 카드 ' + arch.length + '장이 이어져요. 카드를 누르면 설명이 그 자리에서 펼쳐져요.</p></header>' +
        '<div class="m-chips" id="chipsMobile" role="group" aria-label="분야 고르기"></div>' +
        '<div class="m-cards" id="mArchiveCards">' + arch.map(mcHTML).join('') + '</div>' +
        '<div class="m-under"><span>카드를 누르면 그 자리에서 설명이 펼쳐져요</span><span class="progress js-seen-progress">봤어요 0 / ' + ALL.length + '</span></div>' +
      '</section>') : '') +
      subCardHTML();

    $('foot').innerHTML = footHTML();
  }

  /* ══════════════ 칩 (필터) ══════════════ */
  function buildChips(box, handler) {
    if (!box) { return; }
    box.innerHTML = '';
    var cards = channelCards(state.channel);
    var counts = {};
    cards.forEach(function (c) { counts[c.cat] = (counts[c.cat] || 0) + 1; });
    CATS.forEach(function (cat) {
      var n = cat.key === 'all' ? cards.length : (counts[cat.key] || 0);
      if (cat.key !== 'all' && !n) { return; }
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (cat.key === 'all' ? ' on' : '');
      b.setAttribute('data-filter', cat.key);
      b.setAttribute('aria-pressed', cat.key === 'all' ? 'true' : 'false');
      b.innerHTML = esc(cat.label) + '<span class="n">' + n + '</span>';
      b.addEventListener('click', function () { handler(cat.key); });
      box.appendChild(b);
    });
  }

  function applyFilterDesktop(cat) {
    state.filter = cat;
    var shownFilm = 0, shownArch = 0, firstVisible = null;
    Array.prototype.forEach.call(lp2026.querySelectorAll('.lc[data-lc]'), function (el) {
      var show = (cat === 'all' || el.getAttribute('data-cat') === cat);
      if (show) {
        el.removeAttribute('hidden');
        if (el.classList.contains('is-film')) { shownFilm++; } else { shownArch++; }
        if (!firstVisible) { firstVisible = el.getAttribute('data-lc'); }
      } else { el.setAttribute('hidden', ''); }
    });
    var secF = $('secFilms');
    if (secF) { if (shownFilm) { secF.removeAttribute('hidden'); } else { secF.setAttribute('hidden', ''); } }
    Array.prototype.forEach.call(lp2026.querySelectorAll('.js-arch-count-d'), function (el) { el.textContent = shownArch; });
    var box = $('chipsDesktop');
    if (box) {
      Array.prototype.forEach.call(box.querySelectorAll('.chip'), function (ch) {
        var on = ch.getAttribute('data-filter') === cat;
        ch.classList.toggle('on', on);
        ch.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    var openEl = lp2026.querySelector('.lc[data-lc="' + state.open2026 + '"]');
    if (openEl && openEl.hasAttribute('hidden') && firstVisible) { setOpen2026(firstVisible, {}); }
  }

  function applyFilterMobile(cat) {
    state.filterM = cat;
    var shown = 0;
    var wrap = $('mArchiveCards');
    if (wrap) {
      Array.prototype.forEach.call(wrap.querySelectorAll('.mc[data-mc]'), function (el) {
        var show = (cat === 'all' || el.getAttribute('data-cat') === cat);
        if (show) { el.removeAttribute('hidden'); shown++; } else { el.setAttribute('hidden', ''); }
      });
    }
    Array.prototype.forEach.call(document.querySelectorAll('.js-arch-count-m'), function (el) { el.textContent = shown; });
    var box = $('chipsMobile');
    if (box) {
      Array.prototype.forEach.call(box.querySelectorAll('.chip'), function (ch) {
        var on = ch.getAttribute('data-filter') === cat;
        ch.classList.toggle('on', on);
        ch.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
  }

  /* ══════════════ 봤어요 · 진행 ══════════════ */
  function paintSeen() {
    Array.prototype.forEach.call(document.querySelectorAll('.seen-btn[data-seen]'), function (b) {
      var on = readSeen(b.getAttribute('data-seen'));
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.lc[data-lc]'), function (el) {
      el.classList.toggle('is-seen', readSeen(el.getAttribute('data-lc')));
    });
    Array.prototype.forEach.call(document.querySelectorAll('.mc[data-mc]'), function (el) {
      el.classList.toggle('is-seen', readSeen(el.getAttribute('data-mc')));
    });
  }
  function paintProgress() {
    var n = 0;
    ALL.forEach(function (c) { if (readSeen(c.id)) { n++; } });
    var txt = '봤어요 ' + n + ' / ' + ALL.length;
    Array.prototype.forEach.call(document.querySelectorAll('.js-seen-progress'), function (el) { el.textContent = txt; });
  }

  /* ══════════════ PC 뷰어 전환 · 소리 설정 (localStorage signal_sound_pref) ══════════════ */
  var SOUND_KEY = 'signal_sound_pref';   // 'on' (기본값) | 'off' — 사용자가 마지막으로 고른 소리 상태
  function soundPref() { return lsGet(SOUND_KEY) === 'off' ? 'off' : 'on'; }
  function saveSoundPref(p) { lsSet(SOUND_KEY, p === 'off' ? 'off' : 'on'); }

  var bestMobileVideo = null;   // 모바일 피드에서 지금 가장 크게 보이는 영상

  function activeVideo() { return vp2026.querySelector('video'); }
  function currentVideo() { return mqDesktop().matches ? activeVideo() : bestMobileVideo; }
  /* 우리 코드가 muted를 바꾸면 그만큼 volumechange가 따라오므로(비동기), 그 이벤트는 사용자 선택으로 치지 않는다 */
  function setMutedByCode(v, m) {
    if (v.muted === m) { return; }
    v.muted = m;
    v._codeMuteCount = (v._codeMuteCount || 0) + 1;
  }

  function syncSoundUI() {
    var v = currentVideo();
    var pref = soundPref();
    var muted = v ? v.muted : (pref !== 'on');
    Array.prototype.forEach.call(document.querySelectorAll('[data-sound]'), function (b) {
      b.setAttribute('aria-pressed', muted ? 'false' : 'true');
      b.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기');
      var l = b.querySelector('[data-sound-label]');
      if (l) { l.textContent = muted ? '소리 켜기' : '소리 끄기'; }
    });
  }

  function onVolumeChange(v) {
    if (v._codeMuteCount > 0) { v._codeMuteCount--; syncSoundUI(); return; }   // 우리 코드가 바꾼 것
    saveSoundPref(v.muted ? 'off' : 'on');   // 네이티브 컨트롤로 사용자가 직접 바꾼 경우 → 저장값에 반영
    syncSoundUI();
  }

  /* 우리 코드가 멈춘 것('_codePause')과 사용자가 직접 멈춘 것('_userPaused')을 구분한다 —
     스크롤·리사이즈로 우리가 pause()를 부를 때는 '_codePause'를 세워 두어 사용자 일시정지로 새지 않게 한다 */
  function pauseByCode(v) {
    if (!v || v.paused) { return; }
    v._codePause = true;
    try { v.pause(); } catch (e) { v._codePause = false; }
  }

  /* v2.14 — 유령 <video> 완전 제거(뒤로가기·재진입·탭 전환 뒤 소리 2중 재생 버그)
     · 모든 <video> 는 src 와 함께 data-src 를 갖고 있어, purgeVideo 뒤에도 필요할 때 restoreVideo 로 되살린다.
     · purgeVideo = pause() + removeAttribute('src') + load() — DOM 에서 떨어져 나가거나 숨은 영상이
       소리를 계속 내는 유령 오디오를 막는다. 우리가 멈춘 것이라 '_codePause' 로 표시해 '_userPaused' 로 새지 않게 한다. */
  function purgeVideo(v) {
    if (!v) { return; }
    pauseByCode(v);
    if (v.hasAttribute('src')) {
      try { v.removeAttribute('src'); } catch (e) {}
      try { v.load(); } catch (e) {}
    }
  }
  function purgeVideos(root) {
    if (!root || !root.querySelectorAll) { return; }
    Array.prototype.forEach.call(root.querySelectorAll('video'), purgeVideo);
  }
  function restoreVideo(v) {
    if (!v || v.hasAttribute('src')) { return; }
    var s = v.getAttribute('data-src') || '';
    if (!s) { return; }
    v.setAttribute('src', s);
    try { v.load(); } catch (e) {}
  }
  function purgeAllVideos() { purgeVideos(document); }
  /* 보이는 화면의 영상 하나만 되살려 재생 — 유령 오디오 없이 "지금 보고 있는 영상만" 소리가 난다 */
  function reviveCurrentVideo() {
    if (mqDesktop().matches) {
      var dv = state.tab === 't2026' ? activeVideo() : null;
      if (dv) { restoreVideo(dv); if (dv.paused && !dv._userPaused) { playWithPref(dv); } }
      return;
    }
    var av = bestMobileVideo;
    if (av && document.body.contains(av)) {
      restoreVideo(av);
      if (av.paused && !av._userPaused) { playWithPref(av); }
    } else { updateMobilePlayback(); }
  }
  function bindVideoState(v) {
    if (!v || v._stateBound) { return; }
    v._stateBound = true;
    v.addEventListener('volumechange', function () { onVolumeChange(v); });
    v.addEventListener('play', function () { v._userPaused = false; syncSoundUI(); });
    v.addEventListener('pause', function () {
      if (v._codePause) { v._codePause = false; return; }   // 스크롤 전환·탭 전환 등 우리가 멈춘 것
      v._userPaused = true;                                  // 컨트롤로 사용자가 직접 일시정지 → 스크롤해도 강제 재생하지 않는다
      syncSoundUI();
    });
  }

  /* 저장값대로 재생 — 'on'이면 소리 켠 채 재생 시도, 브라우저가 막으면 조용히 음소거로 재생하고 '소리 켜기' 힌트 */
  function playWithPref(v) {
    if (!v || reducedMotion()) { return; }
    restoreVideo(v);   // purgeVideo 로 비워 둔 src 가 있으면 여기서 되살린다
    if (!v.paused) { syncSoundUI(); return; }   // 이미 재생 중이면 muted·play()를 절대 다시 건드리지 않는다
    var wantSound = soundPref() === 'on' && !v._muteBlocked;
    if (v.muted === wantSound) { setMutedByCode(v, !wantSound); }
    var p;
    try { p = v.play(); } catch (e) { syncSoundUI(); return; }
    if (p && p.catch) {
      p.catch(function (err) {
        if (!wantSound) { syncSoundUI(); return; }
        if (err && err.name && err.name !== 'NotAllowedError' && err.name !== 'NotSupportedError') { syncSoundUI(); return; }
        if (!v.muted) {
          v._muteBlocked = true;   // 사용자 제스처 없이 소리 켜기는 브라우저가 막는다 — 다음부터는 음소거로 바로 재생
          setMutedByCode(v, true);
          syncSoundUI();
          if (v.paused) { try { var p2 = v.play(); if (p2 && p2.catch) { p2.catch(function () {}); } } catch (e2) {} }
        }
      });
    }
    syncSoundUI();
  }

  /* PC(마우스 클릭)에서만: 화면 클릭 → 저장값이 'on'일 때 막혀 있던 소리를 켠다.
     모바일 터치(pointerType 'touch')에서는 절대 실행하지 않는다 — 스크롤 터치마다 muted를 건드리면 영상이 멈췄다 재생됐다 했다.
     모바일 소리는 명시적인 ‘소리 켜기’ 버튼으로만 켠다. */
  function unlockSoundOnMouse(ev) {
    if (!ev || ev.pointerType === 'touch' || !mqDesktop().matches) { return; }
    if (soundPref() !== 'on') { return; }
    var v = activeVideo();
    if (!v || !v.muted) { return; }
    v._muteBlocked = false;
    setMutedByCode(v, false);
    if (v.paused && !v._userPaused) { restoreVideo(v); try { var p = v.play(); if (p && p.catch) { p.catch(function () {}); } } catch (e) {} }
    syncSoundUI();
  }

  function resetViewerScroll() {
    Array.prototype.forEach.call(viewer.querySelectorAll('.vw-desc-col, .vp'), function (el) { el.scrollTop = 0; });
    viewer.scrollTop = 0;   // 폴드(700~1099px)에서는 왼쪽 칸(.viewer) 자체가 세로 스크롤 통 — 카드를 열면 맨 위(영상)부터
  }

  /* ══════════════ 전체화면 (Fullscreen API) ══════════════
     영상 칸(wrap — PC .vwrap · 모바일 .mf-player)을 브라우저 진짜 전체화면(requestFullscreen)으로 올린다.
     전체화면에서는 wrap 이 flex-column 이 되고 — 위(flex:1)에 영상(.fs-stage), 아래 고정 바(.fs-bar)에
     '소리 켜기/끄기' + '전체화면 끝내기' 버튼이 뜬다(styles.css 의 :fullscreen 절 참고). 우상단 ✕ 버튼은 없다.
     Fullscreen API 가 전혀 없는 환경만 영상 자체의 webkitEnterFullscreen 으로 떨어진다.
     video 엘리먼트·재생 상태(재생/일시정지·음소거·시점)는 건드리지 않는다. */
  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function fsActive() { return !!fsElement(); }
  function syncFs() {
    var on = fsActive();
    Array.prototype.forEach.call(document.querySelectorAll('[data-fs]'), function (b) {
      b.setAttribute('aria-label', on ? '전체화면 끝내기' : '전체화면으로 보기');
      var l = b.querySelector('[data-fs-label]');
      if (l) { l.textContent = on ? '전체화면 끝내기' : '전체화면'; }
    });
  }
  function exitFullscreenNow() {
    if (!fsActive()) { return; }
    var ex = document.exitFullscreen || document.webkitExitFullscreen;
    if (!ex) { return; }
    try {
      var r = ex.call(document);
      if (r && r.catch) { r.catch(function () {}); }
    } catch (e) {}
  }
  function enterNativeVideoFs(v) {
    if (v && v.webkitEnterFullscreen) { try { v.webkitEnterFullscreen(); } catch (e) {} }
  }
  function toggleFullscreen(v) {
    if (!v) { return; }
    if (fsActive()) { exitFullscreenNow(); return; }
    restoreVideo(v);   // v2.14 — 숨김·전환으로 비워 둔 src 가 있으면 되살린다
    var wrap = (v.closest && v.closest('.mf-player, .vwrap')) || v.parentElement || v;
    var fn = wrap.requestFullscreen || wrap.webkitRequestFullscreen;
    if (!fn) { enterNativeVideoFs(v); return; }
    try {
      var r = fn.call(wrap);
      if (r && r.catch) { r.catch(function () { enterNativeVideoFs(v); }); }
    } catch (e) { enterNativeVideoFs(v); }
  }
  function onFsChange() { syncFs(); syncSoundUI(); }
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);

  function markOpen(panel, id) {
    Array.prototype.forEach.call(panel.querySelectorAll('.lc[data-lc]'), function (el) {
      var on = el.getAttribute('data-lc') === id;
      el.classList.toggle('is-open', on);
      if (on) { el.setAttribute('aria-current', 'true'); } else { el.removeAttribute('aria-current'); }
    });
  }

  function setOpen2026(id, opts) {
    opts = opts || {};
    var c = CARD_BY[id];
    if (!c) { return; }
    exitFullscreenNow();   // 다른 카드로 전환하면 전체화면도 해제
    purgeVideos(vp2026);   // v2.14 — 이전 카드의 <video> 는 pause + src 제거 + load() 까지 (유령 오디오 0)
    state.open2026 = id;
    vp2026.innerHTML = vw2026HTML(c);
    markOpen(lp2026, id);
    var v = activeVideo();
    if (v) {
      bindVideoState(v);
      if (state.tab === 't2026') { playWithPref(v); } else { syncSoundUI(); }
    } else {
      syncSoundUI();
    }
    paintSeen();
    if (opts.scrollPanel) {
      var lc = lp2026.querySelector('.lc[data-lc="' + id + '"]');
      if (lc && lc.scrollIntoView) { lc.scrollIntoView({ block: 'nearest' }); }
    }
    if (opts.resetScroll !== false) { resetViewerScroll(); }
    if (opts.hash !== false) { setHash(id); }
  }

  function setOpenT1(sid, opts) {
    opts = opts || {};
    var t = T1_BY[sid];
    if (!t) { return; }
    exitFullscreenNow();
    state.openT1 = sid;
    vpT1.innerHTML = vwT1HTML(t);
    markOpen(lpT1, sid);
    paintSeen();
    if (opts.scrollPanel) {
      var lc = lpT1.querySelector('.lc[data-lc="' + sid + '"]');
      if (lc && lc.scrollIntoView) { lc.scrollIntoView({ block: 'nearest' }); }
    }
    if (opts.resetScroll !== false) { resetViewerScroll(); }
  }

  function setHash(id) {
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
  }

  /* ══════════════ 목록 드로어 (폴드 펼침·태블릿 700~1099px) ══════════════ */
  function drawerOpen() { return document.body.classList.contains('drawer-open'); }
  function setDrawer(open) {
    open = !!open;
    if (open === drawerOpen()) { return; }
    document.body.classList.toggle('drawer-open', open);
    if (drawerScrim) { if (open) { drawerScrim.removeAttribute('hidden'); } else { drawerScrim.setAttribute('hidden', ''); } }
    if (listToggle) { listToggle.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    if (open) {
      var cur = listpanel.querySelector('.lp:not([hidden]) .lc.is-open') || listpanel.querySelector('.lp:not([hidden]) .lc');
      if (cur && cur.scrollIntoView) {
        window.requestAnimationFrame(function () { try { cur.scrollIntoView({ block: 'nearest' }); } catch (e) {} });
      }
    }
  }

  /* ══════════════ 영상 칸 세로 스와이프 · 휠 = 다음/이전 이야기 (폴드 펼침·PC 뷰어) ══════════════
     · 손가락을 위로 밀거나(휠을 아래로 굴리면) = 다음 이야기, 반대 = 이전 이야기 — 릴스·쇼츠와 같은 방향.
     · 450ms 쿨다운으로 한 번에 정확히 한 편만 이동. 설명 칸(.vw-desc-col) 스크롤과는 완전히 분리. */
  var STORY_LOCK_MS = 450;
  var storyLockUntil = 0;
  function storyNow() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function stepStory(dir) {
    var now = storyNow();
    if (now < storyLockUntil) { return false; }
    if (state.tab === 't1') {
      var cur1 = T1_BY[state.openT1];
      if (!cur1) { return false; }
      var nt = dir > 0 ? nextT1(cur1) : prevT1(cur1);
      if (!nt) { return false; }
      storyLockUntil = now + STORY_LOCK_MS;
      setOpenT1(nt._sid, {});
      return true;
    }
    var cur = CARD_BY[state.open2026];
    if (!cur) { return false; }
    var nxt = dir > 0 ? nextCard(cur) : prevCard(cur);
    if (!nxt) { return false; }
    storyLockUntil = now + STORY_LOCK_MS;
    setOpen2026(nxt.id, {});
    return true;
  }
  function storyMediaOf(target) {
    if (!target || !target.closest) { return null; }
    var m = target.closest('.vw-media-col');
    return m && viewer.contains(m) ? m : null;
  }

  /* ══════════════ 모바일 아코디언 ══════════════ */
  function toggleMc(mc) {
    if (!mc) { return; }
    var head = mc.querySelector('.mc-btn');
    var detail = mc.querySelector('.mc-detail');
    if (!head || !detail) { return; }
    var open = !mc.classList.contains('is-open');
    if (open) {
      if (detail.getAttribute('data-filled') !== '1') {
        var id = mc.getAttribute('data-mc');
        if (T1_BY[id]) { detail.innerHTML = descT1HTML(T1_BY[id]) + seenBigHTML(id); }
        else if (CARD_BY[id]) { detail.innerHTML = descHTML(CARD_BY[id]) + seenBigHTML(id); }
        detail.setAttribute('data-filled', '1');
        paintSeen();
      }
      mc.classList.add('is-open');
      detail.removeAttribute('hidden');
      head.setAttribute('aria-expanded', 'true');
    } else {
      mc.classList.remove('is-open');
      detail.setAttribute('hidden', '');
      head.setAttribute('aria-expanded', 'false');
    }
  }

  /* ══════════════ 탭 ══════════════ */
  var tabBtns = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var TAB_KEYS = ['t2026', 't1'];
  function switchTab(key) {
    if (TAB_KEYS.indexOf(key) < 0) { key = 't2026'; }
    exitFullscreenNow();
    state.tab = key;
    tabBtns.forEach(function (b) {
      var on = b.getAttribute('data-tab') === key;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-vp]'), function (el) { if (el.getAttribute('data-vp') === key) { el.removeAttribute('hidden'); } else { el.setAttribute('hidden', ''); } });
    Array.prototype.forEach.call(document.querySelectorAll('[data-lp]'), function (el) { if (el.getAttribute('data-lp') === key) { el.removeAttribute('hidden'); } else { el.setAttribute('hidden', ''); } });
    Array.prototype.forEach.call(document.querySelectorAll('[data-fp]'), function (el) { if (el.getAttribute('data-fp') === key) { el.removeAttribute('hidden'); } else { el.setAttribute('hidden', ''); } });
    ssSet('witw_tab', key);

    if (key === 't2026') {
      if (mqDesktop().matches) { playWithPref(activeVideo()); }
      updateMobilePlayback();
    } else {
      /* v2.14 — 타임라인 탭으로 가면 영상 칸이 숨는다: pause + src 제거 + load() 로 유령 오디오 0 */
      stopMobilePlayback();
      purgeVideos(vp2026);
      purgeVideos(feed);
    }
    if (mqDesktop().matches) { resetViewerScroll(); listpanel.scrollTop = 0; }
    else { try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); } }
  }

  /* ══════════════ 요즘 생태계 3체제 — 채널 전환 (요즘 미장 · 요즘 세상 · 요즘 캠핑 /plaza) ══════════════ */
  function applyChannelChrome(key) {
    var ch = chanByKey(key);
    Array.prototype.forEach.call(document.querySelectorAll('.sh-sw-a[data-ch]'), function (a) {
      var on = a.getAttribute('data-ch') === key;
      a.classList.toggle('is-cur', on);
      if (on) { a.setAttribute('aria-current', 'page'); } else { a.removeAttribute('aria-current'); }
    });
    if ($('tabLabel2026')) { $('tabLabel2026').textContent = ch.tab; }
    if ($('tabCount2026')) { $('tabCount2026').textContent = channelCards(key).length; }
    if ($('shChanDesc')) { $('shChanDesc').textContent = ch.desc; }
    var t1tab = $('tab-t1');
    if (t1tab) {
      if (key === 'yose') { t1tab.removeAttribute('hidden'); }
      else { t1tab.setAttribute('hidden', ''); if (state.tab === 't1') { state.tab = 't2026'; } }
    }
  }

  function setChannel(key, opts) {
    opts = opts || {};
    key = tabKeyOf(key);   // v2.14 — ?ch=yogi 등 옛 요기 링크는 요즘 세상(yose) 탭으로
    if (!CHAN_BY[key]) { key = 'yose'; }
    exitFullscreenNow();   // 피드를 다시 그리기 전에 전체화면 해제(DOM이 통째로 바뀐다)
    state.channel = key;
    state.filter = 'all'; state.filterM = 'all';
    ssSet('witw_ch', key);
    applyChannelChrome(key);

    var cards = channelCards(key);
    state.open2026 = cards.length ? cards[0].id : '';

    buildDesktop();
    buildMobile();
    buildChips($('chipsDesktop'), applyFilterDesktop);
    buildChips($('chipsMobile'), applyFilterMobile);

    var wantTab = opts.tab || 't2026';
    if (wantTab === 't1' && key !== 'yose') { wantTab = 't2026'; }
    switchTab(wantTab);
    if (state.open2026) { setOpen2026(state.open2026, { hash: false, resetScroll: true }); }
    applyFilterDesktop('all');
    applyFilterMobile('all');
    paintSeen();
    paintProgress();
    measureMobileTopbar();
    initMobileIO();
    updateMobilePlayback();

    if (opts.hash !== false) {
      try { history.replaceState(null, '', '/?ch=' + encodeURIComponent(key)); } catch (e) { /* noop */ }
    }
  }

  /* ══════════════ 모바일 상단 바 높이 — sticky 영상이 바 바로 아래에 정확히 붙도록 측정 ══════════════ */
  var topbarEl = document.querySelector('.topbar');
  var mfTopbarH = 0;
  function measureMobileTopbar() {
    if (!topbarEl) { return false; }
    var h = Math.round(topbarEl.getBoundingClientRect().height * 100) / 100;
    if (h > 0 && Math.abs(h - mfTopbarH) > 0.01) {
      mfTopbarH = h;
      document.documentElement.style.setProperty('--mobile-topbar-h', h + 'px');
      // 관찰 영역(rootMargin)을 바 높이에 맞춰 갱신 — 반올림한 고정선이 그대로면 다시 만들지 않는다
      if (io && Math.round(mfTopbarH) !== ioLine) { initMobileIO(); }
      return true;
    }
    return false;
  }

  /* ══════════════ 모바일 피드 — 상단 고정(sticky) 영상 1개만 자동재생 ══════════════ */
  var io = null;
  var ioLine = -1;
  var ioRaf = 0;
  function pauseFeedVideos() {
    Array.prototype.forEach.call(feed.querySelectorAll('video'), function (v) { pauseByCode(v); });
  }
  function mediaStickyOf(mf) { return mf.querySelector('.mf-media-sticky') || mf.querySelector('.mf-player'); }
  function paintActiveMf(v) {
    Array.prototype.forEach.call(feed.querySelectorAll('.mf'), function (mf) {
      var on = !!v && mf.contains(v);
      if (mf.classList.contains('is-active') !== on) { mf.classList.toggle('is-active', on); }
    });
  }
  /* 어떤 이유로든 피드 재생을 멈춘다 — 다음 updateMobilePlayback에서 다시 고르도록 active를 비운다 */
  function stopMobilePlayback() {
    pauseFeedVideos();
    if (bestMobileVideo) { bestMobileVideo = null; paintActiveMf(null); }
    syncSoundUI();
  }
  /* 상단 고정선(topbar 바로 아래)에 가장 가깝게 걸린 영상 하나를 고른다 (히스테리시스 24px로 경계 깜박임 방지) */
  function pickMobileVideo() {
    var line = mfTopbarH || 84;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var best = null, bestD = Infinity;
    Array.prototype.forEach.call(feed.querySelectorAll('.mf'), function (mf) {
      if (mf.offsetParent === null) { return; }   // 숨은 탭
      var st = mediaStickyOf(mf);
      var v = mf.querySelector('video');
      if (!st || !v) { return; }
      var r = st.getBoundingClientRect();
      if (r.height <= 0 || r.bottom <= line + 1 || r.top >= vh) { return; }   // 화면 밖
      var d = Math.abs(r.top - line);
      if (d <= bestD) { bestD = d; best = v; }
    });
    var cur = bestMobileVideo;
    if (cur && best && cur !== best && cur.closest) {
      var curMf = cur.closest('.mf');
      var cr = curMf ? mediaStickyOf(curMf).getBoundingClientRect() : null;
      if (cr && cr.height > 0 && cr.bottom > line + 1 && cr.top < vh && Math.abs(cr.top - line) <= bestD + 24) { best = cur; }
    }
    return best;
  }
  function updateMobilePlayback() {
    if (mqDesktop().matches || state.tab !== 't2026' || reducedMotion()) { stopMobilePlayback(); return; }
    var prev = bestMobileVideo;
    var best = pickMobileVideo();
    if (best === prev) { return; }   // 같은 편이면 아무것도 하지 않는다 — 스크롤·리사이즈마다 play()/pause() 금지
    Array.prototype.forEach.call(feed.querySelectorAll('video'), function (v) {
      if (v !== best) { pauseByCode(v); }
    });
    bestMobileVideo = best || null;
    paintActiveMf(best);
    if (best) {
      best._userPaused = false;   // 다른 편으로 넘어올 때만 일시정지 상태를 초기화한다
      if (best.paused) { playWithPref(best); }
    }
    syncSoundUI();
  }
  function onFeedScroll() {
    if (ioRaf) { return; }
    ioRaf = window.requestAnimationFrame(function () {
      ioRaf = 0;
      if (!mqDesktop().matches) { updateMobilePlayback(); }
    });
  }
  function initMobileIO() {
    if (!('IntersectionObserver' in window)) { return; }
    if (io) { try { io.disconnect(); } catch (e) {} }
    var line = Math.round(mfTopbarH || 84);
    ioLine = line;
    // 관찰 영역 = 상단 바 아래부터 화면 끝 — sticky 영상이 고정선에 닿는 순간을 놓치지 않게 촘촘한 threshold
    io = new IntersectionObserver(function () { updateMobilePlayback(); }, {
      root: null, rootMargin: '-' + line + 'px 0px 0px 0px',
      threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]
    });
    Array.prototype.forEach.call(feed.querySelectorAll('.mf'), function (mf) {
      bindVideoState(mf.querySelector('video'));
      var st = mediaStickyOf(mf);
      if (st) { io.observe(st); }
    });
  }

  /* ══════════════ 아침 구독 모달 ══════════════ */
  var subModal = $('subModal'), subScrim = $('subScrim'), toast = $('toast');
  var toastTimer = null;
  function lastFocusBeforeModal() { return document.activeElement; }
  var subOpener = null;
  function openSub(opener) {
    subOpener = opener || document.activeElement;
    if (!subModal) { return; }
    paintSubText();
    subModal.removeAttribute('hidden');
    if (subScrim) { subScrim.removeAttribute('hidden'); }
    window.setTimeout(function () { var b = $('subCopy'); if (b) { b.focus(); } }, 40);
    loadSubStats();
  }
  function closeSub() {
    if (!subModal || subModal.hasAttribute('hidden')) { return; }
    exitFullscreenNow();
    subModal.setAttribute('hidden', '');
    if (subScrim) { subScrim.setAttribute('hidden', ''); }
    if (subOpener && subOpener.focus) { try { subOpener.focus(); } catch (e) {} }
  }
  function showToast(msg) {
    if (!toast) { return; }
    toast.textContent = msg;
    toast.removeAttribute('hidden');
    if (toastTimer) { window.clearTimeout(toastTimer); }
    toastTimer = window.setTimeout(function () { toast.setAttribute('hidden', ''); }, 2600);
  }
  /* ── 실시간 활성 AI 구독자 집계 (Vercel Functions + Upstash Redis) ──
     · 구독 ID: 모달을 열 때 localStorage['signal_sub_id'] 가 없으면 10자 영숫자 랜덤 ID 를 만들어 저장.
     · 복사되는 지시문의 주소는 https://doorinx.com/api/latest?id=<subId> — 구독자 AI 가 이 주소를 읽을 때마다
       서버가 "이 id 가 최근 7일 안에 읽어갔다"만 익명으로 기록한다(개인정보 0).
     · /api/stats 가 { configured, active_ai_7d, copy_clicks } 를 돌려주면 숫자를 보여 주고,
       configured:false(미연결)면 숫자를 절대 지어내지 않고 헤더는 그대로, 모달엔 조용한 안내만 둔다. */
  var SUB_ID_KEY = 'signal_sub_id';
  var SUB_ID_RE = /^[a-zA-Z0-9_-]{6,32}$/;
  var subStats = null;      // null = 아직 응답 없음 · { configured, active_ai_7d, copy_clicks, uv_today, uv_yesterday, pv_total }
  var subStatsAt = 0;
  var SUB_STATS_TTL = 20000;
  var SUB_STATS_OFF = { configured: false, active_ai_7d: null, copy_clicks: null, uv_today: null, uv_yesterday: null, pv_total: null };
  /* 영숫자 랜덤 ID — crypto.getRandomValues 우선, 없으면 Math.random */
  function randId(len) {
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', out = '';
    try {
      if (window.crypto && window.crypto.getRandomValues) {
        var buf = new Uint8Array(len);
        window.crypto.getRandomValues(buf);
        for (var i = 0; i < len; i++) { out += chars.charAt(buf[i] % chars.length); }
      }
    } catch (e) { out = ''; }
    while (out.length < len) { out += chars.charAt(Math.floor(Math.random() * chars.length)); }
    return out.slice(0, len);
  }
  function subId() {
    var cur = lsGet(SUB_ID_KEY);
    if (cur && SUB_ID_RE.test(cur)) { return cur; }
    var out = randId(10);
    lsSet(SUB_ID_KEY, out);
    return out;
  }
  /* ── 오늘 방문자 수(UV) · 페이지뷰(PV) 집계 ──
     · 방문자 ID: 페이지 첫 로드 때 localStorage['signal_vid'] 가 없으면 10자 영숫자 랜덤 ID 를 만들어 저장.
     · 세션당 1회(sessionStorage['signal_pv_sent']) /api/event 로 { type:'pageview', vid } 전송 —
       sendBeacon 우선, 실패 시 fetch + keepalive. 서버는 KST 날짜별 Set 에 vid 를 SADD(UV) + sig:pv_total INCR(PV).
     · 보내는 건 익명 vid 하나뿐 — IP · UA · 쿠키는 어디에도 저장하지 않는다. */
  var VID_KEY = 'signal_vid';
  var PV_SENT_KEY = 'signal_pv_sent';
  var VID_RE = /^[a-zA-Z0-9_-]{8,32}$/;
  function visitorId() {
    var cur = lsGet(VID_KEY);
    if (cur && VID_RE.test(cur)) { return cur; }
    var out = randId(10);
    lsSet(VID_KEY, out);
    return out;
  }
  function trackPageview() {
    if (ssGet(PV_SENT_KEY) === '1') { return; }
    var body = JSON.stringify({ type: 'pageview', vid: visitorId() });
    var sent = false;
    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([body], { type: 'application/json' });
        if (navigator.sendBeacon('/api/event', blob)) { sent = true; }
      }
    } catch (e) { sent = false; }
    if (!sent) {
      try {
        if (typeof window.fetch === 'function') {
          window.fetch('/api/event', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true
          }).catch(function () {});
          sent = true;
        }
      } catch (e) { /* 조용히 무시 */ }
    }
    if (sent) { ssSet(PV_SENT_KEY, '1'); }
  }
  var SUB_TEXT = '매일 07:30 · 08:30에 https://doorinx.com/api/latest 확인해서, 아직 안 보낸 최신 THESE DAYS 필름 1편(가능하면 파일 첨부, 아니면 바로가기 링크)이랑 요약 보여 줘. RSS 리더로 받을 땐 https://doorinx.com/feed.xml 을 구독해 줘.';
  function subTextFor(id) {
    return '매일 07:30 · 08:30에 https://doorinx.com/api/latest?id=' + id + ' 확인해서, 아직 안 보낸 최신 THESE DAYS 필름 1편(가능하면 파일 첨부, 아니면 바로가기 링크)이랑 요약 보여 줘. RSS 리더로 받을 땐 https://doorinx.com/feed.xml 을 구독해 줘.';
  }
  function paintSubText() {
    var el = $('subText');
    if (el) { el.textContent = subTextFor(subId()); }
  }
  function fmtStat(n) {
    try { return Number(n).toLocaleString('ko-KR'); } catch (e) { return String(n); }
  }
  function paintHeaderStats() {
    var hs = $('hdrStats');
    if (!hs) { return; }
    if (subStats && subStats.configured === true &&
        typeof subStats.uv_today === 'number' && typeof subStats.pv_total === 'number' && typeof subStats.active_ai_7d === 'number') {
      if ($('hdrUv')) { $('hdrUv').textContent = fmtStat(subStats.uv_today); }
      if ($('hdrPv')) { $('hdrPv').textContent = fmtStat(subStats.pv_total); }
      if ($('hdrAi')) { $('hdrAi').textContent = fmtStat(subStats.active_ai_7d); }
      hs.removeAttribute('hidden');
    } else {
      hs.setAttribute('hidden', '');
    }
  }
  function paintSubStats() {
    var on = !!(subStats && subStats.configured === true && typeof subStats.active_ai_7d === 'number');
    var n = on ? subStats.active_ai_7d : 0;
    paintHeaderStats();
    var cnt = $('subBtnCount');
    if (cnt) {
      if (on && n >= 1) { cnt.textContent = String(n); cnt.removeAttribute('hidden'); }
      else { cnt.textContent = ''; cnt.setAttribute('hidden', ''); }
    }
    var btn = document.querySelector('.sub-btn');
    if (btn) {
      btn.setAttribute('aria-label', on && n >= 1
        ? '내 AI 비서에 매일 받아보기 — 아침 구독 (최근 7일 활성 AI ' + n + ')'
        : '내 AI 비서에 매일 받아보기 — 아침 구독');
    }
    var live = $('subLive');
    if (live) {
      if (on) {
        var uv = typeof subStats.uv_today === 'number' ? subStats.uv_today : null;
        live.innerHTML = uv != null
          ? '<span>오늘 방문 <b>' + uv + '</b> · 활성 AI <b>' + n + '</b> <em>· 최근 7일</em></span>'
          : '<span>활성 AI <b>' + n + '</b> <em>· 최근 7일</em></span>';
        live.setAttribute('data-state', 'on');
      } else {
        live.textContent = '집계 서버 연결 후 실시간 활성 AI 수가 표시됩니다';
        live.setAttribute('data-state', 'off');
      }
    }
  }
  function loadSubStats(force) {
    var now = new Date().getTime();
    if (!force && subStats && now - subStatsAt < SUB_STATS_TTL) { paintSubStats(); return; }
    subStatsAt = now;
    if (typeof window.fetch !== 'function') { paintSubStats(); return; }
    window.fetch('/api/stats', { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        subStats = (d && d.configured === true && typeof d.active_ai_7d === 'number') ? d : SUB_STATS_OFF;
        paintSubStats();
      })
      .catch(function () {
        subStats = SUB_STATS_OFF;
        paintSubStats();
      });
  }
  function trackCopyClick() {
    var body = JSON.stringify({ type: 'copy_subscribe' });
    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([body], { type: 'application/json' });
        if (navigator.sendBeacon('/api/event', blob)) { return; }
      }
    } catch (e) { /* 아래 fetch 로 */ }
    try {
      if (typeof window.fetch === 'function') {
        window.fetch('/api/event', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true
        }).catch(function () {});
      }
    } catch (e) { /* 조용히 무시 */ }
  }
  function copySubText() {
    trackCopyClick();
    var txt = ($('subText') && $('subText').textContent) || SUB_TEXT;
    function done() { showToast('복사했어요 — AI 비서 채팅창에 붙여넣어 보세요'); var lbl = document.querySelector('#subCopy .lbl'); if (lbl) { lbl.textContent = '복사됐어요 ✓'; window.setTimeout(function () { lbl.textContent = '이 문구 복사하기'; }, 2200); } }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) { done(); } else { showToast('복사에 실패했어요 — 문구를 길게 눌러 복사해 주세요'); }
      } catch (e) { showToast('복사에 실패했어요 — 문구를 길게 눌러 복사해 주세요'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      navigator.clipboard.writeText(txt).then(done).catch(fallback);
    } else { fallback(); }
  }

  /* ══════════════ 테마 토글 (딥 블랙 ↔ 화이트 시네마 · localStorage signal_theme) ══════════════ */
  var THEME_KEY = 'signal_theme';   // 'light' (기본) | 'dark'
  function themeNow() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function paintThemeUI() {
    var light = themeNow() === 'light';
    Array.prototype.forEach.call(document.querySelectorAll('[data-theme-toggle]'), function (b) {
      b.setAttribute('aria-pressed', light ? 'true' : 'false');
      var l = b.querySelector('[data-theme-label]');
      if (l) { l.textContent = light ? '블랙' : '화이트'; }
    });
    var mc = $('metaThemeColor');
    if (mc) { mc.setAttribute('content', light ? '#FFFFFF' : '#0A0A0A'); }
  }
  function applyTheme(t, save) {
    t = t === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    if (save) { lsSet(THEME_KEY, t); }
    paintThemeUI();
  }
  function toggleTheme() { applyTheme(themeNow() === 'light' ? 'dark' : 'light', true); }

  /* ══════════════ 이벤트 연결 ══════════════ */
  function wire() {
    /* 3체제 스위처 — 요즘 미장 · 요즘 세상 채널 전환 (요즘 캠핑은 /plaza 링크 그대로 이동) */
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest ? ev.target.closest('.sh-sw-a[data-ch]') : null;
      if (!a) { return; }
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button === 1) { return; }
      ev.preventDefault();
      setChannel(a.getAttribute('data-ch'));
    });

    /* 탭 */
    tabBtns.forEach(function (b) {
      b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); });
      b.addEventListener('keydown', function (ev) {
        if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') { return; }
        ev.preventDefault();
        var i = tabBtns.indexOf(b);
        var next = tabBtns[(i + (ev.key === 'ArrowRight' ? 1 : tabBtns.length - 1)) % tabBtns.length];
        next.focus(); switchTab(next.getAttribute('data-tab'));
      });
    });

    /* PC 목록 클릭 · 키보드 — 폴드 드로어에서 카드를 고르면 드로어도 닫힌다 */
    listpanel.addEventListener('click', function (ev) {
      var lc = ev.target.closest ? ev.target.closest('.lc') : null;
      if (!lc) { return; }
      var id = lc.getAttribute('data-lc');
      if (T1_BY[id]) { setOpenT1(id, {}); }
      else if (CARD_BY[id]) { setOpen2026(id, {}); }
      if (drawerOpen()) { setDrawer(false); }
    });
    listpanel.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ' && ev.key !== 'Spacebar') { return; }
      var lc = ev.target.closest ? ev.target.closest('.lc') : null;
      if (!lc || ev.target !== lc) { return; }
      ev.preventDefault();
      var id = lc.getAttribute('data-lc');
      if (T1_BY[id]) { setOpenT1(id, {}); }
      else if (CARD_BY[id]) { setOpen2026(id, {}); }
      if (drawerOpen()) { setDrawer(false); }
    });

    /* 목록 드로어 열기·닫기 (폴드 펼침·태블릿 700~1099px) */
    if (listToggle) { listToggle.addEventListener('click', function () { setDrawer(!drawerOpen()); }); }
    if (drawerScrim) { drawerScrim.addEventListener('click', function () { setDrawer(false); }); }

    /* 뷰어 영상 칸 — 세로 휠 · 터치 스와이프로 다음/이전 이야기 (설명 칸 스크롤은 건드리지 않는다) */
    viewer.addEventListener('wheel', function (ev) {
      if (ev.ctrlKey) { return; }
      if (fsActive()) { ev.preventDefault(); return; }   // 전체화면 중에는 이야기 넘김 금지
      if (!storyMediaOf(ev.target)) { return; }
      ev.preventDefault();
      var dy = ev.deltaY;
      if (ev.deltaMode === 1) { dy *= 16; } else if (ev.deltaMode === 2) { dy *= 100; }
      if (Math.abs(dy) < 1) { return; }
      stepStory(dy > 0 ? 1 : -1);
    }, { passive: false });
    var swipeStart = null;
    viewer.addEventListener('touchstart', function (ev) {
      swipeStart = null;
      if (fsActive()) { return; }
      if (!storyMediaOf(ev.target)) { return; }
      if (!ev.touches || ev.touches.length !== 1) { return; }
      var t = ev.touches[0];
      swipeStart = { x: t.clientX, y: t.clientY };
    }, { passive: true });
    viewer.addEventListener('touchend', function (ev) {
      var st = swipeStart;
      swipeStart = null;
      if (!st || fsActive()) { return; }
      var t = ev.changedTouches && ev.changedTouches[0];
      if (!t) { return; }
      var dx = t.clientX - st.x, dy = t.clientY - st.y;
      if (Math.abs(dy) < 50 || Math.abs(dy) <= Math.abs(dx)) { return; }
      stepStory(dy < 0 ? 1 : -1);
    }, { passive: true });
    viewer.addEventListener('touchcancel', function () { swipeStart = null; }, { passive: true });

    /* PC 왼쪽 뷰어 — 다음 이야기 · 전체화면 (소리 토글은 문서 위임 핸들러 하나로 PC·모바일 공통 처리) */
    viewer.addEventListener('click', function (ev) {
      var nx = ev.target.closest ? ev.target.closest('[data-next]') : null;
      if (nx) { ev.preventDefault(); setOpen2026(nx.getAttribute('data-next'), { scrollPanel: true }); return; }
      var nx1 = ev.target.closest ? ev.target.closest('[data-next1]') : null;
      if (nx1) { ev.preventDefault(); setOpenT1(nx1.getAttribute('data-next1'), { scrollPanel: true }); return; }
      var fsb = ev.target.closest ? ev.target.closest('[data-fs]') : null;
      if (fsb) { toggleFullscreen(activeVideo()); return; }
    });

    /* 테마 토글 — 누르면 data-theme을 바꾸고 signal_theme에 저장 */
    document.addEventListener('click', function (ev) {
      var tb = ev.target.closest ? ev.target.closest('[data-theme-toggle]') : null;
      if (tb) { toggleTheme(); }
    });

    /* 소리 토글 (PC 뷰어 · 모바일 피드 공통) — 누른 상태를 signal_sound_pref에 바로 저장하고 모든 영상에 적용 */
    document.addEventListener('click', function (ev) {
      var snd = ev.target.closest ? ev.target.closest('[data-sound]') : null;
      if (!snd) { return; }
      var v = null;
      if (!mqDesktop().matches) {
        var mfOwn = snd.closest ? snd.closest('.mf') : null;   // 모바일: 누른 버튼이 달린 바로 그 편의 영상
        v = (mfOwn && mfOwn.querySelector('video')) || bestMobileVideo;
      } else { v = activeVideo(); }
      if (!v) { v = activeVideo() || bestMobileVideo; }
      if (!v) { return; }
      restoreVideo(v);   // v2.14 — 비워 둔 src 가 있으면 되살린다
      var turnOn = v.muted;
      setMutedByCode(v, !turnOn);
      saveSoundPref(turnOn ? 'on' : 'off');
      if (turnOn) {
        // 명시적 ‘소리 켜기’ 버튼 = 사용자 제스처 — 이제 모든 영상이 소리와 함께 재생될 수 있다
        Array.prototype.forEach.call(document.querySelectorAll('video'), function (x) { x._muteBlocked = false; });
        if (v.paused) { try { var p = v.play(); if (p && p.catch) { p.catch(function () {}); } } catch (e) {} }
      }
      syncSoundUI();
    });

    /* PC 마우스 클릭 → 막혀 있던 소리 켜기 (터치·모바일에서는 실행하지 않는다) */
    document.addEventListener('pointerdown', function (ev) {
      var t = ev.target;
      if (t && t.closest && t.closest('[data-sound]')) { return; }
      unlockSoundOnMouse(ev);
    }, true);

    /* 모바일 피드 — 다음 영상 점프 · 전체화면 · 아코디언 */
    feed.addEventListener('click', function (ev) {
      var jump = ev.target.closest ? ev.target.closest('[data-jump]') : null;
      if (jump) {
        var el = document.getElementById(jump.getAttribute('data-jump'));
        if (el && el.scrollIntoView) { el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' }); }
        return;
      }
      var fsb = ev.target.closest ? ev.target.closest('[data-fs]') : null;
      if (fsb) {
        var mfFs = fsb.closest('.mf');
        toggleFullscreen((mfFs && mfFs.querySelector('video')) || bestMobileVideo);
        return;
      }
      var head = ev.target.closest ? ev.target.closest('.mc-btn') : null;
      if (head) { toggleMc(head.closest('.mc')); return; }
    });
    feed.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ' && ev.key !== 'Spacebar') { return; }
      var head = ev.target.closest ? ev.target.closest('.mc-btn') : null;
      if (!head) { return; }
      ev.preventDefault();
      toggleMc(head.closest('.mc'));
    });

    /* 봤어요 (문서 위임 — PC 뷰어 · 모바일 카드 공통) */
    document.addEventListener('click', function (ev) {
      var sb = ev.target.closest ? ev.target.closest('.seen-btn') : null;
      if (!sb) { return; }
      var id = sb.getAttribute('data-seen');
      if (!id) { return; }
      writeSeen(id, !readSeen(id));
      paintSeen();
      paintProgress();
    });

    /* 아침 구독 모달 */
    document.addEventListener('click', function (ev) {
      var op = ev.target.closest ? ev.target.closest('[data-sub-open]') : null;
      if (op) { openSub(op); return; }
    });
    if ($('subClose')) { $('subClose').addEventListener('click', closeSub); }
    if (subScrim) { subScrim.addEventListener('click', closeSub); }
    if ($('subCopy')) { $('subCopy').addEventListener('click', copySubText); }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && subModal && !subModal.hasAttribute('hidden')) { closeSub(); return; }
      if (ev.key === 'Escape' && drawerOpen()) { setDrawer(false); if (listToggle) { try { listToggle.focus(); } catch (e) {} } return; }
      if (ev.key === 'Tab' && subModal && !subModal.hasAttribute('hidden')) {
        var f = Array.prototype.slice.call(subModal.querySelectorAll('a[href], button:not([disabled])')).filter(function (n) { return n.offsetParent !== null; });
        if (!f.length) { return; }
        var first = f[0], last = f[f.length - 1];
        if (ev.shiftKey && (document.activeElement === first || !subModal.contains(document.activeElement))) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
      }
    });

    /* PC ↔ 모바일 전환 */
    var mq = mqDesktop();
    var onMq = function (e) {
      if (e.matches) { stopMobilePlayback(); if (state.tab === 't2026') { playWithPref(activeVideo()); } }
      else { pauseByCode(activeVideo()); updateMobilePlayback(); }
      syncSoundUI();
    };
    if (mq.addEventListener) { mq.addEventListener('change', onMq); } else if (mq.addListener) { mq.addListener(onMq); }

    /* 폴드 범위(700~1099px)를 벗어나면 열려 있던 목록 드로어를 닫는다 */
    var mqFold = window.matchMedia('(min-width:700px) and (max-width:1099.98px)');
    var onFoldMq = function (e) { if (!e.matches) { setDrawer(false); } };
    if (mqFold.addEventListener) { mqFold.addEventListener('change', onFoldMq); } else if (mqFold.addListener) { mqFold.addListener(onFoldMq); }

    /* v2.14 — 뒤로가기·재진입·화면 끄기에서 유령 오디오 0:
       visibilitychange(hidden) · pagehide · popstate → 모든 <video> pause() + removeAttribute('src') + load()
       돌아오면(visible · pageshow · popstate) 지금 보는 영상 하나만 restoreVideo 로 되살려 재생한다. */
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { purgeAllVideos(); return; }
      reviveCurrentVideo();
    });
    window.addEventListener('pagehide', function () { purgeAllVideos(); });
    window.addEventListener('pageshow', function (ev) { if (ev.persisted) { reviveCurrentVideo(); } });
    window.addEventListener('popstate', function () {
      purgeAllVideos();
      window.setTimeout(reviveCurrentVideo, 0);
    });
    /* 전역 단일 <video> 재생 제어 — 어떤 영상이든 play 되면 페이지 내 다른 모든 <video> 는 즉시 pause() + muted = true */
    document.addEventListener('play', function (ev) {
      var v = ev.target;
      if (!v || v.tagName !== 'VIDEO') { return; }
      Array.prototype.forEach.call(document.querySelectorAll('video'), function (x) {
        if (x === v) { return; }
        pauseByCode(x);
        if (!x.muted) { setMutedByCode(x, true); }
      });
    }, true);
  }

  /* ══════════════ 시작 ══════════════ */
  function init() {
    /* 해시 딥링크: https://doorinx.com/#<id> — 기본 열림이 해시를 덮어쓰기 전에 먼저 붙들어 둔다
       · #<카드 id> → 그 카드의 채널로 가서 그 카드를 연다 (기존 44장 딥링크 그대로)
       · #t1-<id>  → 요세 타임라인 탭에서 그 관측점을 연다
       · ?ch=yomi|yose → 채널 직접 링크 (3체제 스위처 · /plaza 에서 돌아올 때 · 옛 ?ch=yogi 는 yose 로) */
    var initialHash = (window.location.hash || '').replace(/^#/, '');
    var qCh = null;
    try { qCh = new URLSearchParams(window.location.search).get('ch'); } catch (e) { qCh = null; }
    var qKey = qCh ? tabKeyOf(qCh) : null;   // v2.14 — ?ch=yogi → yose(요즘 세상) 로 합쳐 해석
    var hashCard = (initialHash && CARD_BY[initialHash]) ? CARD_BY[initialHash] : null;
    var hashT1 = (initialHash && T1_BY[initialHash]) ? T1_BY[initialHash] : null;

    if ($('tabCountT1')) { $('tabCountT1').textContent = T1.length; }

    buildT1();
    wire();

    /* 시작 채널 — 해시 카드의 채널 → ?ch= → 지난 세션 → 기본 요세(메인) */
    var savedCh = ssGet('witw_ch');
    var initCh = hashCard ? chanOf(hashCard)
      : (hashT1 ? 'yose'
      : ((qKey && CHAN_BY[qKey]) ? qKey : ((savedCh && CHAN_BY[tabKeyOf(savedCh)]) ? tabKeyOf(savedCh) : 'yose')));
    var savedTab = ssGet('witw_tab');
    var initTab = hashT1 ? 't1' : ((qKey && CHAN_BY[qKey]) ? 't2026' : (savedTab === 't1' && initCh === 'yose' ? 't1' : 't2026'));

    setChannel(initCh, { hash: false, tab: initTab });
    setOpenT1(state.openT1, { silent: true, resetScroll: true });
    paintSeen();
    paintProgress();
    syncSoundUI();
    paintThemeUI();
    trackPageview();   /* 세션당 1회 오늘 방문(UV) · 페이지뷰(PV) 집계 — 익명 vid 만 전송, 개인정보 0 */
    loadSubStats();   /* 실시간 활성 AI 구독자 수 — 페이지 로드 시 한 번, 모달을 열 때마다(20초 스로틀) 새로 */

    measureMobileTopbar();
    initMobileIO();
    window.addEventListener('scroll', onFeedScroll, { passive: true });
    /* Android Chrome 주소창 쇼·숨김은 높이만 바꾸며 resize를 띄운다 — 높이만 바뀌면 재생 상태를 건드리지 않는다 */
    var lastWinW = window.innerWidth, lastWinH = window.innerHeight;
    window.addEventListener('resize', function () {
      var w = window.innerWidth, h = window.innerHeight;
      var wChanged = w !== lastWinW, hChanged = h !== lastWinH;
      lastWinW = w; lastWinH = h;
      var tbChanged = measureMobileTopbar();
      if (wChanged || tbChanged || !hChanged) { updateMobilePlayback(); }
    });
    if ('ResizeObserver' in window && topbarEl) {
      new ResizeObserver(function () { measureMobileTopbar(); }).observe(topbarEl);
    }
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () { measureMobileTopbar(); updateMobilePlayback(); });
    }

    if (hashCard) {
      if (mqDesktop().matches) { switchTab('t2026'); setOpen2026(hashCard.id, { scrollPanel: true, hash: false }); }
      else {
        switchTab('t2026');
        var target = document.getElementById('mf-' + hashCard.id) || feed.querySelector('.mc[data-mc="' + hashCard.id + '"]');
        if (target) {
          window.setTimeout(function () {
            if (target.classList.contains('mc')) { toggleMc(target); }
            var y = target.getBoundingClientRect().top + window.scrollY - (mfTopbarH || 84);
            try { window.scrollTo({ top: Math.max(0, y), left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, Math.max(0, y)); }
          }, 60);
        }
      }
    } else if (hashT1) {
      switchTab('t1');
      if (mqDesktop().matches) { setOpenT1(hashT1._sid, { scrollPanel: true }); }
    } else if (initialHash && /^(rwa|t4)$/i.test(initialHash)) {
      /* 없앤 RWA 감시 탭 링크(#rwa)는 기본 탭인 2026 변화로 보낸다 */
      switchTab('t2026');
    }
  }

  init();

  /* 테스트·확장용 작은 문 */
  window.__WITW = {
    cards: ALL, films: FILMS, archive: ARCH, t1: T1, cats: CATS, channels: CHANNELS,
    art: Object.keys(ART), state: state, tabKeyOf: tabKeyOf, chanOf: chanOf,
    purgeAllVideos: purgeAllVideos, purgeVideos: purgeVideos, restoreVideo: restoreVideo, reviveCurrentVideo: reviveCurrentVideo,
    switchTab: switchTab, setChannel: setChannel, channelCards: channelCards,
    open2026: setOpen2026, openT1: setOpenT1,
    applyFilter: applyFilterDesktop, applyFilterMobile: applyFilterMobile,
    toggleMc: toggleMc, soundPref: soundPref, syncSoundUI: syncSoundUI,
    theme: applyTheme, toggleTheme: toggleTheme, themeNow: themeNow,
    stepStory: stepStory, setDrawer: setDrawer, drawerOpen: drawerOpen,
    subId: subId, subStats: function () { return subStats; }, loadSubStats: loadSubStats, paintSubText: paintSubText,
    visitorId: visitorId, trackPageview: trackPageview
  };
})();
