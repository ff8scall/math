import { blocks, card, circle, curve, ellipse, LABELS, line, part, path, pic, poly, range, sum, text, withParticle } from '../kit.js';
import { asCard, YES_NO } from './pics1.js';

const turn = (points, deg) => {
    const a = (deg * Math.PI) / 180;
    return points.map(([x, y]) => [50 + (x - 50) * Math.cos(a) - (y - 50) * Math.sin(a), 50 + (x - 50) * Math.sin(a) + (y - 50) * Math.cos(a)]);
};
const TURNS = [0, 30, 90, 150, 200, 270];
const TRIANGLES = [[[50, 14], [86, 80], [14, 80]], [[20, 18], [84, 80], [20, 80]], [[12, 74], [90, 74], [32, 30]], [[14, 26], [88, 42], [26, 66]]];
const QUADS = [[[23, 23], [77, 23], [77, 77], [23, 77]], [[12, 32], [88, 32], [88, 68], [12, 68]], [[14, 74], [66, 74], [86, 28], [34, 28]], [[24, 22], [70, 30], [82, 74], [16, 70]]];
// What is wrong with a shape that only looks like the right one
const REASONS = { curved: '굽은 선이 있어요', open: '선이 끊어져 있어요', three: '변이 3개예요', four: '변이 4개예요' };
const OPEN = { 3: [[42, 30], [15, 80], [85, 80], [56, 26]], 4: [[60, 24], [23, 24], [23, 77], [77, 77], [77, 40]] };
const CURVED = {
    3: [() => curve('M50,14 Q92,48 85,80 L15,80 Z'), () => curve('M50,14 L85,78 Q50,50 15,78 Z')],
    4: [() => curve('M22,26 Q50,4 78,26 L78,78 L22,78 Z'), () => curve('M22,22 L78,22 Q58,50 78,78 L22,78 Z')],
};
const polygon = (r, sides) => poly(turn(r.pick(sides === 3 ? TRIANGLES : QUADS), r.pick(TURNS)));
const makeFake = (r, kind, sides) => (kind === 'curved' ? r.pick(CURVED[sides])() : kind === 'open' ? path(turn(OPEN[sides], r.pick([0, 90, 180, 270]))) : polygon(r, kind === 'three' ? 3 : 4));
const wide = (list, names = []) => pic(list.length * 104 + 4, names.length ? 124 : 104, [...list.map((item, i) => shift(item, i * 104 + 2, 2)), ...names.map((name, i) => text(i * 104 + 52, 113, name, { size: 16, bold: true }))]);
// All the shapes with their letters above
const sheet = (items) => pic(312, Math.ceil(items.length / 3) * 118, items.flatMap((item, i) => [text((i % 3) * 104 + 52, Math.floor(i / 3) * 118 + 10, LABELS[i], { size: 15, bold: true }), shift(item, (i % 3) * 104 + 2, Math.floor(i / 3) * 118 + 16)]));
// Moves a shape drawn in a 100 x 100 box
const shift = (item, dx, dy) => {
    if (item.t === 'poly') return { ...item, p: item.p.map(([x, y]) => [x + dx, y + dy]) };
    if (item.t === 'line') return { ...item, x1: item.x1 + dx, x2: item.x2 + dx, y1: item.y1 + dy, y2: item.y2 + dy };
    if (item.t === 'path') {
        let isX = false;
        return { ...item, d: item.d.replace(/A[\d., ]+|-?\d+(?:\.\d+)?/g, (v) => {
            if (v[0] === 'A') { const n = v.slice(1).split(/[ ,]+/).filter(Boolean).map(Number); return `A${n.slice(0, 5).join(' ')} ${n[5] + dx},${n[6] + dy} `; }
            isX = !isX;
            return Number(v) + (isX ? dx : dy);
        }) };
    }
    return { ...item, x: item.x + dx, y: item.y + dy };
};
const one = (item) => pic(108, 104, [shift(item, 4, 2)], { px: 160 });

const NAME = { 3: '삼각형', 4: '사각형' };
const pickShape = (sides) => (r) => {
    const name = NAME[sides];
    const kinds = r.shuffle(['curved', 'open', sides === 3 ? 'four' : 'three']);
    const list = r.shuffle([...range(r.int(2, 3)).map(() => ['', polygon(r, sides)]), ...kinds.map((kind) => [kind, makeFake(r, kind, sides)])]);
    const right = list.flatMap(([kind], i) => (kind ? [] : [LABELS[i]]));
    const reasonsHere = ['curved', 'open', sides === 3 ? 'four' : 'three'].map((kind) => REASONS[kind]);
    return {
        q: `${name}을 모두 고르세요.`, input: 'pick', choices: list.map(([, item], i) => card(LABELS[i], 100, 100, [item])), a: right,
        why: (response) => {
            const bad = response.split(',').map((label) => LABELS.indexOf(label)).find((i) => list[i]?.[0]);
            return bad === undefined ? `아직 더 있어요. 기울어지거나 길쭉해도 변이 ${sides}개면 ${name}이에요.` : `${LABELS[bad]}를 다시 보세요. ${REASONS[list[bad][0]]}.`;
        },
        steps: [
            ...kinds.slice(0, 2).map((kind) => {
                const i = list.findIndex(([k]) => k === kind);
                return { q: `${LABELS[i]}는 왜 ${name}이 아닐까요?`, pic: one(list[i][1]), choices: reasonsHere, a: REASONS[kind], why: { _: '선을 손가락으로 따라가 보세요. 곧은가요? 끊어진 곳은 없나요?' }, exp: `${REASONS[kind]}. 그래서 ${name}이 아니에요.` };
            }),
            { q: `곧은 선 ${sides}개로 빈틈없이 둘러싸인 도형은 몇 개일까요?`, pic: sheet(list.map(([, item]) => item)), a: right.length, unit: '개', why: { _: '굽은 것, 끊어진 것, 변의 수가 다른 것은 빼고 세어요.' }, exp: `${right.join(', ')}예요.` },
        ],
        exp: `${name}은 곧은 선 ${sides}개로 둘러싸인 도형이에요. 답은 ${right.join(', ')}예요.`,
    };
};
const pickTriangle = pickShape(3);
const pickQuad = pickShape(4);

const reasonOf = (r) => {
    const kind = r.pick(['curved', 'open', 'four']);
    const item = makeFake(r, kind, 3);
    const choices = r.shuffle(['curved', 'open', 'four'].map((k) => REASONS[k]));
    return {
        q: '이 도형이 삼각형이 아닌 까닭은 무엇일까요?', pic: one(item), choices, a: REASONS[kind],
        why: {
            [REASONS.curved]: '선을 손가락으로 따라가 보세요. 모두 곧은 선이에요.',
            [REASONS.open]: '한 바퀴 따라가 보세요. 끊어진 곳이 없어요.',
            [REASONS.four]: '곧은 선을 하나씩 세어 보세요. 4개가 아니에요.',
        },
        steps: [
            { q: '선이 모두 곧은가요?', choices: YES_NO, a: kind === 'curved' ? '아니요' : '네', why: { _: '휘어진 곳이 있는지 다시 보세요.' }, exp: kind === 'curved' ? '굽은 선이 하나 있어요.' : '모두 곧은 선이에요.' },
            { q: '한 바퀴 빈틈없이 이어져 있나요?', choices: YES_NO, a: kind === 'open' ? '아니요' : '네', why: { _: '한 점에서 시작해 선을 따라 한 바퀴 돌아 보세요.' }, exp: kind === 'open' ? '중간에 끊어진 곳이 있어요.' : '끊어진 곳이 없어요.' },
        ],
        exp: `${REASONS[kind]}. 삼각형은 곧은 선 3개로 둘러싸여 있어야 해요.`,
    };
};

const T = TRIANGLES[0];
const Q = QUADS[3];
const middle = (points, i) => { const [p, q] = [points[i], points[(i + 1) % points.length]]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; };
// Numbers beside the sides or dots on the corners
const labelled = (points, kind) => {
    const all = points.map(([x, y]) => [x * 1.5 + 20, y * 1.5 + 6]);
    const [cx, cy] = [sum(all.map(([x]) => x)) / all.length, sum(all.map(([, y]) => y)) / all.length];
    const out = ([x, y], k) => [x + ((x - cx) / Math.hypot(x - cx, y - cy)) * k, y + ((y - cy) / Math.hypot(x - cx, y - cy)) * k];
    return pic(190, 154, [
        poly(all, 'soft', kind === 'side' ? 'bold' : 'line'),
        ...all.flatMap((p, i) => (kind === 'side' ? [text(...out(middle(all, i), 14), i + 1, { size: 16, bold: true, tone: 'help' })] : kind === 'corner' ? [circle(...p, 5, 'dark'), text(...out(p, 15), i + 1, { size: 16, bold: true, tone: 'help' })] : [])),
    ]);
};

const lesson1 = {
    warm: [{ q: '세모 모양을 고르세요.', choices: [card('가', 100, 100, [circle(50, 50, 36)]), card('나', 100, 100, [poly(T)]), card('다', 100, 100, [poly(QUADS[0])])], a: '나', why: { 가: '가는 동그란 모양이에요.', 다: '다는 네모 모양이에요.' }, exp: '나가 세모 모양이에요.' }],
    explore: {
        say: '점과 점을 곧은 선으로 이어 보세요.', q: '곧은 선을 몇 개 그었더니 둘러싸였나요?',
        tap: { label: '곧은 선 1개 긋기', n: 3, pic: (k) => pic(190, 140, [...range(k).map((i) => line(...[T[i], T[(i + 1) % 3]].flat().map((v, j) => v * 1.4 + (j % 2 ? 6 : 25)), 'bold')), ...T.map(([x, y]) => circle(x * 1.4 + 25, y * 1.4 + 6, 5, 'dark'))]) },
        a: 3, unit: '개', why: { 2: '선이 2개이면 아직 열려 있어요. 다시 세어 보세요.', _: '곧은 선을 하나씩 짚으며 세어 보세요.' }, exp: '곧은 선 3개로 둘러싸였어요.',
    },
    show: [
        { say: '곧은 선 3개로 둘러싸인 도형을 삼각형이라고 해요.', pic: labelled(T) },
        { say: '둘러싼 곧은 선을 변이라고 해요. 변은 3개예요.', pic: labelled(T, 'side'), eq: '변 3개' },
        { say: '두 변이 만나는 점은 꼭짓점이에요. 꼭짓점도 3개예요.', pic: labelled(T, 'corner'), eq: '꼭짓점 3개' },
        { say: '돌려도, 길쭉해도 변이 3개면 삼각형이에요.', pic: wide([poly(turn(T, 180)), poly(TRIANGLES[2]), poly(TRIANGLES[3])]) },
        { say: '굽은 선이 있거나 끊어져 있으면 삼각형이 아니에요.', pic: wide([CURVED[3][0](), path(OPEN[3])]), eq: '삼각형이 아니에요' },
    ],
    make: [reasonOf, pickTriangle],
    remember: '삼각형은 곧은 선 3개로 둘러싸인 도형이에요.',
};

// --- 2. 사각형
const countParts = (r) => {
    const word = r.pick(['변', '꼭짓점']);
    const [n, m] = r.pick([[1, 1], [1, 2], [2, 1]]);
    const list = r.shuffle([...range(n).map(() => 3), ...range(m).map(() => 4)]);
    const total = n * 3 + m * 4;
    return {
        q: `도형에 있는 ${word}은 모두 몇 개일까요?`, pic: wide(list.map((sides) => polygon(r, sides))), a: total, unit: '개',
        why: {
            [n + m]: `도형의 개수를 세었어요. ${word}의 개수를 세어요.`,
            7: `삼각형 하나와 사각형 하나만 세었어요. 도형 ${n + m}개를 모두 보세요.`,
            [total - 1]: `하나를 빠뜨렸어요. 센 ${word}을 손가락으로 짚어 보세요.`,
            _: `도형마다 ${word}이 몇 개인지 따로 세고 더해 보세요.`,
        },
        steps: [
            { q: `삼각형 하나에는 ${word}이 몇 개 있을까요?`, a: 3, unit: '개', why: { _: '삼각형은 곧은 선 3개로 둘러싸여 있어요.' }, exp: `삼각형의 ${word}은 3개예요.` },
            { q: `사각형 하나에는 ${word}이 몇 개 있을까요?`, a: 4, unit: '개', why: { _: '사각형은 곧은 선 4개로 둘러싸여 있어요.' }, exp: `사각형의 ${word}은 4개예요.` },
            { q: '도형 순서대로 모두 더하면 얼마일까요?', eq: `${list.join(' + ')} = □`, a: total, unit: '개', why: { _: '앞에서부터 차례로 더해 보세요.' }, exp: `${list.join(' + ')} = ${total}이에요.` },
        ],
        exp: `${word}은 삼각형에 3개, 사각형에 4개 있어서 ${list.join(' + ')} = ${total}이에요.`,
    };
};
const cornerSpots = [...Q.map((p) => [p, true]), [middle(Q, 0), false], [middle(Q, 2), false]].map(([[x, y], isCorner]) => [x * 1.6 + 15, y * 1.6 - 14, isCorner]);

const lesson2 = {
    warm: [pickTriangle],
    explore: {
        say: '네모에 동그라미가 6개 있어요.', q: '두 곧은 선이 만나는 곳을 모두 칠해 보세요.', input: 'parts', places: 'exact', a: [0, 1, 2, 3],
        pic: pic(190, 126, [poly(Q.map(([x, y]) => [x * 1.6 + 15, y * 1.6 - 14]), 'soft'), ...cornerSpots.map(([x, y], i) => part(i, circle(x, y, 10, 'white'), `${i + 1}번째 동그라미`))]),
        why: { _: '선이 꺾이는 뾰족한 곳만 칠해요. 선의 가운데는 만나는 곳이 아니에요.' }, exp: '두 선이 만나는 곳은 4군데예요.',
    },
    show: [
        { say: '곧은 선 4개로 둘러싸인 도형을 사각형이라고 해요.', pic: labelled(QUADS[1]) },
        { say: '사각형의 변은 4개예요.', pic: labelled(Q, 'side'), eq: '변 4개' },
        { say: '사각형의 꼭짓점도 4개예요.', pic: labelled(Q, 'corner'), eq: '꼭짓점 4개' },
        { say: '기울어져 있어도 변이 4개면 사각형이에요.', pic: wide([poly(turn(QUADS[0], 45)), poly(QUADS[2]), poly(turn(Q, 200))]) },
        { say: '삼각형은 변이 3개, 사각형은 변이 4개예요.', pic: wide([poly(T, 'a'), poly(QUADS[0], 'b')], ['3개', '4개']) },
        { say: '굽은 선이 있거나 끊어져 있으면 사각형이 아니에요.', pic: wide([CURVED[4][0](), path(OPEN[4])]), eq: '사각형이 아니에요' },
    ],
    make: [countParts, pickQuad],
    types: ['g2-pieces:1', 'g2-pieces:4'],
    remember: '사각형은 변이 4개, 꼭짓점이 4개예요.',
};

// --- 3. 원
const ROUND = {
    squashed: ['찌그러졌어요', [() => ellipse(50, 50, 42, 25), () => ellipse(50, 50, 24, 40), () => curve('M50,12 C76,12 82,46 82,60 C82,92 18,92 18,60 C18,46 24,12 50,12 Z')]],
    straight: ['곧은 선이 있어요', [() => curve('M14,62 A36,36 0 0 1 86,62 Z'), () => curve('M34,24 L66,24 A26,26 0 0 1 66,76 L34,76 A26,26 0 0 1 34,24 Z')]],
    open: ['끊어져 있어요', [() => curve('M58,15 A36,36 0 1 1 42,15')]],
};
const pickCircle = (r) => {
    const kinds = ['squashed', 'straight', r.pick(['open', 'straight', 'squashed'])];
    const picked = r.until(() => kinds.map((kind) => [kind, r.pick(ROUND[kind][1])]), (list) => new Set(list.map(([, make]) => make)).size === 3).map(([kind, make]) => [kind, make()]);
    const sizes = r.shuffle([18, 28, 40]).slice(0, r.int(2, 3));
    const list = r.shuffle([...sizes.map((size) => ['', circle(50, 50, size)]), ...picked]);
    const right = list.flatMap(([kind], i) => (kind ? [] : [LABELS[i]]));
    const names = ['squashed', 'straight', 'open'].map((kind) => ROUND[kind][0]);
    return {
        q: '원을 모두 고르세요.', input: 'pick', choices: list.map(([, item], i) => card(LABELS[i], 100, 100, [item])), a: right,
        why: (response) => {
            const bad = response.split(',').map((label) => LABELS.indexOf(label)).find((i) => list[i]?.[0]);
            return bad === undefined ? '아직 더 있어요. 크기가 달라도 똑같이 둥글면 원이에요.' : `${LABELS[bad]}를 다시 보세요. ${ROUND[list[bad][0]][0]}.`;
        },
        steps: [
            ...['squashed', 'straight'].map((kind) => {
                const i = list.findIndex(([k]) => k === kind);
                return { q: `${LABELS[i]}는 왜 원이 아닐까요?`, pic: one(list[i][1]), choices: kind === 'straight' ? ['꼭짓점이 3개예요', ...names.slice(1)] : names, a: ROUND[kind][0], why: { _: '둘레를 손가락으로 따라가 보세요. 어디가 원과 다른가요?' }, exp: `${ROUND[kind][0]}. 그래서 원이 아니에요.` };
            }),
            { q: '어느 쪽에서 보아도 똑같이 둥근 도형은 몇 개일까요?', pic: sheet(list.map(([, item]) => item)), a: right.length, unit: '개', why: { _: '크기는 달라도 괜찮아요. 찌그러진 것, 곧은 선이 있는 것, 끊어진 것은 빼고 세어요.' }, exp: `${right.join(', ')}예요.` },
        ],
        exp: `원은 어느 쪽에서 보아도 똑같이 둥글어요. 답은 ${right.join(', ')}예요.`,
    };
};
const RIDDLES = [
    ['원', 0, ['변도 없고 꼭짓점도 없어요. 어느 쪽에서 보아도 똑같이 둥글어요.', '뾰족한 곳이 없어요. 동전을 대고 따라 그리면 나와요.']],
    ['삼각형', 3, ['곧은 선으로 둘러싸여 있어요. 변이 3개예요.', '곧은 선으로 둘러싸여 있어요. 꼭짓점이 3개예요.']],
    ['사각형', 4, ['곧은 선으로 둘러싸여 있어요. 변이 4개예요.', '곧은 선으로 둘러싸여 있어요. 꼭짓점이 4개예요.']],
];
const riddle = (r) => {
    const [name, n, lines] = r.pick(RIDDLES);
    const sentence = r.pick(lines);
    const word = sentence.includes('변이') || n === 0 ? '변' : '꼭짓점';
    return {
        q: `${sentence} 어떤 도형일까요?`, choices: r.shuffle(RIDDLES.map(([one]) => one)), a: name,
        why: Object.fromEntries(RIDDLES.map(([one, k]) => [one, k ? `${one}은 변이 ${k}개, 꼭짓점이 ${k}개예요. 설명과 맞나요?` : '원에는 변도 꼭짓점도 없어요. 설명과 맞나요?'])),
        steps: [
            { q: '이 도형에는 곧은 선이 있을까요?', choices: YES_NO, a: n ? '네' : '아니요', why: { _: n ? '설명에 "곧은 선"이라는 말이 있어요.' : '변은 곧은 선이에요. 뾰족한 곳도 없이 둥근 도형이에요.' }, exp: n ? '곧은 선으로 둘러싸여 있어요.' : '곧은 선이 없이 둥글어요.' },
            { q: `이 도형의 ${word}은 몇 개일까요?`, a: n, unit: '개', why: { _: n ? '설명에 나온 수를 보세요.' : '곧은 선이 없으면 변도 없어요. 하나도 없는 것은 0이에요.' }, exp: `${word}은 ${n}개예요.` },
        ],
        exp: n ? `변과 꼭짓점이 ${n}개씩 있는 도형은 ${name}이에요.` : '변도 꼭짓점도 없이 똑같이 둥근 도형은 원이에요.',
    };
};
const ringOfDots = (n) => pic(150, 150, range(n).map((i) => circle(75 + 62 * Math.sin((i * 2 * Math.PI) / n), 75 - 62 * Math.cos((i * 2 * Math.PI) / n), 3.5, 'dark')));

const lesson3 = {
    warm: [pickQuad],
    explore: {
        say: '컵 둘레를 따라 점을 찍어요. 점을 더 많이 찍어 보세요.', q: '점을 이으면 어떤 모양이 될까요?',
        tap: { label: '점을 더 찍기', n: 3, pic: (k) => ringOfDots([6, 12, 20, 32][k]) },
        choices: ['세모 모양', '네모 모양', '동그란 모양'], a: '동그란 모양', why: { _: '점을 눈으로 따라가 보세요. 뾰족하게 꺾이는 곳이 있나요?' }, exp: '컵의 둘레처럼 동그란 모양이 돼요.',
    },
    show: [
        { say: '컵을 대고 따라 그린 동그란 모양을 원이라고 해요.', pic: pic(150, 130, [circle(75, 65, 56, 'soft')]) },
        { say: '원에는 변도 꼭짓점도 없어요.', pic: wide([circle(50, 50, 40, 'c'), poly(T, 'a'), poly(QUADS[0], 'b')], ['0개', '3개', '4개']) },
        { say: '커도 작아도 똑같이 둥글면 모두 원이에요.', pic: wide([circle(50, 50, 44), circle(50, 50, 28), circle(50, 50, 14)]) },
        { say: '찌그러지거나 곧은 선이 있거나 끊어지면 원이 아니에요.', pic: wide([ROUND.squashed[1][0](), ROUND.straight[1][0](), ROUND.open[1][0]()]), eq: '원이 아니에요' },
    ],
    make: [riddle, pickCircle],
    types: ['g2-find-shape:3'],
    remember: '원은 어느 쪽에서 보아도 똑같이 둥근 도형이에요.',
};

// --- 4. 쌓기나무. heights[0]: the back row, heights[1]: the row in front of it
const cubesPic = (heights, names = []) => {
    const at = (r, c, h) => [92 + (c - 3 - (r - 2)) * 26.1, 142 + (c - 3 + (r - 2)) * 15 - h * 30];
    return pic(210, 160, [
        ...blocks(heights, 92, 142, 30), text(34, 146, '앞', { size: 14, bold: true }), text(150, 146, '오른쪽', { size: 14, bold: true }),
        ...names.map((name, c) => text(...at(0.5, c + 0.5, heights[0][c]), name, { size: String(name).length > 1 ? 12 : 15, bold: true })),
    ]);
};
const ROW = [[1, 1, 1], [0, 0, 0]];
const countCubes = (r) => {
    const heights = r.until(() => [range(3).map(() => r.int(1, 3)), range(3).map(() => r.int(0, 1))], ([back, front]) => { const n = sum(back) + sum(front); return n >= 5 && n <= 9 && Math.max(...back) > 1; });
    const layers = range(Math.max(...heights[0]), 1).map((k) => heights.flat().filter((h) => h >= k).length);
    const total = sum(layers);
    return {
        q: '쌓기나무는 모두 몇 개일까요? 뒤에 숨은 것은 없어요.', pic: cubesPic(heights), a: total, unit: '개',
        why: {
            [layers[0]]: '1층만 세었어요. 위에 쌓은 것도 세어요.',
            [total - layers[0]]: '위에 쌓은 것만 세었어요. 1층도 세어요.',
            [total - 1]: '하나를 빠뜨렸어요. 1층부터 다시 세어 보세요.',
            _: '1층, 2층의 차례로 층마다 따로 세어 보세요.',
        },
        steps: layers.map((n, k) => ({
            q: `${k + 1}층에는 몇 개 있을까요?`, a: n, unit: '개', pic: k ? cubesPic(heights) : cubesPic(heights.map((row) => row.map((h) => Math.min(h, 1)))),
            why: { _: k ? `아래에서 ${k + 1}번째에 놓인 것만 세어요.` : '바닥에 놓인 것만 그렸어요. 하나씩 짚으며 세어 보세요.' }, exp: `${k + 1}층은 ${n}개예요.`,
        })),
        exp: `층마다 세어 더하면 ${layers.join(' + ')} = ${total}이에요.`,
    };
};
const SPOTS = ['맨 왼쪽', '가운데', '맨 오른쪽'];
const place = (spot, way) => [ROW[0].map((h, c) => h + (way === '위' && c === spot ? 1 : 0)), range(3).map((c) => (way === '앞' && c === spot ? 1 : 0))];
const findStack = (r) => {
    const [spot, way] = [r.int(0, 2), r.pick(['위', '앞'])];
    const other = way === '위' ? '앞' : '위';
    const wrongSpot = r.pick([0, 1, 2].filter((s) => s !== spot));
    const all = r.shuffle([[spot, way], [spot, other], [wrongSpot, way]]);
    const label = LABELS[all.findIndex(([s, w]) => s === spot && w === way)];
    return {
        q: `쌓기나무 3개가 옆으로 나란히 있어요. ${SPOTS[spot]} 쌓기나무의 ${way}에 1개를 더 놓은 모양을 고르세요.`,
        choices: all.map(([s, w], i) => asCard(LABELS[i], cubesPic(place(s, w)))), a: label,
        why: Object.fromEntries(all.map(([s, w], i) => [LABELS[i], s === spot ? `${LABELS[i]}는 ${w}에 놓은 모양이에요. ${way}에 놓은 것을 찾아요.` : `${LABELS[i]}는 ${SPOTS[s]} 자리에 놓았어요. "오른쪽" 글자를 보고 자리를 찾아요.`])),
        steps: [
            { q: `${SPOTS[spot]} 쌓기나무는 몇 번일까요?`, pic: cubesPic(ROW, [1, 2, 3]), a: spot + 1, unit: '번', why: { _: '"오른쪽"이라고 쓴 쪽이 오른쪽이에요.' }, exp: `${SPOTS[spot]} 쌓기나무는 ${spot + 1}번이에요.` },
            { q: `${way}에 놓은 쌓기나무는 몇 층에 있을까요?`, a: way === '위' ? 2 : 1, unit: '층', pic: cubesPic(ROW, [1, 2, 3]), why: { _: way === '위' ? '1층 쌓기나무 위에 올려요.' : '앞에 놓는 쌓기나무는 바닥에 놓여요. 바닥은 1층이에요.' }, exp: way === '위' ? '위에 올리면 2층이에요.' : '앞에 놓으면 그대로 1층이에요.' },
        ],
        exp: `${SPOTS[spot]} 쌓기나무를 먼저 찾고 그 ${withParticle(way, '을')} 보면 ${label}예요.`,
    };
};
const BUILD = [[[1, 0, 0], [0, 0, 0]], [[1, 1, 0], [0, 0, 0]], [[1, 1, 1], [0, 0, 0]], [[1, 2, 1], [0, 0, 0]], [[1, 2, 1], [1, 0, 0]]];

const lesson4 = {
    warm: [riddle],
    explore: {
        say: '쌓기나무를 하나씩 더 놓아 보세요.', q: '쌓기나무는 모두 몇 개가 되었나요?',
        tap: { label: '쌓기나무 1개 놓기', n: 4, pic: (k) => cubesPic(BUILD[k]) },
        a: 5, unit: '개', why: { 4: '처음에 1개가 있었어요. 위에 있는 것도 세었나요?', _: '바닥에 놓인 것과 위에 놓인 것을 따로 세어 보세요.' }, exp: '1층에 4개, 2층에 1개 있어요.',
    },
    show: [
        { say: '쌓기나무 3개를 옆으로 나란히 놓았어요.', pic: cubesPic(ROW), eq: '3개' },
        { say: '앞과 오른쪽을 찾아요. 1은 왼쪽, 2는 가운데, 3은 오른쪽이에요.', pic: cubesPic(ROW, [1, 2, 3]) },
        { say: '맨 오른쪽 쌓기나무의 위에 1개를 놓았어요. 2층이에요.', pic: cubesPic(place(2, '위')) },
        { say: '가운데 쌓기나무의 앞에 1개를 놓았어요. 1층이에요.', pic: cubesPic(place(1, '앞')) },
        { say: '모두 셀 때는 1층부터 층마다 세어 더해요.', pic: cubesPic([[2, 1, 2], [0, 1, 0]]), eq: '4 + 2 = 6' },
    ],
    make: [countCubes, findStack],
    types: ['g2-cubes:4'],
    remember: '쌓기나무는 1층부터 층마다 세면 빠뜨리지 않아요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
