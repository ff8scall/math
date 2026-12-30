import { bundlePic, pic, range, rect, sharePic, text, things, withParticle } from '../kit.js';
import { orderPic, solve, tokensOf } from './pics1.js';

const SWEETS = [['사탕', '🍬'], ['딸기', '🍓'], ['쿠키', '🍪'], ['구슬', '🔵'], ['젤리', '🍡']];
const isGood = (n) => Number.isInteger(n) && n > 0 && n <= 300;

// --- One sum, with the reasons for the usual slips worked out
const ruleOf = (expr) => {
    if (expr.includes('(')) return '( ) 안을 가장 먼저 계산해요.';
    if (/[×÷]/.test(expr) && /[+-]/.test(expr)) return `${/×/.test(expr) && /÷/.test(expr) ? '곱셈과 나눗셈은' : /×/.test(expr) ? '곱셈은' : '나눗셈은'} 덧셈, 뺄셈보다 먼저 계산해요.`;
    return `${/[×÷]/.test(expr) ? '곱셈과 나눗셈만' : '덧셈과 뺄셈만'} 있으면 앞에서부터 차례로 계산해요.`;
};
const calc = (expr) => {
    const { value, steps } = solve(expr);
    const hasBracket = expr.includes('(');
    const bare = expr.replace(/[()]/g, '');
    const isMixed = /[×÷]/.test(expr) && /[+-]/.test(expr);
    const why = {};
    steps.slice(0, -1).forEach((step) => { why[step.value] = `${step.value}은 중간에 나온 값이에요. 남은 수까지 끝까지 계산해 보세요.`; });
    const add = (n, message) => { if (isGood(n)) why[n] = message; };
    add(solve(bare, ['×', '÷', '+', '-']).value, isMixed ? '곱셈과 나눗셈끼리, 덧셈과 뺄셈끼리는 앞에 있는 것부터 계산해요. 순서를 다시 볼까요?' : '뒤에 있는 것을 먼저 계산했어요. 앞에서부터 차례로 해 보세요.');
    add(solve(bare, ['×÷+-']).value, hasBracket ? '( )를 못 본 것 같아요. ( ) 안을 가장 먼저 계산해 보세요.' : '앞에서부터 순서대로만 계산했어요. 곱셈이나 나눗셈이 있는 곳을 먼저 찾아보세요.');
    if (hasBracket) add(solve(bare).value, '( )가 없는 것처럼 계산했어요. ( ) 안을 가장 먼저 계산해 보세요.');
    why._ = `계산을 어디부터 했나요? ${ruleOf(expr)}`;
    delete why[value];
    const numbers = tokensOf(bare);
    const pairs = range((numbers.length - 1) / 2).map((i) => numbers.slice(i * 2, i * 2 + 3).join(' '));
    const [first] = steps;
    const last = steps.at(-1);
    return {
        q: '순서에 맞게 계산해 보세요.', eq: `${expr} = □`, a: value, why,
        steps: [
            { q: '가장 먼저 계산할 곳은 어디일까요?', choices: pairs, a: `${first.a} ${first.op} ${first.b}`, why: (said) => (isMixed && !hasBracket && /[×÷]/.test(said) ? '곱셈과 나눗셈끼리는 앞에 있는 것이 먼저예요. 더 앞에 있는 것을 찾아보세요.' : ruleOf(expr)), exp: ruleOf(expr) },
            ...steps.slice(0, -1).map((step, k) => ({
                q: k === 0 ? '그곳을 계산하면 얼마일까요?' : `이제 ${steps[k - 1].rest}이 남았어요. 다음에 할 계산의 값은 얼마일까요?`,
                eq: k === 0 ? `${step.a} ${step.op} ${step.b} = □` : undefined, a: step.value, pic: orderPic(expr, k, { asked: true }),
                why: { [last.value]: '한꺼번에 끝까지 갔어요. ?가 있는 곳만 계산해요.', _: k === 0 ? `${step.a} ${step.op} ${step.b}만 계산해 보세요.` : `${ruleOf(steps[k - 1].rest)} ?가 이은 두 수를 보세요.` },
                exp: `${step.a} ${step.op} ${step.b} = ${step.value}이에요.`,
            })),
            { q: '마지막으로 남은 식을 계산해 보세요.', eq: `${last.a} ${last.op} ${last.b} = □`, a: value, pic: orderPic(expr, steps.length - 1, { asked: true }), why: { _: `${last.a}에서 시작해요. 기호는 ${last.op}예요.` }, exp: `${last.a} ${last.op} ${last.b} = ${value}이에요.` },
        ],
        exp: `${ruleOf(expr)} ${steps.map((step) => `${step.a} ${step.op} ${step.b} = ${step.value}`).join(', ')}이에요.`,
    };
};
// shapes: functions that write a sum. Kept only when every step is a whole number and the wrong orders differ.
const calcFrom = (shapes, most = 100) => (r) => {
    const make = r.pick(shapes);
    return calc(r.until(() => make(r), (expr) => {
        const { value, steps } = solve(expr);
        const bare = expr.replace(/[()]/g, '');
        const numbers = tokensOf(bare).filter((one) => /\d/.test(one));
        return steps.every((step) => isGood(step.value) && step.value <= most * 2) && value <= most && new Set(numbers).size === numbers.length
            && (!expr.includes('(') || solve(bare).value !== value);
    }));
};

// --- 1. 덧셈과 뺄셈, 괄호
const sums = calcFrom([
    (r) => `${r.int(15, 60)} - ${r.int(4, 20)} + ${r.int(3, 20)}`,
    (r) => `${r.int(12, 40)} + ${r.int(5, 25)} - ${r.int(4, 25)}`,
    (r) => `${r.int(25, 70)} - (${r.int(4, 20)} + ${r.int(3, 20)})`,
    (r) => `${r.int(25, 60)} - (${r.int(12, 24)} - ${r.int(3, 10)})`,
]);
const sumStory = (r) => {
    const [name, icon] = r.pick(SWEETS);
    const [a, b, c] = r.until(() => [r.int(18, 40), r.int(4, 12), r.int(3, 11)], ([x, y, z]) => y !== z && x > y + z + 2);
    const isBus = r.bool();
    const bracket = `${a} - (${b} + ${c})`;
    const plain = `${a} - ${b} + ${c}`;
    const two = `${a} + ${b} - ${c}`;
    return isBus ? {
        q: `버스에 ${a}명이 타고 있었어요. 정류장에서 ${b}명이 내리고 ${c}명이 새로 탔어요. 지금 탄 사람 수를 구하는 식은 무엇일까요?`,
        choices: r.shuffle([plain, bracket, two]), a: plain,
        why: { [bracket]: `이 식은 ${b}명과 ${c}명이 모두 내렸다는 뜻이에요. ${c}명은 새로 탔어요.`, [two]: `내린 사람은 빼고, 탄 사람은 더해요. 무엇이 ${b}명인지 다시 읽어 보세요.` },
        steps: [
            { q: `${b}명이 내리면 몇 명이 남을까요?`, eq: `${a} - ${b} = □`, a: a - b, unit: '명', why: { [a + b]: '내리면 사람이 줄어요.', _: `${a}에서 ${b}을 빼 보세요.` }, exp: `${a} - ${b} = ${a - b}이에요.` },
            { q: `여기에 ${c}명이 타면 몇 명이 될까요?`, eq: `${a - b} + ${c} = □`, a: a - b + c, unit: '명', why: { [a - b - c]: '새로 탔으니 사람이 늘어요.', _: `${a - b}에 ${c}을 더해 보세요.` }, exp: `${b}을 빼고 나서 ${c}을 더했어요. 이 순서대로 한 식으로 쓰면 돼요.` },
        ],
        exp: `내린 ${b}명은 빼고, 탄 ${c}명은 더해요. ${plain} = ${a - b + c}이에요.`,
    } : {
        q: `${withParticle(name, '이')} ${a}개 있었어요. 동생에게 ${b}개, 친구에게 ${c}개를 주었어요. 남은 개수를 구하는 식은 무엇일까요?`,
        pic: pic(330, Math.ceil(a / 10) * 28 + 8, things(25, 4, a, { icon })),
        choices: r.shuffle([bracket, plain, two]), a: bracket,
        why: { [plain]: `앞에서부터 계산하면 ${c}개를 다시 돌려받는 식이 돼요. 준 것을 모두 빼야 해요.`, [two]: `동생에게 준 ${b}개를 더했어요. 주면 줄어들어요.` },
        steps: [
            { q: '준 것은 모두 몇 개일까요?', eq: `${b} + ${c} = □`, a: b + c, unit: '개', why: { _: `동생에게 준 ${b}개와 친구에게 준 ${c}개를 더해요.` }, exp: `${b} + ${c} = ${b + c}이에요. 먼저 묶어서 더한 곳에 ( )를 써요.` },
            { q: `${a}개에서 준 것을 모두 빼면 몇 개일까요?`, eq: `${a} - ${b + c} = □`, a: a - b - c, unit: '개', why: { _: `${a}에서 ${b + c}을 빼 보세요.` }, exp: `${a}에서 (${b} + ${c})를 한꺼번에 뺐어요.` },
        ],
        exp: `준 것을 ( )로 묶어 한꺼번에 빼요. ${bracket} = ${a - b - c}이에요.`,
    };
};
const busPic = (k) => pic(330, 100, [
    things(25, 4, 20, { icon: '🙂', gone: k ? 7 : 0 }),
    ...(k > 1 ? [things(25, 66, 5, { icon: '😀' })] : []),
    ...(k > 1 ? [text(240, 80, '새로 탄 5명', { size: 14 })] : []),
]);
const lesson1 = {
    warm: [{ q: '32에서 15를 빼고, 그 수에 8을 더하면 얼마일까요?', eq: '32 - 15 = 17', a: 25, why: { 17: '17은 빼기만 한 값이에요. 8을 더해야 해요.', 9: '8을 빼지 말고 더해 보세요.', _: '17에 8을 더해 보세요.' }, exp: '17 + 8 = 25예요.' }],
    explore: {
        say: '20명이 탄 버스가 정류장에 섰어요. 단추를 눌러 어떻게 되는지 보세요.', q: '지금 버스에 탄 사람은 몇 명일까요?',
        tap: { label: '7명 내리고, 5명 타기', n: 2, pic: busPic }, a: 18, unit: '명',
        why: { 13: '7명이 내린 뒤의 수예요. 새로 탄 5명도 세어요.', 8: '5명은 내린 것이 아니라 새로 탔어요. 더해야 해요.', 25: '내린 7명을 빼 주세요.', _: '남은 사람과 새로 탄 사람을 모두 세어 보세요.' },
        exp: '20명에서 7명이 내리면 13명, 5명이 타면 18명이에요.',
    },
    show: [
        { say: '7명이 내리고 5명이 탔어요. 일어난 순서대로 한 식으로 써요.', pic: busPic(2), eq: '20 - 7 + 5' },
        { say: '덧셈과 뺄셈만 있으면 앞에서부터 차례로 계산해요. 먼저 20 - 7이에요.', pic: orderPic('20 - 7 + 5', 1) },
        { say: '13에 5를 더해요. 뒤의 7 + 5를 먼저 하면 이야기와 다른 답이 나와요.', pic: orderPic('20 - 7 + 5'), eq: '20 - 7 + 5 = 18' },
        { say: '이번에는 7명과 5명이 모두 내렸어요. 내린 사람을 먼저 묶고 싶을 때 ( )를 써요.', pic: orderPic('20 - (7 + 5)', 1), eq: '20 - (7 + 5)' },
        { say: '( )를 괄호라고 해요. 괄호가 있으면 그 안을 가장 먼저 계산해요.', pic: orderPic('20 - (7 + 5)'), eq: '20 - (7 + 5) = 8' },
    ],
    make: [sums, sumStory],
    remember: '덧셈과 뺄셈은 앞에서부터 차례로, ( )가 있으면 ( ) 안을 가장 먼저 계산해요.',
};

// --- 2. 곱셈과 나눗셈
const products = calcFrom([
    (r) => `${r.int(3, 12)} × ${r.int(2, 9)} ÷ ${r.int(2, 9)}`,
    (r) => { const [b, q] = [r.int(2, 8), r.int(3, 12)]; return `${b * q} ÷ ${b} × ${r.int(2, 6)}`; },
    (r) => { const [b, c, q] = [r.int(2, 6), r.int(2, 5), r.int(2, 9)]; return `${b * c * q} ÷ (${b} × ${c})`; },
]);
const boxStory = (r) => {
    const [name, icon] = r.pick(SWEETS);
    const [b, c, n] = r.until(() => [r.int(3, 6), r.int(2, 4), r.int(2, 7)], ([x, y, z]) => new Set([x, y, z, x * y]).size === 4);
    const total = b * c * n;
    return {
        q: `한 상자에 ${withParticle(name, '을')} ${b}개씩 ${c}줄 담아요. ${name} ${total}개를 모두 담으려면 상자는 몇 개 필요할까요?`,
        pic: pic(b * 30 + 24, c * 30 + 16, [rect(4, 4, b * 30 + 16, c * 30 + 8, 'white', 'bold'), things(12, 8, b * c, { perRow: b, gap: 30, icon })], { px: 220 }),
        a: n, unit: '개',
        why: {
            [b * c]: `${b * c}은 한 상자에 들어가는 개수예요. 상자가 몇 개인지 구해요.`,
            [(total / b) * c]: `${total} ÷ ${b}을 먼저 했어요. 한 상자에 담는 개수를 ( )로 묶어 먼저 구해요.`,
            [total / b]: `한 상자에 한 줄만 담은 셈이에요. 한 상자에는 ${c}줄이 들어가요.`,
            _: `한 상자에 몇 개가 들어가는지 먼저 구해 보세요.`,
        },
        steps: [
            { q: `한 상자에는 모두 몇 개가 들어갈까요?`, eq: `${b} × ${c} = □`, a: b * c, unit: '개', why: { [b + c]: `더하지 않아요. ${b}개씩 ${c}줄이에요.`, _: '그림의 상자 안을 세어 보세요.' }, exp: `${b}개씩 ${c}줄이니까 ${b * c}개예요.` },
            { q: '이야기에 맞는 식은 무엇일까요?', choices: r.shuffle([`${total} ÷ (${b} × ${c})`, `${total} ÷ ${b} × ${c}`]), a: `${total} ÷ (${b} × ${c})`, why: { _: '이 식은 앞에서부터 계산하게 돼요. 한 상자의 개수를 먼저 구하려면 무엇이 필요할까요?' }, exp: '한 상자의 개수를 먼저 구하려고 ( )로 묶었어요.' },
            { q: `${total}개를 ${b * c}개씩 담으면 상자는 몇 개일까요?`, eq: `${total} ÷ ${b * c} = □`, a: n, unit: '개', why: { _: `${b * c} × □ = ${total}을 떠올려 보세요.` }, exp: `${total} ÷ ${b * c} = ${n}이에요.` },
        ],
        exp: `${total} ÷ (${b} × ${c}) = ${total} ÷ ${b * c} = ${n}이에요.`,
    };
};
const cookiePic = (k) => (k === 0 ? bundlePic({ total: 24, each: 4, made: 6, icon: '🍪', perLine: 2 }) : sharePic({ total: 24, k: 3, given: k === 1 ? 0 : 8, icon: '🍪' }));
const lesson2 = {
    warm: [sums],
    explore: {
        say: '4개씩 든 쿠키가 6봉지 있어요. 모두 꺼내서 3명이 똑같이 나눠요.', q: '한 명이 쿠키를 몇 개씩 받을까요?',
        tap: { label: '봉지 열고 나누기', n: 2, pic: cookiePic }, a: 8, unit: '개',
        why: { 24: '24개는 전체예요. 접시 하나를 세어 보세요.', 2: '봉지를 나누면 2봉지씩이에요. 쿠키의 개수를 세어요.', _: '접시 하나에 놓인 쿠키를 세어 보세요.' },
        exp: '모두 24개이고, 3명이 나누면 8개씩이에요.',
    },
    show: [
        { say: '4개씩 6봉지를 3명이 나누는 일을 한 식으로 써요.', pic: cookiePic(0), eq: '4 × 6 ÷ 3' },
        { say: '곱셈과 나눗셈만 있으면 앞에서부터 차례로 계산해요. 먼저 4 × 6이에요.', pic: orderPic('4 × 6 ÷ 3'), eq: '4 × 6 ÷ 3 = 8' },
        { say: '나눗셈이 앞에 있으면 나눗셈이 먼저예요. 곱셈이 늘 먼저인 것은 아니에요.', pic: orderPic('24 ÷ 4 × 2'), eq: '24 ÷ 4 × 2 = 12' },
        { say: '한 상자에 4개씩 2줄을 담으면 24개는 몇 상자일까요? 한 상자의 개수를 먼저 묶어요.', pic: orderPic('24 ÷ (4 × 2)', 1), eq: '24 ÷ (4 × 2)' },
        { say: '같은 수, 같은 기호라도 괄호가 있으면 답이 달라져요. 괄호 안이 먼저예요.', pic: orderPic('24 ÷ (4 × 2)'), eq: '24 ÷ (4 × 2) = 3' },
    ],
    make: [products, boxStory],
    remember: '곱셈과 나눗셈은 앞에 있는 것부터 차례로 계산해요. 곱셈이 늘 먼저가 아니에요.',
};

// --- 3. 곱셈, 나눗셈이 먼저인 까닭
const mixes = calcFrom([
    (r) => `${r.int(3, 30)} + ${r.int(3, 9)} × ${r.int(2, 6)}`,
    (r) => `${r.int(30, 80)} - ${r.int(3, 9)} × ${r.int(2, 7)}`,
    (r) => { const c = r.int(2, 8); return `${r.int(10, 40)} + ${c * r.int(3, 9)} ÷ ${c}`; },
    (r) => { const c = r.int(2, 8); return `${r.int(25, 60)} - ${c * r.int(3, 6)} ÷ ${c}`; },
    (r) => `(${r.int(3, 9)} + ${r.int(2, 8)}) × ${r.int(2, 6)}`,
    (r) => { const [c, q] = [r.int(3, 8), r.int(3, 9)]; const b = r.int(2, 9); return `(${c * q + b} - ${b}) ÷ ${c}`; },
]);
// Loose sweets on top, closed bags below. opened: how many bags show what is inside.
const bagsPic = (loose, each, bags, icon, opened = 0) => pic(330, 44 + Math.ceil(bags / 2) * 38, [
    things(10, 4, loose, { icon, perRow: 10 }),
    range(bags).map((i) => {
        const [x, y] = [10 + (i % 2) * 160, 40 + Math.floor(i / 2) * 38];
        return [rect(x, y, 150, 32, 'soft'), i < opened ? things(x + 4, y + 4, each, { icon, perRow: each, gap: 142 / Math.max(each, 5), size: 18 }) : text(x + 75, y + 17, `${each}개 든 봉지`, { size: 14 })];
    }),
]);
const bagsPick = (r) => {
    const [name, icon] = r.pick(SWEETS);
    const [loose, each, bags] = r.until(() => [r.int(2, 9), r.int(3, 8), r.int(2, 5)], (list) => new Set(list).size === 3);
    const right = `${loose} + ${each} × ${bags}`;
    const [together, swapped, onlySum] = [`(${loose} + ${each}) × ${bags}`, `${loose} × ${each} + ${bags}`, `${loose} + ${each} + ${bags}`];
    return {
        q: `낱개 ${loose}개와 ${each}개씩 든 봉지 ${bags}개가 있어요. ${withParticle(name, '은')} 모두 몇 개인지 나타낸 식은 무엇일까요?`,
        pic: bagsPic(loose, each, bags, icon), choices: r.shuffle([right, together, swapped, onlySum]), a: right,
        why: {
            [together]: `이 식은 낱개 ${loose}개도 ${bags}번 세는 식이에요. 낱개는 한 번만 있어요.`,
            [swapped]: `봉지는 ${each}개씩 ${bags}개예요. 곱할 두 수를 다시 찾아보세요.`,
            [onlySum]: `${bags}은 봉지의 수예요. 봉지마다 ${each}개씩 들어 있어요.`,
        },
        steps: [
            { q: `봉지에 든 것은 모두 몇 개일까요?`, a: each * bags, unit: '개', pic: bagsPic(loose, each, bags, icon, bags), why: { [each + bags]: `더하지 않아요. ${each}개씩 ${bags}봉지예요.`, _: `${each} × ${bags}을 계산해 보세요.` }, exp: `${each} × ${bags} = ${each * bags}이에요. 이 곱셈을 먼저 해요.` },
            { q: `낱개 ${loose}개까지 더하면 모두 몇 개일까요?`, eq: `${loose} + ${each * bags} = □`, a: loose + each * bags, unit: '개', why: { _: `${loose}에 ${each * bags}을 더해요.` }, exp: `낱개 ${loose}에 봉지에 든 ${each} × ${bags}을 더했어요.` },
        ],
        exp: `낱개 ${loose}개에 ${each}개씩 ${bags}봉지를 더해요. ${right} = ${loose + each * bags}이에요.`,
    };
};
const lesson3 = {
    warm: [products],
    explore: {
        say: '낱개 사탕 2개와 4개씩 든 봉지 3개가 있어요. 봉지를 열어 보세요.', q: '사탕은 모두 몇 개일까요?',
        tap: { label: '봉지 1개 열기', n: 3, pic: (k) => bagsPic(2, 4, 3, '🍬', k) }, a: 14, unit: '개',
        why: { 18: '낱개 2개를 여러 번 세었어요. 낱개는 한 번만 세어요.', 12: '봉지에 든 것만 세었어요. 낱개 2개도 더해요.', 9: '3은 봉지의 수예요. 봉지마다 4개씩 들어 있어요.', _: '봉지에 든 사탕을 먼저 세고 낱개를 더해 보세요.' },
        exp: '봉지에 12개, 낱개 2개라서 모두 14개예요.',
    },
    show: [
        { say: '낱개 2개에 4개씩 3봉지를 더하는 식이에요.', pic: bagsPic(2, 4, 3, '🍬', 3), eq: '2 + 4 × 3' },
        { say: '4 × 3은 4 + 4 + 4를 줄여 쓴 한 덩어리예요. 그래서 먼저 계산해요.', pic: bagsPic(2, 4, 3, '🍬', 3), eq: '2 + 4 × 3 = 2 + 4 + 4 + 4' },
        { say: '덧셈, 뺄셈과 곱셈이 섞여 있으면 곱셈을 먼저 해요.', pic: orderPic('2 + 4 × 3'), eq: '2 + 4 × 3 = 14' },
        { say: '나눗셈도 한 덩어리예요. 덧셈, 뺄셈보다 먼저 해요.', pic: orderPic('20 - 12 ÷ 4'), eq: '20 - 12 ÷ 4 = 17' },
        { say: '사탕 2개와 젤리 4개를 한 봉지로 묶어 3봉지를 만들면, 묶음에 괄호를 써요.', pic: orderPic('(2 + 4) × 3'), eq: '(2 + 4) × 3 = 18' },
    ],
    make: [mixes, bagsPick],
    types: ['g5-first-step:1'],
    remember: '곱셈과 나눗셈은 한 덩어리예요. 덧셈, 뺄셈보다 먼저 계산해요.',
};

// --- 4. 모두 섞인 식과 이야기
const longSums = calcFrom([
    (r) => `${r.int(10, 40)} + ${r.int(3, 8)} × ${r.int(2, 6)} - ${r.int(4, 20)}`,
    (r) => { const c = r.int(2, 7); return `${r.int(20, 50)} - ${c * r.int(3, 6)} ÷ ${c} + ${r.int(3, 15)}`; },
    (r) => { const b = r.int(2, 6); return `${r.int(20, 60)} - ${b * r.int(2, 5)} ÷ ${b} × ${r.int(2, 5)}`; },
    (r) => `${r.int(40, 90)} - (${r.int(2, 6)} + ${r.int(2, 6)}) × ${r.int(2, 6)}`,
    (r) => { const c = r.int(3, 8); const b = r.int(2, 9); return `${c * r.int(3, 6)} ÷ (${c + b} - ${b}) + ${r.int(5, 30)}`; },
]);
const SHOP = [['빵', 800, 1200, '개'], ['연필', 400, 700, '자루'], ['지우개', 300, 600, '개'], ['쿠키', 500, 900, '개']];
const change = (r) => {
    const [name, low, high, unit] = r.pick(SHOP);
    const [price, count, other] = r.until(() => [r.int(low / 100, high / 100) * 100, r.int(2, 4), r.int(8, 18) * 100], ([p, , o]) => p !== o);
    const cost = price * count + other;
    const paid = cost < 5000 ? 5000 : 10000;
    return {
        q: `${price}원짜리 ${name} ${count}${withParticle(unit, '와')} ${other}원짜리 우유 1개를 사고 ${paid}원을 냈어요. 거스름돈은 얼마일까요?`,
        a: paid - cost, unit: '원',
        why: {
            [cost]: `${cost}원은 물건값이에요. 낸 돈에서 물건값을 빼요.`,
            [paid - price * count + other]: '우윳값을 더했어요. 물건값은 모두 ( )로 묶어서 한꺼번에 빼야 해요.',
            [paid - price - other]: `${withParticle(name, '을')} ${count}${unit} 샀어요. 하나 값만 뺀 것은 아닌지 보세요.`,
            [paid - (price + other) * count]: `우유는 1개만 샀어요. ${count}을 곱할 것은 무엇일까요?`,
            [paid - price * count]: '우윳값도 빼야 해요.',
            _: '물건값이 모두 얼마인지 먼저 구해 보세요.',
        },
        steps: [
            { q: '거스름돈을 구하는 식은 무엇일까요?', choices: r.shuffle([`${paid} - (${price} × ${count} + ${other})`, `${paid} - ${price} × ${count} + ${other}`]), a: `${paid} - (${price} × ${count} + ${other})`, why: { _: '이 식은 우윳값을 빼지 않고 더해요. 물건값을 모두 묶은 식을 찾아요.' }, exp: '물건값을 ( )로 묶어서 한꺼번에 빼요.' },
            { q: `( ) 안에서도 곱셈이 먼저예요. ${name} ${count}${unit}의 값은 얼마일까요?`, eq: `${price} × ${count} = □`, a: price * count, unit: '원', why: { _: `${price}원씩 ${count}번이에요.` }, exp: `${price} × ${count} = ${price * count}이에요.` },
            { q: '물건값은 모두 얼마일까요?', eq: `${price * count} + ${other} = □`, a: cost, unit: '원', why: { _: '우윳값을 더해 보세요.' }, exp: `${price * count} + ${other} = ${cost}이에요.` },
            { q: '낸 돈에서 물건값을 빼면 얼마일까요?', eq: `${paid} - ${cost} = □`, a: paid - cost, unit: '원', why: { _: `${paid}에서 ${cost}을 빼 보세요.` }, exp: `${paid} - ${cost} = ${paid - cost}이에요.` },
        ],
        exp: `${paid} - (${price} × ${count} + ${other}) = ${paid} - ${cost} = ${paid - cost}이에요.`,
    };
};
const coins = (k) => pic(330, 44, things(25, 8, 10, { icon: '🪙', gone: 3 * k }));
const lesson4 = {
    warm: [mixes],
    explore: {
        say: '100원짜리 동전이 10개 있어요. 300원짜리 연필을 2자루 사 보세요.', q: '남은 돈은 얼마일까요?',
        tap: { label: '300원짜리 연필 1자루 사기', n: 2, pic: coins }, a: 400, unit: '원',
        why: { 700: '1자루만 산 값이에요. 2자루를 샀어요.', 600: '600원은 쓴 돈이에요. 남은 돈을 구해요.', 4: '동전이 4개 남았어요. 하나가 100원이에요.', _: '남은 동전을 100원씩 세어 보세요.' },
        exp: '1000원에서 300원씩 2번 쓰면 400원이 남아요.',
    },
    show: [
        { say: '5000원을 내고 800원짜리 빵 2개와 1200원짜리 우유 1개를 샀어요.', pic: pic(330, 84, [
            text(40, 26, '🍞', { size: 28 }), text(80, 26, '🍞', { size: 28 }), text(60, 62, '800원씩 2개', { size: 14 }),
            text(170, 26, '🥛', { size: 28 }), text(170, 62, '1200원', { size: 14 }), rect(232, 10, 84, 36, 'b'), text(274, 29, '5000원', { size: 16 }), text(274, 62, '낸 돈', { size: 14 }),
        ]), eq: '낸 돈 - 물건값 = 거스름돈' },
        { say: '물건값을 괄호로 묶어요. 괄호 안에서도 곱셈을 먼저 해요.', pic: orderPic('5000 - (800 × 2 + 1200)', 1) },
        { say: '괄호 안을 끝까지 계산하면 물건값은 2800원이에요.', pic: orderPic('5000 - (800 × 2 + 1200)', 2) },
        { say: '마지막으로 낸 돈에서 빼요. 거스름돈은 2200원이에요.', pic: orderPic('5000 - (800 × 2 + 1200)'), eq: '5000 - 2800 = 2200' },
        { say: '괄호가 없으면 곱셈과 나눗셈을 먼저 하고, 남은 것은 앞에서부터 해요.', pic: orderPic('30 - 12 ÷ 4 + 5'), eq: '30 - 3 + 5 = 32' },
        { say: '긴 식도 순서는 늘 같아요. 이 순서를 기억하세요.', eq: '( ) 안 → ×, ÷ → +, -' },
    ],
    make: [longSums, change],
    types: ['g5-mixed-story:3', 'g5-bracket:3'],
    remember: '( ) 안 먼저, 다음은 곱셈과 나눗셈, 마지막은 덧셈과 뺄셈이에요. 같은 종류끼리는 앞에서부터 해요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
