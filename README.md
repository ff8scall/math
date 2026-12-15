# 매쓰 펫토리 (Math Petory)

초등 1~6학년 수학을 직접 만져 보며 배우는 무료 학습 사이트입니다. https://math.lego-sia.com

React 19 + Vite. 서버 없이 정적 파일만 배포하고, 학습 기록은 브라우저(localStorage)에만 저장합니다.

## 명령

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run check` | 문제 생성기가 만든 문제 수만 개의 정답을 검사 |
| `npm run build` | 검사 → sitemap 생성 → 빌드 → 모든 주소를 완성된 HTML로 저장(`dist/`) |
| `npm run lint` | 코드 검사 |

`main`에 푸시하면 Vercel이 배포하고, 이때만 바뀐 주소를 IndexNow(빙, 네이버)에 알립니다.

## 구조

| 위치 | 내용 |
| --- | --- |
| `src/routes/loaders.js` | 주소와 화면의 연결표. 화면마다 따로 내려받습니다 |
| `src/components/math/gradeN/` | 학년별 단원 화면 (3학년 일부는 `src/components/math/`) |
| `src/data/curriculum.js` | 학년 화면의 단원 목록 |
| `src/data/seoData.js` | 주소별 검색 제목과 설명 |
| `src/data/topicGuides.js`, `toolGuides.js` | 화면 아래 설명글 |
| `src/utils/math/calcProblems.js` | 연산 문제 (학습지와 퀴즈가 함께 사용) |
| `src/data/worksheetTopics.js` | 단원별 학습지 목록 (`/grade/N/worksheet/<단원>`) |
| `src/data/mathTools.js`, `src/components/tools/` | 온라인 교구관 (`/tools`): 칠교판, 점판, 전개도 접기 |
| `src/data/site.js` | 안내 페이지에 보일 문의 주소 (비어 있으면 숨김) |
| `src/data/conceptTopics.js` | 도형, 그래프, 비교하기 같은 개념 문제 |
| `src/data/quizTopics.js`, `wordProblems/`, `defenseProblems.js` | 퀴즈, 문장제, 방어 게임 문제 |
| `src/utils/math/checkAnswer.js` | 정답 비교 (2/4와 1/2, 1,200과 1200을 같게 봅니다) |
| `src/utils/storage/` | 코인, 펫, 학습 기록 저장과 학부모 기록 계산 |

## 단원을 새로 추가할 때

1. 화면 컴포넌트를 만들고 `loaders.js`에 주소를 추가합니다.
2. `curriculum.js`, `seoData.js`, `topicGuides.js`에 같은 주소로 한 줄씩 추가합니다.
3. `npm run build`를 돌립니다. 제목이 겹치거나 화면이 비면 빌드가 실패합니다.
