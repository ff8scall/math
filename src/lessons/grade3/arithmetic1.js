import { arrow, barPic, line, numberLine, pic, poly, range, text, withParticle } from '../kit.js';
import { addPic, digitsOf, markedLine, matPic, subEvents, subPic, twoBars, whyOf, wrongChoices } from './pics1.js';

const PLACE = ['일', '십', '백'];
const back = (n) => digitsOf(n).reverse();
const carriesOf = (a, b) => {
    const [A, B] = [back(a), back(b)];
    let carry = 0;
    return range(3).map((p) => { carry = A[p] + B[p] + carry > 9 ? 1 : 0; return carry; });
};
const countOf = (list) => list.reduce((n, v) => n + v, 0);

// --- Adding
const addAsk = (a, b) => {
    const [A, B] = [back(a), back(b)];
    const up = carriesOf(a, b);
    const answer = a + b;
    const inOf = (p) => (p ? up[p - 1] : 0);
    const totals = range(3).map((p) => A[p] + B[p] + inOf(p));
    const sumOf = (p) => `${inOf(p) ? '1 + ' : ''}${A[p]} + ${B[p]}`;
    const noCarry = range(3).reduce((n, p) => n + ((A[p] + B[p]) % 10) * 10 ** p, 0) + (up[2] ? 1000 : 0);
    const joined = Number(range(3).map((p) => A[p] + B[p]).reverse().join(''));
    const lost = (p) => `${PLACE[p]}의 자리 합이 10이거나 10보다 커요. ${PLACE[p + 1]}의 자리로 올린 1도 더했나요?`;
    const why = whyOf(answer, [
        ...(up[0] ? [[answer - 10, lost(0)]] : []),
        ...(up[1] ? [[answer - 100, lost(1)]] : []),
        [noCarry, '받아올린 1을 빠뜨렸어요. 10개가 되면 윗자리로 1을 올려요.'],
        [joined, '한 자리에는 숫자를 하나만 써요. 10개가 되면 윗자리로 올려요.'],
        ...(up[2] ? [[answer - 1000, '백의 자리 합이 10이거나 10보다 커요. 천의 자리에 1을 써야 해요.']] : []),
        [Math.abs(a - b), '뺄셈을 했어요. 두 수를 모으는 덧셈이에요.'],
        [answer + 10, `십의 자리를 다시 봐요. ${sumOf(1)}을 계산해 보세요.`],
        [answer + 100, `백의 자리를 다시 봐요. ${sumOf(2)}을 계산해 보세요.`],
    ], `일의 자리부터 차례로 더해요. 먼저 ${A[0]} + ${B[0]}이에요.`);
    const step = (p) => ({
        q: p ? `${PLACE[p]}의 자리를 더하면 얼마일까요?${inOf(p) ? ' 올라온 1도 더해요.' : ''}` : '일의 자리부터 더하면 얼마일까요?',
        eq: `${sumOf(p)} = □`, a: totals[p], pic: addPic(a, b, { at: p }),
        why: whyOf(totals[p], inOf(p) ? [[A[p] + B[p], '아래에서 올라온 1을 빠뜨렸어요. 1을 더 더해요.']] : [[totals[p] % 10, '올릴 것까지 모두 세어 보세요. 10이거나 10보다 커요.']], `${PLACE[p]} 모형이 모두 몇 개인지 세어 보세요.`),
        exp: up[p] ? `${totals[p]}은 10과 ${totals[p] - 10}이에요. ${totals[p] - 10}을 쓰고 1을 올려요.` : `${PLACE[p]}의 자리에 ${totals[p]}을 써요.`,
    });
    return {
        q: '두 수의 합을 구하세요.', eq: `${a} + ${b} = □`, pic: addPic(a, b), a: answer, why,
        steps: [step(0), step(1), {
            q: `백의 자리까지 더해서 답을 완성하면 얼마일까요?${inOf(2) ? ' 올라온 1도 더해요.' : ''}`, eq: `백의 자리: ${sumOf(2)}`, a: answer, pic: addPic(a, b, { at: 2 }),
            why: whyOf(answer, [[totals[2], `${totals[2]}은 백의 자리의 수예요. 십의 자리와 일의 자리도 이어 써요.`], ...(inOf(2) ? [[answer - 100, '십의 자리에서 올라온 1도 더해요.']] : [])], '빈칸에 백의 자리를 쓰고, 이미 쓴 두 숫자와 이어 읽어 보세요.'),
            exp: `백의 자리는 ${sumOf(2)} = ${totals[2]}이에요. 답은 ${answer}이에요.`,
        }],
        exp: `${range(3).map((p) => `${sumOf(p)} = ${totals[p]}`).join(', ')}. 답은 ${answer}이에요.`,
    };
};
const twoNumbers = (r, isRight, max = 999) => {
    const make = () => [r.int(112, 789), r.int(112, 789)];
    return r.until(make, ([a, b]) => a + b <= max && a % 10 && b % 10 && a !== b && isRight(carriesOf(a, b)));
};
const addPlain = (r) => addAsk(...twoNumbers(r, (up) => countOf(up) === 0));
const addOnce = (r) => addAsk(...twoNumbers(r, (up) => countOf(up) === 1 && !up[2]));
const addTwice = (r) => addAsk(...twoNumbers(r, (up) => up[0] && up[1] && !up[2]));
const addThrice = (r) => addAsk(...twoNumbers(r, (up) => countOf(up) === 3, 1500));

// Blocks of both numbers slide down to one place, ones first
const gather = (a, b, k) => {
    const [A, B] = [digitsOf(a), digitsOf(b)];
    const isMoved = (p) => p > 2 - k;
    return matPic([A.map((n, p) => (isMoved(p) ? 0 : n)), B.map((n, p) => (isMoved(p) ? 0 : n)), A.map((n, p) => (isMoved(p) ? n + B[p] : 0))].map((n) => ({ n })));
};

const lesson1 = {
    warm: [{ q: '28과 15를 더하면 얼마일까요?', eq: '28 + 15 = □', a: 43, why: { 33: '8 + 5는 13이에요. 10은 십의 자리로 올려서 더해요.', 313: '한 자리에는 숫자를 하나만 써요. 13의 10은 십의 자리로 올려요.', 13: '15를 더해야 해요. 28보다 커져요.', _: '8 + 5를 먼저 하고, 10이 되면 십의 자리로 올려요.' }, exp: '8 + 5 = 13, 10을 올리면 43이에요.' }],
    explore: {
        say: '123과 214를 모형으로 놓았어요. 같은 모형끼리 모아 보세요.', q: '모은 모형이 나타내는 수는 얼마인가요?',
        tap: { label: '같은 모형끼리 모으기', n: 3, pic: (k) => gather(123, 214, k) },
        a: 337, why: { 123: '123은 처음 수예요. 맨 아래에 모은 모형을 읽어 보세요.', 214: '214는 더하는 수예요. 맨 아래에 모은 모형을 읽어 보세요.', 13: '모형의 개수만 세었어요. 백 모형 1개는 100이에요.', _: '맨 아래에서 백, 십, 일 모형을 차례로 세어 보세요.' },
        exp: '백 3개, 십 3개, 일 7개니까 337이에요.',
    },
    show: [
        { say: '243과 128을 더해요. 같은 자리끼리 줄을 맞춰 써요.', pic: addPic(243, 128), eq: '243 + 128 = □' },
        { say: '일 모형을 모으면 11개예요. 10개를 묶을 수 있어요.', pic: addPic(243, 128, { at: 0 }), eq: '3 + 8 = 11' },
        { say: '일 모형 10개를 십 모형 1개로 바꿔요. 이렇게 윗자리로 올리는 것이 받아올림이에요.', pic: addPic(243, 128, { at: 0, isTraded: true }), eq: '1을 쓰고, 1을 올려요' },
        { say: '십 모형은 올라온 1개까지 모두 7개예요.', pic: addPic(243, 128, { at: 1, isTraded: true }), eq: '1 + 4 + 2 = 7' },
        { say: '백 모형은 3개예요. 합은 371이에요.', pic: addPic(243, 128, { at: 2, isTraded: true }), eq: '243 + 128 = 371' },
    ],
    make: [addPlain, addOnce],
    types: ['g3-block-sum:1'],
    remember: '일의 자리부터 더하고, 10개가 되면 윗자리로 1을 올려요.',
};

// --- 받아올림이 여러 번
const lesson2 = {
    warm: [addOnce],
    explore: {
        say: '167과 158을 모았어요. 10개가 된 모형을 윗자리 모형 1개로 바꿔 보세요.', q: '모형이 나타내는 수는 얼마인가요?',
        tap: { label: '10개를 윗자리 1개로 바꾸기', n: 2, pic: (k) => matPic([[{ n: [2, 11, 15], ring: [0, 0, 10] }, { n: [2, 12, 5], ring: [0, 10, 0] }, { n: [3, 2, 5], ring: [1, 0, 0] }][k]]) },
        a: 325, why: { 215: '바꾼 모형 두 개를 빠뜨렸어요. 지금 놓인 모형을 세어 보세요.', 225: '새로 생긴 백 모형도 세어요.', 10: '개수만 세었어요. 백 모형 1개는 100, 십 모형 1개는 10이에요.', _: '백, 십, 일 모형을 차례로 세어 보세요.' },
        exp: '백 3개, 십 2개, 일 5개니까 325예요.',
    },
    show: [
        { say: '356과 278을 더해요. 일의 자리부터 시작해요.', pic: addPic(356, 278), eq: '356 + 278 = □' },
        { say: '일의 자리 합은 14예요. 4를 쓰고 1을 올려요.', pic: addPic(356, 278, { at: 0, isTraded: true }), eq: '6 + 8 = 14' },
        { say: '십의 자리는 올라온 1까지 13개예요. 또 10개가 넘었어요.', pic: addPic(356, 278, { at: 1 }), eq: '1 + 5 + 7 = 13' },
        { say: '십 모형 10개를 백 모형 1개로 바꿔요. 3을 쓰고 1을 올려요.', pic: addPic(356, 278, { at: 1, isTraded: true }), eq: '십의 자리에 3, 백의 자리로 1' },
        { say: '백의 자리도 올라온 1을 더해요. 합은 634예요.', pic: addPic(356, 278, { at: 2, isTraded: true }), eq: '1 + 3 + 2 = 6' },
        { say: '백 모형 10개는 1000이에요. 그래서 천의 자리에 1을 써요.', pic: addPic(685, 547, { at: 2, isTraded: true }), eq: '685 + 547 = 1232' },
    ],
    make: [addTwice, addThrice],
    types: ['g3-fix-sum:2', 'g3-column-gap:2'],
    remember: '10개가 될 때마다 윗자리로 1을 올리고, 올린 1을 꼭 더해요.',
};

// --- Taking away
const subAsk = (a, b) => {
    const [A, B] = [back(a), back(b)];
    const answer = a - b;
    const events = subEvents(a, b);
    const last = events.at(-1).now;
    const lent = (p) => events.some(({ to }) => to === p);
    const isZero = lent(0) && A[1] === 0;
    const takeAt = (p) => events.findIndex(({ take }) => take === p);
    const tradeAt = (p) => events.findIndex(({ to }) => to === p);
    const turned = Number(range(3).map((p) => Math.abs(A[p] - B[p])).reverse().join(''));
    const low = range(3).find((p) => A[p] < B[p]) ?? 0;
    const forgot = (p) => `${PLACE[p]}의 자리에서 1을 아랫자리로 보냈어요. ${PLACE[p]}의 자리 수는 1 작아져요.`;
    const zeroSaid = '십의 자리 0은 백에서 10을 받아요. 그중 1을 일의 자리로 보내면 9가 남아요.';
    const why = whyOf(answer, [
        [turned, `${PLACE[low]}의 자리에서 거꾸로 ${B[low]} - ${A[low]}을 했어요. 윗자리에서 10을 받아 와요.`],
        ...(lent(0) ? [[answer + 10, isZero ? zeroSaid : forgot(1)]] : []),
        ...(lent(1) ? [[answer + 100, forgot(2)]] : []),
        ...(lent(0) && lent(1) ? [[answer + 110, '아랫자리로 보낸 1을 두 자리 모두에서 빼 주세요.']] : []),
        [a + b, '덧셈을 했어요. 덜어 내면 처음보다 작아져요.'],
        [answer - 10, `십의 자리를 다시 봐요. ${last[1]} - ${B[1]}을 계산해 보세요.`],
        [answer - 100, `백의 자리를 다시 봐요. ${last[2]} - ${B[2]}을 계산해 보세요.`],
    ], lent(0) ? `일의 자리부터 봐요. ${A[0]}에서 ${B[0]}을 뺄 수 있나요?` : `일의 자리부터 빼요. 먼저 ${A[0]} - ${B[0]}이에요.`);
    const swap = (p) => ({
        q: `${A[p]}에서 ${B[p]}을 뺄 수 없어요. ${PLACE[p + 1]} 모형 1개를 바꾸면 ${PLACE[p]} 모형은 모두 몇 개가 될까요?`, eq: `${A[p]} + 10 = □`, a: A[p] + 10, unit: '개', pic: subPic(a, b, tradeAt(p), p),
        why: whyOf(A[p] + 10, [[10, `원래 있던 ${A[p]}개도 함께 세어요.`], [A[p] + 1, `${PLACE[p + 1]} 모형 1개는 ${PLACE[p]} 모형 10개와 같아요.`]], `${PLACE[p + 1]} 모형 1개는 ${PLACE[p]} 모형 10개예요. ${A[p]}개에 10개를 더해요.`),
        exp: `${A[p]} + 10 = ${A[p] + 10}이에요.`,
    });
    const take = (p) => ({
        q: `${PLACE[p]}의 자리를 빼면 얼마일까요?`, eq: `${last[p]} - ${B[p]} = □`, a: last[p] - B[p], pic: subPic(a, b, takeAt(p), p),
        why: whyOf(last[p] - B[p], [[last[p] + B[p], '더하지 말고 빼요.'], [Math.abs(A[p] - B[p]), `지금 ${PLACE[p]} 모형은 ${last[p]}개예요. 위에 작게 쓴 수를 보세요.`]], `${PLACE[p]} 모형 ${last[p]}개에서 ${B[p]}개를 덜어 내 보세요.`),
        exp: `${last[p]} - ${B[p]} = ${last[p] - B[p]}이에요.`,
    });
    const steps = [
        ...(isZero ? [{
            q: '십 모형이 없어요. 백 모형 1개를 십 모형 10개로 바꾸고, 그중 1개를 일 모형으로 바꿔요. 십 모형은 몇 개 남을까요?', a: 9, unit: '개', pic: subPic(a, b, 1, 1),
            why: { 10: '10개 가운데 1개를 일 모형으로 바꿨어요.', 0: '백 모형 1개를 바꿔서 십 모형이 생겼어요.', _: '10개에서 1개를 빼 보세요.' }, exp: '10 - 1 = 9예요.',
        }] : lent(0) ? [swap(0)] : []),
        take(0), ...(!lent(0) && lent(1) ? [swap(1)] : []), take(1),
        {
            q: '백의 자리까지 빼서 답을 완성하면 얼마일까요?', eq: `백의 자리: ${last[2]} - ${B[2]}`, a: answer, pic: subPic(a, b, takeAt(2), 2),
            why: whyOf(answer, [[last[2] - B[2], '백의 자리의 수예요. 이미 쓴 두 숫자와 이어 써요.'], [answer + 100, '백 모형 1개는 십 모형으로 바꿨어요. 남은 백 모형을 세어요.']], '빈칸에 백의 자리를 쓰고, 이미 쓴 두 숫자와 이어 읽어 보세요.'),
            exp: `백의 자리는 ${last[2]} - ${B[2]} = ${last[2] - B[2]}이에요. 답은 ${answer}이에요.`,
        },
    ];
    return {
        q: '두 수의 차를 구하세요.', eq: `${a} - ${b} = □`, pic: subPic(a, b), a: answer, why, steps,
        exp: `${range(3).map((p) => `${last[p]} - ${B[p]} = ${last[p] - B[p]}`).join(', ')}. 답은 ${answer}이에요.`,
    };
};
const twoToTake = (r, isRight, make = () => [r.int(231, 899), r.int(113, 698)]) => r.until(make, ([a, b]) => a - b >= 101 && a % 10 !== b % 10 && b % 10 && isRight(back(a), back(b)));
const fromTen = (r) => subAsk(...twoToTake(r, (A, B) => A[0] < B[0] && A[1] - 1 >= B[1]));
const fromHundred = (r) => subAsk(...twoToTake(r, (A, B) => A[0] > B[0] && A[1] < B[1]));
const fromBoth = (r) => subAsk(...twoToTake(r, (A, B) => A[0] < B[0] && A[1] <= B[1] && A[1] > 0));
const fromZero = (r) => subAsk(...twoToTake(r, (A, B) => A[0] < B[0] && A[1] === 0 && B[1] > 0, () => [r.int(3, 9) * 100 + r.pick([0, r.int(1, 7)]), r.int(113, 698)]));

const lesson3 = {
    warm: [{ q: '43에서 15를 빼면 얼마일까요?', eq: '43 - 15 = □', a: 28, why: { 32: '거꾸로 5 - 3을 했어요. 십 1개를 일 10개로 바꿔서 빼요.', 38: '십의 자리에서 1을 보냈으니 십의 자리는 3이 돼요.', 58: '더하지 말고 빼요.', _: '3에서 5를 뺄 수 없어요. 십 1개를 일 10개로 바꿔 보세요.' }, exp: '13 - 5 = 8, 3 - 1 = 2이니까 28이에요.' }],
    explore: {
        say: '342에서 115를 빼요. 일 모형이 2개뿐이라 5개를 덜어 낼 수 없어요.', q: '일 모형은 모두 몇 개가 되었나요?',
        tap: { label: '십 모형 1개를 일 모형 10개로 바꾸기', n: 1, pic: (k) => matPic([k ? { n: [3, 3, 12], ring: [0, 0, 10] } : { n: [3, 4, 2] }]) },
        a: 12, unit: '개', why: { 10: '새로 생긴 10개에 원래 있던 2개도 더해요.', 3: '3개는 십 모형이에요. 맨 오른쪽 칸을 보세요.', 2: '십 모형을 바꾼 뒤에 다시 세어 보세요.', _: '맨 오른쪽 칸의 일 모형을 세어 보세요.' },
        exp: '10개와 2개를 더해 12개예요. 이제 5개를 덜어 낼 수 있어요.',
    },
    show: [
        { say: '342에서 115를 빼요. 2에서 5를 뺄 수 없어요.', pic: subPic(342, 115, 0, 0), eq: '342 - 115 = □' },
        { say: '십 모형 1개를 일 모형 10개로 바꿔요. 이것이 받아내림이에요.', pic: subPic(342, 115, 1, 0), eq: '십 4 → 3,  일 2 → 12' },
        { say: '이제 일의 자리를 뺄 수 있어요. 빗금 친 모형이 덜어 낸 것이에요.', pic: subPic(342, 115, 2, 0), eq: '12 - 5 = 7' },
        { say: '십의 자리는 4가 아니라 3에서 빼요.', pic: subPic(342, 115, 3, 1), eq: '3 - 1 = 2' },
        { say: '백의 자리까지 빼면 227이에요.', pic: subPic(342, 115, 4, 2), eq: '342 - 115 = 227' },
        { say: '십의 자리가 모자라면 백 모형 1개를 십 모형 10개로 바꿔요.', pic: subPic(428, 153, 2, 1), eq: '백 4 → 3,  십 2 → 12' },
    ],
    make: [fromTen, fromHundred],
    types: ['g3-block-sum:2'],
    remember: '뺄 수 없으면 윗자리 1개를 10개로 바꾸고, 윗자리는 1 작게 써요.',
};

const lesson4 = {
    warm: [fromTen],
    explore: {
        say: '300에서 빼려고 해요. 십 모형도 일 모형도 없어요. 차례로 바꿔 보세요.', q: '십 모형은 몇 개가 되었나요?',
        tap: { label: '윗자리 1개를 10개로 바꾸기', n: 2, pic: (k) => matPic([[{ n: [3, 0, 0] }, { n: [2, 10, 0], ring: [0, 10, 0] }, { n: [2, 9, 10], ring: [0, 0, 10] }][k]]) },
        a: 9, unit: '개', why: { 10: '십 모형 10개 가운데 1개를 일 모형으로 바꿨어요. 다시 세어 보세요.', 2: '2개는 백 모형이에요. 가운데 칸을 보세요.', _: '가운데 칸의 십 모형을 세어 보세요.' },
        exp: '십 모형 10개에서 1개를 바꿔서 9개가 남았어요.',
    },
    show: [
        { say: '532에서 178을 빼요. 십 모형 1개를 바꿔서 일의 자리부터 빼요.', pic: subPic(532, 178, 1, 0), eq: '12 - 8 = 4' },
        { say: '십의 자리는 2가 되었어요. 2에서 7을 뺄 수 없으니 백에서 또 받아내려요.', pic: subPic(532, 178, 3, 1), eq: '12 - 7 = 5' },
        { say: '백의 자리는 4가 되었어요. 답은 354예요.', pic: subPic(532, 178, 5, 2), eq: '4 - 1 = 3' },
        { say: '이번에는 402에서 175를 빼요. 십의 자리가 0이라 바로 받아내릴 수 없어요.', pic: subPic(402, 175, 0, 0), eq: '402 - 175 = □' },
        { say: '먼저 백 모형 1개를 십 모형 10개로 바꿔요.', pic: subPic(402, 175, 1, 1), eq: '백 4 → 3,  십 0 → 10' },
        { say: '그중 1개를 일 모형으로 바꿔요. 십의 자리에는 9가 남아요.', pic: subPic(402, 175, 2, 0), eq: '십 10 → 9,  일 2 → 12' },
        { say: '이제 자리마다 빼면 227이에요.', pic: subPic(402, 175, 5), eq: '402 - 175 = 227' },
    ],
    make: [fromBoth, fromZero],
    types: ['g3-fix-sum:3', 'g3-column-gap:3'],
    remember: '십의 자리가 0이면 백에서 먼저 바꿔요. 그러면 십의 자리는 9가 돼요.',
};

// --- 어림셈
const near = (r, h) => h * 100 + r.pick([-1, 1]) * r.int(2, 14);
const roundOf = (n) => Math.round(n / 100) * 100;
const closeLine = (n) => { const from = Math.floor(n / 100) * 100; return markedLine(from - 100, from + 200, range(31).map((i) => [from - 100 + i * 10, i % 10 ? undefined : from - 100 + i * 10]), [[n, n]]); };
const closeStep = (n) => ({
    q: `${n}은 몇백에 가장 가까울까요?`, a: roundOf(n), pic: closeLine(n),
    why: whyOf(roundOf(n), [[n, '그대로 쓰지 말고, 가장 가까운 큰 눈금을 읽어요.'], [roundOf(n) + (n < roundOf(n) ? -100 : 100), '두 큰 눈금 가운데 어느 쪽이 더 가까운지 다시 보세요.']], '화살표에서 가장 가까운 큰 눈금의 수를 읽어 보세요.'), exp: `${n}은 ${roundOf(n)}에 가장 가까워요.`,
});
const roughSum = (r) => {
    const isPlus = r.bool();
    const [h, k] = r.until(() => [r.int(2, 7), r.int(1, 5)], ([x, y]) => x !== y && (isPlus ? x + y <= 10 : x - y >= 1));
    const [a, b] = [near(r, h), near(r, k)];
    const op = isPlus ? '+' : '-';
    const answer = isPlus ? (h + k) * 100 : (h - k) * 100;
    return {
        q: '두 수를 각각 몇백으로 어림해서 계산하면 얼마일까요?', eq: `${a} ${op} ${b} → □`, a: answer,
        why: whyOf(answer, [
            [isPlus ? a + b : a - b, '정확하게 계산했어요. 이번에는 두 수를 먼저 몇백으로 바꿔요.'],
            [answer + 100, `${a}과 ${b}이 각각 어느 몇백에 가까운지 다시 보세요.`], [answer - 100, `${a}과 ${b}이 각각 어느 몇백에 가까운지 다시 보세요.`],
            [isPlus ? Math.abs(h - k) * 100 : (h + k) * 100, `기호를 다시 보세요. ${isPlus ? '더하는' : '빼는'} 식이에요.`],
            [isPlus ? h + k : h - k, '백이 몇 개인지 세었어요. 답은 몇백으로 써요.'],
        ], `${a}은 몇백에 가까울까요? 먼저 그것부터 찾아요.`),
        steps: [closeStep(a), closeStep(b), { q: '몇백끼리 계산하면 얼마일까요?', eq: `${h * 100} ${op} ${k * 100} = □`, a: answer, why: { [isPlus ? h + k : h - k]: '백이 몇 개인지 세었어요. 몇백으로 써요.', _: `백 ${h}개와 백 ${k}개로 생각해 보세요.` }, exp: `${h * 100} ${op} ${k * 100} = ${answer}이에요.` }],
        exp: `${a}은 ${h * 100}쯤, ${b}은 ${k * 100}쯤이라서 ${answer}쯤이에요.`,
    };
};
// Which one can be the exact answer? All end in the same digit, so only the size helps.
const possible = (r) => {
    const isPlus = r.bool();
    const [h, k] = r.until(() => [r.int(3, 7), r.int(1, 4)], ([x, y]) => (isPlus ? x + y <= 9 : x - y >= 2));
    const [a, b] = [near(r, h), near(r, k)];
    const op = isPlus ? '+' : '-';
    const [exact, rough] = [isPlus ? a + b : a - b, isPlus ? (h + k) * 100 : (h - k) * 100];
    const list = [exact - 100, exact + 100, exact + 200].map((n) => [String(n), `${h * 100} ${op} ${k * 100}은 ${rough}이에요. ${n}은 ${rough}에서 너무 멀어요.`]);
    return {
        q: '한 사람만 바르게 계산했어요. 어림해서 바른 답을 고르세요.', eq: `${a} ${op} ${b}`, ...wrongChoices(r, String(exact), list),
        steps: [
            { q: '두 수를 몇백으로 어림하면 어떤 식이 될까요?', ...wrongChoices(r, `${h * 100} ${op} ${k * 100}`, [[`${(h + 1) * 100} ${op} ${k * 100}`, `${a}은 몇백에 가장 가까운지 다시 보세요.`], [`${h * 100} ${op} ${(k + 1) * 100}`, `${b}은 몇백에 가장 가까운지 다시 보세요.`]]), exp: `${a}은 ${h * 100}쯤, ${b}은 ${k * 100}쯤이에요.` },
            { q: '어림한 답은 얼마일까요?', eq: `${h * 100} ${op} ${k * 100} = □`, a: rough, why: { _: '백이 몇 개인지로 생각해 보세요.' }, exp: `${rough}쯤이에요. 이 수에 가까운 것을 고르면 돼요.` },
        ],
        exp: `${rough}쯤이어야 하니까 ${exact}이 알맞아요.`,
    };
};
const sliderLine = (v) => {
    const l = numberLine(24, 60, 290, 200, 500, range(31).map((i) => [200 + i * 10, i % 10 ? undefined : 200 + i * 10]), 13);
    return pic(340, 90, [l.items, line(l.at(289), 36, l.at(289), 54, 'bold'), poly([[l.at(289) - 5, 46], [l.at(289) + 5, 46], [l.at(289), 55]], 'dark'), text(l.at(289) - 9, 42, 289, { size: 15, bold: true, anchor: 'end' }), arrow(l.at(v), 10, l.at(v), 58, 'help')]);
};

const lesson5 = {
    warm: [addPlain],
    explore: {
        say: '학교에 학생이 289명 있어요. 289는 어느 큰 눈금과 가장 가까울까요?', q: '점선 화살표를 289와 가장 가까운 큰 눈금으로 옮기세요.',
        slide: { min: 200, max: 500, step: 100, start: 500, pic: sliderLine, label: (v) => `화살표가 ${v}을 가리켜요` }, a: 300,
        why: { 200: '200과 289 사이는 눈금이 많아요. 반대쪽도 살펴보세요.', 400: '400은 멀어요. 289 바로 옆의 큰 눈금을 찾아요.', _: '289에서 양쪽 큰 눈금까지 몇 칸인지 견주어 보세요.' }, exp: '289는 300에 아주 가까워요. 그래서 300쯤이라고 해요.',
    },
    show: [
        { say: '정확한 값 대신 가까운 수로 생각하는 것을 어림한다고 해요.', pic: closeLine(289), eq: '289는 300쯤' },
        { say: '412는 400에 가까워요.', pic: closeLine(412), eq: '412는 400쯤' },
        { say: '289와 412의 합은 300 더하기 400으로 어림해요.', eq: '289 + 412 → 300 + 400 = 700' },
        { say: '정확한 합은 701이에요. 어림한 700과 아주 가까워요.', pic: closeLine(701), eq: '289 + 412 = 701' },
        { say: '계산한 답이 어림한 수와 많이 다르면 다시 계산해요.', eq: '601은 700과 멀어요 → 다시!' },
    ],
    make: [roughSum, possible],
    types: ['g3-estimate:2'],
    remember: '가까운 몇백으로 어림하면 답이 얼마쯤인지 미리 알 수 있어요.',
};

// --- 이야기 문제
const NAMES = ['민지', '준호', '서아', '하준', '지우'];
const stepsFor = (r, { asks, others, a, b, isPlus, unit, bars }) => {
    const [op, wrongOp] = isPlus ? ['+', '-'] : ['-', '+'];
    const answer = isPlus ? a + b : a - b;
    return [
        { q: '묻는 것은 무엇일까요?', choices: r.shuffle([asks, ...others]), a: asks, why: { _: '이야기의 마지막 문장을 다시 읽어 보세요.' }, exp: `묻는 것은 ${asks}예요.` },
        { q: '그림에 알맞은 식은 무엇일까요?', pic: bars, choices: r.shuffle([`${a} + ${b}`, `${a} - ${b}`]), a: `${a} ${op} ${b}`, why: { [`${a} ${wrongOp} ${b}`]: isPlus ? '물음표는 두 부분을 모은 전체예요.' : '물음표는 큰 수의 한 부분이에요.' }, exp: `${a} ${op} ${b}이에요.` },
        { q: '일의 자리부터 계산하면 얼마일까요?', eq: `${a} ${op} ${b} = □`, a: answer, unit, why: { _: isPlus ? '10개가 되면 윗자리로 1을 올려요.' : '뺄 수 없는 자리는 윗자리에서 10을 받아 와요.' }, exp: `${a} ${op} ${b} = ${answer}이에요.` },
    ];
};
const wholeBar = (x, y, whole, labels) => barPic([[x, labels[0]], [y, labels[1], 'a']], { whole });
const bigPair = (r) => r.until(() => [r.int(215, 520), r.int(118, 389)], ([a, b]) => a - b >= 70 && a % 10 !== b % 10 && a + b < 900 && countOf(carriesOf(a, b)) > 0 && countOf(carriesOf(a - b, b)) > 0);
const story = (r) => {
    const [a, b] = bigPair(r);
    const name = r.pick(NAMES);
    const [q, unit, asks, others, isPlus, bars] = r.pick([
        [`도서관에 동화책이 ${a}권, 과학책이 ${b}권 있어요. 두 책은 모두 몇 권일까요?`, '권', '두 책을 합한 수', ['동화책의 수', '더 많은 책의 수'], true, wholeBar(a, b, '?', [`동화책 ${a}`, `과학책 ${b}`])],
        [`${withParticle(name, '은')} 줄넘기를 어제 ${a}번, 오늘 ${b}번 했어요. 이틀 동안 모두 몇 번 했을까요?`, '번', '이틀 동안 한 수', ['어제 한 수', '오늘 더 한 수'], true, wholeBar(a, b, '?', [`어제 ${a}`, `오늘 ${b}`])],
        [`색종이가 ${a}장 있었어요. 그중 ${b}장을 썼어요. 남은 색종이는 몇 장일까요?`, '장', '남은 색종이의 수', ['처음 색종이의 수', '쓴 색종이의 수'], false, wholeBar(b, a - b, a, [`쓴 것 ${b}`, '?'])],
        [`과수원에서 사과를 ${a}개, 배를 ${b}개 땄어요. 사과는 배보다 몇 개 더 많을까요?`, '개', '사과가 더 많은 수', ['사과와 배를 합한 수', '배의 수'], false, twoBars([[a, '사과', a], [b, '배', b]], '?')],
    ]);
    const answer = isPlus ? a + b : a - b;
    return {
        q, unit, a: answer,
        why: whyOf(answer, [
            [isPlus ? a - b : a + b, isPlus ? '빼면 안 돼요. 두 수를 모두 모은 수를 묻고 있어요.' : '더하면 안 돼요. 답은 큰 수보다 작아야 해요.'],
            [answer - 10, '십의 자리를 다시 보세요. 받아올림이나 받아내림을 했나요?'], [answer + 10, '십의 자리를 다시 보세요. 받아올림이나 받아내림을 했나요?'],
            [answer - 100, '백의 자리를 다시 보세요. 받아올림이나 받아내림을 했나요?'], [answer + 100, '백의 자리를 다시 보세요. 받아올림이나 받아내림을 했나요?'],
        ], isPlus ? `${a}과 ${b}을 모으는 식을 세워 보세요.` : `${a}에서 ${b}을 빼는 식을 세워 보세요.`),
        steps: stepsFor(r, { asks, others, a, b, isPlus, unit, bars }),
        exp: `${a} ${isPlus ? '+' : '-'} ${b} = ${answer}. 답은 ${answer}${unit}${{ 권: '이에요', 번: '이에요', 장: '이에요', 개: '예요' }[unit]}.`,
    };
};
// The words sound like one kind of sum, the story needs the other
const turnedStory = (r) => {
    const [a, b] = bigPair(r);
    const [q, unit, asks, others, isPlus, bars, trap] = r.pick([
        [`구슬을 동생에게 ${b}개 주었더니 ${a}개가 남았어요. 처음에 있던 구슬은 몇 개일까요?`, '개', '처음 구슬의 수', ['남은 구슬의 수', '준 구슬의 수'], true, wholeBar(a, b, '?', [`남은 것 ${a}`, `준 것 ${b}`]), '처음 구슬은 남은 것보다 많아야 해요. 준 것과 남은 것을 모아 보세요.'],
        [`상자에 도토리가 ${b}개 있었어요. 몇 개를 더 넣었더니 ${a}개가 되었어요. 더 넣은 도토리는 몇 개일까요?`, '개', '더 넣은 도토리의 수', ['처음 도토리의 수', '지금 도토리의 수'], false, wholeBar(b, a - b, a, [`처음 ${b}`, '?']), `“더”가 있어도 더하지 않아요. ${a}개가 전체이고, 그 한 부분을 찾아요.`],
        [`색종이를 ${b}장 썼더니 ${a}장이 남았어요. 처음에 있던 색종이는 몇 장일까요?`, '장', '처음 색종이의 수', ['남은 색종이의 수', '쓴 색종이의 수'], true, wholeBar(a, b, '?', [`남은 것 ${a}`, `쓴 것 ${b}`]), '처음 색종이는 남은 것보다 많아야 해요. 쓴 것과 남은 것을 모아 보세요.'],
    ]);
    const answer = isPlus ? a + b : a - b;
    return {
        q, unit, a: answer,
        why: whyOf(answer, [[isPlus ? a - b : a + b, trap], [a, '이야기에 이미 나온 수예요. 모르는 것이 무엇인지 찾아요.'], [b, '이야기에 이미 나온 수예요. 모르는 것이 무엇인지 찾아요.']], '전체와 부분을 막대로 그려 보세요. 모르는 것은 전체인가요, 부분인가요?'),
        steps: stepsFor(r, { asks, others, a, b, isPlus, unit, bars }),
        exp: isPlus ? `두 부분을 모으면 전체예요. ${a} + ${b} = ${answer}이에요.` : `전체에서 아는 부분을 빼요. ${a} - ${b} = ${answer}이에요.`,
    };
};

const lesson6 = {
    warm: [roughSum],
    explore: {
        say: '이야기를 읽고 어떤 셈인지 생각해 보세요.', q: '뺄셈으로 풀어야 하는 이야기는 무엇일까요?',
        choices: ['딱지 250장에서 120장을 잃어버렸어요. 몇 장 남았을까요?', '딱지가 250장 있는데 120장을 더 샀어요. 모두 몇 장일까요?', '빨간 딱지 250장, 파란 딱지 120장이 있어요. 모두 몇 장일까요?'], a: '딱지 250장에서 120장을 잃어버렸어요. 몇 장 남았을까요?',
        why: { '딱지가 250장 있는데 120장을 더 샀어요. 모두 몇 장일까요?': '더 사면 많아져요. 두 수를 모으는 덧셈이에요.', '빨간 딱지 250장, 파란 딱지 120장이 있어요. 모두 몇 장일까요?': '두 가지를 모두 모으니 덧셈이에요.' }, exp: '잃어버리고 남은 수는 뺄셈으로 구해요.',
    },
    show: [
        { say: '동화책 365권과 과학책 248권이 있어요. 모두 몇 권일까요?', pic: wholeBar(365, 248, '?', ['동화책 365', '과학책 248']) },
        { say: '두 부분을 모아 전체를 구할 때는 덧셈이에요.', pic: wholeBar(365, 248, '613', ['동화책 365', '과학책 248']), eq: '365 + 248 = 613' },
        { say: '동화책은 과학책보다 몇 권 더 많을까요? 두 수를 견줄 때는 뺄셈이에요.', pic: twoBars([[365, '동화책', 365], [248, '과학책', 248]], '?'), eq: '365 - 248 = 117' },
        { say: '구슬 130개를 주었더니 250개가 남았어요. 처음 수는 두 부분을 모은 전체예요.', pic: wholeBar(250, 130, '?', ['남은 것 250', '준 것 130']), eq: '250 + 130 = 380' },
        { say: '낱말만 보고 정하지 말고, 묻는 것이 전체인지 부분인지 살펴보세요.', eq: '전체는 덧셈, 부분은 뺄셈' },
    ],
    make: [story, turnedStory],
    types: ['g3-roads:2', 'g3-roads:3'],
    remember: '전체를 구할 때는 더하고, 한 부분이나 차이를 구할 때는 빼요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6];
