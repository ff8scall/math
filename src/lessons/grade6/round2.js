import { ball, can, card, circle, curve, decimal, ellipse, LABELS, line, lyingCan, pic, poly, range, rect, solid, text, withParticle } from '../kit.js';

const pi = (n) => decimal(n * 314, 2);
const f = (v) => v.toFixed(1);
const SOLIDS = { 원기둥: 'cylinder', 원뿔: 'cone', 구: 'sphere' };
const solidCard = (label, name) => card(label, 116, 112, solid({ shape: SOLIDS[name] }, 23, 8, 70, 92));

// A flat shape turned about the stick on its left side. k thirds of a turn are done.
const spinPic = (name, k, { w = 62, h = 96, labels = [] } = {}) => {
    const [x, y] = [110, name === '구' ? 14 : 28];
    const ry = Math.min(w * 0.3, 18);
    const at = (px, py, deg) => [x + px * Math.cos((deg * Math.PI) / 180), y + py + (px / w) * ry * Math.sin((deg * Math.PI) / 180)];
    const shape = { 원기둥: [[0, 0], [w, 0], [w, h], [0, h]], 원뿔: [[0, 0], [w, h], [0, h]], 구: range(19).map((i) => [w * Math.sin((i * Math.PI) / 18), w - w * Math.cos((i * Math.PI) / 18)]) }[name];
    const tall = name === '구' ? 2 * w : h;
    const circles = { 원기둥: [0, h], 원뿔: [h], 구: [w] }[name];
    const swept = circles.map((py) => poly([[x, y + py], ...range(k * 12 + 1).map((i) => at(w, py, i * 10))], 'soft', 'thin'));
    const done = name === '구' ? solid({ shape: 'sphere' }, x - w, y, 2 * w, 2 * w) : solid({ shape: SOLIDS[name] }, x - w, y - (name === '원뿔' ? 0 : ry), 2 * w, h + ry * (name === '원뿔' ? 1 : 2));
    return pic(230, tall + 60, [
        ...(k === 3 ? done : [...(k ? swept : []), poly(shape.map(([px, py]) => at(px, py, k * 120)), 'a')]),
        line(x, 4, x, y + tall + 22, 'help'), ...labels.map(([dx, dy, s, anchor]) => text(x + dx, y + dy, s, { size: 14, anchor: anchor ?? 'middle' })),
    ]);
};
// Pick the true sentences. Each wrong one comes with what to think of.
const pickFacts = (name, right, wrong, steps) => (r) => {
    const [yes, no] = [r.shuffle(right).slice(0, 2), r.shuffle(wrong).slice(0, 2)];
    return {
        q: `${name}에 대해 옳은 것을 모두 고르세요.`, input: 'pick', choices: r.shuffle([...yes, ...no.map(([one]) => one)]), a: yes, pic: pic(150, 128, solid({ shape: SOLIDS[name] }, 30, 6, 90, 114)),
        why: (key) => no.find(([one]) => key.includes(one))?.[1] ?? '옳은 것이 하나 더 있어요. 나머지도 읽어 보세요.',
        steps: steps(r), exp: `${yes[0]} ${yes[1]}`,
    };
};
const pickOne = (q, choices, a, why, exp, more = {}) => (r) => ({ q, choices: r.shuffle(choices), a, why: { _: why }, exp, ...more });

// --- 1. 원기둥
const canPic = (marks = []) => pic(260, 164, [...can(60, 10, 110, 140), ...marks]);
const HEIGHT_MARK = [line(188, 27, 188, 133, 'help'), line(182, 27, 194, 27), line(182, 133, 194, 133), text(214, 80, '높이', { size: 15 })];
const turnRect = (r) => {
    const [w, h] = r.until(() => [r.int(2, 12), r.int(3, 20)], ([a, b]) => a !== b && a * 2 !== b && a !== b * 2);
    const isHeight = r.int(0, 2) === 0;
    const answer = isHeight ? h : 2 * w;
    const s = 92 / Math.max(w, h);
    const [W, H] = [Math.max(46, w * s), Math.max(30, h * s)];
    const labels = [[W / 2, H + 14, `${w}cm`], [-8, H / 2, `${h}cm`, 'end']];
    const flat = spinPic('원기둥', 0, { w: W, h: H, labels });
    return {
        q: `직사각형을 점선을 중심으로 한 바퀴 돌렸어요. 만들어진 원기둥의 ${isHeight ? '높이는' : '밑면의 지름은'} 몇 cm일까요?`, pic: flat, a: answer, unit: 'cm',
        why: isHeight ? { [w]: '점선에서 옆으로 나간 길이예요. 이 길이는 밑면의 반지름이 돼요.', [2 * w]: '밑면의 지름이에요. 높이는 위아래의 길이예요.', _: '돌려도 위아래의 길이는 그대로예요.' }
            : { [w]: '점선에서 끝까지의 길이라 반지름이에요. 지름은 그 2배예요.', [h]: '높이가 되는 길이예요.', [2 * h]: '점선과 나란한 변은 높이가 돼요. 다른 변을 보세요.', _: '점선에서 가장 먼 곳까지의 길이가 반지름이 돼요.' },
        steps: isHeight ? [
            pickOne('점선에 붙어 있는 변은 원기둥의 어떤 길이가 될까요?', ['밑면의 반지름', '밑면의 지름', '높이'], '높이', '돌려도 그 자리에 서 있는 변이에요. 위아래의 길이를 생각해요.', '점선에 붙은 변의 길이가 높이예요.')(r),
            { q: '점선에 붙어 있는 변은 몇 cm일까요?', a: h, unit: 'cm', why: { _: '점선 옆에 쓰인 길이를 보세요.' }, exp: `높이는 ${h}cm예요.` },
        ] : [
            pickOne('점선에서 옆으로 나간 변은 밑면의 어떤 길이가 될까요?', ['반지름', '지름', '둘레'], '반지름', '점선이 원의 가운데예요. 가운데에서 끝까지의 길이를 무엇이라고 하나요?', '점선이 원의 중심이니까 반지름이에요.')(r),
            { q: `반지름이 ${w}cm이면 지름은 몇 cm일까요?`, eq: `${w} × 2 = □`, a: answer, unit: 'cm', why: { _: '지름은 반지름의 2배예요.' }, exp: `밑면의 지름은 ${answer}cm예요.` },
        ],
        exp: isHeight ? `점선에 붙은 변 ${h}cm가 그대로 높이가 돼요.` : `옆으로 나간 변이 반지름이에요. ${w} × 2 = ${answer}이에요.`,
    };
};
const taper = (x, y, w, h) => [curve(`M${f(x + w * 0.22)},${f(y + 8)} L${f(x)},${f(y + h - 10)} A${f(w / 2)},10 0 0 0 ${f(x + w)},${f(y + h - 10)} L${f(x + w * 0.78)},${f(y + 8)} Z`, 'white'), { ...curve(`M${f(x + w * 0.22)},${f(y + 8)} A${f(w * 0.28)},7 0 0 0 ${f(x + w * 0.78)},${f(y + 8)} A${f(w * 0.28)},7 0 0 0 ${f(x + w * 0.22)},${f(y + 8)} Z`, 'soft') }];
const pickCans = (r) => {
    const right = r.shuffle([() => can(30, 8, 50, 92), () => can(12, 34, 92, 44), () => lyingCan(10, 28, 96, 48), () => can(40, 6, 34, 96), () => lyingCan(24, 14, 66, 78)]).slice(0, 2);
    const wrong = r.shuffle([
        [() => taper(18, 10, 80, 88), '두 원의 크기가 달라요. 원기둥은 위와 아래의 원이 합동이에요.'],
        [() => solid({ shape: 'cone' }, 22, 8, 72, 92), '한쪽 끝이 뾰족해요. 원기둥은 양쪽에 똑같은 원이 있어요.'],
        [() => solid({ shape: 'prism', n: 4 }, 22, 8, 72, 92), '밑면이 원이 아니라 사각형이에요.'],
        [() => solid({ shape: 'prism', n: 6 }, 22, 8, 72, 92), '밑면이 원이 아니라 육각형이에요.'],
        [() => ball(58, 54, 42), '평평한 면이 없어요. 원기둥에는 평평한 원이 두 개 있어요.'],
    ]).slice(0, 2);
    const mixed = r.shuffle([...right.map((draw) => ({ draw })), ...wrong.map(([draw, said]) => ({ draw, said }))]);
    return {
        q: '원기둥을 모두 고르세요.', input: 'pick', choices: mixed.map(({ draw }, i) => card(LABELS[i], 116, 108, draw())), a: LABELS.slice(0, 4).filter((_, i) => !mixed[i].said),
        why: (key) => mixed.find(({ said }, i) => said && key.includes(LABELS[i]))?.said ?? '하나 더 있어요. 눕혀 놓거나 납작해도 원기둥일 수 있어요.',
        steps: [
            pickOne('원기둥의 밑면은 어떤 모양일까요?', ['원', '사각형', '삼각형'], '원', '통조림의 뚜껑을 떠올려 보세요.', '밑면은 원이에요.', { pic: canPic() })(r),
            pickOne('원기둥의 두 밑면은 크기가 어떨까요?', ['서로 같아요.', '아래가 더 커요.', '위가 더 커요.'], '서로 같아요.', '통조림의 위와 아래를 견주어 보세요.', '두 밑면은 합동이고 서로 평행해요. 이런 모양을 찾아요.', { pic: canPic() })(r),
        ],
        exp: '똑같은 원 두 개가 평행하게 마주 보는 것이 원기둥이에요. 눕혀도 원기둥이에요.',
    };
};
const lesson1 = {
    warm: [{ q: '각기둥에서 서로 평행하고 합동인 두 면을 무엇이라고 할까요?', pic: pic(150, 124, solid({ shape: 'prism', n: 5 }, 30, 6, 90, 112)), choices: ['밑면', '옆면', '모서리'], a: '밑면', why: { 옆면: '옆면은 두 밑면과 만나는 직사각형이에요.', 모서리: '모서리는 면과 면이 만나는 선분이에요.' }, exp: '위와 아래에 마주 보는 두 면이 밑면이에요.' }],
    explore: {
        say: '직사각형 종이를 막대에 붙였어요. 막대를 돌리면 종이가 지나간 자리가 생겨요.', q: '한 바퀴를 다 돌리면 어떤 모양이 될까요?',
        tap: { label: '3분의 1바퀴 돌리기', n: 3, pic: (k) => spinPic('원기둥', k) },
        choices: [solidCard('가', '원뿔'), solidCard('나', '원기둥'), solidCard('다', '구')], a: '나', why: { 가: '뾰족한 곳이 있나요? 직사각형의 위쪽 변도 돌면서 원을 만들어요.', 다: '옆에서 보면 어떤가요? 직사각형의 바깥쪽 변은 곧게 서 있어요.' }, exp: '위와 아래에 똑같은 원이 생겨요.',
    },
    show: [
        { say: '위와 아래의 면이 서로 평행하고 합동인 원인 기둥 모양을 원기둥이라고 해요.', pic: canPic() },
        { say: '마주 보는 두 원이 밑면, 옆을 둘러싼 굽은 면이 옆면이에요.', pic: canPic([text(115, 28, '밑면', { size: 15 }), text(115, 90, '옆면', { size: 15 })]) },
        { say: '두 밑면 사이의 거리가 높이예요. 밑면에 수직으로 재요.', pic: canPic(HEIGHT_MARK) },
        { say: '돌린 직사각형에서 옆으로 나간 변은 밑면의 반지름, 점선에 붙은 변은 높이가 돼요.', pic: spinPic('원기둥', 0, { labels: [[31, 112, '반지름'], [-8, 48, '높이', 'end']] }) },
        { say: '각기둥처럼 밑면이 2개지만, 밑면이 원이고 옆면이 굽어서 모서리와 꼭짓점이 없어요.', pic: pic(300, 124, [...solid({ shape: 'prism', n: 5 }, 30, 6, 90, 112), ...solid({ shape: 'cylinder' }, 180, 6, 90, 112)]) },
    ],
    make: [turnRect, pickCans],
    remember: '원기둥은 합동인 두 원이 평행하게 마주 봐요. 밑면은 2개이고 옆면은 굽은 면이에요.',
};

// --- 2. 원기둥의 전개도
// ratio: width of the side compared with the right one. sides: where the two circles are (-1 above, 1 below)
const netItems = (x, y, R, h, { ratio = 1, sides = [-1, 1], small = 1, bold = false, at = 0.5 } = {}) => {
    const w = 2 * Math.PI * R * ratio;
    return [
        rect(x, y, w, h, 'soft'), ...sides.map((side, i) => {
            const size = i ? R * small : R;
            const cx = x + (sides[0] === sides[1] ? w * (i ? 0.76 : 0.24) : w * at);
            return circle(cx, side < 0 ? y - size : y + h + size, size, 'white', bold ? 'bold' : 'line');
        }),
        ...(bold ? [line(x, y, x + w, y, 'bold'), line(x, y + h, x + w, y + h, 'bold')] : []),
    ];
};
const netPic = ({ width, height, radius, bold }) => pic(300, 200, [
    ...netItems(50, 66, 26, 60, { bold, at: 0.67 }), ...(width ? [text(90, 54, width, { size: 14 })] : []), ...(height ? [text(222, 96, height, { size: 14, anchor: 'start' })] : []),
    ...(radius ? [line(159.4, 40, 185.4, 40, 'help'), circle(159.4, 40, 2.5, 'dark'), text(194, 36, radius, { size: 14, anchor: 'start' })] : []),
]);
const unrollPic = (k) => (k === 2 ? netPic({}) : pic(300, 200, [
    ...(k ? [...can(100, 50, 84, 100), ellipse(142, 24, 42, 13, 'white'), ellipse(142, 180, 42, 13, 'white')] : can(100, 40, 84, 116)), line(142, k ? 63 : 53, 142, k ? 150 : 156, 'help'), text(226, 100, k ? '옆을 잘라요' : '점선을 잘라요', { size: 13 }),
]));
const sideWidth = (r) => {
    const [radius, h] = r.until(() => [r.int(2, 10), r.int(4, 20)], ([a, b]) => b !== 2 * a && b !== a);
    const answer = pi(2 * radius);
    return {
        q: `밑면의 반지름이 ${radius}cm, 높이가 ${h}cm인 원기둥의 전개도예요. 옆면의 가로는 몇 cm일까요? (원주율: 3.14)`, pic: netPic({ width: '□cm', height: `${h}cm`, radius: `${radius}cm` }), a: answer, unit: 'cm',
        why: { [2 * radius]: '밑면의 지름이에요. 옆면은 밑면을 한 바퀴 둘러싸요.', [pi(radius)]: '반지름에 바로 3.14를 곱했어요. 지름에 곱해요.', [h]: '높이는 옆면의 세로예요.', [pi(radius * radius)]: '밑면의 넓이를 구했어요. 둘레를 구해요.', _: '옆면을 다시 말면 가로가 밑면의 둘레와 꼭 맞아요.' },
        steps: [
            pickOne('옆면의 가로는 원기둥의 어떤 길이와 같을까요?', ['밑면의 둘레', '밑면의 지름', '높이'], '밑면의 둘레', '전개도를 다시 말아 보세요. 가로가 원을 한 바퀴 둘러싸요.', '가로는 밑면의 둘레와 만나요.', { pic: netPic({ bold: true }) })(r),
            { q: '밑면의 지름은 몇 cm일까요?', eq: `${radius} × 2 = □`, a: 2 * radius, unit: 'cm', why: { _: '반지름의 2배예요.' }, exp: `지름은 ${2 * radius}cm예요.` },
            { q: '밑면의 둘레는 몇 cm일까요?', eq: `${2 * radius} × 3.14 = □`, a: answer, unit: 'cm', why: { _: '지름에 3.14를 곱해요.' }, exp: `둘레가 ${answer}cm니까 옆면의 가로도 같아요.` },
        ],
        exp: `가로는 밑면의 둘레예요. ${radius} × 2 × 3.14 = ${answer}이에요.`,
    };
};
const backToRadius = (r) => {
    const radius = r.int(2, 12);
    const h = r.until(() => r.int(4, 20), (n) => n !== radius && n !== 2 * radius);
    const width = pi(2 * radius);
    return {
        q: `원기둥의 전개도에서 옆면의 가로가 ${width}cm예요. 밑면의 반지름은 몇 cm일까요? (원주율: 3.14)`, pic: netPic({ width: `${width}cm`, height: `${h}cm`, radius: '□cm' }), a: radius, unit: 'cm',
        why: { [2 * radius]: '지름을 구했어요. 반지름은 그 반이에요.', [h]: '세로는 원기둥의 높이예요.', _: '가로가 밑면의 둘레예요. 둘레를 3.14로 나누면 지름이에요.' },
        steps: [
            { q: '가로는 밑면의 둘레와 같아요. 밑면의 지름은 몇 cm일까요?', eq: `${width} ÷ 3.14 = □`, a: 2 * radius, unit: 'cm', why: { _: `□ × 3.14 = ${width}이 되는 수를 찾아요.` }, exp: `지름은 ${2 * radius}cm예요.` },
            { q: '반지름은 몇 cm일까요?', eq: `${2 * radius} ÷ 2 = □`, a: radius, unit: 'cm', why: { _: '지름의 반이에요.' }, exp: `반지름은 ${radius}cm예요.` },
        ],
        exp: `${width} ÷ 3.14 = ${2 * radius}, 그 반은 ${radius}이에요.`,
    };
};
const NETS = [
    [{ ratio: 0.62 }, '옆면의 가로가 너무 짧아요. 밑면의 둘레만큼 길어야 한 바퀴를 두를 수 있어요.'], [{ sides: [-1, -1] }, '두 밑면이 같은 쪽에 있어요. 접으면 한쪽이 뚫려요.'],
    [{ small: 0.6 }, '두 원의 크기가 달라요. 원기둥의 두 밑면은 합동이에요.'], [{ sides: [-1] }, '밑면이 하나뿐이에요. 원기둥의 밑면은 2개예요.'], [{ ratio: 1.3 }, '옆면의 가로가 너무 길어요. 밑면의 둘레와 같아야 해요.'],
];
const pickNet = (r) => {
    const [R, h] = [r.pick([12, 13, 14]), r.pick([20, 28, 36])];
    const mixed = r.shuffle([[{}], ...r.shuffle(NETS).slice(0, 3)]);
    const right = LABELS[mixed.findIndex(([, said]) => !said)];
    return {
        q: '원기둥을 만들 수 있는 전개도는 어느 것일까요?', a: right,
        choices: mixed.map(([look], i) => { const w = 2 * Math.PI * R * (look.ratio ?? 1); return card(LABELS[i], 136, h + 4 * R + 10, netItems(68 - w / 2, 2 * R + 5, R, h, look)); }),
        why: Object.fromEntries(mixed.flatMap(([, said], i) => (said ? [[LABELS[i], said]] : []))),
        steps: [
            { q: '원기둥의 전개도에는 밑면이 되는 원이 몇 개 있어야 할까요?', a: 2, unit: '개', pic: canPic(), why: { _: '원기둥의 위와 아래를 생각해요.' }, exp: '똑같은 원이 옆면의 위와 아래에 하나씩 있어야 해요.' },
            pickOne('옆면의 가로는 무엇과 길이가 같아야 할까요?', ['밑면의 둘레', '밑면의 지름', '높이'], '밑면의 둘레', '옆면이 밑면을 한 바퀴 둘러싸야 해요.', '가로가 밑면 지름의 3배보다 조금 긴 것을 찾아요.', { pic: netPic({ bold: true }) })(r),
        ],
        exp: '합동인 원이 위와 아래에 하나씩 있고, 가로가 밑면의 둘레와 같아요.',
    };
};
const lesson2 = {
    warm: [{ q: '지름이 10cm인 원의 원주는 몇 cm일까요? (원주율: 3.14)', a: '31.4', unit: 'cm', why: { '78.5': '넓이를 구했어요. 원주는 지름에 3.14를 곱해요.', '62.8': '10cm가 이미 지름이에요. 2배 하지 않아요.', _: '지름에 3.14를 곱해요.' }, exp: '10 × 3.14 = 31.4예요.' }],
    explore: {
        say: '종이로 만든 원기둥을 잘라서 펼쳐 보세요.', q: '굽은 옆면을 펼치면 어떤 모양이 될까요?',
        tap: { label: '잘라서 펼치기', n: 2, pic: unrollPic },
        choices: ['직사각형', '삼각형', '원'], a: '직사각형', why: { 삼각형: '펼친 그림의 가운데를 보세요. 변이 몇 개인가요?', 원: '원은 밑면이에요. 옆면은 가운데에 있어요.' }, exp: '굽어 있던 옆면이 평평한 직사각형이 되었어요.',
    },
    show: [
        { say: '원기둥을 잘라 펼친 그림이 원기둥의 전개도예요. 원 2개와 직사각형 1개예요.', pic: netPic({}) },
        { say: '굵은 선끼리 만나요. 옆면의 가로는 밑면의 둘레와 길이가 같아요.', pic: netPic({ bold: true }), eq: '(옆면의 가로) = (밑면의 둘레)' },
        { say: '옆면의 세로는 원기둥의 높이와 같아요.', pic: netPic({ width: '밑면의 둘레', height: '높이' }), eq: '(옆면의 세로) = (높이)' },
        { say: '밑면의 반지름이 3cm이면 가로는 지름 6cm에 3.14를 곱한 길이예요.', pic: netPic({ width: '□cm', radius: '3cm' }), eq: '3 × 2 × 3.14 = 18.84' },
        { say: '가로가 이렇게 짧으면 밑면을 한 바퀴 두를 수 없어요. 지름의 3배보다 조금 길어야 해요.', pic: pic(230, 176, netItems(66, 56, 24, 56, { ratio: 0.6 })) },
        { say: '그릴 때는 가로와 세로를 구해 직사각형을 먼저 그려요. 그 위와 아래에 밑면을 하나씩 붙여 그려요.', pic: netPic({ width: '18.84cm', height: '5cm', radius: '3cm' }), eq: '밑면의 반지름 3cm, 높이 5cm' },
    ],
    make: [sideWidth, pickNet, backToRadius],
    remember: '원기둥의 전개도에서 옆면의 가로는 밑면의 둘레, 세로는 높이와 같아요.',
};

// --- 3. 원뿔
const conePic = ({ top, base, height, slant, round, lines = 1 } = {}) => pic(290, 176, [
    ...solid({ shape: 'cone' }, 70, 22, 140, 134), ...(top ? [text(140, 10, top, { size: 14 })] : []),
    ...(height ? [line(140, 22, 140, 131, 'help'), rect(140, 121, 10, 10, 'none', 'thin'), text(134, 90, height, { size: 13, anchor: 'end' })] : []),
    ...(base ? [line(140, 131, 210, 131, 'help'), text(176, 120, base, { size: 14 })] : []), ...(slant ? [line(140, 22, 210, 131, 'bold'), text(188, 72, slant, { size: 14, anchor: 'start' })] : []),
    ...(round ? [text(140, 88, round, { size: 14 })] : []), ...(lines > 1 ? [[-70, 131], [-40, 150], [10, 155], [48, 148], [70, 131]].map(([dx, y]) => line(140, 22, 140 + dx, y, 'bold')) : []),
]);
const coneLength = (r) => {
    const [a, b, c] = r.pick([[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [5, 12, 13], [8, 15, 17], [10, 24, 26], [15, 20, 25]]);
    const asks = r.pick(['높이', '모선의 길이', '밑면의 지름']);
    const answer = { 높이: b, '모선의 길이': c, '밑면의 지름': 2 * a }[asks];
    const picture = conePic({ height: `${b}cm`, slant: `${c}cm`, base: `${a}cm` });
    const steps = {
        높이: [pickOne('높이는 어떻게 잰 길이일까요?', ['꼭짓점에서 밑면에 수직으로', '꼭짓점에서 비스듬히', '밑면을 가로질러'], '꼭짓점에서 밑면에 수직으로', '키를 잴 때처럼 곧게 재요.', '밑면과 직각을 이루는 선을 찾아요.')],
        '모선의 길이': [pickOne('모선은 어떤 선분일까요?', ['꼭짓점과 밑면의 둘레를 이은 선분', '꼭짓점과 밑면의 중심을 이은 선분', '밑면을 가로지르는 선분'], '꼭짓점과 밑면의 둘레를 이은 선분', '옆면을 따라 비스듬히 내려오는 선분이에요.', '옆면을 따라 내려오는 굵은 선이에요.')],
        '밑면의 지름': [pickOne('밑면에 그은 점선은 어떤 길이일까요?', ['반지름', '지름', '둘레'], '반지름', '밑면의 가운데에서 끝까지 그은 선이에요.', '가운데에서 끝까지라 반지름이에요.')],
    }[asks];
    return {
        q: `이 원뿔의 ${asks === '높이' ? '높이는' : asks === '모선의 길이' ? '모선의 길이는' : '밑면의 지름은'} 몇 cm일까요?`, pic: picture, a: answer, unit: 'cm',
        why: {
            높이: { [c]: '비스듬한 선은 모선이에요. 높이는 밑면에 수직으로 재요.', [a]: '밑면의 반지름이에요.', _: '직각 표시가 있는 세로 점선을 보세요.' },
            '모선의 길이': { [b]: '수직으로 잰 높이예요. 모선은 옆면을 따라 비스듬해요.', [a]: '밑면의 반지름이에요.', _: '옆면을 따라 내려오는 굵은 선을 보세요.' },
            '밑면의 지름': { [a]: '가운데에서 끝까지라 반지름이에요. 2배 해요.', [c]: '모선의 길이예요. 밑면에 있는 선을 보세요.', [b]: '높이예요. 밑면에 있는 선을 보세요.', _: '밑면에 그은 점선은 반지름이에요. 2배를 해요.' },
        }[asks],
        steps: [steps[0](r), { q: asks === '밑면의 지름' ? '그러면 지름은 몇 cm일까요?' : '그림에서 그 선의 길이는 몇 cm일까요?', ...(asks === '밑면의 지름' && { eq: `${a} × 2 = □` }), a: answer, unit: 'cm', why: { _: asks === '밑면의 지름' ? '반지름의 2배예요.' : asks === '높이' ? '직각 표시가 있는 세로 점선을 보세요.' : '굵은 선 옆의 길이를 보세요.' }, exp: `${answer}cm예요.` }],
        exp: { 높이: `밑면에 수직인 점선의 길이 ${b}cm가 높이예요.`, '모선의 길이': `꼭짓점과 밑면의 둘레를 이은 굵은 선 ${c}cm가 모선이에요.`, '밑면의 지름': `반지름이 ${a}cm니까 지름은 ${a} × 2 = ${2 * a}(cm)예요.` }[asks],
    };
};
const turnTriangle = (r) => {
    const [w, h] = r.until(() => [r.int(2, 12), r.int(3, 20)], ([a, b]) => a !== b && a * 2 !== b);
    const isHeight = r.bool();
    const answer = isHeight ? h : 2 * w;
    const s = 92 / Math.max(w, h);
    const [W, H] = [Math.max(46, w * s), Math.max(34, h * s)];
    return {
        q: `직각삼각형을 점선을 중심으로 한 바퀴 돌렸어요. 만들어진 원뿔의 ${isHeight ? '높이는' : '밑면의 지름은'} 몇 cm일까요?`, pic: spinPic('원뿔', 0, { w: W, h: H, labels: [[W / 2, H + 14, `${w}cm`], [-8, H / 2, `${h}cm`, 'end']] }), a: answer, unit: 'cm',
        why: isHeight ? { [w]: '점선에서 옆으로 나간 변은 밑면의 반지름이 돼요.', [2 * w]: '밑면의 지름이에요. 위아래의 길이를 찾아요.', _: '점선에 붙은 변이 높이가 돼요.' } : { [w]: '반지름이에요. 지름은 그 2배예요.', [h]: '점선에 붙은 변은 높이가 돼요.', _: '점선에서 옆으로 나간 변이 반지름이에요. 2배를 해요.' },
        steps: [
            pickOne('점선에서 옆으로 나간 변은 원뿔의 어떤 길이가 될까요?', ['밑면의 반지름', '밑면의 지름', '모선'], '밑면의 반지름', '점선이 밑면의 가운데를 지나요. 가운데에서 끝까지예요.', '밑면의 반지름이 돼요. 점선에 붙은 변은 높이예요.')(r),
            isHeight ? { q: '점선에 붙어 있는 변은 몇 cm일까요?', a: h, unit: 'cm', why: { _: '점선 옆에 쓰인 길이를 보세요.' }, exp: `높이는 ${h}cm예요.` } : { q: '밑면의 지름은 몇 cm일까요?', eq: `${w} × 2 = □`, a: answer, unit: 'cm', why: { _: '반지름의 2배예요.' }, exp: `지름은 ${answer}cm예요.` },
        ],
        exp: isHeight ? `점선에 붙은 변 ${h}cm가 높이가 돼요.` : `옆으로 나간 변이 반지름이에요. ${w} × 2 = ${answer}이에요.`,
    };
};
const coneFacts = pickFacts('원뿔', ['밑면이 1개예요.', '꼭짓점이 1개예요.', '옆면은 굽은 면이에요.', '모선의 길이는 모두 같아요.', '모선은 높이보다 길어요.'], [
    ['밑면이 2개예요.', '밑면이 2개인 것은 원기둥이에요. 원뿔의 위쪽은 뾰족해요.'], ['모선은 1개뿐이에요.', '꼭짓점에서 밑면의 둘레로 선분을 몇 개나 그을 수 있을까요? 셀 수 없이 많아요.'],
    ['높이와 모선의 길이가 같아요.', '비스듬히 내려오는 모선이 곧게 내려오는 높이보다 길어요.'], ['옆면은 삼각형이에요.', '앞에서 보면 삼각형 같지만 옆면은 하나로 이어진 굽은 면이에요.'], ['꼭짓점이 없어요.', '맨 위의 뾰족한 점을 보세요.'],
], (r) => [
    { q: '원뿔의 밑면은 몇 개일까요?', a: 1, unit: '개', why: { 2: '위쪽은 평평한 면이 아니라 뾰족한 점이에요.', _: '평평한 원을 세어 보세요.' }, exp: '아래에 1개 있어요. 위에는 꼭짓점이 있어요.' },
    pickOne('모선과 높이 가운데 어느 것이 더 길까요?', ['모선', '높이', '둘이 같아요.'], '모선', '비스듬히 가는 길과 곧게 내려가는 길을 견주어 보세요.', '비스듬한 모선이 더 길어요. 모선은 셀 수 없이 많고 길이가 모두 같아요.', { pic: conePic({ height: '높이', slant: '모선' }) })(r),
]);
const lesson3 = {
    warm: [turnRect],
    explore: {
        say: '이번에는 직각삼각형 종이를 막대에 붙이고 돌려 보세요.', q: '만들어진 모양에 평평한 면은 몇 개일까요?',
        tap: { label: '3분의 1바퀴 돌리기', n: 3, pic: (k) => spinPic('원뿔', k) },
        a: 1, unit: '개', why: { 2: '원기둥과 달리 위쪽은 뾰족해요. 아래만 평평해요.', 0: '바닥을 보세요. 삼각형의 아래쪽 변이 원을 만들었어요.', _: '바닥에 닿는 평평한 원을 찾아보세요.' }, exp: '아래쪽에 원이 1개 있고, 위쪽은 뾰족한 점이에요.',
    },
    show: [
        { say: '밑면이 원이고 옆면이 굽은 면인 뿔 모양을 원뿔이라고 해요. 고깔처럼 생겼어요.', pic: conePic() },
        { say: '평평한 원이 밑면, 굽은 면이 옆면, 뾰족한 점이 원뿔의 꼭짓점이에요.', pic: conePic({ top: '꼭짓점', round: '옆면' }) },
        { say: '꼭짓점에서 밑면에 수직으로 내린 선분의 길이가 높이예요.', pic: conePic({ height: '높이' }) },
        { say: '꼭짓점과 밑면의 둘레의 한 점을 이은 선분이 모선이에요. 많이 그을 수 있고 길이가 같아요.', pic: conePic({ lines: 5 }) },
        { say: '모선은 비스듬해서 높이보다 길어요. 높이를 물을 때 모선을 답하지 않게 조심해요.', pic: conePic({ height: '4cm', slant: '5cm', base: '3cm' }), eq: '높이 4cm, 모선 5cm' },
    ],
    make: [coneLength, turnTriangle, coneFacts],
    remember: '원뿔은 밑면이 1개, 꼭짓점이 1개예요. 높이는 수직으로, 모선은 비스듬히 재요.',
};

// --- 4. 구와 세 도형 견주기
const VIEWS = { 원: () => circle(58, 54, 40, 'soft'), 직사각형: () => rect(28, 12, 60, 84, 'soft'), 이등변삼각형: () => poly([[58, 10], [22, 96], [94, 96]], 'soft') };
const FRONT = { 원기둥: '직사각형', 원뿔: '이등변삼각형', 구: '원' };
const spherePic = ({ labels, across } = {}) => pic(200, 150, [
    circle(100, 74, 66), curve('M34,74 A66,30 0 0 0 166,74'), curve('M34,74 A66,30 0 0 1 166,74', 'none', 'dash'), circle(100, 74, 3, 'dark'), line(across ? 34 : 100, 74, 166, 74, 'help'), ...(labels ?? []),
]);
const sphereSize = (r) => {
    const n = r.int(2, 20);
    const isHalf = r.bool();
    const givesRadius = isHalf ? false : r.bool();
    const [given, answer] = givesRadius ? [n, 2 * n] : [2 * n, n];
    const asks = givesRadius ? '지름은' : '반지름은';
    return {
        q: isHalf ? `지름이 ${given}cm인 반원을 점선을 중심으로 한 바퀴 돌렸어요. 만들어진 구의 반지름은 몇 cm일까요?` : `${givesRadius ? '반지름이' : '지름이'} ${given}cm인 구가 있어요. 이 구의 ${asks} 몇 cm일까요?`, a: answer, unit: 'cm',
        pic: isHalf ? spinPic('구', 0, { w: 52, labels: [[-8, 52, `${given}cm`, 'end']] }) : spherePic({ across: !givesRadius, labels: [text(givesRadius ? 133 : 100, 62, `${given}cm`, { size: 15 })] }),
        why: { [given]: '주어진 길이를 그대로 썼어요. 반지름과 지름을 구별해요.', ...(givesRadius ? { [n / 2]: '반이 아니라 2배를 해야 해요.' } : { [given * 2]: '2배가 아니라 반을 해야 해요.' }), _: '반지름은 중심에서 겉까지, 지름은 끝에서 끝까지예요.' },
        steps: [
            pickOne(isHalf ? '점선에 붙은 곧은 선은 구의 어떤 길이가 될까요?' : '중심을 지나게 곧게 그은 점선은 구의 어떤 길이일까요?', ['반지름', '지름'], givesRadius ? '반지름' : '지름', '점선이 중심에서 멈추는지, 끝에서 끝까지 가는지 보세요.', givesRadius ? '중심에서 겉까지라 반지름이에요.' : '끝에서 끝까지라 지름이에요.')(r),
            { q: `구의 ${asks} 몇 cm일까요?`, eq: givesRadius ? `${n} × 2 = □` : `${2 * n} ÷ 2 = □`, a: answer, unit: 'cm', why: { _: '지름은 반지름의 2배예요.' }, exp: `${answer}cm예요.` },
        ],
        exp: givesRadius ? `${n} × 2 = ${2 * n}이에요.` : `${2 * n} ÷ 2 = ${n}이에요.`,
    };
};
const seeShape = (r) => {
    const name = r.pick(Object.keys(SOLIDS));
    const isTop = r.int(0, 2) === 0;
    const order = r.shuffle(Object.keys(VIEWS));
    const right = isTop ? '원' : FRONT[name];
    const label = (view) => LABELS[order.indexOf(view)];
    if (r.bool()) {
        const names = r.shuffle(Object.keys(SOLIDS));
        return {
            q: `위에서 보면 원, 앞에서 보면 ${withParticle(FRONT[name], '으로')} 보이는 입체도형은 어느 것일까요?`, choices: names.map((one, i) => solidCard(LABELS[i], one)), a: LABELS[names.indexOf(name)],
            pic: pic(250, 126, [text(62, 10, '위에서', { size: 13 }), circle(62, 72, 40, 'soft'), text(188, 10, '앞에서', { size: 13 }), { 원: circle(188, 72, 40, 'soft'), 직사각형: rect(158, 26, 60, 90, 'soft'), 이등변삼각형: poly([[188, 26], [150, 114], [226, 114]], 'soft') }[FRONT[name]]]),
            why: Object.fromEntries(names.flatMap((one, i) => (one === name ? [] : [[LABELS[i], `${withParticle(one, '은')} 앞에서 보면 ${withParticle(FRONT[one], '으로')} 보여요.`]]))),
            steps: [
                pickOne('세 도형을 위에서 보면 어떻게 보일까요?', ['모두 원으로 보여요.', '원기둥만 원으로 보여요.', '구만 원으로 보여요.'], '모두 원으로 보여요.', '원기둥, 원뿔, 구를 위에서 내려다본다고 생각해요.', '위에서는 구별할 수 없어요. 앞에서 본 모양이 중요해요.')(r),
                pickOne(`앞에서 보면 ${withParticle(FRONT[name], '으로')} 보이는 것은 무엇일까요?`, Object.keys(SOLIDS), name, '앞에서 본 바깥 선의 모양을 하나씩 떠올려 보세요.', `${withParticle(name, '이에요')}.`)(r),
            ],
            exp: `${withParticle(name, '은')} 앞에서 보면 ${withParticle(FRONT[name], '으로')} 보여요.`,
        };
    }
    return {
        q: `${withParticle(name, '을')} ${isTop ? '위' : '앞'}에서 보면 어떤 모양으로 보일까요?`, pic: pic(150, 128, solid({ shape: SOLIDS[name] }, 30, 6, 90, 114)), choices: order.map((view, i) => card(LABELS[i], 116, 108, [VIEWS[view]()])), a: label(right),
        why: Object.fromEntries(order.filter((view) => view !== right).map((view) => [label(view), isTop ? '앞에서 본 모양이 아니에요. 위에서 내려다본 모양을 생각해요.' : view === '원' ? '위에서 본 모양이에요. 앞에서 똑바로 본 모양을 생각해요.' : '바깥 선을 따라가 보세요. 위쪽이 뾰족한지, 평평한지, 둥근지 보세요.'])),
        steps: isTop ? [
            pickOne(`위에서 내려다보면 ${name}의 무엇이 보일까요?`, ['둥근 원 모양', '뾰족한 옆모습', '네모난 옆모습'], '둥근 원 모양', '머리 위에서 내려다본다고 생각해요. 옆모습은 보이지 않아요.', '둘레가 원으로 보여요.')(r),
            pickOne('그 모양의 이름은 무엇일까요?', Object.keys(VIEWS), '원', '굽은 선으로 둘러싸인 모양이에요.', '원이에요.')(r),
        ] : [
            pickOne(`${name}의 위쪽은 앞에서 볼 때 어떻게 보일까요?`, ['뾰족해요.', '곧은 선이에요.', '둥글어요.'], { 원기둥: '곧은 선이에요.', 원뿔: '뾰족해요.', 구: '둥글어요.' }[name], '눈높이를 맞추고 똑바로 본다고 생각해요.', { 원기둥: '평평한 밑면을 옆에서 보니까 곧은 선이에요.', 원뿔: '꼭짓점이 있어서 뾰족해요.', 구: '구는 어디나 둥글어요.' }[name])(r),
            pickOne('그 모양의 이름은 무엇일까요?', Object.keys(VIEWS), right, '위쪽과 양옆의 선을 차례로 떠올려 보세요.', `${withParticle(right, '으로')} 보여요.`)(r),
        ],
        exp: `${withParticle(name, '은')} ${isTop ? '위' : '앞'}에서 보면 ${withParticle(right, '으로')} 보여요.`,
    };
};
const lesson4 = {
    warm: [turnTriangle],
    explore: {
        say: '이번에는 반원 모양 종이를 막대에 붙이고 돌려 보세요.', q: '만들어진 모양은 무엇과 닮았을까요?',
        tap: { label: '3분의 1바퀴 돌리기', n: 3, pic: (k) => spinPic('구', k, { w: 52 }) },
        choices: ['공', '통조림', '고깔'], a: '공', why: { 통조림: '통조림에는 평평한 원이 두 개 있어요. 평평한 곳이 있나요?', 고깔: '고깔은 한쪽이 뾰족해요. 뾰족한 곳이 있나요?' }, exp: '어디나 둥근 공 모양이에요.',
    },
    show: [
        { say: '공처럼 어느 쪽에서 보아도 둥근 모양을 구라고 해요. 평평한 면이 없어요.', pic: pic(160, 140, ball(80, 70, 62)) },
        { say: '가장 안쪽에 있는 점이 구의 중심이에요. 중심에서 겉까지의 거리가 반지름이에요.', pic: spherePic({ labels: [text(100, 90, '중심', { size: 14 }), text(130, 62, '반지름', { size: 13 })] }) },
        { say: '반원을 돌려 만들었으니 반원의 반지름이 그대로 구의 반지름이 돼요.', pic: spinPic('구', 0, { w: 52, labels: [[-8, 52, '지름', 'end']] }) },
        { say: '세 도형은 위에서 보면 모두 원이에요. 앞에서 보면 서로 달라요.', pic: pic(330, 176, [
            ...Object.keys(SOLIDS).flatMap((name, i) => [text(62 + i * 104, 12, name, { size: 14, bold: true }), ...solid({ shape: SOLIDS[name] }, 34 + i * 104, 26, 56, 64)]),
            rect(40, 112, 44, 54, 'soft'), poly([[166, 112], [140, 166], [192, 166]], 'soft'), circle(270, 139, 27, 'soft'),
        ]), eq: '앞에서: 직사각형, 이등변삼각형, 원' },
        { say: '원기둥은 밑면이 2개, 원뿔은 밑면과 꼭짓점이 1개씩, 구는 밑면도 꼭짓점도 없어요.', eq: '밑면: 2개, 1개, 0개' },
    ],
    make: [sphereSize, seeShape],
    types: ['g6-spin-shape:1', 'g6-round-facts:1'],
    remember: '구는 어느 쪽에서 보아도 원이에요. 원기둥, 원뿔, 구는 앞에서 본 모양으로 구별해요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
