/* 파트 Ⅳ 데이터마이닝과 종합 실습 — 19~27회차 */
window.LESSONS.push(
{
  n: 19, part: 'Ⅳ', classMin: 150, title: '분류의 시작: K-최근접 이웃', subtitle: '훈련·검증 나누기, 정오분류표, kNN',
  tags: ['🏷️ 분류', '👥 kNN'], hook: '새로 핀 꽃의 품종을 자만 가지고 맞힐 수 있을까?',
  goals: ['훈련용과 검증용 자료를 나누는 이유를 안다.', '정오분류표에서 정확도·민감도를 계산한다.', 'kNN의 원리를 설명하고 실행한다.'],
  slides: [
    { kicker: 'MINING', title: '데이터마이닝의 네 가지 질문', min: 15, layout: 'stack',
      html: CARDS(4, [['🏷️', '분류', '어느 집단일까?<br>19~21회차'], ['📈', '예측', '값이 얼마일까?<br>17·18·20회차'], ['🫧', '군집', '비슷한 것끼리 묶으면?<br>22회차'], ['🧺', '연관', '무엇이 함께 나타날까?<br>23회차']]) + LEAD('분류와 예측은 <b>정답이 있는 자료</b>로 배우고(지도학습), 군집과 연관은 <b>정답 없이</b> 패턴을 찾아요(비지도학습).'),
      widget: { type: 'sort', q: '정답(이름표)이 있을까요?', bins: ['지도학습', '비지도학습'], items: [
        { text: '병든 잎·건강한 잎으로 표시된 사진으로 병 판별하기', bin: 0, why: '병/건강이라는 정답이 있어요.' },
        { text: '기후가 비슷한 시·군끼리 묶기', bin: 1, why: '미리 정해진 묶음이 없어요.' }] } },
    { kicker: 'SPLIT', title: '배운 문제로 시험 보면 안 돼요', min: 18,
      html: LEAD('자료를 <b>훈련용</b>(모형 만들기)과 <b>검증용</b>(성적 확인)으로 나눠요. 보통 7:3이나 8:2로 나눠요.') + '<ul><li><code>set.seed(1234)</code>: 무작위로 나눠도 <b>매번 같은 결과</b>가 나오게 해요.</li><li><b>과적합</b>: 훈련 자료만 외워서 새 자료에 약한 상태예요.</li></ul>' + NOTE('날씨처럼 시간 순서가 있는 자료는 무작위로 섞지 말고 <b>앞 기간으로 훈련, 뒤 기간으로 검증</b>하세요.', 'warn'),
      widget: { type: 'quiz', q: '훈련용 정확도 100%, 검증용 정확도 62%입니다. 무슨 일이 일어났을까요?', options: ['아주 좋은 모형이다', '훈련 자료에 과적합됐다', '검증 자료가 너무 많다'], answer: 1, explain: '새 자료에 통하지 않으면 쓸모가 없어요.', hint: '두 성적의 차이에 주목하세요.' } },
    { kicker: 'METRICS', title: '정오분류표 읽기', min: 18,
      html: TABLE(['', '실제: 가뭄', '실제: 정상'], [['<b>예측: 가뭄</b>', '8 (맞힘)', '5 (헛경보)'], ['<b>예측: 정상</b>', '2 (놓침)', '85 (맞힘)']]) + '<ul><li><b>정확도</b> = (8 + 85) ÷ 100 = 93%</li><li><b>민감도(재현율)</b> = 8 ÷ (8 + 2) = 80%: 실제 가뭄을 얼마나 잡았나</li><li><b>정밀도</b> = 8 ÷ (8 + 5) ≈ 62%: 가뭄이라고 한 것 중 얼마나 맞았나</li></ul>',
      widget: { type: 'quiz', q: '위의 100일에서 매일 “정상”이라고만 예측하면 정확도는?', options: ['0%', '50%', '90%', '93%'], answer: 2, explain: '정상인 날이 90일이라 정확도는 90%예요. 하지만 가뭄은 <b>하나도 못 잡아요</b>. 드문 사건은 정확도만 보면 안 돼요.', hint: '실제로 정상인 날은 5 + 85일이에요.' } },
    { kicker: 'kNN', title: '가까운 이웃에게 물어보기', min: 20,
      html: LEAD('새 점에서 가장 가까운 <b>k개</b>를 찾아 다수결로 정해요.') + '<ul><li>k가 너무 작으면 <b>튀는 값</b>에 흔들려요.</li><li>k가 너무 크면 <b>세밀한 경계</b>가 뭉개져요.</li></ul>' + NOTE('거리를 재는 방법이라 <b>단위 맞추기(표준화)</b>가 중요해요. 강수(수백 mm)와 기온(수십 ℃)을 그대로 넣으면 강수가 거리를 좌우해요.', 'warn'),
      widget: { type: 'knn' } },
    { kicker: '실습 1', title: '붓꽃 품종 분류하기', min: 28, layout: 'stack',
      html: LEAD('<b>iris</b>: 붓꽃 3품종 150송이의 꽃받침·꽃잎 길이와 너비(cm)예요. 표준화 기준은 <b>훈련 자료에서만</b> 구해요.') + '<p><code>sample(1:150, 105)</code>는 1~150에서 번호 105개를 무작위로 뽑아요. <code>x[idx, ]</code>는 뽑힌 행(훈련), <code>x[-idx, ]</code>는 <b>그 행을 뺀 나머지</b>(검증)예요. <code>diag()</code>는 표의 대각선, 곧 맞힌 수예요.</p>',
      widget: RC`
library(class)
set.seed(1234)
idx <- sample(1:150, 105)              # 70% 추출
mu <- colMeans(iris[idx, 1:4])
s  <- apply(iris[idx, 1:4], 2, sd)
x  <- scale(iris[, 1:4], center = mu, scale = s)

pred <- knn(train = x[idx, ], test = x[-idx, ],
            cl = iris$Species[idx], k = 3)
tab <- table(예측 = pred, 실제 = iris$Species[-idx])
tab
sum(diag(tab)) / sum(tab)              # 정확도
` },
    { kicker: '실습 2', title: 'k를 바꾸며 비교하기', min: 23, layout: 'stack',
      html: LEAD('한 번 나눈 결과는 운에 좌우돼요. <code>knn.cv()</code> 는 한 송이씩 빼고 맞혀 보는 <b>교차검증</b>을 해 줘요. (여기서는 간단히 전체 자료로 표준화했어요. 엄밀하게는 매번 훈련 자료로만 기준을 구해요.)'),
      widget: RC({ task: 'k = 1, 3, …, 25의 정확도를 구해 그래프로 그리세요.', title: 'R · k 고르기', sol: RS`
library(class)
set.seed(1234)
x <- scale(iris[, 1:4])
ks <- seq(1, 25, by = 2)

acc <- sapply(ks, function(k) {
  pred <- knn.cv(train = x, cl = iris$Species,
                 k = k)
  mean(pred == iris$Species)
})
round(acc, 3)
plot(ks, acc, type = "b", xlab = "이웃 수 k",
     ylab = "교차검증 정확도")
` })`
library(class)
set.seed(1234)
x <- scale(iris[, 1:4])
ks <- seq(1, 25, by = 2)

acc <- sapply(ks, function(k) {
  pred <- knn.cv(train = x, cl = iris$Species,
                 k = ___)
  mean(pred == iris$___)
})
round(acc, 3)
plot(ks, acc, type = "b", xlab = "이웃 수 k",
     ylab = "교차검증 정확도")
` }
  ],
  summary: ['훈련용으로 만들고 <b>검증용으로 평가</b>한다', '드문 사건은 정확도만 보지 말고 <b>민감도·정밀도</b>를 본다', 'kNN은 표준화한 뒤 이웃의 다수결로 정한다'],
  exit: '가뭄 경보에서 “놓침”과 “헛경보” 중 무엇이 더 큰 문제일까요?',
  homework: '오늘 코드에서 꽃잎 변수 두 개만 써서 다시 분류하고 정확도를 비교해 보세요.'
},
{
  n: 20, part: 'Ⅳ', classMin: 150, title: '의사결정나무', subtitle: '질문을 이어 가며 분류하고 예측하기',
  tags: ['🌳 의사결정나무', '✂️ 가지치기'], hook: '농민에게 설명할 수 있는 인공지능 모형이 있을까?',
  goals: ['나무가 기준을 고르는 원리를 안다.', 'rpart로 분류나무와 회귀나무를 만든다.', '가지치기로 과적합을 줄인다.'],
  slides: [
    { kicker: 'IDEA', title: '스무고개처럼 나누기', min: 18,
      html: LEAD('“기온이 25℃보다 높은가?” 같은 질문으로 자료를 둘로 나누고, 이를 되풀이해요.') + '<ul><li><b>뿌리</b>: 첫 질문</li><li><b>가지</b>: 예/아니오</li><li><b>잎</b>: 마지막 답</li></ul>' + NOTE('👍 규칙이 눈에 보여 <b>설명하기 쉬워요</b>.', 'ok') + NOTE('👎 자료가 조금만 바뀌어도 나무 모양이 크게 달라질 수 있어요.', 'warn'),
      widget: { type: 'quiz', q: '나무가 좋은 질문을 고르는 기준은?', options: ['질문이 짧은 것', '나눈 뒤 각 묶음에 같은 종류가 많이 모이는 것', '나눈 두 묶음의 개수가 똑같은 것'], answer: 1, explain: '섞인 정도를 <b>불순도</b>라고 해요. 나눈 뒤 불순도가 가장 많이 줄어드는 질문을 골라요.', hint: '깔끔하게 나뉜다는 것이 무슨 뜻일까요?' } },
    { kicker: 'GINI', title: '가장 좋은 기준 찾기', min: 22,
      html: LEAD('<b>지니 불순도</b>는 두 종류일 때 2p(1 − p)예요. 한 종류만 있으면 0, 반반이면 0.5예요.') + '<p>막대를 움직여 불순도가 가장 낮은 기온 기준을 찾은 다음, 자동으로 찾은 값과 비교해 보세요.</p><p class="small muted">화면의 값은 나눈 두 묶음의 불순도를 점의 수만큼 반영해 평균한 값이에요.</p>',
      widget: { type: 'split' } },
    { kicker: 'DEMO', title: '붓꽃 분류나무', min: 23, layout: 'stack',
      html: LEAD('<code>rpart(정답 ~ ., 자료)</code> 에서 점(<code>.</code>)은 “나머지 모든 변수”를 뜻해요.'),
      widget: RC`
library(rpart)
set.seed(1234)
idx <- sample(1:150, 105)
tree <- rpart(Species ~ ., data = iris[idx, ])
tree

plot(tree, margin = 0.15, uniform = TRUE)
text(tree, use.n = TRUE)

pred <- predict(tree, iris[-idx, ], type = "class")
mean(pred == iris$Species[-idx])     # 검증 정확도
` },
    { kicker: '실습 1', title: '회귀나무로 수량 예측하기', min: 25, layout: 'stack',
      html: LEAD('정답이 숫자면 잎에 <b>평균값</b>이 들어가요. 예측 오차는 <b>RMSE</b>(오차 제곱 평균의 제곱근)로 재요.'),
      widget: RC`
library(rpart)
farm <- read.csv("farm.csv")
set.seed(1234)
idx <- sample(1:150, 105)
f <- yield ~ region + method + temp + rain + solar + soc

tree <- rpart(f, data = farm[idx, ])
reg  <- lm(f, data = farm[idx, ])

rmse <- function(y, p) sqrt(mean((y - p)^2))
y <- farm$yield[-idx]
c(평균만 = rmse(y, mean(farm$yield[idx])),
  나무   = rmse(y, predict(tree, farm[-idx, ])),
  회귀   = rmse(y, predict(reg, farm[-idx, ])))
round(tree$variable.importance)
` },
    { kicker: '3D', title: '회귀나무는 계단을 쌓는다', min: 10, layout: 'split-r',
      html: LEAD('회귀분석은 매끈한 <b>평면</b>, 회귀나무는 <b>계단</b>으로 예측해요. 질문할 때마다 칸이 나뉘고, 칸의 높이는 그 안의 평균이에요.') + '<ul><li>질문을 늘리면 계단이 점점 잘아져요.</li><li><b>배운 자료</b>의 오차는 계속 줄어요.</li><li><b>안 본 농가</b>의 오차는 어디서 가장 작나요?</li></ul>' + NOTE('안 본 농가의 오차는 한 곳씩 빼고 만든 나무로 그곳을 맞혀 잰 RMSE(kg/10a)예요. 다시 커지면 <b>과적합</b>이에요.') + '<p class="small muted">농가 150곳을 기온과 일사량만으로 예측했어요.</p>',
      widget: { type: 'stairs' } },
    { kicker: '실습 2', title: '가지치기로 단순하게', min: 32, layout: 'stack',
      html: LEAD('<b>cp</b>는 가지를 하나 더 뻗는 데 필요한 최소 개선 정도예요. cp가 클수록 나무가 작아져요. 교차검증 오차(xerror)가 가장 작은 cp에서 잘라요.'),
      widget: RC({ task: '교차검증 오차가 가장 작은 cp를 찾아 가지치기하세요.', title: 'R · 가지치기', sol: RS`
library(rpart)
farm <- read.csv("farm.csv")
set.seed(1234)
idx <- sample(1:150, 105)
big <- rpart(yield ~ region + method + temp + rain + solar + soc,
             data = farm[idx, ], cp = 0.001, minsplit = 6)

cpt <- big$cptable
best <- cpt[which.min(cpt[, "xerror"]), "CP"]
small <- prune(big, cp = best)

leaf <- function(m) sum(m$frame$var == "<leaf>")
c(큰나무 = leaf(big), 자른나무 = leaf(small))

rmse <- function(m, d) sqrt(mean((d$yield - predict(m, d))^2))
rbind(훈련 = c(큰나무 = rmse(big, farm[idx, ]),
               자른나무 = rmse(small, farm[idx, ])),
      검증 = c(rmse(big, farm[-idx, ]), rmse(small, farm[-idx, ])))
` })`
library(rpart)
farm <- read.csv("farm.csv")
set.seed(1234)
idx <- sample(1:150, 105)
big <- rpart(yield ~ region + method + temp + rain + solar + soc,
             data = farm[idx, ], cp = 0.001, minsplit = 6)

cpt <- big$cptable
best <- cpt[which.min(cpt[, "___"]), "CP"]
small <- prune(big, cp = ___)

leaf <- function(m) sum(m$frame$var == "<leaf>")
c(큰나무 = leaf(big), 자른나무 = leaf(small))

rmse <- function(m, d) sqrt(mean((d$yield - predict(m, d))^2))
rbind(훈련 = c(큰나무 = rmse(big, farm[idx, ]),
               자른나무 = rmse(small, farm[idx, ])),
      검증 = c(rmse(big, farm[-idx, ]), rmse(small, farm[-idx, ])))
` },
    { kicker: 'NEXT', title: '나무를 여러 그루 심으면: 랜덤 포레스트', min: 10,
      html: LEAD('자료와 변수를 조금씩 다르게 뽑아 나무를 수백 그루 만들고 <b>다수결이나 평균</b>으로 답해요. 한 그루보다 안정적이지만 규칙을 한눈에 보기는 어려워요.') + NOTE('R에서는 <code>randomForest</code> 나 <code>ranger</code> 패키지를 써요. 모형을 만드는 식은 rpart와 거의 같아요. 예측값을 꺼내는 방법은 패키지마다 달라서 도움말을 확인하세요.'),
      widget: { type: 'ox', items: [
        { q: '나무는 깊을수록 새 자료를 잘 맞힌다.', a: 'X', e: '너무 깊으면 과적합돼요. 가지치기가 필요해요.' },
        { q: '의사결정나무는 표준화를 꼭 해야 한다.', a: 'X', e: '한 번에 변수 하나의 크고 작음만 보므로 단위의 영향을 받지 않아요.' }] } }
  ],
  summary: ['나무는 <b>불순도를 가장 많이 줄이는 질문</b>을 고른다', '회귀나무의 성적은 RMSE로 비교한다', '큰 나무는 과적합되기 쉬워 <b>가지치기</b>한다'],
  exit: '내 전공에서 “규칙이 보이는 모형”이 꼭 필요한 경우를 적어 보세요.'
},
{
  n: 21, part: 'Ⅳ', classMin: 75, title: '나이브 베이즈·SVM·신경망', subtitle: '세 가지 분류 방법의 생각과 성적 비교',
  tags: ['🎲 베이즈', '🧠 신경망'], hook: '같은 문제를 다른 방법으로 풀면 답도 달라질까?',
  goals: ['세 방법의 핵심 생각을 한 문장으로 말한다.', '같은 검증 자료로 공정하게 비교한다.', '복잡한 모형이 늘 좋은 것은 아님을 안다.'],
  slides: [
    { kicker: 'IDEAS', title: '세 가지 방법, 세 가지 생각', min: 14,
      html: CARDS(1, [['🎲', '나이브 베이즈', '“이런 특징이면 어느 집단일 <b>확률</b>이 높지?” 특징들이 서로 독립이라고 단순하게 가정해요.'], ['🛣️', '서포트 벡터 머신(SVM)', '두 집단 사이에 <b>가장 넓은 길</b>을 내요. 커널을 쓰면 굽은 경계도 만들어요.'], ['🧠', '신경망', '입력에 <b>가중치</b>를 곱해 더하고 변환하기를 층층이 되풀이해요. 오차가 줄도록 가중치를 고쳐요.']]),
      widget: { type: 'sort', q: '어떤 방법의 설명일까요?', bins: ['베이즈', 'SVM', '신경망'], items: [
        { text: '경계에 가장 가까운 점들과의 거리를 넓힌다', bin: 1, why: '그 점들이 서포트 벡터예요.' },
        { text: '병든 밭과 건강한 밭에서 비가 온 비율을 각각 구해, 병일 확률을 계산한다', bin: 0, why: '집단별로 특징이 나올 확률을 구한 뒤 베이즈 정리로 뒤집어요.' },
        { text: '은닉층의 노드 수를 정해야 한다', bin: 2, why: 'nnet의 size가 은닉 노드 수예요.' }] } },
    { kicker: '3D', title: 'SVM: 위로 띄워서 나누기', min: 8, layout: 'split-r',
      html: LEAD('작물은 기온과 토양수분이 <b>알맞을 때</b> 잘 자라요. 그래서 잘 자란 밭이 가운데에 모여 있어요. 직선으로 나눌 수 있을까요?') + '<ul><li>① 평면에서는 직선으로 나뉘지 않아요.</li><li>② <b>높이</b>를 하나 더하면 위아래로 갈라져요.</li><li>③ 판으로 나누고 <b>길을 가장 넓게</b> 내요.</li><li>④ 위에서 보면 <b>굽은 경계</b>가 돼요.</li></ul>' + NOTE('이렇게 띄운 효과를 계산으로 얻는 방법이 <b>커널</b>이에요. 다음 실습의 <code>kernel = "radial"</code>은 점들이 서로 가까운 정도를 써서 더 자유로운 경계를 만들어요.') + '<p class="small muted">원리를 보여 주려고 만든 가상 자료예요. 두 변수는 표준화한 값이에요.</p>',
      widget: { type: 'lift' } },
    { kicker: '실습 1', title: '세 모형을 같은 자료로 비교', min: 20, layout: 'stack',
      html: LEAD('훈련·검증 자료를 <b>똑같이</b> 나눠야 공정한 비교예요. 신경망은 처음 가중치가 무작위라 seed를 고정해요.'),
      widget: RC`
library(e1071)
library(nnet)
set.seed(1234)
idx <- sample(1:150, 105)
tr <- iris[idx, ]
te <- iris[-idx, ]

nb  <- naiveBayes(Species ~ ., data = tr)
sv  <- svm(Species ~ ., data = tr, kernel = "radial")
net <- nnet(Species ~ ., data = tr, size = 3,
            decay = 0.01, maxit = 300, trace = FALSE)

acc <- function(p) round(mean(p == te$Species), 3)
c(베이즈 = acc(predict(nb, te)),
  SVM    = acc(predict(sv, te)),
  신경망 = acc(predict(net, te, type = "class")))
` },
    { kicker: '실습 2', title: '교차검증으로 다시 비교하기', min: 18, layout: 'stack',
      html: LEAD('검증 자료가 45송이뿐이면 한두 송이로 순위가 바뀌어요. <b>5겹 교차검증</b>으로 모든 자료를 한 번씩 시험해 봐요.') + '<p>코드를 짧게 하려고 두 방법만 비교해요. 앞 실습의 신경망 1.000도 45송이로 <b>한 번 잰 성적</b>이라, 늘 완벽하다는 뜻은 아니에요.</p>',
      widget: RC({ task: '다섯 조각 가운데 i번째를 검증용으로 쓰도록 빈칸을 채우세요.', title: 'R · 5겹 교차검증', sol: RS`
library(e1071)
set.seed(1234)
fold <- sample(rep(1:5, length.out = 150))

res <- sapply(1:5, function(i) {
  tr <- iris[fold != i, ]
  te <- iris[fold == i, ]
  nb <- naiveBayes(Species ~ ., data = tr)
  sv <- svm(Species ~ ., data = tr)
  c(베이즈 = mean(predict(nb, te) == te$Species),
    SVM    = mean(predict(sv, te) == te$Species))
})
round(res, 2)
round(rowMeans(res), 3)
` })`
library(e1071)
set.seed(1234)
fold <- sample(rep(1:5, length.out = 150))

res <- sapply(1:5, function(i) {
  tr <- iris[fold != ___, ]
  te <- iris[fold == ___, ]
  nb <- naiveBayes(Species ~ ., data = tr)
  sv <- svm(Species ~ ., data = tr)
  c(베이즈 = mean(predict(nb, te) == te$Species),
    SVM    = mean(predict(sv, te) == te$Species))
})
round(res, 2)
round(rowMeans(res), 3)
` },
    { kicker: 'CHOOSE', title: '어떤 모형을 고를까?', min: 10, layout: 'stack',
      html: TABLE(['방법', '좋은 점', '조심할 점'], [['kNN', '원리가 쉬움', '표준화 필요, 자료가 많으면 느림'], ['의사결정나무', '규칙이 보임', '자료가 바뀌면 모양이 흔들림'], ['나이브 베이즈', '빠르고 적은 자료에도 가능', '특징끼리 강하게 얽히면 약함'], ['SVM', '굽은 경계도 잘 나눔', 'cost·gamma 조정 필요'], ['신경망', '복잡한 관계를 배움', '자료가 많이 필요, 설명이 어려움']]) + NOTE('성적이 비슷하면 <b>더 단순하고 설명하기 쉬운 모형</b>을 고르세요.', 'ok') }
  ],
  summary: ['비교는 <b>같은 자료·같은 기준</b>으로', '자료가 적으면 교차검증이 더 믿을 만하다', '성적이 비슷하면 단순한 모형을 고른다'],
  exit: '내 전공에 분류가 필요하다면 어떤 방법을 쓰고 싶나요?'
},
{
  n: 22, part: 'Ⅳ', classMin: 150, title: '군집분석', subtitle: 'K-평균과 계층적 군집으로 비슷한 것끼리 묶기',
  tags: ['🫧 K-평균', '🌲 덴드로그램'], hook: '정답이 없는데 어떻게 묶음을 나눌까?',
  goals: ['K-평균의 배정–이동 과정을 설명한다.', '표준화와 군집 수 선택의 이유를 안다.', '군집의 특징을 요약해 이름을 붙인다.'],
  slides: [
    { kicker: 'K-MEANS', title: '배정하고, 옮기고, 되풀이하기', min: 25,
      html: '<ol><li>중심 k개를 무작위로 놓는다</li><li>각 점을 <b>가장 가까운 중심</b>에 배정한다</li><li>중심을 묶음의 <b>평균 위치</b>로 옮긴다</li><li>배정이 바뀌지 않을 때까지 2~3을 되풀이한다</li></ol>' + NOTE('처음 중심에 따라 결과가 달라질 수 있어요. R에서는 <code>nstart = 25</code> 로 여러 번 시작해 가장 좋은 결과를 골라요.', 'warn'),
      widget: { type: 'kmeans' } },
    { kicker: '3D', title: '변수가 셋이어도 원리는 같아요', min: 12, layout: 'split-r',
      html: LEAD('지점 60곳을 <b>기온·일사량·강수량</b>으로 묶어요. 변수가 늘어도 <b>배정 → 이동</b>을 되풀이하는 것은 같아요.') + '<ul><li><b>다음 단계</b>를 누르며 중심(◆)이 움직이는 길을 보세요.</li><li><b>중심을 다시 뽑으면</b> 결과가 달라지기도 해요.</li><li><b>표준화를 끄고</b> 끝까지 가면 어떻게 묶이나요?</li></ul>' + NOTE('강수량은 천 mm대, 기온은 십 ℃대예요. 그대로 거리를 재면 강수량이 거의 다 정해 버려요. 그래서 먼저 <code>scale()</code>로 <b>표준화</b>해요.', 'warn') + '<p class="small muted">원리를 보여 주려고 만든 가상 자료예요.</p>',
      widget: { type: 'kmeans3' } },
    { kicker: 'HOW MANY', title: '군집은 몇 개가 좋을까?', min: 20, layout: 'stack',
      html: LEAD('군집 수를 늘리면 군집 내 제곱합은 줄어들기 마련이에요. 줄어드는 속도가 <b>꺾이는 지점(엘보)</b>을 찾아요.'),
      widget: RC`
z <- scale(iris[, 1:4])       # 품종 정보는 빼고 표준화
set.seed(1234)
wss <- sapply(1:8, function(k)
  kmeans(z, centers = k, nstart = 25)$tot.withinss)
round(wss, 1)
plot(1:8, wss, type = "b", xlab = "군집 수 k",
     ylab = "군집 내 제곱합")
` },
    { kicker: 'HIERARCHY', title: '가까운 것부터 차례로 묶기', min: 20, layout: 'stack',
      html: LEAD('<b>계층적 군집</b>은 군집 수를 미리 정하지 않아요. 묶이는 순서가 나무 그림(<b>덴드로그램</b>)으로 나와요.'),
      widget: RC`
# 가상 지점 8곳의 기후 평년값
st <- data.frame(
  temp = c(14.3, 14.0, 13.6, 11.2, 10.8, 16.4, 16.1, 12.0),
  rain = c(1380, 1340, 1290, 1420, 1460, 1950, 1870, 1280),
  row.names = c("A","B","C","D","E","F","G","H"))

d <- dist(scale(st))                  # 표준화한 거리
hc <- hclust(d, method = "ward.D2")
plot(hc, hang = -1, xlab = "지점", ylab = "거리", sub = "",
     main = "덴드로그램")
rect.hclust(hc, k = 3, border = "red")
cutree(hc, k = 3)
` },
    { kicker: '실습 1', title: '묶음과 실제 품종 비교하기', min: 25, layout: 'stack',
      html: LEAD('군집분석은 품종을 모른 채 묶어요. 마지막에만 실제 품종과 비교해 봐요. 군집 번호 자체에는 뜻이 없어요. 엘보 그림만 보면 2개도 그럴듯하지만, 품종 수와 비교하려고 3개로 나눠요.'),
      widget: RC`
z <- scale(iris[, 1:4])
set.seed(1234)
km <- kmeans(z, centers = 3, nstart = 25)
km$size
table(군집 = km$cluster, 품종 = iris$Species)

plot(iris$Petal.Length, iris$Petal.Width,
     col = km$cluster + 1, pch = as.numeric(iris$Species),
     xlab = "꽃잎 길이 (cm)", ylab = "꽃잎 너비 (cm)",
     main = "색 = 군집, 모양 = 실제 품종")
` },
    { kicker: '실습 2', title: '농가 유형 나누고 이름 붙이기', min: 32, layout: 'stack',
      html: LEAD('군집을 만든 뒤에는 <b>원래 단위의 평균</b>으로 특징을 읽고 이름을 붙여요. (예: 서늘하고 일사가 적은 농가)'),
      widget: RC({ task: '기후·토양 변수를 표준화해 세 유형으로 나누고 유형별 평균을 구하세요.', title: 'R · 농가 유형', sol: RS`
farm <- read.csv("farm.csv")
v <- c("temp", "rain", "solar", "soc")

z <- scale(farm[, v])
set.seed(1234)
km <- kmeans(z, centers = 3, nstart = 25)
farm$type <- km$cluster

aggregate(farm[, c(v, "yield")],
          by = list(유형 = farm$type),
          FUN = function(x) round(mean(x), 1))
table(farm$type, farm$region)

km$betweenss / km$totss      # 군집으로 설명되는 비율
` })`
farm <- read.csv("farm.csv")
v <- c("temp", "rain", "solar", "soc")

z <- ___(farm[, v])
set.seed(1234)
km <- kmeans(z, centers = ___, nstart = 25)
farm$type <- km$cluster

aggregate(farm[, c(v, "yield")],
          by = list(유형 = farm$type),
          FUN = function(x) round(mean(x), 1))
table(farm$type, farm$region)

km$betweenss / km$totss      # 군집으로 설명되는 비율
` },
    { kicker: 'CHECK', title: '확인 문제', min: 8,
      widget: { type: 'ox', items: [
        { q: '표준화하지 않으면 숫자가 큰 변수가 군집을 좌우할 수 있다.', a: 'O', e: '강수량(천 mm대)이 기온(십 ℃대)을 눌러 버려요.' },
        { q: '군집분석은 자료에 묶음이 없으면 “없다”고 알려 준다.', a: 'X', e: '묶음이 없어도 k개로 나눠 줘요. 그림과 해석으로 확인하세요.' },
        { q: '군집 1번이 군집 2번보다 좋은 군집이다.', a: 'X', e: '번호는 이름표일 뿐, 순서나 우열이 아니에요.' }] } }
  ],
  summary: ['K-평균: <b>배정 → 중심 이동</b>을 되풀이', '표준화하고, <code>nstart</code> 로 여러 번 시작한다', '군집은 답이 아니라 <b>해석이 필요한 제안</b>이다'],
  exit: '전남의 시·군을 군집으로 나눈다면 어떤 변수를 쓰고 싶나요?',
  homework: 'farm.csv의 군집 수를 2개와 4개로 바꿔 유형별 평균이 어떻게 달라지는지 비교해 보세요.'
},
{
  n: 23, part: 'Ⅳ', classMin: 75, title: '연관규칙 분석', subtitle: '지지도·신뢰도·향상도로 “함께 나타나는 것” 찾기',
  tags: ['🧺 장바구니', '🔗 규칙'], hook: '점적관수를 도입한 농가는 어떤 기술을 함께 쓸까?',
  goals: ['지지도·신뢰도·향상도를 계산한다.', 'apriori로 규칙을 찾는다.', '규칙을 인과관계로 오해하지 않는다.'],
  slides: [
    { kicker: 'MEASURES', title: '규칙을 재는 세 가지 자', min: 18,
      html: TABLE(['지표', '뜻', '식'], [['<b>지지도</b>', 'A와 B가 함께 나타난 비율', 'P(A∩B)'], ['<b>신뢰도</b>', 'A일 때 B도 나타날 비율', 'P(A∩B) ÷ P(A)'], ['<b>향상도</b>', '우연히 함께 나타날 때보다 몇 배인가', '신뢰도 ÷ P(B)']]) + NOTE('신뢰도가 높아도 B가 원래 흔하면 의미가 작아요. <b>향상도가 1보다 큰지</b> 함께 보세요.', 'warn'),
      widget: { type: 'basket', rows: [['점적관수', '토양센서', '기상앱'], ['점적관수', '토양센서'], ['기상앱', '드론방제'], ['점적관수', '토양센서', '드론방제'], ['기상앱'], ['점적관수', '기상앱'], ['토양센서', '점적관수', '기상앱'], ['드론방제', '기상앱']] } },
    { kicker: '실습 1', title: 'apriori로 규칙 찾기', min: 18, layout: 'stack',
      html: LEAD('8농가가 쓰는 기술 목록에서 지지도 0.25, 신뢰도 0.6 이상인 규칙을 찾아요. lhs(왼쪽)이면 rhs(오른쪽)이라는 뜻이에요.'),
      widget: RC`
library(arules)
b <- list(c("점적관수", "토양센서", "기상앱"),
          c("점적관수", "토양센서"),
          c("기상앱", "드론방제"),
          c("점적관수", "토양센서", "드론방제"),
          c("기상앱"),
          c("점적관수", "기상앱"),
          c("토양센서", "점적관수", "기상앱"),
          c("드론방제", "기상앱"))
tr <- as(b, "transactions")
itemFrequency(tr)

rules <- apriori(tr, parameter = list(supp = 0.25, conf = 0.6,
                 minlen = 2), control = list(verbose = FALSE))
df <- as(sort(rules, by = "lift"), "data.frame")
df[, c("rules", "support", "confidence", "lift")]
` },
    { kicker: '실습 2', title: '농가 자료를 장바구니로 바꾸기', min: 20, layout: 'stack',
      html: LEAD('숫자 변수는 <code>cut()</code> 으로 구간을 나눠 <b>범주로 바꾼 뒤</b> 규칙을 찾아요.'),
      widget: RC({ task: '오른쪽(rhs)이 “수량=높음”인 규칙만 찾도록 빈칸을 채우세요.', title: 'R · 높은 수량의 조건', sol: RS`
library(arules)
farm <- read.csv("farm.csv")
two <- function(x) cut(x, c(-Inf, median(x), Inf),
                       labels = c("낮음", "높음"))
d <- data.frame(지역 = factor(farm$region),
                방식 = factor(farm$method),
                토양탄소 = two(farm$soc),
                일사 = two(farm$solar),
                수량 = two(farm$yield))
tr <- as(d, "transactions")

rules <- apriori(tr,
  parameter = list(supp = 0.1, conf = 0.6, minlen = 2),
  appearance = list(rhs = "수량=높음", default = "lhs"),
  control = list(verbose = FALSE))
df <- as(sort(rules, by = "lift"), "data.frame")
head(df[, c("rules", "support", "confidence", "lift")], 6)
` })`
library(arules)
farm <- read.csv("farm.csv")
two <- function(x) cut(x, c(-Inf, median(x), Inf),
                       labels = c("낮음", "높음"))
d <- data.frame(지역 = factor(farm$region),
                방식 = factor(farm$method),
                토양탄소 = two(farm$soc),
                일사 = two(farm$solar),
                수량 = two(farm$yield))
tr <- as(d, "transactions")

rules <- apriori(tr,
  parameter = list(supp = 0.1, conf = 0.6, minlen = 2),
  appearance = list(rhs = "___=___", default = "lhs"),
  control = list(verbose = FALSE))
df <- as(sort(rules, by = "lift"), "data.frame")
head(df[, c("rules", "support", "confidence", "lift")], 6)
` },
    { kicker: 'CHECK', title: '확인 문제', min: 6,
      widget: { type: 'quiz', q: '“기상앱 ⇒ 점적관수”의 신뢰도는 0.5, 점적관수를 쓰는 전체 비율은 0.625입니다. 향상도와 해석은?', options: ['0.8, 기대보다 덜 함께 나타난다', '1.25, 기대보다 더 함께 나타난다', '0.31, 규칙이 틀렸다'], answer: 0, explain: '0.5 ÷ 0.625 = 0.8. 1보다 작으니 우연보다 덜 함께 나타나요.', hint: '향상도 = 신뢰도 ÷ P(B)' } }
  ],
  summary: ['지지도는 <b>흔한 정도</b>, 신뢰도는 <b>조건부 비율</b>', '향상도가 1보다 커야 우연 이상의 관련이다', '함께 나타난다고 원인과 결과는 아니다'],
  exit: '연관규칙을 써 볼 만한 농업·환경 자료를 하나 떠올려 보세요.'
},
{
  n: 24, part: 'Ⅳ', classMin: 150, title: '텍스트마이닝과 감성분석', subtitle: '글에서 단어를 세고, 의견의 방향 읽기',
  tags: ['📝 텍스트', '😊 감성'], hook: '농민의 의견 수천 건을 하루 만에 읽을 수 있을까?',
  goals: ['글을 정제하고 단어 빈도표를 만든다.', '문서-단어 행렬과 TF-IDF의 뜻을 안다.', '감성 사전으로 점수를 매기고 한계를 말한다.'],
  slides: [
    { kicker: 'PROCESS', title: '글을 자료로 바꾸는 과정', min: 18,
      html: LEAD('글은 표가 아니에요(<b>비정형 자료</b>). 단어로 쪼개고 세어서 표로 만들어요.') + NOTE('한국어는 “가뭄<b>이</b>, 가뭄<b>을</b>, 가뭄<b>에</b>”처럼 조사가 붙어서 <b>형태소 분석</b>이 필요해요.') + NOTE('형태소 분석 패키지 KoNLP는 Java와 별도 설치가 필요해요. 수업에서는 조사를 간단히 떼는 방법으로 원리를 익혀요.', 'warn'),
      widget: { type: 'steps', steps: [
        { icon: '📥', title: '모으기', body: '설문 응답, 뉴스, 상담 기록 등. <b>개인정보</b>는 지우고 시작해요.' },
        { icon: '🧽', title: '정제', body: '문장부호·숫자·이모티콘을 지워요.' },
        { icon: '✂️', title: '토큰화', body: '단어나 형태소로 쪼개요.' },
        { icon: '🚫', title: '불용어 제거', body: '“그리고, 정말, 있다”처럼 뜻이 적은 단어를 빼요.' },
        { icon: '🔢', title: '세기', body: '빈도표나 문서-단어 행렬(DTM)을 만들어요.' }] } },
    { kicker: 'DEMO', title: '단어 빈도표와 워드클라우드', min: 27, layout: 'stack',
      html: LEAD('아래 의견은 수업용으로 지어낸 문장이에요. 워드클라우드는 눈에 잘 띄지만 <b>정확한 비교는 막대그래프</b>가 좋아요.') + '<p><code>gsub()</code>로 문장부호를 지우고, <code>strsplit()</code>으로 띄어쓰기마다 쪼갠 다음, <code>unlist()</code>로 벡터 하나로 이어 붙여요.</p>',
      widget: RC`
library(wordcloud)
txt <- c("가뭄이 길어 물이 부족해서 걱정이다",
         "스마트 관수로 물을 아껴서 만족한다",
         "폭염에 벼 품질이 떨어져 걱정이다",
         "가뭄에도 스마트 관수가 도움이 되었다",
         "관수 장비가 비싸고 고장이 잦아 불편하다",
         "물을 아끼고 품질도 좋아져 만족한다")

w <- unlist(strsplit(gsub("[[:punct:]]", "", txt), " "))
w <- sub("(에도|으로|이|가|을|를|에|로|도)$", "", w)  # 조사 떼기
w <- w[nchar(w) >= 2 | w == "물"]
freq <- sort(table(w), decreasing = TRUE)
head(freq, 8)

set.seed(1)
wordcloud(names(freq), as.vector(freq), min.freq = 1,
          scale = c(4, 1), random.order = FALSE,
          colors = c("gray50", "steelblue", "tomato"))
` },
    { kicker: 'TF-IDF', title: '흔한 단어와 중요한 단어', min: 20,
      html: '<ul><li><b>문서-단어 행렬(DTM)</b>: 행은 문서, 열은 단어, 칸은 나온 횟수</li><li><b>TF-IDF</b>: 이 문서에는 많이 나오지만 <b>다른 문서에는 드문</b> 단어에 높은 점수</li></ul>' + '<div class="formula">TF-IDF = 문서 안 빈도 × log(전체 문서 수 ÷ 그 단어가 나온 문서 수)</div><p class="small"><code>sweep(dtm, 2, idf, "*")</code>는 열(단어)마다 IDF를 곱해요.</p>' + NOTE('더 나아가면 <b>동시출현 분석</b>(함께 나오는 단어의 연결망)과 <b>토픽 모델링</b>(문서들의 숨은 주제 찾기)도 할 수 있어요.'),
      widget: RC({ wide: false })`
docs <- list(c("가뭄", "물", "가뭄"),
             c("관수", "물", "만족"),
             c("폭염", "물", "품질"))
v <- unique(unlist(docs))
dtm <- t(sapply(docs, function(d) table(factor(d, v))))
dtm

idf <- log(nrow(dtm) / colSums(dtm > 0))
round(sweep(dtm, 2, idf, "*"), 2)
` },
    { kicker: 'SENTIMENT', title: '감성 사전으로 점수 매기기', min: 20,
      html: LEAD('긍정 단어는 +1, 부정 단어는 −1로 세어 더해요. 문장을 직접 바꿔 보세요.') + '<p>이렇게도 써 보세요.</p><ul><li>“물 걱정이 사라졌다”</li><li>“만족스럽지 않다”</li></ul>' + NOTE('단어만 세면 <b>부정 표현·반어·문맥</b>을 놓쳐요. 분야에 맞게 사전을 고치고, 일부는 사람이 읽어 확인하세요.', 'warn'),
      widget: { type: 'senti', text: '스마트 관수로 물을 아껴서 만족한다. 하지만 장비가 비싸고 고장이 잦아 불편하다.', pos: ['만족', '도움', '좋아', '편리', '아껴', '아끼'], neg: ['걱정', '부족', '불편', '비싸', '고장', '떨어'] } },
    { kicker: '실습', title: '의견 여섯 건의 감성 분석', min: 35, layout: 'stack',
      html: LEAD('<code>grepl(단어, 글)</code> 은 글에 그 단어가 있으면 TRUE예요. 단어마다 확인해 더하면 점수가 돼요.'),
      widget: RC({ task: '긍정 점수에서 부정 점수를 빼 score를 만들고 막대그래프로 그리세요.', title: 'R · 감성 점수', sol: RS`
txt <- c("가뭄이 길어 물이 부족해서 걱정이다",
         "스마트 관수로 물을 아껴서 만족한다",
         "폭염에 벼 품질이 떨어져 걱정이다",
         "가뭄에도 스마트 관수가 도움이 되었다",
         "관수 장비가 비싸고 고장이 잦아 불편하다",
         "물을 아끼고 품질도 좋아져 만족한다")
pos <- c("만족", "도움", "좋아", "아껴", "아끼")
neg <- c("걱정", "부족", "불편", "비싸", "고장", "떨어")

count <- function(dic) rowSums(sapply(dic, grepl, x = txt))
score <- count(pos) - count(neg)
data.frame(의견 = 1:6, 긍정 = count(pos),
           부정 = count(neg), 점수 = score)

label <- ifelse(score > 0, "긍정",
                ifelse(score < 0, "부정", "중립"))
barplot(table(label), col = "steelblue", ylab = "의견 수")
` })`
txt <- c("가뭄이 길어 물이 부족해서 걱정이다",
         "스마트 관수로 물을 아껴서 만족한다",
         "폭염에 벼 품질이 떨어져 걱정이다",
         "가뭄에도 스마트 관수가 도움이 되었다",
         "관수 장비가 비싸고 고장이 잦아 불편하다",
         "물을 아끼고 품질도 좋아져 만족한다")
pos <- c("만족", "도움", "좋아", "아껴", "아끼")
neg <- c("걱정", "부족", "불편", "비싸", "고장", "떨어")

count <- function(dic) rowSums(sapply(dic, grepl, x = txt))
score <- count(___) - count(___)
data.frame(의견 = 1:6, 긍정 = count(pos),
           부정 = count(neg), 점수 = score)

label <- ifelse(score > 0, "긍정",
                ifelse(score < 0, "부정", "중립"))
barplot(table(___), col = "steelblue", ylab = "의견 수")
` },
    { kicker: 'CHECK', title: '확인 문제', min: 10,
      widget: { type: 'ox', items: [
        { q: '모든 문서에 나오는 단어의 IDF는 0이다.', a: 'O', e: 'log(전체 ÷ 전체) = log(1) = 0이에요. 문서를 구별하는 데 도움이 되지 않아요.' },
        { q: '감성 사전 하나로 모든 분야를 정확히 분석할 수 있다.', a: 'X', e: '“비가 많다”는 가뭄 때는 긍정, 장마 때는 부정일 수 있어요.' }] } }
  ],
  summary: ['정제 → 토큰화 → 불용어 제거 → <b>세기</b>', 'TF-IDF는 <b>그 문서만의 단어</b>에 높은 점수를 준다', '감성 점수는 문맥을 놓칠 수 있으니 직접 읽어 확인한다'],
  exit: '감성분석이 틀리기 쉬운 문장을 하나 만들어 보세요.',
  homework: '의견 문장을 네 개 더 만들어 감성 점수를 구하고, 틀린 문장을 찾아 사전을 고쳐 보세요.'
},
{
  n: 25, part: 'Ⅳ', classMin: 75, title: '기후 시계열: 추세와 계절', subtitle: '오래 쌓인 기록에서 변화의 방향과 크기 읽기',
  tags: ['📈 시계열', '🌍 기후변화'], hook: '해마다 오르내리는 기록에서 “정말 늘고 있다”는 어떻게 말할까?',
  goals: ['시계열을 추세·계절·나머지로 나눠 본다.', '연평균으로 추세의 크기를 구한다.', '추세검정의 결과와 한계를 함께 말한다.'],
  slides: [
    { kicker: 'COMPONENTS', title: '시계열은 세 가지가 겹친 것', min: 10,
      html: '<ul><li><b>추세</b>: 오랜 기간에 걸쳐 오르거나 내리는 방향</li><li><b>계절</b>: 해마다 되풀이되는 모양</li><li><b>나머지</b>: 추세와 계절로 설명되지 않는 흔들림</li></ul>' + NOTE('기후 변화는 보통 <b>30년 안팎</b>의 긴 기록으로 판단해요. 몇 해의 더위만으로는 말하기 어려워요.', 'warn'),
      widget: { type: 'sort', q: '어디에 해당할까요?', bins: ['추세', '계절', '나머지'], items: [
        { text: '50년 동안 연평균기온이 조금씩 오름', bin: 0, why: '오랜 기간의 방향이에요.' },
        { text: '해마다 8월이 1월보다 더움', bin: 1, why: '1년마다 되풀이돼요.' },
        { text: '올해 4월에만 갑자기 추웠던 며칠', bin: 2, why: '되풀이되지 않는 흔들림이에요.' }] } },
    { kicker: '3D', title: '돌려 보면 추세와 계절이 갈려요', min: 8, layout: 'split-r',
      html: LEAD('하와이 마우나로아의 <b>이산화탄소 농도</b>를 연도와 달로 펼쳤어요. 보는 방향에 따라 다른 모양이 보여요.') + '<ul><li>① 옆에서 보면 <b>추세</b>가 보여요.</li><li>③ 앞에서 보면 <b>계절</b>이 보여요.</li><li>④ 계절을 빼면 무엇이 남나요?</li></ul>' + NOTE('다음 장의 <code>stl()</code> 이 바로 이렇게 나눠 줘요. 여름에는 식물이 이산화탄소를 빨아들여 가을에 가장 낮아져요.') + '<p class="small muted">1959~1997년 월별 실제 관측 자료(R의 co2)</p>',
      widget: { type: 'co2' } },
    { kicker: 'DEMO', title: '이산화탄소 농도 나눠 보기', min: 13, layout: 'stack',
      html: LEAD('<b>co2</b>는 하와이 마우나로아에서 1959~1997년에 잰 월별 이산화탄소 농도(ppm)예요. R에 들어 있는 실제 자료예요.'),
      widget: RC`
start(co2); end(co2)
frequency(co2)                    # 1년에 12개

parts <- stl(co2, s.window = "periodic")
plot(parts, main = "CO2 = 계절 + 추세 + 나머지")

# 계절 성분: 어느 달에 높고 낮을까?
round(parts$time.series[1:12, "seasonal"], 1)
` },
    { kicker: '실습 1', title: '추세의 크기 구하기', min: 16, layout: 'stack',
      html: LEAD('<b>연평균</b>을 내면 계절이 사라져 추세가 잘 보여요. 회귀의 기울기가 “1년에 얼마나”예요.'),
      widget: RC({ task: '연평균 농도(ppm)를 연도(year)로 설명하는 회귀식을 완성하세요.', title: 'R · 추세의 크기', sol: RS`
ppm <- as.numeric(aggregate(co2, FUN = mean))  # 연평균
year <- 1959:1997

fit <- lm(ppm ~ year)
coef(fit)["year"]                 # 1년에 몇 ppm?

# 앞 20년과 뒤 19년의 기울기 비교
coef(lm(ppm ~ year, subset = year <= 1978))["year"]
coef(lm(ppm ~ year, subset = year > 1978))["year"]

plot(year, ppm, pch = 19, xlab = "연도", ylab = "CO2 (ppm)")
abline(fit, col = "red", lwd = 2)
` })`
ppm <- as.numeric(aggregate(co2, FUN = mean))  # 연평균
year <- 1959:1997

fit <- lm(___ ~ ___)
coef(fit)["year"]                 # 1년에 몇 ppm?

# 앞 20년과 뒤 19년의 기울기 비교
coef(lm(ppm ~ year, subset = year <= 1978))["year"]
coef(lm(ppm ~ year, subset = year > 1978))["year"]

plot(year, ppm, pch = 19, xlab = "연도", ylab = "CO2 (ppm)")
abline(fit, col = "red", lwd = 2)
` },
    { kicker: '실습 2', title: '추세검정과 센의 기울기', min: 17, layout: 'stack',
      html: LEAD('<b>Nile</b>은 1871~1970년 나일강의 연 유량(억 ㎥)이에요. 켄달 순위상관으로 <b>한 방향으로 변하는지</b> 검정하고(만-켄달 검정과 같은 원리), 센의 기울기로 크기를 구해요.'),
      widget: RC`
flow <- as.numeric(Nile)
year <- 1871:1970
cor.test(year, flow, method = "kendall", exact = FALSE)$p.value

# 센의 기울기: 두 해씩 짝지은 기울기의 중앙값 (억 ㎥/년)
p <- combn(100, 2)
median((flow[p[2, ]] - flow[p[1, ]]) / (p[2, ] - p[1, ]))

plot(year, flow, type = "l", xlab = "연도", ylab = "유량 (억 ㎥)")
abline(v = 1898.5, lty = 2, col = "red")
tapply(flow, year > 1898, mean)     # 1898년까지 / 그 뒤
` },
    { kicker: 'CHECK', title: '확인 문제', min: 6,
      widget: { type: 'ox', items: [
        { q: '나일강 유량은 추세검정이 유의하므로 해마다 조금씩 꾸준히 줄었다.', a: 'X', e: '그림을 보면 1898년 무렵 <b>한 번에 뚝</b> 떨어진 모양에 가까워요. 검정값만 보면 놓쳐요.' },
        { q: '월별 자료의 추세를 볼 때 연평균을 쓰면 계절의 영향을 줄일 수 있다.', a: 'O', e: '열두 달이 고르게 들어가 계절이 상쇄돼요. 빠진 달이 없는지 확인하세요.' },
        { q: '30년 동안의 추세를 그대로 이어 100년 뒤를 정확히 예측할 수 있다.', a: 'X', e: '자료 범위 밖의 예측(외삽)이에요. 조건이 달라지면 크게 틀릴 수 있어요.' }] } }
  ],
  summary: ['시계열 = <b>추세 + 계절 + 나머지</b>', '추세는 유의한지뿐 아니라 <b>1년에 얼마나</b>인지 말한다', '검정 전에 그림으로 <b>꾸준한 변화인지, 갑작스러운 변화인지</b> 본다'],
  exit: '우리 지역에서 추세를 확인해 보고 싶은 기후 값을 하나 적어 보세요.'
},
{
  n: 26, part: 'Ⅳ', classMin: 150, title: '종합 실습: 질문에서 결론까지', subtitle: '농가 자료 하나로 한 학기 내용을 이어서 써 보기',
  tags: ['🧩 종합 실습', '💧 물 절약'], hook: '스마트 재배는 수량을 지키면서 물도 아꼈을까?',
  goals: ['질문을 확인할 수 있는 값으로 바꾼다.', '점검·그림·검정·회귀를 순서대로 이어서 한다.', '결과를 크기와 한계가 담긴 문장으로 쓴다.'],
  slides: [
    { kicker: 'PLAN', title: '분석을 시작하기 전에', min: 12, layout: 'stack',
      html: FLOW([['질문', '한 문장'], ['점검', '결측치·이상값'], ['그림', '분포와 관계'], ['분석', '차이와 보정'], ['결론', '크기·한계']]) + CARDS(2, [['💧', '질문 1', '스마트 재배 농가는 교육 뒤 물을 <b>더 많이</b> 아꼈을까?<br>→ 물 절약률(%) = (교육 전 − 후) ÷ 전 × 100'], ['🌾', '질문 2', '그러면서 <b>수량은 줄지 않았을까?</b><br>→ 기후와 토양 조건을 맞춘 수량(kg/10a) 비교']]) + NOTE('farm.csv는 교육용 <b>가상 자료</b>예요. 여기서 나온 결론을 실제 농가에 적용하면 안 돼요.', 'warn') },
    { kicker: '실습 1', title: '불러오고 점검하기', min: 20, layout: 'stack',
      html: LEAD('분석 전에 <b>개수, 결측치, 말이 안 되는 값</b>을 확인해요. 물 절약률이 음수인 농가는 오류가 아니라 교육 뒤 물을 <b>더 쓴</b> 농가예요.'),
      widget: RC({ task: '물 절약률(pct)을 계산하는 식을 완성하세요.', title: 'R · 점검', sol: RS`
farm <- read.csv("farm.csv")
dim(farm)
sum(is.na(farm))                 # 결측치
table(farm$region, farm$method)  # 집단마다 충분한가?

farm$pct <- (farm$water_before - farm$water_after) /
  farm$water_before * 100
summary(farm$pct)
sum(farm$pct < 0)                # 물을 더 쓴 농가 수
` })`
farm <- read.csv("farm.csv")
dim(farm)
sum(is.na(farm))                 # 결측치
table(farm$region, farm$method)  # 집단마다 충분한가?

farm$pct <- (farm$water_before - farm$___) /
  farm$___ * 100
summary(farm$pct)
sum(farm$pct < 0)                # 물을 더 쓴 농가 수
` },
    { kicker: '실습 2', title: '그림으로 먼저 보기', min: 25, layout: 'stack',
      html: LEAD('지역마다 나눠 그리면 <b>어느 지역에서나 비슷한지</b> 볼 수 있어요.'),
      widget: RC`
library(ggplot2)
farm <- read.csv("farm.csv")
farm$pct <- (farm$water_before - farm$water_after) /
  farm$water_before * 100

ggplot(farm, aes(x = method, y = pct, fill = method)) +
  geom_boxplot(show.legend = FALSE) +
  geom_hline(yintercept = 0, linetype = 2) +
  facet_wrap(~ region) +
  labs(x = "재배방식", y = "물 절약률 (%)")

aggregate(pct ~ region + method, data = farm,
          FUN = function(x) round(mean(x), 1))
` },
    { kicker: '실습 3', title: '질문 1: 물을 더 아꼈을까?', min: 28, layout: 'stack',
      html: LEAD('서로 다른 두 집단의 평균 비교예요. t-검정으로 <b>차이와 신뢰구간</b>을 구한 다음, 지역을 넣은 회귀로 한 번 더 확인해요.') + NOTE('t.test는 <b>관행 − 스마트</b>로 빼서 신뢰구간이 음수예요. “스마트가 높다”로 쓸 때는 부호를 바꾸고 작은 값부터 적으세요. 회귀 계수는 <b>스마트 − 관행</b>이라 양수예요.'),
      widget: RC({ task: '물 절약률(pct)을 재배방식(method)에 따라 비교하세요.', title: 'R · 물 절약률', sol: RS`
farm <- read.csv("farm.csv")
farm$pct <- (farm$water_before - farm$water_after) /
  farm$water_before * 100

t.test(pct ~ method, data = farm)

# 지역 차이를 맞춘 뒤에도 비슷할까?
fit <- lm(pct ~ method + region, data = farm)
coef(fit)["method스마트"]
confint(fit)["method스마트", ]
` })`
farm <- read.csv("farm.csv")
farm$pct <- (farm$water_before - farm$water_after) /
  farm$water_before * 100

t.test(___ ~ ___, data = farm)

# 지역 차이를 맞춘 뒤에도 비슷할까?
fit <- lm(pct ~ method + region, data = farm)
coef(fit)["method스마트"]
confint(fit)["method스마트", ]
` },
    { kicker: '실습 4', title: '질문 2: 수량은 줄지 않았을까?', min: 25, layout: 'stack',
      html: LEAD('기온·강수·일사·토양이 다르면 수량도 달라져요. 이 조건들을 <b>맞춘 뒤</b> 재배방식의 차이를 봐요.'),
      widget: RC({ task: '토양탄소(soc)와 재배방식(method)을 회귀식에 더하세요.', title: 'R · 수량 비교', sol: RS`
farm <- read.csv("farm.csv")
fit <- lm(yield ~ temp + rain + solar +
            soc + method, data = farm)

round(coef(fit)["method스마트"], 1)      # 차이 (kg/10a)
round(confint(fit)["method스마트", ], 1) # 95% 신뢰구간
summary(fit)$adj.r.squared

# 잔차에 무늬가 없는지 확인
plot(fitted(fit), residuals(fit), pch = 19, col = "steelblue",
     xlab = "예측한 수량 (kg/10a)", ylab = "잔차")
abline(h = 0, lty = 2)
` })`
farm <- read.csv("farm.csv")
fit <- lm(yield ~ temp + rain + solar +
            ___ + ___, data = farm)

round(coef(fit)["method스마트"], 1)      # 차이 (kg/10a)
round(confint(fit)["method스마트", ], 1) # 95% 신뢰구간
summary(fit)$adj.r.squared

# 잔차에 무늬가 없는지 확인
plot(fitted(fit), residuals(fit), pch = 19, col = "steelblue",
     xlab = "예측한 수량 (kg/10a)", ylab = "잔차")
abline(h = 0, lty = 2)
` },
    { kicker: 'WRITE', title: '결론을 쓰고 스스로 점검하기', min: 17,
      html: LEAD('두 질문의 답을 각각 한 문장으로 쓴 다음, 별점 항목으로 점검하세요.') + NOTE('“스마트 농가의 물 절약률은 관행 농가보다 ○○%p 높았다(95% 신뢰구간 ○○~○○).”', 'ok') + NOTE('농가가 재배방식을 <b>스스로 골랐다면</b> 원래 물 관리를 잘하던 농가일 수도 있어요. 원인이라고 단정하지 마세요.', 'warn'),
      widget: { type: 'rubric', self: true, items: [
        { t: '무엇을 비교했는지 분명하다', d: '대상과 표본 수' },
        { t: '차이의 크기와 단위를 적었다', d: '%p, kg/10a' },
        { t: '신뢰구간이나 p값을 함께 적었다', d: '불확실성' },
        { t: '한계를 적었다', d: '가상 자료, 재지 않은 변수' }] } }
  ],
  summary: ['질문을 <b>계산할 수 있는 값</b>으로 바꾸는 것이 출발이다', '점검 → 그림 → 검정 → 보정 순서로 이어 간다', '결론에는 <b>크기·불확실성·한계</b>를 함께 쓴다'],
  exit: '오늘 분석에서 가장 어려웠던 단계와 다시 볼 회차를 적어 보세요.'
},
{
  n: 27, part: 'Ⅳ', classMin: 75, title: '한 학기 마무리', subtitle: '다시 쓸 수 있는 코드로 정리하고, 배운 방법 되짚기',
  tags: ['🔁 재현성', '🎓 마무리'], hook: '첫 시간의 질문에 이제 답할 수 있을까?',
  goals: ['다시 실행할 수 있는 코드로 정리한다.', '질문에 맞는 분석 방법을 고른다.', '다음에 공부할 방향을 정한다.'],
  slides: [
    { kicker: 'REPRODUCE', title: '다시 실행할 수 있는 코드', min: 18, layout: 'stack',
      html: LEAD('위에서 아래로 <b>한 번에 실행해</b> 같은 결과가 나와야 해요. RStudio에서 <b>Session → Restart R</b> 뒤에 처음부터 돌려 보세요.'),
      widget: RC`
# 질문: 가상 관측소에서 기온이 높은 달일수록 비가 많을까?
# 자료: weather.csv (교육용 가상 자료, 2025년)

wx <- read.csv("weather.csv")                    # 1. 불러오기
stopifnot(nrow(wx) == 365)                       #    확인
wx$month <- as.numeric(substr(wx$date, 6, 7))    # 2. 다듬기
temp <- tapply(wx$tavg, wx$month, mean, na.rm = TRUE)
rain <- tapply(wx$rain, wx$month, sum)

plot(temp, rain, pch = 19, xlab = "월평균기온 (℃)",
     ylab = "월강수량 (mm)")                     # 3. 그리기
text(temp, rain, labels = 1:12, pos = 3, xpd = TRUE)

cor.test(temp, rain)                             # 4. 분석
R.version.string                                 # 5. 환경 기록
` },
    { kicker: 'MAP', title: '질문에 맞는 방법 찾기', min: 14, layout: 'stack',
      html: TABLE(['내 질문', '방법', 'R 함수', '회차'], [['어떤 모양으로 퍼져 있나?', '기술통계·히스토그램', '<code>summary · hist</code>', '6·11·12'], ['두 집단의 평균이 다른가?', 't-검정', '<code>t.test</code>', '13'], ['세 집단 이상의 평균이 다른가?', '분산분석', '<code>aov · TukeyHSD</code>', '15'], ['두 범주가 관련 있나?', '카이제곱 검정', '<code>chisq.test</code>', '16'], ['얼마나 달라지나? 얼마가 될까?', '회귀분석', '<code>lm · predict</code>', '17·18'], ['어느 집단에 속할까?', '분류', '<code>knn · rpart · svm</code>', '19~21'], ['비슷한 것끼리 묶으면?', '군집분석', '<code>kmeans · hclust</code>', '22'], ['무엇이 함께 나타나나?', '연관규칙', '<code>apriori</code>', '23'], ['글에 어떤 말이 많나?', '텍스트마이닝', '<code>strsplit · table</code>', '24'], ['오랫동안 늘거나 줄었나?', '추세 분석', '<code>stl · lm</code>', '25']]) },
    { kicker: 'QUIZ', title: '한 학기 되짚기', min: 14,
      widget: [{ type: 'sort', q: '어떤 방법이 알맞을까요?', bins: ['회귀', '분산분석', '군집분석'], items: [
        { text: '세 지역의 평균 수량 비교하기', bin: 1, why: '세 집단의 평균 비교예요. (15회차)' },
        { text: '기온으로 오존 농도 예측하기', bin: 0, why: '숫자를 예측해요. (17회차)' },
        { text: '기후가 비슷한 시·군끼리 묶기', bin: 2, why: '정답 없이 묶어요. (22회차)' }] },
        { type: 'ox', items: [
        { q: 'p값이 작으면 차이도 크다.', a: 'X', e: '표본이 크면 작은 차이도 유의해요. 크기를 따로 보세요.' },
        { q: '모형의 성적은 훈련에 쓰지 않은 자료로 확인한다.', a: 'O', e: '그래야 과적합을 알아챌 수 있어요. (19회차)' }] }] },
    { kicker: 'NEXT', title: '다음 공부', min: 10,
      widget: { type: 'reveal', cols: 2, items: [
        { icon: '📈', front: '시계열로 앞날 예측하기', back: '<b>forecast</b> 패키지의 지수평활과 ARIMA 모형을 찾아보세요.' },
        { icon: '🗺️', front: '지도 위에서 분석하기', back: '<b>sf·terra</b> 패키지로 공간자료를 다뤄요. 3학년 ‘공간정보분석및실습’과 이어져요.' },
        { icon: '📄', front: '보고서를 코드로 만들기', back: '<b>Quarto</b>나 R Markdown을 쓰면 글·코드·그래프를 한 문서로 만들 수 있어요.' },
        { icon: '🌊', front: '극한 강수 다루기', back: '확률강우량과 재현기간을 구하는 <b>극값통계</b>를 공부해 보세요.' }] } }
  ],
  summary: ['방법보다 <b>질문</b>이 먼저다', '그림 → 크기 → 불확실성 → 한계 순서로 말한다', '코드를 남기면 내년의 나도 다시 분석할 수 있다'],
  exit: '이번 학기에 배운 것 가운데 가장 쓸모 있을 한 가지는 무엇인가요?'
}
);
