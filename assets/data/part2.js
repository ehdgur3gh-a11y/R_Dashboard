/* 파트 Ⅱ 그래프와 자료 관리 — 6~10회차 */
window.LESSONS.push(
{
  n: 6, part: 'Ⅱ', classMin: 75, title: '기본 그래프 그리기', subtitle: 'plot·barplot·hist로 자료의 모양 보기',
  tags: ['📈 기본 그래프'], hook: '숫자 365개를 1초 만에 이해하는 방법은?',
  goals: ['질문에 맞는 그래프를 고를 수 있다.', 'plot, barplot, hist로 그래프를 그린다.', '제목·축 이름·단위를 빠뜨리지 않는다.'],
  slides: [
    { kicker: 'CHOOSE', title: '질문이 그래프를 정한다', min: 12,
      html: TABLE(['알고 싶은 것', '그래프', 'R 함수'], [['시간에 따른 변화', '선 그래프', '<code>plot(type = "l")</code>'], ['항목끼리 비교', '막대그래프', '<code>barplot()</code>'], ['값이 퍼진 모양', '히스토그램', '<code>hist()</code>'], ['집단별 분포 비교', '상자그림', '<code>boxplot()</code>'], ['두 변수의 관계', '산점도', '<code>plot(x, y)</code>']]) + NOTE('원그래프는 조각이 많아지면 비교하기 어려워요. 그럴 때는 막대그래프가 나아요.'),
      widget: { type: 'sort', q: '알맞은 그래프를 고르세요', bins: ['선', '막대', '산점도'], items: [
        { text: '1월부터 12월까지 월평균 기온', bin: 0, why: '순서가 있는 시간 변화는 선이 잘 보여요.' },
        { text: '해안·평야·산간의 평균 수량', bin: 1, why: '항목 사이의 크기 비교예요.' },
        { text: '일사량과 오존 농도', bin: 2, why: '두 숫자 변수의 관계예요.' }] } },
    { kicker: '실습 1', title: '선 그래프: 1년 기온', min: 14, layout: 'stack',
      html: LEAD('<code>plot()</code> 으로 먼저 그리고, <code>lines()</code>·<code>abline()</code>·<code>legend()</code> 로 덧그려요.'),
      widget: RC`
wx <- read.csv("weather.csv")
wx$date <- as.Date(wx$date)

plot(wx$date, wx$tmax, type = "l", col = "tomato",
     ylim = c(-15, 40), xlab = "날짜", ylab = "기온 (℃)",
     main = "2025년 일 최고·최저기온 (가상 관측소)")
lines(wx$date, wx$tmin, col = "steelblue")
abline(h = 33, lty = 2)      # 폭염 기준 33℃
legend("bottom", legend = c("최고", "최저"),
       col = c("tomato", "steelblue"), lty = 1)
` },
    { kicker: '실습 2', title: '막대그래프: 월 강수량', min: 14, layout: 'stack',
      html: LEAD('<code>tapply(값, 집단, 함수)</code> 로 달마다 합계를 낸 뒤 막대로 그려요.'),
      widget: RC`
wx <- read.csv("weather.csv")
wx$month <- as.numeric(substr(wx$date, 6, 7))

m <- tapply(wx$rain, wx$month, sum)
round(m)
barplot(m, col = "steelblue", xlab = "월",
        ylab = "강수량 (mm)", main = "월 강수량")
` },
    { kicker: '실습 3', title: '히스토그램: 구간 수가 모양을 바꾼다', min: 16,
      html: LEAD('히스토그램은 값을 <b>구간</b>으로 나눠 개수를 세요. 구간 수에 따라 인상이 달라지니 <b>여러 가지로 그려 보세요</b>. <code>breaks</code> 는 어림값이라 R이 보기 좋은 구간으로 조금 바꿔요.'),
      widget: [Object.assign({ left: true }, RC({ wide: false })`
hist(airquality$Temp, breaks = 10,
     col = "gold", xlab = "기온 (℉)",
     ylab = "일수", main = "뉴욕 5~9월 기온")
`), { type: 'bins', xl: '기온 (℉) · 뉴욕 1973년 5~9월', x: [67,72,74,62,56,66,65,59,61,69,74,69,66,68,58,64,66,57,68,62,59,73,61,61,57,58,57,67,81,79,76,78,74,67,84,85,79,82,87,90,87,93,92,82,80,79,77,72,65,73,76,77,76,76,76,75,78,73,80,77,83,84,85,81,84,83,83,88,92,92,89,82,73,81,91,80,81,82,84,87,85,74,81,82,86,85,82,86,88,86,83,81,81,81,82,86,85,87,89,90,90,92,86,86,82,80,79,77,79,76,78,78,77,72,75,79,81,86,88,97,94,96,94,91,92,93,93,87,84,80,78,75,73,81,76,77,71,71,78,67,76,68,82,64,71,81,69,63,70,77,75,76,68] }] },
    { kicker: 'CHECK', title: '좋은 그래프 점검표', min: 6,
      widget: { type: 'ox', items: [
        { q: '축 이름에는 <b>단위</b>를 함께 적는다.', a: 'O', e: '“기온”보다 “기온 (℃)”가 정확해요.' },
        { q: '막대그래프의 세로축은 차이가 잘 보이게 0이 아닌 값에서 시작해도 된다.', a: 'X', e: '막대는 길이로 비교하므로 <b>0부터</b> 시작해야 해요.' },
        { q: '선 그래프는 순서가 없는 항목(지역 등)을 잇는 데 알맞다.', a: 'X', e: '선은 이어지는 변화라는 뜻을 줘요. 항목 비교에는 막대를 쓰세요.' }] } }
  ],
  summary: ['그래프는 <b>질문에 맞춰</b> 고른다', '먼저 그리고(plot), 덧그린다(lines, abline, legend)', '제목·축 이름·<b>단위</b>는 필수, 막대는 0부터'],
  exit: '오늘 그린 그래프 하나를 한 문장으로 설명해 보세요.'
},
{
  n: 7, part: 'Ⅱ', classMin: 150, title: 'ggplot2로 그래프 다듬기', subtitle: '자료 + 연결(aes) + 모양(geom)을 층층이 쌓기',
  tags: ['🎨 ggplot2', '📦 패키지'], hook: '보고서에 바로 넣을 수 있는 그래프는 무엇이 다를까?',
  goals: ['패키지를 설치하고 불러온다.', 'ggplot2의 자료·aes·geom 구조를 설명한다.', '집단별로 색과 화면을 나눠 비교한다.'],
  slides: [
    { kicker: 'PACKAGE', title: '패키지: 설치는 한 번, 부르기는 매번', min: 15,
      html: '<div class="formula">install.packages("ggplot2")&nbsp;&nbsp;# 처음 한 번<br>library(ggplot2)&nbsp;&nbsp;# R을 켤 때마다</div>' + LEAD('설치는 앱 내려받기, <code>library()</code> 는 앱 켜기와 같아요.') + NOTE('이 페이지에서는 <code>library()</code> 만 쓰면 필요한 패키지를 자동으로 설치해요.'),
      widget: { type: 'reveal', cols: 2, items: [
        { icon: '⚠️', front: 'could not find function "ggplot"', back: '<code>library(ggplot2)</code> 를 실행하지 않았어요.' },
        { icon: '📦', front: 'there is no package called ‘ggplot2’', back: '아직 <b>설치</b>하지 않았어요. install.packages()부터 하세요.' }] } },
    { kicker: 'GRAMMAR', title: 'ggplot2는 층을 쌓는다', min: 20,
      html: '<div class="formula">ggplot(자료, aes(x = , y = )) +<br>&nbsp;&nbsp;geom_모양() +<br>&nbsp;&nbsp;labs(제목과 축 이름)</div>' + '<ul><li><b>aes()</b>: 어떤 열을 x, y, 색에 <b>연결</b>할지</li><li><b>geom_</b>: 점·선·막대 같은 <b>모양</b></li><li><b>+</b> 는 줄 <b>끝</b>에 써요</li></ul>',
      widget: { type: 'steps', steps: [
        { icon: '📋', title: '자료', body: '<code>ggplot(farm, …)</code> 데이터프레임을 넣어요. 아직 빈 도화지예요.' },
        { icon: '🔗', title: '연결', body: '<code>aes(x = temp, y = yield)</code> 열을 축에 연결해요.' },
        { icon: '⚫', title: '모양', body: '<code>+ geom_point()</code> 점으로 그려요.' },
        { icon: '🎨', title: '색', body: '<code>aes(color = region)</code> 지역마다 색이 달라지고 범례가 저절로 생겨요.' },
        { icon: '🏷️', title: '이름', body: '<code>+ labs(x = "기온 (℃)")</code> 제목과 단위를 붙여요.' }] } },
    { kicker: 'DEMO', title: '첫 ggplot: 산점도', min: 25, layout: 'stack',
      html: LEAD('<b>farm.csv</b>: 벼 재배 농가 150곳의 가상 자료예요. 기온(temp, ℃), 강수(rain, mm), 수량(yield, kg/10a) 등이 들어 있어요.'),
      widget: RC`
library(ggplot2)
farm <- read.csv("farm.csv")

ggplot(farm, aes(x = temp, y = yield, color = region)) +
  geom_point(size = 2) +
  labs(title = "생육기 평균기온과 벼 수량",
       x = "평균기온 (℃)", y = "수량 (kg/10a)",
       color = "지역") +
  theme_minimal()
` },
    { kicker: '실습 1', title: '막대·상자그림으로 집단 비교', min: 22, layout: 'stack',
      html: LEAD('<code>fill</code> 은 면의 색, <code>color</code> 는 점·선·테두리의 색이에요.'),
      widget: RC`
library(ggplot2)
farm <- read.csv("farm.csv")

# 개수 막대: 자료를 세어 줌
ggplot(farm, aes(x = region, fill = method)) +
  geom_bar(position = "dodge") +
  labs(x = "지역", y = "농가 수", fill = "재배방식")

# 상자그림: 분포 비교
ggplot(farm, aes(x = region, y = yield, fill = method)) +
  geom_boxplot() +
  labs(x = "지역", y = "수량 (kg/10a)", fill = "재배방식")
` },
    { kicker: '실습 2', title: '선 그래프와 화면 나누기', min: 22, layout: 'stack',
      html: LEAD('<code>facet_wrap(~ 변수)</code> 는 집단마다 작은 그래프를 따로 그려요. 겹쳐서 안 보일 때 좋아요.'),
      widget: RC`
library(ggplot2)
aq <- airquality
aq$TempC <- (aq$Temp - 32) * 5 / 9

ggplot(aq, aes(x = Day, y = TempC)) +
  geom_line(color = "tomato") +
  facet_wrap(~ Month) +
  labs(title = "뉴욕 1973년 월별 기온",
       x = "일", y = "일 최고기온 (℃)")
` },
    { kicker: '실습 3', title: '내 그래프 만들고 저장하기', min: 24, layout: 'stack',
      html: LEAD('RStudio에서는 마지막에 <code>ggsave("plot.png", width = 6, height = 4)</code> 를 실행하면 그림 파일로 저장돼요.') + NOTE('<code>geom_smooth(method = "lm")</code> 은 추세 직선을 그려요(17회차). 여기의 method는 그리는 방법이고, 재배방식 열 method와는 달라요.'),
      widget: RC({ task: '일사량(solar)과 수량(yield)의 산점도를 재배방식(method)별 색으로 그리세요.', title: 'R · 나의 그래프', sol: RS`
library(ggplot2)
farm <- read.csv("farm.csv")

ggplot(farm, aes(x = solar, y = yield, color = method)) +
  geom_point() +
  geom_smooth(method = "lm", formula = y ~ x) +
  labs(x = "일사량 (MJ/㎡/일)", y = "수량 (kg/10a)",
       color = "재배방식")
` })`
library(ggplot2)
farm <- read.csv("farm.csv")

ggplot(farm, aes(x = ___, y = ___, color = ___)) +
  geom_point() +
  geom_smooth(method = "lm", formula = y ~ x) +
  labs(x = "일사량 (MJ/㎡/일)", y = "수량 (kg/10a)",
       color = "재배방식")
` }
  ],
  summary: ['설치는 한 번, <code>library()</code> 는 매번', 'ggplot = <b>자료 + aes(연결) + geom(모양)</b>', '<code>fill</code> 은 면, <code>color</code> 는 점·선·테두리'],
  exit: '기본 그래프와 ggplot2 중 어느 쪽이 편했나요? 이유도 적어 보세요.',
  homework: 'farm.csv로 그래프 하나를 만들고 ggsave()로 저장해 오세요.'
},
{
  n: 8, part: 'Ⅱ', classMin: 75, title: '외부 자료 불러오기', subtitle: 'CSV·엑셀 읽기, 작업 폴더, 한글 깨짐 해결',
  tags: ['📂 CSV·엑셀', '🔤 인코딩'], hook: '분명히 파일이 있는데 R은 왜 없다고 할까?',
  goals: ['작업 폴더와 파일 경로를 이해한다.', 'CSV와 엑셀 파일을 읽을 수 있다.', '한글이 깨질 때 인코딩을 바꿔 해결한다.'],
  slides: [
    { kicker: 'PATH', title: '작업 폴더: R이 파일을 찾는 곳', min: 12,
      html: LEAD('<code>getwd()</code> 로 지금 폴더를 확인하세요. 파일 이름만 쓰면 R은 <b>그 폴더에서만</b> 찾아요.') + '<div class="formula">getwd()&nbsp;&nbsp;# 지금 폴더<br>setwd("C:/WORK_R")&nbsp;&nbsp;# 폴더 바꾸기<br>list.files()&nbsp;&nbsp;# 폴더 안 파일 목록</div>' + NOTE('경로에는 <code>\\</code> 대신 <code>/</code> 를 쓰세요. RStudio <b>프로젝트</b>를 만들면 setwd()가 필요 없어요.', 'ok'),
      widget: { type: 'reveal', cols: 2, items: [
        { icon: '📁', front: 'cannot open file … No such file', back: '폴더가 다르거나 이름이 틀렸어요. <code>list.files()</code> 로 확인하세요.' },
        { icon: '🔤', front: '한글이 ���로 보이거나 invalid multibyte string 오류', back: '인코딩이 달라요. <code>fileEncoding = "CP949"</code> 를 넣어 보세요.' },
        { icon: '🔢', front: '숫자 열이 문자로 읽힘', back: '쉼표(1,200)나 “-” 같은 글자가 섞였어요. <code>gsub()</code> 로 지운 뒤 as.numeric()을 쓰세요.' },
        { icon: '🏷️', front: '열 이름이 V1, V2로 나옴', back: '첫 줄이 이름이 아니라고 읽었어요. <code>header = TRUE</code> 를 확인하세요.' }] } },
    { kicker: '실습 1', title: 'CSV 읽고 확인하기', min: 14, layout: 'stack',
      html: LEAD('읽은 다음에는 꼭 <b>행 수, 열 이름, 자료형, 결측치</b>를 확인하세요.'),
      widget: RC`
farm <- read.csv("farm.csv")
dim(farm)
names(farm)
str(farm)
colSums(is.na(farm))
` },
    { kicker: 'ENCODING', title: '한글 깨짐과 엑셀 파일', min: 12, layout: 'stack',
      html: CARDS(2, [['🔤', '글자 저장 방식이 두 가지', '최신 자료는 <b>UTF-8</b>, 오래된 공공기관 CSV는 <b>CP949(EUC-KR)</b>인 경우가 많아요.'], ['📗', '엑셀은 readxl로', '<code>read_excel()</code> 로 바로 읽어요. 제목 줄이 여러 개면 <code>skip</code> 으로 건너뛰세요.']]),
      widget: RC({ local: true, title: 'R · 엑셀과 인코딩', note: '내 컴퓨터의 파일을 읽는 코드라서 RStudio에서 실행해요. 파일 이름과 시트 이름을 내 자료에 맞게 바꾸세요.' })`
# 한글이 깨지면 인코딩을 바꿔 보기
data <- read.csv("data.csv", fileEncoding = "CP949")

# 엑셀 파일 읽기
# install.packages("readxl")   # 처음 한 번
library(readxl)
excel <- read_excel("data.xlsx", sheet = 1, skip = 0)

View(excel)    # 표로 보기
` },
    { kicker: '실습 2', title: '지저분한 숫자 고치고 저장하기', min: 17, layout: 'stack',
      html: LEAD('쉼표, 단위, 빈칸이 섞인 열은 글자로 읽혀요. 지우고 숫자로 바꿔요.'),
      widget: RC`
raw <- data.frame(
  station = c("A", "B", "C", "D"),
  rain = c("1,250mm", "980mm", "-", "1,103mm")
)
r <- gsub("mm", "", raw$rain)   # 단위 지우기
r <- gsub(",", "", r)           # 쉼표 지우기
r[r == "-"] <- NA               # 빈 값 표시를 NA로
raw$rain_num <- as.numeric(r)
raw
mean(raw$rain_num, na.rm = TRUE)

write.csv(raw, "clean.csv", row.names = FALSE)
list.files(pattern = "csv")
` },
    { kicker: 'CHECK', title: '확인 문제', min: 6,
      widget: { type: 'quiz', q: '공공기관에서 받은 CSV의 한글이 깨져 보입니다. 가장 먼저 해 볼 일은?', options: ['파일을 삭제하고 포기한다', 'fileEncoding = "CP949"로 다시 읽는다', '한글을 영어로 모두 바꾼다', 'R을 다시 설치한다'], answer: 1, explain: '국내 자료는 CP949로 저장된 경우가 많아요.', hint: '자료는 멀쩡하고 읽는 방법만 다를 수 있어요.' } }
  ],
  summary: ['파일이 없다면 <code>getwd()</code> 와 <code>list.files()</code> 부터', '한글이 깨지면 <code>fileEncoding = "CP949"</code>', '읽은 뒤에는 행 수·자료형·결측치를 확인한다'],
  exit: '오늘 만난 오류 하나와 해결 방법을 적어 두세요.'
},
{
  n: 9, part: 'Ⅱ', classMin: 150, title: '자료 다듬기', subtitle: '고르기·만들기·정렬·합치기·집단별 요약',
  tags: ['🧹 전처리', '📦 dplyr'], hook: '분석 시간의 대부분은 왜 자료 정리에 쓰일까?',
  goals: ['subset과 order로 행을 고르고 정렬한다.', '두 표를 행 방향·열 방향·기준 열로 합친다.', 'dplyr로 집단별 요약표를 만든다.'],
  slides: [
    { kicker: 'SELECT', title: '필요한 행과 열만 고르기', min: 18, layout: 'stack',
      html: LEAD('<code>subset(자료, 행 조건, select = 열)</code> 로 한 번에 골라요.'),
      widget: RC`
farm <- read.csv("farm.csv")

# 산간 지역의 스마트 재배 농가만
s <- subset(farm, region == "산간" & method == "스마트",
            select = c(id, temp, yield))
nrow(s)
head(s, 3)

# 수량이 많은 순서로 정렬 ( - 는 내림차순 )
top <- farm[order(-farm$yield), ]
head(top[, c("id", "region", "method", "yield")], 5)
` },
    { kicker: 'CREATE', title: '새 변수 만들기', min: 18, layout: 'stack',
      html: LEAD('원래 열은 그대로 두고 <b>새 열</b>을 만들면 실수를 되돌리기 쉬워요. <code>cut()</code> 은 숫자를 구간으로 나눠요.'),
      widget: RC`
farm <- read.csv("farm.csv")

# 물 절약량과 절약률
farm$saved <- farm$water_before - farm$water_after
farm$saved_pct <- farm$saved / farm$water_before * 100

# 숫자를 등급으로
farm$heat <- cut(farm$temp, breaks = c(-Inf, 23, 25, Inf),
                 labels = c("서늘", "보통", "더움"))
head(farm[, c("id", "temp", "heat", "saved", "saved_pct")], 4)
table(farm$heat)

# 행(1) 또는 열(2) 방향으로 함수 적용
apply(farm[, c("water_before", "water_after")], 2, mean)
` },
    { kicker: 'JOIN', title: '표 합치기 세 가지', min: 28,
      html: TABLE(['함수', '방향', '언제?'], [['<code>rbind(a, b)</code>', '아래로 붙이기', '열이 같은 자료를 이어 붙일 때'], ['<code>cbind(a, b)</code>', '옆으로 붙이기', '행 <b>순서가 똑같을</b> 때만'], ['<code>merge(a, b, by = )</code>', '기준 열로 맞추기', '순서가 다르거나 일부만 겹칠 때']]) + NOTE('cbind는 순서가 어긋나도 <b>오류 없이</b> 잘못 붙어요. 기준 열이 있으면 merge를 쓰세요.', 'warn'),
      widget: RC({ wide: false })`
yield <- data.frame(id = c(1, 2, 3),
                    kg = c(520, 498, 541))
soil <- data.frame(id = c(3, 1, 4),
                   soc = c(15.2, 12.8, 14.1))

# 양쪽에 다 있는 id만
merge(yield, soil, by = "id")
# 왼쪽 표는 모두 남김 (없으면 NA)
merge(yield, soil, by = "id", all.x = TRUE)
` },
    { kicker: 'DPLYR', title: 'dplyr: 문장처럼 읽히는 코드', min: 28, layout: 'stack',
      html: LEAD('<code>|&gt;</code> 는 “그다음에”라고 읽어요. 앞의 결과를 다음 함수에 넘겨줘요. (<code>%&gt;%</code> 도 같은 일을 해요.)'),
      widget: RC`
library(dplyr)
farm <- read.csv("farm.csv")

farm |>
  filter(insurance == "예") |>          # 행 고르기
  mutate(saved = water_before - water_after) |>  # 열 만들기
  group_by(region, method) |>           # 집단 나누기
  summarise(n = n(),
            yield = mean(yield),
            saved = mean(saved),
            .groups = "drop") |>
  arrange(desc(yield))                  # 정렬
` },
    { kicker: '실습', title: '달별 기후 요약표 만들기', min: 32, layout: 'stack',
      html: LEAD('일별 자료를 월별 자료로 줄이는 일은 기후 분석에서 가장 자주 하는 전처리예요.'),
      widget: RC({ task: '달별 평균기온·강수 합계·폭염일수(33℃ 이상)를 구하세요.', title: 'R · 월 요약표', sol: RS`
library(dplyr)
wx <- read.csv("weather.csv")
wx$month <- as.numeric(substr(wx$date, 6, 7))

wx |>
  group_by(month) |>
  summarise(tavg = mean(tavg, na.rm = TRUE),
            rain = sum(rain),
            hot  = sum(tmax >= 33)) |>
  as.data.frame()
` })`
library(dplyr)
wx <- read.csv("weather.csv")
wx$month <- as.numeric(substr(wx$date, 6, 7))

wx |>
  group_by(___) |>
  summarise(tavg = mean(tavg, na.rm = ___),
            rain = ___(rain),
            hot  = sum(tmax >= ___)) |>
  as.data.frame()
` }
  ],
  summary: ['고르기 <code>subset·filter</code>, 정렬 <code>order·arrange</code>', '기준 열이 있으면 cbind보다 <b>merge</b>', '<code>group_by + summarise</code> 로 집단별 요약표'],
  exit: '기온은 평균, 강수량은 합계로 요약하는 이유는 무엇일까요?',
  homework: 'farm.csv로 지역별 평균 물 절약률 표를 만들어 보세요.'
},
{
  n: 10, part: 'Ⅱ', classMin: 75, title: '기후 자료 모으기', subtitle: '공공데이터 파일·오픈 API·웹 스크래핑',
  tags: ['🌐 공공데이터', '🔑 오픈 API'], hook: '우리 지역의 지난 30년 기온은 어디에서 받을까?',
  goals: ['기후·농업 자료를 받을 수 있는 곳을 안다.', '파일·API·스크래핑의 차이를 안다.', '인증키와 이용 조건을 안전하게 다룬다.'],
  slides: [
    { kicker: 'SOURCES', title: '자료는 어디에 있을까?', min: 13, layout: 'stack',
      html: TABLE(['어디', '무엇'], [['<a href="https://data.kma.go.kr" target="_blank" rel="noopener">기상자료개방포털</a>', '기상청 관측 자료 (기온·강수·바람·일사)'], ['<a href="https://www.data.go.kr" target="_blank" rel="noopener">공공데이터포털</a>', '정부·지자체 파일과 오픈 API (대기질 등)'], ['<a href="https://kosis.kr" target="_blank" rel="noopener">국가통계포털 KOSIS</a>', '작물 생산량·재배면적·인구'], ['<a href="https://soil.rda.go.kr" target="_blank" rel="noopener">흙토람</a>', '토양 특성·토양검정'], ['<a href="https://archive.ics.uci.edu" target="_blank" rel="noopener">UCI 저장소</a> · <a href="https://www.kaggle.com" target="_blank" rel="noopener">Kaggle</a>', '연습용 공개 자료']]) + NOTE('자료를 쓰면 <b>기관·자료 이름·기간·받은 날짜</b>를 꼭 기록하세요.', 'ok') },
    { kicker: 'METHODS', title: '모으는 방법 세 가지', min: 12,
      html: CARDS(1, [['📄', '파일 내려받기', '가장 쉽고 안정적이에요. 먼저 파일이 있는지 찾아보세요.'], ['🔑', '오픈 API', '주소로 요청하면 자료를 보내 줘요. 매일 새 자료가 필요할 때 좋아요.'], ['🕸️', '웹 스크래핑', '화면의 글자를 긁어 와요. 페이지가 바뀌면 코드도 고쳐야 해요.']]),
      widget: { type: 'ox', items: [
        { q: '인증키가 적힌 코드를 GitHub에 그대로 올려도 된다.', a: 'X', e: '키는 <b>비밀번호</b>와 같아요. 이미 올렸다면 지우는 데 그치지 말고 새로 발급받으세요.' },
        { q: '웹에 보이는 자료는 모두 자유롭게 긁어도 된다.', a: 'X', e: '<b>이용약관·robots.txt·저작권·개인정보</b>를 먼저 확인하세요.' },
        { q: '반복해서 요청할 때는 사이에 쉬는 시간을 둔다.', a: 'O', e: '<code>Sys.sleep(1)</code> 로 서버에 부담을 줄여요.' }] } },
    { kicker: 'API', title: '오픈 API로 대기질 자료 받기', min: 14, layout: 'stack',
      html: LEAD('공공데이터포털에서 <b>활용신청 → 인증키 발급</b> 뒤에 써요. 키는 코드 밖(<code>.Renviron</code>)에 저장해요.'),
      widget: RC({ local: true, title: 'R · 에어코리아 API', note: '인증키가 필요해서 RStudio에서 실행해요.<br><br>① <code>install.packages("usethis")</code> 를 한 번 실행한 뒤 <code>usethis::edit_r_environ()</code> 으로 .Renviron 파일을 열고 <code>DATA_KEY=내인증키</code> 한 줄 저장 (키가 두 가지면 <b>Encoding</b> 키)<br>② R 다시 시작<br>③ 코드 실행<br><br>주소와 항목 이름은 포털의 활용 가이드에서 최신 내용을 확인하세요.' })`
# install.packages("jsonlite")   # 처음 한 번
library(jsonlite)

key <- Sys.getenv("DATA_KEY")    # 키를 코드에 쓰지 않기
base <- paste0("http://apis.data.go.kr/B552584/",
  "ArpltnInforInqireSvc/getCtprvnRltmMesureDnsty")
url <- paste0(base, "?serviceKey=", key,
  "&returnType=json&numOfRows=100&pageNo=1",
  "&sidoName=", URLencode("전남", reserved = TRUE),
  "&ver=1.0")

res <- fromJSON(url)
air <- res$response$body$items
head(air[, c("stationName", "dataTime", "pm10Value")])
` },
    { kicker: '실습', title: 'HTML에서 표 꺼내기', min: 19, layout: 'stack',
      html: LEAD('웹 페이지는 <b>태그</b>로 짜여 있어요. 스크래핑은 원하는 태그를 찾아 글자만 꺼내는 일이에요. 연습용 작은 HTML로 원리를 익혀요.'),
      widget: RC`
library(rvest)
page <- read_html('
  <h1>관측소 목록</h1>
  <table>
    <tr><th>station</th><th>rain</th></tr>
    <tr><td>A</td><td>12.5</td></tr>
    <tr><td>B</td><td>8.0</td></tr>
  </table>
  <p class="note">단위: mm</p>')

page |> html_element("h1") |> html_text()
page |> html_element(".note") |> html_text()
tab <- page |> html_element("table") |> html_table()
as.data.frame(tab)
mean(tab$rain)
` },
    { kicker: 'CHECK', title: '자료 수집 기록 남기기', min: 5,
      html: LEAD('자료를 받을 때마다 한 줄씩 적어 두세요.') + TABLE(['항목', '예'], [['기관', '기상청 기상자료개방포털'], ['자료', '종관기상관측(ASOS) 일자료, 지점 ○○'], ['기간', '1995-01-01 ~ 2024-12-31'], ['받은 날짜', '2027-04-01'], ['이용 조건', '공공누리 유형 확인']]) }
  ],
  summary: ['<b>파일 → API → 스크래핑</b> 순서로 찾아본다', '인증키는 비밀번호: 코드에 적지 않는다', '출처·기간·받은 날짜를 기록한다'],
  exit: '분석해 보고 싶은 자료와 받을 곳을 하나 적어 보세요.',
  homework: '기상자료개방포털에서 관심 지역의 일별 자료 1년 치를 CSV로 받아 보세요.'
}
);
