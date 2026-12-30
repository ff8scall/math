import { circle, pic, range, text, withParticle } from '../kit.js';
import { FOODS, KO, bondPic, counters, isClosed, numRow, oneBox, pairName, pairRows, platesOf, rows, step, twoBoxes, whys } from './pics1.js';
import { oneStep } from './counting1.js';

const twoParts = (r, low, high) => r.until(() => [r.int(1, 8), r.int(1, 8)], ([a, b]) => a !== b && a + b >= low && a + b <= high);
const counting = (from, n) => range(n, from + 1).map((i) => KO[i]).join(', ');
// The first box is known, the second one is counted on
const countOn = (a, b, icon, icon2 = icon) => ({ label: '하나씩 이어 세기', n: b, pic: (k) => twoBoxes(a, b, icon, { icon2, tag: String(a), label: (i) => (i < k ? a + i + 1 : ' ') }) });

// --- 1. 모으기
const join = (r) => {
    const [a, b] = twoParts(r, 3, 9);
    const icon = r.pick(FOODS);
    const t = a + b;
    return {
        q: `${pairName(a, b)}${isClosed(b) ? '을' : '를'} 모으면 몇일까요?`, pic: twoBoxes(a, b, icon), a: t,
        why: whys(t, [[a, '왼쪽만 세었어요. 오른쪽도 모아요.'], [b, '오른쪽만 세었어요. 왼쪽도 모아요.'], [t - 1, `${a} 다음 수부터 이어 세어요. ${a}을 또 세지 않아요.`], [t + 1, '하나를 두 번 세었어요. 한 번씩만 짚어요.'], [Math.abs(a - b), '모으면 많아져요. 두 상자를 모두 세어요.']], '두 상자에 있는 것을 모두 세어 보세요.'),
        steps: [
            step('왼쪽 상자에는 몇 개가 있나요?', a, '왼쪽 상자만 세어요.', `왼쪽은 ${a}개예요.`, { unit: '개' }),
            step(`${a} 다음부터 이어 세어요. 마지막 수는 무엇일까요?`, t, '오른쪽 상자의 맨 끝에 붙은 수를 보세요.', `${counting(a, b)}. 모두 ${t}개예요.`, { tap: countOn(a, b, icon) }),
        ],
        exp: `${pairName(a, b)}${isClosed(b) ? '을' : '를'} 모으면 ${t}이에요.`,
    };
};
const joinBond = (r) => {
    const [a, b] = twoParts(r, 4, 9);
    const t = a + b;
    const [big, small] = [Math.max(a, b), Math.min(a, b)];
    return {
        q: '두 수를 모았어요. ?는 몇일까요?', pic: bondPic('?', [a, b], { isJoin: true }), a: t,
        why: whys(t, [[a, `${a}은 모으기 전의 수예요. 두 수를 모아요.`], [b, `${b}은 모으기 전의 수예요. 두 수를 모아요.`], [t - 1, '이어 셀 때는 다음 수부터 세어요.'], [t + 1, '하나 더 세었어요. 다시 천천히 세어요.'], [Math.abs(a - b), '모으면 처음보다 많아져요.']], `손가락 ${a}개와 ${b}개를 펴고 모두 세어 보세요.`),
        steps: [
            step('더 큰 수는 무엇일까요?', big, '셀 때 뒤에 나오는 수가 더 커요.', `${big}부터 이어 세면 빨라요.`, { choices: [a, b] }),
            step(`${big} 다음부터 ${small}개를 더 세면 몇일까요?`, t, `${big} 다음 수부터 손가락을 하나씩 펴요.`, `${counting(big, small)}이에요.`, { pic: twoBoxes(big, small, '🔵', { icon2: '🟡', tag: String(big) }) }),
        ],
        exp: `${pairName(a, b)}${isClosed(b) ? '을' : '를'} 모으면 ${t}이에요.`,
    };
};
const lesson1 = {
    warm: [oneStep],
    explore: {
        say: '접시에 사탕이 3개와 2개 있어요. 한 접시에 모아요.', q: '왼쪽 접시의 사탕은 몇 개가 되었나요?',
        tap: { label: '왼쪽으로 하나 옮기기', n: 2, pic: (k) => platesOf(3 + k, 2 - k, '🍬') },
        a: 5, unit: '개', why: { 3: '3은 처음에 있던 수예요. 옮긴 것도 세어요.', 2: '2는 옮긴 수예요. 접시에 있는 것을 모두 세어요.', _: '왼쪽 접시의 사탕을 하나씩 세어 보세요.' }, exp: '3과 2를 모으면 5예요.',
    },
    show: [
        { say: '사탕이 3개와 2개 있어요.', pic: twoBoxes(3, 2, '🍬') },
        { say: '한데 모으면 5개가 돼요. 이것을 모으기라고 해요.', pic: oneBox(5, '🍬') },
        { say: '3과 2를 모으면 5예요. 그림으로 이렇게 나타내요.', pic: bondPic(5, [3, 2], { isJoin: true }), eq: '3과 2 → 5' },
        { say: '처음부터 안 세어도 돼요. 3 다음부터 넷, 다섯.', pic: twoBoxes(3, 2, '🍬', { tag: '3', label: (i) => 4 + i }), eq: '3 → 4, 5' },
    ],
    make: [join, joinBond],
    types: ['g1-join-pairs:2'],
    remember: '모을 때는 한 수 다음부터 이어 세면 돼요.',
};

// --- 2. 가르기
const split = (r) => {
    const t = r.int(4, 9);
    const a = r.until(() => r.int(1, t - 1), (v) => v * 2 !== t);
    const b = t - a;
    const isRight = r.bool();
    const icon = r.pick(FOODS);
    return {
        q: `${t}을 갈랐어요. ?는 몇일까요?`, pic: bondPic(t, isRight ? [a, '?'] : ['?', a]), a: b,
        why: whys(b, [[t, `${t}은 가르기 전의 수예요. 가르면 작아져요.`], [a, `${a}은 이미 있어요. 나머지 수를 찾아요.`], [t + a, '모으지 않고 갈라요. 답은 더 작아요.'], [b - 1, '하나 모자라요. 두 수를 모아서 확인해 보세요.'], [b + 1, '하나 많아요. 두 수를 모아서 확인해 보세요.']], `손가락을 ${t}개 펴고 ${a}개를 접어 보세요.`),
        steps: [
            step(`${t}개 가운데 ${a}개를 칠하세요.`, range(a), (key) => (key.split(',').length < a ? '조금 더 칠해요. 칠한 것을 세어 보세요.' : '너무 많이 칠했어요. 다시 누르면 지워져요.'), `${a}개를 칠했어요.`, { input: 'parts', pic: rows(t, icon, { paint: true }) }),
            step('칠하지 않은 것은 몇 개일까요?', b, '색이 없는 칸만 세어요.', `${b}개가 남아요.`, { unit: '개', pic: rows(t, icon, { paint: false, boxed: (i) => i < a }) }),
        ],
        exp: `${t}은 ${pairName(a, b)}으로 가를 수 있어요.`,
    };
};
const splitWays = (r) => {
    const t = r.int(5, 9);
    const good = r.shuffle(range(t - 1, 1)).slice(0, 2).map((v) => [v, t - v]);
    const off = t === 9 ? -1 : r.pick([1, -1]); // 10 comes later
    const bad = r.until(() => { const v = r.int(1, t - 1); return [v, t - v + off]; }, ([x, y]) => y >= 1 && y <= 8 && x + y !== t);
    const list = r.shuffle([...good, bad]);
    const names = list.map(([x, y]) => pairName(x, y));
    const a = good.map(([x, y]) => pairName(x, y));
    const wrong = pairName(...bad);
    return {
        q: `${t}을 바르게 가른 것을 모두 고르세요.`, input: 'pick', choices: names, a,
        why: (key) => (key.split(',').includes(wrong) ? `모아서 ${t}이 되지 않는 것이 있어요. 하나씩 모아 보세요.` : `하나 더 있어요. 다른 것도 모아 보세요.`),
        steps: list.map(([x, y], i) => step(`${names[i]}${isClosed(y) ? '을' : '를'} 모으면 몇일까요?`, x + y, `${x} 다음부터 이어 세어 보세요.`, x + y === t ? `${t}이 되니까 맞아요.` : `${t}이 아니니까 빼요.`, { pic: twoBoxes(x, y, '🔵', { icon2: '🟡' }) })),
        exp: `${a.join(', ')}. 다시 모으면 ${t}이 돼요.`,
    };
};
const lesson2 = {
    warm: [join],
    explore: {
        say: '사탕 5개를 두 접시로 갈라요. 단추를 밀어 보세요.', q: '오른쪽 접시가 2개가 되게 밀어 보세요.',
        slide: { min: 0, max: 5, start: 0, name: '왼쪽 접시의 사탕 수', pic: (v) => platesOf(v, 5 - v, '🍬'), label: (v) => `왼쪽 ${v}개, 오른쪽 ${5 - v}개` },
        a: 3, why: { 2: '왼쪽이 2개예요. 오른쪽을 2개로 만들어요.', _: '오른쪽 접시의 사탕을 세어 보세요.' }, exp: '5는 3과 2로 가를 수 있어요.',
    },
    show: [
        { say: '사탕 5개를 4개와 1개로 나누어 놓았어요.', pic: platesOf(4, 1, '🍬') },
        { say: '5는 4와 1로 가를 수 있어요. 이것을 가르기라고 해요.', pic: bondPic(5, [4, 1]), eq: '5 → 4와 1' },
        { say: '5는 3과 2로도 가를 수 있어요.', pic: bondPic(5, [3, 2]), eq: '5 → 3과 2' },
        { say: '가르는 방법은 여러 가지예요. 다시 모으면 모두 5예요.', pic: pic(330, 148, [4, 3, 2, 1].flatMap((v, k) => [...range(5).map((i) => circle(30 + i * 34 + (i >= v ? 24 : 0), 20 + k * 36, 13, i < v ? 'a' : 'white')), text(272, 20 + k * 36, pairName(v, 5 - v), { size: 18, bold: true })])) },
        { say: '7을 가를 때는 7개에서 3개를 빼고 남은 것을 세어요.', pic: rows(7, '🍓', { boxed: (i) => i < 3 }), eq: '7 → 3과 4' },
    ],
    make: [split, splitWays],
    types: ['g1-split:2'],
    remember: '가른 두 수를 다시 모으면 처음 수가 돼요.',
};

// --- 3. 덧셈 이야기와 식
const PLUS = [
    ['오리', '🦆', '마리', (a) => `연못에 오리가 ${a}마리 있어요.`, (b) => `${b}마리가 더 왔어요.`],
    ['자동차', '🚗', '대', (a) => `주차장에 자동차가 ${a}대 있어요.`, (b) => `${b}대가 더 들어왔어요.`],
    ['사과', '🍎', '개', (a) => `바구니에 사과가 ${a}개 있어요.`, (b) => `${b}개를 더 담았어요.`],
    ['풍선', '🎈', '개', (a) => `지우는 풍선을 ${a}개 불었어요.`, (b) => `준호는 ${b}개를 불었어요.`],
    ['물고기', '🐟', '마리', (a) => `어항에 물고기가 ${a}마리 있어요.`, (b) => `${b}마리를 더 넣었어요.`],
];
const addWhy = (a, b) => whys(a + b, [[a, `${b}을 더하지 않았어요. 모두 세어요.`], [b, `${a}도 같이 세어요.`], [a + b - 1, `${a} 다음 수부터 이어 세어요. ${a}을 또 세지 않아요.`], [a + b + 1, '하나 더 세었어요. 한 번씩만 짚어요.'], [Math.abs(a - b), '뺐어요. 더하면 수가 커져요.']], `${a} 다음부터 ${b}번 이어 세어 보세요.`);
const plusExpression = (r) => {
    const [a, b] = twoParts(r, 3, 9);
    const t = a + b;
    const [name, icon, unit, first, second] = r.pick(PLUS);
    const right = `${a} + ${b}`;
    const [w1, w2] = [`${a} + ${t}`, `${b} + ${t}`];
    return {
        q: `${first(a)} ${second(b)} 모두 몇인지 알아보는 식은 무엇일까요?`, pic: twoBoxes(a, b, icon), choices: r.shuffle([right, w1, w2]), a: right,
        why: { [w1]: `${t}은 모두 세었을 때의 수예요. 이야기에 나온 두 수를 써요.`, [w2]: `${t}은 모두 세었을 때의 수예요. 이야기에 나온 두 수를 써요.` },
        steps: [
            step(`왼쪽 ${withParticle(name, '은')} 몇 ${unit}일까요?`, a, '왼쪽 상자만 세어요.', `${a}${unit}예요. 식의 앞에 ${a}을 써요.`, { unit }),
            step(`오른쪽 ${withParticle(name, '은')} 몇 ${unit}일까요?`, b, '오른쪽 상자만 세어요.', `${b}${unit}예요. 더하기 뒤에 ${b}을 써요.`, { unit }),
        ],
        exp: `${a}에 ${b}을 더해요. ${a} + ${b} = ${t}`,
    };
};
const plusStory = (r) => {
    const [a, b] = twoParts(r, 4, 9);
    const t = a + b;
    const [, icon, unit, first, second] = r.pick(PLUS);
    return {
        q: `${first(a)} ${second(b)} 모두 몇 ${unit}일까요?`, eq: `${a} + ${b} = □`, pic: twoBoxes(a, b, icon), a: t, unit, why: addWhy(a, b),
        steps: [
            step('더하면 처음보다 많아질까요, 적어질까요?', '많아져요', '더 생겼어요. 그림을 보세요.', '모두 모으니까 많아져요.', { choices: ['많아져요', '적어져요'] }),
            step(`${a} 다음부터 이어 세어요. 마지막 수는 무엇일까요?`, t, '맨 끝에 붙은 수를 보세요.', `${counting(a, b)}. 모두 ${t}${unit}예요.`, { tap: countOn(a, b, icon) }),
        ],
        exp: `${a} + ${b} = ${t}. 모두 ${t}${unit}예요.`,
    };
};
const lesson3 = {
    warm: [split],
    explore: {
        say: '연못에 오리가 3마리 있어요. 친구를 더 불러요.', q: '오리는 모두 몇 마리가 되었나요?',
        tap: { label: '오리 한 마리 부르기', n: 2, pic: (k) => rows(5, '🦆', { gone: 2 - k, boxed: (i) => i > 2 && i < 3 + k }) },
        a: 5, unit: '마리', why: { 3: '3은 처음에 있던 수예요. 더 온 오리도 세어요.', 2: '2는 더 온 오리의 수예요. 모두 세어요.', _: '오리를 하나씩 모두 세어 보세요.' }, exp: '3마리에 2마리가 더 와서 5마리예요.',
    },
    show: [
        { say: '오리 3마리가 있는데 2마리가 더 왔어요.', pic: twoBoxes(3, 2, '🦆') },
        { say: '더 온 것을 더하기 기호로 나타내요.', pic: twoBoxes(3, 2, '🦆'), eq: '3 + 2' },
        { say: '모두 5마리예요. 같다는 기호를 쓰고 5를 써요.', pic: oneBox(5, '🦆'), eq: '3 + 2 = 5' },
        { say: '3 더하기 2는 5와 같습니다, 라고 읽어요.', pic: bondPic(5, [3, 2], { isJoin: true }), eq: '3 + 2 = 5' },
        { say: '3과 2의 합은 5입니다, 라고도 읽어요. 합은 더해서 나온 수예요.', pic: oneBox(5, '🦆'), eq: '3 + 2 = 5' },
        { say: '두 가지를 한데 모을 때도 더해요.', pic: twoBoxes(4, 2, '🍎', { icon2: '🍌' }), eq: '4 + 2 = 6' },
    ],
    make: [plusExpression, plusStory],
    remember: '더 생기거나 한데 모을 때는 덧셈식을 써요.',
};

// --- 4. 덧셈하기
const add = (r) => {
    const [a, b] = twoParts(r, 4, 9);
    const t = a + b;
    const [big, small] = [Math.max(a, b), Math.min(a, b)];
    return {
        q: '더해 보세요.', eq: `${a} + ${b} = □`, pic: counters(a, b), a: t, why: addWhy(a, b),
        steps: [
            step('더 큰 수는 무엇일까요?', big, '셀 때 뒤에 나오는 수가 더 커요.', `${big}부터 이어 세면 빨라요.`, { choices: [a, b] }),
            step(`${big} 다음부터 ${small}번 이어 세면 몇일까요?`, t, `${big}은 세지 않고 다음 수부터 세어요.`, `${counting(big, small)}. ${t}이에요.`, { tap: countOn(big, small, '🔵', '🟡') }),
        ],
        exp: `${big} 다음부터 ${counting(big, small)}. ${a} + ${b} = ${t}`,
    };
};
const sameSum = (r) => {
    const t = r.int(5, 9);
    const [x, y, z] = r.until(() => r.shuffle(range(t - 1, 1)).slice(0, 3), (list) => list[1] < t - 1 && list[2] < t - 2);
    const list = r.shuffle([[x, t - x], [y, t - y + (t < 9 ? 1 : -1)], [z, t - z - (t < 9 ? 1 : 2)]]);
    const sums = list.map(([p, q]) => p + q);
    const names = list.map(([p, q]) => `${p} + ${q}`);
    const at = sums.indexOf(t);
    return {
        q: `답이 ${t}인 식은 어느 것일까요?`, choices: names, a: names[at],
        why: Object.fromEntries(names.map((name, i) => [name, sums[i] > t ? `${t}보다 커요. 다른 식도 더해 보세요.` : `${t}보다 작아요. 다른 식도 더해 보세요.`])),
        steps: list.map(([p, q], i) => step('더해 보세요.', sums[i], `${p} 다음부터 ${q}번 이어 세어요.`, `${names[i]} = ${sums[i]}`, { eq: `${names[i]} = □`, pic: counters(p, q) })),
        exp: `${names[at]} = ${t}`,
    };
};
const lesson4 = {
    warm: [plusStory],
    explore: {
        say: '노란 구슬 2개와 초록 구슬 5개가 있어요.', q: '자리를 바꾸면 구슬의 수가 달라지나요?',
        tap: { label: '자리 바꾸기', n: 1, pic: (k) => (k ? pic(330, 44, range(7).map((i) => circle(22 + i * 35, 22, 15, i < 5 ? 'b' : 'a'))) : counters(2, 5)) },
        choices: ['그대로예요', '많아져요', '적어져요'], a: '그대로예요', why: { _: '새로 생기거나 없어진 구슬이 있나요? 모두 세어 보세요.' }, exp: '자리만 바뀌고 모두 7개예요.',
    },
    show: [
        { say: '2 더하기 5예요. 2 다음부터 다섯 번 이어 세어요.', pic: twoBoxes(2, 5, '🔵', { icon2: '🟡', tag: '2', label: (i) => 3 + i }), eq: '2 + 5 = 7' },
        { say: '5부터 세면 두 번만 이어 세면 돼요. 여섯, 일곱.', pic: twoBoxes(5, 2, '🟡', { icon2: '🔵', tag: '5', label: (i) => 6 + i }), eq: '5 + 2 = 7' },
        { say: '순서를 바꾸어 더해도 답은 같아요.', pic: counters(2, 5), eq: '2 + 5 = 7   5 + 2 = 7' },
        { say: '그래서 큰 수부터 이어 세면 빨라요.', pic: twoBoxes(6, 3, '🔵', { icon2: '🟡', tag: '6', label: (i) => 7 + i }), eq: '3 + 6 = 9' },
    ],
    make: [add, sameSum],
    types: ['g1-blank-sum:2'],
    remember: '큰 수 다음부터 작은 수만큼 이어 세어요.',
};

// --- 5. 뺄셈 이야기와 식
const MINUS = [
    ['🐦', '마리', (a) => `나무에 새가 ${a}마리 있어요.`, (b) => `${b}마리가 날아갔어요.`, '날아간 새'],
    ['🍪', '개', (a) => `쿠키가 ${a}개 있어요.`, (b) => `${b}개를 먹었어요.`, '먹은 쿠키'],
    ['🚗', '대', (a) => `주차장에 자동차가 ${a}대 있어요.`, (b) => `${b}대가 나갔어요.`, '나간 자동차'],
    ['🎈', '개', (a) => `풍선이 ${a}개 있어요.`, (b) => `${b}개가 터졌어요.`, '터진 풍선'],
];
const takeWhy = (a, b, extra = []) => whys(a - b, [[a, `${a}은 처음에 있던 수예요. ${b}을 빼요.`], [b, `${b}은 빼는 수예요. 남은 수를 찾아요.`], [a + b, '더했어요. 빼면 수가 작아져요.'], [a - b - 1, '하나 더 뺐어요. 뺀 것을 다시 세어 보세요.'], [a - b + 1, '하나 덜 뺐어요. 뺀 것을 다시 세어 보세요.'], ...extra], `${a}개에서 ${b}개를 지우고 남은 것을 세어요.`);
const takeAway = (r) => {
    const [a, b] = r.until(() => [r.int(4, 9), r.int(1, 7)], ([x, y]) => x > y && x !== 2 * y);
    const [icon, unit, first, second, gone] = r.pick(MINUS);
    return {
        q: `${first(a)} ${second(b)} 몇 ${unit} 남았을까요?`, eq: `${a} - ${b} = □`, pic: rows(a, icon), a: a - b, unit, why: takeWhy(a, b),
        steps: [
            step(`${gone}만큼 칠하세요.`, range(b), (key) => (key.split(',').length < b ? `${b}만큼 칠해야 해요. 조금 더 칠해요.` : `${b}만큼만 칠해요. 다시 누르면 지워져요.`), `${b}${unit}를 빼요.`, { input: 'parts', pic: rows(a, icon, { paint: true }) }),
            step(`${withParticle(gone, '을')} 뺐어요. 남은 것은 몇 ${unit}일까요?`, a - b, '점선 동그라미는 세지 않아요.', `${a - b}${unit} 남았어요.`, { unit, pic: rows(a, icon, { gone: b }) }),
        ],
        exp: `${a} - ${b} = ${a - b}. ${a - b}${unit} 남았어요.`,
    };
};
const DIFF = [['사과', '🍎', '바나나', '🍌', '개'], ['강아지', '🐶', '고양이', '🐱', '마리'], ['딸기', '🍓', '쿠키', '🍪', '개']];
const difference = (r) => {
    const [a, b] = r.until(() => [r.int(3, 9), r.int(1, 8)], ([x, y]) => x > y && x !== 2 * y);
    const [nameA, iconA, nameB, iconB, unit] = r.pick(DIFF);
    const right = a - b;
    return {
        q: `${withParticle(nameA, '은')} ${nameB}보다 몇 ${unit} 더 많을까요?`, eq: `${a} - ${b} = □`, pic: pairRows([iconA, a], [iconB, b]), a: right, unit,
        why: whys(right, [[a, `${nameA}의 수예요. 더 많은 만큼만 세어요.`], [b, `${nameB}의 수예요. 더 많은 만큼만 세어요.`], [a + b, '모두 더했어요. 남는 것만 세어요.'], [right - 1, '하나씩 짝지어 보세요. 짝이 없는 것이 더 있어요.'], [right + 1, '하나씩 짝지어 보세요. 짝이 있는 것은 빼요.']], '하나씩 짝지어요. 짝이 없는 것이 몇인지 세어요.'),
        steps: [
            step(`하나씩 이었어요. 짝이 있는 ${withParticle(nameA, '은')} 몇 ${unit}일까요?`, b, '선으로 이어진 윗줄을 세어요.', `${b}${unit}는 짝이 있어요.`, { unit, pic: pairRows([iconA, a], [iconB, b], { tied: b }) }),
            step(`짝이 없는 ${withParticle(nameA, '은')} 몇 ${unit}일까요?`, right, '동그라미 친 것을 세어요.', `${right}${unit} 더 많아요.`, { unit, pic: pairRows([iconA, a], [iconB, b], { tied: b, circled: true }) }),
        ],
        exp: `${a} - ${b} = ${right}. ${right}${unit} 더 많아요.`,
    };
};
const lesson5 = {
    warm: [add],
    explore: {
        say: '풍선이 5개 있어요. 콕콕 눌러 터뜨려요.', q: '풍선은 몇 개 남았나요?',
        tap: { label: '풍선 하나 터뜨리기', n: 2, pic: (k) => rows(5, '🎈', { gone: k }) },
        a: 3, unit: '개', why: { 5: '5는 처음에 있던 수예요. 남은 풍선만 세어요.', 2: '2는 터진 풍선의 수예요. 남은 풍선을 세어요.', _: '점선은 터진 풍선이에요. 남은 것만 세어요.' }, exp: '5개에서 2개가 없어져 3개가 남았어요.',
    },
    show: [
        { say: '풍선 5개 가운데 2개가 터졌어요.', pic: rows(5, '🎈', { gone: 2 }) },
        { say: '없어진 것은 빼기 기호로 나타내요.', pic: rows(5, '🎈', { gone: 2 }), eq: '5 - 2' },
        { say: '3개가 남았어요. 5 빼기 2는 3과 같습니다.', pic: rows(5, '🎈', { gone: 2 }), eq: '5 - 2 = 3' },
        { say: '몇 개 더 많은지 알아볼 때도 빼요. 하나씩 이어요.', pic: pairRows(['🍎', 6], ['🍌', 4], { tied: 4 }) },
        { say: '짝이 없는 사과는 2개예요. 사과가 2개 더 많아요.', pic: pairRows(['🍎', 6], ['🍌', 4], { tied: 4, circled: true }), eq: '6 - 4 = 2' },
        { say: '6과 4의 차는 2입니다, 라고도 읽어요. 차는 빼서 나온 수예요.', pic: pairRows(['🍎', 6], ['🍌', 4], { tied: 4, circled: true }), eq: '6 - 4 = 2' },
    ],
    make: [takeAway, difference],
    types: ['g1-picture-sum:2'],
    remember: '남은 것이나 더 많은 만큼을 알아볼 때 빼요.',
};

// --- 6. 뺄셈하기와 0
const subtract = (r) => {
    const [a, b] = r.until(() => [r.int(4, 9), r.int(1, 7)], ([x, y]) => x > y && x !== 2 * y);
    return {
        q: '빼 보세요.', eq: `${a} - ${b} = □`, pic: counters(a, 0), a: a - b, why: takeWhy(a, b),
        steps: [
            step(`빼는 수만큼 칠하세요.`, range(b), (key) => (key.split(',').length < b ? '빼기 뒤의 수만큼 칠해요. 조금 더 칠해요.' : '빼기 뒤의 수만큼만 칠해요. 다시 누르면 지워져요.'), `${b}개를 빼요.`, { input: 'parts', eq: `${a} - ${b} = □`, pic: counters(a, 0, { paint: true }) }),
            step('빼는 것을 선으로 지웠어요. 몇 개가 남나요?', a - b, '선이 없는 것만 세어요.', `${a - b}개가 남아요.`, { unit: '개', eq: `${a} - ${b} = □`, pic: counters(a, 0, { crossed: b }) }),
        ],
        exp: `${a}개에서 ${b}개를 빼면 ${a - b}개예요. ${a} - ${b} = ${a - b}`,
    };
};
const withZero = (r) => {
    const n = r.int(2, 9);
    const icon = r.pick(FOODS);
    const [eq, a, word, wrong] = r.pick([
        [`${n} + 0 = □`, n, '아무것도 더하지 않았어요', '0은 하나도 없다는 뜻이에요. 더해도 그대로예요.'],
        [`0 + ${n} = □`, n, `빈 상자에 ${n}개를 넣었어요`, `하나도 없는데 ${n}개가 생겼어요.`],
        [`${n} - 0 = □`, n, '아무것도 빼지 않았어요', '0개를 빼면 없어지는 것이 없어요.'],
        [`${n} - ${n} = □`, 0, '모두 뺐어요', '있던 것을 모두 뺐어요. 남은 것이 있나요?'],
    ]);
    const isAll = a === 0;
    const isNew = eq.startsWith('0');
    return {
        q: '답은 얼마일까요?', eq, a, why: whys(a, [[0, `${word}. 정말 하나도 없나요?`], [n, wrong], ...(isAll ? [] : [n + 1, n - 1].map((v) => [v, '0은 1과 달라요. 하나도 없다는 뜻이에요.'])), [n * 2, '두 번 더했어요. 기호를 다시 보세요.'], [n * 10, '0을 뒤에 붙이지 않아요. 0은 하나도 없는 거예요.']], wrong),
        steps: [
            step(isNew ? '0개는 몇 개가 있다는 뜻일까요?' : isAll ? `${n}개에서 ${n}개를 빼면 어떻게 될까요?` : '0개를 더하거나 빼면 수가 달라질까요?', isNew ? '하나도 없어요' : isAll ? '하나도 없어요' : '그대로예요', isNew ? '쿠키가 하나도 없을 때 0이라고 썼어요.' : wrong, isNew ? '0개는 하나도 없다는 뜻이에요.' : `${word}.`, { choices: isNew || isAll ? ['하나도 없어요', '1개 있어요'] : ['그대로예요', '달라져요'] }),
            step(isAll ? '모두 뺐어요. 몇 개가 남았나요?' : isNew ? '빈 상자에 넣었어요. 몇 개일까요?' : '그대로예요. 몇 개일까요?', a, isAll ? '하나도 없을 때 쓰는 수예요.' : '그림을 세어 보세요.', `${a}개예요.`, { unit: '개', pic: rows(n, icon, { gone: isAll ? n : 0 }) }),
        ],
        exp: `${word}. ${eq.replace('□', a)}`,
    };
};
const lesson6 = {
    warm: [takeAway],
    explore: {
        say: '구슬이 4개 있어요. 빈 주머니를 열어 봐요.', q: '이제 구슬은 모두 몇 개일까요?',
        tap: { label: '빈 주머니 열기', n: 1, pic: (k) => pic(320, 76, [...range(4).map((i) => text(34 + i * 40, 38, '🔵', { size: 30 })), text(240, 38, k ? '👐' : '👝', { size: 44 })]) },
        a: 4, unit: '개', why: { 0: '0은 주머니 속 구슬의 수예요. 모두 세어 보세요.', 5: '주머니에서는 아무것도 나오지 않았어요.', _: '파란 구슬만 세어 보세요.' }, exp: '0개를 더하면 그대로 4개예요.',
    },
    show: [
        { say: '0을 더하면 그대로예요. 더한 것이 하나도 없어요.', pic: twoBoxes(4, 0, '🍪'), eq: '4 + 0 = 4' },
        { say: '0을 빼도 그대로예요. 뺀 것이 하나도 없어요.', pic: rows(4, '🍪'), eq: '4 - 0 = 4' },
        { say: '있는 것을 모두 빼면 0이에요.', pic: rows(4, '🍪', { gone: 4 }), eq: '4 - 4 = 0' },
        { say: '7 빼기 3은 3개를 지우고 남은 것을 세어요.', pic: counters(7, 0, { crossed: 3 }), eq: '7 - 3 = 4' },
        { say: '거꾸로 세어도 돼요. 7에서 세 칸 가요. 6, 5, 4.', pic: numRow(range(10), { mark: (v) => v >= 4 && v <= 7 }), eq: '7 - 3 = 4' },
    ],
    make: [subtract, withZero],
    types: ['g1-picture-sum:3', 'g1-blank-sum:3'],
    remember: '0을 더하거나 빼면 그대로, 모두 빼면 0이에요.',
};

export { subtract };
export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6];
