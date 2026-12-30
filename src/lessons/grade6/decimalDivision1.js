import { decimal, line, mixChoices, numberLine, range, rect, text } from '../kit.js';
import { because, digitSteps, division, draw, formula, longPic, NAMES } from './pics1.js';

// --- 1. By the division of whole numbers
// 1 is a bar of ten squares, 0.1 is one square. given: 0 nothing, 1 the ones, 2 the tenths too
const decimalBlocks = (ones, tenths, k, given) => {
    const one = 94 / 10;
    const bar = (x, y) => range(10).map((i) => rect(x + i * one, y, one, 13, 'soft', 'thin')).concat(rect(x, y, 94, 13));
    const square = (x, y) => rect(x, y, one, 13, 'a');
    const [perOne, perTenth] = [ones / k, tenths / k];
    const wide = 330 / k;
    return draw(340, 162, [
        text(8, 16, '남은 것', { size: 12, anchor: 'start' }),
        ...(given < 1 ? range(ones).map((i) => bar(64 + (i % 2) * 114, 8 + Math.floor(i / 2) * 19)) : []),
        ...(given < 2 ? range(tenths).map((i) => square(64 + i * 15, 48)) : []),
        ...(given > 1 ? [text(80, 16, '없음', { size: 12 })] : []),
        ...range(k).flatMap((i) => {
            const x = 5 + wide * i;
            return [
                rect(x + 2, 72, wide - 4, 62, 'white'), text(x + wide / 2, 148, NAMES[i], { size: 13 }),
                ...(given > 0 ? range(perOne).map((j) => bar(x + (wide - 94) / 2, 80 + j * 18)) : []),
                ...(given > 1 ? range(perTenth).map((j) => square(x + (wide - 94) / 2 + j * 15, 114)) : []),
            ];
        }),
    ]);
};
const pointWhy = (m, places) => because(decimal(m, places), [
    [m, '소수점을 찍지 않았어요. 나누어지는 수가 작아졌으니 몫도 작아져야 해요.'],
    ...[1, 2, 3].filter((p) => p !== places).map((p) => [decimal(m, p), p < places ? '소수점이 오른쪽으로 치우쳤어요. 나누어지는 수가 얼마나 작아졌는지 다시 보세요.' : '너무 작아졌어요. 나누어지는 수가 작아진 만큼만 작아져야 해요.']),
], `나누는 수는 그대로예요. 나누어지는 수가 1/${10 ** places}이 되면 몫은 어떻게 될까요?`);
const known = (r) => {
    const places = r.int(1, 2);
    const [k, m] = r.until(() => [r.int(2, 9), r.int(112, 432)], ([x, y]) => y % 10 !== 0 && x * y < 1000);
    const n = k * m;
    return {
        q: `${n} ÷ ${k} = ${m}이에요. 이것을 이용해 나눗셈을 하세요.`, eq: `${decimal(n, places)} ÷ ${k} = □`, a: decimal(m, places), pad: 'decimal', why: pointWhy(m, places),
        steps: [
            { q: `${decimal(n, places)}은 ${n}의 몇 분의 몇일까요?`, choices: ['1/10', '1/100', '1/1000'], a: `1/${10 ** places}`, why: { _: '소수점이 왼쪽으로 몇 자리 옮겨졌는지 세어 보세요. 한 자리에 1/10씩이에요.' }, exp: `소수점이 왼쪽으로 ${places}자리 옮겨졌으니 1/${10 ** places}이에요.` },
            { q: '나누는 수가 그대로이면 몫은 어떻게 될까요?', choices: ['1/10이 돼요', '1/100이 돼요', '그대로예요'], a: `1/${10 ** places}이 돼요`, why: { '그대로예요': '나눌 것이 적어지면 한 사람 몫도 적어져요.', _: '몫은 나누어지는 수가 작아진 만큼 똑같이 작아져요.' }, exp: `몫도 1/${10 ** places}이 돼요.` },
            { q: `${m}의 1/${10 ** places}은 얼마일까요?`, a: decimal(m, places), pad: 'decimal', why: because(decimal(m, places), [[m, `소수점을 왼쪽으로 ${places}자리 옮겨 보세요.`]], `${m} 끝에 소수점이 있다고 생각하고 왼쪽으로 ${places}자리 옮겨요.`), exp: `${decimal(m, places)}이에요.` },
        ],
        exp: `나누어지는 수가 1/${10 ** places}이 되면 몫도 1/${10 ** places}이 돼요. ${decimal(n, places)} ÷ ${k} = ${decimal(m, places)}이에요.`,
    };
};
const units = (r) => {
    const places = r.int(1, 2);
    const k = r.int(2, 4);
    const m = r.until(() => (places === 1 ? r.int(11, 48) : r.int(111, 348)), (v) => !String(v).includes('0') && [...String(v)].every((c) => c * k < 10));
    const n = m * k;
    const unit = decimal(1, places);
    return {
        q: `${unit}이 몇 개인지 생각하며 나눗셈을 하세요.`, eq: `${decimal(n, places)} ÷ ${k} = □`, a: decimal(m, places), pad: 'decimal', why: pointWhy(m, places),
        steps: [
            { q: `${decimal(n, places)}은 ${unit}이 몇 개일까요?`, a: n, unit: '개', why: because(n, [[decimal(n, places), `수를 그대로 쓰지 말고 ${unit}의 개수를 세어요.`], ...(places === 2 ? [[decimal(n, 1), '0.1의 개수를 세었어요. 0.01은 그보다 더 많아요.']] : [])], `1은 ${unit}이 ${10 ** places}개예요.`), exp: `${unit}이 ${n}개예요.` },
            { q: `${n}개를 똑같이 ${k}로 나누면 몇 개씩일까요?`, eq: `${n} ÷ ${k} = □`, a: m, unit: '개', why: { _: '높은 자리부터 차례로 나누어 보세요.' }, exp: `${m}개씩이에요.` },
            { q: `${unit}이 ${m}개이면 얼마일까요?`, a: decimal(m, places), pad: 'decimal', why: because(decimal(m, places), [[m, `${m}은 개수예요. 하나의 크기는 ${unit}이에요.`]], `${unit}이 ${10 ** places}개이면 1이에요.`), exp: `${decimal(m, places)}이에요.` },
        ],
        exp: `${unit}이 ${n}개이고 ${n} ÷ ${k} = ${m}이에요. 그래서 ${decimal(n, places)} ÷ ${k} = ${decimal(m, places)}이에요.`,
    };
};

const lesson1 = {
    warm: [{ q: '4.8은 0.1이 몇 개일까요?', a: 48, unit: '개', why: { '4.8': '4.8은 수의 크기예요. 0.1을 몇 개 모아야 하는지 세어요.', 12: '4와 8을 더했어요. 1은 0.1이 10개예요.', 8: '소수 부분만 세었어요. 4는 0.1이 몇 개일까요?', _: '1은 0.1이 10개예요. 4는 0.1이 40개예요.' }, exp: '4는 0.1이 40개, 0.8은 0.1이 8개라서 48개예요.' }],
    explore: {
        say: '긴 막대는 1, 작은 네모는 0.1이에요. 3.6을 세 명에게 똑같이 나눠 주세요.', q: '한 명이 받은 수는 얼마인가요?',
        tap: { label: '똑같이 나눠 주기', n: 2, pic: (k) => decimalBlocks(3, 6, 3, k) }, a: '1.2', pad: 'decimal',
        why: { 3: '막대 1개와 네모 2개를 그냥 더했어요. 네모 하나는 0.1이에요.', 12: '네모 하나는 1이 아니라 0.1이에요.', '3.6': '3.6은 전체예요. 한 명의 칸만 보세요.', _: '한 명의 칸에 긴 막대가 몇 개, 작은 네모가 몇 개 있나요?' }, exp: '1이 1개, 0.1이 2개라서 1.2예요.',
    },
    show: [
        { say: '3.6은 0.1이 36개예요. 이것을 3명이 똑같이 나누어요.', pic: decimalBlocks(3, 6, 3, 0), eq: '3.6 → 0.1이 36개' },
        { say: '자연수처럼 나누면 한 명이 12개씩이에요. 0.1이 12개이면 1.2예요.', pic: decimalBlocks(3, 6, 3, 2), eq: '36 ÷ 3 = 12  →  3.6 ÷ 3 = 1.2' },
        { say: '나누어지는 수가 1/10이 되면 몫도 1/10이 돼요.', pic: formula([['36', '÷ 3 =', '12'], ['↓', [1, 10], '     ', '↓', [1, 10]], ['3.6', '÷ 3 =', '1.2']], { size: 18 }) },
        { say: '나누어지는 수가 1/100이 되면 몫도 1/100이 돼요.', pic: formula([['369', '÷ 3 =', '123'], ['↓', [1, 100], '     ', '↓', [1, 100]], ['3.69', '÷ 3 =', '1.23']], { size: 18 }) },
    ],
    make: [units, known],
    types: ['g6-quotient-point:1'],
    remember: '나누는 수가 같을 때 나누어지는 수가 1/10이 되면 몫도 1/10이 돼요.',
};

// --- 2. In columns
const digitsOf = (m) => String(m).split('');
const longWhy = (m, places, k, a) => because(decimal(m, places), [
    [m, '소수점을 빠뜨렸어요. 나누어지는 수의 소수점 바로 위에 찍어요.'],
    ...[1, 2, 3].filter((p) => p !== places).map((p) => [decimal(m, p), '숫자는 맞아요. 소수점을 나누어지는 수의 소수점 바로 위에 맞추어 찍어 보세요.']),
    ...(String(m).includes('0') ? [[decimal(Number(String(m).replace(/0/g, '')), places), '몫의 0을 빠뜨렸어요. 나눌 수 없는 자리에는 0을 써요.'], [decimal(Number(String(m).replace(/0/g, '')), places - 1), '몫의 0을 빠뜨렸어요. 나눌 수 없는 자리에는 0을 써요.']] : []),
    [decimal(Math.floor(m / 10), places - 1), '아직 남은 수가 있어요. 나머지가 0이 될 때까지 나누어요.'],
], `맨 앞자리부터 차례로 나누어 보세요. ${k}과 몫을 곱하면 ${a}이 되어야 해요.`);
const longAsk = (a, k, m, places) => ({
    q: '세로로 계산하여 몫을 구하세요.', eq: `${a} ÷ ${k} = □`, pic: longPic(a, k, places, { done: 0 }), a: decimal(m, places), pad: 'decimal', why: longWhy(m, places, k, a), steps: digitSteps(a, k, places),
    exp: `${a} ÷ ${k} = ${decimal(m, places)}이에요. 곱해서 확인하면 ${decimal(m, places)} × ${k} = ${a}이에요.`,
});
// Division numbers whose quotient has two or three digits
const longNumbers = (r, isAllowed) => r.until(() => {
    const places = r.int(1, 2);
    const [k, m] = [r.int(2, 9), r.int(places === 1 ? 12 : 112, places === 1 ? 199 : 499)];
    return { k, m, places, a: decimal(k * m, places) };
}, (v) => { const { steps } = division(v.a, v.k, v.places); return steps.length >= 2 && steps.length <= 3 && v.k * v.m < 3000 && isAllowed(v); });
const plain = ({ k, m }) => (k * m) % 10 !== 0 && !digitsOf(m).includes('0');
const column = (r) => { const v = longNumbers(r, plain); return longAsk(v.a, v.k, v.m, v.places); };
// [question, unit, the largest believable quotient]
const STORY = [
    [(a, k) => `리본 ${a}m를 똑같이 ${k}도막으로 잘랐어요. 한 도막은 몇 m일까요?`, 'm', 3],
    [(a, k) => `감자 ${a}kg을 상자 ${k}개에 똑같이 나누어 담았어요. 한 상자에 담은 감자는 몇 kg일까요?`, 'kg', 20],
    [(a, k) => `페인트 ${a}L를 통 ${k}개에 똑같이 나누어 담았어요. 한 통에는 몇 L가 들어 있을까요?`, 'L', 20],
    [(a, k) => `길이가 같은 막대 ${k}개를 겹치지 않게 한 줄로 이었더니 ${a}m예요. 막대 하나는 몇 m일까요?`, 'm', 3],
];
const storyOf = (r, { a, k, m, places }) => {
    const [write, unit] = r.pick(STORY.filter(([, , most]) => Number(decimal(m, places)) <= most));
    const { q: _q, eq: _eq, pic: _pic, ...rest } = longAsk(a, k, m, places);
    const first = { q: '알맞은 식은 무엇일까요?', choices: mixChoices(r, `${a} ÷ ${k}`, [`${a} × ${k}`, `${k} ÷ ${a}`]), a: `${a} ÷ ${k}`, why: { [`${a} × ${k}`]: '곱하면 전체보다 커져요. 하나의 몫은 전체보다 작아요.', _: '두 수의 자리가 바뀌었어요. 나누어지는 전체가 앞에 와요.' }, exp: `전체 ${a}을 ${k}로 똑같이 나누어요.` };
    return { q: write(a, k), ...rest, unit, steps: [first, ...rest.steps] };
};
const columnStory = (r) => storyOf(r, longNumbers(r, plain));

const lesson2 = {
    warm: [known],
    explore: {
        say: '92 ÷ 4는 23이에요. 9.2 ÷ 4도 세로로 쓰면 숫자가 똑같아요.', q: '9.2 ÷ 4의 몫은 얼마일까요?', pic: longPic(92, 4, 0), choices: ['0.23', '2.3', '23'], a: '2.3',
        why: { 23: '9.2는 92보다 작아요. 몫도 23보다 작아져야 해요.', _: '9를 4로 나누면 2보다 조금 커요. 0.23은 너무 작아요.' }, exp: '9.2는 92의 1/10이라 몫도 1/10인 2.3이에요.',
    },
    show: [
        { say: '7.56 ÷ 4를 세로로 써요. 자연수처럼 높은 자리부터 나누어요.', pic: longPic('7.56', 4, 2, { done: 0 }) },
        { say: '7에 4가 한 번 들어가고 3이 남아요. 소수 첫째 자리의 5를 내려 써요.', pic: longPic('7.56', 4, 2, { done: 1 }), eq: '4 × 1 = 4' },
        { say: '몫의 소수점은 나누어지는 수의 소수점 바로 위에 찍어요. 그다음 35를 4로 나누어요.', pic: longPic('7.56', 4, 2, { done: 2 }), eq: '4 × 8 = 32' },
        { say: '6을 내려 36을 4로 나누면 딱 떨어져요. 몫은 1.89예요.', pic: longPic('7.56', 4, 2), eq: '7.56 ÷ 4 = 1.89' },
        { say: '7.56은 8보다 조금 작아요. 8 ÷ 4 = 2이니 몫이 2보다 조금 작으면 맞아요.', eq: '1.89 → 2보다 조금 작아요' },
    ],
    make: [column, columnStory],
    remember: '자연수처럼 나누고, 몫의 소수점은 나누어지는 수의 소수점 바로 위에 찍어요.',
};

// --- 3. Bringing down a zero
const zeroNumbers = (r) => r.until(() => {
    const [k, m] = [r.pick([2, 4, 5, 6, 8]), r.int(112, 985)];
    return { k, m, places: 2, a: decimal(k * m, 2) };
}, ({ k, m, a }) => (k * m) % 10 === 0 && (k * m) % 100 !== 0 && m % 10 === 5 && !digitsOf(m).includes('0') && a.length <= 4);
const zeroDown = (r) => { const v = zeroNumbers(r); return longAsk(v.a, v.k, v.m, 2); };
const zeroStory = (r) => storyOf(r, zeroNumbers(r));
const tenthCut = (isCut) => draw(320, 86, [
    ...(isCut ? range(10).map((i) => rect(20 + i * 28, 12, 28, 34, i < 5 ? 'soft' : 'a')) : [rect(20, 12, 280, 34, 'soft')]),
    text(160, 66, isCut ? '0.01이 10개' : '0.1이 1개', { size: 14 }),
]);

const lesson3 = {
    warm: [{ q: '7.5와 크기가 같은 수는 무엇일까요?', choices: ['7.05', '7.50', '75'], a: '7.50', why: { '7.05': '0이 5 앞에 들어가면 5의 자리가 바뀌어요.', _: '소수점이 없어지면 10배가 돼요.' }, exp: '소수의 오른쪽 끝에 0을 붙여도 크기는 같아요.' }, column],
    explore: {
        say: '0.1 하나를 2명이 똑같이 나누려고 해요. 하나로는 나눌 수 없어 더 잘게 바꾸어요.', q: '한 명은 0.01을 몇 개씩 가질까요?',
        tap: { label: '0.01 10개로 바꾸기', n: 1, pic: (k) => tenthCut(k > 0) }, a: 5, unit: '개',
        why: { 10: '10개는 전체예요. 2명이 나누어 가져요.', 2: '2는 사람의 수예요. 한 명이 갖는 개수를 세어요.', _: '0.01 10개를 2명이 똑같이 나누어요.' }, exp: '10 ÷ 2 = 5라서 한 명은 0.05를 가져요.',
    },
    show: [
        { say: '7.5 ÷ 2를 해 볼까요? 7에 2가 세 번 들어가고 1이 남아요. 5를 내려 15가 돼요.', pic: longPic('7.5', 2, 2, { done: 1 }) },
        { say: '15에 2가 일곱 번 들어가고 1이 또 남았어요. 이 1은 0.1이 1개라는 뜻이에요.', pic: draw(330, 60, [text(165, 18, '남은 1 → 0.1이 1개', { size: 17 }), text(165, 44, '0.1 = 0.01이 10개', { size: 17 })]), eq: '15 - 14 = 1' },
        { say: '7.5는 7.50과 같아요. 그래서 끝에 0이 있다고 보고 내려 쓸 수 있어요.', pic: longPic('7.5', 2, 2, { done: 2 }), eq: '7.5 = 7.50' },
        { say: '10을 2로 나누면 5예요. 나머지가 0이 되었으니 끝이에요.', pic: longPic('7.5', 2, 2), eq: '7.5 ÷ 2 = 3.75' },
        { say: '몫에 나누는 수를 곱해 처음 수가 나오면 맞아요.', eq: '3.75 × 2 = 7.5' },
    ],
    make: [zeroDown, zeroStory],
    remember: '나누어떨어지지 않으면 소수 끝에 0이 있다고 생각하고 0을 내려 계속 나누어요.',
};

// --- 4. Zeros in the quotient
const midZero = (r) => {
    const v = r.until(() => { const [k, m] = [r.int(2, 9), r.int(1, 4) * 100 + r.int(2, 9)]; return { k, m, a: decimal(k * m, 2) }; }, ({ k, m }) => (k * m) % 100 >= 10 && k * m < 3000 && division(decimal(k * m, 2), k, 2).steps.length === 3);
    return longAsk(v.a, v.k, v.m, 2);
};
const underOne = (r) => {
    const v = r.until(() => { const [k, m] = [r.int(3, 9), r.int(12, 98)]; return { k, m, a: decimal(k * m, 2) }; }, ({ k, m }) => k * m > 100 && (k * m) % 10 !== 0 && m % 10 !== 0 && m % 11 !== 0);
    return longAsk(v.a, v.k, v.m, 2);
};
const lengthBar = draw(330, 72, [
    ...range(3).map((i) => rect(10 + i * 92, 12, 92, 32, 'soft')), rect(286, 12, 14, 32, 'a'),
    ...range(3).map((i) => text(56 + i * 92, 28, '1m', { size: 14 })), text(290, 58, '0.15m', { size: 13 }),
]);

const lesson4 = {
    warm: [zeroDown],
    explore: {
        say: '끈 3.15m를 3명이 똑같이 나누어요. 먼저 1m씩 가졌더니 0.15m가 남았어요.', q: '남은 0.15m를 나누면 한 명은 몇 m를 더 가질까요?', pic: lengthBar, a: '0.05', unit: 'm', pad: 'decimal',
        why: { '0.5': '0.5m씩 3명이면 1.5m가 필요해요. 남은 끈은 0.15m뿐이에요.', 5: '0.15는 0.01이 15개예요. 5는 0.01의 개수예요.', _: '0.15는 0.01이 15개예요. 15개를 3명이 나누면 몇 개씩일까요?' }, exp: '0.01이 5개씩이라 0.05m예요. 그래서 한 명은 1.05m를 가져요.',
    },
    show: [
        { say: '3.15 ÷ 3을 세로로 해요. 3에 3이 한 번 들어가고, 1을 내려 써요.', pic: longPic('3.15', 3, 2, { done: 1 }) },
        { say: '1은 3보다 작아서 한 번도 들어가지 않아요. 이 자리에는 0을 써요.', pic: longPic('3.15', 3, 2, { done: 2 }), eq: '몫의 소수 첫째 자리 → 0' },
        { say: '5까지 내려 15를 3으로 나누면 5예요. 몫은 1.05예요.', pic: longPic('3.15', 3, 2), eq: '3.15 ÷ 3 = 1.05' },
        { say: '0을 빠뜨려 1.5라고 쓰면 안 돼요. 곱해 보면 처음 수와 달라요.', eq: '1.5 × 3 = 4.5' },
        { say: '자연수 부분이 나누는 수보다 작으면 몫의 자연수 자리에 0을 써요.', pic: longPic('2.52', 7, 2), eq: '2.52 ÷ 7 = 0.36' },
    ],
    make: [midZero, underOne],
    types: ['g6-decimal-quotient:1'],
    remember: '내려 쓴 수가 나누는 수보다 작으면 몫의 그 자리에 0을 써요.',
};

// --- 5. Whole ÷ whole as a decimal, and estimating
const wholeNumbers = (r) => r.until(() => {
    const [a, k] = [r.int(1, 39), r.pick([2, 4, 5, 8])];
    const hundredths = (a * 100) / k;
    const places = hundredths % 10 === 0 ? 1 : 2;
    return { a, k, places, m: hundredths / (places === 1 ? 10 : 1), isExact: Number.isInteger(hundredths) };
}, ({ a, k, places, isExact }) => isExact && a % k !== 0 && division(a, k, places).steps.length <= 3);
const asDecimal = (r) => {
    const { a, k, places, m } = wholeNumbers(r);
    const ask = longAsk(String(a), k, m, places);
    const wrong = because(decimal(m, places), [
        ...(a > k ? [[`${Math.floor(a / k)}.${a % k}`, `나머지 ${a % k}을 소수점 뒤에 그대로 쓰면 안 돼요. 0을 내려 계속 나누어요.`], [Math.floor(a / k), '나머지가 있어요. 소수점을 찍고 0을 내려 계속 나누어요.']] : []),
        ...(Number.isInteger((k * 1000) / a) ? [[decimal((k * 1000) / a, 3), `${k} ÷ ${a}을 했어요. 앞의 수를 뒤의 수로 나누어요.`]] : []),
    ], ask.why._);
    return { ...ask, q: '몫을 소수로 나타내세요.', why: { ...ask.why, ...wrong } };
};
const estimate = (r) => {
    const { k, m, near } = r.until(() => {
        const [by, whole] = [r.int(3, 9), r.int(3, 9)];
        const value = whole * 10 + r.pick([-2, -1, 1, 2]);
        return { k: by, m: value, near: whole };
    }, (v) => v.k * v.near >= 12 && v.k !== v.near && Math.abs(v.m - v.near * 10) * v.k < 15);
    const a = decimal(k * m, 1);
    const round = k * near;
    const right = decimal(m, 1);
    return {
        q: '어림하여 몫의 소수점이 알맞은 것을 고르세요.', eq: `${a} ÷ ${k} = □`, choices: r.shuffle([decimal(m, 2), right, String(m)]), a: right,
        why: { [String(m)]: `${m} × ${k}은 ${m * k}이라 너무 커요. ${k}단에서 ${a}과 가까운 수를 떠올려 보세요.`, _: `${decimal(m, 2)}은 1보다 작아요. ${a}은 ${k}보다 크니 몫은 1보다 커야 해요.` },
        steps: [
            { q: `${a}과 가까운 자연수 가운데 ${k}로 나누어떨어지는 수는 무엇일까요?`, choices: r.shuffle([round - k, round, round + k]), a: round, why: { _: `세 수 모두 ${k}로 나누어떨어져요. ${a}과 가장 가까운 수를 고르세요.` }, exp: `${k}로 나누어떨어지는 수 가운데 ${round}이 ${a}과 가장 가까워요.` },
            { q: '그 수로 나누면 몫은 얼마일까요?', eq: `${round} ÷ ${k} = □`, a: near, why: { _: `${k}단에서 ${round}을 찾아보세요.` }, exp: `몫은 ${near}에 가까워야 해요.` },
        ],
        exp: `${a}과 가까운 ${round}으로 어림하면 ${round} ÷ ${k} = ${near}이에요. 그래서 ${near}에 가까운 ${right}이에요.`,
    };
};
const cutRope = (v) => {
    const x = 20 + v * 95;
    return draw(330, 78, [rect(20, 14, v * 95, 30, 'soft'), rect(x, 14, 285 - v * 95, 30, 'a'), line(x, 6, x, 52, 'bold'), text((20 + x) / 2, 29, '민지', { size: 13 }), text((x + 305) / 2, 29, '준호', { size: 13 }), ...numberLine(20, 58, 285, 0, 3, [], 12).items.slice(1), text(20, 66, '0m', { size: 12 }), text(305, 66, '3m', { size: 12 })]);
};

const lesson5 = {
    warm: [underOne],
    explore: {
        say: '끈 3m를 민지와 준호가 똑같이 나누려고 해요. 손잡이를 밀어 자를 곳을 찾아보세요.', q: '두 사람의 끈이 똑같아지게 하세요.',
        slide: { min: 0.5, max: 2.5, step: 0.25, start: 0.5, pic: cutRope, label: (v) => `민지의 끈 ${v}m` }, a: 1.5, unit: 'm',
        why: (response) => (Number(response) < 1.5 ? '민지의 끈이 더 짧아요. 오른쪽으로 더 밀어 보세요.' : '민지의 끈이 더 길어요. 왼쪽으로 밀어 보세요.'), exp: '한 명이 1.5m씩 가져요. 3 ÷ 2의 몫이 1.5예요.',
    },
    show: [
        { say: '3 ÷ 2를 해요. 3에 2가 한 번 들어가고 1이 남아요. 3은 3.0과 같으니 0을 내려 써요.', pic: longPic(3, 2, 1, { done: 1 }), eq: '3 = 3.0' },
        { say: '몫에 소수점을 찍고 10을 2로 나누면 5예요. 나머지가 0이 되었어요.', pic: longPic(3, 2, 1), eq: '3 ÷ 2 = 1.5' },
        { say: '분수로 바꾸어도 같은 답이 나와요. 분모를 10으로 만들면 소수가 돼요.', pic: formula([['3 ÷ 2 =', [3, 2], '=', [15, 10], '= 1.5']]) },
        { say: '3 ÷ 4처럼 앞의 수가 더 작으면 0부터 써요. 0은 필요한 만큼 여러 번 내려요.', pic: longPic(3, 4, 2), eq: '3 ÷ 4 = 0.75' },
        { say: '계산하기 전에 어림하면 소수점을 잘못 찍은 것을 찾을 수 있어요. 28.7을 28로 보고 나누어 봐요.', pic: draw(330, 62, [text(165, 18, '28 ÷ 7 = 4', { size: 18 }), text(165, 46, '28.7 ÷ 7 = 4.1', { size: 18 })]), eq: '몫은 4에 가까워요' },
    ],
    make: [asDecimal, estimate],
    remember: '자연수 뒤에 소수점과 0이 있다고 생각하고 계속 나누면 몫을 소수로 나타낼 수 있어요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
