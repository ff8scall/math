import { ball, balance, boxSolid, can, card, circle, cross, curve, LABELS, line, lyingCan, part, path, rect, scene, tenFrame, text } from '../draw.js';
import { range, sum } from '../numbers.js';

export const ORDER_WORDS = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째'];
const dots = (n, x, y, { gap = 44, r = 16, perRow = 5, fill = 'a' } = {}) => range(n).map((i) => circle(x + (i % perRow) * gap, y + Math.floor(i / perRow) * gap, r, fill));
const labelled = (list) => list.map((_, i) => LABELS[i]);

// --- 9까지의 수
const countPaint = {
    id: 'g1-count-paint', name: '수만큼 칠하기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const answer = level === 1 ? rand.int(1, 5) : level === 2 ? rand.int(6, 9) : rand.int(2, 9);
        const step = rand.pick([1, -1]);
        const start = level === 3 ? answer - step : answer;
        const [isUp, n] = start > 9 ? [true, answer - 1] : [step === 1, start];
        const isRound = rand.bool();
        const name = isRound ? '동그라미' : '네모';
        const shape = (x, y) => (isRound ? circle(x, y, 23, 'white') : rect(x - 22, y - 22, 44, 44, 'white'));
        return {
            q: level === 3 ? `${name}를 ${n}보다 1만큼 더 ${isUp ? '큰' : '작은'} 수만큼 칠하세요.` : `${name}를 ${answer}개 칠하세요.`, input: 'parts',
            figure: scene(280, 120, range(10).map((i) => part(i, shape(28 + (i % 5) * 56, 30 + Math.floor(i / 5) * 58), `${i + 1}번째 ${name}`)), { mm: 70 }),
            given: { n, isUp }, solution: range(answer), ans: `${answer}개`,
            exp: level === 3 ? `${n} 바로 ${isUp ? '뒤' : '앞'}의 수는 ${answer}이에요.` : `하나부터 ${answer}까지 세면서 칠해요.`,
            hint: level === 3 ? `${n}의 바로 ${isUp ? '뒤' : '앞'}에 어떤 수가 오나요?` : '하나, 둘, 셋 소리 내어 세면서 칠해 보세요.',
        };
    },
};
const ordinal = {
    id: 'g1-ordinal', name: '몇째인지 찾기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const [front, back] = rand.until(() => [rand.int(2, 6), rand.int(2, 6)], ([a, b]) => a + b <= 10);
            const total = front + back - 1;
            const child = (x, mine) => circle(x, 40, 13, mine ? 'b' : 'white');
            const width = total * 32;
            return {
                q: `민지는 앞에서 ${ORDER_WORDS[front]}, 뒤에서 ${ORDER_WORDS[back]}예요. 모두 몇 명일까요?`, input: 'number', unit: '명',
                figure: scene(320, 80, [text(22, 14, '앞'), text(298, 14, '뒤')], {
                    mm: 76, after: range(total).map((i) => child(160 - width / 2 + 16 + i * 32, i === front - 1)),
                    help: [text(160, 68, '민지를 두 번 세지 않게 조심해요', { size: 13, tone: 'help' })],
                }),
                given: { front, back }, solution: String(total), ans: `${total}명`,
                exp: `민지 앞에 ${front - 1}명, 뒤에 ${back - 1}명이 있고 민지까지 더하면 ${total}명이에요.`,
                hint: '동그라미로 줄을 그려 보세요. 민지는 한 번만 그려요.',
            };
        }
        const n = rand.int(5, 6);
        const k = rand.until(() => rand.int(level === 1 ? 1 : 2, n - 1), (v) => v * 2 !== n + 1);
        const isStack = level === 3;
        const side = isStack ? rand.pick(['위', '아래']) : level === 1 || rand.int(1, 4) === 1 ? '왼쪽' : '오른쪽';
        const at = side === '왼쪽' || side === '위' ? k - 1 : n - k;
        const items = isStack
            ? [text(120, 12, '위'), ...range(n).map((i) => part(i, rect(60, 24 + i * 34, 120, 34, 'white'), `위에서 ${i + 1}번째 서랍`)), ...range(n).map((i) => circle(120, 41 + i * 34, 3, 'dark')), text(120, 38 + n * 34, '아래')]
            : [text(26, 14, '왼쪽'), text(n * 50 - 6, 14, '오른쪽'), ...range(n).map((i) => part(i, rect(10 + i * 50, 30, 48, 48, 'white'), `왼쪽에서 ${i + 1}번째 칸`))];
        return {
            q: `${side}에서 ${ORDER_WORDS[k]} ${isStack ? '서랍' : '칸'}을 칠하세요.`, input: 'parts', places: 'exact',
            figure: isStack ? scene(240, 50 + n * 34, items, { mm: 46, px: 260 }) : scene(n * 50 + 20, 88, items, { mm: 72 }),
            given: { n, k, side }, solution: [at], ans: `${side}에서 ${ORDER_WORDS[k]}`,
            exp: `${side}부터 하나씩 세면 ${ORDER_WORDS[k]} 자리는 한 곳뿐이에요.`,
            hint: '어느 쪽에서 세기 시작하는지 먼저 짚어 보세요.',
        };
    },
};
const numberOrder = {
    id: 'g1-number-order', name: '수의 순서와 크기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 1) {
            const from = rand.int(0, 5);
            const blank = rand.int(1, 4);
            const answer = from + blank;
            return {
                q: '순서에 맞게 빈 곳에 알맞은 수를 쓰세요.', input: 'number',
                figure: scene(310, 60, range(5).flatMap((i) => [circle(35 + i * 60, 30, 24, i === blank ? 'mark' : 'white'), text(35 + i * 60, 31, i === blank ? '?' : from + i, { size: 20, bold: true })]), { mm: 72 }),
                given: { from, blank }, solution: String(answer), ans: String(answer), exp: `${answer - 1} 다음 수는 ${answer}이에요.`, hint: '첫 수부터 차례로 읽어 보세요.',
            };
        }
        if (level === 2) {
            const n = rand.pick([1, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
            return { q: `${n}보다 1만큼 더 작은 수는 무엇일까요?`, input: 'number', given: { n }, solution: String(n - 1), ans: String(n - 1), exp: `${n} 바로 앞의 수는 ${n - 1}이에요.`, hint: `0부터 ${n}까지 차례로 세어 보세요.` };
        }
        if (level === 3) {
            const numbers = rand.shuffle(range(10)).slice(0, 4);
            const isUp = rand.bool();
            const solution = [...numbers].sort((a, b) => (isUp ? a - b : b - a)).map(String);
            return { q: `${isUp ? '작은' : '큰'} 수부터 차례대로 누르세요.`, input: 'order', choices: numbers.map(String), given: { isUp }, solution, ans: solution.join(', '), exp: `0부터 9까지 셀 때 먼저 나오는 수가 더 작아요.`, hint: '0부터 9까지 세면서 먼저 나오는 수를 찾아보세요.' };
        }
        const [low, high] = rand.until(() => [rand.int(0, 6), rand.int(3, 9)], ([a, b]) => b - a >= 3 && b - a <= 5);
        const inside = range(high - low - 1, low + 1);
        const others = [low, high, ...rand.shuffle(range(10).filter((v) => v < low || v > high))].slice(0, 8 - inside.length);
        const choices = [...inside, ...others].sort((a, b) => a - b).map(String);
        return { q: `${low}보다 크고 ${high}보다 작은 수를 모두 누르세요.`, input: 'pick', choices, given: { low, high }, solution: inside.map(String), ans: inside.join(', '), exp: `${low}과 ${high}은 들어가지 않아요.`, hint: `${low} 다음 수부터 세어 보세요.` };
    },
};

// --- 가르기와 모으기
const SPOTS = { 1: [[0, 0]], 2: [[-8, 0], [8, 0]], 3: [[-9, 7], [9, 7], [0, -8]], 4: [[-8, -8], [8, -8], [-8, 8], [8, 8]], 5: [[-10, -10], [10, -10], [-10, 10], [10, 10], [0, 0]] };
const bubble = (x, y, value, asDots) => [circle(x, y, 27, value === '?' ? 'mark' : 'white'), ...(asDots && SPOTS[value] ? SPOTS[value].map(([a, b]) => circle(x + a, y + b, 4.5, 'dark')) : [text(x, y + 1, value, { size: 20, bold: true })])];
export const bond = (x, y, top, [left, right], asDots) => [line(x, y, x - 50, y + 78), line(x, y, x + 50, y + 78), ...bubble(x, y, top, asDots), ...bubble(x - 50, y + 78, left, asDots), ...bubble(x + 50, y + 78, right, asDots)];
const splitNumber = {
    id: 'g1-split', name: '가르기와 모으기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const total = rand.int(6, 9);
            const middle = rand.int(3, total - 1);
            const [a, b] = [total - middle, rand.int(1, middle - 1)];
            const answer = middle - b;
            return {
                q: '두 번 갈랐어요. ?에 알맞은 수를 쓰세요.', input: 'number',
                figure: scene(260, 230, [line(150, 112, 100, 190), line(150, 112, 200, 190), ...bond(100, 34, total, [a, '㉠']), ...bubble(150, 112, '㉠'), ...bubble(100, 190, b), ...bubble(200, 190, '?')], { mm: 50, px: 290 }),
                given: { total, a, b }, solution: String(answer), ans: String(answer), exp: `${total}은 ${a}과 ${middle}, ${middle}은 ${b}과 ${answer}으로 가를 수 있어요.`, hint: '㉠에 들어갈 수를 먼저 구해 보세요.',
            };
        }
        const total = level === 1 ? rand.int(2, 5) : level === 2 ? rand.int(6, 9) : 10;
        const a = rand.int(1, total - 1);
        const b = total - a;
        const askTop = level !== 3 && rand.bool();
        const isRight = rand.bool();
        const answer = askTop ? total : b;
        return {
            q: `${askTop ? '모으기' : '가르기'}를 했어요. ?에 알맞은 수를 쓰세요.`, input: 'number',
            figure: scene(200, 150, bond(100, 34, askTop ? '?' : total, askTop ? [a, b] : isRight ? [a, '?'] : ['?', a], level === 1), { mm: 44, px: 240 }),
            given: { total: askTop ? null : total, a, b: askTop ? b : null }, solution: String(answer), ans: String(answer), exp: `${total}은 ${a}과 ${b}으로 가를 수 있고, ${a}과 ${b}을 모으면 ${total}이에요.`,
            hint: askTop ? '두 수를 이어서 세어 보세요.' : `손가락을 ${total}개 펴고 ${a}개를 접어 보세요.`,
        };
    },
};
const joinPairs = {
    id: 'g1-join-pairs', name: '모아서 그 수가 되는 것', levels: [2, 3, 4],
    generate: (rand, level) => {
        const total = rand.int(6, 9);
        const size = level === 4 ? 3 : 2;
        const max = level === 2 ? 5 : 8;
        const all = level === 4
            ? range(6, 1).flatMap((a) => range(6, 1).flatMap((b) => range(6, 1).map((c) => [a, b, c])))
            : range(max, 1).flatMap((a) => range(max, 1).map((b) => [a, b]));
        const pickNew = (list, count) => { const seen = new Set(); return rand.shuffle(list).filter((v) => { const key = [...v].sort().join(); return !seen.has(key) && seen.add(key); }).slice(0, count); };
        const right = pickNew(all.filter((v) => sum(v) === total), rand.int(2, 3));
        const wrong = pickNew(all.filter((v) => Math.abs(sum(v) - total) === 1), 5 - right.length);
        const cards = rand.shuffle([...right, ...wrong]);
        const solution = labelled(cards).filter((_, i) => sum(cards[i]) === total);
        const cell = 58;
        return {
            q: `모으면 ${total}이 되는 것을 모두 누르세요.`, input: 'pick',
            choices: cards.map((values, i) => card(LABELS[i], cell * size + 8, 66, values.flatMap((v, k) => [rect(4 + k * cell, 4, cell, 58, 'white'), ...(level === 2 ? SPOTS[v].map(([a, b]) => circle(4 + k * cell + 29 + a * 1.3, 33 + b * 1.3, 5.5, 'dark')) : [text(4 + k * cell + 29, 34, v, { size: 26, bold: true })])]))),
            given: { cards, total }, solution, ans: solution.join(', '), exp: `${right.map((v) => v.join('과 ')).join(', ')}을 모으면 ${total}이에요.`, hint: '카드에 있는 수를 하나씩 이어서 세어 보세요.',
        };
    },
};

// --- 여러 가지 모양
const SOLIDS = ['상자 모양', '둥근기둥 모양', '공 모양'];
const drawSolid = (kind, x, y, w, h) => {
    if (kind === 0) return boxSolid(x, y, w, h);
    if (kind === 1) return can(x + w * 0.12, y, w * 0.76, h);
    const r = Math.min(w, h) / 2;
    return ball(x + w / 2, y + h - r, r);
};
const SHAPES = [
    [(x, y) => boxSolid(x + 20, y + 20, 70, 70), (x, y) => boxSolid(x + 5, y + 50, 100, 40), (x, y) => boxSolid(x + 30, y + 5, 45, 95), (x, y) => boxSolid(x + 32, y + 40, 46, 46)],
    [(x, y) => can(x + 25, y + 15, 60, 80), (x, y) => lyingCan(x + 8, y + 30, 94, 48), (x, y) => can(x + 10, y + 55, 90, 36), (x, y) => can(x + 38, y + 5, 34, 98)],
    [(x, y) => ball(x + 55, y + 55, 45), (x, y) => ball(x + 55, y + 62, 28), (x, y) => ball(x + 55, y + 58, 36)],
];
const THINGS = [
    [['주사위', (x, y) => [...boxSolid(x + 20, y + 20, 70, 70), circle(x + 36, y + 50, 4, 'dark'), circle(x + 56, y + 74, 4, 'dark')]], ['책', (x, y) => [...boxSolid(x + 5, y + 50, 100, 34), line(x + 12, y + 62, x + 70, y + 62, 'thin')]], ['선물 상자', (x, y) => [...boxSolid(x + 15, y + 25, 80, 65), line(x + 47, y + 38, x + 47, y + 90), line(x + 15, y + 64, x + 79, y + 64)]]],
    [['통조림', (x, y) => [...can(x + 25, y + 15, 60, 80), line(x + 25, y + 48, x + 85, y + 48, 'thin'), line(x + 25, y + 70, x + 85, y + 70, 'thin')]], ['북', (x, y) => [...can(x + 10, y + 40, 90, 52), path([[x + 14, y + 80], [x + 30, y + 62], [x + 46, y + 86], [x + 62, y + 66], [x + 78, y + 84], [x + 96, y + 58]], 'thin')]], ['건전지', (x, y) => [...lyingCan(x + 14, y + 34, 84, 40), line(x + 76, y + 34, x + 76, y + 74, 'thin')]]],
    [['농구공', (x, y) => [circle(x + 55, y + 55, 44, 'white'), line(x + 11, y + 55, x + 99, y + 55, 'thin'), line(x + 55, y + 11, x + 55, y + 99, 'thin'), curve(`M${x + 25},${y + 23} Q${x + 48},${y + 55} ${x + 25},${y + 87}`, 'none', 'thin'), curve(`M${x + 85},${y + 23} Q${x + 62},${y + 55} ${x + 85},${y + 87}`, 'none', 'thin')]], ['구슬', (x, y) => [circle(x + 55, y + 62, 26, 'white'), curve(`M${x + 42},${y + 74} Q${x + 48},${y + 50} ${x + 68},${y + 50}`, 'none', 'bold')]]],
];
const sameSolid = {
    id: 'g1-same-solid', name: '같은 모양 모두 찾기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const target = rand.int(0, 2);
        const pool = (level === 3 ? THINGS : SHAPES).map((list) => rand.shuffle(list));
        const count = target === 2 && level === 3 ? 2 : level === 1 ? 2 : rand.int(2, 3);
        const others = rand.shuffle([0, 1, 2].filter((k) => k !== target).flatMap((k) => pool[k].map((shape) => [k, shape]))).slice(0, (level === 1 ? 4 : 6) - count);
        const items = rand.shuffle([...pool[target].slice(0, count).map((shape) => [target, shape]), ...others]);
        const solution = labelled(items).filter((_, i) => items[i][0] === target);
        return {
            q: `${SOLIDS[target]}을 모두 누르세요.`, input: 'pick',
            choices: items.map(([, shape], i) => card(LABELS[i], 110, 110, (level === 3 ? shape[1] : shape)(0, 0))),
            given: { target, kinds: items.map(([k]) => k) }, solution, ans: solution.join(', '),
            exp: ['평평한 부분과 뾰족한 부분이 있으면 상자 모양이에요.', '평평한 부분과 둥근 부분이 모두 있으면 둥근기둥 모양이에요. 누워 있어도 같아요.', '모든 부분이 둥글면 공 모양이에요.'][target],
            hint: '둥근 부분과 평평한 부분이 있는지 살펴보세요. 크기는 달라도 돼요.',
        };
    },
};
const arc = (cx, cy, rx, ry, from, to) => range(21).map((i) => { const a = (from + ((to - from) * i) / 20) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const PEEKS = [
    [[[110, 90], [110, 144]], [[110, 90], [64, 62]], [[110, 90], [156, 62]]],
    [arc(70, 70, 75, 26, -80, 100), [[145, 70], [145, 132]]],
    [arc(140, 122, 70, 70, 183, 272)],
];
const TRAITS = [
    ['잘 쌓을 수 있지만 잘 굴러가지 않아요.', '뾰족한 부분이 있고 모든 부분이 평평해요.', '어느 쪽으로 놓아도 쌓을 수 있어요.'],
    ['세우면 쌓을 수 있고 눕히면 잘 굴러가요.', '평평한 부분과 둥근 부분이 모두 있어요.', '위와 아래가 평평하고 옆은 둥글어요.'],
    ['어느 쪽으로도 잘 굴러가고 쌓을 수 없어요.', '평평한 부분이 하나도 없어요.', '모든 부분이 둥글어요.'],
];
const solidClue = {
    id: 'g1-solid-clue', name: '일부분이나 설명을 보고 찾기', levels: [2, 3],
    generate: (rand, level) => {
        const kind = rand.int(0, 2);
        const base = { input: 'choice', choices: SOLIDS, solution: SOLIDS[kind], ans: SOLIDS[kind], given: { kind } };
        if (level === 3) {
            const trait = rand.pick(TRAITS[kind]);
            return { ...base, q: `"${trait}" 어떤 모양일까요?`, given: { trait }, exp: `이 설명에 맞는 것은 ${SOLIDS[kind]}이에요.`, hint: '세 가지 모양을 하나씩 떠올리며 굴리고 쌓아 보세요.' };
        }
        const [mx, my] = [rand.bool(), rand.bool()];
        const move = ([x, y]) => [mx ? 220 - x : x, my ? 180 - y : y];
        return {
            ...base, q: '구멍으로 보이는 모양은 무엇일까요?',
            figure: scene(220, 180, [rect(10, 10, 200, 160, 'dark'), circle(110, 90, 56, 'white'), ...PEEKS[kind].map((points) => path(points.map(move), 'bold'))], { mm: 50, px: 280 }),
            given: { lines: PEEKS[kind].map((points) => points.map(move)) },
            exp: ['곧은 선 세 개가 뾰족한 곳에서 만나므로 상자 모양이에요.', '둥근 선과 곧은 선이 함께 보이므로 둥근기둥 모양이에요.', '둥근 선만 보이므로 공 모양이에요.'][kind],
            hint: '곧은 선이 보이는지, 뾰족한 곳이 있는지 보세요.',
        };
    },
};
const BUILDS = [
    [[95, 4, 50, 46], [80, 54, 80, 54], [80, 112, 80, 54], [24, 58, 50, 42], [166, 58, 50, 42], [30, 104, 38, 38], [172, 104, 38, 38], [72, 170, 42, 52], [126, 170, 42, 52]],
    [[14, 176, 44, 44], [98, 176, 44, 44], [182, 176, 44, 44], [10, 112, 68, 60], [86, 112, 68, 60], [162, 112, 68, 60], [18, 58, 50, 50], [96, 58, 50, 50], [172, 58, 50, 50]],
    [[8, 164, 68, 56], [86, 164, 68, 56], [164, 164, 68, 56], [48, 106, 64, 54], [128, 106, 64, 54], [20, 118, 26, 40], [194, 118, 26, 40], [90, 50, 60, 52], [102, 8, 38, 38]],
];
const drawBuild = (slots, kinds) => slots.flatMap(([x, y, w, h], i) => (kinds[i] === null ? [] : drawSolid(kinds[i], x, y, w, h)));
const countSolids = {
    id: 'g1-count-solids', name: '만든 모양에서 개수 세기', levels: [2, 3, 4],
    generate: (rand, level) => {
        const slots = rand.pick(BUILDS);
        const make = () => slots.map(() => rand.int(0, 2));
        const count = (kinds) => [0, 1, 2].map((k) => kinds.filter((v) => v === k).length);
        const kinds = rand.until(make, (list) => { const c = count(list); return c.every((n) => n >= 1 && n <= 5) && (level !== 3 || [...c].sort((a, b) => b - a)[0] > [...c].sort((a, b) => b - a)[1]); });
        const counts = count(kinds);
        const figure = scene(240, 228, drawBuild(slots, kinds), { mm: 52, px: 320 });
        const words = SOLIDS.map((name, i) => `${name} ${counts[i]}개`).join(', ');
        if (level === 2) {
            const target = rand.int(0, 2);
            return { q: `${SOLIDS[target]}은 몇 개일까요?`, input: 'number', unit: '개', figure, given: { target, kinds }, solution: String(counts[target]), ans: `${counts[target]}개`, exp: `${words}로 만들었어요.`, hint: '센 모양에 하나씩 표시하면서 세어 보세요.' };
        }
        if (level === 3) {
            const best = SOLIDS[counts.indexOf(Math.max(...counts))];
            return { q: '가장 많이 쓴 모양은 무엇일까요?', input: 'choice', choices: SOLIDS, figure, given: { kinds }, solution: best, ans: best, exp: `${words}이므로 ${best}이 가장 많아요.`, hint: '모양마다 몇 개인지 세어 보세요.' };
        }
        const change = () => { const other = [...kinds]; const i = rand.int(0, 8); other[i] = (other[i] + rand.int(1, 2)) % 3; return other; };
        const wrong = [change()];
        wrong.push(rand.until(change, (list) => count(list).join() !== count(wrong[0]).join()));
        const all = rand.shuffle([kinds, ...wrong]);
        const label = LABELS[all.indexOf(kinds)];
        return { q: `${words}로 만든 것을 고르세요.`, input: 'choice', choices: all.map((list, i) => card(LABELS[i], 240, 228, drawBuild(slots, list))), given: { all, counts }, solution: label, ans: label, exp: `${label}에서 세어 보면 ${words}예요.`, hint: '한 가지 모양의 개수부터 견주어 보세요.' };
    },
};

// --- 덧셈과 뺄셈 (1학기)
const pictureSum = {
    id: 'g1-picture-sum', name: '그림을 보고 덧셈과 뺄셈', levels: [1, 2, 3],
    generate: (rand, level) => {
        const thing = rand.pick(['구슬', '사탕', '딱지', '단추']);
        if (level === 1) {
            const [a, b] = rand.until(() => [rand.int(1, 8), rand.int(0, 8)], ([x, y]) => x + y <= 9);
            return {
                q: `${thing}이 ${a}개 있는데 ${b}개를 더 가져왔어요. 모두 몇 개일까요?`.replace('딱지이', '딱지가').replace('단추이', '단추가'), input: 'number', unit: '개',
                figure: scene(320, 110, [rect(4, 6, 150, 98, 'none', 'thin'), rect(166, 6, 150, 98, 'none', 'thin'), ...dots(a, 22, 28, { gap: 28, r: 11 }), ...dots(b, 184, 28, { gap: 28, r: 11, fill: 'b' })], { mm: 74 }),
                given: { a, b }, solution: String(a + b), ans: `${a + b}개`, exp: `${a} + ${b} = ${a + b}`, hint: `${a} 다음부터 이어서 세어 보세요.`,
            };
        }
        if (level === 2) {
            const a = rand.int(3, 9);
            const b = rand.int(1, a);
            const isCompare = rand.bool();
            const items = isCompare
                ? [text(18, 28, '가'), text(18, 68, '나'), ...dots(a, 48, 28, { gap: 30, r: 12, perRow: 9 }), ...dots(b, 48, 68, { gap: 30, r: 12, perRow: 9, fill: 'b' })]
                : [...dots(a, 30, 28, { gap: 32, r: 13, perRow: 9 }), ...range(b).map((i) => cross(30 + (a - 1 - i) * 32, 28, 15))];
            return {
                q: isCompare ? `가는 ${a}개, 나는 ${b}개예요. 가는 나보다 몇 개 더 많을까요?` : `${thing} ${a}개 가운데 ${b}개를 먹거나 썼어요. 몇 개 남았을까요?`.replace('먹거나 썼어요', thing === '사탕' ? '먹었어요' : '친구에게 주었어요'), input: 'number', unit: '개',
                figure: scene(320, isCompare ? 92 : 56, items, { mm: 74 }),
                given: { a, b }, solution: String(a - b), ans: `${a - b}개`, exp: `${a} - ${b} = ${a - b}`, hint: isCompare ? '하나씩 짝을 지으면 짝이 없는 것이 몇 개인가요?' : '/ 표시가 없는 것을 세어 보세요.',
            };
        }
        const [a, b] = rand.until(() => [rand.int(1, 7), rand.int(1, 7)], ([x, y]) => x !== y && x + y <= 9);
        const t = a + b;
        const right = [`${a} + ${b} = ${t}`, `${b} + ${a} = ${t}`, `${t} - ${a} = ${b}`, `${t} - ${b} = ${a}`];
        const used = [a, b, t];
        const wrong = rand.shuffle(range(8, 1).flatMap((x) => range(8, 1).filter((y) => x + y <= 9 && Math.abs(x + y - t) <= 1).flatMap((y) => [`${x} + ${y} = ${x + y}`, `${x + y} - ${y} = ${x}`]))).filter((e) => { const n = e.match(/\d+/g).map(Number); return !n.every((v) => used.includes(v)); });
        const chosen = rand.shuffle(right).slice(0, 3);
        const choices = rand.shuffle([...chosen, ...wrong.slice(0, 2)]);
        const solution = choices.filter((c) => chosen.includes(c));
        return {
            q: '그림에 맞는 식을 모두 누르세요.', input: 'pick', choices,
            figure: scene(320, 50, range(t).map((i) => circle(24 + i * 34, 25, 14, i < a ? 'a' : 'b')), { mm: 74 }),
            given: { a, b }, solution, ans: solution.join(', '), exp: `모두 ${t}개이고 색깔별로 ${a}개와 ${b}개예요.`, hint: '모두 몇 개인지, 색깔마다 몇 개인지 세어 보세요.',
        };
    },
};
const onPan = (s) => (x, y) => [text(x, y - 13, s, { size: 19, bold: true })];
const blankSum = {
    id: 'g1-blank-sum', name: '□와 기호 넣기', levels: [2, 3, 4],
    generate: (rand, level) => {
        if (level === 2) {
            const total = rand.int(3, 9);
            const a = rand.int(1, total - 1);
            return {
                q: `${a} + □ = ${total}에서 □에 알맞은 수를 쓰세요.`, input: 'number',
                figure: scene(320, 50, range(total).map((i) => circle(24 + i * 34, 25, 14, i < a ? 'a' : 'white', i < a ? 'line' : 'dash')), { mm: 74 }),
                given: { a, total }, solution: String(total - a), ans: String(total - a), exp: `${a} + ${total - a} = ${total}`, hint: '빈 동그라미가 몇 개인지 세어 보세요.',
            };
        }
        if (level === 3) {
            const [a, b] = rand.until(() => [rand.int(1, 9), rand.int(1, 9)], ([x, y]) => x >= y || x + y <= 9);
            const isPlus = a + b <= 9 && (a < b || rand.bool());
            const c = isPlus ? a + b : a - b;
            return { q: `${a} ○ ${b} = ${c}에서 ○에 알맞은 기호를 고르세요.`, input: 'choice', choices: ['+', '-'], given: { a, b, c }, solution: isPlus ? '+' : '-', ans: isPlus ? '+' : '-', exp: `${a} ${isPlus ? '+' : '-'} ${b} = ${c}`, hint: `${a}보다 ${c}이 큰가요, 작은가요?` };
        }
        const total = rand.int(4, 9);
        const a = rand.int(1, total - 1);
        const c = rand.until(() => rand.int(1, total), (v) => v !== a && v !== total - a);
        const answer = total - c;
        return {
            q: `양쪽이 같아지게 □에 알맞은 수를 쓰세요. ${a} + ${total - a} = ${c} + □`, input: 'number',
            figure: scene(300, 110, balance(20, 102, 260, onPan(`${a} + ${total - a}`), onPan(`${c} + □`)), { mm: 66 }),
            given: { a, b: total - a, c }, solution: String(answer), ans: String(answer), exp: `왼쪽이 ${total}이므로 오른쪽도 ${c} + ${answer} = ${total}이에요.`, hint: '= 표시는 양쪽이 같다는 뜻이에요. 왼쪽부터 계산해 보세요.',
        };
    },
};
export const makeTen = (id) => ({
    id, name: '10 만들기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const n = rand.int(1, 9);
        const rest = 10 - n;
        if (level === 3) {
            if (rand.bool()) return { q: `10 - ${n}은 얼마일까요?`, input: 'number', figure: scene(240, 108, tenFrame(10, 10, 10), { mm: 56, after: range(n).map((i) => cross(32 + ((9 - i) % 5) * 44, 32 + Math.floor((9 - i) / 5) * 44, 17)) }), given: { n }, solution: String(rest), ans: String(rest), exp: `10은 ${n}과 ${rest}으로 가를 수 있어요.`, hint: `10개에서 ${n}개를 지워 보세요.` };
            const right = rand.shuffle(range(5, 1)).slice(0, rand.int(2, 3)).map((a) => (rand.bool() ? [a, 10 - a] : [10 - a, a]));
            const wrong = rand.shuffle(range(7, 2)).slice(0, 5 - right.length).map((a) => [a, 10 - a + (a === 2 ? -1 : rand.pick([1, -1]))]).map(([a, b]) => (b > 9 ? [a, b - 2] : [a, b]));
            const pairs = rand.shuffle([...right, ...wrong]);
            const name = ([a, b]) => `${a} + ${b}`;
            const solution = pairs.filter(([a, b]) => a + b === 10).map(name);
            return { q: '10이 되는 식을 모두 누르세요.', input: 'pick', choices: pairs.map(name), given: {}, solution, ans: solution.join(', '), exp: '두 수를 모아 10이 되는지 하나씩 확인해요.', hint: '앞의 수 다음부터 10까지 세어 보세요.' };
        }
        return {
            q: level === 1 ? '빈칸은 몇 칸일까요?' : '10이 되도록 빈칸을 칠하세요.', ...(level === 1 ? { input: 'number', unit: '칸' } : { input: 'parts' }),
            figure: scene(240, 108, tenFrame(10, 10, level === 1 ? n : Math.max(n, 1), { paint: level === 2 }), { mm: 56 }),
            given: { n }, solution: level === 1 ? String(rest) : range(rest, n), ans: `${rest}칸`, exp: `${n} + ${rest} = 10`, hint: `${n} 다음 수부터 10까지 세어 보세요.`,
        };
    },
});

// --- 비교하기
const compareLength = {
    id: 'g1-compare-length', name: '길이와 높이 견주기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const names = ['가', '나', '다'];
        if (level === 4) {
            const shapes = rand.shuffle([0, 1, 2]);
            const ask = rand.pick(['긴', '짧은']);
            const bends = [1, 3, 6];
            const row = (y, k) => path([[60, y], ...range(bends[k], 1).map((i) => [60 + (200 * i) / (bends[k] + 1), y + (i % 2 ? -1 : 1) * (k === 0 ? 0 : 20)]), [260, y]], 'bold');
            const answer = names[shapes.indexOf(ask === '긴' ? 2 : 0)];
            return {
                q: `양 끝을 맞춘 끈이에요. 가장 ${ask} 끈은 어느 것일까요?`, input: 'choice', choices: names,
                figure: scene(290, 190, shapes.flatMap((k, i) => [text(24, 35 + i * 60, names[i], { bold: true }), row(35 + i * 60, k)]), { mm: 66 }),
                given: { bends: shapes.map((k) => (k === 0 ? 0 : bends[k])), ask }, solution: answer, ans: answer, exp: '양 끝이 맞으면 많이 구부러진 끈일수록 더 길어요.', hint: '끈을 곧게 펴면 어떻게 될까요?',
            };
        }
        const count = level === 1 ? 2 : 3;
        const lengths = rand.shuffle(range(6, 3)).slice(0, count);
        const starts = level === 3
            ? rand.until(() => lengths.map(() => rand.int(0, 5)), (s) => s.every((v, i) => v + lengths[i] <= 9) && new Set(s).size > 1 && s.map((v, i) => v + lengths[i]).indexOf(Math.max(...s.map((v, i) => v + lengths[i]))) !== lengths.indexOf(Math.max(...lengths)))
            : lengths.map(() => 0);
        const isTall = level === 1 && rand.bool();
        const items = isTall
            ? lengths.flatMap((n, i) => [...range(n).map((k) => rect(70 + i * 90, 170 - k * 19, 44, 19, i ? 'b' : 'a')), text(92 + i * 90, 206, names[i], { bold: true })])
            : lengths.flatMap((n, i) => [text(16, 28 + i * 44, names[i], { bold: true }), rect(40 + starts[i] * 28, 14 + i * 44, n * 28, 26, ['a', 'b', 'c'][i])]);
        const guide = level === 3 ? range(10).map((i) => line(40 + i * 28, 6, 40 + i * 28, 6 + count * 44, 'thin')) : [];
        const figure = isTall ? scene(260, 218, items, { mm: 44, px: 270 }) : scene(300, count * 44 + 12, [...guide, ...items], { mm: 70 });
        if (level === 2) {
            const isShort = rand.bool();
            const solution = [...names].sort((a, b) => (isShort ? 1 : -1) * (lengths[names.indexOf(a)] - lengths[names.indexOf(b)]));
            return { q: `${isShort ? '짧은' : '긴'} 것부터 차례대로 누르세요.`, input: 'order', choices: names, figure, given: { lengths, isShort }, solution, ans: solution.join(', '), exp: '왼쪽 끝이 맞으면 오른쪽 끝을 보고 견주어요.', hint: '오른쪽으로 가장 멀리 나간 것은 어느 것인가요?' };
        }
        const ask = isTall ? rand.pick(['높은', '낮은']) : rand.pick(['긴', '짧은']);
        const isBig = level === 3 || ask === '긴' || ask === '높은';
        const word = level === 3 ? '가장 긴' : `더 ${ask}`;
        const answer = names[lengths.indexOf(isBig ? Math.max(...lengths) : Math.min(...lengths))];
        return {
            q: `${word} 것은 어느 것일까요?`, input: 'choice', choices: names.slice(0, count), figure, given: { lengths, isBig }, solution: answer, ans: answer,
            exp: level === 3 ? `칸을 세면 ${lengths.map((n, i) => `${names[i]} ${n}칸`).join(', ')}이에요.` : '한쪽 끝을 맞추고 다른 쪽 끝을 견주어요.', hint: level === 3 ? '왼쪽 끝이 맞지 않아요. 칸을 세어 보세요.' : '맞추어 놓은 끝의 반대쪽을 보세요.',
        };
    },
};
const boxNamed = (name, size) => (x, y) => [rect(x - size / 2, y - size, size, size, 'soft'), text(x, y - size / 2, name, { bold: true, size: 16 })];
const compareWeight = {
    id: 'g1-compare-weight', name: '무게 견주기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 1) {
            const tilt = rand.pick([1, -1]);
            const ask = rand.pick(['무거운', '가벼운']);
            const sizes = [rand.pick([26, 34, 42]), rand.pick([26, 34, 42])];
            const names = rand.shuffle(['가', '나', '다']).slice(0, 2);
            const answer = names[(tilt === 1) === (ask === '무거운') ? 0 : 1];
            return { q: `더 ${ask} 것은 어느 것일까요?`, input: 'choice', choices: [...names].sort(), figure: scene(240, 130, balance(10, 122, 220, boxNamed(names[0], sizes[0]), boxNamed(names[1], sizes[1]), tilt), { mm: 54 }), given: { names, tilt, ask }, solution: answer, ans: answer, exp: '저울에서 아래로 내려간 쪽이 더 무거워요.', hint: '어느 쪽이 아래로 내려갔나요?' };
        }
        const names = ['가', '나', '다'];
        if (level === 2) {
            const counts = rand.shuffle(range(8, 2)).slice(0, 3);
            const ask = rand.pick(['무거운', '가벼운']);
            const answer = names[counts.indexOf(ask === '무거운' ? Math.max(...counts) : Math.min(...counts))];
            return {
                q: `구슬의 무게는 모두 같아요. 가장 ${ask} 것은 어느 것일까요?`, input: 'choice', choices: names,
                figure: scene(320, 190, names.flatMap((name, i) => [rect(20, 12 + i * 60, 40, 40, 'soft'), text(40, 32 + i * 60, name, { bold: true }), text(82, 32 + i * 60, '='), ...range(counts[i]).map((k) => circle(108 + k * 23, 32 + i * 60, 9, 'a'))]), { mm: 70 }),
                given: { counts, ask }, solution: answer, ans: answer, exp: `구슬이 ${counts.join('개, ')}개이므로 답은 ${answer}예요.`, hint: '구슬이 많을수록 더 무거워요.',
            };
        }
        const order = rand.shuffle(names); // heaviest first
        const size = level === 4 ? { [order[0]]: 24, [order[1]]: 34, [order[2]]: 44 } : { 가: 32, 나: 32, 다: 32 };
        const pair = (heavy, light, x) => { const flip = rand.bool(); return [flip ? [light, heavy] : [heavy, light], flip ? -1 : 1, x]; };
        const scales = [pair(order[0], order[1], 0), pair(order[1], order[2], 165)];
        const isHeavy = rand.bool();
        const solution = isHeavy ? order : [...order].reverse();
        return {
            q: `${isHeavy ? '무거운' : '가벼운'} 것부터 차례대로 누르세요.`, input: 'order', choices: names,
            figure: scene(330, 126, scales.flatMap(([[a, b], tilt, x]) => balance(x, 118, 165, boxNamed(a, size[a]), boxNamed(b, size[b]), tilt)), { mm: 78 }),
            given: { scales: scales.map(([pairOf, tilt]) => [pairOf, tilt]), isHeavy }, solution, ans: solution.join(', '), exp: `${order[0]}는 ${order[1]}보다, ${order[1]}는 ${order[2]}보다 무거워요.`, hint: `두 저울에 모두 있는 ${order[1]}를 살펴보세요.`,
        };
    },
};
const TILES = [[[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]], [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]]];
const compareArea = {
    id: 'g1-compare-area', name: '넓이와 담을 수 있는 양', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const names = ['가', '나', '다'];
        if (level === 1) {
            const isSwapped = rand.bool();
            const [big, small] = isSwapped ? ['나', '가'] : ['가', '나'];
            const ask = rand.pick(['넓은', '좁은']);
            const [w, h] = [rand.int(120, 170), rand.int(90, 120)];
            const answer = ask === '넓은' ? big : small;
            return { q: `두 종이를 겹쳤어요. 더 ${ask} 종이는 어느 것일까요?`, input: 'choice', choices: ['가', '나'], figure: scene(200, 140, [rect(10, 10, w, h, 'a'), rect(10, 10 + h - h * 0.55, w * 0.55, h * 0.55, 'b'), text(w - 8, 30, big, { bold: true }), text(10 + w * 0.27, 10 + h * 0.74, small, { bold: true })], { mm: 46, px: 260 }), given: { big, ask }, solution: answer, ans: answer, exp: '겹쳤을 때 남는 부분이 있는 종이가 더 넓어요.', hint: '겹쳤을 때 밖으로 남는 종이를 찾아보세요.' };
        }
        if (level === 2) {
            const shapes = rand.shuffle(TILES).slice(0, 3);
            const isBig = rand.bool();
            const sizes = shapes.map((s) => s.length);
            const answer = names[sizes.indexOf(isBig ? Math.max(...sizes) : Math.min(...sizes))];
            return { q: `가장 ${isBig ? '넓은' : '좁은'} 것은 어느 것일까요?`, input: 'choice', choices: names, figure: scene(400, 112, shapes.flatMap((s, i) => [...s.map(([x, y]) => rect(12 + i * 133 + x * 23, 8 + y * 23, 23, 23, ['a', 'b', 'c'][i])), text(60 + i * 133, 98, names[i], { bold: true })]), { mm: 78 }), given: { sizes, isBig }, solution: answer, ans: answer, exp: `칸을 세면 ${sizes.map((n, i) => `${names[i]} ${n}칸`).join(', ')}이에요.`, hint: '작은 칸이 몇 개인지 세어 보세요.' };
        }
        if (level === 3) {
            const sameGlass = rand.bool();
            const sizes = rand.shuffle([1, 2, 3]);
            const isMost = rand.bool();
            const cup = (k, i) => { const [w, water] = sameGlass ? [60, k * 24] : [24 + k * 20, 60]; const x = 55 + i * 100; return [rect(x - w / 2, 110 - water, w, water, 'a', 'thin'), path([[x - w / 2, 14], [x - w / 2, 110], [x + w / 2, 110], [x + w / 2, 14]], 'bold'), text(x, 128, names[i], { bold: true })]; };
            const answer = names[sizes.indexOf(isMost ? 3 : 1)];
            return { q: `물이 가장 ${isMost ? '많이' : '적게'} 담긴 그릇은 어느 것일까요?`, input: 'choice', choices: names, figure: scene(310, 140, sizes.flatMap(cup), { mm: 66 }), given: { sizes, isMost }, solution: answer, ans: answer, exp: sameGlass ? '그릇이 같으면 물의 높이가 높을수록 많아요.' : '물의 높이가 같으면 그릇이 클수록 물이 많아요.', hint: sameGlass ? '그릇의 크기는 같아요. 물의 높이를 보세요.' : '물의 높이는 같아요. 그릇의 크기를 보세요.' };
        }
        const cups = rand.shuffle(range(7, 3)).slice(0, 3);
        const isMost = rand.bool();
        const solution = [...names].sort((a, b) => (isMost ? -1 : 1) * (cups[names.indexOf(a)] - cups[names.indexOf(b)]));
        const mug = (x, y) => path([[x, y], [x + 3, y + 20], [x + 15, y + 20], [x + 18, y]]);
        return { q: `물을 똑같은 컵에 가득 옮겨 담았어요. 물이 ${isMost ? '많은' : '적은'} 그릇부터 누르세요.`, input: 'order', choices: names, figure: scene(320, 130, names.flatMap((name, i) => [text(20, 25 + i * 42, name, { bold: true }), ...range(cups[i]).map((k) => mug(48 + k * 28, 14 + i * 42))]), { mm: 70 }), given: { cups, isMost }, solution, ans: solution.join(', '), exp: `컵이 ${cups.join('개, ')}개예요.`, hint: '컵이 많을수록 물이 많이 들어 있던 그릇이에요.' };
    },
};

export const units11 = {
    '/grade/1/number-counting': [countPaint, ordinal, numberOrder],
    '/grade/1/decomposer': [splitNumber, joinPairs, makeTen('g1-split-ten')],
    '/grade/1/solid-shapes': [sameSolid, solidClue, countSolids],
    '/grade/1/compare': [compareLength, compareWeight, compareArea],
};
export const firstSums = [pictureSum, blankSum];
