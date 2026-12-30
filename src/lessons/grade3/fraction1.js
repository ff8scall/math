import { arrow, card, circle, grid, LABELS, line, numberLine, pic, pie, poly, range, rect, strip, sum, text } from '../kit.js';
import { strips, whyOf, wrongChoices } from './pics1.js';

// --- 1. 똑같이 나누기
const INTO = { 2: '둘로', 3: '셋으로', 4: '넷으로', 5: '다섯으로', 6: '여섯으로', 8: '여덟으로' };
// Shapes in a 120 x 120 frame cut into pieces of the given sizes
const bars = (sizes, isDown) => { const all = sum(sizes); let at = 0; return sizes.map((s) => { const [from, w] = [at, (s / all) * 96]; at += w; return isDown ? rect(24, 12 + from, 72, w, 'white') : rect(12 + from, 30, w, 60, 'white'); }); };
const slices = (n) => [circle(60, 60, 46, 'white'), range(n - 1, 1).map((i) => { const x = 14 + (92 * i) / n - (n === 2 ? 14 : 0); const h = Math.sqrt(46 ** 2 - (x - 60) ** 2); return line(x, 60 - h, x, 60 + h); })].flat();
const evenCut = (r, n) => r.pick([() => bars(range(n).map(() => 1)), () => bars(range(n).map(() => 1), true), ...(n > 2 ? [() => pie(60, 60, 46, n)] : []), ...(n === 4 || n === 6 ? [() => range(n).map((i) => rect(60 - n * 9 + (i % (n / 2)) * 36, 24 + Math.floor(i / (n / 2)) * 36, 36, 36, 'white'))] : [])])();
const unevenCuts = (r, n) => r.shuffle([bars(range(n).map((i) => (i === 0 ? 1 : 2.2))), bars(range(n).map((i) => (i === n - 1 ? 2.6 : 1)), true), slices(n)]);
const findEven = (r) => {
    const n = r.int(2, 4);
    const [bad1, bad2] = unevenCuts(r, n);
    const other = n + r.pick(n === 2 ? [1, 2] : [-1, 1]);
    const all = r.shuffle([[evenCut(r, n), 'right'], [bad1, 'size'], [bad2, 'size'], [evenCut(r, other), 'count']]);
    const cards = all.map(([items], i) => card(LABELS[i], 120, 120, items));
    const at = all.findIndex(([, kind]) => kind === 'right');
    const why = Object.fromEntries(all.map(([, kind], i) => [LABELS[i], kind === 'size' ? `조각은 ${n}개지만 크기가 서로 달라요. 겹쳐 보면 꼭 맞을까요?` : `크기는 같지만 조각이 ${other}개예요. 조각의 수를 세어 보세요.`]));
    const withN = all.flatMap(([, kind], i) => (kind === 'count' ? [] : [i]));
    return {
        q: `똑같이 ${INTO[n]} 나눈 것은 무엇일까요?`, choices: cards, a: LABELS[at], why,
        steps: [
            { q: `조각이 ${n}개인 것을 모두 고르세요. 크기는 달라도 괜찮아요.`, input: 'pick', choices: cards, a: withN.map((i) => LABELS[i]), why: { _: `조각을 하나씩 짚으며 세어 보세요. ${n}조각인 것이 세 개 있어요.` }, exp: '이 가운데 크기가 모두 같은 것을 찾으면 돼요.' },
            { q: '조각을 겹쳤을 때 모두 꼭 맞는 것은 무엇일까요?', choices: withN.map((i) => cards[i]), a: LABELS[at], why, exp: '조각의 모양과 크기가 모두 같아요.' },
        ],
        exp: `조각이 ${n}개이고, 모양과 크기가 모두 같아요.`,
    };
};
const NAMES = ['㉠', '㉡', '㉢'];
const cutWhere = (r) => {
    const cols = r.pick([6, 8, 10, 12]);
    const rows = r.int(2, 3);
    const half = cols / 2;
    const cell = Math.min(34, 300 / cols);
    const spots = r.until(() => { const [left, right] = [range(half - 1, 1), range(half - 1, half + 1)].map((side) => r.shuffle(side)); return r.pick([[left[0], right[0]], left.slice(0, 2), right.slice(0, 2)]); }, (two) => two.every(Boolean));
    const lines = [half, ...spots].sort((a, b) => a - b);
    const x = (320 - cols * cell) / 2;
    const draw = (shade) => pic(320, rows * cell + 44, [grid(x, 32, cell, rows, cols, { soft: (_, c) => shade && c < half }), rect(x, 32, cols * cell, rows * cell), lines.map((c, i) => [line(x + c * cell, 24, x + c * cell, 38 + rows * cell, 'help'), text(x + c * cell, 12, NAMES[i], { size: 16, bold: true })])]);
    const at = lines.indexOf(half);
    return {
        q: '떡을 똑같이 둘로 나누려고 해요. 어느 점선을 따라 자를까요?', pic: draw(false), choices: NAMES, a: NAMES[at],
        why: Object.fromEntries(lines.map((c, i) => [NAMES[i], `왼쪽은 한 줄에 ${c}칸, 오른쪽은 ${cols - c}칸이에요. 두 쪽이 같아야 해요.`])),
        steps: [
            { q: '한 줄은 모두 몇 칸일까요?', a: cols, unit: '칸', why: { _: '맨 윗줄을 왼쪽부터 끝까지 세어 보세요.' }, exp: `한 줄에 ${cols}칸이에요.` },
            { q: `${cols}칸을 똑같이 둘로 나누면 한쪽은 몇 칸일까요?`, eq: `${cols} ÷ 2 = □`, a: half, unit: '칸', pic: draw(true), why: { _: `2 × □ = ${cols}을 떠올려 보세요.` }, exp: `왼쪽에 ${half}칸이 오는 점선을 고르면 돼요.` },
        ],
        exp: `양쪽이 모두 한 줄에 ${half}칸이라 크기가 같아요.`,
    };
};
const cakePic = (v) => pic(320, 112, [rect(10, 14, 300, 62, 'soft'), rect(10, 14, v * 25, 62, 'a'), line(10 + v * 25, 4, 10 + v * 25, 86, 'help'), text(10 + v * 12.5, 98, '민지'), text(10 + v * 12.5 + 150, 98, '준호')]);

const lesson1 = {
    warm: [{ q: '쿠키 8개를 2명이 똑같이 나누면 한 명이 몇 개씩 받을까요?', eq: '8 ÷ 2 = □', a: 4, unit: '개', why: { 6: '빼지 않아요. 두 명이 같은 수를 받아야 해요.', 2: '2는 사람 수예요. 한 명이 받는 수를 찾아요.', _: '2 × □ = 8을 떠올려 보세요.' }, exp: '2 × 4 = 8이니까 4개씩이에요.' }],
    explore: {
        say: '민지와 준호가 케이크를 나누어 먹어요. 칼을 움직여 보세요.', q: '두 사람의 몫이 똑같아지게 자르세요.',
        slide: { min: 1, max: 11, step: 1, start: 3, pic: cakePic, label: () => '칼을 밀어 보세요' }, a: 6,
        why: (v) => (Number(v) < 6 ? '준호의 몫이 더 커요. 칼을 오른쪽으로 옮겨 보세요.' : '민지의 몫이 더 커요. 칼을 왼쪽으로 옮겨 보세요.'), exp: '가운데를 자르면 두 조각의 크기가 같아요.',
    },
    show: [
        { say: '색종이를 두 조각으로 잘랐어요. 그런데 크기가 달라요. 똑같이 나눈 것이 아니에요.', pic: pic(320, 100, [rect(40, 15, 80, 70, 'soft'), rect(120, 15, 160, 70, 'a')]) },
        { say: '두 조각의 크기가 같아요. 겹치면 꼭 맞아요. 똑같이 둘로 나눈 거예요.', pic: pic(320, 100, [rect(40, 15, 120, 70, 'soft'), rect(160, 15, 120, 70, 'a')]) },
        { say: '모두 똑같이 넷으로 나눈 것이에요. 나누는 방법은 여러 가지예요.', pic: pic(320, 110, [range(4).map((i) => rect(12 + i * 21, 14, 21, 84, 'soft')), range(4).map((i) => rect(118 + (i % 2) * 42, 14 + Math.floor(i / 2) * 42, 42, 42, 'soft')), [[[224, 14], [308, 14]], [[308, 14], [308, 98]], [[308, 98], [224, 98]], [[224, 98], [224, 14]]].map((edge) => poly([...edge, [266, 56]], 'soft'))]) },
        { say: '원을 세로로 자르면 가운데가 더 넓어요. 가운데 점에서 나누어야 똑같아요.', pic: pic(320, 120, [slices(3).map((item) => ({ ...item, ...(item.t === 'line' ? { x1: item.x1 + 20, x2: item.x2 + 20 } : { x: item.x + 20 }) })), pie(240, 60, 46, 3).map((item) => ({ ...item, fill: 'soft' }))]) },
    ],
    make: [findEven, cutWhere],
    types: ['g3-equal-parts:1'],
    remember: '조각을 겹쳐서 모두 꼭 맞아야 똑같이 나눈 거예요.',
};

// --- 2. 분수
const shapeOf = (r, d) => r.pick([...(d <= 8 ? ['pie'] : []), 'strip', ...(d % 2 === 0 && d > 2 ? ['grid'] : [])]);
const fractionPic = (kind, n, d, { isPaint = false } = {}) => {
    if (kind === 'pie') return pic(180, 180, pie(90, 90, 82, d, { filled: n, paint: isPaint }), { px: 210 });
    if (kind === 'grid') return pic((d / 2) * 52 + 16, 120, grid(8, 8, 52, 2, d / 2, { soft: (row, c) => row * (d / 2) + c < n, paint: isPaint }).map((item) => ({ ...item, style: 'line' })));
    return pic(320, 66, strip(8, 8, 304, 50, d, isPaint ? { from: 0 } : { filled: n }));
};
const some = (r, low = 3, high = 9) => r.until(() => { const d = r.int(low, high); return [r.int(1, d - 1), d]; }, ([n, d]) => n * 2 !== d);
const writeFraction = (r) => {
    const [n, d] = some(r);
    const figure = fractionPic(shapeOf(r, d), n, d);
    const right = `${n}/${d}`;
    return {
        q: '색칠한 부분은 전체의 얼마일까요? 분수로 쓰세요.', pic: figure, a: right,
        why: whyOf(right, [
            [`${n}/${d - n}`, '색칠하지 않은 조각만 아래에 썼어요. 아래에는 전체 조각의 수를 써요.'], [`${d}/${n}`, '위와 아래가 바뀌었어요. 전체 조각의 수를 아래에 써요.'],
            [`${d - n}/${d}`, '색칠하지 않은 부분을 썼어요. 색칠한 조각을 세어 보세요.'], [`${d - n}/${n}`, '아래에는 전체 조각의 수, 위에는 색칠한 조각의 수를 써요.'], [String(n), '색칠한 조각의 수만 썼어요. 전체가 몇 조각인지도 나타내요.'],
        ], '먼저 전체가 몇 조각인지 세어 아래에 쓰고, 색칠한 조각을 위에 써요.'),
        steps: [
            { q: '전체를 똑같이 몇 조각으로 나누었을까요?', a: d, unit: '조각', why: { [d - n]: '색칠한 조각까지 모두 세어요.', [n]: '색칠하지 않은 조각까지 모두 세어요.', _: '색칠한 것과 하지 않은 것을 모두 세어요.' }, exp: `모두 ${d}조각이에요. 이 수를 아래에 써요.` },
            { q: '색칠한 조각은 몇 조각일까요?', a: n, unit: '조각', why: { [d - n]: '그건 색칠하지 않은 조각이에요.', _: '색칠한 조각만 세어요.' }, exp: `${n}조각이에요. 이 수를 위에 써요.` },
            { q: `전체 ${d}조각 가운데 ${n}조각을 바르게 쓴 분수는 무엇일까요?`, ...wrongChoices(r, right, [[`${d}/${n}`, '전체 조각의 수가 아래로 가야 해요.'], [`${n}/${d - n}`, '아래에는 전체 조각의 수를 써요.']]), exp: `${right}이에요.` },
        ],
        exp: `전체 ${d}조각 가운데 ${n}조각이라 ${right}이에요.`,
    };
};
const paintIt = (r) => {
    const [n, d] = some(r);
    return {
        q: `전체의 ${n}/${d}만큼 칠하세요.`, input: 'parts', pic: fractionPic(shapeOf(r, d), 0, d, { isPaint: true }), a: range(n),
        why: (key) => { const count = key ? key.split(',').length : 0; return count === d - n ? '남겨 둘 칸의 수만큼 칠했어요. 위에 쓴 수를 다시 보세요.' : count === d ? '전체를 다 칠했어요. 위에 쓴 수만큼만 칠해요.' : count < n ? '아직 모자라요. 위에 쓴 수만큼 칠해요.' : '너무 많이 칠했어요. 위에 쓴 수만큼만 칠해요.'; },
        steps: [
            { q: `${n}/${d}에서 전체를 나눈 조각의 수는 무엇일까요?`, choices: r.shuffle([n, d]), a: d, why: { [n]: '그 수는 위에 있어요. 전체를 나눈 수는 아래에 써요.' }, exp: `아래의 ${d}이 전체를 나눈 수예요.` },
            { q: '그러면 몇 칸을 칠해야 할까요?', a: n, unit: '칸', why: { [d]: '그건 전체 칸의 수예요. 위에 쓴 수를 보세요.', [d - n]: '그건 남는 칸의 수예요. 위에 쓴 수를 보세요.', _: '분수에서 위에 쓴 수를 보세요.' }, exp: `위의 ${n}이 칠할 칸의 수예요. 어느 칸을 칠해도 돼요.` },
        ],
        exp: `똑같이 나눈 ${d}칸 가운데 ${n}칸을 칠하면 돼요.`,
    };
};
const bigFraction = (x, y, top, bottom) => [text(x, y - 24, top, { size: 32, bold: true }), line(x - 20, y, x + 20, y, 'bold'), text(x, y + 26, bottom, { size: 32, bold: true })];

const lesson2 = {
    warm: [cutWhere],
    explore: {
        say: '피자를 똑같이 4조각으로 나누었어요. 그중 3조각을 먹었어요.', q: '먹은 만큼 3조각을 칠해 보세요.', input: 'parts', pic: fractionPic('pie', 0, 4, { isPaint: true }), a: [0, 1, 2],
        why: (key) => (key.split(',').length === 4 ? '4조각은 피자 전체예요. 3조각만 칠해요.' : '칠한 조각을 세어 보세요. 3조각이 되어야 해요.'), exp: '전체 4조각 가운데 3조각이에요. 이것을 분수로 쓸 수 있어요.',
    },
    show: [
        { say: '전체를 똑같이 4로 나눈 것 가운데 3이에요. 4분의 3이라고 읽어요.', pic: pic(320, 130, [pie(90, 65, 56, 4, { filled: 3 }), bigFraction(230, 64, 3, 4)]) },
        { say: '아래의 수는 전체를 나눈 조각의 수예요. 분모라고 해요.', pic: pic(320, 130, [pie(90, 65, 56, 4, { filled: 3 }), bigFraction(210, 64, 3, 4), text(238, 92, '분모: 전체', { size: 14, anchor: 'start' })]), eq: '분모 4' },
        { say: '위의 수는 그 가운데 몇 조각인지 나타내요. 분자라고 해요.', pic: pic(320, 130, [pie(90, 65, 56, 4, { filled: 3 }), bigFraction(210, 64, 3, 4), text(238, 40, '분자: 부분', { size: 14, anchor: 'start' }), text(238, 92, '분모: 전체', { size: 14, anchor: 'start' })]), eq: '분자 3' },
        { say: '전체 5칸 가운데 2칸이면 2/5예요. 색칠하지 않은 부분은 3/5이에요.', pic: fractionPic('strip', 2, 5), eq: '색칠한 부분 2/5' },
        { say: '크기가 다르게 나누면 분수로 나타낼 수 없어요. 꼭 똑같이 나누어야 해요.', pic: pic(320, 66, [rect(8, 8, 44, 50, 'soft'), rect(52, 8, 130, 50, 'white'), rect(182, 8, 130, 50, 'white')]), eq: '색칠한 부분은 1/3이 아니에요' },
    ],
    make: [writeFraction, paintIt],
    types: ['g3-equal-parts:2'],
    remember: '분모는 전체를 똑같이 나눈 수, 분자는 그 가운데 몇 조각인지예요.',
};

// --- 3. 분모가 같은 분수의 크기
const sameBottom = (r) => {
    const d = r.int(5, 9);
    const [a, b] = r.shuffle(range(d - 1, 1)).slice(0, 2);
    const isBig = r.bool();
    const best = isBig ? Math.max(a, b) : Math.min(a, b);
    const worse = a + b - best;
    const figure = strips([[`${a}/${d}`, d, a], [`${b}/${d}`, d, b]]);
    return {
        q: `더 ${isBig ? '큰' : '작은'} 분수는 무엇일까요?`, choices: [`${a}/${d}`, `${b}/${d}`], a: `${best}/${d}`,
        why: { [`${worse}/${d}`]: `한 칸의 크기는 모두 같아요. ${a}칸과 ${b}칸 가운데 어느 쪽이 더 ${isBig ? '큰가요' : '작은가요'}?` },
        steps: [
            { q: '두 분수의 한 칸은 크기가 같을까요?', pic: strips([[null, d, 1], [null, d, 1]]), choices: ['같아요', '달라요'], a: '같아요', why: { 달라요: '두 분수의 분모가 같아요. 같은 띠를 똑같은 수로 나누었어요.' }, exp: `둘 다 ${d}으로 나눈 한 칸이라 크기가 같아요.` },
            { q: `그림에서 더 ${isBig ? '많이' : '적게'} 색칠한 분수는 몇 칸일까요?`, pic: figure, a: best, unit: '칸', why: { _: '두 띠의 색칠한 칸을 세어 견주어 보세요.' }, exp: `${best}칸이에요. 그래서 ${best}/${d}이 더 ${isBig ? '커요' : '작아요'}.` },
        ],
        exp: `한 칸의 크기가 같으니 칸 수를 견주어요. ${best}칸이 ${worse}칸보다 ${isBig ? '커요' : '작아요'}.`,
    };
};
const biggerThan = (r) => {
    const d = r.int(7, 9);
    const at = r.int(3, d - 3);
    const names = (list) => list.map((n) => `${n}/${d}`);
    const right = r.shuffle(range(d - at - 1, at + 1)).slice(0, 2);
    const wrong = r.shuffle(range(at - 1, 1)).slice(0, 2);
    const choices = r.shuffle(names([...right, ...wrong]));
    return {
        q: `${at}/${d}보다 큰 분수를 모두 고르세요.`, input: 'pick', choices, a: names(right),
        why: (key) => (names(wrong).some((one) => key.split(',').includes(one)) ? `${at}/${d}보다 작은 것이 들어 있어요. 분자가 ${at}보다 큰지 보세요.` : '맞는 것이 더 있어요. 분자를 하나씩 견주어 보세요.'),
        steps: [
            { q: '분모가 모두 같아요. 무엇을 견주면 될까요?', choices: ['분자', '분모'], a: '분자', why: { 분모: '분모는 모두 같아요. 다른 수를 견주어야 해요.' }, exp: '한 칸의 크기가 같으니 몇 칸인지, 곧 분자를 견주어요.' },
            { q: `고를 분수의 분자는 몇보다 커야 할까요?`, pic: strips([[`${at}/${d}`, d, at]]), a: at, why: { [d]: '그건 분모예요. 색칠한 칸을 세어 보세요.', _: '그림에서 색칠한 칸을 세어 보세요.' }, exp: `분자가 ${at}보다 큰 것을 모두 고르면 돼요.` },
        ],
        exp: `분자가 ${at}보다 큰 ${right.sort((a, b) => a - b).map((n) => `${n}/${d}`).join(', ')}이 더 커요.`,
    };
};

const lesson3 = {
    warm: [writeFraction],
    explore: {
        say: '위의 띠는 3/5만큼 칠했어요. 아래 띠도 칠해 보세요.', q: '위의 띠보다 딱 한 칸 더 길게 만드세요.',
        slide: { min: 0, max: 5, step: 1, start: 1, pic: (v) => strips([['3/5', 5, 3], [v ? `${v}/5` : '', 5, v]]), label: () => '아래 띠를 밀어 보세요' }, a: 4, unit: '칸',
        why: { 3: '위와 길이가 같아요. 한 칸 더 칠해요.', 5: '두 칸이나 더 길어요. 한 칸만 더 칠해요.', _: '위의 띠가 더 길어요. 아래 띠를 더 칠해요.' }, exp: '4/5는 3/5보다 한 칸만큼 더 커요.',
    },
    show: [
        { say: '3/5과 4/5를 견주어요. 두 띠 모두 똑같이 5칸으로 나누었어요.', pic: strips([['3/5', 5, 3], ['4/5', 5, 4]]), eq: '3/5   4/5' },
        { say: '한 칸은 모두 1/5이에요. 한 칸의 크기가 같아요.', pic: strips([['1/5', 5, 1], ['1/5', 5, 1]]), eq: '한 칸 = 1/5' },
        { say: '1/5이 3개일 때보다 4개일 때 더 커요. 그래서 4/5가 더 커요.', pic: strips([['3/5', 5, 3], ['4/5', 5, 4]]), eq: '3/5 < 4/5' },
        { say: '분모가 같으면 분자가 클수록 큰 분수예요.', pic: strips([['2/7', 7, 2], ['5/7', 7, 5], ['6/7', 7, 6]]), eq: '2/7 < 5/7 < 6/7' },
    ],
    make: [sameBottom, biggerThan],
    types: ['g3-compare-fractions:2'],
    remember: '분모가 같으면 한 칸의 크기가 같아서, 분자가 클수록 커요.',
};

// --- 4. 단위분수의 크기
const unitFractions = (r) => {
    const [a, b] = r.until(() => [r.int(2, 9), r.int(2, 9)], ([x, y]) => Math.abs(x - y) >= 1 && x !== y);
    const isBig = r.bool();
    const best = isBig ? Math.min(a, b) : Math.max(a, b);
    const worse = a + b - best;
    return {
        q: `더 ${isBig ? '큰' : '작은'} 분수는 무엇일까요?`, choices: [`1/${a}`, `1/${b}`], a: `1/${best}`,
        why: { [`1/${worse}`]: `같은 띠를 ${a}칸과 ${b}칸으로 나누어 보세요. 많이 나눌수록 한 칸은 어떻게 될까요?` },
        steps: [
            { q: '같은 띠를 더 많은 칸으로 나누면 한 칸은 어떻게 될까요?', choices: ['커져요', '작아져요'], a: '작아져요', why: { 커져요: '피자를 여러 명이 나눌수록 한 조각은 어떻게 될까요?' }, exp: '많이 나눌수록 한 칸이 작아져요.' },
            { q: `한 칸이 더 ${isBig ? '긴' : '짧은'} 띠는 몇 칸으로 나눈 띠일까요?`, pic: strips([[`1/${a}`, a, 1], [`1/${b}`, b, 1]]), choices: [`${a}칸`, `${b}칸`], a: `${best}칸`, why: { _: '두 띠에서 색칠한 한 칸의 길이를 견주어 보세요.' }, exp: `그래서 1/${best}이 더 ${isBig ? '커요' : '작아요'}.` },
        ],
        exp: `${best}칸으로 나눈 한 칸이 ${worse}칸으로 나눈 한 칸보다 ${isBig ? '커요' : '작아요'}.`,
    };
};
const unitOrder = (r) => {
    const isUp = r.bool();
    const list = r.until(() => r.shuffle(range(9, 2)).slice(0, 3), (one) => [...one].sort((x, y) => (isUp ? y - x : x - y)).join() !== one.join());
    const sorted = [...list].sort((x, y) => (isUp ? y - x : x - y));
    return {
        q: `${isUp ? '작은' : '큰'} 분수부터 차례로 누르세요.`, input: 'order', choices: list.map((n) => `1/${n}`), a: sorted.map((n) => `1/${n}`),
        why: (key) => (key === [...sorted].reverse().map((n) => `1/${n}`).join() ? '차례가 거꾸로예요. 분모가 크면 한 칸이 작아져요.' : '한 띠를 몇 칸으로 나누는지 생각해 보세요. 많이 나눌수록 한 칸이 작아요.'),
        steps: [
            { q: '가장 많은 칸으로 나눈 분수는 무엇일까요?', choices: list.map((n) => `1/${n}`), a: `1/${Math.max(...list)}`, why: { _: '분모가 가장 큰 것을 찾아요.' }, exp: `1/${Math.max(...list)}이 가장 작은 분수예요.` },
            { q: '한 칸이 가장 큰 분수는 무엇일까요?', pic: strips(list.map((n) => [`1/${n}`, n, 1])), choices: list.map((n) => `1/${n}`), a: `1/${Math.min(...list)}`, why: { _: '색칠한 한 칸의 길이를 견주어 보세요.' }, exp: `1/${Math.min(...list)}이 가장 큰 분수예요. 남은 하나는 가운데예요.` },
        ],
        exp: `분모가 작을수록 커요. 차례는 ${sorted.map((n) => `1/${n}`).join(', ')}이에요.`,
    };
};

const lesson4 = {
    warm: [sameBottom],
    explore: {
        say: '똑같은 띠를 점점 더 많이 나누어 보세요. 색칠한 한 칸을 살펴보세요.', q: '더 많이 나눌수록 한 칸은 어떻게 되나요?',
        tap: { label: '한 칸 더 많이 나누기', n: 3, pic: (k) => strips(range(k + 1, 2).map((n) => [`1/${n}`, n, 1])) }, choices: ['점점 커져요', '점점 작아져요', '그대로예요'], a: '점점 작아져요',
        why: { '점점 커져요': '색칠한 칸의 길이를 위에서 아래로 견주어 보세요.', 그대로예요: '색칠한 칸의 오른쪽 끝이 어떻게 달라지는지 보세요.' }, exp: '띠의 길이는 같은데 여러 칸으로 나누니 한 칸이 작아져요.',
    },
    show: [
        { say: '분자가 1인 분수를 단위분수라고 해요. 똑같이 나눈 것 가운데 하나예요.', pic: strips([['1/2', 2, 1], ['1/3', 3, 1], ['1/4', 4, 1]]), eq: '1/2, 1/3, 1/4' },
        { say: '1/3과 1/5을 견주어요. 5가 3보다 크니까 1/5이 더 클까요?', eq: '1/3   1/5' },
        { say: '그림을 보세요. 5칸으로 나눈 한 칸이 더 작아요.', pic: strips([['1/3', 3, 1], ['1/5', 5, 1]]), eq: '1/3 > 1/5' },
        { say: '피자를 3명이 나눌 때보다 5명이 나눌 때 한 조각이 더 작은 것과 같아요.', pic: pic(320, 130, [pie(85, 60, 50, 3, { filled: 1 }), pie(235, 60, 50, 5, { filled: 1 }), text(85, 122, '3명', { size: 14 }), text(235, 122, '5명', { size: 14 })]) },
    ],
    make: [unitFractions, unitOrder],
    types: ['g3-compare-fractions:3'],
    remember: '단위분수는 분모가 클수록 작아요. 많이 나눌수록 한 칸이 작아지니까요.',
};

// --- 5. 소수 한 자리
const point = (n) => `${Math.floor(n / 10)}.${n % 10}`;
// Full bars of ten and one part of a bar
const tenths = (n, { isPaint = false } = {}) => {
    const rows = Math.max(1, Math.ceil(n / 10));
    return pic(320, rows * 40 + 4, range(rows).map((i) => strip(8, 6 + i * 40, 304, 30, 10, isPaint ? { from: 0 } : { filled: Math.min(10, n - i * 10) })));
};
const barToDecimal = (r) => {
    const n = r.pick([r.int(2, 9), r.int(11, 19), r.int(21, 29)]);
    const [whole, rest] = [Math.floor(n / 10), n % 10];
    return {
        q: `띠 하나가 1이에요. 색칠한 부분을 소수로 쓰세요.`, pic: tenths(n), a: point(n), pad: 'decimal',
        why: whyOf(point(n), [
            [n, '작은 칸 하나는 1이 아니라 0.1이에요.'], [`${rest}.${whole}`, '점의 앞과 뒤가 바뀌었어요. 가득 찬 띠의 수를 앞에 써요.'], [`0.${n}`, '작은 칸 10개가 모이면 1이에요. 가득 찬 띠를 앞에 써요.'],
            [`${whole + 1}.${rest}`, '맨 아래 띠는 가득 차지 않았어요. 가득 찬 띠만 앞에 써요.'], [`0.${rest}`, '가득 찬 띠도 세어 앞에 써요.'], [point(n + 1), '색칠한 칸을 하나 더 세었어요.'], [point(n - 1), '색칠한 칸을 하나 덜 세었어요.'],
        ], '가득 찬 띠의 수를 점 앞에, 남은 작은 칸의 수를 점 뒤에 써요.'),
        steps: [
            { q: '작은 칸 하나는 얼마일까요?', choices: ['1', '0.1'], a: '0.1', pic: tenths(1), why: { 1: '띠 전체가 1이에요. 작은 칸은 1을 10으로 나눈 것이에요.' }, exp: '1을 똑같이 10으로 나눈 한 칸은 0.1이에요.' },
            { q: '가득 찬 띠는 몇 개일까요?', a: whole, unit: '개', why: { _: '10칸을 모두 색칠한 띠만 세어요. 없으면 0이에요.' }, exp: whole ? `그래서 점 앞에 ${whole}을 써요.` : '그래서 점 앞에 0을 써요.' },
            { q: '가득 차지 않은 띠에 색칠한 작은 칸은 몇 개일까요?', a: rest, unit: '개', why: { _: '맨 아래 띠에서 색칠한 칸만 세어요.' }, exp: `0.1이 ${rest}개예요. 점 뒤에 ${rest}을 써서 ${point(n)}이에요.` },
        ],
        exp: whole ? `${whole}과 0.${rest}만큼이라 ${point(n)}이에요.` : `0.1이 ${rest}개라서 ${point(n)}이에요.`,
    };
};
const toDecimal = (r) => {
    const n = r.until(() => r.int(12, 98), (v) => v % 10 && v % 11);
    const [whole, rest] = [Math.floor(n / 10), n % 10];
    const kind = r.int(0, 2);
    const [q, unit] = [[`${whole}cm ${rest}mm는 몇 cm일까요? 소수로 쓰세요.`, 'cm'], [`0.1이 ${n}개이면 얼마일까요? 소수로 쓰세요.`, ''], [`${rest}/10를 소수로 쓰세요.`, '']][kind];
    if (kind === 2) {
        return {
            q: `${rest}/10과 같은 소수를 쓰세요.`, pic: tenths(rest), a: point(rest), pad: 'decimal',
            why: whyOf(point(rest), [[rest, '한 칸은 1이 아니라 0.1이에요. 전체 띠가 1이에요.'], [`${rest}.0`, '칸의 수는 점 뒤에 써요.'], [`${rest}.1`, '칸의 수는 점 뒤에 써요. 점 앞에는 가득 찬 띠의 수를 써요.']], '1/10이 0.1이에요. 0.1이 몇 개인지 세어 보세요.'),
            steps: [
                { q: '1/10을 소수로 쓰면 무엇일까요?', choices: ['0.1', '1.0', '10'], a: '0.1', pic: tenths(1), why: { _: '1을 똑같이 10으로 나눈 한 칸이에요. 1보다 작아요.' }, exp: '1/10은 0.1과 같아요.' },
                { q: `${rest}/10에는 1/10이 몇 개 있을까요?`, a: rest, unit: '개', pic: tenths(rest), why: { _: '색칠한 칸을 세어 보세요. 분자와 같아요.' }, exp: `0.1이 ${rest}개니까 ${point(rest)}이에요.` },
            ],
            exp: `1/10이 0.1이니까 ${rest}/10은 ${point(rest)}이에요.`,
        };
    }
    return {
        q, a: point(n), unit, pad: 'decimal',
        why: whyOf(point(n), [
            [n, kind ? '0.1이 10개이면 1이에요. 1이 몇 개 나오는지 보세요.' : 'mm로 바꾸었어요. cm로 나타내려면 점이 필요해요.'], [`${rest}.${whole}`, '점의 앞과 뒤가 바뀌었어요.'], [`0.${n}`, '점 뒤에는 숫자를 하나만 써요. 10개가 모이면 1이 돼요.'], [whole + rest, '더하지 않아요. 1이 몇 개, 0.1이 몇 개인지 나누어 써요.'], [`0.${rest}`, `${whole}도 점 앞에 써야 해요.`],
        ], kind ? '0.1이 10개이면 1이에요. 10개씩 묶어 보세요.' : '1mm는 0.1cm예요. cm의 수를 점 앞에 써요.'),
        steps: kind ? [
            { q: '0.1이 10개이면 얼마일까요?', a: 1, pic: tenths(10), why: { '0.10': '작은 칸 10개가 모이면 띠 하나가 가득 차요. 띠 하나는 얼마인가요?', _: '작은 칸 10개가 모이면 띠 하나가 가득 차요.' }, exp: '0.1이 10개이면 1이에요.' },
            { q: `0.1이 ${n}개이면 1은 몇 번 나올까요?`, a: whole, unit: '번', why: { _: `${n}은 10이 몇 개인지 보세요.` }, exp: `${n}은 10이 ${whole}개, 낱개가 ${rest}개예요. 그래서 ${point(n)}이에요.` },
        ] : [
            { q: '1mm는 몇 cm일까요?', choices: ['0.1cm', '10cm', '1cm'], a: '0.1cm', why: { _: '1cm를 똑같이 10으로 나눈 한 칸이 1mm예요. 1cm보다 짧아요.' }, exp: '1mm는 0.1cm예요.' },
            { q: `그러면 ${rest}mm는 몇 cm일까요?`, a: `0.${rest}`, unit: 'cm', pad: 'decimal', why: { [rest]: `${rest}mm는 ${rest}cm보다 훨씬 짧아요.`, _: `0.1이 ${rest}개예요.` }, exp: `0.${rest}cm예요. ${whole}cm와 이어서 ${point(n)}cm예요.` },
        ],
        exp: kind ? `0.1이 ${whole * 10}개이면 ${whole}, ${rest}개이면 0.${rest}이라서 ${point(n)}이에요.` : `${whole}cm와 0.${rest}cm를 더하니까 ${point(n)}cm예요.`,
    };
};

const lesson5 = {
    warm: [paintIt],
    explore: {
        say: '띠 하나가 1이에요. 1을 똑같이 10칸으로 나누었어요.', q: '전체의 3/10만큼 칠해 보세요.', input: 'parts', pic: tenths(0, { isPaint: true }), a: [0, 1, 2],
        why: (key) => (key.split(',').length < 3 ? '아직 모자라요. 10칸 가운데 3칸을 칠해요.' : '너무 많이 칠했어요. 10칸 가운데 3칸만 칠해요.'), exp: '10칸 가운데 3칸, 3/10이에요. 이것을 0.3이라고도 써요.',
    },
    show: [
        { say: '1을 똑같이 10으로 나눈 하나는 1/10이에요. 0.1이라고 쓰고 영 점 일이라고 읽어요.', pic: tenths(1), eq: '1/10 = 0.1' },
        { say: '0.1이 3개이면 0.3이에요. 가운데 점을 소수점이라고 해요.', pic: tenths(3), eq: '3/10 = 0.3' },
        { say: '0.1이 10개 모이면 띠가 가득 차서 1이 돼요.', pic: tenths(10), eq: '0.1이 10개 = 1' },
        { say: '1보다 0.4만큼 더 큰 수는 1.4예요. 일 점 사라고 읽어요.', pic: tenths(14), eq: '1과 0.4 → 1.4' },
        { say: '1mm는 1cm를 똑같이 10으로 나눈 하나예요. 그래서 0.1cm예요.', eq: '3cm 7mm = 3.7cm' },
    ],
    make: [barToDecimal, toDecimal],
    types: ['g3-read-decimal:2'],
    remember: '1을 똑같이 10으로 나눈 하나가 0.1이에요. 0.1이 10개 모이면 1이에요.',
};

// --- 6. 소수의 크기 비교
const decimalLine = (from, to, marks) => {
    const l = numberLine(24, 50, 290, from * 10, to * 10, range((to - from) * 10 + 1, from * 10).map((v) => [v, v % 10 ? undefined : v / 10]), 14);
    return pic(340, 82, [l.items, marks.map(([v, name]) => [arrow(l.at(v), 22, l.at(v), 42), text(l.at(v), 12, name, { size: 14, bold: true })])]);
};
const compare = (r) => {
    const isSame = r.bool();
    const [a, b] = r.until(() => { const w = r.int(0, 6); return isSame ? [w * 10 + r.int(1, 9), w * 10 + r.int(1, 9)] : [w * 10 + r.int(5, 9), (w + r.int(1, 2)) * 10 + r.int(1, 4)]; }, ([x, y]) => Math.abs(x - y) >= 2);
    const [big, small] = [Math.max(a, b), Math.min(a, b)];
    const from = Math.floor(small / 10);
    const to = Math.floor(big / 10) + 1;
    return {
        q: '더 큰 소수는 무엇일까요?', choices: r.shuffle([point(a), point(b)]), a: point(big),
        why: { [point(small)]: isSame ? '점 앞의 수가 같아요. 점 뒤의 수를 견주어 보세요.' : `점 뒤의 수보다 점 앞의 수를 먼저 보세요. ${Math.floor(small / 10)}과 ${Math.floor(big / 10)}이에요.` },
        steps: [
            { q: '무엇을 가장 먼저 견주어야 할까요?', choices: ['점 앞의 수', '점 뒤의 수'], a: '점 앞의 수', why: { '점 뒤의 수': '1이 몇 개인지가 더 중요해요. 점 앞의 수가 1의 개수예요.' }, exp: isSame ? `점 앞의 수가 ${from}으로 같아요. 그러면 점 뒤의 수를 견주어요.` : `점 앞의 수가 ${Math.floor(small / 10)}과 ${Math.floor(big / 10)}으로 달라요.` },
            { q: `수직선에서 더 오른쪽에 있는 수는 무엇일까요?`, pic: decimalLine(from, to, [[small, point(small)], [big, point(big)]]), choices: [point(small), point(big)], a: point(big), why: { _: '수직선에서는 오른쪽으로 갈수록 커져요.' }, exp: `${point(big)}이 더 오른쪽에 있으니 더 커요.` },
        ],
        exp: isSame ? `점 앞의 수가 같고, ${big % 10}이 ${small % 10}보다 커서 ${point(big)}이 더 커요.` : `점 앞의 수가 더 큰 ${point(big)}이 더 커요.`,
    };
};
const orderThree = (r) => {
    const isUp = r.bool();
    const list = r.until(() => { const w = r.int(1, 5); return r.shuffle([w * 10 + r.int(1, 8), w * 10 + r.int(2, 9), (w + r.pick([1, -1])) * 10 + r.int(1, 9)]); }, (one) => new Set(one).size === 3 && [...one].sort((x, y) => (isUp ? x - y : y - x)).join() !== one.join());
    const sorted = [...list].sort((x, y) => (isUp ? x - y : y - x));
    const [low, high] = [Math.min(...list), Math.max(...list)];
    return {
        q: `${isUp ? '작은' : '큰'} 수부터 차례로 누르세요.`, input: 'order', choices: list.map(point), a: sorted.map(point),
        why: (key) => (key === [...sorted].reverse().map(point).join() ? `차례가 거꾸로예요. ${isUp ? '작은' : '큰'} 수부터 눌러요.` : '점 앞의 수를 먼저 견주고, 같으면 점 뒤의 수를 견주어요.'),
        steps: [
            { q: '가장 큰 수는 무엇일까요?', choices: list.map(point), a: point(high), why: { _: '점 앞의 수가 가장 큰 것을 찾아요. 같은 것이 둘이면 점 뒤를 보세요.' }, exp: `${point(high)}이 가장 커요.` },
            { q: '가장 작은 수는 무엇일까요?', choices: list.map(point), a: point(low), why: { _: '점 앞의 수가 가장 작은 것을 찾아요. 같은 것이 둘이면 점 뒤를 보세요.' }, exp: `${point(low)}이 가장 작아요. 남은 하나는 가운데예요.` },
        ],
        exp: `차례는 ${sorted.map(point).join(', ')}이에요.`,
    };
};

const lesson6 = {
    warm: [barToDecimal],
    explore: {
        say: '0.8에서 시작해 0.1씩 앞으로 가 보세요. 0.9 다음은 무엇일까요?', q: '화살표가 가리키는 수는 무엇인가요?',
        tap: { label: '0.1만큼 가기', n: 4, pic: (k) => decimalLine(0, 2, [[8 + k, k === 0 ? '0.8' : '']]) }, a: '1.2', pad: 'decimal',
        why: { 0.12: '0.9 다음은 1이에요. 1을 지나 몇 칸 더 갔나요?', 0.4: '0.4만큼 앞으로 갔어요. 화살표가 있는 곳의 수를 읽어요.', 12: '큰 눈금 1을 조금 지났어요. 12보다 훨씬 작아요.', 2: '1에서 작은 눈금으로 2칸 더 간 곳이에요. 소수로 써요.', _: '큰 눈금 1에서 작은 눈금으로 몇 칸 더 갔는지 세어 보세요.' }, exp: '1에서 0.1씩 두 칸 더 가서 1.2예요.',
    },
    show: [
        { say: '1.9와 2.3을 견주어요. 9가 3보다 크니까 1.9가 더 클까요?', eq: '1.9   2.3' },
        { say: '수직선에서 2.3이 더 오른쪽에 있어요. 그래서 2.3이 더 커요.', pic: decimalLine(1, 3, [[19, '1.9'], [23, '2.3']]), eq: '1.9 < 2.3' },
        { say: '점 앞의 수를 먼저 견주어요. 1보다 2가 크니까 2.3이 더 커요.', pic: pic(320, 90, [text(100, 32, '1 . 9', { size: 26 }), text(220, 32, '2 . 3', { size: 26 }), rect(69, 12, 23, 40, 'none', 'help'), rect(189, 12, 23, 40, 'none', 'help'), text(160, 76, '먼저 여기를 견주어요', { size: 14 })]), eq: '1 < 2' },
        { say: '점 앞의 수가 같으면 점 뒤의 수를 견주어요.', pic: decimalLine(2, 3, [[24, '2.4'], [27, '2.7']]), eq: '2.4 < 2.7' },
        { say: '0.1의 개수로 생각해도 돼요. 2.4는 24개, 2.7은 27개예요.', eq: '24개 < 27개' },
    ],
    make: [compare, orderThree],
    types: ['g3-decimal-fraction:3'],
    remember: '점 앞의 수를 먼저 견주고, 같으면 점 뒤의 수를 견주어요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6];
