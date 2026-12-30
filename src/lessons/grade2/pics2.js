// Pictures and small helpers for the second semester of grade 2
import { arrow, card, circle, clock, cuboid, curve, dots, line, numberTable, part, pic as plainPic, poly, range, rect, table, text } from '../kit.js';

// Never taller than a phone can show
const pic = (w, h, items, opts) => plainPic(w, h, items, { px: Math.min(460, Math.round(w * 1.25), Math.floor((266 * w) / h)), ...opts });

export const PLACES = ['천', '백', '십', '일'];
export const NAMES = ['민지', '준호', '서아', '하준', '지우'];

// --- Four-digit numbers
const CHIPS = [
    (x, y) => [rect(x - 19, y - 11, 38, 22, 'b'), text(x, y + 1, 1000, { size: 13 })],
    (x, y) => [circle(x, y, 13, 'soft'), text(x, y + 1, 100, { size: 12 })],
    (x, y) => [circle(x, y, 12, 'a'), text(x, y + 1, 10, { size: 13 })],
    (x, y) => [circle(x, y, 10, 'white'), text(x, y + 1, 1, { size: 13 })],
];
export const chip = (kind, x, y) => CHIPS[kind](x, y);
// Number coins sorted into places. shown: how many places are filled already.
export const valueBoard = (counts, { shown = 4 } = {}) => {
    const body = Math.max(1, Math.ceil(Math.max(...counts) / 2)) * 28 + 8;
    return pic(340, body + 32, PLACES.flatMap((name, k) => [
        rect(2 + k * 84, 2, 84, 26, 'soft'), text(44 + k * 84, 16, `${name}의 자리`, { size: 14 }),
        rect(2 + k * 84, 28, 84, body, 'white'),
        ...(k < shown ? range(counts[k]).map((i) => chip(k, 24 + k * 84 + (i % 2) * 40, 46 + Math.floor(i / 2) * 28)) : []),
    ]));
};
// Rows of digits under the names of the places. A row: [label, ...four values]
export const digitTable = (rows, { mark } = {}) => {
    const hasLabel = rows.some(([label]) => label !== '');
    const x = hasLabel ? 66 : 6;
    return pic(x + 246, (rows.length + 1) * 32 + 8, [
        ...PLACES.flatMap((name, k) => [rect(x + k * 60, 4, 60, 32, 'soft'), text(x + 30 + k * 60, 21, name)]),
        ...rows.flatMap(([label, ...values], r) => [
            ...(hasLabel ? [text(33, 53 + r * 32, label, { size: 16, bold: true })] : []),
            ...values.map((value, k) => [rect(x + k * 60, 36 + r * 32, 60, 32, mark === k ? 'a' : 'white'), text(x + 30 + k * 60, 53 + r * 32, value, { size: 17 })]),
        ]),
    ]);
};
export const digitsOf = (n) => String(n).padStart(4, '0').split('').map(Number);
const flat = (x, y, s) => [rect(x, y, s, s, 'white'), range(9, 1).map((i) => [line(x + (i * s) / 10, y, x + (i * s) / 10, y + s, 'thin'), line(x, y + (i * s) / 10, x + s, y + (i * s) / 10, 'thin')])];
export const flats = (n) => pic(310, Math.ceil(n / 5) * 60 + 4, range(n).map((i) => flat(6 + (i % 5) * 61, 4 + Math.floor(i / 5) * 60, 52)));
const cube = (x, bottom, s) => cuboid(x, bottom, s, s, s, { hidden: false, unit: s / 10 });
export const flatsToCube = () => pic(320, 120, [range(10).map((i) => flat(8 + i * 7, 48 - i * 4, 64)), arrow(152, 66, 190, 66), cube(204, 112, 70)]);
export const cubes = (n) => pic(n * 74 + 8, 74, range(n).map((i) => cube(6 + i * 74, 68, 46)));
export const bills = (n) => pic(330, Math.ceil(n / 5) * 36 + 4, range(n).map((i) => [rect(6 + (i % 5) * 64, 4 + Math.floor(i / 5) * 36, 58, 30, 'b'), text(35 + (i % 5) * 64, 20 + Math.floor(i / 5) * 36, 1000, { size: 16 })]));
export const hundreds = (n, extra = 0) => pic(330, 72, range(n + extra).map((i) => chip(1, 34 + (i % 5) * 64, 18 + Math.floor(i / 5) * 34)));
// Five numbers in boxes with a jump between neighbours. digit: index of the digit to colour.
export const jumps = (list, { label, digit, shown = list.length } = {}) => pic(340, 76, list.flatMap((value, i) => {
    const x = 6 + i * 67;
    if (i >= shown) return [rect(x, 34, 60, 36, 'none', 'dash')];
    return [
        ...(i ? [curve(`M${x - 35},32 Q${x - 3},12 ${x + 29},32`, 'none', 'thin')] : []),
        ...(i && label ? [text(x - 3, 10, label, { size: 12 })] : []),
        rect(x, 34, 60, 36, value === '?' ? 'a' : 'white'),
        ...(digit === undefined || value === '?' ? [] : [rect(x + 30 + (digit - 2) * 10, 41, 10, 22, 'a', 'none')]),
        ...(value === '?' ? [text(x + 30, 53, '?', { size: 18, bold: true })] : [...String(value)].map((char, k) => text(x + 35 + (k - 2) * 10, 53, char, { size: 17 }))),
    ];
}));
const DIGIT_WORDS = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
export const readNumber = (n) => digitsOf(n).map((d, k) => (d === 0 ? '' : `${d === 1 && k < 3 ? '' : DIGIT_WORDS[d]}${k < 3 ? PLACES[k] : ''}`)).join('');

// --- Times tables
const C = 22;
// n rows of `each`. cum: the running total beside each row. from: rows from here on have another colour.
export const rows = (each, n, { icon, cum = false, from = n, hideLast = false } = {}) => {
    const left = icon ? 10 : 8;
    const w = left + each * C + (cum ? 46 : 12);
    return pic(Math.max(w, 120), n * C + 8, range(n).flatMap((r) => [
        ...(icon ? [rect(4, 5 + r * C, each * C + 12, C - 2, 'soft', 'thin')] : []),
        ...range(each).map((c) => (icon ? text(left + (c + 0.5) * C, 4 + (r + 0.5) * C, icon, { size: 17 }) : circle(left + (c + 0.5) * C, 4 + (r + 0.5) * C, 8, r < from ? 'a' : 'b'))),
        ...(cum ? [text(left + each * C + 28, 5 + (r + 0.5) * C, hideLast && r === n - 1 ? '?' : each * (r + 1), { size: 15, bold: r === n - 1 })] : []),
    ]));
};
// The rows cut into the first `at` and the rest
export const rowSplit = (each, n, at) => pic(each * C + 84, n * C + 18, [
    ...dots(8 + C / 2, 4 + C / 2, at, each, { gap: C, r: 8 }),
    line(4, 9 + at * C, each * C + 78, 9 + at * C, 'dash'),
    ...dots(8 + C / 2, 14 + at * C + C / 2, n - at, each, { gap: C, r: 8, fill: () => 'b' }),
    text(each * C + 48, 4 + (at * C) / 2, `${each} × ${at}`), text(each * C + 48, 15 + at * C + ((n - at) * C) / 2, `${each} × ${n - at}`),
]);
// Every row cut into two parts
export const colSplit = (one, two, n) => pic((one + two) * C + 34, n * C + 28, [
    ...dots(8 + C / 2, 4 + C / 2, n, one, { gap: C, r: 8 }), line(17 + one * C, 2, 17 + one * C, n * C + 26, 'dash'),
    ...dots(26 + one * C + C / 2, 4 + C / 2, n, two, { gap: C, r: 8, fill: () => 'b' }),
    text(8 + (one * C) / 2, n * C + 18, `${one} × ${n}`, { size: 14 }), text(26 + one * C + (two * C) / 2, n * C + 18, `${two} × ${n}`, { size: 14 }),
]);
// Rows of ten places with the last one empty
export const tenLessOne = (n, { shown = n } = {}) => pic(10 * C + 16, n * C + 8, range(n).flatMap((r) => (r < shown ? range(10).map((c) => circle(8 + (c + 0.5) * C, 4 + (r + 0.5) * C, 8, c < 9 ? 'a' : 'none', c < 9 ? 'line' : 'dash')) : [])));
export const factTable = (n, marks = []) => pic(330, 104, range(9, 1).map((k) => text(56 + ((k - 1) % 3) * 110, 18 + Math.floor((k - 1) / 3) * 34, `${n} × ${k} = ${n * k}`, { size: 17, bold: marks.includes(k), tone: marks.includes(k) ? 'help' : undefined })));
// The same dots standing and lying
export const turned = (a, b) => {
    const s = 16;
    const h = Math.max(a, b) * s;
    return pic((a + b) * s + 60, h + 30, [
        ...dots(10 + s / 2, 4 + s / 2, b, a, { gap: s, r: 6 }), text(10 + (a * s) / 2, h + 18, `${a} × ${b}`),
        ...dots(48 + a * s + s / 2, 4 + s / 2, a, b, { gap: s, r: 6, fill: () => 'b' }), text(48 + a * s + (b * s) / 2, h + 18, `${b} × ${a}`),
    ]);
};
// The whole table from 1 to 9. isOn(row, column) paints a square.
export const timesPic = (isOn = () => false) => pic(268, 268, numberTable(4, 4, 26, 10, 10, (r, c) => (r === 0 && c === 0 ? '×' : r === 0 ? c : c === 0 ? r : r * c), { fill: (r, c) => (r === 0 || c === 0 ? 'soft' : isOn(r, c) ? 'a' : 'white'), size: 12 }), { px: 268 });
// A piece of an addition or multiplication table with its heads
export const pieceTable = (op, rowHeads, colHeads, value, { isOn = () => false, cell = 40 } = {}) => {
    const [h, w] = [(rowHeads.length + 1) * cell + 8, (colHeads.length + 1) * cell + 8];
    return pic(w, h, numberTable(4, 4, cell, rowHeads.length + 1, colHeads.length + 1, (r, c) => (r === 0 && c === 0 ? op : r === 0 ? colHeads[c - 1] : c === 0 ? rowHeads[r - 1] : value(r - 1, c - 1)), { fill: (r, c) => (r === 0 || c === 0 ? 'soft' : isOn(r - 1, c - 1) ? 'a' : 'white'), size: 16 }), { px: Math.min(Math.round(w * 1.2), Math.floor((262 * w) / h)) });
};

// --- Metres
export const len = (n) => [Math.floor(n / 100) && `${Math.floor(n / 100)}m`, n % 100 && `${n % 100}cm`].filter(Boolean).join(' ');
// Bars end to end: [[cm, label, fill]]. Metre marks above when hasMarks.
export const lengthBar = (parts, { hasMarks = false, total } = {}) => {
    const all = total ?? parts.reduce((sum, [n]) => sum + n, 0);
    const k = 316 / all;
    const top = hasMarks ? 34 : 6;
    let x = 12;
    return pic(340, top + 60, [
        ...(hasMarks ? [line(12, 24, 328, 24), range(Math.floor(all / 100) + 1).map((m) => [line(12 + m * 100 * k, 18, 12 + m * 100 * k, 30), text(12 + m * 100 * k + (m ? 0 : 2), 9, m ? `${m}m` : 0, { size: 13 })])] : []),
        ...parts.flatMap(([n, label, fill = 'a']) => {
            const items = [rect(x, top, n * k, 26, fill), text(Math.min(318, x + (n * k) / 2), top + 42, label ?? '', { size: 14 })];
            x += n * k;
            return items;
        }),
    ]);
};
// Two bars to compare
export const twoBars = (a, b, [nameA, nameB]) => {
    const k = 270 / Math.max(a, b);
    return pic(340, 82, [[a, nameA, 'a'], [b, nameB, 'b']].flatMap(([n, name, fill], i) => [text(28, 20 + i * 40, name, { size: 14 }), rect(56, 6 + i * 40, n * k, 28, fill), text(56 + (n * k) / 2, 21 + i * 40, len(n), { size: 14 })]));
};
// m under m and cm under cm. '□' leaves an empty box.
export const lenColumn = (a, b, op, answer = ['□', '□']) => {
    const [mx, cx] = [100, 180];
    const cell = (value, x, y, unit) => [...(value === '□' ? [rect(x - 17, y - 14, 34, 27, 'white')] : [text(x, y, value, { size: 20 })]), text(x + 34, y, unit, { size: 15 })];
    return pic(250, 120, [
        rect(76, 4, 70, 112, 'soft', 'none'), rect(154, 4, 84, 112, 'white', 'none'),
        ...[a, b, answer].flatMap(([m, cm], r) => [...cell(m, mx, 22 + r * 38, 'm'), ...cell(cm, cx, 22 + r * 38, 'cm')]),
        text(40, 60, op, { size: 22 }), line(24, 79, 240, 79),
    ]);
};

// --- Time
export const clockPic = (h, m, { ring = false, px } = {}) => {
    const [size, r] = ring ? [236, 94] : [200, 94];
    return pic(size, size, [...clock(size / 2, size / 2, r, h, m), ...(ring ? range(12, 1).map((i) => text(size / 2 + 107 * Math.sin((i * Math.PI) / 6), size / 2 - 107 * Math.cos((i * Math.PI) / 6), i === 12 ? 0 : i * 5, { size: 13, tone: 'help', bold: true })) : [])], { px: px ?? (ring ? 262 : 240) });
};
export const twoClocks = (one, two) => pic(330, 142, [...clock(72, 71, 66, ...one), arrow(148, 71, 182, 71), ...clock(258, 71, 66, ...two)]);
export const clockCard = (label, h, m) => card(label, 132, 132, clock(66, 66, 62, h, m));
// The hands must not cover each other
export const isApart = (h, m) => {
    const gap = Math.abs((h % 12) * 30 + m / 2 - m * 6) % 360;
    return Math.min(gap, 360 - gap) > 18;
};
export const nextHour = (h) => (h % 12) + 1;
export const lastHour = (h) => (h === 1 ? 12 : h - 1);
// Two hours in pieces of ten minutes, painted from `from` to `to` (minutes after h)
export const timeBand = (h, from = 0, to = 0) => pic(340, 84, [
    ...range(12).map((i) => rect(20 + i * 25, 28, 25, 34, i * 10 >= from && i * 10 < to ? (i < 6 ? 'a' : 'b') : 'white')),
    ...[0, 6, 12].flatMap((i) => [line(20 + i * 25, 22, 20 + i * 25, 68, 'bold'), text(20 + i * 25, 11, `${((h + i / 6 - 1) % 12) + 1}시`, { size: 14 })]),
    text(170, 75, '한 칸은 10분', { size: 12 }),
]);
export const dayBand = (from = 0, to = 0) => pic(340, 78, [
    ...range(24).map((i) => rect(14 + i * 13, 26, 13, 28, i >= from && i < to ? (i < 12 ? 'a' : 'b') : 'white', 'thin')),
    ...[0, 12, 24].map((i) => line(14 + i * 13, 20, 14 + i * 13, 60, 'bold')), text(92, 11, '오전 12시간', { size: 13 }), text(248, 11, '오후 12시간', { size: 13 }),
    ...[0, 6, 12, 18, 24].map((i) => text(14 + i * 13, 69, i > 12 ? i - 12 : i, { size: 12 })),
]);
export const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
// first: weekday of day 1 (0 is Sunday). isOn(day) paints a day.
export const calendar = (first, count, isOn = () => false) => pic(290, 26 + Math.ceil((first + count) / 7) * 26 + 6, [
    ...DAYS.flatMap((d, i) => [rect(5 + i * 40, 2, 40, 24, 'soft', 'thin'), text(25 + i * 40, 15, d, { size: 14 })]),
    ...range(count).flatMap((d) => {
        const [x, y] = [5 + ((first + d) % 7) * 40, 26 + Math.floor((first + d) / 7) * 26];
        return [rect(x, y, 40, 26, isOn(d + 1) ? 'a' : 'white', 'thin'), text(x + 20, y + 14, d + 1, { size: 14 })];
    }),
]);

// --- Tables and graphs
export const SURVEYS = [
    ['좋아하는 동물', ['강아지', '고양이', '토끼', '병아리'], ['🐶', '🐱', '🐰', '🐥']],
    ['좋아하는 과일', ['사과', '포도', '딸기', '바나나'], ['🍎', '🍇', '🍓', '🍌']],
    ['좋아하는 간식', ['과자', '빵', '사탕', '김밥'], ['🍪', '🍞', '🍬', '🍙']],
];
const PUPILS = ['민지', '준호', '서아', '하준', '지우', '도윤', '유나', '시우', '수아', '은우', '다은', '건우', '채원', '민재', '소율', '현우', '예린', '태오'];
// What every pupil chose: a list of kinds
export const surveyPic = (list, icons) => pic(336, Math.ceil(list.length / 6) * 50 + 4, list.flatMap((kind, i) => {
    const [x, y] = [28 + (i % 6) * 56, 4 + Math.floor(i / 6) * 50];
    return [rect(x - 26, y, 52, 46, 'white', 'thin'), text(x, y + 16, icons[kind], { size: 20 }), text(x, y + 37, PUPILS[i], { size: 12 })];
}));
export const countTable = (names, counts, total) => {
    const one = Math.floor(272 / (names.length + 1));
    return pic(70 + one * (names.length + 1), 66, table(4, 2, [62, ...names.map(() => one), one], 30, [['이름', ...names, '합계'], ['학생(명)', ...counts, total]]));
};
// ○ graph: rows from the bottom. openCol: this column can be painted by the child.
export const graphPic = (names, counts, { top = 6, openCol, mark = '○' } = {}) => {
    const w = 72;
    const h = 27;
    const x = 40;
    return pic(x + names.length * w + 8, top * h + 40, [
        text(18, top * h + 21, '명', { size: 13 }),
        ...range(top).map((r) => text(26, 6 + (top - r - 0.5) * h, r + 1, { size: 13 })),
        ...names.flatMap((name, c) => [
            ...range(top).flatMap((r) => {
                const y = 5 + (top - 1 - r) * h;
                const square = rect(x + c * w, y, w, h, 'white', 'thin');
                return [c === openCol ? part(r, square, `${name} ${r + 1}번째 칸`) : square, ...(c !== openCol && r < counts[c] ? (mark === '○' ? [circle(x + (c + 0.5) * w, y + h / 2, 9)] : [line(x + (c + 0.5) * w - 8, y + 5, x + (c + 0.5) * w + 8, y + h - 5), line(x + (c + 0.5) * w + 8, y + 5, x + (c + 0.5) * w - 8, y + h - 5)]) : [])];
            }),
            rect(x + c * w, 5 + top * h, w, 28, 'soft'), text(x + (c + 0.5) * w, 20 + top * h, name, { size: 14 }),
        ]),
    ]);
};

// --- Patterns
export const SHAPES = [
    (x, y, r, fill) => circle(x, y, r, fill),
    (x, y, r, fill) => poly([[x, y - r], [x + r, y + r * 0.8], [x - r, y + r * 0.8]], fill),
    (x, y, r, fill) => rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8, fill),
];
// list: [shape, fill] or '?'. band: a line under every group of this many.
export const shapeRow = (list, { perRow = 9, band } = {}) => pic(340, Math.ceil(list.length / perRow) * 46 + 6, list.flatMap((one, i) => {
    const step = 330 / perRow;
    const [x, y] = [5 + (i % perRow + 0.5) * step, 22 + Math.floor(i / perRow) * 46];
    return [
        one === '?' ? [rect(x - 15, y - 15, 30, 30, 'none', 'dash'), text(x, y + 1, '?', { size: 18, bold: true })] : SHAPES[one[0]](x, y, 13, one[1]),
        ...(band && i % band === band - 1 ? [line(x - (band - 1) * step - 14, y + 22, x + 14, y + 22, 'bold')] : []),
    ].flat();
}));
// A square of four with one part painted, clockwise from the top left
export const turnSquare = (x, y, s, on) => range(4).map((i) => rect(x + [0, 1, 1, 0][i] * s, y + [0, 0, 1, 1][i] * s, s, s, i === on ? 'b' : 'white'));
export const turnRow = (list) => pic(336, 52, list.flatMap((on, i) => (on === '?' ? [rect(8 + i * 54, 5, 40, 40, 'none', 'dash'), text(28 + i * 54, 26, '?', { size: 18, bold: true })] : turnSquare(8 + i * 54, 5, 20, on))));
// Stacks: every shape is a list of [column, height]. isNew(cell, i) paints the cubes that were added.
export const stacksPic = (list, { isNew = () => false, cell = 18 } = {}) => {
    const tall = Math.max(...list.flat().map(([, h]) => h)) + 1;
    const wide = 330 / list.length;
    return pic(340, tall * cell + 30, list.flatMap((cells, i) => {
        const w = (Math.max(...cells.map(([c]) => c)) + 1) * cell;
        const x = 5 + wide * (i + 0.5) - w / 2;
        return [...cells.map((one) => rect(x + one[0] * cell, 4 + (tall - 1 - one[1]) * cell, cell, cell, isNew(one, i) ? 'b' : 'a')), text(5 + wide * (i + 0.5), tall * cell + 18, ['첫째', '둘째', '셋째', '넷째'][i], { size: 14 })];
    }));
};
