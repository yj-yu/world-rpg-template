/* school.js: 이 저장소의 학교 설정. 엔진 파일(world, player, rpg, ui, roles, main, i18n)은 모든 지거국 *-rpg 저장소가 같고,
   학교마다 다른 것은 이 파일, content/*.json, tools/site.json, campus.json 뿐이다.
   start: 정문 안쪽 시작 자리(site.json origin 기준 미터, x 동쪽 z 남쪽), yaw: 바라보는 쪽.
   quests: {id, t:[한국어, English], rx(건물 이름 정규식) 또는 kind, goal, xp} */
window.SCHOOL = {
 "id": "kyungpook",
 "short": [
  "경북대",
  "KNU"
 ],
 "full": [
  "경북대학교",
  "Kyungpook National University"
 ],
 "campus": [
  "대구캠퍼스",
  "Daegu campus"
 ],
 "start": [
  320,
  581
 ],
 "yaw": -2.567,
 "titles": [
  [
   1,
   "새내기",
   "Freshman"
  ],
  [
   3,
   "산격동 산책러",
   "Sangyeok-dong Stroller"
  ],
  [
   5,
   "캠퍼스 지도 장인",
   "Campus Cartographer"
  ],
  [
   8,
   "일청담 오리 친구",
   "Friend of Ilcheongdam's Ducks"
  ],
  [
   12,
   "중도 단골",
   "Library Regular"
  ],
  [
   16,
   "IT관 야행성",
   "Night Owl of the IT Buildings"
  ],
  [
   20,
   "졸업 프로젝트 생존자",
   "Capstone Survivor"
  ],
  [
   25,
   "복현 언덕 탐험가",
   "Bokhyeon Explorer"
  ],
  [
   30,
   "경대 전설",
   "KNU Legend"
  ]
 ],
 "quests": [
  {
   "id": "lib",
   "t": [
    "중앙도서관 찾아가기",
    "Visit the Central Library"
   ],
   "kind": "library",
   "goal": 1,
   "xp": 50
  },
  {
   "id": "it",
   "t": [
    "IT 1호관부터 IT 4호관까지",
    "IT Buildings 1 to 4"
   ],
   "rx": "^IT [1-4]호관$",
   "goal": 4,
   "xp": 120
  },
  {
   "id": "eng",
   "t": [
    "공대 호관 다섯 곳",
    "Five engineering halls"
   ],
   "rx": "^공대 ?[0-9]+A?호관$",
   "goal": 5,
   "xp": 120
  },
  {
   "id": "hum",
   "t": [
    "인문대학, 사회과학대학, 경상대학, 법과대학 들러 보기",
    "Humanities, Social Science, Business and Law colleges"
   ],
   "rx": "^인문대학$|^사회과학대학$|^경상대학$|^법과대학$",
   "goal": 4,
   "xp": 100
  },
  {
   "id": "dorm",
   "t": [
    "생활관 세 곳 둘러보기",
    "Tour three dorms"
   ],
   "kind": "dorm",
   "goal": 3,
   "xp": 80
  },
  {
   "id": "labs",
   "t": [
    "연구동 4곳 들여다보기",
    "Peek into 4 research buildings"
   ],
   "kind": "lab",
   "goal": 4,
   "xp": 120
  },
  {
   "id": "clubs",
   "t": [
    "동아리방과 체육 시설 3곳",
    "3 club rooms and sports spots"
   ],
   "kind": "club",
   "goal": 3,
   "xp": 75
  },
  {
   "id": "qengr",
   "t": [
    "공학 계열 건물 5곳",
    "5 engineering buildings"
   ],
   "rx": "공학|공대|IT|정보|전자|기계|컴퓨터",
   "goal": 5,
   "xp": 125
  },
  {
   "id": "qsci",
   "t": [
    "자연과학 건물 5곳",
    "5 natural science buildings"
   ],
   "rx": "자연과학|과학관|생명|화학|물리",
   "goal": 5,
   "xp": 125
  },
  {
   "id": "qarts",
   "t": [
    "예술, 체육 건물 3곳",
    "3 arts and sports buildings"
   ],
   "rx": "예술|음악|미술|디자인|체육관",
   "goal": 3,
   "xp": 75
  },
  {
   "id": "qedu",
   "t": [
    "사범, 교육 건물 5곳",
    "5 education buildings"
   ],
   "rx": "사범|교육",
   "goal": 5,
   "xp": 125
  }
 ],
 "testBuilding": "본관"
};
document.documentElement.style.setProperty("--c1", "#a4123f");
document.documentElement.style.setProperty("--c2", "#d0353f");
/* school-mascot: 학교 색과 상징물(mascot.js, loading.js가 읽는다). 출처는 mascot.source */
Object.assign(window.SCHOOL, {
 "colors": {
  "main": "#a4123f",
  "accent": "#f2c14e"
 },
 "mascot": {
  "kind": "ox",
  "stripes": true,
  "body": "#9a6a3a",
  "belly": "#d9b48a",
  "dark": "#2b1a10",
  "name": [
   "호반우",
   "Hobanwoo"
  ],
  "about": [
   "경북대 상징동물 호반우는 호랑이 무늬를 두른 토종 칡소로, 순하지만 힘이 세요.",
   "Hobanwoo, KNU's symbol animal, is a native Korean brindle cow with tiger stripes, gentle but strong."
  ],
  "lines": [
   [
    "음머! 일청담 한 바퀴 돌고 왔어요.",
    "Moo! Just did a lap around Ilcheongdam."
   ]
  ],
  "source": "https://knu.ac.kr/wbbs/wbbs/download/KNU_Character(Mark)_Manual.pdf",
  "emoji": "🐂"
 }
});

/* school-landmarks: 대표 랜드마크(campus-landmarks.js가 읽는다). 자리는 OSM 노드와 길, 모양은 공개 자료 설명을 보고 단순화한 것 */
window.SCHOOL.landmarks = [
 {"id": "gate", "kind": "gate", "style": "parts", "at": [357, 547], "name": ["경북대학교 정문", "KNU Main Gate"], "plate": ["경북대학교", "KYUNGPOOK NATIONAL UNIVERSITY"], "about": ["따로 세운 문 없이 탁 트인 입구예요. 진입로 왼쪽 잔디밭에 학교 이름을 새긴 큰 자연석과 날씬한 선돌이 서 있고, 둘레는 소나무 숲이에요.", "An open entrance with no gate frame. A big natural boulder carved with the school name and a slim standing stone sit on the lawn left of the road, framed by pines."], "w": 10, "parts": [{"t": "ball", "s": [1, 1], "p": [-12, 1.0, 2], "c": "#b9b2a3", "k": [2.3, 1.35, 1.3]}, {"t": "plate", "s": [3.4, 0.8], "p": [-12, 1.35, 3.25], "bg": "#b9b2a3", "fg": "#2b2b2b"}, {"t": "box", "s": [1.1, 3.3, 0.7], "p": [-16.5, 1.65, 1], "c": "#a9a69c", "r": [0, 12, 3]}, {"t": "box", "s": [5.5, 0.25, 3], "p": [-12, 0.12, 2], "c": "#8c8a84"}, {"t": "cyl", "s": [0.18, 0.25, 2.25, 7], "p": [-20, 1.1, -3], "c": "#6b4a33"}, {"t": "ball", "s": [1.1, 1], "p": [-20, 3.0, -3], "c": "#2f5a39", "k": [1.3, 0.8, 1.3]}, {"t": "cyl", "s": [0.18, 0.25, 2.7, 7], "p": [-8, 1.32, -6], "c": "#6b4a33"}, {"t": "ball", "s": [1.32, 1], "p": [-8, 3.5999999999999996, -6], "c": "#2f5a39", "k": [1.3, 0.8, 1.3]}, {"t": "cyl", "s": [0.18, 0.25, 2.475, 7], "p": [13, 1.21, -2], "c": "#6b4a33"}, {"t": "ball", "s": [1.21, 1], "p": [13, 3.3, -2], "c": "#2f5a39", "k": [1.3, 0.8, 1.3]}, {"t": "cyl", "s": [0.18, 0.25, 2.025, 7], "p": [16, 0.99, 4], "c": "#6b4a33"}, {"t": "ball", "s": [0.99, 1], "p": [16, 2.6999999999999997, 4], "c": "#2f5a39", "k": [1.3, 0.8, 1.3]}]},
 {"id": "clock", "kind": "clocktower", "at": [152, 148.2], "name": ["시계탑", "Clock Tower"], "about": ["일청담 옆 시계탑. 약속 장소로 '시계탑 앞'이면 다 알아들어요.", "The clock tower by Ilcheongdam. Say 'at the clock tower' and everyone knows where to meet."], "h": 16, "r": 1.8},
 {"id": "ilcheong", "kind": "fountain", "at": [156, 203.3], "name": ["일청담 분수", "Ilcheongdam Fountain"], "about": ["캠퍼스 한가운데 연못 일청담의 분수. 봄이면 벚꽃이 물에 비쳐요.", "The fountain in Ilcheongdam, the pond at the heart of campus. Cherry blossoms reflect here in spring."], "r": 4}
];

/* shuttle-route: 교내 셔틀 노선(실제 교내 순환버스가 없어 게임에서 고른 정류장). shuttle 고리는 campus.json 차길 마디를 이은 것(school-routes.js가 CampusTraffic[loop]로 읽는다) */
window.CampusTraffic = Object.assign(window.CampusTraffic || {}, { shuttle: [[292.8,596.7],[282,640.3],[304.3,650.8],[315,642.4],[338.8,623.3],[388.7,594.1],[348.3,528.2],[299.2,350.8],[331.7,307.8],[228.4,230.9],[191.7,201.7],[181.5,175.2],[167.5,126.5],[177.1,102.5],[180.5,96.1],[241.9,90.8],[281.1,98.8],[309.8,109.7],[343.4,122.4],[349.8,103.9],[369.5,48.1],[387,6.1],[396.7,-17.2],[466,17.8],[514.4,39.4],[480.5,-39.5],[470.4,-61.2],[442.2,-120.9],[434.6,-136.9],[387.9,-144.5],[380,-161.5],[371.9,-179.2],[359.8,-205.9],[337.3,-256.1],[330.6,-270.9],[321.3,-284],[235.8,-270.2],[234.8,-203.8],[259,-170.2],[257.9,-89.9],[192.7,-81.1],[257.9,-89.9],[259,-170.2],[234.8,-203.8],[233.5,-203.9],[164.4,-208],[124.1,-210.7],[127,-275.8],[127.4,-287.4],[41.7,-290.2],[16.3,-291.1],[-13.2,-241.9],[-24.1,-231.5],[-36.7,-202],[-68.3,-173.4],[-73.8,-179.2],[-114.9,-116.8],[-123.4,-85.2],[-145.8,-1.6],[-187,-16.8],[-208.8,-24],[-241.5,-33],[-263.2,-27.9],[-306.1,-51.4],[-263.2,-27.9],[-296.7,25],[-301.5,36.8],[-302.7,92.6],[-290,92.2],[-167.1,90.5],[-145.8,-1.6],[-53.4,24.4],[51.6,77.3],[140.9,74.6],[199.4,-13.2],[167.2,-30.8],[199.4,-13.2],[240,-11.7],[180.5,96.1],[177.1,102.5],[161.3,104.4],[167.5,126.5],[181.5,175.2],[191.7,201.7],[204,279.1],[279.2,335.5],[265.2,354.7],[251.5,352.4],[215.4,373.5],[223.3,447],[255.2,479.3],[348.3,528.2],[388.7,594.1],[338.8,623.3],[315,642.4],[304.3,650.8],[282,640.3],[292.8,596.7]] });
window.SCHOOL.shuttle = Object.assign({ name: ["교내 순환 셔틀", "Campus loop shuttle"], loop: "shuttle", stops: [
  ["gate", "정문", "Main Gate", null, [320, 581], 3.5],
  ["museum", "박물관", "Museum", "경북대학교 박물관", null, 3.5],
  ["dorm", "첨성관", "Cheomseong Hall (dorm)", "첨성관", null, 3.5],
  ["lib", "중앙도서관", "Central Library", "경북대학교 중앙도서관", null, 3.5],
  ["hall", "대강당", "Main Auditorium", "경북대학교 대강당", null, 3.5],
  ["bokhyeon", "복현회관", "Bokhyeon Hall", "복현회관", null, 3.5],
  ["main", "본관", "Main Building", "본관", null, 3.5]
] }, window.SCHOOL.shuttle || {});
// 지역 메뉴(학식 버프 메뉴에 더해짐): [한국어, English, 아이콘, 속도 배수, 초]
window.SCHOOL.menu = [["납작만두", "Flat dumplings (Daegu style)", "🥟", 1.15, 120], ["따로국밥", "Daegu spicy beef soup with rice on the side", "🍲", 1.14, 170]];
