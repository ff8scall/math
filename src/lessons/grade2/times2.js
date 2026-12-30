import { circle, pic, plates, range, table, text, withParticle } from '../kit.js';
import { colSplit, factTable, NAMES, rows, rowSplit, tenLessOne, timesPic, turned } from './pics2.js';

const BAGS = [['사탕', '🍬', '봉지'], ['귤', '🍊', '바구니'], ['딸기', '🍓', '접시'], ['쿠키', '🍪', '상자'], ['구슬', '🔵', '주머니']];

// --- Questions used by several tables
// Things in equal rows: count them with one multiplication
const groups = (tables, most = 7) => (r) => {
    const each = r.pick(tables);
    const n = r.until(() => r.int(3, most), (one) => one !== each);
    const [name, icon, bag] = r.pick(BAGS);
    const total = each * n;
    return {
        q: `${withParticle(name, '이')} ${each}개씩 ${n}${bag} 있어요. 모두 몇 개일까요?`, eq: `${each} × ${n} = □`, pic: rows(each, n, { icon }), a: total, unit: '개',
        why: {
            [total - each]: `한 묶음을 빠뜨렸어요. ${each}개씩 ${n}묶음을 모두 세어요.`, [total + each]: `한 묶음을 더 세었어요. ${bag}의 수는 ${n}이에요.`,
            [each]: `한 묶음에 든 개수예요. ${n}묶음을 모두 세어요.`, [each + n]: `${each}과 ${n}을 더했어요. ${each}개씩 ${n}번 있으니 ${each}을 ${n}번 더해요.`,
            _: `한 줄이 ${each}개예요. ${each}씩 뛰어 세어 보세요.`,
        },
        steps: [
            { q: `그림에서 한 줄은 몇 개일까요?`, a: each, unit: '개', why: { [n]: `${n}은 줄의 수예요. 옆으로 한 줄만 세어요.`, _: '맨 윗줄만 세어 보세요.' }, exp: `한 줄에 ${each}개씩 ${n}줄이에요.` },
            { q: `${n - 1}줄까지는 ${each * (n - 1)}개예요. 한 줄 더 있으면 몇 개일까요?`, eq: `${each * (n - 1)} + ${each} = □`, a: total, unit: '개', pic: rows(each, n, { icon, cum: true, hideLast: true }), why: { [each * (n - 1) + 1]: `1개가 아니라 한 줄인 ${each}개를 더해요.`, _: `${each * (n - 1)}에서 ${each}만큼 이어서 세어 보세요.` }, exp: `${each * (n - 1)} + ${each} = ${total}이에요.` },
        ],
        exp: `${each}개씩 ${n}묶음이니까 ${each} × ${n} = ${total}이에요.`,
    };
};
// A fact without a picture. It is taken apart into facts that are known already.
const fact = (tables, from = 2) => (r) => {
    const a = r.pick(tables);
    const b = r.int(from, 9);
    const total = a * b;
    const known = a * (b - 1);
    const tens = 10 * b;
    const steps = a === 9 ? [
        { q: '9 대신 10으로 구하면 얼마일까요?', a: tens, eq: `10개씩 ${b}줄 → □`, pic: tenLessOne(b), why: { [total]: '빈칸도 채웠다고 생각해 보세요.', _: `10씩 ${b}번 뛰어 세어요.` }, exp: `10개씩 ${b}줄은 ${tens}이에요.` },
        { q: `한 줄에 1개씩 더 세었어요. ${b}줄이니까 ${b}을 빼면 얼마일까요?`, eq: `${tens} - ${b} = □`, a: total, pic: tenLessOne(b), why: { [tens - 1]: `1이 아니라 ${b}을 빼요. 줄마다 1개씩이에요.`, _: `${tens}에서 거꾸로 ${b}만큼 세어 보세요.` }, exp: `${tens} - ${b} = ${total}이에요.` },
    ] : b > 5 ? [
        { q: '먼저 5묶음을 구해요.', eq: `${a} × 5 = □`, a: a * 5, pic: rowSplit(a, b, 5), why: { [a + 5]: '더하지 않아요. 위쪽 점을 세어 보세요.', _: `${a}씩 다섯 번 뛰어 세어 보세요.` }, exp: `${a} × 5 = ${a * 5}이에요.` },
        { q: `${b}묶음이 되려면 ${b - 5}묶음이 더 필요해요. 그만큼은 얼마일까요?`, eq: `${a} × ${b - 5} = □`, a: a * (b - 5), pic: rowSplit(a, b, 5), why: { [b - 5]: `묶음의 수예요. 한 묶음은 ${a}개예요.`, _: '점선 아래쪽 점을 세어 보세요.' }, exp: `${a} × ${b - 5} = ${a * (b - 5)}이에요.` },
        { q: '두 수를 더하면 얼마일까요?', eq: `${a * 5} + ${a * (b - 5)} = □`, a: total, pic: rowSplit(a, b, 5), why: { _: '십의 자리와 일의 자리를 나누어 더해 보세요.' }, exp: `${a * 5} + ${a * (b - 5)} = ${total}이에요.` },
    ] : [
        { q: '한 묶음 적은 곱을 먼저 구해요.', eq: `${a} × ${b - 1} = □`, a: known, pic: rows(a, b - 1), why: { [a + b - 1]: '더했어요. 점을 줄마다 세어 보세요.', _: `점은 ${a}개씩 ${b - 1}줄이에요.` }, exp: `${a} × ${b - 1} = ${known}이에요.` },
        { q: `한 묶음을 더해요. ${known}에 ${a}을 더하면 얼마일까요?`, eq: `${known} + ${a} = □`, a: total, pic: rows(a, b, { from: b - 1 }), why: { [known + 1]: `1이 아니라 한 묶음인 ${a}을 더해요.`, _: `${known}에서 ${a}만큼 이어서 세어요.` }, exp: `${known} + ${a} = ${total}이에요.` },
    ];
    return {
        q: '곱을 구해 보세요.', eq: `${a} × ${b} = □`, a: total,
        why: {
            [a + b]: `${a}과 ${b}을 더했어요. ${a} × ${b}은 ${a}씩 ${b}묶음이에요.`,
            [known]: `${a} × ${b - 1}의 답이에요. ${a}을 한 번 더 더해 보세요.`, [total + a]: `${a} × ${b + 1}의 답이에요. ${a}을 한 번 덜어 보세요.`,
            [total + 1]: `${a}씩 뛰어 세다가 하나 더 갔어요. 다시 세어 보세요.`, [total - 1]: `${a}씩 뛰어 세다가 하나 덜 갔어요. 다시 세어 보세요.`,
            _: a === 9 ? `10씩 ${b}번이면 ${tens}이에요. 거기서 ${b}을 빼 보세요.` : b > 5 ? `${a} × 5 = ${a * 5}을 떠올리고, 거기서 ${a}씩 더해 보세요.` : `${a}씩 ${b}번 뛰어 세어 보세요.`,
        },
        steps,
        exp: a === 9 ? `${tens} - ${b} = ${total}이니까 9 × ${b} = ${total}이에요.` : b > 5 ? `${a} × 5 = ${a * 5}에 ${a * (b - 5)}을 더하면 ${total}이에요.` : `${a} × ${b - 1} = ${known}에 ${a}을 더하면 ${total}이에요.`,
    };
};
const missing = (tables) => (r) => {
    const a = r.pick(tables);
    const b = r.int(3, 9);
    const total = a * b;
    return {
        q: '□에 알맞은 수는 무엇일까요?', eq: `${a} × □ = ${total}`, a: b,
        why: {
            [total - a]: `빼지 않아요. ${a}씩 몇 번이면 ${total}이 되는지 찾아요.`, [total]: `${total}은 곱한 답이에요. ${a}에 곱한 수를 찾아요.`,
            [b - 1]: `${a} × ${b - 1} = ${a * (b - 1)}이에요. ${total}이 되려면 더 필요해요.`, [b + 1]: `${a} × ${b + 1} = ${a * (b + 1)}이에요. ${total}보다 커졌어요.`,
            _: `${a}단을 차례로 말하다가 ${total}이 나오면 멈추세요.`,
        },
        steps: [
            { q: `${a}단을 말해 봐요. ${a}씩 ${b - 1}번이면 얼마일까요?`, eq: `${a} × ${b - 1} = □`, a: a * (b - 1), why: { _: `${a}씩 뛰어 세어 보세요.` }, exp: `${a} × ${b - 1} = ${a * (b - 1)}이에요.` },
            { q: `${a * (b - 1)}에서 ${total}이 되려면 얼마를 더해야 할까요?`, eq: `${a * (b - 1)} + □ = ${total}`, a, why: { _: `${a * (b - 1)}부터 ${total}까지 이어서 세어 보세요.` }, exp: `${a}을 한 번 더 더하면 ${total}이에요. ${b - 1}번에서 한 번 더예요.` },
        ],
        exp: `${a} × ${b} = ${total}이에요.`,
    };
};
// A table from two smaller ones: 6 is 3 and 3, 7 is 5 and 2
const fromParts = (pairs) => (r) => {
    const [one, two] = r.pick(pairs);
    const [a, b] = [one + two, r.int(3, 9)];
    const isDouble = one === two;
    return {
        q: isDouble ? `${one} × ${b} = ${one * b}이에요. 이것을 이용해서 구해 보세요.` : `${a}을 ${one}과 ${two}으로 갈라서 구해 보세요.`, eq: `${a} × ${b} = □`, pic: colSplit(one, two, b), a: a * b,
        why: {
            ...(!isDouble && { [two * b]: `오른쪽 점만 세었어요. 왼쪽의 ${one}개씩도 더해요.` }), [one * b]: isDouble ? '절반만 세었어요. 점선 오른쪽에도 똑같이 있어요.' : `왼쪽 점만 세었어요. 오른쪽의 ${two}개씩도 더해요.`,
            [one * b + two]: `${two}을 한 번만 더했어요. 오른쪽에는 ${two}개씩 ${b}줄 있어요.`, [a + b]: `더하지 않아요. ${a}개씩 ${b}줄이에요.`, _: '점선 왼쪽과 오른쪽을 따로 구해서 더해 보세요.',
        },
        steps: [
            { q: '점선 왼쪽의 점은 몇 개일까요?', eq: `${one} × ${b} = □`, a: one * b, unit: '개', pic: colSplit(one, two, b), why: { _: `${one}개씩 ${b}줄이에요.` }, exp: `${one} × ${b} = ${one * b}이에요.` },
            { q: '점선 오른쪽의 점은 몇 개일까요?', eq: `${two} × ${b} = □`, a: two * b, unit: '개', pic: colSplit(one, two, b), why: { _: isDouble ? '왼쪽과 똑같이 생겼어요.' : `${two}개씩 ${b}줄이에요.` }, exp: `${two} × ${b} = ${two * b}이에요.` },
            { q: '모두 더하면 몇 개일까요?', eq: `${one * b} + ${two * b} = □`, a: a * b, unit: '개', pic: colSplit(one, two, b), why: { _: '십의 자리와 일의 자리를 나누어 더해 보세요.' }, exp: `${one * b} + ${two * b} = ${a * b}이에요.` },
        ],
        exp: `${one * b} + ${two * b} = ${a * b}이니까 ${a} × ${b} = ${a * b}이에요.`,
    };
};

// --- 1. 2단과 5단
const gloves = (n) => pic(330, 72, range(n).map((i) => [text(16 + (i % 5) * 66, 20 + Math.floor(i / 5) * 34, '🧤', { size: 22 }), text(40 + (i % 5) * 66, 20 + Math.floor(i / 5) * 34, '🧤', { size: 22 })]));
const lesson1 = {
    warm: [{ q: '귤이 4개씩 3바구니 있어요. 모두 몇 개일까요?', pic: rows(4, 3, { icon: '🍊' }), eq: '4 × 3 = □', a: 12, unit: '개', why: { 7: '4와 3을 더했어요. 4를 3번 더해 보세요.', 8: '두 바구니만 세었어요. 한 바구니가 더 있어요.', _: '4, 8. 그다음은 몇일까요?' }, exp: '4 + 4 + 4 = 12예요. 4 × 3 = 12라고 써요.' }],
    explore: {
        say: '장갑은 한 켤레에 2짝이에요. 밀어서 켤레의 수를 바꿔 보세요.', q: '장갑이 모두 14짝이 되게 해 보세요.', a: 7,
        slide: { min: 1, max: 9, start: 1, pic: gloves, label: (v) => `${v}켤레` },
        why: (answer) => (Number(answer) < 7 ? '14짝보다 적어요. 2씩 세면서 더 늘려 보세요.' : '14짝보다 많아요. 2씩 세면서 줄여 보세요.'), exp: '2짝씩 7켤레이면 14짝이에요.',
    },
    show: [
        { say: '2개씩 한 줄이 늘어날 때마다 2씩 커져요.', pic: rows(2, 4, { cum: true }), eq: '2, 4, 6, 8' },
        { say: '이것을 곱셈식으로 차례로 쓴 것이 2단이에요.', pic: factTable(2), eq: '2단은 2씩 커져요' },
        { say: '한 손의 손가락은 5개예요. 5단은 5씩 커져요.', pic: rows(5, 4, { cum: true }), eq: '5, 10, 15, 20' },
        { say: '5단의 끝 숫자는 5와 0이 번갈아 나와요.', pic: factTable(5), eq: '5 → 10 → 15 → 20' },
        { say: '답을 잊었나요? 바로 앞의 곱에 한 묶음을 더해요.', pic: rows(2, 7, { cum: true, from: 6 }), eq: '2 × 7 = 2 × 6 + 2' },
        { say: '5묶음을 알면 더 빨라요. 5묶음과 2묶음을 더해요.', pic: rowSplit(2, 7, 5), eq: '10 + 4 = 14' },
    ],
    make: [groups([2, 5]), fact([2, 5]), missing([2, 5])],
    remember: '한 묶음이 늘 때마다 2단은 2씩, 5단은 5씩 커져요.',
};

// --- 2. 3단과 6단
const lesson2 = {
    warm: [fact([2, 5])],
    explore: {
        say: '세발자전거는 바퀴가 3개예요. 한 대씩 더 세워 보세요.', q: '바퀴는 모두 몇 개일까요?',
        tap: { label: '세발자전거 한 대 더', n: 4, pic: (k) => pic(300, 40, range(k).map((i) => range(3).map((j) => circle(22 + i * 74 + j * 20, 20, 9, 'a')))) }, a: 12, unit: '개',
        why: { 4: '4는 자전거의 수예요. 한 대에 바퀴가 3개씩 있어요.', 7: '3과 4를 더했어요. 3개씩 4대예요.', 9: '3대까지만 세었어요. 한 대가 더 있어요.', _: '3, 6, 9. 3씩 뛰어 세어 보세요.' }, exp: '3 × 4 = 12예요.',
    },
    show: [
        { say: '3단은 한 줄에 3개씩 늘어나요. 그래서 3씩 커져요.', pic: rows(3, 5, { cum: true }), eq: '3 × 5 = 15' },
        { say: '3 × 5 = 15를 기억하면 그다음은 3씩 더하면 돼요.', pic: factTable(3, [5, 6]), eq: '3 × 6 = 15 + 3 = 18' },
        { say: '6은 3과 3이에요. 6단은 3단을 두 번 더한 것과 같아요.', pic: colSplit(3, 3, 4), eq: '12 + 12 = 24' },
        { say: '그래서 3 × 4를 알면 6 × 4도 알 수 있어요.', pic: colSplit(3, 3, 4), eq: '3 × 4 = 12 → 6 × 4 = 24' },
        { say: '6단은 6씩 커져요. 막히면 6 × 5 = 30에서 6씩 더해요.', pic: factTable(6, [5, 6]), eq: '6 × 6 = 30 + 6 = 36' },
    ],
    make: [groups([3, 6]), fromParts([[3, 3]]), fact([3, 6])],
    remember: '6단은 3단의 두 배예요. 3 × 4 = 12이면 6 × 4 = 24예요.',
};

// --- 3. 4단과 8단
const lesson3 = {
    warm: [fact([3, 6])],
    explore: {
        say: '문어는 다리가 8개예요. 왼쪽에 4개, 오른쪽에 4개로 나눴어요.', q: '문어 3마리의 다리는 모두 몇 개일까요?',
        tap: { label: '문어 한 마리 더', n: 3, pic: (k) => pic(300, 108, range(k).map((i) => [text(150, 20 + i * 36, '🐙', { size: 26 }), range(4).map((j) => [circle(20 + j * 28, 20 + i * 36, 9, 'a'), circle(196 + j * 28, 20 + i * 36, 9, 'b')])])) }, a: 24, unit: '개',
        why: { 12: '한쪽만 세었어요. 반대쪽에도 똑같이 있어요.', 11: '8과 3을 더했어요. 8개씩 3마리예요.', 16: '2마리만 세었어요. 한 마리가 더 있어요.', _: '왼쪽에 4개씩 3줄, 오른쪽에 4개씩 3줄이 있어요.' }, exp: '12 + 12 = 24예요.',
    },
    show: [
        { say: '4는 2와 2예요. 4단은 2단을 두 번 더한 것과 같아요.', pic: colSplit(2, 2, 6), eq: '2 × 6 = 12 → 4 × 6 = 24' },
        { say: '4단은 4씩 커져요. 4 × 5 = 20을 꼭 기억해 두세요.', pic: factTable(4, [5]), eq: '4 × 6 = 20 + 4 = 24' },
        { say: '8은 4와 4예요. 8단은 4단을 두 번 더해요.', pic: colSplit(4, 4, 3), eq: '4 × 3 = 12 → 8 × 3 = 24' },
        { say: '8단은 8씩 커져요. 막히면 8 × 5 = 40에서 시작해요.', pic: factTable(8, [5]), eq: '8 × 6 = 40 + 8 = 48' },
        { say: '8 × 7은 5묶음 40과 2묶음 16을 더해요.', pic: rowSplit(8, 7, 5), eq: '40 + 16 = 56' },
    ],
    make: [fromParts([[2, 2], [4, 4]]), fact([4, 8]), missing([4, 8])],
    remember: '4단은 2단의 두 배, 8단은 4단의 두 배예요.',
};

// --- 4. 7단
const lesson4 = {
    warm: [fact([4, 8])],
    explore: {
        say: '1주일은 7일이에요. 밀어서 주의 수를 바꿔 보세요.', q: '28일이 되게 해 보세요.', a: 4,
        slide: { min: 1, max: 7, start: 1, pic: (v) => rows(7, v), label: (v) => `${v}주일` },
        why: (answer) => (Number(answer) < 4 ? '28일보다 적어요. 7씩 세면서 늘려 보세요.' : '28일보다 많아요. 7씩 세면서 줄여 보세요.'), exp: '7, 14, 21, 28. 7일씩 4주일이면 28일이에요.',
    },
    show: [
        { say: '7단은 7씩 커져요. 외우기 어려우면 갈라서 구해요.', pic: rows(7, 4, { cum: true }), eq: '7, 14, 21, 28' },
        { say: '7은 5와 2예요. 한 줄을 5개와 2개로 갈라요.', pic: colSplit(5, 2, 6), eq: '7 = 5 + 2' },
        { say: '쉬운 5단과 2단을 구해서 더하면 7단이 나와요.', pic: colSplit(5, 2, 6), eq: '30 + 12 = 42' },
        { say: '7 × 5 = 35를 기억하면 그다음은 7씩 더하면 돼요.', pic: factTable(7, [5, 6]), eq: '7 × 6 = 35 + 7 = 42' },
        { say: '7 × 8은 35에 3묶음 21을 더해요.', pic: rowSplit(7, 8, 5), eq: '35 + 21 = 56' },
    ],
    make: [fromParts([[5, 2]]), fact([7]), missing([7])],
    remember: '7단이 막히면 5단과 2단을 구해서 더해요.',
};

// --- 5. 9단
const nine = (r) => {
    const b = r.int(2, 9);
    return {
        q: '한 줄에 10칸인데 1칸씩 비었어요. 구슬은 모두 몇 개일까요?', eq: `9 × ${b} = □`, pic: tenLessOne(b), a: 9 * b, unit: '개',
        why: {
            [10 * b]: '빈칸까지 세었어요. 빈칸의 수만큼 빼 보세요.', [10 * b - 1]: `빈칸은 한 줄에 하나씩, 모두 ${b}칸이에요. 1만 빼면 안 돼요.`,
            [9 + b]: '더하지 않아요. 구슬이 9개씩 여러 줄이에요.', [9 * (b - 1)]: '한 줄을 빠뜨렸어요. 줄의 수를 다시 세어 보세요.', _: `10개씩 ${b}줄이라고 생각하고, 빈칸만큼 빼 보세요.`,
        },
        steps: [
            { q: '빈칸이 없다면 10개씩 몇 개일까요?', a: 10 * b, unit: '개', pic: tenLessOne(b), why: { [9 * b]: '빈칸도 채웠다고 생각해 보세요.', _: `10씩 ${b}번 뛰어 세어요.` }, exp: `10개씩 ${b}줄은 ${10 * b}개예요.` },
            { q: '빈칸은 모두 몇 칸일까요?', a: b, unit: '칸', pic: tenLessOne(b), why: { 1: '한 줄에 1칸씩이에요. 모든 줄을 세어요.', _: '맨 오른쪽 점선 동그라미를 세어 보세요.' }, exp: `한 줄에 1칸씩 ${b}칸이에요.` },
            { q: '빈칸만큼 빼면 몇 개일까요?', eq: `${10 * b} - ${b} = □`, a: 9 * b, unit: '개', pic: tenLessOne(b), why: { _: `${10 * b}에서 거꾸로 ${b}만큼 세어 보세요.` }, exp: `${10 * b} - ${b} = ${9 * b}이에요.` },
        ],
        exp: `${10 * b}에서 ${b}을 빼면 ${9 * b}이에요. 9 × ${b} = ${9 * b}이에요.`,
    };
};
const nineCheck = (r) => {
    const b = r.int(3, 9);
    const right = 9 * b;
    const choices = r.shuffle([right, right + 1, right - 2]);
    return {
        q: `세 친구가 9 × ${b}의 답을 말했어요. 9단에 있는 수는 무엇일까요?`, choices, a: right,
        why: (answer) => `${answer}의 두 숫자를 더하면 ${[...answer].reduce((s, c) => s + Number(c), 0)}이에요. 9단은 두 숫자를 더하면 9가 돼요.`,
        steps: [
            { q: `${10 * b}에서 ${b}을 빼면 얼마일까요?`, eq: `${10 * b} - ${b} = □`, a: right, why: { _: `${10 * b}에서 거꾸로 세어 보세요.` }, exp: `${10 * b} - ${b} = ${right}이에요.` },
            { q: `${right}의 두 숫자를 더하면 얼마일까요?`, eq: `${Math.floor(right / 10)} + ${right % 10} = □`, a: 9, why: { _: '십의 자리 숫자와 일의 자리 숫자를 더해요.' }, exp: '두 숫자를 더해 9가 되니 9단의 수가 맞아요.' },
        ],
        exp: `9 × ${b} = ${right}이에요. ${Math.floor(right / 10)} + ${right % 10} = 9예요.`,
    };
};
const lesson5 = {
    warm: [fact([7])],
    explore: {
        say: '10칸짜리 상자에 구슬을 9개씩 담아요. 상자를 늘려 보세요.', q: '구슬은 모두 몇 개일까요?', tap: { label: '한 상자 더', n: 3, pic: (k) => tenLessOne(3, { shown: k }) }, a: 27, unit: '개',
        why: { 30: '빈칸까지 세었어요. 빈칸은 몇 칸인가요?', 29: '빈칸은 한 상자에 하나씩 있어요. 모두 몇 칸인가요?', 12: '9와 3을 더했어요. 9개씩 3상자예요.', _: '30칸 가운데 비어 있는 칸을 세어 보세요.' }, exp: '30칸에서 빈칸 3칸을 빼면 27개예요.',
    },
    show: [
        { say: '9는 10보다 1만큼 작아요. 10씩 세고 나중에 빼면 쉬워요.', pic: tenLessOne(4), eq: '10개씩 4줄 → 40' },
        { say: '한 줄에 1칸씩 비었으니 4를 빼요.', pic: tenLessOne(4), eq: '9 × 4 = 40 - 4 = 36' },
        { say: '9 × 7은 70에서 7을 빼면 돼요.', pic: tenLessOne(7), eq: '9 × 7 = 70 - 7 = 63' },
        { say: '9단은 십의 자리가 1씩 커지고 일의 자리가 1씩 작아져요.', pic: factTable(9), eq: '18, 27, 36, 45' },
        { say: '9단의 답은 두 숫자를 더하면 9가 돼요. 확인할 때 써요.', pic: factTable(9, [6]), eq: '54 → 5 + 4 = 9' },
    ],
    make: [nine, nineCheck, fact([9], 3)],
    types: ['g2-times-table:1'],
    remember: '9 × 7은 70에서 7을 빼면 63이에요.',
};

// --- 6. 1단과 0의 곱
const dish = (n, each, icon = '🍓') => pic(340, 70, n === 1 ? plates(110, 6, 120, n, each, { icon, size: 18 }) : plates(6, 14, 328, n, each, { icon, size: 18 }));
const onDishes = (r) => {
    const each = r.pick([0, 1]);
    const n = r.int(3, 8);
    const [name, icon] = r.pick([['딸기', '🍓'], ['귤', '🍊'], ['쿠키', '🍪'], ['사탕', '🍬']]);
    return {
        q: `접시 ${n}개에 ${withParticle(name, '이')} ${each}개씩 있어요. ${withParticle(name, '은')} 모두 몇 개일까요?`, eq: `${each} × ${n} = □`, pic: dish(n, each, icon), a: each * n, unit: '개',
        why: {
            [n]: `${n}은 접시의 수예요. 접시 위에 무엇이 있는지 보세요.`, [n + each]: '더하지 않아요. 접시마다 몇 개 있는지 세어요.', ...(each && { 1: '접시 하나만 세었어요. 모든 접시를 세어요.', 0: '접시가 비어 있지 않아요. 하나씩 있어요.' }),
            _: '접시 위에 놓인 것만 하나씩 세어 보세요.',
        },
        steps: [
            { q: '접시 하나에 몇 개가 있을까요?', a: each, unit: '개', why: { _: '접시 하나만 자세히 보세요. 비었으면 0이에요.' }, exp: `한 접시에 ${each}개예요.` },
            { q: '접시 두 개에는 모두 몇 개가 있을까요?', eq: `${each} + ${each} = □`, a: each * 2, unit: '개', why: { 2: '접시의 수가 아니라 놓인 것의 수예요.', _: `${each}을 두 번 더해요.` }, exp: `${each} + ${each} = ${each * 2}이에요.` },
        ],
        exp: each ? `1을 ${n}번 더하면 ${n}이에요. 1과 곱하면 처음 수 그대로예요.` : `0을 ${n}번 더해도 0이에요.`,
    };
};
const oneZero = (r) => {
    const n = r.int(2, 9);
    const small = r.pick([0, 1]);
    const [a, b] = r.bool() ? [small, n] : [n, small];
    const total = a * b;
    return {
        q: '곱을 구해 보세요.', eq: `${a} × ${b} = □`, a: total,
        why: small ? { [n + 1]: '1을 더했어요. 1묶음만 있는지, 1개씩 있는지 생각해요.', 1: `1만 쓰면 ${n}이 사라져요. ${n}개를 떠올려 보세요.`, 0: '0은 0과 곱할 때 나와요. 여기는 1과 곱해요.', _: `1개씩 ${n}접시이면 모두 몇 개일까요?` }
            : { [n]: `${n}과 0을 더하면 ${n}이지만 여기는 곱하기예요. 빈 접시를 떠올려 보세요.`, 1: '하나도 없는 것을 여러 번 세면 몇일까요?', _: '하나도 없는 접시가 여러 개이면 모두 몇 개일까요?' },
        steps: [
            { q: `${a} × ${b}은 무슨 뜻일까요?`, choices: r.shuffle([`${a}개씩 ${b}묶음`, `${a}개와 ${b}개를 더함`]), a: `${a}개씩 ${b}묶음`, why: { _: '×는 같은 수씩 여러 묶음이라는 뜻이에요.' }, exp: `${a}개씩 ${b}묶음이에요.` },
            { q: b === 0 ? `${a}개씩 담은 봉지가 하나도 없어요. 모두 몇 개일까요?` : b === 1 ? `${a}개씩 담은 봉지가 하나 있어요. 모두 몇 개일까요?` : `${a}개씩 놓인 접시가 ${b}개 있어요. 모두 몇 개일까요?`, a: total, unit: '개', why: { _: b < 2 ? '봉지가 몇 개 있는지 다시 보세요.' : '접시 하나에 몇 개 있는지 다시 보세요.' }, exp: `모두 ${total}개예요.` },
        ],
        exp: small ? '1과 어떤 수를 곱하면 그 수가 그대로 나와요.' : '0과 어떤 수를 곱하면 언제나 0이에요.',
    };
};
const scoreTable = (top, zero, one, big) => pic(300, 130, table(6, 4, [140, 140], 30, [['점수', '걸린 횟수'], ['0점', `${zero}번`], ['1점', `${one}번`], [`${top}점`, `${big}번`]], true));
const score = (r) => {
    const [zero, one, big] = [r.int(1, 5), r.int(1, 5), r.int(1, 4)];
    const top = r.pick([3, 5]);
    const total = one + top * big;
    return {
        q: '고리를 던진 결과예요. 모두 몇 점일까요?', a: total, unit: '점', pic: scoreTable(top, zero, one, big),
        why: {
            [total + zero]: `0점은 ${zero}번 걸려도 0점이에요. 0점을 다시 구해 보세요.`, [zero + one + big]: '걸린 횟수를 더했어요. 점수와 횟수를 곱해야 해요.',
            [top * big]: '1점짜리를 빠뜨렸어요.', [one + top]: `${top}점은 ${big}번 걸렸어요. 횟수만큼 곱해요.`, _: '줄마다 점수와 횟수를 곱한 다음 모두 더해요.',
        },
        steps: [
            { q: `0점짜리에 ${zero}번 걸리면 몇 점일까요?`, eq: `0 × ${zero} = □`, a: 0, unit: '점', why: { [zero]: '한 번 걸릴 때마다 0점이에요.', _: '0을 여러 번 더해 보세요.' }, exp: `0 × ${zero} = 0이에요.` },
            { q: `1점짜리에 ${one}번 걸리면 몇 점일까요?`, eq: `1 × ${one} = □`, a: one, unit: '점', why: { _: `1을 ${one}번 더해 보세요.` }, exp: `1 × ${one} = ${one}이에요.` },
            { q: `${top}점짜리에 ${big}번 걸리면 몇 점일까요?`, eq: `${top} × ${big} = □`, a: top * big, unit: '점', why: { _: `${top}씩 ${big}번 뛰어 세어요.` }, exp: `${top} × ${big} = ${top * big}이에요.` },
            { q: '모두 더하면 몇 점일까요?', eq: `0 + ${one} + ${top * big} = □`, a: total, unit: '점', why: { _: '0은 더해도 그대로예요. 나머지 두 수를 더해요.' }, exp: `${total}점이에요.` },
        ],
        exp: `0 + ${one} + ${top * big} = ${total}. 모두 ${total}점이에요.`,
    };
};
const lesson6 = {
    warm: [nine],
    explore: {
        say: '빈 접시를 하나씩 더 놓아 보세요.', q: '접시 위의 딸기는 모두 몇 개일까요?', tap: { label: '빈 접시 놓기', n: 5, pic: (k) => pic(340, 60, k ? plates(6, 8, 65.6 * k, k, 0, { size: 18 }) : []) }, a: 0, unit: '개',
        why: { 5: '5는 접시의 수예요. 접시 위의 딸기를 세어요.', _: '접시 위에 딸기가 있나요? 하나도 없으면 0이에요.' }, exp: '하나도 없는 접시가 5개 있어도 딸기는 0개예요.',
    },
    show: [
        { say: '1개씩 5접시이면 5개예요.', pic: dish(5, 1), eq: '1 × 5 = 5' },
        { say: '5개씩 1접시도 5개예요. 1과 곱하면 그 수 그대로예요.', pic: dish(1, 5), eq: '5 × 1 = 5' },
        { say: '0개씩 5접시이면 딸기가 하나도 없어요.', pic: dish(5, 0), eq: '0 × 5 = 0' },
        { say: '5개씩 담은 접시가 0개여도 하나도 없어요.', eq: '5 × 0 = 0' },
        { say: '더하기와 헷갈리지 마세요. 곱하기는 묶음을 세는 거예요.', eq: '5 + 0 = 5   5 × 0 = 0' },
    ],
    make: [onDishes, oneZero, score],
    types: ['g2-zero-one:2'],
    remember: '1과 곱하면 그 수 그대로, 0과 곱하면 언제나 0이에요.',
};

// --- 7. 곱셈표의 규칙
const pairOf = (r, low = 2) => r.until(() => [r.int(low, 9), r.int(2, 9)], ([a, b]) => a !== b);
const swap = (r) => {
    const [a, b] = pairOf(r);
    const isFirst = r.bool();
    const answer = isFirst ? b : a;
    return {
        q: '점의 수가 같아요. □에 알맞은 수는 무엇일까요?', eq: isFirst ? `${a} × ${b} = □ × ${a}` : `${a} × ${b} = ${b} × □`, pic: turned(a, b), a: answer,
        why: {
            [a * b]: '곱을 썼어요. □는 곱하는 두 수 가운데 하나예요.', [isFirst ? a : b]: '그 수는 이미 있어요. 왼쪽 식에 남은 다른 수를 찾아요.', [a + b]: '더하지 않아요. 두 수의 순서만 바뀌었어요.', _: '왼쪽 그림을 옆으로 돌리면 오른쪽 그림이 돼요.',
        },
        steps: [
            { q: `왼쪽은 ${a}개씩 몇 줄일까요?`, a: b, unit: '줄', pic: turned(a, b), why: { [a]: '한 줄에 있는 점의 수예요. 줄을 위에서 아래로 세어요.', _: '왼쪽 그림의 줄을 위에서 아래로 세어 보세요.' }, exp: `${a}개씩 ${b}줄이라서 ${a} × ${b}이에요.` },
            { q: `오른쪽은 ${b}개씩 몇 줄일까요?`, a, unit: '줄', pic: turned(a, b), why: { [b]: '한 줄에 있는 점의 수예요. 줄의 수를 세어요.', _: '오른쪽 그림의 줄을 위에서 아래로 세어 보세요.' }, exp: `${b}개씩 ${a}줄이라서 ${b} × ${a}이에요.` },
        ],
        exp: `${a} × ${b}과 ${b} × ${a}은 둘 다 ${a * b}이에요.`,
    };
};
const easier = (r) => {
    const a = r.int(6, 9);
    const b = r.pick([2, 3, 4, 5]);
    return {
        q: `${b}단으로 바꾸어 구해 보세요.`, eq: `${a} × ${b} = □`, a: a * b,
        why: { [a + b]: '더하지 않아요. 두 수의 순서를 바꾸어 곱해요.', [b * (a - 1)]: `${b} × ${a - 1}의 답이에요. ${b}을 한 번 더 더해요.`, [b * (a + 1)]: `${b} × ${a + 1}의 답이에요. ${b}을 한 번 덜어요.`, _: `${b} × ${a}이 얼마인지 ${b}단에서 찾아보세요.` },
        steps: [
            { q: `${a} × ${b}과 곱이 같은 것은 무엇일까요?`, choices: r.shuffle([`${b} × ${a}`, `${b} + ${a}`, `${b} × ${b}`]), a: `${b} × ${a}`, why: { _: '두 수는 그대로 두고 순서만 바꾸어요.' }, exp: `순서를 바꾸면 ${b} × ${a}이에요.` },
            { q: `${b} × 5는 얼마일까요?`, eq: `${b} × 5 = □`, a: b * 5, why: { _: `${b}씩 다섯 번 뛰어 세어요.` }, exp: `${b} × 5 = ${b * 5}이에요.` },
            { q: `거기에 ${b}을 ${a - 5}번 더하면 얼마일까요?`, eq: `${b * 5} + ${b * (a - 5)} = □`, a: a * b, why: { _: '십의 자리와 일의 자리를 나누어 더해 보세요.' }, exp: `${b} × ${a} = ${a * b}이에요.` },
        ],
        exp: `${b} × ${a} = ${a * b}이니까 ${a} × ${b} = ${a * b}이에요.`,
    };
};
const same = (r) => {
    const [a, b] = r.until(() => pairOf(r), ([x, y]) => Math.abs(x - y) > 1);
    const p = a * b;
    const wrong = r.until(() => r.shuffle([[a, b - 1], [a - 1, b], [a + 1, b - 1], [a - 1, b + 1]]).slice(0, 2), (list) => list.every(([x, y]) => x * y !== p && x > 1 && y > 1 && x < 10 && y < 10));
    const name = ([x, y]) => `${x} × ${y}`;
    const right = [[a, b], [b, a]].map(name);
    return {
        q: `곱이 ${p}인 것을 모두 고르세요.`, input: 'pick', choices: r.shuffle([...right, ...wrong.map(name)]), a: right,
        why: (answer) => {
            const bad = answer.split(',').find((one) => wrong.map(name).includes(one));
            if (!bad) return '하나 더 있어요. 두 수의 순서를 바꾼 것을 찾아보세요.';
            const [x, y] = bad.split(' × ').map(Number);
            return `${bad} = ${x * y}이라서 ${p}이 아니에요. 다른 것을 찾아보세요.`;
        },
        steps: [
            { q: '먼저 이 곱을 구해요.', eq: `${a} × ${b} = □`, a: p, why: { _: `${a} × 5 = ${a * 5}을 떠올려 보세요.` }, exp: `${a} × ${b} = ${p}이에요.` },
            { q: '순서를 바꾸면 곱은 얼마일까요?', eq: `${b} × ${a} = □`, a: p, why: { _: '두 수가 같으면 순서가 바뀌어도 곱은 같아요.' }, exp: `이것도 ${p}이에요.` },
        ],
        exp: `${right.join('과 ')}은 순서만 바뀌어서 곱이 같아요.`,
    };
};
const lesson7 = {
    warm: [oneZero],
    explore: {
        say: '점을 5개씩 3줄로 놓았어요. 그림을 옆으로 돌려 보세요.', q: '돌리고 나면 점의 수는 어떻게 될까요?',
        tap: { label: '그림 돌리기', n: 1, pic: (k) => pic(160, 130, range(15).map((i) => (k ? circle(40 + (i % 3) * 24 + 16, 14 + Math.floor(i / 3) * 24, 9, 'a') : circle(32 + (i % 5) * 24, 38 + Math.floor(i / 5) * 24, 9, 'a')))) },
        choices: ['그대로예요', '늘어나요', '줄어들어요'], a: '그대로예요', why: { _: '점을 더 놓지도 빼지도 않았어요. 하나씩 세어 확인해 보세요.' }, exp: '돌려도 15개 그대로예요. 5 × 3과 3 × 5는 같아요.',
    },
    show: [
        { say: '7개씩 3줄을 돌리면 3개씩 7줄이 돼요. 점의 수는 같아요.', pic: turned(7, 3), eq: '7 × 3 = 3 × 7' },
        { say: '7단이 어려우면 3단으로 바꾸어 구해요.', pic: factTable(3, [7]), eq: '7 × 3 → 3 × 7 = 21' },
        { say: '곱셈표예요. 왼쪽 수와 위의 수가 만나는 칸에 곱을 써요.', pic: timesPic((r, c) => (r === 3 && c <= 7) || (c === 7 && r <= 3)), eq: '3 × 7 = 21' },
        { say: '한 줄을 옆으로 읽으면 그 단만큼 똑같이 커져요.', pic: timesPic((r) => r === 6), eq: '6단 → 6씩 커져요' },
        { say: '같은 곱이 여러 번 나와요. 12를 모두 찾았어요.', pic: timesPic((r, c) => r * c === 12), eq: '2 × 6, 6 × 2, 3 × 4, 4 × 3' },
    ],
    make: [swap, easier, same],
    types: ['g2-times-table:2', 'g2-times-table:4'],
    remember: '두 수의 순서를 바꾸어 곱해도 곱은 같아요.',
};

// --- 8. 이야기 문제
const story = (r) => {
    const [each, n] = r.until(() => [r.int(2, 9), r.int(2, 9)], ([a, b]) => a !== b && a * b > 9);
    const name = r.pick(NAMES);
    const [q, unit, asks] = r.pick([
        [`접시 ${n}개에 떡을 ${each}개씩 담았어요. 떡은 모두 몇 개일까요?`, '개', '떡의 수'],
        [`${withParticle(name, '은')} 책을 하루에 ${each}쪽씩 ${n}일 동안 읽었어요. 모두 몇 쪽을 읽었을까요?`, '쪽', '읽은 쪽수'],
        [`학생들이 ${n}줄로 섰어요. 한 줄에 ${each}명씩이에요. 학생은 모두 몇 명일까요?`, '명', '학생의 수'],
        [`의자가 한 줄에 ${each}개씩 ${n}줄 있어요. 의자는 모두 몇 개일까요?`, '개', '의자의 수'],
        [`통 ${n}개에 연필을 ${each}자루씩 꽂았어요. 연필은 모두 몇 자루일까요?`, '자루', '연필의 수'],
    ]);
    const total = each * n;
    return {
        q, a: total, unit,
        why: {
            [each + n]: `${each}과 ${n}을 더했어요. ${each}씩 ${n}번 있으니 곱해야 해요.`, [total - each]: '한 묶음이 모자라요. 몇 묶음인지 다시 보세요.', [total + each]: '한 묶음이 더 들어갔어요. 몇 묶음인지 다시 보세요.',
            [Math.abs(each - n)]: '빼는 이야기가 아니에요. 같은 수씩 여러 번 있어요.', _: '몇씩 몇 묶음인지 이야기에서 찾아 곱셈식을 세워 보세요.',
        },
        steps: [
            { q: '‘씩’이 붙은 수를 찾아요. 한 묶음은 얼마일까요?', choices: r.shuffle([each, n]), a: each, why: { _: '‘씩’이라는 말 바로 앞에 있는 수를 찾아보세요.' }, exp: `한 묶음은 ${each}이에요. ${n}묶음 있어요.` },
            { q: `${asks}를 구하는 식은 무엇일까요?`, choices: r.shuffle([`${each} × ${n}`, `${each} + ${n}`]), a: `${each} × ${n}`, why: { _: '같은 수씩 여러 묶음이면 어떤 계산을 할까요?' }, exp: `${each}씩 ${n}묶음은 ${each} × ${n}이에요.` },
            { q: '곱을 구해 보세요.', eq: `${each} × ${n} = □`, a: total, why: { [each + n]: '더하지 말고 곱해요.', _: n > 5 ? `${each} × 5 = ${each * 5}에서 ${each}씩 더해 보세요.` : `${each}씩 ${n}번 뛰어 세어 보세요.` }, exp: `${each} × ${n} = ${total}이에요.` },
        ],
        exp: `${each} × ${n} = ${total}이니까 모두 ${total}${withParticle(unit, '이에요')}.`,
    };
};
const twoStep = (r) => {
    const [each, n] = r.until(() => [r.int(3, 9), r.int(3, 8)], ([a, b]) => a !== b);
    const x = r.until(() => r.int(2, 8), (one) => one !== each && one !== n);
    const isPlus = r.bool();
    const total = each * n;
    const answer = isPlus ? total + x : total - x;
    const [q, unit, ends] = r.pick(isPlus ? [
        [`귤이 ${each}개씩 ${n}봉지 있고, 따로 ${x}개가 더 있어요. 귤은 모두 몇 개일까요?`, '개', '따로 있는 귤'],
        [`색종이를 ${each}장씩 ${n}묶음 샀어요. 집에 ${x}장이 더 있어요. 모두 몇 장일까요?`, '장', '집에 있는 색종이'],
    ] : [
        [`달걀이 ${each}개씩 ${n}줄 있어요. ${x}개를 먹으면 몇 개가 남을까요?`, '개', '먹은 달걀'],
        [`쿠키를 ${each}개씩 ${n}봉지 만들었어요. ${x}개를 친구에게 주면 몇 개가 남을까요?`, '개', '친구에게 준 쿠키'],
    ]);
    const op = isPlus ? '+' : '-';
    return {
        q, a: answer, unit,
        why: {
            [total]: `묶음만 구했어요. ${ends} ${x}${unit}도 생각해요.`, [each + n + x]: '세 수를 모두 더했어요. 묶음은 곱해야 해요.', [isPlus ? total - x : total + x]: isPlus ? '더 있다고 했어요. 빼지 말고 더해요.' : '남은 것을 물었어요. 더하지 말고 빼요.',
            [each * (isPlus ? n + x : Math.abs(n - x))]: `${x}은 묶음의 수가 아니에요. 낱개 ${x}${withParticle(unit, '이에요')}.`, _: '먼저 묶음을 곱셈으로 구하고, 그다음 낱개를 생각해요.',
        },
        steps: [
            { q: `묶음에 든 것부터 구해요. ${each}${unit}씩 ${n}묶음은 얼마일까요?`, eq: `${each} × ${n} = □`, a: total, unit, why: { [each + n]: '더하지 말고 곱해요.', _: `${each}씩 ${n}번 뛰어 세어 보세요.` }, exp: `${each} × ${n} = ${total}이에요.` },
            { q: `이제 낱개 ${x}${withParticle(unit, '을')} 어떻게 할까요?`, choices: ['더해요', '빼요'], a: isPlus ? '더해요' : '빼요', why: { _: isPlus ? '‘더 있어요’라는 말을 찾아보세요.' : '‘남을까요’라는 말을 찾아보세요.' }, exp: `${total} ${op} ${x}을 구해요.` },
            { q: '마지막 계산을 해요.', eq: `${total} ${op} ${x} = □`, a: answer, unit, why: { _: `${total}에서 ${x}만큼 ${isPlus ? '이어' : '거꾸로'} 세어 보세요.` }, exp: `${total} ${op} ${x} = ${answer}이에요.` },
        ],
        exp: `${each} × ${n} = ${total}, ${total} ${op} ${x} = ${answer}이에요.`,
    };
};
const lesson8 = {
    warm: [easier],
    explore: {
        say: '이야기를 잘 읽고 곱셈식을 골라 보세요.', q: '“접시 3개에 떡을 4개씩 담았어요.” 알맞은 곱셈식은 무엇일까요?', pic: rows(4, 3, { icon: '🍡' }), choices: ['4 × 3', '4 + 3', '3 × 3'], a: '4 × 3',
        why: { '4 + 3': '4개씩 3번 있어요. 한 번씩만 더하면 모자라요.', '3 × 3': '한 접시에 떡이 몇 개씩 있는지 다시 보세요.' }, exp: '4개씩 3접시이니까 4 × 3이에요.',
    },
    show: [
        { say: '접시 3개에 떡이 4개씩 있어요. ‘씩’이 붙은 수를 찾아요.', pic: rows(4, 3, { icon: '🍡' }), eq: '4개씩' },
        { say: '한 접시의 수를 앞에, 접시의 수를 뒤에 써요.', pic: rows(4, 3, { icon: '🍡' }), eq: '4 × 3 = 12' },
        { say: '수가 나온 차례대로 쓰지 않아요. ‘씩’을 먼저 찾아요.', eq: '몇씩 × 몇 묶음' },
        { say: '낱개가 더 있으면 곱한 다음에 더해요.', pic: pic(230, 88, [...rows(4, 3, { icon: '🍡' }).items, ...range(2).map((i) => text(140 + i * 28, 60, '🍡', { size: 17 })), text(154, 30, '낱개 2개', { size: 13 })]), eq: '12 + 2 = 14' },
        { say: '먹거나 주었으면 곱한 다음에 빼요.', eq: '12 - 2 = 10' },
    ],
    make: [story, twoStep],
    types: ['g2-dot-array:3', 'g2-dot-array:4'],
    remember: '‘몇씩’을 찾고, 몇 묶음인지 찾아서 곱해요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6, lesson7, lesson8];
