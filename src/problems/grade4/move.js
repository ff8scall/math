import { combinations, growShape, isSameCells, moveCells, undo } from '../cells.js';

const DIRECTIONS = { 오른쪽: [1, 0], 왼쪽: [-1, 0], 위쪽: [0, -1], 아래쪽: [0, 1] };
const DOTS = 7;
const NUMBER_WORDS = { 2: '두', 3: '세', 4: '네', 5: '다섯' };

const step = ([x, y], [name, count], sign = 1) => [x + DIRECTIONS[name][0] * count * sign, y + DIRECTIONS[name][1] * count * sign];
const isOnBoard = ([x, y]) => x >= 0 && y >= 0 && x < DOTS && y < DOTS;
const routeOf = (start, moves) => moves.reduce((path, move) => [...path, step(path.at(-1), move)], [start]);
const describeMoves = (moves) => moves.map(([name, count]) => `${name}으로 ${count}칸`).join(', ');
const describeDot = ([x, y]) => `왼쪽에서 ${x + 1}번째, 아래에서 ${DOTS - y}번째 점`;

const moveDot = {
    id: 'move-dot',
    name: '점을 옮겨 보물 찾기',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const horizontal = () => [rand.pick(['오른쪽', '왼쪽']), rand.int(1, 5)];
        const vertical = () => [rand.pick(['위쪽', '아래쪽']), rand.int(1, 5)];
        const { start, moves } = rand.until(() => {
            const pair = rand.shuffle([horizontal(), vertical()]);
            return {
                start: [rand.int(0, DOTS - 1), rand.int(0, DOTS - 1)],
                moves: level === 2 ? [...pair, ['오른쪽', '왼쪽'].includes(pair[0][0]) ? horizontal() : vertical()] : pair,
            };
        }, ({ start: from, moves: list }) => {
            const path = routeOf(from, list);
            return path.every(isOnBoard) && path.at(-1).join() !== from.join();
        });
        const path = routeOf(start, moves);
        const end = path.at(-1);
        const isReverse = level === 3;
        const solution = isReverse ? start : end;
        const given = isReverse ? end : start;
        const traps = [
            given,
            // Counts the starting dot as the first step
            moves.reduce((at, [name, count], i) => (i === 0 ? step(at, [name, count - 1]) : step(at, [name, count])), start),
            // Goes on in the same direction instead of back
            isReverse ? moves.reduce((at, move) => step(at, move), end) : moves.reduce((at, move) => step(at, move, -1), start),
        ];
        return {
            q: isReverse
                ? `어떤 점을 ${describeMoves(moves)} 옮겼더니 ★에 왔어요. 처음에 있던 자리에 점을 놓으세요.`
                : `●에서 ${describeMoves(moves)} 옮기면 보물이 있어요. 보물이 있는 자리에 점을 놓으세요.`,
            input: 'dot',
            figure: { kind: 'dots', dots: DOTS, given, isReverse, path },
            solution,
            traps: traps.filter((dot) => isOnBoard(dot) && dot.join() !== solution.join()),
            ans: describeDot(solution),
            exp: isReverse
                ? `★에서 거꾸로 돌아가요. ${describeMoves([...moves].reverse().map(([name, count]) => [{ 오른쪽: '왼쪽', 왼쪽: '오른쪽', 위쪽: '아래쪽', 아래쪽: '위쪽' }[name], count]))} 옮기면 처음 자리예요.`
                : '점이 있는 자리는 세지 않고, 옮긴 다음 칸부터 1칸으로 세어요.',
            hint: isReverse ? '★에서 출발해서 반대 방향으로 돌아가 보세요.' : '첫 번째로 옮긴 곳까지 화살표로 그렸어요. 이어서 옮겨 보세요.',
        };
    },
};

const FLIPS = [['오른쪽', 'x'], ['왼쪽', 'x'], ['위쪽', 'y'], ['아래쪽', 'y']];
const describeTurn = (angle) => `${angle < 0 ? '시계 반대 방향' : '시계 방향'}으로 ${Math.abs(angle)}°`;

// Every other way of moving the shape gives a different picture
const looksDifferent = (cells, size) => {
    const pictures = [
        cells,
        ...[90, 180, 270].map((angle) => moveCells(cells, size, { type: 'turn', angle })),
        ...['x', 'y'].map((axis) => moveCells(cells, size, { type: 'flip', axis })),
    ].map((picture) => picture.join());
    return new Set(pictures).size === pictures.length;
};
const drawShape = (rand, size, [low, high]) => rand.until(() => growShape(rand, size, rand.int(low, high)), (cells) => looksDifferent(cells, size));

const flipPaint = {
    id: 'flip-paint',
    name: '뒤집은 모양 칠하기',
    levels: [2, 3],
    generate: (rand, level) => {
        const size = level === 2 ? 3 : 4;
        const cells = drawShape(rand, size, level === 2 ? [4, 6] : [6, 8]);
        const [side, axis] = rand.pick(FLIPS);
        const move = { type: 'flip', axis };
        return {
            q: `왼쪽 모양을 ${side}으로 뒤집은 모양을 오른쪽 모눈에 칠하세요.`,
            input: 'cells',
            figure: { kind: 'cells', size, cells, move, isReverse: false },
            solution: moveCells(cells, size, move),
            traps: [cells, moveCells(cells, size, { type: 'flip', axis: axis === 'x' ? 'y' : 'x' })],
            ans: '정답 그림을 보세요.',
            exp: axis === 'x'
                ? '왼쪽이나 오른쪽으로 뒤집으면 왼쪽과 오른쪽이 서로 바뀌어요. 위아래는 그대로예요.'
                : '위쪽이나 아래쪽으로 뒤집으면 위와 아래가 서로 바뀌어요. 왼쪽과 오른쪽은 그대로예요.',
            hint: '투명 필름을 천천히 뒤집어 보면서 어느 칸으로 가는지 살펴보세요.',
        };
    },
};

const turnPaint = {
    id: 'turn-paint',
    name: '돌린 모양 칠하기',
    levels: [2, 3],
    generate: (rand, level) => {
        const size = level === 2 ? 3 : 4;
        const cells = drawShape(rand, size, level === 2 ? [4, 6] : [6, 8]);
        const angle = rand.pick(level === 2 ? [90, 90, -90, 180] : [90, -90, 180, 270, -270]);
        const move = { type: 'turn', angle };
        return {
            q: `왼쪽 모양을 ${describeTurn(angle)} 돌린 모양을 오른쪽 모눈에 칠하세요.`,
            input: 'cells',
            figure: { kind: 'cells', size, cells, move, isReverse: false },
            solution: moveCells(cells, size, move),
            traps: [
                cells,
                moveCells(cells, size, { type: 'flip', axis: 'x' }),
                ...(angle === 180 ? [] : [moveCells(cells, size, { type: 'turn', angle: -angle })]),
            ],
            ans: '정답 그림을 보세요.',
            exp: {
                90: '시계 방향으로 90° 돌리면 위쪽 줄이 오른쪽 줄로 가요.',
                180: '180° 돌리면 위쪽 줄이 아래쪽으로 가고, 왼쪽과 오른쪽도 바뀌어요.',
                270: '시계 방향으로 270° 돌리면 위쪽 줄이 왼쪽 줄로 가요. 시계 반대 방향으로 90° 돌린 것과 같아요.',
                '-90': '시계 반대 방향으로 90° 돌리면 위쪽 줄이 왼쪽 줄로 가요.',
                '-270': '시계 반대 방향으로 270° 돌리면 위쪽 줄이 오른쪽 줄로 가요. 시계 방향으로 90° 돌린 것과 같아요.',
            }[angle],
            hint: '투명 필름을 천천히 돌려 보면서 위쪽 줄이 어디로 가는지 살펴보세요.',
        };
    },
};

const beforePaint = {
    id: 'before-paint',
    name: '움직이기 전 모양은?',
    levels: [3],
    generate: (rand) => {
        const size = 3;
        const before = drawShape(rand, size, [4, 6]);
        const angle = rand.pick([90, -90]);
        const move = { type: 'turn', angle };
        const after = moveCells(before, size, move);
        return {
            q: `어떤 모양을 ${describeTurn(angle)} 돌렸더니 오른쪽 모양이 되었어요. 처음 모양을 왼쪽 모눈에 칠하세요.`,
            input: 'cells',
            figure: { kind: 'cells', size, cells: after, move, isReverse: true },
            solution: moveCells(after, size, undo(move)),
            traps: [after, moveCells(after, size, move)],
            ans: '정답 그림을 보세요.',
            exp: `거꾸로 되돌리면 돼요. 오른쪽 모양을 ${describeTurn(-angle)} 돌리면 처음 모양이에요.`,
            hint: '내가 칠한 모양을 필름으로 돌려 보세요. 오른쪽 모양과 딱 겹쳐야 해요.',
        };
    },
};

const SYMMETRIES = [
    { move: { type: 'turn', angle: 180 }, count: 2 },
    { move: { type: 'turn', angle: 180 }, count: 3 },
    { move: { type: 'turn', angle: 180 }, count: 4 },
    { move: { type: 'turn', angle: 180 }, count: 5 },
    { move: { type: 'turn', angle: 90 }, count: 4 },
    { move: { type: 'turn', angle: 90 }, count: 5 },
    { move: { type: 'flip', axis: 'x' }, count: 2 },
    { move: { type: 'flip', axis: 'y' }, count: 2 },
];

const samePaint = {
    id: 'same-paint',
    name: '움직여도 그대로인 무늬 만들기',
    levels: [4],
    generate: (rand) => {
        const size = 3;
        const { move, count } = rand.pick(SYMMETRIES);
        const solution = combinations(Array.from({ length: size * size }, (_, i) => i), count)
            .filter((cells) => isSameCells(moveCells(cells, size, move), cells));
        const action = move.type === 'turn' ? `${move.angle === 90 ? '시계 방향으로 ' : ''}${move.angle}° 돌려도` : move.axis === 'x' ? '오른쪽으로 뒤집어도' : '아래쪽으로 뒤집어도';
        return {
            q: `모눈에서 ${NUMBER_WORDS[count]} 칸을 칠해요. ${action} 처음과 똑같은 무늬를 모두 찾으세요.`,
            input: 'album',
            figure: { kind: 'cells-album', size, move, count },
            solution,
            traps: [solution.slice(1), [...solution.slice(1), [0, 1, 2, 3].slice(0, count)]],
            ans: `${solution.length}가지`,
            exp: move.type === 'turn'
                ? `${move.angle === 90 ? '돌릴 때 차례로 자리가 바뀌는 네 칸을 함께 칠해요.' : '가운데를 사이에 두고 마주 보는 칸을 짝으로 칠해요.'}${count % 2 ? ' 남은 한 칸은 가운데 칸이에요.' : ''} 모두 ${solution.length}가지예요.`
                : `뒤집을 때 서로 바뀌는 칸을 짝으로 칠하거나, 자리가 바뀌지 않는 가운데 줄에서 칠해요. 모두 ${solution.length}가지예요.`,
            hint: '한 칸을 칠했을 때 움직이면 어느 칸으로 가는지 먼저 찾아보세요.',
        };
    },
};

export const moveTypes = [moveDot, flipPaint, turnPaint, beforePaint, samePaint];
