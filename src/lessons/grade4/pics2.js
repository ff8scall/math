// Pictures for the second semester of grade 4
import { card, circle, curve, frac, gridLines, line, pic, poly, range, rect, text } from '../kit.js';

const R = (n) => Math.round(n * 100) / 100;
const crossed = (x, y, r) => [line(x - r, y + r, x + r, y - r), line(x - r, y - r, x + r, y + r)];

// --- Fractions: bars
// A bar cut into d pieces. on: [[how many, fill], ...]. gone: how many painted ones, from the right, are crossed out.
export const bar = (d, on = [], gone = 0) => ({ d, on, gone });
export const full = (n, fill = 'soft', gone = 0) => range(n).map((i) => bar(1, [[1, fill]], i >= n - gone ? 1 : 0));
// A mixed number: whole bars, then one cut bar
export const mixedBars = (w, n, d, fill = 'soft') => [...full(w, fill), ...(n ? [bar(d, [[n, fill]])] : [])];
// rows: lists of bars. labels: '2/5' written on the left. slots: room for that many bars.
export const barsPic = (rows, { labels, slots } = {}) => {
    const left = labels ? 60 : 10;
    const count = Math.max(slots ?? 1, ...rows.map((row) => row.length));
    const w = (324 - left - (count - 1) * 8) / count;
    return pic(334, rows.length * 48 + 2, rows.flatMap((row, r) => {
        const y = 6 + r * 48;
        return [
            ...(labels?.[r] ? frac(28, y + 19, labels[r], { size: 16 }) : []),
            ...row.flatMap(({ d, on, gone }, i) => {
                const fills = on.flatMap(([n, fill]) => range(n).map(() => fill));
                const x = left + i * (w + 8);
                return range(d).flatMap((c) => {
                    const isGone = c < fills.length && c >= fills.length - gone;
                    return [rect(x + (w / d) * c, y, w / d, 36, isGone ? 'white' : fills[c] ?? 'white'), ...(isGone ? crossed(x + (w / d) * (c + 0.5), y + 18, Math.min(11, w / d / 2 - 2)) : [])];
                });
            }),
        ];
    }));
};

// --- Shapes from corner points
export const turned = (points, deg) => {
    const [c, s] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
    return points.map(([x, y]) => [x * c - y * s, x * s + y * c]);
};
export const fitted = (points, x, y, w, h) => {
    const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
    const [left, top] = [Math.min(...xs), Math.min(...ys)];
    const [pw, ph] = [Math.max(...xs) - left, Math.max(...ys) - top];
    const k = Math.min(w / pw, h / ph);
    return points.map(([px, py]) => [x + (w - pw * k) / 2 + (px - left) * k, y + (h - ph * k) / 2 + (py - top) * k]);
};
const unit = ([x, y]) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const from = (a, b) => unit([b[0] - a[0], b[1] - a[1]]);

export const rightMark = (v, a, b, s = 11) => {
    const [p, q] = [from(v, a), from(v, b)];
    return curve(`M${R(v[0] + p[0] * s)},${R(v[1] + p[1] * s)} L${R(v[0] + (p[0] + q[0]) * s)},${R(v[1] + (p[1] + q[1]) * s)} L${R(v[0] + q[0] * s)},${R(v[1] + q[1] * s)}`);
};
export const arc = (v, a, b, r = 15) => {
    const [p, q] = [from(v, a), from(v, b)];
    const sweep = p[0] * q[1] - p[1] * q[0] > 0 ? 1 : 0;
    return curve(`M${R(v[0] + p[0] * r)},${R(v[1] + p[1] * r)} A${r},${r} 0 0 ${sweep} ${R(v[0] + q[0] * r)},${R(v[1] + q[1] * r)}`);
};
const tick = (a, b, n) => {
    const [d, m] = [from(a, b), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]];
    return range(n).map((i) => {
        const o = (i - (n - 1) / 2) * 5;
        return line(m[0] + d[0] * o - d[1] * 6, m[1] + d[1] * o + d[0] * 6, m[0] + d[0] * o + d[1] * 6, m[1] + d[1] * o - d[0] * 6, 'bold');
    });
};

// Lists go by corner or by side (side i is from corner i to the next one).
// sides: lengths written outside. angles: texts inside. arcs, right: marks. ticks: equal sides. names: corners.
export const outline = (p, { fill = 'soft', sides = [], angles = [], arcs = [], right = [], ticks = [], names = [], dots = false, size = 14 } = {}) => {
    const n = p.length;
    const area = p.reduce((sum, [x, y], i) => sum + x * p[(i + 1) % n][1] - p[(i + 1) % n][0] * y, 0);
    const out = p.map((a, i) => { const [dx, dy] = from(a, p[(i + 1) % n]); return area > 0 ? [dy, -dx] : [-dy, dx]; });
    return [
        poly(p, fill),
        ...p.flatMap((v, i) => {
            const [before, next] = [p[(i + n - 1) % n], p[(i + 1) % n]];
            const away = unit([out[i][0] + out[(i + n - 1) % n][0], out[i][1] + out[(i + n - 1) % n][1]]);
            const [d1, d2] = [from(v, before), from(v, next)];
            const half = Math.acos(Math.max(-1, Math.min(1, d1[0] * d2[0] + d1[1] * d2[1]))) / 2;
            const far = Math.min(50, 16 + 12 / Math.sin(half));
            const m = [(v[0] + next[0]) / 2, (v[1] + next[1]) / 2];
            return [
                ...(right[i] ? [rightMark(v, before, next)] : arcs[i] ? [arc(v, before, next)] : []),
                ...(angles[i] ? [text(v[0] - away[0] * far, v[1] - away[1] * far, angles[i], { size })] : []),
                ...(names[i] ? [text(v[0] + away[0] * 13, v[1] + away[1] * 13, names[i], { size })] : []),
                ...(ticks[i] ? tick(v, next, ticks[i]) : []),
                ...(sides[i] ? [text(m[0] + out[i][0] * (13 + Math.abs(out[i][0]) * String(sides[i]).length * 3.6), m[1] + out[i][1] * 13, sides[i], { size })] : []),
                ...(dots ? [circle(v[0], v[1], 3, 'dark')] : []),
            ];
        }),
    ];
};
export const shapePic = (points, look = {}, { w = 320, h = 180, turn = 0, padX = 40, padY = 24, extra = () => [] } = {}) => {
    const p = fitted(turned(points, turn), padX, padY, w - padX * 2, h - padY * 2);
    return pic(w, h, [...outline(p, look), ...extra(p)]);
};
export const shapeCard = (label, points, look = {}, { w = 140, h = 112, turn = 0, padX = 16, padY = 12 } = {}) => card(label, w, h, outline(fitted(turned(points, turn), padX, padY, w - padX * 2, h - padY * 2), look));
// Shapes on squared paper: points are crossings
export const onGrid = (points, look, { cols, rows, cell = 22, extra = () => [] }) => {
    const at = ([x, y]) => [6 + x * cell, 6 + y * cell];
    return [...gridLines(6, 6, cell, rows, cols), ...outline(points.map(at), look), ...extra(at)];
};
export const gridPic = (points, look, size) => pic(size.cols * (size.cell ?? 22) + 12, size.rows * (size.cell ?? 22) + 12, onGrid(points, look, size));
export const gridCard = (label, points, { cols = 7, rows = 5, cell = 18 } = {}, look = {}) => card(label, cols * cell + 12, rows * cell + 12, onGrid(points, look, { cols, rows, cell }));

// Corners in the order top, left, right. Sides: top-left, bottom, right-top.
export const triBySides = (a, b, c) => { const x = (a * a + b * b - c * c) / (2 * b); return [[x, -Math.sqrt(a * a - x * x)], [0, 0], [b, 0]]; };
export const triByAngles = (left, right) => {
    const rad = Math.PI / 180;
    const a = (10 * Math.sin(right * rad)) / Math.sin((left + right) * rad);
    return [[a * Math.cos(left * rad), -a * Math.sin(left * rad)], [0, 0], [10, 0]];
};
export const regular = (n) => range(n).map((i) => { const t = ((i + (n % 2 ? 0 : 0.5)) * 2 * Math.PI) / n - Math.PI / 2; return [Math.cos(t) * 10, Math.sin(t) * 10]; });
// Bottom left corner has the angle deg
export const slanted = (w, side, deg) => { const [x, y] = [side * Math.cos((deg * Math.PI) / 180), side * Math.sin((deg * Math.PI) / 180)]; return [[x, -y], [0, 0], [w, 0], [w + x, -y]]; };

// --- Straight lines
export const straight = (x, y, deg, len, style = 'line') => { const [c, s] = [Math.cos((deg * Math.PI) / 180) * len / 2, Math.sin((deg * Math.PI) / 180) * len / 2]; return line(x - c, y - s, x + c, y + s, style); };

// --- Decimals
// One big square is 1, a column 0.1, a small square 0.01. n: hundredths
// more: that many further squares in another colour. gone: how many painted ones, from the last, are crossed out.
export const hundredSquare = (x, y, size, n, { more = 0, gone = 0 } = {}) => {
    const s = size / 10;
    return [
        ...range(100).flatMap((i) => {
            const [left, top] = [x + Math.floor(i / 10) * s, y + (i % 10) * s];
            const isGone = i < n && i >= n - gone;
            return [rect(left, top, s, s, isGone ? 'white' : i < n ? 'soft' : i < n + more ? 'a' : 'white', 'thin'), ...(isGone ? crossed(left + s / 2, top + s / 2, s * 0.28) : [])];
        }),
        rect(x, y, size, size),
    ];
};
export const hundredPic = (n, { size = 140, more = 0, gone = 0 } = {}) => {
    const count = Math.max(1, Math.ceil((n + more) / 100));
    const s = Math.min(size, 312 / count - 8);
    const left = (320 - count * (s + 8) + 8) / 2;
    return pic(320, s + 10, range(count).flatMap((i) => (n >= (i + 1) * 100 && !gone ? [rect(left + i * (s + 8), 5, s, s, 'soft')] : hundredSquare(left + i * (s + 8), 5, s, Math.max(0, Math.min(100, n - i * 100)), { more, gone }))));
};
// Two squares to compare, with their numbers below
export const twoSquares = (n1, n2, [t1, t2] = []) => pic(320, 166, [...hundredSquare(14, 5, 134, n1), ...hundredSquare(172, 5, 134, n2), text(81, 153, t1 ?? '', { size: 15 }), text(239, 153, t2 ?? '', { size: 15 })]);
// Ten steps between two numbers. at: where the arrow stands.
export const tenSteps = (low, high, at, label) => {
    const x = (i) => 40 + i * 24;
    return pic(320, 92, [
        line(28, 52, 292, 52, 'bold'), ...range(11).map((i) => line(x(i), 52 - (i % 10 ? 6 : 11), x(i), 52 + (i % 10 ? 6 : 11))),
        text(x(0), 78, low, { size: 15 }), text(x(10), 78, high, { size: 15 }),
        ...(at === undefined ? [] : [line(x(at), 22, x(at), 44, 'bold'), line(x(at), 44, x(at) - 5, 36, 'bold'), line(x(at), 44, x(at) + 5, 36, 'bold'), ...(label ? [text(x(at), 11, label, { size: 15 })] : [])]),
    ]);
};
const PLACES = ['일', '소수 첫째', '소수 둘째', '소수 셋째'];
// The digits of decimals under the names of their places. rows: ['0.35', '3.5']. big: one more place before the point.
export const placePic = (rows, { places = 2, labels, big = false } = {}) => {
    const left = labels ? 66 : 4;
    const heads = [...(big ? ['십'] : []), ...PLACES.slice(0, places + 1)];
    const w = (330 - left) / heads.length;
    const whole = big ? 2 : 1;
    return pic(334, 34 + rows.length * 38, [
        ...heads.flatMap((head, i) => [rect(left + i * w, 4, w, 26, 'soft'), text(left + (i + 0.5) * w, 17, head, { size: 13 })]),
        ...rows.flatMap((row, r) => {
            const y = 30 + r * 38;
            const [a, b = ''] = String(row).split('.');
            const digits = [...a.padStart(whole, ' ').slice(-whole), ...b.padEnd(places, ' ')];
            return [
                ...(labels ? [text(left / 2, y + 19, labels[r], { size: 13 })] : []),
                ...digits.flatMap((digit, i) => [rect(left + i * w, y, w, 38, 'white'), ...(digit.trim() ? [text(left + (i + 0.5) * w, y + 20, digit, { size: 20 })] : [])]),
                ...(b ? [circle(left + whole * w, y + 28, 3.5, 'dark')] : []),
            ];
        }),
    ]);
};

// Decimals written one below the other. shift: how many places the second row stands wrongly to the right.
// zeros: writes the missing zeros at the end in another colour.
export const decimalColumn = (rows, op, { x = 0, y = 0, cell = 30, shift = 0, zeros = false, places = 2 } = {}) => {
    const wholes = Math.max(...rows.map((row) => row.split('.')[0].length)) + Math.max(0, -shift);
    const point = x + cell * (wholes + 1);
    const w = cell * (wholes + 1 + places) + 8 + Math.max(0, shift) * cell;
    const put = (row, r) => {
        const [a, b = ''] = row.split('.');
        const o = r === 1 ? shift * cell : 0;
        const top = y + r * 34 + 17 + (r === 2 ? 6 : 0);
        return [
            ...[...a].map((digit, i) => text(point + o - (a.length - i - 0.5) * cell, top, digit, { size: 21 })),
            ...(b || zeros ? [circle(point + o + 4, top + 8, 2.6, 'dark')] : []),
            ...[...b.padEnd(zeros ? places : 0, '~')].map((digit, i) => text(point + o + 8 + (i + 0.5) * cell, top, digit === '~' ? '0' : digit, { size: 21, tone: digit === '~' ? 'help' : undefined })),
        ];
    };
    return { w, h: 112, items: [...rows.flatMap(put), text(x + cell / 2 - 2, y + 51, op, { size: 21 }), line(x, y + 72, x + w, y + 72)] };
};
export const columnPic = (rows, op, look) => {
    const { w } = decimalColumn(rows, op, look);
    const h = rows.length > 2 ? 112 : 80;
    return pic(300, h, decimalColumn(rows, op, { ...look, x: (300 - w) / 2 }).items);
};
export const columnCard = (label, rows, op, shift) => {
    const look = { cell: 24, shift };
    const { w } = decimalColumn(rows, op, look);
    return card(label, 140, 82, decimalColumn(rows, op, { ...look, x: (140 - w) / 2 }).items);
};

// --- A line graph to look at
// from: with a wavy line, the first number above it. marks: { index: text }. between: [index, label] halfway to the next one.
export const linePic = ({ labels, values, unit, step = 1, rows = 10, from: low, every = 5, between, seg, hide = [], w = 330 }) => {
    const [left, top, rowH] = [46, 26, rows > 8 ? 16 : 20];
    const wave = low === undefined ? 0 : 26;
    const base = top + rows * rowH;
    const bottom = base + wave;
    const col = (w - left - 8) / labels.length;
    const xOf = (i) => left + col * (i + 0.5);
    const yOf = (v) => base - ((v - (low ?? 0)) / step) * rowH;
    const wavy = (y) => curve(`M${left - 6},${y} ${range(Math.floor((w - left) / 14)).map((i) => `Q${left - 6 + i * 14 + 3.5},${y - 5} ${left - 6 + i * 14 + 7},${y} T${left - 6 + i * 14 + 14},${y}`).join(' ')}`, 'none', 'thin');
    return pic(w, bottom + 26, [
        ...range(rows + 1).flatMap((r) => [
            line(left, base - r * rowH, w - 8, base - r * rowH, r % every === 0 && r ? 'line' : 'thin'),
            ...(r % every === 0 ? [text(left - 8, base - r * rowH, (low ?? 0) + r * step, { size: 12, anchor: 'end' })] : []),
        ]),
        ...labels.map((_, i) => line(xOf(i), top, xOf(i), bottom, 'thin')),
        ...(wave ? [rect(left - 8, bottom - 18, w - left, 8, 'white', 'none'), wavy(bottom - 17), wavy(bottom - 9), text(left - 8, bottom, 0, { size: 12, anchor: 'end' })] : []),
        line(left, top, left, bottom - (wave ? 18 : 0)), line(left, bottom, w - 8, bottom),
        text(left - 8, 11, `(${unit})`, { size: 12 }),
        ...values.flatMap((v, i) => (i && !hide.includes(i) && !hide.includes(i - 1) ? [line(xOf(i - 1), yOf(values[i - 1]), xOf(i), yOf(v), seg === i - 1 ? 'help' : 'bold')] : [])),
        ...values.flatMap((v, i) => (hide.includes(i) ? [] : [circle(xOf(i), yOf(v), 4.5, 'mark')])),
        ...(between ? [line((xOf(between[0]) + xOf(between[0] + 1)) / 2, top, (xOf(between[0]) + xOf(between[0] + 1)) / 2, bottom, 'help'), text((xOf(between[0]) + xOf(between[0] + 1)) / 2, bottom + 14, between[1], { size: 12, tone: 'help' })] : []),
        ...labels.map((label, i) => text(xOf(i), bottom + 14, label, { size: labels.length > 5 ? 12 : 13 })),
    ]);
};
export const barGraphPic = ({ labels, values, unit, step = 1, rows = 5 }) => {
    const col = 270 / labels.length;
    const base = 26 + rows * 20;
    return pic(330, base + 26, [
        ...range(rows + 1).flatMap((r) => [line(46, base - r * 20, 322, base - r * 20, 'thin'), text(38, base - r * 20, r * step, { size: 12, anchor: 'end' })]),
        line(46, 26, 46, base), line(46, base, 322, base), text(34, 11, `(${unit})`, { size: 12 }),
        ...labels.flatMap((label, i) => [rect(50 + col * i + col * 0.25, base - (values[i] / step) * 20, col * 0.5, (values[i] / step) * 20, 'soft'), text(50 + col * (i + 0.5), base + 14, label, { size: 13 })]),
    ]);
};

// --- Pattern blocks on a triangle grid. Corners are [along, up]; one triangle has sides of 1.
export const triGrid = (s, x, y) => ([i, j]) => [x + (i + j / 2) * s, y - j * s * 0.866];
