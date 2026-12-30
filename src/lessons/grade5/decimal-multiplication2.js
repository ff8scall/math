import { decimal, line, part, pic, range, rect, table, text, withParticle } from '../kit.js';
import { measure, unitBars, whys } from './pics2.js';

const COLOURS = ['soft', 'a', 'b', 'c', 'd'];
const PART = { 1: '1/10', 2: '1/100', 3: '1/1000' };
const countOf = (key) => key.split(',').filter(Boolean).length;

// a and b are whole numbers; p and q say how many decimal places they really have
const productAsk = (r, a, p, b, q, { ask = '곱을 구하세요.', unit, pic: picture } = {}) => {
    const [x, y, places, whole] = [decimal(a, p), decimal(b, q), p + q, a * b];
    const right = decimal(whole, places);
    const small = [[a, p, x], [b, q, y]].filter(([, digits]) => digits);
    return {
        q: ask, eq: `${x} × ${y} = □`, a: right, pad: 'decimal', unit, pic: picture,
        why: whys(right, [
            [whole, `${a} × ${b}만 계산했어요. ${small.map(([n, , s]) => `${s}은 ${n}보다 작은 수`).join(', ')}예요. 소수점을 찍어요.`],
            [decimal(whole, places + 1), '소수점을 한 칸 더 왼쪽에 찍었어요. 어림한 수와 견주어 보세요.'],
            [decimal(whole, places - 1), places === 2 && p && q ? '0.1과 0.1을 곱하면 0.01이에요. 소수점 아래가 몇 자리인지 다시 세어요.' : '소수점을 한 칸 덜 옮겼어요. 소수점 아래가 몇 자리인지 다시 세어요.'],
            [decimal(a * 10 ** q + b * 10 ** p, places), '두 수를 더했어요. × 는 곱하라는 뜻이에요.'],
        ], `먼저 ${a} × ${b}를 계산하고, 소수점의 자리를 정해요.`),
        steps: [
            { q: '소수점이 없다고 생각하고 곱해 보세요.', eq: `${a} × ${b} = □`, a: whole, why: { [a + b]: '더했어요. 곱셈을 해요.', _: `${a}을 ${b}번 더한 수예요. 세로로 써서 계산해도 돼요.` }, exp: `${a} × ${b} = ${whole}이에요.` },
            { q: `${small.map(([n, digits, s]) => `${s}은 ${n}의 ${PART[digits]}`).join('이고, ')}이에요. 곱은 ${whole}의 얼마가 될까요?`, choices: Object.values(PART), a: PART[places], why: { _: small.length === 1 ? '곱하는 한 수가 작아진 만큼 곱도 작아져요.' : `두 수가 모두 작아졌어요. ${PART[p]}의 ${PART[q]}은 얼마일까요?` }, exp: `곱${small.length === 1 ? '도' : '은'} ${whole}의 ${PART[places]}이에요. 소수점을 왼쪽으로 ${places}칸 옮겨요.` },
        ],
        exp: `${a} × ${b} = ${whole}이고, 그 ${PART[places]}이니까 ${right}이에요.`,
    };
};
const noZero = (r, low, high) => r.until(() => r.int(low, high), (n) => n % 10 !== 0);

// --- 1. 소수 × 자연수
const tenBars = (a, k) => { const bars = Math.ceil((a * k) / 10); return pic(330, bars * 38 + 6, unitBars(10, 5, 310, 30, bars, 10, { count: a * k, fillOf: (i) => COLOURS[Math.floor(i / a) % 5] })); };
const tenthsTimes = (r) => {
    const [a, k] = r.until(() => [r.int(2, 9), r.int(2, 8)], ([x, y]) => x * y > 10 && x * y <= 48 && (x * y) % 10 !== 0 && x !== y);
    const right = decimal(a * k, 1);
    return {
        q: '곱을 구하세요.', eq: `0.${a} × ${k} = □`, a: right, pad: 'decimal', pic: tenBars(a, 1),
        why: whys(right, [
            [a * k, `${a * k}은 0.1의 개수예요. 0.1이 ${a * k}개이면 얼마일까요?`],
            [decimal(a * k, 2), `0.${a}을 ${k}번 더했는데 0.${a}보다 작아졌어요. 소수점의 자리를 다시 보세요.`],
            [decimal(a + k * 10, 1), `0.${a}에 ${k}을 더했어요. 0.${a}을 ${k}번 더해야 해요.`],
        ], `0.1이 ${a}개씩 ${k}번이에요. 모두 몇 개인지 먼저 세어요.`),
        steps: [
            { q: `0.1이 ${a}개씩 ${k}묶음이면 0.1은 모두 몇 개일까요?`, eq: `${a} × ${k} = □`, a: a * k, unit: '개', pic: tenBars(a, k), why: { _: '색이 같은 칸이 한 묶음이에요. 칠한 칸을 세어 보세요.' }, exp: `${a} × ${k} = ${a * k}이에요.` },
            { q: `0.1이 ${a * k}개이면 얼마일까요?`, a: right, pad: 'decimal', pic: tenBars(a, k), why: { [a * k]: '0.1이 10개 모여야 1이에요.', _: '0.1이 10개이면 1이에요. 다 찬 막대가 몇 개인지 보세요.' }, exp: `${right}이에요.` },
        ],
        exp: `0.1이 ${a} × ${k} = ${a * k}개라서 ${right}이에요.`,
    };
};
const biggerTimes = (r) => { const p = r.pick([1, 2]); return productAsk(r, noZero(r, 12, p === 1 ? 69 : 95), p, r.int(2, 8), 0); };
const lesson1 = {
    warm: [{ q: '0.4를 세 번 더하면 얼마일까요?', eq: '0.4 + 0.4 + 0.4 = □', a: '1.2', pic: tenBars(4, 3), why: { '0.12': '0.1이 12개예요. 0.1이 10개이면 1이에요.', 12: '12는 0.1의 개수예요. 0.1이 12개이면 얼마일까요?', _: '칠한 칸이 몇 개인지 세어 보세요. 한 칸은 0.1이에요.' }, exp: '0.1이 12개라서 1.2예요.' }],
    explore: {
        say: '막대 하나가 1이에요. 한 칸은 0.1이에요.', q: '0.3씩 4번 칠해 보세요.', input: 'parts', a: range(12), pic: pic(330, 82, unitBars(10, 5, 310, 30, 2, 10, { paint: true })),
        why: (key) => (countOf(key) === 3 ? '한 번만 칠했어요. 세 칸씩 네 번 칠해요.' : countOf(key) === 10 ? '막대 하나로는 모자라요. 둘째 막대도 써요.' : '세 칸씩 네 번이에요. 칠한 칸을 세 개씩 짚으며 세어 보세요.'), exp: '3칸씩 4번이라서 0.1이 12칸이에요.',
    },
    show: [
        { say: '0.3을 4번 더하는 것을 곱셈으로 써요.', pic: tenBars(3, 4), eq: '0.3 + 0.3 + 0.3 + 0.3 = 0.3 × 4' },
        { say: '0.1이 3개씩 4묶음이니까 모두 12개예요.', pic: tenBars(3, 4), eq: '3 × 4 = 12' },
        { say: '0.1이 12개이면 1.2예요. 막대 하나가 꽉 차고 2칸이 더 있어요.', pic: tenBars(3, 4), eq: '0.3 × 4 = 1.2' },
        { say: '큰 수도 똑같아요. 14 × 3을 먼저 계산해요. 1.4는 14의 1/10이니까 곱도 1/10이에요.', eq: '14 × 3 = 42 → 1.4 × 3 = 4.2' },
        { say: '0.26은 26의 1/100이에요. 그래서 곱도 1/100이 돼요.', eq: '26 × 3 = 78 → 0.26 × 3 = 0.78' },
    ],
    make: [tenthsTimes, biggerTimes],
    types: ['g5-hundred-board:1', 'g5-decimal-story:1'],
    remember: '자연수의 곱셈을 먼저 하고, 소수가 자연수의 1/10이면 곱도 1/10로 만들어요.',
};

// --- 2. 자연수 × 소수
const eachBars = (k, a) => { const step = k > 5 ? 26 : 34; return pic(330, k * step + 6, range(k).flatMap((i) => unitBars(10, 5 + i * step, 310, step - 7, 1, 10, { count: a }))); };
const naturalTenths = (r) => {
    const [k, a] = r.until(() => [r.int(2, 8), r.int(2, 9)], ([x, y]) => (x * y) % 10 !== 0 && x !== y);
    const right = decimal(k * a, 1);
    return {
        q: '곱을 구하세요.', eq: `${k} × 0.${a} = □`, a: right, pad: 'decimal',
        why: whys(right, [
            [k * a, `${k} × ${a}만 계산했어요. 1보다 작은 수를 곱하면 ${k}보다 작아져야 해요.`],
            [decimal(k * a, 2), '너무 작아졌어요. 0.1이 몇 개인지 세어 보세요.'],
            [decimal(k * 10 + a, 1), `${k}에 0.${a}을 더했어요. 곱하면 ${k}보다 작아져야 해요.`],
        ], `막대 ${k}개에서 0.${a}씩 칠한다고 생각해 보세요. 0.1이 모두 몇 개일까요?`),
        steps: [
            { q: `막대 ${k}개에서 ${a}칸씩 칠하면 모두 몇 칸일까요?`, eq: `${k} × ${a} = □`, a: k * a, unit: '칸', pic: eachBars(k, a), why: { _: `한 막대에 ${a}칸씩, 막대는 ${k}개예요.` }, exp: `모두 ${k * a}칸이에요.` },
            { q: `한 칸은 0.1이에요. 0.1이 ${k * a}개이면 얼마일까요?`, a: right, pad: 'decimal', pic: eachBars(k, a), why: { _: '0.1이 10개 모이면 1이에요.' }, exp: `${right}이에요. ${k}보다 작아요.` },
        ],
        exp: `${k} × ${a} = ${k * a}의 1/10이라서 ${right}이에요.`,
    };
};
const naturalBigger = (r) => { const [b, q] = r.pick([[noZero(r, 12, 48), 1], [noZero(r, 12, 98), 2], [r.int(3, 9), 2]]); return productAsk(r, r.until(() => r.int(3, 15), (n) => n !== 10), 0, b, q); };
const compareBar = (width, label) => pic(330, 100, [line(210, 2, 210, 96, 'dash'), rect(10, 8, 200, 30, 'white'), text(110, 23, '6', { size: 16 }), rect(10, 56, width, 30, 'soft'), text(10 + width / 2, 71, label, { size: 15 })]);
const lesson2 = {
    warm: [biggerTimes],
    explore: {
        say: '주스가 3컵 있어요. 컵마다 0.4만큼 마셨어요.', q: '마신 양만큼 막대를 칠해 보세요. 막대 하나가 한 컵이에요.', input: 'parts', places: 'exact', a: range(3).flatMap((b) => range(4, b * 10)),
        pic: pic(330, 110, unitBars(10, 5, 310, 27, 3, 10, { paint: true })),
        why: (key) => (countOf(key) < 12 ? '세 컵에서 모두 마셨어요. 막대마다 4칸씩 칠해요.' : countOf(key) > 12 ? '한 막대에 4칸만 칠해요. 한 칸이 0.1이에요.' : '막대마다 왼쪽부터 4칸씩 칠해 주세요.'), exp: '4칸씩 3컵이라서 0.1이 12칸이에요.',
    },
    show: [
        { say: '3컵의 0.4만큼은 곱셈으로 3 × 0.4라고 써요.', pic: eachBars(3, 4), eq: '3 × 0.4' },
        { say: '0.1이 4개씩 3줄이에요. 모두 12개니까 1.2예요.', pic: eachBars(3, 4), eq: '3 × 0.4 = 1.2' },
        { say: '곱하는 수가 1/10이 되면 곱도 1/10이 돼요.', eq: '3 × 4 = 12 → 3 × 0.4 = 1.2' },
        { say: '1보다 작은 수를 곱하면 처음 수보다 작아져요.', pic: compareBar(140, '6 × 0.7 = 4.2'), eq: '6 × 0.7 < 6' },
        { say: '1보다 큰 수를 곱하면 처음 수보다 커져요.', pic: compareBar(260, '6 × 1.3 = 7.8'), eq: '6 × 1.3 > 6' },
        { say: '0.04는 4의 1/100이에요. 그래서 곱도 12의 1/100이에요.', eq: '3 × 4 = 12 → 3 × 0.04 = 0.12' },
    ],
    make: [naturalTenths, naturalBigger],
    remember: '1보다 작은 소수를 곱하면 처음 수보다 작아져요.',
};

// --- 3. 소수 × 소수
const hundred = (a, b, { paint = false, deep = true } = {}) => {
    const [c, left, top] = [19, 70, 5];
    return pic(330, 226, [
        ...range(100).map((i) => {
            const [row, col] = [Math.floor(i / 10), i % 10];
            const cell = rect(left + col * c, top + row * c, c, c, col < a ? (deep && row < b ? 'mark' : 'soft') : 'white', 'thin');
            return paint && col < a ? part(row * a + col, cell, `${row + 1}째 줄 ${col + 1}째 칸`) : cell;
        }),
        rect(left, top, 10 * c, 10 * c, 'none'),
        ...measure(left, left + a * c, top + 10 * c + 8, `0.${a}`, { side: 1 }),
        ...(b ? [line(left - 8, top, left - 8, top + b * c, 'thin'), line(left - 12, top, left - 4, top, 'thin'), line(left - 12, top + b * c, left - 4, top + b * c, 'thin'), text(left - 30, top + (b * c) / 2, `0.${b}`, { size: 14 })] : []),
    ]);
};
const gridTimes = (r) => {
    const [a, b] = r.until(() => [r.int(2, 9), r.int(2, 9)], ([x, y]) => x !== y && (x * y) % 10 !== 0);
    const right = decimal(a * b, 2);
    return {
        q: '큰 정사각형이 1이에요. 진하게 칠한 부분은 얼마일까요?', eq: `0.${a} × 0.${b} = □`, a: right, pad: 'decimal', pic: hundred(a, b),
        why: whys(right, [
            [decimal(a * b, 1), '작은 한 칸을 0.1로 셌어요. 큰 정사각형은 100칸이니까 한 칸은 얼마일까요?'],
            [a * b, `${a * b}은 진한 칸의 수예요. 100칸이 1이라는 것을 생각해요.`],
            [decimal(a + b, 1), '두 수를 더했어요. 진한 칸은 가로 칸과 세로 칸을 곱해서 세요.'],
        ], '진한 칸이 100칸 가운데 몇 칸인지 세어 보세요.'),
        steps: [
            { q: '큰 정사각형 1은 100칸이에요. 작은 한 칸은 얼마일까요?', choices: ['0.1', '0.01', '0.001'], a: '0.01', pic: hundred(a, b), why: { _: '1을 똑같이 100으로 나눈 것 가운데 하나예요.' }, exp: '1/100이니까 0.01이에요.' },
            { q: '진하게 칠한 칸은 모두 몇 칸일까요?', eq: `${a} × ${b} = □`, a: a * b, unit: '칸', pic: hundred(a, b), why: { _: `한 줄에 ${a}칸씩 ${b}줄이에요.` }, exp: `0.01이 ${a * b}칸이에요.` },
        ],
        exp: `0.01이 ${a} × ${b} = ${a * b}칸이라서 ${right}이에요.`,
    };
};
const decimalTimes = (r) => { const [p, q] = r.pick([[1, 1], [1, 1], [2, 1]]); return productAsk(r, noZero(r, 12, 48), p, r.pick([r.int(2, 9), noZero(r, 11, 25)]), q); };
const lesson3 = {
    warm: [naturalTenths],
    explore: {
        say: '큰 정사각형이 1이에요. 연하게 칠한 부분은 0.4예요.', q: '연한 부분의 0.2만 진하게 칠해 보세요. 가로줄 10개 가운데 2줄이에요.', input: 'parts', a: range(8), pic: hundred(4, 0, { paint: true, deep: false }),
        why: (key) => (countOf(key) === 4 ? '한 줄은 0.1만큼이에요. 0.2이면 몇 줄일까요?' : countOf(key) > 8 ? '너무 많이 칠했어요. 연한 부분에서 두 줄만 칠해요.' : '한 줄에 연한 칸이 4개예요. 두 줄을 모두 칠해요.'), exp: '4칸씩 2줄이라서 8칸이에요.',
    },
    show: [
        { say: '큰 정사각형 1을 100칸으로 나눴어요. 작은 한 칸은 0.01이에요.', pic: hundred(1, 1), eq: '0.1 × 0.1 = 0.01' },
        { say: '0.6만큼 연하게 칠하고, 그 가운데 0.4만큼 진하게 칠했어요.', pic: hundred(6, 4), eq: '0.6 × 0.4' },
        { say: '진한 칸은 6칸씩 4줄이라 24칸이에요. 0.01이 24개니까 0.24예요.', pic: hundred(6, 4), eq: '0.6 × 0.4 = 0.24' },
        { say: '0.3 × 0.2는 6칸이에요. 0.6이 아니라 0.06이에요.', pic: hundred(3, 2), eq: '0.3 × 0.2 = 0.06' },
        { say: '큰 수는 자연수로 먼저 곱해요. 두 수가 모두 1/10이니까 곱은 1/100이에요.', eq: '12 × 3 = 36 → 1.2 × 0.3 = 0.36' },
    ],
    make: [gridTimes, decimalTimes],
    types: ['g5-hundred-board:2'],
    remember: '0.1 × 0.1 = 0.01이에요. 소수 한 자리끼리 곱하면 1/100이 돼요.',
};

// --- 4. 곱의 소수점 자리
const rows = (list, shown = list.length) => pic(330, list.length * 34 + 10, table(25, 5, [140, 140], 34, list.map(([left, right], i) => [left, i < shown ? right : ''])));
const TENS = [['2.35 × 1', '2.35'], ['2.35 × 10', '23.5'], ['2.35 × 100', '235']];
const TENTHS = [['235 × 1', '235'], ['235 × 0.1', '23.5'], ['235 × 0.01', '2.35']];
const movePoint = (r) => {
    const isUp = r.bool();
    const shift = r.int(1, 2);
    const digits = r.until(() => r.int(102, 987), (n) => n % 10 !== 0 && Math.floor(n / 10) % 10 !== 0);
    const p = isUp ? r.int(1, 2) : r.int(0, 1);
    const by = isUp ? 10 ** shift : decimal(1, shift);
    const x = decimal(digits, p);
    const place = (n) => (n >= 0 ? decimal(digits, n) : String(digits * 10 ** -n));
    const end = isUp ? p - shift : p + shift;
    const right = place(end);
    return {
        q: '소수점을 옮겨서 곱을 구하세요.', eq: `${x} × ${by} = □`, a: right, pad: 'decimal',
        why: whys(right, [
            [place(isUp ? p + shift : p - shift), isUp ? `${by}을 곱하면 커져야 해요. 소수점을 반대쪽으로 옮겼어요.` : `${by}은 1보다 작아요. 곱하면 작아져야 해요.`],
            [place(end - 1), isUp ? '한 칸 더 옮겼어요. 곱하는 수의 0이 몇 개인지 세어요.' : '한 칸 덜 옮겼어요. 곱하는 수의 소수점 아래 자리를 세어요.'],
            [place(end + 1), isUp ? '한 칸 덜 옮겼어요. 곱하는 수의 0이 몇 개인지 세어요.' : '한 칸 더 옮겼어요. 곱하는 수의 소수점 아래 자리를 세어요.'],
            [x, '소수점을 옮기지 않았어요. 곱이 커질지 작아질지 생각해 보세요.'],
        ], isUp ? `${by}을 곱하면 커져요. 0의 수만큼 소수점을 옮겨요.` : `${by}을 곱하면 작아져요. 소수점 아래 자리 수만큼 옮겨요.`),
        steps: [
            { q: `${by}을 곱하면 처음 수보다 커질까요, 작아질까요?`, choices: ['커져요', '작아져요'], a: isUp ? '커져요' : '작아져요', why: { _: `${by}이 1보다 큰지 작은지 보세요.` }, exp: isUp ? '커지니까 소수점을 오른쪽으로 옮겨요.' : '작아지니까 소수점을 왼쪽으로 옮겨요.' },
            { q: '소수점을 몇 칸 옮겨야 할까요?', a: shift, unit: '칸', why: { _: isUp ? `${by}에 0이 몇 개 있나요?` : `${by}은 소수점 아래가 몇 자리인가요?` }, exp: `${isUp ? '오른쪽' : '왼쪽'}으로 ${shift}칸 옮겨요.` },
        ],
        exp: `소수점을 ${isUp ? '오른쪽' : '왼쪽'}으로 ${shift}칸 옮기면 ${right}이에요.`,
    };
};
const pointPlace = (r) => {
    const [a, b] = r.until(() => [noZero(r, 12, 88), noZero(r, 12, 58)], ([x, y]) => (x * y) % 100 !== 0);
    const [p, q] = r.pick([[1, 1], [1, 2], [2, 1], [1, 0], [0, 2]]);
    const [x, y, places, whole] = [decimal(a, p), decimal(b, q), p + q, a * b];
    const right = decimal(whole, places);
    return {
        q: `${a} × ${b} = ${whole}이에요. 이것을 보고 곱을 구하세요.`, eq: `${x} × ${y} = □`, a: right, pad: 'decimal',
        why: whys(right, [
            [decimal(whole, places - 1), `소수점 아래가 모자라요. ${x}과 ${y}의 소수점 아래 자리 수를 더해 보세요.`],
            [decimal(whole, places + 1), `소수점 아래가 너무 많아요. ${x}과 ${y}의 소수점 아래 자리 수를 더해 보세요.`],
            [whole, '소수점을 찍지 않았어요. 곱하는 수가 작아졌으니 곱도 작아져요.'],
            [decimal(whole, Math.max(p, q)), '덧셈처럼 소수점을 맞추면 안 돼요. 두 수의 소수점 아래 자리 수를 더해요.'],
        ], '두 수의 소수점 아래 자리 수를 더한 만큼 소수점을 왼쪽으로 옮겨요.'),
        steps: [
            { q: `${x}은 소수점 아래가 ${p}자리, ${y}은 ${q}자리예요. 더하면 몇 자리일까요?`, eq: `${p} + ${q} = □`, a: places, unit: '자리', why: { _: '두 수의 소수점 아래 자리 수를 더해요.' }, exp: `곱의 소수점 아래는 ${places}자리예요.` },
            { q: `${whole}의 맨 뒤에서 ${places}자리를 세어 소수점을 찍으면 어느 수가 될까요?`, choices: r.shuffle([places - 1, places, places + 1].map((n) => (whole / 10 ** n).toFixed(n))), a: (whole / 10 ** places).toFixed(places), why: { _: '맨 뒤의 숫자부터 하나씩 세어 보세요.' }, exp: whole % 10 ? `${right}이에요.` : `소수점 아래 맨 끝의 0은 지워도 돼요. 그래서 ${right}이에요.` },
        ],
        exp: `소수점 아래가 ${p} + ${q} = ${places}자리가 되도록 찍어요. ${whole % 10 ? '' : `${(whole / 10 ** places).toFixed(places)}에서 맨 끝의 0을 지워요. `}답은 ${right}이에요.`,
    };
};
const lesson4 = {
    warm: [decimalTimes],
    explore: {
        say: '2.35에 1, 10, 100을 곱해 볼까요?', q: '10배가 될 때마다 소수점은 어떻게 움직이나요?',
        tap: { label: '곱 보기', n: 3, pic: (k) => rows(TENS, k) }, choices: ['오른쪽으로 한 칸씩', '왼쪽으로 한 칸씩', '움직이지 않아요'], a: '오른쪽으로 한 칸씩',
        why: { '왼쪽으로 한 칸씩': '왼쪽으로 가면 수가 작아져요. 2.35와 23.5를 견주어 보세요.', '움직이지 않아요': '2.35와 23.5에서 소수점의 자리를 견주어 보세요.' }, exp: '10배가 되면 소수점이 오른쪽으로 한 칸 가요.',
    },
    show: [
        { say: '10을 곱하면 한 칸, 100을 곱하면 두 칸 오른쪽으로 옮겨요. 0의 수만큼이에요.', pic: rows(TENS) },
        { say: '0.1을 곱하면 한 칸, 0.01을 곱하면 두 칸 왼쪽으로 옮겨요.', pic: rows(TENTHS) },
        { say: '두 소수를 곱할 때는 소수점 아래 자리 수를 더해요. 한 자리와 두 자리를 더하면 세 자리예요.', pic: rows([['7 × 9', '63'], ['0.7 × 0.9', '0.63'], ['0.7 × 0.09', '0.063']]), eq: '1 + 2 = 3' },
        { say: '자리가 모자라면 앞에 0을 채워요. 63에서 세 자리를 세려면 0이 하나 필요해요. 소수점 앞에도 0을 써요.', eq: '63 → 0.063' },
        { say: '소수점 아래 맨 끝의 0은 지울 수 있어요. 소수점을 찍은 다음에 지워요.', eq: '24 × 5 = 120 → 2.4 × 0.5 = 1.20 = 1.2' },
    ],
    make: [movePoint, pointPlace],
    types: ['g5-decimal-point:2', 'g5-decimal-point:3'],
    remember: '곱의 소수점 아래 자리 수는 두 수의 소수점 아래 자리 수를 더한 것과 같아요.',
};

// --- 5. 어림과 이야기
const nearWhole = (r) => { const n = r.int(2, 9); return r.bool() && n > 2 ? n * 10 - r.int(1, 2) : n * 10 + r.int(1, 2); };
const estimate = (r) => {
    const [a, b] = r.until(() => [nearWhole(r), nearWhole(r)], ([x, y]) => Math.round(x / 10) !== Math.round(y / 10) && (x * y) % 10 !== 0);
    const [x, y, m, n] = [decimal(a, 1), decimal(b, 1), Math.round(a / 10), Math.round(b / 10)];
    const [low, right, high] = [3, 2, 1].map((p) => decimal(a * b, p));
    return {
        q: `어림해서 알맞은 곱을 고르세요. ${x} × ${y}은 얼마일까요?`, choices: r.shuffle([low, right, high]), a: right,
        why: { [low]: `${low}은 너무 작아요. ${x}과 ${y}을 가까운 자연수로 바꾸어 곱해 보세요.`, [high]: `${high}은 너무 커요. ${x}과 ${y}을 가까운 자연수로 바꾸어 곱해 보세요.` },
        steps: [
            { q: `${x}에 가장 가까운 자연수는 얼마일까요?`, a: m, why: { _: `${x}의 바로 앞과 바로 뒤에 있는 자연수를 견주어 보세요.` }, exp: `${m}에 가까워요.` },
            { q: `${y}에 가장 가까운 자연수는 얼마일까요?`, a: n, why: { _: `${y}의 바로 앞과 바로 뒤에 있는 자연수를 견주어 보세요.` }, exp: `${n}에 가까워요.` },
            { q: '두 자연수를 곱하면 얼마일까요?', eq: `${m} × ${n} = □`, a: m * n, why: { _: '곱셈구구를 떠올려 보세요.' }, exp: `곱은 ${m * n}에 가까워요. 가장 가까운 수를 골라요.` },
        ],
        exp: `${m} × ${n} = ${m * n}에 가까운 수는 ${right}이에요.`,
    };
};
const story = (r) => {
    const kind = r.int(0, 3);
    const name = r.pick(['민지', '준호', '서아', '하준', '지우']);
    const [a, p, b, q] = [
        () => [noZero(r, 12, 48), 1, r.int(2, 9), 1],
        () => [noZero(r, 21, 65), 1, noZero(r, 11, 24), 1],
        () => [r.int(28, 45), 0, noZero(r, 11, 15), 1],
        () => [noZero(r, 12, 28), 1, r.int(3, 9), 0],
    ][kind]();
    const [x, y] = [decimal(a, p), decimal(b, q)];
    const [text1, unit] = [
        [`1m의 무게가 ${x}kg인 나무 막대가 있어요. 이 막대 ${y}m의 무게는 몇 kg일까요?`, 'kg'],
        [`가로 ${x}m, 세로 ${y}m인 직사각형 모양 꽃밭이 있어요. 꽃밭의 넓이는 몇 m²일까요?`, 'm²'],
        [`${withParticle(name, '은')} 몸무게가 ${x}kg이에요. 사촌은 ${name}의 ${y}배예요. 사촌의 몸무게는 몇 kg일까요?`, 'kg'],
        [`${withParticle(name, '이')} 하루에 ${x}km씩 ${y}일 동안 걸었어요. 모두 몇 km를 걸었을까요?`, 'km'],
    ][kind];
    const base = productAsk(r, a, p, b, q, { unit });
    const right = `${x} × ${y}`;
    return {
        ...base, q: text1, eq: undefined,
        steps: [{ q: '알맞은 식은 무엇일까요?', choices: r.shuffle([right, `${x} + ${y}`, Number(x) > Number(y) ? `${x} - ${y}` : `${y} - ${x}`]), a: right, why: { _: ['1m의 무게가 막대의 길이만큼 있어요.', '직사각형의 넓이는 어떻게 구할까요?', '몇 배를 구할 때는 어떤 셈을 할까요?', '같은 거리를 여러 날 걸었어요.'][kind] }, exp: `${right}이에요.` }, ...base.steps],
        exp: `${right} = ${decimal(a * b, p + q)}. ${base.exp}`,
    };
};
const nearField = (k) => {
    const u = 50;
    return pic(330, 150, [
        rect(60, 30, 3.9 * u, 2.1 * u, 'soft'), text(60 + 1.95 * u, 14, '3.9m', { size: 14 }), text(34, 30 + 1.05 * u, '2.1m', { size: 14 }),
        ...(k > 0 ? [...range(5).map((i) => line(60 + i * u, 30, 60 + i * u, 30 + 2 * u, 'help')), ...range(3).map((i) => line(60, 30 + i * u, 60 + 4 * u, 30 + i * u, 'help'))] : []),
    ]);
};
const lesson5 = {
    warm: [pointPlace],
    explore: {
        say: '가로 3.9m, 세로 2.1m인 꽃밭이에요. 넓이가 얼마쯤 될까요?', q: '1m²짜리 점선 칸은 모두 몇 개인가요?',
        tap: { label: '1m² 칸 대어 보기', n: 1, pic: nearField }, a: 8, unit: '칸', why: { 6: '가로로 4칸, 세로로 2칸이에요. 더하지 말고 곱해요.', _: '한 줄에 4칸씩 2줄이에요. 점선 칸을 세어 보세요.' }, exp: '3.9는 4에, 2.1은 2에 가까워서 넓이는 8m²쯤이에요.',
    },
    show: [
        { say: '계산하기 전에 가까운 자연수로 바꾸어 곱해 봐요. 이렇게 어림하면 곱의 크기를 미리 알 수 있어요.', pic: nearField(1), eq: '3.9 × 2.1 → 4 × 2 = 8' },
        { say: '39 × 21 = 819예요. 8에 가까운 수는 0.819, 8.19, 81.9 가운데 8.19예요.', eq: '3.9 × 2.1 = 8.19' },
        { say: '이야기에서는 먼저 식을 세워요. 1m에 1.5kg인 막대가 2.4m 있어요.', pic: pic(330, 90, [rect(10, 24, 125, 26, 'a'), rect(135, 24, 175, 26, 'soft'), ...measure(10, 135, 12, '', {}), text(72, 37, '1.5kg', { size: 14 }), ...measure(10, 310, 64, '2.4m', { side: 1 })]), eq: '1.5 × 2.4' },
        { say: '15 × 24 = 360이고 소수점 아래는 두 자리예요. 3.60이니까 3.6kg이에요.', eq: '1.5 × 2.4 = 3.6' },
        { say: '어림으로 확인해요. 1.5의 2배는 3이에요. 2배가 조금 넘으니 3.6이 알맞아요.', eq: '1.5 × 2 = 3' },
    ],
    make: [estimate, story],
    types: ['g5-decimal-story:2', 'g5-decimal-story:3'],
    remember: '가까운 자연수로 어림해 보면 소수점을 잘못 찍은 것을 찾을 수 있어요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
