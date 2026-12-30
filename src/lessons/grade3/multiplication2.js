import { withParticle } from '../kit.js';
import { areaPic, coinRows, columnPic, hundreds, repeatPic, step, tenTiles } from './pics2.js';

const NAMES = ['민지', '준호', '서아', '하준', '지우'];
const parts = (n) => [Math.floor(n / 100) * 100, (Math.floor(n / 10) % 10) * 10, n % 10];
const carriesOf = (a, b) => { const ones = Math.floor(((a % 10) * b) / 10); return [ones, Math.floor(((Math.floor(a / 10) % 10) * b + ones) / 10)]; };
// Every carried number forgotten
const dropped = (a, b) => Math.floor(a / 100) * b * 100 + (((Math.floor(a / 10) % 10) * b) % 10) * 10 + (((a % 10) * b) % 10);

const twoByOne = (r) => {
    const [a, b] = r.until(() => [r.int(12, 38), r.int(2, 5)], ([x]) => x % 10 > 0);
    return {
        q: '계산해 보세요.', eq: `${a} × ${b} = □`, a: a * b,
        why: { [a + b]: `더했어요. ${a}을 ${b}번 더하는 곱셈이에요.`, [Math.floor(a / 10) * b * 10 + (a % 10)]: `일의 자리 ${a % 10}에도 ${b}을 곱해요.`, _: `${Math.floor(a / 10) * 10} × ${b}과 ${a % 10} × ${b}을 더해 보세요.` },
        exp: `${Math.floor(a / 10) * 10 * b} + ${(a % 10) * b} = ${a * b}이에요.`,
    };
};

// --- 1, 2. 세 자리 수 x 한 자리 수. carries: how many times a number is carried
const threeByOne = (carries) => (r) => {
    const [a, b] = r.until(
        () => (carries < 2 ? [r.int(1, 4) * 100 + r.int(1, 4) * 10 + r.int(1, 8), r.int(2, 4)] : [r.int(124, 789), r.int(3, 7)]),
        ([x, y]) => { const [p, q] = carriesOf(x, y); return x % 10 > 0 && Math.floor(x / 10) % 10 > 0 && new Set(String(x)).size > 1 && (carries < 2 ? (Math.floor(x / 100) * y < 10 && !q && Boolean(p) === (carries === 1)) : p > 0 && q > 0); },
    );
    const [h, t, o] = parts(a);
    const products = [h, t, o].map((v) => v * b);
    const seen = (n) => areaPic([h, t, o], [b], products.map((v, i) => (i < n ? v : i === n ? '?' : '')));
    const joined = Number(products.map((v, i) => v / [100, 10, 1][i]).join(''));
    return {
        q: carries ? '올림에 주의하며 계산해 보세요.' : '백, 십, 일을 따로 곱해 계산해 보세요.', eq: `${a} × ${b} = □`, a: a * b,
        pic: carries ? columnPic([a, b]) : areaPic([h, t, o], [b]),
        why: {
            [a + b]: `더했어요. ${a}을 ${b}번 더하는 곱셈이에요.`,
            [(h / 100 + t / 10 + o) * b]: `숫자만 곱해 더했어요. ${h / 100}은 ${h}, ${t / 10}은 ${t}을 뜻해요.`,
            [h * b + t + o]: `백의 자리만 곱했어요. ${t}과 ${o}에도 ${b}을 곱해요.`,
            ...(carries && { [joined]: '자리마다 나온 곱을 이어 썼어요. 10이 넘으면 윗자리로 올려요.', [dropped(a, b)]: '올림한 수를 더하지 않았어요. 윗자리에 작게 쓰고 꼭 더해요.' }),
            _: `${h}, ${t}, ${o}에 ${b}을 모두 곱했는지, 빠뜨린 올림은 없는지 보세요.`,
        },
        steps: [
            step('백의 자리부터 곱해 볼까요?', h * b, `${h / 100} × ${b}을 구하고 0을 두 개 붙여요.`, `${h} × ${b} = ${h * b}이에요.`, { eq: `${h} × ${b} = □`, pic: seen(0) }),
            step('십의 자리도 곱해요.', t * b, `${t / 10} × ${b}을 구하고 0을 한 개 붙여요.`, `${t} × ${b} = ${t * b}이에요.`, { eq: `${t} × ${b} = □`, pic: seen(1) }),
            step('일의 자리도 곱해요.', o * b, `${b}단을 떠올려 보세요.`, `${o} × ${b} = ${o * b}이에요.`, { eq: `${o} × ${b} = □`, pic: seen(2) }),
            step('세 곱을 모두 더하면 얼마일까요?', a * b, '같은 자리끼리 맞추어 더해 보세요.', `${products.join(' + ')} = ${a * b}이에요.`, { eq: `${products.join(' + ')} = □`, pic: seen(3) }),
        ],
        exp: `${products.join(' + ')} = ${a * b}이에요.`,
    };
};
const [noCarry, oneCarry, manyCarry] = [0, 1, 2].map(threeByOne);

const lesson1 = {
    warm: [twoByOne],
    explore: {
        say: '100, 10, 1이 적힌 동그라미로 213을 세 번 놓아 보세요.', q: '세 줄에 놓인 수를 모두 더하면 얼마일까요?',
        tap: { label: '213을 한 줄 더 놓기', n: 3, pic: (n) => coinRows(213, 3, { shown: n }) },
        a: 639, why: { 18: '동그라미의 개수를 세었어요. 100, 10, 1을 따로 세어 보세요.', 213: '한 줄만 셌어요. 세 줄을 모두 세어요.', _: '100이 몇 개, 10이 몇 개, 1이 몇 개인지 따로 세어 보세요.' }, exp: '100이 6개, 10이 3개, 1이 9개라서 639예요.',
    },
    show: [
        { say: '213씩 3줄이에요. 같은 수를 3번 더하니 곱셈으로 써요.', pic: coinRows(213, 3), eq: '213 × 3 = □' },
        { say: '100이 적힌 것만 봐요. 2개씩 3줄이라 600이에요.', pic: coinRows(213, 3, { only: 0 }), eq: '200 × 3 = 600' },
        { say: '10이 적힌 것은 30, 1이 적힌 것은 9예요.', pic: coinRows(213, 3), eq: '10 × 3 = 30   3 × 3 = 9' },
        { say: '세 곱을 더하면 639예요. 세로로 쓸 때는 일의 자리부터 곱해요.', pic: columnPic([213, 3, 639]), eq: '600 + 30 + 9 = 639' },
        { say: '이번에는 216 × 3이에요. 6 × 3 = 18이니 8을 쓰고 1은 십의 자리로 올려요.', pic: columnPic([216, 3, '  8'], { carries: { 1: 1 } }), eq: '6 × 3 = 18' },
        { say: '십의 자리는 1 × 3 = 3에 올린 1을 더해 4예요. 백의 자리는 6이에요.', pic: columnPic([216, 3, 648], { carries: { 1: 1 } }), eq: '216 × 3 = 648' },
    ],
    make: [noCarry, oneCarry],
    types: ['g3-three-by-one:1', 'g3-three-by-one:2'],
    remember: '백, 십, 일을 따로 곱해 더해요. 10이 넘으면 윗자리로 올려요.',
};

const fixIt = (r) => {
    const [a, b] = r.until(() => [r.int(124, 589), r.int(3, 6)], ([x, y]) => x % 10 && Math.floor(x / 10) % 10 && carriesOf(x, y).every((c) => c > 0));
    const [h, t, o] = [Math.floor(a / 100), Math.floor(a / 10) % 10, a % 10];
    const [c1, c2] = carriesOf(a, b);
    const wrong = dropped(a, b);
    return {
        q: `${withParticle(r.pick(NAMES), '은')} 올림한 수를 더하는 것을 잊었어요. 바르게 계산하면 얼마일까요?`, eq: `${a} × ${b} = □`, a: a * b, pic: columnPic([a, b, wrong]),
        why: {
            [wrong]: '그림에 있는 틀린 답이에요. 올림한 수를 윗자리에 더해 보세요.',
            [wrong + c1 * 10]: '십의 자리로 올린 수는 더했어요. 백의 자리로 올린 수도 더해요.',
            [wrong + c2 * 100]: '백의 자리로 올린 수는 더했어요. 십의 자리로 올린 수도 더해요.',
            _: `일의 자리 ${o} × ${b}부터 차례로 곱하고, 올림한 수를 작게 써 두세요.`,
        },
        steps: [
            step(`${o} × ${b} = ${o * b}이에요. 십의 자리로 올리는 수는 얼마일까요?`, c1, { [o * b]: '10이 몇 개인지만 올려요.', [(o * b) % 10]: '그 수는 일의 자리에 써요. 십의 자리 숫자를 올려요.', _: `${o * b}에 10이 몇 개 있나요?` }, `${o * b}에는 10이 ${c1}개 있으니 ${c1}을 올려요.`, { pic: columnPic([a, b, `  ${(o * b) % 10}`]) }),
            step(`십의 자리는 ${t} × ${b}에 올림한 ${c1}을 더해요. 얼마일까요?`, t * b + c1, { [t * b]: `올림한 ${c1}을 아직 더하지 않았어요.`, _: `${t} × ${b}을 먼저 구하고 ${c1}을 더해요.` }, `${t} × ${b} + ${c1} = ${t * b + c1}이니 ${(t * b + c1) % 10}을 쓰고 ${c2}을 올려요.`, { pic: columnPic([a, b, `  ${(o * b) % 10}`], { carries: { 1: c1 } }), eq: `${t} × ${b} + ${c1} = □` }),
            step(`백의 자리는 ${h} × ${b}에 올림한 ${c2}을 더해요. 얼마일까요?`, h * b + c2, { [h * b]: `올림한 ${c2}을 아직 더하지 않았어요.`, _: `${h} × ${b}을 먼저 구하고 ${c2}을 더해요.` }, `${h * b + c2}을 앞에 쓰면 답은 ${a * b}이에요.`, { pic: columnPic([a, b, ` ${(t * b + c1) % 10}${(o * b) % 10}`], { carries: { 1: c1, 2: c2 } }), eq: `${h} × ${b} + ${c2} = □` }),
        ],
        exp: `십의 자리에 ${c1}, 백의 자리에 ${c2}을 더해야 해요. 답은 ${a * b}이에요.`,
    };
};

const lesson2 = {
    warm: [oneCarry],
    explore: {
        say: '386 × 4를 세 칸으로 나누어 하나씩 곱해 보세요.', q: '세 칸의 수를 모두 더하면 얼마일까요?',
        tap: { label: '한 칸씩 곱하기', n: 3, pic: (n) => areaPic([300, 80, 6], [4], [1200, 320, 24].slice(0, n)) },
        a: 1544, why: { 1520: '맨 오른쪽 칸 24도 더해요.', 1224: '가운데 칸 320도 더해요.', _: '1200에 320을 더하고, 거기에 24를 더해 보세요.' }, exp: '1200 + 320 + 24 = 1544예요.',
    },
    show: [
        { say: '세로로 써서 일의 자리부터 곱해요.', pic: columnPic([386, 4]), eq: '386 × 4 = □' },
        { say: '6 × 4 = 24예요. 4를 쓰고 2를 십의 자리로 올려요.', pic: columnPic([386, 4, '  4'], { carries: { 1: 2 } }), eq: '6 × 4 = 24' },
        { say: '8 × 4 = 32에 올린 2를 더하면 34예요. 4를 쓰고 3을 올려요.', pic: columnPic([386, 4, ' 44'], { carries: { 1: 2, 2: 3 } }), eq: '8 × 4 + 2 = 34' },
        { say: '3 × 4 = 12에 올린 3을 더하면 15예요. 앞에 15를 써요.', pic: columnPic([386, 4, 1544], { carries: { 1: 2, 2: 3 } }), eq: '3 × 4 + 3 = 15' },
        { say: '386은 400쯤이에요. 400 × 4 = 1600과 비슷하니 알맞은 답이에요.', pic: areaPic([300, 80, 6], [4], [1200, 320, 24]), eq: '386 × 4 = 1544' },
    ],
    make: [manyCarry, fixIt],
    types: ['g3-three-by-one:3'],
    remember: '곱을 먼저 구하고, 아랫자리에서 올린 수를 그다음에 더해요.',
};

// --- 3. 몇십을 곱하기
const tensTens = (r) => {
    const [a, b] = r.until(() => [r.int(2, 9), r.int(2, 9)], ([x, y]) => x !== y);
    const p = a * b;
    return {
        q: '계산해 보세요.', eq: `${a}0 × ${b}0 = □`, a: p * 100,
        why: {
            [p * 10]: p % 10 === 0 ? `${p}에 있는 0은 그대로 두고, 그 뒤에 0을 두 개 더 붙여요.` : '0을 하나만 붙였어요. 곱하는 두 수에 0이 몇 개 있나요?',
            [p]: `${a} × ${b}만 구했어요. ${a}0과 ${b}0은 10배씩 큰 수예요.`, [p * 1000]: '0을 너무 많이 붙였어요. 두 수에 있는 0의 개수를 세어 보세요.',
            [(a + b) * 10]: '더했어요. 곱셈이니 앞의 숫자끼리 곱해요.', _: `${a} × ${b}을 먼저 구하고, 0을 몇 개 붙일지 생각해요.`,
        },
        steps: [
            step('0을 빼고 앞의 숫자끼리 곱하면 얼마일까요?', p, `${a}단에서 찾아보세요.`, `${a} × ${b} = ${p}이에요.`, { eq: `${a} × ${b} = □` }),
            step(`${a}0과 ${b}0에는 0이 모두 몇 개 있을까요?`, 2, '두 수의 끝을 하나씩 짚어 보세요.', '한 개씩 있으니 두 개예요. 10배의 10배는 100배예요.', { unit: '개' }),
            step(`${p} 뒤에 0을 두 개 붙이면 얼마일까요?`, p * 100, `${p}의 100배예요.`, `${a}0 × ${b}0 = ${p * 100}이에요.`),
        ],
        exp: `${a} × ${b} = ${p}이고, 여기에 0을 두 개 붙여 ${p * 100}이에요.`,
    };
};
const twoTens = (r) => {
    const [a, b] = r.until(() => [r.int(12, 49), r.int(2, 9)], ([x]) => x % 10 > 0);
    const p = a * b;
    return {
        q: '계산해 보세요.', eq: `${a} × ${b}0 = □`, a: p * 10,
        why: {
            [p]: `${b}을 곱했어요. ${b}0은 ${b}의 10배이니 곱도 10배예요.`, [p * 100]: '0을 하나만 붙여요. 0이 있는 수는 하나뿐이에요.',
            [Math.floor(a / 10) * b * 100]: `${a}에서 일의 자리 ${a % 10}에도 곱해야 해요.`, [Math.floor(a / 10) * b * 100 + (a % 10)]: `${a}에서 일의 자리 ${a % 10}에도 곱해야 해요.`, _: `${a} × ${b}을 먼저 정확하게 구하고 10배 해요.`,
        },
        steps: [
            step(`먼저 ${a}에 ${b}을 곱하면 얼마일까요?`, p, `${Math.floor(a / 10) * 10} × ${b}과 ${a % 10} × ${b}을 더해 보세요.`, `${a} × ${b} = ${p}이에요.`, { eq: `${a} × ${b} = □` }),
            step(`${b}0은 ${b}의 10배예요. ${p}이 10개이면 얼마일까요?`, p * 10, '뒤에 0을 한 개 붙여요.', `${a} × ${b}0 = ${p * 10}이에요.`, { pic: tenTiles(p) }),
        ],
        exp: `${a} × ${b} = ${p}이고, 10배 하면 ${p * 10}이에요.`,
    };
};
const lesson3 = {
    warm: [twoByOne],
    explore: {
        say: '가로 20칸, 세로 30칸인 판을 100칸짜리로 채워 보세요.', q: '모두 몇 칸일까요?',
        tap: { label: '100칸짜리 판 놓기', n: 6, pic: (n) => hundreds(2, 3, n) },
        a: 600, unit: '칸', why: { 6: '6은 판의 수예요. 판 하나가 100칸이에요.', 60: '판 하나는 10칸이 아니라 100칸이에요.', 50: '20과 30을 더했어요. 100칸짜리 판이 몇 개인지 세어요.', _: '100칸짜리 판이 몇 개인지 세어 보세요.' }, exp: '100칸짜리 판이 6개라서 600칸이에요.',
    },
    show: [
        { say: '100칸짜리 판이 가로로 2개, 세로로 3줄 있어요.', pic: hundreds(2, 3), eq: '2 × 3 = 6' },
        { say: '100이 6개라서 600이에요. 6 뒤에 0을 두 개 붙인 수예요.', pic: hundreds(2, 3), eq: '20 × 30 = 600' },
        { say: '50 × 40은 5 × 4 = 20 뒤에 0을 두 개 붙여요. 0이 세 개가 돼요.', eq: '50 × 40 = 2000' },
        { say: '24 × 30은 어떻게 할까요? 24 × 3 = 72부터 구해요.', pic: columnPic([24, 3, 72], { carries: { 1: 1 } }), eq: '24 × 3 = 72' },
        { say: '30은 3의 10배라서 곱도 10배예요. 72가 10개이면 720이에요.', pic: tenTiles(72), eq: '24 × 30 = 720' },
    ],
    make: [tensTens, twoTens],
    types: ['g3-product-conditions:3'],
    remember: '0을 빼고 먼저 곱한 다음, 두 수에 있던 0의 개수만큼 0을 붙여요.',
};

// --- 4. 두 자리 수 x 두 자리 수
const pickTwo = (r, [a1, a2], [b1, b2]) => r.until(() => [r.int(a1, a2), r.int(b1, b2)], ([x, y]) => x % 10 > 0 && y % 10 > 1 && y % 11 > 0 && x !== y);
const twoByTwo = (r) => {
    const [a, b] = pickTwo(r, [12, 47], [12, 36]);
    const [A, a1, B, b1] = [Math.floor(a / 10) * 10, a % 10, Math.floor(b / 10) * 10, b % 10];
    const [first, second] = [a * b1, a * B];
    return {
        q: `${b}을 ${B}과 ${b1}으로 나누어 계산해 보세요.`, eq: `${a} × ${b} = □`, a: a * b, pic: areaPic([A, a1], [B, b1]),
        why: {
            [first + second / 10]: `${B}을 곱해야 하는데 ${B / 10}을 곱했어요. ${a} × ${B}은 끝에 0이 있어요.`,
            [A * B + a1 * b1]: `그림의 네 칸 중 두 칸만 더했어요. ${A} × ${b1}과 ${a1} × ${B}도 있어요.`,
            [first]: `${a} × ${b1}만 구했어요. ${a} × ${B}도 구해서 더해요.`, [second]: `${a} × ${B}만 구했어요. ${a} × ${b1}도 구해서 더해요.`,
            _: `${a} × ${b1}과 ${a} × ${B}을 따로 구한 다음 더해 보세요.`,
        },
        steps: [
            step(`위쪽 두 칸이에요. ${a} × ${B}은 얼마일까요?`, second, { [second / 10]: `${B / 10}이 아니라 ${B}을 곱해요.`, _: `${a} × ${B / 10}을 구하고 0을 한 개 붙여요.` }, `${a} × ${B} = ${second}이에요.`, { eq: `${a} × ${B} = □`, pic: areaPic([a], [B, b1], ['?', '']) }),
            step(`아래쪽 두 칸이에요. ${a} × ${b1}은 얼마일까요?`, first, `${A} × ${b1}과 ${a1} × ${b1}을 더해요.`, `${a} × ${b1} = ${first}이에요.`, { eq: `${a} × ${b1} = □`, pic: areaPic([a], [B, b1], [second, '?']) }),
            step('두 곱을 더하면 얼마일까요?', a * b, '자리를 맞추어 더해 보세요.', `${second} + ${first} = ${a * b}이에요.`, { eq: `${second} + ${first} = □`, pic: areaPic([a], [B, b1], [second, first]) }),
        ],
        exp: `${a} × ${B} = ${second}, ${a} × ${b1} = ${first}이에요. 더하면 ${a * b}이에요.`,
    };
};
const secondRow = (r) => {
    const [a, b] = pickTwo(r, [13, 48], [22, 48]);
    const [B, b1] = [Math.floor(b / 10) * 10, b % 10];
    const [first, second] = [a * b1, a * B];
    return {
        q: '세로셈의 둘째 줄에 들어갈 수는 얼마일까요?', a: second, pic: columnPic([a, b, first, '□'.repeat(String(second).length)], { rules: [2] }),
        why: { [second / 10]: `${b}의 ${B / 10}은 ${B}을 뜻해요. ${B}을 곱한 수를 써요.`, [first]: '그 수는 첫째 줄에 있어요. 둘째 줄은 십의 자리를 곱해요.', [a * b]: '두 줄을 더한 답이에요. 둘째 줄만 구해요.', _: `${a}에 ${b}의 십의 자리가 뜻하는 수를 곱해 보세요.` },
        steps: [
            step(`첫째 줄은 ${a} × ${b1}이에요. 둘째 줄은 ${a}에 얼마를 곱한 것일까요?`, B, { [B / 10]: `십의 자리에 있는 ${B / 10}은 얼마를 뜻할까요?`, [b1]: `${b1}은 첫째 줄에서 이미 곱했어요.`, _: `${b}을 두 수로 나누어 생각해 보세요.` }, `${b}은 ${B}과 ${b1}이에요. 둘째 줄은 ${B}을 곱해요.`, { choices: r.shuffle([B / 10, B, b1]) }),
            step(`${a}에 ${B}을 곱하면 얼마일까요?`, second, `${a} × ${B / 10} 뒤에 0을 한 개 붙여요.`, `${a} × ${B} = ${second}이에요.`, { eq: `${a} × ${B} = □` }),
        ],
        exp: `둘째 줄은 ${a} × ${B} = ${second}이에요. 끝의 0까지 자리를 맞춰요.`,
    };
};
const lesson4 = {
    warm: [twoTens],
    explore: {
        say: '가로 23, 세로 14인 직사각형을 네 칸으로 나누었어요.', q: '네 칸의 수를 모두 더하면 얼마일까요?',
        tap: { label: '한 칸씩 곱하기', n: 4, pic: (n) => areaPic([20, 3], [10, 4], [200, 30, 80, 12].slice(0, n)) },
        a: 322, why: { 212: '두 칸만 더했어요. 30과 80도 더해요.', 230: '위쪽 두 칸만 더했어요. 아래쪽도 더해요.', _: '위쪽 두 칸, 아래쪽 두 칸을 따로 더하고 합해 보세요.' }, exp: '200 + 30 + 80 + 12 = 322예요.',
    },
    show: [
        { say: '23 × 14를 구해요. 14를 10과 4로 나누어 두 번 곱해요.', pic: areaPic([23], [10, 4]), eq: '23 × 14 = □' },
        { say: '아래쪽부터 봐요. 23 × 4 = 92예요.', pic: areaPic([23], [10, 4], ['', 92]), eq: '23 × 4 = 92' },
        { say: '위쪽은 23 × 10 = 230이에요.', pic: areaPic([23], [10, 4], [230, 92]), eq: '23 × 10 = 230' },
        { say: '두 곱을 더하면 322예요.', pic: areaPic([23], [10, 4], [230, 92]), eq: '92 + 230 = 322' },
        { say: '세로로 쓰면 첫째 줄은 4를, 둘째 줄은 10을 곱한 수예요.', pic: columnPic([23, 14, 92, 230, 322], { rules: [2, 4], notes: [[2, '23 × 4'], [3, '23 × 10']] }), eq: '23 × 14 = 322' },
        { say: '둘째 줄을 23으로 쓰면 틀려요. 1은 10을 뜻하니까 230이에요.', eq: '14의 1은 10' },
    ],
    make: [twoByTwo, secondRow],
    types: ['g3-area-split:2', 'g3-wrong-row:2'],
    remember: '몇십과 몇으로 나누어 두 번 곱하고 더해요. 몇십을 곱한 줄은 끝에 0이 있어요.',
};

// --- 5. 이야기 문제
const STORIES = [
    (a, b) => [`한 상자에 귤이 ${a}개씩 들어 있어요. ${b}상자에는 귤이 모두 몇 개 있을까요?`, '개', '귤'],
    (a, b, name) => [`${withParticle(name, '은')} 책을 하루에 ${a}쪽씩 읽어요. ${b}일 동안 모두 몇 쪽을 읽을까요?`, '쪽', '읽은 쪽수'],
    (a, b) => [`강당에 의자를 한 줄에 ${a}개씩 ${b}줄 놓았어요. 의자는 모두 몇 개일까요?`, '개', '의자'],
];
const BIG_STORIES = [
    (a, b) => [`한 통에 구슬이 ${a}개씩 들어 있어요. ${b}통에는 구슬이 모두 몇 개 있을까요?`, '개'],
    (a, b, name) => [`${withParticle(name, '은')} 줄넘기를 하루에 ${a}번씩 해요. ${b}일 동안 모두 몇 번 할까요?`, '번'],
    (a, b) => [`색종이가 한 묶음에 ${a}장씩 있어요. ${b}묶음은 모두 몇 장일까요?`, '장'],
];
const story = (r) => {
    const isBig = r.bool();
    const [a, b] = isBig ? r.until(() => [r.int(112, 268), r.int(3, 7)], ([x]) => x % 10 && Math.floor(x / 10) % 10) : pickTwo(r, [12, 34], [12, 28]);
    const [q, unit] = r.pick(isBig ? BIG_STORIES : STORIES)(a, b, r.pick(NAMES));
    const total = a * b;
    // Two parts: a hundred at a time, or ten times and the rest
    const [p1, p2] = isBig ? [Math.floor(a / 100) * 100, a % 100] : [Math.floor(b / 10) * 10, b % 10];
    const [x1, x2] = isBig ? [p1 * b, p2 * b] : [a * p1, a * p2];
    const [e1, e2] = isBig ? [`${p1} × ${b}`, `${p2} × ${b}`] : [`${a} × ${p1}`, `${a} × ${p2}`];
    return {
        q, a: total, unit,
        why: {
            [a + b]: `더했어요. ${a}씩 ${b}번이면 곱셈이에요.`, [a - b]: `뺐어요. ${a}씩 ${b}번이면 곱셈이에요.`, [x1]: `${e1}만 구했어요. ${e2}도 더해요.`, [x2]: `${e2}만 구했어요. ${e1}도 더해요.`,
            ...(!isBig && { [x2 + x1 / 10]: `${p1}을 곱한 수는 끝에 0이 있어요. 자리를 다시 맞춰 보세요.` }), ...(isBig && { [dropped(a, b)]: '올림한 수를 빠뜨렸어요. 윗자리에 더해 보세요.' }),
            _: `${a}씩 ${b}번이에요. 곱셈식을 세우고 차례로 계산해요.`,
        },
        steps: [
            step('알맞은 식은 무엇일까요?', `${a} × ${b}`, `${a}씩 ${b}번 있는 이야기예요.`, `${a}씩 ${b}번이니 ${a} × ${b}이에요.`, { choices: r.shuffle([`${a} × ${b}`, `${a} + ${b}`, `${a} - ${b}`]) }),
            step(isBig ? `${a}을 ${p1}과 ${p2}으로 나누어요. 먼저 큰 수부터 곱해요.` : `${b}을 ${p1}과 ${p2}으로 나누어요. 먼저 큰 수부터 곱해요.`, x1, '0을 빼고 곱한 다음 0을 다시 붙여요.', `${e1} = ${x1}이에요.`, { eq: `${e1} = □` }),
            step('남은 수도 곱해요.', x2, '십의 자리와 일의 자리를 따로 곱해 더해 보세요.', `${e2} = ${x2}이에요.`, { eq: `${e2} = □` }),
            step('두 곱을 더하면 얼마일까요?', total, '자리를 맞추어 더해 보세요.', `${x1} + ${x2} = ${total}이에요.`, { eq: `${x1} + ${x2} = □`, unit }),
        ],
        exp: `${a} × ${b} = ${total}이에요. 답은 ${total}${unit}예요.`.replace(/(번|장|쪽)예요/, '$1이에요'),
    };
};
const twoStep = (r) => {
    const [a, b] = pickTwo(r, [12, 28], [12, 24]);
    const isMore = r.bool();
    const extra = r.int(11, 60);
    const total = a * b;
    const answer = isMore ? total + extra : total - extra;
    const [q, unit] = r.pick([
        [`빵을 한 판에 ${a}개씩 ${b}판 구웠어요. ${isMore ? `그 뒤에 ${extra}개를 더 구웠다면 빵은 모두 몇 개일까요?` : `${extra}개를 팔았다면 몇 개가 남았을까요?`}`, '개'],
        [`붙임딱지가 한 장에 ${a}개씩 ${b}장 있어요. ${isMore ? `따로 ${extra}개가 더 있다면 모두 몇 개일까요?` : `${extra}개를 쓰면 몇 개가 남을까요?`}`, '개'],
    ]);
    const [op, back] = isMore ? ['+', '-'] : ['-', '+'];
    return {
        q, a: answer, unit,
        why: {
            [total]: `곱셈까지 했어요. ${extra}개를 ${isMore ? '더하는' : '빼는'} 일이 남았어요.`,
            [isMore ? total - extra : total + extra]: `곱은 맞았어요. ${extra}개가 ${isMore ? '더 생겼는지' : '없어졌는지'} 이야기를 다시 읽어요.`,
            [a + b + extra]: '모두 더했어요. 같은 수씩 여러 번인 곳은 곱해요.', _: `먼저 ${a} × ${b}을 구하고, 그다음 ${extra}개를 생각해요.`,
        },
        steps: [
            step(`${a}개씩 ${b}번이면 모두 몇 개일까요?`, total, `${a} × ${Math.floor(b / 10) * 10}과 ${a} × ${b % 10}을 더해요.`, `${a} × ${b} = ${total}이에요.`, { eq: `${a} × ${b} = □`, unit }),
            step(`${extra}개는 어떻게 해야 할까요?`, isMore ? '더해요' : '빼요', '이야기의 뒷부분을 다시 읽어 보세요.', `${isMore ? '더 생겼으니 더해요' : '없어졌으니 빼요'}.`, { choices: ['더해요', '빼요'] }),
            step('답을 구해 보세요.', answer, `${back === '-' ? '더하는' : '빼는'} 계산이에요. 자리를 맞추어 보세요.`, `${total} ${op} ${extra} = ${answer}이에요.`, { eq: `${total} ${op} ${extra} = □`, unit }),
        ],
        exp: `${a} × ${b} = ${total}, ${total} ${op} ${extra} = ${answer}이에요.`,
    };
};
const lesson5 = {
    warm: [twoByTwo],
    explore: {
        say: '이야기 속에서 곱셈을 찾아보세요.', q: '24 × 15로 구하는 이야기는 무엇일까요?',
        choices: ['달걀이 24개씩 15상자 있어요.', '달걀 24개에 15개를 더 샀어요.', '달걀 24개 중 15개를 썼어요.'], a: '달걀이 24개씩 15상자 있어요.',
        why: { '달걀 24개에 15개를 더 샀어요.': '더 산 것은 24 + 15로 구해요.', '달걀 24개 중 15개를 썼어요.': '쓰고 남은 것은 24 - 15로 구해요.' }, exp: '24개씩 15번이니까 24 × 15예요.',
    },
    show: [
        { say: '한 상자에 사과가 24개씩 15상자 있어요. 38개를 팔면 몇 개가 남을까요?', pic: repeatPic('24개', '15상자') },
        { say: '먼저 전체를 구해요. 24개씩 15번이니 곱셈이에요.', pic: repeatPic('24개', '15상자'), eq: '24 × 15 = □' },
        { say: '15를 10과 5로 나누어 곱하고 더해요. 전체는 360개예요.', pic: areaPic([24], [10, 5], [240, 120]), eq: '240 + 120 = 360' },
        { say: '38개를 팔았으니 빼요. 322개가 남아요.', eq: '360 - 38 = 322' },
        { say: '24를 20으로 어림하면 20 × 15 = 300이에요. 360은 300보다 조금 크니 알맞은 곱이에요.', eq: '어림: 20 × 15 = 300' },
    ],
    make: [story, twoStep],
    types: ['g3-big-product-story:2', 'g3-big-product-story:3'],
    remember: '몇씩 몇 번인지 찾으면 곱셈식이 보여요. 남은 이야기도 끝까지 읽어요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
