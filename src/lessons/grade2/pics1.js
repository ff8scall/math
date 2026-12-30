// Pictures of the first semester of grade 2
import { arrow, boxes, circle, column, curve, line, pic, poly, range, rect, ruler, sum, table, tenBlocks, text } from '../kit.js';

export const NAMES = ['민지', '준호', '서아', '하준', '지우'];
export const YES_NO = ['네', '아니요'];
// The same picture as one of the choices
export const asCard = (label, { w, h, items }) => ({ label, w, h, items });

// Hundreds side by side in a room this wide, lapping over each other when there are many
export const flats = (cx, bottom, n, u, room) => {
    const s = u * 10;
    const step = n > 1 ? Math.min(s + 5, (room - s) / (n - 1)) : 0;
    const left = cx - (s + step * (n - 1)) / 2;
    return range(n).flatMap((i) => {
        const x = left + i * step;
        return [rect(x, bottom - s, s, s, i % 2 ? 'soft' : 'white'), ...range(9, 1).flatMap((k) => [line(x + k * u, bottom - s, x + k * u, bottom, 'thin'), line(x, bottom - k * u, x + s, bottom - k * u, 'thin')]), rect(x, bottom - s, s, s)];
    });
};

// Blocks standing in the columns 백, 십, 일. mark: the column to look at.
const PLACES = [[4, 156, '백'], [164, 96, '십'], [264, 60, '일']];
const blockRow = (digits, bottom) => PLACES.flatMap(([x, w], i) => {
    if (i === 0) return flats(x + w / 2, bottom, digits[0], 6, 148);
    const only = i === 1 ? [0, digits[1], 0] : [0, 0, digits[2]];
    return tenBlocks(x + w / 2 - (tenBlocks(0, 0, only, 6).w - [0, 6, 3][i]) / 2, bottom, only, 6).items;
});
const heads = (mark) => PLACES.flatMap(([x, w, name], i) => [rect(x, 2, w, 22, i === mark ? 'c' : 'soft'), text(x + w / 2, 14, name, { size: 14, bold: true })]);
export const placePic = (digits, { isWritten = false, mark } = {}) => pic(328, isWritten ? 136 : 98, [
    ...heads(mark), ...blockRow(digits, 92),
    ...(isWritten ? PLACES.flatMap(([x, w], i) => [rect(x, 100, w, 32, i === mark ? 'c' : 'white'), text(x + w / 2, 117, digits[i], { size: 20, bold: true })]) : []),
]);
// Two numbers one below the other
export const twoRowsPic = (above, below) => pic(328, 176, [...heads(), ...blockRow(above, 94), line(4, 101, 324, 101), ...blockRow(below, 170)]);
// Only the digits below 백, 십, 일
export const digitPic = (numbers, mark) => {
    const items = table(4, 4, [56, 56, 56], 30, [['백', '십', '일'], ...numbers.map((n) => String(n).split(''))], true);
    return pic(176, 34 + 30 * numbers.length + 4, mark === undefined ? items : items.map((item) => (item.t === 'rect' && item.x === 4 + 56 * mark ? { ...item, fill: 'c' } : item)));
};

// Numbers in boxes with arcs between them
export const hopsPic = (list) => {
    const w = list.length * 62 + 8;
    return pic(w, 74, [...range(list.length - 1).map((i) => curve(`M${35 + i * 62},24 Q${66 + i * 62},2 ${97 + i * 62},24`, 'none', 'thin')), ...boxes(9, 26, list)]);
};

// Tens on the left, ones on the right. tens, ones: [[how many, fill]]. ...Gone: how many at the end are taken away.
const spread = (groups, gone) => {
    const fills = groups.flatMap(([n, fill]) => range(n).map(() => fill));
    return fills.map((fill, i) => (i < fills.length - gone ? fill : null));
};
export const tensPic = ({ tens = [], ones = [], tensGone = 0, onesGone = 0, ring = false }) => {
    const rods = spread(tens, tensGone);
    const left = 112 - (rods.length * 11 - 3) / 2;
    return pic(330, 102, [
        text(112, 10, '십 모형', { size: 13 }), text(276, 10, '일 모형', { size: 13 }), line(222, 4, 222, 98, 'thin'),
        ...rods.flatMap((fill, i) => (fill ? [rect(left + i * 11, 26, 8, 70, fill), ...range(9).map((k) => line(left + i * 11, 33 + k * 7, left + i * 11 + 8, 33 + k * 7, 'thin'))] : [rect(left + i * 11, 26, 8, 70, 'none', 'dash')])),
        ...spread(ones, onesGone).map((fill, i) => rect(237 + (i % 5) * 17, 27 + Math.floor(i / 5) * 17 + (ring && i > 9 ? 5 : 0), 12, 12, fill ?? 'none', fill ? 'line' : 'dash')),
        ...(ring ? [rect(232, 22, 90, 38, 'none', 'help')] : []),
    ]);
};

// A sum in columns. answer: a number or boxes to fill ('□□'). carry: the small 1. borrow: one ten becomes ten ones.
export const columnPic = (a, b, answer, op, { carry = false, borrow = false } = {}) => {
    const cell = 34;
    const { w, h, items } = column(8, 24, [a, b, answer], op, { cell });
    const tensAt = 8 + w - 1.5 * cell;
    return pic(w + 16, h + 28, [
        ...items,
        ...(carry ? [text(tensAt, 13, '1', { size: 16, bold: true, tone: 'help' })] : []),
        ...(borrow ? [line(tensAt - 9, 24 + cell / 2 + 9, tensAt + 9, 24 + cell / 2 - 9, 'help'), text(tensAt, 13, Math.floor(a / 10) - 1, { size: 16, bold: true, tone: 'help' }), text(tensAt + cell, 13, '10', { size: 16, bold: true, tone: 'help' })] : []),
    ]);
};

// 24 -> 32 -> 27 with what happens above the arrows
export const flowPic = (values, changes) => pic(330, 62, [
    ...boxes(8, 14, values, { w: 62, gap: 62 }),
    ...changes.flatMap((change, i) => [arrow(75 + i * 124, 38, 127 + i * 124, 38), text(101 + i * 124, 20, change, { size: 16, bold: true })]),
]);

// Something lying on a ruler. steps: how many centimetres are counted on it.
export const rulerPic = ({ from = 0, length, steps = 0, fill = 'a', cm = 11, guide = true }) => {
    const [x1, x2] = [22 + from * 26, 22 + (from + length) * 26];
    return pic(330, 90, [
        ...(length > 0 ? [rect(x1, 12, x2 - x1, 22, fill)] : []),
        ...(guide && length > 0 ? [line(x1, 34, x1, 48, 'dash'), line(x2, 34, x2, 48, 'dash')] : []),
        ...range(steps).flatMap((i) => [line(x1 + (i + 1) * 26, 12, x1 + (i + 1) * 26, 34, 'thin'), text(x1 + (i + 0.5) * 26, 24, i + 1, { size: 13, bold: true })]),
        ...ruler(22, 48, cm),
    ]);
};

export const clip = (x, y, w) => [curve(`M${x + 8},${y} H${x + w - 8} a7,7 0 0 1 0,14 H${x + 7} a7,7 0 0 1 0,-14`), line(x + 8, y + 7, x + w - 9, y + 7, 'thin')];
export const eraser = (x, y, w) => [rect(x, y - 3, w, 20, 'd'), line(x + w * 0.3, y - 3, x + w * 0.3, y + 17, 'thin')];

// Buttons: { colour, shape, holes }
export const COLOURS = { a: '노랑', b: '초록', c: '분홍' };
export const SHAPES = { circle: '원', square: '사각형', triangle: '삼각형' };
export const FEATURES = { colour: '색깔', shape: '모양', holes: '구멍 수' };
export const button = ({ colour, shape, holes }, x, y) => [
    shape === 'circle' ? circle(x, y, 20, colour) : shape === 'square' ? rect(x - 19, y - 19, 38, 38, colour) : poly([[x, y - 23], [x + 23, y + 19], [x - 23, y + 19]], colour),
    ...range(holes).map((i) => circle(x - 5 + (i % 2) * 10, (shape === 'triangle' ? y + 7 : y) + (holes === 2 ? 0 : i < 2 ? -5 : 5), 2.6, 'white')),
    text(x, y + 31, COLOURS[colour], { size: 12 }),
];
export const anyButton = (r) => ({ colour: r.pick(['a', 'b', 'c']), shape: r.pick(['circle', 'square', 'triangle']), holes: r.pick([2, 4]) });
export const valueName = (feature, value) => ({ colour: COLOURS[value], shape: SHAPES[value], holes: `${value}개` }[feature]);
export const buttonsPic = (list, labels) => pic(list.length * 54 + 6, labels ? 92 : 74, list.flatMap((one, i) => [...button(one, 30 + i * 54, 28), ...(labels ? [text(30 + i * 54, 80, labels[i], { size: 14, bold: true })] : [])]));
// The buttons in one box for each value. heads: written above the boxes.
export const boxedPic = (groups, heads) => {
    const total = sum(groups.map((g) => Math.max(1, g.length)));
    const one = Math.min(54, (330 - groups.length * 8) / total);
    let x = 4;
    return pic(groups.length * 8 + total * one + 4, 98, groups.flatMap((group, g) => {
        const w = Math.max(1, group.length) * one;
        const items = [rect(x, 22, w, 72, 'none'), text(x + w / 2, 11, heads[g], { size: 14, bold: true }), ...group.flatMap((b, i) => button(b, x + (i + 0.5) * one, 48))];
        x += w + 8;
        return items;
    }));
};

export const tablePic = (rows) => {
    const cell = Math.min(68, 256 / (rows[0].length - 1));
    return pic(72 + cell * (rows[0].length - 1) + 8, rows.length * 32 + 8, table(4, 4, [72, ...rows[0].slice(1).map(() => cell)], 32, rows));
};
