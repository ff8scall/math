import { arrow, balance, card, line, path, pic, range, rect, text, withParticle } from '../kit.js';
import { NAMES, cup, pencil, step } from './pics1.js';
import { best } from './counting1.js';

const sortedAt = (list, isBig) => list.indexOf(isBig ? Math.max(...list) : Math.min(...list));
const NOT_MOST = (word, other) => `${word} 것이 또 있어요. ${other}`;

// --- 1. 길이와 높이
const FILL = ['a', 'b', 'd'];
// Pencils one below another: [start, length]
const pencils = (list, { w = 330, guide = false, cells } = {}) => pic(w, list.length * 42 + 10, [
    ...(guide ? [line(36, 2, 36, list.length * 42 + 6, 'help')] : []),
    ...(cells ? range(cells + 1).map((i) => line(36 + i * 28, 4, 36 + i * 28, list.length * 42 + 6, 'thin')) : []),
    ...list.flatMap(([x, len], i) => [text(16, 26 + i * 42, NAMES[i], { bold: true }), ...pencil(36 + x, 16 + i * 42, len, FILL[i])]),
]);
const longest = (r) => {
    const lengths = r.shuffle(r.pick([[110, 180, 260], [130, 200, 285], [90, 150, 230], [150, 190, 250]]));
    const isBig = r.bool();
    const a = NAMES[sortedAt(lengths, isBig)];
    const [top, low] = [NAMES[sortedAt(lengths, true)], NAMES[sortedAt(lengths, false)]];
    return {
        q: `가장 ${isBig ? '긴' : '짧은'} 연필은 어느 것일까요?`, pic: pencils(lengths.map((n) => [0, n])), choices: NAMES.slice(0, 3), a,
        why: { [isBig ? low : top]: isBig ? '이 연필은 가장 짧아요. 반대로 찾았어요.' : '이 연필은 가장 길어요. 반대로 찾았어요.', _: NOT_MOST(isBig ? '더 긴' : '더 짧은', '오른쪽 끝을 견주어 보세요.') },
        steps: [
            step('왼쪽 끝이 나란한가요?', '나란해요', '점선에 왼쪽 끝이 모두 닿았는지 보세요.', '그러면 오른쪽 끝만 보면 돼요.', { choices: ['나란해요', '달라요'], pic: pencils(lengths.map((n) => [0, n]), { guide: true }) }),
            step(`오른쪽으로 가장 ${isBig ? '많이' : '적게'} 나간 것은 어느 것일까요?`, a, '연필심의 끝을 하나씩 짚어 보세요.', `${withParticle(a, '이')} 가장 ${isBig ? '길어요' : '짧아요'}.`, { choices: NAMES.slice(0, 3), pic: pencils(lengths.map((n) => [0, n]), { guide: true }) }),
        ],
        exp: `왼쪽 끝이 나란할 때 오른쪽 끝을 견주면 ${withParticle(a, '이')} 가장 ${isBig ? '길어요' : '짧아요'}.`,
    };
};
const shifted = (r) => {
    // The one that reaches further to the right is the shorter one
    const [x, long, short] = r.until(() => [r.int(3, 6), r.int(5, 8), r.int(3, 6)], ([s, l, k]) => l > k && s + k > l && s + k <= 10);
    const isFirst = r.bool();
    const isBig = r.bool();
    const list = isFirst ? [[0, long], [x, short]] : [[x, short], [0, long]];
    const figure = pencils(list.map(([s, n]) => [s * 28, n * 28]), { cells: 10 });
    const [top, low] = isFirst ? ['가', '나'] : ['나', '가'];
    const a = isBig ? top : low;
    return {
        q: `더 ${isBig ? '긴' : '짧은'} 연필은 어느 것일까요?`, pic: figure, choices: ['가', '나'], a,
        why: { [isBig ? low : top]: '왼쪽 끝이 나란하지 않아요. 몇 칸인지 세어 보세요.' },
        steps: list.map(([, n], i) => step(`${withParticle(NAMES[i], '은')} 몇 칸일까요?`, n, '연필이 덮은 칸만 세어요. 빈칸은 세지 않아요.', `${withParticle(NAMES[i], '은')} ${n}칸이에요.`, { unit: '칸' })),
        exp: `${top}는 ${long}칸, ${low}는 ${short}칸이에요. ${a}가 더 ${isBig ? '길어요' : '짧아요'}.`,
    };
};
const towers = (list, { guide = false } = {}) => pic(300, 196, [
    line(14, 170, 286, 170, 'bold'), ...(guide ? [line(14, 170 - Math.max(...list) * 20, 286, 170 - Math.max(...list) * 20, 'help')] : []),
    ...list.flatMap((n, i) => [...range(n).map((k) => rect(46 + i * 82, 150 - k * 20, 44, 20, FILL[i])), text(68 + i * 82, 184, NAMES[i], { bold: true })]),
]);
const tallest = (r) => {
    const list = r.shuffle(range(6, 3)).slice(0, 3);
    const isBig = r.bool();
    const a = NAMES[sortedAt(list, isBig)];
    return {
        q: `가장 ${isBig ? '높은' : '낮은'} 탑은 어느 것일까요?`, pic: towers(list), choices: NAMES.slice(0, 3), a,
        why: { [NAMES[sortedAt(list, !isBig)]]: isBig ? '이 탑은 가장 낮아요. 반대로 찾았어요.' : '이 탑은 가장 높아요. 반대로 찾았어요.', _: NOT_MOST(isBig ? '더 높은' : '더 낮은', '탑의 위쪽 끝을 보세요.') },
        steps: [
            step('탑의 아래쪽은 모두 바닥에 있나요?', '네', '굵은 선이 바닥이에요.', '그러면 위쪽 끝만 보면 돼요.', { choices: ['네', '아니요'], pic: towers(list) }),
            step(`위쪽 끝이 가장 ${isBig ? '위에' : '아래에'} 있는 탑은 어느 것일까요?`, a, isBig ? '점선에 닿은 탑을 찾아요.' : '점선에서 가장 먼 탑을 찾아요.', `${withParticle(a, '이')} 가장 ${isBig ? '높아요' : '낮아요'}.`, { choices: NAMES.slice(0, 3), pic: towers(list, { guide: true }) }),
        ],
        exp: `바닥에서 위쪽 끝을 견주면 ${withParticle(a, '이')} 가장 ${isBig ? '높아요' : '낮아요'}.`,
    };
};
const lesson1 = {
    warm: [best],
    explore: {
        say: '연필 두 자루의 끝을 나란히 맞춰 보세요.', q: '더 긴 연필은 어느 것일까요?',
        tap: { label: '왼쪽 끝 맞추기', n: 1, pic: (k) => pencils([[0, 230], [k ? 0 : 110, 170]], { guide: k === 1 }) },
        choices: ['가', '나'], a: '가', why: { 나: '왼쪽 끝을 맞춘 뒤 오른쪽 끝을 보세요.' }, exp: '끝을 맞추면 가가 더 길어요.',
    },
    show: [
        { say: '한쪽 끝을 맞추고 다른 쪽 끝을 봐요.', pic: pencils([[0, 230], [0, 170]], { guide: true }) },
        { say: '가는 나보다 더 길어요. 나는 가보다 더 짧아요.', pic: pencils([[0, 230], [0, 170]]), eq: '가: 더 길다   나: 더 짧다' },
        { say: '셋일 때는 가장 길다, 가장 짧다고 말해요.', pic: pencils([[0, 170], [0, 260], [0, 110]]), eq: '나: 가장 길다   다: 가장 짧다' },
        { say: '높이는 바닥을 맞추고 위쪽 끝을 봐요.', pic: towers([4, 7, 5], { guide: true }), eq: '나: 가장 높다   가: 가장 낮다' },
        { say: '양 끝이 같으면 구부러진 끈이 더 길어요. 펴 보면 알아요.', pic: pic(330, 130, [text(20, 30, '가', { bold: true }), path([[60, 30], [280, 30]], 'bold'), text(20, 90, '나', { bold: true }), path([[60, 90], [97, 66], [134, 114], [171, 66], [208, 114], [245, 66], [280, 90]], 'bold')]), eq: '나가 더 길다' },
    ],
    make: [longest, shifted, tallest],
    types: ['g1-compare-length:4'],
    remember: '한쪽 끝을 맞추고 다른 쪽 끝을 견주어요.',
};

// --- 2. 무게
// [name, emoji, size on the pan]. From light to heavy
const LOADS = [['풍선', '🎈', 46], ['연필', '✏️', 26], ['사과', '🍎', 28], ['파인애플', '🍍', 42]];
const scale = (left, right, tilt, w = 280) => pic(w, 140, balance(5, 130, w - 10, ...[left, right].map(([, icon, size]) => (x, y) => [text(x, y - size / 2, icon, { size })]), tilt));
const heavier = (r) => {
    const [i, k] = r.until(() => [r.int(0, 3), r.int(0, 3)], ([x, y]) => x < y);
    const isFlipped = r.bool();
    const [left, right] = isFlipped ? [LOADS[k], LOADS[i]] : [LOADS[i], LOADS[k]];
    const tilt = isFlipped ? 1 : -1;
    const isBig = r.bool();
    const [heavy, light] = [LOADS[k][0], LOADS[i][0]];
    const a = isBig ? heavy : light;
    return {
        q: `더 ${isBig ? '무거운' : '가벼운'} 것은 어느 것일까요?`, pic: scale(left, right, tilt), choices: [left[0], right[0]], a,
        why: { [isBig ? light : heavy]: isBig ? '이쪽은 위로 올라갔어요. 아래로 내려간 쪽을 보세요.' : '이쪽은 아래로 내려갔어요. 위로 올라간 쪽을 보세요.' },
        steps: [
            step(`${isBig ? '아래로 내려간' : '위로 올라간'} 것은 어느 것일까요?`, a, '긴 막대가 어느 쪽으로 기울었는지 보세요.', `${withParticle(a, '이')} ${isBig ? '내려갔어요' : '올라갔어요'}.`, { choices: [left[0], right[0]] }),
            step(`${isBig ? '내려간' : '올라간'} 쪽은 더 무거울까요, 가벼울까요?`, isBig ? '무거워요' : '가벼워요', '시소를 탈 때를 떠올려 보세요.', isBig ? '무거운 쪽이 내려가요.' : '가벼운 쪽이 올라가요.', { choices: ['무거워요', '가벼워요'] }),
        ],
        exp: `${withParticle(a, '이')} ${isBig ? '내려갔으니 더 무거워요' : '올라갔으니 더 가벼워요'}.`,
    };
};
const THINGS = [['깃털', '🪶'], ['연필', '✏️'], ['책가방', '🎒'], ['자전거', '🚲'], ['자동차', '🚗']];
const loadCards = (list) => list.map(([, icon], i) => card(NAMES[i], 110, 90, [text(55, 45, icon, { size: 54 })]));
const threeThings = (r) => {
    const picked = r.shuffle(range(5)).slice(0, 3);
    const list = picked.map((i) => THINGS[i]);
    const isBig = r.bool();
    const at = sortedAt(picked, isBig);
    const other = sortedAt(picked, !isBig);
    const middle = [0, 1, 2].find((i) => i !== at && i !== other);
    const word = isBig ? '무거운' : '가벼운';
    const pair = (p, q) => pic(300, 90, [text(80, 45, list[p][1], { size: 54 }), text(220, 45, list[q][1], { size: 54 })]);
    const [heavyOrLight, first] = [at, Math.min(other, middle)];
    const second = Math.max(other, middle);
    const winner = (p, q) => ((picked[p] > picked[q]) === isBig ? p : q);
    const best1 = winner(first, second);
    return {
        q: `가장 ${word} 것은 어느 것일까요?`, choices: loadCards(list), a: NAMES[at],
        why: { [NAMES[other]]: isBig ? '이것은 가장 가벼워요. 반대로 찾았어요.' : '이것은 가장 무거워요. 반대로 찾았어요.', [NAMES[middle]]: `더 ${word} 것이 있어요. 들어 본다고 생각해 보세요.` },
        steps: [
            step(`둘 가운데 더 ${word} 것은 무엇일까요?`, list[best1][0], '손으로 들어 본다고 생각해 보세요.', `${withParticle(list[best1][0], '이')} 더 ${isBig ? '무거워요' : '가벼워요'}.`, { choices: [list[first][0], list[second][0]], pic: pair(first, second) }),
            step(`이 둘 가운데 더 ${word} 것은 무엇일까요?`, list[heavyOrLight][0], '손으로 들어 본다고 생각해 보세요.', `${withParticle(list[at][0], '이')} 가장 ${isBig ? '무거워요' : '가벼워요'}.`, { choices: [list[best1][0], list[at][0]], pic: pair(best1, at) }),
        ],
        exp: `${withParticle(list[at][0], '이')} 가장 ${isBig ? '무거워요' : '가벼워요'}.`,
    };
};
const lesson2 = {
    warm: [longest],
    explore: {
        say: '커다란 풍선과 작은 사과를 올렸어요.', q: '더 무거운 것은 어느 것일까요?',
        tap: { label: '손 떼기', n: 1, pic: (k) => scale(['풍선', '🎈', 60], ['사과', '🍎', 28], k ? -1 : 0) },
        choices: ['풍선', '사과'], a: '사과', why: { 풍선: '풍선은 크지만 위로 올라갔어요. 내려간 쪽을 보세요.' }, exp: '사과가 내려갔으니 더 무거워요.',
    },
    show: [
        { say: '내려간 쪽이 더 무거워요. 코끼리가 더 무거워요.', pic: scale(['코끼리', '🐘', 48], ['토끼', '🐰', 28], 1), eq: '코끼리: 더 무겁다' },
        { say: '올라간 쪽은 더 가벼워요. 토끼가 더 가벼워요.', pic: scale(['코끼리', '🐘', 48], ['토끼', '🐰', 28], 1), eq: '토끼: 더 가볍다' },
        { say: '크다고 늘 무거운 것은 아니에요. 풍선은 가벼워요.', pic: scale(['풍선', '🎈', 60], ['사과', '🍎', 28], -1), eq: '사과: 더 무겁다' },
        { say: '사과는 풍선보다, 파인애플은 사과보다 무거워요.', pic: pic(330, 126, [...balance(0, 118, 160, (x, y) => [text(x, y - 13, '🍎', { size: 24 })], (x, y) => [text(x, y - 19, '🎈', { size: 36 })], 1), ...balance(168, 118, 160, (x, y) => [text(x, y - 18, '🍍', { size: 34 })], (x, y) => [text(x, y - 13, '🍎', { size: 24 })], 1)]) },
        { say: '그래서 파인애플이 가장 무겁고 풍선이 가장 가벼워요.', pic: pic(330, 96, [['🍍', '가장 무겁다', 60], ['🍎', '', 165], ['🎈', '가장 가볍다', 270]].flatMap(([icon, word, x]) => [text(x, 36, icon, { size: 44 }), ...(word ? [text(x, 80, word, { size: 15 })] : [])])) },
    ],
    make: [heavier, threeThings],
    types: ['g1-compare-weight:2'],
    remember: '내려간 쪽이 더 무거워요. 크기만 보면 안 돼요.',
};

// --- 3. 넓이
const sheets = (list, gap = 10) => { let x = 8; return pic(330, 128, list.flatMap(([w, h], i) => { const items = [rect(x, 100 - h, w, h, FILL[i]), text(x + w / 2, 114, NAMES[i], { bold: true })]; x += w + gap; return items; })); };
const widest = (r) => {
    const set = r.shuffle(r.pick([[[50, 40], [80, 64], [120, 92]], [[46, 46], [70, 70], [94, 94]], [[60, 44], [88, 66], [122, 90]], [[40, 58], [62, 74], [100, 92]]]));
    const areas = set.map(([w, h]) => w * h);
    const isBig = r.bool();
    const at = sortedAt(areas, isBig);
    const a = NAMES[at];
    const next = isBig ? [...areas].sort((x, y) => y - x)[1] : [...areas].sort((x, y) => x - y)[1];
    const other = areas.indexOf(next);
    const [big, small] = areas[at] > areas[other] ? [at, other] : [other, at];
    return {
        q: `가장 ${isBig ? '넓은' : '좁은'} 종이는 어느 것일까요?`, pic: sheets(set), choices: NAMES.slice(0, 3), a,
        why: { [NAMES[sortedAt(areas, !isBig)]]: isBig ? '이 종이는 가장 좁아요. 반대로 찾았어요.' : '이 종이는 가장 넓어요. 반대로 찾았어요.', _: `더 ${isBig ? '넓은' : '좁은'} 종이가 있어요. 겹쳐 본다고 생각해 보세요.` },
        steps: [
            step(`${withParticle(NAMES[big], '과')} ${withParticle(NAMES[small], '을')} 겹쳤어요. 남는 곳이 있는 종이는 어느 것일까요?`, NAMES[big], '아래에 깔려 밖으로 보이는 종이를 찾아요.', `${withParticle(NAMES[big], '이')} 더 넓어요.`, { choices: [NAMES[Math.min(big, small)], NAMES[Math.max(big, small)]], pic: pic(220, 116, [rect(40, 8, set[big][0], set[big][1], FILL[big]), rect(40, 8 + set[big][1] - set[small][1], set[small][0], set[small][1], FILL[small]), text(40 + set[big][0] - 12, 20, NAMES[big], { bold: true }), text(40 + set[small][0] / 2, 8 + set[big][1] - set[small][1] / 2, NAMES[small], { bold: true })], { px: 260 }) }),
            step(`가장 ${isBig ? '많이 가릴 수 있는' : '적게 가리는'} 종이는 어느 것일까요?`, a, '세 종이로 책상을 덮는다고 생각해 보세요.', `${withParticle(a, '이')} 가장 ${isBig ? '넓어요' : '좁아요'}.`, { choices: NAMES.slice(0, 3), pic: sheets(set) }),
        ],
        exp: `겹쳐 보면 ${withParticle(a, '이')} 가장 ${isBig ? '넓어요' : '좁아요'}.`,
    };
};
const tiles = (list) => pic(330, 108, list.flatMap(([rowsN, cols], i) => { const x = 10 + i * 170; return [...range(rowsN * cols).map((k) => rect(x + (k % cols) * 24, 6 + Math.floor(k / cols) * 24, 24, 24, FILL[i])), text(x + cols * 12, 94, NAMES[i], { bold: true })]; }));
const countTiles = (r) => {
    // The longer one has fewer squares. Never more than 9, the numbers learned so far
    const flat = [1, r.int(4, 6)];
    const block = r.pick([[2, 3], [2, 4], [3, 3]].filter(([x, y]) => x * y > flat[1]).filter(([, y]) => y < flat[1]));
    const isFirst = r.bool();
    const list = isFirst ? [flat, block] : [block, flat];
    const counts = list.map(([x, y]) => x * y);
    const isBig = r.bool();
    const a = NAMES[sortedAt(counts, isBig)];
    return {
        q: `더 ${isBig ? '넓은' : '좁은'} 것은 어느 것일까요?`, pic: tiles(list), choices: ['가', '나'], a,
        why: { _: isBig ? '길쭉하다고 더 넓은 것은 아니에요. 작은 칸의 수를 세어 보세요.' : '더 좁은 것을 찾아요. 작은 칸의 수를 세어 보세요.' },
        steps: counts.map((n, i) => step(`${withParticle(NAMES[i], '은')} 몇 칸일까요?`, n, '한 칸씩 짚으며 세어요.', `${withParticle(NAMES[i], '은')} ${n}칸이에요.`, { unit: '칸' })),
        exp: `가는 ${counts[0]}칸, 나는 ${counts[1]}칸이에요. 칸이 ${isBig ? '많은 쪽이 더 넓어요' : '적은 쪽이 더 좁아요'}.`,
    };
};
const lesson3 = {
    warm: [heavier],
    explore: {
        say: '노란 종이와 초록 종이를 겹쳐 보세요.', q: '밖으로 남는 곳이 있는 종이는 어느 것일까요?',
        tap: { label: '겹쳐 보기', n: 1, pic: (k) => pic(330, 124, [rect(20, 10, 140, 100, 'a'), text(142, 24, '가', { bold: true }), rect(k ? 20 : 200, k ? 50 : 40, 90, 60, 'b'), text(k ? 65 : 245, k ? 80 : 70, '나', { bold: true })]) },
        choices: ['가', '나'], a: '가', why: { 나: '나는 가 위에 쏙 들어갔어요. 밖으로 남는 종이를 찾아요.' }, exp: '가가 남으니까 가가 더 넓어요.',
    },
    show: [
        { say: '겹쳤을 때 남는 쪽이 더 넓어요.', pic: pic(330, 124, [rect(80, 10, 140, 100, 'a'), text(202, 24, '가', { bold: true }), rect(80, 50, 90, 60, 'b'), text(125, 80, '나', { bold: true })]), eq: '가: 더 넓다   나: 더 좁다' },
        { say: '셋일 때는 가장 넓다, 가장 좁다고 말해요.', pic: sheets([[80, 64], [120, 92], [50, 40]]), eq: '나: 가장 넓다   다: 가장 좁다' },
        { say: '길쭉하다고 늘 더 넓은 것은 아니에요.', pic: tiles([[1, 6], [3, 3]]) },
        { say: '같은 칸이 몇 개인지 세면 알 수 있어요. 나가 더 넓어요.', pic: tiles([[1, 6], [3, 3]]), eq: '가 6칸   나 9칸' },
    ],
    make: [widest, countTiles],
    types: ['g1-compare-area:1'],
    remember: '겹쳤을 때 남는 쪽이 더 넓어요.',
};

// --- 4. 담을 수 있는 양
// Water from a full glass 가 into 나. isOver: it runs over
const pouring = ([w1, h1], [w2, h2], isOver, isDone = true) => pic(330, 156, [
    ...cup(80, 130, w1, h1, isDone ? 0 : h1 - 6), text(80, 145, '가', { bold: true }), ...arrow(140, 70, 184, 70, 'bold'),
    ...cup(248, 130, w2, h2, isDone ? (isOver ? h2 : Math.round((w1 * (h1 - 6)) / w2)) : 0), text(248, 145, '나', { bold: true }),
    ...(isOver && isDone ? [text(248 - w2 / 2 - 14, 116, '💧', { size: 18 }), text(248 + w2 / 2 + 14, 116, '💧', { size: 18 }), text(248 + w2 / 2 + 14, 90, '💧', { size: 18 })] : []),
]);
const POURS = [[[36, 110], [84, 76]], [[40, 104], [90, 70]], [[50, 60], [70, 90]], [[34, 100], [76, 84]]];
const pour = (r) => {
    const [small, large] = r.pick(POURS);
    const isOver = r.bool();
    const isMore = r.int(1, 3) > 1;
    const [first, second] = isOver ? [large, small] : [small, large];
    const [most, least] = isOver ? ['가', '나'] : ['나', '가'];
    const a = isMore ? most : least;
    return {
        q: `가에 가득 담은 물을 나에 부었어요. 더 ${isMore ? '많이' : '적게'} 담을 수 있는 컵은 어느 것일까요?`, pic: pouring(first, second, isOver), choices: ['가', '나'], a,
        why: { _: isOver ? '물이 넘쳤어요. 나에 다 들어가지 못했어요.' : '나에는 자리가 남았어요. 키만 보지 말고 물을 보세요.' },
        steps: [
            step('나 컵은 어떻게 되었나요?', isOver ? '물이 넘쳤어요' : '자리가 남았어요', '나 컵의 위쪽을 보세요.', isOver ? '가의 물이 나에 다 들어가지 못했어요.' : '가의 물이 다 들어가고도 자리가 남아요.', { choices: ['물이 넘쳤어요', '자리가 남았어요'] }),
            step('물이 더 많이 들어가는 컵은 어느 것일까요?', most, isOver ? '나는 넘쳤으니 더 적게 들어가요.' : '나는 자리가 남으니 더 들어갈 수 있어요.', `${withParticle(most, '이')} 더 많이, ${withParticle(least, '이')} 더 적게 담을 수 있어요.`, { choices: ['가', '나'] }),
        ],
        exp: `${isOver ? '나에서 물이 넘쳤으니' : '나에 자리가 남았으니'} ${a}가 더 ${isMore ? '많이' : '적게'} 담을 수 있어요.`,
    };
};
const waterCups = (list) => pic(330, 150, list.flatMap(([w, h, water], i) => [...cup(60 + i * 105, 126, w, h, water), text(60 + i * 105, 141, NAMES[i], { bold: true })]));
const waterLevel = (r) => {
    const isSame = r.bool();
    const order = r.shuffle([0, 1, 2]);
    const water = r.pick([[24, 48, 76], [30, 60, 90], [20, 56, 84]]);
    const list = order.map((k) => (isSame ? [64, 106, water[k]] : [[34, 58, 86][k], 106, 60]));
    const isBig = r.bool();
    const a = NAMES[sortedAt(order, isBig)];
    return {
        q: `물이 가장 ${isBig ? '많이' : '적게'} 담긴 컵은 어느 것일까요?`, pic: waterCups(list), choices: NAMES.slice(0, 3), a,
        why: { [NAMES[sortedAt(order, !isBig)]]: isBig ? '이 컵의 물은 가장 적어요. 반대로 찾았어요.' : '이 컵의 물은 가장 많아요. 반대로 찾았어요.', _: isSame ? '컵의 크기는 같아요. 물의 높이를 견주어 보세요.' : '물의 높이는 같아요. 컵이 얼마나 넓은지 보세요.' },
        steps: [
            step('세 컵에서 무엇이 다른가요?', isSame ? '물의 높이' : '컵의 크기', isSame ? '컵은 모두 똑같아요.' : '물은 모두 같은 높이까지 찼어요.', isSame ? '컵이 같으니 물의 높이만 보면 돼요.' : '물의 높이가 같으니 컵의 크기만 보면 돼요.', { choices: ['물의 높이', '컵의 크기'] }),
            step(isSame ? `물의 높이가 가장 ${isBig ? '높은' : '낮은'} 컵은 어느 것일까요?` : `가장 ${isBig ? '넓은' : '좁은'} 컵은 어느 것일까요?`, a, '세 컵을 하나씩 견주어 보세요.', `${withParticle(a, '이')} 가장 ${isBig ? '많아요' : '적어요'}.`, { choices: NAMES.slice(0, 3) }),
        ],
        exp: isSame ? `컵이 같으면 물의 높이가 ${isBig ? '높을수록 많아요' : '낮을수록 적어요'}. ${a}예요.` : `물의 높이가 같으면 ${isBig ? '넓은 컵에 물이 더 많아요' : '좁은 컵에 물이 더 적어요'}. ${a}예요.`,
    };
};
const lesson4 = {
    warm: [countTiles],
    explore: {
        say: '가 컵에 가득 담은 물을 나 컵에 부어 보세요.', q: '물을 더 많이 담을 수 있는 컵은 어느 것일까요?',
        tap: { label: '나 컵에 붓기', n: 1, pic: (k) => pouring([36, 110], [84, 76], false, k === 1) },
        choices: ['가', '나'], a: '나', why: { 가: '가는 키가 크지만 나에 다 붓고도 자리가 남았어요.' }, exp: '나에는 자리가 남으니 더 담을 수 있어요.',
    },
    show: [
        { say: '물을 부었더니 나에 자리가 남았어요.', pic: pouring([36, 110], [84, 76], false), eq: '나: 더 많다   가: 더 적다' },
        { say: '나에서 물이 넘치면 가가 더 많이 담을 수 있어요.', pic: pouring([84, 76], [36, 110], true), eq: '가: 더 많다   나: 더 적다' },
        { say: '컵이 같으면 물이 높이 찬 쪽이 더 많아요.', pic: waterCups([[64, 106, 30], [64, 106, 60], [64, 106, 90]]), eq: '다: 가장 많다   가: 가장 적다' },
        { say: '물의 높이가 같으면 넓은 컵에 물이 더 많아요.', pic: waterCups([[34, 106, 60], [58, 106, 60], [86, 106, 60]]), eq: '다: 가장 많다   가: 가장 적다' },
        { say: '작은 컵에 옮겨 담아 몇 컵인지 세어도 돼요.', pic: pic(330, 110, [['가', 4], ['나', 6]].flatMap(([name, n], i) => [text(20, 28 + i * 52, name, { bold: true }), ...range(n).flatMap((k) => cup(62 + k * 46, 44 + i * 52, 28, 32, 24))])), eq: '나: 더 많다' },
    ],
    make: [pour, waterLevel],
    types: ['g1-compare-area:4'],
    remember: '키만 보지 말고 물이 얼마나 들어가는지 봐요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
