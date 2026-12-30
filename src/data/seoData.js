
// Single source of truth for titles, descriptions, sitemap.xml and prerendering.
import { curriculumData } from './curriculum.js';
import { topicGuides } from './topicGuides.js';
import { getToolGuide } from './toolGuides.js';
import { getSearchTitle } from './searchTitles.js';
import { getWorksheetTopics } from './worksheetTopics.js';
import { getPlayPath } from '../problems/paths.js';
import { getUnitSummary } from '../problems/summary.js';
import { allLessons } from '../lessons/map.js';

// The day the picture problems came to the lessons, their worksheets and the grade pages
const PROBLEMS_ADDED = '2026-12-29';
const LESSONS_ADDED = '2026-12-30';
const hasProblems = (path) => Boolean(getPlayPath(path) || getUnitSummary(path));

const pages = [
    {
        path: '/',
        title: '초등 수학 무료 수업과 학습지 | 매쓰 펫토리',
        description: '초등 1~6학년 수학을 혼자서 끝까지 배우는 무료 수업입니다. 틀리면 작은 질문으로 나누어 도와주고, 쌓기나무·구구단·분수 교구와 연산·문장제 학습지도 가입 없이 바로 쓸 수 있어요.',
        keywords: '매쓰 펫토리, 초등수학, 초등 수학 학습지, 수학 문제, 쌓기나무, 수학 게임',
        priority: 1.0,
        changefreq: 'daily'
    },
    {
        path: '/grade-selection',
        title: '학년별 초등 수학 - 1학년부터 6학년까지 | 매쓰 펫토리',
        description: '초등 1학년부터 6학년까지 학년을 고르면 단원별 수학 개념과 문제, 무료 학습지를 한눈에 볼 수 있습니다.',
        keywords: '초등수학, 학년별 수학, 수학 단원, 초등 수학 문제',
        priority: 0.8,
        changefreq: 'weekly'
    },

    // 1학년 상세
    { path: '/grade/1/number-counting', title: '1학년 수학: 9까지의 수 세기', keywords: '1학년수학, 수세기, 숫자세기, 9까지의수', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/1/subitizing', title: '1학년 수학: 순간 수 인식 게임 (Subitizing)', keywords: '수감각, subitizing, 1학년수학게임', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/1/decomposer', title: '1학년 수학: 수 가르기와 모으기 시뮬레이터', keywords: '수가르기, 수모으기, 1학년연산기초', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/1/shapes', title: '1학년 수학: 여러 가지 모양 찾기', keywords: '1학년모양, 도형기초, several-shapes', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/1/arithmetic', title: '1학년 수학: 기초 덧셈과 뺄셈', keywords: '1학년연산, 모으기가르기, 덧셈뺄셈기초', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/1/number-50', title: '1학년 수학: 50까지의 수', keywords: '1학년수학, 50까지의수, 수세기', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/1/clock', title: '1학년 수학: 시계 보기와 시간 읽기', keywords: '1학년시계, 시간보기, 시각읽기', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/1/patterns', title: '1학년 수학: 규칙 찾기 놀이', keywords: '1학년규칙찾기, 패턴찾기, 수학규칙', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/1/graph', title: '1학년 수학: 표와 그래프 기초', keywords: '1학년표와그래프, 기초통계, 그래프', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/1/number-100', title: '1학년 수학: 100까지의 수', keywords: '1학년수학, 100까지의수, 수의크기', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/1/quiz', title: '1학년 수학 퀴즈 - 단원별 무료 문제 풀기', keywords: '1학년퀴즈, 수학퀴즈, 실력테스트', priority: 0.8, changefreq: 'daily' },

    // 2학년 상세
    { path: '/grade/2/three-digit', title: '2학년 수학: 세 자리 수 이해하기', keywords: '2학년수학, 세자리수, 자릿수', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/2/shapes', title: '2학년 수학: 여러 가지 도형 (삼각형, 사각형)', keywords: '2학년도형, 삼각형, 사각형', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/2/arithmetic', title: '2학년 수학: 두 자리 수의 덧셈과 뺄셈', keywords: '2학년연산, 받아올림, 받아내림', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/2/length', title: '2학년 수학: 길이 재기 (cm/m)', keywords: '2학년길이재기, 측정, 단위', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/2/four-digit', title: '2학년 수학: 네 자리 수 이해하기', keywords: '2학년수학, 네자리수, 천의자리', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/2/multiplication', title: '2학년 수학: 곱셈과 구구단', keywords: '2학년곱셈, 구구단, 묶어세기', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/2/multiplication-link', title: '2학년 수학: 곱셈의 원리 (배의 개념)', keywords: '곱셈원리, 2학년연산, 배의개념', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/2/time', title: '2학년 수학: 시각과 시간', keywords: '2학년시계, 시간계산, 시각', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/2/patterns', title: '2학년 수학: 똑똑한 규칙 찾기', keywords: '2학년규칙찾기, 수열규칙, 도형회전', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/2/graph', title: '2학년 수학: 우리 반 간식 조사 (표와 그래프)', keywords: '2학년표와그래프, 그래프그리기, 데이터해석', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/2/quiz', title: '2학년 수학 퀴즈 - 단원별 무료 문제 풀기', keywords: '2학년퀴즈, 수학문제집, 매쓰펫토리', priority: 0.8, changefreq: 'daily' },

    // 3학년 상세
    { path: '/grade/3/arithmetic', title: '3학년 수학: 세 자리 수의 덧셈과 뺄셈', keywords: '3학년덧셈, 3학년뺄셈, 세자리수계산', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/3/multiplication', title: '3학년 수학: 곱셈 (두 자리 x 한 자리)', keywords: '3학년곱셈, 곱셈원리, 연산', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/3/division', title: '3학년 수학: 나눗셈의 기초 (똑같이 나누기)', keywords: '3학년나눗셈, 나누기기초', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/3/division-multi', title: '3학년 수학: 나눗셈과 곱셈의 관계', keywords: '나눗셈곱셈관계, 3학년수학원리', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/3/division-meaning', title: '3학년 수학: 나눗셈의 두 가지 의미 (등분제/포함제)', keywords: '등분제, 포함제, 나눗셈의미, 3학년수학', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/3/fraction', title: '3학년 수학: 분수와 소수 (진분수/단위분수)', keywords: '3학년분수, 분수기초, 소수개념', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/3/fraction-decimal', title: '3학년 수학: 분수와 소수의 관계 수직선', keywords: '3학년수학, 분수소수관계, 수직선학습', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/3/geometry', title: '3학년 수학: 평면도형과 각', keywords: '3학년도형, 각도, 평면도형', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/3/subtraction', title: '3학년 수학: 받아내림 있는 뺄셈', keywords: '3학년뺄셈, 받아내림, 뺄셈원리', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/3/length', title: '3학년 수학: 길이 단위 변환 (mm, cm, m)', keywords: '3학년 길이, 길이 단위 변환, mm cm m, 밀리미터', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/3/clock', title: '3학년 수학: 시각과 시간 (시각 읽기)', keywords: '3학년시계, 시간계산, 초단위', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/3/circle', title: '3학년 수학: 원의 성질 (중심, 반지름, 지름)', keywords: '3학년원, 반지름지름, 원의성질', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/3/compass', title: '3학년 수학: 컴퍼스 원 그리기 시뮬레이터', keywords: '컴퍼스시뮬레이션, 3학년기하, 원그리기', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/3/weight-volume', title: '3학년 수학: 무게와 들이 측정', keywords: '3학년측정, 무게, 들이, 단위계산', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/3/quiz', title: '3학년 수학 퀴즈 - 단원별 무료 문제 풀기', keywords: '3학년퀴즈, 수학퀴즈, 무한문제', priority: 0.8, changefreq: 'daily' },

    // 4학년 상세
    { path: '/grade/4/large-numbers', title: '4학년 수학: 수조 단위 큰 수', keywords: '4학년수학, 큰수, 억단위, 조단위', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/4/angles', title: '4학년 수학: 각도의 합과 차', keywords: '4학년각도, 각도학습, 측정', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/4/arithmetic', title: '4학년 수학: 수의 곱셈과 나눗셈', keywords: '4학년연산, 세자리수곱셈, 나눗셈', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/4/fraction', title: '4학년 수학: 분수의 덧셈과 뺄셈', keywords: '4학년분수, 분수연산, 대분수', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/4/fraction-division-link', title: '4학년 수학: 분수와 나눗셈의 관계', keywords: '분수나눗셈, 4학년분수원리, 수식증명', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/4/line-graph', title: '4학년 수학: 꺾은선그래프', keywords: '4학년그래프, 꺾은선그래프, 통계', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/4/geometry-move', title: '4학년 수학: 평면도형의 이동', keywords: '도형이동, 뒤집기, 돌리기', priority: 0.9, changefreq: 'weekly', lastmod: '2026-12-25' },
    { path: '/grade/4/bar-graph', title: '4학년 수학: 막대그래프', keywords: '막대그래프, 그래프공부, 통계기초', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/4/rules', title: '4학년 수학: 규칙 찾기와 배열', keywords: '규칙찾기, 수의배열, 연산규칙', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/4/triangle', title: '4학년 수학: 삼각형의 종류', keywords: '삼각형, 이등변삼각형, 정삼각형', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/4/decimal', title: '4학년 수학: 소수의 덧셈과 뺄셈', keywords: '4학년소수, 소수연산, 소수개념', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/4/quadrilateral', title: '4학년 수학: 여러 가지 사각형', keywords: '사각형, 평행사변형, 마름모', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/4/polygons', title: '4학년 수학: 다각형과 대각선', keywords: '다각형, 대각선, 도형의성질', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/4/quiz', title: '4학년 수학 퀴즈 - 단원별 무료 문제 풀기', keywords: '4학년퀴즈, 수학복습, 매쓰펫토리', priority: 0.8, changefreq: 'daily' },

    // 5학년 상세
    { path: '/grade/5/mixed-arithmetic', title: '5학년 수학: 복합 사칙연산', keywords: '5학년연산, 혼합계산, 순서', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/5/factors-multiples', title: '5학년 수학: 약수와 배수', keywords: '약수, 배수, 최대공약수, 최소공배수', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/5/fraction-arithmetic', title: '5학년 수학: 분모가 다른 분수의 덧셈과 뺄셈', keywords: '분수의 덧셈, 분수의 뺄셈, 통분, 5학년 분수', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/5/area', title: '5학년 수학: 다각형의 둘레와 넓이', keywords: '5학년넓이, 도형공식, 면적계산', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/5/area-formula', title: '5학년 수학: 다각형 넓이 공식 유도기', keywords: '넓이공식, 평행사변형넓이, 삼각형넓이', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/5/rules', title: '5학년 수학: 규칙과 대응', keywords: '규칙과대응, 대응관계, 함수기초', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/5/reduction', title: '5학년 수학: 약분과 통분 (크기가 같은 분수)', keywords: '약분, 통분, 기약분수, 크기가 같은 분수, 5학년 분수', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/5/common-denominator', title: '5학년 수학: 분수의 통분 원리 시뮬레이터', keywords: '5학년통분, 공통분모, 분수합치기', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/5/range', title: '5학년 수학: 범위와 어림하기', keywords: '수의범위, 올림버림반올림, 어림하기', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/5/fraction-multiplication', title: '5학년 수학: 분수의 곱셈', keywords: '분수곱셈, 분수의계산, 연산', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/5/congruence', title: '5학년 수학: 합동과 대칭', keywords: '합동, 선대칭, 점대칭, 도형성질', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/5/decimal-multiplication', title: '5학년 수학: 소수의 곱셈', keywords: '소수곱셈, 소수점위치, 연산', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/5/cuboid', title: '5학년 수학: 직육면체와 정육면체', keywords: '직육면체, 정육면체, 겨냥도, 전개도', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/5/average', title: '5학년 수학: 평균과 가능성', keywords: '평균구하기, 확률기초, 가능성', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/5/quiz', title: '5학년 수학 퀴즈 - 단원별 무료 문제 풀기', keywords: '5학년퀴즈, 초등수학문제, 학습지', priority: 0.8, changefreq: 'daily' },

    // 6학년 상세
    { path: '/grade/6/fraction-division', title: '6학년 수학: 분수의 나눗셈', keywords: '분수나눗셈, 분수의 나눗셈, 6학년수학', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/6/decimal-division', title: '6학년 수학: 소수의 나눗셈', keywords: '소수나눗셈, 나누기, 연산원리', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/6/ratio', title: '6학년 수학: 비와 비율, 백분율', keywords: '비와비율, 백분율, 퍼센트, 기준량', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/6/ratio-bar', title: '6학년 수학: 비율 매직 바 (Bar Model)', keywords: '비율바모델, 할인율계산, 6학년비율', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/6/circle-area', title: '6학년 수학: 원의 넓이와 원주율', keywords: '원의넓이, 원주율, 지름, 반지름', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/6/geometry', title: '6학년 수학: 각기둥과 각뿔', keywords: '각기둥, 각뿔, 입체도형, 전개도', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/6/graphs', title: '6학년 수학: 띠그래프와 원그래프', keywords: '띠그래프, 원그래프, 비율그래프', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/6/volume', title: '6학년 수학: 직육면체의 부피와 겉넓이', keywords: '부피구하기, 겉넓이, 입체도형측정', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/6/proportion', title: '6학년 수학: 비례식과 비례배분', keywords: '비례식, 비례배분, 비율활용', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/6/round-geometry', title: '6학년 수학: 원기둥, 원뿔, 구', keywords: '원기둥, 원뿔, 구, 원기둥의 전개도', priority: 0.9, changefreq: 'weekly' },
    { path: '/grade/6/quiz', title: '6학년 수학 퀴즈 - 단원별 무료 문제 풀기', keywords: '6학년퀴즈, 졸업테스트, 중등기초', priority: 0.8, changefreq: 'daily' },

    // 공통 및 게임
    { path: '/grade/1/game', title: '1학년 수학 레이스 - 매쓰 펫토리', keywords: '수학게임, 달리기게임, 1학년놀이', priority: 0.9, changefreq: 'daily' },
    { path: '/grade/2/game', title: '2학년 수학 레이스 - 매쓰 펫토리', keywords: '구구단게임, 2학년수학게임', priority: 0.9, changefreq: 'daily' },
    { path: '/grade/3/game', title: '3학년 수학 레이스 - 매쓰 펫토리', keywords: '3학년게임, 연산챌린지', priority: 0.9, changefreq: 'daily' },
    { path: '/grade/4/game', title: '4학년 수학 레이스 - 매쓰 펫토리', keywords: '4학년게임, 각도레이스', priority: 0.9, changefreq: 'daily' },
    { path: '/grade/5/game', title: '5학년 수학 레이스 - 매쓰 펫토리', keywords: '5학년게임, 사칙연산레이스', priority: 0.9, changefreq: 'daily' },
    { path: '/grade/6/game', title: '6학년 수학 레이스 - 매쓰 펫토리', keywords: '6학년게임, 비율레이스', priority: 0.9, changefreq: 'daily' },
    { path: '/grade/1/word-problem', title: '1학년 수학 문장제 퀴즈', keywords: '문장제, 서술형문제, 1학년수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/2/word-problem', title: '2학년 수학 문장제 퀴즈', keywords: '문장제, 서술형문제, 2학년수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/3/word-problem', title: '3학년 수학 문장제 퀴즈', keywords: '문장제, 서술형문제, 3학년수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/3/architect', title: '3학년 수학: 문장제 식 세우기 빌더', keywords: '식세우기, 문장제분석, 3학년사고력', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/4/word-problem', title: '4학년 수학 문장제 퀴즈', keywords: '문장제, 서술형문제, 4학년수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/5/word-problem', title: '5학년 수학 문장제 퀴즈', keywords: '문장제, 서술형문제, 5학년수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/6/word-problem', title: '6학년 수학 문장제 퀴즈', keywords: '문장제, 서술형문제, 6학년수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/1/worksheet', title: '초등 1학년 수학 문제 무료 다운로드 - 연산 학습지 출력 | 매쓰 펫토리', h1: '1학년 수학 연산 학습지 무료 출력', keywords: '초등1학년 수학문제, 1학년 수학 학습지, 수학 학습지 무료, 1학년 연산 문제, 수학 문제 프린트, 수학 학습지 PDF', priority: 0.8, changefreq: 'daily' },
    { path: '/grade/2/worksheet', title: '초등 2학년 수학 문제 무료 다운로드 - 연산 학습지 출력 | 매쓰 펫토리', h1: '2학년 수학 연산 학습지 무료 출력', keywords: '초등2학년 수학문제, 2학년 수학 학습지, 수학 학습지 무료, 2학년 연산 문제, 수학 문제 프린트, 수학 학습지 PDF', priority: 0.8, changefreq: 'daily' },
    { path: '/grade/3/worksheet', title: '초등 3학년 수학 문제 무료 다운로드 - 연산 학습지 출력 | 매쓰 펫토리', h1: '3학년 수학 연산 학습지 무료 출력', keywords: '초등3학년 수학문제, 3학년 수학 학습지, 수학 학습지 무료, 3학년 연산 문제, 수학 문제 프린트, 수학 학습지 PDF', priority: 0.8, changefreq: 'daily' },
    { path: '/grade/4/worksheet', title: '초등 4학년 수학 문제 무료 다운로드 - 연산 학습지 출력 | 매쓰 펫토리', h1: '4학년 수학 연산 학습지 무료 출력', keywords: '초등4학년 수학문제, 4학년 수학 학습지, 수학 학습지 무료, 4학년 연산 문제, 수학 문제 프린트, 수학 학습지 PDF', priority: 0.8, changefreq: 'daily' },
    { path: '/grade/5/worksheet', title: '초등 5학년 수학 문제 무료 다운로드 - 연산 학습지 출력 | 매쓰 펫토리', h1: '5학년 수학 연산 학습지 무료 출력', keywords: '초등5학년 수학문제, 5학년 수학 학습지, 수학 학습지 무료, 5학년 연산 문제, 수학 문제 프린트, 수학 학습지 PDF', priority: 0.8, changefreq: 'daily' },
    { path: '/grade/6/worksheet', title: '초등 6학년 수학 문제 무료 다운로드 - 연산 학습지 출력 | 매쓰 펫토리', h1: '6학년 수학 연산 학습지 무료 출력', keywords: '초등6학년 수학문제, 6학년 수학 학습지, 수학 학습지 무료, 6학년 연산 문제, 수학 문제 프린트, 수학 학습지 PDF', priority: 0.8, changefreq: 'daily' },
    { path: '/grade/1/word-problem-worksheet', title: '초등 1학년 수학 문장제 문제 - 무료 학습지 PDF 출력 | 매쓰 펫토리', keywords: '1학년 문장제, 문장제 수학문제, 수학 문장제 학습지, 문장제 수학 PDF, 서술형 수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/2/word-problem-worksheet', title: '초등 2학년 수학 문장제 문제 - 무료 학습지 PDF 출력 | 매쓰 펫토리', keywords: '2학년 문장제, 문장제 수학문제, 수학 문장제 학습지, 문장제 수학 PDF, 서술형 수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/3/word-problem-worksheet', title: '초등 3학년 수학 문장제 문제 - 무료 학습지 PDF 출력 | 매쓰 펫토리', keywords: '3학년 문장제, 문장제 수학문제, 수학 문장제 학습지, 문장제 수학 PDF, 서술형 수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/4/word-problem-worksheet', title: '초등 4학년 수학 문장제 문제 - 무료 학습지 PDF 출력 | 매쓰 펫토리', keywords: '4학년 문장제, 문장제 수학문제, 수학 문장제 학습지, 문장제 수학 PDF, 서술형 수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/5/word-problem-worksheet', title: '초등 5학년 수학 문장제 문제 - 무료 학습지 PDF 출력 | 매쓰 펫토리', keywords: '5학년 문장제, 문장제 수학문제, 수학 문장제 학습지, 문장제 수학 PDF, 서술형 수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/6/word-problem-worksheet', title: '초등 6학년 수학 문장제 문제 - 무료 학습지 PDF 출력 | 매쓰 펫토리', keywords: '6학년 문장제, 문장제 수학문제, 수학 문장제 학습지, 문장제 수학 PDF, 서술형 수학', priority: 0.8, changefreq: 'weekly' },

    // 신규 추가 고학년 도구 및 게임
    { path: '/grade/6/block-builder', keepDescription: true, title: '쌓기나무 시뮬레이터 - 온라인 3D 쌓기나무 사이트 | 매쓰 펫토리', h1: '쌓기나무 3D 시뮬레이터', description: '온라인에서 쌓기나무를 직접 쌓아 보고 위, 앞, 옆에서 본 모양을 바로 확인하세요. 모양 맞추기 챌린지로 6학년 공간과 입체 문제를 연습하는 무료 3D 쌓기나무 프로그램입니다. 설치와 가입이 필요 없습니다.', keywords: '쌓기나무 시뮬레이터, 쌓기나무 사이트, 온라인 쌓기나무, 3D 쌓기나무, 쌓기나무 프로그램, 쌓기나무 챌린지, 공간과 입체, 6학년 수학', priority: 0.9, changefreq: 'weekly' },
    
    // 숫자 카드 추리 게임 (모든 학년)
    { path: '/grade/1/number-card', title: '1학년 수학: 숫자 카드 추리 게임', canonical: '/grade/3/number-card', keywords: '숫자카드게임, 수크기비교, 1학년수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/2/number-card', title: '2학년 수학: 숫자 카드 추리 게임', canonical: '/grade/3/number-card', keywords: '숫자카드게임, 자릿값, 2학년수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/3/number-card', title: '3학년 수학: 숫자 카드 추리 게임', keywords: '숫자카드게임, 수감각, 3학년수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/4/number-card', title: '4학년 수학: 숫자 카드 추리 게임', canonical: '/grade/3/number-card', keywords: '숫자카드게임, 큰수, 4학년수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/5/number-card', title: '5학년 수학: 숫자 카드 추리 게임', canonical: '/grade/3/number-card', keywords: '숫자카드게임, 약수배수, 5학년수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/6/number-card', title: '6학년 수학: 숫자 카드 추리 게임', canonical: '/grade/3/number-card', keywords: '숫자카드게임, 논리력, 6학년수학', priority: 0.8, changefreq: 'weekly' },

    // 문장제 방어 게임 (모든 학년)
    { path: '/grade/1/defense-game', title: '1학년 수학: 문장제 방어 게임', keywords: '문장제게임, 1학년수학, 수학방어', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/2/defense-game', title: '2학년 수학: 문장제 방어 게임', keywords: '문장제게임, 2학년수학, 독해력', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/3/defense-game', title: '3학년 수학: 문장제 방어 게임', keywords: '문장제게임, 3학년수학, 논리수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/4/defense-game', title: '4학년 수학: 문장제 방어 게임', keywords: '문장제게임, 4학년수학, 전략게임', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/5/defense-game', title: '5학년 수학: 문장제 방어 게임', keywords: '문장제게임, 5학년수학, 지능형수학', priority: 0.8, changefreq: 'weekly' },
    { path: '/grade/6/defense-game', title: '6학년 수학: 문장제 방어 게임', keywords: '문장제게임, 6학년수학, 최종챌린지', priority: 0.8, changefreq: 'weekly' },

    // Added units and reading pages
    { path: '/grade/1/solid-shapes', title: '1학년 수학: 상자, 둥근기둥, 공 모양', priority: 0.8, changefreq: 'monthly' },
    { path: '/grade/1/compare', title: '1학년 수학: 길이, 무게, 넓이 비교하기', priority: 0.8, changefreq: 'monthly' },
    { path: '/grade/2/sorting', title: '2학년 수학: 분류하기', priority: 0.8, changefreq: 'monthly' },
    { path: '/grade/2/times-table', title: '구구단표 인쇄 - 빈칸 채우기 무료 PDF 출력 | 매쓰 펫토리', priority: 0.9, changefreq: 'monthly' },
    { path: '/grade/3/pictograph', title: '3학년 수학: 그림그래프 그리기와 읽기', priority: 0.8, changefreq: 'monthly' },
    { path: '/tools', title: '온라인 수학 교구 - 칠교판, 점판, 전개도, 쌓기나무 무료 | 매쓰 펫토리', h1: '온라인 수학 교구관', description: '칠교판, 점판(지오보드), 전개도 접기, 쌓기나무, 분수 피자, 각도기를 설치 없이 무료로 써 보세요. 컴퓨터, 태블릿, 휴대폰에서 손으로 움직이는 초등 수학 교구 모음입니다.', priority: 0.9, changefreq: 'monthly' },
    { path: '/tools/tangram', title: '온라인 칠교놀이 - 칠교판 모양 맞추기 무료 | 매쓰 펫토리', h1: '온라인 칠교판', priority: 0.9, changefreq: 'monthly' },
    { path: '/tools/geoboard', title: '온라인 점판(지오보드) - 도형 만들고 넓이 재기 | 매쓰 펫토리', h1: '온라인 점판 (지오보드)', priority: 0.9, changefreq: 'monthly' },
    { path: '/tools/nets', title: '정육면체 전개도 11가지 - 접어 보는 3D 전개도 | 매쓰 펫토리', h1: '전개도 접기', priority: 0.9, changefreq: 'monthly' },
    { path: '/worksheets', title: '초등 수학 학습지 무료 출력 - 1~6학년 단원별 PDF | 매쓰 펫토리', h1: '초등 수학 무료 학습지', description: '초등 1학년부터 6학년까지 단원별 수학 학습지를 무료로 만들어 인쇄하거나 PDF로 저장하세요. 구구단, 나눗셈, 분수, 소수, 비례식 문제가 매번 새로 나오고 정답지가 함께 들어 있습니다.', priority: 0.9, changefreq: 'monthly' },
    { path: '/worksheets/graph-paper', title: '모눈종이 출력 - 1cm, 5mm, 1mm, 점종이 무료 PDF | 매쓰 펫토리', h1: '모눈종이 출력', description: '모눈종이를 1cm, 5mm, 1mm 가운데 골라 A4로 무료 인쇄하거나 PDF로 저장하세요. 도형을 그리는 점종이도 있고, 10cm 확인 선으로 실제 크기인지 바로 확인할 수 있습니다.', priority: 0.8, changefreq: 'monthly', lastmod: '2026-12-29' },
    { path: '/tools/gcd-lcm', title: '최대공약수 최소공배수 계산기 - 약수 구하기와 풀이 과정 | 매쓰 펫토리', h1: '최대공약수·최소공배수 계산기', priority: 0.9, changefreq: 'monthly', lastmod: '2026-12-29' },
    { path: '/tools/fraction-calculator', title: '분수 계산기 - 통분, 약분 과정까지 보는 분수 계산 | 매쓰 펫토리', h1: '분수 계산기', priority: 0.9, changefreq: 'monthly', lastmod: '2026-12-29' },
    { path: '/worksheets/nets', title: '정육면체·직육면체 전개도 도안 - 실제 크기 무료 출력 | 매쓰 펫토리', h1: '전개도 도안 출력', description: '정육면체 전개도 11가지, 주사위, 직육면체, 삼각기둥, 원기둥 전개도를 길이를 정해 실제 크기로 무료 인쇄하세요. 풀칠하는 면까지 그려져 있어 오려서 접으면 도형이 됩니다.', priority: 0.9, changefreq: 'monthly', lastmod: '2026-12-29' },
    { path: '/worksheets/tangram', title: '칠교놀이 도안 - 칠교 조각과 모양 문제 무료 출력 | 매쓰 펫토리', h1: '칠교놀이 도안 출력', description: '칠교 조각을 6cm부터 16cm까지 크기를 골라 무료로 인쇄하세요. 집, 고양이, 물고기 같은 모양 문제와 정답, 조각을 그대로 올려놓는 문제판도 PDF로 저장할 수 있습니다.', priority: 0.9, changefreq: 'monthly', lastmod: '2026-12-29' },
    { path: '/worksheets/tessellation', title: '테셀레이션 도안 - 색칠 무늬와 나만의 조각 만들기 출력 | 매쓰 펫토리', h1: '테셀레이션 도안', description: '정삼각형, 정육각형, 마름모 테셀레이션 색칠 도안을 무료로 인쇄하세요. 변의 모양을 바꾸어 나만의 조각을 만들 수 있고, 테셀레이션의 뜻과 만드는 방법도 설명합니다.', priority: 0.9, changefreq: 'monthly', lastmod: '2026-12-29' },
    { path: '/about', title: '매쓰 펫토리 사용 안내', description: '매쓰 펫토리로 원리를 보고, 퀴즈를 풀고, 오답 노트와 학습지로 연습하는 방법을 안내합니다. 기록 옮기기와 분수 입력 방법도 확인할 수 있습니다.', priority: 0.3, changefreq: 'yearly' },
    { path: '/privacy', title: '개인정보 안내 | 매쓰 펫토리', description: '매쓰 펫토리는 회원 가입이 없고 개인정보를 모으지 않습니다. 기기에 저장되는 학습 기록과 사용하는 외부 서비스를 안내합니다.', priority: 0.2, changefreq: 'yearly' },
];

const gradePages = [1, 2, 3, 4, 5, 6].map((grade) => {
    const units = [...new Set(curriculumData[grade].semesters.flatMap((semester) => semester.topics.map((unit) => unit.title)))];
    return {
        path: `/grade/${grade}`,
        title: `초등 ${grade}학년 수학 - 단원별 수업, 문제, 무료 학습지 | 매쓰 펫토리`,
        description: `초등 ${grade}학년 수학을 단원별 수업으로 혼자 배우고, 문제를 풀고, 학습지로 인쇄하세요. ${units.slice(0, 9).join(', ')} 등 ${units.length}개 단원을 가입 없이 무료로 이용할 수 있습니다.`,
        priority: 0.9,
        changefreq: 'monthly',
        lastmod: PROBLEMS_ADDED,
    };
});

const problemPages = [1, 2, 3, 4, 5, 6].map((grade) => ({
    path: `/grade/${grade}/problems`,
    title: `${grade}학년 수학 문제 유형 - 단원별 예시 문제와 풀이 | 매쓰 펫토리`,
    h1: `${grade}학년 수학 문제 유형`,
    priority: 0.8,
    changefreq: 'monthly',
    lastmod: PROBLEMS_ADDED,
}));

const worksheetPages = [1, 2, 3, 4, 5, 6].flatMap((grade) => getWorksheetTopics(grade).map(({ id, label, path }) => ({
    path: `/grade/${grade}/worksheet/${id}`,
    title: `${grade}학년 ${label} 문제 - 무료 학습지 PDF 출력 | 매쓰 펫토리`,
    h1: `${grade}학년 ${label} 학습지`,
    priority: 0.7,
    changefreq: 'monthly',
    ...(hasProblems(path) && { lastmod: PROBLEMS_ADDED }),
})));

const lessonPages = allLessons.map(({ key, title, goal, n, unit }) => ({
    path: key,
    title: `${unit.grade}학년 ${unit.title} ${n}차시: ${title} | 매쓰 펫토리`,
    h1: title,
    description: `초등 ${unit.grade}학년 ${unit.semester}학기 ${unit.title} 단원의 '${title}' 수업입니다. ${goal} 그림으로 원리를 보고, 빈칸을 채우며 같이 풀고, 혼자 다섯 문제를 풉니다.`,
    priority: 0.7,
    changefreq: 'monthly',
    lastmod: LESSONS_ADDED,
}));

// Pages with a guide describe themselves with its sentences, so the search result
// never promises something the page does not have.
const describe = ({ lead, points }) => [lead, ...points].reduce((text, sentence) => (
    `${text} ${sentence}`.length <= 160 ? `${text} ${sentence}` : text
));

// The short title stays as the on-screen heading; search results get the longer one.
const withSearchTitle = (page) => {
    const title = getSearchTitle(page.path);
    return title ? { ...page, title, h1: page.h1 ?? page.title, lastmod: page.lastmod ?? '2026-12-24' } : page;
};

export const seoData = [...pages, ...gradePages, ...problemPages, ...worksheetPages, ...lessonPages].map(withSearchTitle).map((page) => (hasProblems(page.path) ? { ...page, lastmod: PROBLEMS_ADDED } : page)).map((page) => {
    const guide = topicGuides[page.path] ?? getToolGuide(page.path);
    return guide && !page.keepDescription ? { ...page, description: describe(guide) } : page;
});

// Reachable pages with personal or duplicate content: rendered, but kept out of search.
export const hiddenPages = [
    { path: '/myroom', title: '내 방 꾸미기 - 매쓰 펫토리', noindex: true },
    { path: '/shop', title: '매쓰 펫토리 상점', noindex: true },
    { path: '/review', title: '오답 노트 - 매쓰 펫토리', noindex: true },
    { path: '/parent', title: '학부모 학습 기록 - 매쓰 펫토리', noindex: true },
    { path: '/grade/6/geometry-3d', title: '6학년 수학: 입체도형 3D 실험실 - 매쓰 펫토리', noindex: true },
];
