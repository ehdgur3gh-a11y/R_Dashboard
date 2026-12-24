/* 강의 기본 정보 — 제목·시간표·학기 일정은 여기서 고치세요 */
window.COURSE = {
  title: '기후지능정보통계분석',
  badge: '27회차 강의 · 4개 파트 · 2027-1학기',
  info: [
    ['📚 과목', '기후지능정보통계분석<br>(2–4학년 · 3학점, 이론 2·실습 2)'],
    ['👤 강의', '나라 연구교수<br><small>팀티칭 · 대표교수 유승환</small>'],
    ['🗓️ 수업 시간', '화 1–2교시 09:00–11:45<br>목 5교시 15:00–16:15'],
    ['📍 강의실', '농2-306 (컴퓨터실)']
  ],
  /* 학기 일정 — [주차, 날짜, 요일, 회차 번호 또는 쉬는 이유] */
  year: 2027,
  schedule: [
    [1, '3/2', '화', 1], [1, '3/4', '목', 2],
    [2, '3/9', '화', 3], [2, '3/11', '목', 4],
    [3, '3/16', '화', 5], [3, '3/18', '목', 6],
    [4, '3/23', '화', 7], [4, '3/25', '목', 8],
    [5, '3/30', '화', 9], [5, '4/1', '목', 10],
    [6, '4/6', '화', 11], [6, '4/8', '목', 12],
    [7, '4/13', '화', 13], [7, '4/15', '목', 14],
    [8, '4/20', '화', '중간고사 주간'], [8, '4/22', '목', '중간고사 주간'],
    [9, '4/27', '화', 15], [9, '4/29', '목', 16],
    [10, '5/4', '화', 17], [10, '5/6', '목', 18],
    [11, '5/11', '화', 19], [11, '5/13', '목', '부처님오신날 (휴일)'],
    [12, '5/18', '화', 20], [12, '5/20', '목', 21],
    [13, '5/25', '화', 22], [13, '5/27', '목', 23],
    [14, '6/1', '화', 24], [14, '6/3', '목', 25],
    [15, '6/8', '화', 26], [15, '6/10', '목', 27]
  ],
  subtitle: 'R로 기후·농업 데이터를 불러와 그리고, 비교하고, 예측해요. 설치 없이 이 페이지에서 바로 R 코드를 실행할 수 있어요.',
  footer: '실습 자료 farm.csv·weather.csv는 교육용으로 만든 가상 자료입니다 · 단축키: P 수업 모드, G 클릭 안내, ←/→ 넘기기, F 전체화면, Ctrl+Enter R 실행',
  parts: [
    { id: 'Ⅰ', num: 1, name: 'R 기초', desc: '벡터와 데이터프레임, 조건·반복, 나만의 함수' },
    { id: 'Ⅱ', num: 2, name: '그래프와 자료 관리', desc: '그래프 그리기, 자료 불러오기·다듬기·모으기' },
    { id: 'Ⅲ', num: 3, name: '통계 분석', desc: '기술통계에서 가설검정, 분산분석, 회귀분석까지' },
    { id: 'Ⅳ', num: 4, name: '데이터마이닝과 프로젝트', desc: '분류·군집·연관·텍스트 분석과 기후 데이터 프로젝트' }
  ]
};
window.LESSONS = [];

/* ---------- 내용을 짧게 쓰기 위한 도우미 ---------- */
/* RC`R 코드` 또는 RC({옵션})`R 코드` → R 실행기 */
window.RC = function (a) {
  function mk(o, s) { return Object.assign({ type: 'r', code: s.raw[0].replace(/^\n+|\s+$/g, '') }, o); }
  if (a && a.raw) return mk({}, a);
  return function (s) { return mk(a || {}, s); };
};
window.RS = function (s) { return s.raw[0].replace(/^\n+|\s+$/g, ''); };
window.CARDS = function (n, list) { return '<div class="cards c' + n + '">' + list.map(function (c) { return '<div class="card"><span class="ic">' + c[0] + '</span><h4>' + c[1] + '</h4><p>' + c[2] + '</p></div>'; }).join('') + '</div>'; };
window.FLOW = function (list) { return '<div class="flow">' + list.map(function (c) { return '<div class="box">' + c[0] + (c[1] ? '<small>' + c[1] + '</small>' : '') + '</div>'; }).join('<span class="arr">→</span>') + '</div>'; };
window.TABLE = function (head, rows) { return '<table class="simple"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; };
window.NOTE = function (t, k) { return '<div class="callout ' + (k || '') + '">' + t + '</div>'; };
window.LEAD = function (t) { return '<p class="lead">' + t + '</p>'; };
window.BREAK = { kicker: '쉬는 시간', title: '15분 쉬고 2교시에 만나요', min: 15, html: '<div class="big-q">☕ 10:15 – 10:30</div>' + NOTE('1교시 코드에서 오류가 났다면 지금 물어보세요. 2교시는 직접 해 보는 실습이에요.') };
