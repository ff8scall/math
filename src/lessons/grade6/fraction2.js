import { frac, gcd, lcm, line, pic, pie, range, rect, show } from '../kit.js';
import { compareBars, cutBar, flip, fracKeys, phrase, rateBar, raw } from './pics2.js';

const mixed = ([n, d]) => (n > d && n % d ? `${Math.floor(n / d)} ${n % d}/${d}` : raw([n, d]));

// --- 1. 분모가 같은 분수의 나눗셈
const CUTS = [
    { q: (a, b) => `리본 ${a}m를 ${b}m씩 자르면 몇 도막이 될까요?`, unit: '도막', word: '도막' },
    { q: (a, b) => `주스 ${a}L를 한 컵에 ${b}L씩 따르면 몇 컵이 될까요?`, unit: '컵', word: '컵' },
    { q: (a, b) => `찰흙 ${a}kg을 ${b}kg씩 떼면 몇 덩이가 될까요?`, unit: '덩이', word: '번' },
];
const sameWhole = (r) => {
    const [d, each, k] = r.until(() => [r.int(5, 13), r.int(2, 5), r.int(2, 5)], ([x, y, z]) => y * z < x && gcd(y * z, x) === 1 && y !== z);
    const n = each * k;
    const { q, unit, word } = r.pick(CUTS);
    return {
        q: q(`${n}/${d}`, `${each}/${d}`), eq: `${n}/${d} ÷ ${each}/${d} = □`, pic: cutBar({ n, d, each, total: `${n}/${d}` }), a: k, unit,
        why: {
            [n - each]: `${n}에서 ${each}을 한 번 뺐어요. ${each}칸씩 몇 번 덜어 낼 수 있는지 세어요.`,
            [each]: `${each}은 한 번에 덜어 내는 칸 수예요. 덜어 내는 횟수를 세어요.`,
            [n]: `${n}은 1/${d}이 모두 몇 개인지예요. 그것을 ${each}개씩 묶어요.`,
            ...fracKeys([k, d], `분모 ${d}은 한 칸의 크기일 뿐이에요. 묶음의 수에는 분모가 붙지 않아요.`),
            _: `그림에서 ${each}칸씩 묶으며 몇 묶음인지 세어 보세요.`,
        },
        steps: [
            { q: `${n}/${d}은 1/${d}이 몇 개일까요?`, a: n, unit: '개', pic: cutBar({ n, d, total: `${n}/${d}` }), why: { [d]: '분모는 1을 나눈 칸 수예요. 색칠한 칸을 세어요.', _: '색칠한 칸을 세어 보세요.' }, exp: `한 칸이 1/${d}이고 ${n}칸이에요.` },
            { q: `${each}/${d}은 1/${d}이 몇 개일까요?`, a: each, unit: '개', pic: cutBar({ n: each, d, total: `${each}/${d}` }), why: { [d]: '분모는 1을 나눈 칸 수예요. 색칠한 칸을 세어요.', _: '색칠한 칸을 세어 보세요.' }, exp: `한 칸이 1/${d}이고 ${each}칸이에요.` },
            { q: `${n}칸을 ${each}칸씩 덜어 내면 몇 번 덜어 낼 수 있을까요?`, eq: `${n} ÷ ${each} = □`, a: k, unit: '번', pic: cutBar({ n, d, each, made: k, word }), why: { [n - each]: '한 번만 덜어 냈어요. 남는 칸이 없을 때까지 덜어 내요.', _: '색이 바뀔 때마다 한 묶음이에요.' }, exp: `${n} ÷ ${each} = ${k}이에요.` },
        ],
        exp: `1/${d}짜리 칸 ${n}개를 ${each}개씩 나누는 것과 같아요. ${n} ÷ ${each} = ${k}이에요.`,
    };
};
const sameFraction = (r) => {
    const [d, a, b] = r.until(() => [r.int(5, 11), r.int(3, 10), r.int(2, 5)], ([x, y, z]) => y < x && z < y && y % z > 0 && gcd(y, x) === 1 && gcd(z, x) === 1 && gcd(y, z) === 1);
    const [times, rest] = [Math.floor(a / b), a % b];
    return {
        q: '분자끼리 나누어 몫을 분수로 나타내세요.', eq: `${a}/${d} ÷ ${b}/${d} = □`, pic: cutBar({ n: a, d, total: `${a}/${d}` }), a: show([a, b]),
        why: {
            [times]: `${times}번 덜어 내고 ${rest}칸이 남아요. 남은 칸이 ${b}칸의 몇 분의 몇인지도 써요.`,
            ...fracKeys([b, a], `거꾸로 나누었어요. 나누어지는 수는 ${a}/${d}이에요.`),
            ...fracKeys([a, b * d], `분모 ${d}은 한 칸의 크기예요. 칸 수끼리만 나누어요.`),
            ...fracKeys([a - b, d], '빼지 않아요. 몇 번 덜어 낼 수 있는지 구해요.'),
            [`${times} ${rest}/${d}`]: `남은 ${rest}칸은 한 번에 덜어 내는 ${b}칸과 견주어야 해요.`,
            _: `${a}칸을 ${b}칸씩 나눈다고 생각하고 ${a} ÷ ${b}의 몫을 분수로 써요.`,
        },
        steps: [
            { q: `${a}칸에서 ${b}칸씩 온전히 몇 번 덜어 낼 수 있을까요?`, a: times, unit: '번', pic: cutBar({ n: a, d, each: b, made: times }), why: { [times + 1]: `마지막에는 ${b}칸이 안 돼요. 온전한 묶음만 세어요.`, _: '색칠된 묶음의 수를 세어 보세요.' }, exp: `${times}번 덜어 내고 ${rest}칸이 남아요.` },
            { q: `남은 ${rest}칸은 한 번에 덜어 내는 ${b}칸의 몇 분의 몇일까요?`, a: `${rest}/${b}`, pic: cutBar({ n: a, d, each: b, made: times, rest: '남은 칸' }), why: { ...fracKeys([rest, d], `1이 아니라 ${b}칸과 견주어요.`), _: `분모는 ${b}, 분자는 남은 칸 수예요.` }, exp: `${b}칸 가운데 ${rest}칸이니까 ${rest}/${b}이에요. 모두 ${times}번과 ${rest}/${b}번이에요.` },
        ],
        exp: `${a} ÷ ${b} = ${a}/${b}이에요. ${times}번과 ${rest}/${b}번이니까 ${show([a, b])}이라고 써도 같아요.`,
    };
};

const lesson1 = {
    warm: [
        { q: '6/7은 1/7이 몇 개일까요?', pic: cutBar({ n: 6, d: 7, total: '6/7' }), a: 6, unit: '개', why: { 7: '7은 1을 나눈 칸 수예요. 색칠한 칸을 세어 보세요.', _: '색칠한 칸을 세어 보세요.' }, exp: '한 칸이 1/7이고 6칸이에요.' },
        { q: '6에서 2씩 몇 번 덜어 낼 수 있을까요?', eq: '6 ÷ 2 = □', a: 3, unit: '번', why: { 4: '2를 한 번만 뺐어요. 0이 될 때까지 덜어 내요.', _: '6 - 2 - 2 - 2 = 0을 떠올려 보세요.' }, exp: '6에서 2를 세 번 덜어 내면 0이에요.' },
    ],
    explore: {
        say: '리본이 6/7m 있어요. 2/7m씩 잘라 보세요.', q: '모두 몇 도막이 되었나요?',
        tap: { label: '2/7m씩 자르기', n: 3, pic: (k) => cutBar({ n: 6, d: 7, each: 2, made: k, total: '6/7m', word: '도막' }) },
        a: 3, unit: '도막', why: { 2: '2는 한 도막의 칸 수예요. 도막의 수를 세어요.', 6: '6은 칸의 수예요. 두 칸이 한 도막이에요.', _: '색이 바뀔 때마다 한 도막이에요.' }, exp: '2/7m씩 3도막이 되었어요.',
    },
    show: [
        { say: '6/7 ÷ 2/7는 “6/7에서 2/7를 몇 번 덜어 낼 수 있나?”를 묻는 식이에요.', pic: compareBars([[6, 7], [2, 7]]), eq: '6/7 ÷ 2/7 = □' },
        { say: '한 칸은 1/7이에요. 6/7은 6칸, 2/7는 2칸이에요. 칸의 크기가 같아요.', pic: cutBar({ n: 6, d: 7, each: 2, total: '6/7' }), eq: '6칸을 2칸씩' },
        { say: '2칸씩 덜어 내면 3번 만에 남는 것이 없어요. 그래서 분자끼리 나누면 돼요.', pic: cutBar({ n: 6, d: 7, each: 2, made: 3, total: '6/7' }), eq: '6/7 ÷ 2/7 = 6 ÷ 2 = 3' },
        { say: '5/7를 2/7씩 덜어 내면 2번 덜어 내고 한 칸이 남아요.', pic: cutBar({ n: 5, d: 7, each: 2, made: 2, total: '5/7', rest: '한 칸' }), eq: '5/7 ÷ 2/7 = 5 ÷ 2' },
        { say: '남은 한 칸은 2칸의 1/2이에요. 그래서 2번과 1/2번, 몫은 2 1/2이에요.', pic: cutBar({ n: 5, d: 7, each: 2, made: 2, total: '5/7', rest: '1/2번' }), eq: '5 ÷ 2 = 5/2 = 2 1/2' },
    ],
    make: [sameWhole, sameFraction],
    remember: '분모가 같으면 한 칸의 크기가 같으니까 분자끼리 나누면 돼요.',
};

// --- 2. 분모가 다른 분수의 나눗셈
const unlike = (r, [a, b], [c, d]) => {
    const m = lcm(b, d);
    const [A, C] = [(a * m) / b, (c * m) / d];
    const answer = show([A, C]);
    const isWhole = A % C === 0;
    const change = ([n, k], N) => ({
        q: `${n}/${k}을 분모가 ${m}인 분수로 바꾸면 분자는 얼마일까요?`, eq: `${n}/${k} = □/${m}`, a: N,
        why: { [n]: `분모에 ${m / k}을 곱했으니 분자에도 ${m / k}을 곱해야 크기가 같아요.`, [n + m - k]: '더하지 않아요. 분모와 분자에 같은 수를 곱해요.', _: `분모 ${k}에 얼마를 곱하면 ${m}일까요? 분자에도 같은 수를 곱해요.` },
        exp: `분모와 분자에 ${m / k}을 곱하면 ${N}/${m}이에요.`,
    });
    return {
        q: '분모를 같게 만들어 계산하세요.', eq: `${a}/${b} ÷ ${c}/${d} = □`, pic: compareBars([[a, b], [c, d]]), a: answer, pad: 'fraction',
        why: {
            ...fracKeys([a, c], '분모가 다른데 분자끼리 나누었어요. 먼저 칸의 크기를 같게 만들어요.'),
            ...fracKeys([C, A], '거꾸로 나누었어요. 앞의 수를 뒤의 수로 나누어요.'),
            ...fracKeys([a * c, b * d], '두 분수를 곱했어요. 나눗셈은 몇 번 덜어 내는지 구하는 거예요.'),
            ...fracKeys([A, C * m], `분모 ${m}은 한 칸의 크기예요. 통분한 다음에는 분자끼리만 나누어요.`),
            _: `두 분수를 분모가 ${m}인 분수로 바꾼 다음 분자끼리 나누어 보세요.`,
        },
        steps: [
            ...(b === m ? [] : [change([a, b], A)]), ...(d === m ? [] : [change([c, d], C)]),
            { q: '이제 분자끼리 나누어 보세요.', eq: `${A}/${m} ÷ ${C}/${m} = □`, a: answer, pad: 'fraction', pic: compareBars([[A, m], [C, m]]), why: { ...fracKeys([C, A], '앞의 분자를 뒤의 분자로 나누어요.'), _: `${A} ÷ ${C}의 몫을 구해요. 나누어떨어지지 않으면 분수로 써요.` }, exp: `${A} ÷ ${C} = ${answer}이에요.` },
        ],
        exp: `${A}/${m} ÷ ${C}/${m} = ${A} ÷ ${C} = ${isWhole ? answer : `${A}/${C}`}이에요.${!isWhole && answer !== `${A}/${C}` ? ` ${answer}이라고 써도 같아요.` : ''}`,
    };
};
const proper = (r, low, high) => r.until(() => { const d = r.int(low, high); return [r.int(1, d - 1), d]; }, ([n, d]) => gcd(n, d) === 1);
const unlikeWhole = (r) => unlike(r, ...r.until(() => [proper(r, 2, 8), proper(r, 3, 16)], ([[a, b], [c, d]]) => { const q = (a * d) / (b * c); return b !== d && !(a === 1 && c === 1) && Number.isInteger(q) && q >= 2 && q <= 9 && lcm(b, d) <= 24; }));
const unlikeFraction = (r) => unlike(r, ...r.until(() => [proper(r, 2, 8), proper(r, 2, 8)], ([[a, b], [c, d]]) => b !== d && (a * d) % (b * c) !== 0 && lcm(b, d) <= 24 && a * d !== b * c));

// The two coloured parts stay the same while the lines move
const twoCuts = (k) => {
    const [x, one] = [62, 250];
    const row = (y, [n, d], fill) => [
        phrase(28, y + 18, `${n}/${d}`),
        rect(x, y, (one * n) / d, 34, fill, 'thin'),
        range(k).map((i) => rect(x + (one * i) / k, y, one / k, 34)),
        line(x + (one * n) / d, y - 5, x + (one * n) / d, y + 39, 'help'),
    ];
    return pic(330, 112, [row(12, [1, 2], 'soft'), row(66, [1, 3], 'a')]);
};
const lesson2 = {
    warm: [sameWhole],
    explore: {
        say: '1을 똑같은 칸으로 나누는데, 1/2도 1/3도 칸에 딱 맞게 해 보세요.', q: '1을 몇 칸으로 나누면 두 색칠이 모두 칸에 딱 맞을까요?',
        slide: { min: 2, max: 8, start: 2, pic: twoCuts, label: (k) => `1을 똑같이 ${k}칸으로 나눔`, name: '칸의 수 바꾸기' },
        a: 6, why: { 2: '1/2은 맞지만 1/3은 한 칸보다 작아요. 더 잘게 나누어 보세요.', 3: '1/3은 맞지만 1/2의 끝이 칸 가운데에 있어요.', 4: '1/2은 두 칸에 맞아요. 1/3의 끝을 보세요.', 8: '1/2은 네 칸에 맞아요. 1/3의 끝을 보세요.', _: '색칠한 두 부분의 끝이 모두 세로선에 닿는지 살펴보세요.' },
        exp: '6칸으로 나누면 1/2은 3칸, 1/3은 2칸이에요.',
    },
    show: [
        { say: '3/4 ÷ 1/8은 칸의 크기가 서로 달라요. 이대로는 칸 수를 셀 수 없어요.', pic: compareBars([[3, 4], [1, 8]]), eq: '3/4 ÷ 1/8 = □' },
        { say: '통분하면 칸의 크기가 같아져요. 3/4은 6/8이에요.', pic: compareBars([[6, 8], [1, 8]]), eq: '3/4 = 6/8' },
        { say: '6칸을 1칸씩 덜어 내니까 6번이에요.', pic: cutBar({ n: 6, d: 8, each: 1, made: 6, total: '6/8' }), eq: '6/8 ÷ 1/8 = 6 ÷ 1 = 6' },
        { say: '1/2 ÷ 1/3도 통분해요. 1/2은 3/6, 1/3은 2/6예요.', pic: compareBars([[3, 6, '3/6'], [2, 6, '2/6']]), eq: '1/2 ÷ 1/3 = 3/6 ÷ 2/6' },
        { say: '3칸을 2칸씩 덜어 내면 1번과 1/2번이에요.', pic: cutBar({ n: 3, d: 6, each: 2, made: 1, total: '3/6', rest: '1/2번' }), eq: '3 ÷ 2 = 3/2 = 1 1/2' },
    ],
    make: [unlikeWhole, unlikeFraction],
    remember: '분모가 다르면 통분해서 칸의 크기를 같게 만든 다음 분자끼리 나누어요.',
};

// --- 3. 자연수 ÷ 분수
const pizzas = (n, d, cut = n) => pic(330, 118, range(n).flatMap((i) => pie(165 + (i - (n - 1) / 2) * 106, 59, 48, i < cut ? d : 1, { filled: i < cut ? d : 1 })));
const byUnit = (r) => {
    const [n, d] = r.until(() => [r.int(2, 6), r.int(2, 8)], ([x, y]) => x !== y && x * y <= 36);
    const [q, unit] = r.pick([[`피자 ${n}판을 한 사람이 1/${d}판씩 먹으면 몇 명이 먹을 수 있을까요?`, '명'], [`주스 ${n}L를 한 병에 1/${d}L씩 담으면 몇 병이 될까요?`, '병'], [`끈 ${n}m를 1/${d}m씩 자르면 몇 도막이 될까요?`, '도막']]);
    return {
        q, eq: `${n} ÷ 1/${d} = □`, pic: cutBar({ n, d: 1, total: `${n}${unit === '명' ? '판' : unit === '병' ? 'L' : 'm'}` }), a: n * d, unit,
        why: {
            ...fracKeys([n, d], `${n}을 ${d}으로 나누었어요. 나누는 수는 ${d}이 아니라 1/${d}이에요.`),
            [d]: `${d}은 1 안에 든 개수예요. 1이 ${n}개나 있어요.`,
            [n + d]: `더하지 않아요. 1마다 ${d}개씩 나오니까 몇 배가 되는지 생각해요.`,
            _: `1 안에 1/${d}이 몇 개 들어 있는지 먼저 세어 보세요.`,
        },
        steps: [
            { q: `1 안에는 1/${d}이 몇 개 들어 있을까요?`, a: d, unit: '개', pic: cutBar({ n: d, d, total: '1' }), why: { 1: `1을 ${d}칸으로 나눈 한 칸이 1/${d}이에요. 칸을 세어 보세요.`, _: '그림의 칸을 세어 보세요.' }, exp: `1을 ${d}칸으로 나눈 한 칸이 1/${d}이에요.` },
            { q: `1마다 ${d}개씩이에요. ${n} 안에는 모두 몇 개일까요?`, eq: `${n} × ${d} = □`, a: n * d, unit: '개', pic: cutBar({ n: n * d, d, total: String(n) }), why: { [n + d]: '더하지 말고 곱해요.', _: `${d}개씩 ${n}묶음이에요.` }, exp: `${n} × ${d} = ${n * d}이에요.` },
        ],
        exp: `1 안에 ${d}개씩 들어 있으니까 ${n} × ${d} = ${n * d}이에요.`,
    };
};
const byFraction = (r) => {
    const [n, [m, d]] = r.until(() => [r.int(2, 6), proper(r, 3, 8)], ([x, [y, z]]) => y > 1 && x * z <= 40 && x !== y);
    const cells = n * d;
    const answer = show([cells, m]);
    const isWhole = cells % m === 0;
    return {
        q: `${n} 안에 ${m}/${d}이 몇 번 들어 있을까요?`, eq: `${n} ÷ ${m}/${d} = □`, pic: cutBar({ n: cells, d, total: String(n) }), a: answer, pad: 'fraction',
        why: {
            [cells]: `1/${d}이 몇 개인지까지만 구했어요. ${m}개씩 묶는 일이 남았어요.`,
            ...fracKeys([n * m, d], `${m}/${d}을 곱했어요. 나눗셈은 몇 번 들어 있는지 구하는 거예요.`),
            [cells * m]: `${m}을 곱했어요. ${m}칸이 한 묶음이니까 ${m}으로 나누어요.`,
            ...fracKeys([m, cells], `거꾸로 나누었어요. ${n}을 ${m}/${d}씩 덜어 내요.`),
            _: `${n}이 1/${d} 몇 칸인지 먼저 구하고, ${m}칸씩 묶어 보세요.`,
        },
        steps: [
            { q: `${n}은 1/${d}이 몇 개일까요?`, eq: `${n} = □/${d}`, a: cells, unit: '개', why: { [n]: `분모가 1이 아니라 ${d}이에요. 1마다 ${d}개씩 있어요.`, [n + d]: '더하지 말고 곱해요.', _: `1마다 ${d}개씩 ${n}묶음이에요.` }, exp: `${n} × ${d} = ${cells}이에요.` },
            { q: `${cells}칸을 ${m}칸씩 묶으면 몇 묶음일까요?${isWhole ? '' : ' 분수로 쓰세요.'}`, eq: `${cells} ÷ ${m} = □`, a: answer, pad: 'fraction', pic: cutBar({ n: cells, d, each: m, made: Math.floor(cells / m), word: '' }), why: { [Math.floor(cells / m)]: `남은 칸이 있어요. ${m}칸의 몇 분의 몇인지도 써요.`, _: `${cells}을 ${m}으로 나누어요.` }, exp: `${cells} ÷ ${m} = ${answer}이에요.` },
        ],
        exp: `${n} × ${d} = ${cells}칸을 ${m}칸씩 묶으면 ${cells} ÷ ${m} = ${answer}이에요.`,
    };
};
const lesson3 = {
    warm: [unlikeWhole],
    explore: {
        say: '피자 2판을 1/4판씩 나누어 먹으려고 해요. 피자를 잘라 보세요.', q: '1/4판짜리 조각이 모두 몇 개 나왔나요?',
        tap: { label: '피자 한 판 자르기', n: 2, pic: (k) => pizzas(2, 4, k) },
        a: 8, unit: '조각', why: { 4: '한 판에서 나온 조각이에요. 피자는 2판이에요.', 2: '2는 피자의 수예요. 조각의 수를 세어요.', 6: '2와 4를 더했어요. 한 판마다 4조각씩이에요.', _: '두 피자의 조각을 모두 세어 보세요.' }, exp: '한 판에 4조각씩 2판이라 8조각이에요.',
    },
    show: [
        { say: '1 안에는 1/4이 4개 들어 있어요. 그래서 1 ÷ 1/4은 4예요.', pic: pizzas(1, 4), eq: '1 ÷ 1/4 = 4' },
        { say: '2 안에는 4개씩 2묶음이 들어 있어요. 그래서 2에 4를 곱해요.', pic: pizzas(2, 4), eq: '2 ÷ 1/4 = 2 × 4 = 8' },
        { say: '이번에는 3을 3/4씩 덜어 내요. 먼저 3을 1/4짜리 칸으로 나누면 12칸이에요.', pic: cutBar({ n: 12, d: 4, total: '3' }), eq: '3 × 4 = 12' },
        { say: '3/4은 3칸이에요. 12칸을 3칸씩 묶으면 4묶음이에요.', pic: cutBar({ n: 12, d: 4, each: 3, made: 4, total: '3' }), eq: '12 ÷ 3 = 4' },
        { say: '분모를 곱해 칸 수를 구하고, 분자로 나누어 묶음 수를 구한 거예요.', pic: cutBar({ n: 12, d: 4, each: 3, made: 4, total: '3' }), eq: '3 ÷ 3/4 = 3 × 4 ÷ 3 = 4' },
        { say: '1보다 작은 수로 나누면 몫이 처음 수보다 커져요. 작은 조각은 많이 나오니까요.', eq: '2 ÷ 1/4 = 8' },
    ],
    make: [byUnit, byFraction],
    types: ['g6-pieces:2'],
    remember: '자연수에 분모를 곱하면 칸의 수, 그것을 분자로 나누면 묶음의 수가 나와요.',
};

// --- 4. 왜 뒤집어 곱할까
const RATES = [
    { q: (part, amount) => `수도를 ${part}분 동안 틀었더니 물이 ${amount}L 나왔어요. 1분 동안에는 물이 몇 L 나올까요?`, unit: 'L', one: '1분', of: '분 동안 나온 물' },
    { q: (part, amount) => `쇠막대 ${part}m의 무게가 ${amount}kg이에요. 이 쇠막대 1m의 무게는 몇 kg일까요?`, unit: 'kg', one: '1m', of: 'm의 무게' },
    { q: (part, amount) => `페인트 ${part}통으로 벽 ${amount}m²를 칠했어요. 한 통으로는 몇 m²를 칠할 수 있을까요?`, unit: 'm²', one: '1통', of: '통으로 칠한 벽' },
];
const rateWhole = (r) => {
    const [[m, d], u] = r.until(() => [proper(r, 3, 7), r.int(2, 5)], ([[y], z]) => y > 1 && y !== z);
    const amount = m * u;
    const answer = d * u;
    const { q, unit, one, of } = r.pick(RATES);
    return {
        q: q(`${m}/${d}`, amount), eq: `${amount} ÷ ${m}/${d} = □`, pic: rateBar({ m, d, top: `${amount}${unit}`, one }), a: answer, unit,
        why: {
            [u]: `한 칸, 1/${d}만큼의 양이에요. ${one}은 ${d}칸이에요.`,
            [amount * d]: `${amount}은 한 칸이 아니라 ${m}칸의 양이에요. 먼저 ${m}으로 나누어 한 칸을 구해요.`,
            ...fracKeys([amount * m, d], `${m}/${d}을 곱하면 더 작아져요. ${one}의 양은 ${amount}보다 많아야 해요.`),
            [amount * m]: `곱하는 수와 나누는 수가 바뀌었어요. 한 칸의 양부터 구해 보세요.`,
            _: `색칠한 ${m}칸이 ${amount}${unit}예요. 한 칸은 얼마일까요?`,
        },
        steps: [
            { q: `색칠한 ${m}칸이 ${amount}${unit}예요. 한 칸은 몇 ${unit}일까요?`, eq: `${amount} ÷ ${m} = □`, a: u, unit, pic: rateBar({ m, d, top: `${amount}${unit}`, one }), why: { [amount]: `${amount}은 ${m}칸 전체의 양이에요.`, _: `${amount}을 ${m}칸에 똑같이 나누어요.` }, exp: `1/${d}${of}: ${u}${unit}` },
            { q: `${one}은 모두 몇 칸일까요?`, a: d, unit: '칸', pic: rateBar({ m, d, top: `${amount}${unit}`, one, cell: `${u}`, shown: m }), why: { [m]: '색칠한 칸만 세었어요. 점선 칸도 세어요.', [d - m]: '점선 칸만 세었어요. 색칠한 칸도 세어요.', _: '점선 칸까지 모두 세어 보세요.' }, exp: `1/${d}이 ${d}칸 모이면 1이에요.` },
            { q: `${u}${unit}씩 ${d}칸이면 모두 몇 ${unit}일까요?`, eq: `${u} × ${d} = □`, a: answer, unit, pic: rateBar({ m, d, top: `${amount}${unit}`, one, cell: `${u}`, shown: d }), why: { _: `${u}씩 ${d}번이에요.` }, exp: `${u} × ${d} = ${answer}이에요.` },
        ],
        exp: `${m}으로 나누고 ${d}을 곱해요. ${amount} ÷ ${m} × ${d} = ${answer}이에요.`,
    };
};
const times = (x, y) => `${raw(x)} × ${raw(y)}`;
const pickFlip = (r) => {
    const [x, y] = r.until(() => [proper(r, 3, 9), proper(r, 3, 9)], ([[a, b], [c, d]]) => c > 1 && a > 1 && b !== d && a !== c);
    const back = ([n, d]) => [d, n];
    const right = times(x, back(y));
    return {
        q: `${raw(x)} ÷ ${raw(y)}과 값이 같은 곱셈식은 무엇일까요?`, choices: r.shuffle([right, times(x, y), times(back(x), y), times(back(x), back(y))]), a: right,
        why: {
            [times(x, y)]: `곱셈으로 바꾸었지만 ${raw(y)}이 그대로예요. ${y[0]}으로 나누고 ${y[1]}을 곱하는 분수를 찾아요.`,
            [times(back(x), y)]: '앞의 수를 뒤집었어요. 앞의 수는 나누어지는 양이라 그대로 두어요.',
            [times(back(x), back(y))]: '두 수를 모두 뒤집었어요. 앞의 양은 그대로 있어야 해요.',
        },
        steps: [
            { q: `색칠한 ${y[0]}칸의 양이 ${raw(x)}이에요. 한 칸의 양을 구하는 식은 무엇일까요?`, pic: rateBar({ m: y[0], d: y[1], top: raw(x) }), choices: r.shuffle([`${raw(x)} × 1/${y[0]}`, `${raw(x)} × ${y[0]}`, `${raw(x)} × 1/${y[1]}`]), a: `${raw(x)} × 1/${y[0]}`, why: { [`${raw(x)} × ${y[0]}`]: `한 칸은 ${y[0]}칸보다 적어요. 나누는 식을 찾아요.`, [`${raw(x)} × 1/${y[1]}`]: `${y[1]}은 1 전체의 칸 수예요. 색칠한 칸은 ${y[0]}칸이에요.` }, exp: `${y[0]}으로 나누는 것은 1/${y[0]}을 곱하는 것과 같아요.` },
            { q: '1은 모두 몇 칸일까요? 한 칸의 양에 그 수를 곱하면 돼요.', pic: rateBar({ m: y[0], d: y[1], top: raw(x) }), a: y[1], why: { [y[0]]: '색칠한 칸만 세었어요. 1 전체의 칸을 세어요.', _: '점선 칸까지 모두 세어 보세요.' }, exp: `1/${y[0]}을 곱하고 ${y[1]}을 곱하니까 ${y[1]}/${y[0]}을 곱한 것과 같아요.` },
        ],
        exp: `${y[0]}으로 나누고 ${y[1]}을 곱하는 일을 한 번에 하면 × ${y[1]}/${y[0]}이에요.`,
    };
};
const rateFraction = (r) => {
    const [x, y] = r.until(() => [proper(r, 3, 9), proper(r, 3, 7)], ([[a, b], [c, d]]) => c > 1 && b !== d && a * d !== b * c && b * c <= 40);
    const [[a, b], [m, d]] = [x, y];
    const { q, unit, one } = r.pick(RATES);
    const answer = show([a * d, b * m]);
    const cell = show([a, b * m]);
    return {
        q: q(raw(y), raw(x)), eq: `${raw(x)} ÷ ${raw(y)} = □`, pic: rateBar({ m, d, top: `${raw(x)}${unit}`, one }), a: answer, unit, pad: 'fraction',
        why: {
            ...fracKeys([a, b * m], `한 칸의 양까지 구했어요. ${one}은 ${d}칸이에요.`),
            ...fracKeys([a * m, b * d], `${raw(y)}을 그대로 곱했어요. ${m}으로 나누고 ${d}을 곱해야 해요.`),
            ...fracKeys([b * m, a * d], '앞의 수를 뒤집었어요. 뒤의 나누는 수만 뒤집어요.'),
            ...fracKeys([a * d, b], `${m}으로 나누는 일이 빠졌어요. ${raw(x)}은 한 칸이 아니라 ${m}칸의 양이에요.`),
            _: `앞의 수는 그대로 두고 ${flip(y)}을 곱해 보세요. 분자는 분자끼리, 분모는 분모끼리 곱해요.`,
        },
        steps: [
            { q: `${m}칸이 ${raw(x)}${unit}예요. 한 칸은 몇 ${unit}일까요?`, eq: `${raw(x)} × 1/${m} = □`, a: cell, unit, pad: 'fraction', pic: rateBar({ m, d, top: `${raw(x)}${unit}`, one }), why: { ...fracKeys([a * m, b], `${m}을 곱했어요. 한 칸은 ${m}칸보다 적어요.`), _: `분자는 분자끼리, 분모는 분모끼리 곱해요. 분모는 ${b} × ${m}이에요.` }, exp: `한 칸은 ${cell}${unit}예요.` },
            { q: `${one}은 ${d}칸이에요. ${one}만큼은 몇 ${unit}일까요?`, eq: `${cell} × ${d} = □`, a: answer, unit, pad: 'fraction', pic: rateBar({ m, d, top: `${raw(x)}${unit}`, one, cell, shown: d }), why: { _: `분자에만 ${d}을 곱해요.` }, exp: `${cell} × ${d} = ${answer}이에요.` },
        ],
        exp: `${m}으로 나누고 ${d}을 곱해요. ${raw(x)} × ${d}/${m} = ${answer}이에요.`,
    };
};
const water = { m: 2, d: 3, one: '1분' };
const lesson4 = {
    warm: [{ q: '수도를 2분 동안 틀었더니 물이 6L 나왔어요. 1분 동안에는 몇 L 나왔을까요?', eq: '6 ÷ 2 = □', a: 3, unit: 'L', why: { 12: '곱했어요. 1분은 2분보다 짧으니까 물도 더 적어요.', 4: '빼지 않아요. 2분에 똑같이 나누어요.', _: '6L를 2분에 똑같이 나누어 보세요.' }, exp: '1분의 양은 (물의 양) ÷ (시간)으로 구해요.' }],
    explore: {
        say: '이번에는 2/3분 동안 물이 6L 나왔어요. 1분을 채워 보세요.', q: '1분 동안에는 물이 모두 몇 L 나올까요?',
        tap: { label: '한 단계 더 알아보기', n: 2, pic: (k) => rateBar({ ...water, top: '6L', cell: k ? '3L' : undefined, shown: k ? k + 1 : 0 }) },
        a: 9, unit: 'L', why: { 3: '3L는 한 칸, 1/3분의 양이에요. 1분은 세 칸이에요.', 6: '6L는 두 칸, 2/3분의 양이에요. 한 칸이 더 있어요.', 4: '2/3를 곱하면 줄어들어요. 1분은 2/3분보다 길어요.', _: '3L짜리 칸이 몇 개인지 세어 보세요.' }, exp: '한 칸이 3L이고 1분은 세 칸이라 9L예요.',
    },
    show: [
        { say: '1분의 양은 물의 양을 시간으로 나누어 구해요. 시간이 분수여도 똑같아요.', pic: rateBar({ ...water, top: '4/5L' }), eq: '4/5 ÷ 2/3 = □' },
        { say: '색칠한 두 칸이 4/5L예요. 2로 나누면 한 칸의 양이 나와요. 1/2을 곱하는 것과 같아요.', pic: rateBar({ ...water, top: '4/5L', cell: '2/5', shown: 2 }), eq: '4/5 × 1/2 = 2/5' },
        { say: '1분은 이런 칸이 3개예요. 그래서 3을 곱해요.', pic: rateBar({ ...water, top: '4/5L', cell: '2/5', shown: 3 }), eq: '4/5 × 1/2 × 3 = 6/5' },
        { say: '2로 나누고 3을 곱하는 일을 한 번에 쓰면 3/2을 곱하는 거예요. 그래서 뒤집어 곱해요!', pic: rateBar({ ...water, top: '4/5L', cell: '2/5', shown: 3, all: '1분 = 6/5L' }), eq: '4/5 ÷ 2/3 = 4/5 × 3/2' },
        { say: '뒤집는 것은 나누는 수뿐이에요. 앞의 수는 처음에 있던 양이라 그대로 두어요.', pic: pic(320, 90, [...frac(40, 45, '4/5', { size: 20 }), phrase(76, 45, '÷', { size: 20 }), ...frac(110, 45, '2/3', { size: 20 }), phrase(152, 45, '=', { size: 20 }), ...frac(194, 45, '4/5', { size: 20 }), phrase(230, 45, '×', { size: 20 }), ...frac(266, 45, '3/2', { size: 20 }), phrase(40, 82, '그대로', { size: 12 }), phrase(194, 82, '그대로', { size: 12 }), phrase(110, 82, '나누는 수', { size: 12 }), phrase(266, 82, '뒤집기', { size: 12 })]), eq: '÷ 2/3  →  × 3/2' },
    ],
    make: [rateWhole, pickFlip, rateFraction],
    types: ['g6-fraction-quotient:2'],
    remember: '분자로 나누면 한 칸, 분모를 곱하면 1만큼의 양이에요. 그래서 나누는 분수를 뒤집어 곱해요.',
};

// --- 5. 대분수와 이야기
const makeMixed = (r, high = 6, top = 3) => { const [n, d] = proper(r, 2, high); return [n + d * r.int(1, top), d]; };
const toImproper = (x, picture) => {
    const [whole, rest] = [Math.floor(x[0] / x[1]), x[0] % x[1]];
    return {
        q: `대분수 ${mixed(x)}을 가분수로 바꾸면 분자는 얼마일까요?`, eq: `${mixed(x)} = □/${x[1]}`, a: x[0], pic: picture ?? cutBar({ n: x[0], d: x[1], total: mixed(x) }),
        why: { [whole + rest]: `자연수 ${whole}은 1/${x[1]}이 ${whole}개가 아니에요. 1마다 ${x[1]}칸씩이에요.`, [whole * x[1]]: `자연수 부분만 셌어요. 분자 ${rest}도 더해요.`, _: '그림의 칸을 모두 세어 보세요.' },
        exp: `${whole} × ${x[1]} + ${rest} = ${x[0]}이에요.`,
    };
};
const quotientOf = ([a, b], [c, d]) => [a * d, b * c];
const mixedWhy = (x, y) => {
    const [wx, rx] = [Math.floor(x[0] / x[1]), x[0] % x[1]];
    const wy = Math.floor(y[0] / y[1]);
    // Only the fraction part divided, the whole number left alone
    const lazy = [wx * x[1] * y[0] + rx * y[1], x[1] * y[0]];
    return {
        ...(wy ? {} : fracKeys(lazy, `자연수 부분 ${wx}은 나누지 않았어요. 대분수를 가분수로 바꾸어야 모두 나눌 수 있어요.`)),
        ...fracKeys([x[0] * y[0], x[1] * y[1]], `${raw(y)}을 그대로 곱했어요. 나누는 수를 뒤집어 곱해요.`),
        ...fracKeys([x[1] * y[0], x[0] * y[1]], '앞의 수를 뒤집었어요. 나누는 뒤의 수만 뒤집어요.'),
    };
};
const mixedPlain = (r) => {
    const [x, y] = r.until(() => [makeMixed(r), r.bool() ? proper(r, 2, 6) : makeMixed(r, 5, 1)], ([p, q]) => p[1] !== q[1] && quotientOf(p, q)[1] / gcd(...quotientOf(p, q)) <= 20 && p[0] * q[1] !== p[1] * q[0] && p[0] <= 19);
    const answer = show(quotientOf(x, y));
    const right = times(x, [y[1], y[0]]);
    return {
        q: '대분수를 가분수로 바꾸어 계산하세요.', eq: `${mixed(x)} ÷ ${mixed(y)} = □`, a: answer, pad: 'fraction',
        why: { ...mixedWhy(x, y), _: '대분수를 가분수로 바꾸었나요? 그다음 나누는 수를 뒤집어 곱해요.' },
        steps: [
            toImproper(x), ...(y[0] > y[1] ? [toImproper(y)] : []),
            { q: '뒤집어 곱하는 식으로 알맞은 것은 무엇일까요?', eq: `${raw(x)} ÷ ${raw(y)}`, choices: r.shuffle([right, times(x, y), times([x[1], x[0]], y)]), a: right, why: { [times(x, y)]: '나누는 수가 그대로예요. 분모와 분자를 바꾸어요.', [times([x[1], x[0]], y)]: '앞의 수를 뒤집었어요. 뒤의 수를 뒤집어요.' }, exp: `나누는 수 ${raw(y)}만 뒤집어요.` },
            { q: '곱셈을 계산해 보세요.', eq: `${right} = □`, a: answer, pad: 'fraction', why: { _: '분자는 분자끼리, 분모는 분모끼리 곱해요. 약분하면 쉬워져요.' }, exp: `${right} = ${answer}이에요.` },
        ],
        exp: `${raw(x)} ÷ ${raw(y)} = ${right} = ${answer}이에요.`,
    };
};
const PETS = [['강아지', '고양이'], ['거위', '오리'], ['민지의 가방', '동생의 가방']];
const mixedStory = (r) => {
    const kind = r.int(0, 2);
    const [x, y] = [
        () => r.until(() => [makeMixed(r, 5, 5), makeMixed(r, 5, 2)], ([p, q]) => { const v = (p[0] * q[1]) / (p[1] * q[0]); const z = quotientOf(p, q); return v > 1 && v < 4 && z[1] / gcd(...z) <= 12; }),
        () => r.until(() => [makeMixed(r, 6, 5), proper(r, 3, 8)], ([p, q]) => { const v = (p[0] * q[1]) / (p[1] * q[0]); return Number.isInteger(v) && v >= 3 && v <= 12; }),
        () => r.until(() => [makeMixed(r, 5, 7), makeMixed(r, 4, 1)], ([p, q]) => { const v = (p[0] * q[1]) / (p[1] * q[0]); const z = quotientOf(p, q); return v >= 2.5 && v <= 5 && z[1] / gcd(...z) <= 12; }),
    ][kind]();
    const [big, small] = r.pick(PETS);
    // Keeps 1 and 1/5 of a mixed number on one line
    const [X, Y] = [x, y].map((value) => mixed(value).replace(' ', '\u00a0'));
    const [q, unit, asks] = [
        [`${big}의 무게는 ${X}kg, ${small}의 무게는 ${Y}kg이에요. ${big}의 무게는 ${small}의 무게의 몇 배일까요?`, '배', '몇 배인지 물으니까 견주는 무게로 나누어요.'],
        [`길이가 ${X}m인 끈을 ${Y}m씩 자르면 몇 도막이 될까요?`, '도막', '같은 길이씩 덜어 내니까 한 도막의 길이로 나누어요.'],
        [`준호가 ${Y}시간 동안 ${X}km를 걸었어요. 같은 빠르기로 1시간 동안 몇 km를 걸을까요?`, 'km', '1시간의 거리를 구하니까 걸은 시간으로 나누어요.'],
    ][kind];
    const answer = show(quotientOf(x, y));
    const sum = `${mixed(x)} ÷ ${mixed(y)}`;
    return {
        q, a: answer, unit, pad: 'fraction',
        why: { ...mixedWhy(x, y), ...fracKeys([x[1] * y[0], x[0] * y[1]], '거꾸로 나누었어요. 어느 양을 어느 양으로 나누는지 다시 읽어 보세요.'), _: '나누어지는 양을 앞에 두고 식을 세웠나요? 대분수는 가분수로 바꾸어 계산해요.' },
        steps: [
            { q: '알맞은 식은 무엇일까요?', choices: r.shuffle([sum, `${mixed(y)} ÷ ${mixed(x)}`, `${mixed(x)} × ${mixed(y)}`]), a: sum, why: { [`${mixed(y)} ÷ ${mixed(x)}`]: '두 수의 자리가 바뀌었어요. 나누어지는 양이 앞에 와요.', [`${mixed(x)} × ${mixed(y)}`]: '곱셈이 아니에요. 묻는 것을 다시 읽어 보세요.' }, exp: asks },
            { q: '가분수로 바꾸고 뒤집어 곱해요. 알맞은 식은 무엇일까요?', eq: sum, choices: r.shuffle([times(x, [y[1], y[0]]), times(x, y), times([x[1], x[0]], y)]), a: times(x, [y[1], y[0]]), why: { [times(x, y)]: '나누는 수가 그대로예요. 분모와 분자를 바꾸어요.', [times([x[1], x[0]], y)]: '앞의 수를 뒤집었어요. 뒤의 수를 뒤집어요.' }, exp: `${raw(x)} ÷ ${raw(y)}에서 뒤의 수만 뒤집었어요.` },
            { q: '계산해 보세요.', eq: `${times(x, [y[1], y[0]])} = □`, a: answer, pad: 'fraction', why: { _: '약분할 수 있는지 보고 분자끼리, 분모끼리 곱해요.' }, exp: `답은 ${answer}${unit}예요.` },
        ],
        exp: `${asks} ${raw(x)} ÷ ${raw(y)} = ${answer}이에요.`,
    };
};
const lesson5 = {
    warm: [pickFlip],
    explore: {
        say: '리본이 2 1/4m 있어요. 3/4m씩 잘라 보세요.', q: '모두 몇 도막이 되었나요?',
        tap: { label: '3/4m씩 자르기', n: 3, pic: (k) => cutBar({ n: 9, d: 4, each: 3, made: k, total: '2 1/4m', word: '도막' }) },
        a: 3, unit: '도막', why: { 9: '9는 1/4m짜리 칸의 수예요. 세 칸이 한 도막이에요.', 2: '2m 부분만 생각했나요? 끝까지 잘라요.', _: '색이 바뀔 때마다 한 도막이에요.' }, exp: '1/4m가 9칸이고 3칸씩 자르니까 3도막이에요.',
    },
    show: [
        { say: '2 1/4을 나누려면 먼저 1/4이 몇 칸인지 알아야 해요. 1마다 4칸이니까 9칸이에요.', pic: cutBar({ n: 9, d: 4, total: '2 1/4' }), eq: '2 1/4 = 9/4' },
        { say: '가분수로 바꾸면 자연수 부분까지 한꺼번에 나눌 수 있어요.', pic: cutBar({ n: 9, d: 4, each: 3, made: 3, total: '9/4' }), eq: '9/4 ÷ 3/4 = 9 ÷ 3 = 3' },
        { say: '나누는 수가 대분수일 때도 가분수로 바꾸어요. 뒤집는 것은 그다음이에요.', pic: compareBars([[5, 3, '1 2/3'], [5, 4, '1 1/4']]), eq: '1 2/3 ÷ 1 1/4 = 5/3 ÷ 5/4' },
        { say: '이제 나누는 수를 뒤집어 곱하고 약분해요.', eq: '5/3 × 4/5 = 4/3 = 1 1/3' },
        { say: '이야기에서는 먼저 식을 세워요. 몇 배인지, 몇 번인지, 1만큼의 양을 물으면 나눗셈이에요.', eq: '(나누어지는 양) ÷ (나누는 양)' },
    ],
    make: [mixedPlain, mixedStory],
    types: ['g6-pieces:3', 'g6-fraction-quotient:3'],
    remember: '대분수는 가분수로 바꾸고, 나누는 수만 뒤집어 곱해요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
