import { arrow, circle, gridLines, pic, poly, range, text } from '../kit.js';
import { beforeAfter, cellsAt, flipX, flipY, shapeCard, SHAPES, turn } from './pics1.js';

const NAMES = ['가', '나', '다', '라'];
const anyShape = (r) => { const one = turn(r.pick(SHAPES), r.int(0, 3)); return r.bool() ? flipX(one) : one; };
// Different pictures under the names 가, 나, 다, ... kinds: [[name of the kind, cells], ...]
const lineUp = (r, kinds) => {
    const list = r.shuffle(kinds);
    return { choices: list.map(([, cells], i) => shapeCard(NAMES[i], cells)), nameOf: (kind) => NAMES[list.findIndex(([k]) => k === kind)] };
};

// --- 1. 점의 이동
const [COLS, ROWS, GAP] = [9, 6, 36];
const at = ([x, y]) => [20 + x * GAP, 18 + y * GAP];
const dotBoard = ({ from, star, path = [], marks = [] }) => pic(328, 216, [
    gridLines(20, 18, GAP, ROWS - 1, COLS - 1),
    ...path.slice(1).map((p, i) => arrow(...at(path[i]), ...at(p), 'help')),
    ...marks.flatMap(([label, p]) => [circle(...at(p), 5, 'white', 'bold'), text(at(p)[0] + 13 + (label.length > 1 ? 4 : 0), at(p)[1] - 11 - (label.length > 1 ? 5 : 0), label, { size: 16, bold: true })]),
    ...(from ? [circle(...at(from), 7, 'dark')] : []),
    ...(star ? [text(...at(star), '★', { size: 24 })] : []),
]);
const onBoard = ([x, y]) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
const pickMove = (r) => r.until(() => {
    const [dx, dy] = [r.int(2, 5) * r.pick([-1, 1]), r.int(2, 4) * r.pick([-1, 1])];
    return { dx, dy, from: [r.int(0, COLS - 1), r.int(0, ROWS - 1)] };
}, ({ dx, dy, from: [x, y] }) => Math.abs(dx) !== Math.abs(dy) && onBoard([x + dx, y + dy]));
const wayX = (dx) => (dx > 0 ? '오른쪽' : '왼쪽');
const wayY = (dy) => (dy > 0 ? '아래쪽' : '위쪽');
const back = { 오른쪽: '왼쪽', 왼쪽: '오른쪽', 위쪽: '아래쪽', 아래쪽: '위쪽' };

const whereTo = (r) => {
    const { dx, dy, from } = pickMove(r);
    const [x, y] = from;
    const [m, n] = [Math.abs(dx), Math.abs(dy)];
    const [sx, sy] = [Math.sign(dx), Math.sign(dy)];
    const spots = [['right', [x + dx, y + dy]], ['less', [x + dx - sx, y + dy]], ['swap', [x + sx * n, y + sy * m]], ['back', [x - dx, y - dy]], ['half', [x + dx, y - dy]], ['more', [x + dx + sx, y + dy]], ['low', [x + dx, y + dy - sy]]]
        .filter(([, p]) => onBoard(p)).slice(0, 4);
    const list = r.shuffle(spots);
    const labels = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ'];
    const nameOf = (kind) => labels[list.findIndex(([k]) => k === kind)];
    const said = { less: `${wayX(dx)}으로 한 칸 모자라요. 처음 자리는 세지 말고, 옮긴 다음부터 1로 세어요.`, swap: `두 칸 수가 바뀌었어요. ${wayX(dx)}으로 몇 칸인지 다시 읽어 보세요.`, back: '방향이 반대예요. 말한 쪽으로 가 보세요.', half: `${wayY(dy)}으로 갔는지 확인해 보세요. 반대쪽으로 갔어요.`, more: `${wayX(dx)}으로 한 칸 더 갔어요. 천천히 다시 세어 보세요.`, low: `${wayY(dy)}으로 한 칸 모자라요. 처음 자리는 세지 않아요.` };
    const marks = list.map(([, p], i) => [labels[i], p]);
    const row = range(3).map((i) => x + sx * (m - 1 + i)).filter((c) => c >= 0 && c < COLS);
    return {
        q: `●를 ${wayX(dx)}으로 ${m}칸, ${wayY(dy)}으로 ${n}칸 옮기면 어느 점에 올까요?`, pic: dotBoard({ from, marks }), choices: list.map((_, i) => labels[i]), a: nameOf('right'),
        why: Object.fromEntries(list.filter(([k]) => k !== 'right').map(([k]) => [nameOf(k), said[k]])),
        steps: [
            { q: `먼저 ${wayX(dx)}으로 ${m}칸 가면 어느 점일까요?`, pic: dotBoard({ from, marks: row.map((c, i) => [labels[i], [c, y]]) }), choices: row.map((_, i) => labels[i]), a: labels[row.indexOf(x + dx)], why: { _: '●가 있는 곳은 0이에요. 한 칸 옮길 때마다 1씩 세어 보세요.' }, exp: `${wayX(dx)}으로 ${m}칸 갔어요.` },
            { q: `거기에서 ${wayY(dy)}으로 ${n}칸 가면 어느 점일까요?`, pic: dotBoard({ from, marks, path: [from, [x + dx, y]] }), choices: list.map((_, i) => labels[i]), a: nameOf('right'), why: { _: `화살표 끝에서 시작해 ${wayY(dy)}으로 ${n}칸 세어 보세요.` }, exp: `점 ${nameOf('right')}에 와요.` },
        ],
        exp: `${wayX(dx)}으로 ${m}칸, 그다음 ${wayY(dy)}으로 ${n}칸 가면 점 ${nameOf('right')}이에요.`,
    };
};
const howMoved = (r) => {
    const { dx, dy, from } = pickMove(r);
    const [m, n] = [Math.abs(dx), Math.abs(dy)];
    const star = [from[0] + dx, from[1] + dy];
    const tell = (a, i, b, j) => `${a}으로 ${i}칸, ${b}으로 ${j}칸`;
    const [X, Y] = [wayX(dx), wayY(dy)];
    const [a, reverse, more, swap] = [tell(X, m, Y, n), tell(back[X], m, back[Y], n), tell(X, m + 1, Y, n + 1), tell(X, n, Y, m)];
    return {
        q: '●를 ★의 자리로 옮기려고 해요. 바르게 말한 것을 고르세요.', pic: dotBoard({ from, star }), choices: r.shuffle([a, reverse, more, swap]), a,
        why: { [reverse]: '방향이 반대예요. ★에서 ●로 가는 길을 말했어요. ●에서 시작해 보세요.', [more]: '한 칸씩 많아요. ●가 있는 자리는 세지 않아요.', [swap]: '옆으로 간 칸과 위아래로 간 칸이 바뀌었어요. 하나씩 다시 세어 보세요.' },
        steps: [
            { q: '●에서 ★ 쪽으로 가려면 옆으로는 어느 쪽일까요?', choices: ['왼쪽', '오른쪽'], a: X, why: { _: '●에서 볼 때 ★이 어느 쪽에 있는지 보세요.' }, exp: `${X}으로 가요.` },
            { q: `${X}으로 몇 칸 가야 할까요?`, a: m, unit: '칸', pic: dotBoard({ from, star, path: [from, [star[0], from[1]]] }), why: { [m + 1]: '● 자리까지 세었어요. 옮긴 칸만 세어요.', _: '점선 화살표가 지나는 칸을 하나씩 세어 보세요.' }, exp: `${X}으로 ${m}칸이에요.` },
            { q: `이제 ${Y}으로 몇 칸 가야 할까요?`, a: n, unit: '칸', pic: dotBoard({ from, star, path: [from, [star[0], from[1]], star] }), why: { [n + 1]: '꺾인 자리까지 세었어요. 옮긴 칸만 세어요.', _: '두 번째 화살표가 지나는 칸을 세어 보세요.' }, exp: `${Y}으로 ${n}칸이에요.` },
        ],
        exp: `●에서 ${a} 가면 ★이에요.`,
    };
};
const lesson1 = {
    warm: [{ q: '모눈에서 ●는 ★의 어느 쪽에 있나요?', pic: dotBoard({ from: [2, 2], star: [6, 2] }), choices: ['왼쪽', '오른쪽', '위쪽', '아래쪽'], a: '왼쪽', why: { 오른쪽: '★이 ●의 오른쪽에 있어요. ●는 ★의 어느 쪽인지 보세요.', _: '두 점은 같은 높이에 있어요. 왼쪽과 오른쪽을 살펴보세요.' }, exp: '●는 ★의 왼쪽에 있어요.' }],
    explore: {
        say: '●를 옆으로 옮겨 ★의 자리로 보내 보세요.', q: '★의 자리까지 옮겨 보세요.',
        slide: { min: 0, max: 7, step: 1, start: 0, pic: (v) => dotBoard({ from: [1 + v, 3], star: v === 5 ? undefined : [6, 3], marks: v ? [['처음', [1, 3]]] : [] }), label: (v) => `오른쪽으로 ${v}칸`, name: '점 옮기기' }, a: 5,
        why: (v) => (Number(v) < 5 ? '아직 ★까지 못 갔어요. 더 옮겨 보세요.' : '★을 지나갔어요. 되돌아와 보세요.'), exp: '오른쪽으로 5칸 옮겼어요. 처음 자리는 세지 않아요.',
    },
    show: [
        { say: '점의 이동은 어느 쪽으로, 몇 칸 갔는지로 말해요.', pic: dotBoard({ from: [2, 3], marks: [['', [6, 3]]], path: [[2, 3], [6, 3]] }), eq: '오른쪽으로 4칸' },
        { say: '처음 자리는 세지 않아요. 한 칸 옮긴 곳부터 1, 2, 3, 4로 세어요.', pic: (() => { const base = dotBoard({ from: [2, 3] }); return { ...base, items: [...base.items, ...range(4).map((i) => text(at([3 + i, 3])[0], at([3 + i, 3])[1] - 12, i + 1, { size: 15, bold: true, tone: 'help' })), ...range(4).map((i) => circle(...at([3 + i, 3]), 4, 'white'))] }; })(), eq: '1, 2, 3, 4 → 4칸' },
        { say: '위나 아래로도 옮길 수 있어요. 두 번 옮기면 차례로 말해요.', pic: dotBoard({ from: [2, 4], star: [5, 2], path: [[2, 4], [5, 4], [5, 2]] }), eq: '오른쪽으로 3칸, 위쪽으로 2칸' },
        { say: '위쪽으로 먼저 가도 같은 자리에 도착해요.', pic: dotBoard({ from: [2, 4], star: [5, 2], path: [[2, 4], [2, 2], [5, 2]] }), eq: '위쪽으로 2칸, 오른쪽으로 3칸' },
    ],
    make: [whereTo, howMoved],
    types: ['move-dot:1', 'move-dot:2'],
    remember: '점의 이동은 방향과 칸 수로 말해요. 처음 자리는 세지 않아요.',
};

// --- 2. 밀기
const moved = (cells, x, y, s, fill, style) => cellsAt(cells, x, y, s, fill, style);
// Two places of one shape on a board. mark: one square of the shape to watch
const slideBoard = ({ cells, from, to, cols = 10, rows = 5, s = 30, mark, isDashed = false }) => pic(cols * s + 20, rows * s + 12, [
    gridLines(10, 6, s, rows, cols),
    ...(to ? [moved(cells, 10 + to[0] * s, 6 + to[1] * s, s, isDashed ? 'none' : 'b', isDashed ? 'help' : 'line')] : []),
    moved(cells, 10 + from[0] * s, 6 + from[1] * s, s, 'a'),
    ...(mark === undefined ? [] : [from, to].map(([x, y]) => text(10 + (x + (mark % 3) + 0.5) * s, 6 + (y + Math.floor(mark / 3) + 0.5) * s, '●', { size: 16 }))),
    ...(mark === undefined && to && !isDashed ? [[from, '처음'], [to, '나중']].map(([[x, y], name]) => text(10 + (x + (cells[0] % 3) + 0.5) * s, 6 + (y + Math.floor(cells[0] / 3) + 0.5) * s, name, { size: 12 })) : []),
], rows > 6 ? { px: 240 } : {});
const howFar = (r) => {
    const cells = anyShape(r);
    const way = r.pick(['오른쪽', '왼쪽', '위쪽', '아래쪽']);
    const isFlat = way === '오른쪽' || way === '왼쪽';
    const spans = [cells.map((c) => c % 3), cells.map((c) => Math.floor(c / 3))][isFlat ? 0 : 1];
    const size = Math.max(...spans) - Math.min(...spans) + 1;
    const d = isFlat ? r.int(4, 7) : r.int(4, 5);
    const board = isFlat ? { cols: 10, rows: 5 } : { cols: 7, rows: 8, s: 27 };
    const start = isFlat ? [r.int(0, 7 - d), r.int(0, 2)] : [r.int(0, 4), r.int(0, 5 - d)];
    const far = isFlat ? [start[0] + d, start[1]] : [start[0], start[1] + d];
    const [from, to] = ['오른쪽', '아래쪽'].includes(way) ? [start, far] : [far, start];
    return {
        q: `도형을 ${way}으로 밀었어요. 몇 칸 밀었을까요?`, a: d, unit: '칸', pic: slideBoard({ cells, from, to, ...board }),
        why: { [d - size]: '두 도형 사이의 빈칸만 세었어요. 같은 자리에 있는 칸끼리 견주어야 해요.', [d + size]: '도형의 칸까지 모두 세었어요. 한 칸을 정해 그 칸이 얼마나 갔는지 세어요.', [d + 1]: '처음 자리까지 세었어요. 옮긴 다음 칸부터 1로 세어요.', [d - 1]: '한 칸 덜 세었어요. 나중 도형의 같은 칸까지 세어 보세요.', _: '도형에서 한 칸을 정하고, 나중 도형의 같은 칸까지 몇 칸인지 세어 보세요.' },
        steps: [
            { q: '무엇과 무엇 사이를 세어야 할까요?', choices: r.shuffle(['같은 자리에 있는 두 칸 사이', '두 도형 사이의 빈칸']), a: '같은 자리에 있는 두 칸 사이', why: { _: '빈칸만 세면 도형의 크기만큼 모자라요.' }, exp: '처음과 나중의 같은 칸을 찾아요.' },
            { q: '●가 있는 칸은 몇 칸 움직였나요?', a: d, unit: '칸', pic: slideBoard({ cells, from, to, ...board, mark: cells[0] }), why: { [d + 1]: '처음 칸은 세지 않아요. 옮긴 다음 칸부터 1이에요.', [d - 1]: '나중의 ●가 있는 칸까지 세어야 해요.', _: '●에서 ●까지 한 칸씩 짚으며 세어 보세요.' }, exp: `도형도 ${d}칸 움직였어요.` },
        ],
        exp: `같은 칸끼리 견주면 ${way}으로 ${d}칸 밀었어요.`,
    };
};
const lookSlid = (r) => {
    const cells = anyShape(r);
    const way = r.pick(['오른쪽', '왼쪽', '위쪽', '아래쪽']);
    const kinds = r.shuffle([['x', flipX(cells)], ['y', flipY(cells)], ['turn', turn(cells, 1)], ['half', turn(cells, 2)]]).slice(0, 3);
    const { choices, nameOf } = lineUp(r, [['same', cells], ...kinds]);
    const said = { x: '왼쪽과 오른쪽이 바뀌었어요. 밀 때는 바뀌지 않아요.', y: '위와 아래가 바뀌었어요. 밀 때는 바뀌지 않아요.', turn: '모양이 돌아가 있어요. 밀 때는 돌아가지 않아요.', half: '거꾸로 되어 있어요. 밀 때는 돌아가지 않아요.' };
    const count = cells.filter((c) => c < 3).length;
    return {
        q: `도형을 ${way}으로 밀었을 때의 모양을 고르세요.`, pic: beforeAfter(cells, undefined, [`${way}으로`, '밀기']), choices, a: nameOf('same'),
        why: Object.fromEntries(kinds.map(([k]) => [nameOf(k), said[k]])),
        steps: [
            { q: '도형을 밀면 무엇이 바뀔까요?', choices: r.shuffle(['있는 자리만 바뀌어요', '모양이 바뀌어요', '크기가 바뀌어요']), a: '있는 자리만 바뀌어요', why: { _: '책상 위에서 책을 밀어 보세요. 책이 달라지나요?' }, exp: '모양과 크기, 방향은 그대로예요.' },
            { q: '처음 모양의 맨 윗줄은 몇 칸이 색칠되어 있나요?', pic: beforeAfter(cells, undefined, [`${way}으로`, '밀기']), a: count, unit: '칸', why: { _: '처음 모양의 가장 위에 있는 한 줄만 보세요.' }, exp: `민 다음에도 맨 윗줄은 ${count}칸, 같은 자리예요.` },
        ],
        exp: '밀면 자리만 바뀌고 모양은 그대로라서 처음과 똑같은 것을 골라요.',
    };
};
const EX = SHAPES[2];
const lesson2 = {
    warm: [whereTo],
    explore: {
        say: '도형을 밀어서 점선으로 그린 자리에 꼭 맞춰 보세요.', q: '점선 모양과 겹치도록 밀어 보세요.',
        slide: { min: 0, max: 7, step: 1, start: 0, pic: (v) => slideBoard({ cells: EX, from: [v, 1], to: [5, 1], isDashed: true }), label: (v) => `오른쪽으로 ${v}칸`, name: '도형 밀기' }, a: 5,
        why: (v) => (Number(v) < 5 ? '아직 덜 갔어요. 점선 모양과 꼭 겹칠 때까지 밀어 보세요.' : '너무 많이 갔어요. 조금 되돌려 보세요.'), exp: '오른쪽으로 5칸 밀었어요. 모양은 처음과 똑같아요.',
    },
    show: [
        { say: '도형을 밀면 자리만 바뀌어요. 모양과 크기는 그대로예요.', pic: slideBoard({ cells: EX, from: [0, 1], to: [6, 1] }), eq: '밀기 → 모양은 그대로' },
        { say: '어느 쪽으로 밀어도 모양은 바뀌지 않아요.', pic: beforeAfter(EX, EX, ['아래쪽으로', '밀기']), eq: '위, 아래, 왼쪽, 오른쪽 모두 그대로' },
        { say: '얼마나 밀었는지 알려면 한 칸을 정해요. 그 칸이 간 거리를 세어요.', pic: slideBoard({ cells: EX, from: [0, 1], to: [6, 1], mark: 4 }), eq: '● → ●, 6칸' },
        { say: '두 도형 사이의 빈칸만 세면 안 돼요. 여기서 빈칸은 3칸뿐이에요.', pic: slideBoard({ cells: EX, from: [0, 1], to: [6, 1], mark: 4 }), eq: '빈칸 3칸이 아니라 6칸' },
    ],
    make: [howFar, lookSlid],
    remember: '밀면 모양은 그대로, 자리만 바뀌어요. 같은 칸끼리 견주어 거리를 세어요.',
};

// --- 3. 뒤집기
const FLIPS = [['오른쪽', flipX, '왼쪽과 오른쪽'], ['왼쪽', flipX, '왼쪽과 오른쪽'], ['위쪽', flipY, '위와 아래'], ['아래쪽', flipY, '위와 아래']];
const SWAPS = ['왼쪽과 오른쪽', '위와 아래'];
const lookFlipped = (r) => {
    const cells = anyShape(r);
    const [way, flip, swap] = r.pick(FLIPS);
    const other = flip === flipX ? flipY : flipX;
    const { choices, nameOf } = lineUp(r, [['right', flip(cells)], ['same', cells], ['other', other(cells)], ['half', turn(cells, 2)]]);
    const picture = beforeAfter(cells, undefined, [`${way}으로`, '뒤집기']);
    const isSide = flip === flipX;
    const part = isSide ? '맨 왼쪽 줄' : '맨 윗줄';
    const goes = isSide ? '맨 오른쪽 줄' : '맨 아랫줄';
    const other3 = isSide ? '맨 윗줄' : '맨 왼쪽 줄';
    return {
        q: `도형을 ${way}으로 뒤집었을 때의 모양을 고르세요.`, pic: picture, choices, a: nameOf('right'),
        why: { [nameOf('same')]: '처음과 똑같아요. 뒤집으면 종이의 뒷면이 보이는 것처럼 바뀌어요.', [nameOf('other')]: `다른 쪽이 바뀌었어요. ${way}으로 뒤집으면 ${swap}가 서로 바뀌어요.`.replace('오른쪽가', '오른쪽이'), [nameOf('half')]: `네 쪽이 모두 바뀌었어요. ${swap}만 바뀌어야 해요.` },
        steps: [
            { q: `${way}으로 뒤집으면 무엇이 서로 바뀔까요?`, choices: SWAPS, a: swap, why: { _: '책장을 넘기듯 뒤집는 모습을 떠올려 보세요. 넘기는 쪽끼리 바뀌어요.' }, exp: `${swap}가 바뀌어요.`.replace('오른쪽가', '오른쪽이') },
            { q: `처음 모양의 ${part}은 뒤집으면 어디로 갈까요?`, choices: r.shuffle([goes, part, other3]), a: goes, why: { _: `${swap}가 서로 바뀐다는 것을 떠올려 보세요.`.replace('오른쪽가', '오른쪽이') }, exp: `${goes}로 가요. 그림에서 그 줄이 맞는지 확인하면 돼요.` },
        ],
        exp: `${way}으로 뒤집으면 ${swap}가 서로 바뀌어요. 다른 방향은 그대로예요.`.replace('오른쪽가', '오른쪽이'),
    };
};
const WAYS = ['왼쪽이나 오른쪽으로 뒤집기', '위쪽이나 아래쪽으로 뒤집기', '밀기'];
const whichFlip = (r) => {
    const cells = anyShape(r);
    const kind = r.pick([0, 0, 1, 1, 2]);
    const after = [flipX(cells), flipY(cells), cells][kind];
    const picture = beforeAfter(cells, after);
    const [c1, c2] = [cells, after].map((list) => list.filter((c) => c < 3).length);
    const top = cells.filter((c) => c < 3).join() === after.filter((c) => c < 3).join();
    return {
        q: '어떻게 움직인 것일까요?', pic: picture, choices: WAYS, a: WAYS[kind],
        why: { [WAYS[0]]: '그러면 왼쪽과 오른쪽만 바뀌어야 해요. 그림에서 바뀐 쪽을 다시 보세요.', [WAYS[1]]: '그러면 위와 아래만 바뀌어야 해요. 그림에서 바뀐 쪽을 다시 보세요.', [WAYS[2]]: '밀면 처음과 똑같아야 해요. 두 모양이 똑같은지 살펴보세요.' },
        steps: [
            { q: '두 모양은 똑같은가요?', choices: ['똑같아요', '달라요'], a: kind === 2 ? '똑같아요' : '달라요', why: { _: '같은 자리의 칸끼리 색칠이 되어 있는지 하나씩 견주어 보세요.' }, exp: kind === 2 ? '똑같으면 민 것이에요.' : '달라졌으니 뒤집은 것이에요.' },
            { q: '맨 윗줄은 처음과 나중에 각각 몇 칸일까요?', choices: [...new Set([`${c1}칸, ${c2}칸`, `${c1}칸, ${c1 === c2 ? (c1 % 3) + 1 : c1}칸`, `${(c1 % 3) + 1}칸, ${c2}칸`])], a: `${c1}칸, ${c2}칸`, why: { _: '두 모양의 가장 윗줄만 세어 보세요.' }, exp: kind === 1 ? '줄이 위아래로 자리를 바꾸었어요.' : kind === 0 ? `윗줄의 칸 수는 그대로예요.${top ? '' : ' 왼쪽과 오른쪽 자리만 바뀌었어요.'}` : '자리까지 똑같아요.' },
        ],
        exp: ['왼쪽과 오른쪽이 서로 바뀌었어요.', '위와 아래가 서로 바뀌었어요.', '모양이 그대로니까 민 것이에요.'][kind],
    };
};
const foldPic = (cells, n) => pic(320, 124, [
    gridLines(40, 10, 34, 3, 3), cellsAt(cells, 40, 10, 34), gridLines(176, 10, 34, 3, 3),
    ...(n ? [cellsAt(flipX(cells), 176, 10, 34, 'b')] : []), poly([[159, 2], [159, 122]], 'none', 'dash'),
]);
const upDown = (cells) => pic(320, 214, [
    gridLines(115, 6, 30, 3, 3), cellsAt(cells, 115, 6, 30), poly([[80, 106], [240, 106]], 'none', 'dash'), gridLines(115, 116, 30, 3, 3), cellsAt(flipY(cells), 115, 116, 30, 'b'), text(60, 50, '처음', { size: 14 }), text(60, 160, '나중', { size: 14 }),
]);
const lesson3 = {
    warm: [howFar],
    explore: {
        say: '투명한 종이에 그린 도형을 책장 넘기듯 오른쪽으로 뒤집어 보세요.', q: '무엇이 바뀌었나요?',
        tap: { label: '오른쪽으로 뒤집기', n: 1, pic: (n) => foldPic(SHAPES[1], n) }, choices: ['왼쪽과 오른쪽', '위와 아래', '아무것도 바뀌지 않았어요'], a: '왼쪽과 오른쪽',
        why: { '위와 아래': '맨 윗줄은 뒤집은 다음에도 맨 위에 있어요. 옆쪽을 살펴보세요.', '아무것도 바뀌지 않았어요': '튀어나온 칸이 어느 쪽에 있는지 견주어 보세요.' }, exp: '왼쪽과 오른쪽이 서로 바뀌었어요. 위아래는 그대로예요.',
    },
    show: [
        { say: '오른쪽으로 뒤집으면 왼쪽과 오른쪽이 서로 바뀌어요.', pic: beforeAfter(SHAPES[1], flipX(SHAPES[1]), ['오른쪽으로', '뒤집기']), eq: '왼쪽 ↔ 오른쪽' },
        { say: '왼쪽으로 뒤집어도 같은 모양이 돼요.', pic: beforeAfter(SHAPES[1], flipX(SHAPES[1]), ['왼쪽으로', '뒤집기']), eq: '왼쪽으로 뒤집기 = 오른쪽으로 뒤집기' },
        { say: '아래쪽으로 뒤집으면 위와 아래가 서로 바뀌어요.', pic: upDown(SHAPES[1]), eq: '위 ↔ 아래' },
        { say: '위쪽으로 뒤집어도 아래쪽으로 뒤집은 모양과 같아요.', pic: beforeAfter(SHAPES[1], flipY(SHAPES[1]), ['위쪽으로', '뒤집기']), eq: '위쪽으로 뒤집기 = 아래쪽으로 뒤집기' },
    ],
    make: [lookFlipped, whichFlip],
    types: ['flip-paint:2', 'flip-paint:3'],
    remember: '옆으로 뒤집으면 왼쪽과 오른쪽이, 위아래로 뒤집으면 위와 아래가 바뀌어요.',
};

// --- 4. 돌리기
const TURNS = [['시계 방향', 90, 1], ['시계 반대 방향', 90, 3], ['시계 방향', 180, 2], ['시계 반대 방향', 180, 2], ['시계 방향', 270, 3], ['시계 반대 방향', 270, 1]];
const TOP_GOES = { 0: '위쪽', 1: '오른쪽', 2: '아래쪽', 3: '왼쪽' };
const lookTurned = (r) => {
    const cells = anyShape(r);
    const [way, deg, q] = r.pick([...TURNS.slice(0, 3), ...TURNS]);
    const wrong = q === 2 ? ['quarter', turn(cells, 1)] : ['against', turn(cells, 4 - q)];
    const extra = q === 2 ? ['flip', flipX(cells)] : r.pick([['half', turn(cells, 2)], ['flip', flipX(cells)]]);
    const { choices, nameOf } = lineUp(r, [['right', turn(cells, q)], ['same', cells], wrong, extra]);
    const said = {
        same: '처음과 똑같아요. 한 바퀴를 다 돌려야 처음 모양이 돼요.', against: '도는 방향이 반대예요. 시곗바늘이 도는 쪽을 떠올려 보세요.', quarter: '90°만 돌렸어요. 180°는 90°를 두 번 돌린 거예요.',
        half: `180° 돌린 모양이에요. ${deg}°만큼 돌렸는지 확인해 보세요.`, flip: '뒤집은 모양이에요. 돌릴 때는 종이의 뒷면이 보이지 않아요.',
    };
    const name = [way, `${deg}°`];
    return {
        q: `도형을 ${way}으로 ${deg}°만큼 돌렸을 때의 모양을 고르세요.`, pic: beforeAfter(cells, undefined, name), choices, a: nameOf('right'),
        why: Object.fromEntries(['same', wrong[0], extra[0]].map((k) => [nameOf(k), said[k]])),
        steps: [
            { q: `${deg}°는 90°를 몇 번 돌린 것일까요?`, a: deg / 90, unit: '번', why: { _: '90, 180, 270. 90씩 뛰어 세어 보세요.' }, exp: `90°를 ${deg / 90}번 돌린 거예요.` },
            { q: '처음에 위쪽이던 굵은 선은 어느 쪽으로 갈까요?', choices: ['위쪽', '오른쪽', '아래쪽', '왼쪽'], a: TOP_GOES[q], pic: beforeAfter(cells, undefined, name, { edges: null }), why: { _: way === '시계 방향' ? '시계 방향으로 90°씩 돌면 위쪽 → 오른쪽 → 아래쪽 → 왼쪽으로 가요.' : '시계 반대 방향으로 90°씩 돌면 위쪽 → 왼쪽 → 아래쪽 → 오른쪽으로 가요.' }, exp: `${TOP_GOES[q]}으로 가요. 맨 윗줄이 ${TOP_GOES[q]}에 있는 그림을 찾아요.` },
        ],
        exp: `위쪽 부분이 ${TOP_GOES[q]}으로 간 모양이에요.`,
    };
};
const PAIRS = [
    ['시계 방향으로 270°', '시계 반대 방향으로 90°', 3], ['시계 반대 방향으로 270°', '시계 방향으로 90°', 1],
    ['시계 방향으로 90°', '시계 반대 방향으로 270°', 1], ['시계 반대 방향으로 90°', '시계 방향으로 270°', 3], ['시계 방향으로 180°', '시계 반대 방향으로 180°', 2],
];
const sameTurn = (r) => {
    const cells = anyShape(r);
    const [said, a, q] = r.pick(PAIRS);
    const deg = Number(said.match(/\d+/)[0]);
    const against = said.includes('반대') ? '시계 방향' : '시계 반대 방향';
    const wrongs = [90, 180, 270].filter((d) => `${against}으로 ${d}°` !== a).map((d) => `${against}으로 ${d}°`);
    return {
        q: `${said} 돌린 모양과 똑같아지는 것은 무엇일까요?`, pic: beforeAfter(cells, turn(cells, q), [said.split('으로')[0], `${deg}°`]), choices: r.shuffle([a, ...wrongs]), a,
        why: (one) => `${one.match(/\d+/)[0]}°와 ${deg}°를 더해 보세요. 반대 방향으로 돌려 만나려면 합이 한 바퀴여야 해요.`,
        steps: [
            { q: '한 바퀴는 몇 도일까요?', eq: '90 × 4 = □', a: 360, unit: '°', why: { _: '직각만큼 네 번 돌면 한 바퀴예요.' }, exp: '한 바퀴는 360°예요. 처음 모양으로 돌아와요.' },
            { q: `반대 방향으로는 몇 도 돌려야 같은 곳에 올까요?`, eq: `360 - ${deg} = □`, a: 360 - deg, unit: '°', why: { _: '한 바퀴에서 이미 돈 만큼을 빼 보세요.' }, exp: `${a} 돌린 것과 같아요.` },
        ],
        exp: `${deg}°와 ${360 - deg}°를 더하면 한 바퀴예요. 그래서 반대 방향으로 ${360 - deg}° 돌린 것과 같아요.`,
    };
};
const TURN_NAMES = ['시계 방향으로 90°', '180°', '시계 반대 방향으로 90°'];
const whichTurn = (r) => {
    const cells = anyShape(r);
    const q = r.int(1, 3);
    return {
        q: '도형을 어떻게 돌린 것일까요?', pic: beforeAfter(cells, turn(cells, q)), choices: TURN_NAMES, a: TURN_NAMES[q - 1],
        why: (one) => `${one} 돌리면 위쪽 부분이 ${TOP_GOES[TURN_NAMES.indexOf(one) + 1]}으로 가요. 윗줄이 어디로 갔는지 보세요.`,
        steps: [
            { q: '위쪽에 있던 굵은 선이 어느 쪽으로 갔나요?', pic: beforeAfter(cells, turn(cells, q), [], { edges: q }), choices: ['오른쪽', '아래쪽', '왼쪽'], a: TOP_GOES[q], why: { _: '움직인 모양에서 굵은 선을 찾아보세요.' }, exp: `${TOP_GOES[q]}으로 갔어요.` },
            { q: `위쪽이 ${TOP_GOES[q]}으로 가려면 어떻게 돌려야 할까요?`, choices: TURN_NAMES, a: TURN_NAMES[q - 1], why: { _: '시곗바늘은 위쪽에서 오른쪽으로 먼저 돌아요.' }, exp: `${TURN_NAMES[q - 1]} 돌린 거예요.` },
        ],
        exp: `위쪽 부분이 ${TOP_GOES[q]}으로 갔으니까 ${TURN_NAMES[q - 1]} 돌린 것이에요.`,
    };
};
// A see-through sheet turning over the dashed goal
const spin = (cells, deg, goal) => {
    const [cx, cy, s] = [150, 92, 36];
    const rot = (x, y) => { const a = deg * Math.PI / 180; return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]; };
    const h = 1.5 * s;
    return pic(300, 184, [
        poly([[-h, -h], [h, -h], [h, h], [-h, h]].map((p) => rot(...p)), 'none', 'thin'),
        ...cells.map((c) => { const [x, y] = [(c % 3) * s - h, Math.floor(c / 3) * s - h]; return poly([[x, y], [x + s, y], [x + s, y + s], [x, y + s]].map((p) => rot(...p)), 'a'); }),
        ...cellsAt(goal, cx - h, cy - h, s, 'none', 'help'), circle(cx, cy, 3, 'dark'),
    ]);
};
const T = SHAPES[2];
const lesson4 = {
    warm: [lookFlipped],
    explore: {
        say: '도형을 시계 방향으로 돌려 점선 모양과 꼭 겹치게 해 보세요.', q: '점선 모양과 겹칠 때까지 돌려 보세요.',
        slide: { min: 0, max: 270, step: 30, start: 0, pic: (v) => spin(T, v, turn(T, 1)), label: (v) => `시계 방향으로 ${v}°`, name: '도형 돌리기' }, a: 90,
        why: (v) => (Number(v) < 90 ? '조금 더 돌려야 해요. 칸이 모두 점선 안에 들어갈 때까지 돌려 보세요.' : '점선 모양을 지나갔어요. 되돌려 보세요.'), exp: '시계 방향으로 90° 돌리니 꼭 겹쳤어요.',
    },
    show: [
        { say: '시계 방향으로 90° 돌리면 위쪽 부분이 오른쪽으로 가요.', pic: beforeAfter(T, turn(T, 1), ['시계 방향', '90°'], { edges: 1 }), eq: '위쪽 → 오른쪽' },
        { say: '시계 반대 방향으로 90° 돌리면 위쪽 부분이 왼쪽으로 가요.', pic: beforeAfter(T, turn(T, 3), ['시계 반대 방향', '90°'], { edges: 3 }), eq: '위쪽 → 왼쪽' },
        { say: '180° 돌리면 위쪽 부분이 아래쪽으로 가요. 어느 방향으로 돌려도 같아요.', pic: beforeAfter(T, turn(T, 2), ['시계 방향', '180°'], { edges: 2 }), eq: '위쪽 → 아래쪽' },
        { say: '시계 방향으로 270° 돌린 것은 반대로 90° 돌린 것과 같아요.', pic: beforeAfter(T, turn(T, 3), ['시계 방향', '270°'], { edges: 3 }), eq: '270° + 90° = 360°' },
        { say: '360° 돌리면 한 바퀴를 돌아 처음 모양이 돼요.', pic: beforeAfter(T, T, ['시계 방향', '360°'], { edges: 0 }), eq: '360° → 처음과 똑같아요' },
        { say: '돌리기와 뒤집기는 달라요. 돌린 모양에는 뒷면이 보이지 않아요.', pic: pic(320, 124, [gridLines(20, 8, 28, 3, 3), cellsAt(T, 20, 8, 28), text(62, 108, '처음', { size: 14 }), gridLines(118, 8, 28, 3, 3), cellsAt(turn(T, 2), 118, 8, 28, 'b'), text(160, 108, '180° 돌리기', { size: 14 }), gridLines(216, 8, 28, 3, 3), cellsAt(flipY(T), 216, 8, 28, 'c'), text(258, 108, '아래로 뒤집기', { size: 14 })]) },
    ],
    make: [lookTurned, whichTurn, sameTurn],
    types: ['turn-paint:2', 'turn-paint:3'],
    remember: '돌릴 때는 위쪽 부분이 어디로 가는지 보면 돼요. 360° 돌리면 처음과 같아요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
