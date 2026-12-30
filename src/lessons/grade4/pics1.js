// Pictures and number words for grade 4, first semester
import { arrow, card, circle, column, curve, gridLines, line, part, pic, poly, range, rect, sector, text } from '../kit.js';

// --- Large numbers
const DIGITS = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const readFour = (n) => [...String(n).padStart(4, '0')].map((d, i) => (d === '0' ? '' : `${d === '1' && i < 3 ? '' : DIGITS[d]}${['천', '백', '십', ''][i]}`)).join('');
// '20500300' -> 이천오십만 삼백
export const readKo = (value) => {
    const s = String(value);
    const groups = range(Math.ceil(s.length / 4)).map((i) => Number(s.slice(Math.max(0, s.length - 4 * (i + 1)), s.length - 4 * i)));
    return groups.map((n, i) => (n === 0 ? '' : i === 1 && n === 1 ? '만' : `${readFour(n)}${['', '만', '억', '조'][i]}`)).reverse().filter(Boolean).join(' ');
};
export const PLACES = ['일', '십', '백', '천', '만', '십만', '백만', '천만'];
export const pad4 = (n) => String(n).padStart(4, '0');

// Digits under the names of their places. ' ' is an empty box. mark: indexes from the left.
export const placeTable = (digits, { mark = [], cell = 40 } = {}) => {
    const list = [...String(digits)];
    return pic(list.length * cell + 10, 70, list.flatMap((d, i) => [
        rect(5 + i * cell, 4, cell, 26, 'soft'), text(5 + (i + 0.5) * cell, 17, PLACES[list.length - 1 - i], { size: 14 }),
        rect(5 + i * cell, 30, cell, 36, mark.includes(i) ? 'a' : 'white'), text(5 + (i + 0.5) * cell, 49, d, { size: 20, bold: mark.includes(i) }),
    ]), { px: Math.round((list.length * cell + 10) * 1.15) });
};

// Up to 16 digits in groups of four: 조, 억, 만, 일
export const groupTable = (digits, { mark = [] } = {}) => {
    const s = String(digits);
    const count = Math.ceil(s.length / 4);
    const list = [...s.padStart(count * 4, ' ')];
    const lead = list.length - s.length;
    return pic(count * 82 + 8, 70, range(count).flatMap((g) => {
        const x = 5 + g * 82;
        return [
            rect(x, 4, 80, 26, 'soft'), text(x + 40, 17, ['일', '만', '억', '조'][count - 1 - g], { size: 15, bold: true }),
            rect(x, 30, 80, 36, 'white'),
            ...range(4).flatMap((i) => {
                const at = g * 4 + i;
                return [...(mark.includes(at - lead) ? [rect(x + i * 20 + 1, 32, 18, 32, 'a', 'thin')] : []), text(x + i * 20 + 10, 49, list[at], { size: 18 })];
            }),
        ];
    }));
};

// Numbers in boxes with hops between them
export const hopPic = (values, labels = [], { w = 62 } = {}) => {
    const top = labels.length ? 42 : 6;
    return pic(values.length * (w + 5) + 5, top + 42, [
        ...values.flatMap((value, i) => [rect(5 + i * (w + 5), top, w, 36, value === '□' ? 'soft' : 'white'), text(5 + i * (w + 5) + w / 2, top + 19, value, { size: 15, bold: true })]),
        ...labels.flatMap((label, i) => {
            if (label === undefined || label === null) return [];
            const [a, b] = [5 + i * (w + 5) + w / 2 + 4, 5 + (i + 1) * (w + 5) + w / 2 - 4];
            return [curve(`M${a},40 Q${(a + b) / 2},14 ${b},40`), line(b, 40, b - 8, 35), line(b, 40, b + 1, 31), text((a + b) / 2, 13, label, { size: 13 })];
        }),
    ]);
};

// --- Angles. Degrees go anticlockwise from the right.
const polar = (cx, cy, deg, r) => [cx + r * Math.cos(deg * Math.PI / 180), cy - r * Math.sin(deg * Math.PI / 180)];
export const wedge = (cx, cy, r, from, to, fill = 'soft', style = 'thin') => sector(cx, cy, r, 90 - to, 90 - from, fill, style);
export const angle = (cx, cy, from, size, { len = [90, 90], arc = 22, fill = 'soft', label, style = 'bold', far = 14 } = {}) => {
    const [first, second] = Array.isArray(len) ? len : [len, len];
    return [
        ...(size > 0 && arc ? [wedge(cx, cy, arc, from, from + size, fill)] : []),
        line(cx, cy, ...polar(cx, cy, from, first), style), line(cx, cy, ...polar(cx, cy, from + size, second), style),
        ...(label ? [text(...polar(cx, cy, from + size / 2, arc + far), label, { size: 14 })] : []),
    ];
};
export const rightMark = (cx, cy, from, s = 12) => {
    const [a, b, c] = [polar(cx, cy, from, s), polar(cx, cy, from + 45, s * Math.SQRT2), polar(cx, cy, from + 90, s)];
    return [line(...a, ...b, 'thin'), line(...b, ...c, 'thin')];
};
export const protractor = (cx, cy, R, { plain = false } = {}) => [
    curve(`M${cx - R},${cy} A${R},${R} 0 0 1 ${cx + R},${cy} Z`, 'white'),
    ...range(181).map((d) => line(...polar(cx, cy, d, R), ...polar(cx, cy, d, R - (d % 10 === 0 ? 10 : d % 5 === 0 ? 7 : 4)), 'thin')).filter((_, d) => !plain || d % 10 === 0),
    circle(cx, cy, 3, 'dark'),
    ...(plain ? [] : range(19).flatMap((i) => {
        const at = (r) => { const [x, y] = polar(cx, cy, i * 10, r); return [x, i % 18 === 0 ? y - 9 : y]; };
        return [text(...at(R - 21), 180 - i * 10, { size: 12 }), text(...at(R - 43), i * 10, { size: 12 })];
    })),
];
// A side of the angle; it goes behind the numbers of the protractor
const ray = (cx, cy, R, deg) => (deg % 10 || deg % 180 === 0
    ? [line(cx, cy, ...polar(cx, cy, deg, R + 8), 'bold')]
    : [line(cx, cy, ...polar(cx, cy, deg, R - 53), 'bold'), line(...polar(cx, cy, deg, R - 11), ...polar(cx, cy, deg, R + 8), 'bold')]);
// zero: the side of the protractor where the first side of the angle lies
export const measurePic = (size, zero = 'right', { bare = false } = {}) => {
    const [cx, cy, R] = [170, 172, 158];
    const [a, b] = zero === 'right' ? [0, size] : [180, 180 - size];
    return pic(340, 182, [protractor(cx, cy, R), ...(bare ? [] : [wedge(cx, cy, 26, Math.min(a, b), Math.max(a, b)), ray(cx, cy, R, a), ray(cx, cy, R, b), circle(cx, cy, 3, 'dark')])]);
};

const fit = (points, [x, y, w, h]) => {
    const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
    const [left, right, low, high] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const k = Math.min(w / (right - left), h / (high - low));
    return points.map(([a, b]) => [x + (w - (right - left) * k) / 2 + (a - left) * k, y + (h - (high - low) * k) / 2 + (high - b) * k]);
};
const rad = (deg) => deg * Math.PI / 180;
// Corners in the order left, right, top
export const trianglePoints = (a, b, box) => {
    const x = Math.tan(rad(b)) / (Math.tan(rad(a)) + Math.tan(rad(b)));
    const top = a === 90 ? [0, Math.tan(rad(b))] : b === 90 ? [1, Math.tan(rad(a))] : [x, x * Math.tan(rad(a))];
    return fit([[0, 0], [1, 0], top], box);
};
// Corners: left bottom, right bottom, right top, left top
export const quadPoints = ([a, b, , d], box) => {
    const tries = range(16, 5).map((i) => {
        const t = i / 12;
        const D = [t * Math.cos(rad(a)), t * Math.sin(rad(a))];
        const [u, v] = [rad(a + 180 + d), rad(180 - b)];
        // D + p u = B + q v
        const det = -Math.cos(u) * Math.sin(v) + Math.sin(u) * Math.cos(v);
        const [x, y] = [1 - D[0], -D[1]];
        const p = (-x * Math.sin(v) + y * Math.cos(v)) / det;
        const q = (Math.cos(u) * y - Math.sin(u) * x) / det;
        return { points: [[0, 0], [1, 0], [1 + q * Math.cos(v), q * Math.sin(v)], D], score: Math.min(p, q, t, 1) / Math.max(p, q, t, 1) };
    });
    return fit(tries.sort((m, n) => n.score - m.score)[0].points, box);
};
// A polygon with a mark in every corner. labels: text or undefined. fills: colour of the corner.
export const corners = (points, labels = [], { fills = [], arc = 20 } = {}) => {
    const n = points.length;
    const deg = ([x, y], [u, v]) => (Math.atan2(y - v, u - x) * 180 / Math.PI + 360) % 360;
    return [
        ...points.flatMap((p, i) => {
            const from = deg(p, points[(i + 1) % n]);
            const size = (deg(p, points[(i + n - 1) % n]) - from + 360) % 360;
            const far = Math.max(arc + 13, Math.min(50, 15 / Math.sin(rad(size / 2))));
            return [wedge(...p, arc, from, from + size, fills[i] ?? 'soft'), ...(labels[i] ? [text(...polar(...p, from + size / 2, far), labels[i], { size: 14, bold: /[㉠㉡]/.test(labels[i]) })] : [])];
        }),
        poly(points),
    ];
};

// --- Written sums. rows: how many of the lines under the two numbers are shown. lines: other lines than the right ones.
export const multPic = (a, b, { rows = 3, lines, names = false } = {}) => {
    const all = b % 10 && b > 9 ? [(b % 10) * a, `${Math.floor(b / 10) * a} `, a * b] : [a * b];
    const shown = (lines ?? all).slice(0, rows).map(String);
    const list = [String(a), String(b), ...shown];
    const { items } = column(0, 4, list, '×', { cell: 30, rules: [2, 4].filter((r) => r <= 1 + shown.length || r === 2) });
    const w = (Math.max(...list.map((row) => row.length)) + 1) * 30 + 6 + (names ? 30 : 0);
    return pic(w, list.length * 30 + 14, [...items, ...(names ? shown.map((_, i) => text(w - 14, 4 + (i + 2.5) * 30 + 4, ['①', '②', '③'][i], { size: 16, tone: 'help' })) : [])], { px: Math.round(w * 1.15) });
};
// A division with a guess on top: the product, and what is left when it can be taken away
export const guessDiv = (n, d, guess) => {
    const base = longDiv(n, d, { work: 0, quotient: guess });
    const left = String(d).length * 26 + 22;
    const write = (s, y) => [...String(s)].map((char, i, list) => text(left + (String(n).length - list.length + i + 0.5) * 26, y, char, { size: 20 }));
    const rest = n - guess * d;
    return pic(base.w, rest < 0 ? 88 : 116, [base.items, write(guess * d, 70), ...(rest < 0 ? [] : [line(left - 2, 84, base.w - 6, 84), write(rest, 98)])], { px: base.px });
};

// work: rows shown under the number. quotient: digits shown on top, '□' for the ones still to find.
export const longDiv = (n, d, { work = 9, quotient } = {}) => {
    const [c, digits, divisor] = [26, [...String(n)], String(d)];
    const left = divisor.length * c + 22;
    const rows = [];
    let rest = 0;
    let started = false;
    const q = digits.map((digit, i) => {
        rest = rest * 10 + Number(digit);
        if (!started && rest < d && i < digits.length - 1) return ' ';
        started = true;
        const one = Math.floor(rest / d);
        rows.push([String(one * d), i, false]);
        rest -= one * d;
        rows.push([i < digits.length - 1 ? `${rest || ''}${digits[i + 1]}` : String(rest), Math.min(i + 1, digits.length - 1), true]);
        return String(one);
    });
    const top = quotient === undefined ? q : [...String(quotient).padStart(digits.length, ' ')];
    const shown = rows.slice(0, work);
    const write = (s, end, y, bold) => [...s].map((char, i) => (char === ' ' ? [] : text(left + (end - s.length + 1 + i + 0.5) * c, y, char, { size: 20, bold }))).flat();
    return pic(left + digits.length * c + 10, 62 + shown.length * 27, [
        ...write(top.join(''), digits.length - 1, 14, true),
        line(left - 4, 27, left + digits.length * c + 4, 27),
        curve(`M${left - 4},27 Q${left + 6},42 ${left - 6},57`),
        ...[...divisor].map((char, i) => text(6 + (i + 0.5) * c, 43, char, { size: 20 })),
        ...write(String(n), digits.length - 1, 43),
        ...shown.flatMap(([s, end, hasLine], i) => [...write(s, end, 70 + i * 27), ...(hasLine ? [line(left - 2, 57 + i * 27, left + digits.length * c + 2, 57 + i * 27)] : [])]),
    ], { px: Math.round((left + digits.length * c + 10) * 1.15) });
};

// --- Shapes on squares: painted squares of a 3 x 3 board
const sorted = (cells) => [...cells].sort((a, b) => a - b);
const change = (cells, move) => sorted(cells.map((cell) => { const [r, c] = move(Math.floor(cell / 3), cell % 3); return r * 3 + c; }));
export const flipX = (cells) => change(cells, (r, c) => [r, 2 - c]);
export const flipY = (cells) => change(cells, (r, c) => [2 - r, c]);
export const turn = (cells, quarters) => range(((quarters % 4) + 4) % 4).reduce((now) => change(now, (r, c) => [c, 2 - r]), sorted(cells));
// None of them looks the same after a flip or a turn
export const SHAPES = [[0, 3, 6, 7], [0, 1, 3, 4, 6], [1, 2, 3, 4, 7], [0, 1, 2, 3, 6, 7], [0, 1, 2, 3, 5, 6], [0, 1, 2, 4, 7, 8]];
export const cellsAt = (cells, x, y, s, fill = 'a', style = 'line') => cells.map((cell) => rect(x + (cell % 3) * s, y + Math.floor(cell / 3) * s, s, s, fill, style));
export const shapeCard = (label, cells) => card(label, 100, 100, [gridLines(5, 5, 30, 3, 3), cellsAt(cells, 5, 5, 30)]);
// Two boards side by side: before and after. name: one or two short lines over and under the arrow
// edges: draws the side that was on top as a thick line on both boards. edges = quarters it has turned, null: only on the first board
export const beforeAfter = (before, after, name = [], { edges } = {}) => {
    const edge = (x, side) => { const [l, t, e] = [x, 24, 96]; const p = [[l, t], [l + e, t], [l + e, t + e], [l, t + e]]; return line(...p[side % 4], ...p[(side + 1) % 4], 'bold'); };
    return pic(320, 128, [
        gridLines(10, 24, 32, 3, 3), cellsAt(before, 10, 24, 32), text(58, 11, '처음 모양', { size: 13 }),
        arrow(116, 72, 204, 72), ...[name].flat().map((s, i) => text(160, i ? 90 : 54, s, { size: 13 })),
        gridLines(214, 24, 32, 3, 3), ...(after ? [cellsAt(after, 214, 24, 32, 'b')] : [text(262, 72, '?', { size: 26, bold: true })]), text(262, 11, '움직인 모양', { size: 13 }),
        ...(edges === undefined ? [] : [edge(10, 0), ...(edges === null ? [] : [edge(214, edges)])]),
    ]);
};

// --- Bar graphs
// open: indexes of the bars to paint square by square; the squares are named 'bar-row' from below.
export const chart = ({ labels, values, step, unit, rows = 10, title = '', every = 5, open = [], mark = [] }, { rowH = 18, w = 330 } = {}) => {
    const [left, top] = [42, 30];
    const one = (w - left - 8) / labels.length;
    const bottom = top + rows * rowH;
    return pic(w, bottom + 26, [
        text(w / 2 + 14, 10, title, { size: 14, bold: true }), text(left - 12, 17, `(${unit})`, { size: 12 }),
        ...range(rows + 1).flatMap((r) => [line(left, bottom - r * rowH, w - 8, bottom - r * rowH, r % 5 === 0 ? 'line' : 'thin'), ...(every && r % every === 0 ? [text(left - 6, bottom - r * rowH, r * step, { size: 12, anchor: 'end' })] : [])]),
        line(left, top, left, bottom),
        ...labels.flatMap((label, i) => {
            const x = left + one * (i + 0.5);
            const width = Math.min(34, one * 0.6);
            return [
                ...(open.includes(i) ? range(rows).map((r) => part(open.indexOf(i) * rows + r, rect(x - width / 2, bottom - (r + 1) * rowH, width, rowH, 'white', 'line'), `${label} ${r + 1}번째 칸`)) : [rect(x - width / 2, bottom - (values[i] / step) * rowH, width, (values[i] / step) * rowH, mark.includes(i) ? 'b' : 'a')]),
                text(x, bottom + 14, label, { size: 13 }),
            ];
        }),
    ]);
};
// Two pictures next to each other
const shift = (item, dx) => ({ ...item, ...(item.x !== undefined && { x: item.x + dx }), ...(item.x1 !== undefined && { x1: item.x1 + dx, x2: item.x2 + dx }) });
export const beside = (a, b) => pic(a.w + b.w, Math.max(a.h, b.h), [a.items, b.items.map((item) => shift(item, a.w))]);
