import { barPic, frac, gcd, mixChoices, part, range, rect, reduce, show, withParticle } from '../kit.js';
import { because, cutPaper, draw, formula, fractionBars, groupedBar, NAMES } from './pics1.js';

const isLow = (n, d) => gcd(n, d) === 1;
const mixed = ([n, d]) => show([n, d]);
// 7/4 as it is, without making a mixed number
const top = ([n, d]) => { const [a, b] = reduce([n, d]); return b === 1 ? String(a) : `${a}/${b}`; };

// --- 1. whole ÷ whole
const THINGS = [['끈', 'm', '명이 똑같이 나누면 한 명이 갖는 끈은'], ['주스', 'L', '명이 똑같이 나누면 한 명이 마시는 주스는'], ['찰흙', 'kg', '모둠이 똑같이 나누면 한 모둠이 받는 찰흙은']];
const wholes = (r) => {
    const [thing, unit, doing] = r.pick(THINGS);
    const [a, b] = r.until(() => [r.int(2, 7), r.int(3, 9)], ([x, y]) => isLow(x, y));
    return {
        q: `${thing} ${a}${unit}를 ${b}${doing} 몇 ${unit}일까요? 분수로 나타내세요.`, eq: `${a} ÷ ${b} = □`, a: `${a}/${b}`, unit, pad: 'fraction',
        why: because([a, b], [
            [[b, a], `분모와 분자가 바뀌었어요. ${b}${unit === 'kg' ? '모둠' : '명'}으로 나누었으니 한 조각은 1/${b}이에요.`],
            [[1, b], `1/${b}은 1${unit}만 나눈 몫이에요. 전체는 ${a}${unit}예요.`],
            [a * b, '두 수를 곱했어요. 똑같이 나누면 한 사람 몫은 전체보다 작아요.'],
            [[a, a + b], `분모에는 나누는 수 ${b}만 써요. 두 수를 더하지 않아요.`],
        ], `1 ÷ ${b}은 1/${b}이에요. ${a} ÷ ${b}은 1/${b}이 몇 개인지 생각해 보세요.`),
        steps: [
            { q: `먼저 1${unit}를 똑같이 ${b}로 나누면 하나는 얼마일까요?`, eq: `1 ÷ ${b} = □`, a: `1/${b}`, unit, pic: fractionBars([1], b), why: because([1, b], [[b, `${b}은 나눈 조각의 수예요. 한 조각의 크기를 분수로 써요.`]], `전체를 똑같이 ${b}로 나눈 것 가운데 하나예요.`), exp: `1 ÷ ${b} = 1/${b}이에요.` },
            { q: `${a}${unit}를 1${unit}씩 나누면 1/${b}을 몇 번 받을까요?`, a, unit: '번', pic: fractionBars(range(a).map(() => 1), b, { h: a > 5 ? 20 : 26, gap: 7 }), why: because(a, [[b, `${b}은 나누는 수예요. 그림에서 막대가 몇 개인지 세어 보세요.`]], '막대마다 한 칸씩 받아요. 색칠한 칸을 세어 보세요.'), exp: `막대가 ${a}개라서 1/${b}을 ${a}번 받아요.` },
            { q: `1/${b}이 ${a}개이면 얼마일까요?`, a: `${a}/${b}`, unit, pad: 'fraction', pic: a < b ? fractionBars([a], b) : fractionBars([b, a - b], b), why: because([a, b], [[[b, a], '한 칸의 크기를 나타내는 수가 분모예요.'], [[a, 2 * b], '막대 하나를 1로 보아요. 분모는 막대 하나의 칸 수예요.']], `분모는 ${b} 그대로이고, 분자는 칸의 수예요.`), exp: `1/${b}이 ${a}개이면 ${a}/${b}이에요.` },
        ],
        exp: `1/${b}이 ${a}개이므로 ${a} ÷ ${b} = ${a}/${b}이에요.`,
    };
};
const overOne = (r) => {
    const pairs = r.until(() => range(4).map(() => [r.int(2, 9), r.int(2, 9)]), (list) => new Set(list.map(String)).size === 4 && list.every(([a, b]) => isLow(a, b)) && [1, 2, 3].includes(list.filter(([a, b]) => a > b).length));
    const write = ([a, b]) => `${a} ÷ ${b}`;
    const right = pairs.filter(([a, b]) => a > b);
    const [p, q] = pairs.find(([a, b]) => a < b);
    return {
        q: '몫이 1보다 큰 나눗셈식을 모두 고르세요.', input: 'pick', choices: pairs.map(write), a: right.map(write),
        why: (response) => {
            const wrong = pairs.find((pair) => pair[0] < pair[1] && response.split(',').includes(write(pair)));
            return wrong ? `${write(wrong)}의 몫은 ${wrong[0]}/${wrong[1]}이에요. 분자가 분모보다 작으면 1보다 클까요?` : '더 있어요. 몫을 분수로 바꾸어 분자와 분모를 견주어 보세요.';
        },
        steps: [
            { q: `${write([p, q])}의 몫을 분수로 나타내세요.`, eq: `${p} ÷ ${q} = □`, a: `${p}/${q}`, why: because([p, q], [[[q, p], '앞의 수가 분자, 뒤의 수가 분모예요.']], '나누어지는 수를 분자에, 나누는 수를 분모에 써요.'), exp: `${p} ÷ ${q} = ${p}/${q}이에요.` },
            { q: `${p}/${q}은 1보다 클까요, 작을까요?`, choices: ['1보다 커요', '1보다 작아요'], a: '1보다 작아요', pic: fractionBars([p], q), why: { _: '막대 하나가 1이에요. 색칠한 부분이 막대를 다 채웠나요?' }, exp: '분자가 분모보다 작으면 1보다 작아요.' },
            { q: '그러면 몫이 1보다 크려면 어때야 할까요?', choices: ['나누어지는 수가 나누는 수보다 커요', '나누어지는 수가 나누는 수보다 작아요'], a: '나누어지는 수가 나누는 수보다 커요', why: { _: '분자가 분모보다 커야 1보다 커요. 분자는 어느 수인가요?' }, exp: '나누어지는 수가 분자이므로 더 커야 해요.' },
        ],
        exp: `나누어지는 수가 나누는 수보다 크면 몫이 1보다 커요. ${write(right[0])} = ${right[0][0]}/${right[0][1]}이에요.`,
    };
};
const twoBreads = (paint) => draw(320, 92, range(2).flatMap((i) => range(3).map((k) => {
    const piece = rect(10 + 100 * k, 8 + i * 42, 100, 32, 'white');
    return paint ? part(i * 3 + k, piece, `${i + 1}번째 빵의 ${k + 1}번째 조각`) : piece;
})));

const lesson1 = {
    warm: [{ q: '색칠한 부분은 1/4이 몇 개일까요?', pic: fractionBars([3], 4), a: 3, unit: '개', why: { 4: '4는 전체 칸의 수예요. 색칠한 칸만 세어 보세요.', 1: '한 칸이 1/4이에요. 색칠한 칸을 모두 세어 보세요.', _: '한 칸이 1/4이에요. 색칠한 칸을 세어 보세요.' }, exp: '1/4이 3개이면 3/4이에요.' }],
    explore: {
        say: '길쭉한 빵 2개를 3명이 똑같이 나누어 먹으려고 해요. 빵을 저마다 3조각으로 잘랐어요.', q: '한 명이 먹을 만큼 칠해 보세요.', input: 'parts', pic: twoBreads(true), a: [0, 3],
        why: { _: '조각은 모두 6개이고 먹을 사람은 3명이에요. 한 명은 몇 조각일까요?' }, exp: '빵마다 한 조각씩, 모두 2조각을 먹어요.',
    },
    show: [
        { say: '빵 1개를 3명이 똑같이 나누면 한 명은 1/3개를 먹어요.', pic: fractionBars([1], 3), eq: '1 ÷ 3 = 1/3' },
        { say: '빵이 2개이면 빵마다 1/3씩 받아요. 1/3이 2개예요.', pic: fractionBars([1, 1], 3), eq: '1/3이 2개' },
        { say: '두 조각을 한데 모으면 빵 한 개의 2/3만큼이에요.', pic: fractionBars([2], 3), eq: '2 ÷ 3 = 2/3' },
        { say: '나누어지는 수는 분자가 되고, 나누는 수는 분모가 돼요.', pic: formula([['2 ÷ 3 =', [2, 3]], ['●  ÷  ▲  =', ['●', '▲']]]) },
        { say: '5 ÷ 3은 1/3이 5개예요. 이렇게 몫이 1보다 클 수도 있어요.', pic: fractionBars([3, 2], 3), eq: '5 ÷ 3 = 5/3 = 1 2/3' },
    ],
    make: [wholes, overOne],
    types: ['g6-share-paint:1'],
    remember: '자연수끼리 나눈 몫은 나누어지는 수를 분자, 나누는 수를 분모로 쓴 분수예요.',
};

// --- 2. The numerator can be shared out
const easyNumbers = (r) => {
    const [n, d, k] = r.until(() => { const each = r.int(1, 4); const by = r.int(2, 5); return [each * by, r.int(5, 15), by]; }, ([x, y]) => x >= 2 && x < y && isLow(x, y));
    return { n, d, k, each: n / k };
};
const easyWhy = ({ n, d, k, each }) => because([each, d], [
    [each, `${each}은 조각의 수예요. 한 조각이 1/${d}이니 분모도 써야 해요.`],
    [[n * k, d], `분자에 ${k}을 곱했어요. 나누면 조각의 수가 줄어들어야 해요.`],
    ...(d % k === 0 ? [[[n, d / k], `분모를 나누면 조각이 커져요. 조각의 크기는 그대로 두고 수만 나누어요.`]] : []),
    [[n, d], `나누기 전과 크기가 같아요. ${n}조각을 ${k}로 나누어야 해요.`],
    [[n - k, d], `빼지 않아요. ${n}조각을 ${k}묶음으로 똑같이 나누어요.`],
], `1/${d}이 ${n}개 있어요. ${n}개를 ${k}로 똑같이 나누면 몇 개씩일까요?`);
const easySteps = ({ n, d, k, each }, unit = '') => [
    { q: `${n}/${d}은 1/${d}이 몇 개일까요?`, a: n, unit: '개', pic: fractionBars([n], d), why: because(n, [[d, `${d}은 전체 칸의 수예요. 색칠한 칸을 세어요.`]], '색칠한 칸의 수가 분자예요.'), exp: `1/${d}이 ${n}개예요.` },
    { q: `${n}개를 똑같이 ${k}로 나누면 하나는 몇 개일까요?`, eq: `${n} ÷ ${k} = □`, a: each, unit: '개', pic: groupedBar(n, d, k), why: because(each, [[k, `${k}은 묶음의 수예요. 한 묶음 안의 칸을 세어요.`]], '한 묶음 안에 있는 칸을 세어 보세요.'), exp: `${n} ÷ ${k} = ${each}이에요.` },
    { q: `1/${d}이 ${each}개이면 얼마일까요?`, a: `${each}/${d}`, pad: 'fraction', unit, why: because([each, d], [[each, `한 조각이 1/${d}이에요. 분모도 써 주세요.`]], `조각의 크기 1/${d}은 바뀌지 않았어요. 분모는 그대로예요.`), exp: `1/${d}이 ${each}개이면 ${each}/${d}이에요.` },
];
const easy = (r) => {
    const v = easyNumbers(r);
    return {
        q: '나눗셈을 하세요.', eq: `${v.n}/${v.d} ÷ ${v.k} = □`, pic: fractionBars([v.n], v.d), a: `${v.each}/${v.d}`, pad: 'fraction', why: easyWhy(v), steps: easySteps(v),
        exp: `${v.n}조각을 ${v.k}로 나누면 ${v.each}조각이에요. ${v.n}/${v.d} ÷ ${v.k} = ${v.each}/${v.d}이에요.`,
    };
};
const easyStory = (r) => {
    const v = easyNumbers(r);
    const [q, unit] = r.pick([
        [`우유 ${v.n}/${v.d}L를 컵 ${v.k}개에 똑같이 나누어 담았어요. 컵 하나에 몇 L씩 담았을까요?`, 'L'],
        [`리본 ${v.n}/${v.d}m를 똑같이 ${v.k}도막으로 잘랐어요. 한 도막은 몇 m일까요?`, 'm'],
        [`밀가루 ${v.n}/${v.d}kg을 빵 ${v.k}개에 똑같이 나누어 썼어요. 빵 하나에 몇 kg씩 썼을까요?`, 'kg'],
    ]);
    return { q, unit, a: `${v.each}/${v.d}`, pad: 'fraction', why: easyWhy(v), steps: easySteps(v, unit), exp: `${v.n}/${v.d} ÷ ${v.k} = ${v.each}/${v.d}이에요.` };
};
const sixSevenths = (paint) => draw(320, 72, range(7).map((i) => {
    const w = 300 / 7;
    const piece = rect(10 + w * i, 8, w, 40, i < 6 ? 'soft' : 'white');
    return paint && i < 6 ? part(i, piece, `${i + 1}번째 칸`) : piece;
}));

const lesson2 = {
    warm: [wholes],
    explore: {
        say: '연하게 칠한 부분은 초콜릿 한 판의 6/7이에요. 이것을 3명이 똑같이 나누어 먹어요.', q: '한 명이 먹을 만큼 진하게 칠해 보세요.', input: 'parts', pic: sixSevenths(true), a: [0, 1],
        why: { _: '연한 칸은 6개이고 사람은 3명이에요. 6칸을 3묶음으로 나누어 보세요.' }, exp: '6칸을 3명이 나누면 한 명은 2칸이에요.',
    },
    show: [
        { say: '6/7은 1/7이 6개예요.', pic: fractionBars([6], 7), eq: '6/7 → 1/7이 6개' },
        { say: '1/7 조각 6개를 3명이 똑같이 나누면 한 명이 2개씩 가져요.', pic: groupedBar(6, 7, 3, { who: (i) => NAMES[i] }), eq: '6 ÷ 3 = 2' },
        { say: '한 명은 1/7을 2개 가졌으니 2/7예요.', pic: fractionBars([2], 7), eq: '6/7 ÷ 3 = 2/7' },
        { say: '조각의 크기는 그대로이고 조각의 수만 줄었어요. 그래서 분모는 두고 분자만 나누어요.', pic: formula([[[6, 7], '÷ 3 =', ['6 ÷ 3', 7], '=', [2, 7]]]) },
    ],
    make: [easy, easyStory],
    remember: '분자가 나누어떨어지면 분모는 그대로 두고 분자만 자연수로 나누어요.',
};

// --- 3. The numerator cannot be shared out
const hardNumbers = (r) => {
    const [n, d, k] = r.until(() => [r.int(1, 7), r.int(3, 9), r.int(2, 5)], ([x, y, z]) => x < y && isLow(x, y) && x % z !== 0 && y * z <= 36);
    return { n, d, k };
};
// 2/12 = 1/6: the product as it comes, then its lowest form
const unreduced = ({ n, d, k }) => [...new Set([`${n}/${d * k}`, show([n, d * k])])].join(' = ');
const hardWhy = ({ n, d, k }) => because([n, d * k], [
    [[n * k, d], `분자에 ${k}을 곱하면 ${k}배로 커져요. 나누면 작아져야 해요.`],
    [[n, d], `분모와 분자에 같은 수를 곱하면 크기가 그대로예요. 한쪽에만 곱해 보세요.`],
    [[n, d + k], `분모에 ${k}을 더했어요. 칸마다 ${k}개로 자르면 전체 칸은 몇 배가 될까요?`],
    [[k * d, n], '나누어지는 분수를 뒤집었어요. 앞의 분수는 그대로 두어요.'],
    [[1, d * k], `한 칸의 크기만 썼어요. 한 명은 그런 칸을 ${n}개 가져요.`],
], `칸마다 ${k}개로 자르면 전체는 ${d} × ${k}칸이에요. 그중 몇 칸을 가질까요?`);
const hardSteps = ({ n, d, k }, unit = '') => [
    { q: `칸마다 똑같이 ${k}개로 잘랐어요. 전체는 몇 칸일까요?`, a: d * k, unit: '칸', pic: cutPaper(n, d, k), why: because(d * k, [[n * k, '색칠한 칸만 세었어요. 하얀 칸도 함께 세어요.'], [d + k, `${d}칸이 ${k}줄 있어요. 더하지 말고 곱해요.`], [d, '자르기 전의 칸 수예요. 자른 뒤의 칸을 세어요.']], `${d}칸씩 ${k}줄이에요.`), exp: `${d} × ${k} = ${d * k}이에요.` },
    { q: `한 줄을 한 명이 가져요. ${k}로 나누는 것과 같은 식은 무엇일까요?`, choices: r3([`${n}/${d} × 1/${k}`, `${n}/${d} × ${k}`, `${d}/${n} × ${k}`]), a: `${n}/${d} × 1/${k}`, pic: cutPaper(n, d, k, { mark: true }), why: { [`${n}/${d} × ${k}`]: `${k}을 곱하면 ${k}배로 커져요. 한 명은 ${k}줄 가운데 1줄만 가져요.`, _: '앞의 분수를 뒤집으면 다른 수가 돼요. 앞의 분수는 그대로 두어요.' }, exp: `${k}줄 가운데 1줄, 곧 1/${k}만큼이에요.` },
    { q: '분모는 분모끼리, 분자는 분자끼리 곱하세요.', eq: `${n}/${d} × 1/${k} = □`, a: `${n}/${d * k}`, unit, pad: 'fraction', why: because([n, d * k], [[[n * k, d], `${k}은 분모에 있어요. 분모끼리 곱해요.`]], `분모는 ${d} × ${k}, 분자는 ${n} × 1이에요.`), exp: `${n}/${d * k}이에요.` },
];
// The order changes with the numbers, without a random source
const r3 = (list) => { const turn = [...list[0]].reduce((all, c) => all + c.charCodeAt(0), 0) % 3; return [...list.slice(turn), ...list.slice(0, turn)]; };
const hard = (r) => {
    const v = hardNumbers(r);
    return {
        q: '나눗셈을 하세요.', eq: `${v.n}/${v.d} ÷ ${v.k} = □`, pic: cutPaper(v.n, v.d, v.k, { cut: false, help: true }), a: `${v.n}/${v.d * v.k}`, pad: 'fraction', why: hardWhy(v), steps: hardSteps(v),
        exp: `${v.k}로 나누는 것은 1/${v.k}을 곱하는 것과 같아요. ${v.n}/${v.d} × 1/${v.k} = ${unreduced(v)}이에요.`,
    };
};
const hardStory = (r) => {
    const v = hardNumbers(r);
    const [q, unit] = r.pick([
        [`텃밭 ${v.n}/${v.d}m²에 채소 ${v.k}가지를 똑같은 넓이로 심어요. 채소 한 가지를 심는 넓이는 몇 m²일까요?`, 'm²'],
        [`물 ${v.n}/${v.d}L를 화분 ${v.k}개에 똑같이 나누어 주었어요. 화분 하나에 준 물은 몇 L일까요?`, 'L'],
        [`철사 ${v.n}/${v.d}m를 똑같이 ${v.k}도막으로 잘랐어요. 한 도막은 몇 m일까요?`, 'm'],
    ]);
    return { q, unit, a: `${v.n}/${v.d * v.k}`, pad: 'fraction', why: hardWhy(v), steps: hardSteps(v, unit), exp: `${v.n}/${v.d} ÷ ${v.k} = ${v.n}/${v.d} × 1/${v.k} = ${unreduced(v)}이에요.` };
};

const lesson3 = {
    warm: [easy],
    explore: {
        say: '종이의 3/4을 색칠했어요. 색칠한 3칸은 2명이 똑같이 나눌 수 없어서 칸을 반으로 자르려고 해요.', q: '자른 뒤에 종이는 모두 몇 칸이 되었나요?',
        tap: { label: '가로로 반 자르기', n: 1, pic: (k) => cutPaper(3, 4, 2, { cut: k > 0 }) }, a: 8, unit: '칸',
        why: { 6: '6은 색칠한 칸만 센 수예요. 하얀 칸도 함께 세어 보세요.', 4: '4는 자르기 전의 칸 수예요. 자른 뒤를 세어 보세요.', _: '4칸씩 2줄이 되었어요.' }, exp: '4 × 2 = 8이에요.',
    },
    show: [
        { say: '3/4을 2명이 나누어요. 3은 2로 나누어떨어지지 않아요.', pic: cutPaper(3, 4, 2, { cut: false }), eq: '3/4 ÷ 2 = □' },
        { say: '칸마다 반으로 자르면 전체는 8칸, 색칠한 칸은 6칸이 돼요.', pic: cutPaper(3, 4, 2), eq: '3/4 = 6/8' },
        { say: '한 명은 윗줄 3칸을 가져요. 전체 8칸 가운데 3칸이니 3/8이에요.', pic: cutPaper(3, 4, 2, { mark: true }), eq: '3/4 ÷ 2 = 3/8' },
        { say: '2로 나눈 몫은 2묶음 가운데 1묶음, 곧 1/2만큼이에요. 그래서 1/2을 곱해요.', pic: formula([[[3, 4], '÷ 2 =', [3, 4], '×', [1, 2], '=', [3, 8]]]) },
        { say: '어떤 자연수로 나누어도 같아요. 3으로 나누면 1/3을, 5로 나누면 1/5을 곱해요.', pic: formula([[[2, 7], '÷ 3 =', [2, 7], '×', [1, 3], '=', [2, 21]], [[4, 9], '÷ 5 =', [4, 9], '×', [1, 5], '=', [4, 45]]]) },
    ],
    make: [hard, hardStory],
    types: ['g6-share-paint:2'],
    remember: '자연수로 나누는 것은 그 수를 분모로 한 단위분수를 곱하는 것과 같아요.',
};

// --- 4. Mixed numbers and stories
const mixedNumbers = (r) => {
    const [w, n, d, k] = r.until(() => [r.int(1, 4), r.int(1, 6), r.int(2, 7), r.int(2, 6)], ([a, b, c, e]) => b < c && isLow(b, c) && c * e <= 35 && a * c + b !== e);
    return { w, n, d, k, all: w * d + n };
};
const mixedWhy = ({ w, n, d, k, all }) => because([all, d * k], [
    [`${w} ${show([n, d * k])}`, `분수 부분만 나누었어요. 자연수 ${w}도 함께 나누어야 해요.`],
    [[w * d + n * k, d * k], `자연수 ${w}만 나누었어요. 분수 부분도 함께 나누어야 해요.`],
    [[all * k, d], `${k}을 곱했어요. 나누면 처음보다 작아져야 해요.`],
    [[w * n, d * k], `대분수를 가분수로 바꿀 때 ${w} × ${d}에 ${n}을 더해야 해요.`],
    [[all, d], `가분수로 바꾸기만 했어요. 이제 ${k}로 나누어요.`],
    [[n, d * k], `자연수 ${w}을 빠뜨렸어요. 먼저 대분수를 가분수로 바꾸어 보세요.`],
], `먼저 ${w} ${n}/${d}을 가분수로 바꾸고, 그다음 ${k}로 나누어 보세요.`);
const toImproper = ({ w, n, d, all }) => ({
    q: `대분수를 가분수로 바꾸면 분자는 얼마일까요?`, eq: `${w} ${n}/${d} = □/${d}`, a: all, pic: fractionBars([...range(w).map(() => d), n], d, { h: 24, gap: 7 }),
    why: because(all, [[w * d, `자연수 ${w}만 바꾼 수예요. 분수 부분의 ${n}도 더해요.`], [w + n, `자연수 1은 1/${d}이 ${d}개예요. ${w}을 그대로 더하면 안 돼요.`], [w * n, `${w} × ${d}에 ${n}을 더해요.`]], '그림에서 색칠한 칸을 모두 세어 보세요.'), exp: `${w} × ${d} + ${n} = ${all}이에요.`,
});
const lastMixed = ({ d, k, all }, unit = '') => (all % k === 0
    ? { q: `분자 ${all}은 ${k}로 나누어떨어져요. 몫은 얼마일까요?`, eq: `${all}/${d} ÷ ${k} = □`, a: top([all / k, d]), pad: 'fraction', unit, why: because([all / k, d], [[all / k, '조각의 수만 썼어요. 분모도 써 주세요.']], `분모는 ${d} 그대로 두고 분자를 ${k}로 나누어요.`), exp: `${all} ÷ ${k} = ${all / k}이므로 ${all / k}/${d}이에요.` }
    : { q: `${k}로 나누는 것을 곱셈으로 바꾸었어요. 답은 얼마일까요?`, eq: `${all}/${d} × 1/${k} = □`, a: `${all}/${d * k}`, pad: 'fraction', unit, why: because([all, d * k], [[[all * k, d], `${k}은 분모에 있어요. 분모끼리 곱해요.`]], `분모는 ${d} × ${k}, 분자는 ${all} × 1이에요.`), exp: `${all}/${d * k}이에요.` });
const mixedOne = (r) => {
    const v = mixedNumbers(r);
    return {
        q: '나눗셈을 하세요.', eq: `${v.w} ${v.n}/${v.d} ÷ ${v.k} = □`, a: mixed([v.all, v.d * v.k]), pad: 'fraction', why: mixedWhy(v), steps: [toImproper(v), lastMixed(v)],
        exp: `${v.w} ${v.n}/${v.d} = ${v.all}/${v.d}이에요. ${v.all}/${v.d} ÷ ${v.k} = ${mixed([v.all, v.d * v.k])}이에요.`,
    };
};
const mixedStory = (r) => {
    const v = mixedNumbers(r);
    const m = `${v.w} ${v.n}/${v.d}`;
    const name = r.pick(NAMES);
    const [q, unit, asks] = r.pick([
        [`식혜 ${m}L를 병 ${v.k}개에 똑같이 나누어 담았어요. 병 하나에 담은 식혜는 몇 L일까요?`, 'L', '병 하나에 담은 양'],
        [`둘레가 ${m}m인 정${{ 3: '삼각형', 4: '사각형', 5: '오각형', 6: '육각형' }[v.k] ?? '삼각형'} 모양 꽃밭이 있어요. 한 변은 몇 m일까요?`, 'm', '한 변의 길이'],
        [`한 변이 ${v.k}m인 직사각형의 넓이가 ${m}m²예요. 다른 변은 몇 m일까요?`, 'm', '다른 변의 길이'],
        [`${name}네 염소들은 ${v.k}일 동안 풀 ${m}kg을 날마다 똑같이 먹었어요. 하루에 몇 kg씩 먹었을까요?`, 'kg', '하루에 먹은 양'],
    ].filter((_, i) => i !== 1 || v.k >= 3));
    return {
        q, unit, a: mixed([v.all, v.d * v.k]), pad: 'fraction', why: mixedWhy(v),
        steps: [
            { q: `${withParticle(asks, '을')} 구하는 식은 무엇일까요?`, choices: mixChoices(r, `${m} ÷ ${v.k}`, [`${m} × ${v.k}`, `${v.k} ÷ ${m}`]), a: `${m} ÷ ${v.k}`, why: { [`${m} × ${v.k}`]: '곱하면 전체보다 커져요. 하나의 몫은 전체보다 작아요.', _: '두 수의 자리가 바뀌었어요. 나누어지는 전체가 앞에 와요.' }, exp: `전체 ${m}을 ${v.k}로 똑같이 나누어요.` },
            toImproper(v), lastMixed(v, unit),
        ],
        exp: `${m} ÷ ${v.k} = ${mixed([v.all, v.d * v.k])}이에요.`,
    };
};
const quarters = (isCut) => draw(320, 132, [
    ...range(2).flatMap((i) => (isCut ? range(4).map((k) => rect(10 + 75 * k, 8 + i * 40, 75, 28, 'soft')) : [rect(10, 8 + i * 40, 300, 28, 'soft')])),
    rect(10, 88, 75, 28, 'soft'), ...(isCut ? [] : [...frac(110, 102, '1/4', { size: 13 })]),
]);

const lesson4 = {
    warm: [hard],
    explore: {
        say: '1m짜리 끈 2개와 1/4m짜리 끈 1개가 있어요. 모두 2 1/4m예요.', q: '1/4m짜리로 자르면 모두 몇 도막일까요?',
        tap: { label: '1/4m씩 자르기', n: 1, pic: (k) => quarters(k > 0) }, a: 9, unit: '도막',
        why: { 8: '1m짜리 2개만 세었어요. 1/4m짜리도 한 도막이에요.', 3: '자르기 전의 끈 수예요. 자른 도막을 세어 보세요.', _: '1m는 4도막이에요. 4도막, 4도막, 그리고 1도막이에요.' }, exp: '4 + 4 + 1 = 9이에요.',
    },
    show: [
        { say: '2 1/4을 3으로 나누려고 해요. 자연수 2는 3으로 나누어떨어지지 않아요.', pic: quarters(false), eq: '2 1/4 ÷ 3 = □' },
        { say: '대분수를 가분수로 바꾸면 모두 같은 조각이 돼요. 1/4이 9개예요.', pic: quarters(true), eq: '2 1/4 = 9/4' },
        { say: '9조각을 3으로 나누면 3조각씩이에요. 그래서 3/4이에요.', pic: fractionBars([3], 4), eq: '9/4 ÷ 3 = 3/4' },
        { say: '분자가 나누어떨어지지 않으면 곱셈으로 바꾸어요. 먼저 가분수로 바꾸는 것은 똑같아요.', pic: formula([['1', [2, 5], '÷ 3 =', [7, 5], '÷ 3'], ['=', [7, 5], '×', [1, 3], '=', [7, 15]]], { gap: 9 }) },
        { say: '이야기 문제에서는 전체가 얼마인지, 몇으로 똑같이 나누는지를 찾아 식을 세워요.', pic: barPic([[1, '?', 'a'], [1, '', 'soft'], [1, '', 'soft']], { whole: '물 전체' }), eq: '(전체) ÷ (나누는 수) = (하나의 몫)' },
    ],
    make: [mixedOne, mixedStory],
    remember: '대분수는 먼저 가분수로 바꾼 다음 자연수로 나누어요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
