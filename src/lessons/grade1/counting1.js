import { pic, range, rect, text, withParticle } from '../kit.js';
import { FOODS, KO, NAMES, SINO, TH, exactly, linePic, numRow, pairRows, rows, scatter, scatterCard, scatterPic, step, twoRows, whys } from './pics1.js';

const LIVING = [['병아리', '🐥'], ['토끼', '🐰'], ['고양이', '🐱'], ['개구리', '🐸']];

// --- 1. 1부터 5까지
const few = (r) => {
    const [name, icon] = r.pick(LIVING);
    const n = r.int(2, 5);
    const top = r.int(1, Math.min(3, n - 1));
    return {
        q: `${withParticle(name, '은')} 몇 마리일까요?`, pic: twoRows(top, n - top, icon), a: n, unit: '마리',
        why: whys(n, [[top, '윗줄만 세었나요? 아랫줄도 세어요.'], [n - 1, '하나를 빠뜨렸어요. 손가락으로 짚으며 세어요.'], [n + 1, '하나를 두 번 세었어요. 한 번씩만 짚어요.']], '하나, 둘, 셋. 하나씩 짚으며 세어 보세요.'),
        steps: [
            step('윗줄에는 몇 마리일까요?', top, '윗줄만 짚으며 세어요.', `윗줄에 ${top}마리가 있어요.`, { unit: '마리' }),
            step('이어서 세어요. 마지막 수는 무엇일까요?', n, '맨 끝에 붙은 수를 보세요.', '마지막에 센 수가 모두의 수예요.', { tap: { label: '이어서 세기', n: n - top, pic: (k) => twoRows(top, n - top, icon, { label: (i) => (i < top + k ? i + 1 : '') }) } }),
        ],
        exp: `${range(n, 1).map((i) => KO[i]).join(', ')}. 모두 ${n}마리예요.`,
    };
};
const findCard = (low, high) => (r) => {
    const n = r.int(low, high);
    // Never more than the child has learned to count so far
    const counts = r.shuffle([n, ...r.shuffle([n - 2, n - 1, n + 1, n + 2].filter((v) => v >= 1 && v <= high)).slice(0, 2)]);
    const icons = r.shuffle(FOODS);
    const boards = counts.map((count, i) => scatter(r, count, icons[i]));
    const a = NAMES[counts.indexOf(n)];
    return {
        q: `${n}개인 것은 어느 것일까요?`, choices: boards.map((items, i) => scatterCard(NAMES[i], items)), a,
        why: Object.fromEntries(counts.map((count, i) => [NAMES[i], count > n ? `${n}개보다 많아요. 하나씩 짚으며 세어 보세요.` : `${n}개보다 적어요. 하나씩 짚으며 세어 보세요.`])),
        steps: counts.map((count, i) => step(`${withParticle(NAMES[i], '은')} 몇 개일까요?`, count, '흩어져 있어도 하나씩 짚으며 세어요.', `${withParticle(NAMES[i], '은')} ${count}개예요.`, { unit: '개', pic: scatterPic(boards[i]) })),
        exp: `${withParticle(a, '이')} ${n}개예요. 흩어져 있어도 수는 같아요.`,
    };
};
const showNumber = (n, icon) => pic(300, 128, [text(60, 62, n, { size: 76, bold: true }), ...range(n).map((i) => text(136 + (i % 3) * 52, (n > 3 ? 36 : 62) + Math.floor(i / 3) * 54, icon, { size: 36 }))]);

const lesson1 = {
    warm: [{ q: '하나만 있는 것은 어느 것일까요?', choices: [scatterCard('가', [text(40, 60, '🍓', { size: 36 }), text(84, 60, '🍓', { size: 36 })]), scatterCard('나', [text(60, 60, '🍎', { size: 40 })])], a: '나', why: { 가: '가에는 딸기가 둘 있어요. 하나만 찾아요.' }, exp: '사과가 하나 있어요.' }],
    explore: {
        say: '병아리를 하나씩 세어 보세요.', q: '병아리는 몇 마리일까요?',
        tap: { label: '하나씩 세기', n: 4, pic: (k) => rows(4, '🐥', { perRow: 4, label: (i) => (i < k ? i + 1 : '') }) },
        a: 4, unit: '마리', why: { 3: '마지막 병아리도 세었나요?', 5: '병아리는 한 번씩만 세어요.', _: '병아리 아래에 붙은 마지막 수를 보세요.' }, exp: '하나, 둘, 셋, 넷. 모두 4마리예요.',
    },
    show: [
        ...[[1, '하나예요. 1이라고 써요. "일"이라고도 읽어요.'], [2, '둘이에요. 2라고 써요. "이"라고도 읽어요.'], [3, '셋이에요. 3이라고 써요. "삼"이라고도 읽어요.'], [4, '넷이에요. 4라고 써요. "사"라고도 읽어요.'], [5, '다섯이에요. 5라고 써요. "오"라고도 읽어요.']]
            .map(([n, say]) => ({ say, pic: showNumber(n, FOODS[n - 1]), eq: `${n}   ${KO[n]}   ${SINO[n]}` })),
        { say: '하나씩 짚으며 세어요. 마지막 수가 모두의 수예요.', pic: rows(5, '🐥', { label: (i) => i + 1 }) },
    ],
    make: [few, findCard(1, 5)],
    types: ['g1-count-paint:1'],
    remember: '하나씩 짚으며 세면 마지막 수가 모두의 수예요.',
};

// --- 2. 6부터 9까지
const many = (r) => {
    const icon = r.pick(FOODS);
    const n = r.int(6, 9);
    return {
        q: '모두 몇 개일까요?', pic: rows(n, icon), a: n, unit: '개',
        why: whys(n, [[5, '윗줄만 세었어요. 아랫줄도 세어요.'], [n - 5, '아랫줄만 세었어요. 윗줄도 세어요.'], [n - 1, '하나를 빠뜨렸어요. 짚으며 다시 세어요.'], [n + 1, '하나를 두 번 세었어요. 한 번씩만 짚어요.']], '윗줄은 5개예요. 다음부터 이어서 세어요.'),
        steps: [
            step('윗줄에는 몇 개일까요?', 5, '윗줄만 짚으며 세어요.', '윗줄은 5개예요.', { unit: '개' }),
            step('다섯 다음부터 이어 세어요. 마지막 수는 무엇일까요?', n, '맨 끝에 붙은 수를 보세요.', `${range(n - 5, 6).map((i) => KO[i]).join(', ')}. 모두 ${n}개예요.`, { tap: { label: '이어서 세기', n: n - 5, pic: (k) => rows(n, icon, { label: (i) => (i === 4 || (i > 4 && i < 5 + k) ? i + 1 : '') }) } }),
        ],
        exp: `다섯 다음부터 ${range(n - 5, 6).map((i) => KO[i]).join(', ')}. 모두 ${n}개예요.`,
    };
};
const lesson2 = {
    warm: [few],
    explore: {
        say: '딸기가 5개 있어요. 하나씩 더 놓아 보세요.', q: '딸기는 모두 몇 개가 되었나요?',
        tap: { label: '하나 더 놓기', n: 3, pic: (k) => rows(8, '🍓', { gone: 3 - k }) },
        a: 8, unit: '개', why: { 3: '더 놓은 것만 세었어요. 윗줄도 세어요.', 5: '윗줄만 세었어요. 아랫줄도 세어요.', _: '윗줄은 5개예요. 여섯, 일곱 하고 이어 세어요.' }, exp: '다섯, 여섯, 일곱, 여덟. 모두 8개예요.',
    },
    show: [
        ...[[6, '다섯에 하나 더 있으면 여섯이에요.'], [7, '여섯에 하나 더 있으면 일곱이에요.'], [8, '일곱에 하나 더 있으면 여덟이에요.'], [9, '여덟에 하나 더 있으면 아홉이에요.']]
            .map(([n, say]) => ({ say, pic: rows(n, '🍓', { boxed: (i) => i === n - 1 }), eq: `${n}   ${KO[n]}   ${SINO[n]}` })),
        { say: '한 줄이 5개이면 다음 줄부터 이어 세어도 돼요.', pic: rows(7, '🍓', { label: (i) => (i > 3 ? i + 1 : '') }) },
    ],
    make: [many, findCard(6, 9)],
    types: ['g1-count-paint:2'],
    remember: '다섯 다음은 여섯, 일곱, 여덟, 아홉이에요.',
};

// --- 3. 몇째
const ZOO = [['강아지', '🐶'], ['고양이', '🐱'], ['토끼', '🐰'], ['곰', '🐻'], ['병아리', '🐥'], ['돼지', '🐷'], ['개구리', '🐸'], ['호랑이', '🐯']];
const place = (r) => {
    const n = r.int(4, 6);
    const list = r.shuffle(ZOO).slice(0, n);
    const front = r.pick(['left', 'left', 'right']);
    const k = r.until(() => r.int(2, n), (v) => v * 2 !== n + 1);
    const at = (th) => (front === 'left' ? th - 1 : n - th);
    const [name] = list[at(k)];
    const icons = list.map(([, icon]) => icon);
    const back = n + 1 - k;
    const near = r.shuffle([k - 1, k + 1].filter((v) => v >= 1 && v <= n && v !== back)).slice(0, 1);
    return {
        q: `${withParticle(name, '은')} 앞에서 몇째일까요?`, pic: linePic(icons, { front }), choices: r.shuffle([k, back, ...near]).map((v) => TH[v]), a: TH[k],
        why: { [TH[back]]: '뒤에서부터 세었어요. "앞"이라고 쓴 쪽부터 세어요.', _: '맨 앞이 첫째예요. 하나씩 짚으며 세어 보세요.' },
        steps: [
            step('맨 앞에는 누가 있나요?', list[at(1)][0], '"앞"이라고 쓴 쪽의 끝을 보세요.', `${withParticle(list[at(1)][0], '이')} 첫째예요.`, { choices: r.shuffle([at(1), at(n), at(k === n ? 2 : k)]).map((i) => list[i][0]) }),
            step(`${name}까지 차례를 붙여요. ${withParticle(name, '은')} 몇째인가요?`, TH[k], `${name} 아래에 붙은 말을 보세요.`, `앞에서 ${TH[k]}예요.`, { choices: r.shuffle([k, k - 1, back === k - 1 ? k + 1 : back]).map((v) => TH[v]), tap: { label: '앞에서부터 차례 붙이기', n: k, pic: (t) => linePic(icons, { front, label: (i) => { const th = front === 'left' ? i + 1 : n - i; return th <= t ? TH[th] : ''; } }) } }),
        ],
        exp: `앞에서부터 세면 ${withParticle(name, '은')} ${TH[k]}예요.`,
    };
};
const NUM = ['', '한', '두', '세', '네', '다섯'];
const paintLine = (r) => {
    const n = r.int(5, 6);
    const k = r.int(2, 4);
    const isOne = r.bool();
    const icon = r.pick(ZOO)[1];
    const list = range(n).map(() => icon);
    const answer = isOne ? [k - 1] : range(k);
    const why = (key) => {
        const got = key.split(',').map(Number);
        if (isOne) return got.length > 1 ? `${TH[k]}는 한 마리예요. 한 칸만 칠해요.` : '맨 앞이 첫째예요. 앞에서부터 다시 세어요.';
        return got.length === 1 && got[0] === k - 1 ? `${TH[k]}만 칠했어요. ${NUM[k]} 마리를 모두 칠해요.` : `맨 앞부터 ${NUM[k]} 마리를 칠해요.`;
    };
    return {
        q: isOne ? `앞에서 ${TH[k]}만 칠하세요.` : `앞에서부터 ${NUM[k]} 마리를 모두 칠하세요.`, ...exactly(answer), pic: linePic(list, { paint: true }), why,
        steps: [
            step('몇 마리를 칠해야 할까요?', isOne ? 1 : k, isOne ? `${TH[k]}는 한 자리예요.` : '몇 마리라고 했는지 다시 보세요.', isOne ? `${TH[k]}는 한 마리예요.` : `${k}마리를 칠해요.`, { unit: '마리' }),
            step('맨 앞 한 마리를 칠하세요.', [0], '"앞"이라고 쓴 쪽의 끝이에요.', '여기서부터 세어요.', { ...exactly([0]), pic: linePic(list, { paint: true }) }),
            step(`앞에서부터 세어요. ${TH[k]}에 붙은 수는 무엇일까요?`, k, `${range(k, 1).map((v) => TH[v]).join(', ')}. 여기까지 세어요.`, isOne ? `${k}번 자리 하나만 칠해요.` : `1번부터 ${k}번 자리까지 칠해요.`, { pic: linePic(list, { label: (i) => i + 1 }) }),
        ],
        exp: isOne ? `${TH[k]}는 한 마리뿐이에요.` : `앞에서부터 ${NUM[k]} 마리를 칠했어요.`,
    };
};
const FIVE = ['🐶', '🐱', '🐰', '🐻', '🐥'];
const lesson3 = {
    warm: [many],
    explore: {
        say: '동물들이 줄을 섰어요. 앞에서부터 세어 보세요.', q: '토끼는 앞에서 몇째일까요?',
        tap: { label: '한 마리씩 세기', n: 3, pic: (k) => linePic(FIVE, { label: (i) => (i < k ? TH[i + 1] : '') }) },
        choices: ['둘째', '셋째', '넷째'], a: '셋째', why: { 둘째: '둘째는 고양이예요. 토끼 아래를 보세요.', 넷째: '넷째는 곰이에요. 토끼 아래를 보세요.' }, exp: '첫째, 둘째, 셋째. 토끼는 셋째예요.',
    },
    show: [
        { say: '맨 앞은 첫째예요. 하나째라고 하지 않아요.', pic: linePic(FIVE, { label: (i) => (i ? '' : '첫째'), shade: (i) => i === 0 }) },
        { say: '그다음은 둘째, 셋째, 넷째, 다섯째예요.', pic: linePic(FIVE, { label: (i) => TH[i + 1] }) },
        { say: '뒤에서 세면 병아리가 첫째예요. 어디부터 세는지 봐요.', pic: linePic(FIVE, { label: (i) => TH[5 - i] }), eq: '뒤에서 첫째 → 병아리' },
        { say: '앞에서부터 셋은 세 마리예요.', pic: linePic(FIVE, { shade: (i) => i < 3 }), eq: '셋 → 3마리' },
        { say: '앞에서 셋째는 한 마리예요.', pic: linePic(FIVE, { shade: (i) => i === 2, label: (i) => (i === 2 ? '셋째' : '') }), eq: '셋째 → 1마리' },
        { say: '다섯째 다음은 여섯째, 일곱째, 여덟째, 아홉째예요.', pic: pic(330, 112, range(9).flatMap((i) => [rect(8 + (i % 5) * 63, 6 + Math.floor(i / 5) * 52, 60, 46, 'white'), text(38 + (i % 5) * 63, 30 + Math.floor(i / 5) * 52, TH[i + 1], { size: 16 })])) },
        { say: '수는 이름처럼도 써요. 7번 버스는 7대가 아니라 한 대예요.', pic: pic(300, 112, [text(150, 62, '🚌', { size: 76 }), text(150, 12, '7번', { size: 20, bold: true })]), eq: '7번 버스 → 1대' },
    ],
    make: [place, paintLine],
    types: ['g1-ordinal:2'],
    remember: '셋은 세 개, 셋째는 셋째 자리 하나예요.',
};

// --- 4. 1만큼 더 큰 수, 더 작은 수, 0
const NINE = range(10);
const oneStep = (r) => {
    const isUp = r.bool();
    const n = isUp ? r.int(1, 8) : r.int(1, 9);
    const a = isUp ? n + 1 : n - 1;
    const icon = r.pick(FOODS);
    return {
        q: `${n}보다 1만큼 더 ${isUp ? '큰' : '작은'} 수는 무엇일까요?`, pic: rows(n, icon), a,
        why: whys(a, [[n, isUp ? '그림의 수예요. 하나 더 있으면 몇일까요?' : '그림의 수예요. 하나를 빼면 몇일까요?'], [isUp ? n - 1 : n + 1, isUp ? '더 작아졌어요. 하나 더 많은 수를 찾아요.' : '더 커졌어요. 하나 더 적은 수를 찾아요.'], [1, '1은 달라지는 만큼이에요. 바뀐 뒤의 수를 찾아요.']], isUp ? `${n} 다음에 오는 수를 말해 보세요.` : `${n} 바로 앞의 수를 말해 보세요.`),
        steps: [
            step('그림에는 몇 개가 있나요?', n, '하나씩 짚으며 세어요.', `${n}개가 있어요.`, { unit: '개' }),
            step(isUp ? '하나를 더 놓았어요. 이제 몇 개일까요?' : '하나를 뺐어요. 이제 몇 개일까요?', a, isUp ? '새로 놓은 것까지 세어요.' : '점선 동그라미는 빼고 세어요. 없으면 0이에요.', `이제 ${a}개예요.`, { unit: '개', pic: isUp ? rows(n + 1, icon, { boxed: (i) => i === n }) : rows(n, icon, { gone: 1 }) }),
        ],
        exp: `${n} 바로 ${isUp ? '뒤' : '앞'}의 수는 ${a}이에요.`,
    };
};
const birds = (r) => {
    const isUp = r.int(1, 3) === 1;
    const n = isUp ? r.int(1, 8) : r.int(1, 9);
    const a = isUp ? n + 1 : n - 1;
    const [start, more, less, icon] = r.pick([
        [`나무에 새가 ${n}마리 있어요.`, '1마리가 더 왔어요.', '1마리가 날아갔어요.', '🐦'],
        [`연못에 오리가 ${n}마리 있어요.`, '1마리가 더 왔어요.', '1마리가 나갔어요.', '🦆'],
    ]);
    return {
        q: `${start} ${isUp ? more : less} 이제 몇 마리일까요?`, pic: rows(n, icon), a, unit: '마리',
        why: whys(a, [[n, '처음에 있던 수예요. 그다음 일을 생각해요.'], [isUp ? n - 1 : n + 1, isUp ? '더 왔으니까 많아져요.' : '갔으니까 적어져요.'], [1, '1마리는 움직인 새의 수예요. 지금 있는 수를 찾아요.']], isUp ? `${n} 바로 뒤의 수를 찾아요.` : `${n} 바로 앞의 수를 찾아요.`),
        steps: [
            step('처음보다 많아질까요, 적어질까요?', isUp ? '많아져요' : '적어져요', isUp ? '1마리가 더 왔어요.' : '1마리가 갔어요.', isUp ? '하나 많아져요.' : '하나 적어져요.', { choices: ['많아져요', '적어져요'] }),
            step(`${n} 바로 ${isUp ? '뒤' : '앞'}의 수는 무엇일까요?`, a, `색칠한 ${n}에서 ${isUp ? '오른쪽' : '왼쪽'}으로 한 칸 가요.`, `${a}이에요.`, { pic: numRow(NINE, { mark: (v) => v === n }) }),
        ],
        exp: a === 0 ? '한 마리도 없으면 0이에요.' : `${n}보다 1만큼 더 ${isUp ? '큰' : '작은'} 수는 ${a}이에요.`,
    };
};
const lesson4 = {
    warm: [many],
    explore: {
        say: '쿠키가 3개 있어요. 하나씩 먹어 보세요.', q: '쿠키가 몇 개 남았나요? 숫자판에서 골라 보세요.',
        tap: { label: '쿠키 하나 먹기', n: 3, pic: (k) => rows(3, '🍪', { perRow: 3, gone: k }) },
        a: 0, unit: '개', why: { 3: '3은 처음에 있던 수예요. 지금은 하나도 없어요.', 1: '1은 하나가 있을 때 써요. 지금은 하나도 없어요.', _: '하나도 없을 때 쓰는 동그란 숫자를 찾아요.' }, exp: '하나도 없으면 0이에요.',
    },
    show: [
        { say: '하나도 없는 것을 0이라고 써요. 영이라고 읽어요.', pic: pic(320, 96, [[2, 60], [1, 160], [0, 260]].flatMap(([n, x]) => [rect(x - 44, 6, 88, 50, 'white'), ...range(n).map((i) => text(x + (i - (n - 1) / 2) * 38, 31, '🍪', { size: 30 })), text(x, 76, n, { size: 24, bold: true })])), eq: '2   1   0' },
        { say: '5보다 1만큼 더 큰 수는 6이에요. 하나 더 많아요.', pic: rows(6, '🍎', { boxed: (i) => i === 5 }), eq: '5 → 6' },
        { say: '5보다 1만큼 더 작은 수는 4예요. 하나 더 적어요.', pic: rows(5, '🍎', { gone: 1 }), eq: '5 → 4' },
        { say: '수를 순서대로 써요. 바로 뒤의 수가 1만큼 더 커요.', pic: numRow(NINE, { mark: (v) => v === 5 || v === 6 }), eq: '5 → 6' },
        { say: '바로 앞의 수는 1만큼 더 작아요. 1보다 1만큼 더 작은 수는 0이에요.', pic: numRow(NINE, { mark: (v) => v < 2 }), eq: '1 → 0' },
    ],
    make: [oneStep, birds],
    types: ['g1-number-order:1'],
    remember: '바로 뒤의 수는 1만큼 더 크고, 바로 앞은 더 작아요.',
};

// --- 5. 크기 비교
const PAIRS = [['사과', '🍎', '딸기', '🍓', '개'], ['강아지', '🐶', '고양이', '🐱', '마리'], ['축구공', '⚽', '농구공', '🏀', '개'], ['빵', '🍞', '도넛', '🍩', '개']];
const more = (r) => {
    const [nameA, iconA, nameB, iconB, unit] = r.pick(PAIRS);
    const [a, b] = r.until(() => [r.int(3, 9), r.int(3, 9)], ([x, y]) => x !== y && Math.abs(x - y) <= 3);
    // The row with fewer is often the longer one
    const [gapA, gapB] = a > b ? [32, Math.min(56, Math.floor(280 / (b - 1)))] : [Math.min(56, Math.floor(280 / (a - 1))), 32];
    const isMore = r.bool();
    const answer = (a > b) === isMore ? nameA : nameB;
    const other = answer === nameA ? nameB : nameA;
    return {
        q: `더 ${isMore ? '많은' : '적은'} 것은 어느 것일까요?`, pic: pairRows([iconA, a, gapA], [iconB, b, gapB]), choices: [nameA, nameB], a: answer,
        why: { [other]: isMore ? '줄의 길이를 보지 말고 수를 세어 보세요.' : '더 적은 것을 찾아요. 수를 하나씩 세어 보세요.' },
        steps: [
            step(`${withParticle(nameA, '은')} 몇 ${unit}일까요?`, a, '윗줄을 짚으며 세어요.', `윗줄은 ${a}이에요.`, { unit }),
            step(`${withParticle(nameB, '은')} 몇 ${unit}일까요?`, b, '아랫줄을 짚으며 세어요.', `아랫줄은 ${b}이에요.`, { unit }),
            step('하나씩 짝지었어요. 남는 것은 어느 것일까요?', a > b ? nameA : nameB, '줄로 이어지지 않은 것을 찾아요.', `남는 쪽이 더 많아요. ${Math.max(a, b)}이 ${Math.min(a, b)}보다 커요.`, { choices: [nameA, nameB], pic: pairRows([iconA, a], [iconB, b], { tied: Math.min(a, b) }) }),
        ],
        exp: `${isMore ? `${Math.max(a, b)}이 ${Math.min(a, b)}보다 커요` : `${Math.min(a, b)}이 ${Math.max(a, b)}보다 작아요`}. 답은 ${withParticle(answer, '이에요')}.`,
    };
};
const best = (r) => {
    const list = r.shuffle(range(10)).slice(0, 3);
    const [low, middle, high] = [...list].sort((a, b) => a - b);
    const isBig = r.bool();
    const a = isBig ? high : low;
    const mark = { mark: (v) => list.includes(v) };
    return {
        q: `가장 ${isBig ? '큰' : '작은'} 수는 어느 것일까요?`, choices: list, a,
        why: { [isBig ? low : high]: isBig ? '이 수는 가장 작아요. 반대쪽을 찾아요.' : '이 수는 가장 커요. 반대쪽을 찾아요.', [middle]: isBig ? '세 수를 순서대로 세어요. 더 뒤에 나오는 수가 있어요.' : '세 수를 순서대로 세어요. 더 앞에 나오는 수가 있어요.' },
        steps: [
            step('0부터 세어요. 세 수 가운데 먼저 나오는 수는 무엇일까요?', low, '색칠한 칸 가운데 맨 왼쪽을 보세요.', `먼저 나오는 ${low}이 가장 작아요.`, { choices: list, pic: numRow(NINE, mark) }),
            step('세 수 가운데 가장 나중에 나오는 수는 무엇일까요?', high, '색칠한 칸 가운데 맨 오른쪽을 보세요.', `나중에 나오는 ${high}이 가장 커요.`, { choices: list, pic: numRow(NINE, mark) }),
        ],
        exp: `작은 수부터 쓰면 ${low}, ${middle}, ${high}이에요.`,
    };
};
const lesson5 = {
    warm: [oneStep],
    explore: {
        say: '사과와 바나나를 하나씩 이어 보세요.', q: '이을 짝이 없는 것은 어느 것일까요?',
        tap: { label: '하나씩 잇기', n: 4, pic: (k) => pairRows(['🍎', 6], ['🍌', 4], { tied: k }) },
        choices: ['사과', '바나나'], a: '사과', why: { 바나나: '바나나는 모두 이어졌어요. 선이 없는 것을 찾아요.' }, exp: '사과 2개가 남아요.',
    },
    show: [
        { say: '하나씩 이으면 사과가 남아요. 사과가 더 많아요.', pic: pairRows(['🍎', 6], ['🍌', 4], { tied: 4, circled: true }) },
        { say: '6은 4보다 커요. 4는 6보다 작아요.', pic: pairRows(['🍎', 6], ['🍌', 4], { tied: 4 }), eq: '사과 6   바나나 4' },
        { say: '줄이 길어도 더 많은 것은 아니에요. 수를 세어요.', pic: pairRows(['🍎', 6, 34], ['🍌', 4, 66]), eq: '사과 6   바나나 4' },
        { say: '수를 셀 때 뒤에 나오는 수가 더 커요.', pic: numRow(NINE, { mark: (v) => v === 4 || v === 6 }), eq: '4 → 6' },
        { say: '셋일 때도 같아요. 2가 가장 작고 8이 가장 커요.', pic: numRow(NINE, { mark: (v) => [2, 5, 8].includes(v) }), eq: '2   5   8' },
    ],
    make: [more, best],
    types: ['g1-number-order:3'],
    remember: '수를 셀 때 뒤에 나오는 수가 더 커요.',
};

export { best, more, oneStep };
export default [lesson1, lesson2, lesson3, lesson4, lesson5];
