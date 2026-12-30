/* 함수 찾기 — [이름, 뜻, 예시 코드, { k: 검색어, pkg: 패키지, find: 수업 코드에서 찾을 모양, local: RStudio 전용, note }]
   배운 회차는 회차 코드에서 저절로 찾습니다. 예시를 고치면 tools/outputs.html로 결과를 다시 만드세요. */
window.FUNCS = [];
(function () {
  function add(cat, list) { list.forEach(function (x) { FUNCS.push(Object.assign({ cat: cat, name: x[0], desc: x[1], code: x[2] }, x[3])); }); }

  add('기호와 문법', [
    ['<-', '오른쪽 값을 왼쪽 이름에 담아요.', 'x <- 5\nx * 2', { k: '저장 대입 화살표 변수', find: /<-/ }],
    ['$', '데이터프레임이나 리스트에서 이름으로 하나를 꺼내요.', 'mean(iris$Sepal.Length)', { k: '열 꺼내기 달러', find: /\$/ }],
    ['[ ]', '위치나 조건으로 골라요. 표는 [행, 열] 순서예요.', 'x <- c(10, 20, 30)\nx[2]\nx[x > 15]\niris[1:2, 1:3]', { k: '대괄호 인덱싱 고르기 행 열', find: /\w\[/ }],
    [':', '1씩 커지는 연속된 수를 만들어요.', '1:5', { k: '콜론 순서 연속', find: /\d:\d/ }],
    ['==', '서로 같은지 비교해요. = 하나와 달라요.', '3 == 3\n"봄" == "여름"', { k: '같다 비교 등호', find: /==/ }],
    ['!=', '서로 다른지 비교해요.', '3 != 4', { k: '다르다 같지 않다 비교', find: /!=/ }],
    ['&  |  !', '조건을 이어요. &는 그리고, |는 또는, !는 반대예요.', 'x <- c(3, 8, 12)\nx > 5 & x < 10\nx < 5 | x > 10\n!(x > 5)', { k: '그리고 또는 아니다 and or not 조건', find: /\s[&|]\s|!\w/ }],
    ['|>', '왼쪽 결과를 오른쪽 함수에 넘겨요. “그다음”이라고 읽어요.', 'c(4, 9, 16) |> sqrt() |> sum()', { k: '파이프 넘기기 그다음', find: /\|>/ }],
    ['~', '식을 써요. 왼쪽이 결과, 오른쪽이 설명하는 변수예요.', 'aggregate(Temp ~ Month, data = airquality, FUN = mean)', { k: '물결 틸드 식 formula', find: /~/ }],
    ['NA', '값이 없다는 표시예요. 계산에 섞이면 결과도 NA가 돼요.', 'x <- c(1, NA, 3)\nmean(x)\nmean(x, na.rm = TRUE)', { k: '결측치 빈칸 빈 값 na.rm', find: /\bNA\b|na\.rm/ }],
    ['if … else', '조건 하나를 보고 할 일을 나눠요.', 'temp <- 34\nif (temp >= 33) {\n  "폭염"\n} else {\n  "정상"\n}', { k: '조건문 만약 이프', find: /\bif\s*\(/ }],
    ['for', '정해진 횟수만큼 되풀이해요.', 'for (i in 1:3) {\n  print(i * 10)\n}', { k: '반복문 포문 되풀이', find: /\bfor\s*\(/ }],
    ['while', '조건이 맞는 동안 되풀이해요. 끝나는 때가 꼭 있어야 해요.', 'n <- 1\nwhile (n < 20) n <- n * 3\nn', { k: '반복문 와일', find: /\bwhile\s*\(/ }],
    ['function', '나만의 함수를 만들어요. 마지막 줄의 값이 결과예요.', 'to_c <- function(f) (f - 32) * 5 / 9\nto_c(86)', { k: '함수 만들기 사용자 정의' }],
    ['library', '설치한 패키지를 불러와요. R을 켤 때마다 한 번 써요.', 'library(dplyr)\nfilter(iris, Sepal.Length > 7.6)', { k: '패키지 불러오기' }]
  ]);

  add('벡터와 숫자 계산', [
    ['c', '값 여러 개를 이어 벡터를 만들어요.', 'c(31.2, 33.5, 34.1)', { k: '벡터 만들기 묶기 combine' }],
    ['seq', '간격이 일정한 수를 만들어요.', 'seq(0, 1, by = 0.25)', { k: '수열 간격 순서' }],
    ['rep', '값을 되풀이해 늘어놓아요.', 'rep(1:3, times = 2)\nrep(1:3, each = 2)', { k: '반복 되풀이' }],
    ['length', '값이 몇 개인지 세요.', 'length(c(5, 8, 2))', { k: '개수 길이' }],
    ['sum', '모두 더해요. 조건을 넣으면 맞는 개수를 세요.', 'x <- c(31, 34, 35)\nsum(x)\nsum(x > 33)', { k: '합계 더하기 개수 세기' }],
    ['max', '가장 큰 값을 찾아요. 가장 작은 값은 min()이에요.', 'max(c(5, 8, 2))\nmin(c(5, 8, 2))', { k: '최댓값 최대 min 최솟값 최소' }],
    ['pmax', '자리마다 견주어 더 큰 쪽을 골라요. 음수를 0으로 바꿀 때 써요.', 'pmax(c(-3, 2, 5), 0)', { k: '음수 0 최댓값 자리마다' }],
    ['round', '원하는 소수 자리까지 반올림해요.', 'round(3.14159, 2)', { k: '반올림 소수점' }],
    ['sqrt', '제곱근을 구해요.', 'sqrt(16)', { k: '제곱근 루트' }],
    ['log', '자연로그를 구해요.', 'log(100)\nlog10(100)', { k: '로그 자연로그 log10' }],
    ['sort', '값을 작은 것부터 늘어놓아요.', 'sort(c(5, 8, 2))\nsort(c(5, 8, 2), decreasing = TRUE)', { k: '정렬 순서 오름차순 내림차순' }],
    ['unique', '겹치는 값을 하나씩만 남겨요.', 'unique(c("벼", "콩", "벼"))', { k: '중복 제거 종류' }],
    ['setdiff', '첫째에만 있고 둘째에는 없는 값을 골라요.', 'setdiff(c("a", "b", "c"), "b")', { k: '차집합 빼기' }],
    ['which', '조건에 맞는 위치 번호를 알려 줘요.', 'which(c(5, 8, 2) > 4)', { k: '위치 번호 찾기' }],
    ['which.min', '가장 작은 값의 위치 번호를 알려 줘요.', 'which.min(c(5, 8, 2))', { k: '최솟값 위치' }],
    ['combn', '몇 개씩 뽑는 모든 조합을 만들어요. 열 하나가 조합 하나예요.', 'combn(4, 2)', { k: '조합 짝 모든 쌍' }],
    ['set.seed', '무작위 결과가 늘 같게 나오도록 시작점을 정해요.', 'set.seed(1)\nsample(1:10, 3)', { k: '난수 씨앗 재현 무작위' }],
    ['sample', '무작위로 뽑아요. 훈련용과 검증용을 나눌 때 써요.', 'set.seed(1)\nsample(1:100, 5)', { k: '무작위 추출 뽑기 표본 훈련 검증' }]
  ]);

  add('표 만들고 살피기', [
    ['data.frame', '열마다 이름을 붙여 표를 만들어요.', 'data.frame(day = c("월", "화"),\n           tmax = c(31.2, 33.5))', { k: '데이터프레임 표 만들기' }],
    ['list', '종류와 길이가 다른 것들을 한데 담아요.', 'list(site = "A지점", tmax = c(31.2, 33.5))', { k: '리스트 목록 묶기' }],
    ['head', '앞 6줄을 보여 줘요. n으로 줄 수를 바꿔요.', 'head(airquality, n = 3)', { k: '앞부분 미리 보기' }],
    ['str', '변수마다 이름과 자료형을 보여 줘요.', 'str(iris)', { k: '구조 자료형 확인 structure' }],
    ['dim', '행과 열이 몇 개인지 알려 줘요.', 'dim(airquality)', { k: '크기 행 열 개수' }],
    ['nrow', '행이 몇 개인지 알려 줘요. 열은 ncol()이에요.', 'nrow(airquality)\nncol(airquality)', { k: '행 개수 줄 ncol' }],
    ['names', '열 이름을 보여 줘요.', 'names(airquality)', { k: '열 이름 변수 이름' }],
    ['summary', '자료나 모형을 요약해요. 숫자면 최솟값·사분위수·평균이 나와요.', 'summary(airquality$Temp)', { k: '요약 통계 사분위수' }],
    ['View', '표를 새 창에서 펼쳐 봐요. V는 대문자예요.', 'View(iris)', { k: '표 보기 창', local: true, note: 'RStudio에서 실행하면 표 창이 열려요. 이 페이지에서는 head()를 쓰세요.' }],
    ['is.na', '값이 비었는지(NA) 하나씩 확인해요.', 'x <- c(3, NA, 5)\nis.na(x)\nsum(is.na(x))', { k: '결측치 빈칸 확인' }],
    ['na.omit', '빈 값(NA)이 있는 행을 빼요. 몇 줄이 빠졌는지 꼭 보세요.', 'nrow(airquality)\nnrow(na.omit(airquality))', { k: '결측치 제거 빈칸 삭제' }],
    ['factor', '값을 범주로 바꿔요. 집단을 나누는 변수에 써요.', 'x <- factor(c("상", "하", "상"))\nlevels(x)', { k: '범주형 요인 집단 levels' }],
    ['as.numeric', '글자로 저장된 숫자를 진짜 숫자로 바꿔요.', 'as.numeric("12.5") + 1', { k: '숫자로 바꾸기 변환 문자' }],
    ['as.Date', '글자를 날짜로 바꿔요. 그래야 날짜끼리 계산할 수 있어요.', 'as.Date("2027-03-02") + 7', { k: '날짜 바꾸기 변환' }],
    ['as.vector', '이름이나 표 모양을 떼고 값만 남겨요.', 'tab <- table(c("a", "b", "a"))\nas.vector(tab)', { k: '벡터로 바꾸기 변환' }],
    ['as.data.frame', '행렬이나 표를 데이터프레임으로 바꿔요.', 'as.data.frame(table(iris$Species))', { k: '데이터프레임으로 바꾸기 변환' }],
    ['as', '다른 종류의 자료로 바꿔요. 연관규칙에서 거래 자료를 만들 때 썼어요.', 'as("3", "numeric")', { k: '형 변환 거래 transactions' }]
  ]);

  add('고르고 묶고 합치기', [
    ['subset', '조건에 맞는 행과 필요한 열만 골라요.', 'subset(airquality, Temp > 95,\n       select = c(Temp, Month, Day))', { k: '조건 행 고르기 추출' }],
    ['order', '정렬했을 때의 줄 번호를 알려 줘요. 표를 정렬할 때 써요.', 'top <- iris[order(-iris$Sepal.Length), ]\nhead(top, 2)', { k: '정렬 순위 표 내림차순' }],
    ['merge', '같은 열을 기준으로 두 표를 합쳐요.', 'a <- data.frame(id = 1:2, yield = c(500, 520))\nb <- data.frame(id = 1:2, soc = c(15, 17))\nmerge(a, b, by = "id")', { k: '합치기 결합 조인 join' }],
    ['cbind', '옆으로 이어 붙여요.', 'cbind(a = 1:2, b = 3:4)', { k: '열 붙이기 옆으로 합치기' }],
    ['rbind', '아래로 이어 붙여요.', 'rbind(a = 1:2, b = 3:4)', { k: '행 붙이기 아래로 합치기' }],
    ['cut', '숫자를 구간으로 나눠 이름을 붙여요.', 'cut(c(21, 24, 27), breaks = c(-Inf, 23, 25, Inf),\n    labels = c("낮음", "중간", "높음"))', { k: '구간 나누기 등급 범주' }],
    ['split', '집단별로 나눠 리스트로 만들어요.', 'split(c(10, 20, 30), c("a", "b", "a"))', { k: '나누기 집단별' }],
    ['tapply', '집단마다 같은 계산을 해요.', 'tapply(airquality$Temp, airquality$Month, mean)', { k: '집단별 계산 평균 월별' }],
    ['aggregate', '집단마다 계산해 표로 만들어요.', 'aggregate(Temp ~ Month, data = airquality, FUN = mean)', { k: '집단별 요약 평균 표' }],
    ['apply', '행(1)이나 열(2)마다 같은 계산을 해요.', 'apply(iris[, 1:4], 2, mean)', { k: '행마다 열마다 계산' }],
    ['sapply', '하나씩 함수를 적용하고 결과를 모아요.', 'sapply(c(1, 4, 9), sqrt)', { k: '하나씩 적용 반복' }],
    ['colMeans', '열마다 평균을 구해요.', 'colMeans(iris[, 1:4])', { k: '열 평균' }],
    ['colSums', '열마다 합을 구해요. is.na()와 함께 쓰면 빈칸 수를 세요.', 'colSums(is.na(airquality))', { k: '열 합계 결측치 개수' }],
    ['rowMeans', '행마다 평균을 구해요.', 'rowMeans(iris[1:3, 1:4])', { k: '행 평균' }],
    ['rowSums', '행마다 합을 구해요.', 'rowSums(iris[1:3, 1:4])', { k: '행 합계' }],
    ['sweep', '행이나 열마다 정한 값을 빼거나 곱해요.', 'm <- matrix(1:4, nrow = 2)\nsweep(m, 2, c(10, 100), "*")', { k: '열마다 곱하기 빼기' }],
    ['t', '표의 행과 열을 바꿔요.', 't(matrix(1:6, nrow = 2))', { k: '전치 행 열 바꾸기' }],
    ['diag', '행렬의 대각선 값을 꺼내요. 맞게 분류한 수를 셀 때 써요.', 'm <- matrix(c(9, 1, 2, 8), nrow = 2)\nsum(diag(m)) / sum(m)', { k: '대각선 정확도' }],
    ['unlist', '리스트를 풀어 벡터 하나로 만들어요.', 'unlist(list(1:2, 5))', { k: '리스트 풀기 벡터' }],
    ['filter', '조건에 맞는 행을 골라요.', 'library(dplyr)\niris |> filter(Sepal.Length > 7.6)', { k: '행 고르기 조건', pkg: 'dplyr' }],
    ['mutate', '새 열을 만들거나 있던 열을 고쳐요.', 'library(dplyr)\nairquality |>\n  mutate(TempC = (Temp - 32) * 5 / 9) |>\n  head(3)', { k: '열 만들기 추가', pkg: 'dplyr' }],
    ['group_by', '집단을 정해요. 뒤에 summarise()를 이어 써요.', 'library(dplyr)\niris |>\n  group_by(Species) |>\n  summarise(평균 = mean(Sepal.Length))', { k: '집단 나누기 그룹', pkg: 'dplyr' }],
    ['summarise', '여러 행을 요약값 한 줄로 줄여요.', 'library(dplyr)\niris |>\n  summarise(평균 = mean(Sepal.Length), 개수 = n())', { k: '요약 집계', pkg: 'dplyr' }],
    ['n', '지금 집단의 행 수를 세요. summarise() 안에서 써요.', 'library(dplyr)\niris |>\n  group_by(Species) |>\n  summarise(개수 = n())', { k: '개수 세기', pkg: 'dplyr' }],
    ['arrange', '행을 정렬해요.', 'library(dplyr)\niris |> arrange(Sepal.Length) |> head(3)', { k: '정렬 오름차순', pkg: 'dplyr' }],
    ['desc', '큰 값부터 정렬하게 해요. arrange() 안에서 써요.', 'library(dplyr)\niris |> arrange(desc(Sepal.Length)) |> head(3)', { k: '내림차순 정렬 큰 순서', pkg: 'dplyr' }]
  ]);

  add('조건·출력·글자', [
    ['ifelse', '값마다 조건을 보고 둘 중 하나로 바꿔요.', 'ifelse(c(31, 34, 35) >= 33, "폭염", "정상")', { k: '조건 바꾸기 만약' }],
    ['print', '값을 화면에 보여 줘요. 반복문 안에서는 꼭 필요해요.', 'for (i in 1:2) print(i)', { k: '출력 보여 주기' }],
    ['paste', '글자를 띄어쓰기로 이어 붙여요.', 'paste("강수량", 12, "mm")', { k: '글자 붙이기 문자열' }],
    ['paste0', '글자를 빈칸 없이 이어 붙여요.', 'paste0("week", 1:3)', { k: '글자 붙이기 빈칸 없이 문자열' }],
    ['substr', '글자의 일부를 잘라 내요. 날짜에서 월을 뽑을 때 써요.', 'substr("2025-07-15", 6, 7)', { k: '글자 자르기 월 뽑기 문자열' }],
    ['nchar', '글자 수를 세요.', 'nchar("기후변화")', { k: '글자 수 길이 문자열' }],
    ['sub', '처음 찾은 글자 하나만 바꿔요.', 'sub("a", "A", "banana")', { k: '글자 바꾸기 치환 문자열' }],
    ['gsub', '찾은 글자를 모두 바꿔요. 단위를 지울 때 써요.', 'gsub("mm", "", c("12mm", "3mm"))', { k: '글자 바꾸기 모두 단위 지우기 치환 문자열' }],
    ['strsplit', '글자를 기준에 따라 나눠요. 결과는 리스트예요.', 'strsplit("비가 많이 왔다", " ")', { k: '글자 나누기 단어 문자열' }],
    ['stopifnot', '조건이 틀리면 거기서 멈춰요. 자료를 점검할 때 써요.', 'x <- c(1, 2, 3)\nstopifnot(length(x) == 3)\n"통과"', { k: '점검 확인 멈춤 검사' }]
  ]);

  add('파일과 웹 자료', [
    ['read.csv', 'CSV 파일을 표로 불러와요.', 'farm <- read.csv("farm.csv")\nhead(farm, 2)', { k: '파일 읽기 불러오기 엑셀' }],
    ['write.csv', '표를 CSV 파일로 저장해요.', 'write.csv(head(iris), "my.csv", row.names = FALSE)\nlist.files(pattern = "my")', { k: '파일 저장 내보내기' }],
    ['list.files', '작업 폴더에 있는 파일 이름을 보여 줘요.', 'list.files(pattern = "farm")', { k: '파일 목록 폴더' }],
    ['read_excel', '엑셀 파일(.xlsx)을 표로 불러와요.', 'library(readxl)\nexcel <- read_excel("data.xlsx", sheet = 1)', { k: '엑셀 xlsx 읽기', pkg: 'readxl', local: true, note: '내 컴퓨터의 엑셀 파일이 필요해서 RStudio에서 실행해요.' }],
    ['fromJSON', 'JSON 자료를 R의 표나 리스트로 바꿔요.', 'library(jsonlite)\nfromJSON(\'[{"site":"A","pm":12},{"site":"B","pm":20}]\')', { k: '제이슨 API 웹 자료', pkg: 'jsonlite' }],
    ['URLencode', '한글이나 특수기호를 주소에 쓸 수 있게 바꿔요.', 'URLencode("서울", reserved = TRUE)', { k: '주소 한글 API 인코딩' }],
    ['Sys.getenv', '컴퓨터에 따로 저장해 둔 값을 읽어요. 인증키를 숨길 때 써요.', 'Sys.setenv(MY_KEY = "연습용")\nSys.getenv("MY_KEY")', { k: '인증키 환경변수 비밀 API' }],
    ['read_html', '웹 페이지(HTML)를 읽어요.', 'library(rvest)\npage <- read_html("<h1>오늘의 날씨</h1>")\npage |> html_element("h1") |> html_text()', { k: '웹 페이지 크롤링 스크래핑', pkg: 'rvest' }],
    ['html_element', '웹 페이지에서 원하는 부분을 골라요.', 'library(rvest)\nread_html("<p>맑음</p>") |>\n  html_element("p") |>\n  html_text()', { k: '웹 태그 고르기 크롤링', pkg: 'rvest' }],
    ['html_text', '고른 부분에서 글자만 꺼내요.', 'library(rvest)\nread_html("<p>기온 <b>25</b>도</p>") |>\n  html_element("p") |>\n  html_text()', { k: '웹 글자 꺼내기 크롤링', pkg: 'rvest' }],
    ['html_table', '웹 페이지의 표를 데이터프레임으로 바꿔요.', 'library(rvest)\nread_html("<table><tr><th>월</th><th>비</th></tr>\n<tr><td>7</td><td>250</td></tr></table>") |>\n  html_element("table") |>\n  html_table()', { k: '웹 표 꺼내기 크롤링', pkg: 'rvest' }]
  ]);

  add('기본 그래프', [
    ['plot', '점이나 선으로 그려요. type = "l"이면 선이에요.', 'plot(airquality$Temp, airquality$Ozone,\n     xlab = "기온 (℉)", ylab = "오존 (ppb)")', { k: '산점도 선 그래프 그리기' }],
    ['lines', '이미 그린 그래프에 선을 더해요.', 'plot(1:5, c(3, 5, 4, 6, 8), type = "l", ylim = c(0, 9))\nlines(1:5, c(1, 2, 2, 4, 5), col = "red")', { k: '선 추가 겹치기' }],
    ['abline', '그래프에 직선을 더해요. h는 가로선, v는 세로선이에요.', 'plot(airquality$Temp, type = "l")\nabline(h = 90, col = "red", lty = 2)', { k: '기준선 가로선 회귀선 추가' }],
    ['legend', '그래프에 범례를 넣어요.', 'plot(1:5, type = "l", col = "tomato")\nlegend("topleft", legend = "최고기온",\n       col = "tomato", lty = 1)', { k: '범례 설명' }],
    ['text', '그래프 위 원하는 자리에 글자를 써요.', 'plot(1:3, 1:3)\ntext(2, 2, "가운데", pos = 3)', { k: '글자 넣기 이름표' }],
    ['barplot', '막대그래프를 그려요.', 'barplot(c(봄 = 200, 여름 = 700, 가을 = 250))', { k: '막대 그래프' }],
    ['hist', '히스토그램을 그려 자료가 퍼진 모양을 봐요.', 'hist(airquality$Temp, breaks = 10)', { k: '히스토그램 분포' }],
    ['boxplot', '상자그림으로 집단의 분포를 견줘요.', 'boxplot(Temp ~ Month, data = airquality)', { k: '상자그림 이상값 집단 비교' }],
    ['pairs', '변수마다 짝지어 산점도를 한꺼번에 그려요.', 'pairs(iris[, 1:3])', { k: '산점도 행렬 한꺼번에' }],
    ['par', '그림 설정을 바꿔요. mfrow = c(1, 2)는 두 개를 나란히 놓아요.', 'par(mfrow = c(1, 2))\nhist(iris$Sepal.Length, main = "꽃받침")\nhist(iris$Petal.Length, main = "꽃잎")\npar(mfrow = c(1, 1))', { k: '나란히 여러 그림 설정' }],
    ['interaction.plot', '두 요인의 상호작용을 선으로 그려요. 나란하지 않으면 의심해요.', 'farm <- read.csv("farm.csv")\ninteraction.plot(farm$region, farm$method, farm$yield,\n                 xlab = "지역", ylab = "평균 수량",\n                 trace.label = "방식")', { k: '상호작용 이원분산분석' }],
    ['wordcloud', '자주 나온 단어를 크게 그려요.', 'library(wordcloud)\nset.seed(1)\nwordcloud(c("가뭄", "비", "기온"), c(9, 5, 3), min.freq = 1)', { k: '워드클라우드 단어 구름 텍스트', pkg: 'wordcloud' }]
  ]);

  add('ggplot2 그래프', [
    ['ggplot', '그래프의 바탕을 만들어요. 여기에 +로 층을 더해요.', 'library(ggplot2)\nggplot(iris, aes(x = Sepal.Length, y = Petal.Length)) +\n  geom_point()', { k: '그래프 바탕 지지플롯', pkg: 'ggplot2' }],
    ['aes', '어떤 열을 가로축·세로축·색에 쓸지 연결해요.', 'library(ggplot2)\nggplot(iris, aes(x = Sepal.Length, y = Petal.Length,\n                 color = Species)) +\n  geom_point()', { k: '축 색 연결 매핑', pkg: 'ggplot2' }],
    ['geom_point', '점을 찍어 산점도를 그려요.', 'library(ggplot2)\nggplot(airquality, aes(Wind, Temp)) + geom_point()', { k: '산점도 점', pkg: 'ggplot2' }],
    ['geom_line', '선으로 이어요. 시간에 따른 변화에 알맞아요.', 'library(ggplot2)\nggplot(subset(airquality, Month == 7), aes(Day, Temp)) +\n  geom_line()', { k: '선 그래프', pkg: 'ggplot2' }],
    ['geom_bar', '막대를 그려요. 따로 정하지 않으면 개수를 세요.', 'library(ggplot2)\nfarm <- read.csv("farm.csv")\nggplot(farm, aes(x = region, fill = method)) +\n  geom_bar(position = "dodge")', { k: '막대 그래프 개수', pkg: 'ggplot2' }],
    ['geom_boxplot', '상자그림을 그려요.', 'library(ggplot2)\nggplot(iris, aes(Species, Sepal.Length)) + geom_boxplot()', { k: '상자그림 집단 비교', pkg: 'ggplot2' }],
    ['geom_smooth', '추세선을 더해요. method = "lm"이면 직선이에요.', 'library(ggplot2)\nggplot(airquality, aes(Wind, Temp)) +\n  geom_point() +\n  geom_smooth(method = "lm", formula = y ~ x)', { k: '추세선 회귀선', pkg: 'ggplot2' }],
    ['geom_hline', '가로 기준선을 더해요.', 'library(ggplot2)\nggplot(airquality, aes(Day, Temp)) +\n  geom_point() +\n  geom_hline(yintercept = 90, linetype = 2)', { k: '기준선 가로선', pkg: 'ggplot2' }],
    ['facet_wrap', '집단마다 작은 그래프로 나눠 그려요.', 'library(ggplot2)\nggplot(airquality, aes(Day, Temp)) +\n  geom_line() +\n  facet_wrap(~ Month)', { k: '화면 나누기 집단별', pkg: 'ggplot2' }],
    ['labs', '제목과 축 이름을 정해요.', 'library(ggplot2)\nggplot(airquality, aes(Wind, Temp)) +\n  geom_point() +\n  labs(title = "바람과 기온", x = "풍속 (mph)", y = "기온 (℉)")', { k: '제목 축 이름 범례 이름', pkg: 'ggplot2' }],
    ['theme_minimal', '배경을 깔끔하게 바꿔요.', 'library(ggplot2)\nggplot(airquality, aes(Wind, Temp)) +\n  geom_point() +\n  theme_minimal()', { k: '배경 테마 꾸미기', pkg: 'ggplot2' }]
  ]);

  add('요약통계와 분포', [
    ['mean', '평균을 구해요. 빈 값이 있으면 na.rm = TRUE를 써요.', 'mean(c(31, 34, 35))\nmean(airquality$Ozone, na.rm = TRUE)', { k: '평균' }],
    ['median', '크기순으로 놓았을 때 한가운데 값이에요.', 'median(c(21, 22, 60))', { k: '중앙값 중간' }],
    ['sd', '표준편차예요. 값이 평균에서 얼마나 흩어졌는지 보여 줘요.', 'sd(c(21, 25, 29))', { k: '표준편차 흩어짐' }],
    ['IQR', '가운데 절반이 퍼진 폭이에요. 이상값에 덜 흔들려요.', 'IQR(airquality$Temp)', { k: '사분위범위 흩어짐' }],
    ['quantile', '아래에서 몇 % 자리에 있는 값인지 알려 줘요.', 'quantile(airquality$Temp, probs = c(0.05, 0.5, 0.95))', { k: '분위수 백분위 퍼센트' }],
    ['range', '가장 작은 값과 가장 큰 값을 함께 보여 줘요.', 'range(airquality$Temp)', { k: '범위 최솟값 최댓값' }],
    ['table', '종류마다 몇 개인지 세요. 두 변수를 넣으면 교차표예요.', 'farm <- read.csv("farm.csv")\ntable(farm$region, farm$method)', { k: '빈도표 교차표 개수 세기' }],
    ['prop.table', '빈도표를 비율로 바꿔요. 1은 행마다, 2는 열마다예요.', 'tab <- table(c("예", "예", "아니오", "예"))\nprop.table(tab)', { k: '비율 백분율 퍼센트' }],
    ['scale', '평균 0, 표준편차 1로 맞춰요. 단위가 다른 변수를 견줄 때 써요.', 'scale(c(21, 25, 29))[, 1]', { k: '표준화 z점수' }],
    ['boxplot.stats', '상자그림의 이상값 후보를 숫자로 알려 줘요.', 'boxplot.stats(airquality$Ozone)$out', { k: '이상값 상자그림' }],
    ['pnorm', '정규분포에서 그 값 이하일 확률이에요.', 'pnorm(27, mean = 25, sd = 2)', { k: '정규분포 확률' }],
    ['qnorm', '정규분포에서 그 확률이 되는 값이에요. pnorm()의 반대예요.', 'qnorm(0.95, mean = 25, sd = 2)', { k: '정규분포 분위수' }],
    ['qqnorm', '점이 직선에 가까우면 정규분포에 가까워요.', 'qqnorm(iris$Sepal.Width)\nqqline(iris$Sepal.Width, col = "red")', { k: '정규성 QQ 그림' }],
    ['qqline', 'qqnorm() 그림에 기준 직선을 더해요.', 'qqnorm(airquality$Temp)\nqqline(airquality$Temp, col = "red")', { k: '정규성 QQ 기준선' }],
    ['shapiro.test', '정규분포에서 나온 자료로 볼 수 있는지 검정해요. p값이 작으면 정규분포로 보기 어려워요.', 'shapiro.test(iris$Sepal.Width)', { k: '정규성 검정 샤피로' }]
  ]);

  add('집단 비교와 검정', [
    ['t.test', '두 집단의 평균이 다른지 검정해요. paired = TRUE면 짝지은 비교예요.', 'farm <- read.csv("farm.csv")\nt.test(yield ~ method, data = farm)', { k: 't검정 티검정 평균 비교 두 집단 대응표본 p값' }],
    ['aov', '세 집단 이상의 평균을 한꺼번에 비교해요(분산분석).', 'farm <- read.csv("farm.csv")\nsummary(aov(yield ~ region, data = farm))', { k: '분산분석 ANOVA 아노바 세 집단' }],
    ['TukeyHSD', '분산분석 뒤에 어느 집단끼리 다른지 둘씩 비교해요.', 'farm <- read.csv("farm.csv")\nfarm$region <- factor(farm$region)\nTukeyHSD(aov(yield ~ region, data = farm))', { k: '사후검정 튜키 다중비교' }],
    ['oneway.test', '집단마다 흩어짐이 달라도 쓸 수 있는 분산분석이에요.', 'farm <- read.csv("farm.csv")\noneway.test(yield ~ region, data = farm)', { k: '웰치 분산분석 Welch' }],
    ['bartlett.test', '집단들의 분산이 같은지 검정해요.', 'farm <- read.csv("farm.csv")\nbartlett.test(yield ~ region, data = farm)', { k: '등분산 검정 바틀렛' }],
    ['prop.test', '비율이 서로 다른지 검정해요. 앞이 해당하는 수, 뒤가 전체 수예요.', 'prop.test(c(45, 30), c(60, 60))', { k: '비율 검정' }],
    ['chisq.test', '두 범주형 변수가 관련 있는지 검정해요(카이제곱).', 'farm <- read.csv("farm.csv")\nchisq.test(table(farm$region, farm$insurance))', { k: '카이제곱 독립성 검정 범주 교차표' }]
  ]);

  add('상관과 회귀', [
    ['cor', '상관계수예요. −1과 1 사이이고, 0이면 직선 관계가 없어요.', 'cor(iris$Sepal.Length, iris$Petal.Length)', { k: '상관계수 관계' }],
    ['cor.test', '상관계수와 함께 p값, 신뢰구간을 구해요.', 'cor.test(airquality$Temp, airquality$Wind)', { k: '상관분석 검정 p값' }],
    ['lm', '직선이나 평면을 맞춰요(회귀분석). 결과 ~ 설명변수로 써요.', 'fit <- lm(Temp ~ Wind, data = airquality)\nfit', { k: '회귀분석 선형 모형 기울기 다중회귀' }],
    ['coef', '모형의 절편과 기울기를 꺼내요.', 'coef(lm(Temp ~ Wind, data = airquality))', { k: '회귀계수 기울기 절편' }],
    ['confint', '계수의 95% 신뢰구간을 구해요.', 'confint(lm(Temp ~ Wind, data = airquality))', { k: '신뢰구간 계수' }],
    ['predict', '만든 모형으로 새 값을 예측해요.', 'fit <- lm(Temp ~ Wind, data = airquality)\npredict(fit, data.frame(Wind = c(5, 10)))', { k: '예측 새 자료' }],
    ['fitted', '모형이 원래 자료에 대해 예측한 값이에요.', 'fit <- lm(Temp ~ Wind, data = airquality)\nhead(fitted(fit), 3)', { k: '적합값 예측값' }],
    ['residuals', '잔차예요. 실제 값에서 예측값을 뺀 것이에요.', 'fit <- lm(Temp ~ Wind, data = airquality)\nhead(residuals(fit), 3)', { k: '잔차 오차' }],
    ['AIC', '모형을 견주는 점수예요. 같은 자료라면 작을수록 좋아요.', 'm1 <- lm(Temp ~ Wind, data = airquality)\nm2 <- lm(Temp ~ Wind + Month, data = airquality)\nAIC(m1, m2)', { k: '모형 비교 선택' }],
    ['reformulate', '변수 이름(글자)으로 식을 만들어요.', 'reformulate(c("Wind", "Month"), response = "Temp")', { k: '식 만들기 formula' }]
  ]);

  add('분류와 예측', [
    ['knn', '가까운 이웃 k개의 다수결로 분류해요.', 'library(class)\nset.seed(1)\nidx <- sample(1:150, 105)\nx <- scale(iris[, 1:4])\npred <- knn(x[idx, ], x[-idx, ], iris$Species[idx], k = 5)\nmean(pred == iris$Species[-idx])', { k: '최근접 이웃 분류', pkg: 'class' }],
    ['knn.cv', '하나씩 빼고 맞혀 보며 kNN을 평가해요.', 'library(class)\nset.seed(1)\npred <- knn.cv(scale(iris[, 1:4]), iris$Species, k = 5)\nmean(pred == iris$Species)', { k: '교차검증 이웃 k 고르기', pkg: 'class' }],
    ['rpart', '질문을 따라 나누는 의사결정나무를 만들어요.', 'library(rpart)\nrpart(Species ~ ., data = iris)', { k: '의사결정나무 분류 회귀나무', pkg: 'rpart' }],
    ['prune', '의사결정나무의 가지를 쳐서 단순하게 만들어요.', 'library(rpart)\nbig <- rpart(Species ~ ., data = iris, cp = 0)\nprune(big, cp = 0.45)', { k: '가지치기 과적합', pkg: 'rpart' }],
    ['naiveBayes', '나이브 베이즈로 분류해요. 집단별 확률을 곱해 판단해요.', 'library(e1071)\nnb <- naiveBayes(Species ~ ., data = iris)\ntable(predict(nb, iris), iris$Species)', { k: '나이브 베이즈 확률 분류', pkg: 'e1071' }],
    ['svm', '두 집단 사이의 길을 가장 넓게 나누는 경계를 찾아요.', 'library(e1071)\nsv <- svm(Species ~ ., data = iris)\ntable(predict(sv, iris), iris$Species)', { k: '서포트 벡터 머신 분류 경계', pkg: 'e1071' }],
    ['nnet', '층이 하나인 작은 신경망을 만들어요.', 'library(nnet)\nset.seed(1)\nnet <- nnet(Species ~ ., data = iris, size = 3,\n            decay = 0.01, trace = FALSE)\ntable(predict(net, iris, type = "class"), iris$Species)', { k: '신경망 인공지능 분류', pkg: 'nnet' }]
  ]);

  add('군집과 연관규칙', [
    ['kmeans', '비슷한 것끼리 k개로 묶어요. 먼저 표준화하세요.', 'set.seed(1)\nkm <- kmeans(scale(iris[, 1:4]), centers = 3, nstart = 25)\nkm$size', { k: 'K평균 군집 묶기' }],
    ['dist', '모든 짝의 거리를 구해요.', 'dist(matrix(c(0, 3, 0, 4), nrow = 2))', { k: '거리 유클리드 군집' }],
    ['hclust', '가까운 것부터 차례로 묶어요(계층적 군집).', 'hc <- hclust(dist(scale(mtcars[1:8, 1:4])), method = "ward.D2")\nplot(hc)', { k: '계층적 군집 덴드로그램 나무' }],
    ['cutree', '계층적 군집을 k개로 잘라요.', 'hc <- hclust(dist(scale(mtcars[1:6, 1:4])))\ncutree(hc, k = 2)', { k: '군집 자르기 개수' }],
    ['rect.hclust', '덴드로그램 위에 군집을 네모로 표시해요.', 'hc <- hclust(dist(scale(mtcars[1:8, 1:4])))\nplot(hc)\nrect.hclust(hc, k = 3, border = "red")', { k: '덴드로그램 네모 군집 표시' }],
    ['apriori', '함께 자주 나타나는 규칙을 찾아요(연관규칙).', 'library(arules)\nb <- list(c("비", "우산"), c("비", "우산", "장화"), "모자")\nr <- apriori(as(b, "transactions"),\n             parameter = list(supp = 0.5, conf = 0.8, minlen = 2),\n             control = list(verbose = FALSE))\ninspect(r)', { k: '연관규칙 장바구니 지지도 신뢰도 향상도 inspect', pkg: 'arules' }],
    ['itemFrequency', '항목마다 나타난 비율을 구해요.', 'library(arules)\nb <- list(c("비", "우산"), c("비", "장화"), "모자")\nitemFrequency(as(b, "transactions"))', { k: '연관규칙 항목 비율', pkg: 'arules' }]
  ]);

  add('시계열', [
    ['stl', '시계열을 추세·계절·나머지로 나눠요.', 'plot(stl(co2, s.window = "periodic"))', { k: '추세 계절 분해' }],
    ['start', '시계열이 시작하는 때를 알려 줘요.', 'start(co2)', { k: '시계열 시작' }],
    ['end', '시계열이 끝나는 때를 알려 줘요.', 'end(co2)', { k: '시계열 끝' }],
    ['frequency', '한 주기에 값이 몇 개인지 알려 줘요. 월 자료면 12예요.', 'frequency(co2)', { k: '시계열 주기' }]
  ]);
})();
