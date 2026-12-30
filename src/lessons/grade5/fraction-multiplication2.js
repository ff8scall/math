import { circle, frac, gcd, line, multiply, part, pic, range, rect, show, strip, text } from '../kit.js';
import { measure, unitBars, whys } from './pics2.js';

const coprime = (n, d) => gcd(n, d) === 1;
const proper = (r, low, high, isAllowed = () => true) => r.until(() => { const d = r.int(low, high); return [r.int(1, d - 1), d]; }, ([n, d]) => coprime(n, d) && isAllowed(n, d));
const w = ([n, d]) => `${n}/${d}`;
// '= 6/5 = 1 1/5' only when the two are written differently
const then = (n, d) => (show([n, d]) === `${n}/${d}` ? `${n}/${d}` : `${n}/${d} = ${show([n, d])}`);
const COLOURS = ['soft', 'a', 'b', 'c', 'd'];

// --- 1. 분수 × 자연수
const barsPic = (n, d, k, { bars = Math.ceil((n * k) / d), count = n * k } = {}) => pic(330, bars * 40 + 8, unitBars(10, 6, 310, 32, bars, d, { count, fillOf: (i) => COLOURS[Math.floor(i / n) % 5] }));
const timesNatural = (r) => {
    const [[n, d], k] = r.until(() => [proper(r, 3, 9), r.int(2, 6)], ([[top, bottom], v]) => top * v > bottom && (top * v) / bottom < 4 && v !== bottom && v !== top);
    const m = n * k;
    return {
        q: '곱을 구하세요.', eq: `${n}/${d} × ${k} = □`, a: show([m, d]), pad: 'fraction', pic: pic(330, 46, strip(10, 6, 310, 32, d, { filled: n })),
        why: whys(show([m, d]), [
            [`${m}/${d * k}`, `분모에도 ${k}을 곱했어요. 한 칸의 크기는 그대로니까 분모는 바뀌지 않아요.`],
            [`${n}/${d * k}`, `분모에 ${k}을 곱하면 칸이 더 잘게 나뉘어요. ${n}칸씩 ${k}번이면 칸 수가 늘어나요.`],
            [`${n + k}/${d}`, `분자에 ${k}을 더했어요. ${n}칸씩 ${k}번이니까 몇 칸일까요?`],
            [m, `${m}은 칠한 칸의 수예요. 한 칸이 1/${d}이라는 것도 써야 해요.`],
        ], `1/${d}이 ${n}개씩 ${k}번이에요. 모두 몇 개인지 먼저 세어요.`),
        steps: [
            { q: `1/${d}이 ${n}개씩 ${k}묶음이면 1/${d}은 모두 몇 개일까요?`, eq: `${n} × ${k} = □`, a: m, unit: '개', pic: barsPic(n, d, k), why: { [n + k]: '더하지 말고 곱해요. 같은 수씩 여러 묶음이에요.', _: '색이 같은 칸이 한 묶음이에요. 칠한 칸을 세어 보세요.' }, exp: `${n} × ${k} = ${m}이에요.` },
            { q: `1/${d}이 ${m}개이면 얼마일까요?`, a: show([m, d]), pad: 'fraction', pic: barsPic(n, d, k), why: { [`${m}/${d * k}`]: `한 칸은 그대로 1/${d}이에요. 분모를 다시 보세요.`, _: `분모는 ${d} 그대로, 분자는 칸의 수예요.` }, exp: `${then(m, d)}이에요.` },
        ],
        exp: `분모는 그대로 두고 분자에 곱해요. ${n}/${d} × ${k} = ${then(m, d)}이에요.`,
    };
};
const cupStory = (r) => {
    const [[n, d], k] = r.until(() => [proper(r, 3, 8), r.int(3, 8)], ([[top, bottom], v]) => top * v > bottom && (top * v) / bottom < 6 && v !== bottom && v !== top);
    const m = n * k;
    const [q, unit] = r.pick([
        [`우유를 한 컵에 ${n}/${d}L씩 따랐어요. ${k}컵에 따른 우유는 모두 몇 L일까요?`, 'L'],
        [`하루에 ${n}/${d}km씩 걸었어요. ${k}일 동안 걸은 거리는 모두 몇 km일까요?`, 'km'],
        [`리본을 한 명에게 ${n}/${d}m씩 나누어 주었어요. ${k}명에게 준 리본은 모두 몇 m일까요?`, 'm'],
    ]);
    return {
        q, a: show([m, d]), pad: 'fraction', unit,
        why: whys(show([m, d]), [
            [`${m}/${d * k}`, `분모에도 ${k}을 곱했어요. 그러면 처음의 ${n}/${d}과 크기가 같아져요.`],
            [`${n}/${d * k}`, `분모에 곱하면 더 작아져요. ${k}번 모였으니 더 많아져야 해요.`],
            [`${n + k}/${d}`, `더하지 않아요. ${n}/${d}씩 ${k}번이에요.`],
        ], `${n}/${d}을 ${k}번 더하는 이야기예요. 곱셈식을 세워 보세요.`),
        steps: [
            { q: '알맞은 식은 무엇일까요?', choices: r.shuffle([`${n}/${d} × ${k}`, `${n}/${d} + ${k}`, `${k} - ${n}/${d}`]), a: `${n}/${d} × ${k}`, why: { _: '같은 양이 여러 번 모였어요. 어떤 셈이 알맞을까요?' }, exp: `${n}/${d}씩 ${k}번이니까 곱셈이에요.` },
            { q: `분자에 ${k}을 곱하면 얼마일까요?`, eq: `${n} × ${k} = □`, a: m, why: { _: `${n}을 ${k}번 더한 수예요.` }, exp: `분자는 ${m}이 돼요.` },
            { q: '분모는 얼마가 될까요?', a: d, why: { [d * k]: '분모에는 곱하지 않아요. 한 칸의 크기는 그대로예요.', _: '분모는 바뀌지 않아요.' }, exp: `분모는 ${d} 그대로예요. 그래서 ${m}/${d}이에요.` },
        ],
        exp: `${n}/${d} × ${k} = ${then(m, d)}이에요.`,
    };
};
const countOf = (key) => key.split(',').filter(Boolean).length;
const lesson1 = {
    warm: [{ q: '2/7를 세 번 더하면 얼마일까요?', eq: '2/7 + 2/7 + 2/7 = □', a: '6/7', pic: pic(330, 46, unitBars(10, 6, 310, 32, 1, 7, { count: 6, fillOf: (i) => COLOURS[Math.floor(i / 2)] })), why: { '6/21': '분모끼리는 더하지 않아요. 한 칸의 크기는 그대로 1/7이에요.', _: '1/7이 모두 몇 개인지 세어 보세요.' }, exp: '1/7이 2 + 2 + 2 = 6개라서 6/7이에요.' }],
    explore: {
        say: '막대 하나가 1이에요. 한 칸은 1/5이에요.', q: '2/5씩 3번 칠해 보세요.', input: 'parts', a: range(6),
        pic: pic(330, 88, unitBars(10, 6, 310, 32, 2, 5, { paint: true })),
        why: (key) => (countOf(key) === 2 ? '한 번만 칠했어요. 두 칸씩 세 번 칠해요.' : countOf(key) === 5 ? '막대 하나를 다 칠해도 아직 모자라요. 둘째 막대도 써요.' : '두 칸씩 세 번이에요. 칠한 칸을 두 개씩 짚으며 세어 보세요.'),
        exp: '2칸씩 3번이라서 1/5이 6칸이에요.',
    },
    show: [
        { say: '2/5를 3번 더하는 것을 곱셈으로 써요.', pic: barsPic(2, 5, 3), eq: '2/5 + 2/5 + 2/5 = 2/5 × 3' },
        { say: '1/5이 2개씩 3묶음이니까 모두 6개예요.', pic: barsPic(2, 5, 3), eq: '2 × 3 = 6' },
        { say: '한 칸의 크기는 그대로예요. 그래서 분모는 두고 분자에만 곱해요.', pic: barsPic(2, 5, 3), eq: '2/5 × 3 = 6/5 = 1 1/5' },
        { say: '분모에도 3을 곱하면 6/15이에요. 처음의 2/5와 크기가 같아서 틀린 답이에요.', pic: pic(330, 96, [strip(50, 6, 270, 34, 5, { filled: 2 }), strip(50, 54, 270, 34, 15, { filled: 6 }), frac(24, 23, '2/5'), frac(24, 71, '6/15')]) },
        { say: '곱한 다음 약분해도, 곱하기 전에 6과 4를 2로 먼저 나누어도 답이 같아요. 먼저 나누면 수가 작아져요.', eq: '20/6 = 10/3,  5/3 × 2 = 10/3' },
    ],
    make: [timesNatural, cupStory],
    types: ['g5-times-natural:1', 'g5-times-natural:2'],
    remember: '분수에 자연수를 곱할 때는 분모는 그대로 두고 분자에만 곱해요.',
};

// --- 2. 자연수 × 분수
// `total` counters in d rows, the first `n` rows filled
const rowsPic = (total, d, n, { paint = false, band = false } = {}) => {
    const each = total / d;
    const gap = Math.min(34, 300 / each);
    const step = Math.min(30, 200 / d);
    const left = 165 - (each * gap) / 2;
    return pic(330, d * step + 8, range(d).flatMap((row) => [
        ...(band ? [rect(left - 4, 5 + row * step, each * gap + 8, step - 3, row < n ? 'soft' : 'white', 'thin')] : []),
        ...range(each).map((i) => {
            const one = circle(left + (i + 0.5) * gap, 4 + (row + 0.5) * step, Math.min(10, step * 0.32), !paint && row < n && band ? 'a' : 'white');
            return paint ? part(row * each + i, one, `${row + 1}째 줄 ${i + 1}번째`) : one;
        }),
    ]));
};
const partOf = (r) => {
    const [n, d] = proper(r, 3, 7, (top) => top > 1);
    const each = r.until(() => r.int(2, 8), (v) => v !== d && v !== n);
    const total = d * each;
    const a = each * n;
    const [thing, unit] = r.pick([['구슬', '개'], ['색종이', '장'], ['딸기', '개'], ['책', '쪽']]);
    const whole = thing === '책' ? `${total}쪽짜리 책의 ${n}/${d}을 읽었어요. 읽은 것은 몇 쪽일까요?` : `${thing} ${total}${unit}의 ${n}/${d}은 몇 ${unit}일까요?`;
    return {
        q: whole, eq: `${total} × ${n}/${d} = □`, a, unit,
        why: whys(a, [
            [each, `전체의 1/${d}만 구했어요. ${n}/${d}은 그런 묶음이 ${n}개예요.`],
            [total - a, `나머지 부분을 구했어요. 묶음 ${d}개 가운데 ${n}개를 세어요.`],
            [total * n, `${total}에 ${n}만 곱했어요. ${d}로 똑같이 나누는 것도 해야 해요.`],
            [total - n, '빼는 것이 아니에요. 전체를 똑같이 나누어 보세요.'],
            [`${total * n}/${total * d}`, `분모에는 ${total}을 곱하지 않아요. 분자에만 곱해요.`],
        ], `${total}을 똑같이 ${d}묶음으로 나누고, 그 가운데 ${n}묶음을 세어요.`),
        steps: [
            { q: `${total}을 똑같이 ${d}묶음으로 나누면 한 묶음은 얼마일까요?`, eq: `${total} ÷ ${d} = □`, a: each, unit, pic: rowsPic(total, d, 0, { band: true }), why: { [d]: `${d}은 묶음의 수예요. 한 줄에 있는 것을 세어요.`, _: '한 줄이 한 묶음이에요. 한 줄을 세어 보세요.' }, exp: `한 묶음은 ${each}이에요. 전체의 1/${d}이에요.` },
            { q: `그런 묶음이 ${n}개이면 얼마일까요?`, eq: `${each} × ${n} = □`, a, unit, pic: rowsPic(total, d, n, { band: true }), why: { [each]: '한 묶음만 셌어요. 색칠한 묶음을 모두 세어요.', _: '색칠한 묶음에 있는 것을 모두 세어 보세요.' }, exp: `${each} × ${n} = ${a}이에요.` },
        ],
        exp: `${total} ÷ ${d} = ${each}, ${each} × ${n} = ${a}이에요.`,
    };
};
const naturalTimes = (r) => {
    const [n, d] = proper(r, 3, 9, (top) => top > 1);
    const k = r.until(() => r.int(2, 9), (v) => v % d !== 0 && v !== n && (n * v) / d > 1);
    const m = n * k;
    return {
        q: '곱을 구하세요.', eq: `${k} × ${n}/${d} = □`, a: show([m, d]), pad: 'fraction',
        why: whys(show([m, d]), [
            [`${m}/${k * d}`, `분모에도 ${k}을 곱했어요. 분모는 그대로 두고 분자에만 곱해요.`],
            [`${n}/${k * d}`, `${k}은 분모가 아니라 분자에 곱해요.`],
            [`${k} ${n}/${d}`, `${k}과 ${n}/${d}을 더한 수예요. 곱하면 ${k}보다 작아져야 해요.`],
            [`${k + n}/${d}`, `${k}과 ${n}을 더했어요. 분자는 두 수를 곱해요.`],
        ], `${k}과 분자 ${n}을 곱하고 분모 ${d}은 그대로 써요.`),
        steps: [
            { q: `막대 ${k}개에서 각각 ${n}칸씩이면 모두 몇 칸일까요?`, eq: `${k} × ${n} = □`, a: m, unit: '칸', pic: pic(330, k * 26 + 6, range(k).flatMap((i) => strip(10, 4 + i * 26, 310, 20, d, { filled: n }))), why: { _: `${n}칸씩 ${k}개예요.` }, exp: `모두 ${m}칸이에요.` },
            { q: `막대 하나가 1이에요. 한 칸은 얼마일까요?`, a: `1/${d}`, why: { [d]: '1을 똑같이 나눈 것 가운데 하나예요. 분수로 써요.', _: `막대 하나가 ${d}칸이에요.` }, exp: `한 칸은 1/${d}이에요. 1/${d}이 ${m}개 있어요.` },
        ],
        exp: `${k} × ${n}/${d} = ${then(m, d)}이에요. ${k}보다 작아졌어요.`,
    };
};
const lesson2 = {
    warm: [timesNatural],
    explore: {
        say: '귤 12개가 3줄로 놓여 있어요.', q: '12개의 2/3만큼 칠해 보세요.', input: 'parts', a: range(8), pic: rowsPic(12, 3, 0, { paint: true }),
        why: (key) => (countOf(key) === 4 ? '한 줄은 12개의 1/3이에요. 2/3는 몇 줄일까요?' : countOf(key) === 2 ? '2개가 아니라 3묶음 가운데 2묶음이에요. 한 줄이 한 묶음이에요.' : '한 줄이 전체의 1/3이에요. 2/3는 두 줄이에요.'),
        exp: '3줄 가운데 2줄이라서 8개예요.',
    },
    show: [
        { say: '12의 2/3를 구해요. 먼저 12를 똑같이 3묶음으로 나눠요.', pic: rowsPic(12, 3, 0, { band: true }), eq: '12 ÷ 3 = 4' },
        { say: '그 가운데 2묶음이 12의 2/3예요.', pic: rowsPic(12, 3, 2, { band: true }), eq: '4 × 2 = 8' },
        { say: '12의 2/3는 곱셈으로 12 × 2/3라고 써요.', pic: rowsPic(12, 3, 2, { band: true }), eq: '12 × 2/3 = 8' },
        { say: '1보다 작은 분수를 곱했더니 12보다 작아졌어요. 곱한다고 늘 커지지는 않아요.', pic: pic(330, 92, [rect(10, 6, 300, 30, 'white'), text(160, 21, '12', { size: 15 }), rect(10, 50, 200, 30, 'soft'), text(110, 65, '12 × 2/3 = 8', { size: 15 }), line(310, 36, 310, 84, 'dash')]) },
        { say: '똑같이 나누어떨어지지 않아도 괜찮아요. 5와 2를 곱해 분자에 써요.', pic: pic(330, 136, range(5).flatMap((i) => strip(10, 4 + i * 26, 310, 20, 3, { filled: 2 }))), eq: '5 × 2/3 = 10/3 = 3 1/3' },
    ],
    make: [partOf, naturalTimes],
    remember: '어떤 수의 몇 분의 몇은 곱셈으로 구해요. 1보다 작은 수를 곱하면 작아져요.',
};

// --- 3. 진분수 × 진분수
// f: columns, g: rows of the same sheet
const sheet = (f, g, { deep = true, rows = true, W = 230, H = 140, x = 50, y = 8, labels = true, paint = false } = {}) => {
    const [cols, lines] = [f[1], rows ? g[1] : 1];
    const [cw, ch] = [W / cols, H / lines];
    return pic(330, H + (labels ? 48 : 16), [
        ...range(cols * lines).map((i) => {
            const [row, c] = [Math.floor(i / cols), i % cols];
            const cell = rect(x + c * cw, y + row * ch, cw, ch, c < f[0] ? (deep && rows && row < g[0] ? 'mark' : 'soft') : 'white');
            return paint && c < f[0] ? part(row * f[0] + c, cell, `${row + 1}째 줄 ${c + 1}째 칸`) : cell;
        }),
        ...(labels ? [...frac(x + (cw * f[0]) / 2, y + H + 22, w(f), { size: 14 }), ...(rows && deep ? frac(x - 22, y + (ch * g[0]) / 2, w(g), { size: 14 }) : [])] : []),
    ]);
};
const pairOf = (r, high, most) => r.until(() => [proper(r, 2, high), proper(r, 2, high)], ([f, g]) => f[1] !== g[1] && f[1] * g[1] <= most && f[0] * g[0] > 1);
const productAsk = (f, g, withPicture) => {
    const [top, bottom] = [f[0] * g[0], f[1] * g[1]];
    const a = show([top, bottom]);
    return {
        q: withPicture ? '진하게 칠한 부분은 전체의 얼마일까요?' : '곱을 구하세요.', eq: `${w(f)} × ${w(g)} = □`, a, pad: 'fraction', pic: withPicture ? sheet(f, g) : undefined,
        why: whys(a, [
            [`${top}/${f[1] + g[1]}`, '분모를 더했어요. 전체 칸 수는 가로 칸과 세로 칸을 곱해서 구해요.'],
            [`${f[0] + g[0]}/${f[1] + g[1]}`, '분자끼리, 분모끼리 더했어요. 더하지 말고 곱해요.'],
            [`${f[0] + g[0]}/${bottom}`, '분자를 더했어요. 분자끼리도 곱해야 해요.'],
            [show([f[0] * g[1], f[1] * g[0]]), '분자와 분모를 엇갈려 곱했어요. 분자는 분자끼리 곱해요.'],
            [`${top}/${f[1]}`, `분모 ${g[1]}도 곱해야 해요. 전체가 몇 칸으로 나뉘는지 보세요.`],
            [`${top}/${g[1]}`, `분모 ${f[1]}도 곱해야 해요. 전체가 몇 칸으로 나뉘는지 보세요.`],
            [top, `${top}은 진한 칸의 수예요. 전체가 몇 칸인지도 써야 해요.`],
        ], '분모끼리 곱하면 전체 칸 수, 분자끼리 곱하면 진한 칸 수예요.'),
        steps: [
            { q: '종이 전체는 작은 칸 몇 개로 나뉘나요?', eq: `${f[1]} × ${g[1]} = □`, a: bottom, unit: '칸', pic: sheet(f, g), why: { [f[1] + g[1]]: '더하지 않아요. 한 줄의 칸 수에 줄 수를 곱해요.', _: `한 줄에 ${f[1]}칸씩 ${g[1]}줄이에요.` }, exp: `전체는 ${bottom}칸이에요. 분모끼리 곱한 수예요.` },
            { q: '진하게 칠한 칸은 몇 개일까요?', eq: `${f[0]} × ${g[0]} = □`, a: top, unit: '칸', pic: sheet(f, g), why: { _: `진한 칸은 한 줄에 ${f[0]}칸씩 ${g[0]}줄이에요.` }, exp: `진한 칸은 ${top}칸이에요. 분자끼리 곱한 수예요.` },
        ],
        exp: `${w(f)} × ${w(g)} = ${then(top, bottom)}이에요.`,
    };
};
const areaTimes = (r) => productAsk(...pairOf(r, 6, 30), true);
const properTimes = (r) => productAsk(...pairOf(r, 8, 48), false);
const lesson3 = {
    warm: [partOf],
    explore: {
        say: '종이의 3/4을 연하게 칠했어요.', q: '연한 부분의 1/2만 진하게 칠해 보세요.', input: 'parts', a: [0, 1, 2], pic: sheet([3, 4], [1, 2], { deep: false, labels: false, paint: true }),
        why: (key) => (countOf(key) === 4 ? '종이 전체의 1/2이 아니에요. 연하게 칠한 곳의 1/2만 칠해요.' : countOf(key) === 6 ? '연한 부분을 모두 칠했어요. 그 가운데 1/2만 칠해요.' : '연한 칸은 6개예요. 6개의 1/2은 몇 개일까요?'),
        exp: '진한 칸은 전체 8칸 가운데 3칸이에요.',
    },
    show: [
        { say: '종이의 2/3를 연하게 칠했어요.', pic: sheet([2, 3], [3, 4], { rows: false }), eq: '2/3' },
        { say: '그 연한 부분의 3/4만 진하게 칠해요. 2/3의 3/4은 곱셈으로 써요.', pic: sheet([2, 3], [3, 4]), eq: '2/3 × 3/4' },
        { say: '종이 전체는 3칸씩 4줄이에요. 분모끼리 곱하면 전체 칸 수가 나와요.', pic: sheet([2, 3], [3, 4]), eq: '3 × 4 = 12' },
        { say: '진한 칸은 2칸씩 3줄이에요. 분자끼리 곱하면 진한 칸 수가 나와요.', pic: sheet([2, 3], [3, 4]), eq: '2 × 3 = 6' },
        { say: '12칸 가운데 6칸이에요. 약분하면 1/2이에요.', pic: sheet([2, 3], [3, 4]), eq: '2/3 × 3/4 = 6/12 = 1/2' },
    ],
    make: [areaTimes, properTimes],
    types: ['g5-part-of-part:1', 'g5-part-of-part:2'],
    remember: '분수끼리 곱할 때는 분자는 분자끼리, 분모는 분모끼리 곱해요.',
};

// --- 4. 대분수의 곱셈
// A field of x by y, cut into squares of 1/(dx*dy). x and y are [top, bottom].
const field = (x, y, { cut = 'wholes', labels = true, fillOf = () => 'soft', names = false } = {}) => {
    const [across, down] = [x[0] / x[1], y[0] / y[1]];
    const u = Math.min(230 / across, 150 / down);
    const [left, top] = [44, 34];
    const [W, H] = [across * u, down * u];
    const [wx, wy] = [Math.floor(across) * u, Math.floor(down) * u];
    const parts = [[0, 0, wx, wy], [wx, 0, W - wx, wy], [0, wy, wx, H - wy], [wx, wy, W - wx, H - wy]];
    return pic(330, H + 44, [
        ...(cut === 'four' ? parts.map(([a, b, c, d], i) => rect(left + a, top + b, c, d, fillOf(i))) : [rect(left, top, W, H, 'soft')]),
        ...(cut === 'tiny' ? [...range(x[0] - 1, 1).map((i) => line(left + (i * u) / x[1], top, left + (i * u) / x[1], top + H, 'thin')), ...range(y[0] - 1, 1).map((i) => line(left, top + (i * u) / y[1], left + W, top + (i * u) / y[1], 'thin')), rect(left, top, u, u, 'none', 'bold'), text(left + u / 2, top + u / 2, '1', { size: 20, bold: true })] : []),
        ...(cut === 'one' || cut === 'two' ? [line(left + wx, top, left + wx, top + H)] : []), ...(cut === 'two' ? [line(left, top + wy, left + W, top + wy)] : []),
        ...(names ? parts.map(([a, b, c, d], i) => text(left + a + c / 2, top + b + d / 2, '㉠㉡㉢㉣'[i], { size: 17 })) : []),
        ...(labels ? [frac(left + W / 2, 16, show(x), { size: 12 }), frac(20, top + H / 2, show(y), { size: 14 })] : []),
    ]);
};
const mixedPart = (r, dLow, dHigh, wholeHigh) => { const [n, d] = proper(r, dLow, dHigh); return { whole: r.int(1, wholeHigh), n, d }; };
const write = ({ whole, n, d }) => `${whole} ${n}/${d}`;
const topOf = ({ whole, n, d }) => whole * d + n;
const improperStep = (f) => ({
    q: `${write(f)}을 가분수로 바꾸세요.`, a: `${topOf(f)}/${f.d}`, exact: true, pad: 'fraction',
    pic: pic(330, (f.whole + 1) * 34 + 6, unitBars(10, 6, 310, 26, f.whole + 1, f.d, { count: topOf(f) })),
    why: { [`${f.whole + f.n}/${f.d}`]: `${f.whole}은 1/${f.d}이 ${f.whole}개가 아니에요. 1마다 ${f.d}칸씩 있어요.`, [`${f.whole * f.n}/${f.d}`]: `분자와 곱하지 않아요. ${f.whole} × ${f.d}에 ${f.n}을 더해요.`, [write(f)]: '크기는 같지만 대분수 그대로예요. 분수 하나로 써 보세요.', _: `1/${f.d}이 모두 몇 칸인지 세어 보세요. 분모는 ${f.d}이에요.` },
    exp: `${f.whole} × ${f.d} + ${f.n} = ${topOf(f)}이라서 ${topOf(f)}/${f.d}이에요.`,
});
const mixedNatural = (r) => {
    const [f, k] = r.until(() => [mixedPart(r, 2, 7, 3), r.int(2, 5)], ([one, by]) => one.n * by !== one.d && by !== one.d);
    const m = topOf(f) * k;
    const a = show([m, f.d]);
    return {
        q: '곱을 구하세요.', eq: `${write(f)} × ${k} = □`, a, pad: 'fraction',
        why: whys(a, [
            [`${f.whole * k} ${f.n}/${f.d}`, `자연수 부분에만 곱했어요. ${f.n}/${f.d}에도 ${k}을 곱해야 해요.`],
            [show([f.whole * f.d + f.n * k, f.d]), `분수 부분에만 곱했어요. 자연수 ${f.whole}에도 ${k}을 곱해야 해요.`],
            [`${f.whole} ${f.n * k}/${f.d}`, `분수 부분에만 곱했어요. 자연수 ${f.whole}에도 ${k}을 곱해야 해요.`],
            [`${m}/${f.d * k}`, '분모에는 곱하지 않아요. 분자에만 곱해요.'],
        ], '대분수를 가분수로 바꾼 다음 분자에 곱해 보세요.'),
        steps: [
            improperStep(f),
            { q: `${topOf(f)}/${f.d}에 ${k}을 곱하면 분자는 얼마일까요?`, eq: `${topOf(f)} × ${k} = □`, a: m, why: { _: `분자 ${topOf(f)}에 ${k}을 곱해요.` }, exp: `분자는 ${m}, 분모는 ${f.d}이에요.` },
        ],
        exp: `${topOf(f)}/${f.d} × ${k} = ${then(m, f.d)}이에요.`,
    };
};
const mixedTimes = (r) => {
    const [f, g] = r.until(() => [mixedPart(r, 2, 5, 3), mixedPart(r, 2, 5, 2)], ([x, y]) => x.d !== y.d);
    const [x, y] = [topOf(f), topOf(g)];
    const a = show([x * y, f.d * g.d]);
    const onlyTwo = `${f.whole * g.whole} ${f.n * g.n}/${f.d * g.d}`;
    return {
        q: `가로가 ${write(f)}m, 세로가 ${write(g)}m인 직사각형 텃밭의 넓이는 몇 m²일까요?`, eq: `${write(f)} × ${write(g)} = □`, a, pad: 'fraction', unit: 'm²',
        pic: field([x, f.d], [y, g.d], { cut: 'none' }),
        why: whys(a, [
            [onlyTwo, '자연수끼리, 분수끼리만 곱했어요. 그러면 네 조각 가운데 두 조각이 빠져요.'],
            [show([f.whole * g.whole * f.d * g.d + f.n * g.n, f.d * g.d]), '자연수끼리, 분수끼리만 곱했어요. 그러면 네 조각 가운데 두 조각이 빠져요.'],
            [show([x * g.d + y * f.d, f.d * g.d]), '두 수를 더했어요. 넓이는 가로와 세로를 곱해요.'],
            [f.whole * g.whole, '자연수 부분만 곱했어요. 분수 부분도 있어요.'],
        ], '두 대분수를 모두 가분수로 바꾼 다음 곱해 보세요.'),
        steps: [
            improperStep(f), improperStep(g),
            { q: '두 가분수를 곱하세요.', eq: `${x}/${f.d} × ${y}/${g.d} = □`, a, pad: 'fraction', why: { _: `분자끼리 ${x} × ${y}, 분모끼리 ${f.d} × ${g.d}을 계산해요.` }, exp: `${then(x * y, f.d * g.d)}이에요.` },
        ],
        exp: `${x}/${f.d} × ${y}/${g.d} = ${then(x * y, f.d * g.d)}이에요.`,
    };
};
const cutField = (k) => field([7, 3], [3, 2], { cut: ['none', 'one', 'two'][k], names: k === 2 });
const lesson4 = {
    warm: [properTimes],
    explore: {
        say: '가로가 2 1/3m, 세로가 1 1/2m인 밭이에요. 자연수 부분과 분수 부분으로 나눠 볼까요?', q: '밭의 넓이를 모두 구하려면 조각을 몇 개 더해야 할까요?',
        tap: { label: '선 하나 긋기', n: 2, pic: cutField }, a: 4, unit: '개',
        why: { 2: '㉠과 ㉣만 세면 ㉡과 ㉢이 빠져요. 밭 전체를 보세요.', _: '나누어진 조각을 하나씩 짚으며 세어 보세요.' }, exp: '㉠, ㉡, ㉢, ㉣ 네 조각을 모두 더해야 해요.',
    },
    show: [
        { say: '자연수끼리, 분수끼리만 곱하면 색칠한 두 조각뿐이에요. 두 조각이 빠져요.', pic: field([7, 3], [3, 2], { cut: 'four', names: true, fillOf: (i) => (i === 0 || i === 3 ? 'soft' : 'white') }) },
        { say: '그래서 대분수를 가분수로 바꿔요. 2 1/3은 1/3이 7개예요.', pic: pic(330, 108, unitBars(10, 6, 310, 26, 3, 3, { count: 7 })), eq: '2 1/3 = 7/3' },
        { say: '1 1/2은 1/2이 3개예요.', pic: pic(330, 74, unitBars(10, 6, 310, 26, 2, 2, { count: 3 })), eq: '1 1/2 = 3/2' },
        { say: '분자끼리, 분모끼리 곱해요. 작은 칸 하나는 1/6이고, 모두 21칸이에요.', pic: field([7, 3], [3, 2], { cut: 'tiny' }), eq: '7/3 × 3/2 = 21/6 = 3 1/2' },
        { say: '대분수에 자연수를 곱할 때도 가분수로 바꾸면 빠뜨리지 않아요.', pic: pic(330, 176, unitBars(10, 6, 310, 26, 5, 5, { count: 21, fillOf: (i) => COLOURS[Math.floor(i / 7)] })), eq: '1 2/5 × 3 = 7/5 × 3 = 21/5 = 4 1/5' },
    ],
    make: [mixedNatural, mixedTimes],
    types: ['g5-mixed-product:3'],
    remember: '대분수는 먼저 가분수로 바꾸고, 분자끼리 분모끼리 곱해요.',
};

// --- 5. 곱의 크기와 이야기
const scalePic = (v) => {
    const u = 150;
    return pic(330, 104, [
        line(10 + u, 2, 10 + u, 98, 'dash'), rect(10, 8, u, 30, 'white'), text(10 + u / 2, 23, '8', { size: 16 }), rect(10, 58, (u * v) / 4, 30, 'soft'), text(10 + Math.max(24, (u * v) / 8), 73, '곱', { size: 15 }),
    ]);
};
const LOOKS = { less: '더 작아요', same: '똑같아요', more: '더 커요' };
const compareProduct = (r) => {
    const base = r.int(3, 15);
    const kind = r.pick(['less', 'less', 'more', 'more', 'same']);
    const [n, d] = proper(r, 3, 9);
    const factor = kind === 'less' ? `${n}/${d}` : kind === 'same' ? `${d}/${d}` : r.bool() ? `${d + n}/${d}` : `${r.int(1, 2)} ${n}/${d}`;
    const look = factor.includes(' ') ? '대분수에는 자연수 부분이 있어요.' : '분자와 분모를 견주어 보세요.';
    const than = { less: '작아요', same: '같아요', more: '커요' };
    return {
        q: `계산하지 않고 견주어 보세요. ${base} × ${factor}은 ${base}과 견주면 어떨까요?`, choices: Object.values(LOOKS), a: LOOKS[kind],
        why: Object.fromEntries(Object.entries(LOOKS).filter(([key]) => key !== kind).map(([key, words]) => [words, {
            less: `곱하는 수가 1보다 작을 때만 작아져요. ${look}`,
            same: `곱하는 수가 꼭 1일 때만 똑같아요. ${look}`,
            more: '곱한다고 늘 커지지는 않아요. 곱하는 수가 1보다 큰지 보세요.',
        }[key]])),
        steps: [
            { q: `${base}에 1을 곱하면 얼마일까요?`, eq: `${base} × 1 = □`, a: base, why: { _: '1을 곱하면 바뀌지 않아요.' }, exp: `그대로 ${base}이에요. 그래서 1과 견주면 돼요.` },
            { q: `${factor}은 1과 견주면 어떨까요?`, choices: ['1보다 작아요', '1과 같아요', '1보다 커요'], a: `1${kind === 'same' ? '과' : '보다'} ${than[kind]}`, why: { _: factor.includes(' ') ? '대분수에는 자연수 부분이 있어요.' : '분자가 분모보다 작은지, 같은지, 큰지 보세요.' }, exp: `곱하는 수가 1${kind === 'same' ? '과' : '보다'} ${than[kind]}.` },
        ],
        exp: `${factor}이 1${kind === 'same' ? '과 같아서 곱도 똑같아요' : kind === 'less' ? '보다 작아서 곱도 더 작아요' : '보다 커서 곱도 더 커요'}.`,
    };
};
const partStory = (r) => {
    const [f, g] = r.until(() => [proper(r, 3, 7), proper(r, 2, 6)], ([x, y]) => x[1] !== y[1] && x[0] * y[0] > 1);
    const a = show(multiply(f, g));
    const [q, unit] = r.pick([
        [`밭의 ${w(f)}에 채소를 심었어요. 그중 ${w(g)}은 상추예요. 상추를 심은 곳은 밭 전체의 얼마일까요?`, ''],
        [`리본이 ${w(f)}m 있어요. 그중 ${w(g)}을 썼어요. 쓴 리본은 몇 m일까요?`, 'm'],
        [`주스가 ${w(f)}L 있어요. 그중 ${w(g)}을 마셨어요. 마신 주스는 몇 L일까요?`, 'L'],
        [`책장에 있는 책의 ${w(f)}은 동화책이에요. 그중 ${w(g)}은 그림책이에요. 그림책은 책 전체의 얼마일까요?`, ''],
    ]);
    const right = `${w(f)} × ${w(g)}`;
    const [large, little] = f[0] * g[1] > g[0] * f[1] ? [f, g] : [g, f];
    return {
        q, a, pad: 'fraction', unit,
        why: whys(a, [
            [show([Math.abs(f[0] * g[1] - g[0] * f[1]), f[1] * g[1]]), `뺄셈으로 풀었어요. ‘그중 ${w(g)}’은 부분의 부분이라 곱해요.`],
            [show([f[0] * g[1] + g[0] * f[1], f[1] * g[1]]), `덧셈으로 풀었어요. 부분의 부분은 더 작아져야 해요.`],
            [show([f[0] * (g[1] - g[0]), f[1] * g[1]]), `남은 부분을 구했어요. 묻는 것은 그중 ${w(g)}이에요.`],
            [w(g), `${w(g)}은 전체의 부분이 아니에요. ${w(f)}의 ${w(g)}이에요.`],
        ], `${w(f)}의 ${w(g)}을 구하는 이야기예요. 식을 세워 보세요.`),
        steps: [
            { q: '알맞은 식은 무엇일까요?', choices: r.shuffle([right, `${w(f)} + ${w(g)}`, `${w(large)} - ${w(little)}`]), a: right, why: { _: `${w(f)}의 ${w(g)}이에요. ‘의’ 자리에 어떤 셈이 올까요?` }, exp: `부분의 부분은 곱셈이에요. ${right}이에요.` },
            { q: '분자끼리 곱하면 얼마일까요?', eq: `${f[0]} × ${g[0]} = □`, a: f[0] * g[0], why: { _: '두 분자를 곱해요.' }, exp: `분자는 ${f[0] * g[0]}이에요.` },
            { q: '분모끼리 곱하면 얼마일까요?', eq: `${f[1]} × ${g[1]} = □`, a: f[1] * g[1], why: { _: '두 분모를 곱해요.' }, exp: `분모는 ${f[1] * g[1]}이에요.` },
        ],
        exp: `${right} = ${then(f[0] * g[0], f[1] * g[1])}이에요.`,
    };
};
const productBars = (width, label) => pic(330, 104, [line(160, 2, 160, 98, 'dash'), rect(10, 8, 150, 30, 'white'), text(85, 23, '8', { size: 16 }), rect(10, 58, width, 30, 'soft'), text(10 + width / 2, 73, label, { size: 15 })]);
const lesson5 = {
    warm: [mixedTimes],
    explore: {
        say: '흰 막대는 8이에요. 색칠한 막대는 8에 분수를 곱한 거예요.', q: '곱이 8과 똑같아지게 밀어 보세요. 4분의 몇을 곱할 때일까요?',
        slide: { min: 1, max: 8, start: 2, pic: scalePic, label: (v) => `8 × ${v}/4` }, a: 4,
        why: { 3: '아직 8보다 짧아요. 점선까지 꼭 닿게 해 보세요.', 5: '8보다 길어졌어요. 점선에 꼭 맞게 해 보세요.', 8: '두 배가 되었어요. 곱이 8과 같아야 해요.', _: '색칠한 막대의 끝이 점선에 꼭 닿는 곳을 찾아보세요.' },
        exp: '4/4는 1이에요. 1을 곱하면 그대로예요.',
    },
    show: [
        { say: '1보다 작은 수를 곱하면 처음 수보다 작아져요.', pic: productBars(112.5, '8 × 3/4 = 6'), eq: '8 × 3/4 < 8' },
        { say: '1을 곱하면 그대로예요. 4/4도 1과 같아요.', pic: productBars(150, '8 × 4/4 = 8'), eq: '8 × 4/4 = 8' },
        { say: '1보다 큰 수를 곱하면 처음 수보다 커져요.', pic: productBars(225, '8 × 1 1/2 = 12'), eq: '8 × 1 1/2 > 8' },
        { say: '주스 4/5L의 3/4을 마셨어요. 부분의 부분은 곱셈으로 구해요.', pic: pic(330, 84, [...strip(10, 8, 300, 34, 5, { filled: 4 }), rect(10, 8, 180, 34, 'none', 'bold'), ...measure(10, 190, 58, '마신 주스', { side: 1 })]), eq: '4/5 × 3/4 = 12/20 = 3/5' },
        { say: '답이 맞는지 크기로 살펴봐요. 4/5보다 작아졌으니 알맞아요.', eq: '3/5 < 4/5' },
    ],
    make: [compareProduct, partStory],
    types: ['g5-product-size:2', 'g5-times-natural:3'],
    remember: '1보다 작은 수를 곱하면 작아지고, 1보다 큰 수를 곱하면 커져요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
