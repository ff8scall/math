// Pictures and small helpers shared by the lessons of grade 5, semester 2
import { line, range, strip, text } from '../kit.js';

// Words for wrong answers: [answer, words] pairs, the first one of an answer wins and the right answer is left out
export const whys = (right, pairs, rest) => {
    const said = {};
    pairs.forEach(([key, words]) => { if (String(key) !== String(right) && !(String(key) in said)) said[key] = words; });
    return { ...said, _: rest };
};

// Bars of length 1, each cut into n pieces, with the first `count` pieces filled. fillOf(i) gives the colour of piece i.
export const unitBars = (x, y, w, h, bars, n, { count = 0, fillOf = () => 'soft', gap = 8, paint = false } = {}) => range(bars).flatMap((b) => {
    const top = y + b * (h + gap);
    const pieces = paint ? strip(x, top, w, h, n, { from: b * n }) : strip(x, top, w, h, n);
    return pieces.map((piece, i) => (b * n + i < count ? { ...piece, fill: fillOf(b * n + i) } : piece));
});

// A length above or below a picture, with small ends
export const measure = (x1, x2, y, label, { size = 14, side = -1 } = {}) => [
    line(x1, y, x2, y, 'thin'), line(x1, y - 4, x1, y + 4, 'thin'), line(x2, y - 4, x2, y + 4, 'thin'), text((x1 + x2) / 2, y + side * 12, label, { size }),
];
