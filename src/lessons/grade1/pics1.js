// Words, small helpers and pictures for grade 1, semester 1
import { ball, boxSolid, can, card, circle, ellipse, line, lyingCan, matchParticle, part, path, pic, poly, range, rect, text } from '../kit.js';

export const KO = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
export const SINO = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구', '십'];
export const TH = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째'];
export const NAMES = ['가', '나', '다', '라', '마', '바'];
export const FOODS = ['🍎', '🍓', '🍪', '🍬', '🍩', '🧁'];

// 5와 2, 3과 6
export const pairName = (a, b) => `${a}${matchParticle('과', '013678'.includes(String(a).at(-1)))} ${b}`;
export const isClosed = (n) => '013678'.includes(String(n).at(-1));

// What to say to wrong numbers. The first text for a number wins and the right answer is left out.
export const whys = (answer, list, rest) => {
    const said = {};
    list.forEach(([value, words]) => { if (value !== answer && value >= 0 && said[value] === undefined) said[value] = words; });
    return { ...said, _: rest };
};
// A small question on the way
export const step = (q, a, why, exp, more = {}) => ({ q, a, why: typeof why === 'string' ? { _: why } : why, exp, ...more });

// n pictures in rows of five. label(i): written below. boxed(i): with a frame. gone: how many at the end are taken away.
export const rows = (n, icon, { perRow = 5, label, boxed = () => false, gone = 0, paint = false, w = 300, size = 32 } = {}) => {
    const [cw, ch] = [54, label ? 62 : 50];
    const x0 = (w - perRow * cw) / 2;
    return pic(w, Math.ceil(n / perRow) * ch + 8, range(n).flatMap((i) => {
        const [x, y] = [x0 + (i % perRow) * cw, 4 + Math.floor(i / perRow) * ch];
        const frame = rect(x + 2, y + 1, cw - 4, 46, boxed(i) ? 'soft' : 'white', boxed(i) ? 'line' : 'thin');
        return [
            ...(paint ? [part(i, frame, `${i + 1}번째`)] : boxed(i) ? [frame] : []),
            i < n - gone ? text(x + cw / 2, y + 24, icon, { size }) : circle(x + cw / 2, y + 24, 15, 'none', 'dash'),
            ...(label?.(i) ? [text(x + cw / 2, y + 55, label(i), { size: 15, bold: true })] : []),
        ];
    }));
};
// Pictures in two rows of given lengths
export const twoRows = (top, bottom, icon, { label } = {}) => pic(300, 130, [[top, 0], [bottom, top]].flatMap(([n, from], r) => range(n).flatMap((i) => {
    const x = 150 + (i - (n - 1) / 2) * 60;
    return [text(x, 26 + r * 64, icon, { size: 34 }), ...(label?.(from + i) ? [text(x, 54 + r * 64, label(from + i), { size: 15, bold: true })] : [])];
})));
// n pictures anywhere on a 3 x 3 board
export const scatter = (r, n, icon) => r.shuffle(range(9)).slice(0, n).map((i) => text(24 + (i % 3) * 36, 24 + Math.floor(i / 3) * 36, icon, { size: 26 }));
export const scatterPic = (items) => pic(120, 120, [rect(2, 2, 116, 116, 'none', 'thin'), ...items], { px: 170 });
export const scatterCard = (label, items) => card(label, 120, 120, items);

// Numbers in a row of squares. fill(value) gives the colour, '?' instead of a value the one to find.
export const numRow = (values, { mark = () => false, hide = () => false, size = 18 } = {}) => {
    const cell = Math.min(54, 320 / values.length);
    return pic(values.length * cell + 12, cell + 12, values.flatMap((v, i) => [
        rect(6 + i * cell, 6, cell, cell, hide(v) ? 'mark' : mark(v) ? 'soft' : 'white', mark(v) ? 'bold' : 'line'),
        text(6 + (i + 0.5) * cell, 7 + cell / 2, hide(v) ? '?' : v, { size, bold: true }),
    ]));
};

// Animals standing in a line. at: what stands there. front: 'left' | 'right'. label(i), shade(i): i counts from the left.
export const linePic = (list, { front = 'left', label = () => '', shade = () => false, paint = false } = {}) => {
    const w = list.length * 52 + 20;
    return pic(w, 104, [
        text(front === 'left' ? 24 : w - 24, 12, '앞', { bold: true }), text(front === 'left' ? w - 24 : 24, 12, '뒤', { bold: true }),
        ...list.flatMap((icon, i) => {
            const square = rect(11 + i * 52, 26, 50, 50, shade(i) ? 'soft' : 'white', shade(i) ? 'bold' : 'thin');
            return [paint ? part(i, square, `왼쪽에서 ${i + 1}번째`) : square, text(36 + i * 52, 52, icon, { size: 32 }), ...(label(i) ? [text(36 + i * 52, 90, label(i), { size: 14, bold: true })] : [])];
        }),
    ]);
};

// Two kinds in two rows, tied one to one. top and bottom: [icon, n, gap]
export const pairRows = ([iconA, a, gapA = 34], [iconB, b, gapB = 34], { tied = 0, circled = false } = {}) => pic(330, 112, [
    ...range(tied).map((i) => line(22 + i * 34, 42, 22 + i * 34, 72)),
    ...(circled ? range(Math.abs(a - b)).map((i) => circle(22 + (Math.min(a, b) + i) * 34, a > b ? 26 : 88, 17, 'soft', 'bold')) : []),
    ...range(a).map((i) => text(22 + i * gapA, 26, iconA, { size: 26 })),
    ...range(b).map((i) => text(22 + i * gapB, 88, iconB, { size: 26 })),
]);

// --- Putting together and taking apart
const bubble = (x, y, value) => [circle(x, y, 25, value === '?' ? 'a' : 'white'), text(x, y + 1, value, { size: 21, bold: true })];
// isJoin: the two parts on top, the whole below. Otherwise the whole on top.
export const bondPic = (whole, [a, b], { isJoin = false } = {}) => {
    const [yw, yp] = isJoin ? [106, 32] : [32, 106];
    return pic(200, 138, [line(100, yw, 48, yp), line(100, yw, 152, yp), ...bubble(100, yw, whole), ...bubble(48, yp, a), ...bubble(152, yp, b)], { px: 230 });
};
// Two boxes of things. label(k): written under the k-th thing of the second box. tag: written over the first box.
export const twoBoxes = (a, b, icon, { icon2 = icon, tag, label } = {}) => {
    const ch = label ? 54 : 40;
    const h = Math.max(1, Math.ceil(Math.max(a, b) / 3)) * ch + 10;
    const top = tag ? 24 : 4;
    const box = (x, n, one, name) => [rect(x, top, 146, h, 'white', 'thin'), ...range(n).flatMap((i) => {
        const [cx, cy] = [x + 27 + (i % 3) * 46, top + 25 + Math.floor(i / 3) * ch];
        return [text(cx, cy, one, { size: 28 }), ...(name?.(i) ? [text(cx, cy + 24, name(i), { size: 14, bold: true })] : [])];
    })];
    return pic(320, top + h + 6, [...(tag ? [text(83, 11, tag, { bold: true })] : []), ...box(10, a, icon), ...box(164, b, icon2, label)]);
};
// One wide box with everything in it
export const oneBox = (n, icon, { icon2, from = n } = {}) => pic(320, Math.ceil(n / 5) * 44 + 14, [rect(10, 4, 300, Math.ceil(n / 5) * 44 + 4, 'white', 'thin'), ...range(n).map((i) => text(48 + (i % 5) * 56, 28 + Math.floor(i / 5) * 44, i < from ? icon : icon2, { size: 30 }))]);
// Two plates to share things on
export const platesOf = (a, b, icon) => pic(320, 112, [[84, a], [236, b]].flatMap(([x, n]) => [
    ellipse(x, 56, 72, 50, 'white'),
    ...range(n).map((i) => { const inRow = Math.min(4, n - Math.floor(i / 4) * 4); return text(x + ((i % 4) - (inRow - 1) / 2) * 29, 56 + (Math.floor(i / 4) - (Math.ceil(n / 4) - 1) / 2) * 30, icon, { size: 24 }); }),
]));
// Counters in a row: a of one colour with a cross line, b of the other
export const counters = (a, b, { crossed = 0, paint = false, tone = 'b' } = {}) => pic(330, 44, range(a + b).flatMap((i) => {
    const dot = circle(22 + i * 35, 22, 15, i < a ? 'a' : tone);
    return [paint ? part(i, { ...dot, fill: 'white' }, `${i + 1}번째 동그라미`) : dot, ...(i >= a + b - crossed ? [line(12 + i * 35, 34, 32 + i * 35, 10, 'help')] : [])];
}));

// --- Shapes: 0 box, 1 standing can, 2 ball, 3 lying can (the same shape as 1)
export const SOLIDS = ['상자 모양', '둥근기둥 모양', '공 모양'];
export const kindOf = (k) => (k === 3 ? 1 : k);
export const solidAt = (k, x, y, w, h) => {
    if (k === 0) return boxSolid(x, y, w, h);
    if (k === 1) return can(x + w * 0.1, y, w * 0.8, h);
    if (k === 3) return lyingCan(x, y + h * 0.1, w, h * 0.85);
    const r = Math.min(w, h) / 2;
    return ball(x + w / 2, y + h - r, r);
};
// [kind, x, y, w, h] inside 110 x 110
export const VARIANTS = [
    [[0, 18, 20, 74, 74], [0, 5, 48, 100, 42], [0, 32, 6, 48, 98], [0, 34, 40, 46, 46]],
    [[1, 18, 14, 74, 84], [3, 8, 32, 94, 50], [1, 4, 52, 102, 42], [1, 34, 6, 42, 98]],
    [[2, 10, 10, 90, 90], [2, 32, 44, 46, 46], [2, 20, 26, 68, 68]],
];
export const variantAt = ([k, x, y, w, h], dx = 0, dy = 0) => solidAt(k, x + dx, y + dy, w, h);
// Emoji of things that clearly have one of the shapes
export const THINGS = [
    [['📦', '택배 상자'], ['🎁', '선물 상자'], ['🧊', '네모난 얼음']],
    [['🥫', '통조림'], ['🥁', '북'], ['🔋', '건전지'], ['🛢️', '기름통']],
    [['⚽', '축구공'], ['🏀', '농구공'], ['🏐', '배구공'], ['⚾', '야구공']],
];
export const emojiCard = (label, icon) => card(label, 110, 90, [text(55, 45, icon, { size: 58 })]);

// --- Things to compare
// A pencil lying down, its end at x
export const pencil = (x, y, w, fill = 'a') => [rect(x, y, 12, 20, 'c'), rect(x + 12, y, w - 30, 20, fill), poly([[x + w - 18, y], [x + w, y + 10], [x + w - 18, y + 20]], 'white'), poly([[x + w - 6, y + 6.7], [x + w, y + 10], [x + w - 6, y + 13.3]], 'dark')];
// A glass standing on y, water: how high
export const cup = (cx, y, w, h, water = 0) => [...(water ? [rect(cx - w / 2, y - water, w, water, 'soft', 'thin')] : []), path([[cx - w / 2, y - h], [cx - w / 2, y], [cx + w / 2, y], [cx + w / 2, y - h]], 'bold')];

// --- Up to 50
// n things in rows of ten. tied: how many rows have a band.
export const tenRows = (n, icon, { tied = 0 } = {}) => pic(330, Math.ceil(n / 10) * 34 + 8, [
    ...range(tied).map((i) => rect(5, 5 + i * 34, 320, 32, 'soft')),
    ...range(n).map((i) => text(25 + (i % 10) * 31, 21 + Math.floor(i / 10) * 34, icon, { size: 23 })),
]);
// Exactly these parts must be painted
export const exactly = (list) => ({ input: 'parts', places: 'exact', a: list });
