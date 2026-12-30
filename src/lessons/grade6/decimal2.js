import { decimal, line, numberLine, pic, range, rect, show, text } from '../kit.js';
import { cutBar, longDivision, scaleUp, span } from './pics2.js';

// Everything is kept in whole numbers of 0.1 or 0.01
const tenth = (n) => decimal(n, 1);
const cent = (n) => decimal(n, 2);

// --- 1. 자릿수가 같은 소수의 나눗셈
const CUTS = [
    { q: (a, b) => `끈 ${a}m를 ${b}m씩 자르면 몇 도막이 될까요?`, unit: '도막', mark: 'm' },
    { q: (a, b) => `우유 ${a}L를 한 컵에 ${b}L씩 따르면 몇 컵이 될까요?`, unit: '컵', mark: 'L' },
    { q: (a, b) => `밀가루 ${a}kg을 한 봉지에 ${b}kg씩 담으면 몇 봉지가 될까요?`, unit: '봉지', mark: 'kg' },
];
const inTenths = (r) => {
    const [each, k] = r.until(() => [r.int(2, 9), r.int(3, 9)], ([x, y]) => x !== y && x * y <= 36 && x * y > 10 && (x * y) % 10 !== 0);
    const n = each * k;
    const { q, unit, mark } = r.pick(CUTS);
    return {
        q: q(tenth(n), tenth(each)), eq: `${tenth(n)} ÷ ${tenth(each)} = □`, pic: cutBar({ n, d: 10, total: `${tenth(n)}${mark}` }), a: k, unit,
        why: {
            [tenth(k)]: '몫에 소수점을 찍었어요. 0.1의 개수끼리 나누면 묶음의 수가 나와요.',
            [k * 10]: `${n} ÷ ${each}을 다시 계산해 보세요. 두 수를 똑같이 10배 하면 몫은 그대로예요.`,
            [tenth(n - each)]: `${tenth(each)}을 한 번 뺐어요. 몇 번 덜어 낼 수 있는지 세어요.`,
            [each]: `${each}은 한 묶음에 든 0.1의 개수예요. 묶음의 수를 구해요.`,
            _: `그림에서 0.1짜리 칸을 ${each}칸씩 묶어 보세요.`,
        },
        steps: [
            { q: `${tenth(n)}은 0.1이 몇 개일까요?`, a: n, unit: '개', pic: cutBar({ n, d: 10, total: tenth(n) }), why: { [n % 10]: '1보다 큰 부분도 0.1로 세어요. 1은 0.1이 10개예요.', _: '1은 0.1이 10개예요. 소수점을 떼고 읽은 수와 견주어 보세요.' }, exp: `${tenth(n)}은 0.1이 ${n}개예요.` },
            { q: `${tenth(each)}은 0.1이 몇 개일까요?`, a: each, unit: '개', why: { _: '0.1이 1개면 0.1, 2개면 0.2예요.' }, exp: `${tenth(each)}은 0.1이 ${each}개예요.` },
            { q: `${n}칸을 ${each}칸씩 묶으면 몇 묶음일까요?`, eq: `${n} ÷ ${each} = □`, a: k, unit: '묶음', pic: cutBar({ n, d: 10, each, made: k, word: '' }), why: { _: `${each} × □ = ${n}을 떠올려 보세요.` }, exp: `${n} ÷ ${each} = ${k}이에요.` },
        ],
        exp: `0.1이 ${n}개, 한 번에 ${each}개씩이니까 ${n} ÷ ${each} = ${k}이에요.`,
    };
};
const inCents = (r) => {
    const [each, k] = r.until(() => [r.int(12, 48), r.int(3, 12)], ([x, y]) => x % 10 !== 0 && (x * y) % 10 !== 0 && x * y > 100 && x !== y);
    const n = each * k;
    return {
        q: '두 수를 똑같이 몇 배 해서 자연수의 나눗셈으로 바꾸어 계산하세요.', eq: `${cent(n)} ÷ ${cent(each)} = □`, a: k,
        why: {
            [cent(k)]: '두 수를 모두 100배 했으니 몫은 바뀌지 않아요. 몫을 다시 줄이지 않아요.',
            [tenth(k)]: '몫에 소수점을 찍었어요. 두 수를 똑같이 늘리면 몫은 그대로예요.',
            [k * 10]: `${n} ÷ ${each}의 몫의 자리를 다시 살펴보세요.`,
            [k * 100]: '두 수를 100배 해도 몫은 100배가 되지 않아요. 몫은 그대로예요.',
            _: `두 수에 100을 곱하면 ${n} ÷ ${each}이에요. 이 나눗셈을 해 보세요.`,
        },
        steps: [
            { q: `${cent(n)}은 0.01이 몇 개일까요?`, a: n, unit: '개', why: { [tenth(n)]: '100배를 해야 0.01의 개수가 나와요.', _: '1은 0.01이 100개예요. 소수점을 오른쪽으로 두 자리 옮겨 보세요.' }, exp: `${cent(n)} × 100 = ${n}이에요.` },
            { q: `${cent(each)}은 0.01이 몇 개일까요?`, a: each, unit: '개', why: { _: '소수점을 오른쪽으로 두 자리 옮겨 보세요.' }, exp: `${cent(each)} × 100 = ${each}이에요.` },
            { q: '자연수끼리 나누어 보세요.', eq: `${n} ÷ ${each} = □`, a: k, pic: scaleUp({ from: [cent(n), cent(each)], to: [n, each], times: 100 }), why: { _: `${each}에 얼마를 곱하면 ${n}이 될까요?` }, exp: `${each} × ${k} = ${n}이에요.` },
        ],
        exp: `두 수에 100을 곱하면 ${n} ÷ ${each} = ${k}이에요. 몫은 그대로예요.`,
    };
};
const lesson1 = {
    warm: [{ q: '1.2는 0.1이 몇 개일까요?', pic: cutBar({ n: 12, d: 10, total: '1.2' }), a: 12, unit: '개', why: { 2: '1도 0.1로 세어야 해요. 1은 0.1이 10개예요.', _: '작은 칸 하나가 0.1이에요. 모두 세어 보세요.' }, exp: '1은 0.1이 10개, 0.2는 2개라서 12개예요.' }],
    explore: {
        say: '끈이 1.2m 있어요. 0.4m씩 잘라 보세요.', q: '모두 몇 도막이 되었나요?',
        tap: { label: '0.4m씩 자르기', n: 3, pic: (k) => cutBar({ n: 12, d: 10, each: 4, made: k, total: '1.2m', word: '도막' }) },
        a: 3, unit: '도막', why: { 4: '4는 한 도막에 든 칸의 수예요. 도막의 수를 세어요.', '0.3': '도막은 하나, 둘 세는 수예요. 소수점이 필요 없어요.', 12: '12는 0.1m짜리 칸의 수예요.', _: '색이 바뀔 때마다 한 도막이에요.' }, exp: '0.4m씩 3도막이 되었어요.',
    },
    show: [
        { say: '1.2에서 0.4씩 몇 번 덜어 낼 수 있을까요? 작은 칸 하나는 0.1이에요.', pic: cutBar({ n: 12, d: 10, total: '1.2' }), eq: '1.2 ÷ 0.4 = □' },
        { say: '1.2는 0.1이 12개, 0.4는 0.1이 4개예요. 12칸을 4칸씩 묶으면 3묶음이에요.', pic: cutBar({ n: 12, d: 10, each: 4, made: 3, total: '1.2' }), eq: '1.2 ÷ 0.4 = 12 ÷ 4 = 3' },
        { say: '1.2에도 10을, 0.4에도 10을 곱한 셈이에요. 두 수가 똑같이 10배가 되면 몫은 그대로예요.', pic: scaleUp({ from: ['1.2', '0.4'], to: [12, 4], times: 10, result: 3 }) },
        { say: '소수 두 자리 수는 100배 해요. 1.35는 0.01이 135개, 0.15는 0.01이 15개예요.', pic: scaleUp({ from: ['1.35', '0.15'], to: [135, 15], times: 100, result: 9 }) },
        { say: '두 수를 자연수로 만들어 나누어요. 구한 몫에는 소수점을 다시 찍지 않아요.', eq: '1.35 ÷ 0.15 = 135 ÷ 15 = 9' },
    ],
    make: [inTenths, inCents],
    remember: '두 소수를 똑같이 10배, 100배 해서 자연수로 만들어 나누면 몫은 그대로예요.',
};

// --- 2. 자릿수가 다른 소수의 나눗셈. a is kept in 0.01, b in 0.1, the quotient m in 0.1
const uneven = (r, high = 19) => r.until(() => [r.int(2, high), r.int(12, 95)], ([b, m]) => b % 10 !== 0 && m % 10 !== 0 && (b * m) % 10 !== 0 && b * m > 100 && b * m < 1000);
const pickScaled = (r) => {
    const [b, m] = uneven(r);
    const a = b * m;
    const right = `${tenth(a)} ÷ ${b}`;
    const [onlyB, tooBig, onlyA] = [`${cent(a)} ÷ ${b}`, `${a} ÷ ${b}`, `${tenth(a)} ÷ ${tenth(b)}`];
    return {
        q: `${cent(a)} ÷ ${tenth(b)}과 몫이 같은 식은 무엇일까요?`, choices: r.shuffle([right, onlyB, tooBig, onlyA]), a: right,
        why: {
            [onlyB]: `나누는 수만 10배가 되었어요. ${cent(a)}도 똑같이 10배 해야 해요.`,
            [tooBig]: `앞의 수는 100배, 뒤의 수는 10배가 되었어요. 두 수를 똑같이 늘려야 해요.`,
            [onlyA]: `앞의 수만 10배가 되었어요. ${tenth(b)}도 똑같이 10배 해야 해요.`,
        },
        steps: [
            { q: `나누는 수 ${tenth(b)}을 자연수로 만들려고 해요. 10배만 해도 될까요, 100배를 해야 할까요?`, choices: ['10배만 해도 돼요.', '100배를 해야 해요.'], a: '10배만 해도 돼요.', why: { _: `${tenth(b)}은 0.1이 ${b}개예요. 10배를 하면 얼마가 되나요?` }, exp: `${tenth(b)} × 10 = ${b}이에요.` },
            { q: `${cent(a)}도 똑같이 10배 하면 얼마일까요?`, eq: `${cent(a)} × 10 = □`, a: tenth(a), why: { [a]: '소수점을 두 자리 옮겼어요. 10배는 한 자리만 옮겨요.', [cent(a)]: '아직 그대로예요. 소수점을 오른쪽으로 한 자리 옮겨요.', _: '10배 하면 소수점이 오른쪽으로 한 자리 옮겨져요.' }, exp: `그래서 ${cent(a)} ÷ ${tenth(b)}은 ${right}과 몫이 같아요.` },
        ],
        exp: `두 수를 똑같이 10배 하면 ${right}이에요. 나누는 수가 자연수가 되면 충분해요.`,
    };
};
const unevenCalc = (r) => {
    const [b, m] = uneven(r, 15);
    const a = b * m;
    const answer = tenth(m);
    return {
        q: '나누는 수를 자연수로 만들어 계산하세요.', eq: `${cent(a)} ÷ ${tenth(b)} = □`, a: answer,
        why: {
            [m]: `앞의 수는 100배, 뒤의 수는 10배로 다르게 늘렸어요. ${tenth(a)} ÷ ${b}을 계산해 보세요.`,
            [cent(m)]: `나누는 수만 10배 했어요. ${cent(a)}도 10배 해야 몫이 그대로예요.`,
            [m * 10]: '몫이 너무 커요. 두 수를 똑같이 10배 했는지 살펴보세요.',
            _: `두 수에 10을 곱하면 ${tenth(a)} ÷ ${b}이에요. 몫의 소수점은 옮긴 자리에 맞추어 찍어요.`,
        },
        steps: [
            { q: `${tenth(b)}을 10배 하면 ${b}이에요. ${cent(a)}도 10배 하면 얼마일까요?`, a: tenth(a), pic: scaleUp({ from: [cent(a), tenth(b)], to: ['□', b], times: 10 }), why: { [a]: '소수점을 두 자리 옮겼어요. 10배는 한 자리만 옮겨요.', _: '10배 하면 소수점이 오른쪽으로 한 자리 옮겨져요.' }, exp: `${tenth(a)} ÷ ${b}을 계산하면 돼요.` },
            { q: '먼저 소수점이 없다고 생각하고 나누어 보세요.', eq: `${a} ÷ ${b} = □`, a: m, why: { _: `${b} × □ = ${a}이 되는 수를 찾아요.` }, exp: `${b} × ${m} = ${a}이에요.` },
            { q: `${tenth(a)}은 ${a}의 1/10이에요. 그럼 몫은 얼마일까요?`, eq: `${tenth(a)} ÷ ${b} = □`, a: answer, why: { [m]: '나누어지는 수가 1/10이 되었으니 몫도 1/10이 되어야 해요.', _: `${m}의 1/10을 구해요.` }, exp: `몫은 ${answer}이에요.` },
        ],
        exp: `${cent(a)} ÷ ${tenth(b)}과 ${tenth(a)} ÷ ${b}은 몫이 같아요. 몫은 ${answer}이에요.`,
    };
};
const sameQuotient = (k) => pic(320, 118, range(k + 1).flatMap((i) => {
    const y = 22 + i * 37;
    const by = 10 ** i;
    return [text(120, y, `${8 * by} ÷ ${2 * by}`, { size: 20 }), text(205, y, '= 4', { size: 20, bold: true }), ...(i ? [text(270, y, `${by}배, ${by}배`, { size: 13 })] : [])];
}));
const lesson2 = {
    warm: [inTenths],
    explore: {
        say: '8 ÷ 2의 두 수에 똑같이 10을 곱해 보세요.', q: '두 수를 똑같이 늘리면 몫은 어떻게 되나요?',
        tap: { label: '두 수를 똑같이 10배 하기', n: 2, pic: sameQuotient },
        choices: ['몫이 그대로예요.', '몫도 10배가 돼요.', '몫이 작아져요.'], a: '몫이 그대로예요.',
        why: { '몫도 10배가 돼요.': '= 뒤의 수를 위에서부터 읽어 보세요. 달라졌나요?', '몫이 작아져요.': '= 뒤의 수를 위에서부터 읽어 보세요. 달라졌나요?' }, exp: '나누어지는 수와 나누는 수가 똑같이 늘어나면 몫은 바뀌지 않아요.',
    },
    show: [
        { say: '1.44는 소수 두 자리, 0.6은 소수 한 자리예요. 나누는 수 0.6을 먼저 보세요.', eq: '1.44 ÷ 0.6 = □' },
        { say: '0.6을 10배 하면 자연수 6이에요. 1.44도 똑같이 10배 하면 14.4예요.', pic: scaleUp({ from: ['1.44', '0.6'], to: ['14.4', 6], times: 10 }) },
        { say: '이제 자연수로 나누는 나눗셈이에요. 몫의 소수점은 14.4의 소수점 바로 위에 찍어요.', pic: longDivision({ by: 6, top: '14.4' }), eq: '14.4 ÷ 6 = 2.4' },
        { say: '100배 해서 144 ÷ 60으로 계산해도 몫은 같아요. 두 수를 똑같이 늘리기만 하면 돼요.', pic: scaleUp({ from: ['1.44', '0.6'], to: [144, 60], times: 100, result: '2.4' }) },
        { say: '한쪽만 늘리거나 서로 다르게 늘리면 몫이 달라져요. 꼭 똑같이 늘려요.', eq: '1.44 ÷ 0.6 = 14.4 ÷ 6 = 2.4' },
    ],
    make: [pickScaled, unevenCalc],
    types: ['g6-decimal-quotient:2'],
    remember: '나누는 수가 자연수가 되도록 두 수의 소수점을 똑같이 옮겨요.',
};

// --- 3. 자연수 ÷ 소수
const POUR = [
    { q: (n, b) => `주스 ${n}L를 한 병에 ${b}L씩 담으면 몇 병이 될까요?`, unit: '병', mark: 'L' },
    { q: (n, b) => `리본 ${n}m를 ${b}m씩 자르면 몇 도막이 될까요?`, unit: '도막', mark: 'm' },
    { q: (n, b) => `쌀 ${n}kg을 한 봉지에 ${b}kg씩 담으면 몇 봉지가 될까요?`, unit: '봉지', mark: 'kg' },
];
const byTenths = (r) => {
    const [n, b] = r.until(() => [r.int(2, 18), r.int(2, 35)], ([x, y]) => y % 10 !== 0 && (x * 10) % y === 0 && (x * 10) / y >= 3 && (x * 10) / y <= 40);
    const k = (n * 10) / b;
    const { q, unit, mark } = r.pick(POUR);
    const isShort = n <= 4;
    return {
        q: q(n, tenth(b)), eq: `${n} ÷ ${tenth(b)} = □`, a: k, unit, ...(isShort && { pic: cutBar({ n: n * 10, d: 10, total: `${n}${mark}` }) }),
        why: {
            [tenth(k)]: `나누는 수만 10배 했어요. ${n}도 10배 해서 ${n * 10}으로 만들어요.`,
            [k * 10]: `${n}을 100배 했어요. 두 수를 똑같이 10배만 해요.`,
            [tenth(n * b)]: '두 수를 곱했어요. 몇 번 덜어 낼 수 있는지 나누어 구해요.',
            _: `두 수에 10을 곱하면 ${n * 10} ÷ ${b}이에요.`,
        },
        steps: [
            { q: `${n}은 0.1이 몇 개일까요?`, a: n * 10, unit: '개', why: { [n]: '1은 0.1이 10개예요.', _: `1마다 0.1이 10개씩이에요. 1이 ${n}개예요.` }, exp: `${n} × 10 = ${n * 10}이에요.` },
            { q: `${tenth(b)}은 0.1이 몇 개일까요?`, a: b, unit: '개', why: { _: '10배 하면 소수점이 오른쪽으로 한 자리 옮겨져요.' }, exp: `${tenth(b)} × 10 = ${b}이에요.` },
            { q: `${n * 10}개를 ${b}개씩 묶으면 몇 묶음일까요?`, eq: `${n * 10} ÷ ${b} = □`, a: k, unit: '묶음', pic: isShort ? cutBar({ n: n * 10, d: 10, each: b, made: k, word: '' }) : scaleUp({ from: [n, tenth(b)], to: [n * 10, b], times: 10 }), why: { _: `${b} × □ = ${n * 10}이 되는 수를 찾아요.` }, exp: `${b} × ${k} = ${n * 10}이에요.` },
        ],
        exp: `두 수를 똑같이 10배 하면 ${n * 10} ÷ ${b} = ${k}이에요.`,
    };
};
const byCents = (r) => {
    const [n, b] = r.until(() => [r.int(3, 18), r.pick([25, 75, 15, 45, 16, 24, 32, 36, 125, 175, 225, 12, 48])], ([x, y]) => (x * 100) % y === 0 && (x * 100) / y >= 4 && (x * 100) / y <= 75);
    const k = (n * 100) / b;
    return {
        q: '두 수를 똑같이 늘려 계산하세요.', eq: `${n} ÷ ${cent(b)} = □`, a: k,
        why: {
            [cent(k)]: `나누는 수만 100배 했어요. ${n}도 100배 해야 해요.`,
            [tenth(k)]: `${n}에는 10을, ${cent(b)}에는 100을 곱했어요. 두 수에 모두 100을 곱해요.`,
            [cent(n * b)]: '두 수를 곱했어요. 나눗셈은 몇 번 들어 있는지 구하는 거예요.',
            _: `${cent(b)}은 소수 두 자리 수라 100배 해야 자연수가 돼요. ${n}도 100배 해요.`,
        },
        steps: [
            { q: `${cent(b)}을 자연수로 만들려고 해요. 10배만 해도 될까요, 100배를 해야 할까요?`, choices: ['10배만 해도 돼요.', '100배를 해야 해요.'], a: '100배를 해야 해요.', why: { _: `10배 하면 ${tenth(b)}이에요. 아직 소수예요.` }, exp: `${cent(b)} × 100 = ${b}이에요.` },
            { q: `${n}도 100배 하면 얼마일까요?`, a: n * 100, why: { [n * 10]: '10배예요. 0을 하나 더 붙여요.', _: `${n} 뒤에 0을 두 개 붙인 수예요.` }, exp: `${n} × 100 = ${n * 100}이에요.` },
            { q: '자연수끼리 나누어 보세요.', eq: `${n * 100} ÷ ${b} = □`, a: k, pic: scaleUp({ from: [n, cent(b)], to: [n * 100, b], times: 100 }), why: { _: `${b} × □ = ${n * 100}이 되는 수를 찾아요.` }, exp: `${b} × ${k} = ${n * 100}이에요.` },
        ],
        exp: `두 수를 똑같이 100배 하면 ${n * 100} ÷ ${b} = ${k}이에요.`,
    };
};
const lesson3 = {
    warm: [pickScaled],
    explore: {
        say: '물이 2L 있어요. 한 컵에 0.4L씩 따라 보세요.', q: '모두 몇 컵이 되었나요?',
        tap: { label: '0.4L 따르기', n: 5, pic: (k) => cutBar({ n: 20, d: 10, each: 4, made: k, total: '2L', word: '컵' }) },
        a: 5, unit: '컵', why: { '0.5': '컵의 수를 세어요. 반 컵이 아니에요.', 4: '4는 한 컵에 든 칸의 수예요. 컵의 수를 세어요.', 20: '20은 0.1L짜리 칸의 수예요.', _: '색이 바뀔 때마다 한 컵이에요.' }, exp: '0.4L씩 5컵이 나왔어요.',
    },
    show: [
        { say: '2를 0.1로 세면 20개예요. 자연수도 0.1의 개수로 나타낼 수 있어요.', pic: cutBar({ n: 20, d: 10, total: '2' }), eq: '2 = 2.0' },
        { say: '0.4는 0.1이 4개예요. 20칸을 4칸씩 묶으면 5묶음이에요.', pic: cutBar({ n: 20, d: 10, each: 4, made: 5, total: '2' }), eq: '2 ÷ 0.4 = 20 ÷ 4 = 5' },
        { say: '두 수를 똑같이 10배 한 거예요. 자연수를 10배 하면 뒤에 0이 하나 붙어요.', pic: scaleUp({ from: [2, '0.4'], to: [20, 4], times: 10, result: 5 }) },
        { say: '나누는 수가 소수 두 자리면 100배 해요. 자연수 뒤에 0이 두 개 붙어요.', pic: scaleUp({ from: [7, '0.25'], to: [700, 25], times: 100, result: 28 }) },
        { say: '1보다 작은 수로 나누면 몫이 처음 수보다 커져요. 답을 구한 다음 꼭 견주어 보세요.', eq: '7 ÷ 0.25 = 700 ÷ 25 = 28' },
    ],
    make: [byTenths, byCents],
    types: ['g6-decimal-quotient:3', 'g6-quotient-point:2'],
    remember: '자연수를 소수로 나눌 때도 두 수를 똑같이 10배, 100배 해요. 자연수에는 0을 붙여요.',
};

// --- 4. 몫을 반올림하기
const PLACE = ['일의 자리', '소수 첫째 자리', '소수 둘째 자리', '소수 셋째 자리'];
const endless = (r, places) => r.until(() => {
    const [a, b, p] = [r.int(4, 80), r.pick([3, 6, 7, 9, 11]), r.pick(places)];
    const digits = Math.floor((a * 1000) / b);
    return { a, b, p, digits, next: Math.floor(digits / 10 ** (2 - p)) % 10, low: Math.floor(digits / 10 ** (3 - p)) };
}, ({ a, b, low, p }) => a > b && Number(show([a, b]).split('/')[1] ?? 1) % 2 !== 0 && a % b !== 0 && low % 10 !== 9 && (p === 0 || low % 10 !== 0));
const roundWhy = ({ p, digits, next, low }) => {
    const isUp = next >= 5;
    return {
        [decimal(isUp ? low : low + 1, p)]: `바로 아래 자리 숫자가 ${next}이에요. ${isUp ? '5와 같거나 크면 올려요.' : '5보다 작으면 버려요.'}`,
        [decimal(digits, 3)]: `${PLACE[p]}까지만 남겨요. 그 아래 자리에서 반올림해요.`,
        ...(p < 2 && { [decimal(Math.round(digits / 10 ** (2 - p)), p + 1)]: `한 자리 더 남겼어요. ${PLACE[p]}까지만 나타내요.` }),
        ...(p > 0 && { [decimal(Math.round(digits / 10 ** (4 - p)), p - 1)]: `너무 많이 줄였어요. ${PLACE[p]}까지 남겨요.` }),
    };
};
const roundGiven = (r) => {
    const v = endless(r, [0, 1, 2]);
    const { a, b, p, digits, next, low } = v;
    const isUp = next >= 5;
    const answer = decimal(low + (isUp ? 1 : 0), p);
    return {
        q: `${a} ÷ ${b}의 몫은 ${(digits / 1000).toFixed(3)}…이에요. 몫을 반올림하여 ${PLACE[p]}까지 나타내세요.`, a: answer, pad: 'decimal',
        why: { ...roundWhy(v), _: `${PLACE[p]}의 바로 아래 자리인 ${PLACE[p + 1]} 숫자를 보세요.` },
        steps: [
            { q: `${PLACE[p]}까지 나타내려면 어느 자리 숫자를 보아야 할까요?`, choices: r.shuffle(PLACE.filter((_, i) => i !== (p === 0 ? 3 : p - 1))), a: PLACE[p + 1], why: { [PLACE[p]]: '남기는 자리예요. 올릴지 버릴지는 그 바로 아래 자리를 보고 정해요.', _: '남기는 자리의 바로 아래 한 자리만 봐요.' }, exp: `${PLACE[p + 1]}에서 반올림해요.` },
            { q: `${(digits / 1000).toFixed(3)}…의 ${PLACE[p + 1]} 숫자는 무엇일까요?`, a: next, why: { [low % 10]: `${PLACE[p]} 숫자예요. 한 자리 오른쪽을 보세요.`, _: `소수점 오른쪽 ${['첫', '두', '세'][p]} 번째 숫자예요.` }, exp: `${next}이에요.` },
            { q: `${next}이면 올릴까요, 버릴까요?`, choices: ['올려요', '버려요'], a: isUp ? '올려요' : '버려요', why: { _: '0, 1, 2, 3, 4는 버리고 5, 6, 7, 8, 9는 올려요.' }, exp: isUp ? `${PLACE[p]} 숫자가 1 커져서 ${answer}이에요.` : `${PLACE[p]} 숫자는 그대로라서 ${answer}이에요.` },
        ],
        exp: `${PLACE[p + 1]} 숫자 ${next}을 ${isUp ? '올려서' : '버려서'} ${answer}이에요.`,
    };
};
const roundCalc = (r) => {
    const v = endless(r, [1, 2]);
    const { a, b, p, digits, next, low } = v;
    const isUp = next >= 5;
    const answer = decimal(low + (isUp ? 1 : 0), p);
    const short = decimal(Math.floor(digits / 10 ** (2 - p)), p + 1);
    return {
        q: `몫을 반올림하여 ${PLACE[p]}까지 나타내세요.`, eq: `${a} ÷ ${b}`, a: answer, pad: 'decimal',
        why: { ...roundWhy(v), [short]: `여기까지 구했으면 이제 ${PLACE[p + 1]}에서 반올림해요.`, _: `몫을 ${PLACE[p + 1]}까지 구한 다음 그 자리에서 반올림해요.` },
        steps: [
            { q: '몫을 어느 자리까지 구하면 될까요?', choices: r.shuffle([PLACE[p - 1], PLACE[p], PLACE[p + 1]]), a: PLACE[p + 1], why: { [PLACE[p]]: '올릴지 버릴지 정하려면 한 자리 더 구해야 해요.', _: '남기는 자리보다 한 자리 더 구해야 해요.' }, exp: `한 자리 더, ${PLACE[p + 1]}까지 구해요.` },
            { q: `세로로 계산했어요. 몫의 ${PLACE[p + 1]} 숫자는 무엇일까요?`, pic: longDivision({ by: b, top: `${a}.${'0'.repeat(p + 1)}` }), a: next, why: { [low % 10]: '한 자리 앞의 숫자예요. 맨 오른쪽 숫자를 보세요.', _: '맨 위에 있는 몫의 가장 오른쪽 숫자예요.' }, exp: `몫은 ${short}…이에요.` },
            { q: `${short}…을 반올림하여 ${PLACE[p]}까지 나타내면 얼마일까요?`, a: answer, pad: 'decimal', why: { [decimal(isUp ? low : low + 1, p)]: '0부터 4까지는 버리고, 5부터 9까지는 올려요.', _: `맨 끝 숫자 ${next}만 보고 정해요.` }, exp: `${next}을 ${isUp ? '올려서' : '버려서'} ${answer}이에요.` },
        ],
        exp: `몫은 ${short}…이고 ${PLACE[p + 1]} 숫자가 ${next}이라서 ${answer}이에요.`,
    };
};
const between = (from, to, value, label) => {
    const { at, items } = numberLine(30, 58, 280, from, to, range(11).map((i) => [from + ((to - from) * i) / 10, i % 5 === 0 ? decimal(Math.round((from + ((to - from) * i) / 10) * 1000), 3) : undefined]));
    return pic(340, 92, [...items, line(at(value), 28, at(value), 56, 'help'), text(at(value), 16, label, { size: 14, bold: true })]);
};
const lesson4 = {
    warm: [{ q: '3.47을 반올림하여 소수 첫째 자리까지 나타내면 얼마일까요?', a: '3.5', why: { '3.4': '소수 둘째 자리 숫자 7을 보세요. 5보다 크면 올려요.', 3: '소수 첫째 자리까지 남겨야 해요.', '3.47': '소수 첫째 자리까지만 남겨요.', _: '소수 둘째 자리 숫자를 보고 올릴지 버릴지 정해요.' }, exp: '소수 둘째 자리 숫자가 7이라서 올려요.' }],
    explore: {
        say: '10 ÷ 3의 몫을 소수점 아래로 계속 구해 보세요.', q: '나눌 때마다 나머지로 계속 나오는 수는 무엇인가요?',
        tap: { label: '한 자리 더 나누기', n: 3, pic: (k) => longDivision({ by: 3, top: '10.000', digits: k }) },
        a: 1, why: { 3: '3은 몫에 계속 나오는 수예요. 맨 아래에 남은 수를 보세요.', 0: '나누어떨어지지 않아요. 맨 아래에 남은 수를 보세요.', 10: '10은 0을 내려 쓴 수예요. 10에서 9를 빼면 얼마가 남나요?', _: '맨 아래에 남은 수를 보세요.' }, exp: '1이 계속 남아서 몫의 3도 끝없이 나와요.',
    },
    show: [
        { say: '10 ÷ 3은 아무리 나누어도 끝나지 않아요. 이럴 때는 몫을 반올림해서 간단히 나타내요.', pic: longDivision({ by: 3, top: '10.00' }), eq: '10 ÷ 3  →  3.33…' },
        { say: '소수 첫째 자리까지 나타내려면 바로 아래, 소수 둘째 자리 숫자를 봐요. 3은 버려요.', pic: between(3.3, 3.4, 3.333, '3.33…'), eq: '3.33…  →  3.3' },
        { say: '5 ÷ 3의 몫은 1.66…이에요. 소수 둘째 자리 숫자 6은 올려요.', pic: between(1.6, 1.7, 1.667, '1.66…'), eq: '1.66…  →  1.7' },
        { say: '그래서 몫은 남기려는 자리보다 꼭 한 자리만 더 구하면 돼요.', eq: '첫째 자리까지 → 둘째 자리까지 구하기' },
        { say: '반올림은 한 번만 해요. 1.346은 둘째 자리 4만 보고 1.3이에요. 6부터 차례로 올리지 않아요.', pic: between(1.3, 1.4, 1.346, '1.346'), eq: '1.346  →  1.3' },
    ],
    make: [roundGiven, roundCalc],
    remember: '남기려는 자리보다 한 자리 더 구하고, 그 자리 숫자 하나만 보고 반올림해요.',
};

// --- 5. 나누어 주고 남는 양. total in 0.1
const bagBar = ({ total, k, made = 0, whole, rest, word = '명' }) => {
    const c = 300 / total;
    const [x, y] = [20, 46];
    const one = k * 10 * c;
    return pic(340, made ? 108 : 92, [
        span(x, 320, 28), text(170, 14, whole, { size: 14 }),
        rect(x, y, 300, 36, made ? 'white' : 'soft', made ? 'dash' : 'line'),
        range(made).flatMap((i) => [rect(x + i * one, y, one, 36, i % 2 ? 'b' : 'a'), ...(one > 26 ? [text(x + (i + 0.5) * one, y + 19, one > 44 ? `${k}kg` : k, { size: 13 })] : []), text(x + (i + 0.5) * one, y + 50, one > 30 ? `${i + 1}${word}` : i + 1, { size: 12 })]),
        ...(rest ? [text(x + (made * one + 300) / 2, y + 19, rest, { size: 12, bold: true })] : []),
    ]);
};
const GOODS = [['쌀', '봉지'], ['설탕', '통'], ['감자', '상자'], ['고구마', '바구니']];
const left = (r) => r.until(() => ({ k: r.int(2, 8), count: r.int(3, 9), rest: r.int(1, 79) }), ({ k, count, rest }) => rest < k * 10 && rest % 10 !== 0 && k !== count);
const restOf = (r) => {
    const { k, count, rest } = left(r);
    const total = k * count * 10 + rest;
    const [name] = r.pick(GOODS);
    return {
        q: `${name} ${tenth(total)}kg을 한 사람에게 ${k}kg씩 나누어 주려고 해요. 나누어 주고 남는 양은 몇 kg일까요?`, pic: bagBar({ total, k, whole: `${tenth(total)}kg` }), a: tenth(rest), unit: 'kg', pad: 'decimal',
        why: {
            ...(rest > 9 && { [rest]: `남는 양은 ${k}kg보다 적어야 해요. 소수점을 ${tenth(total)}의 소수점 자리에 맞추어 찍어요.` }),
            ...(rest <= 9 && { [rest]: `소수점이 빠졌어요. ${tenth(total)}의 소수점 자리에 맞추어 찍어요.` }),
            [cent(rest)]: `소수점 자리가 달라요. ${tenth(total)}의 소수점 자리에 맞추어 찍어요.`,
            [count]: `${count}은 나누어 줄 수 있는 사람 수예요. 남는 양을 구해요.`,
            [tenth(total - k * 10)]: `한 사람에게만 주었어요. ${k}kg씩 더 줄 수 없을 때까지 주어요.`,
            [tenth(rest + k * 10)]: `아직 한 사람에게 더 줄 수 있어요. 남는 양은 ${k}kg보다 적어야 해요.`,
            _: `먼저 몇 명에게 줄 수 있는지 구하고, 준 양을 ${tenth(total)}에서 빼 보세요.`,
        },
        steps: [
            { q: `${k}kg씩 몇 명에게 줄 수 있을까요?`, a: count, unit: '명', pic: bagBar({ total, k, made: count, whole: `${tenth(total)}kg` }), why: { [count + 1]: `마지막 사람은 ${k}kg을 다 받지 못해요. 온전히 받는 사람만 세어요.`, _: `${k} × □가 ${tenth(total)}을 넘지 않는 가장 큰 자연수 □를 찾아요.` }, exp: `${k} × ${count} = ${k * count}이고, 한 명 더 주면 ${tenth(total)}을 넘어요.` },
            { q: `${count}명에게 준 양은 모두 몇 kg일까요?`, eq: `${k} × ${count} = □`, a: k * count, unit: 'kg', why: { _: `${k}kg씩 ${count}명이에요.` }, exp: `${k * count}kg을 주었어요.` },
            { q: '남는 양은 몇 kg일까요?', eq: `${tenth(total)} - ${k * count} = □`, a: tenth(rest), unit: 'kg', pad: 'decimal', why: { [rest]: '소수점을 잊지 않았나요?', _: '소수점의 자리를 맞추어 빼요.' }, exp: `${tenth(total)} - ${k * count} = ${tenth(rest)}이에요.` },
        ],
        exp: `${count}명에게 ${k * count}kg을 주고 ${tenth(rest)}kg이 남아요.`,
    };
};
const bagsFor = (r) => {
    const { k, count, rest } = left(r);
    const total = k * count * 10 + rest;
    const [name, bag] = r.pick(GOODS);
    return {
        q: `${name} ${tenth(total)}kg을 모두 담으려고 해요. 한 ${bag}에 ${k}kg까지 담을 수 있다면 ${bag === '봉지' ? '봉지는' : `${bag}${bag === '통' ? '은' : '는'}`} 적어도 몇 개 필요할까요?`, pic: bagBar({ total, k, whole: `${tenth(total)}kg` }), a: count + 1, unit: '개', pad: 'decimal',
        why: {
            [count]: `${count}개를 가득 채워도 남는 것이 있어요. 모두 담으려면 어떻게 해야 할까요?`,
            [tenth(rest)]: `${tenth(rest)}kg은 가득 채우고 남는 양이에요. 필요한 개수를 구해요.`,
            [count + 2]: '하나가 너무 많아요. 남는 것은 한 개에 다 들어가요.',
            _: `먼저 ${k}kg씩 가득 채우면 몇 개가 되는지 구해 보세요.`,
        },
        steps: [
            { q: `${k}kg씩 가득 채우면 몇 개를 채울 수 있을까요?`, a: count, unit: '개', pic: bagBar({ total, k, made: count, whole: `${tenth(total)}kg`, word: '개' }), why: { [count + 1]: '마지막 것은 가득 차지 않아요. 가득 찬 것만 세어요.', _: `${k} × □가 ${tenth(total)}을 넘지 않는 가장 큰 자연수 □를 찾아요.` }, exp: `${k} × ${count} = ${k * count}이에요.` },
            { q: '가득 채우고 남는 양은 몇 kg일까요?', eq: `${tenth(total)} - ${k * count} = □`, a: tenth(rest), unit: 'kg', pad: 'decimal', why: { [rest]: '소수점을 잊지 않았나요?', _: '소수점의 자리를 맞추어 빼요.' }, exp: `${tenth(rest)}kg이 남아요.` },
            { q: `남은 ${tenth(rest)}kg도 담으려면 몇 개가 더 있어야 할까요?`, a: 1, unit: '개', why: { 0: '남은 것도 모두 담아야 해요.', _: `하나에 ${k}kg까지 담을 수 있어요.` }, exp: `${count} + 1 = ${count + 1}이에요.` },
        ],
        exp: `${count}개를 채우고 ${tenth(rest)}kg이 남아요. 남은 것도 담아야 하니까 ${count + 1}개예요.`,
    };
};
const lesson5 = {
    warm: [{ q: '사탕 14개를 한 명에게 4개씩 주면 몇 개가 남을까요?', a: 2, unit: '개', why: { 3: '3은 받는 사람 수예요. 남는 사탕의 수를 구해요.', 10: '한 명에게만 주었어요. 더 줄 수 없을 때까지 주어요.', _: '4 × 3 = 12예요. 14에서 12를 빼 보세요.' }, exp: '3명에게 12개를 주고 2개가 남아요.' }],
    explore: {
        say: '쌀이 7.4kg 있어요. 한 명에게 2kg씩 나누어 주세요.', q: '더 줄 수 없을 때, 남은 쌀은 몇 kg인가요?',
        tap: { label: '한 명에게 2kg 주기', n: 3, pic: (k) => bagBar({ total: 74, k: 2, made: k, whole: '7.4kg', rest: k === 3 ? '남은 쌀' : undefined }) },
        a: '1.4', unit: 'kg', why: { 14: '14kg이면 처음보다 많아요. 소수점을 생각해 보세요.', 3: '3은 쌀을 받은 사람 수예요. 남은 쌀을 구해요.', '0.14': '7.4에서 6을 빼 보세요.', '3.7': '7.4 ÷ 2의 몫이에요. 2kg씩 준 다음 남은 양을 구해요.', _: '3명에게 6kg을 주었어요. 7.4에서 6을 빼 보세요.' }, exp: '7.4에서 6을 빼면 1.4예요.',
    },
    show: [
        { say: '7.4에서 2를 3번 빼면 1.4가 남아요. 1.4는 2보다 작아서 더 뺄 수 없어요.', pic: bagBar({ total: 74, k: 2, made: 3, whole: '7.4kg', rest: '1.4kg' }), eq: '7.4 - 2 - 2 - 2 = 1.4' },
        { say: '사람 수는 자연수라서 몫을 일의 자리까지만 구해요. 몫은 3이에요.', pic: longDivision({ by: 2, top: '7.4', digits: 0, restPoint: true }), eq: '몫 3, 남는 양 1.4' },
        { say: '남는 양의 소수점은 처음 수 7.4의 소수점에서 그대로 내려와요. 14가 아니라 1.4예요.', pic: longDivision({ by: 2, top: '7.4', digits: 0, restPoint: true }), eq: '14 (×)   1.4 (○)' },
        { say: '맞게 구했는지 거꾸로 확인해요. 나누어 준 양과 남는 양을 더하면 처음 양이에요.', pic: bagBar({ total: 74, k: 2, made: 3, whole: '7.4kg', rest: '1.4kg' }), eq: '2 × 3 + 1.4 = 7.4' },
        { say: '쌀을 모두 봉지에 담아야 한다면 남은 1.4kg도 담아야 해요. 그래서 봉지는 하나 더, 4개예요.', pic: bagBar({ total: 74, k: 2, made: 3, whole: '7.4kg', rest: '하나 더', word: '봉지' }), eq: '3 + 1 = 4' },
    ],
    make: [restOf, bagsFor],
    types: ['g6-leftover:2', 'g6-leftover:4'],
    remember: '사람 수나 봉지 수는 자연수까지만 구하고, 남는 양의 소수점은 처음 수에 맞추어 찍어요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
