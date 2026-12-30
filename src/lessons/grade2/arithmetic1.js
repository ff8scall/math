import { barPic, circle, pic, range, tenFrame } from '../kit.js';
import { columnPic, flowPic, tensPic } from './pics1.js';

const T = (n) => Math.floor(n / 10);
const O = (n) => n % 10;

// --- Adding
const ADD_STORIES = [
    [(a, b) => `빨간 색종이가 ${a}장, 파란 색종이가 ${b}장 있어요. 모두 몇 장일까요?`, '장'],
    [(a, b) => `구슬을 ${a}개 모았는데 ${b}개를 더 얻었어요. 모두 몇 개일까요?`, '개'],
    [(a, b) => `어제 동화책을 ${a}쪽, 오늘 ${b}쪽 읽었어요. 모두 몇 쪽을 읽었을까요?`, '쪽'],
];
const twoPiles = (a, b) => tensPic({ tens: [[T(a), 'soft'], [T(b), 'b']], ones: [[O(a), 'a'], [O(b), 'b']] });
const adding = ({ numbers, isColumn = false }) => (r) => {
    const [a, b] = numbers(r);
    const total = a + b;
    const [story, unit] = isColumn || r.bool() ? [null, ''] : r.pick(ADD_STORIES);
    const ones = O(a) + O(b);
    const tens = T(a) + T(b);
    const boxes = '□'.repeat(String(total).length);
    return {
        q: story ? story(a, b) : isColumn ? '세로셈으로 계산하세요.' : '모두 얼마일까요?', eq: `${a} + ${b} = □`, a: total, unit,
        pic: isColumn ? columnPic(a, b, boxes, '+') : twoPiles(a, b),
        why: {
            [Number(`${tens}${ones}`)]: `일의 자리에 ${ones}을 그대로 썼어요. 10은 십의 자리로 보내요.`,
            ...(b < 10 ? { [a + b * 10]: `${b}은 낱개예요. 일의 자리 숫자와 더해요.` } : { [a + O(b)]: `${b}의 십의 자리도 더해야 해요.`, [a + T(b) * 10]: `${b}의 일의 자리도 더해야 해요.` }),
            [total - 10]: '일의 자리에서 만든 10을 잊었어요. 십의 자리에 1을 더해요.',
            [total - 100]: '십의 자리끼리 더한 수가 10이거나 10보다 커요. 백의 자리도 써요.',
            [total + 1]: '일의 자리 덧셈을 다시 해 보세요. 1만큼 커요.',
            [total - 1]: '일의 자리 덧셈을 다시 해 보세요. 1만큼 작아요.',
            _: '일의 자리끼리 먼저 더하고, 10이 되면 십의 자리로 보내요.',
        },
        steps: [
            { q: '일의 자리끼리 더하면 얼마일까요?', eq: `${O(a)} + ${O(b)} = □`, a: ones, why: { _: `${O(a)}에서 ${O(b)}만큼 이어 세어 보세요.` }, exp: `${O(a)} + ${O(b)} = ${ones}이에요.` },
            { q: '일 모형 10개를 십 모형 1개로 바꾸면 일 모형은 몇 개 남을까요?', pic: tensPic({ tens: [[T(a), 'soft'], [T(b), 'b']], ones: [[O(a), 'a'], [O(b), 'b']], ring: true }), a: O(ones), unit: '개', why: { [ones]: '10개를 바꾸면 그만큼 줄어들어요.', _: '점선으로 묶은 10개를 빼고 세어 보세요.' }, exp: `일의 자리 숫자는 ${O(ones)}이에요.` },
            { q: '바꾼 십 모형까지 더하면 십 모형은 모두 몇 개일까요?', pic: tensPic({ tens: [[T(a), 'soft'], ...(T(b) ? [[T(b), 'b']] : []), [1, 'c']], ones: [[O(ones), 'b']] }), eq: T(b) ? `${T(a)} + ${T(b)} + 1 = □` : `${T(a)} + 1 = □`, a: tens + 1, unit: '개', why: { [tens]: '받아올린 1개를 빠뜨렸어요.', _: '분홍색 십 모형 1개도 함께 세어요.' }, exp: tens + 1 > 9 ? `십 모형 ${tens + 1}개는 ${(tens + 1) * 10}이에요.` : `십의 자리 숫자는 ${tens + 1}이에요.` },
        ],
        exp: `일의 자리는 ${O(a)} + ${O(b)} = ${ones}이에요. 10을 받아올리면 ${a} + ${b} = ${total}이에요.`,
    };
};
const carries = ([a, b]) => O(a) + O(b) > 9;
const withOne = (r) => r.until(() => [r.int(14, 88), r.int(2, 9)], ([a, b]) => carries([a, b]) && a + b < 100);
const withTwo = (r) => r.until(() => [r.int(14, 79), r.int(12, 69)], ([a, b]) => carries([a, b]) && a + b < 100 && T(a) !== T(b));
const overHundred = (r) => r.until(() => [r.int(25, 98), r.int(25, 98)], ([a, b]) => carries([a, b]) && a + b > 100 && O(a + b) > 0);
const addOne = adding({ numbers: withOne });
const addOneColumn = adding({ numbers: withOne, isColumn: true });
const addTwo = adding({ numbers: withTwo });
const addHundred = adding({ numbers: overHundred, isColumn: true });

const frameSum = (r) => {
    const [a, b] = r.until(() => [r.int(6, 9), r.int(3, 9)], ([x, y]) => x + y > 10 && x + y < 19 && x !== y);
    return {
        q: '10을 먼저 만들어 더해 보세요.', eq: `${a} + ${b} = □`, a: a + b,
        pic: pic(330, 70, [...tenFrame(8, 5, a, { cell: 28 }), ...range(b).map((i) => circle(182 + (i % 5) * 28, 19 + Math.floor(i / 5) * 28, 10, 'b'))]),
        why: { 10: `10을 만들고 남은 수도 더해요.`, _: `${b}에서 ${10 - a}을 옮겨 10을 만들어요. 몇이 남을까요?` }, exp: `10과 ${a + b - 10}이니까 ${a + b}이에요.`,
    };
};

const lesson1 = {
    warm: [frameSum],
    explore: {
        say: '27에 5를 더해요. 일 모형이 몇 개인지 보세요.', q: '모두 얼마가 되었나요?',
        tap: { label: '다음으로', n: 2, pic: (k) => tensPic(k === 2 ? { tens: [[2, 'soft'], [1, 'c']], ones: [[2, 'b']] } : { tens: [[2, 'soft']], ones: [[7, 'a'], [5, 'b']], ring: k === 1 }) },
        a: 32, why: { 22: '새로 생긴 십 모형도 세었나요?', 5: '십 모형 하나는 10이에요. 10씩 세어요.', 212: '10개는 십 모형으로 바꾸었어요. 지금 있는 모형을 세어요.', _: '십 모형을 10씩 세고, 일 모형을 이어 세어 보세요.' }, exp: '십 모형 3개와 일 모형 2개라서 32예요.',
    },
    show: [
        { say: '27에 5를 더해요. 먼저 일 모형끼리 모아요.', pic: tensPic({ tens: [[2, 'soft']], ones: [[7, 'a'], [5, 'b']] }), eq: '27 + 5' },
        { say: '일의 자리끼리 더하면 12예요. 10이 넘었어요.', pic: tensPic({ tens: [[2, 'soft']], ones: [[7, 'a'], [5, 'b']], ring: true }), eq: '7 + 5 = 12' },
        { say: '10개를 십 모형 1개로 바꿔요. 받아올림이라고 해요.', pic: tensPic({ tens: [[2, 'soft'], [1, 'c']], ones: [[2, 'b']] }), eq: '십 모형 1개 더!' },
        { say: '십 모형 3개, 일 모형 2개이니 32예요.', pic: tensPic({ tens: [[2, 'soft'], [1, 'c']], ones: [[2, 'b']] }), eq: '27 + 5 = 32' },
        { say: '세로로 쓸 때는 받아올린 1을 십의 자리 위에 써요.', pic: columnPic(27, 5, 32, '+', { carry: true }), eq: '1 + 2 = 3' },
    ],
    make: [addOne, addOneColumn],
    remember: '일의 자리에서 10이 되면 십의 자리로 1을 받아올려요.',
};

const lesson2 = {
    warm: [addOne],
    explore: {
        say: '36에 27을 더해요. 모형을 모아 보세요.', q: '모두 얼마가 되었나요?',
        tap: { label: '다음으로', n: 2, pic: (k) => tensPic(k === 2 ? { tens: [[3, 'soft'], [2, 'b'], [1, 'c']], ones: [[3, 'b']] } : { tens: [[3, 'soft'], [2, 'b']], ones: [[6, 'a'], [7, 'b']], ring: k === 1 }) },
        a: 63, why: { 53: '분홍색 십 모형 1개도 세었나요?', 9: '십 모형 하나는 10이에요. 10씩 세어요.', _: '십 모형을 10씩 세고, 일 모형을 이어 세어 보세요.' }, exp: '십 모형 6개와 일 모형 3개라서 63이에요.',
    },
    show: [
        { say: '36 더하기 27이에요. 자리를 맞추어 세로로 써요.', pic: columnPic(36, 27, '□□', '+'), eq: '36 + 27' },
        { say: '일의 자리 6과 7을 더하면 13이에요. 3을 쓰고 1을 올려요.', pic: columnPic(36, 27, '□3', '+', { carry: true }), eq: '6 + 7 = 13' },
        { say: '십의 자리는 받아올린 1까지 더해서 6이에요.', pic: columnPic(36, 27, 63, '+', { carry: true }), eq: '1 + 3 + 2 = 6' },
        { say: '모형으로 보아도 63이에요.', pic: tensPic({ tens: [[3, 'soft'], [2, 'b'], [1, 'c']], ones: [[3, 'b']] }), eq: '36 + 27 = 63' },
        { say: '십의 자리도 10이거나 10이 넘으면 백의 자리로 1을 올려요.', pic: columnPic(75, 68, 143, '+', { carry: true }), eq: '1 + 7 + 6 = 14' },
    ],
    make: [addTwo, addHundred],
    remember: '일의 자리부터 더하고, 받아올린 1을 꼭 함께 더해요.',
};

// --- Taking away
const TAKE_STORIES = [
    [(a, b) => `색종이 ${a}장 가운데 ${b}장을 썼어요. 몇 장이 남았을까요?`, '장'],
    [(a, b) => `사탕 ${a}개 가운데 ${b}개를 친구들에게 주었어요. 몇 개가 남았을까요?`, '개'],
    [(a, b) => `줄넘기를 민지는 ${a}번, 준호는 ${b}번 했어요. 민지는 준호보다 몇 번 더 했을까요?`, '번'],
];
const pile = (a) => tensPic({ tens: [[T(a), 'soft']], ones: [[O(a), 'a']] });
const opened = (a, gone = {}) => tensPic({ tens: [[T(a) - 1, 'soft']], ones: [[10, 'c'], [O(a), 'a']], ...gone });
const taking = ({ numbers, isColumn = false }) => (r) => {
    const [a, b] = numbers(r);
    const rest = a - b;
    const [story, unit] = isColumn || r.bool() ? [null, ''] : r.pick(TAKE_STORIES);
    const boxes = '□'.repeat(String(rest).length);
    const left = O(a) + 10 - O(b);
    return {
        q: story ? story(a, b) : isColumn ? '세로셈으로 계산하세요.' : '빼면 얼마일까요?', eq: `${a} - ${b} = □`, a: rest, unit,
        pic: isColumn ? columnPic(a, b, boxes, '-') : pile(a),
        why: {
            [a + b]: '더했어요. 이번에는 빼는 문제예요.',
            [(T(a) - T(b)) * 10 + Math.abs(O(a) - O(b))]: `일의 자리에서 거꾸로 뺐어요. ${O(a)}에서 ${O(b)}을 빼려면 10이 더 필요해요.`,
            [rest + 10]: '십 모형 1개를 바꾸었으니 십의 자리 숫자는 1만큼 작아져요.',
            [rest + 1]: '일의 자리 뺄셈을 다시 해 보세요. 1만큼 커요.',
            [rest - 1]: '일의 자리 뺄셈을 다시 해 보세요. 1만큼 작아요.',
            _: `일의 자리에서 뺄 수 없으면 십 모형 1개를 일 모형 10개로 바꿔요.`,
        },
        steps: [
            { q: '십 모형 1개를 일 모형 10개로 바꾸면 일 모형은 몇 개일까요?', pic: opened(a), a: O(a) + 10, unit: '개', why: { 10: '처음부터 있던 일 모형도 함께 세어요.', _: `원래 ${O(a)}개에 10개가 더 생겼어요.` }, exp: `일 모형은 ${O(a) + 10}개가 되었어요.` },
            { q: `일 모형 ${O(a) + 10}개에서 ${O(b)}개를 빼면 몇 개일까요?`, eq: `${O(a) + 10} - ${O(b)} = □`, pic: opened(a, { onesGone: O(b) }), a: left, unit: '개', why: { _: '점선은 뺀 것이에요. 남은 일 모형을 세어 보세요.' }, exp: `일의 자리 숫자는 ${left}이에요.` },
            { q: T(b) ? `남은 십 모형 ${T(a) - 1}개에서 ${T(b)}개를 빼면 몇 개일까요?` : '하나를 바꾸고 남은 십 모형은 몇 개일까요?', eq: T(b) ? `${T(a) - 1} - ${T(b)} = □` : `${T(a)} - 1 = □`, pic: opened(a, { onesGone: O(b), tensGone: T(b) }), a: T(a) - 1 - T(b), unit: '개', why: { [T(a) - T(b)]: '일 모형으로 바꾼 십 모형 1개도 빼야 해요.', _: '남아 있는 십 모형을 세어 보세요.' }, exp: `십 모형 ${T(a) - 1 - T(b)}개와 일 모형 ${left}개가 남았어요.` },
        ],
        exp: `10을 받아내려 ${O(a) + 10} - ${O(b)} = ${left}이에요. 그래서 ${a} - ${b} = ${rest}이에요.`,
    };
};
const lessOne = (r) => r.until(() => [r.int(21, 96), r.int(2, 9)], ([a, b]) => O(a) < O(b));
const lessTwo = (r) => r.until(() => [r.int(31, 96), r.int(12, 79)], ([a, b]) => O(a) < O(b) && a - b > 9);
const lessTens = (r) => r.until(() => [r.bool() ? r.int(3, 9) * 10 : r.int(31, 96), r.int(12, 79)], ([a, b]) => O(a) < O(b) && a > b);
const takeOne = taking({ numbers: lessOne });
const takeOneColumn = taking({ numbers: lessOne, isColumn: true });
const takeTwo = taking({ numbers: lessTwo });
const takeTwoColumn = taking({ numbers: lessTens, isColumn: true });

const lesson3 = {
    warm: [addTwo],
    explore: {
        say: '32에서 5를 빼요. 일 모형 2개로는 모자라요.', q: '5를 빼고 남은 수는 얼마일까요?',
        tap: { label: '다음으로', n: 2, pic: (k) => (k === 0 ? pile(32) : opened(32, k === 2 ? { onesGone: 5 } : {})) },
        a: 27, why: { 37: '십 모형 하나는 일 모형으로 바꾸었어요. 남은 십 모형을 세어요.', 212: '점선은 뺀 것이에요. 남은 것만 세어요.', _: '십 모형을 10씩 세고, 남은 일 모형을 이어 세어 보세요.' }, exp: '십 모형 2개와 일 모형 7개가 남아서 27이에요.',
    },
    show: [
        { say: '32에서 5를 빼요. 일 모형 2개에서 5개를 뺄 수 없어요.', pic: pile(32), eq: '32 - 5' },
        { say: '십 모형 1개를 일 모형 10개로 바꿔요. 받아내림이에요.', pic: opened(32), eq: '10 + 2 = 12' },
        { say: '일 모형 12개에서 5개를 빼면 7개예요.', pic: opened(32, { onesGone: 5 }), eq: '12 - 5 = 7' },
        { say: '십 모형은 2개가 남았어요. 답은 27이에요.', pic: opened(32, { onesGone: 5 }), eq: '32 - 5 = 27' },
        { say: '세로셈에서는 3을 지우고 2를, 일의 자리 위에 10을 써요.', pic: columnPic(32, 5, 27, '-', { borrow: true }), eq: '32 - 5 = 27' },
    ],
    make: [takeOne, takeOneColumn],
    types: ['g2-add-blocks:1'],
    remember: '일의 자리에서 뺄 수 없으면 십의 자리에서 10을 받아내려요.',
};

const lesson4 = {
    warm: [takeOne],
    explore: {
        say: '43에서 18을 빼요. 모형을 바꾸고 빼 보세요.', q: '남은 수는 얼마일까요?',
        tap: { label: '다음으로', n: 3, pic: (k) => (k === 0 ? pile(43) : opened(43, { onesGone: k > 1 ? 8 : 0, tensGone: k > 2 ? 1 : 0 })) },
        a: 25, why: { 35: '빼는 수 18에는 십 모형 1개도 있어요. 점선은 세지 않아요.', _: '점선은 뺀 것이에요. 남은 모형만 세어 보세요.' }, exp: '십 모형 2개와 일 모형 5개가 남아서 25예요.',
    },
    show: [
        { say: '43 빼기 18이에요. 3에서 8을 뺄 수 없어요.', pic: columnPic(43, 18, '□□', '-'), eq: '43 - 18' },
        { say: '십의 자리에서 10을 받아내려요. 4는 3이 돼요.', pic: columnPic(43, 18, '□□', '-', { borrow: true }), eq: '10 + 3 = 13' },
        { say: '13에서 8을 빼면 5예요. 일의 자리에 5를 써요.', pic: columnPic(43, 18, '□5', '-', { borrow: true }), eq: '13 - 8 = 5' },
        { say: '십의 자리는 3에서 1을 빼서 2예요.', pic: columnPic(43, 18, 25, '-', { borrow: true }), eq: '3 - 1 = 2' },
        { say: '일의 자리가 0이어도 10을 받아내리면 뺄 수 있어요.', pic: columnPic(50, 23, 27, '-', { borrow: true }), eq: '10 - 3 = 7' },
    ],
    make: [takeTwo, takeTwoColumn],
    types: ['g2-add-blocks:2', 'g2-column-gap:2'],
    remember: '받아내리면 십의 자리 숫자는 1만큼 작아져요.',
};

// --- 5. 세 수의 계산
const run = (x, sign, y) => (sign === '+' ? x + y : x - y);
const three = (r, signs) => r.until(() => {
    const [a, b, c] = [r.int(20, 75), r.int(5, 29), r.int(4, 29)];
    const [s, t] = r.pick(signs);
    const mid = run(a, s, b);
    return { a, b, c, s, t, mid, end: run(mid, t, c) };
}, ({ a, b, c, s, t, mid, end }) => mid > 9 && mid < 100 && end > 4 && end < 100 && new Set([a, b, c, mid, end]).size === 5 && (t === '-' || s === '-' || a + b + c < 100));
const wrongThree = ({ a, b, c, s, t, mid, end }) => ({
    [mid]: `앞의 두 수만 계산했어요. ${c}이 남아 있어요.`,
    [run(mid, t === '+' ? '-' : '+', c)]: `마지막 기호를 다시 보세요. ${c}을 ${t === '+' ? '더해요' : '빼요'}.`,
    [run(run(a, s === '+' ? '-' : '+', b), t, c)]: `첫째 기호를 다시 보세요. ${b}을 ${s === '+' ? '더해요' : '빼요'}.`,
    ...(s === '-' ? { [a - run(b, t, c)]: '뒤의 두 수를 먼저 계산했어요. 앞에서부터 차례로 해요.' } : {}),
    [end + 10]: '받아내림이나 받아올림을 다시 확인해 보세요.',
    [end - 10]: '받아올림이나 받아내림을 다시 확인해 보세요.',
    _: '앞의 두 수를 먼저 계산하고, 그 답으로 이어서 계산해요.',
});
const threeSteps = ({ a, b, c, s, t, mid, end }) => [
    { q: '앞의 두 수를 먼저 계산하면 얼마일까요?', eq: `${a} ${s} ${b} = □`, a: mid, why: { _: '일의 자리부터 차례로 계산해 보세요.' }, exp: `${a} ${s} ${b} = ${mid}이에요.` },
    { q: '그 답에 마지막 수를 이어서 계산하면 얼마일까요?', eq: `${mid} ${t} ${c} = □`, a: end, why: { _: t === '+' ? '일의 자리부터 더해 보세요.' : '일의 자리부터 빼 보세요.' }, exp: `${mid} ${t} ${c} = ${end}이에요.` },
];
const threeExp = ({ a, b, c, s, t, mid, end }) => `${a} ${s} ${b} = ${mid}, ${mid} ${t} ${c} = ${end}이에요.`;
const RIDES = [
    [({ a, b, c, s, t }) => `버스에 ${a}명이 타고 있어요. ${b}명이 ${s === '+' ? '타고' : '내리고'} ${c}명이 ${t === '+' ? '탔어요' : '내렸어요'}. 지금은 몇 명일까요?`, '명'],
    [({ a, b, c, s, t }) => `딱지가 ${a}장 있었어요. 친구에게 ${b}장을 ${s === '+' ? '받고' : '주고'} ${c}장을 ${t === '+' ? '받았어요' : '주었어요'}. 지금은 몇 장일까요?`, '장'],
];
const threeStory = (r) => {
    const n = three(r, [['+', '-'], ['-', '+']]);
    const [say, unit] = r.pick(RIDES);
    return { q: say(n), pic: flowPic([n.a, '', '?'], [`${n.s} ${n.b}`, `${n.t} ${n.c}`]), a: n.end, unit, why: wrongThree(n), steps: threeSteps(n), exp: threeExp(n) };
};
const threeSum = (r) => {
    const n = three(r, [['+', '+'], ['+', '-'], ['-', '+'], ['-', '-']]);
    return { q: '앞에서부터 차례로 계산하세요.', eq: `${n.a} ${n.s} ${n.b} ${n.t} ${n.c} = □`, a: n.end, why: wrongThree(n), steps: threeSteps(n), exp: threeExp(n) };
};

const lesson5 = {
    warm: [addTwo, takeTwo],
    explore: {
        say: '버스에 24명이 있어요. 8명이 타고, 5명이 내려요.', q: '지금 버스에는 몇 명이 있을까요?',
        tap: { label: '첫 정류장에서 8명 타기', n: 1, pic: (k) => flowPic([24, k ? 32 : '', '?'], ['+ 8', '- 5']) },
        a: 27, unit: '명', why: { 32: '32명은 8명이 탄 뒤예요. 5명이 내려야 해요.', 37: '5명은 내렸어요. 빼야 해요.', _: '32명에서 5명이 내리면 몇 명일까요?' }, exp: '32명에서 5명이 내려 27명이에요.',
    },
    show: [
        { say: '24명이 있었는데 8명이 타고 5명이 내렸어요. 식 하나로 써요.', pic: flowPic([24, '', ''], ['+ 8', '- 5']), eq: '24 + 8 - 5' },
        { say: '앞의 두 수를 먼저 계산해요. 32예요.', pic: flowPic([24, 32, ''], ['+ 8', '- 5']), eq: '24 + 8 = 32' },
        { say: '그 답에서 5를 빼요. 27이에요.', pic: flowPic([24, 32, 27], ['+ 8', '- 5']), eq: '32 - 5 = 27' },
        { say: '두 번 뺄 때도 앞에서부터 차례로 해요.', pic: flowPic([40, 25, 17], ['- 15', '- 8']), eq: '40 - 15 - 8 = 17' },
        { say: '뒤의 두 수를 먼저 빼면 답이 달라져요. 순서를 지켜요.', eq: '25 - 8 = 17 (○)\n40 - 7 = 33 (×)' },
    ],
    make: [threeStory, threeSum],
    types: ['g2-add-blocks:4'],
    remember: '세 수의 계산은 앞에서부터 차례로 해요.',
};

// --- 6. 덧셈과 뺄셈의 관계
const parts = (r, low = 7, high = 48, most = 90) => {
    const [a, b] = r.until(() => [r.int(low, high), r.int(low, high)], ([x, y]) => x !== y && x + y <= most && Math.min(x, y) * 5 >= x + y);
    return [a, b, a + b];
};
const partsPic = (a, b, whole) => barPic([[typeof a === 'number' ? a : whole - b, a, 'soft'], [typeof b === 'number' ? b : whole - a, b, 'a']], { whole });
const familyPick = (r) => {
    const [a, b, whole] = parts(r);
    const right = [`${whole} - ${a} = ${b}`, `${whole} - ${b} = ${a}`];
    const [big, small] = [Math.max(a, b), Math.min(a, b)];
    const wrong = [`${big} - ${small} = ${whole}`, `${small} - ${whole} = ${big}`];
    return {
        q: '덧셈식을 보고 만들 수 있는 뺄셈식을 모두 고르세요.', eq: `${a} + ${b} = ${whole}`, pic: partsPic(a, b, whole), input: 'pick', choices: r.shuffle([...right, ...wrong]), a: right,
        why: (response) => (wrong.some((one) => response.includes(one)) ? `뺄셈은 전체에서 시작해요. 전체 ${whole}이 맨 앞에 와야 해요.` : '하나 더 있어요. 다른 부분을 빼는 식도 찾아보세요.'),
        steps: [
            { q: '전체를 나타내는 수는 무엇일까요?', choices: r.shuffle([a, b, whole]), a: whole, why: { _: '두 부분을 더한 수가 전체예요.' }, exp: `전체는 ${whole}이에요.` },
            { q: `전체에서 ${a}을 빼면 무엇이 남을까요?`, eq: `${whole} - ${a} = □`, a: b, why: { _: '그림에서 다른 한 부분을 보세요.' }, exp: `${whole} - ${a} = ${b}이에요.` },
            { q: `전체에서 ${b}을 빼면 무엇이 남을까요?`, eq: `${whole} - ${b} = □`, a, why: { _: '그림에서 다른 한 부분을 보세요.' }, exp: `${whole} - ${b} = ${a}이에요.` },
        ],
        exp: `전체 ${whole}에서 한 부분을 빼면 다른 부분이 남아요.`,
    };
};
const familyBlank = (r) => {
    const [a, b, whole] = parts(r);
    const [given, eq, answer] = r.pick([
        [`${a} + ${b} = ${whole}`, `${whole} - ${b} = □`, a],
        [`${a} + ${b} = ${whole}`, `${whole} - □ = ${b}`, a],
        [`${whole} - ${a} = ${b}`, `${b} + ${a} = □`, whole],
        [`${whole} - ${a} = ${b}`, `${a} + □ = ${whole}`, b],
    ]);
    const isWhole = answer === whole;
    const other = answer === a ? b : a;
    return {
        q: `${given}을 보고 빈칸을 채우세요.`, eq, a: answer,
        why: {
            ...(isWhole ? { [a]: `${a}은 한 부분이에요. 두 부분을 합친 수를 찾아요.`, [b]: `${b}은 한 부분이에요. 두 부분을 합친 수를 찾아요.` } : { [whole]: `${whole}은 전체예요. 빈칸은 한 부분이에요.`, [other]: `${other}은 이미 식에 있어요. 남은 다른 부분을 찾아요.`, [whole + other]: '더하면 전체보다 커져요. 위의 식에서 찾아보세요.' }),
            _: '위의 식에 나온 세 수 가운데 아직 쓰지 않은 수를 찾아보세요.',
        },
        steps: [
            { q: '세 수 가운데 전체를 나타내는 수는 무엇일까요?', choices: r.shuffle([a, b, whole]), a: whole, why: { _: '전체는 두 부분을 합친 수라서 가장 커요.' }, exp: `전체는 ${whole}이에요.` },
            { q: '빈칸은 전체일까요, 부분일까요?', choices: ['전체', '부분'], a: isWhole ? '전체' : '부분', why: { _: isWhole ? '두 부분을 더한 자리예요.' : `전체 ${whole}은 이미 식에 있어요.` }, exp: isWhole ? '두 부분을 더하면 전체가 돼요.' : `두 부분 가운데 ${other}은 식에 있으니 다른 부분을 써요.` },
        ],
        exp: isWhole ? `두 부분을 더하면 전체 ${whole}이에요.` : `전체 ${whole}은 ${a}과 ${b}으로 이루어져 있어요.`,
    };
};
const beads = (blue, total) => pic(300, 66, range(total).map((i) => circle(24 + (i % 10) * 28, 18 + Math.floor(i / 10) * 30, 11, i < blue ? 'soft' : 'a')));

const lesson6 = {
    warm: [threeSum],
    explore: {
        say: '구슬이 15개 있어요. 밀면 파란 구슬이 늘어나요.', q: '노란 구슬이 6개가 되게 밀어 보세요.',
        slide: { min: 1, max: 14, start: 3, pic: (v) => beads(v, 15), label: (v) => `파란 구슬 ${v}개` }, a: 9,
        why: (value) => (Number(value) < 9 ? '노란 구슬이 6개보다 많아요. 오른쪽으로 더 밀어요.' : '노란 구슬이 6개보다 적어요. 왼쪽으로 조금 밀어요.'),
        exp: '15개에서 노란 구슬 6개를 빼면 파란 구슬이 9개예요.',
    },
    show: [
        { say: '파란 구슬 9개와 노란 구슬 6개가 있어요.', pic: beads(9, 15), eq: '9와 6' },
        { say: '두 부분을 더하면 전체 15가 돼요.', pic: partsPic(9, 6, 15), eq: '9 + 6 = 15' },
        { say: '전체에서 9를 빼면 6이 남아요.', pic: partsPic(9, 6, 15), eq: '15 - 9 = 6' },
        { say: '전체에서 6을 빼면 9가 남아요.', pic: partsPic(9, 6, 15), eq: '15 - 6 = 9' },
        { say: '덧셈식 하나로 뺄셈식 두 개를 만들 수 있어요.', eq: '9 + 6 = 15\n15 - 9 = 6\n15 - 6 = 9' },
        { say: '뺄셈식도 덧셈식으로 바꿀 수 있어요.', pic: partsPic(9, 6, 15), eq: '15 - 9 = 6 → 6 + 9 = 15' },
    ],
    make: [familyBlank, familyPick],
    types: ['g2-unknown:1'],
    remember: '두 부분을 더하면 전체, 전체에서 한 부분을 빼면 다른 부분이에요.',
};

// --- 7. □의 값. Small numbers, so that □ can be seen without a long calculation
const smallParts = (r) => parts(r, 3, 15, 20);
const findPart = (r) => {
    const [a, b, whole] = smallParts(r);
    const eq = r.pick([`${a} + □ = ${whole}`, `□ + ${a} = ${whole}`, `${whole} - □ = ${a}`]);
    return {
        q: '□에 알맞은 수를 구하세요.', eq, pic: partsPic(a, '□', whole), a: b,
        why: {
            [b + 10]: '10만큼 커요. 전체에서 아는 부분을 다시 빼 보세요.',
            [whole + a]: `두 수를 더했어요. 전체가 ${whole}이니 □는 ${whole}보다 작아야 해요.`,
            [whole]: `${whole}은 전체예요. □는 그 가운데 한 부분이에요.`,
            [a]: `${a}은 이미 아는 부분이에요. 남은 부분을 찾아요.`,
            _: `□에 넣어 보고 식이 맞는지 확인해 보세요. □는 한 부분이에요.`,
        },
        steps: [
            { q: '전체는 얼마일까요?', choices: r.shuffle([whole, a]), a: whole, why: { _: '그림에서 맨 위에 쓴 수가 전체예요.' }, exp: `전체는 ${whole}이에요.` },
            { q: '□는 전체일까요, 부분일까요?', choices: ['전체', '부분'], a: '부분', why: { _: '그림에서 □가 어디에 있는지 보세요.' }, exp: '□는 한 부분이에요.' },
            { q: '전체에서 아는 부분을 빼면 얼마일까요?', eq: `${whole} - ${a} = □`, pic: partsPic(a, '□', whole), a: b, why: { _: `${whole}에서 ${a}만큼 거꾸로 세어 보세요.` }, exp: `${whole} - ${a} = ${b}이에요.` },
        ],
        exp: `□는 부분이니까 ${whole} - ${a} = ${b}이에요.`,
    };
};
const findWhole = (r) => {
    const [a, b, whole] = smallParts(r);
    const thing = r.pick([
        ['', ''],
        [`사탕이 몇 개 있었어요. ${a}개를 먹었더니 ${b}개가 남았어요. 처음에는 몇 개였을까요?`, '개'],
        [`색종이가 몇 장 있었어요. ${a}장을 썼더니 ${b}장이 남았어요. 처음에는 몇 장이었을까요?`, '장'],
    ]);
    const figure = barPic([[a, a, 'soft'], [b, b, 'a']], { whole: '□' });
    return {
        q: thing[0] || '□에 알맞은 수를 구하세요.', eq: `□ - ${a} = ${b}`, pic: figure, a: whole, unit: thing[1],
        why: {
            [whole - 10]: '10만큼 작아요. 두 부분을 다시 더해 보세요.',
            [Math.abs(a - b)]: '두 수를 뺐어요. □는 빼기 전의 전체라서 더 커야 해요.',
            [b]: `${b}은 빼고 남은 수예요. 빼기 전에는 더 많았어요.`,
            [a]: `${a}은 뺀 수예요. 빼기 전의 전체를 찾아요.`,
            _: `□에서 ${a}을 빼서 ${b}이 되는지 넣어 보고 확인해 보세요.`,
        },
        steps: [
            { q: '□는 전체일까요, 부분일까요?', choices: ['전체', '부분'], a: '전체', why: { _: '□에서 빼기 시작해요. 그림에서도 맨 위에 있어요.' }, exp: '□는 빼기 전의 전체예요.' },
            { q: '두 부분을 더하면 얼마일까요?', eq: `${a} + ${b} = □`, pic: figure, a: whole, why: { _: `${a}에서 ${b}만큼 이어 세어 보세요.` }, exp: `${a} + ${b} = ${whole}이에요.` },
        ],
        exp: `□는 전체니까 ${a} + ${b} = ${whole}이에요.`,
    };
};
// A story becomes a sum with □: [story, unknown, does it grow, right, [wrong, why]...]
const STORY_SUMS = [
    ({ a, whole }) => [`사탕이 ${a}개 있었어요. 몇 개를 더 받았더니 ${whole}개가 되었어요.`, '더 받은 사탕의 수', true, `${a} + □ = ${whole}`,
        [`${a} + ${whole} = □`, `${whole}개는 더 받은 뒤의 수예요. 더 받은 수를 □로 써요.`], [`${a} - □ = ${whole}`, '더 받았으니 수가 늘어요. 더하는 식을 찾아요.']],
    ({ a, whole }) => [`색종이가 ${whole}장 있었어요. 몇 장을 썼더니 ${a}장이 남았어요.`, '쓴 색종이의 수', false, `${whole} - □ = ${a}`,
        [`${whole} + □ = ${a}`, '썼으니 수가 줄어요. 빼는 식을 찾아요.'], [`□ - ${whole} = ${a}`, `처음에 있던 수는 ${whole}이에요. 처음 수를 맨 앞에 써요.`]],
    ({ a, b }) => [`구슬이 몇 개 있었어요. ${a}개를 동생에게 주었더니 ${b}개가 남았어요.`, '처음에 있던 구슬의 수', false, `□ - ${a} = ${b}`,
        [`□ + ${a} = ${b}`, '주었으니 수가 줄어요. 빼는 식을 찾아요.'], [`${a} - □ = ${b}`, `${a}개는 준 수예요. 처음에 있던 수를 모르니 □를 맨 앞에 써요.`]],
];
const UNKNOWNS = ['더 받은 사탕의 수', '쓴 색종이의 수', '처음에 있던 구슬의 수'];
const KNOWN = ['지금 있는 사탕의 수', '남은 색종이의 수', '남은 구슬의 수'];
const writeSum = (r) => {
    const [a, b, whole] = smallParts(r);
    const [story, unknown, isMore, right, ...wrong] = r.pick(STORY_SUMS)({ a, b, whole });
    return {
        q: `${story} 모르는 수를 □로 나타낸 식을 고르세요.`, choices: r.shuffle([right, ...wrong.map(([eq]) => eq)]), a: right,
        why: Object.fromEntries(wrong),
        steps: [
            { q: `${story} 모르는 수는 무엇일까요?`, choices: r.shuffle([unknown, KNOWN[UNKNOWNS.indexOf(unknown)]]), a: unknown, why: { _: '이야기에서 "몇"이라고 말한 것을 찾아보세요.' }, exp: `${unknown}를 모르니 □로 써요.` },
            { q: '이야기에서 수가 늘었나요, 줄었나요?', choices: ['늘었어요', '줄었어요'], a: isMore ? '늘었어요' : '줄었어요', why: { _: isMore ? '더 받으면 수가 어떻게 될까요?' : '쓰거나 주면 수가 어떻게 될까요?' }, exp: isMore ? '늘었으니 더하는 식이에요.' : '줄었으니 빼는 식이에요.' },
        ],
        exp: `${unknown}를 □로 쓰고 이야기 순서대로 쓰면 ${right}이에요.`,
    };
};
const slots = (have, more, total) => pic(300, 66, range(Math.max(total, have + more)).map((i) => circle(24 + (i % 10) * 28, 18 + Math.floor(i / 10) * 30, 11, i < have ? 'soft' : i < have + more ? 'a' : 'none', i < have + more ? 'line' : 'dash')));

const lesson7 = {
    warm: [familyBlank],
    explore: {
        say: '구슬이 8개 있어요. 13개가 되게 더 놓아 보세요.', q: '빈자리가 딱 채워지게 밀어 보세요.',
        slide: { min: 0, max: 8, start: 0, pic: (v) => slots(8, v, 13), label: (v) => `더 놓은 구슬 ${v}개` }, a: 5,
        why: (value) => (Number(value) < 5 ? '아직 빈자리가 있어요. 더 놓아 보세요.' : '13개보다 많아졌어요. 조금 덜어 내요.'),
        exp: '8개에 5개를 더 놓으면 13개예요.',
    },
    show: [
        { say: '사탕 8개에 몇 개를 더 받아 13개가 되었어요.', pic: partsPic(8, '□', 13), eq: '8개 → 13개' },
        { say: '모르는 수를 □로 써서 식을 만들어요.', pic: partsPic(8, '□', 13), eq: '8 + □ = 13' },
        { say: '□는 한 부분이에요. 전체에서 아는 부분을 빼요.', pic: partsPic(8, '□', 13), eq: '13 - 8 = 5' },
        { say: '□에서 4를 뺐더니 9예요. 여기서 □는 전체예요.', pic: barPic([[4, 4, 'soft'], [9, 9, 'a']], { whole: '□' }), eq: '□ - 4 = 9' },
        { say: '□가 전체이면 두 부분을 더해요. 답은 13이에요.', pic: barPic([[4, 4, 'soft'], [9, 9, 'a']], { whole: '□' }), eq: '4 + 9 = 13' },
        { say: '구한 수를 □에 넣어 맞는지 확인해요.', eq: '8 + 5 = 13\n13 - 4 = 9' },
    ],
    make: [findPart, findWhole, writeSum],
    remember: '□가 부분이면 빼고, □가 전체이면 더해요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6, lesson7];
