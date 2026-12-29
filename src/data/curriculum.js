// Curriculum map shared by the grade pages and the related-link blocks.
export const curriculumData = {
    1: {
        semesters: [
            {
                semester: 1,
                topics: [
                    { id: 'number-counting', title: '9까지의 수', description: '숫자를 세고 읽고 쓰는 법을 배워요.', link: '/grade/1/number-counting', status: 'available' },
                    { id: 'subitizing', title: '순간 수 인식 게임', description: '반짝 보이는 개수를 눈 깜짝할 새 알아봐요!', link: '/grade/1/subitizing', status: 'available' },
                    { id: 'decomposer', title: '가르기와 모으기', description: '숫자를 나누고 합치는 연습을 해요.', link: '/grade/1/decomposer', status: 'available' },
                    { id: 'solid-shapes', title: '상자, 둥근기둥, 공 모양', description: '굴리고 쌓아 보며 모양의 특징을 찾아요.', link: '/grade/1/solid-shapes', status: 'available' },
                    { id: 'addition-subtraction', title: '덧셈과 뺄셈', description: '9까지의 수로 덧셈과 뺄셈을 배워요.', link: '/grade/1/arithmetic', status: 'available' },
                    { id: 'compare', title: '비교하기', description: '길이, 무게, 넓이, 담을 수 있는 양을 견주어요.', link: '/grade/1/compare', status: 'available' },
                    { id: 'number-50', title: '50까지의 수', description: '10개씩 묶어서 50까지 세어요.', link: '/grade/1/number-50', status: 'available' },
                ]
            },
            {
                semester: 2,
                topics: [
                    { id: 'number-100', title: '100까지의 수', description: '100까지 수를 세고 쓰기를 해요.', link: '/grade/1/number-100', status: 'available' },
                    { id: 'addition-subtraction-2', title: '덧셈과 뺄셈 (10 만들기)', description: '10을 만들어 더하고 빼요.', link: '/grade/1/arithmetic', status: 'available' },
                    { id: 'shapes', title: '네모, 세모, 동그라미', description: '동그라미, 세모, 네모를 찾아요.', link: '/grade/1/shapes', status: 'available' },
                    { id: 'clock-basic', title: '시계 보기', description: '몇 시, 몇 시 30분을 읽어요.', link: '/grade/1/clock', status: 'available' },
                    { id: 'patterns-1st', title: '규칙 찾기', description: '반복되는 모양과 숫자의 규칙을 찾아요.', link: '/grade/1/patterns', status: 'available' },
                    { id: 'graph-1st', title: '표와 그래프 미리 보기', description: '2학년에서 배울 표와 그래프를 먼저 만나요.', link: '/grade/1/graph', status: 'available' },
                ]
            }
        ],
        tools: [
            { id: 'problems', title: '문제 유형', description: '단원별 유형과 예시 문제', link: '/grade/1/problems', status: 'available', category: 'practice' },
            { id: 'quiz', title: '종합 퀴즈', description: '모든 문제 풀기', link: '/grade/1/quiz', status: 'available', category: 'practice' },
            { id: 'word-problem', title: '문장제 풀기', description: '문제 읽고 풀기', link: '/grade/1/word-problem', status: 'available', category: 'practice' },
            { id: 'defense', title: '방어 게임', description: '문장제 방어', link: '/grade/1/defense-game', status: 'available', category: 'practice' },
            { id: 'number-card', title: '숫자 카드 추리', description: '수 만들기', link: '/grade/1/number-card', status: 'available', category: 'practice' },
            { id: 'game', title: '수학 레이스', description: '스피드 게임', link: '/grade/1/game', status: 'available', category: 'practice' },
            { id: 'word-print', title: '문장제 학습지', description: '심화 문제 출력', link: '/grade/1/word-problem-worksheet', status: 'available', category: 'print' },
            { id: 'print', title: '연산 학습지', description: '계산 연습 출력', link: '/grade/1/worksheet', status: 'available', category: 'print' },
        ]
    },
    2: {
        semesters: [
            {
                semester: 1,
                topics: [
                    { id: 'three-digit', title: '세 자리 수', description: '백, 십, 일을 배워요.', link: '/grade/2/three-digit', status: 'available' },
                    { id: 'shapes-2nd', title: '여러 가지 도형', description: '삼각형, 사각형, 원과 쌓기나무를 배워요.', link: '/grade/2/shapes', status: 'available' },
                    { id: 'addition-subtraction-2nd', title: '덧셈과 뺄셈', description: '두 자리 수 계산을 배워요.', link: '/grade/2/arithmetic', status: 'available' },
                    { id: 'length', title: '길이 재기', description: 'cm를 배우고 자로 길이를 재요.', link: '/grade/2/length', status: 'available' },
                    { id: 'sorting', title: '분류하기', description: '기준을 정해 나누고 수를 세어요.', link: '/grade/2/sorting', status: 'available' },
                    { id: 'multiplication-link', title: '곱셈의 원리', description: '왜 곱셈을 배울까요?', link: '/grade/2/multiplication-link', status: 'available' },
                ]
            },
            {
                semester: 2,
                topics: [
                    { id: 'four-digit', title: '네 자리 수', description: '천의 자리를 배워요.', link: '/grade/2/four-digit', status: 'available' },
                    { id: 'multiplication', title: '구구단', description: '2단부터 9단까지 규칙을 찾으며 외워요.', link: '/grade/2/multiplication', status: 'available' },
                    { id: 'length-2', title: '길이 재기 (m와 cm)', description: '긴 길이를 몇 m 몇 cm로 나타내요.', link: '/grade/2/length', status: 'available' },
                    { id: 'time', title: '시각과 시간', description: '시간을 계산해요.', link: '/grade/2/time', status: 'available' },
                    { id: 'patterns-2nd', title: '규칙 찾기', description: '반복되는 모양과 숫자의 규칙을 찾아요.', link: '/grade/2/patterns', status: 'available' },
                    { id: 'graph-2nd', title: '표와 그래프', description: '친구들이 좋아하는 것을 표로 정리해요.', link: '/grade/2/graph', status: 'available' },
                ]
            }
        ],
        tools: [
            { id: 'problems', title: '문제 유형', description: '단원별 유형과 예시 문제', link: '/grade/2/problems', status: 'available', category: 'practice' },
            { id: 'quiz', title: '종합 퀴즈', description: '모든 문제 풀기', link: '/grade/2/quiz', status: 'available', category: 'practice' },
            { id: 'word-problem', title: '문장제 풀기', description: '문제 읽고 풀기', link: '/grade/2/word-problem', status: 'available', category: 'practice' },
            { id: 'defense', title: '방어 게임', description: '문장제 방어', link: '/grade/2/defense-game', status: 'available', category: 'practice' },
            { id: 'number-card', title: '숫자 카드 추리', description: '수 만들기', link: '/grade/2/number-card', status: 'available', category: 'practice' },
            { id: 'game', title: '수학 레이스', description: '스피드 게임', link: '/grade/2/game', status: 'available', category: 'practice' },
            { id: 'word-print', title: '문장제 학습지', description: '심화 문제 출력', link: '/grade/2/word-problem-worksheet', status: 'available', category: 'print' },
            { id: 'print', title: '연산 학습지', description: '계산 연습 출력', link: '/grade/2/worksheet', status: 'available', category: 'print' },
            { id: 'times-table', title: '구구단표', description: '답이 있는 표와 빈칸 채우기', link: '/grade/2/times-table', status: 'available', category: 'print' },
        ]
    },
    3: {
        semesters: [
            {
                semester: 1,
                topics: [
                    { id: 'addition-subtraction', title: '덧셈과 뺄셈', description: '원리 탐험부터 실전 연습까지!', link: '/grade/3/arithmetic', status: 'available' },
                    { id: 'subtraction-borrow', title: '받아내림 뺄셈', description: '빌려오는 뺄셈, 원리를 보고 풀어요.', link: '/grade/3/subtraction', status: 'available' },
                    { id: 'arithmetic-advanced', title: '덧셈과 뺄셈 심화', description: '문장제와 사고력 수학 도전!', link: '/grade/3/word-problem', status: 'available' },
                    { id: 'architect', title: '문장제 설계소', description: '문제를 읽고 수학 식을 설계해봐요.', link: '/grade/3/architect', status: 'available' },
                    { id: 'multiplication', title: '곱셈', description: '두 자리 수와 한 자리 수를 곱해요.', link: '/grade/3/multiplication', status: 'available' },
                    { id: 'division', title: '나눗셈', description: '사탕 나누기로 원리를 익히고 연습해요.', link: '/grade/3/division', status: 'available' },
                    { id: 'division-meaning', title: '나눗셈의 두 얼굴', description: '똑같이 나누기와 묶어 덜어 내기를 견주어요.', link: '/grade/3/division-meaning', status: 'available' },
                    { id: 'division-multi', title: '나눗셈과 곱셈', description: '곱셈구구로 나눗셈의 정답을 빨리 찾아요.', link: '/grade/3/division-multi', status: 'available' },
                    { id: 'fractions', title: '분수와 소수', description: '피자 나누기로 배우는 분수의 세계.', link: '/grade/3/fraction', status: 'available' },
                    { id: 'fraction-decimal', title: '분수와 소수의 관계', description: '수직선 위에서 분수와 소수의 크기를 비교해요.', link: '/grade/3/fraction-decimal', status: 'available' },
                    { id: 'plane-figures', title: '평면도형', description: '선분과 직각, 직각삼각형과 직사각형을 배워요.', link: '/grade/3/geometry', status: 'available' },
                    { id: 'length', title: '길이 단위', description: 'mm, cm, m, km를 배워요.', link: '/grade/3/length', status: 'available' },
                    { id: 'clock', title: '시각과 시간', description: '시각을 읽고 시간을 더하고 빼요.', link: '/grade/3/clock', status: 'available' },
                ]
            },
            {
                semester: 2,
                topics: [
                    { id: 'multiplication-2', title: '곱셈 (심화)', description: '세 자리 수의 곱셈과 두 자리 수끼리의 곱셈이에요.', link: '/grade/3/multiplication', status: 'available' },
                    { id: 'division-2', title: '나눗셈 (심화)', description: '몫이 두 자리 수이거나 나머지가 있어요.', link: '/grade/3/division', status: 'available' },
                    { id: 'circle', title: '원', description: '중심, 반지름, 지름을 배워요.', link: '/grade/3/circle', status: 'available' },
                    { id: 'compass', title: '컴퍼스로 원 그리기', description: '컴퍼스를 사용해 직접 원을 그려봐요!', link: '/grade/3/compass', status: 'available' },
                    { id: 'fraction-2', title: '분수 (심화)', description: '대분수와 가분수를 배우고 크기를 비교해요.', link: '/grade/3/fraction', status: 'available' },
                    { id: 'weight-volume', title: '들이와 무게', description: 'L와 mL, kg과 g, t을 배워요.', link: '/grade/3/weight-volume', status: 'available' },
                    { id: 'pictograph', title: '그림그래프', description: '조사한 수를 그림으로 나타내고 읽어요.', link: '/grade/3/pictograph', status: 'available' },
                ]
            }
        ],
        tools: [
            { id: 'problems', title: '문제 유형', description: '단원별 유형과 예시 문제', link: '/grade/3/problems', status: 'available', category: 'practice' },
            { id: 'quiz', title: '종합 퀴즈', description: '모든 문제 풀기', link: '/grade/3/quiz', status: 'available', category: 'practice' },
            { id: 'word-problem', title: '문장제 풀기', description: '문제 읽고 풀기', link: '/grade/3/word-problem', status: 'available', category: 'practice' },
            { id: 'defense', title: '방어 게임', description: '문장제 방어', link: '/grade/3/defense-game', status: 'available', category: 'practice' },
            { id: 'number-card', title: '숫자 카드 추리', description: '수 만들기', link: '/grade/3/number-card', status: 'available', category: 'practice' },
            { id: 'game', title: '수학 레이스', description: '스피드 게임', link: '/grade/3/game', status: 'available', category: 'practice' },
            { id: 'word-print', title: '문장제 학습지', description: '심화 문제 출력', link: '/grade/3/word-problem-worksheet', status: 'available', category: 'print' },
            { id: 'print', title: '연산 학습지', description: '계산 연습 출력', link: '/grade/3/worksheet', status: 'available', category: 'print' },
        ]
    },
    4: {
        semesters: [
            {
                semester: 1,
                topics: [
                    { id: 'large-numbers', title: '큰 수', description: '만, 억, 조 단위의 숫자를 배워요.', link: '/grade/4/large-numbers', status: 'available' },
                    { id: 'angles', title: '각도', description: '각의 크기를 재고 어림해봐요.', link: '/grade/4/angles', status: 'available' },
                    { id: 'multi-div', title: '곱셈과 나눗셈', description: '세 자리 수의 곱셈과 나눗셈을 해요.', link: '/grade/4/arithmetic', status: 'available' },
                    { id: 'geometry-move', title: '평면도형의 이동', description: '밀기, 뒤집기, 돌리기를 배워요.', link: '/grade/4/geometry-move', status: 'available' },
                    { id: 'bar-graph', title: '막대그래프', description: '자료를 막대로 나타내봐요.', link: '/grade/4/bar-graph', status: 'available' },
                    { id: 'rules', title: '규칙 찾기', description: '우리 주변의 다양한 규칙을 찾아요.', link: '/grade/4/rules', status: 'available' },
                ]
            },
            {
                semester: 2,
                topics: [
                    { id: 'fraction-division-link', title: '분수와 나눗셈', description: '6학년에서 배울 내용 미리 보기: 몫을 분수로 바꿔요.', link: '/grade/4/fraction-division-link', status: 'available' },
                    { id: 'fraction-calc', title: '분수의 덧셈과 뺄셈', description: '대분수의 계산을 배워요.', link: '/grade/4/fraction', status: 'available' },
                    { id: 'triangles', title: '삼각형', description: '삼각형의 성질과 종류를 배워요.', link: '/grade/4/triangle', status: 'available' },
                    { id: 'decimal-calc', title: '소수의 덧셈과 뺄셈', description: '소수의 자릿값을 알고 더하고 빼요.', link: '/grade/4/decimal', status: 'available' },
                    { id: 'quadrilaterals', title: '사각형', description: '평행사변형과 마름모를 배워요.', link: '/grade/4/quadrilateral', status: 'available' },
                    { id: 'line-graph', title: '꺾은선그래프', description: '변화하는 모습을 그래프로 그려요.', link: '/grade/4/line-graph', status: 'available' },
                    { id: 'polygons', title: '다각형', description: '변이 여러 개인 도형과 정다각형을 배워요.', link: '/grade/4/polygons', status: 'available' },
                ]
            }
        ],
        tools: [
            { id: 'problems', title: '문제 유형', description: '단원별 유형과 예시 문제', link: '/grade/4/problems', status: 'available', category: 'practice' },
            { id: 'quiz', title: '종합 퀴즈', description: '모든 문제 풀기', link: '/grade/4/quiz', status: 'available', category: 'practice' },
            { id: 'word-problem', title: '문장제 풀기', description: '문제 읽고 풀기', link: '/grade/4/word-problem', status: 'available', category: 'practice' },
            { id: 'defense', title: '방어 게임', description: '문장제 방어', link: '/grade/4/defense-game', status: 'available', category: 'practice' },
            { id: 'number-card', title: '숫자 카드 추리', description: '수 만들기', link: '/grade/4/number-card', status: 'available', category: 'practice' },
            { id: 'compass', title: '컴퍼스로 원 그리기', description: '정확한 원 그리기', link: '/grade/3/compass', status: 'available', category: 'practice' },
            { id: 'game', title: '수학 레이스', description: '스피드 게임', link: '/grade/4/game', status: 'available', category: 'practice' },
            { id: 'word-print', title: '문장제 학습지', description: '심화 문제 출력', link: '/grade/4/word-problem-worksheet', status: 'available', category: 'print' },
            { id: 'print', title: '연산 학습지', description: '계산 연습 출력', link: '/grade/4/worksheet', status: 'available', category: 'print' },
        ]
    },
    5: {
        semesters: [
            {
                semester: 1,
                topics: [
                    { id: 'mixed-arithmetic', title: '자연수의 혼합 계산', description: '덧셈, 뺄셈, 곱셈, 나눗셈이 섞여 있는 식을 계산해요.', link: '/grade/5/mixed-arithmetic', status: 'available' },
                    { id: 'factors-multiples', title: '약수와 배수', description: '약수와 배수, 공약수와 공배수를 배워요.', link: '/grade/5/factors-multiples', status: 'available' },
                    { id: 'rules-response', title: '규칙과 대응', description: '두 양 사이의 관계를 찾아봐요.', link: '/grade/5/rules', status: 'available' },
                    { id: 'reduction', title: '약분과 통분', description: '분수를 간단하게 만들고 분모를 맞춰요.', link: '/grade/5/reduction', status: 'available' },
                    { id: 'common-denominator', title: '통분 원리 탐험', description: '다른 분모의 분수를 더하는 원리!', link: '/grade/5/common-denominator', status: 'available' },
                    { id: 'fraction-addition-subtraction', title: '분수의 덧셈과 뺄셈', description: '분모가 다른 분수의 계산을 배워요.', link: '/grade/5/fraction-arithmetic', status: 'available' },
                    { id: 'area-formula', title: '넓이 공식 유도기', description: '도형을 잘라 붙이며 공식을 만들어요.', link: '/grade/5/area-formula', status: 'available' },
                    { id: 'perimeters-areas', title: '다각형의 둘레와 넓이', description: '다각형의 둘레와 넓이 구하는 방법을 배워요.', link: '/grade/5/area', status: 'available' },
                ]
            },
            {
                semester: 2,
                topics: [
                    { id: 'numbers-range', title: '수의 범위와 어림하기', description: '이상, 이하, 초과, 미만과 반올림을 배워요.', link: '/grade/5/range', status: 'available' },
                    { id: 'fraction-multiplication', title: '분수의 곱셈', description: '분수와 자연수, 분수와 분수의 곱셈을 해요.', link: '/grade/5/fraction-multiplication', status: 'available' },
                    { id: 'congruence-symmetry', title: '합동과 대칭', description: '모양이 같은 도형과 대칭을 배워요.', link: '/grade/5/congruence', status: 'available' },
                    { id: 'decimal-multiplication', title: '소수의 곱셈', description: '소수의 곱셈 원리를 배워요.', link: '/grade/5/decimal-multiplication', status: 'available' },
                    { id: 'cuboids', title: '직육면체', description: '직육면체와 정육면체의 성질을 배워요.', link: '/grade/5/cuboid', status: 'available' },
                    { id: 'average-possibility', title: '평균과 가능성', description: '평균을 구하고 일어날 가능성을 알아보아요.', link: '/grade/5/average', status: 'available' },
                ]
            }
        ],
        tools: [
            { id: 'problems', title: '문제 유형', description: '단원별 유형과 예시 문제', link: '/grade/5/problems', status: 'available', category: 'practice' },
            { id: 'quiz', title: '종합 퀴즈', description: '모든 문제 풀기', link: '/grade/5/quiz', status: 'available', category: 'practice' },
            { id: 'word-problem', title: '문장제 풀기', description: '문제 읽고 풀기', link: '/grade/5/word-problem', status: 'available', category: 'practice' },
            { id: 'defense', title: '방어 게임', description: '문장제 방어', link: '/grade/5/defense-game', status: 'available', category: 'practice' },
            { id: 'number-card', title: '숫자 카드 추리', description: '수 만들기', link: '/grade/5/number-card', status: 'available', category: 'practice' },
            { id: 'game', title: '수학 레이스', description: '스피드 게임', link: '/grade/5/game', status: 'available', category: 'practice' },
            { id: 'word-print', title: '문장제 학습지', description: '심화 문제 출력', link: '/grade/5/word-problem-worksheet', status: 'available', category: 'print' },
            { id: 'print', title: '연산 학습지', description: '계산 연습 출력', link: '/grade/5/worksheet', status: 'available', category: 'print' },
        ]
    },
    6: {
        semesters: [
            {
                semester: 1,
                topics: [
                    { id: 'fraction-division', title: '분수의 나눗셈', description: '분수의 나눗셈 원리를 배워요.', link: '/grade/6/fraction-division', status: 'available' },
                    { id: 'prism-pyramid', title: '각기둥과 각뿔', description: '입체도형의 특징을 탐구해요.', link: '/grade/6/geometry', status: 'available' },
                    { id: 'decimal-division', title: '소수의 나눗셈', description: '소수의 나눗셈을 소수점 맞춰 계산해요.', link: '/grade/6/decimal-division', status: 'available' },
                    { id: 'ratio-proportion', title: '비와 비율', description: '비의 뜻과 백분율을 배워요.', link: '/grade/6/ratio', status: 'available' },
                    { id: 'ratio-bar', title: '비율 매직 바', description: '막대로 보는 할인율 계산!', link: '/grade/6/ratio-bar', status: 'available' },
                    { id: 'graphs', title: '여러 가지 그래프', description: '띠그래프와 원그래프를 그려요.', link: '/grade/6/graphs', status: 'available' },
                    { id: 'volume-area', title: '직육면체의 부피와 겉넓이', description: '부피와 겉넓이 구하는 법을 배워요.', link: '/grade/6/volume', status: 'available' },
                ]
            },
            {
                semester: 2,
                topics: [
                    { id: 'fraction-division-2', title: '분수의 나눗셈 (심화)', description: '분수를 분수로 나누어요.', link: '/grade/6/fraction-division', status: 'available' },
                    { id: 'decimal-division-2', title: '소수의 나눗셈 (심화)', description: '소수로 나누고 몫을 반올림해요.', link: '/grade/6/decimal-division', status: 'available' },
                    { id: 'block-unit', title: '공간과 입체 (쌓기나무)', description: '쌓기나무를 쌓고 위, 앞, 옆에서 본 모양을 찾아요.', link: '/grade/6/block-builder', status: 'available' },
                    { id: 'ratio-expression', title: '비례식과 비례배분', description: '비례식의 성질을 이용해 문제를 풀어요.', link: '/grade/6/proportion', status: 'available' },
                    { id: 'circle-area', title: '원의 넓이', description: '원주와 원의 넓이를 구해요.', link: '/grade/6/circle-area', status: 'available' },
                    { id: 'cylinder-cone-sphere', title: '원기둥, 원뿔, 구', description: '원기둥, 원뿔, 구의 특징과 원기둥의 전개도를 배워요.', link: '/grade/6/round-geometry', status: 'available' },
                ]
            }
        ],
        tools: [
            { id: 'problems', title: '문제 유형', description: '단원별 유형과 예시 문제', link: '/grade/6/problems', status: 'available', category: 'practice' },
            { id: 'quiz', title: '종합 퀴즈', description: '모든 문제 풀기', link: '/grade/6/quiz', status: 'available', category: 'practice' },
            { id: 'word-problem', title: '문장제 풀기', description: '문제 읽고 풀기', link: '/grade/6/word-problem', status: 'available', category: 'practice' },
            { id: 'defense', title: '방어 게임', description: '문장제 방어', link: '/grade/6/defense-game', status: 'available', category: 'practice' },
            { id: 'block', title: '쌓기나무 3D', description: '도형 맞추기', link: '/grade/6/block-builder', status: 'available', category: 'practice' },
            { id: 'game', title: '수학 레이스', description: '스피드 게임', link: '/grade/6/game', status: 'available', category: 'practice' },
            { id: 'word-print', title: '문장제 학습지', description: '심화 문제 출력', link: '/grade/6/word-problem-worksheet', status: 'available', category: 'print' },
            { id: 'print', title: '연산 학습지', description: '계산 연습 출력', link: '/grade/6/worksheet', status: 'available', category: 'print' },
        ]
    }
};

const lessonTitles = new Map(Object.values(curriculumData)
    // The last entry wins: a tool keeps its own name even when a unit links to it
    .flatMap(({ semesters, tools }) => [...semesters.flatMap((semester) => semester.topics).reverse(), ...tools])
    .map(({ link, title }) => [link, title]));

export const getLessonTitle = (path) => lessonTitles.get(path);
