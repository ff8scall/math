import { card, circle, curve, line, part, pic, poly, range, text } from '../kit.js';
import { fitted, outline, regular, shapeCard, shapePic, triGrid } from './pics2.js';

const NAMES = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ'];
const LABELS = ['가', '나', '다', '라'];
const WORDS = { 3: '삼각형', 4: '사각형', 5: '오각형', 6: '육각형', 7: '칠각형', 8: '팔각형' };
const LOOSE = {
    3: [[[0, 0], [1, 4], [6, 3]], [[3, 0], [0, 4], [5, 4]]],
    4: [[[1, 0], [0, 4], [5, 3], [6, 1]], [[0, 0], [1, 4], [6, 4], [4, 1]]],
    5: [[[2, 0], [0, 2], [1, 5], [6, 4], [5, 1]], [[0, 0], [0, 4], [3, 5], [6, 3], [4, 0]]],
    6: [[[1, 0], [0, 3], [2, 5], [5, 5], [6, 2], [4, 0]], [[0, 0], [0, 4], [3, 4], [3, 2], [6, 2], [6, 0]]],
    7: [[[2, 0], [0, 1], [0, 4], [2, 5], [5, 5], [6, 3], [5, 0]]],
    8: [[[2, 0], [0, 1], [0, 3], [1, 5], [4, 5], [6, 4], [6, 2], [4, 0]]],
};

// --- 1. 다각형
// Not polygons: a curved side, or a gap
const ROUND = [
    (l) => card(l, 140, 112, [circle(70, 56, 40, 'soft')]),
    (l) => card(l, 140, 112, [curve('M26,92 L26,56 A44,40 0 0 1 114,56 L114,92 Z', 'soft', 'line')]),
    (l) => card(l, 140, 112, [curve('M30,20 L70,94 L110,20 Q70,48 30,20 Z', 'soft', 'line')]),
];
const OPEN = [
    (l) => card(l, 140, 112, [line(30, 24, 24, 90), line(24, 90, 110, 90), line(110, 90, 104, 24)]),
    (l) => card(l, 140, 112, [line(84, 18, 28, 44), line(28, 44, 44, 94), line(44, 94, 104, 94), line(104, 94, 116, 56)]),
    (l) => card(l, 140, 112, [line(70, 16, 26, 92), line(26, 92, 114, 92), line(114, 92, 88, 48)]),
];
const isPolygon = (r) => {
    const labels = r.shuffle(LABELS);
    const [a, b] = r.pickN([3, 4, 5, 6, 7, 8], 2);
    const cards = [
        shapeCard(labels[0], r.pick(LOOSE[a]), {}, { turn: r.pick([0, 90, 180]) }), shapeCard(labels[1], r.pick(LOOSE[b]), {}, { turn: r.pick([0, 90, 180]) }),
        r.pick(ROUND)(labels[2]), r.pick(OPEN)(labels[3]),
    ].sort((x, y) => LABELS.indexOf(x.label) - LABELS.indexOf(y.label));
    const right = labels.slice(0, 2).sort();
    return {
        q: '다각형을 모두 고르세요.', input: 'pick', choices: cards, a: right,
        why: (answer) => {
            const list = answer.split(',');
            if (list.includes(labels[2])) return `${labels[2]}에는 굽은 선이 있어요. 다각형은 곧은 선분으로만 둘러싸여요.`;
            if (list.includes(labels[3])) return `${labels[3]}에는 터진 곳이 있어요. 다각형은 선분으로 빈틈없이 둘러싸여요.`;
            return '더 있어요. 선분으로만 빈틈없이 둘러싸인 도형을 다시 찾아보세요.';
        },
        steps: [
            { q: '굽은 선이 있는 도형은 무엇일까요?', choices: cards, a: labels[2], why: { _: '이 도형의 선은 모두 곧아요. 둥근 부분이 있는 것을 찾아요.' }, exp: `${labels[2]}에는 굽은 선이 있어서 다각형이 아니에요.` },
            { q: '선이 이어지지 않고 터진 도형은 무엇일까요?', choices: cards, a: labels[3], why: { _: '이 도형은 빈틈없이 둘러싸여 있어요. 끊어진 곳을 찾아요.' }, exp: `${labels[3]}도 다각형이 아니에요. 남은 두 도형이 다각형이에요.` },
        ],
        exp: `선분으로만 둘러싸인 도형은 ${right.join(', ')}예요.`,
    };
};
const nameIt = (r) => {
    const n = r.int(5, 8);
    const p = r.pick([...LOOSE[n], regular(n)]);
    const from = Math.max(4, Math.min(5, n - 2));
    const choices = r.shuffle(range(4).map((i) => WORDS[from + i]));
    return {
        q: '이 도형의 이름은 무엇일까요?', choices, a: WORDS[n], pic: shapePic(p, {}, { turn: r.pick([0, 90, 180]) }),
        why: { _: '변의 수와 이름이 맞지 않아요. 한 변에 표시를 하고 한 바퀴 돌며 세어 보세요.' },
        steps: [
            { q: '변은 모두 몇 개일까요?', a: n, unit: '개', why: { [n - 1]: '하나를 빠뜨렸어요. 시작한 변을 기억하며 다시 세어요.', [n + 1]: '하나를 두 번 세었어요. 시작한 변에서 멈춰요.', _: '한 변에서 시작해 한 바퀴 돌며 세어요.' }, exp: `${n}개예요.` },
            { q: '다각형의 이름은 무엇을 보고 정할까요?', choices: ['변의 수', '변의 길이'], a: '변의 수', why: { _: '삼각형과 사각형의 이름을 떠올려 보세요.' }, exp: `변이 ${n}개니까 ${WORDS[n]}이에요.` },
        ],
        exp: `변이 ${n}개라서 ${WORDS[n]}이에요.`,
    };
};
const countOf = (r) => {
    const n = r.int(3, 8);
    const isBack = r.bool();
    const what = r.pick(['변', '꼭짓점']);
    const p = r.pick(LOOSE[n]);
    return isBack ? {
        q: `${what}이 ${n}개인 다각형의 이름은 무엇일까요?`, choices: range(4).map((i) => WORDS[Math.max(3, Math.min(5, n - 1)) + i]), a: WORDS[n],
        why: { _: '이름의 첫 글자가 나타내는 수를 생각해 보세요. 삼은 3, 사는 4예요.' },
        steps: [
            { q: '삼각형은 변이 몇 개일까요?', a: 3, unit: '개', why: { _: '삼각형의 삼은 3이에요.' }, exp: '3개예요. 이름에 변의 수가 들어 있어요.' },
            { q: `${n}을 '일, 이, 삼'처럼 읽으면 무엇일까요?`, choices: r.shuffle([WORDS[n][0], WORDS[n === 8 ? 7 : n + 1][0]]), a: WORDS[n][0], why: { _: '일, 이, 삼, 사 하고 차례로 읽어 보세요.' }, exp: `그래서 ${WORDS[n]}이에요.` },
        ],
        exp: `${what}이 ${n}개인 다각형은 ${WORDS[n]}이에요.`,
    } : {
        q: `${WORDS[n]}이에요. ${what}은 모두 몇 개일까요?`, a: n, unit: '개', pic: shapePic(p, { dots: what === '꼭짓점' }, { turn: r.pick([0, 90, 180]) }),
        why: { [2 * n]: '변과 꼭짓점을 함께 세었어요. 한 가지만 세어요.', [n - 1]: '하나를 빠뜨렸어요. 시작한 곳을 기억하며 다시 세어요.', [n + 1]: '하나를 두 번 세었어요. 시작한 곳에서 멈춰요.', _: `${what}을 한 바퀴 돌며 하나씩 세어요.` },
        steps: [
            { q: `${what}은 어느 것일까요?`, choices: ['둘러싼 선분', '두 선분이 만나는 점'], a: what === '변' ? '둘러싼 선분' : '두 선분이 만나는 점', why: { _: '변은 선분이고, 꼭짓점은 점이에요.' }, exp: '이제 한 곳에서 시작해 한 바퀴 돌며 세어요.' },
            { q: '이름의 첫 글자는 어떤 수를 나타낼까요?', a: n, why: { _: '일, 이, 삼, 사 하고 세어 보세요.' }, exp: `${n}이에요. 변도 꼭짓점도 ${n}개예요.` },
        ],
        exp: `${WORDS[n]}은 변이 ${n}개, 꼭짓점도 ${n}개예요.`,
    };
};
const roundTrip = (k) => {
    const p = fitted(LOOSE[5][0], 70, 20, 180, 130);
    return pic(320, 172, [...(k >= 5 ? [poly(p, 'soft')] : []), ...range(Math.min(k, 5)).map((i) => line(...p[i], ...p[(i + 1) % 5], 'bold')), ...p.map(([x, y]) => circle(x, y, 4, 'dark'))]);
};
const lesson1 = {
    warm: [{ q: '이 도형의 변은 모두 몇 개일까요?', a: 4, unit: '개', pic: shapePic(LOOSE[4][0]), why: { 3: '하나를 빠뜨렸어요. 한 바퀴 돌며 다시 세어요.', _: '도형을 둘러싼 선분을 하나씩 세어요.' }, exp: '변이 4개인 사각형이에요.' }],
    explore: {
        say: '점과 점을 선분으로 차례로 이어 보세요.', q: '선분 몇 개로 도형을 빈틈없이 둘러쌌나요?', tap: { label: '선분 긋기', n: 5, pic: roundTrip },
        a: 5, unit: '개', why: { 4: '아직 터진 곳이 있어요. 끝까지 이어 보세요.', _: '굵은 선분을 하나씩 세어 보세요.' }, exp: '선분 5개로 둘러싸인 도형이에요. 오각형이라고 해요.',
    },
    show: [
        { say: '선분으로만 둘러싸인 도형을 다각형이라고 해요.', pic: shapePic(LOOSE[5][1]) },
        { say: '변이 5개면 오각형이에요. 다각형은 변의 수에 따라 이름을 붙여요.', pic: shapePic(LOOSE[5][0], { sides: ['1', '2', '3', '4', '5'] }) },
        { say: '변이 6개면 육각형, 8개면 팔각형이에요. 안으로 들어간 모양도 괜찮아요.', pic: shapePic(LOOSE[6][1], { sides: ['1', '2', '3', '4', '5', '6'] }) },
        { say: '굽은 선이 있으면 다각형이 아니에요.', pic: pic(320, 150, [curve('M90,126 L90,76 A70,56 0 0 1 230,76 L230,126 Z', 'soft', 'line')]) },
        { say: '터진 곳이 있어도 다각형이 아니에요.', pic: pic(320, 150, [line(110, 20, 90, 126), line(90, 126, 230, 126), line(230, 126, 210, 20)]) },
    ],
    make: [isPolygon, nameIt, countOf],
    remember: '선분으로만 둘러싸인 도형이 다각형이에요. 이름은 변의 수로 정해요.',
};

// --- 2. 정다각형
const REG = { 3: '정삼각형', 4: '정사각형', 5: '정오각형', 6: '정육각형', 7: '정칠각형', 8: '정팔각형' };
const equal = (n) => ({ ticks: range(n).map(() => 1), arcs: range(n).map(() => 1) });
const LEAN = [[2.2, 0], [0, 3.4], [4.05, 3.4], [6.25, 0]];
const NOT_REGULAR = [
    { p: LEAN, look: { ticks: [1, 1, 1, 1] }, why: '변의 길이는 모두 같지만 각의 크기가 달라요.' },
    { p: [[0, 0], [0, 3], [5.4, 3], [5.4, 0]], look: { ticks: [1, 2, 1, 2], right: [1, 1, 1, 1] }, why: '각의 크기는 모두 같지만 변의 길이가 달라요.' },
    { p: LOOSE[5][0], look: {}, why: '변의 길이도 각의 크기도 서로 달라요.' },
    { p: [[1.6, 0], [0, 2], [1.6, 4], [4.6, 4], [6.2, 2], [4.6, 0]], look: { ticks: [1, 1, 2, 1, 1, 2] }, why: '변의 길이가 모두 같지는 않아요. 표시를 견주어 보세요.' },
];
const pickRegular = (r) => {
    const n = r.int(3, 8);
    const labels = ['가', '나', '다'];
    const [x, y] = r.pickN(NOT_REGULAR, 2);
    const list = r.shuffle([{ p: regular(n), look: n === 4 ? { ticks: [1, 1, 1, 1], right: [1, 1, 1, 1] } : { ticks: range(n).map(() => 1) } }, x, y]);
    const turn = r.pick([0, 0, 15]);
    const cards = list.map((one, i) => shapeCard(labels[i], one.p, one.look, { turn }));
    const at = list.findIndex((one) => !one.why);
    const wrong = labels.filter((_, i) => i !== at);
    return {
        q: '정다각형은 무엇일까요? 같은 표시는 길이가 같은 변이에요.', choices: cards, a: labels[at], why: Object.fromEntries(wrong.map((one) => [one, list[labels.indexOf(one)].why])),
        steps: [
            { q: '정다각형이 되려면 무엇이 모두 같아야 할까요?', choices: r.shuffle(['변의 길이와 각의 크기', '변의 길이만']), a: '변의 길이와 각의 크기', why: { _: '변의 길이만 같으면 옆으로 기울어진 모양도 될 수 있어요.' }, exp: '두 가지가 모두 같아야 해요.' },
            { q: '변의 길이도 각의 크기도 모두 같은 것은 무엇일까요?', choices: cards, a: labels[at], why: Object.fromEntries(wrong.map((one) => [one, list[labels.indexOf(one)].why])), exp: `${labels[at]}예요. 변이 ${n}개니까 ${REG[n]}이에요.` },
        ],
        exp: `${labels[at]}는 변의 길이와 각의 크기가 모두 같은 ${REG[n]}이에요.`,
    };
};
const nameRegular = (r) => {
    const n = r.int(3, 8);
    const from = Math.max(3, Math.min(5, n - r.int(0, 3)));
    return {
        q: '변의 길이와 각의 크기가 모두 같아요. 이 도형의 이름은 무엇일까요?', choices: r.shuffle(range(4).map((i) => REG[from + i])), a: REG[n], pic: shapePic(regular(n), n === 4 ? { ticks: [1, 1, 1, 1], right: [1, 1, 1, 1] } : equal(n), { turn: r.pick([0, 12, 90]), h: 190 }),
        why: { _: '변의 수가 맞지 않아요. 변마다 있는 표시를 하나씩 세어 보세요.' },
        steps: [
            { q: '변은 모두 몇 개일까요?', a: n, unit: '개', why: { _: '한 변에서 시작해 한 바퀴 돌며 세어요.' }, exp: `${n}개예요. ${WORDS[n]}이에요.` },
            { q: '변의 길이와 각의 크기가 모두 같으면 이름 앞에 무엇을 붙일까요?', choices: ['정', '직'], a: '정', why: { _: '정삼각형과 정사각형의 이름을 떠올려 보세요.' }, exp: `${REG[n]}이에요.` },
        ],
        exp: `변이 ${n}개인 정다각형은 ${REG[n]}이에요.`,
    };
};
const ANGLES = { 3: 60, 4: 90, 5: 108, 6: 120, 8: 135 };
const equalParts = (r) => {
    const n = r.pick([3, 4, 5, 6, 8]);
    const isSide = r.bool();
    const s = r.int(3, 12);
    const size = ANGLES[n];
    const [i, j] = r.pickN(range(n), 2);
    const at = (k) => range(n).map((x) => (x === i ? k : x === j ? '?' : ''));
    const [a, unit] = isSide ? [s, 'cm'] : [size, '°'];
    return {
        q: `${REG[n]}이에요. ?에 알맞은 수는 얼마일까요?`, a, unit,
        pic: shapePic(regular(n), isSide ? { sides: at(`${s}cm`) } : { angles: at(`${size}°`), arcs: range(n).map((k) => k === i || k === j) }, { h: 210, padX: 60, padY: 28 }),
        why: isSide
            ? { [s * n]: '모든 변을 더한 길이예요. ?는 한 변의 길이예요.', [n]: '변의 수예요. 변의 길이를 찾아요.', [s + n]: '변의 수를 더했어요. 더하지 않아도 돼요.', _: '정다각형은 변의 길이가 모두 같아요.' }
            : { [size * n]: '모든 각을 더한 크기예요. ?는 각 하나의 크기예요.', [180 - size]: '180°에서 빼지 않아요. 정다각형의 각은 모두 어떤가요?', [n]: '각의 수예요. 각의 크기를 찾아요.', _: '정다각형은 각의 크기가 모두 같아요.' },
        steps: [
            { q: `정다각형에서 ${isSide ? '변의 길이' : '각의 크기'}는 어떨까요?`, choices: ['모두 같아요', '서로 달라요'], a: '모두 같아요', why: { _: '정다각형은 변의 길이도 각의 크기도 모두 같은 다각형이에요.' }, exp: '모두 같아요.' },
            { q: `그림에 쓰여 있는 ${isSide ? '변의 길이' : '각의 크기'}는 얼마일까요?`, a, unit, why: { _: `그림에서 수가 쓰인 ${isSide ? '변' : '각'}을 찾아 읽어요.` }, exp: `${a}${isSide ? 'cm' : '°'}예요. ?도 똑같아요.` },
        ],
        exp: `${isSide ? '변의 길이' : '각의 크기'}가 모두 같아서 ?도 ${a}${isSide ? 'cm' : '°'}예요.`,
    };
};
const leaning = (v) => {
    const h = (v * Math.PI) / 180;
    const s = 100;
    const c = s * Math.cos(h);
    const x = 160 - (s + c) / 2;
    const [top, base] = [30 + s - s * Math.sin(h), 130];
    const p = [[x + c, top], [x, base], [x + s, base], [x + s + c, top]];
    return pic(320, 160, outline(p, v === 90 ? { ticks: [1, 1, 1, 1], right: [1, 1, 1, 1] } : { ticks: [1, 1, 1, 1], arcs: [1, 1, 1, 1] }));
};
const lesson2 = {
    warm: [nameIt],
    explore: {
        say: '네 변의 길이가 모두 같은 사각형이에요. 세워 보세요.', q: '각의 크기도 모두 같아지도록 밀어 보세요.', a: 90,
        slide: { min: 50, max: 90, step: 10, start: 50, pic: leaning, label: (v) => `왼쪽 아래의 각: ${v}°` },
        why: { _: '아직 옆으로 기울었어요. 네 각이 모두 직각이 될 때까지 밀어요.' }, exp: '변의 길이와 각의 크기가 모두 같은 정사각형이 되었어요.',
    },
    show: [
        { say: '변의 길이가 모두 같고, 각의 크기도 모두 같은 다각형을 정다각형이라고 해요.', pic: shapePic(regular(5), equal(5), { h: 190 }) },
        { say: '변이 5개인 정다각형은 정오각형, 6개면 정육각형이에요.', pic: pic(320, 160, [...outline(fitted(regular(5), 16, 16, 128, 128), equal(5)), ...outline(fitted(regular(6), 172, 16, 132, 128), equal(6))]) },
        { say: '변의 길이만 같으면 정다각형이 아니에요. 각의 크기가 달라요.', pic: shapePic(LEAN, { ticks: [1, 1, 1, 1], arcs: [1, 1, 1, 1] }) },
        { say: '각의 크기만 같아도 정다각형이 아니에요. 변의 길이가 달라요.', pic: shapePic(NOT_REGULAR[1].p, NOT_REGULAR[1].look) },
    ],
    make: [nameRegular, pickRegular, equalParts],
    remember: '변의 길이와 각의 크기가 모두 같은 다각형이 정다각형이에요.',
};

// --- 3. 대각선
const FIGURES = { 4: [...LOOSE[4], [[0, 0], [0, 4], [6, 4], [6, 0]]], 5: [LOOSE[5][0], LOOSE[5][1], regular(5)], 6: [LOOSE[6][0], regular(6)] };
const isNext = (n, i, j) => (j - i + n) % n === 1 || (i - j + n) % n === 1;
const diagonals = (n) => range(n).flatMap((i) => range(n).filter((j) => j > i && !isNext(n, i, j)).map((j) => [i, j]));
const crossed = (p, pairs, look = {}, style = 'help', opts = {}) => shapePic(p, { names: NAMES, ...look }, { h: 190, extra: (q) => pairs.map(([i, j]) => line(...q[i], ...q[j], style)), ...opts });
const reach = (r) => {
    const n = r.int(4, 6);
    const p = r.pick(FIGURES[n]);
    const from = r.int(0, n - 1);
    const a = range(n).filter((i) => i !== from && !isNext(n, i, from));
    const q = fitted(p, 60, 32, 200, 132);
    const mid = [0, 1].map((k) => q.reduce((sum, v) => sum + v[k], 0) / n);
    const draw = (canPaint) => pic(320, 196, [
        ...outline(q), circle(...q[from], 8, 'dark'),
        ...q.map(([x, y], i) => { const [dx, dy] = [x - mid[0], y - mid[1]]; const d = Math.hypot(dx, dy); return text(x + (dx / d) * 23, y + (dy / d) * 23, NAMES[i], { size: 15 }); }),
        ...(canPaint ? range(n).filter((i) => i !== from).map((i) => part(i, circle(...q[i], 13, 'white'), `꼭짓점 ${NAMES[i]}`)) : []),
    ]);
    const beside = range(n).filter((i) => isNext(n, i, from)).map((i) => `꼭짓점 ${NAMES[i]}`);
    return {
        q: `꼭짓점 ${NAMES[from]}에서 대각선을 그어요. 이을 수 있는 꼭짓점을 모두 누르세요.`, input: 'parts', places: 'exact', a, pic: draw(true),
        why: (answer) => (String(answer).split(',').map(Number).some((i) => isNext(n, i, from)) ? `바로 옆의 꼭짓점과 이으면 변이 돼요. 대각선은 이웃하지 않는 꼭짓점을 이어요.` : `꼭짓점 ${NAMES[from]}의 바로 옆이 아닌 꼭짓점을 빠짐없이 찾아보세요.`),
        steps: [
            { q: `꼭짓점 ${NAMES[from]}의 바로 옆에 있는 꼭짓점을 모두 고르세요.`, input: 'pick', choices: range(n).filter((i) => i !== from).map((i) => `꼭짓점 ${NAMES[i]}`), a: beside, pic: draw(false), why: () => '변 하나로 이어진 꼭짓점이 바로 옆의 꼭짓점이에요. 두 개 있어요.', exp: `${beside.join(', ')}이에요. 이곳과 이으면 변이 돼요.` },
            { q: '대각선으로 이을 수 있는 꼭짓점은 모두 몇 개일까요?', a: a.length, unit: '개', pic: draw(false), why: { [n - 1]: '바로 옆의 두 꼭짓점도 세었어요. 그 둘은 빼요.', _: '자기 자신과 바로 옆의 두 꼭짓점을 빼고 세어요.' }, exp: `${a.map((i) => NAMES[i]).join(', ')}, 모두 ${a.length}개예요.` },
        ],
        exp: `이웃하지 않는 꼭짓점은 ${a.map((i) => NAMES[i]).join(', ')}이에요.`,
    };
};
const segName = (i, j) => `선분 ${NAMES[Math.min(i, j)]}${NAMES[Math.max(i, j)]}`;
const whichDiagonal = (r) => {
    const n = r.int(4, 6);
    const p = r.pick(FIGURES[n]);
    const [i, j] = r.pick(diagonals(n));
    const sides = r.pickN(range(n), 2).map((k) => [k, (k + 1) % n]);
    const choices = r.shuffle([[i, j], ...sides].map(([x, y]) => segName(x, y)));
    const a = segName(i, j);
    return {
        q: '다각형의 대각선은 무엇일까요?', choices, a, pic: shapePic(p, { names: NAMES }, { h: 190 }),
        why: { _: '이 선분은 도형의 변이에요. 대각선은 이웃하지 않는 두 꼭짓점을 이어요.' },
        steps: [
            { q: '대각선은 어떤 두 꼭짓점을 이은 선분일까요?', choices: ['이웃하지 않는 꼭짓점', '바로 옆의 꼭짓점'], a: '이웃하지 않는 꼭짓점', why: { _: '바로 옆의 꼭짓점을 이으면 변이에요.' }, exp: '이웃하지 않는 두 꼭짓점을 이어요.' },
            { q: `꼭짓점 ${NAMES[i]}과 바로 옆이 아닌 꼭짓점은 무엇일까요?`, choices: r.shuffle([`꼭짓점 ${NAMES[j]}`, `꼭짓점 ${NAMES[(i + 1) % n]}`]), a: `꼭짓점 ${NAMES[j]}`, why: { _: `이 꼭짓점은 꼭짓점 ${NAMES[i]}과 변으로 이어져 있어요.` }, exp: `두 꼭짓점을 이은 ${a}이 대각선이에요.` },
        ],
        exp: `${a}은 이웃하지 않는 두 꼭짓점을 이은 대각선이에요.`,
    };
};
const countDiagonals = (r) => {
    const n = r.pick([3, 4, 4, 5, 5, 5]);
    const p = r.pick(n === 3 ? LOOSE[3] : FIGURES[n]);
    const all = diagonals(n);
    const turn = r.pick([0, 90, 180]);
    const first = all.filter(([i]) => i === 0);
    return {
        q: `${WORDS[n]}이에요. 그을 수 있는 대각선은 모두 몇 개일까요?`, a: all.length, unit: '개', pic: shapePic(p, { names: NAMES }, { h: 190, turn }),
        why: {
            ...(n > 3 ? { [2 * all.length]: '같은 대각선을 두 번씩 세었어요. ㄱ에서 ㄷ과 ㄷ에서 ㄱ은 같은 선분이에요.', [all.length + n]: '변까지 세었어요. 대각선만 세어요.' } : { 3: '변의 수예요. 이웃하지 않는 꼭짓점이 있는지 찾아보세요.' }),
            _: '종이에 도형을 그리고, 꼭짓점마다 이웃하지 않는 꼭짓점과 이어 보세요.',
        },
        steps: [
            { q: '꼭짓점 ㄱ에서 그을 수 있는 대각선은 몇 개일까요?', a: first.length, unit: '개', why: { _: '바로 옆의 두 꼭짓점은 빼고 이어 보세요.' }, exp: first.length ? `${first.length}개예요. ${first.map(([i, j]) => segName(i, j)).join(', ')}이에요.` : '다른 두 꼭짓점이 모두 바로 옆에 있어서 0개예요.' },
            n === 3
                ? { q: '삼각형에서 이웃하지 않는 두 꼭짓점이 있나요?', choices: ['있어요', '없어요'], a: '없어요', why: { _: '세 꼭짓점은 모두 변으로 이어져 있어요.' }, exp: '그래서 삼각형에는 대각선이 없어요.' }
                : { q: '모두 그은 그림이에요. 점선은 몇 개일까요?', a: all.length, unit: '개', pic: crossed(p, all, {}, 'help', { turn }), why: { _: '점선을 하나씩 손으로 따라가며 세어 보세요.' }, exp: `${all.length}개예요.` },
        ],
        exp: n === 3 ? '삼각형은 꼭짓점이 모두 이웃해서 대각선이 0개예요.' : `${all.map(([i, j]) => segName(i, j)).join(', ')}, 모두 ${all.length}개예요.`,
    };
};
const lesson3 = {
    warm: [countOf],
    explore: {
        say: '오각형의 꼭짓점 ㄱ에서 다른 꼭짓점으로 선분을 그어 보세요. 변은 빼요.', q: '꼭짓점 ㄱ에서 몇 개 그을 수 있나요?',
        tap: { label: '선분 긋기', n: 2, pic: (k) => crossed(regular(5), [[0, 2], [0, 3]].slice(0, k)) },
        a: 2, unit: '개', why: { 4: '바로 옆의 꼭짓점과 이은 것은 변이에요.', _: '점선으로 그은 선분을 세어 보세요.' }, exp: '바로 옆의 두 꼭짓점을 빼면 2개를 그을 수 있어요.',
    },
    show: [
        { say: '이웃하지 않는 두 꼭짓점을 이은 선분을 대각선이라고 해요.', pic: crossed(LOOSE[5][0], [[0, 2]]) },
        { say: '바로 옆의 꼭짓점을 이으면 변이에요. 변은 대각선이 아니에요.', pic: crossed(LOOSE[5][0], [[0, 1]], {}, 'bold') },
        { say: '사각형에는 대각선이 2개 있어요.', pic: crossed(LOOSE[4][0], diagonals(4)) },
        { say: '꼭짓점마다 차례로 이으면 빠뜨리지 않아요. 같은 선분을 두 번 세지 않아요.', pic: crossed(LOOSE[5][0], diagonals(5)) },
        { say: '삼각형은 꼭짓점이 모두 이웃해요. 그래서 대각선이 없어요.', pic: shapePic(LOOSE[3][1], { names: NAMES }) },
    ],
    make: [whichDiagonal, reach, countDiagonals],
    remember: '이웃하지 않는 두 꼭짓점을 이은 선분이 대각선이에요.',
};

// --- 4. 모양 만들기와 채우기. Corners [along, up] on the triangle grid
const BLOCKS = {
    정삼각형: [[0, 0], [1, 0], [0, 1]], 마름모: [[0, 0], [1, 0], [1, 1], [0, 1]], 사다리꼴: [[0, 0], [2, 0], [1, 1], [0, 1]], 정육각형: [[1, 0], [2, 0], [2, 1], [1, 2], [0, 2], [0, 1]],
};
const WORTH = { 정삼각형: 1, 마름모: 2, 사다리꼴: 3 };
// Shapes to fill, with a full cover by each block that fits: lists of corner lists
const move = (p, [x, y]) => p.map(([i, j]) => [i + x, j + y]);
// A block turned by 60 degrees n times about [0, 0]
const spin = (p, n) => range(n).reduce((q) => q.map(([i, j]) => [-j, i + j]), p);
const lay = (name, list) => list.map(([x, y, n]) => move(spin(BLOCKS[name], n), [x, y]));
const triangles = (cells) => cells.map(([i, j, isUp]) => (isUp ? [[i, j], [i + 1, j], [i, j + 1]] : [[i + 1, j], [i + 1, j + 1], [i, j + 1]]));
const SHAPES = [
    { name: '정육각형', p: BLOCKS.정육각형, n: 6, cells: [[1, 0, 1], [0, 0, 0], [1, 0, 0], [0, 1, 1], [1, 1, 1], [0, 1, 0]], cover: { 마름모: [0, 2, 4].map((n) => move(spin([[0, 0], [1, 0], [0, 1], [-1, 1]], n), [1, 1])), 사다리꼴: lay('사다리꼴', [[0, 1, 0], [2, 1, 3]]) } },
    { name: '큰 정삼각형', p: [[0, 0], [3, 0], [0, 3]], n: 9, cells: range(3).flatMap((j) => range(3 - j).flatMap((i) => [[i, j, 1], ...(i + j < 2 ? [[i, j, 0]] : [])])), cover: { 사다리꼴: lay('사다리꼴', [[0, 0, 0], [3, 0, 2], [0, 3, 4]]) } },
    { name: '평행사변형', p: [[0, 0], [3, 0], [3, 1], [0, 1]], n: 6, cells: range(3).flatMap((i) => [[i, 0, 1], [i, 0, 0]]), cover: { 마름모: lay('마름모', [[0, 0, 0], [1, 0, 0], [2, 0, 0]]), 사다리꼴: lay('사다리꼴', [[0, 0, 0], [3, 1, 3]]) } },
    { name: '긴 사다리꼴', p: [[0, 0], [4, 0], [2, 2], [0, 2]], n: 12, cells: range(2).flatMap((j) => range(4 - j).flatMap((i) => [[i, j, 1], ...(i < 3 - j ? [[i, j, 0]] : [])])), cover: { 사다리꼴: lay('사다리꼴', [[1, 0, 0], [0, 2, 4], [2, 2, 3], [4, 0, 2]]) } },
];
const boundsOf = (p) => { const g = triGrid(1, 0, 0); const q = p.map(g); const [xs, ys] = [q.map((v) => v[0]), q.map((v) => v[1])]; return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const FILLS = { 정삼각형: 'a', 마름모: 'b', 사다리꼴: 'c' };
const blockPic = (shape, { pieces = [], fill = 'white', sample } = {}) => {
    const [x0, y0, x1, y1] = boundsOf(shape.p);
    const s = Math.min(sample ? 42 : 60, 190 / (x1 - x0), 140 / (y1 - y0));
    const g = triGrid(s, (sample ? 104 : 160) - ((x0 + x1) / 2) * s, 84 - ((y0 + y1) / 2) * s);
    const small = triGrid(s, 226, 100);
    return pic(320, 168, [poly(shape.p.map(g), fill, 'bold'), ...pieces.map((one) => poly(one.map(g), sample ? FILLS[sample] : 'a')), ...(sample ? [poly(BLOCKS[sample].map(small), FILLS[sample]), text(260, 122, `${sample} 조각`, { size: 13 })] : [])]);
};
const fillCount = (r) => {
    const shape = r.pick(SHAPES);
    const block = r.pick(['정삼각형', ...Object.keys(shape.cover)]);
    const isAll = block === '정삼각형';
    const all = isAll ? triangles(shape.cells) : shape.cover[block];
    const a = all.length;
    const half = all.slice(0, Math.max(1, Math.floor(a / 3)));
    return {
        q: `${block} 조각만으로 왼쪽 모양을 빈틈없이 채워요. 조각은 모두 몇 개 필요할까요?`, a, unit: '개', pic: blockPic(shape, { sample: block, pieces: half }),
        why: {
            ...(a - half.length !== a ? { [a - half.length]: '더 놓아야 하는 수예요. 이미 놓은 조각도 함께 세어요.' } : {}), ...(isAll ? {} : { [shape.n]: `가장 작은 정삼각형으로 센 수예요. ${block} 조각으로 세어요.` }),
            _: '놓인 조각의 크기를 보고, 남은 자리에 겹치지 않게 놓아 보세요.',
        },
        steps: [
            { q: '이미 놓은 조각은 몇 개일까요?', a: half.length, unit: '개', why: { _: '왼쪽 모양 안에 색칠된 조각만 세어요.' }, exp: `${half.length}개예요. 남은 자리를 더 채워요.` },
            { q: '모두 채운 그림이에요. 조각은 모두 몇 개일까요?', a, unit: '개', pic: blockPic(shape, { sample: block, pieces: all }), why: { _: '한 조각씩 차례로 세어 보세요. 오른쪽 조각은 빼요.' }, exp: `${a}개예요.` },
        ],
        exp: `${block} 조각 ${a}개로 빈틈없이 채울 수 있어요.`,
    };
};
const swap = (r) => {
    const big = r.pick(['마름모', '사다리꼴', '정육각형']);
    const worth = { ...WORTH, 정육각형: 6 }[big];
    const k = r.int(2, big === '정육각형' ? 4 : 7);
    const a = worth * k;
    const cells = { 마름모: [[0, 0, 1], [0, 0, 0]], 사다리꼴: [[0, 0, 1], [0, 0, 0], [1, 0, 1]], 정육각형: SHAPES[0].cells }[big];
    return {
        q: `${big} 조각 1개는 정삼각형 조각 ${worth}개로 채워져요. ${big} 조각 ${k}개를 채우려면 정삼각형 조각이 몇 개 필요할까요?`, a, unit: '개',
        pic: blockPic({ p: BLOCKS[big] }, { pieces: triangles(cells) }),
        why: { [worth]: `${big} 조각 1개를 채우는 수예요. ${k}개를 채워야 해요.`, [worth + k]: `더하지 않아요. ${worth}개씩 ${k}번이에요.`, [k]: `${big} 조각의 수예요. 정삼각형 조각의 수를 구해요.`, _: `정삼각형 조각이 ${worth}개씩 ${k}번 필요해요.` },
        steps: [
            { q: `그림에서 ${big} 조각 1개에는 정삼각형 조각이 몇 개 들어가나요?`, a: worth, unit: '개', why: { _: '그림의 작은 세모를 하나씩 세어 보세요.' }, exp: `${worth}개예요.` },
            { q: `${worth}개씩 ${k}번이면 몇 개일까요?`, eq: `${worth} × ${k} = □`, a, unit: '개', why: { _: `${worth}씩 ${k}번 뛰어 세어 보세요.` }, exp: `${a}개예요.` },
        ],
        exp: `${worth} × ${k} = ${a}이에요.`,
    };
};
// Copies around one point: they fill the floor when no gap is left
const around = (n, k, size = 58) => {
    const each = 180 - 360 / n;
    const c = [160, 92];
    const s = n === 3 ? size : n === 4 ? size * 0.95 : n === 8 ? size * 0.52 : size * 0.72;
    return range(k).map((i) => {
        let deg = 90 + i * each;
        const p = [c];
        range(n - 1).forEach(() => { const [x, y] = p.at(-1); p.push([x + s * Math.cos((deg * Math.PI) / 180), y - s * Math.sin((deg * Math.PI) / 180)]); deg += 360 / n; });
        return p;
    });
};
const tilePic = (n, k) => pic(320, 190, [...around(n, k).map((p) => poly(p, 'soft')), circle(160, 92, 4, 'dark')]);
const FLOOR = { 3: 6, 4: 4, 6: 3 };
const canFill = (r) => {
    const good = r.pick([3, 4, 6]);
    const bad = r.pick([5, 8]);
    const isAskBad = r.bool();
    const n = isAskBad ? bad : good;
    const others = isAskBad ? r.pickN([3, 4, 6], 2) : [5, 8];
    const labels = r.shuffle([n, ...others]);
    return {
        q: `한 가지 정다각형만으로 바닥을 빈틈없이 채우려고 해요. 채울 수 ${isAskBad ? '없는' : '있는'} 것은 무엇일까요?`, choices: labels.map((k) => REG[k]), a: REG[n],
        why: (answer) => { const k = labels.find((one) => REG[one] === answer); return FLOOR[k] ? `${REG[k]}은 한 점에 ${FLOOR[k]}개를 모으면 빈틈이 없어요.` : `${REG[k]}은 한 점에 모으면 빈틈이 생기거나 겹쳐요.`; },
        steps: [
            { q: `${REG[bad]}을 한 점에 모은 그림이에요. 바닥을 채울 수 있을까요?`, choices: ['채울 수 있어요', '틈이 남아요'], a: '틈이 남아요', pic: tilePic(bad, bad === 5 ? 3 : 2), why: { _: '점의 둘레를 살펴보세요. 한 장을 더 넣을 수 있는 자리일까요?' }, exp: `틈이 남지만 ${REG[bad]} 한 장을 더 넣기에는 좁아요.` },
            { q: `${REG[isAskBad ? others[0] : good]}을 한 점에 모은 그림이에요. 빈틈이 있나요?`, choices: ['있어요', '없어요'], a: '없어요', pic: tilePic(isAskBad ? others[0] : good, FLOOR[isAskBad ? others[0] : good]), why: { _: '가운데 점의 둘레를 한 바퀴 살펴보세요.' }, exp: '빈틈이 없어서 바닥을 채울 수 있어요.' },
        ],
        exp: isAskBad ? `${REG[n]}은 한 점에 모으면 빈틈이 남아요. 한 각이 ${ANGLES[n]}°라서 딱 맞지 않아요.` : `${REG[n]}은 한 점에 ${FLOOR[n]}개를 모으면 빈틈이 없어요.`,
    };
};
const HEX = SHAPES[0];
// New shapes from equal pieces: [piece, corners, pieces, name, wrong names]. A wrong name never fits the shape as well.
const row = (n) => range(n).map((i) => [Math.floor(i / 2), 0, i % 2 ? 0 : 1]);
const BUILT = [
    ['정삼각형', BLOCKS.마름모, triangles(row(2)), '마름모', ['정삼각형', '정육각형']],
    ['정삼각형', BLOCKS.사다리꼴, triangles(row(3)), '사다리꼴', ['마름모', '정육각형']],
    ['정삼각형', [[0, 0], [2, 0], [2, 1], [0, 1]], triangles(row(4)), '평행사변형', ['마름모', '정삼각형']],
    ['정삼각형', [[0, 0], [2, 0], [0, 2]], triangles([[0, 0, 1], [0, 0, 0], [1, 0, 1], [0, 1, 1]]), '정삼각형', ['마름모', '사다리꼴']],
    ['정삼각형', [[0, 0], [3, 0], [2, 1], [0, 1]], triangles(row(5)), '사다리꼴', ['평행사변형', '정육각형']],
    ['마름모', [[0, 0], [2, 0], [2, 1], [0, 1]], lay('마름모', [[0, 0, 0], [1, 0, 0]]), '평행사변형', ['마름모', '정육각형']],
    ['마름모', HEX.p, HEX.cover.마름모, '정육각형', ['평행사변형', '정삼각형']],
    ['사다리꼴', HEX.p, HEX.cover.사다리꼴, '정육각형', ['평행사변형', '사다리꼴']],
    ['사다리꼴', SHAPES[2].p, SHAPES[2].cover.사다리꼴, '평행사변형', ['마름모', '정육각형']],
    ['사다리꼴', SHAPES[1].p, SHAPES[1].cover.사다리꼴, '정삼각형', ['사다리꼴', '정육각형']],
];
const CLUES = {
    정삼각형: '세 변의 길이가 모두 같은 삼각형', 마름모: '네 변의 길이가 모두 같은 사각형', 평행사변형: '마주 보는 두 쌍의 변이 서로 평행한 사각형',
    사다리꼴: '평행한 변이 한 쌍 있는 사각형', 정육각형: '변 6개의 길이와 각 6개의 크기가 모두 같은 도형',
};
const buildShape = (r) => {
    const [piece, p, pieces, a, others] = r.pick(BUILT);
    return {
        q: `${piece} 조각 ${pieces.length}개를 변끼리 맞붙였어요. 어떤 도형이 되었을까요?`, choices: r.shuffle([a, ...others]), a, pic: blockPic({ p }, { pieces }),
        why: { _: '안쪽 선은 빼고 바깥쪽 변만 보세요. 변의 수와 길이를 살펴봐요.' },
        steps: [
            { q: '만든 도형의 바깥쪽 변은 몇 개일까요?', a: p.length, unit: '개', pic: blockPic({ p }, { fill: 'soft' }), why: { _: '꼭짓점에서 꼭짓점까지 반듯한 선 하나가 한 변이에요.' }, exp: `변이 ${p.length}개예요.` },
            { q: '만든 도형을 바르게 설명한 것은 무엇일까요?', choices: r.shuffle([CLUES[a], CLUES[others[0]]]), a: CLUES[a], pic: blockPic({ p }, { fill: 'soft' }), why: { _: '변의 수를 세고, 변의 길이를 견주어 보세요.' }, exp: `이런 도형을 ${a}이라고 해요.` },
        ],
        exp: `${CLUES[a]}이니까 ${a}이에요.`,
    };
};
const lesson4 = {
    warm: [nameRegular],
    explore: {
        say: '정삼각형 조각을 하나씩 놓아 정육각형을 채워 보세요.', q: '정삼각형 조각이 모두 몇 개 필요한가요?',
        tap: { label: '조각 놓기', n: 6, pic: (k) => blockPic(HEX, { pieces: triangles(HEX.cells).slice(0, k) }) },
        a: 6, unit: '개', why: { 5: '아직 한 자리가 비어 있어요.', _: '빈틈이 없을 때까지 놓고 세어 보세요.' }, exp: '정삼각형 조각 6개로 정육각형을 채울 수 있어요.',
    },
    show: [
        { say: '조각을 변끼리 맞붙이면 새로운 모양이 돼요. 정삼각형 3개로 사다리꼴을 만들었어요.', pic: blockPic({ p: BLOCKS.사다리꼴 }, { pieces: triangles(row(3)) }) },
        { say: '모양을 채울 때는 조각을 서로 겹치지 않게, 빈틈없이 놓아요.', pic: blockPic(HEX, { pieces: triangles(HEX.cells) }) },
        { say: '같은 정육각형을 사다리꼴 조각 2개로도 채울 수 있어요.', pic: blockPic(HEX, { sample: '사다리꼴', pieces: HEX.cover.사다리꼴 }) },
        { say: '마름모 조각으로는 3개가 필요해요. 채우는 방법은 여러 가지예요.', pic: blockPic(HEX, { sample: '마름모', pieces: HEX.cover.마름모 }) },
        { say: '정육각형은 한 점에 3개를 모으면 빈틈이 없어요. 바닥을 채울 수 있어요.', pic: tilePic(6, 3) },
        { say: '정오각형은 한 점에 모으면 틈이 남아요. 바닥을 채울 수 없어요.', pic: tilePic(5, 3) },
    ],
    make: [buildShape, fillCount, swap, canFill],
    remember: '조각을 변끼리 맞붙여 모양을 만들어요. 채울 때는 조각이 겹치지 않고 빈틈이 없어야 해요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
