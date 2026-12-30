import { decimal, divisors, frac, gcd, lcm, line, numberLine, pic, poly, range, rect, table, text } from '../kit.js';
import { F, LEFT, WIDE, paintStrips, properFractions, stripsPic } from './pics1.js';

const value = ([n, d]) => n / d;
const times = ([n, d], k) => [n * k, d * k];
const joined = (list) => list.join(', ');

// n/d -> m/e with the arrows that say what was done to both numbers
const arrowsPic = (from, to, sign) => {
    const arc = (y, bend) => [
        { t: 'path', d: `M108,${y} Q165,${y + bend} 218,${y}`, fill: 'none', style: 'line' },
        line(222, y, 211, y + bend * 0.02 - 4), line(222, y, 213, y + bend * 0.28),
    ];
    return pic(330, 128, [
        frac(80, 64, F(from), { size: 24 }), text(165, 64, '=', { size: 24 }), frac(250, 64, F(to), { size: 24 }),
        arc(38, -24), arc(92, 24), text(165, 14, sign, { size: 16, bold: true }), text(165, 116, sign, { size: 16, bold: true }),
    ]);
};

// --- 1. 크기가 같은 분수
const SAME = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5], [4, 5], [5, 6]];
const sameUp = (r) => {
    const f = r.pick(SAME);
    const k = r.int(2, f[1] >= 5 ? 3 : 4);
    const big = times(f, k);
    const isTop = r.bool();
    const [given, a] = isTop ? [big[1], big[0]] : [big[0], big[1]];
    const [old, partner] = isTop ? [f[0], f[1]] : [f[1], f[0]];
    return {
        q: `크기가 같은 분수가 되도록 빈칸을 채우세요.${isTop ? '' : ' 빈칸은 분모예요.'}`, eq: isTop ? `${F(f)} = □/${given}` : undefined, a,
        pic: isTop ? stripsPic([{ f }, { f: [0, given], label: '' }]) : pic(330, 74, [frac(110, 36, F(f), { size: 24 }), text(165, 36, '=', { size: 24 }), text(220, 20, given, { size: 24 }), line(200, 36, 240, 36), rect(209, 42, 22, 22, 'mark')]),
        why: {
            [old]: `${partner}은 ${given}으로 바뀌었는데 이쪽은 그대로예요. 분모와 분자에 같은 수를 곱해야 해요.`,
            [old + given - partner]: `같은 수를 더하면 크기가 달라져요. ${partner}에 무엇을 곱하면 ${given}이 될까요?`,
            [k]: `${k}은 곱하는 수예요. 그 수를 ${old}에도 곱해 보세요.`,
            _: `${partner}이 ${given}이 되려면 몇 배를 해야 할까요? 다른 쪽도 똑같이 해 주세요.`,
        },
        steps: [
            { q: `${partner}에 무엇을 곱하면 ${given}이 될까요?`, eq: `${partner} × □ = ${given}`, a: k, why: { [given - partner]: '더한 수예요. 몇 배인지 구해요.', _: `${given} ÷ ${partner}을 계산해 보세요.` }, exp: `${partner} × ${k} = ${given}이에요.` },
            { q: `${old}에도 같은 수를 곱하면 얼마일까요?`, eq: `${old} × ${k} = □`, a, pic: stripsPic([{ f }, { f: big }]), why: { _: `분모와 분자에 똑같이 ${k}을 곱해요.` }, exp: `${old} × ${k} = ${a}이에요. 두 막대의 색칠한 길이가 같아요.` },
        ],
        exp: `분모와 분자에 똑같이 ${k}을 곱해요. ${F(f)} = ${F(big)}이에요.`,
    };
};
const sameDown = (r) => {
    const f = r.pick(SAME);
    const k = r.int(2, 5);
    const big = times(f, k);
    const right = F(f);
    const minus = big[0] - k > 0 && big[1] - k > 1 ? [big[0] - k, big[1] - k] : [big[0] + 1, big[1] + 1];
    const wrong = [[f[0], big[1]], minus, [big[0], f[1]], [f[0] + 1, f[1] + 1]].filter((w) => Math.abs(value(w) - value(f)) > 1e-9);
    const [onlyTop, added, onlyBottom] = wrong;
    const choices = [...new Set([f, onlyTop, added, onlyBottom].map(F))];
    return {
        q: `${F(big)}과 크기가 같은 분수를 고르세요.`, choices: r.shuffle(choices), a: right, pic: stripsPic([{ f: big }]),
        why: {
            [F([f[0], big[1]])]: `분자만 ${k}으로 나누었어요. 분모도 같은 수로 나누어야 크기가 그대로예요.`,
            [F([big[0], f[1]])]: `분모만 ${k}으로 나누었어요. 칠한 칸도 함께 묶어야 해요.`,
            [F(minus)]: '분모와 분자에서 같은 수를 빼거나 더하면 크기가 달라져요. 같은 수로 나누어 보세요.',
            _: '분모와 분자를 같은 수로 나눈 분수를 찾아보세요.',
        },
        steps: [
            { q: `분모 ${big[1]}과 분자 ${big[0]}을 모두 ${k}으로 나누어요. 분모는 얼마가 될까요?`, eq: `${big[1]} ÷ ${k} = □`, a: f[1], pic: stripsPic([{ f: big, cut: f[1] }]), why: { _: `${k}칸씩 묶으면 몇 묶음이 되는지 세어 보세요.` }, exp: `${k}칸씩 묶으면 전체가 ${f[1]}칸이 돼요.` },
            { q: '분자는 얼마가 될까요?', eq: `${big[0]} ÷ ${k} = □`, a: f[0], pic: stripsPic([{ f: big, cut: f[1] }]), why: { _: '색칠한 칸은 몇 묶음인지 세어 보세요.' }, exp: `색칠한 칸은 ${f[0]}묶음이에요. 그래서 ${F(f)}이에요.` },
        ],
        exp: `분모와 분자를 똑같이 ${k}으로 나누면 ${F(f)}이에요.`,
    };
};
const lesson1 = {
    warm: [{ q: '색칠한 부분은 전체의 얼마일까요?', pic: stripsPic([{ f: [3, 4], label: '' }]), a: '3/4', why: { '3/1': '색칠하지 않은 칸만 분모로 썼어요. 전체 칸의 수를 세어요.', '1/4': '색칠한 칸을 세어 보세요.', '4/3': '분모는 전체 칸, 분자는 색칠한 칸이에요.', _: '분모에는 전체 칸의 수, 분자에는 색칠한 칸의 수를 써요.' }, exp: '전체 4칸 가운데 3칸이라 3/4예요.' }],
    explore: {
        say: '위의 막대는 1/2만큼 칠했어요. 아래 막대에 같은 길이만큼 칠해 보세요.', q: '아래 막대를 위와 똑같은 길이만큼 칠하세요.',
        input: 'parts', pic: paintStrips([1, 2], 6), a: [0, 1, 2],
        why: { _: '위의 색칠한 끝에서 아래로 곧게 내려 보세요. 거기까지 칠해요.' }, exp: '6칸 가운데 3칸을 칠하면 1/2과 길이가 같아요.',
    },
    show: [
        { say: '1/2, 2/4, 3/6은 쓰는 모양은 달라도 색칠한 길이가 똑같아요.', pic: stripsPic([{ f: [1, 2] }, { f: [2, 4] }, { f: [3, 6] }], { guides: [0.5] }), eq: '1/2 = 2/4 = 3/6' },
        { say: '한 칸을 둘로 자르면 전체 칸도 2배, 색칠한 칸도 2배가 돼요.', pic: stripsPic([{ f: [2, 3] }, { f: [4, 6] }], { guides: [2 / 3] }), eq: '2/3 = 4/6' },
        { say: '그래서 분모와 분자에 0이 아닌 같은 수를 곱하면 크기가 그대로예요.', pic: arrowsPic([2, 3], [4, 6], '× 2') },
        { say: '거꾸로 칸을 묶어도 돼요. 분모와 분자를 0이 아닌 같은 수로 나누어도 크기가 그대로예요.', pic: stripsPic([{ f: [6, 8], cut: 4 }, { f: [3, 4] }], { guides: [0.75] }), eq: '6/8 = 3/4' },
        { say: '분모와 분자에 같은 수를 더하면 어떨까요? 길이가 달라져요. 더하기는 안 돼요.', pic: stripsPic([{ f: [1, 2] }, { f: [2, 3] }], { guides: [0.5] }), eq: '1/2과 2/3는 크기가 달라요' },
    ],
    make: [sameUp, sameDown],
    types: ['g5-same-size:1', 'g5-same-size:3'],
    remember: '분모와 분자에 같은 수를 곱하거나 같은 수로 나누면 크기가 같아요. 더하거나 빼면 안 돼요.',
};

// --- 2. 약분과 기약분수
const REDUCIBLE = (low, high) => properFractions(2, 9).flatMap((f) => range(high - low + 1, low).map((k) => ({ f, k, big: times(f, k) }))).filter(({ big }) => big[1] <= 48);
const reduceOnce = (r) => {
    const { f, k, big } = r.pick(REDUCIBLE(2, 6).filter((one) => one.f[0] > 1 && one.f[1] < 9 && one.big[1] <= 40));
    return {
        q: `분모와 분자를 ${k}으로 나누어 약분하세요.`, eq: `${F(big)} = □/${f[1]}`, a: f[0],
        why: {
            [big[0]]: `분모는 ${big[1]}에서 ${f[1]}으로 바뀌었어요. 분자도 ${k}으로 나누어야 해요.`,
            [big[0] - k]: `빼지 않아요. 분자 ${big[0]}을 ${k}으로 나누어요.`,
            [k]: `${k}은 나누는 수예요. ${big[0]}을 ${k}으로 나눈 몫을 써요.`,
            _: `분자 ${big[0]}을 ${k}으로 나누어 보세요.`,
        },
        steps: [
            { q: `분모 ${big[1]}을 ${k}으로 나누면 얼마일까요?`, eq: `${big[1]} ÷ ${k} = □`, a: f[1], why: { _: `${k} × □ = ${big[1]}을 떠올려 보세요.` }, exp: `분모는 ${f[1]}이 돼요.` },
            { q: `분자 ${big[0]}도 똑같이 ${k}으로 나누면 얼마일까요?`, eq: `${big[0]} ÷ ${k} = □`, a: f[0], pic: stripsPic([{ f: big, cut: f[1] }]), why: { _: `색칠한 ${big[0]}칸을 ${k}칸씩 묶어 보세요.` }, exp: `약분하면 ${F(f)}이에요.` },
        ],
        exp: `분모와 분자를 똑같이 ${k}으로 나누면 ${F(f)}이에요.`,
    };
};
const lowest = (r) => {
    const { f, k, big } = r.pick(REDUCIBLE(2, 12).filter((one) => one.big[1] >= 8));
    const half = divisors(k).filter((d) => d > 1 && d < k);
    const less = Object.fromEntries(half.map((d) => [F([big[0] / d, big[1] / d]), `크기는 같아요. 하지만 ${big[0] / d}과 ${big[1] / d}을 함께 나눌 수 있는 수가 아직 있어요.`]));
    return {
        q: `${F(big)}을 기약분수로 나타내세요.`, pad: 'fraction', lowest: true, a: F(f),
        why: {
            ...less,
            [F([f[0], big[1]])]: `분자만 나누었어요. 분모 ${big[1]}도 같은 수로 나누어야 해요.`,
            [F([big[0], f[1]])]: `분모만 나누었어요. 분자 ${big[0]}도 같은 수로 나누어야 해요.`,
            [F([f[1], f[0]])]: '분모와 분자의 자리가 바뀌었어요.',
            _: `${big[0]}과 ${big[1]}의 최대공약수로 분모와 분자를 나누어 보세요.`,
        },
        steps: [
            { q: `분자 ${big[0]}과 분모 ${big[1]}의 최대공약수는 얼마일까요?`, a: k, why: { ...Object.fromEntries(half.map((d) => [d, `${d}도 공약수예요. 더 큰 공약수가 있어요.`])), 1: '1로 나누면 그대로예요. 더 큰 공약수를 찾아요.', _: `${big[0]}의 약수를 큰 수부터 보며 ${big[1]}도 나누어떨어지는지 살펴보세요.` }, exp: `최대공약수는 ${k}이에요. 이 수로 나누면 한 번에 끝나요.` },
            { q: `분자 ${big[0]}을 ${k}으로 나누면 얼마일까요?`, eq: `${big[0]} ÷ ${k} = □`, a: f[0], why: { _: `${k} × □ = ${big[0]}을 떠올려 보세요.` }, exp: `새 분자는 ${f[0]}이에요.` },
            { q: `분모 ${big[1]}을 ${k}으로 나누면 얼마일까요?`, eq: `${big[1]} ÷ ${k} = □`, a: f[1], why: { _: `${k} × □ = ${big[1]}을 떠올려 보세요.` }, exp: `새 분모는 ${f[1]}이에요. 그래서 ${F(f)}이에요.` },
        ],
        exp: `최대공약수 ${k}으로 나누면 ${F(f)}이에요. 더는 약분할 수 없어요.`,
    };
};
const pickLowest = (r) => {
    const right = r.pickN(properFractions(5, 12).filter(([n]) => n > 1), 2);
    const wrong = r.until(() => r.pickN(REDUCIBLE(2, 4).filter(({ big, f }) => big[1] <= 21 && f[0] > 1), 2), ([a, b]) => F(a.big) !== F(b.big)).map(({ big }) => big);
    const [bad] = wrong;
    return {
        q: '기약분수를 모두 고르세요.', input: 'pick', choices: r.shuffle([...right, ...wrong].map(F)), a: right.map(F),
        why: (said) => {
            const picked = said.split(',').map((one) => one.split('/').map(Number)).filter(([, d]) => d);
            const again = picked.find(([n, d]) => gcd(n, d) > 1);
            return again ? `${F(again)}은 분모와 분자를 모두 ${gcd(...again)}으로 나눌 수 있어요. 아직 약분이 돼요.` : '고른 것은 맞아요. 1 말고는 공약수가 없는 분수가 더 있어요.';
        },
        steps: [
            { q: `${F(bad)}의 분모와 분자를 모두 나눌 수 있는 가장 큰 수는 무엇일까요?`, a: gcd(...bad), why: { 1: '1보다 큰 공약수가 있어요.', _: `${bad[0]}의 약수 가운데 ${bad[1]}도 나누어떨어지게 하는 수를 찾아요.` }, exp: `${gcd(...bad)}으로 약분할 수 있으니 기약분수가 아니에요.` },
            { q: `${F(right[0])}의 분모와 분자를 모두 나눌 수 있는 수는 무엇일까요?`, choices: ['1뿐이에요', '1보다 큰 수도 있어요'], a: '1뿐이에요', why: { _: `${right[0][0]}의 약수로 ${right[0][1]}을 나누어 보세요. 나누어떨어지나요?` }, exp: `공약수가 1뿐이라 ${F(right[0])}은 기약분수예요. 다른 분수도 이렇게 살펴보세요.` },
        ],
        exp: `${joined(right.map(F))}은 분모와 분자의 공약수가 1뿐이에요.`,
    };
};
const groupPic = (f, v) => pic(330, 72, [
    range(f[1]).map((i) => rect(20 + (290 / f[1]) * i, 20, 290 / f[1], 34, i < f[0] ? 'soft' : 'white', 'thin')),
    range(Math.floor(f[1] / v)).map((i) => rect(20 + (290 / f[1]) * i * v, 20, (290 / f[1]) * v, 34, 'none', 'bold')),
    line(20 + (290 * f[0]) / f[1], 8, 20 + (290 * f[0]) / f[1], 66, 'help'),
]);
const lesson2 = {
    warm: [sameDown],
    explore: {
        say: '12칸 가운데 8칸을 칠했어요. 막대를 밀어 칸을 여러 개씩 묶어 보세요.', q: '묶음이 색칠한 끝과 전체 끝에 모두 딱 맞는 가장 큰 묶음은 몇 칸일까요?',
        slide: { min: 1, max: 6, start: 1, label: (v) => `${v}칸씩 묶기`, pic: (v) => groupPic([8, 12], v) }, a: 4,
        why: { 6: '6칸씩 묶으면 전체는 맞지만 색칠한 끝이 묶음 가운데에 있어요.', 1: '1칸씩도 맞아요. 더 큰 묶음을 찾아보세요.', 2: '2칸씩도 맞아요. 더 큰 묶음을 찾아보세요.', _: '굵은 선이 색칠한 끝의 선과 맞는지, 오른쪽 끝에 남는 칸이 없는지 보세요.' },
        exp: '4칸씩 묶으면 전체는 3묶음, 색칠한 곳은 2묶음이에요. 8/12 = 2/3예요.',
    },
    show: [
        { say: '8/12을 2칸씩 묶으면 4/6가 돼요. 크기는 그대로이고 수는 작아졌어요.', pic: stripsPic([{ f: [8, 12], cut: 6 }, { f: [4, 6] }], { guides: [2 / 3] }), eq: '8/12 = 4/6' },
        { say: '분모와 분자를 공약수로 나누어 간단하게 하는 것을 약분한다고 해요.', pic: arrowsPic([8, 12], [4, 6], '÷ 2') },
        { say: '4/6는 2로 또 약분할 수 있어요. 2/3는 이제 1로만 나누어져요.', pic: stripsPic([{ f: [8, 12] }, { f: [4, 6] }, { f: [2, 3] }], { guides: [2 / 3] }), eq: '8/12 = 4/6 = 2/3' },
        { say: '분모와 분자의 공약수가 1뿐인 분수를 기약분수라고 해요. 더는 약분할 수 없어요.', eq: '기약분수: 2/3, 3/4, 5/8' },
        { say: '8과 12의 최대공약수 4로 나누면 한 번에 기약분수가 돼요.', pic: arrowsPic([8, 12], [2, 3], '÷ 4') },
    ],
    make: [reduceOnce, lowest, pickLowest],
    types: ['g5-lowest-terms:2'],
    remember: '분모와 분자를 공약수로 나누는 것이 약분이에요. 최대공약수로 나누면 한 번에 기약분수가 돼요.',
};

// --- 3. 통분
const DENOMS = [[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [6, 8], [6, 9], [4, 10], [8, 12], [4, 5], [5, 6], [3, 7], [4, 8], [3, 9], [6, 10]];
const fractionPair = (r, most = 40) => {
    const pair = r.shuffle(r.pick(DENOMS.filter(([a, b]) => lcm(a, b) <= most)));
    return pair.map((d) => r.pick(properFractions(d, d)));
};
export const fillCommon = (r) => {
    const [f, g] = fractionPair(r, 24);
    const common = lcm(f[1], g[1]);
    const k = common / f[1];
    // The one to fill in must really change
    if (k === 1) return fillCommon(r);
    return {
        q: `${F(f)}과 ${F(g)}을 분모가 ${common}인 분수로 통분해요. 빈칸에 알맞은 수를 쓰세요.`, eq: `${F(f)} = □/${common}`, a: f[0] * k,
        pic: stripsPic([{ f }, { f: g, fill: 'a' }]),
        why: {
            [f[0]]: `분모만 바꾸었어요. 분모에 ${k}을 곱했으니 분자에도 곱해야 크기가 그대로예요.`,
            [f[0] + common - f[1]]: '더하지 않아요. 분모에 몇을 곱했는지 찾아 분자에도 곱해요.',
            [k]: `${k}은 곱하는 수예요. 분자 ${f[0]}에 곱해 보세요.`,
            _: `${f[1]}에 무엇을 곱하면 ${common}이 될까요? 분자에도 같은 수를 곱해요.`,
        },
        steps: [
            { q: `분모 ${f[1]}에 무엇을 곱하면 ${common}이 될까요?`, eq: `${f[1]} × □ = ${common}`, a: k, why: { _: `${common} ÷ ${f[1]}을 계산해 보세요.` }, exp: `${f[1]} × ${k} = ${common}이에요.` },
            { q: '분자에도 같은 수를 곱하면 얼마일까요?', eq: `${f[0]} × ${k} = □`, a: f[0] * k, pic: stripsPic([{ f }, { f: times(f, k) }]), why: { _: `분자 ${f[0]}에 ${k}을 곱해요.` }, exp: `${F(f)} = ${F(times(f, k))}이에요. 색칠한 길이가 그대로예요.` },
        ],
        exp: `분모와 분자에 ${k}을 곱해 ${F(times(f, k))}이에요. ${F(g)}은 ${F(times(g, common / g[1]))}이에요.`,
    };
};
const pickCommon = (r) => {
    const [f, g] = r.until(() => fractionPair(r, 36), ([a, b]) => a[1] % b[1] && b[1] % a[1]);
    const common = lcm(f[1], g[1]);
    const [ka, kb] = [common / f[1], common / g[1]];
    const pair = (x, y) => `${x}/${common}, ${y}/${common}`;
    const right = pair(f[0] * ka, g[0] * kb);
    const [plain, crossed, half] = [pair(f[0], g[0]), pair(f[0] * kb, g[0] * ka), pair(f[0] * ka, g[0])];
    const choices = [...new Set([right, plain, crossed, half])];
    return {
        q: `${F(f)}과 ${F(g)}을 가장 작은 공통분모로 통분한 것은 무엇일까요?`, choices: r.shuffle(choices), a: right,
        why: {
            [half]: `뒤의 분수는 분모만 바뀌었어요. ${g[1]}에 곱한 수를 분자에도 곱해야 해요.`,
            [crossed]: '곱한 수가 서로 바뀌었어요. 분수마다 자기 분모에 곱한 수를 분자에 곱해요.',
            [plain]: '분모만 바꾸고 분자는 그대로예요. 그러면 크기가 달라져요.',
        },
        steps: [
            { q: `두 분모 ${f[1]}과 ${g[1]}의 최소공배수는 얼마일까요?`, a: common, why: { [f[1] * g[1]]: '이 수도 공통분모가 될 수 있어요. 여기서는 가장 작은 공배수를 찾아요.', _: `${Math.max(f[1], g[1])}의 배수를 차례로 보며 ${Math.min(f[1], g[1])}으로 나누어 보세요.` }, exp: `가장 작은 공통분모는 ${common}이에요.` },
            { q: `앞의 분수를 바꾸어요. 분자는 얼마일까요?`, eq: `${F(f)} = □/${common}`, a: f[0] * ka, why: { _: `${f[1]} × ${ka} = ${common}이에요. 분자에도 ${ka}을 곱해요.` }, exp: `${F(f)} = ${f[0] * ka}/${common}이에요.` },
            { q: `뒤의 분수를 바꾸어요. 분자는 얼마일까요?`, eq: `${F(g)} = □/${common}`, a: g[0] * kb, why: { _: `${g[1]} × ${kb} = ${common}이에요. 분자에도 ${kb}을 곱해요.` }, exp: `${F(g)} = ${g[0] * kb}/${common}이에요.` },
        ],
        exp: `${F(f)} = ${f[0] * ka}/${common}, ${F(g)} = ${g[0] * kb}/${common}이에요.`,
    };
};
const cutBothPic = (v) => stripsPic([{ f: [1, 2], cut: v }, { f: [1, 3], fill: 'a', cut: v }]);
const lesson3 = {
    warm: [sameUp],
    explore: {
        say: '1/2과 1/3은 칸의 크기가 달라요. 막대를 밀어 점선으로 똑같이 나누어 보세요.', q: '점선이 두 막대의 색칠한 끝에 모두 딱 맞는 것은 몇 칸으로 나눌 때일까요?',
        slide: { min: 2, max: 9, start: 2, label: (v) => `똑같이 ${v}칸으로 나누기`, pic: cutBothPic }, a: 6,
        why: { 2: '위 막대는 맞지만 아래 막대의 색칠한 끝에는 점선이 없어요.', 4: '위 막대는 맞지만 아래 막대에는 맞지 않아요.', 8: '위 막대는 맞지만 아래 막대에는 맞지 않아요.', 3: '아래 막대는 맞지만 위 막대의 색칠한 끝에는 점선이 없어요.', 9: '아래 막대는 맞지만 위 막대에는 맞지 않아요.', _: '색칠한 끝에 점선이 있는지 두 막대를 모두 살펴보세요.' },
        exp: '6칸으로 나누면 1/2은 3칸, 1/3은 2칸이에요.',
    },
    show: [
        { say: '1/2과 1/3은 한 칸의 크기가 달라서 바로 견주거나 더하기 어려워요.', pic: stripsPic([{ f: [1, 2] }, { f: [1, 3], fill: 'a' }]) },
        { say: '둘 다 6칸으로 나누면 한 칸의 크기가 같아져요. 색칠한 길이는 그대로예요.', pic: stripsPic([{ f: [3, 6] }, { f: [2, 6], fill: 'a' }]), eq: '1/2 = 3/6   1/3 = 2/6' },
        { say: '분모를 같게 하는 것을 통분한다고 해요. 같아진 분모 6을 공통분모라고 해요.', eq: '(1/2, 1/3) → (3/6, 2/6)' },
        { say: '공통분모는 두 분모의 공배수예요. 두 분모를 곱해도 되고, 최소공배수를 써도 돼요.', pic: pic(330, 148, table(6, 6, [88, 110, 120], 45, [['5/6, 3/8', '6 × 8 = 48', '최소공배수 24'], ['5/6', '40/48', '20/24'], ['3/8', '18/48', '9/24']], true)) },
        { say: '분모를 몇 배 했으면 분자도 똑같이 몇 배 해야 해요. 분자를 그대로 두면 크기가 달라져요.', pic: stripsPic([{ f: [5, 6] }, { f: [20, 24] }, { f: [5, 24], fill: 'c' }], { guides: [5 / 6] }), eq: '5/6 = 20/24' },
    ],
    make: [fillCommon, pickCommon],
    types: ['g5-common-denominator:1', 'g5-common-denominator:3'],
    remember: '분모를 두 분모의 공배수로 같게 하는 것이 통분이에요. 분모에 곱한 수를 분자에도 곱해요.',
};

// --- 4. 분수의 크기 비교
const larger = (r) => {
    const [f, g] = r.until(() => fractionPair(r, 40), ([a, b]) => Math.abs(value(a) - value(b)) > 0.02 && Math.abs(value(a) - value(b)) < 0.35 && a[0] !== b[0] && gcd(...a) === 1);
    const common = lcm(f[1], g[1]);
    const [na, nb] = [f[0] * (common / f[1]), g[0] * (common / g[1])];
    const [big, small] = na > nb ? [f, g] : [g, f];
    return {
        q: '더 큰 분수를 고르세요.', choices: [F(f), F(g)], a: F(big),
        why: {
            _: small[1] > big[1] && small[0] > big[0] ? '분모와 분자의 수가 크다고 큰 분수는 아니에요. 분모를 같게 한 다음 분자를 견주어 보세요.'
                : small[1] < big[1] ? '분모가 작으면 한 칸은 크지만 칸의 수도 봐야 해요. 통분해서 견주어 보세요.' : '분모가 다르면 바로 견줄 수 없어요. 통분한 다음 분자를 견주어 보세요.',
        },
        steps: [
            { q: `분모를 ${common}으로 같게 해요. 앞의 분수의 분자는 얼마일까요?`, eq: `${F(f)} = □/${common}`, a: na, why: { [f[0]]: '분모에 곱한 수를 분자에도 곱해요.', _: `${f[1]} × ${common / f[1]} = ${common}이에요. 분자에도 ${common / f[1]}을 곱해요.` }, exp: `${F(f)} = ${na}/${common}이에요.` },
            { q: '뒤의 분수의 분자는 얼마일까요?', eq: `${F(g)} = □/${common}`, a: nb, why: { [g[0]]: '분모에 곱한 수를 분자에도 곱해요.', _: `${g[1]} × ${common / g[1]} = ${common}이에요. 분자에도 ${common / g[1]}을 곱해요.` }, exp: `${F(g)} = ${nb}/${common}이에요.` },
            { q: `한 칸의 크기가 같아졌어요. ${na}칸과 ${nb}칸 가운데 어느 쪽이 더 클까요?`, choices: [`${na}/${common}`, `${nb}/${common}`], a: `${Math.max(na, nb)}/${common}`, pic: stripsPic([{ f: [na, common], label: F(f) }, { f: [nb, common], fill: 'a', label: F(g) }]), why: { _: '분모가 같으면 분자가 큰 쪽이 커요.' }, exp: `${Math.max(na, nb)}칸이 더 커요. 그래서 ${F(big)}이 더 커요.` },
        ],
        exp: `통분하면 ${na}/${common}과 ${nb}/${common}이에요. ${F(big)}이 더 커요.`,
    };
};
const orderThree = (r) => {
    const list = r.until(() => {
        const ds = r.pick([[2, 3, 4], [2, 3, 6], [3, 4, 6], [2, 5, 10], [4, 6, 12], [3, 6, 9], [2, 4, 8], [3, 5, 15], [4, 5, 10]]);
        return r.shuffle(ds.map((d) => r.pick(properFractions(d, d))));
    }, (fs) => { const vs = fs.map(value).sort((a, b) => a - b); return vs[1] - vs[0] > 0.02 && vs[2] - vs[1] > 0.02; });
    const common = list.reduce((m, [, d]) => lcm(m, d), 1);
    const sorted = [...list].sort((a, b) => value(a) - value(b));
    const row = (fs) => fs.map(([n, d]) => `${(n * common) / d}/${common}`);
    const choices = sorted.every((f, i) => f === list[i]) ? [list[1], list[0], list[2]] : list;
    return {
        q: '작은 분수부터 차례대로 누르세요.', input: 'order', choices: choices.map(F), a: sorted.map(F),
        why: { _: `분모가 모두 달라요. 세 분모의 공배수 ${common}으로 통분한 다음 분자를 견주어 보세요.` },
        steps: [
            ...choices.filter(([, d]) => d !== common).map((f) => ({ q: `분모를 ${common}으로 같게 하면 분자는 얼마일까요?`, eq: `${F(f)} = □/${common}`, a: (f[0] * common) / f[1], why: { _: `${f[1]}에 ${common / f[1]}을 곱했어요. 분자에도 똑같이 곱해요.` }, exp: `${F(f)} = ${(f[0] * common) / f[1]}/${common}이에요.` })),
            { q: '가장 작은 분수는 무엇일까요?', choices: choices.map(F), a: F(sorted[0]), pic: stripsPic(choices.map((f, i) => ({ f: [(f[0] * common) / f[1], common], label: F(f), fill: ['soft', 'a', 'b'][i] })), { gap: 12 }), why: { _: '색칠한 길이가 가장 짧은 것을 찾아보세요.' }, exp: `작은 것부터 ${joined(row(sorted))}이에요. 원래 분수로 차례를 써요.` },
        ],
        exp: `통분하면 ${choices.filter(([, d]) => d !== common).map((f) => `${F(f)} = ${row([f])[0]}`).join(', ')}이에요.`,
    };
};
const barsThenCut = (k) => stripsPic(k ? [{ f: [8, 12], label: '2/3' }, { f: [9, 12], fill: 'a', label: '3/4' }] : [{ f: [2, 3] }, { f: [3, 4], fill: 'a' }]);
const lesson4 = {
    warm: [fillCommon],
    explore: {
        say: '피자 빵 2/3와 3/4 가운데 어느 쪽이 더 클까요? 칸을 똑같게 잘라 보세요.', q: '더 큰 쪽은 무엇일까요?',
        tap: { label: '두 막대를 12칸으로 자르기', n: 1, pic: barsThenCut }, choices: ['2/3', '3/4'], a: '3/4',
        why: { _: '색칠한 칸을 세어 보세요. 한쪽은 8칸, 한쪽은 9칸이에요.' }, exp: '8칸과 9칸이니까 3/4이 한 칸만큼 더 커요.',
    },
    show: [
        { say: '분모가 같으면 한 칸의 크기가 같아요. 분자만 견주면 돼요.', pic: stripsPic([{ f: [3, 5] }, { f: [4, 5], fill: 'a' }]), eq: '3/5 < 4/5' },
        { say: '분모가 다르면 칸의 크기가 달라요. 분자나 분모만 보고 정하면 안 돼요.', pic: stripsPic([{ f: [3, 4] }, { f: [5, 8], fill: 'a' }]), eq: '5는 3보다 크지만 3/4이 더 커요' },
        { say: '그래서 통분해요. 3/4과 5/8의 분모를 8로 같게 해요.', pic: stripsPic([{ f: [6, 8], label: '3/4' }, { f: [5, 8], fill: 'a' }]), eq: '3/4 = 6/8' },
        { say: '이제 분자를 견주어요. 6이 5보다 크니까 3/4이 더 커요.', eq: '6/8 > 5/8 → 3/4 > 5/8' },
        { say: '세 분수도 똑같아요. 분모를 모두 같게 한 다음 분자를 차례로 견주어요.', pic: stripsPic([{ f: [6, 12], label: '1/2' }, { f: [8, 12], fill: 'a', label: '2/3' }, { f: [7, 12], fill: 'b' }], { gap: 12 }), eq: '1/2 < 7/12 < 2/3' },
        { say: '통분하지 않고 알 수도 있어요. 3/7은 1/2보다 작고 5/8는 1/2보다 커요. 그래서 5/8가 더 커요.', pic: stripsPic([{ f: [3, 7] }, { f: [5, 8], fill: 'a' }], { guides: [0.5] }), eq: '3/7 < 1/2 < 5/8' },
    ],
    make: [larger, orderThree],
    types: ['g5-compare-fractions:1'],
    remember: '분모가 다른 분수는 통분한 다음 분자를 견주어요. 분모가 크다고 큰 분수가 아니에요.',
};

// --- 5. 분수와 소수
const TO_DECIMAL = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 20], [7, 20], [9, 20], [11, 20], [13, 20], [6, 25], [8, 25], [12, 25], [17, 50], [21, 50]];
const asTens = ([n, d]) => { const base = 10 % d === 0 ? 10 : 100; return [(n * base) / d, base]; };
const dec = (f) => decimal(asTens(f)[0], asTens(f)[1] === 10 ? 1 : 2);
const toDecimal = (r) => {
    const f = r.pick(TO_DECIMAL);
    const [n, base] = asTens(f);
    const k = base / f[1];
    const why = {
        [`${f[0]}.${f[1]}`]: '분자와 분모를 그대로 붙여 쓰지 않아요. 분모를 10이나 100으로 바꾸어 보세요.',
        [`0.${f[1]}`]: '분모를 소수점 뒤에 썼어요. 분모를 10이나 100으로 바꾸어 보세요.',
        [decimal(f[0], base === 10 ? 1 : 2)]: `분모만 ${base}으로 바꾸었어요. 분자에도 ${k}을 곱해야 해요.`,
        [base === 100 ? decimal(n, 1) : decimal(n, 2)]: base === 100 ? '분모가 100이면 소수 두 자리예요. 0.01이 몇 개인지 생각해 보세요.' : '분모가 10이면 소수 한 자리예요. 0.1이 몇 개인지 생각해 보세요.',
        _: `분모 ${f[1]}에 무엇을 곱하면 ${base}이 될까요? 분자에도 같은 수를 곱해요.`,
    };
    delete why[dec(f)];
    return {
        q: `${F(f)}을 소수로 나타내세요.`, pad: 'decimal', a: dec(f), why,
        steps: [
            { q: `분모 ${f[1]}에 무엇을 곱하면 ${base}이 될까요?`, eq: `${f[1]} × □ = ${base}`, a: k, why: { _: `${base} ÷ ${f[1]}을 계산해 보세요.` }, exp: `${f[1]} × ${k} = ${base}이에요.` },
            { q: `분모를 ${base}으로 바꾸면 분자는 얼마일까요?`, eq: `${F(f)} = □/${base}`, a: n, why: { [f[0]]: '분자에도 같은 수를 곱해야 해요.', _: `분자 ${f[0]}에 ${k}을 곱해요.` }, exp: `${F(f)} = ${n}/${base}이에요.` },
            { q: `${n}/${base}을 소수로 쓰면 무엇일까요?`, choices: [...new Set([decimal(n, base === 10 ? 1 : 2), base === 10 ? decimal(n, 2) : `${(n / 10).toFixed(1)}`, String(n)])], a: dec(f), why: { _: `1/${base}은 ${base === 10 ? '0.1' : '0.01'}이에요. 그것이 ${n}개예요.` }, exp: `${base === 10 ? '0.1' : '0.01'}이 ${n}개라서 ${dec(f)}이에요.` },
        ],
        exp: `${F(f)} = ${n}/${base} = ${dec(f)}이에요.`,
    };
};
const toFraction = (r) => {
    const f = r.pick(TO_DECIMAL);
    const [n, base] = asTens(f);
    const g = gcd(n, base);
    const wrongBase = base === 10 ? 100 : 10;
    return {
        q: `${dec(f)}을 기약분수로 나타내세요.`, pad: 'fraction', lowest: true, a: F(f),
        why: {
            [`${n}/${wrongBase}`]: base === 10 ? '소수 한 자리 수는 분모가 10이에요.' : '소수 두 자리 수는 분모가 100이에요.',
            [`1/${n}`]: `분모와 분자를 다시 보세요. ${dec(f)}은 ${base === 10 ? '0.1' : '0.01'}이 ${n}개예요.`,
            _: `소수점 뒤가 ${base === 10 ? '한 자리' : '두 자리'}예요. 분모가 ${base}인 분수로 먼저 써 보세요.`,
        },
        steps: [
            { q: `${dec(f)}을 분모가 ${base}인 분수로 쓰면 분자는 얼마일까요?`, eq: `${dec(f)} = □/${base}`, a: n, why: { _: `${base === 10 ? '0.1' : '0.01'}이 몇 개인지 생각해 보세요.` }, exp: `${dec(f)} = ${n}/${base}이에요.` },
            { q: `${n}과 ${base}의 최대공약수는 얼마일까요?`, a: g, why: { _: `${n}의 약수 가운데 ${base}도 나누어떨어지게 하는 가장 큰 수를 찾아요.` }, exp: `${g}으로 약분하면 돼요.` },
            { q: `${n}/${base}의 분모와 분자를 ${g}으로 나누면 얼마일까요?`, a: F(f), pad: 'fraction', lowest: true, why: { _: `${n} ÷ ${g}과 ${base} ÷ ${g}을 계산해 보세요.` }, exp: `${n}/${base} = ${F(f)}이에요.` },
        ],
        exp: `${dec(f)} = ${n}/${base} = ${F(f)}이에요.`,
    };
};
const fractionOrDecimal = (r) => {
    const [f, shift] = r.until(() => [r.pick(TO_DECIMAL), r.pick([-12, -7, -5, 5, 7, 10, 12])], ([one, s]) => { const v = value(one) * 100 + s; return v > 5 && v < 95 && Math.round(v) !== one[1]; });
    const other = decimal(Math.round(value(f) * 100) + shift, 2);
    const mine = dec(f);
    const right = shift > 0 ? other : F(f);
    return {
        q: `${F(f)}과 ${other} 가운데 더 큰 수는 무엇일까요?`, choices: [F(f), other], a: right,
        why: { _: '모양이 다르면 바로 견줄 수 없어요. 분수를 소수로 바꾸거나 소수를 분수로 바꾸어 보세요.' },
        steps: [
            { q: `${F(f)}을 분모가 ${asTens(f)[1]}인 분수로 바꾸면 분자는 얼마일까요?`, eq: `${F(f)} = □/${asTens(f)[1]}`, a: asTens(f)[0], why: { _: `분모에 ${asTens(f)[1] / f[1]}을 곱했어요. 분자에도 곱해요.` }, exp: `${F(f)} = ${F(asTens(f))} = ${mine}이에요.` },
            { q: `${mine}과 ${other} 가운데 더 큰 수는 무엇일까요?`, choices: [mine, other], a: shift > 0 ? other : mine, why: { _: '소수 첫째 자리부터 견주어요. 자릿수가 많다고 큰 수는 아니에요.' }, exp: shift > 0 ? `${other}이 더 커요.` : `${mine}이 더 커요. ${mine}은 ${F(f)}이에요.` },
        ],
        exp: `${F(f)} = ${mine}이에요. ${mine}과 ${other}을 견주면 ${right}이 더 커요.`,
    };
};
// A bar over a number line of tenths, with a mark that moves
const tenthsPic = (f, v, { hasLabels = true } = {}) => {
    const axis = numberLine(LEFT, 74, WIDE, 0, 10, [[0, '0'], ...range(9, 1).map((i) => (hasLabels ? [i, `0.${i}`] : [i])), [10, '1']], 12);
    const x = axis.at(v);
    return pic(330, 104, [
        frac(24, 28, F(f), { size: 15 }), range(f[1]).map((i) => rect(LEFT + (WIDE / f[1]) * i, 10, WIDE / f[1], 34, i < f[0] ? 'soft' : 'white')),
        axis.items, poly([[x, 66], [x - 7, 54], [x + 7, 54]], 'mark'), line(x, 6, x, 54, 'help'),
    ]);
};
const lesson5 = {
    warm: [{ q: '0.7을 분모가 10인 분수로 나타내면 분자는 얼마일까요?', eq: '0.7 = □/10', a: 7, why: { 70: '70/10은 7이에요. 0.1이 몇 개인지 생각해 보세요.', _: '0.7은 0.1이 7개예요.' }, exp: '0.1은 1/10이고, 0.7은 0.1이 7개예요.' }],
    explore: {
        say: '3/5과 크기가 같은 소수를 찾아요. 막대를 밀어 색칠한 끝에 맞추어 보세요.', q: '3/5은 0.1이 몇 개 모인 것과 같을까요?',
        slide: { min: 0, max: 10, start: 0, label: (v) => `0.1이 ${v}개`, pic: (v) => tenthsPic([3, 5], v) }, a: 6,
        why: { 3: '3은 색칠한 칸의 수예요. 색칠한 끝이 아래 어느 눈금인지 보세요.', 5: '5는 분모예요. 색칠한 끝에 맞추어 보세요.', _: '세로선이 색칠한 끝에 딱 맞게 밀어 보세요.' }, exp: '3/5은 0.1이 6개인 0.6과 같아요.',
    },
    show: [
        { say: '소수 0.1은 1/10, 0.01은 1/100이에요. 그래서 분모가 10이나 100이면 바로 소수가 돼요.', eq: '6/10 = 0.6   35/100 = 0.35' },
        { say: '3/5은 분모를 10으로 바꿀 수 있어요. 6/10이니까 0.6이에요.', pic: stripsPic([{ f: [3, 5] }, { f: [6, 10] }], { guides: [0.6] }), eq: '3/5 = 6/10 = 0.6' },
        { say: '3/4은 10으로는 안 되지만 100으로 바꿀 수 있어요. 75/100라서 0.75예요.', pic: arrowsPic([3, 4], [75, 100], '× 25'), eq: '3/4 = 0.75' },
        { say: '소수를 분수로 바꿀 때는 분모를 10이나 100으로 쓰고 약분해요.', pic: arrowsPic([8, 10], [4, 5], '÷ 2'), eq: '0.8 = 8/10 = 4/5' },
        { say: '3/5과 0.7을 견줄 때는 한 모양으로 맞추어요. 소수로 바꾸면 0.6과 0.7이에요.', pic: tenthsPic([3, 5], 7), eq: '0.6 < 0.7 → 3/5 < 0.7' },
    ],
    make: [toDecimal, toFraction, fractionOrDecimal],
    remember: '분모를 10이나 100으로 바꾸면 분수가 소수가 돼요. 견줄 때는 한 모양으로 맞추어요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
