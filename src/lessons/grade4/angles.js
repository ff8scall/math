import { card, clock, line, pic, poly, range, text } from '../kit.js';
import { angle, corners, measurePic, protractor, quadPoints, rightMark, trianglePoints, wedge } from './pics1.js';

const end = (cx, cy, deg, r) => [cx + r * Math.cos(deg * Math.PI / 180), cy - r * Math.sin(deg * Math.PI / 180)];
const NAMES = ['가', '나', '다'];
// One angle in the middle of a w x h box
const centred = (w, h, from, size, len, opts = {}) => {
    const lens = Array.isArray(len) ? len : [len, len];
    const all = [[0, 0], end(0, 0, from, lens[0]), end(0, 0, from + size, lens[1])];
    const mid = (k) => (Math.min(...all.map((p) => p[k])) + Math.max(...all.map((p) => p[k]))) / 2;
    const [cx, cy] = [w / 2 - mid(0), h / 2 - mid(1)];
    return { cx, cy, items: angle(cx, cy, from, size, { len: lens, ...opts }) };
};
const angleCard = (label, from, size, len) => card(label, 130, 110, centred(130, 110, from, size, len, { arc: 16 }).items);
const tens = (r, a, b) => r.int(a / 10, b / 10) * 10;
const fives = (r, a, b) => r.int(a / 5, b / 5) * 5;

// --- 1. 각의 크기 비교
const wider = (r) => {
    const [low, mid, high] = r.until(() => [tens(r, 20, 50), tens(r, 50, 90), tens(r, 80, 130)], ([a, b, c]) => b - a >= 20 && c - b >= 20);
    const sizes = r.shuffle([low, mid, high]);
    const lenOf = { [low]: r.pick([[95, 85], [90, 95]]), [mid]: [70, 60], [high]: [48, 42] };
    const make = () => sizes.map((size, i) => angleCard(NAMES[i], (i * 7 + low) % 25, size, lenOf[size]));
    const nameOf = (size) => NAMES[sizes.indexOf(size)];
    const [a, longest, other] = [nameOf(high), nameOf(low), nameOf(mid)];
    const over = (() => {
        const [cx, cy] = [150, 118];
        return pic(300, 130, [...angle(cx, cy, 0, high, { len: [100, 100], arc: 40, fill: 'a' }), line(cx, cy, ...end(cx, cy, mid, 100), 'dash'), text(...end(cx, cy, high, 112), a, { size: 15, bold: true }), text(...end(cx, cy, mid, 112), other, { size: 15, bold: true })]);
    })();
    return {
        q: '가장 크게 벌어진 각을 고르세요.', choices: make(), a,
        why: { [longest]: '변이 길어서 커 보이지만 가장 좁게 벌어졌어요. 두 변 사이가 벌어진 정도를 보세요.', [other]: '더 크게 벌어진 각이 있어요. 변의 길이는 생각하지 말고 벌어진 정도만 보세요.' },
        steps: [
            { q: '각의 크기를 정하는 것은 무엇일까요?', choices: r.shuffle(['변의 길이', '두 변이 벌어진 정도']), a: '두 변이 벌어진 정도', why: { _: '변을 더 길게 그어도 벌어진 정도는 그대로예요.' }, exp: '두 변이 벌어진 정도가 각의 크기예요.' },
            { q: '가장 좁게 벌어진 각은 무엇일까요?', choices: make(), a: longest, why: { _: '두 변 사이가 가장 뾰족한 것을 찾아보세요.' }, exp: `${longest}는 변이 길어도 가장 작은 각이에요.` },
            { q: '남은 두 각을 겹쳐 놓았어요. 더 바깥으로 벌어진 각은 무엇일까요?', pic: over, choices: [a, other].sort(), a, why: { _: '아래쪽 변을 맞추어 놓았어요. 위쪽 변이 더 멀리 간 것을 찾아보세요.' }, exp: `${a}가 더 크게 벌어졌어요.` },
        ],
        exp: '변이 짧아도 두 변이 가장 크게 벌어진 각이 가장 큰 각이에요.',
    };
};
const pieceItems = (cx, cy, n, unit, len) => [
    ...range(n).map((i) => wedge(cx, cy, len * 0.7, i * unit, (i + 1) * unit, i % 2 ? 'white' : 'soft', 'line')),
    line(cx, cy, cx + len, cy, 'bold'), line(cx, cy, ...end(cx, cy, n * unit, len), 'bold'),
];
const pieces = (r) => {
    const [a, b] = r.until(() => [r.int(2, 8), r.int(2, 8)], ([x, y]) => x !== y);
    const picture = pic(340, 116, [...pieceItems(70, 88, a, 15, 72), ...pieceItems(250, 88, b, 15, 72), text(70, 105, '가', { size: 15, bold: true }), text(250, 105, '나', { size: 15, bold: true })]);
    const gap = Math.abs(a - b);
    return {
        q: '크기가 같은 조각을 이어 붙여 두 각을 만들었어요. 더 큰 각은 다른 각보다 조각 몇 개만큼 더 클까요?', a: gap, unit: '개', pic: picture,
        why: { [a]: '가의 조각 수예요. 나의 조각 수와 견주어 보세요.', [b]: '나의 조각 수예요. 가의 조각 수와 견주어 보세요.', [a + b]: '더했어요. 얼마나 더 큰지는 빼서 구해요.', _: '가와 나의 조각을 각각 세어 보세요. 흰 조각도 세어요.' },
        steps: [
            { q: '가는 조각 몇 개로 되어 있나요?', a, unit: '개', why: { _: '색칠한 조각과 흰 조각을 모두 세어요.' }, exp: `가는 ${a}개예요.` },
            { q: '나는 조각 몇 개로 되어 있나요?', a: b, unit: '개', why: { _: '색칠한 조각과 흰 조각을 모두 세어요.' }, exp: `나는 ${b}개예요.` },
            { q: '큰 수에서 작은 수를 빼면 얼마일까요?', eq: `${Math.max(a, b)} - ${Math.min(a, b)} = □`, a: gap, unit: '개', why: { _: '작은 수에서 큰 수까지 세어 올라가 보세요.' }, exp: `${a > b ? '가' : '나'}가 ${gap}개만큼 더 커요.` },
        ],
        exp: `가는 ${a}개, 나는 ${b}개예요. ${a > b ? '가' : '나'}가 ${gap}개만큼 더 커요.`,
    };
};
const twoAngles = (v) => pic(340, 130, [...angle(30, 110, 0, 60, { len: [110, 110] }), ...angle(255, 110, 0, v, { len: [70, 70] }), text(30, 124, '가', { size: 13 }), text(255, 124, '나', { size: 13 })]);
const same = (len, label) => [...angle(34, 108, 0, 50, { len: [len, len] }), text(100, 122, label, { size: 13 })];

const lesson1 = {
    warm: [{ q: '종이를 반듯하게 두 번 접었을 때 생기는 직각을 고르세요.', choices: [angleCard('가', 5, 50, 80), angleCard('나', 10, 90, 70), angleCard('다', 0, 130, 60)], a: '나', why: { 가: '직각보다 좁아요. 공책의 모서리를 떠올려 보세요.', 다: '직각보다 넓어요. 공책의 모서리를 떠올려 보세요.' }, exp: '공책의 모서리처럼 반듯한 각이 직각이에요.' }],
    explore: {
        say: '각 나의 한 변을 움직여 각 가와 똑같이 벌어지게 해 보세요.', q: '나를 가와 똑같이 벌어지게 만드세요.',
        slide: { min: 20, max: 120, step: 10, start: 20, pic: twoAngles, label: () => '밀어서 나를 벌려 보세요', name: '각 벌리기' }, a: 60,
        why: (v) => (Number(v) < 60 ? '나가 아직 더 좁아요. 변의 길이는 달라도 돼요. 조금 더 벌려 보세요.' : '나가 더 넓어요. 변의 길이는 달라도 돼요. 조금 오므려 보세요.'), exp: '변의 길이는 달라도 벌어진 정도가 같으면 같은 크기의 각이에요.',
    },
    show: [
        { say: '한 꼭짓점에서 두 변이 벌어지면 각이 생겨요. 벌어진 정도가 각의 크기예요.', pic: pic(340, 130, [...angle(110, 112, 0, 50, { len: 110, arc: 34 }), text(98, 121, '꼭짓점', { size: 13, anchor: 'end' }), text(172, 124, '변', { size: 13 }), text(132, 64, '변', { size: 13 })]) },
        { say: '두 변이 많이 벌어질수록 큰 각이에요.', pic: pic(340, 116, [...angle(12, 100, 0, 30, { len: 80 }), ...angle(130, 100, 0, 70, { len: 80 }), ...angle(275, 100, 0, 120, { len: 60 }), text(108, 70, '<', { size: 20 }), text(228, 70, '<', { size: 20 })]), eq: '좁은 각 < 넓은 각' },
        { say: '변을 길게 늘여도 벌어진 정도는 그대로예요. 두 각의 크기는 같아요.', pic: pic(340, 130, [...same(60, ''), ...angle(190, 108, 0, 50, { len: 130 })]), eq: '변의 길이와 각의 크기는 관계없어요' },
        { say: '두 각을 겹쳐 보면 비교할 수 있어요. 꼭짓점과 한 변을 맞추어요.', pic: pic(340, 126, [...angle(150, 112, 0, 70, { len: 100, arc: 30, fill: 'a' }), line(150, 112, ...end(150, 112, 40, 100), 'dash')]) },
        { say: '똑같은 작은 각이 몇 개 들어가는지 세어도 비교할 수 있어요.', pic: pic(340, 116, [...pieceItems(70, 88, 3, 20, 76), ...pieceItems(235, 88, 5, 20, 76), text(80, 105, '3개', { size: 14 }), text(245, 105, '5개', { size: 14 })]), eq: '3개 < 5개' },
    ],
    make: [wider, pieces],
    remember: '각의 크기는 변의 길이가 아니라 두 변이 벌어진 정도예요.',
};

// --- 2. 각도기로 재기
const measure = (r) => {
    const zero = r.pick(['right', 'left']);
    const size = r.until(() => (r.bool() ? tens(r, 20, 160) : fives(r, 25, 155)), (n) => Math.abs(n - 90) >= 15);
    const side = zero === 'right' ? '오른쪽' : '왼쪽';
    const row = zero === 'right' ? '안쪽' : '바깥쪽';
    return {
        q: '각도기로 각을 재고 있어요. 각도는 몇 도일까요?', a: size, unit: '°', pic: measurePic(size, zero),
        why: {
            [180 - size]: `반대쪽 눈금을 읽었어요. 밑금에 놓인 변이 0인 눈금은 ${row} 눈금이에요.`,
            [size + 10]: '10°만큼 더 갔어요. 0부터 10씩 세어 보세요.', [size - 10]: '10°만큼 모자라요. 0부터 10씩 세어 보세요.',
            _: `${side} 변이 0에 있어요. ${row} 눈금을 0부터 따라가 보세요.`,
        },
        steps: [
            { q: '각의 한 변이 밑금의 어느 쪽에 놓였나요?', choices: ['왼쪽', '오른쪽'], a: side, why: { _: '반듯하게 누워 있는 굵은 변을 찾아보세요.' }, exp: `${side}에 놓였어요.` },
            { q: '그 변이 가리키는 0은 어느 눈금에 있나요?', choices: ['안쪽 눈금', '바깥쪽 눈금'], a: `${row} 눈금`, why: { _: '누워 있는 변 바로 위의 두 수를 보세요. 0이 있는 줄을 찾아요.' }, exp: `${row} 눈금을 읽으면 돼요.` },
            { q: '이 각은 직각보다 클까요, 작을까요?', choices: ['작아요', '커요'], a: size < 90 ? '작아요' : '커요', why: { _: '직각은 90°예요. 똑바로 선 90 눈금과 견주어 보세요.' }, exp: `그래서 각도는 90°보다 ${size < 90 ? '작아요' : '커요'}.` },
            { q: `${row} 눈금을 0부터 따라가면 다른 변은 몇을 가리키나요?`, a: size, unit: '°', why: { [180 - size]: `다른 줄을 읽었어요. ${row} 눈금만 보세요.`, _: '10, 20, 30, 이렇게 10씩 따라가 보세요. 가운데 긴 눈금은 5예요.' }, exp: `${size}°예요.` },
        ],
        exp: `${side} 변이 0인 ${row} 눈금을 읽으면 ${size}°예요.`,
    };
};
const placing = (r) => {
    const size = tens(r, 40, 80);
    const isLeft = r.bool();
    const [cx, cy, R] = [75, 82, 62];
    const from = (tilt) => (isLeft ? 180 - size - tilt : tilt);
    const one = (label, [dx, dy], tilt) => card(label, 150, 100, [...protractor(cx, cy, R, { plain: true }), ...angle(cx + dx, cy + dy, from(tilt), size, { len: 72, arc: 0 })]);
    const kinds = r.shuffle([['good', [0, 0], 0], ['moved', [isLeft ? 34 : -34, 0], 0], ['tilted', [0, 0], 25]]);
    const nameOf = (kind) => NAMES[kinds.findIndex(([k]) => k === kind)];
    return {
        q: '각도기를 바르게 놓은 것을 고르세요. 가운데 점이 각도기의 중심이에요.', choices: kinds.map(([, move, tilt], i) => one(NAMES[i], move, tilt)), a: nameOf('good'),
        why: { [nameOf('moved')]: '각의 꼭짓점이 각도기의 중심에서 벗어났어요. 가운데 점을 보세요.', [nameOf('tilted')]: '꼭짓점은 맞았지만 한 변이 밑금에서 벗어났어요. 변 하나는 0에 있어야 해요.' },
        steps: [
            { q: '각도기의 중심은 어디에 맞출까요?', choices: r.shuffle(['각의 꼭짓점', '변의 끝', '변의 가운데']), a: '각의 꼭짓점', why: { _: '두 변이 만나는 곳에 맞추어요.' }, exp: '중심은 각의 꼭짓점에 맞추어요.' },
            { q: '각도기의 밑금은 무엇에 맞출까요?', choices: r.shuffle(['각의 한 변', '종이의 끝', '두 변의 사이']), a: '각의 한 변', why: { _: '0부터 재려면 변 하나가 밑금 위에 있어야 해요.' }, exp: '밑금은 각의 한 변에 맞추어요. 두 가지가 모두 맞은 그림을 고르세요.' },
        ],
        exp: '중심은 각의 꼭짓점에, 밑금은 각의 한 변에 맞춘 것이 바르게 놓은 것이에요.',
    };
};
const withRight = (size, len = 100) => pic(340, 124, [...angle(150, 110, 0, size, { len, arc: 26 }), line(150, 110, 150, 14, 'help'), text(184, 20, '직각', { size: 13, tone: 'help' })]);
// Estimating without a protractor: the other choices are far away, so comparing with a right angle is enough
const GUESSES = [[45, [90, 135]], [135, [45, 90]], [20, [70, 110]], [160, [70, 110]], [70, [20, 110]], [110, [70, 160]]];
const guess = (r) => {
    const [near, others] = r.pick(GUESSES);
    const size = near + r.int(-3, 3);
    const isLeft = r.bool();
    const { cx, cy, items } = centred(300, 140, isLeft ? 180 - size : 0, size, 100);
    const small = near < 90;
    const far = { 20: '조금', 45: '반쯤', 70: '많이' }[Math.abs(near - 90)];
    const word = small ? '작아요' : '커요';
    const about = (n) => `약 ${n}°`;
    return {
        q: '각도기 없이 어림해 보세요. 이 각은 약 몇 도일까요?', pic: pic(300, 140, items), choices: [near, ...others].sort((x, y) => x - y).map(about), a: about(near),
        why: Object.fromEntries(others.map((n) => [about(n), n === 90 ? `90°는 직각이에요. 이 각은 직각보다 훨씬 ${word}.`
            : (n < 90) !== small ? `이 각은 직각보다 ${word}. 90°보다 ${small ? '작은' : '큰'} 각도를 골라야 해요.`
                : `직각보다 ${small ? '작은' : '큰'} 것은 맞아요. 직각과 얼마나 차이 나는지 다시 보세요.`])),
        steps: [
            { q: '점선은 한 변에서 직각만큼 벌어진 곳이에요. 이 각은 직각보다 클까요, 작을까요?', pic: pic(300, 140, [...items, line(cx, cy, cx, cy - 72, 'help')]), choices: ['작아요', '커요'], a: word, why: { _: '두 변의 안쪽에 점선이 들어가면 직각보다 큰 각이에요.' }, exp: `직각보다 ${word}.` },
            { q: '직각과 얼마나 차이 날까요?', pic: pic(300, 140, [...items, line(cx, cy, cx, cy - 72, 'help')]), choices: ['조금', '직각의 반쯤', '직각의 반보다 많이'], a: { 조금: '조금', 반쯤: '직각의 반쯤', 많이: '직각의 반보다 많이' }[far], why: { _: '점선과 비스듬한 변 사이가 얼마나 벌어졌는지 보세요. 직각의 반은 45°예요.' }, exp: `직각 90°와 견주면 ${about(near)}예요.` },
        ],
        exp: `직각 90°와 견주어 어림하면 ${about(near)}예요.`,
    };
};
const lesson2 = {
    warm: [pieces],
    explore: {
        say: '각도기 위에서 변을 움직여 보세요. 안쪽 눈금의 0에서 시작해요.', q: '안쪽 눈금이 70이 되도록 벌려 보세요.',
        slide: { min: 10, max: 170, step: 10, start: 10, pic: (v) => measurePic(v), label: () => '밀어서 변을 움직여 보세요', name: '변 움직이기' }, a: 70,
        why: (v) => (v === '110' ? '바깥쪽 눈금이 70이에요. 0에서 시작한 안쪽 눈금을 보세요.' : '누워 있는 변의 0에서 시작해 안쪽 눈금을 따라가 보세요.'), exp: '0에서 시작한 안쪽 눈금으로 70만큼 벌어졌어요.',
    },
    show: [
        { say: '직각을 똑같이 90으로 나눈 것 가운데 하나를 1도라고 하고, 1°라고 써요.', pic: pic(340, 126, [...angle(120, 114, 0, 90, { len: 104, arc: 0 }), ...rightMark(120, 114, 0), ...range(89, 1).map((d) => line(...end(120, 114, d, 88), ...end(120, 114, d, d % 10 ? 96 : 100), 'thin')), text(262, 60, '직각 = 90°', { size: 16, bold: true })]), eq: '직각 = 90°' },
        { say: '각의 크기를 각도라고 해요. 각도는 각도기로 재요.', pic: measurePic(60, 'right', { bare: true }), eq: '작은 눈금 한 칸 = 1°' },
        { say: '각도기의 중심을 각의 꼭짓점에, 밑금을 각의 한 변에 맞추어요.', pic: measurePic(60) },
        { say: '누워 있는 변이 0인 눈금을 찾아요. 오른쪽 변은 안쪽 눈금이 0이에요.', pic: measurePic(60), eq: '안쪽 눈금 → 60°' },
        { say: '왼쪽 변이 밑금에 있으면 바깥쪽 눈금이 0이에요. 바깥쪽을 읽어요.', pic: measurePic(120, 'left'), eq: '바깥쪽 눈금 → 120°' },
        { say: '직각과 견주어 확인해요. 직각보다 넓으면 90°보다 커야 해요.', pic: measurePic(120, 'left'), eq: '직각보다 넓으니까 60°가 아니라 120°' },
        { say: '각도기가 없으면 직각과 견주어 어림해요. 직각의 반쯤이면 약 45°예요.', pic: withRight(45), eq: '직각의 반쯤 → 약 45°' },
    ],
    make: [measure, placing, guess],
    remember: '각도기는 밑금에 놓인 변이 0인 쪽의 눈금을 읽어요.',
};

// --- 3. 예각과 둔각
const KINDS = ['예각', '직각', '둔각'];
const kindOf = (size) => (size < 90 ? '예각' : size === 90 ? '직각' : '둔각');
const compare = { 예각: '작아요', 직각: '같아요', 둔각: '커요' };
const wrongKind = (size) => Object.fromEntries(KINDS.filter((k) => k !== kindOf(size)).map((k) => [k, {
    예각: `예각은 직각보다 작은 각이에요. 공책 모서리와 견주어 보세요.`, 직각: '공책 모서리와 꼭 맞을까요? 벌어진 정도를 다시 보세요.', 둔각: '둔각은 직각보다 큰 각이에요. 공책 모서리와 견주어 보세요.',
}[k]]));
const nameKind = (r) => {
    const size = r.pick([() => fives(r, 25, 75), () => 90, () => fives(r, 110, 155), () => fives(r, 25, 155)])();
    const real = Math.abs(size - 90) < 12 ? 90 : size;
    const from = r.int(0, 11) * 15;
    const len = real > 90 ? 78 : 88;
    const main = centred(300, 164, from, real, len);
    const guide = [line(main.cx, main.cy, ...end(main.cx, main.cy, from + 90, 52), 'help')];
    const a = kindOf(real);
    return {
        q: '그림의 각은 예각, 직각, 둔각 가운데 무엇일까요?', pic: pic(300, 164, main.items), choices: KINDS, a, why: wrongKind(real),
        steps: [
            { q: '점선은 한 변에서 직각만큼 벌어진 곳이에요. 이 각은 직각보다 어떤가요?', pic: pic(300, 164, [...main.items, ...guide]), choices: ['작아요', '같아요', '커요'], a: compare[a], why: { _: '두 변의 안쪽에 점선이 들어가면 직각보다 큰 각이에요.' }, exp: a === '직각' ? '점선과 변이 겹치니까 직각과 같아요.' : `직각보다 ${compare[a]}.` },
            { q: `${{ 예각: '직각보다 작은 각', 직각: '90°인 각', 둔각: '직각보다 크고 180°보다 작은 각' }[a]}을 무엇이라고 할까요?`, choices: KINDS, a, why: { _: '예각은 직각보다 작고, 둔각은 직각보다 커요.' }, exp: `${a}이에요.` },
        ],
        exp: `직각과 견주면 ${a === '직각' ? '꼭 맞으니까' : `${compare[a].replace('아요', '으니까').replace('커요', '크니까')}`} ${a}이에요.`,
    };
};
const pickKind = (r) => {
    const want = r.pick(['예각', '둔각']);
    const few = (count, make) => r.until(() => range(count).map(make), (list) => new Set(list).size === count);
    const n = r.int(2, 3);
    const [small, big] = [few(want === '예각' ? n : 4 - n, () => r.pick([r.int(15, 80), r.int(81, 89)])), few(want === '예각' ? 4 - n : n, () => r.pick([r.int(91, 99), r.int(100, 165)]))];
    const right = (want === '예각' ? small : big).map((v) => `${v}°`);
    return {
        q: `${want}을 모두 고르세요.`, input: 'pick', choices: r.shuffle([...small, 90, ...big].map((v) => `${v}°`)), a: right,
        why: (said) => {
            const list = said.split(',');
            if (list.includes('90°')) return `90°는 직각이에요. ${want}은 직각보다 ${want === '예각' ? '작은' : '큰'} 각이에요.`;
            return list.some((one) => !right.includes(one)) ? `90°보다 ${want === '예각' ? '작은' : '큰'} 각만 골라야 해요. 하나씩 90과 견주어 보세요.` : '더 있어요. 90에 가까운 수도 살펴보세요.';
        },
        steps: [
            { q: '직각은 몇 도일까요?', a: 90, unit: '°', why: { _: '각도기에서 똑바로 선 곳의 눈금이에요.' }, exp: '직각은 90°예요.' },
            { q: `${want}은 90°보다 어떤 각일까요?`, choices: ['90°보다 작은 각', '90°보다 큰 각'], a: want === '예각' ? '90°보다 작은 각' : '90°보다 큰 각', why: { _: '예각은 뾰족하고, 둔각은 넓게 벌어져 있어요.' }, exp: `이제 90보다 ${want === '예각' ? '작은' : '큰'} 수를 모두 찾아요.` },
            { q: `90°보다 ${want === '예각' ? '작은' : '큰'} 각은 모두 몇 개일까요?`, eq: [...small, 90, ...big].sort((x, y) => x - y).map((v) => `${v}°`).join('  '), a: right.length, unit: '개', why: { _: `작은 각부터 늘어놓았어요. 90°의 ${want === '예각' ? '왼쪽' : '오른쪽'}만 세어요.` }, exp: `${right.join(', ')}예요.` },
        ],
        exp: `${want}은 90°보다 ${want === '예각' ? '작은' : '큰'} 각이에요. ${right.join(', ')}예요.`,
    };
};
const TIMES = [...[1, 2, 3, 4, 5, 7, 8, 9, 10, 11].map((h) => [h, 0]), ...[1, 2, 3, 4, 7, 8, 9, 10].map((h) => [h, 30])];
const onClock = (r) => {
    const [h, m] = r.pick(TIMES);
    const hour = h * 30 + m / 2;
    const long = m * 6;
    const turnTo = (hour - long + 360) % 360; // clockwise from the long hand
    const size = Math.min(turnTo, 360 - turnTo);
    const a = kindOf(size);
    const face = clock(150, 80, 74, h, m);
    const dir = long + (turnTo < 180 ? 90 : -90);
    const guide = line(150, 80, ...end(150, 80, 90 - dir, 46), 'help');
    return {
        q: `시계가 ${h}시${m ? ' 30분' : ''}이에요. 긴바늘과 짧은바늘이 이루는 작은 쪽의 각은 무엇일까요?`.replace('시이에요', '시예요'), pic: pic(300, 160, face), choices: KINDS, a, why: wrongKind(size),
        steps: [
            { q: '점선은 긴바늘에서 직각만큼 벌어진 곳이에요. 두 바늘이 이루는 작은 쪽의 각은 직각보다 어떤가요?', pic: pic(300, 160, [...face, guide]), choices: ['작아요', '같아요', '커요'], a: compare[a], why: { _: '짧은바늘이 점선을 넘어가면 직각보다 큰 각이에요.' }, exp: `직각${a === '직각' ? '과 같아요' : `보다 ${compare[a]}`}.` },
            { q: '그런 각을 무엇이라고 할까요?', choices: KINDS, a, why: { _: '예각은 직각보다 작고, 둔각은 직각보다 커요.' }, exp: `${a}이에요.` },
        ],
        exp: `두 바늘이 이루는 각은 ${a}이에요. 직각과 견주어 보면 알 수 있어요.`,
    };
};
const lesson3 = {
    warm: [measure],
    explore: {
        say: '점선은 직각이에요. 한 변을 움직여 직각보다 크게도, 작게도 벌려 보세요.', q: '마지막에는 직각과 꼭 같게 만들어 보세요.',
        slide: { min: 20, max: 160, step: 10, start: 40, pic: (v) => withRight(v, 84), label: () => '밀어서 각을 바꿔 보세요', name: '각 벌리기' }, a: 90,
        why: (v) => (Number(v) < 90 ? '아직 직각보다 좁아요. 변이 점선과 겹칠 때까지 벌려 보세요.' : '직각보다 넓어요. 변이 점선과 겹칠 때까지 오므려 보세요.'), exp: '변이 점선과 겹치면 직각, 90°예요.',
    },
    show: [
        { say: '직각은 90°예요. 다른 각은 직각과 견주어 이름을 붙여요.', pic: pic(340, 124, [...angle(150, 110, 0, 90, { len: 96, arc: 0 }), ...rightMark(150, 110, 0, 16)]), eq: '직각 = 90°' },
        { say: '0°보다 크고 직각보다 작은 각을 예각이라고 해요.', pic: withRight(50), eq: '예각 < 90°' },
        { say: '직각보다 크고 180°보다 작은 각을 둔각이라고 해요.', pic: withRight(130), eq: '90° < 둔각 < 180°' },
        { say: '각이 돌아가 있어도 똑같아요. 한 변에 직각을 대고 견주어 보세요.', pic: (() => { const { cx, cy, items } = centred(300, 150, 200, 60, 95); return pic(300, 150, [...items, line(cx, cy, ...end(cx, cy, 290, 70), 'help')]); })(), eq: '직각보다 작으니까 예각' },
        { say: '89°는 예각, 91°는 둔각이에요. 직각은 예각도 둔각도 아니에요.', pic: pic(330, 60, [rectLabel(5, '예각', '89°'), rectLabel(115, '직각', '90°'), rectLabel(225, '둔각', '91°')].flat()), eq: '89° < 90° < 91°' },
    ],
    make: [nameKind, pickKind, onClock],
    remember: '직각보다 작으면 예각, 직각보다 크고 180°보다 작으면 둔각이에요.',
};
function rectLabel(x, name, value) {
    return [poly([[x, 5], [x + 100, 5], [x + 100, 55], [x, 55]], 'soft'), text(x + 50, 20, name, { size: 15 }), text(x + 50, 41, value, { size: 17, bold: true })];
}

// --- 4. 각도의 합과 차
const joined = (parts, { from = 0, whole, w = 340, len = 100 } = {}) => {
    const total = parts.reduce((s, [n]) => s + n, 0);
    const [cx, cy] = [total > 90 ? 170 : 110, 118];
    let at = from;
    return pic(w, 132, [
        ...parts.flatMap(([size, label, fill], i) => {
            const items = [wedge(cx, cy, 36 + i * 5, at, at + size, fill ?? ['soft', 'a', 'b'][i]), text(...end(cx, cy, at + size / 2, 62), label, { size: 14, bold: label === '㉠' }), line(cx, cy, ...end(cx, cy, at + size, len), 'bold')];
            at += size;
            return items;
        }),
        line(cx, cy, ...end(cx, cy, from, len), 'bold'),
        ...(whole ? [text(330, 14, whole, { size: 14, anchor: 'end', bold: true })] : []),
    ]);
};
const plus = (r) => {
    const [a, b] = r.until(() => [fives(r, 25, 100), fives(r, 25, 100)], ([x, y]) => x + y <= 170 && x !== y);
    return {
        q: '두 각을 이어 붙였어요. 가장 큰 각은 몇 도일까요?', a: a + b, unit: '°', pic: joined([[a, `${a}°`], [b, `${b}°`]]),
        why: { [Math.abs(a - b)]: '두 각의 차를 구했어요. 이어 붙이면 더 커져요.', [a + b - 10]: '받아올림을 빠뜨리지 않았는지 살펴보세요.', [a + b + 10]: '십의 자리를 한 번 더 더했어요. 다시 계산해 보세요.', [a]: '한 각의 크기예요. 두 각을 모두 합쳐요.', [b]: '한 각의 크기예요. 두 각을 모두 합쳐요.', _: '자연수의 덧셈처럼 두 각도를 더해 보세요.' },
        steps: [
            { q: '이어 붙인 각은 처음 두 각보다 클까요, 작을까요?', choices: ['커요', '작아요'], a: '커요', why: { _: '그림에서 양쪽 끝의 두 변이 얼마나 벌어졌는지 보세요.' }, exp: '커지니까 더해요.' },
            { q: '두 각도의 수를 더하면 얼마일까요?', eq: `${a} + ${b} = □`, a: a + b, why: { _: '일의 자리부터 더하고 받아올림을 확인해 보세요.' }, exp: `${a} + ${b} = ${a + b}이니까 ${a + b}°예요.` },
        ],
        exp: `${a}° + ${b}° = ${a + b}°예요. 수를 더하고 °를 붙여요.`,
    };
};
const minus = (r) => {
    const [big, part] = r.until(() => [fives(r, 70, 170), fives(r, 25, 120)], ([x, y]) => x - y >= 25 && x - y !== y);
    const a = big - part;
    return {
        q: `큰 각은 ${big}°예요. ㉠의 각도를 구하세요.`, a, unit: '°', pic: joined([[part, `${part}°`], [a, '㉠']], { whole: `전체 ${big}°` }),
        why: { [big + part]: '더했어요. ㉠은 큰 각의 한 부분이라서 더 작아요.', [part]: '그것은 이미 알고 있는 각이에요. 남은 부분을 구해요.', [180 - part]: '전체는 180°가 아니에요. 문제에 나온 큰 각의 크기를 보세요.', [a + 10]: '받아내림을 했는지 확인해 보세요.', _: `전체 ${big}에서 ${part}을 빼 보세요.` },
        steps: [
            { q: '㉠을 구하는 식은 무엇일까요?', choices: r.shuffle([`${big}° - ${part}°`, `${big}° + ${part}°`]), a: `${big}° - ${part}°`, why: { _: '㉠은 큰 각에서 한 부분을 덜어 낸 나머지예요.' }, exp: '전체에서 아는 부분을 빼요.' },
            { q: '수를 빼면 얼마일까요?', eq: `${big} - ${part} = □`, a, why: { _: '일의 자리부터 빼고 받아내림을 확인해 보세요.' }, exp: `${big} - ${part} = ${a}이니까 ${a}°예요.` },
        ],
        exp: `${big}° - ${part}° = ${a}°예요.`,
    };
};
const straight = (r) => {
    const parts = r.bool() ? [fives(r, 30, 150)] : r.until(() => [fives(r, 30, 90), fives(r, 30, 90)], ([x, y]) => x + y <= 145);
    const known = parts.reduce((s, n) => s + n, 0);
    const a = 180 - known;
    if (a === known) return straight(r);
    const two = parts.length === 2;
    const order = r.shuffle([...parts.map((n) => [n, `${n}°`]), [a, '㉠', 'a']]).map(([n, l, f]) => [n, l, f ?? (l === `${parts[0]}°` ? 'soft' : 'b')]);
    return {
        q: '반듯한 선 위에 각을 이어 놓았어요. ㉠의 각도를 구하세요.', a, unit: '°', pic: joined(order),
        why: { [known]: '아는 각의 크기예요. 반듯한 선을 이루려면 얼마가 더 필요할까요?', [Math.abs(90 - known)]: '90°가 아니라 180°에서 빼야 해요. 반듯한 선은 직각 두 개예요.', [360 - known]: '반듯한 선은 180°예요. 직각 두 개를 이어 붙인 것과 같아요.', ...(two && { [180 - parts[0]]: '각 하나만 뺐어요. 아는 각이 하나 더 있어요.', [180 - parts[1]]: '각 하나만 뺐어요. 아는 각이 하나 더 있어요.' }), _: '모두 합하면 180°예요. 아는 각을 빼 보세요.' },
        steps: [
            { q: '반듯한 선은 직각 두 개와 같아요. 몇 도일까요?', eq: '90 + 90 = □', a: 180, unit: '°', why: { _: '90을 두 번 더해 보세요.' }, exp: '반듯한 선은 180°예요.' },
            ...(two ? [{ q: '아는 두 각을 더하면 몇 도일까요?', eq: `${parts[0]} + ${parts[1]} = □`, a: known, unit: '°', why: { _: '일의 자리부터 더해 보세요.' }, exp: `${known}°예요.` }] : []),
            { q: '180에서 아는 각을 빼면 얼마일까요?', eq: `180 - ${known} = □`, a, unit: '°', why: { _: '일의 자리부터 받아내림에 주의해서 빼 보세요.' }, exp: `㉠은 ${a}°예요.` },
        ],
        exp: `반듯한 선은 180°예요. ${180} - ${known} = ${a}이니까 ㉠은 ${a}°예요.`,
    };
};
const apart = pic(340, 132, [...angle(20, 118, 0, 40, { len: 100, arc: 36, label: '40°', far: 24 }), ...angle(200, 118, 0, 60, { len: 100, arc: 41, fill: 'a', label: '60°', far: 20 })]);
const lesson4 = {
    warm: [pickKind],
    explore: {
        say: '40°인 각과 60°인 각을 꼭짓점과 변이 맞닿게 이어 붙여 보세요.', q: '이어 붙인 큰 각은 몇 도일까요?',
        tap: { label: '이어 붙이기', n: 1, pic: (n) => (n ? joined([[40, '40°'], [60, '60°']]) : apart) }, a: 100, unit: '°',
        why: { 20: '두 각의 차예요. 이어 붙이면 더 커져요.', _: '40°에서 60°만큼 더 벌어졌어요. 두 수를 더해 보세요.' }, exp: '40°에 60°를 더해서 100°예요.',
    },
    show: [
        { say: '두 각을 이어 붙이면 각도의 합이 돼요. 자연수처럼 더해요.', pic: joined([[40, '40°'], [60, '60°']]), eq: '40° + 60° = 100°' },
        { say: '큰 각에서 한 부분을 덜어 내면 각도의 차가 돼요.', pic: joined([[70, '70°'], [50, '㉠']], { whole: '전체 120°' }), eq: '120° - 70° = 50°' },
        { say: '직각 두 개를 이어 붙이면 반듯한 선이 돼요. 반듯한 선은 180°예요.', pic: joined([[90, '90°'], [90, '90°']]), eq: '90° + 90° = 180°' },
        { say: '그래서 반듯한 선 위의 각은 180°에서 빼서 구할 수 있어요.', pic: joined([[130, '130°'], [50, '㉠']]), eq: '180° - 130° = 50°' },
    ],
    make: [plus, minus, straight],
    remember: '각도도 수처럼 더하고 빼요. 반듯한 선은 180°예요.',
};

// --- 5. 삼각형의 세 각의 합
const FILLS = ['soft', 'a', 'b'];
const pickTriangle = (r) => r.until(() => [fives(r, 30, 110), fives(r, 30, 110)], ([a, b]) => { const c = 180 - a - b; return c >= 30 && c <= 110 && new Set([a, b, c]).size === 3; });
const triangle = (a, b, labels, opts) => pic(320, 160, corners(trianglePoints(a, b, [20, 10, 280, 136]), labels, opts));
const third = (r) => {
    const [a, b] = pickTriangle(r);
    const c = 180 - a - b;
    const order = r.shuffle([[a, `${a}°`], [b, `${b}°`], [c, '㉠']]);
    return {
        q: '삼각형에서 ㉠의 각도를 구하세요.', a: c, unit: '°', pic: triangle(order[0][0], order[1][0], order.map(([, label]) => label)),
        why: {
            [a + b]: `두 각을 더한 것까지는 맞아요. 180°가 되려면 얼마가 더 필요할까요?`, [180 - a]: '각 하나만 뺐어요. 아는 각이 하나 더 있어요.', [180 - b]: '각 하나만 뺐어요. 아는 각이 하나 더 있어요.',
            [360 - a - b]: '삼각형의 세 각의 합은 360°가 아니에요. 반듯한 선의 각도를 떠올려 보세요.', [c + 10]: '받아내림을 확인하며 다시 빼 보세요.', _: '세 각을 모두 더하면 180°예요. 아는 두 각을 빼 보세요.',
        },
        steps: [
            { q: '삼각형의 세 각을 모두 더하면 몇 도일까요?', a: 180, unit: '°', why: { 360: '세 조각을 모으면 한 바퀴가 아니라 반듯한 선이 되었어요.', _: '세 조각을 모으면 반듯한 선이 되었어요.' }, exp: '세 각의 합은 180°예요.' },
            { q: '아는 두 각을 더하면 몇 도일까요?', eq: `${a} + ${b} = □`, a: a + b, unit: '°', why: { _: '일의 자리부터 더해 보세요.' }, exp: `${a + b}°예요.` },
            { q: '180에서 그 수를 빼면 얼마일까요?', eq: `180 - ${a + b} = □`, a: c, unit: '°', why: { _: '일의 자리부터 빼 보세요. 받아내림이 있는지도 살펴보세요.' }, exp: `㉠은 ${c}°예요.` },
        ],
        exp: `180° - ${a}° - ${b}° = ${c}°예요.`,
    };
};
const whichThree = (r) => {
    const [a, b] = pickTriangle(r);
    const c = 180 - a - b;
    const write = (list) => list.map((n) => `${n}°`).join(', ');
    const right = write([a, b, c]);
    const [x, y] = [write([a, b, c + 10]), write([a, b + 20, c])];
    const z = write([a, b, c - 10]);
    const choices = r.shuffle([right, x, r.bool() ? y : z]);
    const sumOf = (said) => said.split(',').reduce((s, n) => s + parseInt(n, 10), 0);
    return {
        q: '삼각형의 세 각이 될 수 있는 것을 고르세요.', choices, a: right, why: (said) => `세 각을 더하면 ${sumOf(said)}°예요. 삼각형의 세 각의 합과 견주어 보세요.`,
        steps: [
            { q: '삼각형의 세 각의 합은 몇 도일까요?', a: 180, unit: '°', why: { _: '직각 두 개를 더한 만큼이에요.' }, exp: '180°예요.' },
            ...choices.filter((one) => one !== right).slice(0, 1).map((one) => ({ q: '이 세 각을 더하면 몇 도일까요?', eq: one, a: sumOf(one), unit: '°', why: { _: '앞의 두 각을 먼저 더하고, 남은 각을 더해 보세요.' }, exp: `${sumOf(one)}°라서 삼각형이 될 수 없어요.` })),
            { q: '이 세 각을 더하면 몇 도일까요?', eq: right, a: 180, unit: '°', why: { _: '앞의 두 각을 먼저 더하고, 남은 각을 더해 보세요.' }, exp: '180°니까 삼각형의 세 각이 될 수 있어요.' },
        ],
        exp: `${right}를 더하면 180°예요.`,
    };
};
const outside = (r) => {
    const [a, b] = r.until(() => pickTriangle(r), ([x, y]) => 180 - x - y !== y && y < 100);
    const c = 180 - a - b;
    const points = trianglePoints(a, b, [20, 10, 200, 134]);
    const [x, y] = points[1];
    return {
        q: '삼각형의 한 변을 길게 늘였어요. ㉠의 각도를 구하세요.', a: 180 - b, unit: '°',
        pic: pic(320, 160, [wedge(x, y, 26, 0, 180 - b, 'a'), line(x, y, 306, y), ...corners(points, [`${a}°`, '', `${c}°`]), text(...end(x, y, (180 - b) / 2, 42), '㉠', { size: 15, bold: true })]),
        why: {
            [b]: '삼각형 안쪽의 각을 구했어요. ㉠은 그 옆의 바깥쪽 각이에요. 한 번 더 빼요.', [180 - a]: '각 하나만 뺐어요. ㉠ 옆의 안쪽 각부터 구해 보세요.', [180 - c]: '각 하나만 뺐어요. ㉠ 옆의 안쪽 각부터 구해 보세요.', _: '먼저 ㉠ 옆에 있는 삼각형 안쪽의 각을 구해 보세요.',
        },
        steps: [
            { q: '㉠ 옆에 있는 삼각형 안쪽의 각은 몇 도일까요?', eq: `180 - ${a} - ${c} = □`, a: b, unit: '°', why: { _: '세 각의 합 180°에서 아는 두 각을 차례로 빼요.' }, exp: `안쪽 각은 ${b}°예요.` },
            { q: '안쪽 각과 ㉠이 만나 반듯한 선이 돼요. 둘을 더하면 몇 도일까요?', a: 180, unit: '°', why: { _: '반듯한 선은 직각 두 개와 같아요.' }, exp: '180°예요.' },
            { q: '㉠은 몇 도일까요?', eq: `180 - ${b} = □`, a: 180 - b, unit: '°', why: { _: '반듯한 선에서 안쪽 각을 빼요.' }, exp: `㉠은 ${180 - b}°예요.` },
        ],
        exp: `안쪽 각이 ${b}°이고 반듯한 선은 180°라서 ㉠은 ${180 - b}°예요.`,
    };
};
// The corners cut off a shape are put together one after another
const gather = (points, sizes, n, { centre, r, base = false }) => {
    let at = 0;
    return [
        ...corners(points, [], { fills: sizes.map((_, i) => (i < n ? 'none' : [...FILLS, 'c'][i])), arc: 26 }),
        ...(base ? [line(centre[0] - r - 40, centre[1], centre[0] + r + 40, centre[1], 'dash')] : []),
        ...sizes.flatMap((size, i) => { const item = i < n ? [wedge(...centre, r, at, at + size, [...FILLS, 'c'][i], 'line'), text(...end(...centre, at + size / 2, r * 0.62), ['①', '②', '③', '④'][i], { size: 14 })] : []; at += size; return item; }),
    ];
};
const tearTriangle = (n) => {
    const points = trianglePoints(70, 50, [90, 8, 160, 112]);
    return pic(340, 208, gather(points, [70, 50, 60], n, { centre: [170, 196], r: 58, base: true }));
};
const lesson5 = {
    warm: [straight],
    explore: {
        say: '삼각형의 세 각을 잘라 한 점에 모아 보세요.', q: '세 각을 모으면 반듯한 선이 돼요. 세 각의 합은 몇 도일까요?',
        tap: { label: '각 하나 옮기기', n: 3, pic: tearTriangle }, a: 180, unit: '°',
        why: { 90: '직각 하나보다 넓어요. 반듯한 선은 직각 두 개예요.', 360: '한 바퀴가 아니라 반듯한 선이에요. 직각 두 개를 더해 보세요.', _: '반듯한 선은 직각 두 개와 같아요. 90°를 두 번 더해 보세요.' }, exp: '반듯한 선이 되니까 세 각의 합은 180°예요.',
    },
    show: [
        { say: '세 각을 한 점에 모으면 반듯한 선이 돼요.', pic: tearTriangle(3), eq: '세 각의 합 = 180°' },
        { say: '작은 삼각형도, 큰 삼각형도 세 각의 합은 똑같이 180°예요.', pic: pic(340, 140, [...corners(trianglePoints(60, 40, [10, 60, 110, 70]), ['', '', '']), ...corners(trianglePoints(60, 40, [130, 10, 200, 120]), ['60°', '40°', '80°'])]), eq: '60° + 40° + 80° = 180°' },
        { say: '두 각을 알면 나머지 한 각을 구할 수 있어요.', pic: triangle(50, 60, ['50°', '60°', '㉠']), eq: '50° + 60° + ㉠ = 180°' },
        { say: '180°에서 아는 두 각을 빼면 돼요.', pic: triangle(50, 60, ['50°', '60°', '70°']), eq: '180° - 50° - 60° = 70°' },
    ],
    make: [third, whichThree, outside],
    remember: '삼각형은 크기와 모양이 달라도 세 각의 합이 180°예요.',
};

// --- 6. 사각형의 네 각의 합
const pickQuad = (r) => r.until(() => { const [a, b, c] = range(3).map(() => fives(r, 60, 125)); return [a, b, c, 360 - a - b - c]; }, (list) => list[3] >= 60 && list[3] <= 125 && new Set(list).size === 4);
const quad = (list, labels, more = []) => { const points = quadPoints(list, [30, 10, 260, 140]); return pic(320, 160, [...corners(points, labels), ...(more === true ? [line(...points[0], ...points[2], 'help')] : [])]); };
const fourth = (r) => {
    const list = pickQuad(r);
    const at = r.int(0, 3);
    const known = list.filter((_, i) => i !== at);
    const [a, total] = [list[at], known[0] + known[1] + known[2]];
    return {
        q: '사각형에서 ㉠의 각도를 구하세요.', a, unit: '°', pic: quad(list, list.map((n, i) => (i === at ? '㉠' : `${n}°`))),
        why: {
            [total]: '아는 세 각의 합이에요. 네 각의 합이 되려면 얼마가 더 필요할까요?', [360 - known[0] - known[1]]: '각 하나를 덜 뺐어요. 아는 각은 세 개예요.', [Math.abs(180 - total)]: '180°는 삼각형의 세 각의 합이에요. 사각형은 삼각형 두 개로 나뉘어요.', [a + 10]: '받아내림을 확인하며 다시 계산해 보세요.',
            _: '네 각을 모두 더하면 360°예요. 아는 세 각을 빼 보세요.',
        },
        steps: [
            { q: '사각형의 네 각을 모두 더하면 몇 도일까요?', a: 360, unit: '°', why: { 180: '삼각형 하나의 합이에요. 사각형에는 삼각형이 두 개 들어 있어요.', _: '삼각형 두 개의 각을 더해 보세요.' }, exp: '180°가 두 번이라서 360°예요.' },
            { q: '아는 세 각을 더하면 몇 도일까요?', eq: `${known.join(' + ')} = □`, a: total, unit: '°', why: { _: '앞의 두 각을 먼저 더하고, 남은 각을 더해 보세요.' }, exp: `${total}°예요.` },
            { q: '360에서 그 수를 빼면 얼마일까요?', eq: `360 - ${total} = □`, a, unit: '°', why: { _: '일의 자리부터 받아내림에 주의해서 빼 보세요.' }, exp: `㉠은 ${a}°예요.` },
        ],
        exp: `아는 세 각의 합은 ${total}°예요. 360 - ${total} = ${a}이니까 ㉠은 ${a}°예요.`,
    };
};
const twoLeft = (r) => {
    const list = pickQuad(r);
    const hidden = r.pick([[0, 1], [1, 2], [0, 2], [2, 3]]);
    const known = list.filter((_, i) => !hidden.includes(i));
    const [a, total] = [360 - known[0] - known[1], known[0] + known[1]];
    return {
        q: '사각형에서 ㉠과 ㉡의 각도의 합을 구하세요.', a, unit: '°', pic: quad(list, list.map((n, i) => (hidden[0] === i ? '㉠' : hidden[1] === i ? '㉡' : `${n}°`))),
        why: { [total]: '아는 두 각의 합이에요. 네 각의 합에서 빼야 해요.', [Math.abs(180 - total)]: '180°는 삼각형의 세 각의 합이에요. 사각형은 삼각형 두 개로 나뉘어요.', [360 - known[0]]: '각 하나만 뺐어요. 아는 각이 하나 더 있어요.', [360 - known[1]]: '각 하나만 뺐어요. 아는 각이 하나 더 있어요.', _: '㉠과 ㉡을 따로 구하지 않아도 돼요. 네 각의 합에서 아는 두 각을 빼 보세요.' },
        steps: [
            { q: '아는 두 각을 더하면 몇 도일까요?', eq: `${known[0]} + ${known[1]} = □`, a: total, unit: '°', why: { _: '일의 자리부터 더해 보세요.' }, exp: `${total}°예요.` },
            { q: '사각형의 네 각의 합은 몇 도일까요?', a: 360, unit: '°', why: { 180: '삼각형 하나의 합이에요. 사각형에는 삼각형이 두 개 있어요.', _: '180°를 두 번 더해 보세요.' }, exp: '360°예요.' },
            { q: '남은 두 각의 합은 얼마일까요?', eq: `360 - ${total} = □`, a, unit: '°', why: { _: '일의 자리부터 받아내림에 주의해서 빼 보세요.' }, exp: `㉠과 ㉡의 합은 ${a}°예요.` },
        ],
        exp: `네 각의 합 360°에서 아는 두 각을 빼면 ${a}°예요.`,
    };
};
const QUAD = [75, 80, 95, 110];
const tearQuad = (n) => pic(340, 170, gather(quadPoints(QUAD, [10, 20, 170, 130]), QUAD, n, { centre: [265, 85], r: 58 }));
const lesson6 = {
    warm: [third],
    explore: {
        say: '사각형을 삼각형 두 개로 나누어 보세요.', q: '삼각형 두 개의 각을 모두 더하면 몇 도일까요?',
        tap: { label: '마주 보는 꼭짓점 잇기', n: 1, pic: (n) => quad(QUAD, [], n > 0) }, a: 360, unit: '°',
        why: { 180: '삼각형 하나의 세 각의 합이에요. 삼각형이 두 개 있어요.', 720: '두 번 더하면 되는데 네 번 더했어요. 삼각형은 두 개예요.', _: '삼각형 하나의 세 각의 합은 180°예요. 두 번 더해 보세요.' }, exp: '180°를 두 번 더해서 360°예요.',
    },
    show: [
        { say: '마주 보는 꼭짓점을 이으면 삼각형이 두 개 생겨요.', pic: quad(QUAD, [], true), eq: '180° + 180° = 360°' },
        { say: '네 각을 잘라 한 점에 모으면 빈틈없이 한 바퀴가 돼요.', pic: tearQuad(4), eq: '네 각의 합 = 360°' },
        { say: '직사각형도 그래요. 직각이 네 개니까 90°를 네 번 더해요.', pic: pic(320, 130, [poly([[60, 10], [260, 10], [260, 120], [60, 120]]), ...rightMark(60, 120, 0), ...rightMark(260, 120, 90), ...rightMark(260, 10, 180), ...rightMark(60, 10, 270), text(160, 65, '직각이 4개', { size: 15 })]), eq: '90° × 4 = 360°' },
        { say: '세 각을 알면 360°에서 빼서 나머지 한 각을 구해요.', pic: quad([80, 70, 100, 110], ['80°', '70°', '100°', '㉠']), eq: '360° - 80° - 70° - 100° = 110°' },
    ],
    make: [fourth, twoLeft],
    remember: '사각형은 삼각형 두 개로 나뉘어서 네 각의 합이 360°예요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6];
