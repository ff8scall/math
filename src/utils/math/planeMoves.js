// Slides, flips and turns on a grid. The centre (★) is [0, 0] and y grows downwards, as on screen.
export const LIMIT = 5; // the grid runs from -LIMIT to LIMIT
export const NAMES = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'];

export const SHAPES = [
    { id: 'long', label: '길쭉한 사각형', points: [[0, 0], [3, -3], [4, -2], [1, 1]] },
    { id: 'triangle', label: '직각삼각형', points: [[-1, -3], [-1, 1], [2, 1]] },
    { id: 'flag', label: '깃발', points: [[-1, -3], [2, -2], [0, -1], [0, 3], [-1, 3]] },
    { id: 'arrow', label: '화살표', points: [[0, -4], [2, -2], [1, -2], [1, 2], [-1, 2], [-1, -2], [-2, -2]] },
    { id: 'nieun', label: 'ㄴ 모양', points: [[-1, -2], [0, -2], [0, 1], [2, 1], [2, 2], [-1, 2]] },
    { id: 'f', label: 'F 모양', points: [[-1, -3], [2, -3], [2, -2], [0, -2], [0, -1], [1, -1], [1, 0], [0, 0], [0, 3], [-1, 3]] },
];

// Where a point is when the move is t done (0 to 1). angle is clockwise in degrees.
export const movePoint = (move, [x, y], t = 1) => {
    if (move.type === 'push') return [x + move.dx * t, y + move.dy * t];
    if (move.type === 'flip') {
        const k = 1 - 2 * t;
        return move.axis === 'x' ? [x * k + 0, y] : [x, y * k + 0];
    }
    const angle = (move.angle * t * Math.PI) / 180;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const moved = [x * cos - y * sin, x * sin + y * cos];
    return t === 1 ? moved.map((v) => Math.round(v) + 0) : moved;
};

export const moveShape = (move, points, t = 1) => points.map((point) => movePoint(move, point, t));

export const isOnBoard = (points) => points.every((point) => point.every((v) => Math.abs(v) <= LIMIT));

// The line a point draws while it moves
export const pathOf = (move, point, t = 1, steps = 48) => (
    Array.from({ length: steps + 1 }, (_, i) => movePoint(move, point, (t * i) / steps))
);

export const farthest = (points) => {
    const distances = points.map(([x, y]) => Math.hypot(x, y));
    return distances.indexOf(Math.max(...distances));
};

const partText = ([x, y]) => {
    if (x) return `${x > 0 ? '오른쪽' : '왼쪽'} ${Math.abs(x)}칸`;
    return `${y > 0 ? '아래' : '위'} ${Math.abs(y)}칸`;
};

// Splits the way from ★ to a corner into across and up/down, and tells where each part goes:
// [['오른쪽 3칸', '위 3칸'], ['위 2칸', '왼쪽 2칸']]
export const explainCorner = (move, [x, y]) => (
    [[x, 0], [0, y]]
        .filter((part) => part[0] || part[1])
        .map((part) => [partText(part), partText(movePoint(move, part))])
);

export const describeMove = (move) => {
    if (move.type === 'push') {
        const way = move.dx ? (move.dx > 0 ? '오른쪽' : '왼쪽') : (move.dy > 0 ? '아래쪽' : '위쪽');
        return `${way}으로 1칸 밀기`;
    }
    if (move.type === 'flip') return move.axis === 'x' ? '왼쪽·오른쪽으로 뒤집기' : '위·아래로 뒤집기';
    return `${move.angle > 0 ? '오른쪽(시계 방향)' : '왼쪽(시계 반대 방향)'}으로 ${Math.abs(move.angle)}° 돌리기`;
};
