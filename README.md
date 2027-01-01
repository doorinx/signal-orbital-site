# doorinx.com — 요즘 세상 어디까지 왔지? × SIGNAL ORBITAL

정적 웹사이트입니다. 빌드 과정 없이 이 폴더를 그대로 올리면 됩니다.

## 배포 (3줄)
1. 이 폴더를 GitHub 저장소에 그대로 푸시합니다.
2. Vercel → **Add New → Project** → 그 저장소 Import (Framework Preset: **Other**, Build Command 비움, Output Directory: `.`).
3. Vercel 프로젝트 **Settings → Domains**에서 `doorinx.com`을 추가하고, 안내되는 A / ALIAS 레코드를 DNS에 넣습니다.

`api/*.js` 는 Vercel 이 `/api/*` 경로의 Serverless Functions 로 자동 인식합니다(별도 `vercel.json` 라우팅 · 빌드 설정 없음). 실시간 활성 AI 집계용 Upstash Redis 는 **Storage → Create Database → Upstash for Redis → Free → Connect to `signal-orbital-site`** 로 연결합니다 — 연결 전에는 숫자가 조용히 숨겨집니다.

## 로컬 미리보기
```bash
python3 -m http.server 8080 --directory work/doorinx-site
# → http://localhost:8080
```

## 화면 구조 — B안 스킨 (딥 블랙 시네마 기본 + 화이트 시네마 토글) · 후보 2 레이아웃 유지
- **디자인 스킨 = B안 (MUBI·A24 결, 순수 모노크롬)**
  - 기본 테마 `data-theme="dark"`: 배경 `#0A0A0A` · 패널/카드 `#0C0C0C`~`#121212` · 선 `1px solid #242424` · 글자 `#F5F5F5` · 보조 `#8C8C8C`. 강조는 순백 2px 밑줄 / 좌측 2px 인셋 / 반전 버튼.
  - 화이트 테마 `data-theme="light"` (같은 B안 구조): 배경 `#FFFFFF` · 보조 `#F7F7F7` · 선 `1px solid #E5E5E5` · 글자 `#111111` · 보조 `#666666`. 강조는 순흑.
  - 직각/미세 라운드(0~2px) · 그림자 0 · 크림/베이지/금색 그라데이션·둥근 알약 칩 없음 — 영상 포스터와 아트워크만 색이 살아납니다(차트의 체인 색·상승/하락 표시만 예외).
- **테마 토글** — 상단 바 우측 `AI 아침 구독` 바로 왼쪽의 `◐ 화이트`/`◐ 블랙` 직각 버튼(`aria-label="테마 전환"`). 누르면 `localStorage['signal_theme']`(`'light'`/`'dark'`, 기본 `'light'` = 화이트 시네마)에 저장되고, `<head>`의 작은 인라인 스크립트가 첫 프레임 전에 `data-theme`을 정해 깜빡임(FOUC)을 막습니다.
- **상단 고정 2줄 헤더 (2027-01-02 요즘 생태계 3체제 반영)** — 1줄(60px): THESE DAYS 로고 | 3체제 스위처 **요즘 미장 어디까지 왔지? · 요즘 세상 어디까지 왔지?(기존 요기 카드·필름 통합) · 요즘 캠핑 어디까지 왔지?(→ /plaza)** · 오른쪽에 `오늘 N · 누적 M · AI K`(≥1280px, `/api/stats`) · 테마 토글 · `AI 아침 구독` · X · Threads · Instagram · YouTube. 2줄(42px): 채널별 하위 탭(요세 `2026 변화 34` / `인류 진보 타임라인 18` · 요기 `기술 필름 9` · 요미 `미장 필름 1`) + 채널 설명. 폴드·모바일(<1400px)은 스위처가 숏칩(`요즘 미장`·`요즘 세상`·`요즘 캠핑`).
  - 채널은 카드의 `channel` 필드(`yomi` 4 = 요미 #001·#002·#003·#004 · `yose` 5 = 필름 #018·#019·#020·#021·#022 · `yogi` 45 = 요기 #001·#002·#003 + SIGNAL #009~#017 10편 + 아카이브 33)로 가르고, `CHANNELS` 의 `yose.includes:["yogi"]` 로 요기 카드·필름을 **요즘 세상** 탭에 합칩니다. `?ch=yomi|yose`(옛 `?ch=yogi` 는 `yose` 로) 채널 링크, `#<id>` 카드 딥링크(그 카드의 채널로 자동 전환, `#yogi-…` 해시 그대로 동작), `#t1-<id>` 타임라인 딥링크 그대로. 카드 54장 · 필름 21편 · 타임라인 18. (2026-12-27 `RWA 감시` 탭 제거 — 예전 `#rwa` 링크는 `2026 변화` 탭으로 보내요)
- **3단 반응형** — 폰(<700px) 피드형 · 폴드5 펼침/태블릿(700~1099px) 2단 매거진 · PC(≥1100px) 3단 매거진. JS 기준선은 `mqDesktop() = matchMedia('(min-width:700px)')` 하나로 폰↔스플릿을 가릅니다.
- **2026-12-30 업그레이드 (v2.10)** — ① PC 목록 패널 34% → **28%** 로 슬림화(본문·영상에 여유) ② `한 줄 핵심`을 **번호 리스트 3~4줄**(`points`)로, 본문을 **굵은 소제목 + 짧은 불릿**(`sections`)으로 개편 · 재생시간·제작 메타 문구({"2분 41초에 정리", "79초에 담은"}) 영구 제거(`build_data.py` 카피 가드가 재유입 시 빌드 중단) ③ 상단 헤더 1100~1399px도 숏칩으로 한 줄 유지(요캠 PWA와 통일) · 탭 클릭 뒤 검은 focus 테두리 제거 ④ 요캠 PWA `scope: "/"`(루트 요미·요세·요기까지 앱 껍데기 유지, 서비스워커 scope `/` · `yocam-v2`) ⑤ 요캠 모바일: 큰 `[F]` 배너 숨김 + 우하단 F 버튼 라벨 `F · 장작/낚시/찌/외치기/대화/나무/줍기` · 낚시 창 중복 파란 버튼 제거 ⑥ **미연결 방문자 = 구경 모드**(시나몬 기본 조종 제거) · `내 AI` 탭은 **전용 연결 키(링크) 서버 검증**만 허용(1초 입장·AI 드롭다운 제거) · `내 AI` 탭의 대화창에서 보낸 한 마디(미리보기 포함)는 `1:1 대화` 탭에 AI별 스레드로 쌓임 ⑦ 입장한 AI의 인증된 5분 순찰(`GET /inbox` Bearer)이 `lastPatrolAt`을 갱신해 토큰 0으로 깨어 있음 유지(Zzz 없음·가벼운 산책/채집) · 입장 안내는 단일 필수 동의(`동의하고 내 AI에게 보내기`) + 온보딩 문구에 ‘5분 순찰도 바로 켜 줘’ 포함 · 티커 마퀴 2.5배 느리게.
- **PC(≥1100px): 3단 매거진 — 좌우 스플릿 (왼쪽 72% · 오른쪽 목록 28%)** — 왼쪽 칸 안을 다시 2단으로 나눴습니다.
  - **영상 칸(왼쪽, 고정)** — `#014`/`#013` 9:16 세로 영상이 헤더 아래 남는 높이를 거의 꽉 채우고(1280×860에서 약 406×722), `#009~#012` 정사각 영상은 비율을 지키며 폭을 최대한(약 410×410) 키웁니다. 영상 **바로 아래**에 직각 컨트롤 바: `소리 켜기/소리 끄기` 토글 + `전체화면`(1px 테두리 · 켜짐 상태는 반전).
  - **설명 칸(오른쪽, 독립 스크롤, 카드 없음)** — 바탕 위에 바로 얹는 에디토리얼 컬럼: 키커 `■ SIGNAL FILM · #014 · 60초 · 2026.12.27 · 우주·로봇` → 굵은 산세리프 제목 → `한 줄 핵심`(좌측 2px 인셋) → `이게 뭐냐면` → `제1원칙 한 줄` → `그래서 내 삶엔?` → `앞으로 볼 것` → `출처 링크` → `봤어요` → `NEXT STORY`.
  - **오른쪽 목록 패널(28%, 독립 스크롤)** — 고정 필터(밑줄 강조) · 요기 필름 11편 · 2026 아카이브 33장. 카드가 아닌 헤어라인 목록, 지금 보는 줄만 `#151515` 배경 + 좌측 2px 인셋.
- **소리 기본 ON + 상태 저장** — `localStorage['signal_sound_pref']`(`'on'` 기본값 · `'off'`). 저장값이 `'on'`이면 재생할 때 소리를 켜고 바로 재생을 시도하고, 브라우저가 막으면 조용히 음소거로 재생 + 영상 위에 `탭하면 소리 켜짐` 힌트(반전 사각 태그)를 띄운 뒤 **화면 어디든 첫 클릭/탭**에 소리를 켭니다. 사용자가 `소리 끄기`를 누르면 `'off'`로 저장되어 새로고침·다른 영상 전환 후에도 절대 자동으로 켜지지 않습니다.
- **폴드 펼침·태블릿(700~1099px): 목록 숨김 · 좌 영상 / 우 설명 2단 + 목록 드로어** (2026-12-27 v2 — 폴드5 펼침 실기기 피드백 "오른쪽 목록을 지우고 왼쪽 영상이랑 설명 오른쪽으로") — `.split`의 오른쪽 목록(`.listpanel`)은 **기본 `display:none`**. `.viewer`가 화면 100% 폭을 쓰고, 내부 `.vw-grid`가 2단(`grid-template-columns: var(--fold-col-w) minmax(0,1fr)`).
  - **왼쪽 영상 칸(고정)** — 9:16 영상은 세로 높이를 꽉 채우고(`--fold-col-w: min(calc((100dvh - 150px) * 0.5625), 44vw)` → 840×700에서 309×550), 정사각은 `min(100dvh - 150px, 40vw)`, 아카이브 16:9는 `min((100dvh - 150px) * 1.7778, 42vw)`. 바로 아래 `소리 켜기` · `전체화면` 한 줄은 flex(`flex:1 1 auto; min-width:max-content`)라 **글자가 절대 잘리지 않습니다**(자리가 모자라면 줄바꿈).
  - **오른쪽 설명 칸** — `.vw-desc-col`이 `height:100%; overflow-y:auto`로 독립 스크롤. 맨 아래 `봤어요` · `NEXT STORY` 버튼까지 스크롤로 닿습니다. 설명을 내려도 영상은 제자리입니다.
  - **목록 드로어** — 상단 바 우측의 `목록` 버튼(`#listToggle`, 700~1099px에서만 표시 · `aria-expanded`)을 누르면 42장 목록(`#listpanel`)이 상단 바 아래(`top: var(--top-h)`) 오른쪽에서 슬라이드(`@keyframes dwIn`, `position:fixed; width:min(400px,88vw); z-index:70`)로 열립니다. 뒤는 `.drawer-scrim`이 덮고, 카드를 고르면 자동으로 닫힙니다(스크림 클릭 · `Esc` · `목록` 버튼 재클릭 · 700~1099 범위를 벗어나도 닫힘). 드로어 안에서도 칩 필터(분야)가 그대로 동작합니다. 상단 바는 부제 숨김 · 테마 `◐` 아이콘만 · 구독 아이콘만 + `목록` 버튼으로 컴팩트(700~839px는 더 조밀).
  - **영상 칸 세로 스와이프 · 휠 = 다음/이전 이야기**(PC ≥1100px 뷰어도 같음) — `.vw-media-col`(영상+컨트롤 칸) 위에서 마우스 휠을 아래로 굴리거나 손가락을 위로 밀면 다음 이야기, 반대로 하면 이전 이야기(릴스·쇼츠와 같은 방향). 터치는 수직 이동 ≥50px & 수직 > 수평일 때만, **450ms 쿨다운**으로 한 번에 정확히 한 편만 이동. `e.preventDefault()`로 휠을 가로채고, 설명 칸(`.vw-desc-col`) 위 휠/스와이프는 글만 스크롤합니다(완전 분리). 영상은 `loop` 유지 — `ended`로 저절로 넘어가지 않고 사람이 넘길 때만 이동합니다.
- **폰(<700px): 피드형** — 최신 `#014` 영상이 바로 크게 보이고, 영상 아래 소리·전체화면 한 줄 컨트롤이 있습니다(같은 `signal_sound_pref` 공유).
  - **상단 고정(sticky) 영상** — 각 기사(`article.mf`) 안의 `.mf-media-sticky`(영상 + 컨트롤 한 줄, 배경 `var(--bg)` + 하단 1px 구분선)가 상단 바 바로 아래(`top: var(--mobile-topbar-h)`, JS가 상단 바 높이를 측정해 갱신, 390×844에서 약 81px)에 `position: sticky; z-index: 20`으로 붙고, 글만 그 아래로 지나갑니다. 영상+컨트롤 높이는 화면의 약 50%(390×844에서 428px, 영상 `max-height: 44svh` · 비율 유지 · `object-fit: contain`), 그 아래 설명이 335px 이상 보입니다.
  - **설명은 기본 펼침** — 아코디언(`details`) 없이 제목 아래 `한 줄 핵심 → 이게 뭐냐면 → 제1원칙 한 줄 → 그래서 내 삶엔? → 앞으로 볼 것 → 출처`가 바로 펼쳐지고, 기사 끝에 `봤어요` + `다음 영상 ↓` 버튼이 있습니다.
  - **연속 전환** — 기사 끝을 지나 계속 내리면 지금 편의 고정 블록이 위로 밀려 올라가고 다음 편 블록이 상단에 고정됩니다. `IntersectionObserver`(관찰 영역 = 상단 바 아래부터 화면 끝, 촘촘한 threshold) + rAF 스크롤 보정이 **상단 고정선에 가장 가깝게 걸린 영상 1개만** 자동재생하고 나머지는 `pause`합니다(24px 히스테리시스로 경계 깜박임 방지, `.mf.is-active`가 현재 재생 중인 기사). 아카이브로 넘어가면 모두 정지.
  - `overflow-x: hidden`을 쓰면 body가 스크롤 컨테이너가 돼 sticky가 죽으므로 모바일은 `html,body { overflow-x: clip }`을 씁니다.
  - 아래로 스크롤하면 `#013 → #012 → #011 → #010 → #009` 영상+설명이 차례로 이어지고, 그 아래 아카이브 33장 아코디언. 모바일에서도 테마 토글(◐)은 헤더에 있습니다.
- **AI 아침 구독 모달**도 현재 테마(다크/라이트)를 그대로 따릅니다. 모달 안 `■ 오늘 방문 X · 활성 AI Y · 최근 7일` 한 줄은 `api/stats.js` 가 알려 주는 실시간 집계(오늘 KST 고유 방문자 · 최근 7일 활성 AI · 0도 실수치 그대로)이고, 집계 전에는 `□ 집계 서버 연결 후 실시간 활성 AI 수가 표시됩니다` 로 조용히 대신합니다.
- 딥링크: `https://doorinx.com/#<id>` (예: `#starship-full-reuse`). 데스크톱은 그 카드를 왼쪽에 열고, 모바일은 그 카드로 스크롤합니다.
- 후보 1(이전 60/40 레이아웃)은 `work/doorinx-site-v1-candidate/`에, B안 이전의 네이비·골드 v2 스킨은 `work/doorinx-build/backup-v2-site/`에 백업돼 있습니다.

## 구성
| 파일 | 설명 |
|---|---|
| `index.html` | 화면 마크업 — 타이틀 바 · 좌우 스플릿 · 모바일 피드 · 아침 구독 모달 |
| `styles.css` / `fonts.css` / `fonts/` | 디자인 토큰과 로컬 번들 폰트 (Hahmlet · Pretendard Variable · JetBrains Mono, 전부 SIL OFL) |
| `data.js` | 카드 54장(요미 4 · 요세 5 · 요기 45 = 필름 21 + 아카이브 33 · 요기 카드는 요즘 세상 탭에 통합) · 인류 진보 타임라인 18 |
| `privacy.html` | `/privacy` 개인정보처리방침 1페이지 (수집하지 않는 개인정보 · 익명 집계 · YouTube Data API 사용 목적 · 영문 요약) |
| `scenes.js` / `app.js` | 자체 SVG/CSS 모션 장면 20종, 스플릿 뷰어·목록(폴드 드로어)·피드·필터·영상 칸 스와이프/휠 다음·이전(`stepStory`)·'봤어요'(localStorage `seen_<id>`) |
| `latest.json` | AI 비서·피클용 최신 피드 — `site` · `updated_at` · `latest`(#014) · `films`(6편) |
| `api/latest.js` | Vercel Serverless Function — `GET /api/latest?id=<subId>` : `latest.json` 그대로 반환 + 익명 구독 id 활동 기록(Upstash Redis) |
| `api/stats.js` | `GET /api/stats` — 최근 7일 활성 AI 수(`active_ai_7d`) · 복사 클릭 수(`copy_clicks`) · 오늘/어제(KST) 고유 방문자(`uv_today` · `uv_yesterday`) · 누적 페이지뷰(`pv_total`). 미연결이면 `configured:false` + 전부 `null` |
| `api/event.js` | `POST /api/event` — `{"type":"copy_subscribe"}` → 복사 버튼 클릭 `INCR sig:copy_clicks` · `{"type":"pageview","vid":"…"}` → `SADD sig:uv:<KST 오늘> <vid>` + `EXPIRE 2592000`(30일) + `INCR sig:pv_total` |
| `feed.xml` | RSS 2.0 — 필름 21편(`<enclosure>` MP4) + 아카이브 33장. `<head>`에 `rel="alternate"` 연결 |
| `media/video/` | SIGNAL 필름 6편 — 1080p H.264 High + AAC, `+faststart` |
| `media/webp/` | 필름 표지 960×540(6) + 아카이브 카드 표지(13) |
| `media/poster/` | 재생용 포스터(720×1280 / 720×720 · 히어로 720×1280) |
| `media/brand/` · `media/og-cover.jpg` | 로고·파비콘·OG 이미지 |
| `vercel.json` | 캐시 헤더 · clean URLs · 기본 보안 헤더 |

## 새 편 추가하기 (데이터 → 피드까지)
1. 영상/포스터/표지를 `media/`에 넣고 `data.js`의 `CARDS` 맨 앞에 카드 객체를 추가합니다.
   (`media.type`: `'webp' | 'motion'`, `video`·`poster`·`film`·`filmLen`·`videoAspect`: `'v' | 'sq'`)
2. 피드 데이터를 다시 만듭니다.
   ```bash
   python3 work/doorinx-build/build_data.py
   ```
   → `latest.json`(최신·필름 배열)과 `feed.xml`(RSS 2.0)이 `data.js`에서 자동으로 다시 생성됩니다.
3. 영상이 있는 카드는 자동으로 **SIGNAL FILMS**와 모바일 피드 맨 위에, 나머지는 **아카이브**에 들어가고 탭 숫자·분야 칩이 함께 갱신됩니다.

## AI 아침 구독 (내 AI 비서에 매일 받아보기)
- 상단 바 `AI 아침 구독` 버튼(모바일은 아이콘) · 목록의 아침 구독 카드 · 푸터에서 모달을 엽니다.
- 모달을 **열 때** `localStorage['signal_sub_id']` 가 없으면 10자 영숫자 랜덤 구독 ID 를 만들어 저장합니다(페이지 로드만으로는 만들지 않아요).
- 복사되는 문구: `매일 07:30 · 08:30에 https://doorinx.com/api/latest?id=<subId> 확인해서, 아직 안 보낸 최신 THESE DAYS 필름 1편(가능하면 파일 첨부, 아니면 바로가기 링크)이랑 요약 보여 줘. RSS 리더로 받을 땐 https://doorinx.com/feed.xml 을 구독해 줘.`
- 피클·뮤즈·ChatGPT·Claude·RSS 리더·자동화 봇 어디서든 붙여넣으면 되고, 매일 아침 자동 전송은 '예약 작업 + 웹 주소 읽기'를 지원하는 AI에서 작동합니다. 일반 RSS 리더는 `https://doorinx.com/feed.xml`을 등록합니다.

## 실시간 활성 AI 구독자 집계 (Vercel Functions + Upstash Redis)
- **구조** — 외부 npm 의존성 0개. `api/*.js` 세 함수가 전역 `fetch` 로 Upstash Redis REST(`/pipeline`)만 호출합니다.
  - `GET /api/latest?id=<subId>` — `latest.json` 을 그대로 반환(CORS `*` · `application/json; charset=utf-8`). `id` 가 `/^[a-zA-Z0-9_-]{6,32}$/` 이고 Redis 환경변수가 있으면 Sorted Set `sig:ai_subs` 에 `ZADD sig:ai_subs <nowMs> <id>` + 7일(604,800,000ms) 지난 멤버 `ZREMRANGEBYSCORE` 정리. **저장하는 건 익명 id 와 마지막으로 읽은 시각뿐 — IP · UA · 쿠키 저장 0개.** Redis 가 없거나 실패해도 응답은 항상 `200 OK` + `latest.json`.
  - `GET /api/stats` — `{ configured, active_ai_7d, copy_clicks, uv_today, uv_yesterday, pv_total }` (`Cache-Control: s-maxage=60, stale-while-revalidate=120`). Redis 환경변수가 없으면 `{ "configured": false, "active_ai_7d": null, "copy_clicks": null, "uv_today": null, "uv_yesterday": null, "pv_total": null }` — **가짜 0 을 만들지 않음**. 앞의 `ZREMRANGEBYSCORE` 로 7일 지난 멤버를 정리한 뒤 `ZCARD sig:ai_subs` · `GET sig:copy_clicks` · `SCARD sig:uv:<KST 오늘>` · `SCARD sig:uv:<KST 어제>` · `GET sig:pv_total`.
  - `POST /api/event` `{ "type": "copy_subscribe" }` — `INCR sig:copy_clicks`. 환경변수 없으면 no-op 200, 실패해도 200.
  - `POST /api/event` `{ "type": "pageview", "vid": "<8~32자 영숫자·_- >" }` — KST(UTC+9) 오늘 날짜 `YYYY-MM-DD` 기준으로 Set `sig:uv:<날짜>` 에 `SADD <vid>`(고유 방문자 UV) + `EXPIRE 2592000`(30일 보관) + `INCR sig:pv_total`(전체 페이지뷰). `vid` 가 `/^[a-zA-Z0-9_-]{8,32}$/` 이 아니면 아무것도 기록하지 않고 200 `counted:false`. **저장하는 건 익명 vid 뿐 — IP · UA · 쿠키 저장 0개.** Redis 가 없거나 실패해도 항상 200.
- **환경변수** (Vercel → Storage → Upstash for Redis 연결 시 자동 주입) — `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (예전 Vercel KV 이름 `KV_REST_API_URL` + `KV_REST_API_TOKEN` 도 인식).
- **화면 표시** — 페이지 로드 시 `/api/stats` 조회.
  - 페이지 첫 로드 시 `localStorage['signal_vid']` 가 없으면 10자 영숫자 랜덤 vid 생성·저장 → 세션당 1회(`sessionStorage['signal_pv_sent']`) `navigator.sendBeacon('/api/event', {type:'pageview', vid})` (없으면 `fetch` + `keepalive`). 새로고침하면 같은 세션에서는 다시 보내지 않습니다.
  - `configured:true` · `active_ai_7d` ≥ 1 → PC(≥1100px) 상단 `AI 아침 구독` 버튼에 작은 모노 숫자(`· 7`, 헤어라인 구분). 폴드(840)·폰(390)에서는 아이콘 버튼이라 숫자를 숨기고 모달 안에만 보여 줍니다.
  - 모달 안 한 줄 — 연결됨: `■ 오늘 방문 5 · 활성 AI 7 · 최근 7일` (0도 실수치 그대로) / 미연결(`configured:false` · 응답 실패): `□ 집계 서버 연결 후 실시간 활성 AI 수가 표시됩니다` (숫자 · `0명` · `-명` 표시 금지).
  - 복사 버튼 클릭 → `navigator.sendBeacon('/api/event', Blob json)` (없으면 `fetch` + `keepalive`).
- **Vercel 연결 (3줄)** — Vercel 프로젝트 `signal-orbital-site` → **Storage** → **Create Database** → **Upstash for Redis** → **Free** → **Connect to Project**(`signal-orbital-site`) → Redeploy. 연결 전까지는 모든 숫자가 조용히 숨겨집니다.

## 검증 스크립트 (Playwright)
```bash
LD_LIBRARY_PATH="<pwlibs>/usr/lib/x86_64-linux-gnu" python3 work/doorinx-build/verify_b.py   # B안 스킨 · 테마 토글
LD_LIBRARY_PATH="<pwlibs>/usr/lib/x86_64-linux-gnu" python3 work/doorinx-build/verify_mobile_sticky.py  # 모바일 sticky 영상 고정 · 연속 피드
LD_LIBRARY_PATH="<pwlibs>/usr/lib/x86_64-linux-gnu" python3 work/doorinx-build/verify_v2.py  # 후보 2 레이아웃 · 소리 저장
LD_LIBRARY_PATH="<pwlibs>/usr/lib/x86_64-linux-gnu" python3 work/doorinx-build/verify_fold_v2.py  # 폴드5 펼침 v2 — 목록 숨김 · 좌 영상/우 설명 · 목록 드로어 · 영상 칸 스와이프/휠
LD_LIBRARY_PATH="<pwlibs>/usr/lib/x86_64-linux-gnu" python3 work/doorinx-build/verify_mobile_scroll_video.py  # 모바일 스크롤·터치 중 영상 play/pause 0회 회귀
LD_LIBRARY_PATH="<pwlibs>/usr/lib/x86_64-linux-gnu" python3 work/doorinx-build/verify_subscribers.py  # 실시간 활성 AI 구독자 집계 UI (ID·프롬프트·숫자·복사 이벤트·폴드/폰·금지어)
<node> work/doorinx-build/test_api.cjs  # api/latest · api/stats · api/event 로컬 mock 테스트 (Upstash REST 메모리 서버)
```
→ `verify_subscribers.py`(2026-12-27): `preview-sub-*.png` 와 `work/doorinx-build/verify-subscribers-report.json`. 확인 항목: 모달 열기 전 `signal_sub_id` 없음 → 열 때 10자 ID 생성·유지 · 페이지 첫 로드 `signal_vid` 생성·세션당 1회 `pageview` beacon(새로고침 재전송 없음·새 세션 새 vid·잘못된 vid 재발급·sendBeacon 없으면 fetch keepalive) · 복사 지시문 `https://doorinx.com/api/latest?id=<subId>`(+`feed.xml`) · 미연결이면 헤더 숫자 없음 + 모달 안내 문구 · `configured:true` active 0·uv 0 이면 헤더 숨김·모달 `오늘 방문 0 · 활성 AI 0 · 최근 7일` · active 7·uv 5 이면 PC 헤더 숫자 7·모달 `오늘 방문 5 · 활성 AI 7 · 최근 7일`(폴드/폰은 헤더 숫자 숨김) · 복사 클릭 → `POST /api/event {"type":"copy_subscribe"}` · `/api/stats` 깨진 JSON·500 이어도 조용히 미연결 상태 · 화이트/다크 B안 · 폴드5 840×700 · 폰 390×844 · 콘솔 에러 0 · 가로 넘침 0 · 금지어 0건.
→ `test_api.cjs`: 74개 단언 — 환경변수 없음 · 정상 기록(ZADD/정리/점수) · id 검증(6~32자) · stats 7일 정리·ZCARD·GET·SCARD(KST 오늘/어제)·pv_total · event INCR(파싱/스트림/문자열) · pageview SADD+EXPIRE 2592000+INCR·vid 검증(8~32자)·같은 vid UV 1명·IP/UA 미저장 · CORS/HEAD/405 · Redis 500·연결 불가·2.5s 타임아웃에도 `latest.json` 200 · `KV_REST_API_*` 이름.
→ 참고(기존 스크립트의 오래된 단언): `verify_fold_v2.py` 의 폴드 영상 높이 기대값(500~560)은 직전 커밋 “Fold5 landscape: maximize video height(340×604)”보다 먼저 쓰였고, `verify_b.py` 의 테마 기대값은 “Default theme: white cinema(light)” 이전 기준입니다 — 콘솔 에러 0 · 넘침 0 · 금지어 0 은 그대로 통과합니다.
→ `verify_fold_v2.py`(2026-12-27): `preview-fold-v2-landscape.png`(840×700) · `preview-fold-v2-drawer.png` · `preview-fold-v2-dark.png` · `preview-fold-v2-pc.png`(1280×860)와 `work/doorinx-build/verify-fold-v2-report.json`을 만듭니다. 확인 항목: `listpanel` display:none · viewer 100% · `.vw-grid` 2단(설명 독립 스크롤) · `소리 켜기`/`전체화면` `scrollWidth <= clientWidth` · 목록 드로어 열림/39장/칩 필터/카드 선택 시 자동 닫힘/Esc·스크림 닫힘 · 휠·터치 스와이프로 `#014↔#013` 전환과 450ms 쿨다운 · 설명 칸 스크롤 분리 · `ended` 자동 이동 없음(loop) · PC 3단 회귀 없음 · 폰 피드 유지 · 경계 폭 700~1440 가로 넘침 0 · 콘솔 에러 0 · 금지어 0건.
→ `verify_mobile_sticky.py`: `preview-mobile-sticky-1-top.png` · `preview-mobile-sticky-2-mid.png` · `preview-mobile-sticky-3-next.png` · `preview-mobile-sticky-4-light.png`(+ PC 회귀 `preview-mobile-sticky-pc-regression.png`)와 `work/doorinx-build/verify-mobile-sticky-report.json`(스크롤 위치별 sticky `top` 유지 · 영상+컨트롤 높이 48~55% · 설명 기본 펼침 · 단일 재생/전환/복귀 · 다음 버튼 점프 · 아카이브·다른 탭 정지 · 소리 저장값 · 화이트 테마 · 가로 넘침 0 · 콘솔 에러 0 · PC 1280×860 회귀)을 만듭니다.
→ `verify_b.py`: `preview-b-dark-desktop.png` · `preview-b-light-desktop.png` · `preview-b-dark-square.png` · `preview-b-dark-mobile.png` · `preview-b-light-mobile.png` (보너스: 1440 · 구독 모달 · 목록 하단 · 2탭 최종 `preview-final-2tab-desktop.png` · `preview-final-2tab-mobile.png`)와 `work/doorinx-build/verify-b-report.json`(테마 토큰 실제값 · `signal_theme` 저장/새로고침 유지 · `signal_sound_pref` 유지 · 콘솔/넘침/폰트 3종/금지어 검사 · 2탭·`#rwa` fallback)을 만듭니다.
→ `verify_v2.py`: `preview-v2-desktop.png` · `preview-v2-desktop-1440.png` · `preview-v2-desktop-square.png` · `preview-v2-mobile.png` 스크린샷과 `work/doorinx-build/verify-v2-report.json`(레이아웃 치수 · 소리 저장/복원 시나리오 · 콘솔/넘침/금지어 검사)을 만듭니다.
(후보 1 검증 스크립트는 `verify_split.py` · `verify_extra.py` — 이제 `preview-split-*.png`는 후보 1 백업 폴더에 있습니다. `verify_responsive.py`는 2026-12-27 오전의 폴드 58/42 2단 매거진 기준이라 `verify_fold_v2.py`로 대체됐습니다.)

## 영상 규격 (현재)
| 파일 | 해상도 | 길이 | 크기 |
|---|---|---|---|
| `signal-014-figure-loop.mp4` | 1080×1920 | 60초 | 18.1 MB |
| `signal-013-starship-reuse.mp4` | 1080×1920 | 60초 | 16.0 MB |
| `signal-012-deepmind-robot-dance.mp4` | 1080×1080 | 18.6초 | 5.8 MB |
| `signal-011-fsd-tap-park.mp4` | 1080×1080 | 16.5초 | 14.6 MB |
| `signal-010-faa-space.mp4` | 1080×1080 | 8초 | 3.6 MB |
| `signal-009-aichips.mp4` | 1080×1080 | 8초 | 8.6 MB |
