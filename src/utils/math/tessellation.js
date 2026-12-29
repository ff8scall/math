// Edges for a square tile: points from (0, 0) to (1, 0); the second number leaves the straight line.
// Whatever is added on one side is taken away on the opposite side, so the tiles always fit.
const curve = (f, n = 24) => Array.from({ length: n + 1 }, (_, i) => [i / n, f(i / n)]);
const KNOB_GAP = 0.6;
const knob = Array.from({ length: 25 }, (_, i) => {
    const angle = KNOB_GAP + (i / 24) * 2 * (Math.PI - KNOB_GAP);
    return [0.5 - 0.11 * Math.sin(angle), 0.14 - 0.11 * Math.cos(angle)];
});
export const EDGES = {
    straight: ['곧은 변', [[0, 0], [1, 0]]],
    peak: ['뾰족한 변', [[0, 0], [0.3, 0], [0.5, 0.22], [0.7, 0], [1, 0]]],
    round: ['둥근 변', curve((t) => 0.2 * Math.sin(Math.PI * t) ** 2)],
    wave: ['물결 변', curve((t) => 0.13 * Math.sin(2 * Math.PI * t))],
    step: ['계단 변', [[0, 0], [0.3, 0], [0.3, 0.18], [0.7, 0.18], [0.7, 0], [1, 0]]],
    puzzle: ['퍼즐 변', [[0, 0], [knob[0][0], 0], ...knob, [knob.at(-1)[0], 0], [1, 0]]],
};

// Clockwise outline of the tile whose corner is at column x, row y
export const makeTile = (topId, sideId, x, y) => {
    const top = EDGES[topId][1].map(([t, d]) => [t, -d]);
    const side = EDGES[sideId][1].map(([t, d]) => [d, t]);
    return [
        ...top,
        ...side.map(([a, b]) => [a + 1, b]),
        ...[...top].reverse().map(([a, b]) => [a, b + 1]),
        ...[...side].reverse(),
    ].map(([a, b]) => [a + x, b + y]);
};

const H = Math.sqrt(3) / 2;
const grid = (columns, rows, make) => Array.from({ length: rows + 2 }, (_, r) => r - 1).flatMap((r) => Array.from({ length: columns + 2 }, (_, c) => c - 1).flatMap((c) => make(c, r)));
const mod = (n, m) => ((n % m) + m) % m;

// Every pattern fills w by h (in side lengths) and returns { points, tone }; the edge is clipped later
export const PATTERNS = {
    triangle: ['정삼각형', (w, h) => grid(Math.ceil(w), Math.ceil(h / H), (c, r) => {
        const x = c + (mod(r, 2) ? 0.5 : 0);
        const y = r * H;
        return [
            { points: [[x, y], [x + 1, y], [x + 0.5, y + H]], tone: 0 },
            { points: [[x + 1, y], [x + 1.5, y + H], [x + 0.5, y + H]], tone: 1 },
        ];
    })],
    hexagon: ['정육각형', (w, h) => grid(Math.ceil(w / (2 * H)), Math.ceil(h / 1.5), (c, r) => {
        const [x, y] = [(c + (mod(r, 2) ? 0.5 : 0)) * 2 * H, r * 1.5];
        return [{ points: [[0, -1], [H, -0.5], [H, 0.5], [0, 1], [-H, 0.5], [-H, -0.5]].map(([a, b]) => [x + a, y + b]), tone: mod(c - (r - mod(r, 2)) / 2 - (mod(r, 2) ? 1 : 0), 3) }];
    })],
    cubes: ['마름모 (상자 무늬)', (w, h) => grid(Math.ceil(w / (2 * H)), Math.ceil(h / 1.5), (c, r) => {
        const [x, y] = [(c + (mod(r, 2) ? 0.5 : 0)) * 2 * H, r * 1.5];
        const [top, right, low, bottom, down, left] = [[0, -1], [H, -0.5], [H, 0.5], [0, 1], [-H, 0.5], [-H, -0.5]].map(([a, b]) => [x + a, y + b]);
        const middle = [x, y];
        return [{ points: [top, right, middle, left], tone: 0 }, { points: [right, low, bottom, middle], tone: 1 }, { points: [left, middle, bottom, down], tone: 2 }];
    })],
    octagon: ['정팔각형과 정사각형', (w, h) => {
        const k = Math.SQRT1_2;
        const s = 1 + 2 * k;
        return grid(Math.ceil(w / s), Math.ceil(h / s), (c, r) => {
            const [x, y] = [c * s, r * s];
            return [
                { points: [[k, 0], [k + 1, 0], [s, k], [s, k + 1], [k + 1, s], [k, s], [0, k + 1], [0, k]].map(([a, b]) => [x + a, y + b]), tone: mod(c + r, 2) },
                { points: [[0, -k], [k, 0], [0, k], [-k, 0]].map(([a, b]) => [x + a, y + b]), tone: 2 },
            ];
        });
    }],
};

export const makePattern = (w, h, topId, sideId) => grid(Math.ceil(w), Math.ceil(h), (c, r) => [{ points: makeTile(topId, sideId, c, r), tone: mod(c + r, 2) }]);
