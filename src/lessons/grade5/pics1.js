// Pictures shared by the lessons of grade 5, semester 1
import { frac, gcd, gridLines, line, pic, poly, range, rect, strip, text } from '../kit.js';

export const F = ([n, d]) => `${n}/${d}`;
// Every fraction below 1 in lowest terms with a denominator from low to high
export const properFractions = (low, high) => range(high - low + 1, low).flatMap((d) => range(d - 1, 1).filter((n) => gcd(n, d) === 1).map((n) => [n, d]));

// --- A sum with brackets, worked out in the right order
export const tokensOf = (expr) => expr.match(/\d+|[()+×÷-]/g);
const APPLY = { '+': (a, b) => a + b, '-': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
export const RIGHT_ORDER = ['×÷', '+-'];
// groups: which signs go first. Every step is { a, op, b, value, rest, nodes }, rest is the sum that is left.
export const solve = (expr, groups = RIGHT_ORDER) => {
    const numbers = tokensOf(expr);
    let list = numbers.map((token, i) => (/\d/.test(token) ? { value: Number(token), node: i } : token));
    const steps = [];
    const dropBrackets = () => {
        for (let i = 0; i < list.length - 2; i++) if (list[i] === '(' && list[i + 2] === ')') list.splice(i, 3, list[i + 1]);
    };
    while (list.length > 1) {
        const open = list.lastIndexOf('(');
        const [from, to] = open < 0 ? [0, list.length] : [open + 1, list.indexOf(')', open)];
        const at = groups.map((group) => list.findIndex((one, i) => i >= from && i < to && typeof one === 'string' && group.includes(one))).find((i) => i >= 0);
        const [a, op, b] = list.slice(at - 1, at + 2);
        const value = APPLY[op](a.value, b.value);
        const node = `step${steps.length}`;
        list = [...list.slice(0, at - 1), { value, node }, ...list.slice(at + 2)];
        dropBrackets();
        steps.push({ a: a.value, op, b: b.value, value, nodes: [a.node, b.node], node, rest: writeSum(list) });
    }
    return { value: list[0].value, steps };
};
const writeSum = (list) => list.map((one) => (typeof one === 'string' ? one : one.value)).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');

const NUMBERS = '①②③④';
// The first `made` steps are drawn under the sum. asked: one more step with a question mark.
export const orderPic = (expr, made = 9, { asked = false, plain = false } = {}) => {
    const tokens = tokensOf(expr);
    const { steps } = solve(expr);
    const widths = tokens.map((token) => (/\d/.test(token) ? token.length * 12 + 4 : '()'.includes(token) ? 10 : 28));
    const total = widths.reduce((a, b) => a + b, 0);
    const places = {};
    let x = (330 - total) / 2;
    const items = tokens.map((token, i) => {
        places[i] = [x + widths[i] / 2, 32];
        x += widths[i];
        return text(places[i][0], 20, token, { size: 20 });
    });
    const shown = steps.slice(0, asked ? made + 1 : made);
    shown.forEach(({ nodes, node, value }, k) => {
        const [[xa, ya], [xb, yb]] = nodes.map((one) => places[one]);
        const y = 44 + k * 42;
        const mid = (xa + xb) / 2;
        const label = plain ? NUMBERS[k] : `${NUMBERS[k]} ${asked && k === made ? '?' : value}`;
        items.push(line(xa, ya, xa, y), line(xb, yb, xb, y), line(xa, y, xb, y), text(mid, y + 14, label, { size: 17, bold: k === shown.length - 1 }));
        places[node] = [mid, y + 26];
    });
    return pic(330, 30 + shown.length * 42, items);
};

// --- Fraction bars
export const LEFT = 52;
export const WIDE = 268;
// One piece of a bar. 'gone': taken away, crossed out so that it does not depend on the colour.
const piece = (x, y, w, h, colour = 'white') => (colour === 'gone' ? [rect(x, y, w, h, 'white'), line(x, y + h, x + w, y, 'thin'), line(x, y, x + w, y + h, 'thin')] : rect(x, y, w, h, colour));
// rows: { f: [n, d], fill, label, fills: [[count, fill]], cut } from top to bottom. cut: dashed lines for that many pieces.
// guides: places from 0 to 1 with a line through all bars
export const stripsPic = (rows, { h = 34, gap = 16, guides = [], ...opts } = {}) => {
    const height = rows.length * (h + gap) + 6;
    return pic(330, height, [
        rows.flatMap(({ f: [n, d], fill = 'soft', label, fills = [[n, fill]], cut }, i) => {
            const y = 10 + i * (h + gap);
            const colours = fills.flatMap(([count, colour]) => range(count).map(() => colour));
            return [
                label === '' ? [] : frac(24, y + h / 2, label ?? F([n, d]), { size: 15 }),
                range(d).map((k) => piece(LEFT + (WIDE / d) * k, y, WIDE / d, h, colours[k])),
                cut ? range(cut - 1, 1).map((k) => line(LEFT + (WIDE / cut) * k, y - 3, LEFT + (WIDE / cut) * k, y + h + 3, d > cut && d % cut === 0 ? 'bold' : 'dash')) : [],
            ];
        }),
        guides.map((at) => line(LEFT + WIDE * at, 4, LEFT + WIDE * at, height - 4, 'help')),
    ], opts);
};
export const paintStrips = ([n, d], blank) => pic(330, 106, [
    frac(24, 27, F([n, d]), { size: 15 }), strip(LEFT, 10, WIDE, 34, d, { filled: n }),
    text(24, 77, '?', { size: 18, bold: true }), strip(LEFT, 60, WIDE, 34, blank, { from: 0 }),
], { help: [line(LEFT + (WIDE * n) / d, 4, LEFT + (WIDE * n) / d, 100, 'help')] });

// Some whole bars side by side. rows: { count: bars, d, fills, solid: how many bars at the front stay uncut, label }
export const wholesPic = (rows, { h = 32, gap = 16, ...opts } = {}) => {
    const most = Math.max(...rows.map(({ count }) => count));
    const one = (WIDE - (most - 1) * 8) / most;
    return pic(330, rows.length * (h + gap) + 6, rows.flatMap(({ count, d, fills, solid = 0, label = '' }, i) => {
        const y = 10 + i * (h + gap);
        const colours = fills.flatMap(([n, colour]) => range(n).map(() => colour));
        return [
            label === '' ? [] : frac(24, y + h / 2, label, { size: 15 }),
            range(count).flatMap((k) => (k < solid
                ? [piece(LEFT + k * (one + 8), y, one, h, colours[k * d]), colours[k * d] === 'gone' ? [] : text(LEFT + k * (one + 8) + one / 2, y + h / 2 + 1, '1', { size: 15 })]
                : range(d).map((j) => piece(LEFT + k * (one + 8) + (one / d) * j, y, one / d, h, colours[k * d + j])))),
        ];
    }), opts);
};

// --- Rows of text, for lists of numbers. marked numbers stand in a box.
export const listPic = (rows, { gap = 34 } = {}) => pic(330, rows.length * gap + 10, rows.flatMap(([label, numbers, marked = []], i) => {
    const y = 5 + gap * (i + 0.5);
    const step = Math.min(34, 246 / numbers.length);
    return [
        text(8, y, label, { size: 14, anchor: 'start', bold: true }),
        ...numbers.flatMap((n, k) => {
            const x = 84 + step * (k + 0.5);
            return [...(marked.includes(n) ? [rect(x - step / 2 + 1, y - 13, step - 2, 26, 'a')] : []), text(x, y + 1, n, { size: step < 26 ? 13 : 15 })];
        }),
    ];
}));

// --- Squares of 1cm. Points are [right, up] from the bottom left corner.
export const board = (w, h, draw, { c = Math.min(26, 300 / w, 200 / h), lines = true, below = 0, ...opts } = {}) => {
    const at = ([x, y]) => [15 + x * c, 8 + (h - y) * c];
    const all = (list) => list.flat(9);
    const more = {};
    for (const key of ['help', 'after']) if (opts[key]) more[key] = all(opts[key](at, c));
    return pic(w * c + 30, h * c + 16 + below, [lines ? gridLines(15, 8, c, h, w) : [], draw(at, c)], { px: Math.min(420, Math.round((w * c + 30) * 1.2)), ...more });
};
export const shape = (at, points, fill = 'soft', style = 'bold') => poly(points.map(at), fill, style);
export const seg = (at, a, b, style = 'line') => line(...at(a), ...at(b), style);
// The little square of a right angle. dx, dy: the side it opens to, 1 or -1.
export const corner = (at, [x, y], dx = 1, dy = 1, size = 9) => {
    const [px, py] = at([x, y]);
    return [line(px + dx * size, py, px + dx * size, py - dy * size), line(px, py - dy * size, px + dx * size, py - dy * size)];
};
export const turn = ([x, y], [cx, cy], degrees) => {
    const a = (degrees * Math.PI) / 180;
    return [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)];
};
export const slide = (points, dx, dy = 0) => points.map(([x, y]) => [x + dx, y + dy]);
// A length with an arrow line, written next to it
export const tag = (at, [x, y], value, { dx = 0, dy = 0, anchor = 'middle', size = 14, bold = false } = {}) => {
    const [px, py] = at([x, y]);
    return text(px + dx, py + dy, value, { size, anchor, bold });
};
