// Painted squares on a size x size board, as sorted numbers (row * size + column)
const sort = (cells) => [...cells].sort((a, b) => a - b);
const mapCells = (cells, size, move) => sort(cells.map((cell) => {
    const [row, column] = move(Math.floor(cell / size), cell % size);
    return row * size + column;
}));

export const isSameCells = (a, b) => a.length === b.length && sort(a).join() === sort(b).join();

// move: { type: 'turn', angle: clockwise degrees } or { type: 'flip', axis: 'x' (left-right) | 'y' (up-down) }
export const moveCells = (cells, size, move) => {
    if (move.type === 'flip') {
        return mapCells(cells, size, (r, c) => (move.axis === 'x' ? [r, size - 1 - c] : [size - 1 - r, c]));
    }
    let moved = sort(cells);
    for (let i = 0; i < (((move.angle % 360) + 360) % 360) / 90; i++) moved = mapCells(moved, size, (r, c) => [c, size - 1 - r]);
    return moved;
};

export const undo = (move) => (move.type === 'flip' ? move : { ...move, angle: -move.angle });

export const neighbours = (cell, size) => {
    const [row, column] = [Math.floor(cell / size), cell % size];
    return [[row - 1, column], [row + 1, column], [row, column - 1], [row, column + 1]]
        .filter(([r, c]) => r >= 0 && r < size && c >= 0 && c < size)
        .map(([r, c]) => r * size + c);
};

// One connected shape
export const growShape = (rand, size, count) => {
    const cells = [rand.int(0, size * size - 1)];
    while (cells.length < count) {
        const edge = [...new Set(cells.flatMap((cell) => neighbours(cell, size)))].filter((cell) => !cells.includes(cell));
        cells.push(rand.pick(edge));
    }
    return sort(cells);
};

export const combinations = (items, count) => {
    if (count === 0) return [[]];
    return items.flatMap((item, i) => combinations(items.slice(i + 1), count - 1).map((rest) => [item, ...rest]));
};
