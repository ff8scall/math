import { circle, line, pic, poly, range, text, withParticle } from '../kit.js';
import { arc, fitted, gridCard, gridPic, outline, rightMark, shapePic, slanted, straight, turned } from './pics2.js';

const NAMES = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ'];
const LABELS = ['가', '나', '다', '라'];
const rad = (deg) => (deg * Math.PI) / 180;
const cm = (n) => `${n}cm`;
// Side i goes from corner i to the next one
const sideName = (i, n) => (i === n - 1 ? `변 ${NAMES[0]}${NAMES[n - 1]}` : `변 ${NAMES[i]}${NAMES[i + 1]}`);
const way = (p, i) => { const [a, b] = [p[i], p[(i + 1) % p.length]]; return [b[0] - a[0], b[1] - a[1]]; };
const isParallel = (p, i, j) => { const [[a, b], [c, d]] = [way(p, i), way(p, j)]; return Math.abs(a * d - b * c) < 1e-6; };
const isSquare = (p, i, j) => { const [[a, b], [c, d]] = [way(p, i), way(p, j)]; return Math.abs(a * c + b * d) < 1e-6; };
const pairsOf = (p) => range(p.length).flatMap((i) => range(p.length).filter((j) => j > i && isParallel(p, i, j)).map((j) => [i, j]));

// --- 1. 수직과 수선
// Line 가 through the middle, three lines across it. turns: angle each one makes with 가
const crossing = (tilt, turns, { labels = ['나', '다', '라'], show = false } = {}) => pic(320, 190, [
    straight(160, 98, -tilt, 290), text(160 + 146 * Math.cos(rad(tilt)), 98 - 146 * Math.sin(rad(tilt)) - 13, '가', { size: 15 }),
    ...turns.flatMap((turn, i) => {
        const o = (i - 1) * 88;
        const [x, y] = [160 + o * Math.cos(rad(tilt)), 98 - o * Math.sin(rad(tilt))];
        const deg = tilt + turn;
        const up = [x + 54 * Math.cos(rad(deg)), y - 54 * Math.sin(rad(deg))];
        const mid = tilt + turn / 2;
        return [
            straight(x, y, -deg, 92), text(x + 58 * Math.cos(rad(deg)), y - 58 * Math.sin(rad(deg)), labels[i], { size: 15 }),
            ...(show ? [turn === 90 ? rightMark([x, y], [x + Math.cos(rad(tilt)), y - Math.sin(rad(tilt))], up) : arc([x, y], [x + Math.cos(rad(tilt)), y - Math.sin(rad(tilt))], up, 13)] : []),
            ...(show ? [text(x + 32 * Math.cos(rad(mid)), y - 32 * Math.sin(rad(mid)), `${turn}°`, { size: 13 })] : []),
        ];
    }),
]);
const perpPick = (r) => {
    const tilt = r.pick([-20, -15, 15, 20]);
    const upright = 90 - tilt; // stands straight on the screen, but not on line 가
    const turns = r.shuffle([90, upright, r.pick(tilt > 0 ? [115, 120] : [60, 65])]);
    const names = ['나', '다', '라'];
    const a = names[turns.indexOf(90)];
    return {
        q: '직선 가에 수직인 직선은 무엇일까요?', choices: names, a, pic: crossing(tilt, turns),
        why: (answer) => (turns[names.indexOf(answer)] === upright ? '똑바로 서 있다고 수직은 아니에요. 직선 가와 만나서 생긴 각이 직각인지 보세요.' : '직선 가와 만나서 생긴 두 각의 크기가 서로 달라요. 양쪽 각이 똑같은 것을 찾아요.'),
        steps: [
            { q: '두 직선이 서로 수직이면 만나서 생기는 각은 몇 도일까요?', a: 90, unit: '°', why: { 180: '180°는 반듯한 선의 각이에요. 수직은 직각으로 만나요.', _: '직각의 크기를 떠올려 보세요.' }, exp: '직각, 90°예요.' },
            { q: '각을 재어 보았어요. 90°로 만나는 직선은 무엇일까요?', choices: names, a, pic: crossing(tilt, turns, { show: true }), why: { _: '그림에 쓰인 각의 크기를 다시 읽어 보세요.' }, exp: `직선 ${a}가 90°로 만나요.` },
        ],
        exp: `직선 가와 직각으로 만나는 직선은 ${a}예요.`,
    };
};
const splitRight = (r) => {
    const a = r.until(() => r.int(4, 14) * 5, (n) => n !== 45);
    const tilt = r.pick([0, 0, 15, -15]);
    const isMore = r.bool();
    const v = [150, 140];
    const at = (deg, len) => [v[0] + len * Math.cos(rad(deg)), v[1] - len * Math.sin(rad(deg))];
    const lines = [line(...at(tilt + 180, 100), ...at(tilt, 130)), text(...at(tilt, 143), '가', { size: 15 }), line(...at(tilt - 90, 34), ...at(tilt + 90, 112)), text(...at(tilt + 90, 124), '나', { size: 15 })];
    return isMore ? {
        q: '직선 가와 직선 나는 서로 수직이에요. ㉠은 몇 도일까요?', a: 90 - a, unit: '°',
        pic: pic(320, 190, [...lines, line(...v, ...at(tilt + a, 118)), arc(v, at(tilt, 9), at(tilt + a, 9), 24), arc(v, at(tilt + a, 9), at(tilt + 90, 9), 30), text(...at(tilt + a / 2, a < 35 ? 72 : 48), `${a}°`, { size: 14 }), text(...at(tilt + a + (90 - a) / 2, a > 60 ? 64 : 48), '㉠', { size: 14 })]),
        why: {
            [180 - a]: '반듯한 선 180°에서 뺐어요. 수직인 두 직선이 이루는 각은 직각이에요.', [a]: `${a}°는 이미 알고 있는 각이에요. ㉠은 그 옆의 각이에요.`,
            [90 + a]: '더했어요. ㉠은 직각의 일부라서 90°보다 작아요.', _: `두 각을 합치면 직각이에요. 90°에서 ${a}°를 빼 보세요.`,
        },
        steps: [
            { q: '두 각을 합치면 몇 도일까요?', a: 90, unit: '°', why: { 180: '180°는 직선 가 전체의 각이에요. 가와 나 사이만 보세요.', _: '직선 가와 나는 서로 수직이에요.' }, exp: '가와 나는 수직이니까 90°예요.' },
            { q: `90°에서 ${a}°를 빼면 몇 도일까요?`, eq: `90 - ${a} = □`, a: 90 - a, unit: '°', why: { _: `90에서 ${a}을 빼요.` }, exp: `${90 - a}°예요.` },
        ],
        exp: `90 - ${a} = ${90 - a}이에요.`,
    } : {
        q: '직선 가와 직선 나는 서로 수직이에요. ㉠은 몇 도일까요?', a: 90 + a, unit: '°',
        pic: pic(320, 190, [...lines, line(...v, ...at(tilt + 90 - a, 118)), arc(v, at(tilt + 90 - a, 9), at(tilt + 90, 9), 30), arc(v, at(tilt + 90 - a, 9), at(tilt + 180, 9), 20), text(...at(tilt + 90 - a / 2, a < 35 ? 82 : 48), `${a}°`, { size: 14 }), text(...at(tilt + 145, 36), '㉠', { size: 14 })]),
        why: {
            90: `직선 나의 왼쪽만 90°예요. ㉠에는 ${a}°도 들어 있어요.`, [90 - a]: `90°에서 뺐어요. ㉠은 직각과 ${a}°를 합친 각이에요.`, [180 - a]: '반듯한 선에서 뺐어요. 그림에서 ㉠이 어디서 어디까지인지 보세요.', _: `㉠은 직각 하나와 ${a}°를 합친 각이에요.`,
        },
        steps: [
            { q: '직선 나의 왼쪽에 있는 각은 몇 도일까요?', a: 90, unit: '°', why: { _: '직선 가와 나는 서로 수직이에요.' }, exp: '수직이니까 90°예요.' },
            { q: `90°와 ${a}°를 더하면 몇 도일까요?`, eq: `90 + ${a} = □`, a: 90 + a, unit: '°', why: { _: `90에 ${a}을 더해요.` }, exp: `${90 + a}°예요.` },
        ],
        exp: `90 + ${a} = ${90 + a}이에요.`,
    };
};
const CORNERED = [
    [[0, 0], [0, 3], [5, 3], [2, 0]], [[2, 0], [0, 3], [5, 3], [5, 0]], [[0, 0], [0, 3], [5, 3], [5, 0]], [[0, 0], [0, 3], [3, 3], [5, 0]],
    [[2, 0], [0, 2], [0, 5], [4, 5], [4, 2]].map(([x, y]) => [x * 1.3, y]), [[0, 0], [0, 4], [4, 4], [6, 2], [4, 0]].map(([x, y]) => [x, y * 0.8]),
];
const perpSide = (r) => {
    const base = r.pick(CORNERED);
    const n = base.length;
    const p = turned(base, r.pick([0, 20, -25, 90, 160, 200]));
    const i = r.until(() => r.int(0, n - 1), (k) => range(n).some((j) => j !== k && isSquare(p, k, j)));
    const all = range(n).filter((j) => j !== i);
    const right = all.filter((j) => isSquare(p, i, j)).map((j) => sideName(j, n));
    const look = { names: NAMES.slice(0, n), right: range(n).map((k) => isSquare(p, (k + n - 1) % n, k)) };
    const figure = shapePic(p, look, { h: 190, padX: 50 });
    return {
        q: `${sideName(i, n)}에 수직인 변을 모두 고르세요.`, input: 'pick', choices: all.map((j) => sideName(j, n)), a: right, pic: figure,
        why: (answer) => (answer.split(',').some((one) => !right.includes(one)) ? `직각 표시가 없는 곳에서 만나거나 만나지 않는 변이 있어요. ${sideName(i, n)}의 양 끝을 보세요.` : `하나 더 있어요. ${sideName(i, n)}의 다른 쪽 끝도 보세요.`),
        steps: [
            { q: `${sideName(i, n)}의 양 끝에 직각 표시가 몇 개 있나요?`, a: right.length, unit: '개', why: { _: `${sideName(i, n)}이 어디 있는지 먼저 찾고, 두 끝의 네모 표시를 세어요.` }, exp: `${right.length}개 있어요. 그곳에서 만나는 변이 수직인 변이에요.` },
            { q: `${right[0]}은 ${sideName(i, n)}과 어떻게 만날까요?`, choices: ['직각으로 만나요', '비스듬히 만나요'], a: '직각으로 만나요', why: { _: '두 변이 만나는 꼭짓점의 표시를 보세요.' }, exp: `그래서 ${right[0]}은 ${sideName(i, n)}에 수직이에요.` },
        ],
        exp: `직각으로 만나는 변은 ${right.join(', ')}이에요.`,
    };
};
const lesson1 = {
    warm: [{ q: '종이를 반듯하게 두 번 접으면 생기는 각이에요. 몇 도일까요?', a: 90, unit: '°', pic: pic(320, 120, [line(110, 100, 230, 100), line(110, 100, 110, 14), rightMark([110, 100], [230, 100], [110, 14], 14)]), why: { 180: '180°는 반듯한 선의 각이에요.', 45: '직각을 반으로 나눈 크기예요.', _: '네모 표시가 있는 각은 직각이에요.' }, exp: '직각은 90°예요.' }],
    explore: {
        say: '기울어진 직선 가에 다른 직선을 맞추어 보세요.', q: '두 직선이 직각으로 만나도록 밀어 보세요.', a: 90,
        slide: { min: 40, max: 130, step: 10, start: 40, label: (v) => `두 직선이 만나는 각: ${v}°`, pic: (v) => { const c = [160, 100]; const end = (deg, len) => [c[0] + len * Math.cos(rad(deg)), c[1] - len * Math.sin(rad(deg))]; return pic(320, 200, [straight(...c, -20, 270), text(...end(20, 144), '가', { size: 15 }), straight(...c, -20 - v, 170), v === 90 ? rightMark(c, end(20, 9), end(110, 9), 14) : arc(c, end(20, 9), end(20 + v, 9), 20)]); } },
        why: (v) => (Number(v) < 90 ? '직각보다 좁아요. 조금 더 돌려 보세요.' : '직각보다 넓어요. 조금 되돌려 보세요.'), exp: '90°로 만나면 두 직선은 서로 수직이에요.',
    },
    show: [
        { say: '두 직선이 만나서 이루는 각이 직각일 때, 두 직선은 서로 수직이라고 해요.', pic: pic(320, 170, [straight(160, 100, 0, 250), straight(160, 86, 90, 150), rightMark([160, 100], [200, 100], [160, 60], 14)]) },
        { say: '기울어져 있어도 직각으로 만나면 수직이에요.', pic: pic(320, 180, [straight(160, 96, -25, 260), straight(160, 96, 65, 160), rightMark([160, 96], [160 + Math.cos(rad(25)), 96 - Math.sin(rad(25))], [160 + Math.cos(rad(115)), 96 - Math.sin(rad(115))], 14)]) },
        { say: '두 직선이 서로 수직이면 한 직선을 다른 직선에 대한 수선이라고 해요. 나는 가에 대한 수선이에요.', pic: pic(320, 180, [straight(160, 110, 0, 250), text(294, 110, '가', { size: 16 }), straight(160, 96, 90, 140), text(160, 14, '나', { size: 16 }), rightMark([160, 110], [200, 110], [160, 60], 14)]) },
        { say: '똑바로 서 있어도 직각으로 만나지 않으면 수직이 아니에요.', pic: pic(320, 180, [straight(160, 100, -20, 260), straight(160, 96, 90, 150), arc([160, 100], [260, 63.6], [160, 40], 20), text(192, 60, '70°', { size: 14 })]) },
        { say: '도형에서도 직각으로 만나는 두 변은 서로 수직이에요.', pic: shapePic([[0, 0], [0, 3], [5, 3], [3, 0]], { right: [1, 1], names: NAMES }) },
    ],
    make: [perpPick, perpSide, splitRight],
    remember: '두 직선이 직각으로 만나면 서로 수직이에요. 한 직선은 다른 직선에 대한 수선이에요.',
};

// --- 2. 평행과 평행선
const NAMED = [
    { p: [[2, 0], [0, 3], [7, 3], [5, 0]] }, { p: [[2, 0], [0, 3], [5, 3], [7, 0]] }, { p: [[0, 0], [0, 3], [5, 3], [5, 0]] },
    { p: [[1, 0], [0, 3], [6, 3], [3, 0]] }, { p: [[2, 0], [0, 2], [2, 4], [5, 4], [7, 2], [5, 0]] }, { p: [[0, 1], [0, 4], [5, 4], [5, 2], [2, 0]] },
];
const parallelPick = (r) => {
    const tilt = r.pick([-20, -15, 10, 15, 20, 0]);
    const names = ['나', '다', '라'];
    const turns = r.shuffle([0, r.pick([16, 20]), r.pick([-16, -20])]);
    const a = names[turns.indexOf(0)];
    const figure = pic(320, 200, [
        straight(150, 56, -tilt, 210), text(150 + 118 * Math.cos(rad(tilt)), 56 - 118 * Math.sin(rad(tilt)), '가', { size: 15 }),
        ...turns.flatMap((turn, i) => {
            const [x, y, d] = [58 + i * 100, 146, tilt + turn];
            return [straight(x, y, -d, 88), text(x + 15 * Math.sin(rad(d)), y + 17 * Math.cos(rad(d)) + 2, names[i], { size: 15 })];
        }),
    ]);
    return {
        q: '직선 가와 평행한 직선은 무엇일까요?', choices: names, a, pic: figure,
        why: { _: '직선 가와 기울어진 정도가 달라요. 두 직선을 길게 늘이면 언젠가 만나요.' },
        steps: [
            { q: '평행한 두 직선을 길게 늘이면 어떻게 될까요?', choices: ['언젠가 만나요', '만나지 않아요'], a: '만나지 않아요', why: { _: '평행한 두 직선은 어디서나 똑같이 떨어져 있어요.' }, exp: '아무리 늘여도 만나지 않아요.' },
            { q: '직선 가와 똑같은 방향으로 놓인 직선은 무엇일까요?', choices: names, a, why: { _: '직선 가를 그대로 아래로 옮긴다고 생각해 보세요. 이 직선과는 꼭 맞게 겹치지 않아요.' }, exp: `직선 ${a}예요.` },
        ],
        exp: `직선 가와 ${a}는 똑같은 방향으로 놓여서 아무리 늘여도 만나지 않아요.`,
    };
};
const parallelSide = (r) => {
    const base = r.pick(NAMED).p;
    const n = base.length;
    const p = turned(base, r.pick([0, 0, 25, -20, 180]));
    const [i, j] = r.shuffle(r.pick(pairsOf(base)));
    const others = range(n).filter((k) => k !== i);
    const near = [(i + 1) % n, (i + n - 1) % n].map((k) => sideName(k, n));
    const a = sideName(j, n);
    const figure = shapePic(p, { names: NAMES.slice(0, n) }, { h: 190, padX: 50 });
    return {
        q: `${sideName(i, n)}과 평행한 변은 무엇일까요?`, choices: others.map((k) => sideName(k, n)), a, pic: figure,
        why: (answer) => (near.includes(answer) ? `${sideName(i, n)}과 만나는 변이에요. 평행한 변은 서로 만나지 않아요.` : `${sideName(i, n)}과 기울어진 정도가 달라요. 길게 늘이면 만나게 돼요.`),
        steps: [
            { q: `${sideName(i, n)}과 꼭짓점에서 만나는 변을 모두 고르세요.`, input: 'pick', choices: others.map((k) => sideName(k, n)), a: near, why: () => `${sideName(i, n)}의 양 끝에 있는 꼭짓점을 찾아보세요. 변이 두 개 있어요.`, exp: `${near.join(', ')}이에요. 만나는 변은 평행하지 않아요.` },
            { q: '남은 변 가운데 똑같은 방향으로 놓인 변은 무엇일까요?', choices: others.map((k) => sideName(k, n)).filter((one) => n > 4 ? !near.includes(one) : [a, near[0]].includes(one)), a, why: { _: '두 변을 길게 늘인다고 생각해 보세요. 만나지 않아야 해요.' }, exp: `${a}이에요.` },
        ].filter((step) => new Set(step.choices).size > 1),
        exp: `${sideName(i, n)}과 ${a}은 아무리 늘여도 만나지 않아요.`,
    };
};
const PAIRS = [
    [[[1, 0], [0, 4], [6, 4], [4, 0]], 1], [[[0, 0], [2, 4], [5, 4], [6, 0]], 1], [[[2, 0], [0, 4], [4, 4], [6, 0]], 2], [[[0, 0], [0, 4], [6, 4], [6, 0]], 2], [[[1, 0], [2, 4], [6, 4], [5, 0]], 2],
    [[[2, 0], [0, 2], [2, 4], [4, 4], [6, 2], [4, 0]], 3], [[[0, 0], [0, 3], [5, 4], [6, 0]], 0], [[[0, 1], [0, 4], [6, 4], [6, 1], [3, 0]], 1], [[[2, 0], [0, 2], [0, 4], [4, 4], [6, 2], [6, 0]], 3],
];
const countPairs = (r) => {
    const [p] = r.pick(PAIRS);
    const pairs = pairsOf(p);
    const n = p.length;
    const k = pairs.length;
    const look = { names: NAMES.slice(0, n), fill: 'none' };
    const at = r.int(0, n - 1);
    const mate = pairs.find((pair) => pair.includes(at))?.find((one) => one !== at);
    const others = range(n).filter((i) => i !== at).map((i) => sideName(i, n));
    return {
        q: '도형에서 서로 평행한 변은 모두 몇 쌍일까요? 모눈을 보고 찾아보세요.', a: k, unit: '쌍', pic: gridPic(p.map(([x, y]) => [x + 2, y + 1]), look, { cols: 10, rows: 6, cell: 26 }),
        why: { [2 * k]: '변의 수를 세었나요? 짝이 되는 두 변을 한 쌍으로 세어요.', [n]: '변의 수예요. 서로 평행한 두 변이 한 쌍이에요.', _: '변을 하나 고르고, 같은 방향으로 놓인 변이 있는지 차례로 찾아요.' },
        steps: [
            { q: `${sideName(at, n)}과 평행한 변은 무엇일까요?`, choices: [...others, '없어요'], a: mate === undefined ? '없어요' : sideName(mate, n), why: { _: '모눈에서 오른쪽으로 몇 칸, 위나 아래로 몇 칸 가는지 견주어 보세요.' }, exp: mate === undefined ? '같은 방향으로 놓인 변이 없어요.' : `${sideName(mate, n)}이에요. 두 변이 한 쌍이에요.` },
            { q: '한 쌍은 변이 몇 개일까요?', a: 2, unit: '개', why: { _: '신발 한 쌍을 떠올려 보세요.' }, exp: pairs.length ? `두 변이 한 쌍이에요. ${pairs.map(([i, j]) => `(${sideName(i, n)}, ${sideName(j, n)})`).join(' ')}` : '두 변이 한 쌍이에요. 이 도형에는 평행한 두 변이 없어서 0쌍이에요.' },
        ],
        exp: k ? `${pairs.map(([i, j]) => `${sideName(i, n)}과 ${sideName(j, n)}`).join(', ')}, 모두 ${k}쌍이에요.` : '서로 평행한 변이 하나도 없어서 0쌍이에요.',
    };
};
const twoPerps = (k) => pic(320, 180, [
    straight(160, 150, 0, 290), text(306, 136, '가', { size: 15 }),
    ...(k > 0 ? [line(100, k > 2 ? 4 : 50, 100, 168), rightMark([100, 150], [140, 150], [100, 100], 12)] : []),
    ...(k > 1 ? [line(210, k > 2 ? 4 : 50, 210, 168), rightMark([210, 150], [250, 150], [210, 100], 12)] : []),
]);
const lesson2 = {
    warm: [perpPick],
    explore: {
        say: '직선 가에 수선을 두 개 그어 보세요. 그리고 길게 늘여 보세요.', q: '두 수선을 끝없이 늘이면 서로 만날까요?',
        tap: { label: '긋고 늘이기', n: 3, pic: twoPerps },
        choices: ['언젠가 만나요', '만나지 않아요'], a: '만나지 않아요', why: { '언젠가 만나요': '두 수선 사이의 벌어진 정도를 아래와 위에서 견주어 보세요.' }, exp: '벌어진 정도가 어디서나 같아서 만나지 않아요.',
    },
    show: [
        { say: '한 직선에 수직인 두 직선을 그으면, 두 직선은 서로 만나지 않아요.', pic: twoPerps(3) },
        { say: '이렇게 서로 만나지 않는 두 직선을 평행하다고 해요. 평행한 두 직선이 평행선이에요.', pic: pic(320, 150, [straight(160, 40, 0, 270), straight(160, 105, 0, 270)]) },
        { say: '기울어져 있어도 만나지 않으면 평행해요.', pic: pic(320, 170, [straight(120, 75, -30, 210), straight(200, 95, -30, 210)]) },
        { say: '지금 만나지 않아도, 길게 늘여 만나면 평행이 아니에요.', pic: pic(320, 170, [line(20, 40, 170, 65), line(20, 135, 170, 110), line(170, 65, 305, 87.5, 'dash'), line(170, 110, 305, 87.5, 'dash'), circle(305, 87.5, 4, 'dark')]) },
        { say: '도형에서도 평행한 변을 찾을 수 있어요. 변 ㄱㄹ과 변 ㄴㄷ은 서로 평행해요.', pic: shapePic([[2, 0], [0, 3], [6, 3], [4, 0]], { names: NAMES }) },
    ],
    make: [parallelPick, parallelSide, countPairs],
    remember: '아무리 늘여도 만나지 않는 두 직선이 평행선이에요.',
};

// --- 3. 평행선 사이의 거리
// Segments between two level lines, then everything turned. feet: [top x, bottom x, text]
const between = (d, feet, { tilt = 0, marked } = {}) => {
    const u = 96 / d;
    const all = turned([[-140, -48], [140, -48], [-140, 48], [140, 48], ...feet.flatMap(([a, b]) => [[a * u, -48], [b * u, 48]])], tilt).map(([x, y]) => [x + 160, y + 92]);
    return pic(320, 184, [
        line(...all[0], ...all[1]), line(...all[2], ...all[3]), text(all[1][0] + 9, all[1][1] - 10, '가', { size: 15 }), text(all[3][0] + 9, all[3][1] - 10, '나', { size: 15 }),
        ...feet.flatMap(([a, b, label], i) => {
            const [p, q] = [all[4 + i * 2], all[5 + i * 2]];
            const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
            return [line(...p, ...q, marked === i ? 'bold' : 'line'), ...(label ? [text(m[0] + (a === b ? 10 : 16) + String(label).length * 3.2, m[1], label, { size: 14 })] : []), ...(a === b ? [rightMark(q, p, all[3], 10)] : [])];
        }),
    ]);
};
const distPick = (r) => {
    const d = r.int(5, 9);
    // Drawn true to size: how far a segment of that length leans
    const lean = (length) => Math.sqrt(length * length - d * d);
    const long = [d + 1, d + 2];
    const gap = (92 * d) / 96;
    const feet = r.shuffle([[0, d], [lean(long[0]), long[0]], [-lean(long[1]), long[1]]]).map(([k, n], i) => [(i - 1) * gap - k / 2, (i - 1) * gap + k / 2, cm(n)]);
    const tilt = r.pick([0, 8, -8]);
    return {
        q: '직선 가와 직선 나는 서로 평행해요. 두 평행선 사이의 거리는 몇 cm일까요?', a: d, unit: 'cm', pic: between(d, feet, { tilt }),
        why: {
            [long[0]]: '비스듬한 선분의 길이예요. 거리는 두 평행선에 수직인 선분으로 재요.', [long[1]]: '비스듬한 선분의 길이예요. 거리는 두 평행선에 수직인 선분으로 재요.',
            [d + long[0] + long[1]]: '세 선분을 모두 더했어요. 거리는 선분 하나로 재요.', _: '직각 표시가 있는 선분의 길이를 읽어 보세요.',
        },
        steps: [
            { q: '두 평행선 사이의 거리는 어떤 선분의 길이일까요?', choices: ['수직인 선분', '비스듬한 선분'], a: '수직인 선분', why: { _: '비스듬한 선분은 얼마나 기울었는지에 따라 길이가 달라져요.' }, exp: '두 평행선에 수직인 선분의 길이예요.' },
            { q: '직각 표시가 있는 선분은 몇 cm일까요?', a: d, unit: 'cm', pic: between(d, feet, { tilt, marked: feet.findIndex(([a, b]) => a === b) }), why: { _: '굵게 그린 선분 옆의 수를 읽어요.' }, exp: `${d}cm예요.` },
        ],
        exp: `두 평행선에 수직인 선분이 ${d}cm예요. 가장 짧은 선분이에요.`,
    };
};
const threeLines = (r) => {
    const [a, b] = r.until(() => [r.int(3, 9), r.int(3, 9)], ([x, y]) => x !== y);
    const isSum = r.bool();
    const u = 150 / (a + b);
    const [y1, y2, y3] = [18, 18 + a * u, 18 + (a + b) * u];
    const [shown, a1, b1, all] = isSum ? [a + b, cm(a), cm(b), '?'] : [b, cm(a), '?', cm(a + b)];
    return {
        q: `직선 가, 나, 다는 서로 평행해요. 직선 ${isSum ? '가와 직선 다' : '나와 직선 다'} 사이의 거리는 몇 cm일까요?`, a: shown, unit: 'cm',
        pic: pic(320, 186, [
            ...[[y1, '가'], [y2, '나'], [y3, '다']].flatMap(([y, name]) => [line(20, y, 288, y), text(304, y, name, { size: 15 })]),
            line(90, y1, 90, y2), rightMark([90, y2], [130, y2], [90, y1], 9), text(116, (y1 + y2) / 2, a1, { size: 14 }),
            line(150, y2, 150, y3), rightMark([150, y3], [190, y3], [150, y2], 9), text(isSum ? 178 : 164, (y2 + y3) / 2, b1, { size: 14 }),
            line(230, y1, 230, y3), rightMark([230, y3], [270, y3], [230, y1], 9), text(all === '?' ? 244 : 258, b > a ? (y2 + y3) / 2 : (y1 + y2) / 2, all, { size: 14 }),
        ]),
        why: isSum
            ? { [Math.abs(a - b)]: '뺐어요. 가에서 다까지는 두 거리를 이어 간 만큼이에요.', [a]: '가에서 나까지의 거리예요. 다까지 더 가야 해요.', [b]: '나에서 다까지의 거리예요. 가에서부터 재어요.', _: '가에서 나까지, 나에서 다까지의 거리를 합쳐요.' }
            : { [2 * a + b]: '더했어요. 전체에서 아는 부분을 빼야 해요.', [a]: '가에서 나까지의 거리예요. 물어본 것은 나에서 다까지예요.', [a + b]: '가에서 다까지의 전체 거리예요.', _: '가에서 다까지의 거리에서 가에서 나까지의 거리를 빼요.' },
        steps: [
            { q: '가에서 다까지는 어떤 길이를 합친 것일까요?', choices: ['가에서 나, 나에서 다', '가에서 나만 두 번'], a: '가에서 나, 나에서 다', why: { _: '그림에서 위에서 아래로 내려가며 살펴보세요.' }, exp: '두 거리를 합치면 가에서 다까지의 거리예요.' },
            { q: '계산해 보세요.', eq: isSum ? `${a} + ${b} = □` : `${a + b} - ${a} = □`, a: shown, unit: 'cm', why: { _: isSum ? '두 거리를 더해요.' : '전체 거리에서 아는 거리를 빼요.' }, exp: `${shown}cm예요.` },
        ],
        exp: isSum ? `${a} + ${b} = ${a + b}이에요.` : `${a + b} - ${a} = ${b}이에요.`,
    };
};
const TRIPLES = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13]];
const shapeDist = (r) => {
    const [dx, d, s] = r.pick(TRIPLES);
    const top = r.until(() => r.int(4, 11), (n) => n !== d && n !== s && n + dx !== d && n + dx !== s);
    const isLeft = r.bool();
    const p = isLeft ? [[0, 0], [0, d], [top + dx, d], [top, 0]] : [[dx, 0], [0, d], [top + dx, d], [top + dx, 0]];
    const sides = isLeft ? [cm(d), cm(top + dx), cm(s), cm(top)] : [cm(s), cm(top + dx), cm(d), cm(top)];
    return {
        q: '변 ㄱㄹ과 변 ㄴㄷ은 서로 평행해요. 두 변 사이의 거리는 몇 cm일까요?', a: d, unit: 'cm', pic: shapePic(p, { names: NAMES, sides, right: isLeft ? [1, 1] : [0, 0, 1, 1] }, { h: 200, padX: 60, padY: 30 }),
        why: {
            [s]: '비스듬한 변의 길이예요. 평행한 두 변에 수직인 변을 찾아요.', [top]: '평행한 변의 길이예요. 두 변 사이가 얼마나 떨어졌는지 찾아요.', [top + dx]: '평행한 변의 길이예요. 두 변 사이가 얼마나 떨어졌는지 찾아요.',
            _: '직각 표시가 있는 곳에서 두 변을 잇는 변을 찾아요.',
        },
        steps: [
            { q: '평행한 두 변을 직각으로 잇는 변은 무엇일까요?', choices: ['변 ㄱㄴ', '변 ㄷㄹ'], a: isLeft ? '변 ㄱㄴ' : '변 ㄷㄹ', why: { _: '네모 모양의 직각 표시가 있는 쪽을 보세요.' }, exp: '두 평행한 변에 수직인 변이에요.' },
            { q: '그 변은 몇 cm일까요?', a: d, unit: 'cm', why: { [s]: '비스듬한 변이에요. 직각 표시가 있는 쪽을 보세요.', _: '그 변 옆에 쓰인 수를 읽어요.' }, exp: `${d}cm예요.` },
        ],
        exp: `두 변에 수직인 변의 길이가 ${d}cm예요.`,
    };
};
const lesson3 = {
    warm: [parallelSide],
    explore: {
        say: '두 평행선을 선분으로 이어요. 아래 끝을 밀면 길이가 바뀌어요.', q: '선분이 가장 짧아지도록 밀어 보세요.', a: 6,
        slide: { min: 0, max: 10, step: 1, start: 0, pic: (v) => between(4, [[1, 1 + (v - 6) * 0.75, '']]), label: (v) => `선분의 길이: ${Math.hypot(4, (v - 6) * 0.75).toFixed(1)}cm` },
        why: { _: '아직 비스듬해요. 양쪽으로 밀어 보며 길이가 더 짧아지는 곳을 찾아요.' }, exp: '두 평행선에 수직일 때 가장 짧아요.',
    },
    show: [
        { say: '두 평행선을 잇는 선분은 여러 가지예요. 이 세 선분은 길이가 모두 달라요.', pic: between(4, [[-4, -1.5, ''], [0, 0, ''], [3.5, 2, '']]) },
        { say: '이 가운데 수직인 선분이 가장 짧아요. 이 선분의 길이를 평행선 사이의 거리라고 해요.', pic: between(4, [[-4, -1.5, ''], [0, 0, '4cm'], [3.5, 2, '']], { marked: 1 }) },
        { say: '평행선 사이의 거리는 어디에서 재어도 같아요.', pic: between(4, [[-3, -3, '4cm'], [0, 0, '4cm'], [3, 3, '4cm']]) },
        { say: '평행선이 기울어져 있어도 두 직선에 수직으로 재요.', pic: between(4, [[0, 0, '4cm']], { tilt: -10, marked: 0 }) },
        { say: '도형에서도 평행한 두 변에 수직인 선분을 재면 돼요. 비스듬한 변은 거리가 아니에요.', pic: shapePic([[0, 0], [0, 4], [9, 4], [6, 0]], { right: [1, 1], sides: ['4cm', '', '5cm', ''] }, { padX: 60 }) },
    ],
    make: [distPick, shapeDist, threeLines],
    remember: '평행선 사이의 거리는 두 평행선에 수직인 선분의 길이예요.',
};

// --- 4. 사다리꼴
// Exactly one pair of parallel sides, or none at all: never a shape that could be argued about
const TRAPS = [[[2, 0], [0, 4], [7, 4], [4, 0]], [[0, 0], [0, 4], [6, 4], [3, 0]], [[0, 0], [2, 5], [5, 5], [7, 0]], [[1, 1], [1, 5], [6, 4], [6, 2]], [[0, 0], [0, 5], [4, 3], [4, 1]], [[2, 0], [0, 2], [2, 4], [6, 0]], [[1, 0], [3, 4], [7, 4], [3, 0]]];
const NONE = [[[1, 0], [0, 4], [6, 5], [5, 1]], [[0, 1], [2, 5], [7, 4], [5, 0]], [[3, 0], [0, 2], [3, 5], [7, 1]], [[0, 0], [1, 5], [6, 3], [7, 1]], [[2, 0], [0, 3], [4, 5], [7, 1]]];
const pickTrap = (r) => {
    const labels = r.shuffle(LABELS);
    const list = [...r.pickN(TRAPS.filter((p) => pairsOf(p).length === 1), 2), ...r.pickN(NONE.filter((p) => pairsOf(p).length === 0), 2)].map((p, i) => ({ p, label: labels[i] })).sort((a, b) => LABELS.indexOf(a.label) - LABELS.indexOf(b.label));
    const right = labels.slice(0, 2).sort();
    const cards = list.map(({ p, label }) => gridCard(label, p));
    const first = list.find(({ label }) => label === right[0]).p;
    const [i, j] = pairsOf(first)[0];
    const good = `${sideName(i, 4)}과 ${sideName(j, 4)}`;
    const bad = range(4).filter((k) => k !== i && k !== j);
    return {
        q: '사다리꼴을 모두 고르세요. 모눈을 보고 평행한 변을 찾아보세요.', input: 'pick', choices: cards, a: right,
        why: (answer) => (answer.split(',').some((one) => !right.includes(one)) ? '평행한 변이 한 쌍도 없는 사각형이 들어 있어요. 마주 보는 변을 길게 늘여 생각해 보세요.' : '더 있어요. 옆으로 누운 사각형도 마주 보는 변을 살펴보세요.'),
        steps: [
            { q: '사다리꼴인지 알려면 무엇을 찾아야 할까요?', choices: ['평행한 변', '길이가 같은 변'], a: '평행한 변', why: { _: '사다리꼴은 평행한 변이 있는 사각형이에요.' }, exp: '평행한 변이 한 쌍이라도 있으면 사다리꼴이에요.' },
            { q: `도형 ${right[0]}에서 서로 평행한 두 변은 무엇일까요?`, choices: r.shuffle([good, `${sideName(bad[0], 4)}과 ${sideName(bad[1], 4)}`]), a: good, pic: gridPic(first.map(([x, y]) => [x + 1, y + 1]), { names: NAMES, fill: 'none' }, { cols: 9, rows: 7, cell: 26 }), why: { _: '모눈에서 두 변이 똑같은 방향으로 놓였는지 견주어 보세요.' }, exp: `${right[0]}는 사다리꼴이에요. 나머지도 이렇게 살펴보세요.` },
        ],
        exp: `평행한 변이 있는 것은 ${right.join(', ')}예요.`,
    };
};
const trapSides = (r) => {
    const base = r.pick(TRAPS.filter((p) => pairsOf(p).length === 1));
    const p = r.bool() ? base : base.map(([x, y]) => [7 - x, y]).reverse();
    const [i, j] = pairsOf(p)[0];
    const good = `${sideName(i, 4)}과 ${sideName(j, 4)}`;
    const rest = range(4).filter((k) => k !== i && k !== j);
    const facing = `${sideName(rest[0], 4)}과 ${sideName(rest[1], 4)}`;
    const touching = `${sideName(i, 4)}과 ${sideName(rest[0], 4)}`;
    return {
        q: '사다리꼴에서 서로 평행한 두 변은 무엇일까요?', choices: r.shuffle([good, facing, touching]), a: good, pic: gridPic(p.map(([x, y]) => [x + 1, y + 1]), { names: NAMES, fill: 'none' }, { cols: 9, rows: 7, cell: 26 }),
        why: { [facing]: '이 두 변은 길게 늘이면 만나요. 벌어진 정도가 어디서나 같은 두 변을 찾아요.', [touching]: '이 두 변은 꼭짓점에서 만나요. 만나는 변은 평행하지 않아요.' },
        steps: [
            { q: `${sideName(i, 4)}과 만나지 않고 마주 보는 변은 무엇일까요?`, choices: [sideName(j, 4), sideName(rest[0], 4), sideName(rest[1], 4)], a: sideName(j, 4), why: { _: `이 변은 ${sideName(i, 4)}과 꼭짓점에서 만나요.` }, exp: `${sideName(j, 4)}이 마주 보고 있어요.` },
            { q: '두 변을 길게 늘이면 만날까요?', choices: ['만나요', '만나지 않아요'], a: '만나지 않아요', why: { _: '모눈에서 두 변이 놓인 방향을 견주어 보세요. 똑같은 방향이에요.' }, exp: '만나지 않으니 서로 평행해요.' },
        ],
        exp: `${good}이 서로 평행해요.`,
    };
};
const finishTrap = (r) => {
    // ㄱㄴㄷ are fixed; ㄹ goes to one of three crossings
    const low = 5;
    const [ax, bx, cx] = r.until(() => [r.int(1, 3), r.int(0, 2), r.int(6, 8)], ([a, b]) => a !== b);
    const top = 2;
    const good = r.until(() => [r.int(ax + 1, 8), top], ([x]) => x - ax !== cx - bx && x !== cx);
    const wrong = r.until(() => [[r.int(ax + 2, 8), top + 1], [r.int(ax + 2, 8), r.pick([1, 3])]], ([one, two]) => one.join() !== two.join() && [one, two].every((d) => pairsOf([[ax, top], [bx, low], [cx, low], d]).length === 0 && Math.abs(d[0] - good[0]) + Math.abs(d[1] - good[1]) > 1 && (one[0] !== two[0] || Math.abs(one[1] - two[1]) > 1)));
    const spots = r.shuffle([good, ...wrong]);
    const names = ['가', '나', '다'];
    const a = names[spots.indexOf(good)];
    const draw = (end) => gridPic([], {}, { cols: 9, rows: 6, cell: 27, extra: (at) => [
        ...(end ? outline([[ax, top], [bx, low], [cx, low], end].map(at), { fill: 'none' }) : [line(...at([ax, top]), ...at([bx, low])), line(...at([bx, low]), ...at([cx, low]))]),
        ...[[ax, top, 'ㄱ', -11, -9], [bx, low, 'ㄴ', bx ? -10 : 10, 12], [cx, low, 'ㄷ', 10, 12]].flatMap(([x, y, name, ox, oy]) => { const [px, py] = at([x, y]); return [circle(px, py, 3.5, 'dark'), text(px + ox, py + oy, name, { size: 15 })]; }),
        ...spots.flatMap((spot, i) => { const [px, py] = at(spot); return [circle(px, py, 5, 'a'), text(px + 12, py - 9, names[i], { size: 15, bold: true })]; }),
    ] });
    return {
        q: '점 ㄹ을 어디에 찍으면 사각형 ㄱㄴㄷㄹ이 사다리꼴이 될까요?', choices: names, a, pic: draw(),
        why: { _: '그 점을 이으면 평행한 변이 한 쌍도 없어요. 변 ㄴㄷ과 나란한 변이 생기는 점을 찾아요.' },
        steps: [
            { q: '변 ㄴㄷ은 모눈에서 어떻게 놓여 있나요?', choices: ['옆으로 반듯하게', '비스듬하게'], a: '옆으로 반듯하게', why: { _: '점 ㄴ과 점 ㄷ이 같은 가로줄에 있는지 보세요.' }, exp: '가로줄을 따라 놓여 있어요.' },
            { q: '점 ㄱ과 같은 가로줄에 있는 점은 무엇일까요?', choices: names, a, why: { _: '점 ㄱ에서 옆으로 반듯하게 가 보세요.' }, exp: `${a}예요. 그러면 변 ㄱㄹ과 변 ㄴㄷ이 평행해요.` },
        ],
        exp: `점 ${a}에 찍으면 변 ㄱㄹ과 변 ㄴㄷ이 평행해요.`,
    };
};
const strip = (k) => {
    const [t, b] = [40, 130];
    const p = [[110, t], [70, b], [250, b], [200, t]];
    return pic(320, 170, [
        poly([[10, t], [310, t], [310, b], [10, b]], k > 1 ? 'white' : 'soft', k > 1 ? 'dash' : 'line'),
        ...(k > 1 ? [poly(p, 'soft')] : []), ...(k > 0 ? [line(116.7, 25, 63.3, 145, k > 1 ? 'line' : 'help')] : []), ...(k > 1 ? [line(191.7, 25, 258.3, 145)] : []),
    ].filter(Boolean));
};
const lesson4 = {
    warm: [countPairs],
    explore: {
        say: '위와 아래가 평행한 종이띠를 비스듬히 두 번 잘라 보세요.', q: '가운데 생긴 사각형에는 서로 평행한 변이 몇 쌍 있을까요?',
        tap: { label: '자르기', n: 2, pic: strip },
        a: 1, unit: '쌍', why: { 2: '자른 두 변은 길게 늘이면 만나요. 평행하지 않아요.', 0: '종이띠의 위와 아래는 평행했어요. 자른 뒤에도 그대로예요.', _: '마주 보는 두 변을 한 쌍씩 살펴보세요.' }, exp: '위와 아래의 변이 서로 평행해서 1쌍이에요.',
    },
    show: [
        { say: '평행한 변이 한 쌍이라도 있는 사각형을 사다리꼴이라고 해요.', pic: shapePic([[2, 0], [0, 4], [8, 4], [5, 0]], {}, { extra: (p) => [line(p[0][0], p[0][1], p[3][0], p[3][1], 'bold'), line(p[1][0], p[1][1], p[2][0], p[2][1], 'bold')] }) },
        { say: '굵은 두 변이 평행해요. 나머지 두 변은 늘이면 만나도 괜찮아요.', pic: shapePic([[3, 0], [1.4, 3.6], [8, 3.6], [5, 0]], {}, { padY: 40, extra: (p) => [line(p[0][0], p[0][1], p[3][0], p[3][1], 'bold'), line(p[1][0], p[1][1], p[2][0], p[2][1], 'bold')] }) },
        { say: '돌아가 있어도 평행한 변이 있으면 사다리꼴이에요.', pic: shapePic([[2, 0], [0, 4], [8, 4], [5, 0]], {}, { turn: 70, extra: (p) => [line(p[0][0], p[0][1], p[3][0], p[3][1], 'bold'), line(p[1][0], p[1][1], p[2][0], p[2][1], 'bold')] }) },
        { say: '이 사각형은 마주 보는 변이 모두 평행하지 않아요. 사다리꼴이 아니에요.', pic: gridPic([[2, 1], [1, 5], [7, 6], [6, 2]], { fill: 'none' }, { cols: 9, rows: 7, cell: 24 }) },
    ],
    make: [trapSides, pickTrap, finishTrap],
    remember: '평행한 변이 한 쌍이라도 있는 사각형이 사다리꼴이에요.',
};

// --- 5. 평행사변형
const leaning = (r) => { const deg = r.pick([50, 55, 60, 65, 70, 110, 115, 120, 125, 130]); return { deg, turn: r.pick([0, 0, 15, -15]) }; };
const boxSides = (r) => r.until(() => [r.int(5, 14), r.int(4, 10)], ([a, b]) => a !== b && a < b * 1.9 && b < a * 1.2);
const paraSide = (r) => {
    const [w, s] = boxSides(r);
    const { deg, turn } = leaning(r);
    const isLong = r.bool();
    const [ask, a, other] = isLong ? ['변 ㄱㄹ', w, s] : ['변 ㄷㄹ', s, w];
    const mate = isLong ? '변 ㄴㄷ' : '변 ㄱㄴ';
    return {
        q: `평행사변형이에요. ${ask}은 몇 cm일까요?`, a, unit: 'cm', pic: shapePic(slanted(w, s, deg), { names: NAMES, sides: [cm(s), cm(w), isLong ? '' : '?', isLong ? '?' : ''] }, { turn, h: 190, padX: 56, padY: 32 }),
        why: { [other]: `${ask}과 만나는 변의 길이예요. 마주 보는 변을 찾아요.`, [w + s]: '두 수를 더했어요. 마주 보는 변의 길이를 찾아요.', [Math.abs(w - s)]: '두 수를 뺐어요. 마주 보는 변의 길이를 찾아요.', _: '평행사변형은 마주 보는 두 변의 길이가 같아요.' },
        steps: [
            { q: `${ask}과 마주 보는 변은 무엇일까요?`, choices: ['변 ㄱㄴ', '변 ㄴㄷ'], a: mate, why: { _: `이 변은 ${ask}과 꼭짓점에서 만나요. 건너편의 변을 보세요.` }, exp: `${mate}이 마주 보고 있어요.` },
            { q: `${mate}은 몇 cm일까요?`, a, unit: 'cm', why: { _: `${mate} 옆에 쓰인 수를 읽어요.` }, exp: `${a}cm예요. 마주 보는 ${ask}도 길이가 같아요.` },
        ],
        exp: `마주 보는 ${mate}과 길이가 같아서 ${a}cm예요.`,
    };
};
const slantAngle = (shapeName, makePoints) => (r) => {
    const { deg, turn } = leaning(r);
    const isFacing = r.bool();
    // Angle ㄴ is deg. Facing: ㄹ. Beside: ㄷ or ㄱ
    const at = isFacing ? 3 : r.pick([0, 2]);
    const a = isFacing ? deg : 180 - deg;
    const angles = range(4).map((i) => (i === 1 ? `${deg}°` : i === at ? '?' : ''));
    const p = makePoints(r, deg);
    return {
        q: `${withParticle(shapeName, '이에요')}. 각 ${NAMES[at]}은 몇 도일까요?`, a, unit: '°', pic: shapePic(p, { names: NAMES, angles, arcs: range(4).map((i) => i === 1 || i === at) }, { turn, h: 190, padX: 50, padY: 26 }),
        why: isFacing
            ? { [180 - deg]: '이웃한 각의 크기예요. 마주 보는 두 각은 크기가 같아요.', [360 - deg]: '네 각의 합에서 뺐어요. 마주 보는 각을 찾아요.', _: `각 ${NAMES[at]}과 마주 보는 각을 찾아보세요. 크기가 같아요.` }
            : { [deg]: '마주 보는 각이 아니라 이웃한 각이에요. 이웃한 두 각을 더하면 180°예요.', [360 - deg]: '이웃한 두 각의 합은 360°가 아니라 180°예요.', [Math.abs(90 - deg)]: '이웃한 두 각의 합은 90°가 아니라 180°예요.', _: `이웃한 두 각을 더하면 180°예요. 180°에서 ${deg}°를 빼 보세요.` },
        steps: [
            { q: `각 ㄴ과 각 ${NAMES[at]}은 어떤 사이일까요?`, choices: ['마주 보는 각', '이웃한 각'], a: isFacing ? '마주 보는 각' : '이웃한 각', why: { _: `각 ㄴ에서 변 하나를 따라가서 각 ${NAMES[at]}이 나오면 이웃한 각이에요.` }, exp: isFacing ? '마주 보는 각이니까 크기가 같아요.' : '이웃한 각이니까 더하면 180°예요.' },
            isFacing
                ? { q: '마주 보는 두 각의 크기는 어떨까요?', choices: ['서로 같아요', '더하면 180°예요'], a: '서로 같아요', why: { _: '더해서 180°가 되는 것은 이웃한 두 각이에요.' }, exp: `그래서 각 ${NAMES[at]}도 ${deg}°예요.` }
                : { q: '이웃한 각의 크기를 계산해 보세요.', eq: `180 - ${deg} = □`, a, unit: '°', why: { _: `180에서 ${deg}을 빼요.` }, exp: `${a}°예요.` },
        ],
        exp: isFacing ? `마주 보는 각의 크기가 같아서 ${a}°예요.` : `이웃한 두 각의 합이 180°라서 180 - ${deg} = ${a}이에요.`,
    };
};
const paraAngle = slantAngle('평행사변형', (r, deg) => { const [w, s] = boxSides(r); return slanted(w, s, deg); });
const paraSum = (r) => {
    const [w, s] = boxSides(r);
    const { deg, turn } = leaning(r);
    return {
        q: '평행사변형의 네 변의 길이를 모두 더하면 몇 cm일까요?', a: 2 * (w + s), unit: 'cm', pic: shapePic(slanted(w, s, deg), { sides: [cm(s), cm(w)] }, { turn, h: 190, padX: 56, padY: 32 }),
        why: { [w + s]: '쓰여 있는 두 변만 더했어요. 마주 보는 변도 두 개 더 있어요.', [4 * w]: '네 변의 길이가 모두 같지는 않아요. 마주 보는 변끼리 같아요.', [4 * s]: '네 변의 길이가 모두 같지는 않아요. 마주 보는 변끼리 같아요.', _: '길이가 안 쓰인 두 변의 길이부터 찾아보세요.' },
        steps: [
            { q: `길이가 ${w}cm인 변은 모두 몇 개일까요?`, a: 2, unit: '개', why: { _: '마주 보는 변도 길이가 같아요.' }, exp: `2개예요. ${s}cm인 변도 2개예요.` },
            { q: '이웃한 두 변의 길이를 더하면 몇 cm일까요?', eq: `${w} + ${s} = □`, a: w + s, unit: 'cm', why: { _: '그림에 쓰인 두 수를 더해요.' }, exp: `${w + s}cm예요. 이만큼이 두 번 있어요.` },
        ],
        exp: `${w} + ${s} + ${w} + ${s} = ${2 * (w + s)}이에요.`,
    };
};
const bands = (k) => {
    const [a, b] = [[[10, 60], [310, 60], [310, 120], [10, 120]], [[120, 8], [200, 8], [160, 172], [80, 172]]];
    const x = (y, from) => from - ((y - 8) * 40) / 164;
    const both = [[x(60, 120), 60], [x(120, 120), 120], [x(120, 200), 120], [x(60, 200), 60]];
    return pic(320, 180, [poly(a, 'soft'), ...(k > 0 ? [poly(b, k > 1 ? 'none' : 'a')] : []), ...(k > 1 ? [poly(both, 'b', 'bold')] : [])]);
};
const lesson5 = {
    warm: [trapSides],
    explore: {
        say: '양쪽 가장자리가 평행한 종이띠 두 장을 겹쳐 보세요.', q: '겹친 부분의 사각형에는 서로 평행한 변이 몇 쌍 있을까요?',
        tap: { label: '띠 겹치기', n: 2, pic: bands },
        a: 2, unit: '쌍', why: { 1: '띠가 두 장이에요. 다른 띠의 가장자리도 살펴보세요.', 4: '변의 수를 세었어요. 두 변이 한 쌍이에요.', _: '마주 보는 두 변을 한 쌍씩 살펴보세요.' }, exp: '띠마다 가장자리가 평행해서 모두 2쌍이에요.',
    },
    show: [
        { say: '마주 보는 두 쌍의 변이 서로 평행한 사각형을 평행사변형이라고 해요.', pic: shapePic(slanted(9, 6, 60), { names: NAMES }) },
        { say: '반 바퀴 돌리면 처음 모양과 꼭 겹쳐요. 그래서 마주 보는 두 변의 길이가 같아요.', pic: shapePic(slanted(9, 6, 60), { ticks: [1, 2, 1, 2] }) },
        { say: '돌렸을 때 마주 보는 두 각도 서로 겹쳐요. 그래서 두 각의 크기도 같아요.', pic: shapePic(slanted(9, 6, 60), { arcs: [1, 1, 1, 1], angles: ['120°', '60°', '120°', '60°'] }) },
        { say: '네 각의 합은 360°예요. 마주 보는 각이 같으니 이웃한 두 각의 합은 절반인 180°예요.', pic: shapePic(slanted(9, 6, 60), { arcs: [0, 1, 1, 0], angles: ['', '60°', '120°', ''] }), eq: '60 + 120 = 180' },
        { say: '그래서 변 두 개와 각 하나만 알면 나머지도 모두 알 수 있어요.', pic: shapePic(slanted(9, 6, 60), { sides: ['6cm', '9cm', '6cm', '9cm'], arcs: [1, 1, 1, 1], angles: ['120°', '60°', '120°', '60°'] }, { padX: 56, padY: 30 }) },
    ],
    make: [paraSide, paraAngle, paraSum],
    remember: '평행사변형은 마주 보는 변의 길이가 같고, 마주 보는 각의 크기가 같아요.',
};

// --- 6. 마름모
const rhombus = (deg) => slanted(6, 6, deg);
const rhomSide = (r) => {
    const s = r.int(4, 15);
    const isSum = r.bool();
    const { deg } = leaning(r);
    const turn = r.pick([0, -deg / 2, 20]);
    return isSum ? {
        q: `한 변이 ${s}cm인 마름모예요. 네 변의 길이를 모두 더하면 몇 cm일까요?`, a: 4 * s, unit: 'cm', pic: shapePic(rhombus(deg), { sides: ['', cm(s)] }, { turn, h: 190, padY: 30 }),
        why: { [2 * s]: '두 변만 더했어요. 변은 4개예요.', [3 * s]: '세 변만 더했어요. 변은 4개예요.', [s]: '한 변의 길이예요. 네 변을 모두 더해요.', _: '마름모는 네 변의 길이가 모두 같아요. 같은 수를 네 번 더해요.' },
        steps: [
            { q: `길이가 ${s}cm인 변은 모두 몇 개일까요?`, a: 4, unit: '개', why: { _: '마름모는 네 변의 길이가 모두 같아요.' }, exp: '네 변이 모두 같으니 4개예요.' },
            { q: '네 변의 길이의 합을 구하는 식은 무엇일까요?', choices: r.shuffle([`${s} × 4`, `${s} + 4`]), a: `${s} × 4`, why: { _: `${s}을 네 번 더하는 식을 찾아요.` }, exp: `${s} × 4 = ${4 * s}이에요.` },
        ],
        exp: `${s} × 4 = ${4 * s}이에요.`,
    } : {
        q: `네 변의 길이의 합이 ${4 * s}cm인 마름모예요. 한 변은 몇 cm일까요?`, a: s, unit: 'cm', pic: shapePic(rhombus(deg), { sides: ['', '?'] }, { turn, h: 190, padY: 30 }),
        why: { [2 * s]: '2로 나누었어요. 길이가 같은 변은 4개예요.', [4 * s - 4]: '4를 뺐어요. 네 변이 똑같이 나눠 가져요.', [4 * s]: '네 변을 모두 더한 길이예요.', _: '네 변의 길이가 모두 같아요. 전체를 4로 나눠 보세요.' },
        steps: [
            { q: '마름모에서 길이가 같은 변은 몇 개일까요?', a: 4, unit: '개', why: { _: '마름모는 네 변의 길이가 모두 같아요.' }, exp: '네 변이 모두 같아요.' },
            { q: '한 변의 길이를 계산해 보세요.', eq: `${4 * s} ÷ 4 = □`, a: s, unit: 'cm', why: { _: `4에 무엇을 곱하면 ${4 * s}이 될까요?` }, exp: `${4 * s} ÷ 4 = ${s}이에요.` },
        ],
        exp: `${4 * s} ÷ 4 = ${s}이에요.`,
    };
};
const rhomAngle = slantAngle('마름모', (r, deg) => rhombus(deg));
// Corners: left, bottom, right, top
const kite = (a, b, look = {}, { h = 200, tags = [], isMarked = true } = {}) => {
    const p = fitted([[0, b], [a, 2 * b], [2 * a, b], [a, 0]], 40, 24, 240, h - 48);
    const c = [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2];
    const mid = (v) => [(v[0] + c[0]) / 2, (v[1] + c[1]) / 2];
    return pic(320, h, [
        ...outline(p, { names: NAMES, ...look }), line(...p[0], ...p[2]), line(...p[1], ...p[3]), ...(isMarked ? [rightMark(c, p[2], p[3], 9)] : []), text(c[0] - 11, c[1] + 12, 'ㅇ', { size: 14 }),
        ...tags.map(([i, s]) => { const m = mid(p[i]); return i % 2 ? text(m[0] + 8 + s.length * 3.4, m[1], s, { size: 14 }) : text(m[0], m[1] - 11, s, { size: 14 }); }),
    ]);
};
const rhomCross = (r) => {
    const [a, b] = r.until(() => [r.int(5, 12), r.int(4, 9)], ([x, y]) => x > y && x < y * 1.8);
    const isAcross = r.bool(); // the level segment ㄱㄷ, or the upright one ㄴㄹ
    const isWhole = r.bool();
    const half = isAcross ? a : b;
    const [seg, part, other] = isAcross ? ['선분 ㄱㄷ', '선분 ㄱㅇ', '선분 ㄷㅇ'] : ['선분 ㄴㄹ', '선분 ㄹㅇ', '선분 ㄴㅇ'];
    const known = isAcross ? 0 : 3;
    const cross = isAcross ? b : a;
    return isWhole ? {
        q: `마름모에서 ${part}이 ${half}cm예요. ${seg}은 몇 cm일까요?`, a: 2 * half, unit: 'cm', pic: kite(a, b, {}, { tags: [[known, cm(half)], [isAcross ? 3 : 0, cm(cross)]] }),
        why: { [half]: `${part}은 절반이에요. ${seg} 전체를 찾아요.`, [half + cross]: `다른 선분의 길이를 더했어요. ${other}의 길이를 찾아 더해요.`, [2 * cross]: `다른 선분을 보았어요. ${seg}이 어디 있는지 다시 찾아요.`, _: '점 ㅇ은 두 선분을 똑같이 둘로 나눠요.' },
        steps: [
            { q: `${other}은 몇 cm일까요?`, a: half, unit: 'cm', why: { [cross]: '다른 선분의 길이예요. 같은 줄 위에 있는 반쪽을 보세요.', _: `점 ㅇ이 ${seg}을 똑같이 둘로 나눠요.` }, exp: `${part}과 길이가 같은 ${half}cm예요.` },
            { q: '두 부분을 합치면 몇 cm일까요?', eq: `${half} + ${half} = □`, a: 2 * half, unit: 'cm', why: { _: '두 수를 더해요.' }, exp: `${2 * half}cm예요.` },
        ],
        exp: `절반이 ${half}cm니까 전체는 ${2 * half}cm예요.`,
    } : {
        q: `마름모에서 ${seg}이 ${2 * half}cm예요. ${part}은 몇 cm일까요?`, a: half, unit: 'cm', pic: kite(a, b),
        why: { [2 * half]: `${seg} 전체의 길이예요. ${part}은 그 가운데 한쪽이에요.`, [4 * half]: '두 배를 했어요. 반으로 나누어야 해요.', _: `점 ㅇ은 ${seg}을 똑같이 둘로 나눠요.` },
        steps: [
            { q: `점 ㅇ은 ${seg}을 어떻게 나눌까요?`, choices: ['똑같이 둘로', '길이가 다르게'], a: '똑같이 둘로', why: { _: '마름모를 접으면 두 부분이 꼭 겹쳐요.' }, exp: `${part}과 ${other}의 길이가 같아요.` },
            { q: '반으로 나누면 몇 cm일까요?', eq: `${2 * half} ÷ 2 = □`, a: half, unit: 'cm', why: { _: `2에 무엇을 곱하면 ${2 * half}이 될까요?` }, exp: `${half}cm예요.` },
        ],
        exp: `${2 * half} ÷ 2 = ${half}이에요.`,
    };
};
const opened = (k) => {
    const c = [160, 90];
    const p = [[70, 90], [160, 160], [250, 90], [160, 20]];
    if (k === 0) return pic(320, 180, [poly([c, [160, 10], [270, 10], [270, 90]], 'white'), line(160, 90, 160, 10, 'dash'), line(160, 90, 270, 90, 'dash'), line(160, 20, 250, 90, 'help'), text(110, 60, '두 번 접은 종이', { size: 13 })]);
    if (k === 1) return pic(320, 180, [poly([c, [160, 20], [250, 90]], 'soft'), line(160, 90, 160, 20, 'dash'), line(160, 90, 250, 90, 'dash')]);
    return pic(320, 180, [poly(p, 'soft'), line(...p[0], ...p[2], 'dash'), line(...p[1], ...p[3], 'dash')]);
};
const lesson6 = {
    warm: [paraAngle],
    explore: {
        say: '종이를 두 번 접고 비스듬히 한 번 자른 다음 펼쳐 보세요.', q: '펼친 사각형에서 길이가 같은 변은 몇 개일까요?',
        tap: { label: '자르고 펼치기', n: 2, pic: opened },
        a: 4, unit: '개', why: { 2: '종이가 네 겹이었어요. 한 번에 잘린 변이 모두 몇 개인지 세어요.', 1: '한 번 잘랐지만 네 겹이 함께 잘렸어요.', _: '함께 잘린 변은 길이가 같아요. 바깥쪽 변을 세어 보세요.' }, exp: '네 겹이 함께 잘려서 네 변의 길이가 모두 같아요.',
    },
    show: [
        { say: '네 변의 길이가 모두 같은 사각형을 마름모라고 해요.', pic: shapePic(rhombus(65), { ticks: [1, 1, 1, 1] }) },
        { say: '마름모는 마주 보는 두 각의 크기가 같아요. 이웃한 두 각을 더하면 180°예요.', pic: shapePic(rhombus(65), { arcs: [1, 1, 1, 1], angles: ['115°', '65°', '115°', '65°'] }) },
        { say: '마주 보는 꼭짓점을 이으면 종이를 두 번 접은 선과 같아요. 두 선분은 수직으로 만나요.', pic: kite(9, 6) },
        { say: '접으면 양쪽이 꼭 겹쳤어요. 그래서 점 ㅇ은 두 선분을 각각 똑같이 둘로 나눠요.', pic: kite(9, 6, {}, { tags: [[0, '9cm'], [2, '9cm'], [1, '6cm'], [3, '6cm']] }) },
    ],
    make: [rhomSide, rhomAngle, rhomCross],
    remember: '마름모는 네 변의 길이가 같아요. 마주 보는 꼭짓점을 이은 두 선분은 수직으로 만나요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6];
