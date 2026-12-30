import { card, circle, curve, grid, LABELS, line, path, pic, poly, range, rect, text } from '../kit.js';

const rad = (deg) => (deg * Math.PI) / 180;
const unit = ([x, y]) => { const d = Math.hypot(x, y); return [x / d, y / d]; };
const minus = (a, b) => [a[0] - b[0], a[1] - b[1]];
const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const degBetween = (u, v) => (Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)))) * 180) / Math.PI;
// Points or shapes that are all about one shape: angles at every corner
const anglesOf = (p) => p.map((o, i) => degBetween(minus(p[(i + 1) % p.length], o), minus(p[(i + p.length - 1) % p.length], o)));
const isSquareCorner = (deg) => Math.abs(deg - 90) < 1e-6;
// Nothing that only looks like a right angle
const isClear = (p) => anglesOf(p).every((deg) => isSquareCorner(deg) || (Math.abs(deg - 90) > 14 && deg > 22 && deg < 158));

// --- 1. 선분, 반직선, 직선. kind: 0 segment, 1 ray from a, 2 ray from b, 3 line. far: how much of the way to the edge
const lineShape = (kind, a, b, { w = 150, h = 100, names = ['ㄱ', 'ㄴ'], far = 1 } = {}) => {
    const d = unit(minus(b, a));
    const reach = (p, s) => {
        let k = 0;
        while (k < 400) { const [x, y] = plus(p, d, s * (k + 1)); if (x < 4 || x > w - 4 || y < 4 || y > h - 4) break; k += 1; }
        return plus(p, d, s * k * far);
    };
    let n = [-d[1], d[0]];
    if (n[1] > 0) n = [-n[0], -n[1]];
    return [
        line(...(kind > 1 ? reach(a, -1) : a), ...(kind === 1 || kind === 3 ? reach(b, 1) : b)), circle(...a, 4, 'dark'), circle(...b, 4, 'dark'),
        text(...plus(a, n, 17), names[0], { size: 15 }), text(...plus(b, n, 17), names[1], { size: 15 }),
    ];
};
const NAMED = (p, q) => [`선분 ${p}${q}`, `반직선 ${p}${q}`, `반직선 ${q}${p}`, `직선 ${p}${q}`];
const SPOTS = [[[50, 58], [105, 58]], [[105, 58], [50, 58]], [[50, 72], [105, 42]], [[105, 72], [50, 42]], [[50, 44], [105, 74]], [[105, 44], [50, 74]]];
const PAIRS = [['ㄱ', 'ㄴ'], ['ㄷ', 'ㄹ'], ['ㅁ', 'ㅂ'], ['ㅅ', 'ㅇ']];
const wide = (kind, opts) => pic(320, 110, lineShape(kind, [105, 62], [215, 62], { w: 320, h: 110, ...opts }));
// Why this name does not fit a picture of the other kind
const whyName = (said, real) => {
    if (real === 0) return '선이 두 점에서 딱 멈췄어요. 점을 지나 늘어난 곳이 없어요.';
    if (real === 3) return '양쪽을 다 살펴보세요. 선이 두 점을 모두 지나 늘어났어요.';
    if (said === 0) return '한쪽 끝을 보세요. 선이 점을 지나 계속 늘어났어요.';
    if (said === 3) return '양쪽을 다 살펴보세요. 한쪽은 점에서 멈춰 있어요.';
    return '반직선은 시작하는 점부터 읽어요. 어느 점에서 시작했나요?';
};
const stopsStep = (kind) => ({
    q: '선이 점에서 딱 멈춘 쪽은 몇 군데일까요?', a: [2, 1, 1, 0][kind], unit: '군데',
    why: { _: '두 점을 하나씩 짚으며, 선이 점을 지나 더 나갔는지 보세요.' }, exp: ['두 점에서 모두 멈췄어요.', '한쪽만 멈췄어요.', '한쪽만 멈췄어요.', '멈춘 곳이 없어요. 양쪽으로 늘어났어요.'][kind],
});
const KIND = ['선분', '반직선', '반직선', '직선'];
const kindStep = (r, kind) => ({
    q: `${['두 점에서 모두 멈춘', '한쪽으로만 늘어난', '한쪽으로만 늘어난', '양쪽으로 늘어난'][kind]} 곧은 선을 무엇이라고 할까요?`, choices: r.shuffle(['선분', '반직선', '직선']), a: KIND[kind],
    why: { 선분: '선분은 두 점 사이만 곧게 이은 선이에요.', 반직선: '반직선은 한쪽으로만 늘어나요.', 직선: '직선은 양쪽으로 늘어나요.' }, exp: `이런 선이 ${KIND[kind]}이에요.`,
});
const startStep = (kind, names) => { const at = names[kind - 1]; return { q: '이 반직선은 어느 점에서 시작할까요?', choices: names.map((n) => `점 ${n}`), a: `점 ${at}`, why: { _: '선이 멈춰 있는 쪽의 점이 시작하는 점이에요.' }, exp: `점 ${at}에서 시작하니까 ${at}을 먼저 읽어요.` }; };
const nameLine = (r) => {
    const names = r.pick(PAIRS);
    const kind = r.pick([0, 1, 1, 2, 2, 3]);
    const all = NAMED(...names);
    return {
        q: '이 선의 이름은 무엇일까요?', pic: pic(150, 100, lineShape(kind, ...r.pick(SPOTS), { names }), { px: 250 }), choices: r.shuffle(all), a: all[kind],
        why: Object.fromEntries(all.map((name, k) => [name, whyName(k, kind)])),
        steps: [stopsStep(kind), kindStep(r, kind), ...(KIND[kind] === '반직선' ? [startStep(kind, names)] : [])],
        exp: ['두 점에서 멈춘 곧은 선은 선분이에요.', '한 점에서 시작해 한쪽으로 늘어나면 반직선이에요. 시작하는 점부터 읽어요.', '한 점에서 시작해 한쪽으로 늘어나면 반직선이에요. 시작하는 점부터 읽어요.', '양쪽으로 끝없이 늘어난 곧은 선은 직선이에요.'][kind],
    };
};
const pickLine = (r) => {
    const names = r.pick(PAIRS);
    const kind = r.pick([0, 1, 2, 3]);
    const spot = r.pick(SPOTS);
    const order = r.shuffle([0, 1, 2, 3]);
    const all = NAMED(...names);
    const isRay = KIND[kind] === '반직선';
    const start = names[kind - 1];
    return {
        q: `${all[kind]}을 찾으세요.`, choices: order.map((k, i) => card(LABELS[i], 150, 100, lineShape(k, ...spot, { names }))), a: LABELS[order.indexOf(kind)],
        why: Object.fromEntries(order.map((k, i) => [LABELS[i], isRay && KIND[k] === '반직선' ? `이 선은 점 ${names[k - 1]}에서 시작해요. 이름의 첫 글자를 다시 보세요.` : `이 그림은 ${KIND[k]}이에요. ${KIND[kind]}은 ${['두 점에서 멈춰요', '한쪽으로만 늘어나요', '한쪽으로만 늘어나요', '양쪽으로 늘어나요'][kind]}.`])),
        steps: [
            { q: `${KIND[kind]}은 점에서 멈춘 쪽이 몇 군데일까요?`, a: [2, 1, 1, 0][kind], unit: '군데', why: { _: '선분은 두 점 사이만, 반직선은 한쪽으로만, 직선은 양쪽으로 늘어나요.' }, exp: `${KIND[kind]}은 ${['두 점에서 모두 멈춰요', '한쪽만 멈춰요', '한쪽만 멈춰요', '멈춘 곳이 없어요'][kind]}.` },
            isRay ? { q: `${all[kind]}은 어느 점에서 시작할까요?`, choices: names.map((n) => `점 ${n}`), a: `점 ${start}`, why: { _: '반직선은 시작하는 점부터 읽어요. 첫 글자를 보세요.' }, exp: `점 ${start}에서 시작해 점 ${names[2 - kind]}을 지나 늘어나요.` }
                : { q: `${KIND[kind]}은 점을 지나 늘어난 쪽이 몇 군데일까요?`, a: kind ? 2 : 0, unit: '군데', why: { _: kind ? '직선은 두 점을 모두 지나 늘어나요.' : '선분은 두 점 사이에만 있어요.' }, exp: kind ? '양쪽으로 모두 늘어나요.' : '늘어난 쪽이 없어요.' },
        ],
        exp: isRay ? `점 ${start}에서 시작해 한쪽으로 늘어난 선이에요.` : kind ? '두 점을 지나 양쪽으로 늘어난 선이에요.' : '두 점을 곧게 이은 선이에요.',
    };
};

const lesson1 = {
    warm: [{
        q: '곧은 선은 무엇일까요?', choices: [card('가', 150, 80, [curve('M20,60 Q75,-10 130,60')]), card('나', 150, 80, [line(20, 60, 130, 25)]), card('다', 150, 80, [path([[20, 60], [70, 20], [130, 55]])])], a: '나',
        why: { 가: '이 선은 둥글게 굽었어요. 자를 대고 그은 선을 찾아요.', 다: '이 선은 가운데에서 꺾였어요. 한 번도 꺾이지 않은 선을 찾아요.' }, exp: '자를 대고 그은 것처럼 굽거나 꺾이지 않은 선이 곧은 선이에요.',
    }],
    explore: {
        say: '점 ㄱ에서 시작한 선이 점 ㄴ까지 왔어요. 점 ㄴ을 지나 더 늘여 보세요.', q: '선은 어느 쪽으로 늘어났나요?',
        tap: { label: '더 늘이기', n: 3, pic: (k) => wide(k ? 1 : 0, { far: k / 3 }) }, choices: ['한쪽으로만', '양쪽으로'], a: '한쪽으로만',
        why: { 양쪽으로: '점 ㄱ 쪽을 보세요. 선이 점 ㄱ에서 그대로 멈춰 있어요.' }, exp: '점 ㄴ 쪽으로만 늘어났어요. 점 ㄱ에서는 멈춰 있어요.',
    },
    show: [
        { say: '두 점을 곧게 이은 선을 선분이라고 해요. 두 점에서 멈춰요.', pic: wide(0), eq: '선분 ㄱㄴ = 선분 ㄴㄱ' },
        { say: '한 점에서 시작해 한쪽으로 끝없이 늘인 곧은 선은 반직선이에요.', pic: wide(1), eq: '반직선 ㄱㄴ' },
        { say: '점 ㄴ에서 시작하면 다른 반직선이에요. 시작하는 점부터 읽어요.', pic: wide(2), eq: '반직선 ㄴㄱ' },
        { say: '양쪽으로 끝없이 늘인 곧은 선은 직선이에요.', pic: wide(3), eq: '직선 ㄱㄴ = 직선 ㄴㄱ' },
        { say: '종이에는 끝까지 그릴 수 없어서, 점을 지나게만 그려요.', pic: pic(320, 150, [[0, '선분'], [1, '반직선'], [3, '직선']].flatMap(([k, name], i) => [text(34, 26 + i * 48, name, { size: 15 }), line(k === 3 ? 90 : 130, 26 + i * 48, k ? 310 : 250, 26 + i * 48), circle(130, 26 + i * 48, 4, 'dark'), circle(250, 26 + i * 48, 4, 'dark')])) },
    ],
    make: [nameLine, pickLine],
    types: ['g3-rays:1'],
    remember: '선분은 두 점에서 멈추고, 반직선은 한쪽으로, 직선은 양쪽으로 늘어나요.',
};

// --- 2. 각과 직각
const armsAt = (o, spin, gap, m, n) => [plus(o, [Math.cos(rad(spin)), Math.sin(rad(spin))], m), plus(o, [Math.cos(rad(spin + gap)), Math.sin(rad(spin + gap))], n)];
// A paper corner laid on an angle: one edge along the first arm
const paperAt = (o, u, v, s = 34) => { const a = unit(u); let n = [-a[1], a[0]]; if (n[0] * v[0] + n[1] * v[1] < 0) n = [-n[0], -n[1]]; return poly([o, plus(o, a, s), plus(plus(o, a, s), n, s), plus(o, n, s)], 'a', 'thin'); };
// An angle in the middle of a square picture
const angleItems = (spin, gap, m, n, { size = 130, hasPaper = false, names } = {}) => {
    const [p, q] = armsAt([0, 0], spin, gap, m, n);
    const [xs, ys] = [[0, p[0], q[0]], [0, p[1], q[1]]];
    const o = [size / 2 - (Math.min(...xs) + Math.max(...xs)) / 2, size / 2 - (Math.min(...ys) + Math.max(...ys)) / 2];
    const [a, b] = [plus(o, p), plus(o, q)];
    const back = unit(plus(unit(p), unit(q)));
    return [
        hasPaper ? paperAt(o, p, q) : [], line(...o, ...a), line(...o, ...b),
        ...(names ? [text(...plus(a, unit(p), 13), names[0], { size: 15 }), text(...plus(o, back, -14), names[1], { size: 15 }), text(...plus(b, unit(q), 13), names[2], { size: 15 })] : []),
    ].flat();
};
const TRIPLES = [['ㄱ', 'ㄴ', 'ㄷ'], ['ㄹ', 'ㅁ', 'ㅂ'], ['ㅅ', 'ㅇ', 'ㅈ']];
const nameAngle = (r) => {
    const names = r.pick(TRIPLES);
    const [spin, gap, m, n] = [r.int(0, 11) * 30, r.pick([40, 60, 75, 90, 110, 125]), r.int(48, 62), r.int(48, 62)];
    const figure = pic(170, 150, angleItems(spin, gap, m, n, { size: 150, names }), { px: 240 });
    const right = `각 ${names.join('')}`;
    const [w1, w2] = [`각 ${names[1]}${names[0]}${names[2]}`, `각 ${names[0]}${names[2]}${names[1]}`];
    return {
        q: '이 각을 바르게 읽은 것은 무엇일까요?', pic: figure, choices: r.shuffle([right, w1, w2]), a: right,
        why: { [w1]: `점 ${names[1]}이 맨 앞에 왔어요. 꼭짓점은 가운데에 읽어요.`, [w2]: `점 ${names[2]}이 가운데에 왔어요. 두 변이 만나는 점을 가운데에 읽어요.` },
        steps: [
            { q: '두 변이 만나는 점, 곧 꼭짓점은 무엇일까요?', choices: names.map((v) => `점 ${v}`), a: `점 ${names[1]}`, why: { _: '두 선을 따라가 보세요. 두 선이 한곳에서 만나는 점이에요.' }, exp: `점 ${names[1]}에서 두 변이 만나요.` },
            { q: '각을 읽을 때 꼭짓점은 어디에 읽을까요?', choices: ['맨 앞', '가운데', '맨 뒤'], a: '가운데', why: { _: '한쪽 끝에서 출발해 꼭짓점을 지나 다른 쪽 끝으로 가며 읽어요.' }, exp: `그래서 점 ${names[1]}을 가운데에 읽어요.` },
        ],
        exp: `꼭짓점 ${names[1]}을 가운데에 두고 읽으면 ${right}이에요.`,
    };
};
const findRight = (r) => {
    const spins = r.shuffle([0, 25, 45, 70, 90, 115, 160, 205, 250, 300]);
    const wrongGaps = r.shuffle([[45, 0], [60, 0], [68, 0], [115, 1], [130, 1], [145, 1]]);
    const gaps = r.shuffle([[90], ...wrongGaps.slice(0, 3)]);
    const sizes = gaps.map(() => [r.int(46, 66), r.int(46, 66)]);
    const cards = (hasPaper) => gaps.map(([gap], i) => card(LABELS[i], 130, 130, angleItems(spins[i], gap, ...sizes[i], { hasPaper })));
    const at = gaps.findIndex(([gap]) => gap === 90);
    const why = Object.fromEntries(gaps.map(([, isWide], i) => [LABELS[i], isWide ? '이 각은 종이의 반듯한 모서리보다 더 벌어졌어요.' : '이 각은 종이의 반듯한 모서리보다 더 좁아요.']));
    return {
        q: '직각을 찾으세요.', choices: cards(false), a: LABELS[at], why,
        steps: [
            { q: '직각은 무엇과 똑같이 벌어진 각일까요?', choices: r.shuffle(['반듯한 종이의 모서리', '둥근 접시의 가장자리', '연필의 뾰족한 끝']), a: '반듯한 종이의 모서리', why: { _: '종이를 반듯하게 두 번 접었을 때 생긴 모서리를 떠올려 보세요.' }, exp: '공책이나 종이의 반듯한 모서리가 직각이에요.' },
            { q: '종이 모서리를 대어 보았어요. 두 변에 꼭 맞는 것은 무엇일까요?', choices: cards(true), a: LABELS[at], why, exp: '종이의 두 가장자리가 각의 두 변과 꼭 맞아요.' },
        ],
        exp: '기울어져 있거나 변의 길이가 달라도, 종이 모서리와 꼭 맞으면 직각이에요.',
    };
};
// A sheet with a wavy edge, folded once and then once more
const BLOB = 'M60,40 Q110,10 165,28 Q235,12 262,60 Q290,105 250,140 Q200,170 150,152 Q80,165 58,120 Q30,80 60,40 Z';
const foldPic = (k) => pic(320, 175, [
    [curve(BLOB, 'soft'), text(160, 90, '종이', { size: 15 })],
    [curve('M42,90 L276,90 Q275,120 250,140 Q200,170 150,152 Q80,165 58,120 Q44,105 42,90 Z', 'soft'), curve('M42,90 Q32,66 60,40 Q110,10 165,28 Q235,12 262,60 Q276,76 276,90', 'none', 'dash'), text(160, 122, '한 번 접음', { size: 15 })],
    [curve('M160,90 L276,90 Q275,120 250,140 Q210,164 160,154 Z', 'soft'), curve('M160,90 L42,90 Q44,105 58,120 Q80,165 160,154', 'none', 'dash'), text(212, 126, '두 번 접음', { size: 15 }), line(174, 90, 174, 104, 'help'), line(160, 104, 174, 104, 'help')],
][k]);

const lesson2 = {
    warm: [nameLine],
    explore: {
        say: '종이를 반듯하게 두 번 접어 보세요. 뾰족한 모서리가 하나 생겨요.', q: '접은 종이의 표시한 모서리와 똑같이 벌어진 것은 무엇일까요?',
        tap: { label: '종이 접기', n: 2, pic: foldPic },
        choices: [card('가', 130, 100, angleItems(0, 45, 60, 60, { size: 100 }).map((item) => ({ ...item, x1: item.x1 + 15, x2: item.x2 + 15 }))), card('나', 130, 100, angleItems(0, 90, 60, 60, { size: 100 }).map((item) => ({ ...item, x1: item.x1 + 15, x2: item.x2 + 15 }))), card('다', 130, 100, angleItems(0, 135, 60, 60, { size: 100 }).map((item) => ({ ...item, x1: item.x1 + 15, x2: item.x2 + 15 })))], a: '나',
        why: { 가: '이것은 종이 모서리보다 더 좁아요.', 다: '이것은 종이 모서리보다 더 벌어졌어요.' }, exp: '종이를 두 번 접은 모서리와 꼭 맞아요.',
    },
    show: [
        { say: '한 점에서 그은 두 반직선으로 이루어진 도형을 각이라고 해요.', pic: pic(320, 150, [line(110, 120, 240, 120), line(110, 120, 200, 30), circle(110, 120, 4, 'dark')]) },
        { say: '두 선이 만나는 점이 꼭짓점, 두 선이 변이에요.', pic: pic(320, 150, [line(110, 120, 240, 120), line(110, 120, 200, 30), circle(110, 120, 4, 'dark'), text(74, 120, '꼭짓점', { size: 14 }), text(138, 66, '변', { size: 14 }), text(180, 137, '변', { size: 14 })]) },
        { say: '꼭짓점을 가운데에 두고 읽어요.', pic: pic(320, 150, [line(110, 120, 240, 120), line(110, 120, 200, 30), circle(110, 120, 4, 'dark'), circle(200, 30, 4, 'dark'), circle(240, 120, 4, 'dark'), text(216, 26, 'ㄱ'), text(94, 122, 'ㄴ'), text(256, 122, 'ㄷ')]), eq: '각 ㄱㄴㄷ = 각 ㄷㄴㄱ' },
        { say: '종이를 반듯하게 두 번 접은 모서리와 같은 각을 직각이라고 해요.', pic: pic(320, 150, [rect(110, 50, 70, 70, 'a', 'thin'), line(110, 120, 240, 120), line(110, 120, 110, 15), line(110, 106, 124, 106), line(124, 106, 124, 120)]) },
        { say: '기울어져 있어도, 변이 길거나 짧아도 종이 모서리와 꼭 맞으면 직각이에요.', pic: pic(320, 150, [angleItems(35, 90, 60, 60, { size: 150, hasPaper: true }), angleItems(200, 90, 42, 75, { size: 150, hasPaper: true }).map((item) => (item.t === 'poly' ? { ...item, p: item.p.map(([x, y]) => [x + 160, y]) } : { ...item, x1: item.x1 + 160, x2: item.x2 + 160 }))]) },
    ],
    make: [nameAngle, findRight],
    types: ['g3-right-angles:1', 'g3-count-angles:2'],
    remember: '종이를 반듯하게 두 번 접은 모서리와 꼭 맞는 각이 직각이에요.',
};

// --- Shapes on squared paper, 6 by 6
const CELL = 18;
const onGrid = (points, { extra = [], fill = 'soft' } = {}) => [grid(12, 12, CELL, 6, 6), extra, poly(points.map(([x, y]) => [12 + x * CELL, 12 + y * CELL]), fill)].flat(3);
const shapeCard = (label, points, opts) => card(label, 132, 132, onGrid(points, opts));
const inside = (p) => p.every(([x, y]) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x <= 6 && y <= 6);
const sidesOf = (p) => p.map((a, i) => Math.hypot(...minus(a, p[(i + 1) % p.length])));
const spot = (r) => [r.int(0, 6), r.int(0, 6)];
const rightTriangle = (r) => r.until(() => {
    const [o, u] = [spot(r), [r.int(-5, 5), r.int(-5, 5)]];
    const k = r.pick([0.5, 1, 1, 2, -0.5, -1, 2 / 3]);
    return [plus(o, u), o, plus(o, [-u[1], u[0]], k)];
}, (p) => inside(p) && Math.min(...sidesOf(p)) >= 2 && Math.max(...sidesOf(p)) >= 4 && isClear(p));
const otherTriangle = (r) => r.until(() => [spot(r), spot(r), spot(r)], (p) => Math.min(...sidesOf(p)) >= 3 && isClear(p) && anglesOf(p).every((deg) => !isSquareCorner(deg)));
const paperOn = (points, i) => { const p = points.map(([x, y]) => [12 + x * CELL, 12 + y * CELL]); const n = p.length; const o = p[i]; const arms = [minus(p[(i + 1) % n], o), minus(p[(i + n - 1) % n], o)].sort((u, v) => Math.hypot(...v) - Math.hypot(...u)); return { ...paperAt(o, arms[0], arms[1], 26), fill: 'a' }; };
const widest = (p) => { const list = anglesOf(p); return list.indexOf(Math.max(...list)); };

const rightCorner = (r) => {
    const names = r.pick(TRIPLES);
    const p = rightTriangle(r);
    const turn = r.int(0, 2);
    const points = [0, 1, 2].map((i) => p[(i + turn) % 3]);
    const at = anglesOf(points).findIndex(isSquareCorner);
    const middle = [0, 1].map((k) => (points[0][k] + points[1][k] + points[2][k]) / 3);
    const place = ([x, y]) => [26 + x * 24, 32 + y * 24];
    const draw = [grid(26, 32, 24, 6, 6), poly(points.map(place), 'soft'), points.map((one, i) => { const [x, y] = plus(place(one), unit(minus(one, middle)), 14); return [circle(x, y, 9, 'white', 'none'), text(x, y, names[i], { size: 15, bold: true })]; })];
    const answer = `점 ${names[at]}`;
    return {
        q: '이 직각삼각형에서 직각인 꼭짓점은 무엇일까요?', pic: pic(196, 204, draw, { px: 250 }), choices: names.map((n) => `점 ${n}`), a: answer,
        why: Object.fromEntries(names.map((n) => [`점 ${n}`, `점 ${n}의 각은 종이의 반듯한 모서리보다 좁아요. 다른 꼭짓점도 살펴보세요.`])),
        steps: [
            { q: '직각삼각형에는 직각이 몇 개 있을까요?', a: 1, unit: '개', why: { 3: '세 각이 모두 직각일 수는 없어요. 직각은 하나만 있어요.', _: '한 각이 직각인 삼각형이 직각삼각형이에요.' }, exp: '한 각이 직각인 삼각형이에요.' },
            { q: '꼭짓점마다 종이 모서리를 대어 보았어요. 두 변에 꼭 맞는 그림은 무엇일까요?', choices: [0, 1, 2].map((i) => shapeCard(LABELS[i], points, { extra: [], fill: 'none' })).map((one, i) => ({ ...one, items: [...one.items.slice(0, 36), paperOn(points, i), one.items[36]] })), a: LABELS[at], why: { _: '종이가 삼각형 밖으로 나갔어요. 두 변에 꼭 맞는 것을 찾아요.' }, exp: `점 ${names[at]}에 댄 종이가 꼭 맞아요.` },
        ],
        exp: `점 ${names[at]}에서 만나는 두 변이 종이 모서리와 꼭 맞아요.`,
    };
};
const findTriangle = (r) => {
    const at = r.int(0, 3);
    const shapes = range(4).map((i) => (i === at ? rightTriangle(r) : otherTriangle(r)));
    const why = Object.fromEntries(shapes.map((p, i) => [LABELS[i], Math.max(...anglesOf(p)) > 90 ? '가장 크게 벌어진 각이 종이 모서리보다 더 벌어졌어요.' : '세 각이 모두 종이 모서리보다 좁아요.']));
    return {
        q: '직각삼각형을 찾으세요.', choices: shapes.map((p, i) => shapeCard(LABELS[i], p)), a: LABELS[at], why,
        steps: [
            { q: '직각삼각형은 어떤 삼각형일까요?', choices: r.shuffle(['한 각이 직각인 삼각형', '세 변의 길이가 같은 삼각형', '똑바로 서 있는 삼각형']), a: '한 각이 직각인 삼각형', why: { '세 변의 길이가 같은 삼각형': '변의 길이가 아니라 각을 보고 정해요.', '똑바로 서 있는 삼각형': '기울어져 있어도 괜찮아요. 각을 살펴보세요.' }, exp: '직각이 하나 있으면 직각삼각형이에요.' },
            { q: '가장 크게 벌어진 각에 종이 모서리를 대었어요. 꼭 맞는 것은 무엇일까요?', choices: shapes.map((p, i) => { const one = shapeCard(LABELS[i], p, { fill: 'none' }); return { ...one, items: [...one.items.slice(0, 36), paperOn(p, widest(p)), one.items[36]] }; }), a: LABELS[at], why, exp: '두 변이 종이의 두 가장자리와 꼭 맞아요.' },
        ],
        exp: '한 각이 종이 모서리와 꼭 맞으니 직각삼각형이에요.',
    };
};
const slideTriangle = (v) => {
    const at = (x, y) => [40 + x * 44, 24 + y * 30];
    return pic(320, 172, [
        range(6).map((x) => [line(...at(x, 0), ...at(x, 4), 'thin'), text(at(x, 0)[0], 10, x, { size: 13 })]), range(5).map((y) => line(...at(0, y), ...at(5, y), 'thin')),
        poly([at(v, 0), at(1, 4), at(5, 4)], 'soft'), text(at(1, 4)[0] - 4, 160, 'ㄴ'), text(at(5, 4)[0] + 4, 160, 'ㄷ'), circle(...at(v, 0), 5, 'mark'),
    ]);
};

const lesson3 = {
    warm: [findRight],
    explore: {
        say: '삼각형의 위쪽 꼭짓점을 밀어 보세요. 점 ㄴ의 각이 달라져요.', q: '점 ㄴ의 각이 종이의 반듯한 모서리와 같아지게 만드세요.',
        slide: { min: 0, max: 5, step: 1, start: 4, pic: slideTriangle, label: (v) => `위쪽 꼭짓점은 ${v}번 줄` }, a: 1,
        why: { 0: '너무 많이 벌어졌어요. 종이 모서리보다 넓어요.', 5: '점 ㄷ의 각이 반듯해졌어요. 이번에는 점 ㄴ을 보세요.', _: '점 ㄴ의 각이 아직 좁아요. 왼쪽 변이 똑바로 서게 해 보세요.' }, exp: '왼쪽 변이 똑바로 서서 점 ㄴ의 각이 직각이 되었어요.',
    },
    show: [
        { say: '한 각이 직각인 삼각형을 직각삼각형이라고 해요.', pic: pic(320, 150, [poly([[90, 20], [90, 130], [230, 130]], 'soft'), line(90, 116, 104, 116), line(104, 116, 104, 130), text(74, 134, '직각', { size: 14, anchor: 'end' })]) },
        { say: '세 꼭짓점에 종이 모서리를 하나씩 대어 보면 찾을 수 있어요.', pic: pic(320, 150, [paperAt([90, 130], [140, 0], [0, -110]), poly([[90, 20], [90, 130], [230, 130]]), text(72, 118, '꼭 맞아요', { size: 14, anchor: 'end' })]) },
        { say: '기울어져 있어도 한 각이 직각이면 직각삼각형이에요.', pic: pic(320, 150, [paperAt([150, 25], [-60, 60], [90, 90]), poly([[150, 25], [90, 85], [225, 100]]), text(238, 40, '여기가 직각', { size: 14 })]) },
        { say: '이 삼각형은 세 각을 다 보아도 직각이 없어요. 직각삼각형이 아니에요.', pic: pic(320, 150, [poly([[160, 12], [98, 132], [222, 132]], 'soft')]) },
    ],
    make: [rightCorner, findTriangle],
    types: ['g3-named-shapes:1', 'g3-join-point:2'],
    remember: '한 각이 직각인 삼각형이 직각삼각형이에요. 기울어져 있어도 괜찮아요.',
};

// --- 4. 직사각형과 정사각형
const boxOf = (r, isSquare) => r.until(() => {
    const [o, u, k] = [spot(r), r.pick([[r.int(2, 6), 0], [r.int(1, 4), r.int(1, 4)], [r.int(1, 4), r.int(1, 4)], [r.int(1, 4), r.int(1, 4)]]), isSquare ? 1 : r.pick([0.5, 1.5, 2, 1 / 3, 2 / 3, 0.75, 0.25])];
    const v = [-u[1] * k, u[0] * k];
    return [o, plus(o, u), plus(plus(o, u), v), plus(o, v)];
}, (p) => inside(p) && Math.min(...sidesOf(p)) >= 1.4 && Math.max(...sidesOf(p)) >= 2.8);
const RHOMBUSES = [[[3, 0], [5, 3], [3, 6], [1, 3]], [[0, 3], [3, 1], [6, 3], [3, 5]]];
const isTurning = (p) => { const s = p.map((a, i) => { const [b, c] = [p[(i + 1) % 4], p[(i + 2) % 4]]; return Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])); }); return s.every((v) => v && v === s[0]); };
const corners = (p) => anglesOf(p).filter(isSquareCorner).length;
const otherFour = (r) => r.until(() => range(4).map(() => spot(r)), (p) => isTurning(p) && Math.min(...sidesOf(p)) >= 2 && Math.max(...sidesOf(p)) >= 4 && isClear(p) && corners(p) < 3);
const fourWhy = (p) => (corners(p) === 4 ? '네 각은 모두 직각이지만 네 변의 길이가 같지 않아요.' : `직각이 ${corners(p) ? `${corners(p)}개뿐이에요` : '하나도 없어요'}. 네 각이 모두 직각이어야 해요.`);
const defineStep = (r, isSquare) => (isSquare
    ? { q: '정사각형은 어떤 사각형일까요?', choices: r.shuffle(['네 각이 직각이고 네 변의 길이가 같아요', '네 변의 길이만 같으면 돼요', '네 각만 직각이면 돼요']), a: '네 각이 직각이고 네 변의 길이가 같아요', why: { '네 변의 길이만 같으면 돼요': '네 변이 같아도 찌그러져 있을 수 있어요. 각을 함께 봐야 해요.', '네 각만 직각이면 돼요': '네 각만 직각이면 길쭉할 수도 있어요. 변을 함께 봐야 해요.' }, exp: '각과 변을 모두 살펴봐야 해요.' }
    : { q: '직사각형은 직각이 몇 개일까요?', a: 4, unit: '개', why: { _: '직사각형은 네 각이 모두 직각이에요.' }, exp: '네 각이 모두 직각이에요.' });
const findBox = (isSquare) => (r) => {
    const at = r.int(0, 3);
    const others = isSquare ? r.shuffle([boxOf(r, false), r.pick(RHOMBUSES), otherFour(r)]) : [otherFour(r), otherFour(r), otherFour(r)];
    const shapes = range(4).map((i) => (i === at ? boxOf(r, isSquare) : others[i > at ? i - 1 : i]));
    const right = shapes[at];
    const name = isSquare ? '정사각형' : '직사각형';
    return {
        q: `${name}을 찾으세요.`, choices: shapes.map((p, i) => shapeCard(LABELS[i], p)), a: LABELS[at], why: Object.fromEntries(shapes.map((p, i) => [LABELS[i], fourWhy(p)])),
        steps: [
            defineStep(r, isSquare),
            isSquare ? { q: '네 각이 모두 직각인 것을 모두 고르세요.', input: 'pick', choices: shapes.map((p, i) => shapeCard(LABELS[i], p)), a: shapes.flatMap((p, i) => (corners(p) === 4 ? [LABELS[i]] : [])), why: { _: '꼭짓점마다 종이 모서리를 대어 본다고 생각해 보세요. 두 개 있어요.' }, exp: '이 둘 가운데 네 변의 길이가 같은 것이 정사각형이에요.' }
                : { q: '한 도형의 네 꼭짓점에 종이 모서리를 대었어요. 꼭 맞는 곳은 몇 군데일까요?', a: 4, unit: '군데', pic: pic(132, 132, [grid(12, 12, CELL, 6, 6), range(4).map((i) => paperOn(right, i)).map((one) => { const o = one.p[0]; return { ...one, p: one.p.map((q) => plus(o, minus(q, o), Math.min(...sidesOf(right)) < 2.2 ? 0.4 : 0.5)) }; }), poly(right.map(([x, y]) => [12 + x * CELL, 12 + y * CELL]))], { px: 200 }), why: { _: '색칠한 종이 모서리를 하나씩 짚으며 세어 보세요.' }, exp: '네 곳이 모두 맞아요. 이렇게 생긴 도형을 찾으면 돼요.' },
        ],
        exp: isSquare ? '네 각이 모두 직각이고, 네 변의 길이도 모두 같아요.' : '기울어져 있어도 네 각이 모두 직각이면 직사각형이에요.',
    };
};
const sideLength = (r) => {
    const isSquare = r.bool();
    const [a, b] = r.until(() => [r.int(5, 15), r.int(3, 12)], ([x, y]) => x > y + 1);
    const w = isSquare ? 90 : 150;
    const figure = pic(300, 140, [rect(150 - w / 2, 14, w, 90, 'soft'), text(150, 122, `${a}cm`), text(150 + w / 2 + 28, 60, isSquare ? '?' : `${b}cm`), text(150 - w / 2 - 20, 60, isSquare ? '' : '?', { bold: true })].filter((item) => item.s !== ''));
    if (isSquare) {
        return {
            q: `한 변이 ${a}cm인 정사각형이에요. 네 변의 길이를 모두 더하면 몇 cm일까요?`, pic: figure, a: 4 * a, unit: 'cm',
            why: { [a]: '한 변의 길이예요. 네 변을 모두 더해요.', [2 * a]: '두 변만 더했어요. 정사각형은 변이 네 개예요.', [3 * a]: '한 변을 빠뜨렸어요. 변을 하나씩 짚으며 더해요.', _: '정사각형은 네 변의 길이가 모두 같아요. 같은 수를 네 번 더해요.' },
            steps: [
                { q: '물음표가 있는 변은 몇 cm일까요?', a, unit: 'cm', why: { _: '정사각형은 네 변의 길이가 모두 같아요.' }, exp: `네 변이 모두 ${a}cm예요.` },
                { q: '네 변을 모두 더하면 몇 cm일까요?', eq: `${a} + ${a} + ${a} + ${a} = □`, a: 4 * a, unit: 'cm', why: { _: `${a} + ${a}을 두 번 구해서 더해 보세요.` }, exp: `${a} + ${a} + ${a} + ${a} = ${4 * a}이에요.` },
            ],
            exp: `${a}cm가 네 번이니까 ${4 * a}cm예요.`,
        };
    }
    return {
        q: '직사각형이에요. 물음표가 있는 변은 몇 cm일까요?', pic: figure, a: b, unit: 'cm',
        why: { [a]: '그 길이는 아래쪽 변이에요. 마주 보는 변을 찾아요.', [a + b]: '더하지 않아요. 마주 보는 변과 길이가 같아요.', [a - b]: '빼지 않아요. 마주 보는 변과 길이가 같아요.', _: '마주 보는 오른쪽 변의 길이를 보세요.' },
        steps: [
            { q: '물음표가 있는 변과 마주 보는 변은 어느 쪽에 있을까요?', choices: ['오른쪽', '아래쪽'], a: '오른쪽', why: { 아래쪽: '아래쪽 변은 물음표 변과 만나는 변이에요. 건너편을 보세요.' }, exp: '왼쪽 변은 오른쪽 변과 마주 봐요.' },
            { q: '마주 보는 두 변의 길이는 어떨까요?', choices: ['같아요', '달라요'], a: '같아요', why: { 달라요: '직사각형 종이를 반으로 접으면 마주 보는 변이 꼭 겹쳐요.' }, exp: `그래서 물음표도 오른쪽처럼 ${b}cm예요.` },
        ],
        exp: `마주 보는 변의 길이가 같아서 ${b}cm예요.`,
    };
};
const slideBox = (v) => pic(300, 190, [grid(17, 12, 38, 4, 7), rect(17, 12, 38 * v, 152, 'a'), range(v - 1, 1).map((i) => line(17 + i * 38, 12, 17 + i * 38, 164, 'thin')), range(3, 1).map((i) => line(17, 12 + i * 38, 17 + v * 38, 12 + i * 38, 'thin')), text(17 + 19 * v, 178, '가로', { size: 14 })]);

const lesson4 = {
    warm: [findTriangle],
    explore: {
        say: '네 각이 모두 직각인 사각형이에요. 가로 길이를 바꿔 보세요.', q: '네 변의 길이가 모두 같아지게 만드세요.',
        slide: { min: 2, max: 7, step: 1, start: 7, pic: slideBox, label: (v) => `가로 ${v}칸` }, a: 4,
        why: { 3: '가로가 세로보다 짧아요. 세로가 몇 칸인지 세어 보세요.', 2: '가로가 세로보다 짧아요. 세로가 몇 칸인지 세어 보세요.', _: '가로가 세로보다 길어요. 세로가 몇 칸인지 세어 보세요.' }, exp: '가로와 세로가 모두 4칸이라 네 변의 길이가 같아요.',
    },
    show: [
        { say: '네 각이 모두 직각인 사각형을 직사각형이라고 해요.', pic: pic(320, 150, [rect(70, 25, 180, 100, 'soft'), [[70, 25, 1, 1], [250, 25, -1, 1], [70, 125, 1, -1], [250, 125, -1, -1]].flatMap(([x, y, a, b]) => [line(x + 13 * a, y, x + 13 * a, y + 13 * b), line(x, y + 13 * b, x + 13 * a, y + 13 * b)])]) },
        { say: '직사각형은 마주 보는 두 변의 길이가 같아요.', pic: pic(320, 160, [rect(70, 25, 180, 100, 'soft'), text(160, 13, '9cm'), text(160, 142, '9cm'), text(45, 75, '5cm'), text(276, 75, '5cm')]) },
        { say: '네 각이 모두 직각이고 네 변의 길이가 모두 같으면 정사각형이에요.', pic: pic(320, 160, [rect(108, 25, 104, 104, 'soft'), text(160, 13, '5cm'), text(160, 145, '5cm'), text(84, 77, '5cm'), text(238, 77, '5cm')]) },
        { say: '네 변의 길이가 같아도 찌그러지면 직각이 없어요. 정사각형이 아니에요.', pic: pic(320, 150, [poly([[160, 10], [215, 75], [160, 140], [105, 75]].map(([x, y]) => [160 + (x - 160) * 1.7, 75 + (y - 75) * 0.75]), 'soft')]) },
        { say: '비스듬히 놓여 있어도 각과 변을 보고 정해요. 이것은 정사각형이에요.', pic: pic(320, 150, [grid(88, 3, 24, 6, 6), poly([[160, 3], [232, 75], [160, 147], [88, 75]], 'soft')]) },
    ],
    make: [findBox(false), sideLength, findBox(true)],
    types: ['g3-named-shapes:3', 'g3-join-point:3'],
    remember: '네 각이 직각이면 직사각형, 네 변의 길이까지 같으면 정사각형이에요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
