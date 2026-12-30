import { divisors, gcd, grid, lcm, line, numberLine, pic, range, rect, sharePic, text, things, curve, withParticle } from '../kit.js';
import { listPic } from './pics1.js';

const SWEETS = [['사탕', '🍬'], ['딸기', '🍓'], ['쿠키', '🍪'], ['구슬', '🔵'], ['젤리', '🍡']];
const joined = (list) => list.join(', ');
const pairsOf = (n) => divisors(n).filter((a) => a * a <= n).map((a) => [a, n / a]);
const multiples = (n, count) => range(count, 1).map((i) => n * i);

// --- 1. 약수
const COMPOSITES = [12, 15, 16, 18, 20, 21, 24, 27, 28, 30, 32, 36, 40, 42, 45];
// Rectangles made of n squares, one for each pair
const rectanglesPic = (n, cell = 13) => {
    const pairs = pairsOf(n);
    let y = 6;
    const items = pairs.flatMap(([a, b]) => {
        const drawn = [grid(12, y, cell, a, b), text(12 + b * cell + 12, y + (a * cell) / 2 + 1, `${a} × ${b}`, { anchor: 'start', size: 14 })];
        y += Math.max(20, a * cell + 9);
        return drawn;
    });
    return pic(Math.max(250, n * cell + 80), y, items);
};
// The divisors in a row, the partners tied by an arc
const arcsPic = (list, hidden, { arcs = true } = {}) => {
    const step = Math.min(44, 310 / list.length);
    const at = (i) => 165 + (i - (list.length - 1) / 2) * step;
    const half = Math.floor(list.length / 2);
    const top = arcs ? 16 + half * 11 : 8;
    return pic(330, top + 36, [
        arcs ? range(half).map((i) => curve(`M${at(i)},${top} C${at(i)},${top - (half - i) * 13} ${at(list.length - 1 - i)},${top - (half - i) * 13} ${at(list.length - 1 - i)},${top}`)) : [],
        list.map((n, i) => [rect(at(i) - step / 2 + 2, top + 2, step - 4, 28, n === hidden ? 'a' : 'white'), text(at(i), top + 17, n === hidden ? '?' : n, { size: 15, bold: n === hidden })]),
    ]);
};
const lostDivisor = (r) => {
    const n = r.pick(COMPOSITES.filter((one) => divisors(one).length >= 6));
    const list = divisors(n);
    const lost = r.pick(list.slice(1, -1).filter((d) => d * d !== n));
    const partner = n / lost;
    const alone = list.find((d) => d * d === n); // 36 = 6 × 6: this one has no partner either
    return {
        q: `${n}의 약수를 작은 수부터 모두 썼어요. ?에 들어갈 수는 무엇일까요?`, pic: arcsPic(list, lost, { arcs: false }), a: lost,
        why: {
            [n]: `${n}은 이미 맨 끝에 있어요. 곱해서 ${n}이 되는 짝이 없는 수를 찾아보세요.`,
            1: '1은 이미 맨 앞에 있어요.',
            [partner]: `${partner}은 이미 쓰여 있어요. ${partner}의 짝을 찾아보세요.`,
            _: `${withParticle('약수', '를')} 두 개씩 곱해 ${n}이 되게 짝지어 보세요. 짝이 없는 수가 있어요.${alone ? ` ${alone}은 자기 자신과 짝이에요.` : ''}`,
        },
        steps: [
            { q: `맨 앞의 1은 어떤 수와 짝일까요? 곱해서 ${n}이 되어야 해요.`, eq: `1 × □ = ${n}`, a: n, why: { _: `1에 무엇을 곱하면 ${n}일까요?` }, exp: `1 × ${n} = ${n}이에요. 맨 앞과 맨 뒤가 짝이에요.` },
            { q: `곱해서 ${n}이 되는 짝을 모두 이었어요. ?와 짝인 수는 무엇일까요?`, a: partner, pic: arcsPic(list, lost), why: { _: '? 위의 선을 따라가 보세요.' }, exp: `?는 ${partner}과 짝이에요.` },
            { q: `${partner}과 곱해서 ${n}이 되는 수는 무엇일까요?`, eq: `${partner} × □ = ${n}`, a: lost, why: { _: `${n} ÷ ${partner}을 계산해 보세요.` }, exp: `${partner} × ${lost} = ${n}이에요.` },
        ],
        exp: `${partner} × ${lost} = ${n}이니까 ${lost}도 ${n}의 약수예요.`,
    };
};
const allDivisors = (r) => {
    const n = r.pick(COMPOSITES.filter((one) => one <= 32));
    const right = divisors(n);
    const wrong = r.pickN(range(n - 2, 2).filter((k) => n % k && k < 22), 3);
    const pairs = pairsOf(n);
    return {
        q: `${n}의 약수를 모두 고르세요.`, input: 'pick', choices: [...right, ...wrong].sort((a, b) => a - b), a: right,
        why: (said) => {
            const picked = said.split(',').map(Number);
            const bad = picked.find((k) => n % k);
            if (bad) return `${n} ÷ ${bad}은 나누어떨어지지 않아요. 나머지가 있으면 약수가 아니에요.`;
            if (!picked.includes(1)) return `1로 나누어도 나누어떨어져요. 1도 ${n}의 약수예요.`;
            if (!picked.includes(n)) return `${n}을 ${n}으로 나누면 1이에요. 자기 자신도 약수예요.`;
            return `고른 수는 모두 맞아요. 곱해서 ${n}이 되는 짝이 빠진 것이 있어요.`;
        },
        steps: [
            { q: `1과 짝이 되는 ${n}의 약수는 무엇일까요?`, eq: `1 × □ = ${n}`, a: n, why: { _: `1과 곱해 ${n}이 되는 수예요.` }, exp: `1과 ${n}은 늘 약수예요.` },
            ...pairs.slice(1, 3).map(([a, b]) => ({ q: `${a}으로 나누면 나누어떨어져요. ${a}의 짝은 무엇일까요?`, eq: `${a} × □ = ${n}`, a: b, why: { _: `${n} ÷ ${a}을 계산해 보세요.` }, exp: `${a}과 ${b}은 ${n}의 약수예요.` })),
            ...(pairs.length > 3 || pairs.length < 3
                ? [{ q: `곱해서 ${n}이 되는 두 수를 모두 찾으면 약수는 몇 개일까요?`, a: right.length, unit: '개', pic: pic(330, 44, [text(165, 22, pairs.map(([a, b]) => `${a} × ${b}`).join(',  '), { size: 15 })]), why: { [pairs.length]: '짝의 수를 세었어요. 짝 하나에 수가 두 개예요.', [pairs.length * 2]: '같은 수끼리 곱한 것은 한 번만 세어요.', _: '식에 나온 서로 다른 수를 세어 보세요.' }, exp: `${n}의 약수는 ${joined(right)}이에요.` }]
                : []),
        ],
        exp: `${pairs.map(([a, b]) => `${a} × ${b}`).join(', ')}이니까 약수는 ${joined(right)}이에요.`,
    };
};
const lesson1 = {
    warm: [{ q: '28 ÷ 6을 계산하면 나머지는 얼마일까요?', eq: '28 ÷ 6 → 몫 4, 나머지 □', a: 4, why: { 0: '6 × 4는 24예요. 28과 견주어 보세요.', _: '28에서 6 × 4를 빼 보세요.' }, exp: '6 × 4 = 24이고 28 - 24 = 4예요. 나머지가 있으니 나누어떨어지지 않아요.' }],
    explore: {
        say: '사탕 12개를 똑같이 나눠요. 막대를 밀어 사람 수를 바꿔 보세요.', q: '사탕이 남는 것은 몇 명에게 나눌 때일까요?',
        slide: { min: 2, max: 6, start: 2, label: (v) => `${v}명에게 똑같이 나눠 줘요`, pic: (v) => sharePic({ total: 12, k: v, given: Math.floor(12 / v) }) }, a: 5,
        why: { _: '위에 사탕이 남아 있는지 보세요. 하나도 안 남으면 다른 수로 밀어 보세요.' }, exp: '12 ÷ 5는 2개씩 주고 2개가 남아요. 2, 3, 4, 6명일 때는 남지 않아요.',
    },
    show: [
        { say: '12를 2, 3, 4, 6으로 나누면 남는 것이 없어요. 나누어떨어진다고 해요.', pic: sharePic({ total: 12, k: 4, given: 3 }), eq: '12 ÷ 4 = 3' },
        { say: '12를 나누어떨어지게 하는 수를 12의 약수라고 해요. 5는 약수가 아니에요.', eq: '12의 약수: 1, 2, 3, 4, 6, 12' },
        { say: '1로 나누어도, 자기 자신으로 나누어도 나누어떨어져요. 그래서 1과 12도 약수예요.', eq: '12 ÷ 1 = 12   12 ÷ 12 = 1' },
        { say: '네모 12칸으로 직사각형을 만들면 약수가 둘씩 짝으로 보여요.', pic: rectanglesPic(12), eq: '1 × 12   2 × 6   3 × 4' },
        { say: '곱해서 12가 되는 짝을 1부터 차례로 찾으면 빠뜨리지 않아요.', pic: arcsPic(divisors(12)) },
    ],
    make: [lostDivisor, allDivisors],
    types: ['g5-divisors:1'],
    remember: '약수는 어떤 수를 나누어떨어지게 하는 수예요. 곱해서 그 수가 되는 짝으로 찾아요.',
};

// --- 2. 배수
const jumpPic = (step, made, { to = step * 6, hidden } = {}) => {
    const axis = numberLine(20, 58, 290, 0, to, [[0, '0'], ...multiples(step, to / step).map((v, i) => (i < made ? [v, v === hidden ? '?' : v] : [v]))], 14);
    return pic(330, 88, [axis.items, range(made).map((i) => {
        const [a, b] = [axis.at(i * step), axis.at((i + 1) * step)];
        return curve(`M${a},52 Q${(a + b) / 2},12 ${b},52`);
    }), text(axis.at(made * step), 28, '🐸', { size: 20 })]);
};
const nthMultiple = (r) => {
    const [n, k] = [r.int(3, 15), r.int(4, 9)];
    return {
        q: `${n}의 배수를 작은 수부터 차례로 쓸 때 ${k}번째 수는 얼마일까요?`, eq: `${joined(multiples(n, 3))}, …`, a: n * k,
        why: {
            [n * 3 + k]: `${n}씩 커져요. 1씩 커지는 것이 아니에요.`,
            [n * (k - 1)]: `첫 번째 배수는 ${n}이에요. 거기서부터 다시 세어 보세요.`,
            [n * (k + 1)]: `한 번 더 갔어요. 첫 번째는 ${n} × 1이에요.`,
            [n + k]: `더하지 않아요. ${n}을 ${k}번 더한 수를 찾아요.`,
            _: `첫 번째는 ${n} × 1, 두 번째는 ${n} × 2예요. ${k}번째는 무엇을 곱할까요?`,
        },
        steps: [
            { q: `세 번째 배수 ${n * 3}은 ${n}에 무엇을 곱한 수일까요?`, eq: `${n} × □ = ${n * 3}`, a: 3, why: { _: '첫 번째는 1, 두 번째는 2를 곱했어요.' }, exp: '세 번째는 3을 곱해요. 몇 번째인지가 곱하는 수예요.' },
            { q: `${k}번째 배수는 ${n}에 무엇을 곱한 수일까요?`, a: k, why: { _: '몇 번째인지가 곱하는 수예요.' }, exp: `${k}번째는 ${n} × ${k}이에요.` },
            { q: '곱을 구해 보세요.', eq: `${n} × ${k} = □`, a: n * k, why: { _: `${n}을 ${k}번 더한 수예요.` }, exp: `${n} × ${k} = ${n * k}이에요.` },
        ],
        exp: `${n} × ${k} = ${n * k}이에요.`,
    };
};
const whichMultiple = (r) => {
    const n = r.int(3, 9);
    const right = r.pickN(range(12, 3), 3).map((k) => n * k);
    const wrong = r.until(() => r.pickN(range(12, 3), 3).map((k) => n * k + r.int(1, n - 1)), (list) => new Set(list).size === 3);
    const choices = [...right, ...wrong].sort((a, b) => a - b);
    const sample = wrong[0];
    return {
        q: `${n}의 배수를 모두 고르세요.`, input: 'pick', choices, a: right.sort((a, b) => a - b),
        why: (said) => {
            const bad = said.split(',').map(Number).find((v) => v % n);
            return bad ? `${bad} ÷ ${n}은 나누어떨어지지 않아요. 나머지가 있으면 ${n}의 배수가 아니에요.` : `고른 수는 맞아요. ${n}으로 나누어떨어지는 수가 더 있어요.`;
        },
        steps: [
            { q: `${n}의 배수를 ${n}으로 나누면 나머지는 얼마일까요?`, a: 0, why: { _: `${n} × 5를 ${n}으로 나누어 보세요. 남는 것이 있나요?` }, exp: `${n}의 배수는 ${n}으로 나누어떨어져요.` },
            { q: `${sample}을 ${n}으로 나눈 나머지는 얼마일까요?`, a: sample % n, why: { _: `${n} × ${Math.floor(sample / n)} = ${n * Math.floor(sample / n)}이에요. ${sample}과의 차를 보세요.` }, exp: `나머지가 ${sample % n}이니 ${sample}은 ${n}의 배수가 아니에요.` },
            { q: `${right[0]}은 ${n}의 몇 배일까요?`, eq: `${n} × □ = ${right[0]}`, a: right[0] / n, unit: '배', why: { _: `${right[0]} ÷ ${n}을 계산해 보세요.` }, exp: `나누어떨어지니까 ${right[0]}은 ${n}의 배수예요. 다른 수도 이렇게 나누어 보면 돼요.` },
        ],
        exp: `${right.map((v) => `${n} × ${v / n} = ${v}`).join(', ')}이에요.`,
    };
};
const lesson2 = {
    warm: [lostDivisor],
    explore: {
        say: '개구리가 4칸씩 뛰어요. 단추를 눌러 뛰게 해 보세요.', q: '개구리가 5번 뛰면 어떤 수에 도착할까요?',
        tap: { label: '4칸 뛰기', n: 5, pic: (k) => jumpPic(4, k, { hidden: 20 }) }, a: 20,
        why: { 9: '4와 5를 더했어요. 4칸씩 5번 뛰었어요.', 5: '5는 뛴 횟수예요. 도착한 수를 찾아요.', 16: '4번 뛴 곳이에요. 한 번 더 뛰어요.', _: '4, 8, 12처럼 4씩 뛰어 세어 보세요.' }, exp: '4 × 5 = 20이에요.',
    },
    show: [
        { say: '4를 1배, 2배, 3배 한 수를 4의 배수라고 해요.', pic: jumpPic(4, 3), eq: '4 × 1 = 4   4 × 2 = 8   4 × 3 = 12' },
        { say: '가장 작은 4의 배수는 4예요. 4를 1배 한 수니까요.', pic: jumpPic(4, 1), eq: '4, 8, 12, 16, 20, …' },
        { say: '계속 뛸 수 있으니 배수는 끝이 없어요. 약수는 끝이 있는데 배수는 달라요.', pic: jumpPic(4, 6), eq: '4의 배수는 셀 수 없이 많아요' },
        { say: '52가 4의 배수인지 궁금하면 4로 나눠 보세요. 나누어떨어지면 배수예요.', eq: '52 ÷ 4 = 13 → 4의 배수' },
        { say: '54는 4로 나누면 2가 남아요. 그래서 4의 배수가 아니에요.', eq: '54 ÷ 4 → 몫 13, 나머지 2' },
    ],
    make: [nthMultiple, whichMultiple],
    types: ['g5-multiple-table:1'],
    remember: '어떤 수를 1배, 2배, 3배 한 수가 배수예요. 그 수로 나누어떨어지면 배수예요.',
};

// --- 3. 약수와 배수의 관계
const boxPic = (a, b) => {
    const c = Math.min(26, 260 / b, 170 / a);
    return pic(330, a * c + 34, [grid(24, 24, c, a, b), text(24 + (b * c) / 2, 11, b, { size: 15 }), text(11, 24 + (a * c) / 2, a, { size: 15 })]);
};
const PAIRS = [[3, 7], [3, 8], [4, 5], [4, 7], [4, 9], [5, 6], [5, 7], [5, 8], [6, 7], [5, 9], [7, 8], [7, 9], [8, 9], [6, 8], [3, 5]];
const tellRelation = (r) => {
    const [a, b] = r.shuffle(r.pick(PAIRS));
    const c = a * b;
    const right = [`${c}은 ${a}의 배수예요`, `${b}은 ${c}의 약수예요`];
    const wrong = [`${a}은 ${c}의 배수예요`, `${c}은 ${b}의 약수예요`];
    return {
        q: `${a} × ${b} = ${c}을 보고 바르게 말한 것을 모두 고르세요.`, input: 'pick', choices: r.shuffle([...right, ...wrong]), a: right, pic: boxPic(Math.min(a, b), Math.max(a, b)),
        // The spoken sentences may already have other particles, so look only at the numbers
        why: (said) => (said.split(',').some((one) => { const [x, y] = one.match(/\d+/g).map(Number); return one.includes('배수') ? x < y : x > y; }) ? '방향이 거꾸로예요. 곱해서 나온 큰 수가 배수이고, 곱한 두 수가 약수예요.' : '고른 것은 맞아요. 하나가 더 있어요. 다른 수도 살펴보세요.'),
        steps: [
            { q: `${c}을 ${a}으로 나누면 얼마일까요?`, eq: `${c} ÷ ${a} = □`, a: b, why: { _: '곱셈식을 거꾸로 읽어 보세요.' }, exp: `나누어떨어지니까 ${a}은 ${c}의 약수예요.` },
            { q: `${c}은 ${a}의 몇 배일까요?`, a: b, unit: '배', why: { _: `${a} × □ = ${c}이에요.` }, exp: `${a}을 ${b}배 한 수니까 ${c}은 ${a}의 배수예요.` },
            { q: `${b}과 ${c} 가운데 배수라고 부를 수 있는 쪽은 무엇일까요?`, choices: [b, c], a: c, why: { _: '몇 배 해서 커진 수를 찾아요.' }, exp: `${c}은 ${b}의 배수, ${b}은 ${c}의 약수예요.` },
        ],
        exp: `${a}과 ${b}은 ${c}의 약수이고, ${c}은 ${a}과 ${b}의 배수예요.`,
    };
};
const findPair = (r) => {
    const make = () => { const [a, k] = [r.int(4, 12), r.int(3, 8)]; return [a, a * k]; };
    const [a, c] = make();
    const wrong = r.until(() => range(3).map(() => { const [x, y] = make(); return [x, y + r.int(1, x - 1)]; }), (list) => new Set(list.map(([x]) => x).concat(a)).size === 4);
    const name = ([x, y]) => `(${x}, ${y})`;
    const [bad] = wrong;
    return {
        q: '두 수가 약수와 배수의 관계인 것은 무엇일까요?', choices: r.shuffle([[a, c], ...wrong].map(name)), a: name([a, c]),
        why: Object.fromEntries(wrong.map(([x, y]) => [name([x, y]), `${y} ÷ ${x}을 해 보면 나머지가 ${y % x}이에요. 나누어떨어지는 짝을 찾아요.`])),
        steps: [
            { q: `${name(bad)}에서 큰 수를 작은 수로 나누면 나머지는 얼마일까요?`, a: bad[1] % bad[0], why: { _: `${bad[0]} × ${Math.floor(bad[1] / bad[0])} = ${bad[0] * Math.floor(bad[1] / bad[0])}과 ${bad[1]}의 차를 구해요.` }, exp: '나머지가 있으니 약수와 배수의 관계가 아니에요.' },
            { q: `${name([a, c])}에서 큰 수를 작은 수로 나누면 나머지는 얼마일까요?`, a: 0, why: { _: `${a} × ${c / a}을 계산해 보세요.` }, exp: `${c} ÷ ${a} = ${c / a}이에요. 나누어떨어져요.` },
        ],
        exp: `${a} × ${c / a} = ${c}이니까 ${a}은 ${c}의 약수, ${c}은 ${a}의 배수예요.`,
    };
};
const lesson3 = {
    warm: [nthMultiple],
    explore: {
        say: '네모 24칸으로 만든 직사각형이에요. 세로는 3칸이에요.', q: '가로는 몇 칸일까요?', pic: pic(330, 112, [grid(24, 24, 26, 3, 8), text(128, 11, '?', { size: 16, bold: true }), text(11, 63, '3', { size: 15 })]), a: 8, unit: '칸',
        why: { 24: '24칸은 전체예요. 한 줄의 칸 수를 세어 보세요.', 3: '3은 세로의 칸 수예요. 가로를 세어 보세요.', 21: '빼지 않아요. 24를 3줄로 나누어요.', _: '24 ÷ 3을 계산해 보세요.' }, exp: '3 × 8 = 24예요.',
    },
    show: [
        { say: '3과 8을 곱하면 24예요. 이 식 하나에 약수와 배수가 모두 들어 있어요.', pic: boxPic(3, 8), eq: '3 × 8 = 24' },
        { say: '24는 3으로도 8로도 나누어떨어져요. 3과 8은 24의 약수예요.', pic: boxPic(3, 8), eq: '24 ÷ 3 = 8   24 ÷ 8 = 3' },
        { say: '24는 3을 8배, 8을 3배 한 수예요. 24는 3과 8의 배수예요.', pic: jumpPic(8, 3, { to: 32 }), eq: '8 × 3 = 24' },
        { say: '24를 나누어떨어지게 하는 3이 약수, 3을 몇 배 한 24가 배수예요. 방향을 살펴보세요.', pic: pic(330, 100, [
            rect(30, 34, 60, 34, 'a'), text(60, 52, '3', { size: 18 }), rect(240, 34, 60, 34, 'b'), text(270, 52, '24', { size: 18 }),
            line(96, 42, 234, 42), line(234, 42, 226, 37), line(234, 42, 226, 47), text(165, 24, '24는 3의 배수', { size: 14 }),
            line(96, 60, 234, 60), line(96, 60, 104, 55), line(96, 60, 104, 65), text(165, 80, '3은 24의 약수', { size: 14 }),
        ]) },
        { say: '두 수가 약수와 배수의 관계인지 알려면 큰 수를 작은 수로 나누어 보세요.', eq: '42 ÷ 6 = 7 → 6은 42의 약수' },
    ],
    make: [tellRelation, findPair],
    types: ['g5-divisors:2'],
    remember: '3 × 8 = 24에서 3과 8은 24의 약수, 24는 3과 8의 배수예요.',
};

// --- 4. 공약수와 최대공약수
// Ribbons cut into pieces of v. The rest that is too short is another colour.
const cutPic = (lengths, v) => {
    const unit = 290 / Math.max(...lengths);
    return pic(330, lengths.length * 62 + 4, lengths.flatMap((length, i) => {
        const y = 26 + i * 62;
        const pieces = Math.floor(length / v);
        const rest = length - pieces * v;
        return [
            text(20, y - 12, `${length}cm`, { size: 14, anchor: 'start' }),
            range(pieces).map((k) => rect(20 + k * v * unit, y, v * unit, 28, 'soft')),
            rest ? [rect(20 + pieces * v * unit, y, rest * unit, 28, 'c'), text(20 + (pieces * v + rest / 2) * unit, y + 15, '남음', { size: 12 })] : [],
        ];
    }));
};
const GCD_PAIRS = [[12, 18], [12, 20], [16, 24], [18, 24], [18, 27], [20, 30], [24, 36], [15, 20], [28, 42], [12, 30], [24, 30], [20, 32], [30, 45], [16, 28], [18, 30], [24, 40], [27, 36], [32, 40], [30, 42]];
const commonOf = (a, b) => divisors(gcd(a, b));
const divisorLists = (a, b, isMarked = true) => listPic([[`${a}의 약수`, divisors(a), isMarked ? commonOf(a, b) : []], [`${b}의 약수`, divisors(b), isMarked ? commonOf(a, b) : []]]);
const allCommon = (r) => {
    const [a, b] = r.shuffle(r.pick(GCD_PAIRS));
    const right = commonOf(a, b);
    const wrong = r.shuffle([...new Set([...divisors(a), ...divisors(b)])].filter((d) => !right.includes(d))).slice(0, 4);
    return {
        q: `${a}과 ${b}의 공약수를 모두 고르세요.`, input: 'pick', choices: [...right, ...wrong].sort((x, y) => x - y), a: right, pic: divisorLists(a, b, false),
        why: (said) => {
            const picked = said.split(',').map(Number);
            const bad = picked.find((d) => a % d || b % d);
            if (bad) return `${bad}은 ${a % bad ? a : b}의 약수가 아니에요. 두 줄에 모두 있는 수만 골라요.`;
            return picked.includes(1) ? '고른 수는 맞아요. 두 줄에 모두 있는 수가 더 있어요.' : '1은 모든 수의 약수예요. 두 줄에 모두 있어요.';
        },
        steps: [
            { q: '두 줄의 맨 앞에 똑같이 있는 가장 작은 공약수는 무엇일까요?', a: 1, why: { _: '두 줄의 맨 앞 수를 보세요.' }, exp: '1은 언제나 공약수예요.' },
            { q: `두 줄에 모두 있는 수에 표시했어요. 공약수는 몇 개일까요?`, a: right.length, unit: '개', pic: divisorLists(a, b), why: { [right.length * 2]: '같은 수를 두 번 세었어요. 한 줄에서만 세어요.', _: '한 줄에서 칸으로 둘러싼 수만 세어 보세요.' }, exp: `공약수는 ${joined(right)}이에요.` },
        ],
        exp: `두 수의 약수에 모두 있는 수는 ${joined(right)}이에요.`,
    };
};
const greatest = (r) => {
    const [a, b] = r.shuffle(r.pick(GCD_PAIRS));
    const g = gcd(a, b);
    const right = commonOf(a, b);
    return {
        q: `${a}과 ${b}의 최대공약수는 얼마일까요?`, a: g,
        why: {
            ...Object.fromEntries(right.slice(0, -1).map((d) => [d, `${d}도 공약수예요. 하지만 더 큰 공약수가 있어요.`])),
            [lcm(a, b)]: '배수를 찾았어요. 최대공약수는 두 수를 나누어떨어지게 하는 수예요.',
            [Math.abs(a - b) === g ? 0 : Math.abs(a - b)]: '두 수의 차가 아니에요. 두 수를 모두 나누어떨어지게 하는 수를 찾아요.',
            [Math.min(a, b)]: `${Math.min(a, b)}으로 ${Math.max(a, b)}을 나누면 나머지가 있어요.`,
            _: `두 수를 모두 나누어떨어지게 하는 가장 큰 수를 찾아요. ${Math.min(a, b)}의 약수를 큰 수부터 넣어 보세요.`,
        },
        steps: [
            { q: `${Math.min(a, b)}의 약수를 모두 찾으면 몇 개일까요?`, a: divisors(Math.min(a, b)).length, unit: '개', why: { _: `곱해서 ${Math.min(a, b)}이 되는 짝을 1부터 찾아보세요.` }, exp: `${Math.min(a, b)}의 약수는 ${joined(divisors(Math.min(a, b)))}이에요.` },
            { q: '두 수의 약수를 모두 썼어요. 공약수가 아닌 것은 무엇일까요?', choices: r.shuffle([right.at(-1), right.at(-2), Math.min(a, b)]), a: Math.min(a, b), pic: divisorLists(a, b, false), why: { _: '이 수는 두 줄에 모두 있어요. 한 줄에만 있는 수를 찾아요.' }, exp: `${Math.min(a, b)}은 ${Math.max(a, b)}의 약수가 아니에요.` },
            { q: '표시한 공약수 가운데 가장 큰 수는 무엇일까요?', a: g, pic: divisorLists(a, b), why: { _: '칸으로 둘러싼 수 가운데 맨 뒤의 수를 보세요.' }, exp: `최대공약수는 ${g}이에요.` },
        ],
        exp: `공약수 ${joined(right)} 가운데 가장 큰 수는 ${g}이에요.`,
    };
};
const lesson4 = {
    warm: [allDivisors],
    explore: {
        say: '두 리본을 똑같은 길이로 잘라요. 막대를 밀어 한 도막의 길이를 바꿔 보세요.', q: '두 리본이 모두 남지 않는 가장 긴 한 도막은 몇 cm일까요?',
        slide: { min: 1, max: 9, start: 1, label: (v) => `한 도막을 ${v}cm로 자르기`, pic: (v) => cutPic([12, 18], v) }, a: 6,
        why: { 9: '9cm로 자르면 12cm 리본이 3cm 남아요. 두 리본을 모두 보세요.', 4: '4cm로 자르면 18cm 리본이 2cm 남아요.', 1: '1cm도 남지 않아요. 하지만 더 길게 자를 수 있어요.', 2: '2cm도 남지 않아요. 더 긴 것도 찾아보세요.', 3: '3cm도 남지 않아요. 더 긴 것도 찾아보세요.', _: '“남음”이 한 군데라도 있으면 안 돼요.' },
        exp: '6cm로 자르면 12cm는 2도막, 18cm는 3도막이 되고 남지 않아요.',
    },
    show: [
        { say: '12와 18의 약수를 모두 써요.', pic: divisorLists(12, 18, false) },
        { say: '두 줄에 모두 있는 수가 있어요. 1, 2, 3, 6이에요. 공통된 약수라서 공약수라고 해요.', pic: divisorLists(12, 18), eq: '공약수: 1, 2, 3, 6' },
        { say: '공약수 가운데 가장 큰 수를 최대공약수라고 해요. 리본의 답이 바로 이 수예요.', pic: cutPic([12, 18], 6), eq: '최대공약수: 6' },
        { say: '공약수 1, 2, 3, 6은 모두 최대공약수 6의 약수예요. 6만 알면 공약수를 다 알 수 있어요.', pic: listPic([['공약수', [1, 2, 3, 6]], ['6의 약수', [1, 2, 3, 6]]]) },
        { say: '빨리 찾으려면 작은 수의 약수를 큰 것부터 보며 다른 수도 나누어떨어지는지 살펴요.', eq: '18 ÷ 12 (×)   18 ÷ 6 = 3 (○)' },
    ],
    make: [allCommon, greatest],
    remember: '두 수의 공통된 약수가 공약수, 그 가운데 가장 큰 수가 최대공약수예요.',
};

// --- 5. 공배수와 최소공배수
const LCM_PAIRS = [[4, 6], [6, 8], [6, 9], [3, 4], [4, 10], [8, 12], [9, 12], [10, 15], [6, 10], [3, 5], [4, 5], [12, 18], [5, 6], [8, 10], [4, 7], [2, 9], [12, 16], [15, 20]];
// Both rows stop at the same number, so what stands in one row only is not a common multiple
const multipleLists = (a, b, isMarked = true) => {
    const l = lcm(a, b);
    const last = Math.max(l, Math.min(l * 2, Math.min(a, b) * 10));
    return listPic([a, b].map((n) => {
        const list = multiples(n, Math.floor(last / n));
        return [`${n}의 배수`, list, isMarked ? list.filter((v) => v % l === 0) : []];
    }));
};
const twoJumps = (a, b, made, icons = ['🐸', '🐰']) => {
    const to = lcm(a, b);
    return pic(330, 148, [a, b].flatMap((n, row) => {
        const y = 46 + row * 72;
        const count = Math.min(made, to / n);
        const axis = numberLine(20, y, 290, 0, to, [[0, '0'], ...multiples(n, to / n).map((v, i) => (i < count ? [v, v] : [v]))], 13);
        return [axis.items, range(count).map((i) => curve(`M${axis.at(i * n)},${y - 5} Q${axis.at((i + 0.5) * n)},${y - 34} ${axis.at((i + 1) * n)},${y - 5}`)), text(axis.at(count * n), y - 24, icons[row], { size: 18 })];
    }));
};
const allCommonMultiples = (r) => {
    const [a, b] = r.shuffle(r.pick(LCM_PAIRS.filter(([x, y]) => lcm(x, y) <= 30)));
    const l = lcm(a, b);
    const right = [l, l * 2, l * 3];
    const wrong = r.until(() => [a * r.int(2, Math.floor((l * 3) / a)), b * r.int(2, Math.floor((l * 3) / b)), a * r.int(2, Math.floor((l * 3) / a))], (list) => new Set(list).size === 3 && list.every((v) => v % l));
    return {
        q: `${a}과 ${b}의 공배수를 모두 고르세요.`, input: 'pick', choices: [...right, ...wrong].sort((x, y) => x - y), a: right,
        why: (said) => {
            const bad = said.split(',').map(Number).find((v) => v % l);
            return bad ? `${bad}은 ${bad % a ? a : b}으로 나누어떨어지지 않아요. 두 수의 배수에 모두 있어야 해요.` : `고른 수는 맞아요. ${a}으로도 ${b}으로도 나누어떨어지는 수가 더 있어요.`;
        },
        steps: [
            { q: `${a}의 배수이면서 ${b}의 배수인 가장 작은 수는 무엇일까요?`, a: l, pic: multipleLists(a, b, false), why: { [a * b]: '이 수도 공배수예요. 두 줄에서 더 작은 수를 찾아보세요.', 1: '1은 약수예요. 두 줄에 모두 있는 배수를 찾아요.', _: '두 줄에 모두 있는 수를 앞에서부터 찾아보세요.' }, exp: `가장 작은 공배수는 ${l}이에요.` },
            { q: `공배수는 ${l}의 배수와 같아요. ${l}의 2배는 얼마일까요?`, eq: `${l} × 2 = □`, a: l * 2, why: { _: `${l}을 두 번 더해요.` }, exp: `${l * 2}도 공배수예요. 다음은 ${l * 3}이에요.` },
        ],
        exp: `최소공배수가 ${l}이니까 공배수는 ${joined(right)}, …이에요.`,
    };
};
const least = (r) => {
    const [a, b] = r.shuffle(r.pick(LCM_PAIRS));
    const [small, big] = [Math.min(a, b), Math.max(a, b)];
    const l = lcm(a, b);
    return {
        q: `${a}과 ${b}의 최소공배수는 얼마일까요?`, a: l,
        why: {
            [l * 2]: `${l * 2}도 공배수예요. 하지만 더 작은 공배수가 있어요.`,
            ...(a * b === l ? {} : { [a * b]: '두 수를 곱하면 공배수가 돼요. 하지만 더 작은 공배수가 있는지 살펴보세요.' }),
            [gcd(a, b)]: '약수를 찾았어요. 두 수의 배수를 나란히 써 보세요.',
            [big]: `${big}은 ${small}의 배수가 아니에요.`,
            [a + b]: '더하지 않아요. 두 수의 배수를 나란히 써 보세요.',
            _: `${big}의 배수를 차례로 쓰면서 ${small}으로 나누어떨어지는지 보세요.`,
        },
        steps: [
            { q: `${big}의 배수를 차례로 봐요. 두 번째 배수는 얼마일까요?`, eq: `${big} × 2 = □`, a: big * 2, why: { _: `${big}을 두 번 더해요.` }, exp: `${joined(multiples(big, 4))}, …을 차례로 살펴볼 거예요.` },
            { q: `${big}은 ${small}으로 나누어떨어질까요?`, choices: ['나누어떨어져요', '나머지가 있어요'], a: '나머지가 있어요', why: { _: `${big} ÷ ${small}을 해 보세요.` }, exp: `${big}은 공배수가 아니에요. 다음 배수로 가요.` },
            { q: `이 가운데 ${small}으로도 나누어떨어지는 첫 번째 수는 무엇일까요?`, a: l, pic: listPic([[`${big}의 배수`, multiples(big, Math.max(5, l / big))]]), why: { _: `앞에서부터 하나씩 ${small}으로 나누어 보세요.` }, exp: `${l} ÷ ${small} = ${l / small}이에요. 처음 만난 공배수예요.` },
        ],
        exp: `${l}은 ${a} × ${l / a}이고 ${b} × ${l / b}이에요. 가장 작은 공배수예요.`,
    };
};
const lesson5 = {
    warm: [greatest],
    explore: {
        say: '개구리는 4칸씩, 토끼는 6칸씩 뛰어요. 단추를 눌러 함께 뛰게 해 보세요.', q: '0 다음에 둘이 처음으로 똑같이 밟는 수는 무엇일까요?',
        tap: { label: '한 번씩 뛰기', n: 3, pic: (k) => twoJumps(4, 6, k) }, a: 12,
        why: { 24: '24도 둘 다 밟아요. 하지만 더 앞에서 먼저 만나요.', 0: '0은 출발한 곳이에요. 그다음을 찾아요.', 10: '더하지 않아요. 두 줄에 모두 있는 수를 찾아요.', _: '두 줄에 모두 쓰인 수를 찾아보세요.' }, exp: '개구리는 3번, 토끼는 2번 뛰어 12에서 만나요.',
    },
    show: [
        { say: '4의 배수와 6의 배수를 나란히 써요. 두 줄에 모두 있는 수가 보여요.', pic: multipleLists(4, 6) },
        { say: '12, 24, …처럼 공통된 배수를 공배수라고 해요. 배수처럼 끝이 없어요.', pic: multipleLists(4, 6), eq: '공배수: 12, 24, 36, …' },
        { say: '공배수 가운데 가장 작은 수를 최소공배수라고 해요. 처음 만나는 곳이에요.', pic: twoJumps(4, 6, 3), eq: '최소공배수: 12' },
        { say: '공배수는 모두 최소공배수의 배수예요. 12를 알면 다음 공배수도 바로 알 수 있어요.', eq: '12 × 2 = 24   12 × 3 = 36' },
        { say: '빨리 찾으려면 큰 수의 배수를 차례로 보며 작은 수로 나누어떨어지는지 살펴요.', eq: '6 ÷ 4 (×)   12 ÷ 4 = 3 (○)' },
    ],
    make: [least, allCommonMultiples],
    types: ['g5-multiple-table:2'],
    remember: '두 수의 공통된 배수가 공배수, 그 가운데 가장 작은 수가 최소공배수예요.',
};

// --- 6. 이야기 문제
const shareStory = (r) => {
    const [[one, icon1], [two, icon2]] = r.pickN(SWEETS, 2);
    const [a, b] = r.shuffle(r.pick(GCD_PAIRS.filter(([, y]) => y <= 36)));
    const g = gcd(a, b);
    return {
        q: `${one} ${a}개와 ${two} ${b}개를 봉지마다 똑같이 남김없이 나누어 담아요. 봉지를 가장 많이 만들면 몇 봉지일까요?`,
        pic: pic(330, 44, [text(30, 22, icon1, { size: 24 }), text(50, 23, `${a}개`, { size: 16, anchor: 'start' }), text(180, 22, icon2, { size: 24 }), text(200, 23, `${b}개`, { size: 16, anchor: 'start' })]),
        a: g, unit: '봉지',
        why: {
            [lcm(a, b)]: '가지고 있는 것보다 봉지가 많아졌어요. 나누는 이야기니까 약수를 찾아요.',
            ...Object.fromEntries(commonOf(a, b).slice(0, -1).map((d) => [d, `${d}봉지로도 똑같이 나눌 수 있어요. 더 많이 만들 수 있는지 보세요.`])),
            [Math.min(a, b)]: `${Math.min(a, b)}봉지면 다른 하나는 똑같이 나누어지지 않아요.`,
            _: `봉지의 수로 ${a}과 ${b}을 모두 나누어떨어지게 해야 해요.`,
        },
        steps: [
            { q: '봉지의 수는 어떤 수여야 할까요?', choices: r.shuffle(['두 수의 공약수', '두 수의 공배수']), a: '두 수의 공약수', why: { _: '봉지의 수로 두 수를 나누어요. 나누어떨어지게 하는 수는 무엇일까요?' }, exp: '두 가지를 모두 나누어떨어지게 하니까 공약수예요.' },
            { q: '봉지를 가장 많이 만들려면 무엇을 찾을까요?', choices: r.shuffle(['최대공약수', '최소공배수']), a: '최대공약수', why: { _: '공약수 가운데 가장 큰 수를 찾아요.' }, exp: '가장 큰 공약수, 최대공약수예요.' },
            { q: `${a}과 ${b}의 최대공약수는 얼마일까요?`, a: g, pic: divisorLists(a, b, false), why: { _: '두 줄에 모두 있는 수 가운데 가장 큰 수를 찾아요.' }, exp: `${g}봉지예요. 한 봉지에 ${one} ${a / g}개, ${two} ${b / g}개가 들어가요.` },
        ],
        exp: `${a}과 ${b}의 최대공약수가 ${g}이에요. 한 봉지에 ${one} ${a / g}개, ${two} ${b / g}개씩이에요.`,
    };
};
const meetStory = (r) => {
    const [a, b] = r.shuffle(r.pick(LCM_PAIRS.filter(([x, y]) => x > 2 && lcm(x, y) <= 60)));
    const l = lcm(a, b);
    const [q, unit] = r.pick([
        [`두 버스가 정류장에서 동시에 출발했어요. 가 버스는 ${a}분마다, 나 버스는 ${b}분마다 출발해요. 다음에 동시에 출발하는 때는 몇 분 뒤일까요?`, '분'],
        [`민지는 ${a}일마다, 준호는 ${b}일마다 도서관에 가요. 오늘 둘이 만났어요. 다음에 다시 만나는 날은 며칠 뒤일까요?`, '일'],
    ]);
    return {
        q, a: l, unit,
        why: {
            [gcd(a, b)]: '너무 빨라요. 그때는 아직 아무도 다시 오지 않아요. 두 수의 배수를 찾아요.',
            [a + b]: `더하지 않아요. ${a}마다 되풀이되면 ${joined(multiples(a, 3))}, …이에요.`,
            ...(a * b === l ? {} : { [a * b]: '그때도 만나지만 더 먼저 만나는 때가 있어요. 더 작은 공배수를 찾아요.' }),
            [l * 2]: '두 번째로 만나는 때예요. 처음 다시 만나는 때를 찾아요.',
            _: `${a}마다, ${b}마다 되풀이되는 때를 각각 써 보세요. 처음 같은 수를 찾아요.`,
        },
        steps: [
            { q: `${a}${unit}마다 되풀이되면 두 번째는 ${unit === '일' ? '며칠' : `몇 ${unit}`} 뒤일까요?`, a: a * 2, unit, why: { [a]: '그것은 첫 번째예요. 한 번 더 지나야 해요.', _: `${a}을 두 번 더해요.` }, exp: `${joined(multiples(a, 3))}, …처럼 ${a}의 배수가 돼요.` },
            { q: '둘이 처음으로 다시 같아지는 때는 무엇일까요?', choices: r.shuffle(['최대공약수', '최소공배수']), a: '최소공배수', why: { _: '되풀이되는 때는 배수예요. 처음 같아지는 것은 가장 작은 공배수예요.' }, exp: '공배수 가운데 가장 작은 수, 최소공배수예요.' },
            { q: `${a}과 ${b}의 최소공배수는 얼마일까요?`, a: l, pic: multipleLists(a, b, false), why: { _: '두 줄에 모두 있는 첫 번째 수를 찾아보세요.' }, exp: `최소공배수는 ${l}이에요.` },
        ],
        exp: `${a}과 ${b}의 최소공배수가 ${l}이니까 ${l}${unit} 뒤예요.`,
    };
};
const SPLIT = '연필 12자루와 공책 18권을 남김없이 똑같이 나누기';
const lesson6 = {
    warm: [least],
    explore: {
        say: '두 이야기가 있어요. 어떤 수를 찾아야 하는지 생각해 보세요.', q: '최대공약수로 풀 수 있는 이야기는 무엇일까요?',
        choices: [SPLIT, '4일마다 오는 사람과 6일마다 오는 사람이 다시 만나는 날 찾기'], a: SPLIT,
        why: { _: '4일, 8일, 12일처럼 날이 커져요. 커지는 수는 배수예요.' }, exp: '똑같이 나누려면 두 수를 모두 나누어떨어지게 하는 약수가 필요해요.',
    },
    show: [
        { say: '연필 12자루와 공책 18권을 되도록 많은 친구에게 남김없이 똑같이 나눠요.', pic: pic(330, 126, [things(10, 4, 12, { icon: '✏️', perRow: 11 }), things(10, 64, 18, { icon: '📘', perRow: 11 })]) },
        { say: '친구 수는 12와 18을 모두 나누어떨어지게 해요. 공약수 가운데 가장 큰 수를 찾아요.', pic: divisorLists(12, 18), eq: '최대공약수: 6 → 6명' },
        { say: '한 친구가 연필 2자루와 공책 3권을 받아요. 남는 것이 없는지 확인해요.', eq: '12 ÷ 6 = 2   18 ÷ 6 = 3' },
        { say: '이번에는 4일마다 오는 민지와 6일마다 오는 준호가 오늘 만났어요.', pic: twoJumps(4, 6, 3, ['👧', '👦']), eq: '4, 8, 12, …   6, 12, 18, …' },
        { say: '날은 배수로 커져요. 처음 다시 만나는 날은 최소공배수인 12일 뒤예요.', pic: multipleLists(4, 6), eq: '최소공배수: 12 → 12일 뒤' },
        { say: '똑같이 나누거나 자르면 최대공약수, 되풀이되다 다시 만나면 최소공배수를 떠올려요.', eq: '나누기 → 최대공약수   다시 만나기 → 최소공배수' },
    ],
    make: [shareStory, meetStory],
    types: ['g5-square-tile:2', 'g5-meet-again:2'],
    remember: '남김없이 똑같이 나누면 최대공약수, 되풀이되다 다시 만나면 최소공배수예요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6];
