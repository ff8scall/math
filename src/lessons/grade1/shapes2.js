import { can, card, circle, curve, ellipse, LABELS, line, path, pic, poly, range, rect, text, withParticle } from '../kit.js';

const NAMES = ['네모', '세모', '동그라미'];
const CLUES = ['뾰족한 곳이 4군데예요.', '뾰족한 곳이 3군데예요.', '뾰족한 곳이 없고 둥글어요.'];
const CORNERS = [4, 3, 0];

// A shape inside a box of 100 x 100, turned by some degrees
const FORMS = [
    [[[22, 22], [78, 22], [78, 78], [22, 78]], [[12, 32], [88, 32], [88, 68], [12, 68]], [[34, 12], [66, 12], [66, 88], [34, 88]]],
    [[[50, 14], [86, 80], [14, 80]], [[24, 16], [84, 80], [24, 80]], [[50, 10], [72, 86], [28, 86]]],
];
const corners = (kind, form, deg = 0) => FORMS[kind][form].map(([x, y]) => {
    const a = deg * Math.PI / 180;
    return [50 + (x - 50) * Math.cos(a) - (y - 50) * Math.sin(a), 50 + (x - 50) * Math.sin(a) + (y - 50) * Math.cos(a)];
});
const move = (points, x, y, k) => points.map(([a, b]) => [x + a * k, y + b * k]);
const COLOURS = ['a', 'b', 'c'];
// spec: [kind, form, deg, colour]
const drawForm = ([kind, form, deg, fill], x = 0, y = 0, k = 1) => (kind === 2 ? circle(x + 50 * k, y + 50 * k, [40, 32, 24][form] * k, fill) : poly(move(corners(kind, form, deg), x, y, k), fill));
const rowOfForms = (specs, marked = []) => {
    const cell = Math.min(80, 330 / specs.length);
    const left = (330 - cell * specs.length) / 2;
    return pic(330, cell + 26, specs.flatMap((spec, i) => [drawForm(spec, left + i * cell, 2, cell / 100), text(left + (i + 0.5) * cell, cell + 14, LABELS[i], { size: 15, bold: marked.includes(i) })]));
};

// --- 1. 네모, 세모, 동그라미 찾기
// Things of every day, drawn in 100 x 100
const OBJECTS = [
    ['공책', 0, () => [rect(22, 12, 56, 76, 'b'), line(32, 12, 32, 88), line(42, 32, 70, 32, 'thin'), line(42, 46, 70, 46, 'thin')]],
    ['문', 0, () => [rect(28, 8, 44, 84, 'a'), circle(64, 52, 3, 'dark')]],
    ['액자', 0, () => [rect(10, 20, 80, 60, 'a'), rect(20, 30, 60, 40, 'white'), text(50, 51, '🌻', { size: 24 })]],
    ['칠판', 0, () => [rect(8, 24, 84, 52, 'b'), text(50, 50, '1 + 2', { size: 18 })]],
    ['안내판', 1, () => [poly([[50, 12], [90, 82], [10, 82]], 'a'), text(50, 62, '!', { size: 30, bold: true })]],
    ['깃발', 1, () => [line(16, 6, 16, 96, 'bold'), poly([[16, 10], [88, 36], [16, 62]], 'c')]],
    ['수박 조각', 1, () => [poly([[50, 88], [12, 20], [88, 20]], 'c'), circle(42, 38, 2, 'dark'), circle(58, 38, 2, 'dark'), circle(50, 56, 2, 'dark')]],
    ['접시', 2, () => [circle(50, 50, 40, 'white'), circle(50, 50, 26, 'none', 'thin')]],
    ['단추', 2, () => [circle(50, 50, 36, 'c'), circle(40, 50, 4, 'white'), circle(60, 50, 4, 'white')]],
    ['동전', 2, () => [circle(50, 50, 38, 'a'), text(50, 51, '100', { size: 22, bold: true })]],
];
const objectPic = (draw) => pic(120, 104, draw().map((item) => shift(item, 10, 2)), { px: 170 });
const shift = (item, dx, dy) => (item.t === 'line' ? { ...item, x1: item.x1 + dx, x2: item.x2 + dx, y1: item.y1 + dy, y2: item.y2 + dy } : item.t === 'poly' ? { ...item, p: item.p.map(([x, y]) => [x + dx, y + dy]) } : { ...item, x: item.x + dx, y: item.y + dy });
const shapeOf = (r) => {
    const [name, kind, draw] = r.pick(OBJECTS);
    const answer = NAMES[kind];
    return {
        q: `${withParticle(name, '은')} 어떤 모양일까요?`, pic: objectPic(draw), choices: r.shuffle(NAMES), a: answer,
        why: Object.fromEntries(NAMES.map((one, i) => [one, i === 2 ? '동그라미는 뾰족한 곳이 없어요. 가장자리를 다시 따라가 보세요.' : `${one}는 뾰족한 곳이 ${CORNERS[i]}군데예요. 바깥쪽을 다시 세어 보세요.`])),
        steps: [
            { q: '뾰족한 곳은 몇 군데일까요?', a: CORNERS[kind], unit: '군데', why: { _: kind === 2 ? '둥글기만 하면 0이에요.' : '바깥쪽의 뾰족한 곳을 하나씩 짚어 보세요.' }, exp: CLUES[kind] },
            { q: `${CLUES[kind].replace('예요.', '인').replace('둥글어요.', '둥근')} 모양은 무엇일까요?`, pic: rowOfForms(range(3).map((k) => [k, 0, 0, COLOURS[k]])), choices: NAMES, a: answer, why: { _: '가는 네모, 나는 세모, 다는 동그라미예요.' }, exp: `${answer}예요.` },
        ],
        exp: `${CLUES[kind]} 그래서 ${answer}예요.`,
    };
};
const pickShapes = (r) => {
    const kind = r.int(0, 2);
    const name = NAMES[kind];
    const spec = (k) => [k, r.int(0, 2), r.pick(k === 1 ? [0, 25, 180, 335] : [0, 25, 45, 335]), r.pick(COLOURS)];
    const count = r.int(2, 3);
    const other = [0, 1, 2].filter((k) => k !== kind);
    const specs = r.until(() => r.shuffle([...range(count).map(() => spec(kind)), ...range(6 - count).map((i) => spec(other[i % 2]))]), (list) => new Set(list.map((s) => (s[0] === 2 ? s.slice(0, 2) : s.slice(0, 3)).join())).size >= 5);
    const right = specs.flatMap((s, i) => (s[0] === kind ? [LABELS[i]] : []));
    return {
        q: `${name}를 모두 고르세요.`, input: 'pick', choices: specs.map((s, i) => card(LABELS[i], 100, 100, [drawForm(s)])), a: right,
        why: (said) => {
            const bad = said.split(',').find((label) => LABELS.indexOf(label) < specs.length && LABELS.includes(label) && !right.includes(label));
            if (!bad) return `${name}가 더 있어요. 크기나 방향이 달라도 ${name}예요.`;
            return `${withParticle(bad, '을')} 다시 보세요. ${CLUES[specs[LABELS.indexOf(bad)][0]]}`;
        },
        steps: [
            { q: `${name}는 뾰족한 곳이 몇 군데일까요?`, pic: pic(120, 104, [drawForm([kind, 0, 0, 'a'], 10, 2)], { px: 170 }), a: CORNERS[kind], unit: '군데', why: { _: kind === 2 ? '뾰족한 곳이 없으면 0이에요.' : '뾰족한 곳을 하나씩 짚으며 세어 보세요.' }, exp: CLUES[kind] },
            { q: `그림에 ${name}는 몇 개 있을까요?`, pic: rowOfForms(specs), a: count, unit: '개', why: { _: '가부터 하나씩 살펴보세요. 돌아가 있어도 같은 모양이에요.' }, exp: `${right.join(', ')} 모두 ${count}개예요.` },
        ],
        exp: `${CLUES[kind]} 크기나 방향이 달라도 ${name}예요.`,
    };
};
const objectCard = (label, at) => card(label, 100, 100, OBJECTS[at][2]());
const lesson1 = {
    warm: [{ q: '어느 쪽으로도 잘 굴러가는 것은 무엇일까요?', choices: ['⚽ 축구공', '📦 상자'], a: '⚽ 축구공', why: { '📦 상자': '상자는 뾰족한 곳이 있어서 잘 구르지 않아요.' }, exp: '공은 둥글어서 잘 굴러가요.' }],
    explore: {
        say: '물건의 바깥쪽 모양을 살펴보세요.', q: '접시처럼 둥근 것을 모두 고르세요.', input: 'pick', choices: [objectCard('가', 0), objectCard('나', 8), objectCard('다', 4), objectCard('라', 9)], a: ['나', '라'],
        why: (said) => (/가|다/.test(said) ? '뾰족한 곳이 있는 것은 접시와 달라요. 다시 보세요.' : '둥근 것이 하나 더 있어요. 찾아보세요.'), exp: '단추와 동전은 접시처럼 둥글어요.',
    },
    show: [
        { say: '공책, 문, 액자는 네모예요.', pic: pic(330, 104, [0, 1, 2].flatMap((at, i) => OBJECTS[at][2]().map((item) => shift(item, 5 + i * 110, 2)))), eq: '네모: 뾰족한 곳 4군데' },
        { say: '안내판, 깃발, 수박 조각은 세모예요.', pic: pic(330, 104, [4, 5, 6].flatMap((at, i) => OBJECTS[at][2]().map((item) => shift(item, 5 + i * 110, 2)))), eq: '세모: 뾰족한 곳 3군데' },
        { say: '접시, 단추, 동전은 동그라미예요.', pic: pic(330, 104, [7, 8, 9].flatMap((at, i) => OBJECTS[at][2]().map((item) => shift(item, 5 + i * 110, 2)))), eq: '동그라미: 뾰족한 곳 없음' },
        { say: '돌려도, 커져도, 길쭉해도 모두 세모예요.', pic: pic(330, 104, [drawForm([1, 0, 180, 'b'], 5, 2), drawForm([1, 1, 25, 'b'], 115, 2), drawForm([1, 2, 0, 'b'], 225, 2)]), eq: '모두 세모' },
    ],
    make: [shapeOf, pickShapes],
    types: ['g1-find-flat:1', 'g1-find-flat:2'],
    remember: '돌려 놓아도, 크기가 달라도 같은 모양이에요.',
};

// --- 2. 모양의 특징과 본뜨기
const big = (kind, marks = 0) => {
    const points = kind === 2 ? [] : corners(kind, 0);
    return pic(120, 112, [drawForm([kind, 0, 0, 'white'], 10, 6), points.slice(0, marks).map(([x, y], i) => [circle(x + 10, y + 6, 9, 'a'), text(x + 10, y + 6.5, i + 1, { size: 12, bold: true })])], { px: 210 });
};
// An open one, one with bent sides and a flat oval: not the shapes they look like
const notShapes = pic(330, 100, [
    path([[39, 36], [55, 14], [91, 80], [19, 80], [31, 56]]),
    curve('M165,14 Q165,55 201,80 Q165,68 129,80 Q165,55 165,14 Z', 'white'),
    ellipse(275, 50, 42, 24, 'white'),
]);
const RIDDLES = [
    ['뾰족한 곳이 4군데예요', '곧은 선이 4개예요', '공책과 문에서 볼 수 있어요'],
    ['뾰족한 곳이 3군데예요', '곧은 선이 3개예요', '네모보다 뾰족한 곳이 하나 적어요'],
    ['뾰족한 곳이 없어요', '곧은 선이 없어요', '모든 곳이 둥글어요'],
];
const riddle = (r) => {
    const kind = r.int(0, 2);
    const clue = r.pick(RIDDLES[kind]);
    const specs = r.shuffle([0, 1, 2]).map((k) => [k, r.int(0, 2), 0, 'white']);
    const label = LABELS[specs.findIndex(([k]) => k === kind)];
    return {
        q: `${clue}. 어떤 모양일까요?`, choices: specs.map((s, i) => card(LABELS[i], 100, 100, [drawForm(s)])), a: label,
        why: Object.fromEntries(specs.map(([k], i) => [LABELS[i], `${withParticle(LABELS[i], '은')} ${withParticle(NAMES[k], '이에요')}. ${CLUES[k]}`])),
        steps: [
            ...specs.map((s, i) => ({
                q: `${withParticle(LABELS[i], '은')} 뾰족한 곳이 몇 군데일까요?`, pic: rowOfForms(specs, [i]), a: CORNERS[s[0]], unit: '군데', why: { _: s[0] === 2 ? '둥글기만 하면 0이에요.' : '뾰족한 곳을 하나씩 짚어 보세요.' },
                exp: `${withParticle(LABELS[i], '은')} ${NAMES[s[0]]}예요. ${CLUES[s[0]]}`,
            })),
            { q: `${clue}. 누구일까요?`, pic: rowOfForms(specs), choices: LABELS.slice(0, 3), a: label, why: { _: '앞에서 센 수를 다시 보세요.' }, exp: `${label}, ${NAMES[kind]}예요.` },
        ],
        exp: `${NAMES[kind]}는 ${CLUES[kind]}`,
    };
};
// A thing standing on paper: [name, kind of its bottom, drawing in w x h, clue]
const STAND = [
    ['상자', 0, (w, h) => [rect(80 - w / 2, 110 - h, w, h, 'white'), poly([[80 - w / 2, 110 - h], [98 - w / 2, 96 - h], [98 + w / 2, 96 - h], [80 + w / 2, 110 - h]], 'white'), poly([[80 + w / 2, 110], [98 + w / 2, 96], [98 + w / 2, 96 - h], [80 + w / 2, 110 - h]], 'white')], '상자는 옆도 아래도 모두 네모예요.'],
    ['통조림', 2, (w, h) => can(80 - w / 2, 110 - h, w, h), '통조림의 위와 아래는 둥글어요.'],
    ['세모 기둥', 1, (w, h) => { const [l, s, b] = [80 - w / 2, 80 + w / 2, 80 + w * 0.12]; return [poly([[l, 104 - h], [s, 98 - h], [b, 112 - h]], 'soft'), poly([[l, 104 - h], [b, 112 - h], [b, 112], [l, 104]], 'white'), poly([[s, 98 - h], [b, 112 - h], [b, 112], [s, 98]], 'white')]; }, '세모 기둥의 위와 아래는 세모예요.'],
];
const printPic = (at, w, h, isDone) => pic(330, 124, [STAND[at][2](w, h), text(190, 70, '→', { size: 24 }), rect(216, 14, 104, 96, 'white', 'thin'), isDone ? drawForm([STAND[at][1], 0, 0, 'none'], 223, 17, 0.9) : text(268, 63, '?', { size: 26, bold: true })]);
const print = (r) => {
    const at = r.int(0, 2);
    const [name, kind, , clue] = STAND[at];
    const [w, h] = [r.pick([60, 70, 80]), r.pick([40, 56, 70])];
    const answer = NAMES[kind];
    return {
        q: `${withParticle(name, '을')} 세워 놓고 아래쪽을 따라 그렸어요. 어떤 모양이 나올까요?`, pic: printPic(at, w, h), choices: r.shuffle(NAMES), a: answer,
        why: { _: '종이에 닿는 아래쪽을 보세요. 위쪽 모양과 똑같아요.' },
        steps: [
            { q: '위에서 내려다보면 뾰족한 곳이 몇 군데일까요?', pic: pic(330, 124, [STAND[at][2](w, h), text(190, 70, '→', { size: 24 }), drawForm([kind, 0, 0, 'soft'], 223, 17, 0.9)]), a: CORNERS[kind], unit: '군데', why: { _: kind === 2 ? '둥글기만 하면 0이에요.' : '오른쪽 그림에서 하나씩 짚어 보세요.' }, exp: CLUES[kind] },
            { q: '그 모양의 이름은 무엇일까요?', pic: printPic(at, w, h, true), choices: NAMES, a: answer, why: { _: '뾰족한 곳의 수를 다시 생각해 보세요.' }, exp: `${answer}가 나와요.` },
        ],
        exp: `${clue} 그래서 ${answer}가 나와요.`,
    };
};
const lesson2 = {
    warm: [shapeOf],
    explore: {
        say: '모양에서 뾰족한 곳을 찾아보세요.', q: '뾰족한 곳은 모두 몇 군데일까요?', tap: { label: '뾰족한 곳 찾기', n: 3, pic: (k) => big(1, k) }, a: 3, unit: '군데',
        why: { _: '노란 동그라미의 수를 세어 보세요.' }, exp: '세모는 뾰족한 곳이 3군데예요.',
    },
    show: [
        { say: '세모는 곧은 선이 3개, 뾰족한 곳이 3군데예요.', pic: big(1, 3), eq: '세모   3군데' },
        { say: '네모는 곧은 선이 4개, 뾰족한 곳이 4군데예요.', pic: big(0, 4), eq: '네모   4군데' },
        { say: '동그라미는 둥글어요. 뾰족한 곳이 없어요.', pic: big(2), eq: '동그라미   0군데' },
        { say: '선이 끊어지거나 굽으면 세모가 아니에요. 눌린 모양도 동그라미가 아니에요.', pic: notShapes, eq: '세모도 동그라미도 아니에요' },
        { say: '상자를 종이에 대고 따라 그리면 네모예요.', pic: printPic(0, 70, 56, true) },
        { say: '통조림을 세워 놓고 그리면 동그라미예요.', pic: printPic(1, 70, 56, true) },
        { say: '세모 기둥을 세워 놓고 그리면 세모예요.', pic: printPic(2, 80, 56, true) },
    ],
    make: [riddle, print],
    types: ['g1-print-shape:1', 'g1-find-flat:3'],
    remember: '뾰족한 곳이 네모는 4군데, 세모는 3군데예요.',
};

// --- 3. 꾸민 그림에서 세기
// [kind, x, y, w, h]. The first ones are always there.
const BUILT = [
    ['로봇', 5, [[0, 85, 34, 70, 46], [0, 70, 84, 100, 62], [2, 95, 45, 20, 20], [2, 125, 45, 20, 20], [1, 104, 6, 32, 26], [0, 34, 88, 32, 18], [0, 174, 88, 32, 18], [1, 80, 148, 32, 28], [1, 128, 148, 32, 28], [2, 112, 104, 18, 18], [2, 12, 86, 20, 20], [2, 208, 86, 20, 20]]],
    ['로켓', 4, [[1, 85, 4, 70, 46], [0, 85, 52, 70, 90], [2, 106, 62, 28, 28], [1, 48, 104, 34, 38], [1, 158, 104, 34, 38], [0, 108, 104, 24, 24], [1, 90, 146, 26, 30], [1, 124, 146, 26, 30], [2, 20, 20, 24, 24], [2, 200, 30, 20, 20], [2, 24, 62, 20, 20], [0, 196, 76, 22, 22]]],
    ['기차', 5, [[0, 12, 60, 96, 74], [0, 124, 84, 100, 50], [2, 24, 138, 34, 34], [2, 68, 138, 34, 34], [1, 18, 24, 84, 34], [2, 134, 138, 34, 34], [2, 180, 138, 34, 34], [0, 26, 72, 28, 28], [0, 66, 72, 28, 28], [1, 136, 54, 34, 28], [1, 180, 54, 34, 28], [2, 196, 14, 24, 24]]],
];
const drawPiece = ([kind, x, y, w, h], fill) => (kind === 0 ? rect(x, y, w, h, fill) : kind === 1 ? poly([[x + w / 2, y], [x + w, y + h], [x, y + h]], fill) : ellipse(x + w / 2, y + h / 2, w / 2, h / 2, fill));
// only: the kind that stands out, with numbers on it
const builtPic = (list, only) => {
    let n = 0;
    return pic(240, 180, list.flatMap((piece, i) => {
        const isOut = only === undefined || piece[0] === only;
        if (only === undefined || !isOut) return [drawPiece(piece, isOut ? ['a', 'b', 'c', 'd'][i % 4] : 'white')];
        n++;
        // A big one carries its number in a corner that nothing covers
        const [kind, x, y, w, h] = piece;
        const isBig = h > 45 && kind === 0;
        return [drawPiece(piece, 'a'), text(isBig ? x + 8 : x + w / 2, isBig ? y + h - 9 : y + h * (kind === 1 ? 0.66 : 0.52), n, { size: 12, bold: true })];
    }), { px: 320 });
};
const pickBuilt = (r, isAllowed = () => true) => {
    const [name, fixed, all] = r.pick(BUILT);
    const list = r.until(() => all.filter((_, i) => i < fixed || r.int(1, 3) > 1), (l) => isAllowed(tally(l)));
    return { name, list, counts: tally(list) };
};
const tally = (list) => [0, 1, 2].map((k) => list.filter(([kind]) => kind === k).length);
const countOne = (r) => {
    const { name, list, counts } = pickBuilt(r, (c) => c.every((n) => n > 0));
    const kind = r.int(0, 2);
    const n = counts[kind];
    const [x, y] = [0, 1, 2].filter((k) => k !== kind);
    return {
        q: `${name} 그림에 ${NAMES[kind]}는 몇 개 있을까요?`, pic: builtPic(list), a: n, unit: '개',
        why: {
            [list.length]: `모든 모양을 세었어요. ${NAMES[kind]}만 세어 보세요.`,
            [counts[x]]: `${NAMES[x]}의 수예요. ${NAMES[kind]}를 세어 보세요.`, [counts[y]]: `${NAMES[y]}의 수예요. ${NAMES[kind]}를 세어 보세요.`,
            [n - 1]: '하나를 빠뜨렸어요. 큰 모양과 작은 모양을 모두 세어요.', [n + 1]: '하나를 더 세었어요. 손가락으로 짚으며 세어 보세요.',
            _: '위에서부터 하나씩 짚으며 세어 보세요.',
        },
        steps: [
            { q: `${NAMES[kind]}는 어떤 모양일까요?`, choices: r.shuffle(CLUES), a: CLUES[kind], why: { _: '뾰족한 곳의 수를 떠올려 보세요.' }, exp: CLUES[kind] },
            { q: `${NAMES[kind]}만 칠했어요. 모두 몇 개일까요?`, pic: builtPic(list, kind), a: n, unit: '개', why: { _: '마지막 번호가 모두의 수예요.' }, exp: `${NAMES[kind]}는 ${n}개예요.` },
        ],
        exp: `${NAMES[kind]}는 ${n}개 있어요.`,
    };
};
const most = (r) => {
    const { list, counts } = pickBuilt(r, (c) => { const s = [...c].sort((a, b) => b - a); return s[2] > 0 && s[0] > s[1]; });
    const best = counts.indexOf(Math.max(...counts));
    return {
        q: '가장 많은 모양은 무엇일까요?', pic: builtPic(list), choices: r.shuffle(NAMES), a: NAMES[best],
        why: Object.fromEntries(NAMES.map((name, i) => [name, `${name}는 ${counts[i]}개예요. 더 많은 모양이 있어요.`])),
        steps: [
            ...range(3).map((k) => ({ q: `${NAMES[k]}는 몇 개일까요?`, pic: builtPic(list, k), a: counts[k], unit: '개', why: { _: '마지막 번호가 모두의 수예요.' }, exp: `${NAMES[k]}는 ${counts[k]}개예요.` })),
            { q: '어느 모양이 가장 많을까요?', eq: NAMES.map((name, i) => `${name} ${counts[i]}`).join('   '), choices: NAMES, a: NAMES[best], why: { _: '세 수 중에서 가장 큰 수를 찾아요.' }, exp: `${NAMES[best]}가 ${counts[best]}개로 가장 많아요.` },
        ],
        exp: `${NAMES[best]}가 ${counts[best]}개로 가장 많아요.`,
    };
};
const HOUSE = [[0, 66, 80, 108, 92], [1, 52, 20, 136, 58], [0, 80, 96, 30, 30], [0, 128, 110, 32, 62], [2, 14, 14, 34, 34], [2, 196, 120, 34, 34]];
const lesson3 = {
    warm: [riddle],
    explore: {
        say: '모양을 하나씩 놓아 집을 만들어요.', q: '네모는 모두 몇 개일까요?', tap: { label: '모양 하나 놓기', n: 6, pic: (k) => builtPic(HOUSE.slice(0, k)) }, a: 3, unit: '개',
        why: { 6: '모든 모양을 세었어요. 네모만 세어 보세요.', 2: '네모가 하나 더 있어요. 큰 것과 작은 것을 모두 세어요.', 1: '큰 네모 안에도 네모가 있어요.', _: '뾰족한 곳이 4군데인 것만 세어 보세요.' }, exp: '벽, 창문, 문이 네모예요.',
    },
    show: [
        { say: '집에 네모, 세모, 동그라미가 있어요.', pic: builtPic(HOUSE) },
        { say: '한 가지씩 세어요. 네모부터 번호를 붙여요.', pic: builtPic(HOUSE, 0), eq: '네모 3개' },
        { say: '이번에는 세모만 세어요.', pic: builtPic(HOUSE, 1), eq: '세모 1개' },
        { say: '동그라미도 세어요. 네모가 가장 많아요.', pic: builtPic(HOUSE, 2), eq: '동그라미 2개' },
        { say: '모양을 다르게 놓으면 기차도 돼요. 종이에 나만의 그림도 꾸며 보세요.', pic: builtPic(BUILT[2][2]) },
    ],
    make: [countOne, most],
    types: ['g1-count-flat:2', 'g1-count-flat:3'],
    remember: '한 가지 모양씩 짚으며 세면 빠뜨리지 않아요.',
};

export default [lesson1, lesson2, lesson3];
