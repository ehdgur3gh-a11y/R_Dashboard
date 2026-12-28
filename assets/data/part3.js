/* 파트 Ⅲ 통계 분석 — 11~18회차 */
window.LESSONS.push(
{
  n: 11, part: 'Ⅲ', classMin: 150, title: '기술통계: 자료를 숫자로 요약하기', subtitle: '대푯값·흩어짐·사분위수·빈도표',
  tags: ['📏 평균·표준편차', '📋 빈도표'], hook: '평균 강수량이 같은 두 마을, 농사 조건도 같을까?',
  goals: ['평균·중앙값·최빈값을 상황에 맞게 고른다.', '분산·표준편차·변동계수를 해석한다.', '빈도표와 집단별 요약표를 만든다.'],
  slides: [
    { kicker: 'CENTER', title: '가운데를 나타내는 값', min: 20,
      html: TABLE(['대푯값', '뜻', 'R'], [['평균', '모두 더해 개수로 나눔', '<code>mean()</code>'], ['중앙값', '줄 세웠을 때 가운데', '<code>median()</code>'], ['최빈값', '가장 자주 나온 값', '<code>table()</code> 로 확인']]) + NOTE('강수량이나 소득처럼 <b>한쪽으로 치우친</b> 자료는 중앙값을 함께 보고하세요.') + NOTE('R의 <code>mode()</code> 는 최빈값이 아니라 <b>자료형</b>을 알려 주는 함수예요.', 'warn'),
      widget: { type: 'outlier' } },
    { kicker: 'SPREAD', title: '얼마나 흩어져 있나', min: 20,
      html: TABLE(['값', '뜻', 'R'], [['범위', '최댓값 − 최솟값', '<code>diff(range(x))</code>'], ['분산', '평균에서 떨어진 거리의 제곱 평균(n−1로 나눔)', '<code>var()</code>'], ['표준편차', '분산의 제곱근. <b>원래 단위</b>', '<code>sd()</code>'], ['사분위범위', '가운데 50%의 폭 (Q3 − Q1)', '<code>IQR()</code>'], ['변동계수', '표준편차 ÷ 평균', '<code>sd(x)/mean(x)</code>']]),
      widget: { type: 'reveal', cols: 1, items: [
        { icon: '🏘️', front: '평균 60mm인 두 마을', back: '가 마을: 55, 60, 65 / 나 마을: 0, 20, 160. 평균은 같지만 나 마을은 <b>가뭄과 호우</b>를 함께 겪어요.' },
        { icon: '⚖️', front: '변동계수는 언제?', back: '단위나 크기가 다른 자료의 흩어짐을 비교할 때 써요. 단, 섭씨 기온처럼 <b>0이 “없음”이 아닌</b> 값에는 쓰지 않아요.' }] } },
    { kicker: 'DEMO', title: 'R로 한 번에 요약하기', min: 22, layout: 'stack',
      html: LEAD('비가 온 날의 강수량만 골라 요약해요. 평균과 중앙값이 얼마나 다른지 보세요.'),
      widget: RC`
wx <- read.csv("weather.csv")
r <- wx$rain[wx$rain > 0]     # 비 온 날만

length(r)
mean(r); median(r)
sd(r); IQR(r)
sd(r) / mean(r)               # 변동계수
summary(r)
quantile(r, probs = c(0.05, 0.5, 0.95))
` },
    { kicker: '실습 1', title: '빈도표와 비율', min: 20, layout: 'stack',
      html: LEAD('범주형 변수는 평균 대신 <b>빈도와 비율</b>로 요약해요.'),
      widget: RC`
farm <- read.csv("farm.csv")

freq <- table(farm$method)
pct <- round(prop.table(freq) * 100, 1)
cbind(빈도 = freq, 백분율 = pct)

# 두 변수를 함께
tab <- table(farm$method, farm$insurance)
tab
round(prop.table(tab, margin = 1) * 100, 1)  # 행 기준 %
` },
    { kicker: '실습 2', title: '집단별 기술통계', min: 25, layout: 'stack',
      html: LEAD('<code>aggregate(값 ~ 집단, 자료, 함수)</code>. 물결표 <code>~</code> 는 “~에 따라”로 읽어요.'),
      widget: RC({ task: '지역별 수량의 평균과 표준편차를 구하고, 가장 들쭉날쭉한 지역을 찾으세요.', title: 'R · 집단별 요약', sol: RS`
farm <- read.csv("farm.csv")

aggregate(yield ~ region, data = farm, FUN = mean)
aggregate(yield ~ region, data = farm,
          FUN = sd)

# 한 표로
aggregate(yield ~ region, data = farm,
          FUN = function(x) round(c(n = length(x),
                                    mean = mean(x), sd = sd(x)), 1))
` })`
farm <- read.csv("farm.csv")

aggregate(yield ~ ___, data = farm, FUN = mean)
aggregate(yield ~ region, data = farm,
          FUN = ___)

# 한 표로
aggregate(yield ~ region, data = farm,
          FUN = function(x) round(c(n = length(x),
                                    mean = mean(x), sd = sd(x)), 1))
` },
    { kicker: 'WRITE', title: '숫자를 문장으로 쓰기', min: 18,
      html: LEAD('좋은 문장에는 <b>대상 · 표본 수 · 값 · 흩어짐 · 단위</b>가 모두 들어 있어요.') + NOTE('✅ “농가 150곳의 평균 수량은 ○○○ kg/10a(표준편차 ○○)였다.”', 'ok') + NOTE('❌ “평균은 511.5800000이었다.” → 대상도 단위도 없고, 소수점이 너무 길어요.', 'warn'),
      widget: { type: 'quiz', q: '어느 지역의 하루 강수량이 “평균 3 mm, 중앙값 0 mm”입니다. 알맞은 해석은?', options: ['매일 3 mm쯤 비가 왔다', '절반 이상의 날에 비가 오지 않았고, 일부 날에 많이 왔다', '자료가 잘못되었다', '평균과 중앙값은 항상 같아야 한다'], answer: 1, explain: '중앙값이 0이면 적어도 절반의 날은 0 mm예요. 평균은 비가 많이 온 날이 끌어올렸어요.', hint: '중앙값은 줄 세웠을 때 가운데 값이에요.' } }
  ],
  summary: ['치우친 자료는 <b>평균과 중앙값</b>을 함께 본다', '표준편차는 원래 단위로 나타낸 흩어짐이다', '보고할 때는 대상·표본 수·단위를 빠뜨리지 않는다'],
  exit: '평균만 보고하면 놓칠 수 있는 정보를 하나 적어 보세요.',
  homework: '10회차에 받은 자료의 기온과 강수량을 기술통계로 요약해 보세요. 강수량의 빈칸이 “비가 안 온 날”이라는 뜻이면 0으로 바꾼 뒤 요약하세요.'
},
{
  n: 12, part: 'Ⅲ', classMin: 75, title: '분포와 이상값 살피기', subtitle: '상자그림·정규분포·Q-Q 그림',
  tags: ['📦 상자그림', '🔔 정규분포'], hook: '유난히 튀는 값은 지워야 할 오류일까, 중요한 신호일까?',
  goals: ['상자그림을 읽을 수 있다.', '정규분포와 표준화의 뜻을 안다.', '이상값을 확인하고 처리 이유를 말할 수 있다.'],
  slides: [
    { kicker: 'BOXPLOT', title: '상자그림 읽는 법', min: 13,
      html: '<ul><li><b>상자</b>: Q1부터 Q3까지, 가운데 50%</li><li><b>굵은 선</b>: 중앙값</li><li><b>수염</b>: 상자 끝에서 1.5 × IQR 안에 있는 가장 먼 값</li><li><b>점</b>: 수염 밖의 값, 이상값 <b>후보</b></li></ul>' + NOTE('점으로 표시됐다고 자동으로 지우면 안 돼요. 호우는 <b>실제로 일어난 극한값</b>일 수 있어요.', 'warn'),
      widget: { type: 'sort', q: '이상값 후보, 어떻게 할까요?', bins: ['고치거나 뺀다', '남긴다'], items: [
        { text: '기온 250℃로 기록됨', bin: 0, why: '불가능한 값이에요. 25.0의 입력 오류인지 원본을 확인하세요.' },
        { text: '태풍이 온 날의 강수량 180 mm', bin: 1, why: '실제 극한 현상이에요. 남기고 따로 설명하세요.' },
        { text: '장비 점검일의 습도 0%', bin: 0, why: '측정 실패예요. NA로 바꾸고 기록하세요.' }] } },
    { kicker: '실습 1', title: '상자그림과 이상값 찾기', min: 13, layout: 'stack',
      html: LEAD('<code>boxplot.stats(x)$out</code> 으로 수염 밖의 값을 꺼낼 수 있어요.'),
      widget: RC`
farm <- read.csv("farm.csv")
boxplot(yield ~ region, data = farm, col = "lightblue",
        xlab = "지역", ylab = "수량 (kg/10a)")

boxplot.stats(airquality$Ozone)$out   # 오존의 이상값 후보
# 그날의 날씨 (which: TRUE인 행 번호만, NA는 빠짐)
airquality[which(airquality$Ozone > 130), ]
` },
    { kicker: 'NORMAL', title: '정규분포와 표준화', min: 14, layout: 'stack',
      html: CARDS(2, [['🔔', '정규분포', '평균을 중심으로 좌우가 같은 종 모양. 약 <b>68%</b>가 평균 ± 1표준편차, 약 <b>95%</b>가 ± 2표준편차 안에 있어요.'], ['📐', '표준화 z', 'z = (값 − 평균) ÷ 표준편차. “평균에서 <b>표준편차 몇 개만큼</b> 떨어졌나”를 나타내요.']]),
      widget: RC`
# 평균 25, 표준편차 2인 정규분포에서
pnorm(27, mean = 25, sd = 2)       # 27 이하일 확률
1 - pnorm(29, mean = 25, sd = 2)   # 29보다 클 확률
qnorm(0.95, mean = 25, sd = 2)     # 아래쪽 95% 지점

# 세 값을 이 값들의 평균(25)과 표준편차(4)로 표준화
z <- scale(c(21, 25, 29))[, 1]
z
` },
    { kicker: '실습 2', title: '정규분포에 가까운지 확인하기', min: 17, layout: 'stack',
      html: LEAD('Q-Q 그림의 점이 <b>직선에 가까우면</b> 정규분포와 비슷해요. 그림을 먼저 보고 검정값을 함께 보세요.') + NOTE('<code>shapiro.test()</code>의 p값이 <b>0.05보다 작으면</b> 정규분포로 보기 어려워요(오존). 크면 정규분포가 아니라고 할 근거가 부족한 거예요(수량). p값의 뜻은 13회차에서 배워요.<br><code>2.7896e-08</code>은 2.79가 아니라 2.7896 × 10⁻⁸, 곧 <b>0.000000028</b>이에요. <code>e-08</code>은 소수점을 왼쪽으로 8칸 옮기라는 뜻이에요.'),
      widget: RC`
farm <- read.csv("farm.csv")
par(mfrow = c(1, 2))   # 그림 두 개를 나란히
qqnorm(farm$yield, main = "수량")
qqline(farm$yield, col = "red")
qqnorm(airquality$Ozone, main = "오존")
qqline(airquality$Ozone, col = "red")
par(mfrow = c(1, 1))   # 원래대로

shapiro.test(farm$yield)$p.value
shapiro.test(airquality$Ozone)$p.value
` },
    { kicker: 'CHECK', title: '확인 문제', min: 5,
      widget: { type: 'quiz', q: '평균 500, 표준편차 20인 수량 자료에서 540인 농가의 z값은?', options: ['0.5', '1', '2', '40'], answer: 2, explain: '(540 − 500) ÷ 20 = 2. 평균보다 표준편차 2개만큼 높아요.', hint: '차이를 표준편차로 나눠 보세요.' } }
  ],
  summary: ['상자그림의 점은 이상값 <b>후보</b>일 뿐이다', '정규분포에서는 약 95%가 평균 ± 2표준편차 안에 있다', '이상값은 원인을 확인하고 <b>처리 이유를 기록</b>한다'],
  exit: '기후 자료에서 이상값을 함부로 지우면 안 되는 이유를 적어 보세요.'
},
{
  n: 13, part: 'Ⅲ', classMin: 150, title: '추론통계와 t-검정', subtitle: '표본에서 모집단으로, 두 평균의 차이 판단하기',
  tags: ['🎯 가설검정', '⚖️ t-검정'], hook: '스마트 재배 농가의 수량이 더 높다면, 우연이 아니라고 말할 수 있을까?',
  goals: ['모집단·표본·표준오차의 뜻을 안다.', 'p값을 올바르게 해석한다.', '독립표본·대응표본 t-검정을 구별해 실행한다.'],
  slides: [
    { kicker: 'SAMPLING', title: '표본으로 전체를 짐작하기', min: 20,
      html: '<ul><li><b>모집단</b>: 알고 싶은 전체 (예: 전남의 모든 벼 농가)</li><li><b>표본</b>: 실제로 조사한 일부 (예: 150곳)</li><li><b>표준오차</b>: 표본을 다시 뽑을 때 평균이 흔들리는 정도 = 표준편차 ÷ √n</li></ul>' + NOTE('표본이 커지면 표본평균은 덜 흔들려요. 다만 <b>치우치게 뽑은 표본</b>은 아무리 커도 해결되지 않아요.', 'warn'),
      widget: { type: 'clt' } },
    { kicker: 'HYPOTHESIS', title: '가설검정의 순서', min: 18,
      html: '<ol><li><b>귀무가설 H₀</b>: 차이가 없다</li><li><b>대립가설 H₁</b>: 차이가 있다</li><li>유의수준을 정한다 (보통 0.05)</li><li>p값을 구해 비교한다</li></ol>' + NOTE('<b>p값</b>: H₀가 맞다고 할 때, 지금처럼 크거나 더 큰 차이가 <b>우연히</b> 나올 확률'),
      widget: { type: 'ox', items: [
        { q: 'p = 0.03은 “귀무가설이 맞을 확률이 3%”라는 뜻이다.', a: 'X', e: '귀무가설이 맞다고 <b>가정했을 때</b> 이만큼 크거나 더 큰 차이가 나올 확률이에요.' },
        { q: 'p = 0.40이면 두 집단이 같다는 것이 증명된다.', a: 'X', e: '차이가 있다고 말할 근거가 부족할 뿐이에요.' },
        { q: 'p값이 아주 작아도 실제 차이는 작을 수 있다.', a: 'O', e: '표본이 매우 크면 작은 차이도 유의해요. <b>차이의 크기</b>를 함께 보세요.' }] } },
    { kicker: 'EXPLORE', title: 'p값은 무엇에 따라 달라질까?', min: 18,
      html: LEAD('t값은 <b>차이 ÷ 차이의 표준오차</b>예요. 막대를 움직여 p값의 변화를 보세요.') + '<ul><li>차이가 <b>커지면</b> p값은?</li><li>흩어짐이 <b>커지면</b> p값은?</li><li>표본 수가 <b>늘면</b> p값은?</li></ul>' + NOTE('두 평균이 모두 흔들려서 <b>차이의 표준오차</b>는 평균 하나의 표준오차보다 커요. 여기서는 <span style="white-space:nowrap">표준편차 × √(2/n)</span>이에요.'),
      widget: { type: 'ttest' } },
    { kicker: '실습 1', title: '독립표본 t-검정: 관행 vs 스마트', min: 27, layout: 'stack',
      html: LEAD('<b>서로 다른</b> 농가 두 집단을 비교해요. R은 두 집단의 분산이 달라도 되는 <b>웰치(Welch) 검정</b>을 기본으로 써요.'),
      widget: RC`
farm <- read.csv("farm.csv")
aggregate(yield ~ method, data = farm,
          FUN = function(x) c(n = length(x),
                              mean = mean(x), sd = sd(x)))
boxplot(yield ~ method, data = farm, col = "lightblue",
        xlab = "재배방식", ylab = "수량 (kg/10a)")

t.test(yield ~ method, data = farm)
` },
    { kicker: '실습 2', title: '대응표본 t-검정: 교육 전 vs 후', min: 27, layout: 'stack',
      html: LEAD('<b>같은 농가</b>의 물 관리 교육 전·후 물 사용량(mm)을 비교해요. 짝을 지으면 농가마다 다른 특성의 영향이 빠져요.'),
      widget: RC({ task: 'paired 옵션을 채워 같은 농가끼리 짝지어 비교하세요.', title: 'R · 대응표본', sol: RS`
farm <- read.csv("farm.csv")
d <- farm$water_before - farm$water_after
mean(d); sd(d)

t.test(farm$water_before, farm$water_after,
       paired = TRUE)

# 짝을 무시하면?
t.test(farm$water_before, farm$water_after)$statistic
` })`
farm <- read.csv("farm.csv")
d <- farm$water_before - farm$water_after
mean(d); sd(d)

t.test(farm$water_before, farm$water_after,
       paired = ___)

# 짝을 무시하면?
t.test(farm$water_before, farm$water_after)$statistic
` },
    { kicker: 'REPORT', title: '결과를 문장으로 쓰기', min: 10,
      html: LEAD('<b>평균 차이 → 신뢰구간 → t, 자유도, p값 → 한계</b> 순서로 써요.') + NOTE('“스마트 농가의 평균 수량은 관행 농가보다 ○○ kg/10a 높았다(95% 신뢰구간 ○○~○○, t(자유도) = ○○, p = ○○). 다만 무작위로 배정한 자료가 아니어서 재배방식의 효과라고 단정하기는 어렵다.”', 'ok') + NOTE('R은 <b>관행 − 스마트</b>로 계산해서 차이와 신뢰구간이 음수예요. “스마트가 높다”로 쓸 때는 부호를 바꿔 11.7~28.2로 적으세요. p값이 아주 작으면(<code>4e-06</code>) <b>p &lt; 0.001</b>로 적어요.'),
      widget: { type: 'quiz', q: '이 결과로 “스마트 재배가 수량을 <b>높인다</b>”고 단정할 수 있을까요?', options: ['있다. p값이 작으니까', '어렵다. 농가가 스스로 방식을 골랐다면 다른 차이가 섞일 수 있다', '있다. 표본이 100개가 넘으니까'], answer: 1, explain: '원인을 말하려면 <b>무작위 배정</b>이나 다른 조건의 보정이 필요해요. 18회차에서 다뤄요.', hint: '스마트 재배를 고른 농가는 원래 토양이 좋았을 수도 있어요.' } }
  ],
  summary: ['표준오차 = 표준편차 ÷ √n', 'p값은 <b>차이가 없다고 가정했을 때</b> 이만큼 크거나 더 큰 차이가 나올 확률이다', '다른 대상이면 독립표본, 같은 대상의 전후면 <b>대응표본</b>'],
  exit: 'p값을 고등학생에게 설명한다고 생각하고 한 문장으로 써 보세요.',
  homework: 'farm.csv에서 보험 가입 여부에 따라 수량이 다른지 t-검정을 해 보세요.'
},
{
  n: 14, part: 'Ⅲ', classMin: 75, title: '중간 정리와 종합 연습', subtitle: '1~13회차 핵심 복습, 자료 하나를 처음부터 끝까지',
  tags: ['🔁 복습', '📝 종합 연습'], hook: '처음 보는 자료를 받으면 무엇부터 할까?',
  goals: ['분석 순서를 스스로 정할 수 있다.', '코드·그래프·검정을 이어서 실행한다.', '헷갈리는 개념을 찾아 정리한다.'],
  slides: [
    { kicker: 'REVIEW', title: '분석의 다섯 단계', min: 10, layout: 'stack',
      widget: { type: 'steps', flow: true, steps: [
        { icon: '❓', title: '질문', body: '무엇과 무엇을 비교하거나 예측하는지 한 문장으로 써요.' },
        { icon: '📥', title: '불러오기', body: '<code>read.csv · str · summary · is.na</code>' },
        { icon: '🧹', title: '다듬기', body: '<code>subset · merge · group_by · summarise</code>' },
        { icon: '📊', title: '그리기', body: '분포와 관계를 <b>검정보다 먼저</b> 눈으로 봐요.' },
        { icon: '⚖️', title: '판단', body: '차이의 크기, 신뢰구간, p값을 함께 읽고 한계를 적어요.' }] } },
    { kicker: 'QUIZ', title: '빠른 확인', min: 12,
      widget: [{ type: 'ox', items: [
        { q: '<code>mean(c(1, NA, 3))</code> 의 결과는 2이다.', a: 'X', e: 'NA예요. <code>na.rm = TRUE</code> 를 넣어야 2가 나와요.' },
        { q: '<code>wx[wx$rain &gt; 0, ]</code> 에서 쉼표 뒤가 비면 모든 열을 뜻한다.', a: 'O', e: '쉼표 앞은 행, 뒤는 열이에요.' },
        { q: '표준편차의 단위는 원래 자료의 단위와 같다.', a: 'O', e: '분산은 단위가 제곱이 돼요.' },
        { q: '같은 농가의 전후 비교에는 독립표본 t-검정을 쓴다.', a: 'X', e: '대응표본(paired = TRUE)이에요.' }] },
        { type: 'quiz', q: '집단별 분포를 비교하기에 가장 알맞은 그래프는?', options: ['원그래프', '상자그림', '선 그래프'], answer: 1, explain: '중앙값·흩어짐·이상값을 나란히 비교할 수 있어요.', hint: 'boxplot()을 떠올려 보세요.' }] },
    { kicker: '종합 연습', title: '더운 날에 오존 농도가 더 높을까?', min: 30, layout: 'stack',
      html: LEAD('airquality에서 기온 80℉(약 27℃) 이상인 날과 아닌 날의 오존을 비교하세요.'),
      widget: RC({ task: '빈칸을 채워 요약 → 그림 → 검정을 완성하고, 결과를 한 문장으로 쓰세요.', title: 'R · 종합 연습', sol: RS`
aq <- airquality[!is.na(airquality$Ozone), ]
nrow(aq)

aq$hot <- ifelse(aq$Temp >= 80, "더운 날", "그 외")
aggregate(Ozone ~ hot, data = aq,
          FUN = function(x) c(n = length(x), mean = mean(x),
                              median = median(x)))

boxplot(Ozone ~ hot, data = aq, col = "gold",
        xlab = "", ylab = "오존 (ppb)")
t.test(Ozone ~ hot, data = aq)
` })`
aq <- airquality[!is.na(airquality$___), ]
nrow(aq)

aq$hot <- ifelse(aq$Temp >= ___, "더운 날", "그 외")
aggregate(Ozone ~ ___, data = aq,
          FUN = function(x) c(n = length(x), mean = mean(x),
                              median = median(x)))

boxplot(Ozone ~ hot, data = aq, col = "gold",
        xlab = "", ylab = "오존 (ppb)")
t.test(Ozone ~ ___, data = aq)
` },
    { kicker: 'DISCUSS', title: '결과를 의심해 보기', min: 10,
      widget: { type: 'reveal', cols: 3, items: [
        { icon: '📉', front: '오존은 정규분포일까?', back: '오른쪽으로 치우쳐 있어요. 표본이 커서 t-검정도 쓸 만하지만, <code>wilcox.test()</code> 로 한 번 더 확인하면 좋아요.' },
        { icon: '📅', front: '하루하루가 독립일까?', back: '어제와 오늘의 날씨는 비슷해요. 독립이 아니면 p값이 <b>실제보다 작게</b> 나올 수 있어요.' },
        { icon: '☀️', front: '기온이 원인일까?', back: '일사량과 바람도 함께 달라져요. 17~18회차에서 여러 변수를 같이 다뤄요.' }] } }
  ],
  summary: ['<b>질문 → 불러오기 → 다듬기 → 그리기 → 판단</b>', '검정보다 그림이 먼저다', '날씨 자료는 앞뒤 날이 서로 닮아 있다'],
  exit: '아직 헷갈리는 개념을 하나 적고, 어느 회차를 다시 볼지 정하세요.',
  homework: '다음 주는 중간고사 주간이에요. 시험 범위와 방식은 수업 공지를 확인하세요.'
},
{
  n: 15, part: 'Ⅲ', classMin: 150, title: '분산분석(ANOVA)', subtitle: '세 집단 이상의 평균 비교와 사후검정',
  tags: ['📊 ANOVA', '🔎 사후검정'], hook: '지역이 셋이면 t-검정을 세 번 하면 되지 않을까?',
  goals: ['t-검정을 반복하면 안 되는 이유를 안다.', '분산분석표의 F값과 p값을 해석한다.', '사후검정으로 어느 집단이 다른지 찾는다.'],
  slides: [
    { kicker: 'WHY', title: '검정을 여러 번 하면 생기는 일', min: 18,
      html: LEAD('유의수준 0.05로 한 번 검정하면, 차이가 없는데도 있다고 할 확률이 5%예요. 여러 번 하면 이 확률이 <b>쌓여요</b>.') + TABLE(['집단 수', '짝 비교 횟수', '한 번이라도 틀릴 확률*'], [['2', '1', '5%'], ['3', '3', '약 14%'], ['4', '6', '약 26%'], ['5', '10', '약 40%']]) + '<p class="small muted">* 비교들이 서로 독립이라고 보고 계산한 어림값: 1 − 0.95^횟수</p>',
      widget: { type: 'quiz', q: '분산분석의 귀무가설은?', options: ['모든 집단의 평균이 같다', '모든 집단의 평균이 서로 다르다', '모든 집단의 표본 수가 같다'], answer: 0, explain: '기각되면 “<b>적어도 한 집단</b>의 평균이 다르다”는 뜻이에요.', hint: '귀무가설은 “차이가 없다”예요.' } },
    { kicker: 'F RATIO', title: '집단 사이 차이 ÷ 집단 안 흩어짐', min: 20,
      html: '<div class="formula">F = 집단 간 평균제곱 ÷ 집단 내 평균제곱</div>' + '<ul><li>집단 평균들이 <b>멀리 떨어질수록</b> F가 커져요.</li><li>집단 안의 값들이 <b>모여 있을수록</b> F가 커져요.</li></ul>' + NOTE('<b>가정</b>: 관측값이 서로 독립, <b>잔차</b>(각 값 − 자기 집단의 평균)가 정규분포에 가까움, 집단의 분산이 비슷함'),
      widget: { type: 'reveal', cols: 1, items: [
        { icon: '📋', front: 'Df', back: '자유도. 지역이 3개면 3 − 1 = 2, 잔차(Residuals)는 150 − 3 = 147이에요.' },
        { icon: '📐', front: 'Mean Sq', back: '제곱합(Sum Sq)을 자유도로 나눈 평균제곱이에요.' },
        { icon: '⭐', front: 'Pr(>F)', back: 'p값. 별표는 유의수준을 표시한 것이지, 차이가 크다는 뜻은 아니에요.' }] } },
    { kicker: 'DEMO', title: '지역별 수량 비교', min: 25, layout: 'stack',
      html: LEAD('<code>aov(값 ~ 집단, 자료)</code> 로 분석하고 <code>summary()</code> 로 표를 봐요.'),
      widget: RC`
farm <- read.csv("farm.csv")
farm$region <- factor(farm$region)
aggregate(yield ~ region, data = farm, FUN = mean)

fit <- aov(yield ~ region, data = farm)
summary(fit)

boxplot(yield ~ region, data = farm, col = "lightgreen",
        xlab = "지역", ylab = "수량 (kg/10a)")
` },
    { kicker: '실습 1', title: '어느 지역이 다를까? 사후검정', min: 25, layout: 'stack',
      html: LEAD('Tukey 방법은 <b>여러 번 비교하는 만큼</b> p값을 보정해요. diff는 평균 차이, p adj는 보정한 p값이에요.'),
      widget: RC`
farm <- read.csv("farm.csv")
farm$region <- factor(farm$region)
fit <- aov(yield ~ region, data = farm)

TukeyHSD(fit)

# 가정 확인
bartlett.test(yield ~ region, data = farm)$p.value  # 등분산
shapiro.test(residuals(fit))$p.value                # 정규성

# 분산이 다를 때 쓰는 웰치 분산분석
oneway.test(yield ~ region, data = farm)$p.value
` },
    { kicker: '실습 2', title: '두 요인을 함께: 지역 × 재배방식', min: 32, layout: 'stack',
      html: LEAD('<b>상호작용</b>은 “재배방식의 효과가 지역에 따라 다른가?”를 묻는 항이에요. 식에 <code>A + B</code>라고 쓰면 두 효과만, <code>A * B</code>라고 쓰면 상호작용까지 넣어요. 그림의 선이 <b>나란하면</b> 상호작용이 작아요.'),
      widget: RC({ task: '두 요인의 효과와 상호작용을 모두 넣는 기호를 빈칸에 쓰세요.', title: 'R · 이원분산분석', sol: RS`
farm <- read.csv("farm.csv")

fit2 <- aov(yield ~ region * method, data = farm)
summary(fit2)

interaction.plot(farm$region, farm$method, farm$yield,
                 xlab = "지역", ylab = "평균 수량 (kg/10a)",
                 trace.label = "재배방식",
                 col = c("tomato", "steelblue"), lwd = 2)
` })`
farm <- read.csv("farm.csv")

fit2 <- aov(yield ~ region ___ method, data = farm)
summary(fit2)

interaction.plot(farm$region, farm$method, farm$yield,
                 xlab = "지역", ylab = "평균 수량 (kg/10a)",
                 trace.label = "재배방식",
                 col = c("tomato", "steelblue"), lwd = 2)
` },
    { kicker: 'NOTE', title: '같은 대상을 여러 번 쟀다면', min: 10,
      html: LEAD('같은 농가를 1·2·3월에 반복해서 쟀다면 값들이 <b>서로 독립이 아니에요</b>. 농가를 구분하는 항을 넣어야 해요.') + '<div class="formula">aov(값 ~ 월 + Error(농가), data = 자료)</div>' + NOTE('월과 농가는 숫자가 아니라 <b>factor</b>로 바꿔 넣으세요. 숫자로 두면 집단 비교가 아니라 직선 관계로 계산돼요.', 'warn'),
      widget: { type: 'ox', items: [
        { q: 'ANOVA에서 p < 0.05이면 모든 집단이 서로 다르다.', a: 'X', e: '적어도 한 쌍이 다르다는 뜻이에요. 사후검정으로 확인하세요.' },
        { q: '집단이 두 개일 때 등분산을 가정한 t-검정과 ANOVA의 p값은 같다.', a: 'O', e: '이때 F = t²이에요.' }] } }
  ],
  summary: ['세 집단 이상은 t-검정 반복 대신 <b>분산분석</b>', '유의하면 <b>Tukey 사후검정</b>으로 어디가 다른지 찾는다', '집단 변수는 factor로, 반복측정은 따로 다룬다'],
  exit: '상호작용이 있다는 말을 농가에 설명한다면 어떻게 말할까요?',
  homework: '물 절약량(water_before − water_after)이 지역에 따라 다른지 분석해 보세요.'
},
{
  n: 16, part: 'Ⅲ', classMin: 75, title: '비율검정과 카이제곱 검정', subtitle: '범주형 자료의 비율과 관련성 비교',
  tags: ['✅ 비율', '🧮 카이제곱'], hook: '스마트 농가의 보험 가입률이 더 높다면, 우연일까?',
  goals: ['두 비율을 비교하는 검정을 실행한다.', '기대빈도의 뜻을 안다.', '교차표를 만들고 관련성을 해석한다.'],
  slides: [
    { kicker: 'EXPECTED', title: '관련이 없다면 몇 명이어야 할까?', min: 14,
      html: LEAD('카이제곱 검정은 <b>실제 빈도</b>를, 두 변수가 관련이 없다고 할 때의 <b>기대빈도</b>와 비교해요.') + '<div class="formula">기대빈도 = 행 합계 × 열 합계 ÷ 전체<br>χ² = Σ (실제 − 기대)² ÷ 기대</div>' + NOTE('기대빈도가 5보다 작은 칸이 많으면 <code>fisher.test()</code> 를 쓰세요.', 'warn'),
      widget: { type: 'quiz', q: '전체 100명 중 스마트 농가 40명, 보험 가입자 50명입니다. 둘이 관련이 없다면 “스마트이면서 가입”은 몇 명으로 기대될까요?', options: ['10명', '20명', '40명', '45명'], answer: 1, explain: '40 × 50 ÷ 100 = 20명이에요.', hint: '행 합계 × 열 합계 ÷ 전체' } },
    { kicker: '3D', title: '실제와 기대의 차이 세워 보기', min: 10, layout: 'split-r',
      html: LEAD('지역과 보험 가입의 표를 막대로 세웠어요. <b>실제</b>와 <b>기대</b>의 높이 차이가 모여 χ²가 돼요.') + '<ul><li>① 지역마다 가입한 농가 수가 달라요.</li><li>② 관련이 없다면 세 지역의 높이가 <b>같아요</b>.</li><li>③ 겹치면 <b>차이</b>가 분홍으로 보여요.</li></ul>' + NOTE('③에서 차이를 바꿔 보세요. 몇 %부터 p값이 <b>0.05보다 작아지나요</b>? 100%가 실제 자료예요.') + '<p class="small muted">farm.csv 농가 150곳. 뒤의 카이제곱 실습에서 R로 같은 값을 구해요.</p>',
      widget: { type: 'expect' } },
    { kicker: '실습 1', title: '두 비율 비교: prop.test', min: 15, layout: 'stack',
      html: LEAD('<code>prop.test(성공 수, 전체 수)</code> 에 두 집단의 값을 벡터로 넣어요.'),
      widget: RC`
farm <- read.csv("farm.csv")

n <- table(farm$method)                          # 전체 수
x <- table(farm$method[farm$insurance == "예"])  # 가입 수
n
x
round(x / n, 3)       # 가입률

prop.test(as.vector(x), as.vector(n))
` },
    { kicker: '실습 2', title: '교차표와 카이제곱 검정', min: 17, layout: 'stack',
      html: LEAD('두 변수의 범주가 각각 2개이면 prop.test와 chisq.test의 결과가 같아요. 범주가 더 많아도 카이제곱 검정을 쓸 수 있어요.'),
      widget: RC({ task: '지역(region)과 보험 가입(insurance)이 관련 있는지 검정하세요.', title: 'R · 카이제곱', sol: RS`
farm <- read.csv("farm.csv")

tab <- table(farm$region, farm$insurance)
tab
round(prop.table(tab, 1) * 100, 1)   # 지역별 가입률

r <- chisq.test(tab)
r
round(r$expected, 1)                 # 기대빈도
` })`
farm <- read.csv("farm.csv")

tab <- table(farm$___, farm$___)
tab
round(prop.table(tab, 1) * 100, 1)   # 지역별 가입률

r <- chisq.test(tab)
r
round(r$expected, 1)                 # 기대빈도
` },
    { kicker: 'CHOOSE', title: '어떤 검정을 쓸까?', min: 14,
      widget: { type: 'sort', q: '상황에 맞는 검정을 고르세요', bins: ['t-검정', '분산분석', '카이제곱'], items: [
        { text: '남·여 농업인의 평균 경작 면적 비교', bin: 0, why: '두 집단의 평균 비교예요.' },
        { text: '품종 4가지의 평균 수량 비교', bin: 1, why: '세 집단 이상의 평균 비교예요.' },
        { text: '지역과 스마트 재배 여부의 관련성', bin: 2, why: '범주형 변수 두 개의 관련성이에요.' },
        { text: '같은 논의 처리 전·후 메탄 배출량', bin: 0, why: '같은 대상의 전후이므로 대응표본 t-검정이에요.' }] } }
  ],
  summary: ['평균 비교는 t·ANOVA, <b>비율과 범주는 카이제곱</b>', '기대빈도는 관련이 없을 때 예상되는 수', '관련성이 있다고 원인이 되는 것은 아니다'],
  exit: '내 전공에서 범주형 변수 두 개의 예를 들어 보세요.'
},
{
  n: 17, part: 'Ⅲ', classMin: 150, title: '상관분석과 단순회귀', subtitle: '관계의 세기를 재고, 직선으로 예측하기',
  tags: ['🔗 상관', '📉 회귀'], hook: '기온이 1℃ 오르면 오존은 얼마나 늘까?',
  goals: ['상관계수를 해석하고 한계를 안다.', '최소제곱법의 원리를 설명한다.', 'lm으로 회귀식을 구하고 예측한다.'],
  slides: [
    { kicker: 'CORRELATION', title: '상관계수 r', min: 18,
      html: LEAD('r은 두 변수의 <b>직선 관계</b>가 얼마나 뚜렷한지를 −1 ~ 1로 나타내요.') + '<ul><li><b>부호</b>: 함께 커지면 +, 반대로 움직이면 −</li><li><b>크기</b>: 1이나 −1에 가까울수록 점이 직선에 모여요</li></ul>' + NOTE('r = 0이어도 <b>곡선 관계</b>는 있을 수 있어요. 산점도를 꼭 먼저 그리세요.', 'warn'),
      widget: { type: 'corr' } },
    { kicker: 'CAUTION', title: '상관은 인과가 아니다', min: 12,
      html: LEAD('아이스크림이 많이 팔린 날 물놀이 사고도 많아요. 아이스크림이 사고를 일으켰을까요? <b>더운 날씨</b>가 둘 다 늘렸어요.') + NOTE('두 변수 모두에 영향을 주는 제3의 변수를 <b>교란변수</b>라고 해요.'),
      widget: { type: 'reveal', cols: 1, items: [
        { icon: '🌾', front: '비료를 많이 준 논의 수량이 높다', back: '비료의 효과일 수도 있지만, 토양이 좋고 관리를 잘하는 농가가 비료도 더 줬을 수 있어요.' },
        { icon: '📆', front: '해마다 기온도 오르고 스마트폰도 늘었다', back: '둘 다 시간에 따라 늘었을 뿐이에요. <b>추세가 있는 시계열</b>끼리는 상관이 쉽게 높게 나와요.' }] } },
    { kicker: 'LEAST SQUARES', title: '가장 잘 맞는 직선 찾기', min: 25,
      html: LEAD('<b>잔차</b> = 실제값 − 예측값. 잔차를 제곱해 모두 더한 값(SSE)이 <b>가장 작은</b> 직선을 골라요.') + '<div class="formula">ŷ = a + b·x<br>a: x가 0일 때의 값, b: x가 1 늘 때의 변화</div>' + '<p>막대로 a와 b를 움직여 빨간 선을 줄여 보세요. 컴퓨터가 구한 답과 비교해요.</p>',
      widget: { type: 'line', pts: [[10, 41], [22, 45], [35, 62], [40, 75], [52, 85], [64, 90], [71, 110], [83, 115], [92, 125], [100, 140]], xd: [0, 105], yd: [0, 160], xl: 'x', yl: 'y' } },
    { kicker: '3D', title: '오차의 골짜기에서 바닥 찾기', min: 10, layout: 'split-r',
      html: LEAD('앞 장의 직선마다 SSE를 <b>높이</b>로 세우면 골짜기가 돼요. 직선 찾기는 <b>가장 낮은 곳 찾기</b>예요.') + '<ul><li>① 직선 하나 = 골짜기 위의 공 하나</li><li>② 기울기만 바꾸면 한 방향으로만 움직여요.</li><li>③ 둘을 함께 바꿔야 바닥에 닿아요.</li></ul>' + NOTE('바닥은 <b>한 곳</b>뿐이라 답도 하나예요. <code>lm()</code>은 공을 굴리지 않고 계산으로 바로 찾아요. 21회차의 신경망은 이렇게 조금씩 내려가며 찾아요.'),
      widget: { type: 'valley', pts: [[10, 41], [22, 45], [35, 62], [40, 75], [52, 85], [64, 90], [71, 110], [83, 115], [92, 125], [100, 140]] } },
    { kicker: '실습 1', title: '상관계수와 산점도', min: 20, layout: 'stack',
      html: LEAD('오존 자료에는 NA가 있으므로 <b>빠진 값이 없는 행</b>만 써요.'),
      widget: RC`
aq <- na.omit(airquality)
nrow(aq)
round(cor(aq[, c("Ozone", "Solar.R", "Wind", "Temp")]), 2)
cor.test(aq$Temp, aq$Ozone)

pairs(aq[, 1:4], col = "steelblue")   # 산점도 한꺼번에
` },
    { kicker: '실습 2', title: 'lm으로 회귀식 구하기', min: 27, layout: 'stack',
      html: LEAD('<b>Estimate</b>는 계수, <b>Pr(&gt;|t|)</b>는 계수의 p값, <b>R-squared</b>는 오존의 변동 가운데 기온으로 설명되는 비율이에요.'),
      widget: RC`
aq <- na.omit(airquality)
aq$TempC <- (aq$Temp - 32) * 5 / 9

fit <- lm(Ozone ~ TempC, data = aq)
summary(fit)

plot(aq$TempC, aq$Ozone, pch = 19, col = "steelblue",
     xlab = "일 최고기온 (℃)", ylab = "오존 (ppb)")
abline(fit, col = "red", lwd = 2)
` },
    { kicker: '실습 3', title: '예측하고 구간 붙이기', min: 20, layout: 'stack',
      html: LEAD('예측값 하나만 말하지 말고 <b>예측구간</b>을 함께 말하세요. 자료 범위 밖의 예측(<b>외삽</b>)은 조심해야 해요. 오존은 0보다 작을 수 없으니, 구간이 음수로 내려가면 직선 모형의 한계예요.'),
      widget: RC({ task: '기온이 25℃와 30℃인 날의 오존을 예측하세요.', title: 'R · 예측', sol: RS`
aq <- na.omit(airquality)
aq$TempC <- (aq$Temp - 32) * 5 / 9
fit <- lm(Ozone ~ TempC, data = aq)

new <- data.frame(TempC = c(25, 30))
predict(fit, new, interval = "prediction")

range(aq$TempC)     # 자료에 있는 기온의 범위
confint(fit)        # 계수의 95% 신뢰구간
` })`
aq <- na.omit(airquality)
aq$TempC <- (aq$Temp - 32) * 5 / 9
fit <- lm(Ozone ~ TempC, data = aq)

new <- data.frame(___ = c(25, 30))
predict(fit, ___, interval = "prediction")

range(aq$TempC)     # 자료에 있는 기온의 범위
confint(fit)        # 계수의 95% 신뢰구간
` }
  ],
  summary: ['r은 <b>직선 관계의 세기</b>, 산점도가 먼저다', '최소제곱법은 <b>잔차 제곱의 합</b>을 가장 작게 한다', '예측에는 구간을 붙이고, 자료 범위 밖은 조심한다'],
  exit: '기울기 b를 단위를 넣어 한 문장으로 해석해 보세요.',
  homework: 'farm.csv에서 temp와 yield의 회귀식을 구하고 기울기를 해석해 보세요.'
},
{
  n: 18, part: 'Ⅲ', classMin: 75, title: '다중회귀분석', subtitle: '여러 요인을 함께 넣고, 모형을 점검하기',
  tags: ['🧩 다중회귀', '🩺 진단'], hook: '기온·일사·토양이 모두 다를 때, 재배방식만의 효과는?',
  goals: ['다중회귀 계수를 “다른 변수가 같을 때”로 해석한다.', '잔차 그림과 VIF로 모형을 점검한다.', '모형을 비교하고, 변수를 무작정 늘리지 않는다.'],
  slides: [
    { kicker: '3D', title: '직선에서 평면으로', min: 8, layout: 'split-r',
      html: LEAD('변수가 하나면 <b>직선</b>, 둘이면 <b>평면</b>을 맞춰요. 농가 150곳의 기온·일사량·수량을 돌려 보며 확인하세요.') + '<ul><li>① 기온만 보면 기울기가 <b>양수</b>예요.</li><li>② 돌리면 숨어 있던 <b>일사량</b> 축이 보여요.</li><li>③ 일사량이 같은 곳끼리 보면 기온의 기울기가 <b>음수</b>로 바뀌어요.</li></ul>' + NOTE('더운 곳은 일사량도 많은 편이라, 기온만 넣으면 일사량의 몫까지 기온의 효과처럼 보여요.') + '<p class="small muted">① <code>lm(yield ~ temp)</code> · ②③ <code>lm(yield ~ temp + solar)</code></p>',
      widget: { type: 'plane' } },
    { kicker: 'MODEL', title: '여러 변수를 한꺼번에', min: 12, layout: 'stack',
      html: LEAD('계수는 “<b>다른 변수가 같을 때</b> 이 변수가 1 늘면 결과가 얼마나 변하는가”예요. 글자로 된 변수는 R이 0/1로 바꿔 넣어요.') + NOTE('변수가 셋 이상이면 그림으로 그릴 수 없지만 원리는 같아요. 여기서도 다른 변수를 맞추고 나면 temp의 계수가 <b>음수</b>예요.'),
      widget: RC`
farm <- read.csv("farm.csv")
fit <- lm(yield ~ temp + rain + solar + soc + method,
          data = farm)
summary(fit)
` },
    { kicker: 'COMPARE', title: '단순 비교와 보정한 비교', min: 14, layout: 'stack',
      html: LEAD('t-검정은 두 집단을 그대로 비교하고, 다중회귀는 기온·일사·토양 등의 차이를 <b>맞춘 뒤</b> 비교해요. 다만 <b>재지 않은</b> 변수까지 맞춰 주지는 못해요.') + NOTE('이 자료는 두 집단의 조건이 원래 비슷해서 차이가 거의 그대로예요. 대신 다른 요인의 흩어짐이 빠져 신뢰구간은 좁아져요.'),
      widget: RC`
farm <- read.csv("farm.csv")
m1 <- lm(yield ~ method, data = farm)
m2 <- lm(yield ~ temp + rain + solar + soc + method,
         data = farm)

coef(m1)["method스마트"]         # 보정 전 차이
coef(m2)["method스마트"]         # 보정 후 차이
confint(m2)["method스마트", ]    # 보정 후 신뢰구간

c(summary(m1)$adj.r.squared, summary(m2)$adj.r.squared)
AIC(m1, m2)                      # 작을수록 좋음
` },
    { kicker: 'DIAGNOSTICS', title: '모형 건강검진', min: 15, layout: 'stack',
      html: LEAD('잔차에 <b>무늬가 없어야</b> 좋은 모형이에요. VIF는 설명변수끼리 겹치는 정도로, 5~10을 넘으면 의심해요.'),
      widget: RC`
farm <- read.csv("farm.csv")
fit <- lm(yield ~ temp + rain + solar + soc + method, data = farm)

par(mfrow = c(1, 2))
plot(fit, which = 1)    # 잔차 vs 예측값
plot(fit, which = 2)    # 잔차 Q-Q
par(mfrow = c(1, 1))    # 원래대로

# VIF 직접 계산(숫자 변수끼리): 1 / (1 - R²)
v <- c("temp", "rain", "solar", "soc")
sapply(v, function(k) {
  f <- reformulate(setdiff(v, k), response = k)
  1 / (1 - summary(lm(f, data = farm))$r.squared)
})
` },
    { kicker: '실습', title: '나만의 오존 모형 만들기', min: 16, layout: 'stack',
      html: LEAD('변수를 더했을 때 <b>수정된 R²</b>는 커지고 AIC는 작아지는지 보세요. 표준화하면 영향의 크기를 서로 비교할 수 있어요.'),
      widget: RC({ task: 'Wind와 Solar.R을 더한 모형 b를 만들고 a와 비교하세요.', title: 'R · 오존 모형', sol: RS`
aq <- na.omit(airquality)
a <- lm(Ozone ~ Temp, data = aq)
b <- lm(Ozone ~ Temp + Wind + Solar.R, data = aq)

c(a = summary(a)$adj.r.squared, b = summary(b)$adj.r.squared)
AIC(a, b)

# 표준화 회귀계수
z <- as.data.frame(scale(aq[, 1:4]))
round(coef(lm(Ozone ~ Temp + Wind + Solar.R, data = z)), 2)
` })`
aq <- na.omit(airquality)
a <- lm(Ozone ~ Temp, data = aq)
b <- lm(Ozone ~ Temp + ___ + ___, data = aq)

c(a = summary(a)$adj.r.squared, b = summary(b)$adj.r.squared)
AIC(a, b)

# 표준화 회귀계수
z <- as.data.frame(scale(aq[, 1:4]))
round(coef(lm(Ozone ~ Temp + Wind + Solar.R, data = z)), 2)
` },
    { kicker: 'CHECK', title: '확인 문제', min: 5,
      widget: { type: 'ox', items: [
        { q: '변수를 더 넣으면 R²는 줄어들지 않는다.', a: 'O', e: '의미 없는 변수를 넣어도 늘 수 있어서 <b>수정된 R²</b>나 AIC로 비교해요.' },
        { q: '계수의 숫자가 클수록 언제나 더 중요한 변수다.', a: 'X', e: '단위가 다르면 비교할 수 없어요. 표준화한 뒤 비교하세요.' },
        { q: '회귀로 보정하면 인과관계가 증명된다.', a: 'X', e: '재지 않은 교란변수가 남아 있을 수 있어요.' }] } }
  ],
  summary: ['계수는 <b>다른 변수가 같을 때</b>의 변화다', '잔차 그림·VIF로 점검하고 수정된 R²·AIC로 비교한다', '변수를 많이 넣는다고 좋은 모형이 되는 것은 아니다'],
  exit: '수량을 예측할 때 더 재고 싶은 변수를 하나 적어 보세요.',
  homework: 'airquality에서 Month를 factor로 바꿔 모형에 넣고 AIC가 어떻게 달라지는지 확인해 보세요.'
}
);
