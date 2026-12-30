// Pictures and small helpers for the second semester of grade 6
import { arrow, circle, curve, frac, line, pic, range, rect, show, text } from '../kit.js';

// 'n/d' as written and in lowest terms, both with the same thing to say
export const fracKeys = ([n, d], said) => ({ [`${n}/${d}`]: said, [show([n, d])]: said });
export const raw = ([n, d]) => (d === 1 ? String(n) : `${n}/${d}`);
export const flip = ([n, d]) => (n === 1 ? String(d) : `${d}/${n}`);

// One line of words in which 3/4 is drawn as a fraction, with (x, y) in the middle
export const phrase = (x, y, words, { size = 14, bold = false, tone } = {}) => {
    const parts = String(words).split(/((?:\d+ )?\d+\/\d+)/).filter((part) => part !== '');
    const isFrac = (part) => /^(?:\d+ )?\d+\/\d+$/.test(part);
    const widthOf = (part) => {
        if (isFrac(part)) {
            const [, whole = '', top, bottom] = part.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);
            return Math.max(top.length, bottom.length) * size * 0.6 + 9 + whole.length * size * 0.7;
        }
        return [...part].reduce((sum, char) => sum + (/[가-힣]/.test(char) ? 0.92 : char === ' ' ? 0.3 : /[.,:']/.test(char) ? 0.3 : 0.6), 0) * size;
    };
    let left = x - parts.reduce((sum, part) => sum + widthOf(part), 0) / 2;
    return parts.flatMap((part) => {
        const middle = left + widthOf(part) / 2;
        left += widthOf(part);
        return isFrac(part) ? frac(middle, y, part, { size }) : [text(middle, y, part, { size, bold, tone })];
    });
};

// A flat bracket from x1 to x2. dir: 1 opens downwards (it stands above), -1 upwards.
export const span = (x1, x2, y, dir = 1, style = 'line') => [line(x1 + 1, y, x2 - 1, y, style), line(x1 + 1, y, x1 + 1, y + 6 * dir), line(x2 - 1, y, x2 - 1, y + 6 * dir)];

// A bar of n cells, each 1/d. Groups of `each` cells are cut off one after another.
// total: written above. rest: written below the cells that are left over. word: 1번, 2번
export const cutBar = ({ n, d, each = 1, made = 0, total, rest, word = '번', w = 300 }) => {
    const cells = Math.max(n, d);
    const c = w / cells;
    const [x, y, h] = [20, total ? 64 : 24, 36];
    const groups = range(made).map((g) => [x + g * each * c, x + (g + 1) * each * c]);
    const wide = each * c;
    return pic(340, y + h + (made || rest ? 34 : 10), [
        ...(total ? [span(x, x + n * c, 38), phrase(x + (n * c) / 2, 19, total)] : []),
        range(n).map((i) => rect(x + i * c, y, c, h, i < made * each ? (Math.floor(i / each) % 2 ? 'b' : 'a') : 'soft', c < 9 ? 'thin' : 'line')),
        ...(n < d ? [rect(x + n * c, y, (d - n) * c, h, 'none', 'dash')] : []),
        range(Math.floor(cells / d), 1).flatMap((k) => [line(x + k * d * c, y - 5, x + k * d * c, y + h, 'bold'), text(x + k * d * c - (k * d === cells ? 4 : 0), y - 11, k, { size: 12, bold: true })]),
        groups.flatMap(([a, b], g) => [span(a, b, y + h + 10, -1), text((a + b) / 2, y + h + 23, wide > 34 ? `${g + 1}${word}` : g + 1, { size: 12 })]),
        ...(rest ? [phrase(x + ((made * each + n) / 2) * c, y + h + 19, rest, { size: 12 })] : []),
    ]);
};

// Fractions as bars under each other: rows = [[n, d, label]]. Every bar starts at the same place.
export const compareBars = (rows, { fills = ['soft', 'a', 'b'], w = 250 } = {}) => {
    const longest = Math.max(...rows.map(([n, d]) => Math.max(1, Math.ceil(n / d))));
    const one = w / longest;
    return pic(330, rows.length * 48 + 22, [
        range(longest, 1).flatMap((k) => [text(62 + k * one - (k === longest ? 4 : 0), 9, k, { size: 12, bold: true }), line(62 + k * one, 16, 62 + k * one, rows.length * 48 + 12, 'thin')]),
        ...rows.flatMap(([n, d, label], r) => [
            phrase(28, 38 + r * 48, label ?? `${n}/${d}`),
            range(Math.max(d * longest, n)).map((i) => rect(62 + (i * one) / d, 20 + r * 48, one / d, 34, i < n ? fills[r % fills.length] : 'white', one / d < 9 ? 'thin' : 'line')),
        ]),
    ]);
};

// One whole cut into d cells, m of them known: the way from a part to 1.
// top: the known amount. cell: what one cell holds. shown: how many cells carry it. all: written under the whole.
export const rateBar = ({ m, d, top, cell, shown = 0, all, one = '1' }) => {
    const c = 300 / d;
    const [x, y, h] = [20, 56, 44];
    return pic(340, 144, [
        span(x, x + m * c, 40), phrase(x + (m * c) / 2, 19, top),
        range(d).map((i) => rect(x + i * c, y, c, h, i < m ? 'soft' : i < shown ? 'a' : 'white', i < m || i < shown ? 'line' : 'dash')),
        ...(cell ? range(shown).map((i) => phrase(x + (i + 0.5) * c, y + h / 2 + 1, cell, { size: c < 50 ? 12 : 14 })) : []),
        span(x, x + 300, 110, -1), phrase(170, 127, all ?? one, { size: 13 }),
    ]);
};

// Both numbers of a division made k times as large
export const scaleUp = ({ from: [a, b], to: [c, d], times, result }) => pic(330, 124, [
    text(80, 22, a, { size: 20 }), text(135, 22, '÷', { size: 20 }), text(190, 22, b, { size: 20 }), text(242, 22, '=', { size: 20 }), text(285, 22, result ?? '□', { size: 20 }),
    arrow(80, 38, 80, 86), arrow(190, 38, 190, 86), text(108, 62, `${times}배`, { size: 13 }), text(218, 62, `${times}배`, { size: 13 }),
    text(80, 104, c, { size: 20 }), text(135, 104, '÷', { size: 20 }), text(190, 104, d, { size: 20 }), text(242, 104, '=', { size: 20 }), text(285, 104, result ?? '□', { size: 20 }),
    line(285, 40, 285, 86, 'dash'), rect(262, 52, 46, 22, 'white', 'none'), text(285, 63, '같아요', { size: 13 }),
]);

// Long division by a whole number. top: '7.40'. digits: how many places after the point are worked out.
// restPoint: the last remainder keeps the point of the number on top.
export const longDivision = ({ by, top, digits, restPoint = false }) => {
    const [whole, tail = ''] = String(top).split('.');
    const all = [...whole, ...tail].map(Number);
    const last = whole.length + (digits ?? tail.length);
    const c = 24;
    const left = String(by).length * 14 + 26;
    const at = (i) => left + 12 + i * c;
    const items = [];
    let [cur, y, isStarted] = [0, 72, false];
    const put = (value, end, row) => [...String(value)].reverse().forEach((char, k) => items.push(text(at(end - k), row, char, { size: 18 })));
    range(last).forEach((i) => {
        cur = cur * 10 + all[i];
        const q = Math.floor(cur / by);
        if (!q && !isStarted && i < whole.length - 1) return;
        if (isStarted && q) { put(cur, i, y); y += 24; }
        isStarted = isStarted || q > 0;
        items.push(text(at(i), 16, q, { size: 18, bold: true }));
        if (!q) return;
        put(q * by, i, y);
        items.push(line(at(i) - (String(q * by).length - 0.5) * c, y + 13, at(i) + c / 2, y + 13));
        y += 27;
        cur -= q * by;
    });
    const w = Math.max(at(all.length - 1) + 24, 150);
    if (restPoint) {
        const rest = [cur, ...all.slice(last)].join('');
        put(rest, all.length - 1, y);
        items.push(circle(at(whole.length - 1) + c / 2, y + 7, 2.4, 'dark'));
        items.push(line(at(whole.length - 1) + c / 2, 52, at(whole.length - 1) + c / 2, y - 4, 'help'));
    } else put(cur, last - 1, y);
    const h = y + 14;
    return pic(w, h, [
        text(left / 2 - 4, 43, by, { size: 18 }), curve(`M${left - 8},56 Q${left - 1},43 ${left - 8},30`), line(left - 8, 30, w - 10, 30),
        all.map((digit, i) => text(at(i), 43, digit, { size: 18 })),
        ...(tail ? [circle(at(whole.length - 1) + c / 2, 50, 2.4, 'dark')] : []),
        ...(digits !== 0 && tail ? [circle(at(whole.length - 1) + c / 2, 23, 2.4, 'dark')] : []),
        items,
    ], { px: Math.min(Math.round(w * 1.15), Math.round((255 * w) / h)) });
};
