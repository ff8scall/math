// Pictures shared by the lessons of grade 3, semester 2
import { circle, column, cuboid, curve, frac, line, numberLine, part, path, pic, pie, poly, range, rect, ruler, sum, table, tenBlocks, text } from '../kit.js';

// One small question on the way: why may be a single sentence
export const step = (q, a, why, exp, more = {}) => ({ q, a, why: typeof why === 'string' ? { _: why } : why, exp, ...more });

// --- 곱셈
// Rows of counters 100, 10 and 1. only: the place to show (0, 1, 2), the others are outlines
const coin = (x, y, value, isOff) => [circle(x, y, 13, isOff ? 'none' : { 100: 'b', 10: 'c', 1: 'white' }[value], isOff ? 'dash' : 'line'), ...(isOff ? [] : [text(x, y + 1, value, { size: value === 100 ? 12 : 13 })])];
export const coinRows = (number, rows, { only, shown = rows } = {}) => {
    const ds = [Math.floor(number / 100), Math.floor(number / 10) % 10, number % 10];
    const widths = ds.map((d) => d * 29 + 14);
    const lefts = widths.map((_, i) => 6 + sum(widths.slice(0, i)));
    const w = sum(widths) + 12;
    return pic(w, rows * 34 + 10, [
        range(shown).map((r) => ds.map((d, i) => range(d).map((k) => coin(lefts[i] + 22 + k * 29, 22 + r * 34, [100, 10, 1][i], only !== undefined && only !== i)))),
        lefts.slice(1).map((x) => line(x + 1, 4, x + 1, rows * 34 + 6, 'dash')),
    ], { px: 340 });
};
// A rectangle cut into parts: names on top and on the left, products inside. '?' is asked, '' is empty.
export const areaPic = (ws, hs, values = []) => {
    const cw = { 1: [250], 2: [155, 95], 3: [110, 80, 60] }[ws.length];
    const ch = { 1: [58], 2: [66, 50] }[hs.length];
    return pic(310, 32 + sum(ch), [
        ws.map((w, i) => text(48 + sum(cw.slice(0, i)) + cw[i] / 2, 14, w, { size: 16 })),
        hs.map((h, i) => text(24, 27 + sum(ch.slice(0, i)) + ch[i] / 2, h, { size: 16 })),
        hs.map((_, r) => ws.map((__, c) => {
            const i = r * ws.length + c;
            const [x, y, value] = [48 + sum(cw.slice(0, c)), 27 + sum(ch.slice(0, r)), values[i] ?? ''];
            return [rect(x, y, cw[c], ch[r], value === '?' ? 'a' : ['soft', 'a', 'b', 'white'][i]), text(x + cw[c] / 2, y + ch[r] / 2 + 1, value, { size: 17, bold: value === '?' })];
        })),
    ]);
};
// A sum in columns. carries: { places from the right: number written above }
export const columnPic = (rows, { op = '×', rules, carries = {}, notes = [] } = {}) => {
    const top = Object.keys(carries).length ? 24 : 6;
    const built = column(14, top, rows, op, { cell: 32, rules: rules ?? [2] });
    return pic(built.w + 28 + (notes.length ? 110 : 0), built.h + top + 6, [
        built.items,
        Object.entries(carries).map(([place, value]) => text(14 + built.w - 32 * place - 16, 14, value, { size: 15, tone: 'help', bold: true })),
        notes.map(([row, note]) => text(built.w + 26, top + (row + 0.5) * 32 + 4, note, { size: 14, anchor: 'start', tone: 'help' })),
    ]);
};
// cols x rows plates of 100 squares, the first `shown` are there
export const hundreds = (cols, rows, shown = cols * rows) => {
    const s = 62;
    return pic(cols * s + 70, rows * s + 34, [
        text(50 + (cols * s) / 2, 14, `${cols * 10}칸`, { size: 14 }), text(24, 28 + (rows * s) / 2, `${rows * 10}칸`, { size: 14 }),
        range(cols * rows).map((i) => {
            const [x, y] = [50 + (i % cols) * s, 28 + Math.floor(i / cols) * s];
            if (i >= shown) return [rect(x, y, s, s, 'none', 'dash')];
            return [rect(x, y, s, s, 'soft'), range(9, 1).map((k) => [line(x + (k * s) / 10, y, x + (k * s) / 10, y + s, 'thin'), line(x, y + (k * s) / 10, x + s, y + (k * s) / 10, 'thin')]), rect(x + 14, y + 21, 34, 20, 'white', 'none'), text(x + 31, y + 32, 100, { size: 14, bold: true })];
        }),
    ], { px: cols > 2 ? 320 : 230 });
};
// The same number ten times
export const tenTiles = (label) => pic(320, 78, range(10).flatMap((i) => [rect(8 + (i % 5) * 62, 6 + Math.floor(i / 5) * 35, 56, 29, 'soft'), text(36 + (i % 5) * 62, 21 + Math.floor(i / 5) * 35, label, { size: 15 })]));
const span = (x1, x2, y, label) => [line(x1, y, x2, y, 'thin'), line(x1, y - 5, x1, y + 5, 'thin'), line(x2, y - 5, x2, y + 5, 'thin'), text((x1 + x2) / 2, y - 12, label, { size: 14 })];
// each, each, each, ..., each: `count` of them
export const repeatPic = (each, count) => pic(330, 82, [
    span(10, 320, 26, `${count}`), range(5).map((i) => [rect(10 + i * 62, 36, 62, 36, i === 3 ? 'none' : 'soft', i === 3 ? 'none' : 'line'), text(41 + i * 62, 54, i === 3 ? '…' : each, { size: 16 })]), line(10, 36, 320, 36), line(10, 72, 320, 72),
]);

// --- 나눗셈
// Blocks on top, k plates below holding `each` = [tens, ones]
export const divBlocks = ({ left = [0, 0], k, each = [0, 0] }) => {
    const w = 330 / k;
    return pic(340, 140, [
        sum(left) || !sum(each) ? tenBlocks(10, 66, left, 6).items : text(170, 44, '남김없이 모두 나누었어요', { size: 15 }),
        range(k).map((i) => [rect(6 + i * w, 76, w - 6, 60, 'white'), tenBlocks(11 + i * w, 131, each, 5).items]),
    ]);
};
// Counters 100, 10, 1 shared out to k plates
export const coinShare = ({ left, k, each }) => {
    const row = (ds, x, y) => ds.flatMap((d, i) => range(d).map((j) => coin(x + (sum(ds.slice(0, i)) + j) * 26, y, [100, 10, 1][i])));
    const w = 330 / k;
    return pic(340, 96, [row(left, 20, 20), range(k).map((i) => [rect(6 + i * w, 46, w - 6, 44, 'white'), row(each, 20 + i * w, 68)])]);
};
export const divideSteps = (n, d) => {
    const ds = [...String(n)].map(Number);
    const list = [];
    let cur = 0;
    ds.forEach((digit, i) => {
        cur = cur * 10 + digit;
        if (!list.length && cur < d && i < ds.length - 1) return;
        const q = Math.floor(cur / d);
        list.push({ i, cur, q, product: q * d, rest: cur - q * d });
        cur -= q * d;
    });
    return list;
};
// Long division. shown: how many steps are done. hide: which digit of the quotient is asked.
export const longDivision = (n, d, { shown = 9, hide } = {}) => {
    const c = 27;
    const [x0, y0] = [52, 6];
    const ds = [...String(n)];
    const steps = divideSteps(n, d);
    const X = (i) => x0 + (i + 0.5) * c;
    const items = [text(x0 - 26, y0 + 1.5 * c, d, { size: 19 }), curve(`M${x0 - 10},${y0 + c + 2} Q${x0 + 2},${y0 + 1.5 * c} ${x0 - 10},${y0 + 2 * c}`), line(x0 - 10, y0 + c + 2, x0 + ds.length * c + 6, y0 + c + 2), ds.map((v, i) => text(X(i), y0 + 1.5 * c, v, { size: 19 }))];
    const write = (value, at, row) => [...String(value)].map((v, j, all) => text(X(at - all.length + 1 + j), y0 + (row + 0.5) * c, v, { size: 19 }));
    let row = 2;
    let bottom = null; // the row still waiting for its next digit
    let [most, drawn] = [2, 2];
    steps.forEach((one, s) => {
        const isShown = s < shown;
        const isLast = s === steps.length - 1;
        const next = isLast ? one.rest : one.rest * 10 + Number(ds[one.i + 1]);
        if (isShown) items.push(hide === s ? [rect(X(one.i) - 11, y0 + 1, 22, c - 3, 'a'), text(X(one.i), y0 + c / 2, '?', { size: 17, bold: true })] : text(X(one.i), y0 + c / 2, one.q, { size: 19 }));
        if (one.q > 0) {
            if (bottom && isShown) items.push(bottom);
            if (isShown) items.push(write(one.product, one.i, row), line(X(one.i - String(one.cur).length + 1) - c / 2, y0 + (row + 1) * c, X(one.i) + c / 2 + (isLast ? 0 : c), y0 + (row + 1) * c));
            row += 2;
        }
        bottom = isShown ? write(next, isLast ? one.i : one.i + 1, row - 1) : null;
        if (isShown && (s === shown - 1 || isLast)) items.push(bottom);
        most = row;
        if (isShown) drawn = row;
    });
    // The same size of writing at every stage
    const w = x0 + ds.length * c + 24;
    return pic(w, y0 + drawn * c + 4, items, { px: Math.min(200, Math.round((255 * w) / (y0 + most * c + 4))) });
};
// Boats with `each` seats: `n` people, `boats` of them on the water
export const boatsPic = (n, each, boats) => pic(340, 132, range(Math.ceil(n / each)).flatMap((b) => {
    const [x, y] = [8 + (b % 3) * 110, 6 + Math.floor(b / 3) * 64];
    const people = Math.min(each, n - b * each);
    return [
        ...(b < boats ? [path([[x, y + 30], [x + 12, y + 50], [x + 88, y + 50], [x + 100, y + 30], [x, y + 30]])] : []),
        range(people).map((i) => circle(x + 50 + (i - (people - 1) / 2) * 17, y + (b < boats ? 21 : 40), 7, 'c')),
    ];
}));

// --- 원
export const around = (cx, cy, r, deg) => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];
const dot = (x, y) => circle(x, y, 3.5, 'dark');
// radii, chords: angles; names: [angle, distance, text]
export const circlePic = ({ radii = [], diameters = [], chords = [], names = [], r = 80, centre = 'ㅇ', centreAt = 135 } = {}) => {
    const c = r + 24;
    return pic(2 * c, 2 * c, [
        circle(c, c, r, 'white'),
        radii.map((a) => line(c, c, ...around(c, c, r, a), 'bold')), diameters.map((a) => line(...around(c, c, r, a), ...around(c, c, r, a + 180), 'bold')), chords.map(([a, b]) => line(...around(c, c, r, a), ...around(c, c, r, b), 'bold')),
        dot(c, c), text(...around(c, c, 15, centreAt), centre, { size: 14, bold: true }),
        names.map(([a, away, name]) => text(...around(c, c, away, a), name, { size: 15, bold: true })),
    ], { px: 240 });
};
const legs = (x1, x2, y) => {
    const [mx, top] = [(x1 + x2) / 2, y - 92];
    return [line(mx, top, x1, y, 'bold'), line(mx, top, x2, y, 'bold'), circle(mx, top, 7, 'b'), line(mx, top - 6, mx, top - 17, 'bold'), poly([[x2 - 5, y - 16], [x2 + 5, y - 16], [x2, y]], 'c'), poly([[x1 - 3, y - 12], [x1 + 3, y - 12], [x1, y]], 'dark')];
};
// Compasses on a ruler, needle at `from`, opened r cm. half: also the upper half of the circle it draws
export const compassPic = (from, r, { half = false, note } = {}) => {
    const u = 30;
    const [x, y] = [20 + from * u, half ? 158 : 116];
    return pic(340, y + 44, [ruler(20, y, 10, { unit: u }), ...(half ? [curve(`M${x - r * u},${y} A${r * u},${r * u} 0 0 1 ${x + r * u},${y}`, 'soft')] : []), legs(x, x + r * u, y), ...(note ? [line(x, y - 4, x + r * u, y - 4, 'help'), text(x + (r * u) / 2, y - 15, note, { size: 14, tone: 'help', bold: true })] : [])]);
};
// n equal circles side by side in a box
export const circleRow = (n, { shown = n, radius, diameter, whole, box = true, all = n } = {}) => {
    const R = Math.min(46, 150 / all);
    const x = (i) => 14 + R * (2 * i + 1);
    const cy = 34 + R;
    return pic(28 + 2 * R * all, 2 * R + 42, [
        ...(box && shown === n ? [rect(14, cy - R, 2 * R * n, 2 * R, 'soft')] : []), range(shown).map((i) => [circle(x(i), cy, R, 'white'), dot(x(i), cy)]),
        ...(radius ? [line(x(0), cy, x(0) + R, cy, 'bold'), text(x(0) + R / 2, cy - 12, radius, { size: 13 })] : []),
        ...(diameter ? [line(x(0) - R, cy, x(0) + R, cy, 'bold'), text(x(0), cy - 13, diameter, { size: 13 })] : []),
        ...(whole ? span(14, 14 + 2 * R * n, 24, whole) : []),
    ], { px: 340 });
};
export const twoCircles = (a, b, { note } = {}) => {
    const u = 150 / (a + b);
    const cy = Math.max(a, b) * u + 10;
    const [x1, x2] = [12 + a * u, 12 + (2 * a + b) * u];
    return pic(324, cy * 2, [circle(x1, cy, a * u, 'soft'), circle(x2, cy, b * u, 'white'), line(x1, cy, x2, cy, 'bold'), dot(x1, cy), dot(x2, cy), text((x1 * 2 + a * u) / 2, cy - 14, `${a}cm`, { size: 14 }), text((x2 * 2 - b * u) / 2, cy - 14, `${b}cm`, { size: 14 }), ...(note ? [rect((x1 + x2) / 2 - 20, cy + 9, 40, 20, 'white', 'thin'), text((x1 + x2) / 2, cy + 20, note, { size: 14, tone: 'help', bold: true })] : [])]);
};
// Circles on squared paper: [column of the centre, radius] in squares
export const gridCircles = (list, cols, rows = 6, px = 340) => {
    const u = Math.min(26, 312 / cols);
    const cy = 10 + (rows / 2) * u;
    return pic(cols * u + 20, rows * u + 20, [
        range(cols + 1).map((i) => line(10 + i * u, 10, 10 + i * u, 10 + rows * u, 'thin')), range(rows + 1).map((i) => line(10, 10 + i * u, 10 + cols * u, 10 + i * u, 'thin')),
        list.map(([x, r]) => [circle(10 + x * u, cy, r * u, 'none', 'bold'), dot(10 + x * u, cy)]),
    ], { px });
};

// --- 분수
// Counters in groups. filled: how many are painted; made: how many groups have a ring; paint: to be painted by the child
export const groupsPic = (total, each, { filled = 0, made = total / each, paint = false } = {}) => {
    const n = total / each;
    const one = each * 23 + 12;
    const cols = Math.max(1, Math.min(n, Math.floor(330 / one)));
    const at = (g) => [6 + (g % cols) * one, 5 + Math.floor(g / cols) * 38];
    return pic(cols * one + 8, Math.ceil(n / cols) * 38 + 6, [
        range(made).map((g) => rect(...at(g), one - 6, 31, 'none')),
        range(total).map((i) => {
            const [x, y] = at(Math.floor(i / each));
            const ball = circle(x + 15 + (i % each) * 23, y + 15.5, 9, i < filled ? 'mark' : 'white');
            return paint ? part(i, ball, `${i + 1}번째 구슬`) : ball;
        }),
    ], { px: Math.min(360, Math.round((cols * one + 8) * 1.25)) });
};
// A bar for the whole, cut into d pieces, n painted
export const wholeBar = (d, n, { whole, piece } = {}) => {
    const top = whole ? 36 : 6;
    return pic(330, top + 40, [
        ...(whole ? span(10, 320, 26, whole) : []),
        range(d).map((i) => [rect(10 + (310 / d) * i, top, 310 / d, 34, i < n ? 'soft' : 'white'), ...(piece ? [text(10 + (310 / d) * (i + 0.5), top + 18, piece, { size: 15 })] : [])]),
    ]);
};
// n/d with pies. isWhole: full pies are not cut
export const pies = (n, d, { isWhole = false, count = Math.max(1, Math.ceil(n / d)), labels = [] } = {}) => {
    const R = Math.min(42, 160 / count - 6);
    return pic(count * (2 * R + 12) + 8, 2 * R + 14 + (labels.length ? 40 : 0), range(count).map((i) => {
        const [cx, cy] = [10 + R + i * (2 * R + 12), R + 7];
        const k = Math.max(0, Math.min(d, n - i * d));
        return [isWhole && k === d ? circle(cx, cy, R, 'soft') : pie(cx, cy, R, d, { filled: k }), ...(labels[i] ? frac(cx, cy + R + 24, labels[i], { size: 15 }) : [])];
    }));
};
// 0 to `to`, cut into d parts. marks: [[numerator, label, isBelow]]
export const fractionLine = (d, to, marks = []) => {
    const y = marks.length ? 50 : 14;
    const l = numberLine(20, y, 290, 0, to, range(to * d + 1).map((v) => [v / d, v % d ? undefined : v / d]), 14);
    return pic(330, y + 34, [l.items, marks.map(([n, label]) => [circle(l.at(n / d), y, 5, 'mark'), frac(l.at(n / d), 22, label ?? `${n}/${d}`, { size: 14 })])]);
};

// --- 들이와 무게
export const L = (n) => [Math.floor(n / 1000) && `${Math.floor(n / 1000)}L`, n % 1000 && `${n % 1000}mL`].filter(Boolean).join(' ');
export const KG = (n) => [Math.floor(n / 1000) && `${Math.floor(n / 1000)}kg`, n % 1000 && `${n % 1000}g`].filter(Boolean).join(' ');
// A measuring jug: step between the small lines, a number at every litre
export const jug = (value, { max = 2000, step: small = 100, x = 30, w = 110 } = {}) => {
    const level = (v) => 206 - (184 * v) / max;
    return pic(w + 70, 214, [
        rect(x, level(value), w, 206 - level(value), 'b', 'thin'), path([[x - 5, 6], [x, 12], [x, 206], [x + w, 206], [x + w, 12], [x + w + 5, 6]]),
        range(max / small, 1).map((i) => line(x, level(i * small), x + ((i * small) % 1000 ? ((i * small) % 500 ? 12 : 18) : 28), level(i * small), (i * small) % 1000 ? 'thin' : 'line')),
        range(max / 1000, 1).map((i) => text(x - 6, level(i * 1000), `${i}L`, { size: 14, anchor: 'end' })),
    ], { px: 200 });
};
export const dial = (value, { max = 4000, step: small = 100 } = {}) => {
    const [c, r] = [130, 96];
    const deg = (v) => 200 + (320 * v) / max;
    return pic(260, 246, [
        circle(c, c, r, 'white'),
        range(max / small + 1).map((i) => { const v = i * small; return line(...around(c, c, r * (v % 1000 ? (v % 500 ? 0.92 : 0.87) : 0.82), deg(v)), ...around(c, c, r * 0.98, deg(v)), v % 1000 ? 'thin' : 'line'); }),
        range(max / 1000 + 1).map((i) => text(...around(c, c, r * (i % 2 ? 1.19 : 1.14), deg(i * 1000)), i ? `${i}kg` : '0', { size: 15 })),
        line(c, c, ...around(c, c, r * 0.88, deg(value)), 'bold'), circle(c, c, 6, 'dark'),
    ], { px: 270 });
};
// Cups filled from two bottles. counts: how many cups each
export const cupsPic = (names, counts, { most = Math.max(...counts), scale = [1, 1] } = {}) => pic(330, names.length * 50 + 6, names.flatMap((name, r) => {
    const y = 8 + r * 50;
    return [text(18, y + 20, name, { size: 16, bold: true }), rect(38, y + 9, 26, 31, 'soft'), rect(45, y, 12, 9, 'white'), range(counts[r]).map((i) => { const [x, s] = [90 + i * Math.min(34, 230 / most), scale[r]]; return poly([[x - 11 * s, y + 40 - 26 * s], [x + 11 * s, y + 40 - 26 * s], [x + 8 * s, y + 40], [x - 8 * s, y + 40]], 'b'); })];
}));
// Amounts under the names of their units
export const unitTable = (heads, rows, { op, notes = [] } = {}) => {
    const h = 32;
    return pic(300, (rows.length + 1) * h + 12, [table(50, 6, [90, 110], h, [heads, ...rows], true), ...(op ? [text(26, 6 + 2.5 * h, op, { size: 20 })] : []), notes.map(([row, note]) => text(280, 6 + (row + 1.5) * h, note, { size: 13, tone: 'help' }))]);
};
export const tonPic = (n = 10) => pic(330, 116, range(n).flatMap((i) => { const [x, y] = [8 + (i % 5) * 63, 6 + Math.floor(i / 5) * 55]; return [cuboid(x, y + 46, 48, 34, 20, { hidden: false }), text(x + 24, y + 29, '100kg', { size: 13 })]; }));

// --- 그림그래프
const SIZES = [11, 6];
export const split = (n, us) => [Math.floor(n / us[0]), (n % us[0]) / us[1]];
const icons = (x, y, counts) => { let left = x; return counts.flatMap((k, i) => range(k).map(() => { left += SIZES[i] * 2 + 3; return circle(left - SIZES[i] - 3, y, SIZES[i], ['c', 'a'][i]); })); };
export const pictograph = (names, rows, us, unit, { title } = {}) => {
    const top = title ? 58 : 34;
    return pic(336, top + names.length * 34 + 6, [
        ...(title ? [text(168, 13, title, { size: 15, bold: true })] : []),
        us.map((u, i) => [circle(170 + i * 86, top - 17, SIZES[i], ['c', 'a'][i]), text(186 + i * 86, top - 16, `${u}${unit}`, { size: 13, anchor: 'start' })]),
        names.map((name, r) => [rect(6, top + r * 34, 66, 34, 'soft'), rect(72, top + r * 34, 258, 34, 'white'), text(39, top + r * 34 + 18, name, { size: 14 }), rows[r] ? icons(80, top + r * 34 + 17, rows[r]) : text(200, top + r * 34 + 18, '?', { size: 18, bold: true })]),
    ]);
};
export const listTable = (names, values, unit, head = '이름') => pic(330, 72, table(8, 6, [70, ...names.map(() => 244 / names.length)], 30, [[head, ...names], [`수(${unit})`, ...values]]));
