import { circle, curve, decimal, gcd, lcm, pic, range, rect, text, withParticle } from '../kit.js';
import { fracKeys, phrase, raw, span } from './pics2.js';

const pair = (r, low = 2, high = 9) => r.until(() => [r.int(low, high), r.int(low, high)], ([a, b]) => gcd(a, b) === 1 && a !== b);
const ratio = (a, b) => `${a} : ${b}`;

// --- 1. 비의 성질
// The same mixture made k times: a cups of one thing and b cups of the other each time
const mixPic = ({ a, b, k, names }) => {
    const most = Math.max(a, b);
    const gap = Math.min(24, 258 / (k * (most + 0.6)));
    const wide = most * gap;
    const row = (n, y, fill) => range(k).flatMap((g) => range(n).map((i) => circle(64 + g * (wide + gap * 0.6) + (i + 0.5) * gap, y, gap * 0.4, fill)));
    return pic(330, 96, [
        ...range(k).map((g) => rect(61 + g * (wide + gap * 0.6), 6, wide + 5, 84, 'none', 'dash')),
        text(28, 28, names[0], { size: 13 }), text(28, 68, names[1], { size: 13 }), ...row(a, 28, 'mark'), ...row(b, 68, 'white'),
    ]);
};
const JUICE = ['사과즙', '탄산수'];
const fillRatio = (r) => {
    const [[a, b], k] = [pair(r), r.int(2, 9)];
    const isUp = r.bool();
    const [from, to] = isUp ? [[a, b], [a * k, b * k]] : [[a * k, b * k], [a, b]];
    const asksFirst = r.bool();
    const [known, unknown] = asksFirst ? [1, 0] : [0, 1];
    const added = to[known] - from[known] + from[unknown];
    const answer = to[unknown];
    return {
        q: '비율이 같은 비가 되도록 □에 알맞은 수를 구하세요.', eq: `${ratio(...from)}  →  ${asksFirst ? ratio('□', to[1]) : ratio(to[0], '□')}`, a: answer,
        why: {
            ...(added > 0 && { [added]: '두 항에 같은 수를 더하거나 빼면 비율이 달라져요. 몇 배가 되었는지 보세요.' }),
            [k]: `${k}은 두 항에 똑같이 ${isUp ? '곱하는' : '나누는'} 수예요. 그 수로 □를 구해요.`,
            [from[unknown]]: '한쪽 항만 바뀌면 비율이 달라져요. 다른 항도 똑같이 바꾸어요.',
            _: `${from[known]}에 어떤 계산을 하면 ${to[known]}이 될까요? 다른 항에도 똑같이 해요.`,
        },
        steps: [
            { q: isUp ? `${from[known]}에 얼마를 곱하면 ${to[known]}이 될까요?` : `${from[known]}을 얼마로 나누면 ${to[known]}이 될까요?`, a: k, why: { [Math.abs(to[known] - from[known])]: '더하거나 빼는 수가 아니에요. 곱셈이나 나눗셈으로 생각해요.', _: `${isUp ? from[known] : to[known]} × □ = ${isUp ? to[known] : from[known]}을 떠올려 보세요.` }, exp: `${from[known]} ${isUp ? '×' : '÷'} ${k} = ${to[known]}이에요.` },
            { q: `${from[unknown]}에도 똑같이 하면 얼마일까요?`, eq: `${from[unknown]} ${isUp ? '×' : '÷'} ${k} = □`, a: answer, why: { _: '앞에서 찾은 수로 똑같이 계산해요.' }, exp: `${from[unknown]} ${isUp ? '×' : '÷'} ${k} = ${answer}이에요.` },
        ],
        exp: `두 항을 똑같이 ${k}${isUp ? '배 했' : '으로 나누었'}어요. ${ratio(...to)}이에요.`,
    };
};
const pickSame = (r) => {
    const [[a, b], [k, m]] = [pair(r, 2, 7), r.until(() => [r.int(2, 5), r.int(2, 6)], ([x, y]) => x !== y)];
    const add = r.int(2, 5);
    const right = [ratio(a * k, b * k), ratio(a * m, b * m)];
    const [plus, swapped] = [ratio(a + add, b + add), ratio(b * k, a * k)];
    return {
        q: `${ratio(a, b)}와 비율이 같은 비를 모두 고르세요.`, input: 'pick', choices: r.shuffle([...right, plus, swapped]), a: right,
        why: (key) => {
            if (key.includes(swapped)) return `${swapped}은 두 항의 자리가 바뀌었어요. 비는 순서가 중요해요.`;
            if (key.includes(plus)) return `${plus}은 두 항에 같은 수를 더한 비예요. 곱하거나 나누어야 비율이 같아요.`;
            return '하나 더 있어요. 두 항이 똑같이 몇 배가 되었는지 살펴보세요.';
        },
        steps: [
            { q: `${ratio(a, b)}의 두 항에 ${k}을 곱하면 후항은 얼마일까요?`, eq: ratio(a * k, '□'), a: b * k, why: { [b + k]: '더하지 말고 곱해요.', _: `${b} × ${k}을 계산해요.` }, exp: `${right[0]}이에요.` },
            { q: `${ratio(a, b)}의 두 항에 ${m}을 곱하면 후항은 얼마일까요?`, eq: ratio(a * m, '□'), a: b * m, why: { [b + m]: '더하지 말고 곱해요.', _: `${b} × ${m}을 계산해요.` }, exp: `${right[1]}이에요. 이 두 비가 ${ratio(a, b)}와 비율이 같아요.` },
        ],
        exp: `${ratio(a, b)}의 두 항에 ${k}을 곱하면 ${right[0]}, ${m}을 곱하면 ${right[1]}이에요.`,
    };
};
const lesson1 = {
    warm: [{ q: '비 2 : 3의 비율을 분수로 나타내면 얼마일까요?', a: '2/3', why: { '3/2': '거꾸로 썼어요. 기준량인 뒤의 수 3이 분모예요.', '2/5': '두 수를 더하지 않아요. 뒤의 수 3이 분모예요.', _: '앞의 수를 분자에, 뒤의 수를 분모에 써요.' }, exp: '비율은 (비교하는 양) ÷ (기준량)이라 2/3이에요.' }],
    explore: {
        say: '사과즙 2컵과 탄산수 3컵을 섞으면 맛있는 음료가 돼요. 같은 맛으로 더 만들어 보세요.', q: '사과즙을 6컵 넣었을 때 탄산수는 모두 몇 컵 넣었나요?',
        tap: { label: '한 번 더 만들기', n: 2, pic: (k) => mixPic({ a: 2, b: 3, k: k + 1, names: JUICE }) },
        a: 9, unit: '컵', why: { 7: '사과즙이 4컵 늘었다고 탄산수도 4컵만 늘리면 맛이 진해져요. 그림의 탄산수를 세어 보세요.', 3: '3컵은 한 번 만들 때의 탄산수예요. 모두 세어 보세요.', _: '탄산수 그림을 모두 세어 보세요.' }, exp: '세 번 만들었으니 사과즙도 3배, 탄산수도 3배예요.',
    },
    show: [
        { say: '비 2 : 3에서 앞의 2를 전항, 뒤의 3을 후항이라고 해요.', pic: pic(300, 96, [text(110, 34, 2, { size: 30 }), text(150, 32, ':', { size: 30 }), text(190, 34, 3, { size: 30 }), text(110, 74, '전항', { size: 15 }), text(190, 74, '후항', { size: 15 })]) },
        { say: '두 번 만들면 4 : 6이에요. 전항과 후항에 똑같이 2를 곱했어요. 맛은 그대로예요.', pic: mixPic({ a: 2, b: 3, k: 2, names: JUICE }), eq: '2 : 3  →  4 : 6' },
        { say: '비율을 보면 정말 같아요. 전항과 후항에 0이 아닌 같은 수를 곱해도 비율은 같아요.', pic: mixPic({ a: 2, b: 3, k: 2, names: JUICE }), eq: '4/6 = 2/3' },
        { say: '거꾸로 6 : 9를 3으로 똑같이 나누면 2 : 3이에요. 같은 수로 나누어도 비율은 같아요.', pic: mixPic({ a: 2, b: 3, k: 3, names: JUICE }), eq: '6 : 9  →  2 : 3' },
        { say: '같은 수를 더하면 안 돼요. 1컵씩 더 넣은 3 : 4는 비율이 3/4이라서 맛이 달라져요.', pic: mixPic({ a: 3, b: 4, k: 1, names: JUICE }), eq: '2 : 3과 3 : 4는 달라요' },
    ],
    make: [fillRatio, pickSame],
    remember: '전항과 후항에 0이 아닌 같은 수를 곱하거나 나누어도 비율은 같아요.',
};

// --- 2. 간단한 자연수의 비
const simpleChoices = (r, [x, y], others) => {
    const right = ratio(x, y);
    const wrong = Object.entries({ [ratio(y, x)]: '전항과 후항의 자리가 바뀌었어요. 비는 순서가 중요해요.', ...others }).filter(([one]) => one !== right).slice(0, 3);
    return { choices: r.shuffle([right, ...wrong.map(([one]) => one)]), a: right, why: Object.fromEntries(wrong) };
};
const gcdStep = (A, B, g) => ({ q: `${A}과 ${B}을 모두 나눌 수 있는 가장 큰 수는 무엇일까요?`, a: g, why: { 1: '1보다 큰 수로도 나누어져요. 두 수의 최대공약수를 찾아요.', _: '두 수의 최대공약수를 찾아요. 더 큰 수로 나눌 수 있는지 살펴보세요.' }, exp: `최대공약수는 ${g}이에요.` });
const fromWhole = (r) => {
    const [[x, y], g] = [pair(r), r.pick([4, 6, 8, 9, 10, 12])];
    const small = [2, 3, 5].find((n) => g % n === 0);
    const [A, B] = [x * g, y * g];
    return {
        q: `${ratio(A, B)}을 가장 간단한 자연수의 비로 나타낸 것은 무엇일까요?`,
        ...simpleChoices(r, [x, y], {
            [ratio(A / small, B / small)]: `${small}으로 나누었지만 아직 더 나눌 수 있어요. 최대공약수로 나누어 보세요.`,
            [ratio(x + 1, y + 1)]: '비율이 달라졌어요. 두 수를 같은 수로 나누었는지 확인해요.',
        }),
        steps: [
            gcdStep(A, B, g),
            { q: `전항 ${A}을 ${g}으로 나누면 얼마일까요?`, eq: `${A} ÷ ${g} = □`, a: x, why: { _: `${g} × □ = ${A}을 떠올려 보세요.` }, exp: `전항은 ${x}이에요.` },
            { q: `후항 ${B}도 ${g}으로 나누면 얼마일까요?`, eq: `${B} ÷ ${g} = □`, a: y, why: { _: `${g} × □ = ${B}을 떠올려 보세요.` }, exp: `그래서 ${ratio(x, y)}이에요.` },
        ],
        exp: `두 항을 최대공약수 ${g}으로 나누면 ${ratio(x, y)}이에요.`,
    };
};
const fromDecimal = (r) => {
    const [[x, y], g] = r.until(() => [pair(r), r.int(2, 6)], ([[a, b], k]) => (a * k) % 10 && (b * k) % 10);
    const [A, B] = [x * g, y * g];
    const given = ratio(decimal(A, 1), decimal(B, 1));
    return {
        q: `${given}을 가장 간단한 자연수의 비로 나타낸 것은 무엇일까요?`,
        ...simpleChoices(r, [x, y], {
            [ratio(A, B)]: '10을 곱해 자연수로 만들었지만 아직 더 나눌 수 있어요.',
            [ratio(x, B)]: '한쪽 항만 나누었어요. 두 항을 똑같은 수로 나누어요.',
        }),
        steps: [
            { q: '두 소수에 똑같이 10을 곱해 자연수로 만들어요. 전항은 얼마가 될까요?', eq: `${decimal(A, 1)} × 10 = □`, a: A, why: { _: '10을 곱하면 소수점이 오른쪽으로 한 자리 옮겨져요.' }, exp: `후항에도 10을 곱하면 ${ratio(A, B)}이에요.` },
            gcdStep(A, B, g),
            { q: `전항 ${A}을 ${g}으로 나누면 얼마일까요?`, eq: `${A} ÷ ${g} = □`, a: x, why: { _: `${g} × □ = ${A}을 떠올려 보세요.` }, exp: `전항은 ${x}이에요.` },
            { q: `후항 ${B}도 ${g}으로 나누면 얼마일까요?`, eq: `${B} ÷ ${g} = □`, a: y, why: { _: `${g} × □ = ${B}을 떠올려 보세요.` }, exp: `그래서 ${ratio(x, y)}이에요.` },
        ],
        exp: `10을 곱하면 ${ratio(A, B)}, 다시 ${g}으로 나누면 ${ratio(x, y)}이에요.`,
    };
};
const fromFraction = (r) => {
    const { p, q } = r.until(() => ({ p: [r.int(1, 5), r.int(2, 9)], q: [r.int(1, 5), r.int(2, 9)] }), ({ p: [a, b], q: [c, d] }) => {
        const m = lcm(b, d);
        const [x, y] = [(a * m) / b, (c * m) / d];
        return a < b && c < d && gcd(a, b) === 1 && gcd(c, d) === 1 && b !== d && m <= 36 && gcd(x, y) === 1 && new Set([ratio(x, y), ratio(y, x), ratio(b, d), ratio(a, c)]).size === 4;
    });
    const m = lcm(p[1], q[1]);
    const [x, y] = [(p[0] * m) / p[1], (q[0] * m) / q[1]];
    const step = ([n, d], value, name) => ({ q: `${name} ${raw([n, d])}에 ${m}을 곱하면 얼마일까요?`, eq: `${n}/${d} × ${m} = □`, a: value, why: { [n * m]: `분모 ${d}으로 나누는 일이 남았어요.`, [m / d]: `분자 ${n}도 곱해야 해요.`, _: `${m}을 ${d}으로 나눈 다음 ${n}을 곱해요.` }, exp: `${m} ÷ ${d} × ${n} = ${value}이에요.` });
    return {
        q: `${ratio(raw(p), raw(q))}을 가장 간단한 자연수의 비로 나타낸 것은 무엇일까요?`,
        ...simpleChoices(r, [x, y], {
            [ratio(p[1], q[1])]: '분모끼리 썼어요. 두 분수에 같은 수를 곱해서 자연수로 만들어요.',
            [ratio(p[0], q[0])]: '분자끼리 썼어요. 분모가 다르면 한 칸의 크기가 달라서 분자끼리 견줄 수 없어요.',
        }),
        steps: [
            { q: `두 분모 ${p[1]}과 ${q[1]}의 최소공배수는 얼마일까요?`, a: m, why: { ...(p[1] * q[1] !== m && { [p[1] * q[1]]: '두 분모의 곱도 공배수이지만 더 작은 공배수가 있어요.' }), _: '두 분모로 모두 나누어떨어지는 가장 작은 수를 찾아요.' }, exp: `${m}을 곱하면 두 분수가 모두 자연수가 돼요.` },
            step(p, x, '전항'), { ...step(q, y, '후항'), exp: `${m} ÷ ${q[1]} × ${q[0]} = ${y}이에요. 그래서 ${ratio(x, y)}이에요.` },
        ],
        exp: `두 항에 분모의 최소공배수 ${m}을 곱하면 ${ratio(x, y)}이에요.`,
    };
};
const bundles = (v) => {
    const gap = 15;
    const row = (n, y, fill) => range(n).map((i) => circle(76 + i * gap * 0.92, y, 5.6, i < Math.floor(n / v) * v ? fill : 'none', i < Math.floor(n / v) * v ? 'line' : 'dash'));
    const ties = (n, y) => (v === 1 ? [] : range(Math.floor(n / v)).map((g) => rect(76 + g * v * gap * 0.92 - 6.6, y - 10, v * gap * 0.92 - 0.8, 20, 'none')));
    return pic(330, 98, [text(34, 28, '12', { size: 17, bold: true }), text(34, 70, '18', { size: 17, bold: true }), ...row(12, 28, 'mark'), ...row(18, 70, 'a'), ...ties(12, 28), ...ties(18, 70)]);
};
const lesson2 = {
    warm: [fillRatio],
    explore: {
        say: '파란 구슬 12개와 노란 구슬 18개를 같은 개수씩 묶어 보세요. 점선 구슬은 남은 것이에요.', q: '두 구슬이 모두 남지 않게, 한 묶음을 가장 크게 하면 몇 개씩일까요?',
        slide: { min: 1, max: 9, start: 1, name: '한 묶음의 개수', pic: bundles, label: (v) => `${v}개씩 묶기` },
        a: 6, why: { 1: '더 크게 묶을 수 있어요.', 2: '남지 않아요. 그런데 더 크게도 묶을 수 있어요.', 3: '남지 않아요. 그런데 더 크게도 묶을 수 있어요.', 4: '18개 쪽에 남은 구슬이 있어요.', 9: '12개 쪽에 남은 구슬이 있어요.', _: '점선으로 남은 구슬이 있는지 두 줄을 모두 보세요.' }, exp: '6개씩 묶으면 2묶음과 3묶음이라 12 : 18은 2 : 3이에요.',
    },
    show: [
        { say: '12 : 18은 큰 수라서 한눈에 알기 어려워요. 두 수의 최대공약수로 나누면 간단해져요.', pic: bundles(6), eq: '12 : 18  →  2 : 3' },
        { say: '더 나눌 수 없을 때까지 나눈 비가 가장 간단한 자연수의 비예요. 6 : 9는 아직 나눌 수 있어요.', pic: bundles(2), eq: '12 : 18  →  6 : 9  →  2 : 3' },
        { say: '소수의 비는 먼저 10이나 100을 똑같이 곱해 자연수로 만들어요. 그다음 나누어요.', eq: '0.8 : 1.2  →  8 : 12  →  2 : 3' },
        { say: '분수의 비는 두 분모의 최소공배수를 똑같이 곱해요. 1/2과 1/3에는 6을 곱해요.', pic: pic(330, 104, [phrase(80, 26, '1/2'), text(130, 26, ':', { size: 20 }), phrase(180, 26, '1/3'), text(80, 60, '× 6', { size: 14 }), text(180, 60, '× 6', { size: 14 }), text(80, 88, 3, { size: 20 }), text(130, 88, ':', { size: 20 }), text(180, 88, 2, { size: 20 })]), eq: '1/2 : 1/3  →  3 : 2' },
        { say: '자연수로 만들고, 더 나눌 수 있으면 나눠요. 두 항에 늘 똑같이 하는 것만 기억해요.', eq: '곱해서 자연수로 → 나누어 간단하게' },
    ],
    make: [fromWhole, fromDecimal, fromFraction],
    remember: '소수와 분수는 같은 수를 곱해 자연수로 만들고, 최대공약수로 나누면 가장 간단한 비가 돼요.',
};

// --- 3. 비례식의 성질
const crossPic = ([a, b, c, d], { outer, inner } = {}) => {
    const xs = [46, 118, 212, 284];
    const size = Math.max(...[a, b, c, d].map((n) => String(n).length)) > 3 ? 20 : 24;
    return pic(330, 130, [
        ...[a, b, c, d].map((n, i) => text(xs[i], 66, n, { size, bold: n === '□' })), text(78, 64, ':', { size: 24 }), text(165, 66, '=', { size: 24 }), text(248, 64, ':', { size: 24 }),
        ...(outer ? [curve('M46,48 Q165,-4 284,48', 'none', 'help'), rect(165 - outer.length * 5 - 6, 10, outer.length * 10 + 12, 24, 'white', 'none'), text(165, 22, outer, { size: 14 })] : []),
        ...(inner ? [curve('M118,84 Q165,118 212,84'), rect(165 - inner.length * 5 - 6, 98, inner.length * 10 + 12, 22, 'white', 'none'), text(165, 110, inner, { size: 14 })] : []),
    ]);
};
const checkTrue = (r) => {
    const [[a, b], [k, m]] = [pair(r, 2, 7), r.until(() => [r.int(1, 4), r.int(2, 7)], ([x, y]) => x < y)];
    const [A, B] = [a * k, b * k];
    const right = `${ratio(A, B)} = ${ratio(a * m, b * m)}`;
    const add = r.until(() => r.int(2, 6), (n) => A + n !== a * m && A + n !== b * m);
    const made = [[A, B, A + add, B + add], [A, B, b * m, a * m], [A, B, a * m, b * m + 1]];
    const said = ['같은 수를 더한 비예요. ', '두 항의 순서가 바뀌었어요. ', '한쪽만 조금 달라요. '];
    const write = ([w, x, y, z]) => `${ratio(w, x)} = ${ratio(y, z)}`;
    return {
        q: '옳은 비례식은 어느 것일까요?', choices: r.shuffle([right, ...made.map(write)]), a: right,
        why: Object.fromEntries(made.map((one, i) => [write(one), `${said[i]}외항의 곱은 ${one[0] * one[3]}, 내항의 곱은 ${one[1] * one[2]}이라서 같지 않아요.`])),
        steps: [
            { q: `${right}에서 바깥쪽 두 수, 외항의 곱은 얼마일까요?`, eq: `${A} × ${b * m} = □`, a: A * b * m, pic: crossPic([A, B, a * m, b * m], { outer: '외항' }), why: { [B * a * m]: '안쪽 두 수를 곱했어요. 맨 앞과 맨 뒤의 수를 곱해요.', _: '맨 앞의 수와 맨 뒤의 수를 곱해요.' }, exp: `${A} × ${b * m} = ${A * b * m}이에요.` },
            { q: '안쪽 두 수, 내항의 곱은 얼마일까요?', eq: `${B} × ${a * m} = □`, a: B * a * m, pic: crossPic([A, B, a * m, b * m], { inner: '내항' }), why: { _: '가운데에 있는 두 수를 곱해요.' }, exp: `${B * a * m}이에요. 외항의 곱과 같으니까 옳은 비례식이에요.` },
        ],
        exp: `외항의 곱도 내항의 곱도 ${A * b * m}이에요.`,
    };
};
const findTerm = (r) => {
    const { a, b, k, m } = r.until(() => { const [x, y] = pair(r, 2, 8); return { a: x, b: y, k: r.int(1, 4), m: r.int(2, 8) }; }, (v) => v.k !== v.m && Math.max(v.a, v.b) * Math.max(v.k, v.m) <= 36 && v.a * v.b * v.k * v.m <= 420);
    const terms = [a * k, b * k, a * m, b * m];
    const at = r.int(0, 3);
    const answer = terms[at];
    const mate = terms[3 - at];
    const [one, two] = terms.filter((_, i) => i !== at && i !== 3 - at);
    const shown = terms.map((n, i) => (i === at ? '□' : n));
    const [mine, other] = at === 0 || at === 3 ? ['외항', '내항'] : ['내항', '외항'];
    // What comes out when the difference of the terms is kept
    const beside = [terms[1] + terms[2] - terms[3], terms[0] + terms[3] - terms[2], terms[0] + terms[3] - terms[1], terms[1] + terms[2] - terms[0]][at];
    return {
        q: '비례식에서 □에 알맞은 수를 구하세요.', eq: `${ratio(shown[0], shown[1])} = ${ratio(shown[2], shown[3])}`, a: answer,
        why: {
            ...(beside > 0 && { [beside]: '두 수의 차가 같게 맞추었어요. 비는 차가 아니라 곱셈으로 견주어요.' }),
            [one * two]: `${other}의 곱이에요. 이 수를 ${mate}으로 나누어야 □가 나와요.`,
            _: `외항의 곱과 내항의 곱이 같아요. ${mate} × □가 얼마인지 먼저 구해 보세요.`,
        },
        steps: [
            { q: `□가 없는 쪽, ${other}의 곱은 얼마일까요?`, eq: `${one} × ${two} = □`, a: one * two, pic: crossPic(shown, other === '외항' ? { outer: '외항' } : { inner: '내항' }), why: { [one + two]: '더하지 말고 곱해요.', _: '선으로 이은 두 수를 곱해요.' }, exp: `${one} × ${two} = ${one * two}이에요.` },
            { q: `${mine}의 곱도 ${one * two}이에요. □는 얼마일까요?`, eq: `${mate} × □ = ${one * two}`, a: answer, pic: crossPic(shown, mine === '외항' ? { outer: '외항' } : { inner: '내항' }), why: { _: `${one * two}을 ${mate}으로 나누어요.` }, exp: `${one * two} ÷ ${mate} = ${answer}이에요.` },
        ],
        exp: `${mate} × □ = ${one} × ${two} = ${one * two}이니까 □는 ${answer}이에요.`,
    };
};
const lesson3 = {
    warm: [pickSame],
    explore: {
        say: '비율이 같은 두 비를 =로 이었어요. 바깥쪽과 안쪽을 각각 곱해 보세요.', q: '바깥쪽 두 수의 곱과 안쪽 두 수의 곱은 어떤가요?',
        tap: { label: '두 수 곱하기', n: 2, pic: (k) => crossPic([2, 3, 4, 6], { ...(k > 0 && { outer: '2 × 6 = 12' }), ...(k > 1 && { inner: '3 × 4 = 12' }) }) },
        choices: ['두 곱이 같아요.', '바깥쪽 곱이 커요.', '안쪽 곱이 커요.'], a: '두 곱이 같아요.', why: { _: '위와 아래에 쓰인 두 곱을 견주어 보세요.' }, exp: '두 곱이 모두 12예요.',
    },
    show: [
        { say: '비율이 같은 두 비를 등호로 이은 식을 비례식이라고 해요.', pic: crossPic([2, 3, 4, 6]), eq: '2 : 3 = 4 : 6' },
        { say: '바깥쪽에 있는 2와 6을 외항, 안쪽에 있는 3과 4를 내항이라고 해요.', pic: crossPic([2, 3, 4, 6], { outer: '외항', inner: '내항' }) },
        { say: '비례식에서는 외항의 곱과 내항의 곱이 같아요.', pic: crossPic([2, 3, 4, 6], { outer: '2 × 6 = 12', inner: '3 × 4 = 12' }) },
        { say: '왜 같을까요? 6은 3의 2배, 4는 2의 2배예요. 두 곱 모두 2와 3에 2배를 한 것이에요.', eq: '2 × 6 = 2 × 3 × 2\n3 × 4 = 3 × 2 × 2' },
        { say: '이 성질로 모르는 수를 찾아요. 내항의 곱이 60이니까 5와 □의 곱도 60이에요.', pic: crossPic([5, 4, 15, '□'], { outer: '5 × □ = 60', inner: '4 × 15 = 60' }), eq: '□ = 60 ÷ 5 = 12' },
    ],
    make: [checkTrue, findTerm],
    remember: '비례식에서 외항의 곱과 내항의 곱은 같아요. 이 성질로 모르는 수를 찾아요.',
};

// --- 4. 비례식 활용하기
const pairTable = (heads, [a, b], [c, d]) => pic(320, 108, [[heads[0], a, c], [heads[1], b, d]].flatMap((row, i) => row.flatMap((value, j) => [rect(10 + [0, 120, 210][j], 12 + i * 42, [120, 90, 90][j], 42, j ? 'white' : 'soft'), text(10 + [60, 165, 255][j], 33 + i * 42, value, { size: 15, bold: value === '□' })])));
const STORIES = [
    (r) => { const [a, b] = pair(r, 2, 7); const k = r.int(2, 6); return { heads: ['사과즙(컵)', '탄산수(컵)'], from: [a, b], third: a * k, unit: '컵', q: `사과즙과 탄산수를 ${ratio(a, b)}로 섞어 음료를 만들어요. 사과즙을 ${a * k}컵 넣으면 탄산수는 몇 컵 넣어야 할까요?` }; },
    (r) => { const [a, c] = r.until(() => [r.int(2, 6), r.int(3, 12)], ([x, y]) => x !== y); const one = r.int(5, 12) * 100; return { heads: ['공책(권)', '값(원)'], from: [a, a * one], third: c, unit: '원', q: `똑같은 공책 ${a}권의 값이 ${a * one}원이에요. 이 공책 ${c}권의 값은 얼마일까요?` }; },
    (r) => { const [a, c] = r.until(() => [r.int(2, 6), r.int(3, 15)], ([x, y]) => x !== y); const one = r.int(11, 16); return { heads: ['휘발유(L)', '거리(km)'], from: [a, a * one], third: c, unit: 'km', q: `휘발유 ${a}L로 ${a * one}km를 가는 자동차가 있어요. 휘발유 ${c}L로는 몇 km를 갈 수 있을까요?` }; },
    (r) => { const [a, c] = r.until(() => [r.int(3, 8), r.int(4, 15)], ([x, y]) => x !== y); const one = r.int(12, 25); return { heads: ['시간(분)', '종이(장)'], from: [a, a * one], third: c, unit: '장', q: `인쇄기가 ${a}분 동안 종이를 ${a * one}장 인쇄해요. 같은 빠르기로 ${c}분 동안에는 몇 장을 인쇄할까요?` }; },
];
const storyAsk = (list) => (r) => {
    const { heads, from: [a, b], third: c, unit, q } = r.pick(list)(r);
    const answer = (b * c) / a;
    const right = `${ratio(a, b)} = ${ratio(c, '□')}`;
    const [swapped, mixed] = [`${ratio(a, b)} = ${ratio('□', c)}`, `${ratio(a, c)} = ${ratio('□', b)}`];
    const added = b + c - a;
    return {
        q, a: answer, unit, pic: pairTable(heads, [a, b], [c, '□']),
        why: {
            ...(added > 0 && { [added]: `${Math.abs(c - a)}만큼 ${c > a ? '늘었다고 똑같이 더했' : '줄었다고 똑같이 뺐'}어요. 몇 배가 되었는지로 생각해요.` }),
            [b * c]: `곱하기만 했어요. ${a} × □가 이 수와 같으니까 ${a}으로 나누어요.`,
            [b]: `${a}일 때의 값이에요. ${c}일 때의 값을 구해요.`,
            _: `${right}이라고 식을 세우고 외항의 곱과 내항의 곱을 같게 놓아 보세요.`,
        },
        steps: [
            { q: '알맞은 비례식은 무엇일까요?', choices: r.shuffle([right, swapped, mixed]), a: right, why: { [swapped]: `앞의 비와 뒤의 비에서 순서가 달라요. ${withParticle(heads[0].replace(/\(.*/, ''), '을')} 두 비의 같은 자리에 써요.`, [mixed]: '표의 가로줄과 세로줄이 섞였어요. 한 비에서 무엇과 무엇을 견주는지 보세요.' }, exp: '두 비에서 같은 것을 같은 자리에 써요.' },
            { q: '내항의 곱은 얼마일까요?', eq: `${b} × ${c} = □`, a: b * c, pic: crossPic([a, b, c, '□'], { inner: '내항' }), why: { _: '안쪽에 있는 두 수를 곱해요.' }, exp: `외항의 곱 ${a} × □도 ${b * c}이에요.` },
            { q: '□에 알맞은 수는 얼마일까요?', eq: `${a} × □ = ${b * c}`, a: answer, unit, pic: crossPic([a, b, c, '□'], { outer: '외항' }), why: { _: `${b * c}을 ${a}으로 나누어요.` }, exp: `${b * c} ÷ ${a} = ${answer}이에요.` },
        ],
        exp: `${ratio(a, b)} = ${ratio(c, '□')}에서 ${a} × □ = ${b * c}이니까 답은 ${answer}${unit}이에요.`,
    };
};
const lesson4 = {
    warm: [findTerm],
    explore: {
        say: '공책 2권의 값이 1600원이에요. 2권씩 더 담아 보세요.', q: '공책 6권의 값은 얼마일까요?',
        tap: { label: '2권 더 담기', n: 2, pic: (k) => pic(320, 96, range(k + 1).flatMap((i) => [rect(12 + i * 102, 10, 92, 76, 'white'), text(38 + i * 102, 36, '📘', { size: 26 }), text(76 + i * 102, 36, '📘', { size: 26 }), text(58 + i * 102, 70, '1600원', { size: 14 })])) },
        a: 4800, unit: '원', why: { 1600: '1600원은 2권의 값이에요. 6권은 몇 묶음인지 보세요.', 1604: '4권이 늘었다고 4원을 더하지 않아요. 묶음마다 1600원이에요.', 3200: '두 묶음, 4권의 값이에요. 한 묶음이 더 있어요.', _: '1600원짜리 묶음이 몇 개인지 세어 보세요.' }, exp: '6권은 2권의 3배라 값도 3배예요.',
    },
    show: [
        { say: '공책 2권에 1600원이면 5권은 얼마일까요? 5는 2의 몇 배인지 바로 떠오르지 않아요.', pic: pairTable(['공책(권)', '값(원)'], [2, 1600], [5, '□']) },
        { say: '이럴 때 비례식을 세워요. 두 비에서 모두 공책을 앞에, 값을 뒤에 써요.', pic: pairTable(['공책(권)', '값(원)'], [2, 1600], [5, '□']), eq: '2 : 1600 = 5 : □' },
        { say: '외항의 곱과 내항의 곱이 같아요. 안쪽 두 수를 먼저 곱해요.', pic: crossPic([2, 1600, 5, '□'], { outer: '2 × □', inner: '1600 × 5 = 8000' }), eq: '2 × □ = 8000' },
        { say: '8000을 2로 나누면 4000이에요. 5권의 값은 4000원이에요.', eq: '□ = 8000 ÷ 2 = 4000' },
        { say: '답이 알맞은지 보아요. 한 권이 800원씩이고 5권이면 4000원, 맞아요!', pic: pairTable(['공책(권)', '값(원)'], [2, 1600], [5, 4000]), eq: '800 × 5 = 4000' },
    ],
    make: [storyAsk(STORIES.slice(0, 2)), storyAsk(STORIES.slice(2))],
    types: ['g6-proportion:2', 'g6-proportion:3'],
    remember: '같은 것을 같은 자리에 써서 비례식을 세우고, 외항의 곱과 내항의 곱을 같게 놓아요.',
};

// --- 5. 비례배분
const NAMES = [['민지', '준호'], ['언니', '동생'], ['서아', '하준'], ['지우', '민서']];
// The whole as a + b equal cells. cell: written in each cell
const sharePic = ({ a, b, names, whole, cell }) => {
    const c = 300 / (a + b);
    return pic(340, 118, [
        span(20, 320, 30), text(170, 15, whole, { size: 14 }),
        ...range(a + b).flatMap((i) => [rect(20 + i * c, 46, c, 38, i < a ? 'soft' : 'a'), ...(cell ? [text(20 + (i + 0.5) * c, 66, cell, { size: c < 30 ? 12 : 14 })] : [])]),
        span(20, 20 + a * c, 94, -1), span(20 + a * c, 320, 94, -1),
        text(20 + (a * c) / 2, 107, a * c > 40 ? names[0] : names[0][0], { size: 13 }), text(20 + ((a * 2 + b) * c) / 2, 107, b * c > 40 ? names[1] : names[1][0], { size: 13 }),
    ]);
};
const THINGS = [['구슬', '개', 1], ['색종이', '장', 1], ['딱지', '장', 1], ['용돈', '원', 100]];
const shareOut = (r) => {
    const { a, b, k } = r.until(() => { const [x, y] = pair(r, 1, 6); return { a: x, b: y, k: r.int(3, 12) }; }, (v) => v.k !== v.a + v.b && v.k !== v.a);
    const names = r.pick(NAMES);
    const [thing, unit, by] = r.pick(THINGS);
    const one = k * by;
    const n = a + b;
    const total = n * one;
    const who = r.int(0, 1);
    const [mine, other] = who ? [b, a] : [a, b];
    const answer = mine * one;
    return {
        q: `${thing} ${total}${withParticle(unit, '을')} ${withParticle(names[0], '와')} ${withParticle(names[1], '이')} ${ratio(a, b)}로 나누어 가져요. ${withParticle(names[who], '은')} 몇 ${withParticle(unit, '을')} 가질까요?`,
        a: answer, unit, pic: sharePic({ a, b, names, whole: `${total}${unit}` }),
        why: {
            [other * one]: `${names[1 - who]}의 몫이에요. 비에서 ${names[who]}의 수는 ${mine}이에요.`,
            [one]: `한 칸의 양이에요. ${withParticle(names[who], '은')} ${mine}칸을 가져요.`,
            ...(total % other === 0 && { [(total / other) * mine]: `전체를 ${other}칸으로 나누었어요. 전체는 두 사람의 칸을 더한 ${n}칸이에요.` }),
            ...(total % mine === 0 && { [total / mine]: `전체를 ${mine}으로 나누지 않아요. 두 사람의 칸은 모두 몇 칸인가요?` }),
            [total / 2]: '똑같이 반으로 나누지 않아요. 비에 맞게 나누어요.',
            _: `전체를 ${a}칸과 ${b}칸으로 나누면 모두 몇 칸인지 먼저 구해 보세요.`,
        },
        steps: [
            { q: '전체를 똑같이 몇 칸으로 나누면 될까요?', eq: `${a} + ${b} = □`, a: n, unit: '칸', why: { [a * b]: '곱하지 말고 더해요.', _: '두 사람의 칸을 모두 세어요.' }, exp: `${names[who]}의 몫은 전체의 ${mine}/${n}이에요.` },
            { q: `한 칸은 몇 ${unit}일까요?`, eq: `${total} ÷ ${n} = □`, a: one, unit, why: { _: `${total}을 ${n}칸에 똑같이 나누어요.` }, exp: `한 칸은 ${one}이에요.` },
            { q: `${names[who]}의 몫은 ${mine}칸이에요. 몇 ${unit}일까요?`, eq: `${one} × ${mine} = □`, a: answer, unit, pic: sharePic({ a, b, names, whole: `${total}${unit}`, cell: one }), why: { _: `${one}씩 ${mine}칸이에요.` }, exp: `${one} × ${mine} = ${answer}이에요.` },
        ],
        exp: `전체의 ${mine}/${n}이에요. ${total} × ${mine}/${n} = ${answer}이에요.`,
    };
};
const pickShare = (r) => {
    const { a, b, k } = r.until(() => { const [x, y] = pair(r, 2, 7); return { a: x, b: y, k: r.int(3, 9) }; }, (v) => v.a + v.b !== v.k);
    const [names, n] = [r.pick(NAMES), a + b];
    const total = n * k;
    const f = ([x, y]) => `${total} × ${x}/${y}`;
    return {
        q: `귤 ${total}개를 ${withParticle(names[0], '와')} ${names[1]}의 비가 ${ratio(a, b)}이 되게 나누어요. ${names[0]}의 몫을 구하는 식은 무엇일까요?`, choices: r.shuffle([f([a, n]), f([a, b]), f([b, n]), f([1, a])]), a: f([a, n]),
        why: {
            [f([a, b])]: `${a}/${b}은 두 사람을 견준 비율이에요. 전체는 ${b}칸이 아니라 두 사람의 칸을 더한 수예요.`,
            [f([b, n])]: `${names[1]}의 몫을 구하는 식이에요. 비의 순서를 다시 보세요.`,
            [f([1, a])]: '전체를 몇 칸으로 나누었는지 다시 생각해 보세요.',
        },
        steps: [
            { q: '전체는 똑같은 칸 몇 개로 나누어질까요?', a: n, unit: '칸', pic: sharePic({ a, b, names, whole: `${total}개` }), why: { [b]: `${names[1]}의 칸만 세었어요. 두 사람의 칸을 모두 세어요.`, _: '색이 다른 두 칸을 모두 세어요.' }, exp: `${a} + ${b} = ${n}칸이에요.` },
            { q: `${names[0]}의 몫은 전체의 몇 분의 몇일까요?`, a: `${a}/${n}`, pic: sharePic({ a, b, names, whole: `${total}개` }), why: { ...fracKeys([a, b], `분모는 전체의 칸 수예요. 전체는 ${n}칸이에요.`), _: `전체 ${n}칸 가운데 ${names[0]}의 칸을 세어요.` }, exp: `${n}칸 가운데 ${a}칸이라 ${a}/${n}이에요. 전체에 이 분수를 곱해요.` },
        ],
        exp: `전체 ${n}칸 가운데 ${a}칸이니까 ${total} × ${a}/${n} = ${a * k}이에요.`,
    };
};
const marbles = (k) => pic(330, 128, [
    text(84, 14, '민지', { size: 14, bold: true }), text(236, 14, '준호', { size: 14, bold: true }), rect(24, 28, 120, 60, 'white'), rect(166, 28, 140, 60, 'white'),
    ...range(k).flatMap((g) => [...range(2).map((i) => circle(60 + i * 48, 44 + g * 28, 10, 'mark')), ...range(3).map((i) => circle(196 + i * 40, 44 + g * 28, 10, 'mark'))]),
    ...range(10 - k * 5).map((i) => circle(48 + i * 26, 110, 9, 'white')),
]);
const lesson5 = {
    warm: [{ q: '10의 2/5는 얼마일까요?', eq: '10 × 2/5 = □', a: 4, why: { 2: '10의 1/5이에요. 2/5는 두 칸이에요.', 25: '거꾸로 계산했어요. 10을 5로 나누고 2를 곱해요.', _: '10을 5칸으로 나누면 한 칸이 2예요. 두 칸은 얼마일까요?' }, exp: '10 ÷ 5 × 2 = 4예요.' }],
    explore: {
        say: '구슬 10개를 민지와 준호가 2 : 3으로 나누어 가져요. 한 번에 2개와 3개씩 주세요.', q: '민지는 구슬을 모두 몇 개 가졌나요?',
        tap: { label: '민지 2개, 준호 3개 주기', n: 2, pic: marbles },
        a: 4, unit: '개', why: { 2: '한 번에 받은 수예요. 두 번 받았어요.', 6: '준호가 가진 수예요. 민지의 칸을 세어 보세요.', 5: '똑같이 나눈 것이 아니에요. 민지의 칸을 세어 보세요.', _: '민지의 칸에 있는 구슬을 세어 보세요.' }, exp: '한 번에 5개씩, 두 번 나누어 주었어요.',
    },
    show: [
        { say: '전체를 주어진 비로 나누는 것을 비례배분이라고 해요.', pic: sharePic({ a: 2, b: 3, names: ['민지', '준호'], whole: '10개' }), eq: '10을 2 : 3으로' },
        { say: '민지가 2칸, 준호가 3칸이니까 전체는 5칸이에요.', pic: sharePic({ a: 2, b: 3, names: ['민지', '준호'], whole: '10개' }), eq: '2 + 3 = 5' },
        { say: '민지는 전체 5칸 가운데 2칸, 전체의 2/5예요. 2/3가 아니에요. 분모는 전체의 칸 수예요.', pic: sharePic({ a: 2, b: 3, names: ['민지', '준호'], whole: '10개', cell: 2 }), eq: '10 × 2/5 = 4' },
        { say: '준호는 전체의 3/5이에요.', pic: sharePic({ a: 2, b: 3, names: ['민지', '준호'], whole: '10개', cell: 2 }), eq: '10 × 3/5 = 6' },
        { say: '두 사람의 몫을 더해 처음 수가 되는지 꼭 확인해요.', eq: '4 + 6 = 10' },
    ],
    make: [shareOut, pickShare],
    types: ['g6-share-out:1', 'g6-share-out:3'],
    remember: '비의 두 수를 더하면 전체 칸 수예요. 내 칸 수를 분자, 전체 칸 수를 분모로 하여 곱해요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
