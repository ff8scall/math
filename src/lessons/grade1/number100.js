import { boxes, card, mixChoices, pic, range, rect, text, withParticle } from '../kit.js';
import { blockPic, blocks, crates, native, onesOf, sino, tensOf, twoBlocks } from './pics2.js';

const josa = withParticle;

// --- 1. 몇십
const countTens = (r) => {
    const t = r.int(5, 9);
    const n = t * 10;
    const [name, fill] = r.pick([['달걀', 'a'], ['구슬', 'b'], ['초콜릿', 'c'], ['떡', 'white']]);
    return {
        q: `${josa(name, '이')} 모두 몇 개일까요?`, pic: crates(t, { fill }), a: n, unit: '개',
        why: {
            [n - 10]: '한 상자를 빠뜨렸어요. 상자를 하나씩 짚어 보세요.',
            [n + 10]: '한 상자를 더 세었어요. 상자를 하나씩 짚어 보세요.',
            [t + 10]: '상자마다 10개씩 들어 있어요. 10, 20, 30으로 세어 보세요.',
            [t]: `${t}은 상자의 수예요. 한 상자에 10개씩 있어요.`,
            _: '10, 20, 30. 상자를 짚으며 10씩 세어 보세요.',
        },
        steps: [
            { q: '한 상자에 몇 개가 있을까요?', pic: crates(1, { fill }), a: 10, unit: '개', why: { 5: '한 줄만 세었어요. 두 줄을 모두 세어 보세요.', _: '하나씩 짚으며 세어 보세요.' }, exp: '5개씩 두 줄이라 10개예요.' },
            { q: '상자는 몇 개일까요?', a: t, unit: '개', why: { [n]: '상자의 수만 세어요.', _: '상자를 하나씩 짚으며 세어 보세요.' }, exp: `10개씩 ${t}상자예요.` },
            { q: `${t - 1}상자는 ${n - 10}개예요. 한 상자를 더하면 몇 개일까요?`, a: n, unit: '개', why: { [n - 9]: '한 상자는 1개가 아니라 10개예요.', _: `${n - 10} 다음에 10을 더 세어 보세요.` }, exp: `10개씩 ${t}상자는 ${n}개예요.` },
        ],
        exp: `10개씩 ${t}상자는 ${n}개예요.`,
    };
};
const TENS = [50, 60, 70, 80, 90];
const ladder = (words, hidden) => pic(330, 72, TENS.flatMap((n, i) => [
    rect(6 + i * 64, 4, 60, 64, words[i] === hidden ? 'mark' : 'white'),
    text(36 + i * 64, 22, n, { size: 18, bold: true }), text(36 + i * 64, 50, words[i] === hidden ? '?' : words[i], { size: 17, bold: words[i] === hidden }),
]));
const readTens = (r) => {
    const say = r.bool() ? sino : native;
    const words = TENS.map((n) => say(n)[0]);
    const n = r.pick(TENS);
    const word = say(n)[0];
    const others = r.shuffle(TENS.filter((v) => v !== n)).slice(0, 2);
    const choices = r.shuffle([n, ...others]).map((v) => say(v)[0]);
    const why = Object.fromEntries(others.map((v) => [say(v)[0], `${josa(say(v)[0], '은')} ${v}이에요. 10개씩 ${tensOf(v)}묶음이에요.`]));
    return {
        q: `${n}은 어떻게 읽을까요?`, pic: blockPic(n), choices, a: word, why,
        steps: [
            { q: `${n}은 10개씩 몇 묶음일까요?`, a: tensOf(n), unit: '묶음', why: { [n]: '긴 막대의 수를 세어요.', _: '긴 막대를 하나씩 세어 보세요.' }, exp: `10개씩 ${tensOf(n)}묶음이에요.` },
            { q: '? 자리에 알맞은 말은 무엇일까요?', pic: ladder(words, word), choices, a: word, why: { _: '왼쪽부터 차례대로 소리 내어 읽어 보세요.' }, exp: `${words.join(', ')}의 차례예요.` },
        ],
        exp: `${n}은 ${sino(n)[0]} 또는 ${josa(native(n)[0], '이라고')} 읽어요.`,
    };
};
const lesson1 = {
    warm: [{ q: '모두 몇 개일까요?', pic: blockPic(34), a: 34, unit: '개', why: { 43: '긴 막대가 10개씩 묶음이에요. 긴 막대부터 세어요.', 7: '긴 막대 하나는 10개예요.', _: '긴 막대는 10, 20, 30으로 세어요.' }, exp: '10개씩 3묶음과 낱개 4개는 34예요.' }],
    explore: {
        say: '달걀을 상자에 10개씩 담아요.', q: '달걀은 모두 몇 개일까요?', tap: { label: '한 상자 더 놓기', n: 6, pic: (k) => crates(k, { all: 6 }) }, a: 60, unit: '개',
        why: { 6: '6은 상자의 수예요. 상자마다 10개씩 있어요.', 16: '상자마다 10개씩 있어요. 10씩 세어 보세요.', _: '10, 20, 30. 상자를 짚으며 세어 보세요.' }, exp: '10개씩 6상자는 60개예요.',
    },
    show: [
        { say: '10개씩 6상자는 60이에요.', pic: crates(6), eq: '60' },
        { say: '긴 막대 하나는 10개예요. 60은 육십, 예순.', pic: blockPic(60), eq: '60   육십   예순' },
        { say: '10개씩 7묶음은 70이에요. 칠십, 일흔.', pic: blockPic(70), eq: '70   칠십   일흔' },
        { say: '10개씩 8묶음은 80이에요. 팔십, 여든.', pic: blockPic(80), eq: '80   팔십   여든' },
        { say: '10개씩 9묶음은 90이에요. 구십, 아흔.', pic: blockPic(90), eq: '90   구십   아흔' },
    ],
    make: [countTens, readTens],
    remember: '10개씩 6묶음은 60, 7묶음은 70이에요.',
};

// --- 2. 99까지의 수
const pickBoth = (r) => r.until(() => r.int(51, 99), (n) => onesOf(n) > 0 && onesOf(n) !== tensOf(n));
const countBoth = (r) => {
    const n = pickBoth(r);
    const [t, o] = [tensOf(n), onesOf(n)];
    return {
        q: '모두 몇 개일까요?', pic: blockPic(n), a: n, unit: '개',
        why: {
            [n - 1]: '낱개를 다시 세어 보세요. 하나를 빠뜨렸어요.', [n + 1]: '낱개를 다시 세어 보세요. 하나를 더 세었어요.',
            [n - 10]: '긴 막대를 다시 세어 보세요.', [n + 10]: '긴 막대를 다시 세어 보세요.',
            [t + o]: '긴 막대 하나는 1개가 아니라 10개예요.',
            [`${t}0${o}`]: `${t}0과 ${o}을 붙여 쓰지 않아요. 두 자리로 써요.`,
            [o * 10 + t]: '순서가 바뀌었어요. 긴 막대의 수를 앞에 써요.',
            _: '긴 막대는 10씩, 작은 것은 1씩 세어 보세요.',
        },
        steps: [
            { q: '10개씩 묶음은 몇 개일까요?', a: t, unit: '개', why: { [o]: '작은 것은 낱개예요. 긴 막대를 세어요.', _: '긴 막대를 하나씩 세어 보세요.' }, exp: `묶음 ${t}개는 ${t * 10}이에요.` },
            { q: '낱개는 몇 개일까요?', a: o, unit: '개', why: { [t]: '긴 막대는 묶음이에요. 작은 것을 세어요.', _: '작은 네모를 하나씩 세어 보세요.' }, exp: `낱개는 ${o}개예요.` },
            { q: '묶음과 낱개를 모으면 얼마일까요?', eq: `${t * 10} + ${o} = □`, a: n, why: { [`${t}0${o}`]: '그대로 붙여 쓰지 않아요. 0의 자리에 낱개의 수를 써요.', _: `${t * 10} 다음부터 ${o}만큼 더 세어 보세요.` }, exp: `${t * 10}과 ${o}은 ${n}이에요.` },
        ],
        exp: `10개씩 ${t}묶음과 낱개 ${o}개는 ${n}이에요.`,
    };
};
const writeWord = (r) => {
    const n = pickBoth(r);
    const [t, o] = [tensOf(n), onesOf(n)];
    const [front, back] = r.bool() ? sino(n) : native(n);
    return {
        q: '수로 써 보세요.', eq: `${front}${back}`, a: n,
        why: {
            [`${t}0${o}`]: `${josa(front, '과')} ${josa(back, '을')} 따로 쓰지 않아요. 두 자리로 써요.`,
            [o * 10 + t]: '순서가 바뀌었어요. 앞에 읽은 말이 묶음이에요.',
            [t * 10]: `뒤에 읽은 ${back}도 써야 해요.`,
            _: `먼저 ${josa(front, '이')} 얼마인지 생각해 보세요.`,
        },
        steps: [
            { q: `${josa(front, '은')} 얼마일까요?`, choices: mixChoices(r, t * 10, r.shuffle(TENS), 3), a: t * 10, why: { _: '쉰, 예순, 일흔, 여든, 아흔. 오십, 육십, 칠십, 팔십, 구십.' }, exp: `${josa(front, '은')} ${t * 10}이에요.` },
            { q: `${josa(back, '은')} 얼마일까요?`, a: o, why: { _: '하나부터 손가락으로 세어 보세요.' }, exp: `${josa(back, '은')} ${o}이에요.` },
            { q: '둘을 모으면 얼마일까요?', eq: `${t * 10} + ${o} = □`, pic: blockPic(n), a: n, why: { [`${t}0${o}`]: '0의 자리에 낱개의 수를 써요.', _: '긴 막대와 낱개를 세어 보세요.' }, exp: `${t * 10}과 ${o}은 ${n}이에요.` },
        ],
        exp: `${front}${josa(back, '은')} ${n}이에요.`,
    };
};
const lesson2 = {
    warm: [countTens],
    explore: {
        say: '10개씩 7묶음이 있어요. 낱개를 더 놓아요.', q: '모두 몇 개가 되었나요?', tap: { label: '낱개 1개 놓기', n: 4, pic: (k) => blockPic(70 + k, { extra: k }) }, a: 74, unit: '개',
        why: { 47: '긴 막대의 수를 앞에 써요.', 11: '긴 막대 하나는 10개예요.', 704: '70과 4를 모으면 두 자리 수예요.', _: '70 다음부터 71, 72로 세어 보세요.' }, exp: '70에 4개를 더 놓아 74예요.',
    },
    show: [
        { say: '10개씩 7묶음은 70이에요.', pic: blockPic(70), eq: '70' },
        { say: '낱개 4개를 더하면 74예요.', pic: blockPic(74, { extra: 4 }), eq: '70 + 4 = 74' },
        { say: '앞의 수는 묶음, 뒤의 수는 낱개예요.', pic: blockPic(74), eq: '7묶음   낱개 4   →   74' },
        { say: '74는 칠십사 또는 일흔넷이라고 읽어요.', pic: blockPic(74), eq: '74   칠십사   일흔넷' },
        { say: '47은 달라요. 묶음이 4개, 낱개가 7개예요.', pic: twoBlocks(74, 47, { names: ['74', '47'] }) },
    ],
    make: [countBoth, writeWord],
    types: ['g1-bundles-100:3'],
    remember: '묶음의 수를 앞에, 낱개의 수를 뒤에 써요.',
};

// --- 3. 수의 순서와 100
const line5 = (from, hidden) => pic(330, 54, boxes(9, 6, range(5, from).map((v) => (v === hidden ? '?' : v)), { w: 54, gap: 10, size: 19 }));
const orderGap = (r) => {
    // Half of them go over a ten
    const a = r.bool() ? r.int(6, 10) * 10 : r.int(53, 99);
    const from = Math.min(96, a - r.int(1, 3));
    return {
        q: '? 자리에 알맞은 수는 무엇일까요?', pic: line5(from, a), a,
        why: {
            [a - 10]: '묶음의 수를 다시 보세요. 앞의 수와 견주어 보세요.', [a + 10]: '묶음의 수를 다시 보세요. 앞의 수와 견주어 보세요.',
            [a + 1]: '하나를 건너뛰었어요. 앞의 수 바로 다음이에요.', [a - 1]: '바로 앞에 있는 수예요. 그다음 수를 찾아요.',
            _: '왼쪽부터 소리 내어 차례대로 세어 보세요.',
        },
        steps: [
            { q: '? 바로 앞의 수는 무엇일까요?', a: a - 1, why: { [a + 1]: '오른쪽은 뒤의 수예요. 왼쪽을 보세요.', _: '? 왼쪽에 있는 수를 읽어 보세요.' }, exp: `바로 앞의 수는 ${a - 1}이에요.` },
            { q: `${a - 1}에 낱개 하나를 더 놓으면 얼마일까요?`, pic: blockPic(a - 1), a, why: { [a - 1]: '여기에 하나를 더 놓아야 해요.', _: '낱개가 10개가 되면 묶음이 하나 늘어나요.' }, exp: onesOf(a) ? `${a - 1} 다음 수는 ${a}이에요.` : `낱개 10개가 묶음 하나가 되어 ${a}이에요.` },
        ],
        exp: `${a - 1}보다 1만큼 더 큰 수는 ${a}이에요.`,
    };
};
const oneMore = (r) => {
    const isMore = r.bool();
    const n = r.until(() => (r.bool() ? r.int(6, 9) * 10 + (isMore ? 9 : 0) : r.int(52, 98)), (v) => v < 100);
    const a = isMore ? n + 1 : n - 1;
    const from = Math.min(96, n - 2);
    return {
        q: `${n}보다 1만큼 더 ${isMore ? '큰' : '작은'} 수는 무엇일까요?`, a,
        why: {
            [isMore ? n + 10 : n - 10]: '10만큼 바뀌었어요. 하나만 바꿔 보세요.',
            [n]: `${n}은 그대로예요. 바로 옆의 수를 찾아요.`,
            [isMore ? n - 1 : n + 1]: isMore ? '더 작은 수예요. 바로 다음 수를 찾아요.' : '더 큰 수예요. 바로 앞의 수를 찾아요.',
            _: `${Math.max(50, n - 3)}부터 차례대로 세어 보세요.`,
        },
        steps: [
            { q: `1만큼 더 ${isMore ? '큰' : '작은'} 수는 어느 쪽에 있을까요?`, pic: pic(330, 54, boxes(71, 6, ['', n, ''], { w: 56, size: 19 })), choices: ['왼쪽', '오른쪽'], a: isMore ? '오른쪽' : '왼쪽', why: { _: '수는 오른쪽으로 갈수록 커져요.' }, exp: `더 ${isMore ? '큰 수는 오른쪽' : '작은 수는 왼쪽'}에 있어요.` },
            { q: '? 자리의 수는 무엇일까요?', pic: line5(from, a), a, why: { _: '왼쪽부터 차례대로 세어 보세요.' }, exp: `${isMore ? `${n} 다음 수는` : `${n} 바로 앞의 수는`} ${a}이에요.` },
        ],
        exp: `${n}보다 1만큼 더 ${isMore ? '큰' : '작은'} 수는 ${a}이에요.`,
    };
};
// 99, then one more, then the ten ones tied into a bar
const toHundred = (k) => {
    if (k === 2) return blockPic(100);
    const w = blocks(0, 0, 99).w;
    const all = blocks((300 - w) / 2, 90, 99);
    const [x, y] = all.ones[8];
    return pic(300, 96, [...all.items, ...(k ? [rect(x, y - 14.4, 9.6, 9.6, 'b'), rect(all.ones[0][0] - 5, y - 19, 34, 78, 'none', 'help')] : [])]);
};
const lesson3 = {
    warm: [countBoth],
    explore: {
        say: '99에 낱개 하나를 더 놓아 보세요.', q: '긴 막대가 몇 개가 되었나요?', tap: { label: '하나 더 놓고 묶기', n: 2, pic: toHundred }, a: 10, unit: '개',
        why: { 9: '새로 생긴 막대도 세어 보세요.', 100: '긴 막대의 수만 세어요.', _: '긴 막대를 하나씩 짚으며 세어 보세요.' }, exp: '낱개 10개가 새 막대 하나가 되었어요.',
    },
    show: [
        { say: '수를 차례대로 세면 1씩 커져요.', pic: line5(73, 0), eq: '73 → 74 → 75' },
        { say: '75보다 1만큼 더 작은 수는 바로 앞의 74예요.', pic: line5(73, 0), eq: '74 ← 75' },
        { say: '79 다음은 80이에요. 묶음이 하나 늘어나요.', pic: line5(77, 0), eq: '79 → 80' },
        { say: '99 다음 수는 100이에요.', pic: line5(96, 0), eq: '99 → 100' },
        { say: '100은 백이라고 읽어요. 10개씩 10묶음이에요.', pic: blockPic(100), eq: '100   백' },
        { say: '99보다 1만큼 더 큰 수가 100이에요.', pic: twoBlocks(99, 100, { names: ['99', '100'], u: 7.4 }) },
    ],
    make: [orderGap, oneMore],
    types: ['g1-chart-100:1'],
    remember: '99보다 1만큼 더 큰 수는 100이에요.',
};

// --- 4. 크기 비교
const comparePair = (r) => r.until(() => {
    const a = r.int(51, 99);
    return r.bool() ? [a, tensOf(a) * 10 + r.int(0, 9)] : [a, r.int(51, 99)];
}, ([a, b]) => a !== b && Math.abs(a - b) < 40 && (tensOf(a) === tensOf(b) || (a > b) !== (onesOf(a) > onesOf(b))));
const compareSign = (r) => {
    const [a, b] = comparePair(r);
    const big = Math.max(a, b);
    const isSame = tensOf(a) === tensOf(b);
    const right = a > b ? '>' : '<';
    return {
        q: '○ 안에 알맞은 것은 무엇일까요?', eq: `${a} ○ ${b}`, pic: twoBlocks(a, b, { names: [a, b] }), choices: ['>', '<'], a: right,
        why: { _: isSame ? '묶음의 수가 같아요. 낱개가 더 많은 쪽으로 벌어져요.' : '긴 막대가 더 많은 쪽이 커요. 큰 쪽으로 벌어져요.' },
        steps: [
            { q: '긴 막대는 어느 쪽이 더 많을까요?', choices: [a, b, '같아요'], a: isSame ? '같아요' : big, why: { _: '긴 막대를 하나씩 세어 견주어 보세요.' }, exp: isSame ? `둘 다 ${tensOf(a)}개로 같아요.` : `${big}은 긴 막대가 ${tensOf(big)}개라서 더 많아요.` },
            { q: isSame ? '낱개가 더 많은 수는 무엇일까요?' : '그럼 더 큰 수는 무엇일까요?', choices: [a, b], a: big, why: { _: isSame ? '작은 네모를 세어 보세요.' : '낱개보다 긴 막대가 먼저예요.' }, exp: `${big}이 더 커요. ${big} 쪽으로 벌어져요.` },
        ],
        exp: `${big}이 더 커서 ${a} ${right} ${b}이에요.`,
    };
};
const biggest = (r) => {
    const list = r.until(() => { const [a, b] = comparePair(r); return r.shuffle([a, b, r.int(51, 99)]); }, (n) => new Set(n).size === 3);
    const big = Math.max(...list);
    const tens = tensOf(big);
    const top = list.filter((n) => tensOf(n) === tens);
    const kinds = [...new Set(list.map(tensOf))];
    return {
        q: '가장 큰 수는 무엇일까요?', choices: list, a: big,
        why: (said) => (tensOf(Number(said)) === tens ? '묶음의 수는 같아요. 낱개의 수를 견주어 보세요.' : '앞의 수가 더 큰 것이 있어요. 묶음의 수부터 보세요.'),
        steps: [
            kinds.length > 1
                ? { q: '묶음의 수만 보세요. 무엇이 가장 클까요?', eq: list.join('   '), choices: kinds, a: tens, why: { _: '앞의 수는 묶음의 수예요. 더 큰 것을 찾아요.' }, exp: `묶음이 ${tens}개인 수가 커요.` }
                : { q: '세 수는 묶음이 몇 개일까요?', eq: list.join('   '), a: tens, unit: '개', why: { _: '앞의 수를 보세요.' }, exp: `모두 ${tens}개로 같아요.` },
            top.length > 1
                ? { q: `묶음이 ${tens}개인 수 중에서 낱개가 가장 많은 것은 무엇일까요?`, choices: top, a: big, why: { _: '뒤의 수를 견주어 보세요.' }, exp: `${big}이 가장 커요.` }
                : { q: `묶음이 ${tens}개인 수는 무엇일까요?`, choices: list, a: big, why: { _: `앞의 수가 ${tens}인 것을 찾아요.` }, exp: `${big}이 가장 커요.` },
        ],
        exp: `묶음의 수부터 견주면 ${big}이 가장 커요.`,
    };
};
const pile = (label, n) => card(label, 170, 92, blocks((170 - blocks(0, 0, n).w) / 2, 88, n).items);
const lesson4 = {
    warm: [orderGap],
    explore: {
        say: '가와 나 중에서 더 많은 쪽을 골라 보세요.', q: '어느 쪽이 더 많을까요?', choices: [pile('가', 72), pile('나', 68)], a: '가',
        why: { 나: '낱개는 많지만 긴 막대가 더 적어요. 긴 막대는 10개예요.' }, exp: '가는 긴 막대가 7개라서 더 많아요.',
    },
    show: [
        { say: '긴 막대부터 견주어요. 7개가 6개보다 많아요.', pic: twoBlocks(72, 68, { names: ['72', '68'] }) },
        { say: '그래서 72는 68보다 커요.', pic: twoBlocks(72, 68, { sign: '>', names: ['72', '68'] }), eq: '72 > 68' },
        { say: '68은 72보다 작아요. 벌어진 쪽에 큰 수가 있어요.', eq: '68 < 72' },
        { say: '긴 막대가 같으면 낱개를 견주어요.', pic: twoBlocks(75, 78, { names: ['75', '78'] }) },
        { say: '낱개 8개가 5개보다 많아요. 78이 더 커요.', pic: twoBlocks(75, 78, { sign: '<', names: ['75', '78'] }), eq: '75 < 78' },
    ],
    make: [compareSign, biggest],
    types: ['g1-compare-100:1', 'g1-compare-100:2'],
    remember: '묶음의 수부터 견주고, 같으면 낱개를 견주어요.',
};

// --- 5. 짝수와 홀수
const pairsPic = (n, icon, made = 0) => {
    const cols = Math.ceil(n / 2);
    const left = (330 - cols * 32) / 2;
    return pic(330, 80, [
        range(made).map((i) => rect(left + i * 32 + 2, 5, 28, 70, 'soft', 'thin')),
        range(n).map((i) => text(left + 16 + Math.floor(i / 2) * 32, 24 + (i % 2) * 32, icon, { size: 23 })),
    ]);
};
const LIKE = [['쿠키', '🍪'], ['딸기', '🍓'], ['사탕', '🍬'], ['공', '⚽'], ['귤', '🍊']];
const KINDS = ['짝수', '홀수'];
const kindOf = (n) => KINDS[n % 2];
const evenOrOdd = (r) => {
    const [name, icon] = r.pick(LIKE);
    const n = r.int(3, 20);
    const rest = n % 2;
    return {
        q: `${josa(name, '이')} ${n}개 있어요. ${n}은 짝수일까요, 홀수일까요?`, pic: pairsPic(n, icon), choices: KINDS, a: kindOf(n),
        why: { _: '위아래로 둘씩 짝을 지어 보세요. 하나가 남나요?' },
        steps: [
            { q: '둘씩 묶었어요. 남은 것은 몇 개일까요?', pic: pairsPic(n, icon, Math.floor(n / 2)), a: rest, unit: '개', why: { [Math.floor(n / 2)]: '묶음의 수예요. 묶이지 않은 것을 세어요.', _: '묶이지 않은 것이 있는지 보세요. 없으면 0이에요.' }, exp: rest ? '하나가 남아요.' : '남는 것이 없어요.' },
            { q: rest ? '하나가 남는 수를 무엇이라고 할까요?' : '남는 것이 없는 수를 무엇이라고 할까요?', pic: pairsPic(n, icon, Math.floor(n / 2)), choices: KINDS, a: kindOf(n), why: { _: '모두 짝이 있으면 짝수예요.' }, exp: `${n}은 ${kindOf(n)}예요.` },
        ],
        exp: rest ? `둘씩 짝을 지으면 하나가 남아서 ${n}은 홀수예요.` : `둘씩 짝을 지으면 남지 않아서 ${n}은 짝수예요.`,
    };
};
const pickKind = (r) => {
    const want = r.int(0, 1);
    const word = KINDS[want];
    const evens = r.shuffle(range(10, 1).map((i) => i * 2)).slice(0, 2);
    const odds = r.shuffle(range(10).map((i) => i * 2 + 1)).slice(0, 2);
    const pairs = [0, 1].map((i) => r.shuffle([evens[i], odds[i]]));
    const right = want ? odds : evens;
    const list = r.shuffle([...evens, ...odds]);
    const ask = (i, exp) => ({ q: `둘 중에서 ${josa(word, '은')} 무엇일까요?`, choices: pairs[i], a: right[i], pic: pic(330, 90, pairs[i].flatMap((n, k) => [
        text(82 + k * 166, 12, n, { size: 17, bold: true }),
        ...range(n).map((j) => rect(82 + k * 166 - Math.ceil(n / 2) * 7.5 + Math.floor(j / 2) * 15 + 1.5, 32 + (j % 2) * 18, 12, 12, 'a')),
    ])), why: { _: '둘씩 짝을 지어 보세요. 하나가 남으면 홀수예요.' }, exp });
    return {
        q: `${josa(word, '을')} 모두 고르세요.`, input: 'pick', choices: list, a: list.filter((n) => right.includes(n)),
        why: (said) => {
            const bad = said.split(',').map(Number).find((n) => list.includes(n) && !right.includes(n));
            return bad === undefined ? `${josa(word, '이')} 더 있어요. 남은 수도 살펴보세요.` : `${bad}을 다시 보세요. 둘씩 짝을 지으면 ${bad % 2 ? '하나가 남아요' : '남지 않아요'}.`;
        },
        steps: [ask(0, `${right[0]}은 ${word}예요.`), ask(1, `${josa(word, '은')} ${right[0]}과 ${right[1]}이에요.`)],
        exp: want ? `${right.join('과 ')}은 둘씩 짝을 지으면 하나가 남아요.` : `${right.join('과 ')}은 둘씩 짝을 지으면 남지 않아요.`,
    };
};
const oneTo = (n, isOn) => pic(330, 84, range(n, 1).flatMap((v) => {
    const [x, y] = [15 + ((v - 1) % 10) * 30, 8 + Math.floor((v - 1) / 10) * 34];
    return [rect(x, y, 30, 34, isOn(v) ? 'a' : 'white'), text(x + 15, y + 18, v, { size: 16, bold: isOn(v) })];
}));
const lesson5 = {
    warm: [compareSign],
    explore: {
        say: '친구 7명이 둘씩 손을 잡아요.', q: '짝이 없는 친구는 몇 명일까요?', tap: { label: '둘씩 짝짓기', n: 3, pic: (k) => pairsPic(7, '🧒', k) }, a: 1, unit: '명',
        why: { 3: '3은 짝을 지은 묶음의 수예요. 혼자 있는 친구를 세어요.', 7: '7명은 모두의 수예요.', 0: '오른쪽 끝을 보세요. 혼자 있는 친구가 있어요.', _: '묶이지 않은 친구를 세어 보세요.' }, exp: '한 명이 남았어요.',
    },
    show: [
        { say: '6개를 둘씩 묶어요. 남는 것이 없어요.', pic: pairsPic(6, '🍪', 3) },
        { say: '둘씩 짝이 딱 맞는 수를 짝수라고 해요.', pic: pairsPic(6, '🍪', 3), eq: '6은 짝수' },
        { say: '7개를 둘씩 묶으면 하나가 남아요. 홀수예요.', pic: pairsPic(7, '🍪', 3), eq: '7은 홀수' },
        { say: '2, 4, 6, 8, 10은 짝수예요. 하나씩 건너뛰며 나와요.', pic: oneTo(20, (v) => v % 2 === 0), eq: '2, 4, 6, 8, 10은 짝수' },
        { say: '14는 10과 4예요. 10은 짝이 딱 맞으니 4만 보면 돼요.', pic: pairsPic(14, '🍪', 7), eq: '14는 짝수' },
    ],
    make: [evenOrOdd, pickKind],
    types: ['g1-even-odd:2'],
    remember: '둘씩 짝이 딱 맞으면 짝수, 하나가 남으면 홀수예요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
