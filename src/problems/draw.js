// Pictures as plain data, so one drawing works on the screen, on paper and in the answers.
// Fills: 'none' | 'white' | 'soft' (given) | 'mark' (painted) | 'a' | 'b' | 'c' | 'd' | 'dark'.
// Line styles: 'line' | 'thin' | 'bold' | 'dash' | 'help' (added after the answer).
const round = (n) => Math.round(n * 100) / 100;
const range = (n) => Array.from({ length: n }, (_, i) => i);

// help: shown with the hint. after: shown with the answer.
// mm: printed width. px: widest size on the screen.
export const scene = (w, h, items, { mm = 80, px = Math.round(w * 1.25), help, after } = {}) => ({
    kind: 'scene', w, h, mm, px, items: items.flat(9), ...(help && { help: help.flat(9) }), ...(after && { after: after.flat(9) }),
});
// A picture to choose, known by its label
export const card = (label, w, h, items) => ({ label, w, h, items: items.flat(9) });
export const LABELS = ['가', '나', '다', '라', '마', '바', '사', '아', '자'];

export const line = (x1, y1, x2, y2, style = 'line') => ({ t: 'line', x1: round(x1), y1: round(y1), x2: round(x2), y2: round(y2), style });
export const rect = (x, y, w, h, fill = 'none', style = 'line') => ({ t: 'rect', x: round(x), y: round(y), w: round(w), h: round(h), fill, style });
export const poly = (points, fill = 'none', style = 'line') => ({ t: 'poly', p: points.map(([x, y]) => [round(x), round(y)]), fill, style });
export const circle = (x, y, r, fill = 'none', style = 'line') => ({ t: 'ellipse', x: round(x), y: round(y), rx: round(r), ry: round(r), fill, style });
export const ellipse = (x, y, rx, ry, fill = 'none', style = 'line') => ({ t: 'ellipse', x: round(x), y: round(y), rx: round(rx), ry: round(ry), fill, style });
export const curve = (d, fill = 'none', style = 'line') => ({ t: 'path', d, fill, style });
export const text = (x, y, s, { size = 15, anchor = 'middle', bold = false, tone } = {}) => ({ t: 'text', x: round(x), y: round(y), s: String(s), size, anchor, bold, tone });
export const part = (index, item, label) => ({ ...item, part: index, label });

// '3/4', '1 3/4' or '2', drawn the way it is written by hand
export const frac = (x, y, value, { size = 16 } = {}) => {
    const match = String(value).match(/^(?:(\d+) )?(\d+)\/(\d+)$/);
    if (!match) return [text(x, y, value, { size })];
    const [, whole, top, bottom] = match;
    const width = Math.max(top.length, bottom.length) * size * 0.6 + 4;
    const left = whole ? x + size * 0.35 * whole.length : x;
    return [
        whole && text(left - width / 2 - size * 0.4 * whole.length, y, whole, { size }),
        text(left, y - size * 0.62, top, { size }),
        line(left - width / 2, y, left + width / 2, y),
        text(left, y + size * 0.68, bottom, { size }),
    ].filter(Boolean);
};

export const sector = (cx, cy, r, from, to, fill = 'none', style = 'line') => {
    // Degrees clockwise from the top
    const at = (deg) => [cx + r * Math.sin(deg * Math.PI / 180), cy - r * Math.cos(deg * Math.PI / 180)].map(round);
    return curve(`M${cx},${cy} L${at(from)} A${r},${r} 0 ${to - from > 180 ? 1 : 0} 1 ${at(to)} Z`, fill, style);
};

// A bar cut into n equal pieces. filled: how many from the left are given. from: index of the first piece to paint.
export const strip = (x, y, w, h, n, { filled = 0, from, fill = 'soft' } = {}) => range(n).map((i) => {
    const piece = rect(x + (w / n) * i, y, w / n, h, i < filled ? fill : 'white');
    return from === undefined ? piece : part(from + i, piece, `${i + 1}번째 칸`);
});
export const pie = (cx, cy, r, n, { filled = 0, paint = false } = {}) => range(n).map((i) => {
    const piece = sector(cx, cy, r, (360 / n) * i, (360 / n) * (i + 1), i < filled ? 'soft' : 'white');
    return paint ? part(i, piece, `${i + 1}번째 조각`) : piece;
});
// soft(row, column) marks the given squares
export const grid = (x, y, cell, rows, cols, { soft = () => false, paint = false, fill = 'soft' } = {}) => range(rows * cols).map((i) => {
    const [r, c] = [Math.floor(i / cols), i % cols];
    const square = rect(x + c * cell, y + r * cell, cell, cell, soft(r, c) ? fill : 'white', 'thin');
    return paint ? part(i, square, `${r + 1}째 줄 ${c + 1}째 칸`) : square;
});
export const gridLines = (x, y, cell, rows, cols) => [
    ...range(cols + 1).map((c) => line(x + c * cell, y, x + c * cell, y + rows * cell, 'thin')),
    ...range(rows + 1).map((r) => line(x, y + r * cell, x + cols * cell, y + r * cell, 'thin')),
];

// ticks: [value, label]. Returns the items and the place of a value.
export const numberLine = (x, y, w, from, to, ticks, size = 13) => {
    const at = (value) => x + ((value - from) / (to - from)) * w;
    return {
        at,
        items: [
            line(x - 8, y, x + w + 8, y, 'bold'),
            ...ticks.flatMap(([value, label]) => [
                line(at(value), y - (label === undefined ? 4 : 7), at(value), y + (label === undefined ? 4 : 7)),
                ...(label === undefined ? [] : String(label).includes('/') ? frac(at(value), y + 28, label, { size }) : [text(at(value), y + 20, label, { size })]),
            ]),
        ],
    };
};

// A cuboid seen from the front, above and right. (x, y) is the bottom left corner of the front.
export const cuboid = (x, y, w, h, d, { hidden = true, unit = 0, fill = 'white' } = {}) => {
    const [dx, dy] = [d * 0.5, -d * 0.4];
    const lines = [];
    if (unit) {
        for (let i = unit; i < w - 0.5; i += unit) lines.push(line(x + i, y, x + i, y - h, 'thin'), line(x + i, y - h, x + i + dx, y - h + dy, 'thin'));
        for (let i = unit; i < h - 0.5; i += unit) lines.push(line(x, y - i, x + w, y - i, 'thin'), line(x + w, y - i, x + w + dx, y - i + dy, 'thin'));
        for (let i = unit; i < d - 0.5; i += unit) lines.push(line(x + i * 0.5, y - h - i * 0.4, x + w + i * 0.5, y - h - i * 0.4, 'thin'), line(x + w + i * 0.5, y - i * 0.4, x + w + i * 0.5, y - h - i * 0.4, 'thin'));
    }
    return [
        rect(x, y - h, w, h, fill),
        poly([[x, y - h], [x + dx, y - h + dy], [x + w + dx, y - h + dy], [x + w, y - h]], fill === 'white' ? 'white' : fill),
        poly([[x + w, y], [x + w + dx, y + dy], [x + w + dx, y - h + dy], [x + w, y - h]], fill === 'white' ? 'white' : fill),
        ...lines,
        ...(hidden ? [line(x, y, x + dx, y + dy, 'dash'), line(x + dx, y + dy, x + w + dx, y + dy, 'dash'), line(x + dx, y + dy, x + dx, y - h + dy, 'dash')] : []),
    ];
};

// A prism, pyramid, cylinder or cone standing on its base inside a w x h box
export const solid = ({ shape, n = 4, top = 1 }, x, y, w, h) => {
    const [cx, rx, ry] = [x + w / 2, w / 2, Math.min(w * 0.18, h * 0.2)];
    const [low, high] = [y + h - ry, y + ry];
    if (shape === 'cylinder') {
        return [ellipse(cx, high, rx, ry), line(cx - rx, high, cx - rx, low), line(cx + rx, high, cx + rx, low), curve(`M${cx - rx},${low} A${rx},${ry} 0 0 0 ${cx + rx},${low}`), curve(`M${cx - rx},${low} A${rx},${ry} 0 0 1 ${cx + rx},${low}`, 'none', 'dash')];
    }
    if (shape === 'cone') {
        return [line(cx, y, cx - rx, low), line(cx, y, cx + rx, low), curve(`M${cx - rx},${low} A${rx},${ry} 0 0 0 ${cx + rx},${low}`), curve(`M${cx - rx},${low} A${rx},${ry} 0 0 1 ${cx + rx},${low}`, 'none', 'dash')];
    }
    if (shape === 'sphere') {
        const r = Math.min(w, h) / 2;
        return [circle(cx, y + h / 2, r), curve(`M${cx - r},${y + h / 2} A${r},${r * 0.3} 0 0 0 ${cx + r},${y + h / 2}`), curve(`M${cx - r},${y + h / 2} A${r},${r * 0.3} 0 0 1 ${cx + r},${y + h / 2}`, 'none', 'dash')];
    }
    // Turned a little so that no edge hides another one
    const angles = range(n).map((i) => (Math.PI * 2 * i) / n + (n === 4 ? 0.5 : n % 2 ? Math.PI / 2 + 0.25 : 0.28));
    const base = angles.map((a) => [cx + rx * Math.cos(a), low + ry * Math.sin(a)]);
    const next = (i) => (i + 1) % n;
    // Seen from slightly above: a base edge is hidden when its side faces away
    const isFront = range(n).map((i) => Math.sin((angles[i] + angles[i] + (Math.PI * 2) / n) / 2) > 0.001);
    const edge = (i) => line(...base[i], ...base[next(i)], isFront[i] ? 'line' : 'dash');
    const isSeen = (i) => isFront[i] || isFront[(i + n - 1) % n];
    if (shape === 'pyramid') return [...range(n).map(edge), ...range(n).map((i) => line(...base[i], cx, y, isSeen(i) ? 'line' : 'dash'))];
    const lid = angles.map((a) => [cx + rx * top * Math.cos(a), high + ry * top * Math.sin(a)]);
    return [poly(lid), ...range(n).map(edge), ...range(n).map((i) => line(...base[i], ...lid[i], isSeen(i) ? 'line' : 'dash'))];
};

// Stacked cubes. heights[row][column], row 0 at the back. (x, y) is the front corner of the floor.
export const blocks = (heights, x, y, s) => {
    const rows = heights.length;
    const cols = heights[0].length;
    const at = (r, c, h) => [x + (c - cols - (r - rows)) * s * 0.87, y + (c - cols + (r - rows)) * s * 0.5 - h * s];
    return heights.flatMap((row, r) => row.flatMap((height, c) => range(height).flatMap((h) => [
        poly([at(r + 1, c, h), at(r + 1, c + 1, h), at(r + 1, c + 1, h + 1), at(r + 1, c, h + 1)], 'white'),
        poly([at(r, c + 1, h), at(r + 1, c + 1, h), at(r + 1, c + 1, h + 1), at(r, c + 1, h + 1)], 'soft'),
        ...(h === height - 1 ? [poly([at(r, c, h + 1), at(r, c + 1, h + 1), at(r + 1, c + 1, h + 1), at(r + 1, c, h + 1)], 'white')] : []),
    ])));
};

// A table with any number of rows: rows of texts, the first cell is the heading
// The shaded names stand on the left, or on top with isTopHead
export const table = (x, y, widths, height, rows, isTopHead = false) => rows.flatMap((row, r) => row.flatMap((value, c) => {
    const left = x + widths.slice(0, c).reduce((sum, w) => sum + w, 0);
    return [rect(left, y + r * height, widths[c], height, (isTopHead ? r : c) === 0 ? 'soft' : 'white'), ...frac(left + widths[c] / 2, y + (r + 0.5) * height, value, { size: 15 })];
}));

// --- For the lower grades
export const path = (points, style = 'line') => curve(`M${points.map(([x, y]) => `${round(x)},${round(y)}`).join(' L')}`, 'none', style);

// Two rows of five. The first n places hold a counter, the next extra ones another colour.
export const tenFrame = (x, y, n, { extra = 0, cell = 44, paint = false } = {}) => range(10).flatMap((i) => {
    const [left, top] = [x + (i % 5) * cell, y + Math.floor(i / 5) * cell];
    const square = rect(left, top, cell, cell, 'white');
    return [
        paint && i >= n ? part(i, square, `${i + 1}번째 칸`) : square,
        ...(i < n + extra ? [circle(left + cell / 2, top + cell / 2, cell * 0.36, i < n ? 'a' : 'b')] : []),
    ];
});

// Base ten blocks standing on y: [thousands, hundreds, tens, ones]. Returns the items and the width.
export const tenBlocks = (x, y, digits, u = 8) => {
    const [thousands, hundreds, tens, ones] = [0, 0, 0, 0, ...digits].slice(-4);
    const items = [];
    let left = x;
    const s = u * 10;
    range(thousands).forEach(() => {
        items.push(cuboid(left, y, s * 0.72, s * 0.72, s * 0.6, { hidden: false, unit: s * 0.144 }));
        left += s * 1.12;
    });
    range(hundreds).forEach((i) => {
        items.push(rect(left + i * u * 1.7, y - s, s, s, 'white'), range(9).map((k) => [line(left + i * u * 1.7 + (k + 1) * u, y - s, left + i * u * 1.7 + (k + 1) * u, y, 'thin'), line(left + i * u * 1.7, y - (k + 1) * u, left + i * u * 1.7 + s, y - (k + 1) * u, 'thin')]));
    });
    if (hundreds) left += s + (hundreds - 1) * u * 1.7 + u * 1.4;
    range(tens).forEach((i) => items.push(rect(left + i * u * 1.5, y - s, u, s, 'soft'), range(9).map((k) => line(left + i * u * 1.5, y - (k + 1) * u, left + i * u * 1.5 + u, y - (k + 1) * u, 'thin'))));
    if (tens) left += tens * u * 1.5 + u;
    const places = range(ones).map((i) => [left + Math.floor(i / 5) * u * 1.8, y - u * 1.2 - (i % 5) * u * 1.8]);
    items.push(places.map(([a, b]) => rect(a, b, u * 1.2, u * 1.2, 'a')));
    if (ones) left += Math.ceil(ones / 5) * u * 1.8;
    return { items: items.flat(9), w: left - x, ones: places };
};

export const clock = (cx, cy, r, hour, minute, second) => {
    const at = (deg, k) => [cx + r * k * Math.sin(deg * Math.PI / 180), cy - r * k * Math.cos(deg * Math.PI / 180)];
    return [
        circle(cx, cy, r, 'white'),
        ...(r >= 60 ? range(60).filter((i) => i % 5).map((i) => line(...at(i * 6, 0.95), ...at(i * 6, 1), 'thin')) : []),
        ...range(12).flatMap((i) => [line(...at(i * 30, 0.92), ...at(i * 30, 1)), text(...at((i + 1) * 30, 0.78), i + 1, { size: Math.max(9, r * 0.19) })]),
        ...(hour === null ? [] : [line(cx, cy, ...at((hour % 12) * 30 + minute / 2, 0.45), 'bold')]),
        line(cx, cy, ...at(minute * 6 + (second ?? 0) / 10, 0.68)),
        ...(second === undefined ? [] : [line(...at(second * 6 + 180, 0.15), ...at(second * 6, 0.86), 'thin')]),
        circle(cx, cy, Math.max(2.5, r * 0.04), 'dark'),
    ];
};

// tilt: 1 when the left side is heavier, -1 the right side, 0 level. left and right draw on their pan: (x, y) => items.
export const balance = (x, y, w, left, right, tilt = 0) => {
    const [cx, drop, arm] = [x + w / 2, tilt * 11, w * 0.32];
    const [ly, ry] = [y - 48 + drop, y - 48 - drop];
    return [
        poly([[cx, y - 48], [cx - 16, y], [cx + 16, y]], 'soft'), line(cx - arm, ly, cx + arm, ry, 'bold'),
        ...[[cx - arm, ly], [cx + arm, ry]].flatMap(([px, py]) => [line(px, py, px, py - 7), line(px - w * 0.17, py - 7, px + w * 0.17, py - 7, 'bold')]),
        ...left(cx - arm, ly - 8), ...right(cx + arm, ry - 8),
    ].flat(9);
};

// Everyday solids without hidden lines
export const can = (x, y, w, h, fill = 'white') => {
    const [rx, ry] = [w / 2, Math.min(w * 0.16, h * 0.2)];
    return [curve(`M${round(x)},${round(y + ry)} L${round(x)},${round(y + h - ry)} A${round(rx)},${round(ry)} 0 0 0 ${round(x + w)},${round(y + h - ry)} L${round(x + w)},${round(y + ry)} Z`, fill), ellipse(x + rx, y + ry, rx, ry, 'soft')];
};
export const lyingCan = (x, y, w, h, fill = 'white') => {
    const [rx, ry] = [Math.min(h * 0.18, w * 0.2), h / 2];
    return [curve(`M${round(x + rx)},${round(y)} L${round(x + w - rx)},${round(y)} A${round(rx)},${round(ry)} 0 0 1 ${round(x + w - rx)},${round(y + h)} L${round(x + rx)},${round(y + h)} Z`, fill), ellipse(x + rx, y + ry, rx, ry, 'soft')];
};
export const ball = (cx, cy, r, fill = 'white') => [circle(cx, cy, r, fill), curve(`M${round(cx - r * 0.62)},${round(cy - r * 0.2)} A${round(r * 0.66)},${round(r * 0.66)} 0 0 1 ${round(cx - r * 0.1)},${round(cy - r * 0.65)}`, 'none', 'thin')];
export const boxSolid = (x, y, w, h, fill = 'white') => {
    // Fills a w x h frame: the front, and a depth of a quarter of the width
    const d = Math.min(w, h) * 0.5;
    return cuboid(x, y + h, w - d * 0.5, h - d * 0.4, d, { hidden: false, fill });
};
export const cross = (x, y, r) => line(x - r, y + r, x + r, y - r, 'help');

// An arrow from one place to another
export const arrow = (x1, y1, x2, y2, style = 'line') => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const tip = (turn) => [x2 - 9 * Math.cos(a + turn), y2 - 9 * Math.sin(a + turn)];
    return [line(x1, y1, x2, y2, style), line(x2, y2, ...tip(0.45), style === 'dash' ? 'line' : style), line(x2, y2, ...tip(-0.45), style === 'dash' ? 'line' : style)];
};

// A row of numbers in boxes. '?' is the one to find.
export const boxes = (x, y, values, { w = 52, h = 42, gap = 10, size = 18 } = {}) => values.flatMap((value, i) => [
    rect(x + i * (w + gap), y, w, h, value === '?' ? 'mark' : 'white'), text(x + i * (w + gap) + w / 2, y + h / 2 + 1, value, { size, bold: value === '?' }),
]);

// A sum written in columns. '□' is an empty box, '?' the box to fill in. rules: rows with a line above.
export const column = (x, y, rows, op, { cell = 30, rules = [rows.length - 1], opRow = 1, tone } = {}) => {
    const cols = Math.max(...rows.map((row) => String(row).length)) + 1;
    return {
        w: cols * cell, h: rows.length * cell + 6,
        items: [
            text(x + cell / 2, y + (opRow + 0.5) * cell, op, { size: 20, tone }),
            ...rows.flatMap((row, r) => [...String(row).padStart(cols, ' ')].flatMap((char, c) => {
                const [left, top] = [x + c * cell, y + r * cell + (rules.some((rule) => rule <= r) ? 4 : 0)];
                if (char === ' ') return [];
                if (char === '□') return [rect(left + 3, top + 3, cell - 6, cell - 6, 'white')];
                if (char === '?') return [rect(left + 3, top + 3, cell - 6, cell - 6, 'mark'), text(left + cell / 2, top + cell / 2, '?', { size: 18, bold: true })];
                return [text(left + cell / 2, top + cell / 2, char, { size: 20, tone })];
            })),
            ...rules.map((r) => line(x, y + r * cell + 2, x + cols * cell, y + r * cell + 2)),
        ],
    };
};

// A ruler with 0 at x. hasMm: with every millimetre, or only the halves.
export const ruler = (x, y, cm, { unit = 26, hasMm = false } = {}) => [
    rect(x - 10, y, cm * unit + 20, 36, 'white'),
    ...range(cm * 10 + 1).filter((i) => i % 5 === 0 || hasMm).map((i) => line(x + (i * unit) / 10, y, x + (i * unit) / 10, y + (i % 10 === 0 ? 14 : i % 5 === 0 ? 10 : 6), i % 10 === 0 ? 'line' : 'thin')),
    ...range(cm + 1).map((i) => text(x + i * unit, y + 25, i, { size: 12 })),
];

export const dots = (x, y, rows, cols, { gap = 24, r = 7, fill = () => 'a' } = {}) => range(rows * cols).map((i) => circle(x + (i % cols) * gap, y + Math.floor(i / cols) * gap, r, fill(Math.floor(i / cols), i % cols)));

// A square table: value(row, column) is a number, '?' or ''. fill(row, column) gives the colour.
export const numberTable = (x, y, cell, rows, cols, value, { fill = () => 'white', size = 14, painted } = {}) => range(rows * cols).flatMap((i) => {
    const [r, c] = [Math.floor(i / cols), i % cols];
    const square = rect(x + c * cell, y + r * cell, cell, cell, value(r, c) === '?' ? 'mark' : fill(r, c), 'thin');
    const index = painted?.(r, c);
    return [
        index === undefined || index === null ? square : part(index, square, `${r + 1}째 줄 ${c + 1}째 칸`),
        ...(value(r, c) === '' ? [] : [text(x + (c + 0.5) * cell, y + (r + 0.5) * cell + 1, value(r, c), { size, bold: value(r, c) === '?' })]),
    ];
});
