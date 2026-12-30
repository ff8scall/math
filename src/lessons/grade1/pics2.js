// Pictures and words the lessons of grade 1, semester 2 share
import { circle, cross, line, pic, range, rect, tenBlocks, text, things } from '../kit.js';

export const tensOf = (n) => Math.floor(n / 10);
export const onesOf = (n) => n % 10;

const SINO = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const NATIVE_TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
const NATIVE_ONES = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
// 74 -> ['칠십', '사'] or ['일흔', '넷']
export const sino = (n) => [`${tensOf(n) === 1 ? '' : SINO[tensOf(n)]}십`, SINO[onesOf(n)]];
export const native = (n) => [NATIVE_TENS[tensOf(n)], NATIVE_ONES[onesOf(n)]];

// Ten blocks: n = 74 is 7 long bars and 4 small ones. extra: the last ones in another colour.
export const blocks = (x, y, n, { u = 8, extra = 0 } = {}) => {
    const made = tenBlocks(x, y, n === 100 ? [10, 0] : [tensOf(n), onesOf(n)], u);
    const { length } = made.items;
    return { ...made, items: made.items.map((item, i) => (i >= length - extra ? { ...item, fill: 'b' } : item)) };
};
export const blockPic = (n, options = {}) => {
    const { w } = blocks(0, 0, n, options);
    return pic(300, 96, blocks((300 - w) / 2, 90, n, options).items);
};
// Two amounts side by side with a sign or their names
export const twoBlocks = (a, b, { sign = '', names, u = 7.6 } = {}) => {
    const [wa, wb] = [blocks(0, 0, a, { u }).w, blocks(0, 0, b, { u }).w];
    const top = names ? 24 : 0;
    return pic(330, 92 + top, [
        blocks(82 - wa / 2, 86 + top, a, { u }).items, blocks(248 - wb / 2, 86 + top, b, { u }).items,
        ...(sign ? [text(165, 48 + top, sign, { size: 24, bold: true })] : []),
        ...(names ? names.map((name, i) => text(82 + i * 166, 12, name, { size: 17, bold: true })) : []),
    ]);
};
// a with b crossed out
export const takeBlocks = (a, b, u = 8) => {
    const x = (300 - blocks(0, 0, a, { u }).w) / 2;
    const all = blocks(x, 92, a, { u });
    return pic(300, 100, [
        all.items,
        range(tensOf(b)).map((i) => line(x + (tensOf(a) - 1 - i) * u * 1.5 - 2, 94, x + (tensOf(a) - 1 - i) * u * 1.5 + u + 2, 10, 'help')),
        range(onesOf(b)).map((i) => { const [left, top] = all.ones[onesOf(a) - 1 - i]; return cross(left + u * 0.6, top + u * 0.6, 7); }),
    ]);
};

// Boxes with ten eggs each. all: boxes still to come are drawn with broken lines.
export const crates = (n, { all = n, fill = 'a' } = {}) => {
    const perRow = Math.min(all, 3);
    const [w, h] = [98, 48];
    const left = (330 - perRow * (w + 8)) / 2 + 4;
    return pic(330, Math.ceil(all / 3) * (h + 8) + 4, range(all).map((i) => {
        const [x, y] = [left + (i % 3) * (w + 8), 4 + Math.floor(i / 3) * (h + 8)];
        if (i >= n) return [rect(x, y, w, h, 'none', 'dash')];
        return [rect(x, y, w, h, 'white'), range(10).map((k) => circle(x + 13 + (k % 5) * 18, y + 14 + Math.floor(k / 5) * 20, 7, fill))];
    }));
};

// A frame of ten places. One letter for each place: a, b = a counter, x = crossed out, o = taken away, . = empty.
export const frame = (x, y, marks, cell = 30) => range(10).flatMap((i) => {
    const [left, top] = [x + (i % 5) * cell, y + Math.floor(i / 5) * cell];
    const [cx, cy, mark] = [left + cell / 2, top + cell / 2, marks[i] ?? '.'];
    return [
        rect(left, top, cell, cell, 'white'),
        ...(mark === 'a' || mark === 'b' ? [circle(cx, cy, cell * 0.36, mark)] : []),
        ...(mark === 'x' ? [circle(cx, cy, cell * 0.36, 'a'), cross(cx, cy, cell * 0.4)] : []),
        ...(mark === 'o' ? [circle(cx, cy, cell * 0.36, 'none', 'dash')] : []),
    ];
});
export const many = (letter, n) => letter.repeat(Math.max(0, n));
export const framePic = (marks) => pic(230, 92, frame(5, 4, marks, 42), { px: 290 });
export const framesPic = (left, right) => pic(330, 68, [frame(5, 4, left), frame(175, 4, right)], { px: 430 });

// Emoji in a line, group after group: [['🍎', 2], ['🍊', 3]]. gone: how many at the end are taken away.
export const rowPic = (groups, { gone = 0, gap = 34 } = {}) => {
    const all = groups.flatMap(([icon, n]) => range(n).map(() => icon));
    const left = (330 - all.length * gap) / 2;
    return pic(330, 44, all.map((icon, i) => (i < all.length - gone ? text(left + gap * (i + 0.5), 22, icon, { size: 26 }) : circle(left + gap * (i + 0.5), 22, 11, 'none', 'dash'))));
};
// Up to 20 emoji in rows of ten
export const heap = (icon, n, gone = 0) => pic(300, Math.ceil(n / 10) * 28 + 8, things(10, 4, n, { icon, gone }));

// Emoji or numbers in a row with one place to find. groups: size of the groups to draw a band around.
export const rowOf = (list, { gap = -1, groups = 0 } = {}) => {
    const cell = 34;
    const left = (330 - list.length * cell) / 2;
    return pic(330, 50, [
        ...(groups ? range(Math.ceil(list.length / groups)).map((g) => { const n = Math.min(groups, list.length - g * groups); return rect(left + g * groups * cell + 2, 3, n * cell - 4, 44, 'soft', 'thin'); }) : []),
        ...list.flatMap((one, i) => {
            const x = left + (i + 0.5) * cell;
            return i === gap ? [rect(x - 14, 11, 28, 28, 'a'), text(x, 26, '?', { size: 19, bold: true })] : [text(x, 26, one, { size: 24 })];
        }),
    ]);
};
