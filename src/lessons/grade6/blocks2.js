import { arrow, blocks, card, line, part, pic, range, rect, sum, text, withParticle } from '../kit.js';

// --- 1. 어느 방향에서 본 모양
// Three things stand on a floor of 3 x 3: things = [{ icon, name, r, c }], row 0 at the back
const SIDES = ['앞', '오른쪽', '뒤', '왼쪽'];
const seenFrom = (things, side) => things.map((thing) => {
    const { r, c } = thing;
    const [at, far] = [[c, 2 - r], [2 - r, 2 - c], [2 - c, r], [r, c]][side];
    return { ...thing, at, far };
}).sort((a, b) => a.at - b.at);
const photo = (things, side, x = 0, y = 0) => [
    rect(x + 2, y + 2, 132, 72, 'white'), line(x + 2, y + 44, x + 134, y + 44, 'thin'),
    // The far ones first, so that a near one is never covered
    ...[...seenFrom(things, side)].sort((a, b) => b.far - a.far).map(({ icon, at, far }) => text(x + 26 + at * 42, y + [46, 39, 34][far], icon, { size: [36, 26, 18][far] })),
];
const floor = (things, side) => {
    const [x, y, s] = [50, 44, 34];
    const mid = s * 1.5;
    const end = s * 3;
    const arrows = [[x + mid, y + end + 24, x + mid, y + end + 4], [x + end + 28, y + mid, x + end + 4, y + mid], [x + mid, y - 24, x + mid, y - 4], [x - 28, y + mid, x - 4, y + mid]];
    const names = [[x + mid, y + end + 33], [x + end + 22, y + mid - 16], [x + mid, y - 33], [x - 24, y + mid - 16]];
    return [
        rect(x, y, end, end, 'soft'),
        ...range(2).flatMap((i) => [line(x, y + (i + 1) * s, x + end, y + (i + 1) * s, 'thin'), line(x + (i + 1) * s, y, x + (i + 1) * s, y + end, 'thin')]),
        ...things.map(({ icon, r, c }) => text(x + (c + 0.5) * s, y + (r + 0.5) * s, icon, { size: 24 })),
        ...SIDES.flatMap((name, i) => (side === undefined || side === i ? [text(...names[i], name, { size: 14, bold: true })] : [])),
        ...(side === undefined ? [] : arrow(...arrows[side], 'bold')),
    ];
};
const PHOTO = [text(264, 44, '찍은 사진', { size: 13 })];
const roomPic = (things, side, hasPhoto) => (hasPhoto ? pic(334, 190, [...floor(things, side), ...photo(things, side, 197, 58), ...PHOTO]) : pic(204, 190, floor(things, side), { px: 240 }));
const ICONS = [['🌳', '나무'], ['🏠', '집'], ['🚗', '자동차']];
const makeRoom = (r) => {
    // Neither the same order from the front and the left nor its reverse, so all four photos differ
    const rows = r.pick([[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1]]);
    return r.shuffle(ICONS).map(([icon, name], c) => ({ icon, name, r: rows[c], c }));
};
const namesOf = (r, things) => r.shuffle(things.map(({ name }) => name));
const lookSteps = (r, things, side) => {
    const seen = seenFrom(things, side);
    const near = seen.find(({ far }) => far === 0).name;
    return [
        { q: `${SIDES[side]}에 서면 가장 가까이 있는 것은 무엇일까요?`, pic: roomPic(things, side), choices: namesOf(r, things), a: near, why: { _: `“${SIDES[side]}”${side === 2 ? '라고' : '이라고'} 쓴 쪽의 줄에 놓인 것을 찾아요.` }, exp: '가까이 있는 것은 사진에서 크게 보여요.' },
        { q: '화살표 방향을 바라보면 맨 왼쪽에 무엇이 보일까요?', pic: roomPic(things, side), choices: namesOf(r, things), a: seen[0].name, why: { [seen[2].name]: '그것은 오른손 쪽에 있어요. 화살표처럼 바라보고 서 있다고 생각해요.', _: '내가 화살표 끝을 보고 서 있다고 생각하고 왼손 쪽을 찾아요.' }, exp: `왼쪽부터 ${seen.map(({ name }) => name).join(', ')} 순서로 보여요.` },
    ];
};
const pickPhoto = (r) => {
    const things = makeRoom(r);
    const side = r.int(0, 3);
    const order = r.shuffle(range(4));
    const label = (i) => '가나다라'[order.indexOf(i)];
    const seen = seenFrom(things, side);
    return {
        q: `${SIDES[side]}에서 찍은 사진은 어느 것일까요?`, pic: roomPic(things), choices: order.map((i, k) => card('가나다라'[k], 136, 76, photo(things, i))), a: label(side),
        why: {
            [label((side + 2) % 4)]: '왼쪽과 오른쪽이 뒤바뀌었어요. 맞은편에서 본 모습이에요.',
            _: `${SIDES[side]}에 서면 무엇이 가장 가까이 크게 보일지 생각해 보세요.`,
        },
        steps: lookSteps(r, things, side),
        exp: `${SIDES[side]}에서 보면 왼쪽부터 ${seen.map(({ name }) => name).join(', ')} 순서로 보이고, 가까운 것이 크게 보여요.`,
    };
};
const pickPlace = (r) => {
    const things = makeRoom(r);
    const side = r.int(0, 3);
    const seen = seenFrom(things, side);
    const near = seen.find(({ far }) => far === 0);
    return {
        q: '어느 쪽에서 찍은 사진일까요?', pic: pic(334, 190, [...floor(things), ...photo(things, side, 197, 58), ...PHOTO]), choices: SIDES, a: SIDES[side],
        why: { [SIDES[(side + 2) % 4]]: '맞은편이에요. 거기서 보면 왼쪽과 오른쪽이 반대로 보여요.', _: '사진에서 가장 크게 보이는 것이 어느 쪽 줄에 있는지 찾아보세요.' },
        steps: [
            { q: '사진에서 가장 크게 보이는 것은 무엇일까요?', choices: namesOf(r, things), a: near.name, why: { _: '사진에서 크기를 견주어 보세요.' }, exp: '크게 보이는 것이 사진을 찍은 자리에서 가장 가까워요.' },
            { q: `${withParticle(near.name, '이')} 가장 가깝고 왼쪽부터 ${seen.map(({ name }) => name).join(', ')} 순서로 보이는 쪽은 어디일까요?`, choices: SIDES, a: SIDES[side], why: { _: '그쪽에 서서 바라볼 때 내 왼손 쪽에 무엇이 있는지 확인해요.' }, exp: `${SIDES[side]}에 서서 보면 사진과 똑같아요.` },
        ],
        exp: `가장 가까운 것이 크게 보여요. ${SIDES[side]}에서는 왼쪽부터 ${seen.map(({ name }) => name).join(', ')} 순서예요.`,
    };
};
const ROOM = [{ icon: '🌳', name: '나무', r: 2, c: 0 }, { icon: '🏠', name: '집', r: 0, c: 1 }, { icon: '🚗', name: '자동차', r: 1, c: 2 }];
const lesson1 = {
    warm: [{ q: '친구와 마주 보고 서 있어요. 내 오른쪽에 있는 나무는 친구에게 어느 쪽에 있을까요?', choices: ['왼쪽', '오른쪽'], a: '왼쪽', why: { 오른쪽: '마주 보면 방향이 반대가 돼요. 친구 자리에 서 있다고 생각해 보세요.' }, exp: '마주 보는 사람에게는 왼쪽과 오른쪽이 반대로 보여요.' }],
    explore: {
        say: '사진기를 옮겨 가며 어떻게 보이는지 살펴보세요.', q: '집이 사진의 맨 오른쪽에 나오는 자리를 찾아 멈추세요.',
        slide: { min: 0, max: 3, start: 0, name: '사진기 옮기기', pic: (v) => roomPic(ROOM, v, true), label: (v) => `${SIDES[v]}에서 찍기` },
        a: 1, why: { 0: '여기서는 집이 가운데에 보여요. 사진기를 더 옮겨 보세요.', 2: '여기서도 집이 가운데예요. 사진기를 더 옮겨 보세요.', 3: '여기서는 집이 맨 왼쪽이에요. 맞은편으로 가 보세요.', _: '사진의 맨 오른쪽을 보며 옮겨 보세요.' }, exp: '오른쪽에서 보면 뒤에 있던 집이 맨 오른쪽에 보여요.',
    },
    show: [
        { say: '앞에서 찍으면 왼쪽부터 나무, 집, 자동차 순서로 보여요.', pic: roomPic(ROOM, 0, true) },
        { say: '뒤에서 찍으면 순서가 거꾸로 돼요. 마주 보면 왼쪽과 오른쪽이 바뀌니까요.', pic: roomPic(ROOM, 2, true) },
        { say: '가까이 있는 것은 크게, 멀리 있는 것은 작게 보여요. 뒤에서는 집이 가장 가까워요.', pic: roomPic(ROOM, 2, true) },
        { say: '오른쪽에 서서 화살표 쪽을 보면 앞쪽에 있던 나무가 내 왼손 쪽에 와요.', pic: roomPic(ROOM, 1, true) },
        { say: '그 자리에 내가 서 있다고 생각해요. 가까운 것 하나, 맨 왼쪽 하나만 찾으면 알 수 있어요.', pic: roomPic(ROOM, 3, true), eq: '가까운 것 → 맨 왼쪽 것' },
    ],
    make: [pickPhoto, pickPlace],
    remember: '그 자리에 서 있다고 생각하고, 가장 가까운 것과 맨 왼쪽에 보이는 것을 찾아요.',
};

// --- Stacked cubes. heights[row][column], the last row is in front
const flat = (heights) => heights.flat();
const viewsOf = (heights) => {
    const n = heights.length;
    return { top: flat(heights).map((h) => h > 0), front: range(n).map((c) => Math.max(...heights.map((row) => row[c]))), right: range(n).map((i) => Math.max(...heights[n - 1 - i])) };
};
const isSeen = (heights, r, c) => {
    const h = heights[r][c];
    const isCovered = (dr, dc, up) => range(3).some((k) => (heights[r + dr + k]?.[c + dc + k] ?? 0) >= h + up + k);
    return !isCovered(1, 1, 1) && !(isCovered(1, 0, 1) && isCovered(0, 1, 1));
};
// No nearer column hides even half of its top
const isClear = (heights, r, c) => [[1, 0], [0, 1]].every(([dr, dc]) => range(3).every((k) => (heights[r + dr + k]?.[c + dc + k] ?? 0) < heights[r][c] + 1 + k));
const isJoined = (heights) => {
    const cells = range(9).filter((i) => flat(heights)[i]);
    const seen = new Set([cells[0]]);
    range(9).forEach(() => [...seen].forEach((i) => [i - 3, i + 3, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1].forEach((j) => cells.includes(j) && seen.add(j))));
    return seen.size === cells.length;
};
// Every column can be told from the picture. isAlone: the empty places too.
const makeStack = (r, { isAlone = false, fits = () => true } = {}) => r.until(() => {
    // Which places are used first, then how high each one is
    const places = r.until(() => { const used = r.shuffle(range(9)).slice(0, r.int(4, 6)); return range(3).map((i) => range(3).map((c) => (used.includes(i * 3 + c) ? 1 : 0))); }, (one) => one[0].some(Boolean) && one[2].some(Boolean) && one.some((row) => row[0]) && one.some((row) => row[2]) && isJoined(one));
    return places.map((row) => row.map((h) => h * r.int(1, 3)));
}, (heights) => sum(flat(heights)) <= 11 && Math.max(...flat(heights)) >= 2
    && heights.every((row, i) => row.every((h, c) => (h ? isSeen(heights, i, c) && isClear(heights, i, c) : !isAlone || isSeen(heights, i, c)))) && fits(heights));
const S = 27;
const stackItems = (heights, x = 92, y = 172) => [...blocks(heights, x, y, S), text(x - 54, y - 6, '앞', { size: 14, bold: true }), text(x + 66, y - 6, '오른쪽', { size: 14, bold: true })];
const C = 34;
// The places seen from above. value(i): what is written in place i.
const planItems = (heights, { x = 206, y = 40, value = () => '', soft = () => false, title = '위에서 본 모양' } = {}) => [
    text(x + C * 1.5, y - 14, title, { size: 13 }),
    ...range(9).flatMap((i) => (flat(heights)[i] ? [rect(x + (i % 3) * C, y + Math.floor(i / 3) * C, C, C, soft(i) ? 'a' : 'white'), text(x + (i % 3 + 0.5) * C, y + (Math.floor(i / 3) + 0.5) * C, value(i), { size: 18 })] : [])),
    text(x + C * 1.5, y + C * 3 + 14, '앞', { size: 14, bold: true }),
];
const stackPic = (heights, plan) => pic(330, 186, [...stackItems(heights), ...(plan ? planItems(heights, plan === true ? {} : plan) : [])]);
const wall = (values, x, y, c = C, fill = 'soft') => values.flatMap((h, i) => range(h).map((k) => rect(x + i * c, y + (2 - k) * c, c, c, fill)));

// --- 2. 쌓은 모양과 개수
const layerOf = (heights, layer) => flat(heights).filter((h) => h >= layer).length;
const seenCubes = (heights) => sum(flat(heights).map((h, i) => {
    const [r, c] = [Math.floor(i / 3), i % 3];
    return range(h).filter((k) => k === h - 1 || (heights[r + 1]?.[c] ?? 0) <= k || (heights[r][c + 1] ?? 0) <= k).length;
}));
const countAll = (r) => {
    const heights = makeStack(r);
    const total = sum(flat(heights));
    const cells = layerOf(heights, 1);
    const top = Math.max(...flat(heights));
    const layerStep = (layer) => ({
        q: `${layer}층에는 쌓기나무가 몇 개일까요?`, a: layerOf(heights, layer), unit: '개', pic: stackPic(heights, { value: (i) => (flat(heights)[i] >= layer ? '○' : '') }),
        why: { [cells]: `1층의 수예요. ${layer}층까지 쌓인 자리만 세어요.`, _: `○표가 ${layer}층까지 쌓인 자리예요.` }, exp: `${layer}층까지 쌓인 자리는 ${layerOf(heights, layer)}곳이에요.`,
    });
    return {
        q: '쌓기나무는 모두 몇 개일까요?', pic: stackPic(heights, true), a: total, unit: '개',
        why: {
            [seenCubes(heights)]: '보이는 것만 세었어요. 위에 쌓으려면 그 아래에도 쌓기나무가 있어야 해요.',
            [cells]: '1층만 세었어요. 위로 쌓은 것도 세어요.',
            [total - 1]: '하나가 빠졌어요. 다른 쌓기나무에 가려진 것이 있는지 살펴보세요.',
            _: '위에서 본 모양의 자리마다 몇 층인지 써 보고 모두 더해 보세요.',
        },
        steps: [
            { q: '1층에는 쌓기나무가 몇 개일까요?', a: cells, unit: '개', pic: stackPic(heights, true), why: { _: '위에서 본 모양의 칸 수와 1층의 수가 같아요.' }, exp: `위에서 본 모양이 ${cells}칸이니까 1층은 ${cells}개예요.` },
            layerStep(2),
            ...(top === 3 ? [layerStep(3)] : []),
            { q: '각 층의 수를 모두 더하면 몇 개일까요?', eq: `${range(top, 1).map((k) => layerOf(heights, k)).join(' + ')} = □`, a: total, unit: '개', why: { _: '한 층씩 차례로 더해 보세요.' }, exp: `모두 ${total}개예요.` },
        ],
        exp: `층마다 세면 ${range(top, 1).map((k) => layerOf(heights, k)).join(' + ')} = ${total}이에요.`,
    };
};
const countLayer = (r) => {
    const heights = makeStack(r, { fits: (h) => Math.max(...flat(h)) === 3 && layerOf(h, 2) !== layerOf(h, 3) });
    const layer = r.int(2, 3);
    const answer = layerOf(heights, layer);
    return {
        q: `${layer}층에 놓인 쌓기나무는 몇 개일까요?`, pic: stackPic(heights, true), a: answer, unit: '개',
        why: {
            [layerOf(heights, 1)]: '1층의 수예요. 위로 올라가면 빈자리가 생겨요.',
            [layerOf(heights, 5 - layer)]: `${5 - layer}층의 수예요. 바닥에 닿은 것이 1층이에요.`,
            [sum(flat(heights))]: `전체의 수예요. ${layer}층만 세어요.`,
            _: `바닥부터 세어 ${layer}층 높이에 있는 것만 찾아요. 더 높이 쌓은 자리에도 하나씩 있어요.`,
        },
        steps: [
            { q: '바닥에 닿은 1층은 몇 개일까요?', a: layerOf(heights, 1), unit: '개', why: { _: '위에서 본 모양의 칸을 세어 보세요.' }, exp: '위에서 본 모양의 칸 수와 같아요.' },
            { q: `${layer}층이거나 그보다 높이 쌓은 자리는 몇 곳일까요?`, a: answer, unit: '곳', pic: stackPic(heights, { value: (i) => flat(heights)[i] }), why: { _: `오른쪽 그림에서 ${layer}${layer === 2 ? ' 또는 3' : ''}이 쓰인 칸을 세어 보세요.` }, exp: `그런 자리마다 ${layer}층에 하나씩 있어요.` },
        ],
        exp: `${layer}층까지 쌓인 자리가 ${answer}곳이라 ${answer}개예요.`,
    };
};
const TOWER = [[3, 1, 1], [2, 0, 0], [1, 0, 0]];
const layers = (heights, k) => heights.map((row) => row.map((h) => Math.min(h, k)));
const HIDDEN = [[1, 1], [1, 2]];
const lesson2 = {
    warm: [pickPlace],
    explore: {
        say: '쌓기나무를 한 층씩 쌓아 보세요. 층마다 몇 개인지 살펴보세요.', q: '쌓기나무를 모두 몇 개 썼나요?',
        tap: { label: '한 층 쌓기', n: 3, pic: (k) => pic(330, 186, [...(k ? stackItems(layers(TOWER, k)) : [text(92, 120, '아직 비어 있어요', { size: 14 })]), ...range(k).map((i) => text(256, 130 - i * 36, `${i + 1}층: ${layerOf(TOWER, i + 1)}개`, { size: 17 }))]) },
        a: 8, unit: '개', why: { 5: '1층만 세었어요. 2층과 3층도 더해요.', 7: '하나가 빠졌어요. 층마다 쓴 수를 모두 더해 보세요.', _: '층마다 쓴 수를 모두 더해 보세요.' }, exp: '5 + 2 + 1 = 8이에요.',
    },
    show: [
        { say: '이 모양은 쌓기나무 몇 개일까요? 뒤쪽은 가려져서 잘 보이지 않아요.', pic: pic(230, 130, blocks(HIDDEN, 115, 122, 30)) },
        { say: '뒤에 하나가 숨어 있을 수도, 비어 있을 수도 있어요. 그래서 위에서 본 모양이 필요해요.', pic: pic(320, 118, [rect(40, 28, 34, 34, 'a'), rect(74, 28, 34, 34, 'white'), rect(40, 62, 34, 34, 'white'), rect(74, 62, 34, 34, 'white'), text(74, 12, '숨은 자리가 있을 때', { size: 13 }), rect(212, 28, 34, 34, 'none', 'dash'), rect(246, 28, 34, 34, 'white'), rect(212, 62, 34, 34, 'white'), rect(246, 62, 34, 34, 'white'), text(246, 12, '비어 있을 때', { size: 13 }), text(74, 110, '앞', { size: 13, bold: true }), text(246, 110, '앞', { size: 13, bold: true })]) },
        { say: '위에서 본 모양의 칸 수는 1층의 수와 같아요. 여기는 5칸이니까 1층은 5개예요.', pic: stackPic(TOWER, true), eq: '1층: 5개' },
        { say: '2층까지 쌓인 자리는 2곳, 3층까지 쌓인 자리는 1곳이에요. 층마다 세어 더해요.', pic: stackPic(TOWER, { value: (i) => flat(TOWER)[i] }), eq: '5 + 2 + 1 = 8' },
        { say: '위에 놓인 것이 있으면 그 아래에도 꼭 쌓기나무가 있어요. 안 보여도 세어야 해요.', pic: stackPic(TOWER), eq: '3층이 있으면 1층과 2층도 있어요' },
    ],
    make: [countAll, countLayer],
    types: ['g6-count-blocks:3'],
    remember: '위에서 본 모양으로 1층을 세고, 층마다 센 수를 모두 더해요. 가려진 것도 잊지 않아요.',
};

// --- 3. 위, 앞, 옆에서 본 모양
const board = (x = 212, y = 40, c = C) => range(9).map((i) => part(i, rect(x + (i % 3) * c, y + Math.floor(i / 3) * c, c, c, 'white'), `${3 - Math.floor(i / 3)}층 왼쪽에서 ${(i % 3) + 1}째 칸`));
const cellsOf = (view) => range(9).filter((i) => 3 - Math.floor(i / 3) <= view[i % 3]);
const PLACES = ['맨 왼쪽', '가운데', '맨 오른쪽'];
const paintSide = (r) => {
    const heights = makeStack(r, { isAlone: true, fits: (h) => { const { front, right } = viewsOf(h); return front.join() !== right.join() && front.join() !== [...front].reverse().join() && front.every(Boolean) && right.every(Boolean); } });
    const { front } = viewsOf(heights);
    return {
        q: '쌓기나무를 앞에서 본 모양을 칠하세요.', input: 'parts', places: 'exact', a: cellsOf(front),
        pic: pic(330, 186, [...stackItems(heights), text(212 + C * 1.5, 26, '앞에서 본 모양', { size: 13 }), ...board()]),
        why: (key) => {
            const painted = key.split(',').map(Number);
            const tops = range(3).map((c) => painted.filter((i) => i % 3 === c).length);
            if (tops.join() === [...front].reverse().join()) return '왼쪽과 오른쪽이 바뀌었어요. “앞”이라고 쓴 쪽에서 바라보세요.';
            const wrong = range(3).find((c) => tops[c] !== front[c]);
            if (wrong === undefined) return '층수는 맞아요. 맨 아래 칸부터 빈칸 없이 칠해 보세요.';
            return `${PLACES[wrong]} 줄을 다시 보세요. 앞뒤로 겹친 자리 가운데 가장 높은 층만큼 보여요.`;
        },
        steps: range(3).map((c) => ({
            q: `앞에서 볼 때 ${PLACES[c]} 줄은 가장 높은 곳이 몇 층일까요?`, a: front[c], unit: '층', pic: stackPic(heights, { value: (i) => flat(heights)[i], soft: (i) => i % 3 === c }),
            why: { [sum(heights.map((row) => row[c]))]: '앞뒤로 놓인 수를 더했어요. 겹쳐 보이니까 가장 높은 것만 보여요.', _: '색칠한 세로줄에 쓰인 수 가운데 가장 큰 수를 찾아요.' }, exp: `${PLACES[c]} 줄은 ${front[c]}층으로 보여요.`,
        })),
        exp: `왼쪽 줄부터 ${front.join('층, ')}층으로 보여요. 줄마다 가장 높은 층만큼이에요.`,
    };
};
const viewCard = (label, values) => card(label, 110, 88, wall(values, 14, 6, 27));
const pickSide = (r) => {
    const heights = makeStack(r, { isAlone: true, fits: (h) => { const { front, right } = viewsOf(h); return new Set([front.join(), right.join(), [...right].reverse().join()]).size === 3 && right.every(Boolean) && front.every(Boolean); } });
    const { front, right } = viewsOf(heights);
    const order = r.shuffle([right, [...right].reverse(), front]);
    const label = (view) => '가나다'[order.findIndex((one) => one.join() === view.join())];
    return {
        q: '오른쪽에서 본 모양은 어느 것일까요?', pic: stackPic(heights), choices: order.map((view, i) => viewCard('가나다'[i], view)), a: label(right),
        why: {
            [label([...right].reverse())]: '왼쪽과 오른쪽이 바뀌었어요. 오른쪽에 서면 앞쪽 줄이 내 왼손 쪽에 와요.',
            [label(front)]: '앞에서 본 모양이에요. “오른쪽”이라고 쓴 쪽에서 바라보세요.',
        },
        steps: range(3).map((i) => ({
            q: `오른쪽에서 볼 때 ${PLACES[i]} 줄은 가장 높은 곳이 몇 층일까요?`, a: right[i], unit: '층', pic: stackPic(heights, { value: (k) => flat(heights)[k], soft: (k) => Math.floor(k / 3) === 2 - i }),
            why: { [sum(heights[2 - i])]: '한 줄에 놓인 수를 더했어요. 겹쳐 보이니까 가장 높은 것만 보여요.', _: '색칠한 가로줄에 쓰인 수 가운데 가장 큰 수를 찾아요.' }, exp: `${['앞쪽', '가운데', '뒤쪽'][i]} 줄이 ${PLACES[i]}에 ${right[i]}층으로 보여요.`,
        })),
        exp: `앞쪽 줄부터 ${right.join('층, ')}층이에요. 앞쪽 줄이 맨 왼쪽에 보여요.`,
    };
};
const three = (heights, isMarked) => {
    const { front, right } = viewsOf(heights);
    const c = 26;
    return pic(330, 128, [
        ...range(9).flatMap((i) => (flat(heights)[i] ? [rect(14 + (i % 3) * c, 24 + Math.floor(i / 3) * c, c, c, 'white'), ...(isMarked ? [text(14 + (i % 3 + 0.5) * c, 24 + (Math.floor(i / 3) + 0.5) * c, flat(heights)[i], { size: 15 })] : [])] : [])),
        ...wall(front, 126, 24, c), ...wall(right, 238, 24, c), line(118, 102, 212, 102), line(230, 102, 324, 102),
        text(53, 10, '위', { size: 13, bold: true }), text(165, 10, '앞', { size: 13, bold: true }), text(277, 10, '오른쪽', { size: 13, bold: true }), text(53, 114, '앞', { size: 12 }), text(251, 114, '앞쪽 줄', { size: 12 }),
    ]);
};
const lesson3 = {
    warm: [countLayer],
    explore: {
        say: '“앞”이라고 쓴 쪽에서 똑바로 바라본다고 생각해 보세요.', q: '앞에서 보면 어떤 모양일까요?', pic: stackPic(TOWER),
        choices: [viewCard('가', [1, 1, 3]), viewCard('나', [3, 1, 1]), viewCard('다', [3, 2, 1])], a: '나',
        why: { 가: '높은 쪽이 어디인지 보세요. 앞에 서면 높은 줄이 왼쪽에 있어요.', 다: '왼쪽 세로줄의 3층, 2층, 1층은 앞뒤로 겹쳐서 한 줄로 보여요.' }, exp: '앞뒤로 놓인 것은 겹쳐 보여서 가장 높은 3층만 보여요.',
    },
    show: [
        { say: '위에서 보면 높이는 보이지 않아요. 쌓기나무가 놓인 자리만 보여요.', pic: stackPic(TOWER, true) },
        { say: '앞에서 보면 앞뒤로 놓인 것이 겹쳐요. 줄마다 가장 높은 층만 보여서 3층, 1층, 1층이에요.', pic: pic(330, 186, [...stackItems(TOWER), text(212 + C * 1.5, 26, '앞에서 본 모양', { size: 13 }), ...wall(viewsOf(TOWER).front, 212, 40)]) },
        { say: '오른쪽에 서면 앞쪽 줄이 내 왼손 쪽에 와요. 그래서 왼쪽부터 1층, 2층, 3층이에요.', pic: pic(330, 186, [...stackItems(TOWER), text(212 + C * 1.5, 26, '오른쪽에서 본 모양', { size: 13 }), ...wall(viewsOf(TOWER).right, 212, 40), text(212 + C / 2, 156, '앞쪽 줄', { size: 12 })]) },
        { say: '세 방향에서 본 모양을 함께 그리면 쌓은 모양을 더 잘 알 수 있어요.', pic: three(TOWER), eq: '앞과 옆: 줄마다 가장 높은 층' },
        { say: '세 모양이 같아도 쌓은 수는 다를 수 있어요. 두 그림은 앞에서도 옆에서도 2층, 2층이에요.', pic: pic(320, 104, [[[1, 2], [2, 1]], [[2, 2], [2, 2]]].flatMap((plan, k) => plan.flat().flatMap((h, i) => [rect(60 + k * 140 + (i % 2) * 34, 8 + Math.floor(i / 2) * 34, 34, 34, 'white'), text(77 + k * 140 + (i % 2) * 34, 25 + Math.floor(i / 2) * 34, h, { size: 18 })]).concat([text(94 + k * 140, 92, `${sum(plan.flat())}개`, { size: 14 })]))) },
    ],
    make: [paintSide, pickSide],
    types: ['g6-paint-view:1', 'g6-paint-view:2'],
    remember: '앞과 옆에서는 겹친 줄마다 가장 높은 층만 보이고, 위에서는 놓인 자리만 보여요.',
};

// --- 4. 위에서 본 모양에 수 쓰기
const heightPic = (heights) => {
    const cells = range(9).filter((i) => flat(heights)[i]);
    const [x, y] = [206, 40];
    return { ...pic(330, 186, [...stackItems(heights), text(x + C * 1.5, 26, '위에서 본 모양', { size: 13 }), ...cells.map((cell, i) => part(i, rect(x + (cell % 3) * C, y + Math.floor(cell / 3) * C, C, C, 'white'), `뒤에서 ${Math.floor(cell / 3) + 1}째 줄, 왼쪽에서 ${(cell % 3) + 1}째 자리`)), text(x + C * 1.5, y + C * 3 + 14, '앞', { size: 14, bold: true })]), max: 3 };
};
const writeNumbers = (r) => {
    const heights = makeStack(r);
    const cells = range(9).filter((i) => flat(heights)[i]);
    const answer = cells.map((i) => flat(heights)[i]);
    const spot = (i) => `${['맨 뒷줄', '가운데 줄', '맨 앞줄'][Math.floor(i / 3)]}의 ${['왼쪽', '가운데', '오른쪽'][i % 3]}`;
    const tall = cells.filter((i) => flat(heights)[i] === Math.max(...answer))[0];
    const other = cells.find((i) => i !== tall && Math.floor(i / 3) !== Math.floor(tall / 3)) ?? cells.find((i) => i !== tall);
    const ask = (i) => ({
        q: `색칠한 자리(${spot(i)})에는 몇 층까지 쌓았을까요?`, a: flat(heights)[i], unit: '층', pic: stackPic(heights, { soft: (k) => k === i }),
        why: { _: '왼쪽 그림에서 같은 자리를 찾아 바닥부터 세어 보세요. 안 보이는 아래층도 세어요.' }, exp: `${spot(i)} 자리는 ${flat(heights)[i]}층이에요.`,
    });
    return {
        q: '자리마다 쌓은 쌓기나무의 수를 쓰세요.', input: 'heights', pic: heightPic(heights), a: answer,
        why: (key) => {
            const given = key.split(',').map(Number);
            const wrong = answer.findIndex((h, i) => given[i] !== h);
            if (wrong === -1) return '자리마다 바닥부터 세어 보세요.';
            return given[wrong] ? `${spot(cells[wrong])} 자리를 다시 세어 보세요. 바닥부터 맨 위까지 세어요.` : `${spot(cells[wrong])} 자리가 비어 있어요. 놓인 자리에는 적어도 1개가 있어요.`;
        },
        steps: [
            ask(tall), ask(other),
            { q: '나머지 자리도 세어서 모두 더하면 몇 개일까요?', a: sum(answer), unit: '개', pic: stackPic(heights, { value: (i) => (flat(heights)[i]) }), why: { _: '오른쪽 그림에 쓰인 수를 모두 더해요.' }, exp: `${answer.join(' + ')} = ${sum(answer)}이에요. 이 수들을 자리에 쓰면 돼요.` },
        ],
        exp: `맨 뒷줄부터 ${answer.join(', ')}이에요. 모두 ${sum(answer)}개예요.`,
    };
};
const planPic = (heights, soft) => pic(200, 158, planItems(heights, { x: 49, y: 32, value: (i) => flat(heights)[i], soft }), { px: 240 });
const fromNumbers = (r) => {
    const heights = makeStack(r, { fits: (h) => { const { front, right } = viewsOf(h); return new Set([front.join(), [...front].reverse().join(), right.join()]).size === 3 && front.every(Boolean); } });
    const { front, right } = viewsOf(heights);
    const order = r.shuffle([front, [...front].reverse(), right]);
    const label = (view) => '가나다'[order.findIndex((one) => one.join() === view.join())];
    return {
        q: '자리마다 쌓은 수를 썼어요. 앞에서 본 모양은 어느 것일까요?', pic: planPic(heights), choices: order.map((view, i) => viewCard('가나다'[i], view)), a: label(front),
        why: { [label([...front].reverse())]: '왼쪽과 오른쪽이 바뀌었어요. 앞에서 보면 그림의 왼쪽 줄이 왼쪽에 보여요.', [label(right)]: '오른쪽에서 본 모양이에요. 앞에서 볼 때는 세로줄마다 가장 큰 수를 찾아요.' },
        steps: range(3).map((c) => ({
            q: `${PLACES[c]} 세로줄에서 가장 큰 수는 무엇일까요?`, a: front[c], pic: planPic(heights, (i) => i % 3 === c),
            why: { [sum(heights.map((row) => row[c]))]: '더하지 않아요. 앞뒤로 겹쳐 보이니까 가장 큰 수만 보여요.', _: '색칠한 줄에 쓰인 수를 견주어 보세요.' }, exp: `${PLACES[c]} 줄은 ${front[c]}층으로 보여요.`,
        })),
        exp: `세로줄마다 가장 큰 수가 앞에서 보이는 층이에요. 왼쪽부터 ${front.join('층, ')}층이에요.`,
    };
};
const lesson4 = {
    warm: [countAll],
    explore: {
        say: '자리마다 몇 층까지 쌓았는지 세어서 수를 써 보세요.', q: '칸을 눌러 쌓은 수를 쓰세요.', input: 'heights', pic: heightPic(TOWER), a: [3, 1, 1, 2, 1],
        why: (key) => (key.includes('0') ? '빈칸이 남아 있어요. 놓인 자리마다 수를 써요.' : '맨 뒤 왼쪽이 가장 높아요. 앞으로 올수록 한 층씩 낮아져요.'), exp: '맨 뒷줄은 3, 1, 1이고 그 앞은 2, 맨 앞은 1이에요.',
    },
    show: [
        { say: '위에서 본 모양의 칸마다 쌓은 수를 쓰면 숨은 것까지 정확하게 나타낼 수 있어요.', pic: stackPic(TOWER, { value: (i) => flat(TOWER)[i] }) },
        { say: '쓰인 수를 모두 더하면 쌓기나무의 수예요.', pic: planPic(TOWER), eq: '3 + 1 + 1 + 2 + 1 = 8' },
        { say: '앞에서 본 모양도 알 수 있어요. 세로줄마다 가장 큰 수를 찾아요. 왼쪽 세로줄은 3이에요.', pic: planPic(TOWER, (i) => i % 3 === 0), eq: '왼쪽부터 3층, 1층, 1층' },
        { say: '오른쪽에서 본 모양은 가로줄마다 가장 큰 수예요. 앞쪽 가로줄부터 왼쪽에 와요.', pic: planPic(TOWER, (i) => i >= 6), eq: '앞쪽부터 1층, 2층, 3층' },
        { say: '수를 쓴 그림 하나만 있으면 쌓은 모양이 딱 하나로 정해져요.', pic: three(TOWER, true) },
    ],
    make: [writeNumbers, fromNumbers],
    types: ['g6-paint-view:3'],
    remember: '자리마다 쌓은 수를 쓰면 모양이 하나로 정해져요. 앞에서는 세로줄마다 가장 큰 수가 보여요.',
};

// --- 5. 세 방향에서 본 모양으로 알아맞히기
// How high place i can be at most: neither higher than its line from the front nor than its line from the right
const linesAt = ({ front, right }, i) => [front[i % 3], right[2 - Math.floor(i / 3)]];
const capAt = (views, i) => Math.min(...linesAt(views, i));
// The line in which place i is the only one that can reach the height seen: 'front', 'right' or undefined
const onlyLine = (heights, i) => {
    const views = viewsOf(heights);
    const isOnly = (lineOf) => range(9).every((k) => k === i || !flat(heights)[k] || lineOf(k) !== lineOf(i) || capAt(views, k) < capAt(views, i));
    const [front, right] = linesAt(views, i);
    if (front === capAt(views, i) && isOnly((k) => k % 3)) return 'front';
    return right === capAt(views, i) && isOnly((k) => Math.floor(k / 3)) ? 'right' : undefined;
};
// The three views leave no choice at any place, so there is one answer only
const isSettled = (heights) => range(9).every((i) => {
    const cap = capAt(viewsOf(heights), i);
    return !flat(heights)[i] || cap === 1 || (flat(heights)[i] === cap && onlyLine(heights, i));
});
const viewsPic = (heights, { value = () => '', soft = () => false, isInput = false } = {}) => {
    const { front, right } = viewsOf(heights);
    const [c, y] = [24, 26];
    const base = y + C * 3;
    const cells = range(9).filter((i) => flat(heights)[i]);
    const place = (i) => rect(8 + (i % 3) * C, y + Math.floor(i / 3) * C, C, C, soft(i) ? 'a' : 'white');
    return pic(330, 148, [
        ...cells.flatMap((i, k) => (isInput ? [part(k, place(i), `뒤에서 ${Math.floor(i / 3) + 1}째 줄, 왼쪽에서 ${(i % 3) + 1}째 자리`)] : [place(i), text(8 + (i % 3 + 0.5) * C, y + (Math.floor(i / 3) + 0.5) * C, value(i), { size: 18 })])),
        ...wall(front, 138, base - 3 * c, c), ...wall(right, 242, base - 3 * c, c), line(132, base, 216, base), line(236, base, 320, base),
        text(8 + C * 1.5, 11, '위', { size: 13, bold: true }), text(174, 11, '앞', { size: 13, bold: true }), text(278, 11, '오른쪽', { size: 13, bold: true }), text(8 + C * 1.5, base + 12, '앞', { size: 12 }), text(254, base + 12, '앞쪽 줄', { size: 12 }),
    ]);
};
const floorsOf = (view) => `${view.join('층, ')}층`;
const solveViews = (r) => {
    const heights = makeStack(r, { fits: (h) => isSettled(h) && flat(h).some((n, i) => n && capAt(viewsOf(h), i) === 1) });
    const views = viewsOf(heights);
    const cells = range(9).filter((i) => flat(heights)[i]);
    const answer = cells.map((i) => flat(heights)[i]);
    const spot = (i) => `${['맨 뒷줄', '가운데 줄', '맨 앞줄'][Math.floor(i / 3)]}의 ${['왼쪽', '가운데', '오른쪽'][i % 3]}`;
    const low = cells.find((i) => capAt(views, i) === 1);
    const tall = cells.find((i) => flat(heights)[i] === Math.max(...answer));
    const [front, right] = linesAt(views, low);
    const tallLine = onlyLine(heights, tall) === 'front' ? `앞에서 볼 때 ${PLACES[tall % 3]}` : `오른쪽에서 볼 때 ${PLACES[2 - Math.floor(tall / 3)]}`;
    const most = Math.max(...answer);
    return {
        q: '위, 앞, 오른쪽에서 본 모양이에요. 자리마다 쌓은 쌓기나무의 수를 쓰세요.', input: 'heights', pic: { ...viewsPic(heights, { isInput: true }), max: 3 }, a: answer,
        why: (key) => {
            const given = key.split(',').map(Number);
            const wrong = answer.findIndex((h, i) => given[i] !== h);
            if (wrong === -1) return '앞과 오른쪽에서 본 층수와 하나씩 견주어 보세요.';
            const at = spot(cells[wrong]);
            if (!given[wrong]) return `${at} 자리가 비어 있어요. 놓인 자리에는 적어도 1개가 있어요.`;
            return given[wrong] > answer[wrong] ? `${at} 자리가 너무 높아요. 앞과 오른쪽에서 본 층수보다 높을 수 없어요.` : `${at} 자리가 너무 낮아요. 줄마다 보이는 층수만큼 높은 자리가 있어야 해요.`;
        },
        steps: [
            { q: `색칠한 자리는 앞에서 ${front}층, 오른쪽에서 ${right}층으로 보이는 줄에 있어요. 몇 층까지 쌓았을까요?`, a: 1, unit: '층', pic: viewsPic(heights, { soft: (i) => i === low }), why: { _: '두 층수 가운데 작은 쪽보다 높이 쌓을 수 없어요.' }, exp: '1층으로 보이는 줄에 있으니까 1층이에요. 이런 자리부터 1을 써요.' },
            { q: `${tallLine} 줄에서 ${most}층까지 쌓을 수 있는 자리는 색칠한 곳뿐이에요. 몇 층일까요?`, a: most, unit: '층', pic: viewsPic(heights, { soft: (i) => i === tall, value: (i) => (capAt(views, i) === 1 ? 1 : '') }), why: { _: `그 줄이 ${most}층으로 보이려면 어느 자리든 ${most}층이어야 해요.` }, exp: `그 줄이 ${most}층으로 보이니까 이 자리가 ${most}층이에요.` },
            { q: '나머지 자리도 같은 방법으로 찾아 썼어요. 모두 더하면 몇 개일까요?', a: sum(answer), unit: '개', pic: viewsPic(heights, { value: (i) => flat(heights)[i] }), why: { _: '자리에 쓰인 수를 모두 더해요.' }, exp: `${answer.join(' + ')} = ${sum(answer)}이에요.` },
        ],
        exp: `맨 뒷줄부터 ${answer.join(', ')}이에요. 앞에서도 오른쪽에서도 본 모양과 맞아요.`,
    };
};
const stackCard = (label, heights) => card(label, 134, 142, [...blocks(heights, 66, 124, 19), text(26, 122, '앞', { size: 13, bold: true }), text(112, 122, '오른쪽', { size: 13, bold: true })]);
// Every other way to pile cubes on the same places that a picture can show clearly
const othersLike = (heights) => {
    const cells = range(9).filter((i) => flat(heights)[i]);
    return range(3 ** cells.length).map((n) => range(3).map((row) => range(3).map((c) => { const k = cells.indexOf(row * 3 + c); return k < 0 ? 0 : (Math.floor(n / 3 ** k) % 3) + 1; })))
        .filter((one) => sum(flat(one)) <= 11 && one.every((row, i) => row.every((h, c) => isSeen(one, i, c) && (!h || isClear(one, i, c)))));
};
const pickStack = (r) => {
    const { heights, sideways, across } = r.until(() => {
        const made = makeStack(r, { isAlone: true });
        const [front, right] = [viewsOf(made).front.join(), viewsOf(made).right.join()];
        const others = r.shuffle(othersLike(made));
        return { heights: made, sideways: others.find((one) => viewsOf(one).front.join() === front && viewsOf(one).right.join() !== right), across: others.find((one) => viewsOf(one).front.join() !== front) };
    }, (one) => one.sideways && one.across);
    const views = viewsOf(heights);
    const order = r.shuffle([heights, sideways, across]);
    const label = (one) => '가나다'[order.indexOf(one)];
    const c = range(3).find((i) => viewsOf(across).front[i] !== views.front[i]);
    return {
        q: '위, 앞, 오른쪽에서 본 모양이에요. 어떤 모양을 본 것일까요?', pic: viewsPic(heights), choices: order.map((one, i) => stackCard('가나다'[i], one)), a: label(heights),
        why: {
            [label(sideways)]: `앞에서 본 모양은 맞아요. 그런데 오른쪽에서 보면 왼쪽부터 ${floorsOf(viewsOf(sideways).right)}으로 보여요.`,
            [label(across)]: `이 모양은 앞에서 보면 왼쪽부터 ${floorsOf(viewsOf(across).front)}으로 보여요. 그림과 견주어 보세요.`,
        },
        steps: [
            { q: `앞에서 본 모양에서 ${PLACES[c]} 줄은 몇 층일까요?`, a: views.front[c], unit: '층', pic: viewsPic(heights), why: { _: '“앞”이라고 쓴 그림에서 그 줄의 칸을 세어 보세요.' }, exp: `${PLACES[c]} 줄이 ${views.front[c]}층인 모양을 찾아요.` },
            { q: '오른쪽에서 본 모양의 맨 왼쪽은 쌓은 모양의 어느 줄일까요?', pic: viewsPic(heights), choices: r.shuffle(['앞쪽 줄', '뒤쪽 줄']), a: '앞쪽 줄', why: { _: '오른쪽에 서서 바라본다고 생각해요. 내 왼손 쪽에 어느 줄이 있나요?' }, exp: `앞쪽 줄부터 ${floorsOf(views.right)}인 모양을 찾아요.` },
        ],
        exp: `앞에서는 왼쪽부터 ${floorsOf(views.front)}, 오른쪽에서는 왼쪽부터 ${floorsOf(views.right)}으로 보여요.`,
    };
};
const lesson5 = {
    warm: [fromNumbers],
    explore: {
        say: '어떤 쌓기나무를 위, 앞, 오른쪽에서 본 모양이에요. 하나씩 견주어 보세요.', q: '세 모양과 모두 맞는 것은 어느 것일까요?', pic: viewsPic(TOWER),
        choices: [stackCard('가', [[3, 1, 1], [1, 0, 0], [1, 0, 0]]), stackCard('나', [[2, 1, 1], [2, 0, 0], [1, 0, 0]]), stackCard('다', TOWER)], a: '다',
        why: { 가: '앞에서 본 모양은 맞아요. 오른쪽에서 본 모양의 가운데 줄은 몇 층인가요?', 나: '앞에서 본 모양의 왼쪽 줄은 3층이에요. 이 모양에는 3층이 없어요.' }, exp: '위, 앞, 오른쪽에서 본 모양이 모두 맞아요.',
    },
    show: [
        { say: '위에서 본 모양은 쌓기나무가 놓인 자리를 알려 줘요. 이제 자리마다 몇 층인지 찾아요.', pic: viewsPic(TOWER, { soft: () => true }) },
        { say: '앞에서 보면 가운데 줄과 오른쪽 줄이 1층이에요. 그 줄의 자리는 1층보다 높을 수 없어요.', pic: viewsPic(TOWER, { soft: (i) => i === 1 || i === 2, value: (i) => (i === 1 || i === 2 ? 1 : '') }) },
        { say: '오른쪽에서 보면 앞쪽 줄이 1층, 가운데 줄이 2층이에요. 자리가 하나씩이라 1과 2를 써요.', pic: viewsPic(TOWER, { soft: (i) => i === 3 || i === 6, value: (i) => (i ? flat(TOWER)[i] : '') }) },
        { say: '앞에서 볼 때 왼쪽 줄은 3층이에요. 남은 자리가 3층이어야 그렇게 보여요.', pic: viewsPic(TOWER, { soft: (i) => i === 0, value: (i) => flat(TOWER)[i] }) },
        { say: '수를 다 썼으니 쌓은 모양도 개수도 알 수 있어요. 세 모양과 맞는지 다시 확인해요.', pic: stackPic(TOWER, { value: (i) => flat(TOWER)[i] }), eq: '3 + 1 + 1 + 2 + 1 = 8' },
    ],
    make: [solveViews, pickStack],
    remember: '위에서 본 모양으로 자리를, 앞과 옆에서 본 모양으로 층수를 찾아요. 1층인 줄부터 보아요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
