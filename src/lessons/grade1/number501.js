import { mixChoices, numberTable, pic, range, rect, tenBlocks, text, withParticle } from '../kit.js';
import { KO, SINO, bondPic, isClosed, numRow, pairName, platesOf, step, tenRows, whys } from './pics1.js';
import { subtract } from './arithmetic1.js';

const ICONS = ['🍓', '🍬', '🍪', '🔵', '🍎'];
const TENS = ['', '열', '스물', '서른', '마흔', '쉰'];
const native = (n) => (n % 10 ? `${TENS[Math.floor(n / 10)]}${KO[n % 10]}` : TENS[n / 10]);
const sino = (n) => `${n < 20 ? '' : SINO[Math.floor(n / 10)]}십${n % 10 ? SINO[n % 10] : ''}`;
const quoted = (word, particle) => `"${word}"${withParticle(word, particle).slice(word.length)}`;
const both = (n) => `${n}   ${sino(n)}   ${native(n)}`;
const objectOf = (n) => (isClosed(n) ? '을' : '를');
const blocks = (tens, ones) => pic(320, 100, tenBlocks(14, 92, [tens, ones], 8).items);
const swap = (n) => Number([...String(n)].reverse().join(''));

// --- 1. 10과 십몇
const teen = (r) => {
    const n = r.int(11, 19);
    const ones = n - 10;
    const icon = r.pick(ICONS);
    return {
        q: '모두 몇 개일까요?', pic: tenRows(n, icon), a: n, unit: '개',
        why: whys(n, [[ones, '아랫줄만 세었어요. 윗줄 10개도 있어요.'], [10, '윗줄만 세었어요. 아랫줄도 이어 세어요.'], [Number(`10${ones}`), '10과 낱개를 그대로 이어 쓰지 않아요. 1 뒤에 낱개의 수를 써요.'], [swap(n), '자리가 바뀌었어요. 10개 묶음의 수 1을 앞에 써요.'], [n - 1, '하나를 빠뜨렸어요. 윗줄은 10개예요.'], [n + 1, '하나를 두 번 세었어요. 윗줄은 10개예요.']], '윗줄은 10개예요. 열 다음부터 이어 세어요.'),
        steps: [
            step('10개씩 묶었어요. 몇 묶음일까요?', 1, '색칠한 줄이 한 묶음이에요.', '10개씩 1묶음이에요. 앞에 1을 써요.', { unit: '묶음', pic: tenRows(n, icon, { tied: 1 }) }),
            step('묶고 남은 낱개는 몇 개일까요?', ones, '아랫줄만 세어요.', `낱개는 ${ones}개예요. 1 뒤에 ${ones}을 써요.`, { unit: '개', pic: tenRows(n, icon, { tied: 1 }) }),
        ],
        exp: `10개씩 1묶음과 낱개 ${ones}개는 ${n}개예요.`,
    };
};
const readTeen = (r) => {
    const n = r.int(11, 19);
    const ones = n - 10;
    const isNative = r.bool();
    const word = isNative ? native(n) : sino(n);
    const list = mixChoices(r, n, [Number(`10${ones}`), n === 11 ? 12 : swap(n), ones], 4);
    return {
        q: `${quoted(word, '을')} 수로 쓰면 어느 것일까요?`, choices: list, a: n,
        why: { [Number(`10${ones}`)]: '들리는 대로 이어 쓰면 안 돼요. 10개 묶음은 1로 써요.', [swap(n)]: '자리가 바뀌었어요. 10개 묶음의 수를 앞에 써요.', [ones]: '낱개만 썼어요. 10개 묶음도 있어요.', _: '낱개가 몇인지 다시 읽어 보세요.' },
        steps: [
            step(`"${isNative ? '열' : '십'}"은 몇일까요?`, 10, '10개가 한 묶음이에요.', '10이에요. 10개씩 1묶음이에요.', { choices: [1, 10, 100] }),
            step(`${quoted(isNative ? KO[ones] : SINO[ones], '은')} 몇일까요?`, ones, isNative ? '하나, 둘, 셋. 손가락으로 세어 보세요.' : '일, 이, 삼. 손가락으로 세어 보세요.', `낱개가 ${ones}개예요. 1 뒤에 ${ones}을 써요.`),
        ],
        exp: `10개씩 1묶음과 낱개 ${ones}개. ${n}이에요.`,
    };
};
const frame = (n) => pic(240, 100, [...range(10).map((i) => rect(10 + (i % 5) * 44, 6 + Math.floor(i / 5) * 44, 44, 44, 'white')), ...range(n).map((i) => text(32 + (i % 5) * 44, 28 + Math.floor(i / 5) * 44, '🥚', { size: 28 }))]);
const lesson1 = {
    warm: [subtract],
    explore: {
        say: '딸기가 많아요. 10개를 한 줄로 묶어 보세요.', q: '묶고 남은 딸기는 몇 개일까요?',
        tap: { label: '10개 묶기', n: 1, pic: (k) => tenRows(13, '🍓', { tied: k }) },
        a: 3, unit: '개', why: { 10: '10개는 묶은 딸기예요. 묶이지 않은 것만 세어요.', 13: '모두 세었어요. 묶이지 않은 것만 세어요.', _: '아랫줄의 딸기를 세어 보세요.' }, exp: '10개를 묶고 3개가 남았어요.',
    },
    show: [
        { say: '9보다 1만큼 더 큰 수는 10이에요. 십, 열이라고 읽어요.', pic: frame(10), eq: '10   십   열' },
        { say: '10개씩 1묶음과 낱개 3개예요. 13이라고 써요.', pic: tenRows(13, '🍓', { tied: 1 }), eq: '13' },
        { say: '앞의 1은 10개 묶음의 수, 뒤의 3은 낱개의 수예요.', pic: pic(320, 118, [rect(70, 6, 62, 62, 'soft'), rect(188, 6, 62, 62, 'white'), text(101, 38, 1, { size: 38, bold: true }), text(219, 38, 3, { size: 38, bold: true }), text(101, 86, '10개씩 묶음'), text(219, 86, '낱개')]) },
        { say: '13은 십삼, 또는 열셋이라고 읽어요.', pic: tenRows(13, '🍓', { tied: 1 }), eq: both(13) },
        { say: '낱개가 하나씩 늘면 11부터 19까지 돼요.', pic: pic(330, 134, range(9).flatMap((i) => { const [x, y] = [4 + (i % 3) * 108, 4 + Math.floor(i / 3) * 42]; return [rect(x, y, 106, 40, 'white', 'thin'), text(x + 21, y + 21, 11 + i, { size: 17, bold: true }), text(x + 71, y + 21, native(11 + i), { size: 15 })]; })) },
    ],
    make: [teen, readTeen],
    remember: '십몇은 10개씩 1묶음과 낱개 몇 개예요.',
};

// --- 2. 십몇 모으기와 가르기
const twoRowsOf = (a, b, { label = () => '' } = {}) => pic(330, 118, [[a, '🔵', 0], [b, '🟡', a]].flatMap(([n, icon, from], row) => range(n).flatMap((i) => [text(24 + i * 35, 20 + row * 58, icon, { size: 26 }), ...(label(from + i) ? [text(24 + i * 35, 44 + row * 58, label(from + i), { size: 14, bold: true })] : [])])));
const pairOf = (r) => r.until(() => [r.int(3, 9), r.int(3, 9)], ([a, b]) => a !== b && a + b >= 11 && a + b <= 17);
const joinTeen = (r) => {
    const [a, b] = pairOf(r);
    const t = a + b;
    const [big, small] = [Math.max(a, b), Math.min(a, b)];
    return {
        q: `${pairName(a, b)}${objectOf(b)} 모으면 몇일까요?`, pic: twoRowsOf(a, b), a: t,
        why: whys(t, [[t - 1, '이어 셀 때는 다음 수부터 세어요. 앞의 수를 또 세지 않아요.'], [t + 1, '하나를 두 번 세었어요. 한 번씩만 짚어요.'], [big - small, '모으면 많아져요. 두 줄을 모두 세어요.'], [10, '10을 넘어요. 끝까지 세어 보세요.'], [t - 10, '10개 묶음도 있어요. 열 다음 수를 떠올려요.'], [a, '윗줄만 세었어요. 아랫줄도 세어요.'], [b, '아랫줄만 세었어요. 윗줄도 세어요.']], '두 줄에 있는 것을 모두 이어 세어요.'),
        steps: [
            step('더 큰 수는 무엇일까요?', big, '셀 때 뒤에 나오는 수가 더 커요.', `${big}부터 이어 세면 빨라요.`, { choices: [a, b] }),
            step(`${big} 다음부터 이어 세어요. 마지막 수는 무엇일까요?`, t, '맨 끝에 붙은 수를 보세요.', `${big} 다음은 ${range(small, big + 1).join(', ')}이에요.`, { tap: { label: '하나씩 이어 세기', n: small, pic: (k) => twoRowsOf(big, small, { label: (i) => (i === big - 1 || (i >= big && i < big + k) ? i + 1 : '') }) } }),
        ],
        exp: `${pairName(a, b)}${objectOf(b)} 모으면 ${t}이에요.`,
    };
};
const markedRows = (t, gone) => pic(330, 84, range(t).flatMap((i) => { const [x, y] = [25 + (i % 10) * 31, 20 + Math.floor(i / 10) * 40]; return [...(i < gone ? [rect(x - 15, y - 17, 30, 34, 'soft')] : []), text(x, y, '🔵', { size: 22 })]; }));
const splitTeen = (r) => {
    const [a, b] = pairOf(r);
    const t = a + b;
    const isRight = r.bool();
    return {
        q: `${t}을 갈랐어요. ?는 몇일까요?`, pic: bondPic(t, isRight ? [a, '?'] : ['?', a]), a: b,
        why: whys(b, [[t, `${t}은 가르기 전의 수예요. 가르면 작아져요.`], [a, `${a}은 이미 있어요. 나머지 수를 찾아요.`], [t + a, '모으지 않고 갈라요. 답은 더 작아요.'], [b - 1, '하나 모자라요. 두 수를 모아서 확인해 보세요.'], [b + 1, '하나 많아요. 두 수를 모아서 확인해 보세요.'], [10, `${a}과 10을 모으면 몇인지 생각해 보세요.`]], `${t}개를 그리고 ${a}개를 지워 보세요.`),
        steps: [
            step(`${t}개 가운데 몇 개를 묶었나요?`, a, '색칠한 칸만 세어요.', `${a}개를 묶었어요.`, { unit: '개', pic: markedRows(t, a) }),
            step('묶지 않은 것은 몇 개일까요?', b, '색칠하지 않은 것만 세어요.', `${b}개가 남아요.`, { unit: '개', pic: markedRows(t, a) }),
        ],
        exp: `${t}은 ${pairName(a, b)}으로 가를 수 있어요.`,
    };
};
const lesson2 = {
    warm: [teen],
    explore: {
        say: '쿠키 12개를 두 접시로 갈라요. 단추를 밀어 보세요.', q: '오른쪽 접시가 5개가 되게 밀어 보세요.',
        slide: { min: 4, max: 8, start: 4, name: '왼쪽 접시의 쿠키 수', pic: (v) => platesOf(v, 12 - v, '🍪'), label: (v) => `왼쪽 ${v}개, 오른쪽 ${12 - v}개` },
        a: 7, why: { 5: '왼쪽이 5개예요. 오른쪽을 5개로 만들어요.', _: '오른쪽 접시의 쿠키를 세어 보세요.' }, exp: '12는 7과 5로 가를 수 있어요.',
    },
    show: [
        { say: '파란 구슬 8개와 노란 구슬 5개를 모아요.', pic: twoRowsOf(8, 5), eq: '8과 5' },
        { say: '8 다음부터 이어 세어요. 9, 10, 11, 12, 13.', pic: twoRowsOf(8, 5, { label: (i) => (i > 6 ? i + 1 : '') }), eq: '8과 5 → 13' },
        { say: '8과 5를 모으면 13이에요.', pic: bondPic(13, [8, 5], { isJoin: true }), eq: '8과 5 → 13' },
        { say: '13을 가를 때는 8개를 묶고 남은 것을 세어요.', pic: markedRows(13, 8), eq: '13 → 8과 5' },
        { say: '13은 9와 4, 7과 6으로도 가를 수 있어요.', pic: pic(330, 138, [bondPic(13, [9, 4]).items, bondPic(13, [7, 6]).items].flatMap((items, i) => (i ? items.map((item) => ({ ...item, ...(item.x !== undefined && { x: item.x + 160 }), ...(item.x1 !== undefined && { x1: item.x1 + 160, x2: item.x2 + 160 }) })) : items.map((item) => ({ ...item, ...(item.x !== undefined && { x: item.x - 20 }), ...(item.x1 !== undefined && { x1: item.x1 - 20, x2: item.x2 - 20 }) }))))) },
    ],
    make: [joinTeen, splitTeen],
    types: ['g1-teen-split:1', 'g1-teen-split:2'],
    remember: '큰 수 다음부터 이어 세면 십몇도 모을 수 있어요.',
};

// --- 3. 10개씩 묶어 세기
const tensWhy = (n) => {
    const [tens, ones] = [Math.floor(n / 10), n % 10];
    return whys(n, [...(ones ? [] : [[tens, '묶음의 수예요. 한 묶음은 10개예요.']]), [swap(n), '자리가 바뀌었어요. 10개씩 묶음의 수를 앞에 써요.'], [tens + ones, '묶음과 낱개를 그냥 더했어요. 묶음 하나가 10개예요.'], [tens * 10, '낱개도 있는지 살펴보세요.'], [Number(`${tens * 10}${ones}`), '이어 쓰지 않아요. 묶음의 수와 낱개의 수만 차례로 써요.'], [n - 10, '묶음 하나를 빠뜨렸어요. 묶음을 다시 세어요.'], [n + 10, '묶음을 하나 더 세었어요. 다시 세어요.'], [tens, '묶음의 수예요. 한 묶음은 10개예요.']], '10, 20, 30. 묶음부터 세고 낱개를 이어 세어요.');
};
const countBlocks = (r) => {
    const tens = r.int(2, 4);
    const ones = r.until(() => r.int(0, 9), (v) => v !== tens);
    const n = tens * 10 + ones;
    return {
        q: '모두 몇 개일까요? 긴 막대 하나는 10개예요.', pic: blocks(tens, ones), a: n, unit: '개', why: tensWhy(n),
        steps: [
            step('10개짜리 긴 막대는 몇 개일까요?', tens, '긴 막대만 세어요.', `10개씩 ${tens}묶음이에요. 앞에 ${tens}을 써요.`, { unit: '개' }),
            step('낱개는 몇 개일까요?', ones, '작은 네모만 세어요. 하나도 없으면 0이에요.', `낱개는 ${ones}개예요. ${tens} 뒤에 ${ones}을 써요.`, { unit: '개' }),
        ],
        exp: `10개씩 ${tens}묶음과 낱개 ${ones}개는 ${n}개예요.`,
    };
};
const fromWords = (r) => {
    const tens = r.int(2, 4);
    const ones = r.until(() => r.int(1, 9), (v) => v !== tens);
    const n = tens * 10 + ones;
    return {
        q: `10개씩 ${tens}묶음과 낱개 ${ones}개는 몇 개일까요?`, a: n, unit: '개', why: tensWhy(n),
        steps: [
            step(`10개씩 ${tens}묶음은 몇 개일까요?`, tens * 10, { [tens]: '묶음의 수예요. 한 묶음은 10개예요.', _: '10, 20, 30. 묶음마다 10씩 세어요.' }, `${range(tens, 1).map((v) => v * 10).join(', ')}. ${tens * 10}개예요.`, { unit: '개', pic: blocks(tens, 0) }),
            step(`${tens * 10}개에 낱개 ${ones}개가 더 있어요. 몇 개일까요?`, n, `앞에는 묶음의 수, 뒤에는 낱개의 수를 써요.`, `${n}개예요.`, { unit: '개', pic: blocks(tens, ones) }),
        ],
        exp: `10개씩 묶음의 수 ${tens}을 앞에, 낱개의 수 ${ones}을 뒤에 써서 ${n}이에요.`,
    };
};
const lesson3 = {
    warm: [teen],
    explore: {
        say: '사탕이 아주 많아요. 10개씩 묶어 보세요.', q: '10개씩 몇 묶음이 되었나요?',
        tap: { label: '10개 묶기', n: 3, pic: (k) => tenRows(34, '🍬', { tied: k }) },
        a: 3, unit: '묶음', why: { 4: '맨 아랫줄은 10개가 안 돼요. 묶은 줄만 세어요.', 30: '30은 사탕의 수예요. 묶음의 수를 세어요.', _: '색칠한 줄이 몇 줄인지 세어 보세요.' }, exp: '10개씩 3묶음이고 낱개 4개가 남아요.',
    },
    show: [
        { say: '10개씩 2묶음은 20이에요. 이십, 스물이라고 읽어요.', pic: tenRows(20, '🍬', { tied: 2 }), eq: both(20) },
        { say: '10개씩 3묶음은 30, 4묶음은 40, 5묶음은 50이에요.', pic: pic(330, 118, [2, 3, 4, 5].flatMap((t, i) => [...range(t).map((k) => rect(10 + i * 81 + k * 12, 6, 9, 60, 'soft')), text(38 + i * 81, 84, t * 10, { size: 20, bold: true }), text(38 + i * 81, 106, native(t * 10), { size: 15 })])) },
        { say: '10개씩 3묶음과 낱개 4개예요. 34라고 써요.', pic: tenRows(34, '🍬', { tied: 3 }), eq: both(34) },
        { say: '긴 막대로 나타내도 같아요. 긴 막대 하나가 10개예요.', pic: blocks(3, 4), eq: '34' },
        { say: '43은 10개씩 4묶음과 낱개 3개예요. 34와 달라요.', pic: blocks(4, 3), eq: both(43) },
    ],
    make: [countBlocks, fromWords],
    types: ['g1-bundles-50:3'],
    remember: '10개씩 묶음의 수를 앞에, 낱개의 수를 뒤에 써요.',
};

// --- 4. 50까지 수의 순서
// The numbers 1 to 50, or the rows from..to of them
const chart = ({ from = 1, to = 5, mark = () => false, hide } = {}) => pic(330, (to - from + 1) * 32 + 8, numberTable(5, 4, 32, to - from + 1, 10, (row, c) => { const v = (row + from - 1) * 10 + c + 1; return v === hide ? '?' : v; }, { size: 15, fill: (row, c) => (mark((row + from - 1) * 10 + c + 1) ? 'soft' : 'white') }));
const nextTo = (r) => {
    const isUp = r.bool();
    // Often over the end of a ten
    const n = r.bool() ? r.pick(isUp ? [19, 29, 39, 49] : [20, 30, 40, 50]) : r.int(12, 48);
    const a = isUp ? n + 1 : n - 1;
    const isOver = n % 10 === (isUp ? 9 : 0); // into another ten
    const row = Math.ceil(Math.min(n, a) / 10);
    const to = Math.ceil(Math.max(n, a) / 10);
    return {
        q: `${n}보다 1만큼 더 ${isUp ? '큰' : '작은'} 수는 무엇일까요?`, a,
        why: whys(a, [[isUp ? n - 1 : n + 1, isUp ? '바로 앞의 수예요. 바로 뒤의 수를 찾아요.' : '바로 뒤의 수예요. 바로 앞의 수를 찾아요.'], [isUp ? n + 10 : n - 10, '10만큼 달라졌어요. 1만큼만 달라져야 해요.'], [n, '그대로예요. 바로 옆의 수를 찾아요.'], [isUp ? n - 9 : n + 9, isOver ? '낱개는 맞아요. 10개씩 묶음의 수도 달라져요.' : '낱개는 맞아요. 10개씩 묶음의 수는 그대로예요.']], `${n}${isUp ? ' 다음에' : ' 바로 앞에'} 오는 수를 말해 보세요.`),
        steps: [
            step(`수를 차례대로 썼어요. ${isUp ? '오른쪽으로' : '왼쪽으로'} 한 칸 가면 커질까요, 작아질까요?`, isUp ? '커져요' : '작아져요', '1, 2, 3. 오른쪽으로 갈수록 커져요.', isUp ? '바로 뒤의 수가 1만큼 더 커요.' : '바로 앞의 수가 1만큼 더 작아요.', { choices: ['커져요', '작아져요'], pic: numRow(range(5, 1)) }),
            step(`색칠한 ${n}의 바로 ${isUp ? '뒤' : '앞'}에 있는 ?는 무엇일까요?`, a, '옆 칸의 수를 보며 차례대로 읽어요.', `${isUp ? `${n} 다음은 ${a}` : `${a} 다음이 ${n}`}이에요.`, { pic: chart({ from: row, to, mark: (v) => v === n, hide: a }) }),
        ],
        exp: `${n} 바로 ${isUp ? '뒤' : '앞'}의 수는 ${a}이에요.`,
    };
};
const between = (r) => {
    const low = r.bool() ? r.pick([18, 19, 28, 29, 38, 39, 48]) : r.int(11, 47);
    const a = low + 1;
    const high = low + 2;
    return {
        q: `${pairName(low, high)} 사이에 있는 수는 무엇일까요?`, pic: numRow([low, a, high], { hide: (v) => v === a, size: 20 }), a,
        why: whys(a, [[low, `${low}은 왼쪽에 이미 있어요. 그다음 수를 찾아요.`], [high, `${high}은 오른쪽에 이미 있어요. 그 앞의 수를 찾아요.`], [low - 1, '왼쪽으로 갔어요. 오른쪽으로 갈수록 커져요.'], [a - 10, '10개씩 묶음의 수를 다시 보세요.'], [a + 10, '10개씩 묶음의 수를 다시 보세요.']], `${low} 다음에 오는 수를 말해 보세요.`),
        steps: [
            step('어느 쪽으로 갈수록 수가 커지나요?', '오른쪽', '두 수의 크기를 보세요.', '오른쪽으로 갈수록 1씩 커져요.', { choices: ['왼쪽', '오른쪽'] }),
            step(`${low}보다 1만큼 더 큰 수는 무엇일까요?`, a, '색칠한 칸의 바로 다음 칸이에요.', `${low} 다음은 ${a}이에요.`, { pic: chart({ from: Math.ceil(low / 10), to: Math.ceil(high / 10), mark: (v) => v === low, hide: a }) }),
        ],
        exp: `${low}, ${a}, ${high}. 1씩 커져요.`,
    };
};
const lesson4 = {
    warm: [countBlocks],
    explore: {
        say: '1부터 50까지 수를 차례대로 썼어요.', q: '빈칸에 들어갈 수는 무엇일까요?', pic: chart({ hide: 27 }), a: 27,
        why: { 28: '28은 바로 뒤에 있어요. 그 앞의 수를 찾아요.', 26: '26은 바로 앞에 있어요. 그다음 수를 찾아요.', _: '빈칸 바로 앞의 수부터 차례대로 읽어 보세요.' }, exp: '26 다음은 27이에요.',
    },
    show: [
        { say: '오른쪽으로 한 칸 가면 1만큼 더 커져요.', pic: chart({ mark: (v) => v === 26 || v === 27 }), eq: '26 → 27' },
        { say: '29 다음은 30이에요. 낱개 10개가 새 묶음이 돼요.', pic: chart({ mark: (v) => v === 29 || v === 30 }), eq: '29 → 30' },
        { say: '한 줄이 끝나면 다음 줄로 가요. 30 다음은 31이에요.', pic: chart({ mark: (v) => v === 30 || v === 31 }), eq: '30 → 31' },
        { say: '아래로 한 칸 가면 10개 묶음이 하나 늘어요.', pic: chart({ mark: (v) => v === 14 || v === 24 }), eq: '14 → 24' },
        { say: '34와 36 사이에 있는 수는 35예요.', pic: chart({ mark: (v) => v >= 34 && v <= 36 }), eq: '34   35   36' },
    ],
    make: [nextTo, between],
    types: ['g1-chart-50:1', 'g1-chart-50:3'],
    remember: '낱개가 9인 수 다음에는 새 묶음이 생겨요.',
};

// --- 5. 50까지 수의 크기
const twoBlocks = (a, b) => pic(340, 112, [a, b].flatMap((n, i) => [...tenBlocks(6 + i * 176, 82, [Math.floor(n / 10), n % 10], 7).items, text(60 + i * 176, 99, n, { size: 18, bold: true })]));
const larger = (r) => {
    const isSame = r.int(1, 3) === 1;
    const [a, b] = r.until(() => { const x = r.int(11, 49); return [x, isSame ? Math.floor(x / 10) * 10 + r.int(0, 9) : r.int(11, 49)]; }, ([x, y]) => x !== y && (isSame || (Math.floor(x / 10) !== Math.floor(y / 10) && (x > y) !== (x % 10 > y % 10) && x % 10 !== y % 10)));
    const isBig = r.bool();
    const [high, low] = [Math.max(a, b), Math.min(a, b)];
    const answer = isBig ? high : low;
    const other = isBig ? low : high;
    const digit = (n) => (isSame ? n % 10 : Math.floor(n / 10));
    return {
        q: `더 ${isBig ? '큰' : '작은'} 수는 어느 것일까요?`, choices: [a, b], a: answer,
        why: { [other]: isSame ? '10개씩 묶음의 수가 같아요. 낱개의 수를 견주어 보세요.' : '낱개보다 10개씩 묶음의 수를 먼저 보세요.' },
        steps: [
            step('10개씩 묶음의 수가 같은가요?', isSame ? '같아요' : '달라요', '두 수의 앞 숫자를 견주어 보세요.', isSame ? '묶음의 수가 같으니 낱개를 봐요.' : '묶음의 수가 많은 쪽이 더 커요.', { choices: ['같아요', '달라요'], pic: twoBlocks(a, b) }),
            step(`${isSame ? '낱개의 수가' : '10개씩 묶음의 수가'} 더 ${isBig ? '많은' : '적은'} 수는 어느 것일까요?`, answer, isSame ? '뒤 숫자를 견주어 보세요.' : '앞 숫자를 견주어 보세요.', `${pairName(digit(answer), digit(other))}${objectOf(digit(other))} 견주면 ${digit(answer)}이 더 ${isBig ? '커요' : '작아요'}.`, { choices: [a, b], pic: twoBlocks(a, b) }),
        ],
        exp: `${high}은 ${low}보다 커요. ${isSame ? '묶음의 수가 같아서 낱개를 봤어요.' : '10개씩 묶음이 더 많아요.'}`,
    };
};
const largest = (r) => {
    // Two of the three have the same number of tens
    const isBig = r.bool();
    const tens = isBig ? r.int(2, 4) : r.int(1, 3);
    const [x, y] = r.shuffle(range(isBig ? 7 : 8, isBig ? 0 : 2)).slice(0, 2).map((v) => tens * 10 + v);
    const third = isBig ? (tens - 1) * 10 + r.int(8, 9) : (tens + 1) * 10 + r.int(0, 1);
    const list = r.shuffle([x, y, third]);
    const answer = isBig ? Math.max(...list) : Math.min(...list);
    const near = [x, y].find((v) => v !== answer);
    const word = isBig ? '큰' : '작은';
    return {
        q: `가장 ${word} 수는 어느 것일까요?`, choices: list, a: answer,
        why: { [third]: '낱개보다 10개씩 묶음의 수를 먼저 보세요.', [near]: `묶음의 수가 같은 수가 또 있어요. 둘의 낱개를 견주어 보세요.` },
        steps: [
            step(`10개씩 묶음이 가장 ${isBig ? '적은' : '많은'} 수는 어느 것일까요?`, third, '세 수의 앞 숫자를 견주어 보세요.', `${third}은 가장 ${word} 수가 아니니까 빼요.`, { choices: list }),
            step(`남은 두 수 가운데 더 ${word} 수는 어느 것일까요?`, answer, '앞 숫자가 같아요. 뒤 숫자를 견주어 보세요.', `낱개의 수를 견주면 ${answer}이 더 ${isBig ? '커요' : '작아요'}.`, { choices: list.filter((v) => v !== third), pic: twoBlocks(...list.filter((v) => v !== third)) }),
        ],
        exp: `작은 수부터 쓰면 ${[...list].sort((p, q) => p - q).join(', ')}이에요.`,
    };
};
const lesson5 = {
    warm: [nextTo],
    explore: {
        say: '구슬이 31개와 28개 있어요. 긴 막대는 10개예요.', q: '더 많은 것은 어느 것일까요?', pic: twoBlocks(31, 28), choices: ['31개', '28개'], a: '31개',
        why: { '28개': '낱개는 많지만 긴 막대가 적어요. 긴 막대의 수를 견주어 보세요.' }, exp: '31은 10개 묶음이 3개라서 더 많아요.',
    },
    show: [
        { say: '먼저 10개씩 묶음의 수를 봐요. 3묶음이 더 많아요.', pic: twoBlocks(31, 28), eq: '31   28' },
        { say: '그래서 31은 28보다 커요. 28은 31보다 작아요.', pic: twoBlocks(31, 28), eq: '더 큰 수: 31' },
        { say: '묶음의 수가 같으면 낱개의 수를 봐요.', pic: twoBlocks(24, 27), eq: '24   27' },
        { say: '낱개 7개가 4개보다 많아요. 27은 24보다 커요.', pic: twoBlocks(24, 27), eq: '더 큰 수: 27' },
        { say: '수를 셀 때 뒤에 나오는 수가 더 큰 것도 같아요.', pic: chart({ from: 3, to: 4, mark: (v) => v === 28 || v === 31 }), eq: '28 → 31' },
    ],
    make: [larger, largest],
    types: ['g1-compare-50:2'],
    remember: '10개씩 묶음을 먼저 보고, 같으면 낱개를 봐요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
