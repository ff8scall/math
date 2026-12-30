import { circle, line, part, pic, range, rect, text, things, withParticle } from '../kit.js';
import { blockPic, framePic, framesPic, heap, many, onesOf, rowPic, takeBlocks, tensOf, twoBlocks } from './pics2.js';

// --- 1. 두 자리 수 더하기
const addOnes = (r) => {
    const [a, b] = r.until(() => [r.int(21, 88), r.int(2, 8)], ([x, y]) => onesOf(x) > 0 && onesOf(x) + y < 10);
    const [t, o, total] = [tensOf(a), onesOf(a), a + b];
    return {
        q: '더하면 얼마일까요?', eq: `${a} + ${b} = □`, pic: twoBlocks(a, b, { sign: '+' }), a: total,
        why: {
            [total - 1]: '낱개를 다시 세어 보세요. 하나가 모자라요.', [total + 1]: '낱개를 다시 세어 보세요. 하나가 더 많아요.',
            [a - b]: '빼기를 했어요. +는 더하라는 표시예요.',
            [o + b]: '낱개만 더했어요. 긴 막대도 세어 주세요.',
            [a + b * 10]: `${b}은 낱개예요. 낱개는 낱개끼리 더해요.`,
            _: '작은 네모끼리 먼저 더해 보세요.',
        },
        steps: [
            { q: '낱개끼리 더하면 몇일까요?', eq: `${o} + ${b} = □`, a: o + b, why: { _: '작은 네모를 모두 세어 보세요.' }, exp: `낱개는 ${o + b}개예요.` },
            { q: '긴 막대는 몇 개일까요?', a: t, unit: '개', why: { [t * 10]: '긴 막대의 수만 세어요.', _: '긴 막대를 하나씩 세어 보세요.' }, exp: `긴 막대는 ${t}개 그대로예요.` },
            { q: `묶음 ${t}개와 낱개 ${o + b}개는 얼마일까요?`, a: total, why: { [t + o + b]: '긴 막대 하나는 10개예요.', _: '묶음의 수를 앞에, 낱개의 수를 뒤에 써요.' }, exp: `${a} + ${b} = ${total}이에요.` },
        ],
        exp: `낱개끼리 ${o} + ${b} = ${o + b}. 답은 ${total}이에요.`,
    };
};
const addTens = (r) => {
    const isRound = r.int(1, 3) === 1;
    const [a, b] = r.until(() => (isRound ? [r.int(1, 6) * 10, r.int(1, 6) * 10] : [r.int(11, 67), r.int(11, 67)]), ([x, y]) => x !== y && x + y < 100 && (isRound || (onesOf(x) > 0 && onesOf(y) > 0 && onesOf(x) + onesOf(y) < 10)));
    const [ta, oa, tb, ob, total] = [tensOf(a), onesOf(a), tensOf(b), onesOf(b), a + b];
    return {
        q: '더하면 얼마일까요?', eq: `${a} + ${b} = □`, pic: twoBlocks(a, b, { sign: '+' }), a: total,
        why: {
            ...(isRound ? {} : { [total - 1]: '낱개를 다시 더해 보세요.', [total + 1]: '낱개를 다시 더해 보세요.' }),
            [total - 10]: '긴 막대를 다시 세어 보세요.', [total + 10]: '긴 막대를 다시 세어 보세요.',
            [Math.abs(a - b)]: '빼기를 했어요. +는 더하라는 표시예요.',
            [ta + tb]: '긴 막대의 수만 더했어요. 긴 막대 하나는 10개예요.',
            ...(isRound ? { [a]: '아직 더하지 않았어요. 두 수의 긴 막대를 모두 세어요.' } : { [oa + ob]: '낱개만 더했어요. 긴 막대도 더해 주세요.', [a + ob]: '낱개만 더했어요. 긴 막대도 더해 주세요.' }),
            _: '긴 막대끼리, 작은 네모끼리 더해 보세요.',
        },
        steps: [
            ...(isRound ? [] : [{ q: '낱개끼리 더하면 몇일까요?', eq: `${oa} + ${ob} = □`, a: oa + ob, why: { _: '작은 네모를 모두 세어 보세요.' }, exp: `낱개는 ${oa + ob}개예요.` }]),
            { q: '긴 막대끼리 더하면 몇 개일까요?', eq: `${ta} + ${tb} = □`, a: ta + tb, unit: '개', why: { [(ta + tb) * 10]: '긴 막대의 수만 세어요.', _: '양쪽의 긴 막대를 모두 세어 보세요.' }, exp: `긴 막대는 ${ta + tb}개예요.` },
            { q: isRound ? `10개씩 묶음 ${ta + tb}개는 얼마일까요?` : `묶음 ${ta + tb}개와 낱개 ${oa + ob}개는 얼마일까요?`, a: total, why: { _: isRound ? '10, 20, 30으로 세어 보세요.' : '묶음의 수를 앞에, 낱개의 수를 뒤에 써요.' }, exp: `${a} + ${b} = ${total}이에요.` },
        ],
        exp: isRound ? `긴 막대가 ${ta + tb}개라서 ${total}이에요.` : `묶음은 묶음끼리, 낱개는 낱개끼리 더하면 ${total}이에요.`,
    };
};
const lesson1 = {
    warm: [{ q: '모두 몇 개일까요?', pic: blockPic(35), a: 35, unit: '개', why: { 53: '긴 막대의 수를 앞에 써요.', 8: '긴 막대 하나는 10개예요.', _: '긴 막대는 10, 20, 30으로 세어요.' }, exp: '묶음 3개와 낱개 5개는 35예요.' }],
    explore: {
        say: '24에 낱개 3개를 더 놓아 보세요.', q: '모두 몇 개가 되었나요?', tap: { label: '낱개 1개 놓기', n: 3, pic: (k) => blockPic(24 + k, { extra: k }) }, a: 27, unit: '개',
        why: { 54: '3개는 낱개예요. 긴 막대는 그대로 2개예요.', 7: '낱개만 세었어요. 긴 막대도 세어 주세요.', _: '24 다음부터 25, 26으로 세어 보세요.' }, exp: '낱개가 7개가 되어 27이에요.',
    },
    show: [
        { say: '24에 3을 더해요.', pic: twoBlocks(24, 3, { sign: '+' }), eq: '24 + 3 = □' },
        { say: '낱개끼리 더하면 7이에요. 긴 막대는 그대로예요.', pic: blockPic(27, { extra: 3 }), eq: '24 + 3 = 27' },
        { say: '이번에는 23에 14를 더해요.', pic: twoBlocks(23, 14, { sign: '+' }), eq: '23 + 14 = □' },
        { say: '낱개끼리 더하면 7개예요.', pic: twoBlocks(23, 14, { sign: '+' }), eq: '3 + 4 = 7' },
        { say: '긴 막대끼리 더하면 3개예요. 모두 37이에요.', pic: blockPic(37), eq: '23 + 14 = 37' },
        { say: '몇십끼리도 똑같아요. 긴 막대가 5개예요.', pic: twoBlocks(30, 20, { sign: '+' }), eq: '30 + 20 = 50' },
    ],
    make: [addOnes, addTens],
    remember: '묶음은 묶음끼리, 낱개는 낱개끼리 더해요.',
};

// --- 2. 두 자리 수 빼기
const takeOnes = (r) => {
    const [a, b] = r.until(() => [r.int(23, 89), r.int(2, 8)], ([x, y]) => onesOf(x) > y);
    const [t, o, left] = [tensOf(a), onesOf(a), a - b];
    return {
        q: '빼면 얼마일까요?', eq: `${a} - ${b} = □`, pic: blockPic(a), a: left,
        why: {
            [left - 1]: '낱개를 다시 세어 보세요. 하나를 더 뺐어요.', [left + 1]: '낱개를 다시 세어 보세요. 하나를 덜 뺐어요.',
            [a + b]: '더하기를 했어요. -는 빼라는 표시예요.',
            [o - b]: '긴 막대도 남아 있어요.',
            [a - b * 10]: `${b}은 낱개예요. 낱개에서 빼요.`,
            _: `작은 네모 ${b}개를 손가락으로 가리고 세어 보세요.`,
        },
        steps: [
            { q: '낱개끼리 빼면 몇일까요?', eq: `${o} - ${b} = □`, pic: takeBlocks(a, b), a: o - b, why: { _: '줄을 긋지 않은 작은 네모를 세어 보세요.' }, exp: `낱개는 ${o - b}개가 남아요.` },
            { q: '긴 막대는 몇 개일까요?', pic: takeBlocks(a, b), a: t, unit: '개', why: { _: '긴 막대는 빼지 않았어요. 그대로 세어요.' }, exp: `긴 막대는 ${t}개 그대로예요.` },
            { q: `묶음 ${t}개와 낱개 ${o - b}개는 얼마일까요?`, pic: takeBlocks(a, b), a: left, why: { _: '묶음의 수를 앞에, 낱개의 수를 뒤에 써요.' }, exp: `${a} - ${b} = ${left}이에요.` },
        ],
        exp: `낱개끼리 ${o} - ${b} = ${o - b}. 답은 ${left}이에요.`,
    };
};
const takeTens = (r) => {
    const isRound = r.int(1, 3) === 1;
    const [a, b] = r.until(() => (isRound ? [r.int(3, 9) * 10, r.int(1, 8) * 10] : [r.int(22, 99), r.int(11, 88)]), ([x, y]) => tensOf(x) > tensOf(y) && (isRound || (onesOf(y) > 0 && onesOf(x) >= onesOf(y))));
    const [ta, oa, tb, ob, left] = [tensOf(a), onesOf(a), tensOf(b), onesOf(b), a - b];
    return {
        q: '빼면 얼마일까요?', eq: `${a} - ${b} = □`, pic: blockPic(a), a: left,
        why: {
            ...(isRound ? {} : { [left - 1]: '낱개를 다시 빼 보세요.', [left + 1]: '낱개를 다시 빼 보세요.' }),
            [left - 10]: '긴 막대를 다시 빼 보세요.', [left + 10]: '긴 막대를 다시 빼 보세요.',
            [a + b]: '더하기를 했어요. -는 빼라는 표시예요.',
            [ta - tb]: '긴 막대의 수만 뺐어요. 긴 막대 하나는 10개예요.',
            [a - ob]: isRound ? '아직 빼지 않았어요. 긴 막대를 빼 보세요.' : '낱개만 뺐어요. 긴 막대도 빼 주세요.',
            [a - tb * 10]: '긴 막대만 뺐어요. 낱개도 빼 주세요.',
            _: '긴 막대끼리, 작은 네모끼리 빼 보세요.',
        },
        steps: [
            ...(isRound ? [] : [{ q: '낱개끼리 빼면 몇일까요?', eq: `${oa} - ${ob} = □`, pic: takeBlocks(a, b), a: oa - ob, why: { _: '줄을 긋지 않은 작은 네모를 세어요. 없으면 0이에요.' }, exp: `낱개는 ${oa - ob}개예요.` }]),
            { q: '긴 막대끼리 빼면 몇 개일까요?', eq: `${ta} - ${tb} = □`, pic: takeBlocks(a, b), a: ta - tb, unit: '개', why: { _: '줄을 긋지 않은 긴 막대를 세어 보세요.' }, exp: `긴 막대는 ${ta - tb}개가 남아요.` },
            { q: isRound ? `10개씩 묶음 ${ta - tb}개는 얼마일까요?` : `묶음 ${ta - tb}개와 낱개 ${oa - ob}개는 얼마일까요?`, pic: takeBlocks(a, b), a: left, why: { _: isRound ? '10, 20, 30으로 세어 보세요.' : '묶음의 수를 앞에, 낱개의 수를 뒤에 써요.' }, exp: `${a} - ${b} = ${left}이에요.` },
        ],
        exp: isRound ? `긴 막대가 ${ta - tb}개 남아서 ${left}이에요.` : `묶음은 묶음끼리, 낱개는 낱개끼리 빼면 ${left}이에요.`,
    };
};
const lesson2 = {
    warm: [addOnes],
    explore: {
        say: '27에서 낱개 3개를 덜어 내 보세요.', q: '몇 개가 남았나요?', tap: { label: '낱개 1개 덜어 내기', n: 3, pic: (k) => takeBlocks(27, k) }, a: 24, unit: '개',
        why: { 4: '긴 막대도 남아 있어요.', 27: '줄을 그은 것은 빼고 세어요.', 30: '더 놓은 것이 아니라 덜어 냈어요.', _: '줄을 긋지 않은 것만 세어 보세요.' }, exp: '낱개가 4개 남아서 24예요.',
    },
    show: [
        { say: '27에서 3을 빼요. 낱개끼리 빼요.', pic: takeBlocks(27, 3), eq: '7 - 3 = 4' },
        { say: '긴 막대는 그대로라서 24가 남아요.', pic: blockPic(24), eq: '27 - 3 = 24' },
        { say: '이번에는 36에서 14를 빼요.', pic: blockPic(36), eq: '36 - 14 = □' },
        { say: '낱개 4개와 긴 막대 1개를 덜어 내요.', pic: takeBlocks(36, 14), eq: '6 - 4 = 2   3 - 1 = 2' },
        { say: '긴 막대 2개와 낱개 2개가 남아요.', pic: blockPic(22), eq: '36 - 14 = 22' },
        { say: '몇십끼리도 똑같아요. 긴 막대만 빼요.', pic: takeBlocks(50, 20), eq: '50 - 20 = 30' },
    ],
    make: [takeOnes, takeTens],
    types: ['g1-two-digits:2', 'g1-two-digits:3'],
    remember: '묶음은 묶음끼리, 낱개는 낱개끼리 빼요.',
};

// --- 3. 세 수의 덧셈과 뺄셈
const FRUITS = ['🍎', '🍊', '🍓', '🍋', '🍇', '🍑'];
const addThree = (r) => {
    const [a, b, c] = r.until(() => [r.int(1, 5), r.int(1, 5), r.int(1, 5)], (n) => n[0] + n[1] + n[2] <= 9 && n[0] + n[1] + n[2] >= 5);
    const icons = r.shuffle(FRUITS).slice(0, 3);
    const total = a + b + c;
    return {
        q: '세 수를 더하면 얼마일까요?', eq: `${a} + ${b} + ${c} = □`, pic: rowPic([[icons[0], a], [icons[1], b], [icons[2], c]]), a: total,
        why: {
            [total - 1]: '하나를 빠뜨렸어요. 짚으며 다시 세어 보세요.', [total + 1]: '하나를 더 세었어요. 짚으며 다시 세어 보세요.',
            [b + c]: '맨 앞의 수도 더해 주세요.', [a + b]: `앞의 두 수만 더했어요. ${c}도 더해 주세요.`,
            _: '앞의 두 수를 먼저 더해 보세요.',
        },
        steps: [
            { q: '앞의 두 수를 먼저 더해요.', eq: `${a} + ${b} = □`, pic: rowPic([[icons[0], a], [icons[1], b]]), a: a + b, why: { _: `${a} 다음부터 ${b}만큼 더 세어 보세요.` }, exp: `${a} + ${b} = ${a + b}이에요.` },
            { q: '여기에 남은 수를 더해요.', eq: `${a + b} + ${c} = □`, a: total, why: { [a + b]: `아직 ${c}을 더하지 않았어요.`, _: `${a + b} 다음부터 ${c}만큼 더 세어 보세요.` }, exp: `${a + b} + ${c} = ${total}이에요.` },
        ],
        exp: `${a} + ${b} = ${a + b}, ${a + b} + ${c} = ${total}이에요.`,
    };
};
const takeTwice = (r) => {
    const [a, b, c] = r.until(() => [r.int(6, 9), r.int(1, 5), r.int(1, 5)], (n) => n[0] - n[1] - n[2] >= 1);
    const icon = r.pick(FRUITS);
    const left = a - b - c;
    return {
        q: '차례대로 빼면 얼마일까요?', eq: `${a} - ${b} - ${c} = □`, pic: rowPic([[icon, a]]), a: left,
        why: {
            [left - 1]: '하나를 더 뺐어요. 다시 해 보세요.', [left + 1]: '하나를 덜 뺐어요. 다시 해 보세요.',
            [a - b + c]: `${c}은 더하지 않고 빼요. 앞에서부터 차례대로 해요.`,
            [a + b + c]: '모두 더했어요. -는 빼라는 표시예요.',
            [a - b]: `한 번만 뺐어요. ${c}도 빼 주세요.`,
            _: '앞의 두 수를 먼저 계산해 보세요.',
        },
        steps: [
            { q: `먼저 ${b}을 빼요.`, eq: `${a} - ${b} = □`, pic: rowPic([[icon, a]], { gone: b }), a: a - b, why: { _: '남아 있는 과일을 세어 보세요.' }, exp: `${a} - ${b} = ${a - b}이에요.` },
            { q: `남은 것에서 ${c}을 더 빼요.`, eq: `${a - b} - ${c} = □`, pic: rowPic([[icon, a]], { gone: b + c }), a: left, why: { _: '남아 있는 과일을 세어 보세요.' }, exp: `${a - b} - ${c} = ${left}이에요.` },
        ],
        exp: `${a} - ${b} = ${a - b}, ${a - b} - ${c} = ${left}이에요.`,
    };
};
const FRUIT3 = [['🍎', 2], ['🍊', 3], ['🍓', 1]];
const lesson3 = {
    warm: [{ q: '더하면 얼마일까요?', eq: '4 + 3 = □', pic: rowPic([['🍎', 4], ['🍊', 3]]), a: 7, why: { 1: '빼기를 했어요. +는 더하라는 표시예요.', _: '4 다음부터 3만큼 더 세어 보세요.' }, exp: '4 + 3 = 7이에요.' }],
    explore: {
        say: '사과 2개, 귤 3개, 딸기 1개를 놓아요.', q: '과일은 모두 몇 개일까요?', tap: { label: '다음 과일 놓기', n: 3, pic: (k) => rowPic(FRUIT3.slice(0, k)) }, a: 6, unit: '개',
        why: { 3: '과일의 수를 세어요. 하나씩 짚어 보세요.', 5: '딸기도 세어 주세요.', _: '왼쪽부터 하나씩 짚으며 세어 보세요.' }, exp: '2개, 3개, 1개를 모으면 6개예요.',
    },
    show: [
        { say: '세 수를 더해요. 앞의 두 수를 먼저 더해요.', pic: rowPic(FRUIT3.slice(0, 2)), eq: '2 + 3 = 5' },
        { say: '5에 남은 1을 더하면 6이에요.', pic: rowPic(FRUIT3), eq: '2 + 3 + 1 = 6' },
        { say: '빼기도 앞에서부터 해요. 8에서 2를 빼요.', pic: rowPic([['🍓', 8]], { gone: 2 }), eq: '8 - 2 = 6' },
        { say: '남은 6에서 3을 더 빼면 3이에요.', pic: rowPic([['🍓', 8]], { gone: 5 }), eq: '8 - 2 - 3 = 3' },
    ],
    make: [addThree, takeTwice],
    types: ['g1-three-numbers:2'],
    remember: '세 수는 앞에서부터 차례대로 계산해요.',
};

// --- 4. 10이 되는 더하기
const paintTen = (n) => pic(230, 92, range(10).flatMap((i) => {
    const [x, y] = [5 + (i % 5) * 42, 4 + Math.floor(i / 5) * 42];
    return i < n ? [rect(x, y, 42, 42, 'white'), circle(x + 21, y + 21, 15, 'a')] : [part(i, rect(x, y, 42, 42, 'white'), `${i + 1}번째 칸`)];
}), { px: 290 });
const fillTen = (r) => {
    const n = r.int(1, 9);
    const rest = 10 - n;
    return {
        q: '10이 되려면 얼마를 더해야 할까요?', eq: `${n} + □ = 10`, pic: framePic(many('a', n)), a: rest,
        why: {
            [rest - 1]: '아직 10이 안 돼요. 빈칸을 다시 세어 보세요.', [rest + 1]: '10보다 커져요. 빈칸을 다시 세어 보세요.',
            [n]: `${n}은 이미 있는 수예요. 빈칸을 세어 보세요.`, 10: '10은 모두 찼을 때의 수예요. 빈칸을 세어 보세요.',
            _: '비어 있는 칸이 몇 칸인지 세어 보세요.',
        },
        steps: [
            { q: '동그라미는 몇 개일까요?', a: n, unit: '개', why: { [rest]: '빈칸의 수예요. 동그라미를 세어요.', _: '윗줄은 모두 5칸이에요.' }, exp: `동그라미가 ${n}개 있어요.` },
            { q: '빈칸은 몇 칸일까요?', a: rest, unit: '칸', why: { [n]: '동그라미의 수예요. 빈칸을 세어요.', _: '빈칸을 하나씩 짚으며 세어 보세요.' }, exp: `${rest}칸을 더 채우면 10이에요.` },
        ],
        exp: `${n} + ${rest} = 10이에요.`,
    };
};
const pickTen = (r) => {
    const a = r.int(1, 9);
    const pairs = r.shuffle([[a, 10 - a], ...r.shuffle(range(8, 1).flatMap((x) => [[x, 9 - x], [x, 8 - x]]).filter(([x, y]) => y > 0 && x !== a && y !== 10 - a)).slice(0, 2)]);
    const name = ([x, y]) => `${x} + ${y}`;
    const isTen = ([x, y]) => x + y === 10;
    return {
        q: '더해서 10이 되는 것은 무엇일까요?', choices: pairs.map(name), a: name(pairs.find(isTen)),
        why: Object.fromEntries(pairs.filter((p) => !isTen(p)).map((p) => [name(p), `${p[0]}에서 ${p[1]}만큼 더 세면 ${p[0] + p[1]}이에요. 10이 아니에요.`])),
        steps: pairs.map((p) => ({
            q: '몇일까요?', eq: `${name(p)} = □`, pic: framesPic(many('a', p[0]), many('b', p[1])), a: p[0] + p[1],
            why: { _: `${p[0]} 다음부터 ${p[1]}만큼 더 세어 보세요.` }, exp: isTen(p) ? `${name(p)} = 10. 10이 되는 짝이에요.` : `${name(p)} = ${p[0] + p[1]}이에요. 10이 아니에요.`,
        })),
        exp: `${name(pairs.find(isTen))} = 10이에요.`,
    };
};
const tenPairs = pic(330, 146, range(5, 1).flatMap((n) => [
    ...range(10).map((i) => circle(70 + i * 22, 14 + (n - 1) * 29, 9, i < n ? 'a' : 'b')),
    text(34, 14 + (n - 1) * 29, n, { size: 18, bold: true }), text(300, 14 + (n - 1) * 29, 10 - n, { size: 18, bold: true }),
]));
const lesson4 = {
    warm: [addThree],
    explore: {
        say: '열 칸에 동그라미가 7개 있어요.', q: '10이 되게 빈칸을 모두 칠해 보세요.', input: 'parts', pic: paintTen(7), a: [7, 8, 9],
        why: { _: '아직 빈칸이 있어요. 남은 칸도 칠해 보세요.' }, exp: '7에 3을 더해서 10이 되었어요.',
    },
    show: [
        { say: '7개가 있어요. 10이 되려면 3개가 더 있어야 해요.', pic: framePic(many('a', 7)), eq: '7 + □ = 10' },
        { say: '3개를 더하면 열 칸이 꽉 차요.', pic: framePic(many('a', 7) + many('b', 3)), eq: '7 + 3 = 10' },
        { say: '순서를 바꾸어 더해도 10이에요.', pic: framePic(many('b', 3) + many('a', 7)), eq: '3 + 7 = 10' },
        { say: '10이 되는 짝꿍들이에요. 소리 내어 읽어 보세요.', pic: tenPairs },
    ],
    make: [fillTen, pickTen],
    types: ['g1-make-ten:2'],
    remember: '1과 9, 2와 8, 3과 7, 4와 6, 5와 5는 10이에요.',
};

// --- 5. 10에서 빼기
const fromTen = (r) => {
    const n = r.int(1, 9);
    const left = 10 - n;
    return {
        q: '10에서 빼면 얼마일까요?', eq: `10 - ${n} = □`, pic: framePic(many('a', 10)), a: left,
        why: {
            [left - 1]: '하나를 더 뺐어요. 다시 세어 보세요.', [left + 1]: '하나를 덜 뺐어요. 다시 세어 보세요.',
            [n]: `${n}은 뺀 수예요. 남은 수를 찾아요.`, 10: '아직 빼지 않았어요.', [10 + n]: '더하기를 했어요. -는 빼라는 표시예요.',
            _: `${n}과 짝이 되어 10을 만드는 수를 떠올려 보세요.`,
        },
        steps: [
            { q: `${n}개를 뺐어요. 몇 개가 남았나요?`, pic: framePic(many('a', left) + many('x', n)), a: left, unit: '개', why: { [n]: '줄을 그은 것은 뺀 것이에요.', _: '줄을 긋지 않은 것을 세어 보세요.' }, exp: `${left}개가 남았어요.` },
            { q: '10이 되는 짝꿍을 찾아요.', eq: `${n} + □ = 10`, pic: framePic(many('b', n)), a: left, why: { _: '빈칸을 세어 보세요.' }, exp: `${n}과 ${left}이 짝이라서 10 - ${n} = ${left}이에요.` },
        ],
        exp: `10은 ${n}과 ${left}이에요. ${n}을 빼면 ${left}이 남아요.`,
    };
};
const takenAway = (r) => {
    const left = r.int(1, 9);
    const n = 10 - left;
    const [icon, story] = r.pick([['🍓', '딸기 10개 중에서 몇 개를 먹었어요.'], ['🎈', '풍선 10개 중에서 몇 개가 터졌어요.'], ['🍬', '사탕 10개 중에서 몇 개를 동생에게 주었어요.']]);
    return {
        q: `${story} ${left}개가 남았어요. 없어진 것은 몇 개일까요?`, eq: `10 - □ = ${left}`, pic: rowPic([[icon, left]], { gap: 32 }), a: n, unit: '개',
        why: {
            [n - 1]: `그러면 ${left + 1}개가 남아요. 다시 생각해 보세요.`, [n + 1]: `그러면 ${left - 1}개가 남아요. 다시 생각해 보세요.`,
            [left]: `${left}은 남은 수예요. 없어진 수를 찾아요.`, 10: '10개는 처음에 있던 수예요.', [10 + left]: '더하지 않아요. 10개 중에서 없어졌어요.',
            _: `${left}과 짝이 되어 10을 만드는 수를 떠올려 보세요.`,
        },
        steps: [
            { q: '처음에는 몇 개가 있었나요?', a: 10, unit: '개', why: { [left]: '지금 남은 수예요. 처음의 수를 찾아요.', _: '이야기의 맨 앞에 나와요.' }, exp: '처음에는 10개였어요.' },
            { q: '빈자리는 몇 개일까요?', pic: rowPic([[icon, 10]], { gone: n, gap: 32 }), a: n, unit: '개', why: { [left]: '남은 것의 수예요. 빈자리를 세어요.', _: '빈 동그라미를 하나씩 세어 보세요.' }, exp: `${n}개가 없어졌어요.` },
        ],
        exp: `10 - ${n} = ${left}이에요.`,
    };
};
const lesson5 = {
    warm: [fillTen],
    explore: {
        say: '풍선 10개 중에서 4개를 터뜨려 보세요.', q: '풍선이 몇 개 남았나요?', tap: { label: '풍선 하나 터뜨리기', n: 4, pic: (k) => rowPic([['🎈', 10]], { gone: k, gap: 32 }) }, a: 6, unit: '개',
        why: { 4: '4는 터진 풍선의 수예요. 남은 풍선을 세어요.', 10: '10은 처음 풍선의 수예요. 남은 풍선을 세어요.', _: '남은 풍선을 하나씩 세어 보세요.' }, exp: '10개에서 4개가 없어져 6개예요.',
    },
    show: [
        { say: '10개에서 4개를 빼면 6개가 남아요.', pic: framePic(many('a', 6) + many('x', 4)), eq: '10 - 4 = 6' },
        { say: '4와 6은 10이 되는 짝꿍이에요.', pic: framePic(many('a', 6) + many('b', 4)), eq: '6 + 4 = 10' },
        { say: '그래서 6을 빼면 4가 남아요.', pic: framePic(many('b', 4) + many('x', 6)), eq: '10 - 6 = 4' },
        { say: '10에서 빼는 것은 짝꿍을 찾는 거예요.', eq: '3과 7   →   10 - 3 = 7' },
    ],
    make: [fromTen, takenAway],
    types: ['g1-make-ten:3'],
    remember: '10에서 4를 빼면 4의 짝꿍인 6이 남아요.',
};

// --- 6. 10을 만들어 더하기
// Three groups of counters. at: the two places joined by a line under them.
const threePic = (list, at) => pic(330, at ? 104 : 82, [
    list.flatMap((n, i) => range(n).map((k) => circle(30 + i * 108 + (k % 3) * 27, 14 + Math.floor(k / 3) * 26, 11, ['a', 'b', 'c'][i]))),
    ...(at ? [line(30 + at[0] * 108, 84, 84 + at[0] * 108, 84, 'help'), line(30 + at[1] * 108, 84, 84 + at[1] * 108, 84, 'help'), text(57 + at[0] * 108, 97, '10이 되는', { size: 13, tone: 'help' }), text(57 + at[1] * 108, 97, '짝꿍', { size: 13, tone: 'help' })] : []),
]);
const sumOf3 = (r, order) => {
    const a = r.int(1, 9);
    const c = r.until(() => r.int(1, 9), (v) => v !== a && v !== 10 - a);
    const made = [[a, 10 - a, c], [c, a, 10 - a], [a, c, 10 - a]][order];
    const at = [[0, 1], [1, 2], [0, 2]][order];
    const total = 10 + c;
    const e = made.join(' + ');
    const isSame = a === 5;
    const pairs = r.shuffle([[a, 10 - a], [a, c], [c, 10 - a]].filter((_, i) => !isSame || i < 2)).map(([x, y]) => [x, y].sort((p, q) => p - q));
    const name = ([x, y]) => `${x}, ${y}`;
    const right = pairs.find(([x, y]) => x + y === 10);
    return {
        q: '10이 되는 두 수를 먼저 더해 보세요.', eq: `${e} = □`, pic: threePic(made), a: total,
        why: {
            [total - 1]: '거의 다 왔어요. 남은 수를 다시 더해 보세요.', [total + 1]: '거의 다 왔어요. 남은 수를 다시 더해 보세요.',
            [a + c]: '두 수만 더했어요. 남은 한 수도 더해 주세요.', [10 - a + c]: '두 수만 더했어요. 남은 한 수도 더해 주세요.',
            10: `10을 잘 만들었어요. 남은 ${c}도 더해 주세요.`, [c]: `만든 10도 함께 세어 주세요.`,
            _: '더해서 10이 되는 짝꿍을 찾아보세요.',
        },
        steps: [
            { q: '더해서 10이 되는 두 수는 무엇일까요?', choices: pairs.map(name), a: name(right), why: { _: '두 수를 더해서 10이 되는지 세어 보세요.' }, exp: `${right[0]} + ${right[1]} = 10이에요.` },
            { q: '10을 만들고 남은 수는 무엇일까요?', pic: threePic(made, at), a: c, why: { _: '줄이 없는 쪽의 동그라미를 세어 보세요.' }, exp: `남은 수는 ${c}이에요.` },
            { q: '10에 남은 수를 더해요.', eq: `10 + ${c} = □`, pic: framesPic(many('a', 10), many('b', c)), a: total, why: { [`10${c}`]: '10과 붙여 쓰지 않아요. 두 자리로 써요.', _: `10 다음부터 ${c}만큼 더 세어 보세요.` }, exp: `10 + ${c} = ${total}이에요.` },
        ],
        exp: `${right[0]} + ${right[1]} = 10, 10 + ${c} = ${total}이에요.`,
    };
};
const tenFirst = (r) => sumOf3(r, 0);
const tenAnywhere = (r) => sumOf3(r, r.int(1, 2));
const lesson6 = {
    warm: [fillTen],
    explore: {
        say: '세 수 4, 5, 6이 있어요.', q: '더해서 10이 되는 두 수를 고르세요.', input: 'pick', choices: [4, 5, 6], a: [4, 6],
        why: (said) => (said.split(',').length < 2 ? '두 수를 골라야 해요. 짝꿍을 하나 더 찾아보세요.' : said.split(',').length > 2 ? '세 수를 모두 골랐어요. 두 수만 골라요.' : '5의 짝꿍은 5예요. 다른 두 수를 골라 보세요.'), exp: '4 + 6 = 10이에요.',
    },
    show: [
        { say: '7과 3을 먼저 더해요. 10이 돼요.', pic: threePic([7, 3, 5], [0, 1]), eq: '7 + 3 = 10' },
        { say: '10에 남은 5를 더하면 15예요.', pic: framesPic(many('a', 7) + many('b', 3), many('b', 5)), eq: '7 + 3 + 5 = 15' },
        { say: '5, 8, 2를 앞에서부터 차례대로 놓으면 15개예요.', pic: framesPic(many('a', 5) + many('b', 5), many('b', 3) + many('a', 2)), eq: '5 + 8 + 2 = 15' },
        { say: '뒤의 8과 2를 먼저 더해도 똑같이 15예요.', pic: threePic([5, 8, 2], [1, 2]), eq: '8 + 2 = 10   10 + 5 = 15' },
        { say: '더하기는 순서를 바꾸어도 같아요. 4와 6을 먼저 더해요.', pic: threePic([4, 5, 6], [0, 2]), eq: '4 + 5 + 6 = 15' },
    ],
    make: [tenFirst, tenAnywhere],
    types: ['g1-three-numbers:3'],
    remember: '10이 되는 두 수를 먼저 더하면 쉬워요.',
};

// --- 7. 10이 넘는 덧셈
// The bigger one is filled up to ten with a part of the other one
const crossSum = (r, isBigFirst) => {
    const [big, small] = r.until(() => [r.int(6, 9), r.int(2, 9)], ([x, y]) => x > y && x + y > 10);
    const [a, b] = isBigFirst ? [big, small] : [small, big];
    const [fill, total] = [10 - big, a + b];
    const rest = small - fill;
    const show = (moved) => {
        const full = many('a', big) + many('b', moved);
        const other = many('b', small - moved) + many('o', moved);
        return isBigFirst ? framesPic(full, other) : framesPic(other, full);
    };
    return {
        q: '10을 만들어 더해 보세요.', eq: `${a} + ${b} = □`, pic: show(0), a: total,
        why: {
            [total - 1]: '하나가 모자라요. 옮기고 남은 수를 다시 세어 보세요.', [total + 1]: '하나가 더 많아요. 옮기고 남은 수를 다시 세어 보세요.',
            [total - 10]: '만든 10도 함께 세어 주세요.', [big - small]: '빼기를 했어요. +는 더하라는 표시예요.',
            [10 + small]: `${big}을 10으로 만들 때 ${fill}개를 썼어요. 남은 것만 더해요.`,
            10: '10을 잘 만들었어요. 남은 수도 더해 주세요.',
            _: `${big}이 10이 되려면 몇이 더 있어야 할까요?`,
        },
        steps: [
            { q: `${big}이 10이 되려면 몇이 더 있어야 할까요?`, eq: `${big} + □ = 10`, a: fill, why: { _: `${big}개가 있는 쪽의 빈칸을 세어 보세요.` }, exp: `${fill}이 더 있으면 10이에요.` },
            { q: `${small}에서 ${fill}을 옮기면 몇이 남을까요?`, eq: `${small} - ${fill} = □`, pic: show(fill), a: rest, why: { _: '10이 아닌 쪽에 남은 동그라미를 세어 보세요.' }, exp: `${rest}이 남아요.` },
            { q: '10과 남은 수를 더해요.', eq: `10 + ${rest} = □`, pic: show(fill), a: total, why: { _: `10 다음부터 ${rest}만큼 더 세어 보세요.` }, exp: `${a} + ${b} = ${total}이에요.` },
        ],
        exp: `${big}에 ${fill}을 더해 10, 10 + ${rest} = ${total}이에요.`,
    };
};
const bigFirst = (r) => crossSum(r, true);
const smallFirst = (r) => crossSum(r, false);
const lesson7 = {
    warm: [tenFirst],
    explore: {
        say: '왼쪽은 8개, 오른쪽은 5개예요.', q: '동그라미는 모두 몇 개일까요?', tap: { label: '왼쪽 빈칸으로 하나 옮기기', n: 2, pic: (k) => framesPic(many('a', 8) + many('b', k), many('b', 5 - k) + many('o', k)) }, a: 13, unit: '개',
        why: { 15: '옮긴 2개를 두 번 세었어요. 오른쪽에 남은 것만 더해요.', 10: '오른쪽에 남은 것도 더해 주세요.', 3: '왼쪽의 10개도 세어 주세요.', _: '왼쪽은 꽉 차서 10이에요. 이어서 세어 보세요.' }, exp: '10개와 3개라서 13개예요.',
    },
    show: [
        { say: '8에 5를 더해요. 8은 2가 더 있으면 10이에요.', pic: framesPic(many('a', 8), many('b', 5)), eq: '8 + 5 = □' },
        { say: '5를 2와 3으로 나누어 2를 옮겨요.', pic: framesPic(many('a', 8) + many('b', 2), many('b', 3) + many('o', 2)), eq: '8 + 2 = 10' },
        { say: '10에 남은 3을 더하면 13이에요.', pic: framesPic(many('a', 8) + many('b', 2), many('b', 3)), eq: '8 + 5 = 13' },
        { say: '4 더하기 9는 9를 10으로 만들면 쉬워요.', pic: framesPic(many('b', 4), many('a', 9)), eq: '4 + 9 = □' },
        { say: '1을 옮기면 3과 10이에요.', pic: framesPic(many('b', 3) + 'o', many('a', 9) + 'b'), eq: '4 + 9 = 13' },
        { say: '두 수를 바꾸어 더해도 똑같이 13이에요.', pic: framesPic(many('a', 9) + 'b', many('b', 3) + 'o'), eq: '9 + 4 = 13' },
    ],
    make: [bigFirst, smallFirst],
    types: ['g1-cross-ten:2', 'g1-cross-ten:3'],
    remember: '큰 수를 10으로 만들고 남은 수를 더해요.',
};

// --- 8. 십몇에서 빼기
const teenPairs = range(8, 11).flatMap((a) => range(8, 2).filter((b) => b > a - 10 && a - b < 10).map((b) => [a, b]));
const teenWhy = (a, b) => {
    const [o, left] = [a - 10, a - b];
    return {
        [left - 1]: '하나를 더 뺐어요. 다시 세어 보세요.', [left + 1]: '하나를 덜 뺐어요. 다시 세어 보세요.',
        [a + b]: '더하기를 했어요. -는 빼라는 표시예요.', [o]: `${o}은 낱개의 수예요. 10에서도 빼야 해요.`,
        [b - o]: `그 수는 10에서 더 빼야 할 수예요. 10에서 빼 보세요.`,
        [10 - b]: `10에서 ${b}을 뺐어요. 낱개 ${o}도 더해 주세요.`,
        [10 + b - o]: `낱개 ${o}에서 ${b}을 뺄 수 없어요. 순서를 바꾸지 말고 10에서 빼요.`,
        _: `낱개 ${o}을 먼저 빼 보세요. 10이 남아요.`,
    };
};
// Takes the loose ones first, then the rest from the ten
const teenOnes = (r) => {
    const [a, b] = r.pick(teenPairs.filter(([x, y]) => y - (x - 10) <= 5));
    const [o, left] = [a - 10, a - b];
    return {
        q: '빼면 얼마일까요?', eq: `${a} - ${b} = □`, pic: framesPic(many('a', 10), many('b', o)), a: left, why: teenWhy(a, b),
        steps: [
            { q: `낱개 ${o}을 먼저 빼면 몇이 남을까요?`, eq: `${a} - ${o} = □`, pic: framesPic(many('a', 10), many('o', o)), a: 10, why: { _: '왼쪽 열 칸은 그대로 꽉 차 있어요.' }, exp: '10이 남아요.' },
            { q: `${b} 중에서 ${o}을 뺐어요. 몇을 더 빼야 할까요?`, eq: `${b} - ${o} = □`, a: b - o, why: { _: `${o}에서 ${b}까지 몇 번 더 세는지 보세요.` }, exp: `${b - o}을 더 빼요.` },
            { q: '10에서 나머지를 빼요.', eq: `10 - ${b - o} = □`, pic: framesPic(many('a', left) + many('x', b - o), many('o', o)), a: left, why: { _: '줄을 긋지 않은 동그라미를 세어 보세요.' }, exp: `${a} - ${b} = ${left}이에요.` },
        ],
        exp: `${a}에서 ${o}을 빼면 10, 10에서 ${b - o}을 더 빼면 ${left}이에요.`,
    };
};
// Takes all of it from the ten
const teenTen = (r) => {
    const [a, b] = r.pick(teenPairs.filter(([, y]) => y >= 6));
    const [o, left] = [a - 10, a - b];
    return {
        q: `10에서 ${b}을 빼는 방법으로 풀어 보세요.`, eq: `${a} - ${b} = □`, pic: framesPic(many('a', 10), many('b', o)), a: left, why: { ...teenWhy(a, b), _: `왼쪽 10개에서 ${b}개를 빼고, 남은 것과 낱개를 모아 보세요.` },
        steps: [
            { q: `10에서 ${b}을 빼면 몇일까요?`, eq: `10 - ${b} = □`, pic: framesPic(many('a', 10 - b) + many('x', b), many('b', o)), a: 10 - b, why: { [left]: '왼쪽 열 칸에서 남은 것만 세어요.', _: '왼쪽에서 줄을 긋지 않은 것을 세어 보세요.' }, exp: `왼쪽에 ${10 - b}이 남아요.` },
            { q: `낱개 ${o}과 모으면 몇일까요?`, eq: `${10 - b} + ${o} = □`, pic: framesPic(many('a', 10 - b) + many('x', b), many('b', o)), a: left, why: { _: '줄을 긋지 않은 동그라미를 모두 세어 보세요.' }, exp: `${a} - ${b} = ${left}이에요.` },
        ],
        exp: `10 - ${b} = ${10 - b}, ${10 - b} + ${o} = ${left}이에요.`,
    };
};
const teenPic = (gone) => framesPic(many('a', 10 - Math.max(0, gone - 3)) + many('o', Math.max(0, gone - 3)), many('b', 3 - Math.min(3, gone)) + many('o', Math.min(3, gone)));
const lesson8 = {
    warm: [fromTen],
    explore: {
        say: '동그라미 13개에서 5개를 덜어 내요.', q: '동그라미가 몇 개 남았나요?', tap: { label: '하나 덜어 내기', n: 5, pic: teenPic }, a: 8, unit: '개',
        why: { 5: '5는 덜어 낸 수예요. 남은 것을 세어요.', 13: '13은 처음의 수예요. 남은 것을 세어요.', _: '왼쪽에 남은 동그라미를 세어 보세요.' }, exp: '낱개 3개, 그다음 2개를 덜어 내 8개예요.',
    },
    show: [
        { say: '13에서 5를 빼요. 낱개가 3개뿐이에요.', pic: teenPic(0), eq: '13 - 5 = □' },
        { say: '낱개 3을 먼저 빼면 10이에요.', pic: teenPic(3), eq: '13 - 3 = 10' },
        { say: '5에서 3을 뺐으니 2를 더 빼요. 8이 남아요.', pic: framesPic(many('a', 8) + 'xx', 'ooo'), eq: '10 - 2 = 8' },
        { say: '다른 방법도 있어요. 10에서 5를 한 번에 빼요.', pic: framesPic(many('a', 5) + many('x', 5), 'bbb'), eq: '10 - 5 = 5' },
        { say: '남은 5와 낱개 3을 모으면 8이에요.', pic: framesPic(many('a', 5), 'bbb'), eq: '13 - 5 = 8' },
    ],
    make: [teenOnes, teenTen],
    types: ['g1-from-teen:2', 'g1-from-teen:3'],
    remember: '낱개를 먼저 빼서 10을 만들고 나머지를 빼요.',
};

// --- 9. 덧셈과 뺄셈 이야기
const twoHeaps = (one, a, two, b) => {
    const gap = 21;
    return pic(330, 62, [things(6, 4, a, { perRow: 15, gap, icon: one, size: 18 }), things(6, 34, b, { perRow: 15, gap, icon: two, size: 18 })]);
};
const story = (r) => {
    const isPlus = r.bool();
    const [a, b] = isPlus ? r.until(() => [r.int(4, 9), r.int(3, 9)], ([x, y]) => x + y > 10 && x !== y) : r.pick(teenPairs);
    const answer = isPlus ? a + b : a - b;
    const [icon, unit, q] = isPlus
        ? r.pick([
            ['🐤', '마리', `새가 ${a}마리 있어요. ${b}마리가 더 왔어요. 모두 몇 마리일까요?`],
            ['🍓', '개', `딸기를 ${a}개 땄어요. ${b}개를 더 땄어요. 모두 몇 개일까요?`],
            ['⭐', '개', `별 스티커를 ${a}개 모았어요. ${b}개를 더 모았어요. 모두 몇 개일까요?`],
        ])
        : r.pick([
            ['🍪', '개', `쿠키가 ${a}개 있어요. ${b}개를 먹었어요. 몇 개가 남았을까요?`],
            ['🎈', '개', `풍선이 ${a}개 있어요. ${b}개가 터졌어요. 몇 개가 남았을까요?`],
            ['🐤', '마리', `새가 ${a}마리 있어요. ${b}마리가 날아갔어요. 몇 마리가 남았을까요?`],
        ]);
    const [right, wrong] = isPlus ? ['+', '-'] : ['-', '+'];
    const eq = (sign) => (sign === '-' && b > a ? `${b} - ${a}` : `${a} ${sign} ${b}`);
    return {
        q, pic: isPlus ? twoHeaps(icon, a, icon, b) : heap(icon, a), a: answer, unit,
        why: {
            [answer - 1]: '생각은 맞아요. 계산을 다시 해 보세요.', [answer + 1]: '생각은 맞아요. 계산을 다시 해 보세요.',
            [isPlus ? Math.abs(a - b) : a + b]: isPlus ? '빼기를 했어요. 더 와서 많아졌는지 생각해 보세요.' : '더하기를 했어요. 없어지면 적어져요.',
            [a]: `${a}은 처음에 있던 수예요.`, [b]: isPlus ? `${b}은 더 생긴 수예요.` : `${b}은 없어진 수예요.`,
            _: isPlus ? '처음보다 많아졌어요. 더해 보세요.' : '처음보다 적어졌어요. 빼 보세요.',
        },
        steps: [
            { q: '처음보다 많아졌을까요, 적어졌을까요?', choices: ['많아졌어요', '적어졌어요'], a: isPlus ? '많아졌어요' : '적어졌어요', why: { _: isPlus ? '더 생겼어요. 그러면 어떻게 될까요?' : '없어진 것이 있어요. 그러면 어떻게 될까요?' }, exp: isPlus ? '많아졌으니 더해요.' : '적어졌으니 빼요.' },
            { q: '알맞은 식은 무엇일까요?', choices: r.shuffle([eq(right), eq(wrong)]), a: eq(right), why: { _: isPlus ? '많아졌으니 +를 써요.' : '적어졌으니 -를 써요.' }, exp: `식은 ${eq(right)}이에요.` },
            { q: '계산해 보세요.', eq: `${eq(right)} = □`, pic: isPlus ? framesPic(many('a', a), many('b', b)) : framesPic(many('a', 10), many('b', a - 10)), a: answer, why: { _: isPlus ? '한쪽을 10으로 만들어 보세요.' : '낱개를 먼저 빼서 10을 만들어 보세요.' }, exp: `${eq(right)} = ${answer}이에요.` },
        ],
        exp: `${eq(right)} = ${answer}이에요.`,
    };
};
const howManyMore = (r) => {
    const [a, b] = r.pick(teenPairs.filter(([x]) => x <= 15));
    const [one, iconOne, two, iconTwo] = r.pick([['사과', '🍎', '귤', '🍊'], ['딸기', '🍓', '레몬', '🍋'], ['쿠키', '🍪', '떡', '🍡'], ['사탕', '🍬', '도넛', '🍩']]);
    const left = a - b;
    return {
        q: `${withParticle(one, '은')} ${two}보다 몇 개 더 많을까요?`, eq: `${one} ${a}개   ${two} ${b}개`, pic: twoHeaps(iconOne, a, iconTwo, b), a: left, unit: '개',
        why: {
            [left - 1]: '짝이 없는 것을 다시 세어 보세요.', [left + 1]: '짝이 없는 것을 다시 세어 보세요.',
            [a + b]: '모두 더했어요. 더 많은 만큼만 찾아요.', [a]: `${a}개는 ${one}의 수예요. ${two}보다 더 많은 만큼만 세어요.`, [b]: `${b}개는 ${two}의 수예요.`,
            _: '위와 아래를 하나씩 짝지어 보세요.',
        },
        steps: [
            { q: '알맞은 식은 무엇일까요?', choices: r.shuffle([`${a} - ${b}`, `${a} + ${b}`]), a: `${a} - ${b}`, why: { _: '얼마나 더 많은지는 빼서 알아봐요.' }, exp: `${a}에서 ${b}을 빼요.` },
            { q: '위에서 짝이 없는 것은 몇 개일까요?', pic: { ...twoHeaps(iconOne, a, iconTwo, b), items: [rect(7 + b * 21, 3, left * 21, 29, 'soft', 'thin'), ...twoHeaps(iconOne, a, iconTwo, b).items] }, a: left, unit: '개', why: { _: '색칠한 곳에 있는 것을 세어 보세요.' }, exp: `${a} - ${b} = ${left}이에요.` },
        ],
        exp: `${a} - ${b} = ${left}. ${left}개 더 많아요.`,
    };
};
const lesson9 = {
    warm: [bigFirst],
    explore: {
        say: '빼기로 풀어야 하는 이야기를 찾아보세요.', q: '빼기 이야기는 무엇일까요?', choices: ['🍪 쿠키를 먹었어요.', '🎁 선물을 더 받았어요.', '🐤 새가 더 날아왔어요.'], a: '🍪 쿠키를 먹었어요.',
        why: { '🎁 선물을 더 받았어요.': '더 받으면 많아져요. 더하기 이야기예요.', '🐤 새가 더 날아왔어요.': '더 오면 많아져요. 더하기 이야기예요.' }, exp: '먹으면 적어져요. 그래서 빼기예요.',
    },
    show: [
        { say: '새 8마리가 있는데 3마리가 더 왔어요.', pic: twoHeaps('🐤', 8, '🐤', 3), eq: '8 + 3 = □' },
        { say: '많아졌으니 더해요. 모두 11마리예요.', pic: twoHeaps('🐤', 8, '🐤', 3), eq: '8 + 3 = 11' },
        { say: '쿠키 12개 중에서 4개를 먹었어요.', pic: heap('🍪', 12, 4), eq: '12 - 4 = □' },
        { say: '적어졌으니 빼요. 8개가 남아요.', pic: heap('🍪', 12, 4), eq: '12 - 4 = 8' },
        { say: '몇 개 더 많은지 알아볼 때도 빼요.', pic: twoHeaps('🍎', 11, '🍊', 7), eq: '11 - 7 = 4' },
    ],
    make: [story, howManyMore],
    remember: '많아지면 더해요. 적어지거나 얼마나 더 많은지 알아볼 때는 빼요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6, lesson7, lesson8, lesson9];
