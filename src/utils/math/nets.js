import { rand } from './problemUtils.js';

// A cube net is a list of [column, row] cells
const row = (y, from, to) => Array.from({ length: to - from + 1 }, (_, i) => [from + i, y]);

// The 11 nets of a cube, grouped by how many squares are in each row
export const CUBE_NETS = [
    ...[[0, 0], [0, 1], [0, 2], [0, 3], [1, 1], [1, 2]].map(([top, bottom]) => ({ group: '1-4-1', cells: [[top, 0], ...row(1, 0, 3), [bottom, 2]] })),
    ...[1, 2, 3].map((bottom) => ({ group: '2-3-1', cells: [...row(0, 0, 1), ...row(1, 1, 3), [bottom, 2]] })),
    { group: '2-2-2', cells: [...row(0, 0, 1), ...row(1, 1, 2), ...row(2, 2, 3)] },
    { group: '3-3', cells: [...row(0, 0, 2), ...row(1, 2, 4)] },
];

const SIDES = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] };
const key = ([x, y]) => `${x},${y}`;
const negate = (v) => v.map((n) => -n + 0);

// Frames while rolling over an edge: [right, down, outward] directions of a face
const roll = ([right, down, out], side) => ({
    right: [negate(out), down, right],
    left: [out, down, negate(right)],
    down: [right, negate(out), down],
    up: [right, out, negate(down)],
})[side];

// The face with the fewest folds to the farthest square stays in front
const buildTree = (cells) => {
    const names = new Map(cells.map((cell, i) => [key(cell), i]));
    const trees = cells.map((root, rootIndex) => {
        const seen = new Set([rootIndex]);
        const top = { id: rootIndex, cell: root, frame: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], children: [] };
        const faces = [top];
        let depth = 0;
        for (let level = [top]; level.length > 0; depth += 1) {
            level = level.flatMap((face) => {
                for (const [side, [dx, dy]] of Object.entries(SIDES)) {
                    const cell = [face.cell[0] + dx, face.cell[1] + dy];
                    const id = names.get(key(cell));
                    if (id === undefined || seen.has(id)) continue;
                    seen.add(id);
                    face.children.push({ id, side, cell, frame: roll(face.frame, side), children: [] });
                }
                faces.push(...face.children);
                return face.children;
            });
        }
        return { root: top, faces, depth };
    });
    return trees.sort((a, b) => a.depth - b.depth)[0];
};

// Folds the squares: { root, isConnected, isCube, partner, overlaps }, where partner[i] is the
// opposite face and overlaps[i] tells that another face ends up in the same place
export const foldNet = (cells) => {
    const { root, faces } = buildTree(cells);
    const directions = new Map(faces.map((face) => [face.id, key3(face.frame[2])]));
    const isConnected = faces.length === cells.length;
    const isCube = isConnected && cells.length === 6 && new Set(directions.values()).size === 6;
    const partner = cells.map((_, i) => {
        const mine = faces.find((face) => face.id === i);
        return mine ? faces.find((face) => directions.get(face.id) === key3(negate(mine.frame[2])))?.id ?? null : null;
    });
    const places = [...directions.values()];
    const overlaps = cells.map((_, i) => places.filter((place) => place === directions.get(i)).length > 1);
    return { root, isConnected, isCube, partner, overlaps };
};

const key3 = (v) => v.join(',');

// Colour number of each face: opposite faces share one
export const pairColours = ({ partner }) => {
    const colours = [];
    let next = 0;
    partner.forEach((other, i) => {
        if (colours[i] !== undefined) return;
        colours[i] = next;
        if (other !== null) colours[other] = next;
        next += 1;
    });
    return colours;
};

export const normalise = (cells) => {
    const minX = Math.min(...cells.map(([x]) => x));
    const minY = Math.min(...cells.map(([, y]) => y));
    return cells.map(([x, y]) => [x - minX, y - minY]);
};

const turnNet = (cells) => {
    let turned = cells;
    for (let i = rand.int(0, 3); i > 0; i -= 1) turned = turned.map(([x, y]) => [-y, x]);
    return normalise(rand.bool() ? turned.map(([x, y]) => [-x, y]) : turned);
};

const randomHexomino = () => {
    const cells = [[0, 0]];
    while (cells.length < 6) {
        const [x, y] = rand.pick(cells);
        const [dx, dy] = rand.pick(Object.values(SIDES));
        const cell = [x + dx, y + dy];
        if (!cells.some((other) => key(other) === key(cell))) cells.push(cell);
    }
    return normalise(cells);
};

// Half of the questions can be folded into a cube
export const makeNetQuestion = () => {
    if (rand.bool()) return { cells: turnNet(rand.pick(CUBE_NETS).cells), isCube: true };
    for (;;) {
        const cells = randomHexomino();
        // Small enough for the drawing grid
        const span = Math.max(...cells.flat()) + 1;
        if (span <= 5 && !foldNet(cells).isCube) return { cells, isCube: false };
    }
};

// Faces with their own sizes, for the cuboid (width, depth and height)
export const makeCuboidNet = (w, d, h) => {
    const root = {
        id: 0, w, h: d, children: [
            { id: 1, side: 'up', w, h, children: [] },
            { id: 2, side: 'down', w, h, children: [] },
            { id: 3, side: 'left', w: h, h: d, children: [] },
            { id: 4, side: 'right', w: h, h: d, children: [{ id: 5, side: 'right', w, h: d, children: [] }] },
        ],
    };
    return { root, colours: [0, 1, 1, 2, 2, 0], thickness: h };
};

// Places every face on the flat net: [{ id, x, y, w, h }], starting at 0, 0
export const layOut = (root) => {
    const place = (face, x, y) => {
        const { w = 1, h = 1 } = face;
        return [{ id: face.id, x, y, w, h }, ...face.children.flatMap((child) => {
            const { w: cw = 1, h: ch = 1 } = child;
            const [cx, cy] = { right: [x + w, y], left: [x - cw, y], down: [x, y + h], up: [x, y - ch] }[child.side];
            return place(child, cx, cy);
        })];
    };
    const faces = place(root, 0, 0);
    const minX = Math.min(...faces.map((f) => f.x));
    const minY = Math.min(...faces.map((f) => f.y));
    const placed = faces.map((f) => ({ ...f, x: f.x - minX, y: f.y - minY }));
    return {
        faces: placed,
        width: Math.max(...placed.map((f) => f.x + f.w)),
        height: Math.max(...placed.map((f) => f.y + f.h)),
    };
};

export const encodeNet = (cells) => cells.map(([x, y]) => `${x}${y}`).join('-');

export const decodeNet = (text, columns, rows) => {
    const cells = (text ?? '').split('-').map((part) => [...part].map(Number));
    const isValid = cells.length <= 6 && new Set(cells.map(key)).size === cells.length
        && cells.every((cell) => cell.length === 2 && cell[0] < columns && cell[1] < rows && cell.every(Number.isInteger));
    return isValid ? cells : null;
};
