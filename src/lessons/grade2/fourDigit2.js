import { arrow, numberLine, pic, range, text } from '../kit.js';
import { bills, chip, cubes, digitTable, digitsOf, flats, flatsToCube, hundreds, jumps, PLACES, readNumber, valueBoard } from './pics2.js';

const SPOTS = PLACES.map((name) => `${name}의 자리`);
const topPlace = (step) => 3 - (String(step).length - 1);

// --- 1. 천과 몇천
const thousands = (r) => {
    const n = r.int(3, 9);
    return {
        q: `1000이 ${n}개이면 얼마일까요?`, pic: n <= 4 && r.bool() ? cubes(n) : bills(n), a: n * 1000,
        why: {
            [n]: `${n}은 1000의 개수예요. 하나하나가 1000이에요.`, [n * 10]: `10이 ${n}개일 때예요. 하나가 1000이니 0이 더 있어야 해요.`,
            [n * 100]: `100이 ${n}개일 때예요. 1000에는 0이 세 개 있어요.`, [n * 10000]: '0을 하나 더 썼어요. 1000에는 0이 세 개 있어요.',
            _: '1000, 2000, 3000. 1000씩 뛰어 세어 보세요.',
        },
        steps: [
            { q: '1000이 2개이면 얼마일까요?', a: 2000, pic: bills(2), why: { 200: '0이 하나 모자라요. 1000을 두 번 세어요.', 1002: '1000과 2를 더하지 않아요. 1000이 두 번이에요.', _: '1000 다음에 1000을 한 번 더 세어요.' }, exp: '1000이 2개이면 2000이에요.' },
            { q: `1000이 ${n - 1}개이면 ${(n - 1) * 1000}이에요. 1000이 하나 더 있으면 얼마일까요?`, a: n * 1000, why: { [(n - 1) * 1000 + 1]: '1이 아니라 1000이 하나 더 있어요.', [(n - 1) * 1000 + 100]: '100이 아니라 1000이 하나 더 있어요.', _: '맨 앞의 숫자가 1만큼 커져요.' }, exp: `${(n - 1) * 1000} 다음은 ${n * 1000}이에요.` },
        ],
        exp: `1000이 ${n}개이면 ${n * 1000}이고, ${readNumber(n * 1000)}이라고 읽어요.`,
    };
};
const upToThousand = (r) => {
    const have = r.int(2, 9);
    const isCoin = r.bool();
    return {
        q: isCoin ? `100원 동전이 ${have}개 있어요. 1000원이 되려면 100원 동전이 몇 개 더 있어야 할까요?` : `100이 ${have}개 있어요. 1000이 되려면 100이 몇 개 더 있어야 할까요?`,
        pic: hundreds(have), a: 10 - have, unit: '개',
        why: {
            [have]: `${have}개는 지금 있는 개수예요. 더 필요한 개수를 찾아요.`, [1000 - have * 100]: '모자라는 값이에요. 100이 몇 개인지 물었어요.',
            10: '10개는 모두 모았을 때예요. 이미 있는 것을 빼요.', [9 - have]: '100이 9개이면 900이에요. 하나 더 있어야 1000이에요.', _: '100이 10개이면 1000이에요. 10개가 되려면 몇 개가 더 필요할까요?',
        },
        steps: [
            { q: '1000은 100이 몇 개일까요?', a: 10, unit: '개', why: { 100: '100이 아니라 100의 개수를 세어요.', _: '900에서 100이 하나 더 있으면 1000이에요.' }, exp: '100이 10개이면 1000이에요.' },
            { q: `지금 ${have}개 있어요. 10개가 되려면 몇 개가 더 필요할까요?`, eq: `${have} + □ = 10`, a: 10 - have, unit: '개', why: { _: `${have}부터 10까지 이어서 세어 보세요.` }, exp: `${have} + ${10 - have} = 10이에요.` },
        ],
        exp: `${have} + ${10 - have} = 10이에요. 100이 10개이면 1000이에요.`,
    };
};
const inHundreds = (r) => {
    const n = r.int(2, 9);
    const isCoin = r.bool();
    return {
        q: isCoin ? `${n * 1000}원을 모두 100원 동전으로 바꾸면 동전은 몇 개일까요?` : `${n * 1000}은 100이 몇 개인 수일까요?`, pic: bills(n), a: n * 10, unit: '개',
        why: {
            [n]: `${n}은 1000의 개수예요. 1000 하나는 100이 10개예요.`, [n * 100]: '0을 하나 더 썼어요. 1000 하나에 100이 10개예요.',
            [n * 1000]: '전체의 값이에요. 100이 몇 개인지 세어요.', [n + 10]: '10개씩 여러 번이에요. 10을 거듭 더해요.', _: '1000 하나를 100 열 개로 바꿔 보세요.',
        },
        steps: [
            { q: '1000 하나는 100이 몇 개일까요?', a: 10, unit: '개', pic: bills(1), why: { _: '100이 열 개 모이면 1000이에요.' }, exp: '1000은 100이 10개예요.' },
            { q: `10개씩 ${n}묶음이면 몇 개일까요?`, a: n * 10, unit: '개', why: { [n + 10]: '더하지 않아요. 10개씩 여러 번이에요.', _: '10, 20, 30. 10씩 뛰어 세어요.' }, exp: `10개씩 ${n}묶음은 ${n * 10}개예요.` },
        ],
        exp: `1000마다 100이 10개씩 있어요. 그래서 모두 ${n * 10}개예요.`,
    };
};
const nineHundred = () => {
    const axis = numberLine(22, 44, 290, 0, 1000, range(11).map((i) => [i * 100, [0, 500, 900, 1000].includes(i * 100) ? i * 100 : undefined]), 12);
    return pic(340, 74, [...axis.items, ...arrow(axis.at(900), 26, axis.at(1000), 26), text(axis.at(950), 12, '100', { size: 13 })]);
};
const tensOfHundreds = (n) => pic(340, n * 30 + 6, range(n).map((r) => [text(24, 18 + r * 30, 1000, { size: 15, bold: true }), range(10).map((i) => chip(1, 64 + i * 28, 17 + r * 30))]));

const lesson1 = {
    warm: [{ q: '100원 동전 3개와 10원 동전 2개가 있어요. 모두 얼마일까요?', pic: pic(330, 40, [range(3).map((i) => chip(1, 40 + i * 40, 20)), range(2).map((i) => chip(2, 200 + i * 40, 20))]), a: 320, unit: '원', why: { 32: '100원 3개는 300원이에요. 자리를 맞춰 보세요.', 5: '5는 동전의 개수예요. 얼마인지 세어요.', 302: '10원이 2개이면 20원이에요.', _: '100, 200, 300. 그다음 10씩 두 번 더 세어요.' }, exp: '300원과 20원이니까 320원이에요.' }],
    explore: {
        say: '100 모형이 7개 있어요. 버튼을 눌러 하나씩 더 놓아 보세요.', q: '100 모형은 모두 몇 개가 되었나요?',
        tap: { label: '100 하나 더 놓기', n: 3, pic: (k) => flats(7 + k) }, a: 10, unit: '개',
        why: { 3: '3개는 새로 놓은 것이에요. 처음부터 있던 것도 세어요.', 1000: '1000은 값이에요. 모형이 몇 개인지 세어요.', _: '한 줄에 5개씩 있어요. 두 줄을 세어 보세요.' }, exp: '100이 10개 모였어요. 새로운 수가 만들어져요!',
    },
    show: [
        { say: '100이 9개이면 900이에요. 하나 더 놓으면 100이 10개예요.', pic: flats(10), eq: '100이 10개' },
        { say: '100이 10개이면 1000이에요. 천이라고 읽어요.', pic: flatsToCube(), eq: '100이 10개 → 1000' },
        { say: '1000은 900보다 100만큼 더 큰 수예요.', pic: nineHundred(), eq: '800, 900, 1000' },
        { say: '1000이 3개이면 3000이에요. 삼천이라고 읽어요.', pic: cubes(3), eq: '1000이 3개 → 3000' },
        { say: '1000마다 100이 10개씩 있어요. 3000은 100이 30개예요.', pic: tensOfHundreds(3), eq: '3000 → 100이 30개' },
    ],
    make: [thousands, upToThousand, inHundreds],
    types: ['g2-money:1'],
    remember: '100이 10개이면 1000, 1000이 3개이면 3000이에요.',
};

// --- 2. 네 자리 수 읽고 쓰기와 자리의 값
const fourDigits = (r, canZero = true) => r.until(() => [r.int(1, 9), r.int(0, 9), r.int(0, 9), r.int(1, 9)], (d) => d.filter((one) => one === 0).length <= (canZero ? 1 : 0) && new Set(d).size === 4);
const numberOf = (digits) => Number(digits.join(''));
const noZeros = (digits) => digits.filter(Boolean).join('');
const digitSteps = (digits, ask) => PLACES.map((name, k) => ({
    q: `${name}의 자리에는 어떤 숫자를 쓸까요?`, a: digits[k],
    why: { [digits[k] * 10 ** (3 - k)]: `${name}의 자리에는 숫자 하나만 써요.`, _: ask(k) }, exp: digits[k] ? `${10 ** (3 - k)}이 ${digits[k]}개라서 ${digits[k]}을 써요.` : `${10 ** (3 - k)}이 하나도 없어서 0을 써요.`,
}));
const build = (r) => {
    const digits = fourDigits(r);
    const n = numberOf(digits);
    return {
        q: '1000, 100, 10, 1을 자리에 맞게 놓았어요. 어떤 수일까요?', pic: valueBoard(digits), a: n,
        why: {
            [digits.reduce((a, b) => a + b, 0)]: '모두 몇 개인지 세었어요. 적힌 수의 값을 모아요.', [[...digits].reverse().join('')]: '거꾸로 썼어요. 천의 자리부터 왼쪽에 써요.',
            ...(digits.includes(0) && { [noZeros(digits)]: '빈 자리가 있어요. 빈 자리에는 0을 써야 해요.' }), _: '자리마다 몇 개인지 세어 왼쪽부터 차례로 써요.',
        },
        steps: digitSteps(digits, (k) => `${PLACES[k]}의 자리 칸에 있는 것을 세어 보세요. 없으면 0이에요.`),
        exp: `천의 자리부터 ${digits.join(', ')}을 차례로 쓰면 ${n}이에요.`,
    };
};
const value = (r) => {
    const digits = fourDigits(r, false);
    const n = numberOf(digits);
    const at = r.int(0, 2);
    const unit = 10 ** (3 - at);
    return {
        q: `${n}에서 숫자 ${digits[at]}은 얼마를 나타낼까요?`, pic: digitTable([['', ...digits]]), a: digits[at] * unit,
        why: {
            [digits[at]]: `숫자만 읽었어요. ${digits[at]}이 어느 자리에 있는지 보세요.`,
            ...Object.fromEntries([1000, 100, 10].filter((u) => u !== unit).map((u) => [digits[at] * u, `${digits[at]}이 ${SPOTS[topPlace(u)]}에 있을 때의 값이에요. 자리를 다시 보세요.`])),
            [n]: '전체 수예요. 숫자 하나가 나타내는 값을 찾아요.', _: '그 숫자 위에 적힌 자리 이름을 보세요.',
        },
        steps: [
            { q: `숫자 ${digits[at]}은 어느 자리에 있을까요?`, choices: SPOTS, a: SPOTS[at], pic: digitTable([['', ...digits]], { mark: at }), why: { _: '색칠한 칸 위에 적힌 이름을 읽어 보세요.' }, exp: `${SPOTS[at]}에 있어요.` },
            { q: `${SPOTS[at]}의 숫자가 1이면 얼마를 나타낼까요?`, a: unit, why: { 1: '일의 자리일 때만 1이에요.', _: `${PLACES[at]}을 수로 써 보세요.` }, exp: `${SPOTS[at]}의 1은 ${unit}을 나타내요.` },
            { q: `${unit}이 ${digits[at]}개이면 얼마일까요?`, a: digits[at] * unit, why: { _: `${unit}씩 ${digits[at]}번 뛰어 세어 보세요.` }, exp: `${unit}이 ${digits[at]}개이면 ${digits[at] * unit}이에요.` },
        ],
        exp: `${digits[at]}은 ${SPOTS[at]} 숫자라서 ${digits[at] * unit}을 나타내요.`,
    };
};
const write = (r) => {
    const digits = fourDigits(r);
    const n = numberOf(digits);
    return {
        q: `‘${readNumber(n)}’, 이 수를 숫자로 써 보세요.`, a: n,
        why: {
            [digits.map((d, k) => (d ? d * 10 ** (3 - k) : '')).join('')]: '읽은 대로 늘어놓았어요. 네 자리 수는 숫자 네 개로 써요.',
            ...(digits.includes(0) && { [noZeros(digits)]: '숫자가 세 개예요. 읽지 않은 자리에 0을 써야 해요.' }), _: '천, 백, 십 앞에 있는 숫자를 하나씩 찾아 써요.',
        },
        steps: digitSteps(digits, (k) => (k < 3 ? `‘${PLACES[k]}’ 앞의 말을 찾아보세요. ‘${PLACES[k]}’이 없으면 0, 앞에 말이 없으면 1이에요.` : '맨 끝에 읽은 말을 찾아보세요.')),
        exp: `${n}이에요. ${digits.includes(0) ? '읽지 않은 자리에 0을 썼어요.' : '숫자 네 개를 차례로 썼어요.'}`,
    };
};
const lesson2 = {
    warm: [thousands],
    explore: {
        say: '1000, 100, 10, 1을 자리에 하나씩 놓아 보세요.', q: '어떤 수가 되었나요?', tap: { label: '다음 자리에 놓기', n: 4, pic: (k) => valueBoard([2, 3, 4, 5], { shown: k }) },
        choices: ['2345', '5432', '2000300405'], a: '2345', why: { 5432: '왼쪽에 있는 천의 자리부터 읽어요.', 2000300405: '숫자를 모두 늘어놓았어요. 자리마다 숫자 하나씩만 써요.' }, exp: '1000이 2개, 100이 3개, 10이 4개, 1이 5개예요.',
    },
    show: [
        { say: '1000이 2개, 100이 3개, 10이 4개, 1이 5개 있어요.', pic: valueBoard([2, 3, 4, 5]), eq: '2345' },
        { say: '자리마다 숫자를 하나씩 써요. 이천삼백사십오라고 읽어요.', pic: digitTable([['', 2, 3, 4, 5]]), eq: '2345' },
        { say: '2는 천의 자리 숫자예요. 그래서 2000을 나타내요.', pic: digitTable([['숫자', 2, 3, 4, 5], ['값', 2000, 300, 40, 5]], { mark: 0 }), eq: '2 → 2000' },
        { say: '숫자가 나타내는 값을 모두 더하면 처음 수가 돼요.', pic: digitTable([['숫자', 2, 3, 4, 5], ['값', 2000, 300, 40, 5]]), eq: '2345 = 2000 + 300 + 40 + 5' },
        { say: '100이 하나도 없으면 백의 자리에 0을 꼭 써요.', pic: valueBoard([3, 0, 5, 8]), eq: '3058' },
        { say: '0이 있는 자리는 읽지 않아요. 3058은 삼천오십팔이에요.', pic: digitTable([['', 3, 0, 5, 8]], { mark: 1 }), eq: '3058 → 삼천오십팔' },
    ],
    make: [build, value, write],
    types: ['g2-money:2', 'g2-place-value:2'],
    remember: '숫자는 어느 자리에 있느냐에 따라 나타내는 값이 달라요.',
};

// --- 3. 뛰어 세기
const STEPS = [1000, 100, 10, 1];
const listOf = (start, step, n = 5) => range(n).map((i) => start + i * step);
const inRange = (list) => list.every((n) => n >= 1000 && n <= 9999);
const next = (r) => {
    const [step, list] = r.until(() => { const s = r.pick(STEPS); return [s, listOf(r.int(1001, 9900), s)]; }, ([s, l]) => inRange(l) && new Set(String(l[0])).size > 2 && digitsOf(l[0])[topPlace(s)] < 9); // the first jump changes one digit only
    const gap = r.int(2, 4);
    const [before, a] = [list[gap - 1], list[gap]];
    const place = SPOTS[topPlace(step)];
    return {
        q: '뛰어 세고 있어요. ?에 알맞은 수는 무엇일까요?', pic: jumps(list.map((n, i) => (i === gap ? '?' : n))), a,
        why: {
            [before]: '바로 앞의 수와 같아요. 한 번 더 뛰어야 해요.',
            ...Object.fromEntries(STEPS.filter((s) => s !== step).map((s) => [before + s, `${s}만큼 뛰었어요. 앞의 두 수에서 어느 자리가 바뀌었는지 보세요.`])),
            ...(gap < 4 && { [before + step * 2]: '한 번 더 뛰었어요. ? 바로 앞의 수에서 한 번만 뛰어요.' }), _: '이웃한 두 수를 견주어 바뀐 자리를 찾아보세요.',
        },
        steps: [
            { q: `${list[0]} 다음은 ${list[1]}이에요. 몇씩 커졌을까요?`, choices: STEPS.map((s) => `${s}씩`), a: `${step}씩`, why: { _: '두 수를 위아래로 써 놓고 다른 숫자를 찾아보세요.' }, exp: `${place} 숫자가 1만큼 커졌으니 ${step}씩 커져요.` },
            { q: `${before}보다 ${step}만큼 더 큰 수는 무엇일까요?`, a, why: { [before - step]: '작아졌어요. 더 큰 수를 찾아요.', _: `${place} 숫자를 1만큼 크게 해요. 9이면 왼쪽 자리도 바뀌어요.` }, exp: `${before} 다음은 ${a}이에요.` },
        ],
        exp: `${step}씩 뛰어 세었어요. ${before} 다음은 ${a}이에요.`,
    };
};
const back = (r) => {
    const [step, list] = r.until(() => { const s = r.pick([1000, 100, 10]); return [s, listOf(r.int(3001, 9999), -s)]; }, ([s, l]) => inRange(l) && digitsOf(l[0])[topPlace(s)] >= 5);
    const gap = r.int(2, 4);
    const [before, a] = [list[gap - 1], list[gap]];
    return {
        q: '거꾸로 뛰어 세고 있어요. ?에 알맞은 수는 무엇일까요?', pic: jumps(list.map((n, i) => (i === gap ? '?' : n))), a,
        why: {
            [before + step]: '커졌어요. 거꾸로 뛰어 세면 수가 작아져요.', [before]: '바로 앞의 수와 같아요. 한 번 더 뛰어야 해요.',
            ...Object.fromEntries(STEPS.filter((s) => s !== step).map((s) => [before - s, `${s}만큼 작아졌어요. 앞의 수들에서 바뀐 자리를 다시 보세요.`])), _: '이웃한 두 수에서 어느 자리 숫자가 작아졌는지 보세요.',
        },
        steps: [
            { q: `${list[0]}에서 ${list[1]}이 되었어요. 몇씩 작아졌을까요?`, choices: STEPS.map((s) => `${s}씩`), a: `${step}씩`, why: { _: '두 수에서 다른 숫자가 어느 자리에 있는지 보세요.' }, exp: `${SPOTS[topPlace(step)]} 숫자가 1만큼 작아졌으니 ${step}씩 작아져요.` },
            { q: `${before}보다 ${step}만큼 더 작은 수는 무엇일까요?`, a, why: { [before + step]: '커졌어요. 더 작은 수를 찾아요.', _: `${SPOTS[topPlace(step)]} 숫자를 1만큼 작게 해요.` }, exp: `${a}이에요.` },
        ],
        exp: `${step}씩 작아져요. ${before} 다음은 ${a}이에요.`,
    };
};
const howBig = (r) => {
    const [step, list] = r.until(() => { const s = r.pick(STEPS); return [s, listOf(r.int(1001, 9900), s, 4)]; }, ([s, l]) => inRange(l) && digitsOf(l[0])[topPlace(s)] <= 6); // only one digit changes
    const at = topPlace(step);
    const right = `${step}씩`;
    return {
        q: '몇씩 뛰어 세었을까요?', pic: jumps(list), choices: STEPS.map((s) => `${s}씩`), a: right,
        why: (answer) => `${answer} 뛰면 ${SPOTS[topPlace(parseInt(answer, 10))]} 숫자가 1씩 커져요. 어느 자리가 바뀌었나요?`,
        steps: [
            { q: `${list[0]}과 ${list[1]}에서 1만큼 커진 숫자는 어느 자리에 있을까요?`, choices: SPOTS, a: SPOTS[at], pic: digitTable([['처음', ...digitsOf(list[0])], ['다음', ...digitsOf(list[1])]]), why: { _: '위와 아래의 숫자를 한 자리씩 견주어 보세요.' }, exp: `${SPOTS[at]} 숫자가 바뀌었어요.` },
            { q: `${SPOTS[at]} 숫자가 1만큼 커지면 수는 얼마나 커질까요?`, a: step, why: { ...(step > 1 && { 1: '숫자는 1만큼 커졌지만, 그 자리의 1은 더 큰 수를 나타내요.' }), _: `${SPOTS[at]}의 1이 나타내는 값을 생각해요.` }, exp: `${step}만큼 커져요.` },
        ],
        exp: `${SPOTS[at]} 숫자가 1씩 커지니까 ${step}씩 뛰어 세었어요.`,
    };
};
const lesson3 = {
    warm: [build],
    explore: {
        say: '2340에서 100씩 뛰어 세어 보세요.', q: '어느 자리 숫자가 바뀌었나요?', tap: { label: '100만큼 뛰기', n: 4, pic: (k) => jumps(listOf(2340, 100), { shown: k + 1 }) },
        choices: SPOTS, a: SPOTS[1], why: { [SPOTS[0]]: '맨 앞의 2는 그대로예요. 그다음 숫자를 보세요.', _: '이 자리는 그대로예요. 3, 4, 5로 커진 숫자를 찾아보세요.' }, exp: '100씩 뛰면 백의 자리 숫자가 1씩 커져요.',
    },
    show: [
        { say: '1000씩 뛰어 세면 천의 자리 숫자가 1씩 커져요.', pic: jumps(listOf(2340, 1000), { label: '+1000', digit: 0 }), eq: '1000씩 → 천의 자리' },
        { say: '100씩 뛰어 세면 백의 자리 숫자가 1씩 커져요.', pic: jumps(listOf(2340, 100), { label: '+100', digit: 1 }), eq: '100씩 → 백의 자리' },
        { say: '10씩은 십의 자리, 1씩은 일의 자리 숫자가 커져요.', pic: jumps(listOf(2340, 10), { label: '+10', digit: 2 }), eq: '10씩 → 십의 자리' },
        { say: '9 다음은 조심해요. 10이 10개 모여 100이 하나 더 생겨요.', pic: jumps(listOf(2370, 10), { label: '+10' }), eq: '2390 다음은 2400' },
        { say: '거꾸로 뛰어 세면 숫자가 1씩 작아져요.', pic: jumps(listOf(5820, -100), { label: '-100', digit: 1 }), eq: '100씩 거꾸로' },
    ],
    make: [next, back, howBig],
    types: ['g2-skip-four:2'],
    remember: '100씩 뛰면 백의 자리, 10씩 뛰면 십의 자리가 바뀌어요.',
};

// --- 4. 크기 비교
// Two numbers whose first different digit stands at `at`
const twin = (r, at) => r.until(() => {
    const one = [r.int(1, 9), r.int(0, 9), r.int(0, 9), r.int(0, 9)];
    return [one, one.map((d, k) => (k < at ? d : r.int(k ? 0 : 1, 9)))];
}, ([a, b]) => a[at] !== b[at] && (at === 3 || (a[at] > b[at]) !== (a[3] > b[3])) && a[3] !== b[3]).map(numberOf);
const compareTable = (a, b, mark) => digitTable([[a, ...digitsOf(a)], [b, ...digitsOf(b)]], { mark });
const sign = (r) => {
    const at = r.pick([0, 1, 1, 2, 2, 3]);
    const [a, b] = twin(r, at);
    const right = a > b ? '>' : '<';
    return {
        q: '○에 알맞은 것은 무엇일까요?', eq: `${a} ○ ${b}`, choices: ['>', '<'], a: right,
        why: { _: `벌어진 쪽에 더 큰 수가 와요. 왼쪽 자리부터 견주어 처음 다른 숫자를 찾아보세요.` },
        steps: [
            { q: '왼쪽부터 견주어요. 숫자가 처음 달라지는 자리는 어디일까요?', pic: compareTable(a, b), choices: SPOTS, a: SPOTS[at], why: (answer) => (SPOTS.indexOf(answer) < at ? '이 자리는 두 숫자가 같아요. 오른쪽 자리로 가 보세요.' : '더 왼쪽에 먼저 달라지는 자리가 있어요.'), exp: `${SPOTS[at]}에서 처음 달라요.` },
            { q: `${SPOTS[at]} 숫자가 더 큰 수는 무엇일까요?`, pic: compareTable(a, b, at), choices: [a, b], a: Math.max(a, b), why: { _: '색칠한 칸의 두 숫자를 견주어 보세요.' }, exp: `${Math.max(a, b)}이 더 커요. 벌어진 쪽이 ${Math.max(a, b)}을 보게 해요.` },
        ],
        exp: `${SPOTS[at]}에서 처음 달라요. ${Math.max(a, b)}이 더 큰 수예요.`,
    };
};
const three = (r) => {
    const isBig = r.bool();
    const at = r.int(1, 2);
    const [a, b, c] = r.until(() => { const [x, y] = twin(r, at); return [x, y, r.int(1000, 9999)]; }, ([x, , z]) => (isBig ? Math.floor(z / 1000) < Math.floor(x / 1000) : Math.floor(z / 1000) > Math.floor(x / 1000)));
    const answer = isBig ? Math.max(a, b) : Math.min(a, b);
    const word = isBig ? '큰' : '작은';
    return {
        q: `가장 ${word} 수는 무엇일까요?`, choices: r.shuffle([a, b, c]), a: answer,
        why: { [c]: `천의 자리 숫자가 다른 수보다 ${isBig ? '작아요' : '커요'}. 천의 자리부터 견주어 보세요.`, _: `천의 자리가 같은 수가 하나 더 있어요. ${at === 1 ? '백의 자리를' : '백의 자리도 같으니 십의 자리를'} 견주어 보세요.` },
        steps: [
            { q: `천의 자리만 보고 가장 ${word} 수가 될 수 없는 수를 찾아요. 무엇일까요?`, choices: r.shuffle([a, b, c]), a: c, why: { _: '천의 자리 숫자가 같은 두 수가 있어요. 나머지 한 수를 찾아요.' }, exp: `${c}은 천의 자리 숫자가 ${isBig ? '더 작아요' : '더 커요'}.` },
            { q: '남은 두 수에서 숫자가 처음 달라지는 자리는 어디일까요?', pic: compareTable(a, b), choices: SPOTS, a: SPOTS[at], why: (one) => (SPOTS.indexOf(one) < at ? '이 자리는 숫자가 같아요. 오른쪽으로 가 보세요.' : '더 왼쪽에 먼저 달라지는 자리가 있어요.'), exp: `${SPOTS[at]}에서 처음 달라요.` },
            { q: `${SPOTS[at]} 숫자가 더 ${word} 수는 무엇일까요?`, pic: compareTable(a, b, at), choices: [a, b], a: answer, why: { _: '색칠한 칸을 다시 견주어 보세요.' }, exp: `${answer}이에요.` },
        ],
        exp: `천의 자리, 그다음 ${SPOTS[at]}를 견주면 ${answer}이 가장 ${word === '큰' ? '커요' : '작아요'}.`,
    };
};
const cover = (r) => {
    const t = r.int(1, 9);
    const h = r.int(3, 7);
    const isEqualIn = r.bool(); // does the same digit fit too?
    const [z, other] = isEqualIn ? [r.int(5, 9), r.int(0, 4)] : [r.int(0, 4), r.int(5, 9)];
    const digits = [h - 2, h - 1, h, h + 1, h + 2];
    const right = digits.filter((d) => d > h || (d === h && isEqualIn));
    const [left, goal] = [(d) => `${t}${d}${z}0`, `${t}${h}${other}0`];
    return {
        q: '□ 안에 들어갈 수 있는 숫자를 모두 고르세요.', eq: `${t}□${z}0 > ${goal}`, input: 'pick', choices: digits, a: right,
        why: (answer) => {
            const chosen = answer.split(',').map(Number);
            const low = chosen.find((d) => !right.includes(d));
            if (low !== undefined) return `□에 ${low}을 넣으면 ${left(low)}이에요. ${goal}보다 큰지 다시 견주어 보세요.`;
            return `빠진 숫자가 있어요. □에 ${h}과 그보다 큰 숫자를 하나씩 넣어 보세요.`;
        },
        steps: [
            { q: `□에 ${h + 1}을 넣으면 어느 수가 더 클까요?`, choices: [left(h + 1), goal], a: left(h + 1), why: { _: '천의 자리가 같으니 백의 자리를 견주어요.' }, exp: `백의 자리 숫자가 ${h}보다 크면 맞아요.` },
            { q: `□에 ${h - 1}을 넣으면 어느 수가 더 클까요?`, choices: [left(h - 1), goal], a: goal, why: { _: '백의 자리 숫자를 견주어 보세요.' }, exp: `백의 자리 숫자가 ${h}보다 작으면 안 돼요.` },
            { q: `□에 ${h}을 넣으면 어느 수가 더 클까요?`, choices: [left(h), goal], a: isEqualIn ? left(h) : goal, why: { _: '백의 자리까지 같아요. 십의 자리를 견주어 보세요.' }, exp: `십의 자리를 견주면 ${isEqualIn ? `${h}도 들어갈 수 있어요` : `${h}은 들어갈 수 없어요`}.` },
        ],
        exp: `들어갈 수 있는 숫자는 ${right.join(', ')}이에요. 백의 자리가 같을 때는 십의 자리까지 봐요.`,
    };
};
const twoPiles = () => pic(340, 134, [[2, 1, 3], [1, 9, 8]].flatMap(([t, h, z], i) => {
    const y = 18 + i * 70;
    return [
        text(28, y + 14, [2130, 1980][i], { size: 16, bold: true }),
        range(t).map((k) => chip(0, 80 + k * 42, y)), range(h).map((k) => chip(1, 78 + t * 42 + k * 24, y)), range(z).map((k) => chip(2, 74 + k * 26, y + 30)),
    ];
}));
const lesson4 = {
    warm: [next],
    explore: {
        say: '두 수를 돈으로 놓았어요. 어느 쪽이 더 많을까요?', q: '더 큰 수는 무엇일까요?', pic: twoPiles(), choices: ['2130', '1980'], a: '2130',
        why: { 1980: '9와 8이 크지만 1000은 1개뿐이에요. 그림에서 1000이 몇 개씩 있는지 세어 보세요.' }, exp: '1000이 2개인 2130이 더 커요.',
    },
    show: [
        { say: '천의 자리부터 견주어요. 2가 1보다 커서 2130이 더 커요.', pic: compareTable(2130, 1980, 0), eq: '2130 > 1980' },
        { say: '천의 자리가 같으면 백의 자리를 견주어요.', pic: compareTable(4350, 4620, 1), eq: '4350 < 4620' },
        { say: '백의 자리도 같으면 십의 자리를 견주어요.', pic: compareTable(5273, 5248, 2), eq: '5273 > 5248' },
        { say: '십의 자리까지 같으면 일의 자리를 견주어요.', pic: compareTable(3164, 3167, 3), eq: '3164 < 3167' },
        { say: '처음 달라지는 자리에서 정해져요. 벌어진 쪽이 큰 수예요.', eq: '큰 수 > 작은 수' },
    ],
    make: [sign, three, cover],
    types: ['g2-place-value:3'],
    remember: '천의 자리부터 견주고, 같으면 바로 오른쪽 자리를 봐요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
