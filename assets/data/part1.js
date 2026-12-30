/* 파트 Ⅰ R 기초 — 1~5회차 */
window.LESSONS.push(
{
  n: 1, part: 'Ⅰ', classMin: 150, title: '수업 안내와 R 시작하기',
  subtitle: '과목 소개, R·RStudio 설치, 첫 코드 실행',
  tags: ['📢 오리엔테이션', '💻 설치'],
  hook: '올여름이 정말 더 더웠는지, 느낌이 아니라 숫자로 말할 수 있을까?',
  goals: ['과목의 목표와 4개 파트의 흐름을 안다.', 'R과 RStudio를 설치하고 화면 구성을 안다.', '코드를 실행하고 변수에 값을 저장할 수 있다.'],
  slides: [
    { kicker: 'ORIENTATION', title: '무엇을 배우나요?', min: 15, layout: 'stack',
      html: FLOW([['Ⅰ R 기초', '1~5회차'], ['Ⅱ 그래프·자료 관리', '6~10회차'], ['Ⅲ 통계 분석', '11~18회차'], ['Ⅳ 데이터마이닝·종합 실습', '19~27회차']]) +
        CARDS(3, [['🌡️', '기후 데이터로', '기온·강수·농가 자료를 예제로 써요. 배운 방법은 <b>전공 자료에 그대로</b> 적용할 수 있어요.'], ['📊', '통계로 판단하고', '그림과 숫자로 요약하고, 차이가 <b>우연인지 아닌지</b> 따져 봐요.'], ['🧭', '예측까지', '회귀·분류·군집으로 <b>패턴을 찾고</b> 결과의 한계도 함께 말해요.']]) +
        NOTE('코딩이 처음이어도 괜찮아요. <b>평가 기준은 강의계획서</b>를 참고하세요.') },
    { kicker: 'HOW IT RUNS', title: '수업은 이렇게 진행돼요', min: 10, layout: 'stack',
      html: CARDS(3, [['🗓️', '화요일 (2개 교시 연속)', '09:00–10:15 개념<br>10:30–11:45 실습'], ['✏️', '목요일 (1개 교시)', '15:00–16:15<br>짧은 개념 + 실습'], ['📍', '강의실', '농2-306 컴퓨터실<br>개인 노트북도 좋아요']]) +
        CARDS(2, [['📱', '이 페이지에서 바로 실행', '휴대폰·태블릿·PC에서 <b>▶ 실행</b>을 누르면 R이 돌아가요. 처음 한 번은 내려받는 시간이 필요해요. 고친 코드는 <b>이 기기에 자동 저장</b>돼요.'], ['💻', 'RStudio에서 제대로', '파일 저장과 긴 분석은 <b>RStudio</b>에서 해요. <b>복사</b> 버튼으로 코드를 옮기세요.']]) },
    { kicker: 'WHY R', title: 'R은 통계를 위해 태어난 언어', min: 10,
      html: LEAD('R은 <b>무료 오픈소스</b>인 통계 분석·그래프 언어예요.') + '<ul><li>평균부터 회귀·분류까지 통계 기능이 기본으로 들어 있어요.</li><li><b>패키지</b>를 설치해 기능을 계속 늘릴 수 있어요.</li><li>분석 과정이 코드로 남아서 <b>누구나 다시 해 볼 수</b> 있어요(재현성).</li></ul>',
      widget: { type: 'sort', q: '엑셀과 R, 어느 쪽이 더 편할까요?', bins: ['엑셀', 'R'], items: [
        { text: '표 한 장에 값을 직접 입력하기', bin: 0, why: '작은 표를 손으로 고칠 때는 엑셀이 빨라요.' },
        { text: '관측소 100곳의 파일에 같은 분석 반복하기', bin: 1, why: '반복문이나 함수로 한 번에 처리해요.' },
        { text: '1년 뒤에 똑같은 분석을 다시 하기', bin: 1, why: '코드가 남아 있으면 그대로 다시 실행할 수 있어요.' }] } },
    { kicker: 'INSTALL 1', title: '설치하기 전에 (윈도우)', min: 6,
      html: LEAD('프로그램 <b>두 개</b>를 순서대로 설치해요. R이 엔진, RStudio는 운전석이에요. 둘 다 무료예요.') + FLOW([['① R', '계산하는 엔진'], ['② RStudio', '코드를 쓰는 화면'], ['③ 확인', '1 + 1 실행']]) + NOTE('<b>R을 먼저</b> 설치하세요. 순서가 바뀌면 RStudio가 R을 찾지 못해요.', 'warn'),
      widget: { type: 'reveal', cols: 1, items: [
        { icon: '🖥️', front: '내 윈도우 버전 확인하기', back: '<b>시작 → 설정 → 시스템 → 정보</b>에서 “에디션”을 보세요. 최신 RStudio는 <b>윈도우 11</b>을 공식 지원해요. 윈도우 10이면 설치되지 않거나 문제가 생길 수 있으니, 그때는 이 페이지나 실습실 컴퓨터를 쓰세요.' },
        { icon: '🌐', front: '인터넷과 저장 공간', back: '두 파일을 내려받으므로 <b>와이파이</b>에서 하세요. 드라이브에 2GB쯤 비어 있으면 넉넉해요.' },
        { icon: '🔐', front: '관리자 권한', back: '설치 중 “이 앱이 디바이스를 변경하도록 허용하시겠어요?”가 나오면 <b>예</b>를 누르세요. 내 컴퓨터가 아니면 관리자 비밀번호가 필요할 수 있어요.' }] } },
    { kicker: 'INSTALL 2', title: '① R 설치하기', min: 12,
      html: '<p><a class="btn" href="https://cran.r-project.org/bin/windows/base/" target="_blank" rel="noopener">R 내려받기 페이지 열기 ↗</a></p><ol><li>맨 위의 큰 글씨 <b>Download R-4.x.x for Windows</b>를 누르세요. (숫자는 때마다 달라요)</li><li>내려받은 <b>R-4.x.x-win.exe</b>를 두 번 클릭하세요. 보통 <b>다운로드</b> 폴더에 있어요.</li><li>설치 창이 열리면 단계별 화면을 보며 따라 하세요.</li></ol>' + NOTE('주소가 <b>cran.r-project.org</b>인지 확인하세요. 다른 사이트에서 받은 설치 파일은 쓰지 마세요.', 'warn'),
      widget: { type: 'steps', intro: '[다음 화면] 버튼을 누르며 내 설치 창과 비교하세요.', nextLabel: '다음 화면 ▶', tap: '다음 설치 화면 보기', steps: [
        { icon: '🗣️', title: '언어', body: '<b>한국어</b>가 골라져 있으면 그대로 <b>확인</b>을 누르세요.' },
        { icon: '📄', title: '안내', body: '사용 조건을 보여 주는 화면이에요. <b>다음</b>을 누르세요.' },
        { icon: '📁', title: '설치 위치', body: '<code>C:\\Program Files\\R\\R-4.x.x</code> 그대로 두고 <b>다음</b>. 폴더를 바꾸지 않는 편이 안전해요.' },
        { icon: '☑️', title: '구성 요소', body: '모두 체크된 상태로 <b>다음</b>을 누르세요.' },
        { icon: '⚙️', title: '옵션', body: '시작 옵션을 바꿀지 물으면 <b>아니오(기본값 사용)</b>. 이어서 나오는 시작 메뉴와 추가 작업도 그대로 <b>다음</b>을 누르세요.' },
        { icon: '✅', title: '완료', body: '1~3분쯤 기다린 뒤 <b>완료</b>를 누르세요. R 아이콘이 생겨도 <b>아직 열지 말고</b> RStudio를 설치하세요.' }] } },
    { kicker: 'INSTALL 3', title: '② RStudio 설치하기', min: 10,
      html: '<p><a class="btn" href="https://docs.posit.co/ide/user/download.html" target="_blank" rel="noopener">RStudio 내려받기 페이지 열기 ↗</a></p><ol><li><b>Recommended for you</b> 칸의 파란 버튼 <b>Download installer</b>를 누르세요.</li><li>내려받은 <b>RStudio-날짜.exe</b>를 두 번 클릭하고, 허용을 물으면 <b>예</b>를 누르세요.</li><li><b>다음 → 다음 → 설치</b>를 누르고 기다렸다가 <b>마침</b>을 누르세요. 설정은 바꾸지 않아도 돼요.</li></ol>',
      widget: { type: 'reveal', cols: 1, items: [
        { icon: '🍪', front: '“We use cookies” 창이 버튼을 가려요', back: '<b>I decline</b>을 누르면 창이 닫혀요. 거절해도 내려받을 수 있어요.' },
        { icon: '🤔', front: 'zip, Pro, Positron은 무엇인가요?', back: '모두 <b>받지 않아도 돼요</b>. zip은 설치 없이 푸는 파일, Pro는 유료판, Positron은 다른 프로그램이에요. 우리는 <b>Download installer</b>만 써요.' },
        { icon: '🔎', front: '설치했는데 아이콘이 없어요', back: '바탕화면에 생기지 않을 수 있어요. <b>시작</b>을 누르고 <b>RStudio</b>라고 입력해 찾은 다음, 오른쪽 클릭해서 <b>작업 표시줄에 고정</b>하면 편해요.' }] } },
    { kicker: 'INSTALL 4', title: '③ 잘 설치됐는지 확인하기', min: 10,
      html: '<ol><li><b>RStudio</b>를 여세요. “Choose R Installation” 창이 나오면 기본값 그대로 <b>OK</b>를 누르세요.</li><li>왼쪽 <b>Console</b>의 <code>&gt;</code> 옆에 <code>1 + 1</code>을 쓰고 Enter를 누르세요. <b style="white-space:nowrap">[1] 2</b>가 나오면 성공이에요! 🎉</li><li><b>File → New File → R Script</b>를 누르면 왼쪽 위에 스크립트 창이 열려요.</li><li>스크립트에 <code>mean(c(20, 30))</code>을 쓰고 그 줄에서 <b>Ctrl + Enter</b>를 누르세요. 콘솔에 <b style="white-space:nowrap">[1] 25</b>가 나와요.</li><li><b>Ctrl + S</b>로 저장하세요. 파일 이름은 <b>week01.R</b>처럼 영어로 써요.</li></ol>' + NOTE('저장할 때 인코딩을 물으면 <b>UTF-8</b>을 고르세요. 한글 주석이 깨지지 않아요.', 'ok'),
      widget: { type: 'reveal', cols: 2, items: [
        { icon: '📝', front: '왼쪽 위: 스크립트', back: '코드를 쓰고 저장하는 곳. <b>Ctrl+Enter</b>로 한 줄씩 실행해요.' },
        { icon: '⌨️', front: '왼쪽 아래: 콘솔', back: '실행 결과가 나오는 곳. 여기 쓴 코드는 파일로 저장되지 않아요.' },
        { icon: '📦', front: '오른쪽 위: 환경', back: '지금 만들어 둔 변수와 데이터가 보여요.' },
        { icon: '📈', front: '오른쪽 아래: 그래프·파일', back: '그래프, 파일 목록, 패키지, 도움말이 나와요.' }] } },
    { kicker: 'INSTALL 5', title: '설치가 막혔을 때', min: 8, layout: 'stack',
      html: LEAD('내 상황과 비슷한 카드를 눌러 보세요. 해결되지 않으면 <b>화면을 캡처해</b> 보여 주세요. (<b>윈도우 키 + Shift + S</b>)'),
      widget: { type: 'reveal', cols: 2, items: [
        { icon: '🔍', front: 'RStudio가 R을 찾지 못한다고 해요', back: 'R이 설치되지 않았거나 RStudio를 먼저 설치한 경우예요. <b>R을 설치한 뒤</b> RStudio를 완전히 닫았다가 다시 여세요.' },
        { icon: '➕', front: '콘솔에 > 대신 + 가 보여요', back: '코드가 덜 끝났다는 뜻이에요. 괄호나 따옴표를 닫지 않았을 때 나와요. <b>Esc</b>를 누르면 <code>&gt;</code>로 돌아와요.' },
        { icon: '📦', front: '패키지 설치에서 오류가 나요', back: '윈도우 사용자 이름이 <b>한글</b>이면 생길 수 있어요. 콘솔에서 <code>.libPaths()</code>를 실행했을 때 경로에 한글이 보이면 알려 주세요. 저장 폴더를 영어로 바꾸면 돼요.' },
        { icon: '🛡️', front: '“Windows의 PC 보호” 창이 떠요', back: '멈추고 <b>내려받은 주소</b>부터 확인하세요. 앞에서 안내한 공식 페이지에서 받은 파일이 맞는지 모르겠다면 지우고 다시 받으세요.' }] } },
    { kicker: '실습 1', title: '첫 코드: 계산하고 저장하기', min: 20,
      html: LEAD('<code>&lt;-</code> 는 “오른쪽 값을 왼쪽 이름에 저장하라”는 뜻이에요. <code>#</code> 뒤는 설명(주석)이라 실행되지 않아요.'),
      layout: 'stack',
      widget: RC`
# 계산기처럼 쓰기
3 + 6
(35.2 + 28.4) / 2

# 이름을 붙여 저장하기
tmax <- 35.2      # 최고기온
tmin <- 28.4      # 최저기온
tmax - tmin       # 일교차

# 섭씨를 화씨로
tmax * 9 / 5 + 32
` },
    { kicker: '실습 2', title: '함수와 도움말', min: 20, layout: 'stack',
      html: LEAD('함수는 <b>이름(재료)</b> 모양으로 써요. 여러 값은 <code>c()</code>로 묶어요.') + NOTE('RStudio에서는 <code>?mean</code> 을 실행하면 도움말이 열려요. 숫자는 <code>32.48571</code>처럼 더 길게 나오지만 같은 값이에요. 이 페이지는 다섯 자리쯤으로 줄여 보여 줘요.'),
      widget: RC`
week <- c(31.2, 33.5, 34.1, 32.8, 35.2, 30.9, 29.7)

length(week)          # 몇 개인가?
mean(week)            # 평균
max(week)             # 가장 큰 값
round(mean(week), 1)  # 소수 첫째 자리까지
sort(week)            # 작은 값부터
` },
    { kicker: '실습 3', title: '오류 메시지와 친해지기', min: 18, layout: 'stack',
      html: LEAD('오류는 틀렸다는 꾸중이 아니라 <b>고칠 곳을 알려 주는 안내</b>예요.'),
      widget: [RC({ task: '아래 코드는 두 군데가 잘못됐어요. 실행해 보고 고치세요.', sol: 'temp <- c(21.5, 23.0, 22.4)\nmean(temp)', title: 'R · 오류 고치기' })`
temp <- c(21.5, 23.0 22.4)
Mean(temp)
`, { type: 'ox', items: [
        { q: 'R은 <code>Temp</code>와 <code>temp</code>를 같은 이름으로 본다.', a: 'X', e: '대문자와 소문자를 구별해요.' },
        { q: '콘솔에 친 코드는 스크립트 파일에 자동으로 저장된다.', a: 'X', e: '남길 코드는 스크립트 창에 쓰고 저장하세요.' }] }] }
  ],
  summary: ['R은 엔진, RStudio는 운전석: <b>R을 먼저</b> 설치한다', '<code>이름 &lt;- 값</code> 으로 저장하고, <code>함수(재료)</code> 로 일을 시킨다', '오류 메시지는 고칠 곳을 알려 주는 안내다'],
  exit: '이번 학기에 R로 확인해 보고 싶은 기후·농업 질문 하나를 적어 보세요.',
  homework: '내 컴퓨터에 R과 RStudio를 설치하고, 오늘 코드를 week01.R로 저장해 오세요. 막힌 화면은 캡처해 오면 함께 해결해요.'
},
{
  n: 2, part: 'Ⅰ', classMin: 75, title: '벡터와 연산', subtitle: '산술·비교·논리 연산으로 원하는 값만 골라내기',
  tags: ['🔢 벡터', '✅ 조건 고르기'], hook: '일주일 기온에서 “33℃를 넘은 날”만 어떻게 뽑을까?',
  goals: ['벡터를 만들고 한꺼번에 계산할 수 있다.', '비교 연산의 결과가 TRUE/FALSE임을 안다.', '조건으로 원소를 골라 개수와 평균을 구할 수 있다.'],
  slides: [
    { kicker: 'VECTOR', title: '벡터: 같은 종류의 값을 한 줄로', min: 12, layout: 'stack',
      html: LEAD('벡터에 계산을 하면 <b>모든 원소에 한꺼번에</b> 적용돼요.') + TABLE(['연산자', '뜻', '예', '결과'], [['<code>+ - * /</code>', '사칙연산', '<code>9 / 3</code>', '3'], ['<code>^</code>', '거듭제곱', '<code>2^3</code>', '8'], ['<code>%%</code> · <code>%/%</code>', '나머지 · 몫', '<code>14 %% 3</code> · <code>14 %/% 3</code>', '2 · 4']]),
      widget: RC`
x <- c(1, 2, 3, 4)
y <- c(5, 6, 7, 8)
x + 4       # 모든 원소에 4를 더함
x + y       # 같은 자리끼리 더함
x / y
1:10        # 1부터 10까지
seq(0, 1, by = 0.25)
` },
    { kicker: 'COMPARE', title: '비교하면 TRUE 또는 FALSE', min: 12,
      html: TABLE(['연산자', '뜻'], [['<code>&gt;</code> <code>&gt;=</code>', '크다 · 크거나 같다'], ['<code>&lt;</code> <code>&lt;=</code>', '작다 · 작거나 같다'], ['<code>==</code>', '같다 (등호 두 개!)'], ['<code>!=</code>', '같지 않다'], ['<code>&amp;</code>', '그리고 (둘 다 참)'], ['<code>|</code>', '또는 (하나라도 참)'], ['<code>!</code>', '반대로']]) + NOTE('<code>=</code> 하나는 값을 넣는 기호예요. 비교는 <code>==</code> 로 해요.', 'warn'),
      widget: { type: 'vec', title: '🌡️ tmax: 조건을 누르면 TRUE인 원소가 켜져요', x: [31.2, 33.5, 34.1, 32.8, 35.2, 30.9, 29.7], conds: [
        ['tmax > 33', function (v) { return v > 33; }, '33보다 큰 날'],
        ['tmax > 30 & tmax < 33', function (v) { return v > 30 && v < 33; }, '30과 33 사이인 날 (그리고)'],
        ['tmax < 30 | tmax > 35', function (v) { return v < 30 || v > 35; }, '30보다 작거나 35보다 큰 날 (또는)'],
        ['!(tmax > 33)', function (v) { return !(v > 33); }, '33을 넘지 않은 날 (반대)']] } },
    { kicker: '실습 1', title: '조건으로 골라내기', min: 16, layout: 'stack',
      html: LEAD('<code>벡터[조건]</code> 은 조건이 TRUE인 원소만 남겨요. TRUE는 1로 세기 때문에 <code>sum(조건)</code> 은 <b>개수</b>가 돼요.'),
      widget: RC`
tmax <- c(31.2, 33.5, 34.1, 32.8, 35.2, 30.9, 29.7)
day  <- c("월","화","수","목","금","토","일")

tmax > 33             # 비교 결과
tmax[tmax > 33]       # 33보다 큰 값만
day[tmax > 33]        # 그날의 요일
sum(tmax > 33)        # 며칠인가?
mean(tmax > 33)       # 비율은?
tmax[c(1, 3)]         # 첫째, 셋째 값
` },
    { kicker: '실습 2', title: '스스로 해 보기', min: 17, layout: 'stack',
      html: LEAD('기상청 폭염일수 지표에서는 <b>일 최고기온 33℃ 이상</b>인 날을 폭염일로 세요.'),
      widget: RC({ task: '___ 를 채워 ① 폭염일수 ② 폭염일의 최고기온 평균을 구하세요. (이상 = 크거나 같다)', title: 'R · 폭염일수', sol: RS`
tmax <- c(33.0, 34.2, 31.5, 35.8, 32.9, 33.1, 30.4)

# ① 33도 이상인 날의 수
sum(tmax >= 33)

# ② 33도 이상인 날의 최고기온 평균
mean(tmax[tmax >= 33])
` })`
tmax <- c(33.0, 34.2, 31.5, 35.8, 32.9, 33.1, 30.4)

# ① 33도 이상인 날의 수
sum(___)

# ② 33도 이상인 날의 최고기온 평균
mean(tmax[___])
` },
    { kicker: 'CHECK', title: '확인 문제', min: 7,
      widget: [{ type: 'quiz', q: '<code>x &lt;- c(2, 4, 6, 8)</code> 일 때 <code>sum(x[x &gt; 3])</code> 의 결과는?', options: ['3', '18', '20', 'TRUE'], answer: 1, explain: '4 + 6 + 8 = 18이에요.', hint: '먼저 3보다 큰 원소를 골라 보세요.' },
        { type: 'quiz', q: '<code>sum(x &gt; 3)</code> 의 결과는?', options: ['3', '18', '20', 'TRUE'], answer: 0, explain: 'TRUE의 개수를 세므로 3이에요.', hint: '이번에는 값이 아니라 TRUE를 더해요.' }] }
  ],
  summary: ['벡터 계산은 <b>모든 원소에 한꺼번에</b> 적용된다', '비교 결과는 TRUE/FALSE, <code>x[조건]</code> 으로 골라낸다', '<code>sum(조건)</code> 은 개수, <code>mean(조건)</code> 은 비율이다'],
  exit: 'sum(x[x > 3])과 sum(x > 3)의 차이를 한 문장으로 설명해 보세요.'
},
{
  n: 3, part: 'Ⅰ', classMin: 150, title: '데이터프레임과 결측치', subtitle: '표 모양 자료를 만들고, 살피고, 빈 값을 다루기',
  tags: ['📋 데이터프레임', '🕳️ 결측치'], hook: '관측 장비가 고장 난 날의 기온은 0도일까, 빈칸일까?',
  goals: ['벡터·행렬·리스트·데이터프레임을 구별한다.', 'str, head, summary로 자료를 살필 수 있다.', '결측치(NA)를 찾아 알맞게 처리한다.'],
  slides: [
    { kicker: 'STRUCTURE', title: 'R의 자료 그릇 네 가지', min: 15,
      html: TABLE(['그릇', '모양', '특징'], [['벡터', '한 줄', '같은 종류만'], ['행렬', '가로세로 표', '같은 종류만'], ['리스트', '서랍장', '무엇이든 담음'], ['<b>데이터프레임</b>', '엑셀 표', '열마다 종류가 달라도 됨']]) + NOTE('통계 자료는 거의 <b>데이터프레임</b>이에요. <b>행 = 관측 대상</b>, <b>열 = 변수</b>로 생각하세요. 열에는 숫자형, 문자형, 요인형(정해진 범주) 같은 <b>자료형</b>이 있어요.'),
      widget: { type: 'sort', q: '어떤 자료형일까요?', bins: ['숫자형', '문자형', '요인형'], items: [
        { text: '강수량 12.5, 0, 3.2', bin: 0, why: '계산할 수 있는 값이에요 (numeric).' },
        { text: '농가 주인의 메모', bin: 1, why: '자유로운 글자예요 (character).' },
        { text: '지역: 해안 / 평야 / 산간', bin: 2, why: '정해진 범주예요 (factor).' },
        { text: '재배방식: 관행 / 스마트', bin: 2, why: '집단을 나누는 변수는 요인형으로 다뤄요.' }] } },
    { kicker: '3D', title: '그릇의 모양을 눈으로 보기', min: 10, layout: 'split-r',
      html: LEAD('블록 하나가 값 하나, <b>색은 자료형</b>이에요. 네 그릇이 어떻게 다른지 비교해 보세요.') + '<ul><li><b>벡터</b>와 <b>행렬</b>은 한 가지 색만 담아요.</li><li><b>리스트</b>는 크기가 다른 것도 담아요.</li><li><b>데이터프레임</b>은 길이가 같은 벡터를 나란히 세운 표예요.</li></ul>' + NOTE('⑤와 ⑥에서 <b>열</b>과 <b>행</b>을 꺼내 보세요. 다음 장에서 이 표에 이틀을 더해 코드로 만들어요.'),
      widget: { type: 'boxes' } },
    { kicker: 'CREATE', title: '데이터프레임 만들고 꺼내기', min: 20, layout: 'stack',
      html: LEAD('열은 <code>$</code> 로, 행과 열은 <code>[행, 열]</code> 로 꺼내요. 쉼표 앞이 행, 뒤가 열이에요.'),
      widget: RC`
wx <- data.frame(
  day  = c("월", "화", "수", "목", "금"),
  tmax = c(31.2, 33.5, 34.1, 32.8, 35.2),
  rain = c(0, 0, 12.5, 3.0, 0)
)
wx
wx$tmax               # 열 하나
wx[2, ]               # 둘째 행
wx[wx$rain > 0, ]     # 비 온 날만
wx$hot <- wx$tmax >= 33   # 새 열 추가
wx
` },
    { kicker: 'EXPLORE', title: '자료를 받으면 가장 먼저 할 일', min: 20, layout: 'stack',
      html: LEAD('R에 들어 있는 <b>airquality</b>는 1973년 5~9월 뉴욕의 실제 대기 관측 자료예요. 오존(ppb), 일사량(ly), 풍속(mph), 일 최고기온(℉)이 들어 있어요.'),
      widget: RC`
head(airquality)      # 앞 6줄
dim(airquality)       # 행, 열 개수
str(airquality)       # 변수 이름과 종류
summary(airquality$Ozone)
` },
    { kicker: 'MISSING', title: '결측치 NA: 0이 아니라 “모름”', min: 15,
      html: LEAD('<b>NA</b>는 값이 없다는 표시예요. 모르는 값이 섞이면 평균도 <b>모름(NA)</b>이 돼요.') + '<ul><li><code>is.na(x)</code>: NA인지 확인</li><li><code>na.rm = TRUE</code>: NA를 빼고 계산</li><li><code>na.omit(df)</code>: NA가 있는 행 삭제</li></ul>' + NOTE('무조건 지우면 안 돼요. <b>왜 비었는지, 몇 개나 비었는지</b> 먼저 확인하고 보고서에 적으세요.', 'warn'),
      widget: { type: 'reveal', cols: 2, items: [
        { icon: '0️⃣', front: 'NA를 0으로 바꾸면?', back: '기온이 0℃였던 날이 돼요. 여름 자료라면 평균이 <b>실제보다 크게 낮아져요</b>.' },
        { icon: '✂️', front: 'NA가 있는 행을 모두 지우면?', back: '간단하지만 <b>자료가 줄고</b>, 특정한 날만 빠졌다면 결과가 치우쳐요.' },
        { icon: '📏', front: '평균으로 채우면?', back: '자료 수는 지키지만 <b>흩어짐이 실제보다 작아져요</b>.' },
        { icon: '📈', front: '앞뒤 날 값으로 채우면?', back: '기온처럼 천천히 변하는 값에 쓸 만해요. 강수량에는 맞지 않아요.' }] } },
    { kicker: '실습 1', title: '결측치 찾고 처리하기', min: 25, layout: 'stack',
      html: LEAD('airquality의 오존 자료에는 빈 값이 꽤 있어요.'),
      widget: RC`
aq <- airquality
mean(aq$Ozone)                 # NA가 섞이면?
sum(is.na(aq$Ozone))           # 몇 개 비었나
colSums(is.na(aq))             # 열마다 확인
mean(aq$Ozone, na.rm = TRUE)   # 빼고 계산

full <- na.omit(aq)            # NA 있는 행 삭제
nrow(aq); nrow(full)

# 어느 달에 많이 비었나?
table(aq$Month, is.na(aq$Ozone))
` },
    { kicker: '실습 2', title: '화씨를 섭씨로 바꿔 요약하기', min: 25, layout: 'stack',
      widget: RC({ task: '일 최고기온(℉)을 섭씨로 바꾼 열 TempC를 만들고, 7월의 평균을 구하세요.', title: 'R · 섭씨로 바꾸기', sol: RS`
aq <- airquality
aq$TempC <- (aq$Temp - 32) * 5 / 9

july <- aq[aq$Month == 7, ]
nrow(july)
mean(july$TempC)
` })`
aq <- airquality
aq$TempC <- (aq$Temp - ___) * 5 / 9

july <- aq[aq$Month == ___, ]
nrow(july)
mean(july$___)
`, html: LEAD('섭씨 = (화씨 − 32) × 5 ÷ 9') }
  ],
  summary: ['데이터프레임: <b>행은 관측 대상, 열은 변수</b>', '자료를 받으면 <code>head · dim · str · summary</code> 부터', 'NA는 0이 아니다. <b>개수와 이유를 확인</b>한 뒤 처리한다'],
  exit: '강수량 자료의 빈칸이 “비가 안 온 날”일 때와 “관측이 빠진 날”일 때, 각각 어떻게 처리해야 할까요?'
},
{
  n: 4, part: 'Ⅰ', classMin: 75, title: '조건문과 반복문', subtitle: 'if·ifelse·for·while로 흐름 만들기',
  tags: ['🔀 조건', '🔁 반복'], hook: '365일치 기온을 사람이 하나씩 “폭염/정상”으로 적어야 할까?',
  goals: ['if와 ifelse의 차이를 안다.', 'for 문이 도는 순서를 설명할 수 있다.', 'while 문에서 무한 반복을 피할 수 있다.'],
  slides: [
    { kicker: 'IF', title: '조건에 따라 다르게', min: 14, layout: 'stack',
      html: LEAD('<code>if</code> 는 <b>값 하나</b>를 판단하고, <code>ifelse()</code> 는 <b>벡터 전체</b>를 한 번에 판단해요.') + NOTE('<code>else</code> 는 닫는 중괄호 <code>}</code> 와 <b>같은 줄</b>에 쓰세요. 다음 줄로 내리면 오류가 날 수 있어요.', 'warn'),
      widget: RC`
t <- 34.1
if (t >= 35) {
  "매우 더움"
} else if (t >= 33) {
  "더움"
} else {
  "보통"
}

tmax <- c(31.2, 33.5, 35.4, 29.7)
ifelse(tmax >= 33, "폭염", "정상")
` },
    { kicker: 'FOR', title: 'for 문은 한 바퀴씩 돈다', min: 13,
      html: LEAD('<code>for (i in 1:5)</code> 는 i를 1, 2, 3, 4, 5로 바꾸며 <b>중괄호 안을 다섯 번</b> 실행해요.') + '<div class="formula">hot &lt;- 0<br>for (i in 1:length(tmax)) {<br>&nbsp;&nbsp;if (tmax[i] &gt;= 33) hot &lt;- hot + 1<br>}</div>' + '<p><b>누적 변수</b> hot은 반복 <b>전에</b> 0으로 만들어 두어야 해요.</p>',
      widget: { type: 'loop', x: [31.2, 33.5, 34.1, 32.8, 35.2, 30.9], cut: 33 } },
    { kicker: '실습 1', title: 'for · while 직접 돌리기', min: 14, layout: 'stack',
      html: LEAD('<code>while</code> 은 조건이 참인 동안 계속 돌아요. <b>조건을 바꾸는 줄</b>이 없으면 끝나지 않아요.'),
      widget: RC`
# 저수율이 매일 4%p씩 줄 때 40% 밑으로 가는 날은?
water <- 62
day <- 0
while (water >= 40) {
  water <- water - 4
  day <- day + 1
}
day
water

# for 문으로 날마다 출력하기
rain <- c(0, 12, 35)
for (r in rain) {
  print(paste("강수량", r, "mm"))
}
` },
    { kicker: '실습 2', title: '기준보다 낮은 날, 높은 날 세기', min: 18, layout: 'stack',
      html: LEAD('for 문으로 낮은 날과 높은 날을 세어 보고, 같은 답을 <b>한 줄</b>로도 구해 봐요.'),
      widget: RC({ task: '20℃ 미만인 날(low)과 20℃ 이상인 날(high)을 세는 반복문을 완성하세요.', title: 'R · 보름 기온 세기', sol: RS`
tmp <- c(18.5, 20.0, 20.1, 20.3, 22.1, 19.8, 19.2,
         18.2, 17.6, 14.8, 18.0, 17.3, 16.3, 14.6, 11.9)
low <- 0
high <- 0
for (i in 1:length(tmp)) {
  if (tmp[i] < 20) {
    low <- low + 1
  } else {
    high <- high + 1
  }
}
c(low, high)

# 한 줄로 확인
sum(tmp < 20)
` })`
tmp <- c(18.5, 20.0, 20.1, 20.3, 22.1, 19.8, 19.2,
         18.2, 17.6, 14.8, 18.0, 17.3, 16.3, 14.6, 11.9)
low <- 0
high <- 0
for (i in 1:length(tmp)) {
  if (___) {
    low <- low + 1
  } else {
    high <- ___
  }
}
c(low, high)

# 한 줄로 확인
sum(tmp < 20)
` },
    { kicker: 'CHECK', title: '확인 문제', min: 6,
      widget: { type: 'ox', items: [
        { q: '벡터 전체를 판단할 때는 <code>if</code> 보다 <code>ifelse()</code> 가 알맞다.', a: 'O', e: 'if는 TRUE/FALSE 하나만 받아요.' },
        { q: 'while 문 안에서 조건에 쓰인 변수를 바꾸지 않으면 무한 반복이 될 수 있다.', a: 'O', e: '이 페이지에서는 ■ 멈춤, RStudio에서는 Esc로 멈춰요.' },
        { q: 'R에서는 무엇이든 반드시 for 문으로 계산해야 한다.', a: 'X', e: '<code>sum(tmp &lt; 20)</code> 처럼 벡터 계산이 더 짧고 빠른 경우가 많아요.' }] } }
  ],
  summary: ['값 하나는 <code>if</code>, 벡터는 <code>ifelse()</code>', '누적 변수는 반복 <b>전에</b> 만들어 둔다', 'while 문에는 조건을 바꾸는 줄이 꼭 필요하다'],
  exit: 'for 문 대신 벡터 계산으로 할 수 있는 일을 하나 적어 보세요.'
},
{
  n: 5, part: 'Ⅰ', classMin: 150, title: '나만의 함수 만들기', subtitle: '폭염일수·생육도일(GDD)을 구하는 함수 작성',
  tags: ['🧩 함수', '🌱 생육도일'], hook: '같은 계산을 열 번 복사해 붙였다면, 열 번 고쳐야 한다?',
  goals: ['function으로 함수를 정의하고 실행한다.', '재료(인수)의 기본값을 정할 수 있다.', 'GDD를 계산하는 함수를 만들어 자료에 적용한다.'],
  slides: [
    { kicker: 'FUNCTION', title: '함수의 구조', min: 18,
      html: '<div class="formula">함수이름 &lt;- function(재료1, 재료2 = 기본값) {<br>&nbsp;&nbsp;할 일<br>&nbsp;&nbsp;마지막 줄의 값이 결과가 됨<br>}</div>' + '<ul><li><b>재료(인수)</b>: 부를 때마다 바꿀 수 있는 값</li><li><b>기본값</b>: 따로 적지 않으면 쓰는 값</li><li><b>결과</b>: 마지막에 계산한 값, 또는 <code>return()</code></li></ul>',
      widget: { type: 'steps', flow: true, steps: [
        { icon: '🔁', title: '반복 발견', body: '같은 계산을 세 번째 복사하고 있다면 함수로 만들 때예요.' },
        { icon: '🎛️', title: '바뀌는 것 찾기', body: '자료(x)와 기준 온도(cut)처럼 <b>매번 달라지는 것</b>을 재료로 정해요.' },
        { icon: '📦', title: '이름 붙이기', body: '<code>count_hot</code> 처럼 하는 일이 드러나는 이름을 지어요.' },
        { icon: '🧪', title: '시험하기', body: '<b>손으로 답을 아는 작은 자료</b>로 먼저 확인해요.' }] } },
    { kicker: 'EXAMPLE', title: '기준 온도를 바꿀 수 있는 함수', min: 22, layout: 'stack',
      html: LEAD('4회차의 반복문을 함수로 바꾸면 자료와 기준만 넣어 몇 번이든 쓸 수 있어요.'),
      widget: RC`
count_days <- function(x, cut = 20) {
  low  <- sum(x < cut, na.rm = TRUE)
  high <- sum(x >= cut, na.rm = TRUE)
  c(low = low, high = high)
}

tmp <- c(18.5, 20.0, 20.1, 20.3, 22.1, 19.8, 19.2,
         18.2, 17.6, 14.8, 18.0, 17.3, 16.3, 14.6, 11.9)
count_days(tmp)            # 기본값 20 사용
count_days(tmp, cut = 18)  # 기준을 18로
` },
    { kicker: 'GDD', title: '생육도일: 작물이 쌓은 온기', min: 25,
      html: LEAD('<b>생육도일(GDD)</b>은 하루 평균기온이 <b>기준온도</b>를 넘은 만큼을 매일 더한 값이에요. 작물의 생육 단계를 어림할 때 써요.') + '<div class="formula">GDD = Σ max(평균기온 − 기준온도, 0)</div>' + NOTE('기준온도는 작물마다 달라요. 벼 같은 여름작물은 흔히 10℃를 써요. 평균기온은 (최고 + 최저) ÷ 2로 구하기도 해요.'),
      widget: { type: 'quiz', q: '기준온도 10℃, 사흘의 평균기온이 14, 8, 20℃일 때 GDD는?', options: ['12', '14', '32', '42'], answer: 1, explain: '4 + 0 + 10 = 14. 기준보다 낮은 날은 빼지 않고 <b>0</b>으로 세요.', hint: '8℃인 날은 −2가 아니라 0이에요.' } },
    { kicker: '실습 1', title: 'GDD 함수 완성하기', min: 25, layout: 'stack',
      html: LEAD('<code>pmax(x, 0)</code> 은 원소마다 0과 비교해 큰 쪽을 골라요. <code>max()</code> 는 전체에서 하나만 골라요.'),
      widget: RC({ task: '함수를 완성하고, 답을 아는 자료(14)로 시험하세요.', title: 'R · GDD 함수', sol: RS`
gdd <- function(tavg, base = 10) {
  over <- pmax(tavg - base, 0)
  sum(over, na.rm = TRUE)
}

gdd(c(14, 8, 20))             # 14가 나와야 해요
gdd(c(14, 8, 20), base = 5)
` })`
gdd <- function(tavg, base = 10) {
  over <- pmax(___, 0)
  sum(over, na.rm = TRUE)
}

gdd(c(14, 8, 20))             # 14가 나와야 해요
gdd(c(14, 8, 20), base = 5)
` },
    { kicker: '실습 2', title: '1년 기상 자료에 적용하기', min: 28, layout: 'stack',
      html: LEAD('<b>weather.csv</b>는 가상 관측소의 2025년 일별 자료예요. <code>sapply()</code> 는 여러 조각에 같은 함수를 적용해요. <code>substr(날짜, 6, 7)</code>은 6~7번째 글자(월)를 꺼내고, <code>split()</code>은 자료를 달별로 나눠요. 평균기온이 빈 날은 합계에서 빠져서 GDD가 실제보다 조금 작게 나와요.'),
      widget: RC`
wx <- read.csv("weather.csv")
head(wx, 3)
gdd <- function(tavg, base = 10) {
  sum(pmax(tavg - base, 0), na.rm = TRUE)
}

wx$month <- as.numeric(substr(wx$date, 6, 7))
season <- wx[wx$month >= 5 & wx$month <= 9, ]
sum(is.na(season$tavg))             # 평균기온이 빈 날
gdd(season$tavg)                    # 5~9월 GDD
sum(season$tmax >= 33)              # 폭염일수

# 달마다 GDD 구하기
sapply(split(season$tavg, season$month), gdd)
` },
    { kicker: '파일', title: '실습 파일 받아 두기', min: 7,
      html: LEAD('RStudio에서도 같은 코드를 쓰려면 파일을 받아 <b>작업 폴더</b>에 넣으세요.') + '<ol><li>바탕화면 등에 <b>climateR</b> 폴더 만들기</li><li>RStudio: <b>File → New Project → Existing Directory</b>로 그 폴더 선택</li><li>두 파일을 그 폴더로 옮기기</li></ol>' + '<p class="small muted">엑셀로 열면 한글이 깨져 보일 수 있어요. R에서는 정상으로 읽히니 엑셀에서 저장하지 말고 그대로 쓰세요.</p>',
      widget: { type: 'files', items: [['weather.csv', '2025년 일별 기상 (가상)'], ['farm.csv', '벼 재배 농가 150곳 (가상)']] } }
  ],
  summary: ['함수는 <b>바뀌는 것을 재료로</b> 뽑아 만든다', '작은 자료로 먼저 시험한다', '<code>pmax()</code> 는 원소별, <code>max()</code> 는 전체에서 하나'],
  exit: '내 전공에서 함수로 만들어 두면 좋을 계산을 하나 적어 보세요.',
  homework: '열대야(최저기온 25℃ 이상) 일수를 세는 함수를 만들어 weather.csv의 tmin에 적용해 보세요.'
}
);
