# 기후지능정보통계분석 강의자료

2027학년도 1학기 · 27회차 · R 통계·데이터마이닝 웹 강의자료입니다. PC·태블릿·휴대폰에서 열리고, 설치 없이 페이지 안에서 R 코드를 고쳐 실행할 수 있습니다([webR](https://docs.r-wasm.org/webr/latest/)).

## 수업에서 쓰기

| 하고 싶은 일 | 방법 |
|---|---|
| 한 장씩 크게 보기 | **수업 모드** 또는 `P` (휴대폰·태블릿은 좌우로 밀기) |
| 누를 곳 번호 보기 | **클릭 안내** 또는 `G` |
| 넘기기 / 전체화면 | `←` `→` / `F` |
| R 코드 실행 | **▶ 실행** 또는 `Ctrl+Enter` |

- 처음 실행할 때는 R과 패키지를 내려받으므로 인터넷이 필요합니다.
- 인터넷이 느려도 볼 수 있도록 원래 코드의 결과는 미리 저장해 두었습니다. 코드를 고치면 옛 결과는 흐려지고 다시 실행하라는 안내가 나옵니다.
- 학생이 적은 코드는 저장되지 않습니다. 남길 코드는 **복사**해서 RStudio에 붙여 넣으세요.
- 8회차(엑셀)와 10회차(오픈 API)의 코드 하나씩은 RStudio에서 실행합니다.

## 고치기

| 파일 | 내용 |
|---|---|
| `assets/data/course.js` | 과목 정보, 학기 일정 |
| `assets/data/part1.js` ~ `part4.js` | 회차별 내용 |
| `data/farm.csv`, `data/weather.csv` | 실습 자료 (교육용 **가상 자료**) |
| `assets/rlab.js` | R 실행기와 실험 화면 |
| `assets/app.js`, `assets/style.css` | 화면 동작과 모양 |

`assets/data/files.js`와 `assets/data/outputs.js`는 자동으로 만들어지므로 직접 고치지 마세요.

고친 뒤에는 `index.html`과 `lesson.html`의 `?v=숫자`를 1 올려야 학생 화면에 새 내용이 바로 보입니다.

### 미리보기와 결과 다시 만들기

[Node.js](https://nodejs.org)가 필요합니다.

```
node tools/serve.cjs 5180
```

- 미리보기: <http://localhost:5180>
- 자주 나는 R 오류의 한국어 도움말은 `assets/rlab.js`의 `TIPS`에 있습니다. 한 줄씩 더하거나 고치면 됩니다.
- R 코드를 고쳤다면 <http://localhost:5180/tools/outputs.html>을 열어 두세요. 모든 코드를 실행해 결과를 저장하고, 끝나면 성공·오류 개수를 보여 줍니다.
- `node tools/make-data.cjs`는 가상 자료를 새로 만듭니다. 실행했다면 결과도 다시 만드세요.

## GitHub Pages로 공개하기

저장소의 **Settings → Pages → Deploy from a branch**에서 `main`, `/ (root)`를 고릅니다.

`R/` 폴더와 교재 zip·PDF는 저작권, 용량, 인증키 문제로 `.gitignore`에서 제외했습니다. 웹 화면으로 끌어다 올릴 때는 이 규칙이 적용되지 않으니 직접 빼야 합니다.

## 자료 출처

- `airquality`, `iris`: R 내장 자료
- `farm.csv`, `weather.csv`: 이 수업을 위해 만든 가상 자료. 실제 농가나 관측소의 값이 아닙니다.
