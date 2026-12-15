// Geometry of the tangram. Lengths: the seven pieces make a 4 by 4 square.
const CORNERS = {
    big1: [[0, 0], [4, 0], [2, 2]],
    big2: [[0, 0], [2, 2], [0, 4]],
    mid: [[4, 2], [4, 4], [2, 4]],
    para: [[0, 4], [1, 3], [3, 3], [2, 4]],
    square: [[2, 2], [3, 1], [4, 2], [3, 3]],
    small1: [[4, 0], [4, 2], [3, 1]],
    small2: [[2, 2], [3, 3], [1, 3]],
};

// Corners are kept around the centre of the piece
export const PIECES = Object.entries(CORNERS).map(([id, corners]) => {
    const cx = corners.reduce((sum, [x]) => sum + x, 0) / corners.length;
    const cy = corners.reduce((sum, [, y]) => sum + y, 0) / corners.length;
    return { id, corners: corners.map(([x, y]) => [x - cx, y - cy]) };
});

// place = { turn (0-7, steps of 45 degrees), flip, x, y }
export const getCorners = (index, { turn, flip, x, y }) => {
    const cos = Math.cos(turn * Math.PI / 4);
    const sin = Math.sin(turn * Math.PI / 4);
    return PIECES[index].corners.map(([px, py]) => {
        const fx = flip ? -px : px;
        return [fx * cos - py * sin + x, fx * sin + py * cos + y];
    });
};

const isInside = ([x, y], corners) => {
    let inside = false;
    for (let i = 0, j = corners.length - 1; i < corners.length; j = i, i += 1) {
        const [xi, yi] = corners[i];
        const [xj, yj] = corners[j];
        if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
};

// Moves a dropped piece so that one of its corners meets a nearby corner
export const snap = (index, place, otherCorners, reach = 0.4) => {
    let best = null;
    for (const [x, y] of getCorners(index, place)) {
        for (const [ox, oy] of otherCorners) {
            const distance = Math.hypot(ox - x, oy - y);
            if (distance < (best?.distance ?? reach)) best = { distance, dx: ox - x, dy: oy - y };
        }
    }
    return best ? { ...place, x: place.x + best.dx, y: place.y + best.dy } : place;
};

// All pieces together are as large as the outline, so covering it means nothing overlaps
export const isCovered = (target, places) => {
    const pieces = places.map((place, i) => getCorners(i, place));
    let total = 0;
    let covered = 0;
    target.forEach((place, i) => {
        const corners = getCorners(i, place);
        const xs = corners.map(([x]) => x);
        const ys = corners.map(([, y]) => y);
        for (let x = Math.min(...xs) + 0.07; x < Math.max(...xs); x += 0.15) {
            for (let y = Math.min(...ys) + 0.07; y < Math.max(...ys); y += 0.15) {
                if (!isInside([x, y], corners)) continue;
                total += 1;
                if (pieces.some((piece) => isInside([x, y], piece))) covered += 1;
            }
        }
    });
    return covered / total > 0.985;
};

// Puts a solution in the middle of the given box
export const centre = (solution, width, height) => {
    const places = solution.map(([turn, flip, x, y]) => ({ turn, flip: Boolean(flip), x, y }));
    const points = places.flatMap((place, i) => getCorners(i, place));
    const middle = (values) => (Math.min(...values) + Math.max(...values)) / 2;
    const dx = width / 2 - middle(points.map(([x]) => x));
    const dy = height / 2 - middle(points.map(([, y]) => y));
    return places.map((place) => ({ ...place, x: place.x + dx, y: place.y + dy }));
};

export const encodePlaces = (places) => places.map(({ turn, flip, x, y }) => (
    [turn, flip ? 1 : 0, Math.round(x * 100), Math.round(y * 100)].join('.')
)).join('_');

export const decodePlaces = (text) => {
    const places = (text ?? '').split('_').map((part) => part.split('.').map(Number));
    if (places.length !== PIECES.length || places.some((p) => p.length !== 4 || !p.every(Number.isFinite))) return null;
    return places.map(([turn, flip, x, y]) => ({ turn: ((turn % 8) + 8) % 8, flip: flip === 1, x: x / 100, y: y / 100 }));
};
