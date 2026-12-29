import { CUBE_NETS, foldNet, makeCuboidNet } from './nets.js';

// Paper nets: where to cut, where to fold and where the glue tabs go. Lengths in millimetres.
const add = (p, v, k) => p.map((n, i) => n + v[i] * k);
const minus = (v) => v.map((n) => -n);

// Lays a face flat and, at the same time, folds it into its place on the solid.
// u and v are the right and down directions of the folded face, n points outward.
const walk = (face, unit, x, y, o, u, v, n) => {
    const [w, h] = [(face.w ?? 1) * unit, (face.h ?? 1) * unit];
    const here = { id: face.id, x, y, w, h, o, u, v, open: face.children.map((child) => child.side) };
    const next = (face.children ?? []).flatMap((child) => {
        const [cw, ch] = [(child.w ?? 1) * unit, (child.h ?? 1) * unit];
        const back = { right: 'left', left: 'right', up: 'down', down: 'up' }[child.side];
        const placed = {
            right: () => walk(child, unit, x + w, y, add(o, u, w), minus(n), v, u),
            left: () => walk(child, unit, x - cw, y, add(o, n, -cw), n, v, minus(u)),
            down: () => walk(child, unit, x, y + h, add(o, v, h), u, minus(n), v),
            up: () => walk(child, unit, x, y - ch, add(o, n, -ch), u, n, minus(v)),
        }[child.side]();
        placed[0].open.push(back);
        return placed;
    });
    return [here, ...next];
};

const edgesOf = ({ id, x, y, w, h, o, u, v, open }) => [
    { side: 'up', from: [x, y], to: [x + w, y], a: o, b: add(o, u, w) },
    { side: 'right', from: [x + w, y], to: [x + w, y + h], a: add(o, u, w), b: add(add(o, u, w), v, h) },
    { side: 'down', from: [x + w, y + h], to: [x, y + h], a: add(add(o, u, w), v, h), b: add(o, v, h) },
    { side: 'left', from: [x, y + h], to: [x, y], a: add(o, v, h), b: o },
].map((edge) => ({ ...edge, id, isFold: open.includes(edge.side), key: edge.a.map((n, i) => Math.round((n + edge.b[i]) * 10)).join() }));

// A trapezoid on the outer side of an edge. Edges run clockwise, so outside is on the left.
const makeTab = ({ from, to }, depth) => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const [dx, dy] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
    const inset = Math.min(depth * 1.3, length * 0.3);
    const at = (along, out) => [from[0] + dx * along + dy * out, from[1] + dy * along - dx * out];
    return [from, at(inset, depth), at(length - inset, depth), to];
};

export const buildNet = (root, unit) => {
    const faces = walk(root, unit, 0, 0, [0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
    const edges = faces.flatMap(edgesOf);
    const outer = edges.filter((edge) => !edge.isFold);
    const seen = new Set();
    // The two edges that meet on the solid share one tab
    const tabbed = outer.filter(({ key }) => !seen.has(key) && seen.add(key));
    const depth = Math.min(7, Math.min(...faces.flatMap(({ w, h }) => [w, h])) * 0.4);
    const tabs = tabbed.map((edge) => makeTab(edge, depth));
    // Every fold line belongs to two faces
    const folds = edges.filter((edge, i) => edge.isFold && edges.findIndex((other) => other.isFold && other.key === edge.key) === i);
    const points = [...faces.flatMap(({ x, y, w, h }) => [[x, y], [x + w, y + h]]), ...tabs.flat()];
    const [minX, minY] = [0, 1].map((i) => Math.min(...points.map((p) => p[i])));
    const [maxX, maxY] = [0, 1].map((i) => Math.max(...points.map((p) => p[i])));
    return {
        faces: faces.map(({ id, x, y, w, h }) => ({ id, x, y, w, h })),
        cuts: outer.filter((edge) => !tabbed.includes(edge)).map(({ from, to }) => [from, to]),
        folds: [...folds, ...tabbed].map(({ from, to }) => [from, to]),
        tabs,
        pairs: outer.length / 2,
        box: [minX, minY, maxX - minX, maxY - minY],
    };
};

export const cubePaper = (index, mm) => {
    const { root, partner } = foldNet(CUBE_NETS[index].cells);
    return { ...buildNet(root, mm), partner };
};
export const cuboidPaper = (w, d, h, unit = 10) => buildNet(makeCuboidNet(w, d, h).root, unit);

// Dice: opposite faces add up to 7
export const diceNumbers = (partner) => {
    const numbers = [];
    let next = 1;
    partner.forEach((other, i) => {
        if (numbers[i]) return;
        numbers[i] = next;
        numbers[other] = 7 - next;
        next += 1;
    });
    return numbers;
};
