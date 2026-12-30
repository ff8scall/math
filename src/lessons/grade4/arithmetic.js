import { barPic, line, numberLine, pic, range, rect, text } from '../kit.js';
import { guessDiv, longDiv, multPic, placeTable } from './pics1.js';

// --- 1. 세 자리 수 × 몇십
const timesTens = (r) => {
    const a = r.until(() => r.int(112, 489), (n) => n % 10);
    const b = r.int(2, 9);
    const answer = a * b * 10;
    return {
        q: '곱을 구하세요.', eq: `${a} × ${b}0 = □`, a: answer,
        why: { [a * b]: `${a} × ${b}까지는 맞았어요. ${b}0은 ${b}의 10배라는 것을 떠올려 보세요.`, [answer * 10]: '0이 하나 더 많아요. 10배는 0을 하나만 붙여요.', [a + b * 10]: '더했어요. 곱셈인지 다시 보세요.', _: `먼저 ${a} × ${b}을 구하고 10배를 해 보세요.` },
        steps: [
            { q: `먼저 ${b}만 곱해 보세요.`, eq: `${a} × ${b} = □`, a: a * b, pic: multPic(a, b, { rows: 0 }), why: { _: '일의 자리부터 곱하고, 받아올림한 수를 더했는지 살펴보세요.' }, exp: `${a} × ${b} = ${a * b}이에요.` },
            { q: `${b}0은 ${b}의 몇 배일까요?`, a: 10, unit: '배', why: { _: `${b}이 10개 모이면 ${b}0이에요.` }, exp: '그래서 곱도 10배가 돼요.' },
            { q: `${a * b}의 10배는 얼마일까요?`, a: answer, why: { _: '수의 뒤에 0을 하나 붙여 보세요.' }, exp: `${a} × ${b}0 = ${answer}이에요.` },
        ],
        exp: `${a} × ${b} = ${a * b}이고, 그 10배는 ${answer}이에요.`,
    };
};
const roundTimes = (r) => {
    const [a, b] = [r.int(2, 9), r.int(2, 9)];
    const answer = a * b * 1000;
    return {
        q: '0의 개수에 주의해서 곱을 구하세요.', eq: `${a}00 × ${b}0 = □`, a: answer,
        why: { [a * b * 100]: `0이 하나 모자라요. ${a}00과 ${b}0에 있는 0을 모두 세어 보세요.`, [a * b * 10000]: `0이 하나 더 많아요. ${a} × ${b}의 답 뒤에 붙일 0만 세어 보세요.`, [a * b]: '0을 빠뜨렸어요. 두 수에 있는 0을 모두 세어 보세요.', _: `먼저 ${a} × ${b}을 구하고, 두 수의 0을 모두 붙여 보세요.` },
        steps: [
            { q: '0을 떼고 곱하면 얼마일까요?', eq: `${a} × ${b} = □`, a: a * b, why: { _: `${a}단을 떠올려 보세요.` }, exp: `${a * b}이에요.` },
            { q: '두 수에서 뗀 0은 모두 몇 개일까요?', a: 3, unit: '개', why: { 2: `${b}0에 있는 0도 세어 보세요.`, 1: `${a}00에 있는 0도 세어 보세요.`, _: '두 수의 0을 하나씩 짚으며 세어 보세요.' }, exp: `그래서 ${a * b} 뒤에 0을 3개 붙여요.` },
        ],
        exp: `${a} × ${b} = ${a * b}, 뒤에 0을 3개 붙이면 ${answer}이에요.${a * b % 10 ? '' : ` ${a * b}의 0은 따로예요.`}`,
    };
};
const TALES = [
    [(a, b) => `구슬이 한 통에 ${a}개씩 들어 있어요. ${b}통에는 모두 몇 개가 들어 있을까요?`, '개'],
    [(a, b) => `준호는 하루에 줄넘기를 ${a}번씩 해요. ${b}일 동안 모두 몇 번 할까요?`, '번'],
    [(a, b) => `지우는 저금통에 하루에 ${a}원씩 넣어요. ${b}일 동안 모두 얼마를 넣을까요?`, '원'],
    [(a, b) => `꽃밭 한 곳에 꽃을 ${a}송이씩 심어요. 꽃밭 ${b}곳에는 모두 몇 송이를 심을까요?`, '송이'],
];
const taleTens = (r) => {
    const [tell, unit] = r.pick(TALES);
    const [a, b] = [r.int(11, 32) * 10, r.int(2, 5)];
    const answer = a * b * 10;
    return {
        q: tell(a, b * 10), a: answer, unit,
        why: { [a * b]: `${b}배만 했어요. ${b * 10}배를 해야 하니까 10배가 더 필요해요.`, [a + b * 10]: '더했어요. 같은 수가 여러 번 있으면 곱해요.', [answer * 10]: '0이 하나 더 많아요. 두 수의 0을 다시 세어 보세요.', _: `${a}이 ${b * 10}번 있어요. 곱셈식을 세워 보세요.` },
        steps: [
            { q: '알맞은 식은 무엇일까요?', choices: r.shuffle([`${a} × ${b * 10}`, `${a} + ${b * 10}`]), a: `${a} × ${b * 10}`, why: { _: '같은 수가 여러 번 반복되는 이야기예요.' }, exp: `${a}씩 ${b * 10}번이니까 곱해요.` },
            { q: `먼저 ${b}만 곱하면 얼마일까요?`, eq: `${a} × ${b} = □`, a: a * b, why: { _: '일의 자리 0은 그대로 두고, 십의 자리부터 곱해 보세요.' }, exp: `${a * b}이에요.` },
            { q: '10배를 하면 얼마일까요?', eq: `${a * b} × 10 = □`, a: answer, unit, why: { _: '뒤에 0을 하나 더 붙여요.' }, exp: `답은 ${answer}이에요.` },
        ],
        exp: `${a} × ${b * 10} = ${answer}이에요.`,
    };
};
const lesson1 = {
    warm: [{ q: '곱을 구하세요.', eq: '234 × 2 = □', pic: multPic(234, 2, { rows: 0 }), a: 468, why: { 236: '더했어요. 곱셈인지 다시 보세요.', _: '일의 자리, 십의 자리, 백의 자리에 2를 각각 곱해 보세요.' }, exp: '4 × 2 = 8, 30 × 2 = 60, 200 × 2 = 400이라서 468이에요.' }],
    explore: {
        say: '246을 10배 해 보세요. 숫자들이 어디로 가나요?', q: '246의 10배는 얼마일까요?',
        tap: { label: '10배 하기', n: 1, pic: (n) => placeTable(n ? ' 2460' : '  246', { mark: n ? [1, 2, 3] : [2, 3, 4] }) }, a: 2460,
        why: { 246: '10배 하기 전의 수예요. 바뀐 표를 읽어 보세요.', 24600: '0이 하나 더 많아요. 표의 수를 다시 읽어 보세요.', _: '표에 있는 숫자를 왼쪽부터 읽어 보세요.' }, exp: '숫자가 한 자리씩 왼쪽으로 가고, 빈 자리에 0이 들어갔어요.',
    },
    show: [
        { say: '213 × 30을 구해요. 30은 3의 10배예요.', pic: multPic(213, 30, { rows: 0 }), eq: '213 × 30 = 213 × 3 × 10' },
        { say: '먼저 213에 3을 곱해요.', pic: multPic(213, 3), eq: '213 × 3 = 639' },
        { say: '이제 10배를 해요. 뒤에 0을 하나 붙여요.', pic: multPic(213, 30), eq: '213 × 30 = 6390' },
        { say: '몇백과 몇십을 곱할 때는 0을 떼고 곱한 다음, 뗀 0을 모두 붙여요.', pic: pic(300, 62, [rect(6, 8, 130, 46, 'soft'), text(71, 32, '400', { size: 22 }), text(150, 32, '×', { size: 22 }), rect(164, 8, 130, 46, 'soft'), text(229, 32, '30', { size: 22 })]), eq: '4 × 3 = 12 → 12000' },
        { say: '5 × 4 = 20처럼 곱에 0이 있으면, 그 0 뒤에 뗀 0을 또 붙여요.', eq: '500 × 40 = 20000' },
    ],
    make: [timesTens, roundTimes, taleTens],
    remember: '몇십을 곱할 때는 몇을 먼저 곱하고 10배를 해요.',
};

// --- 2. 세 자리 수 × 두 자리 수
const pickMult = (r) => r.until(() => [r.int(112, 489), r.int(12, 69)], ([a, b]) => a % 10 > 1 && b % 10 > 1 && b % 11);
const partSteps = (a, b) => {
    const [one, ten] = [b % 10, Math.floor(b / 10)];
    return [
        { q: `${b}을 ${ten}0과 ${one}으로 나누어요. 먼저 ${one}을 곱하면 얼마일까요?`, eq: `${a} × ${one} = □`, a: a * one, pic: multPic(a, b, { rows: 0 }), why: { _: '일의 자리부터 곱하고, 받아올림한 수를 더했는지 살펴보세요.' }, exp: `${a} × ${one} = ${a * one}이에요.` },
        { q: `이제 ${ten}0을 곱하면 얼마일까요?`, eq: `${a} × ${ten}0 = □`, a: a * ten * 10, pic: multPic(a, b, { rows: 1 }), why: { [a * ten]: `${ten}이 아니라 ${ten}0을 곱해요. 10배를 더 해야 해요.`, _: `${a} × ${ten}을 구하고 10배를 해 보세요.` }, exp: `${a} × ${ten}0 = ${a * ten * 10}이에요.` },
        { q: '두 곱을 더하면 얼마일까요?', eq: `${a * one} + ${a * ten * 10} = □`, a: a * b, pic: multPic(a, b, { rows: 2 }), why: { [a * one + a * ten]: '둘째 줄은 한 자리 왼쪽에 있어요. 끝에 0이 있다고 생각해요.', _: '일의 자리부터 자리를 맞추어 더해 보세요.' }, exp: `${a} × ${b} = ${a * b}이에요.` },
    ];
};
const whyMult = (a, b) => {
    const [one, ten] = [b % 10, Math.floor(b / 10)];
    return {
        [a * one + a * ten]: `${ten}은 십의 자리 숫자라서 ${ten}0을 뜻해요. 둘째 줄을 쓰는 자리를 다시 보세요.`, [a * one]: `${one}만 곱했어요. ${ten}0도 곱해서 더해야 해요.`, [a * ten * 10]: `${ten}0만 곱했어요. ${one}도 곱해서 더해야 해요.`, [a * ten]: `${ten}만 곱했어요. ${ten}0과 ${one}을 각각 곱해서 더해야 해요.`,
        _: `${a} × ${one}과 ${a} × ${ten}0을 각각 구해서 더해 보세요. 받아올림도 확인해요.`,
    };
};
const multiply = (r) => {
    const [a, b] = pickMult(r);
    return { q: '곱을 구하세요.', eq: `${a} × ${b} = □`, pic: multPic(a, b, { rows: 0 }), a: a * b, why: whyMult(a, b), steps: partSteps(a, b), exp: `${a} × ${b % 10} = ${a * (b % 10)}, ${a} × ${b - (b % 10)} = ${a * (b - (b % 10))}, 더하면 ${a * b}이에요.` };
};
const findSlip = (r) => {
    const [a, b] = pickMult(r);
    const [p, t] = [a * (b % 10), a * Math.floor(b / 10)];
    const at = r.int(0, 2);
    const first = at === 0 ? p - 10 * r.int(1, 3) : p;
    const lines = [first, at === 1 ? t : `${t} `, first + (at === 1 ? t : t * 10) - (at === 2 ? 100 : 0)];
    const names = ['①', '②', '③'];
    return {
        q: '계산이 틀렸어요. 처음으로 잘못된 줄은 몇 번일까요?', pic: multPic(a, b, { lines, names: true }), choices: names, a: names[at],
        why: Object.fromEntries(names.map((n, i) => [n, [`①은 ${a} × ${b % 10}이에요. 직접 곱해 보고 맞는지 확인해 보세요.`, `②는 ${a} × ${b - (b % 10)}이에요. 곱과 쓴 자리를 차례로 확인해 보세요.`, '③보다 앞에 있는 ①과 ②부터 맞는지 확인해 보세요. ③은 두 줄의 합이에요.'][i]])),
        steps: [
            { q: '①에 와야 할 수는 얼마일까요?', eq: `${a} × ${b % 10} = □`, a: p, why: { _: '일의 자리부터 곱하고 받아올림한 수를 더해 보세요.' }, exp: `${p}이에요. ${at === 0 ? '①과 달라요!' : '①은 맞아요.'}` },
            { q: '②가 나타내야 할 수는 얼마일까요?', eq: `${a} × ${b - (b % 10)} = □`, a: t * 10, why: { [t]: '몇십을 곱하니까 10배가 되어야 해요.', _: `${a} × ${Math.floor(b / 10)}을 구하고 10배를 해 보세요.` }, exp: `${t * 10}이니까 끝 숫자를 십의 자리에 맞춰 써요. ${at === 1 ? '②는 자리가 틀렸어요!' : '②는 맞아요.'}` },
            { q: '바르게 더하면 얼마일까요?', eq: `${p} + ${t * 10} = □`, a: a * b, why: { _: '자리를 맞추어 일의 자리부터 더해 보세요.' }, exp: `바른 답은 ${a * b}이에요. ${at === 2 ? '①과 ②는 맞고 ③이 틀렸어요.' : `처음으로 틀린 줄은 ${names[at]}이에요.`.replace('②이에요', '②예요')}` },
        ],
        exp: [`${a} × ${b % 10} = ${p}인데 ①에 ${first}이라고 썼어요.`, `②는 ${b - (b % 10)}을 곱한 것이라서 한 자리 왼쪽에 써야 해요.`, `①과 ②를 더하면 ${a * b}이에요. 더하다가 틀렸어요.`][at],
    };
};
const taleMult = (r) => {
    const [tell, unit] = r.pick(TALES.filter(([, one]) => one !== '원'));
    const [a, b] = r.until(() => [r.int(105, 260), r.int(12, 36)], ([x, y]) => x % 10 > 1 && y % 10 > 1 && y % 11);
    return { q: tell(a, b), a: a * b, unit, why: { ...whyMult(a, b), [a + b]: '더했어요. 같은 수가 여러 번 있으면 곱해요.' }, steps: partSteps(a, b), exp: `${a} × ${b} = ${a * b}이에요.` };
};
const area = (n) => pic(310, 112, [rect(10, 26, 210, 80, n === 0 ? 'white' : 'soft'), rect(220, 26, 80, 80, n < 2 ? 'white' : 'a'), text(115, 13, '10배', { size: 14 }), text(260, 13, '2배', { size: 14 }), text(115, 66, n > 0 ? '2130' : '213 × 10', { size: 17 }), text(260, 66, n > 1 ? '426' : '213 × 2', { size: 16 })]);
const lesson2 = {
    warm: [timesTens],
    explore: {
        say: '213 × 12를 두 부분으로 나누어 구해 보세요. 12는 10과 2예요.', q: '두 부분을 더하면 얼마일까요?',
        tap: { label: '한 부분 계산하기', n: 2, pic: area }, a: 2556,
        why: { 2130: '10배만 구했어요. 2배도 더해 보세요.', 426: '2배만 구했어요. 10배도 더해 보세요.', 639: '213을 더하지 말고, 10배인 2130과 2배인 426을 더해요.', _: '2130과 426을 자리를 맞추어 더해 보세요.' }, exp: '2130 + 426 = 2556이에요.',
    },
    show: [
        { say: '213 × 12를 세로로 써요. 12를 10과 2로 나누어 곱해요.', pic: multPic(213, 12, { rows: 0 }), eq: '12 = 10 + 2' },
        { say: '먼저 일의 자리 2를 곱해서 첫째 줄에 써요.', pic: multPic(213, 12, { rows: 1 }), eq: '213 × 2 = 426' },
        { say: '십의 자리 1은 10을 뜻해요. 그래서 한 자리 왼쪽에 써요.', pic: multPic(213, 12, { rows: 2 }), eq: '213 × 10 = 2130' },
        { say: '두 줄을 자리에 맞추어 더해요.', pic: multPic(213, 12), eq: '426 + 2130 = 2556' },
        { say: '둘째 줄 끝에는 0이 숨어 있어요. 0을 써도 되고 비워 두어도 돼요.', pic: multPic(213, 12, { lines: [426, 2130, 2556] }), eq: '213 × 12 = 2556' },
    ],
    make: [multiply, findSlip, taleMult],
    remember: '십의 자리를 곱한 줄은 한 자리 왼쪽에 써요. 몇십을 곱했기 때문이에요.',
};

// --- 3. 몇십으로 나누기
const exactTens = (r) => {
    const [d, q] = r.until(() => [r.int(2, 9), r.int(2, 9)], ([x, y]) => x !== y);
    const n = d * q * 10;
    return {
        q: '몫을 구하세요.', eq: `${n} ÷ ${d}0 = □`, a: q,
        why: { [q * 10]: `몫이 너무 커요. ${d}0 × ${q * 10}은 ${d * q * 100}이에요. 곱해서 확인해 보세요.`, [q + 1]: `${d}0 × ${q + 1} = ${(q + 1) * d * 10}이라 ${n}보다 커요.`, [q - 1]: `${d}0 × ${q - 1} = ${(q - 1) * d * 10}이라 아직 남아요. 한 번 더 들어가요.`, _: `10이 ${d * q}개 있어요. ${d}개씩 묶어 보세요.` },
        steps: [
            { q: `${n}은 10이 몇 개일까요?`, a: d * q, unit: '개', why: { _: '맨 뒤의 0을 하나 떼어 보세요.' }, exp: `10이 ${d * q}개예요.` },
            { q: `10이 ${d * q}개 있어요. ${d}개씩 묶으면 몇 묶음일까요?`, eq: `${d * q} ÷ ${d} = □`, a: q, why: { _: `${d}단에서 ${d * q}을 찾아보세요.` }, exp: `그래서 ${n} ÷ ${d}0의 몫도 ${q}이에요.` },
        ],
        exp: `${d * q} ÷ ${d} = ${q}이라서 ${n} ÷ ${d}0 = ${q}이에요.`,
    };
};
const nearest = (n, d, q) => ({
    q: `${n}을 넘지 않으면서 ${n}에 가장 가까운 것은 무엇일까요?`, choices: [q - 1, q, q + 1].map((k) => `${d} × ${k} = ${d * k}`), a: `${d} × ${q} = ${d * q}`,
    why: { [`${d} × ${q - 1} = ${d * (q - 1)}`]: '넘지는 않지만 더 가까운 것이 있어요.', [`${d} × ${q + 1} = ${d * (q + 1)}`]: `${n}을 넘었어요. 넘으면 뺄 수 없어요.` }, exp: `그래서 몫은 ${q}이에요.`,
});
const leftOver = (n, d, q) => ({ q: '남는 수는 얼마일까요?', eq: `${n} - ${d * q} = □`, a: n - d * q, why: { _: '일의 자리부터 빼 보세요. 받아내림도 확인해요.' }, exp: `나머지는 ${n - d * q}이고, ${d}보다 작아요.` });
const quotientOf = (n, d) => {
    const q = Math.floor(n / d);
    return {
        q: '나눗셈의 몫을 구하세요.', eq: `${n} ÷ ${d}`, pic: longDiv(n, d, { work: 0, quotient: '□' }), a: q,
        why: { [q + 1]: `${d} × ${q + 1} = ${d * (q + 1)}이라 ${n}보다 커요. 몫을 줄여 보세요.`, [q - 1]: `${n}에서 ${d * (q - 1)}을 빼면 ${n - d * (q - 1)}이 남아요. 아직 ${d}을 더 뺄 수 있어요.`, [q * 10]: '몫을 쓰는 자리를 확인해 보세요. 곱해 보면 너무 커요.', ...(n % d && { [n % d]: '그것은 나머지예요. 몫을 구해 보세요.' }), _: `${d}에 1, 2, 3을 차례로 곱하며 ${n}에 가까워지는지 보세요.` },
        steps: [nearest(n, d, q), leftOver(n, d, q)],
        exp: `${d} × ${q} = ${d * q}이라서 몫은 ${q}이고 ${n % d ? `나머지는 ${n % d}이에요` : '나머지는 없어요'}.`,
    };
};
const restOf = (n, d) => {
    const [q, rest] = [Math.floor(n / d), n % d];
    return {
        q: '나눗셈의 나머지를 구하세요.', eq: `${n} ÷ ${d}`, pic: longDiv(n, d, { work: 0, quotient: '□' }), a: rest,
        why: { [q]: '그것은 몫이에요. 빼고 남은 수를 구해 보세요.', [rest + d]: `나머지가 ${d}보다 커요. ${d}을 한 번 더 뺄 수 있어요.`, [d * q]: `${n}에서 그 수를 빼면 나머지예요.`, _: `${d}을 몇 번 뺄 수 있는지 알아보고, 남은 수를 구해 보세요.` },
        steps: [nearest(n, d, q), leftOver(n, d, q)],
        exp: `${n} - ${d * q} = ${rest}이에요. 나머지 ${rest}은 ${d}보다 작아요.`,
    };
};
const pickTens = (r) => { const [d, q] = [r.int(2, 9) * 10, r.int(2, 9)]; return [d * q + r.until(() => r.int(1, d - 1), (n) => n !== q), d]; };
const tensQuotient = (r) => quotientOf(...pickTens(r));
const tensRest = (r) => restOf(...pickTens(r));
const tenCards = (n) => pic(330, 150, range(16).flatMap((i) => {
    const [x, y] = [30 + (i % 4) * 70, 6 + Math.floor(i / 4) * 36];
    return [...(i % 4 === 0 && i / 4 < n ? [rect(20, y - 3, 288, 33, 'soft')] : []), rect(x, y, 58, 27, 'a'), text(x + 29, y + 14, '10', { size: 15 })];
}));
const lesson3 = {
    warm: [{ q: '몫을 구하세요.', eq: '16 ÷ 4 = □', a: 4, why: { 12: '빼지 말고 나누어요. 4단에서 16을 찾아보세요.', _: '4단에서 16을 찾아보세요.' }, exp: '4 × 4 = 16이라서 몫은 4예요.' }],
    explore: {
        say: '10이 16개, 모두 160이에요. 40씩 묶어 보세요.', q: '160에는 40이 몇 번 들어가나요?',
        tap: { label: '40씩 묶기', n: 4, pic: tenCards }, a: 4, unit: '번',
        why: { 40: '40은 한 묶음의 크기예요. 묶음의 수를 세어요.', 16: '10의 개수예요. 묶음의 수를 세어요.', _: '색칠한 줄이 몇 개인지 세어 보세요.' }, exp: '40이 4번 들어가요. 160 ÷ 40 = 4예요.',
    },
    show: [
        { say: '160은 10이 16개, 40은 10이 4개예요.', pic: tenCards(4), eq: '16 ÷ 4 = 4' },
        { say: '그래서 160 ÷ 40의 몫은 16 ÷ 4의 몫과 같아요.', pic: longDiv(160, 40), eq: '160 ÷ 40 = 4' },
        { say: '175 ÷ 40은 어떨까요? 175를 넘지 않는 가장 가까운 곱을 찾아요.', pic: longDiv(175, 40, { work: 0, quotient: '□' }), eq: '40 × 4 = 160,  40 × 5 = 200' },
        { say: '200은 175를 넘어요. 그래서 몫은 4예요. 몫은 일의 자리 위에 써요.', pic: longDiv(175, 40, { work: 1 }), eq: '40 × 4 = 160' },
        { say: '빼면 15가 남아요. 나머지는 나누는 수보다 항상 작아야 해요.', pic: longDiv(175, 40), eq: '175 ÷ 40 → 몫 4, 나머지 15' },
    ],
    make: [exactTens, tensQuotient, tensRest],
    remember: '나누어지는 수를 넘지 않는 가장 가까운 곱을 찾아요. 나머지는 나누는 수보다 작아요.',
};

// --- 4. 두 자리 수 ÷ 두 자리 수
const pickTwo = (r) => r.until(() => [r.int(41, 98), r.int(12, 38)], ([n, d]) => d % 10 && Math.floor(n / d) >= 2 && n % d && n % d !== Math.floor(n / d));
const twoQuotient = (r) => quotientOf(...pickTwo(r));
const twoRest = (r) => restOf(...pickTwo(r));
const FIX = ['몫을 1 크게 해요', '몫을 1 작게 해요', '그대로 두어요'];
const fixGuess = (r) => {
    const [n, d] = pickTwo(r);
    const q = Math.floor(n / d);
    const kind = r.int(0, 2);
    const guess = [q - 1, q + 1, q][kind];
    const rest = n - guess * d;
    return {
        q: `${n} ÷ ${d}의 몫을 ${guess}이라고 어림했어요. 어떻게 해야 할까요?`, pic: guessDiv(n, d, guess), choices: FIX, a: FIX[kind],
        why: {
            [FIX[0]]: rest < 0 ? `지금도 ${guess * d}이 ${n}보다 커요. 더 크게 하면 뺄 수 없어요.` : `나머지 ${rest}과 나누는 수 ${d}을 견주어 보세요. 한 번 더 뺄 수 있나요?`,
            [FIX[1]]: `${guess * d}이 ${n}보다 큰지 살펴보세요. 뺄 수 있으면 작게 하지 않아도 돼요.`,
            [FIX[2]]: rest < 0 ? `${guess * d}이 ${n}보다 커서 뺄 수 없어요.` : `나머지가 ${rest}이에요. 나누는 수 ${d}보다 작은지 살펴보세요.`,
        },
        steps: [
            { q: '나누는 수와 어림한 몫을 곱하면 얼마일까요?', eq: `${d} × ${guess} = □`, a: d * guess, why: { _: '일의 자리부터 곱해 보세요.' }, exp: `${d * guess}이에요.` },
            { q: `${n}에서 ${d * guess}을 뺄 수 있나요?`, choices: ['뺄 수 있어요', '뺄 수 없어요'], a: rest < 0 ? '뺄 수 없어요' : '뺄 수 있어요', why: { _: '두 수 가운데 어느 것이 더 큰지 보세요.' }, exp: rest < 0 ? '곱이 더 커요. 몫이 너무 크다는 뜻이에요.' : `빼면 ${rest}이 남아요.` },
            ...(rest < 0 ? [] : [{ q: `남은 ${rest}은 나누는 수 ${d}보다 작은가요?`, choices: ['작아요', '크거나 같아요'], a: rest < d ? '작아요' : '크거나 같아요', why: { _: '두 수를 견주어 보세요.' }, exp: rest < d ? '나머지가 작으니까 몫이 맞아요.' : '한 번 더 뺄 수 있어요. 몫이 너무 작다는 뜻이에요.' }]),
        ],
        exp: [`${rest}에서 ${d}을 한 번 더 뺄 수 있으니까 몫을 ${q}으로 고쳐요.`, `${guess * d}은 ${n}보다 커서 뺄 수 없어요. 몫을 ${q}으로 고쳐요.`, `나머지 ${rest}이 ${d}보다 작으니까 몫 ${q}이 맞아요.`][kind],
    };
};
const fill21 = (v) => pic(340, 104, [
    rect(10, 22, 270, 28, 'soft'), text(145, 37, '90', { size: 16, bold: true }), line(280, 12, 280, 98, 'dash'),
    ...range(v).flatMap((i) => [rect(10 + i * 63, 58, 63, 28, 'a'), text(41 + i * 63, 73, '21', { size: 15 })]),
]);
const lesson4 = {
    warm: [tensQuotient],
    explore: {
        say: '90 안에 21이 몇 번까지 들어갈까요? 점선을 넘으면 안 돼요.', q: '점선을 넘지 않게, 가장 많이 놓아 보세요.',
        slide: { min: 1, max: 5, step: 1, start: 1, pic: fill21, label: (v) => `21 × ${v} = ${21 * v}`, name: '21을 놓는 개수' }, a: 4,
        why: (v) => (v === '5' ? '점선을 넘었어요. 21 × 5 = 105는 90보다 커요.' : '아직 21이 더 들어갈 자리가 있어요. 하나 더 놓아 보세요.'), exp: '21 × 4 = 84까지 들어가고 6이 남아요.',
    },
    show: [
        { say: '90 ÷ 21을 해요. 21은 20에 가까우니까 90 ÷ 20으로 어림해요.', pic: longDiv(90, 21, { work: 0, quotient: '□' }), eq: '20 × 4 = 80 → 몫은 4쯤' },
        { say: '몫을 4로 놓고 곱해 봐요. 84는 90보다 작으니까 뺄 수 있어요.', pic: longDiv(90, 21, { work: 1 }), eq: '21 × 4 = 84' },
        { say: '빼면 6이 남아요. 6은 21보다 작으니까 몫 4가 맞아요.', pic: longDiv(90, 21), eq: '90 ÷ 21 → 몫 4, 나머지 6' },
        { say: '곱한 수가 더 크면 뺄 수 없어요. 몫을 1 작게 해요.', pic: guessDiv(76, 26, 3), eq: '26 × 3 = 78, 78은 76보다 커요' },
        { say: '나머지가 나누는 수보다 크거나 같으면 몫을 1 크게 해요.', pic: guessDiv(87, 28, 2), eq: '나머지 31이 28보다 커요' },
    ],
    make: [twoQuotient, fixGuess, twoRest],
    remember: '곱이 크면 몫을 1 작게, 나머지가 크면 몫을 1 크게 고쳐요.',
};

// --- 5. 세 자리 수 ÷ 두 자리 수
const oneDigit = (r) => {
    const [d, q] = r.until(() => [r.int(23, 89), r.int(3, 9)], ([x, y]) => x % 10 && x * y >= 100);
    const n = d * q + r.int(0, d - 1);
    const base = quotientOf(n, d);
    return {
        ...base,
        steps: [
            { q: `${n}에 ${d}이 10번 들어갈까요? 먼저 10배를 구해 보세요.`, eq: `${d} × 10 = □`, a: d * 10, why: { _: '뒤에 0을 하나 붙여요.' }, exp: `${d * 10}은 ${n}보다 커요. 그래서 몫은 10보다 작은 한 자리 수예요.` },
            ...base.steps,
        ],
    };
};
const pickLong = (r) => r.until(() => [r.int(12, 48), r.int(12, 49)], ([d, q]) => q % 10 && d % 10 && q % 11 && d * q > 200 && d * q + d < 990);
const twoDigit = (r) => {
    const [d, q] = pickLong(r);
    const n = d * q + r.int(0, d - 1);
    const [ten, one] = [Math.floor(q / 10), q % 10];
    const head = Math.floor(n / 10);
    const down = n - ten * 10 * d;
    return {
        q: '나눗셈의 몫을 구하세요.', eq: `${n} ÷ ${d}`, pic: longDiv(n, d, { work: 0, quotient: '□□' }), a: q,
        why: {
            [ten]: `앞의 두 자리만 나누었어요. 남은 수에 ${n % 10}을 내려 써서 한 번 더 나누어요.`, [ten * 10]: `${d} × ${ten * 10} = ${d * ten * 10}이에요. 남은 수를 한 번 더 나누어요.`, [one * 10 + ten]: '십의 자리와 일의 자리가 바뀌었어요. 먼저 구한 몫이 십의 자리예요.',
            [q + 1]: `${d} × ${q + 1} = ${d * (q + 1)}이라 ${n}보다 커요.`, [q - 1]: `나머지가 ${d}보다 크거나 같아요. 일의 자리 몫을 다시 구해 보세요.`, _: `먼저 앞의 두 자리 ${head}을 ${d}으로 나누어 보세요.`,
        },
        steps: [
            { q: `앞의 두 자리 ${head}에는 ${d}이 몇 번 들어갈까요?`, a: ten, unit: '번', pic: longDiv(n, d, { work: 0, quotient: '□□' }), why: { _: `${d}에 1, 2, 3을 곱하며 ${head}을 넘지 않는 가장 가까운 수를 찾아요.` }, exp: `몫의 십의 자리는 ${ten}이에요.` },
            { q: `빼고 나서 ${n % 10}을 내려 쓰면 얼마가 될까요?`, a: down, pic: longDiv(n, d, { work: 1, quotient: `${ten}□` }), why: { [head - ten * d]: `빼기는 맞았어요. 옆에 일의 자리 ${n % 10}을 내려 써요.`, _: `${head} - ${ten * d}을 먼저 구하고, 그 옆에 ${n % 10}을 써요.` }, exp: `${down}이에요. 아직 ${d}으로 더 나눌 수 있어요.` },
            { q: `${down}에는 ${d}이 몇 번 들어갈까요?`, a: one, unit: '번', pic: longDiv(n, d, { work: 2, quotient: `${ten}□` }), why: { _: `${down}을 넘지 않는 가장 가까운 곱을 찾아보세요.` }, exp: `일의 자리는 ${one}이에요. 몫은 ${q}이에요.` },
        ],
        exp: `몫은 ${q}이고 ${n % d ? `나머지는 ${n % d}이에요` : '나머지는 없어요'}.`,
    };
};
const howManyDigits = (r) => {
    const d = r.int(24, 68);
    const wide = (d + r.int(1, 90 - d)) * 10 + r.int(0, 9);
    const [low, low2] = r.until(() => [r.int(11, d - 1) * 10 + r.int(0, 9), r.int(11, d - 1) * 10 + r.int(0, 9)], ([x, y]) => x !== y);
    const write = (n) => `${n} ÷ ${d}`;
    return {
        q: '몫이 두 자리 수인 나눗셈을 고르세요.', choices: r.shuffle([wide, low, low2].map(write)), a: write(wide),
        why: (said) => `앞의 두 자리 ${String(parseInt(said, 10)).slice(0, 2)}은 ${d}보다 작아요. 그러면 ${d}이 10번 들어갈 수 없어요.`,
        steps: [
            { q: `몫이 10이 되려면 적어도 얼마여야 할까요?`, eq: `${d} × 10 = □`, a: d * 10, why: { _: '뒤에 0을 하나 붙여요.' }, exp: `${d * 10}이거나 그보다 큰 수여야 몫이 두 자리 수예요.` },
            { q: `${d * 10}보다 큰 수는 무엇일까요?`, choices: r.shuffle([wide, low, low2]), a: wide, why: { _: `앞의 두 자리를 ${d}과 견주어 보세요.` }, exp: `${wide}이에요.` },
        ],
        exp: `${wide}은 ${d * 10}보다 커서 ${d}이 10번보다 많이 들어가요. 그래서 몫이 두 자리 수예요.`,
    };
};
const twice = (n) => (n === 0 ? barPic([[325, '325', 'white']]) : barPic([[250, n > 1 ? '10번' : '25 × 10 = 250', 'soft'], [75, n > 1 ? '3번' : '75', n > 1 ? 'a' : 'white']], { whole: 325 }));
const lesson5 = {
    warm: [twoQuotient],
    explore: {
        say: '325 안에 25가 몇 번 들어갈까요? 10번을 먼저 덜어 내 보세요.', q: '25는 모두 몇 번 들어가나요?',
        tap: { label: '덜어 내기', n: 2, pic: twice }, a: 13, unit: '번',
        why: { 10: '먼저 덜어 낸 것만 세었어요. 남은 75에서 덜어 낸 것도 더해요.', 3: '나중에 덜어 낸 것만 세었어요. 먼저 10번 덜어 냈어요.', 103: '10번과 3번을 이어 쓰지 말고 더해 보세요.', _: '10번과 3번을 더해 보세요.' }, exp: '10번과 3번을 더해서 13번이에요. 325 ÷ 25 = 13이에요.',
    },
    show: [
        { say: '먼저 앞의 두 자리를 나누는 수와 견주어요. 32는 25보다 커요.', pic: longDiv(325, 25, { work: 0, quotient: '□□' }), eq: '32 > 25 → 몫은 두 자리' },
        { say: '32에 25가 1번 들어가요. 몫 1은 십의 자리에 써요. 10번이라는 뜻이에요.', pic: longDiv(325, 25, { work: 1, quotient: '1□' }), eq: '25 × 10 = 250' },
        { say: '빼고 5를 내려 쓰면 75예요. 75에 25가 몇 번 들어가는지 찾아요.', pic: longDiv(325, 25, { work: 2, quotient: '1□' }), eq: '325 - 250 = 75' },
        { say: '3번 들어가요. 몫은 13이고 나머지는 없어요.', pic: longDiv(325, 25), eq: '325 ÷ 25 = 13' },
        { say: '앞의 두 자리가 나누는 수보다 작으면 몫은 한 자리예요.', pic: longDiv(196, 28), eq: '19 < 28 → 몫은 한 자리' },
    ],
    make: [oneDigit, twoDigit, howManyDigits],
    remember: '앞의 두 자리와 나누는 수를 먼저 견주면 몫이 몇 자리인지 알 수 있어요.',
};

// --- 6. 어림셈과 확인
const checkBack = (r) => {
    const [d, q] = r.until(() => [r.int(12, 49), r.int(4, 25)], ([x, y]) => x % 10 && y % 10 && x !== y && x * y < 950);
    const rest = r.int(2, d - 1);
    const n = d * q + rest;
    return {
        q: '□에 알맞은 수를 구하세요.', eq: `□ ÷ ${d} = ${q} ··· ${rest}`, a: n,
        why: { [d * q]: `나머지 ${rest}을 더하지 않았어요. 남은 것까지 더해야 처음 수가 돼요.`, [d * q - rest]: '나머지를 뺐어요. 남은 것은 더해야 해요.', [d + q + rest]: '모두 더했어요. 나누는 수와 몫은 곱해요.', [Math.floor(d / q)]: '나누지 말고 거꾸로 곱해 보세요.', _: '나누는 수와 몫을 곱하고, 나머지를 더해 보세요.' },
        steps: [
            { q: '나누는 수와 몫을 곱하면 얼마일까요?', eq: `${d} × ${q} = □`, a: d * q, why: { _: '몇십과 몇으로 나누어 곱하고 더해 보세요.' }, exp: `${d}씩 ${q}번 덜어 낸 수가 ${d * q}이에요.` },
            { q: '남아 있던 나머지를 더하면 얼마일까요?', eq: `${d * q} + ${rest} = □`, a: n, why: { _: '일의 자리부터 더해 보세요.' }, exp: `처음 수는 ${n}이에요.` },
        ],
        exp: `${d} × ${q} = ${d * q}, ${d * q} + ${rest} = ${n}이에요.`,
    };
};
const pickNear = (r) => { const [a, b] = [r.int(2, 8) * 100, r.int(2, 8) * 10]; return [a + r.pick([-3, -2, -1, 1, 2, 3, 4]), b + r.pick([-1, 1]), a, b]; };
const about = (r) => {
    const [a, b, A, B] = pickNear(r);
    const right = A * B;
    return {
        q: `${a} × ${b}은 약 얼마일까요? 가장 가까운 것을 고르세요.`, choices: r.shuffle([right / 10, right, right * 10].map(String)), a: String(right),
        why: { [right / 10]: `0이 하나 모자라요. ${A} × ${B}의 0을 다시 세어 보세요.`, [right * 10]: `0이 하나 더 많아요. ${A} × ${B}의 0을 다시 세어 보세요.` },
        steps: [
            { q: `${a}은 어느 몇백에 가장 가까울까요?`, a: A, pic: (() => { const l = numberLine(30, 30, 280, A - 100, A + 100, range(21).map((i) => [A - 100 + i * 10, i % 10 === 0 ? A - 100 + i * 10 : undefined])); return pic(340, 66, [...l.items, line(l.at(a), 26, l.at(a), 10, 'help'), text(l.at(a), 5, a, { size: 13, tone: 'help' })]); })(), why: { _: '점선으로 표시한 곳에서 가장 가까운 큰 눈금을 보세요.' }, exp: `${A}에 가까워요.` },
            { q: `${b}은 어느 몇십에 가장 가까울까요?`, a: B, why: { _: `${b}에서 1만 커지거나 작아지면 몇십이 돼요.` }, exp: `${B}에 가까워요.` },
            { q: '어림한 두 수를 곱하면 얼마일까요?', eq: `${A} × ${B} = □`, a: right, why: { _: '0을 떼고 곱한 다음, 뗀 0을 모두 붙여요.' }, exp: `약 ${right}이에요.` },
        ],
        exp: `${A} × ${B} = ${right}이라서 약 ${right}이에요. 정확한 값은 ${a * b}이에요.`,
    };
};
const LOOKS = ['너무 작아요', '알맞아요', '너무 커요'];
const looksRight = (r) => {
    const [a, b, A, B] = pickNear(r);
    const kind = r.int(0, 2);
    const wrong = [a * (b % 10) + a * Math.floor(b / 10), a * b, a * b * 10][kind];
    const said = kind === 0 ? Math.min(wrong, Math.round(a * b / 10)) : wrong;
    return {
        q: `계산기로 ${a} × ${b}을 했더니 ${said}이 나왔어요. 어림셈으로 살펴보면 어떤가요?`, choices: LOOKS, a: LOOKS[kind],
        why: Object.fromEntries(LOOKS.map((l) => [l, `${A} × ${B}으로 어림해 보세요. 그 값과 ${said}을 견주어 보세요.`])),
        steps: [
            { q: '가까운 몇백과 몇십으로 바꾼 식은 무엇일까요?', choices: r.shuffle([`${A} × ${B}`, `${A} × ${B * 10}`, `${A / 10} × ${B}`]), a: `${A} × ${B}`, why: { _: `${a}에 가까운 몇백, ${b}에 가까운 몇십을 찾아요.` }, exp: `${A} × ${B}으로 어림해요.` },
            { q: '어림한 값은 얼마일까요?', eq: `${A} × ${B} = □`, a: A * B, why: { _: '0을 떼고 곱한 다음, 뗀 0을 모두 붙여요.' }, exp: `약 ${A * B}이에요. 이제 ${said}과 견주어 보세요.` },
        ],
        exp: `어림하면 약 ${A * B}이에요. ${said}은 ${['훨씬 작으니까 잘못 누른 거예요', '가까우니까 알맞아요', '훨씬 크니까 잘못 누른 거예요'][kind]}.`,
    };
};
const line398 = (() => { const l = numberLine(30, 34, 280, 300, 500, range(21).map((i) => [300 + i * 10, i % 10 === 0 ? 300 + i * 10 : undefined])); return pic(340, 70, [...l.items, line(l.at(398), 30, l.at(398), 14, 'help'), text(l.at(398), 7, '398', { size: 14, tone: 'help' })]); })();
const lesson6 = {
    warm: [oneDigit],
    explore: { say: '398 × 21을 빨리 어림해 볼까요? 먼저 398을 살펴보세요.', q: '398은 어느 몇백에 가장 가까울까요?', pic: line398, a: 400, why: { 300: '398은 300에서 멀어요. 더 가까운 몇백을 보세요.', 390: '몇백으로 답해요. 뒤의 두 자리가 0인 수예요.', _: '398 표시에서 가장 가까운 큰 눈금을 보세요.' }, exp: '400에 가장 가까워요. 2만 차이 나요.' },
    show: [
        { say: '398은 400에, 21은 20에 가까워요.', pic: line398, eq: '398 → 400,  21 → 20' },
        { say: '바꾼 수로 곱하면 약 8000이에요. 정확한 답은 8000에 가까울 거예요.', pic: multPic(400, 20), eq: '400 × 20 = 8000' },
        { say: '실제로 곱하면 8358이에요. 어림한 값과 비슷하니까 믿을 수 있어요.', pic: multPic(398, 21), eq: '398 × 21 = 8358' },
        { say: '나눗셈은 거꾸로 확인해요. 나누는 수와 몫을 곱해요.', pic: longDiv(175, 40), eq: '40 × 4 = 160' },
        { say: '여기에 나머지를 더해서 처음 수가 나오면 맞게 계산한 거예요.', pic: barPic([[160, '40 × 4 = 160', 'soft'], [15, '15', 'a']], { whole: 175 }), eq: '160 + 15 = 175' },
    ],
    make: [checkBack, about, looksRight],
    remember: '나누는 수 × 몫에 나머지를 더하면 처음 수가 돼요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6];
