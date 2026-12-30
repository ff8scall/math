import { frac, lcm, pic, range, rect, show, strip, text } from '../kit.js';
import { F, LEFT, WIDE, properFractions, stripsPic, wholesPic } from './pics1.js';
import { fillCommon } from './reduction1.js';

const value = ([n, d]) => n / d;
const mixed = (whole, [n, d]) => (whole ? `${whole} ${n}/${d}` : `${n}/${d}`);
// Everything about two fractions over their least common denominator
const over = (f, g) => {
    const common = lcm(f[1], g[1]);
    return { common, ka: common / f[1], kb: common / g[1], a: (f[0] * common) / f[1], b: (g[0] * common) / g[1] };
};
const DENOMS = [[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [6, 8], [6, 9], [4, 5], [5, 6], [2, 7], [3, 7], [4, 10], [6, 10], [8, 12]];
const NEAR = [[2, 4], [2, 6], [3, 6], [2, 8], [4, 8], [3, 9], [5, 10], [2, 10], [4, 12], [6, 12], [3, 12]];
const pairFrom = (r, denoms, isAllowed) => r.until(() => r.shuffle(r.pick(denoms)).map((d) => r.pick(properFractions(d, d))), ([f, g]) => isAllowed(value(f), value(g), f, g));

const askTop = (f, common, which) => ({
    q: `${which} 분수를 분모가 ${common}인 분수로 바꾸면 분자는 얼마일까요?`, eq: `${F(f)} = □/${common}`, a: (f[0] * common) / f[1],
    why: { ...(common === f[1] ? {} : { [f[0]]: '분모에 곱한 수를 분자에도 곱해야 해요.' }), _: common === f[1] ? '분모가 이미 같아요. 분자도 그대로예요.' : `${f[1]} × ${common / f[1]} = ${common}이에요. 분자에도 ${common / f[1]}을 곱해요.` },
    exp: common === f[1] ? '분모가 이미 같아서 그대로 써요.' : `분모와 분자에 ${common / f[1]}을 곱했어요.`,
});
const parts = (f, g, op) => {
    const { common, a, b } = over(f, g);
    return op === '+'
        ? stripsPic([{ f: [a, common], label: F(f) }, { f: [b, common], fill: 'a', label: F(g) }, { f: [a + b, common], fills: [[a, 'soft'], [b, 'a']], label: '합' }], { gap: 12 })
        : stripsPic([{ f: [a, common], label: F(f) }, { f: [b, common], fill: 'c', label: F(g) }, { f: [a, common], fills: [[a - b, 'soft'], [b, 'gone']], label: '남음' }], { gap: 12 });
};

// f + g or f - g for two fractions below 1
const combine = (f, g, op, { q = '계산해 보세요.', unit = '', isStory = false, figure } = {}) => {
    const { common, a, b } = over(f, g);
    const sign = op === '+' ? 1 : -1;
    const top = a + sign * b;
    const answer = show([top, common]);
    const isOver = top > common;
    const word = op === '+' ? '더' : '빼';
    const gap = Math.abs(f[1] - g[1]);
    const why = {};
    const put = (n, d, message) => { if (n > 0 && d > 1 && Math.abs(n / d - top / common) > 1e-9) { why[`${n}/${d}`] = message; if (show([n, d]) !== `${n}/${d}`) why[show([n, d])] = message; } };
    put(f[0] + sign * g[0], common, `분모만 ${common}으로 바꾸고 분자는 그대로 두었어요. 분자에도 같은 수를 곱해요.`);
    put(top, common * 2, '통분한 뒤에는 분모를 더하지 않아요. 한 칸의 크기는 그대로예요.');
    put(op === '+' ? f[0] + g[0] : Math.abs(f[0] - g[0]), op === '+' ? f[1] + g[1] : gap, `분모는 분모끼리, 분자는 분자끼리 ${word === '더' ? '더했어요' : '뺐어요'}. 칸의 크기가 달라서 먼저 통분해야 해요.`);
    if (op === '-') put(a + b, common, '더했어요. 이번에는 빼는 문제예요.');
    why._ = `분모를 ${common}으로 같게 한 다음 분자끼리 ${op === '+' ? '더해' : '빼'} 보세요.`;
    const line = `${a}/${common} ${op} ${b}/${common}`;
    const reduced = answer === `${top}/${common}` ? '' : ` = ${answer}`;
    return {
        q, eq: isStory ? undefined : `${F(f)} ${op} ${F(g)} = □`, a: answer, unit, pad: 'fraction', pic: figure ?? stripsPic([{ f }, { f: g, fill: op === '+' ? 'a' : 'c' }]), why,
        steps: [
            ...(isOver ? [] : [isStory
                ? { q: '알맞은 식은 무엇일까요?', choices: [`${F(f)} + ${F(g)}`, value(f) > value(g) ? `${F(f)} - ${F(g)}` : `${F(g)} - ${F(f)}`], a: `${F(f)} ${op} ${F(g)}`, why: { _: op === '+' ? '모두 얼마인지 물었어요.' : '얼마가 남는지, 얼마나 차이가 나는지 물었어요.' }, exp: `${F(f)} ${op} ${F(g)}이에요. 분모를 ${common}으로 통분해요.` }
                : { q: `두 분모 ${f[1]}과 ${g[1]}의 최소공배수는 얼마일까요?`, a: common, why: { [f[1] * g[1]]: '이 수로 통분해도 돼요. 여기서는 가장 작은 공배수를 써 볼까요?', _: `${Math.max(f[1], g[1])}의 배수를 차례로 보며 ${Math.min(f[1], g[1])}으로 나누어 보세요.` }, exp: `분모를 ${common}으로 통분해요.` }]),
            askTop(f, common, '앞의'), askTop(g, common, '뒤의'),
            { q: `분모가 같아졌어요. 분자끼리 ${op === '+' ? '더하면' : '빼면'} 얼마일까요?`, eq: `${line} = □/${common}`, a: top, pic: top <= common ? parts(f, g, op) : wholesPic([{ count: 2, d: common, fills: [[a, 'soft'], [b, 'a']], label: '합' }]), why: { [common * 2]: '분모가 아니라 분자를 구해요.', _: `${a}칸과 ${b}칸이에요. ${op === '+' ? '모두 몇 칸일까요?' : '빼면 몇 칸이 남을까요?'}` }, exp: `${top}/${common}이에요.${reduced && !isOver ? ` 약분하면 ${answer}이에요.` : ''}` },
            ...(isOver ? [{ q: `${top}/${common}은 1보다 커요. 대분수로 나타내면 얼마일까요?`, a: answer, pad: 'fraction', pic: wholesPic([{ count: 2, d: common, fills: [[a, 'soft'], [b, 'a']], label: '합' }]), why: { [`1/${common}`]: '한 칸만 남은 것인지 세어 보세요.', _: `${common}칸이 1이에요. ${top}칸에서 ${common}칸을 빼면 몇 칸이 남을까요?` }, exp: `${common}/${common}이 1이고 ${top - common}/${common}이 남아요. 그래서 ${answer}이에요.` }] : []),
        ],
        exp: `${F(f)} ${op} ${F(g)} = ${line} = ${top}/${common}${reduced}이에요.`,
    };
};

// --- 1. 진분수의 덧셈
const under = (x, y) => x + y < 0.99;
const sumNear = (r) => combine(...pairFrom(r, NEAR, under), '+');
const sumApart = (r) => combine(...pairFrom(r, DENOMS, under), '+');
const NAMES = ['민지', '준호', '서아', '하준', '지우'];
const sumStory = (r) => {
    const [f, g] = pairFrom(r, [...DENOMS, ...NEAR], under);
    const [x, y] = r.pickN(NAMES, 2);
    const [q, unit] = r.pick([
        [`우유를 ${x}가 ${F(f)}L, ${y}가 ${F(g)}L 마셨어요. 두 사람이 마신 우유는 모두 몇 L일까요?`, 'L'],
        [`빨간 끈은 ${F(f)}m, 파란 끈은 ${F(g)}m예요. 겹치지 않게 이으면 모두 몇 m일까요?`, 'm'],
        [`딸기 ${F(f)}kg과 귤 ${F(g)}kg을 한 바구니에 담았어요. 과일은 모두 몇 kg일까요?`, 'kg'],
    ]);
    return combine(f, g, '+', { q: q.replace('하준가', '하준이가'), unit, isStory: true });
};
const paintSum = (f, g, n) => pic(330, 156, [
    frac(24, 27, F(f), { size: 15 }), strip(LEFT, 10, WIDE, 34, f[1], { filled: f[0] }),
    frac(24, 75, F(g), { size: 15 }), strip(LEFT, 58, WIDE, 34, g[1], { filled: g[0], fill: 'a' }),
    text(24, 127, '합', { size: 15, bold: true }), strip(LEFT, 110, WIDE, 34, n, { from: 0 }),
]);
const lesson1 = {
    warm: [fillCommon],
    explore: {
        say: '위의 두 막대에서 색칠한 부분을 이어 붙이면 얼마나 될까요?', q: '1/2과 1/4을 더한 만큼 맨 아래 막대를 칠하세요.',
        input: 'parts', pic: paintSum([1, 2], [1, 4], 4), a: [0, 1, 2],
        why: { _: '1/2은 맨 아래 막대의 몇 칸과 길이가 같을까요? 거기에 1/4 한 칸을 더 이어요.' }, exp: '1/2은 두 칸, 1/4은 한 칸이라 모두 3칸, 3/4이에요.',
    },
    show: [
        { say: '1/2과 1/3을 더해요. 칸의 크기가 달라서 그대로는 셀 수 없어요.', pic: stripsPic([{ f: [1, 2] }, { f: [1, 3], fill: 'a' }]), eq: '1/2 + 1/3' },
        { say: '두 막대를 6칸으로 똑같이 나누어요. 통분하는 거예요.', pic: stripsPic([{ f: [3, 6], label: '1/2' }, { f: [2, 6], fill: 'a', label: '1/3' }]), eq: '1/2 = 3/6   1/3 = 2/6' },
        { say: '이제 칸의 크기가 같아요. 3칸과 2칸을 이으면 5칸이에요.', pic: parts([1, 2], [1, 3], '+'), eq: '3/6 + 2/6 = 5/6' },
        { say: '분모끼리 더하면 2/5가 돼요. 1/2보다도 작아요. 더했는데 줄어드니 틀린 계산이에요.', pic: stripsPic([{ f: [1, 2] }, { f: [2, 5], fill: 'c' }], { guides: [0.5] }), eq: '2/5 < 1/2' },
        { say: '분모를 두 분모의 곱으로 통분해도 돼요. 답이 약분되면 간단하게 써요.', eq: '1/4 + 1/6 = 6/24 + 4/24 = 10/24 = 5/12' },
    ],
    make: [sumNear, sumApart, sumStory],
    remember: '분모가 다르면 통분해서 칸의 크기를 같게 해요. 그다음 분자끼리만 더해요.',
};

// --- 2. 받아올림이 있는 덧셈
const isOverOne = (x, y) => x + y > 1.01;
const sumOver = (r) => combine(...pairFrom(r, NEAR, (x, y) => isOverOne(x, y)), '+');
const sumOverApart = (r) => combine(...pairFrom(r, DENOMS.filter(([a, b]) => lcm(a, b) <= 24), isOverOne), '+');
const pourPic = (k) => wholesPic([{ count: 2, d: 4, fills: [[3, 'soft'], [k, 'a']], label: '물' }], { h: 44 });
const lesson2 = {
    warm: [sumApart],
    explore: {
        say: '막대 하나가 1컵이에요. 물이 3/4컵 있어요. 1/2컵을 더 부어 볼까요?', q: '물은 모두 몇 컵이 되었나요?',
        tap: { label: '1/4컵씩 붓기', n: 2, pic: pourPic }, a: '1 1/4', pad: 'fraction', unit: '컵',
        why: { '5/8': '막대 하나가 1컵이에요. 한 컵은 4칸이니까 분모는 4예요.', '1/4': '가득 찬 1컵도 세어야 해요.', '4/6': '분모끼리 더하지 않아요. 한 컵이 몇 칸인지 보세요.', _: '가득 찬 컵이 몇 개, 나머지가 몇 칸인지 보세요.' }, exp: '1컵이 가득 차고 1/4컵이 더 있어요. 5/4컵이라고 해도 맞아요.',
    },
    show: [
        { say: '3/4과 2/3를 더해요. 먼저 분모를 12로 통분해요.', pic: stripsPic([{ f: [9, 12], label: '3/4' }, { f: [8, 12], fill: 'a', label: '2/3' }]), eq: '3/4 = 9/12   2/3 = 8/12' },
        { say: '9칸과 8칸을 이으면 17칸이에요. 12칸이 1이니까 1을 넘어요.', pic: wholesPic([{ count: 2, d: 12, fills: [[9, 'soft'], [8, 'a']], label: '합' }]), eq: '9/12 + 8/12 = 17/12' },
        { say: '12칸을 1로 바꾸면 5칸이 남아요. 1과 5/12예요.', pic: wholesPic([{ count: 2, d: 12, solid: 1, fills: [[12, 'soft'], [5, 'a']], label: '합' }]), eq: '17/12 = 1 5/12' },
        { say: '합이 1보다 클지 미리 어림해 보세요. 둘 다 1/2보다 크면 합은 1보다 커요.', pic: stripsPic([{ f: [3, 4] }, { f: [2, 3], fill: 'a' }], { guides: [0.5] }), eq: '3/4 > 1/2, 2/3 > 1/2' },
    ],
    make: [sumOver, sumOverApart],
    types: ['g5-fraction-sum:2', 'g5-wrong-line:2'],
    remember: '통분해서 더한 뒤 분자가 분모보다 크면, 분모만큼을 1로 바꾸어 대분수로 써요.',
};

// --- 3. 대분수의 덧셈
const mixedSum = (wa, f, wb, g) => {
    const { common, a, b } = over(f, g);
    const top = a + b;
    const whole = wa + wb;
    const isOver = top >= common;
    const answer = show([whole * common + top, common]);
    const [x, y] = [mixed(wa, f), mixed(wb, g)];
    const why = {};
    const put = (w, n, d, message) => { const text_ = mixed(w, [n, d]); if (n > 0 && Math.abs(w + n / d - whole - top / common) > 1e-9) { why[text_] = message; why[show([w * d + n, d])] = message; } };
    put(whole, f[0] + g[0], common, `분모만 ${common}으로 바꾸고 분자는 그대로 두었어요. 분자에도 같은 수를 곱해요.`);
    put(whole, f[0] + g[0], f[1] + g[1], '분모끼리 더했어요. 분수 부분은 먼저 통분해야 해요.');
    put(0, top, common, `분수끼리만 더했어요. 자연수 ${wa}과 ${wb}도 더해요.`);
    if (isOver && top > common) put(whole, top - common, common, `분수끼리 더해서 1이 더 생겼어요. 그 1을 자연수에 더했나요?`);
    why[whole] = '자연수끼리만 더했어요. 분수 부분도 더해요.';
    why._ = `자연수는 자연수끼리, 분수는 분수끼리 더해요. 분수의 분모는 ${common}으로 통분해 보세요.`;
    return {
        q: '계산해 보세요.', eq: `${x} + ${y} = □`, a: answer, pad: 'fraction', why,
        steps: [
            askTop(f, common, '앞의'), askTop(g, common, '뒤의'),
            { q: '분수끼리 더하면 분자는 얼마일까요?', eq: `${a}/${common} + ${b}/${common} = □/${common}`, a: top, why: { _: `${a}칸과 ${b}칸을 이어요.` }, exp: isOver ? `${top}/${common}은 1보다 커요. ${show([top, common])}으로 바꿀 수 있어요.` : `분수 부분은 ${top}/${common}이에요.` },
            { q: `자연수끼리 더한 ${whole}과 분수끼리 더한 ${show([top, common])}을 합하면 얼마일까요?`, a: answer, pad: 'fraction', why: { [`${whole} ${top - common}/${common}`]: '분수에서 나온 1도 자연수에 더해요.', [whole]: '분수 부분도 합해요.', _: `${whole}과 ${show([top, common])}을 나란히 합해 보세요.` }, exp: `${wa} + ${wb} = ${whole}이고, 분수까지 합하면 ${answer}이에요.` },
        ],
        exp: `${wa} + ${wb} = ${whole}, ${F(f)} + ${F(g)} = ${show([top, common])}이에요. 합하면 ${answer}이에요.`,
    };
};
const SMALL = [...DENOMS.filter(([a, b]) => lcm(a, b) <= 24), ...NEAR.filter(([, b]) => b <= 8)];
const mixedUnder = (r) => { const [f, g] = pairFrom(r, SMALL, under); return mixedSum(r.int(1, 5), f, r.int(1, 4), g); };
const mixedOver = (r) => { const [f, g] = pairFrom(r, SMALL, isOverOne); return mixedSum(r.int(1, 4), f, r.int(1, 4), g); };
const gatherPic = (k) => (k ? wholesPic([{ count: 3, d: 4, solid: 2, fills: [[4, 'soft'], [4, 'a'], [2, 'soft'], [1, 'a']], label: '합' }])
    : wholesPic([{ count: 2, d: 2, solid: 1, fills: [[3, 'soft']], label: '가' }, { count: 2, d: 4, solid: 1, fills: [[5, 'a']], label: '나' }]));
const lesson3 = {
    warm: [sumOver],
    explore: {
        say: '가 막대는 1 1/2, 나 막대는 1 1/4이에요. 한 줄로 모아 볼까요?', q: '모두 모으면 얼마일까요?',
        tap: { label: '1은 1끼리, 칸은 칸끼리 모으기', n: 1, pic: gatherPic }, a: '2 3/4', pad: 'fraction',
        why: { '2 2/6': '분모끼리 더하지 않아요. 1이 몇 칸인지 보세요.', 2: '1끼리만 모았어요. 남은 칸도 세어요.', '3/4': '1도 두 개 있어요.', _: '1이 몇 개이고, 4칸 가운데 몇 칸이 더 있는지 보세요.' }, exp: '1이 2개, 1/4 칸이 3개라서 2 3/4이에요.',
    },
    show: [
        { say: '1 1/2과 1 2/3를 더해요. 자연수는 자연수끼리, 분수는 분수끼리 모아요.', pic: wholesPic([{ count: 2, d: 6, solid: 1, fills: [[9, 'soft']], label: '1 1/2' }, { count: 2, d: 6, solid: 1, fills: [[10, 'a']], label: '1 2/3' }]), eq: '1 1/2 + 1 2/3' },
        { say: '자연수는 1 + 1 = 2예요. 분수는 통분해서 더하면 7/6이에요.', eq: '3/6 + 4/6 = 7/6' },
        { say: '7/6은 1과 1/6이에요. 이 1을 자연수에 더해요.', pic: wholesPic([{ count: 4, d: 6, solid: 3, fills: [[6, 'soft'], [6, 'a'], [6, 'b'], [1, 'b']], label: '합' }]), eq: '2 + 1 1/6 = 3 1/6' },
        { say: '다른 방법도 있어요. 대분수를 모두 가분수로 바꾸어 더해요.', eq: '3/2 + 5/3 = 9/6 + 10/6 = 19/6' },
        { say: '19/6는 6이 3번 들어가고 1이 남아요. 두 방법의 답이 같아요.', eq: '19/6 = 3 1/6' },
    ],
    make: [mixedUnder, mixedOver],
    types: ['g5-wrong-line:3'],
    remember: '자연수는 자연수끼리, 분수는 통분해서 분수끼리 더해요. 분수의 합이 1을 넘으면 자연수로 올려요.',
};

// --- 4. 진분수의 뺄셈
const isMore = (x, y, f, g) => x - y > 0.03 && !(f[0] === g[0] && f[1] === g[1]);
const takeNear = (r) => combine(...pairFrom(r, NEAR, isMore), '-');
const takeApart = (r) => combine(...pairFrom(r, DENOMS, isMore), '-');
const takeStory = (r) => {
    const [f, g] = pairFrom(r, [...DENOMS, ...NEAR], isMore);
    const name = r.pick(['민지', '준호', '서아', '지우']);
    const [q, unit] = r.pick([
        [`주스가 ${F(f)}L 있었어요. ${name}가 ${F(g)}L를 마셨어요. 남은 주스는 몇 L일까요?`, 'L'],
        [`끈 ${F(f)}m에서 ${F(g)}m를 잘라 썼어요. 남은 끈은 몇 m일까요?`, 'm'],
        [`밀가루 ${F(f)}kg에서 ${F(g)}kg을 빵 만드는 데 썼어요. 남은 밀가루는 몇 kg일까요?`, 'kg'],
    ]);
    return combine(f, g, '-', { q, unit, isStory: true });
};
const cutAway = (k) => pic(330, 60, [range(4).map((i) => rect(LEFT + (WIDE / 4) * i, 14, WIDE / 4, 34, i < 3 - k ? 'soft' : 'white', i >= 3 - k && i < 3 ? 'dash' : 'line')), text(24, 32, '끈', { size: 15 })]);
const lesson4 = {
    warm: [sumApart],
    explore: {
        say: '막대 전체가 1m예요. 끈 3/4m에서 1/2m를 잘라 내요. 1/4m씩 잘라 보세요.', q: '남은 끈은 몇 m일까요?',
        tap: { label: '1/4m씩 잘라 내기', n: 2, pic: cutAway }, a: '1/4', pad: 'fraction', unit: 'm',
        why: { '2/2': '분모끼리, 분자끼리 빼지 않아요. 색칠한 칸을 세어 보세요.', '3/4': '처음 길이예요. 잘라 내고 남은 칸을 세어요.', '1/2': '잘라 낸 길이예요. 남은 칸을 세어요.', _: '전체 4칸 가운데 색칠한 칸이 몇 칸 남았는지 보세요.' }, exp: '1/2m는 1/4m 두 칸이에요. 세 칸에서 두 칸을 빼면 한 칸이 남아요.',
    },
    show: [
        { say: '3/4에서 1/3을 빼요. 칸의 크기가 달라서 바로 뺄 수 없어요.', pic: stripsPic([{ f: [3, 4] }, { f: [1, 3], fill: 'c' }]), eq: '3/4 - 1/3' },
        { say: '덧셈처럼 통분해요. 둘 다 12칸으로 나누면 9칸과 4칸이에요.', pic: stripsPic([{ f: [9, 12], label: '3/4' }, { f: [4, 12], fill: 'c', label: '1/3' }]), eq: '9/12 - 4/12' },
        { say: '9칸에서 4칸을 빼면 5칸이 남아요. 칸의 크기인 분모는 그대로예요.', pic: parts([3, 4], [1, 3], '-'), eq: '9/12 - 4/12 = 5/12' },
        { say: '맞았는지 덧셈으로 확인해요. 남은 것에 뺀 것을 더하면 처음 수가 돼요.', eq: '5/12 + 4/12 = 9/12 = 3/4' },
    ],
    make: [takeNear, takeApart, takeStory],
    types: ['g5-bar-sum:1', 'g5-bar-sum:2'],
    remember: '뺄셈도 먼저 통분해요. 분모는 그대로 두고 분자끼리만 빼요.',
};

// --- 5. 대분수의 뺄셈
const mixedTake = (wa, f, wb, g) => {
    const { common, a, b } = over(f, g);
    const mustBorrow = a < b;
    const [w, top] = mustBorrow ? [wa - wb - 1, a + common - b] : [wa - wb, a - b];
    const total = w + top / common;
    const answer = show([w * common + top, common]);
    const [x, y] = [mixed(wa, f), mixed(wb, g)];
    const why = {};
    const put = (whole, n, d, message) => { if (n > 0 && whole >= 0 && d > 1 && Math.abs(whole + n / d - total) > 1e-9) { why[mixed(whole, [n, d])] = message; why[show([whole * d + n, d])] = message; } };
    put(wa - wb, Math.abs(f[0] - g[0]), common, `분모만 ${common}으로 바꾸고 분자는 그대로 두었어요. 분자에도 같은 수를 곱해요.`);
    put(wa - wb, Math.abs(f[0] - g[0]), Math.abs(f[1] - g[1]), '분모끼리 뺐어요. 분수 부분은 먼저 통분해야 해요.');
    if (mustBorrow) {
        put(wa - wb, b - a, common, '분수 부분을 거꾸로 뺐어요. 앞의 분수가 작으면 자연수에서 1을 빌려 와야 해요.');
        put(wa - wb, top, common, '분수는 잘 뺐어요. 1을 빌려 왔으니 자연수가 1 작아졌어요.');
        put(wa - wb - 1, b - a, common, '1을 빌려 왔으면 분자에도 그만큼 더한 다음 빼야 해요.');
    } else put(0, top, common, '분수끼리만 뺐어요. 자연수 부분도 써요.');
    why._ = mustBorrow ? `분모를 ${common}으로 통분하면 앞의 분수가 더 작아요. 자연수에서 1을 빌려 오세요.` : `자연수는 자연수끼리, 분수는 분모 ${common}으로 통분해서 분수끼리 빼요.`;
    return {
        q: '계산해 보세요.', eq: `${x} - ${y} = □`, a: answer, pad: 'fraction', why,
        steps: [
            askTop(f, common, '앞의'), askTop(g, common, '뒤의'),
            mustBorrow
                ? { q: `${a}에서 ${b}을 뺄 수 없어요. ${wa}에서 1을 빌려 ${common}/${common}으로 바꾸면 분자는 얼마일까요?`, eq: `${wa} ${a}/${common} = ${wa - 1} □/${common}`, a: a + common, pic: wa <= 3 ? wholesPic([{ count: wa + 1, d: common, solid: wa, fills: [[wa * common + a, 'soft']], label: '전' }, { count: wa + 1, d: common, solid: wa - 1, fills: [[wa * common + a, 'soft']], label: '후' }]) : undefined, why: { [common]: `원래 있던 ${a}칸도 더해요.`, [a + 10]: `1은 10칸이 아니라 ${common}칸이에요.`, _: `1은 ${common}칸이에요. 원래 있던 ${a}칸과 합해요.` }, exp: `${common} + ${a} = ${a + common}이에요. 자연수는 ${wa - 1}이 돼요.` }
                : { q: '분수끼리 빼면 분자는 얼마일까요?', eq: `${a}/${common} - ${b}/${common} = □/${common}`, a: a - b, why: { _: `${a}칸에서 ${b}칸을 빼요.` }, exp: `분수 부분은 ${a - b}/${common}이에요.` },
            mustBorrow
                ? { q: '이제 자연수끼리, 분수끼리 빼면 얼마일까요?', eq: `${wa - 1} ${a + common}/${common} - ${wb} ${b}/${common} = □`, a: answer, pad: 'fraction', why: { _: `자연수는 ${wa - 1} - ${wb}, 분자는 ${a + common} - ${b}이에요.` }, exp: `${answer}이에요.` }
                : { q: `자연수끼리 빼고 분수를 붙이면 얼마일까요?`, a: answer, pad: 'fraction', why: { _: `자연수는 ${wa} - ${wb}이에요. 뒤에 분수를 붙여요.` }, exp: `${wa} - ${wb} = ${wa - wb}이니까 ${answer}이에요.` },
        ],
        exp: mustBorrow
            ? `${x} = ${wa - 1} ${a + common}/${common}으로 바꾸어 ${wb} ${b}/${common}을 빼면 ${answer}이에요.`
            : `${wa} - ${wb} = ${wa - wb}, ${a}/${common} - ${b}/${common} = ${a - b}/${common}이에요. 합하면 ${answer}이에요.`,
    };
};
const takeMixed = (r) => { const [f, g] = pairFrom(r, SMALL, isMore); const wb = r.int(1, 4); return mixedTake(wb + r.int(1, 4), f, wb, g); };
const borrowMixed = (r) => { const [f, g] = pairFrom(r, SMALL, (x, y) => y - x > 0.03); const wb = r.int(1, 3); return mixedTake(wb + r.int(1, 3), f, wb, g); };
const cakePic = (k) => wholesPic([{ count: 3, d: 4, solid: k ? 1 : 2, fills: k > 1 ? [[4, 'soft'], [1, 'soft'], [3, 'gone'], [1, 'soft']] : [[9, 'soft']], label: '' }], { h: 44 });
const lesson5 = {
    warm: [takeApart],
    explore: {
        say: '똑같은 케이크가 2 1/4개 있어요. 이 가운데 3/4개를 먹으려고 해요.', q: '남은 케이크는 몇 개일까요? × 표를 한 칸은 먹은 곳이에요.',
        tap: { label: '케이크 하나를 4조각으로 자르고 먹기', n: 2, pic: cakePic }, a: '1 1/2', pad: 'fraction', unit: '개',
        why: { '2 2/4': '하나를 잘라서 먹었어요. 자르지 않은 케이크는 몇 개인가요?', '1 1/4': '잘린 케이크에 남은 한 조각도 세어요.', '2/4': '자르지 않은 케이크도 세어요.', _: '자르지 않은 케이크와 남은 조각을 모두 세어 보세요.' }, exp: '자르지 않은 1개와 2조각이 남아요. 2/4는 1/2과 같으니 1 1/2개예요.',
    },
    show: [
        { say: '분수끼리 뺄 수 있으면 자연수끼리, 분수끼리 빼면 돼요.', pic: wholesPic([{ count: 3, d: 6, solid: 2, fills: [[15, 'soft']], label: '2 1/2' }, { count: 3, d: 6, solid: 1, fills: [[8, 'c']], label: '1 1/3' }]), eq: '2 3/6 - 1 2/6 = 1 1/6' },
        { say: '2 1/3에서 1 1/2을 빼 볼까요? 통분하면 2칸에서 3칸을 빼야 해서 모자라요.', pic: wholesPic([{ count: 3, d: 6, solid: 2, fills: [[14, 'soft']], label: '2 1/3' }, { count: 3, d: 6, solid: 1, fills: [[9, 'c']], label: '1 1/2' }]), eq: '2 2/6 - 1 3/6' },
        { say: '자연수에서 1을 빌려 6칸으로 잘라요. 원래 2칸과 합하면 8칸이 돼요.', pic: wholesPic([{ count: 3, d: 6, solid: 1, fills: [[14, 'soft']], label: '2 1/3' }]), eq: '2 2/6 = 1 8/6' },
        { say: '이제 뺄 수 있어요. 1에서 1을 빼고, 8칸에서 3칸을 빼면 5칸이 남아요.', pic: wholesPic([{ count: 3, d: 6, solid: 1, fills: [[9, 'gone'], [5, 'soft']], label: '남음' }]), eq: '1 8/6 - 1 3/6 = 5/6' },
        { say: '가분수로 바꾸어 빼도 답이 같아요. 편한 방법을 고르세요.', eq: '7/3 - 3/2 = 14/6 - 9/6 = 5/6' },
    ],
    make: [takeMixed, borrowMixed],
    types: ['g5-fraction-sum:3'],
    remember: '분수끼리 뺄 수 없으면 자연수에서 1을 빌려 와요. 빌려 온 만큼 자연수는 1 작아져요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
