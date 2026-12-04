# HANDOFF: 경북대 RPG

경북대학교 대구캠퍼스 3D 오픈월드 RPG. 관악 RPG(yj-yu/gwanak-rpg), KAIST RPG(yj-yu/kaist-rpg), 시립대 RPG(yj-yu/UOS-rpg)와 같은 방법(OSM + 고도 타일 → campus.json → three.js)으로 2026-12-03에 시작했다. 지방거점국립대 9곳을 한꺼번에 만들면서 시립대 RPG 첫 뼈대를 학교 설정만 갈아 끼우는 공용 엔진으로 바꿨다. 지금은 뼈대와 초기 콘텐츠 단계.

## 지금 상태
- 공개 주소: https://yj-yu.github.io/kyungpook-rpg/ (main push → `.github/workflows/pages.yml` 배포. 저장소 Settings → Pages → Source가 GitHub Actions여야 한다)
- three.js r160 UMD(`three.min.js`), 빌드 도구 없음, 모듈은 `<script>`로 붙는 순수 JS. 전역 이름은 KAIST, 시립대 판과 같은 `window.KRPG`(그래픽 고리 호환).
- 지도: 건물 3107채(캠퍼스 안 94), 지형 고도 161x161, 바닥 그림(OSM 면, 길), 나무.
- 게임: 걷기/달리기/충돌, 3인칭 카메라, 휴대폰 막대, 건물 카드(E), 경험치와 레벨, 칭호 9단계, 탐험 퀘스트, 학교 이야기 5개, 역할 4개(새내기, 대학원생, 교직원, 일청담 산책객)와 역할별 이야기 길, 명소(정문, 일청담, 대운동장, KNU 센트럴파크), 미니맵 목적지 별, GTA식 놀이(차 타기와 운전, 교통, 행인, 주먹, 수배 별, 순찰차), 영어판(`?lang=en`), 품질 단계(`?gfx=low|mid|high`).
- 학교 퀘스트:
  - 중앙도서관 찾아가기
  - IT 1호관부터 IT 4호관까지
  - 공대 호관 다섯 곳
  - 인문대학, 사회과학대학, 경상대학, 법과대학 들러 보기
  - 생활관 세 곳 둘러보기

## 공용 엔진
지거국 9개 저장소(kyungpook-rpg, pnu-rpg, chonnam-rpg, jbnu-rpg, chungnam-rpg, kangwon-rpg, gnu-rpg, cbnu-rpg, jejunu-rpg)는 엔진 파일이 똑같다.

| 파일 | 학교마다? | 내용 |
| --- | --- | --- |
| `school.js` | 다름 | `window.SCHOOL`: id(저장 키 앞머리), 짧은 이름, 시작 자리, 칭호, 학교 퀘스트(이름 정규식), 색 |
| `content/roles.json` | 다름 | 명소(spots)와 역할 4개의 이야기 길(ko + en). 명소는 `area`(OSM 면 이름), `near`(건물 이름), `peak`(고도 최고점 네모), 아니면 `c` 좌표 |
| `content/facts.json` | 다름 | 학교 이야기(출처 docs/CONTENT.md)와 건물 종류별 짧은 장면 |
| `tools/site.json` | 다름 | 원점 [128.6104, 35.8905], 범위 [128.5999, 35.8815, 128.6208, 35.8994], 캠퍼스 경계 OSM way 224705986, 건물 종류 정규식 `kinds`, 이름별 손질 `overrides` |
| `campus.json` | 다름 | `python3 tools/fetch_osm.py && python3 tools/build_campus.py` 생성물. 손으로 고치지 않는다 |
| `index.html` | 제목만 다름 | 스크립트 순서: three, config, school, i18n, world, school-routes, player, combat, fleet-*, campus-olev-model, vehicles, wanted, shuttle-job, rpg, ui, roles, main |
| `world.js`, `rpg.js`, `ui.js`, `roles.js`, `main.js`, `i18n.js`, `ui.css`, `tests/` | 같음 | 엔진. 학교 이름을 넣지 않는다. 프레임 고리는 KAIST와 같이 `(dt, end, wallDt)`로 부른다 |
| `player.js`, `combat.js`, `vehicles.js`, `wanted.js`, `shuttle-job.js`, `campus-olev-model.js` | 같음 | KAIST RPG(yj-yu/kaist-rpg)의 GTA식 놀이를 그대로 가져왔다: 캐릭터, 걷기, 주먹(F), 행인, 차 타기와 끌어내기(E), 운전, 차 30여 종(세단, 택시, 스포츠카, 오토바이, 로버 등), 순찰차와 수배 별, 교내 셔틀과 셔틀 운전 알바. 고친 곳은 시작 자리(SCHOOL.start), 저장 키(SCHOOL.id), 노선(K.schoolRoutes), 셔틀 글씨(학교 이름)뿐. KAIST 쪽이 바뀌면 그대로 다시 복사하고 이 몇 곳만 다시 고친다 |
| `school-routes.js` | 같음 | KAIST 코드가 기대하는 것을 학교 지도로 만들어 준다: `K.roadAt`(길 종류), `K.walkHeightAt`, 물 함수(없음), `K.ROUTE_TYPES`, `K.schoolRoutes`(campus.json 차길 그래프에서 찾은 고리 8개, 가장 긴 것이 셔틀), `K.createShuttleRoute`(정류장 8곳, 가까운 건물 이름), 도움말 줄 |
| `campus-audio.js`, `campus-food.js`, `campus-critters.js`, `campus-daily.js`, `campus-photo.js`, `campus-lamps.js` | 같음 | 생활 기능. 파일 없는 Web Audio 소리(🔊), 식당 카드의 학식 버프(K.speedMul, 체력 회복, 하루 세 끼), 고양이와 비둘기(InstancedMesh, E로 쓰다듬기), 오늘의 도전 3개(🎯, K.clock.day마다), 사진(P, 사진첩 Shift+P, 📷), 큰길 가로등(InstancedMesh 2개, 밤에 발광). ui.js가 카드를 열 때 `K.emit("card", {B, res, row})`를 내서 카드에 단추를 단다. 저장 키는 `SCHOOL.id + ".food"` 처럼 학교별. 테스트 `tests/featurestest.js`, 다른 저장소에는 `gen/add_features.py` |
| `campus-talk.js`, `campus-encounters.js` | 같음 | 걷는 사람(K.combat.pedestrians)에게 E로 말 걸기, 가끔 심부름 부탁(K.errand: 목적지 빛기둥, 남은 거리와 시간). 돌발 사건(K.encounters.spawn: 잃어버린 지갑, 버스킹, 소나기)이 몇 분마다, 자동 테스트에서는 꺼짐. 걷는 사람이 붙을 건물은 school-routes.js가 `window.CampusPeople`로 정한다(학교 파일에 있으면 그것). 테스트 `tests/talktest.js` |
| `campus-travel.js` | 같음 | 캠퍼스 여권과 여행. 허브(yj-yu/univ-rpg)의 passport.js(localStorage `univ.passport.v1`, 같은 출처라 모든 게임이 공유)를 불러 쓰고, 못 불러오면 같은 형식의 대체판. 시작 때 stamp(SCHOOL.id), 학교 XP를 Passport.xp로. 🧭 창은 허브 games.json의 캠퍼스를 가나다 순으로 보여 주고 Passport.travel로 이동(멀티 방에 있으면 ?room=&autojoin=1). ?from=으로 오면 환영과 첫 방문 30 XP. 멀티 이름과 여권 이름을 서로 채운다. SCHOOL.id는 games.json id와 같아야 한다. 테스트 `tests/traveltest.js` |
| `campus-chat.js`, `server/chat.js` | 같음 | 쉬운 온라인과 전체 채팅. 시작 2.5초 뒤 이 학교 광장 방(plaza)에 여권 이름으로 자동 접속(localStorage `univ.online`=off면 안 함, 자동 테스트에서도 안 함). 같은 서버 `/ws?chat=1`(Cloudflare ChatHub DO 하나, 로컬은 index.js)로 모든 캠퍼스 한 채널, 최근 80개 기록, 200자, 1.5초에 한 번. 탭: 전체, 우리 학교, 우리 방. T 키, 💬. 테스트 `node tests/chattest.js`, `node --test server/chat.test.js` |
| `fleet-*.js`, `content/vehicles/distance.json` | 같음 | 차 모양과 먼 거리 실루엣. KAIST에서 그대로 |
| `loading.js`, `campus-clock.js`, `campus-events.js`, `gwanak-panels.js`, `gwanak-ui-adapter.js`, `gwanak-*.css` | 같음 | KAIST RPG의 화면을 그대로: 로딩 화면(학교 공통 농담과 꿀팁), 게임 시계(10초에 1분, 아침 저녁 하늘과 빛), 시간대별 캠퍼스 이벤트(식당, 실험실, 도서관), 아래 행동 줄, 학생 수첩 메뉴(캐릭터, 퀘스트, 캠퍼스, 함께하기, 설정), 큰 캠퍼스 지도와 건물 찾기, 목표 패널, 끌어 옮기는 패널(F2). 저장 키는 `SCHOOL.id` 앞머리 |
| `net.js`, `campus-session.js`, `multiplayer-menu.js`, `server/` | 같음 | KAIST 멀티플레이를 그대로: 방 코드로 입장(16명), 서로의 캐릭터와 이름표, 방장이 행인과 교통을 돌리고, 차는 탄 사람이 몬다(한 차에 한 운전자), 플레이어끼리 주먹과 체력. 서버는 여러 학교가 함께 쓰는 `univ-world`(Cloudflare Durable Object, 방 하나가 객체 하나) 하나이고 방 코드 앞에 `SCHOOL.id`가 붙어 학교끼리 섞이지 않는다. 주소는 `config.js`의 `UNIV_SERVER`(Actions 변수 `UNIV_SERVER`로 바꿀 수 있음). 서버 원본은 yj-yu/univ-rpg-template의 `server/`, 여기 `server/`는 같은 사본으로 `npm start --prefix server`로 내 컴퓨터에서 같이 놀 때 쓴다. 시험: `node tests/mptest.js` |

## 지도 메모
- OSM 층수 정보가 거의 없어 대부분 기본값 4층. 확실한 것만 `site.json`의 `overrides`에 넣고 `python3 tools/build_campus.py`.
- 시작 자리는 OSM 정문 버스정류장에서 가장 가까운 캠퍼스 경계 안쪽으로 잡았다(정문 정보가 없는 학교는 대표 장소 앞).

## 다음 할 일
1. 그래픽: 대표 건물 전용 모델, 정문, 연못 물, 하늘과 해 위치
2. 식당 메뉴, 셔틀, 수업 시간표(공개 자료만)
3. 멀티 서버 univ-world를 Cloudflare에 올리기(템플릿 server/ README). 관악 RPG의 NPC, PWA, 첫 화면 용량 검사 옮기기
4. 역할별 두 번째 이야기(시험 기간, 축제, 졸업식), 학교 이야기 더 모으기

## 상징물과 로딩 화면
- `mascot.js`: `SCHOOL.mascot`(kind, name, about, 색, cast)을 읽어 상징물을 낮은 폴리곤 도형으로 만들어 캠퍼스에 풀어 놓는다(캐릭터마다 InstancedMesh 하나). 다가가면 인사하고 처음 만날 때 경험치, 모두 만나면 보너스.
- `loading.js`: 학교 색(`SCHOOL.colors`), 이름, 상징물 3D 미리 보기, `content/facts.json` 상식과 꿀팁. API `window.KaistLoading`.
- 학교별 값은 `school.js` 끝의 `school-mascot` 블록. kind 목록은 mascot.js 머리말. 공식 마스코트가 없는 학교는 이름에 "(게임 창작)"을 붙인다.

## 휴대폰 성능과 살아 있는 사람(2026-12-03)
- `campus-perf.js`: 휴대폰이나 `?gfx=low`면 도는 차를 220m 안에서만 그린다(`K.trafficRange`, vehicles.js `displayTraffic`가 읽음). 차와 사람 수는 줄이지 않는다. 멀티플레이(campus-session.js)가 번호로 맞추므로 모든 기기에서 같아야 한다. 걷는 사람은 InstancedMesh라 그리기 호출이 거의 늘지 않는다. 노는 동안 3초마다 rAF로 fps를 재서 목표(휴대폰 30, 그 밖 45)보다 낮으면 해상도, 그림자, 차 범위 순으로 한 단계씩 내리고 넉넉하면 되돌린다. `?perf=off` 끄기, `?perf=full` 휴대폰도 처음 범위 그대로, 자동 테스트에서는 런타임 조절을 쉰다(`?perf=auto`로 강제). `K.perf.calls()`로 그리기 호출 수.
- `campus-mind.js`: 관악 RPG `npc-mind.js`를 학교 공용으로 줄여 옮긴 것. 걷는 사람(번호와 SCHOOL.id로 이름, 말투, 취미, 고민 고정)이 호감 4단계, 기분, 기억, 대화 기록을 갖는다. 날마다 학교 건물 이름으로 소문 3개(+레벨 5 이상이면 플레이어 소문). 카드 단추: 요즘 어때요, 들은 소문, 직접 말하기, ⚙️ AI 대화 설정. campus-talk.js의 `K.emit("talk", {offer, person})`에 붙는다(부탁 카드는 그대로).
- Claude 대화는 선택: 플레이어가 자기 API 키를 넣는다(localStorage `campus.claudeKey`, 같은 github.io라 다른 학교 판과 공유, 관악판 `gwanak.claudeKey`도 읽음). SDK `vendor/anthropic-sdk.js`(관악판과 같은 번들)는 키가 있을 때 처음 말할 때만 받는다. 기본 모델 claude-opus-5-5, effort low, JSON 스키마 출력, Opus는 `fallbacks:"default"`. 키가 없거나 실패하면 미리 쓴 대답. 저장소 어디에도 키를 넣지 않는다.
- 테스트 `tests/mindtest.js`.

## 건물 이름 덧붙이기 (2026-12-03)
- OSM에 이름이 없는 건물은 카카오맵 건물 표기와 대조해 `tools/site.json`의 `overrides_osm`(OSM way id → {n, en, k, d})에 적었다. `tools/apply_names.py`가 campus.json에 바로 적용하고 build_campus.py도 끝에서 부른다(건물 순서는 그대로).
- 대조 방법: 카카오맵 JS 지도(map.kakao.com 페이지의 kakao.maps)에 campus.json 건물 중심을 번호로 찍고 지도 위 건물 이름과 맞춘다. 표기가 없거나 애매한 건물은 비워 둔다. 층수는 공개 지도에 없어 기본값 그대로다.

## 캠퍼스 랜드마크
- `campus-landmarks.js` + `SCHOOL.landmarks`: 정문, 시계탑, 석탑, 조형물 등 대표 랜드마크를 실제 OSM 자리에. 자세한 것은 `docs/LANDMARKS.md`.
