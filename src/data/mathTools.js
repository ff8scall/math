// Hands-on tools that belong to no single grade: /tools and /tools/<id>
export const mathTools = [
    {
        path: '/tools/tangram', icon: '🧩', title: '칠교판', grades: '1~4학년',
        description: '일곱 조각을 옮기고 돌려서 모양을 채워요. 내가 만든 모양을 문제로 보낼 수도 있어요.',
        lessons: ['/grade/1/shapes', '/grade/2/shapes', '/grade/4/geometry-move', '/grade/4/polygons'],
    },
    {
        path: '/tools/geoboard', icon: '📌', title: '점판 (지오보드)', grades: '2~5학년',
        description: '점에 고무줄을 걸어 도형을 만들고 이름, 넓이, 둘레를 바로 확인해요.',
        lessons: ['/grade/3/geometry', '/grade/4/triangle', '/grade/4/quadrilateral', '/grade/5/area'],
    },
    {
        path: '/tools/nets', icon: '📦', title: '전개도 접기', grades: '5~6학년',
        description: '전개도를 접어 정육면체와 직육면체를 만들고, 직접 그린 전개도도 접어 봐요.',
        lessons: ['/grade/5/cuboid', '/grade/6/geometry', '/grade/6/volume', '/grade/6/block-builder'],
    },
    {
        path: '/tools/gcd-lcm', icon: '🔢', title: '최대공약수·최소공배수 계산기', grades: '5학년', isCalculator: true,
        description: '두 수나 세 수의 약수, 최대공약수, 최소공배수를 풀이 과정과 함께 구해요.',
        lessons: ['/grade/5/factors-multiples', '/grade/5/reduction', '/grade/5/common-denominator', '/grade/5/fraction-arithmetic'],
    },
    {
        path: '/tools/fraction-calculator', icon: '➗', title: '분수 계산기', grades: '3~6학년', isCalculator: true,
        description: '분수의 덧셈, 뺄셈, 곱셈, 나눗셈을 통분과 약분 과정까지 보여 줘요.',
        lessons: ['/grade/4/fraction', '/grade/5/fraction-arithmetic', '/grade/5/fraction-multiplication', '/grade/6/fraction-division'],
    },
];

// Lessons whose page is a tool by itself
export const lessonTools = [
    ['/grade/6/block-builder', '🧊', '쌓기나무', '쌓고 돌려 보며 위, 앞, 옆 모양을 찾아요.'],
    ['/grade/3/fraction', '🍕', '분수 피자', '피자를 나누며 분수의 뜻을 알아봐요.'],
    ['/grade/3/clock', '🕒', '시계', '바늘을 움직이며 시각을 읽어요.'],
    ['/grade/3/compass', '⭕', '컴퍼스', '반지름을 정해 원을 그려요.'],
    ['/grade/4/angles', '📐', '각도기', '각도기를 대고 각의 크기를 재요.'],
    ['/grade/5/area-formula', '✂️', '넓이 공식', '도형을 잘라 붙이며 넓이 공식을 알아내요.'],
];

export const getMathTool = (path) => mathTools.find((tool) => tool.path === path);
