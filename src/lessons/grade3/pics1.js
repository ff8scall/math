// Pictures for the first semester of grade 3
import { curve, frac, line, numberLine, pic, poly, range, rect, ruler, strip, text } from '../kit.js';

// Answers in "why" that are the right answer, or already explained, are left out
export const whyOf = (answer, list, rest) => {
    const why = { _: rest };
    list.forEach(([value, said]) => {
        const key = String(value);
        if (key !== String(answer) && !key.startsWith('-') && !(key in why)) why[key] = said;
    });
    return why;
};
// Wrong choices that are really wrong and all different, with what to say about each
export const wrongChoices = (r, right, list, count = 3) => {
    const wrong = [];
    list.forEach(([value, said]) => { if (value !== right && wrong.length < count && wrong.every(([other]) => other !== value)) wrong.push([value, said]); });
    return { choices: r.shuffle([right, ...wrong.map(([value]) => value)]), a: right, why: Object.fromEntries(wrong) };
};

// --- Base ten blocks on a mat with a place for hundreds, tens and ones
const U = 4.2;
const FLAT = U * 10;
const PLACES = [[0, 108, '백'], [108, 92, '십'], [200, 62, '일']];
export const MAT = 262;
const crossed = (x, y, w, h) => [rect(x, y, w, h, 'none', 'thin'), line(x, y + h, x + w, y, 'line')];
const ring = (x, y, w, h) => rect(x - 3, y - 3, w + 6, h + 6, 'none', 'help');
const hundredsAt = (x, y, n, gone, ringed) => {
    const off = n > 1 ? Math.min(8, (98 - FLAT) / (n - 1)) : 0;
    return [
        range(n).map((i) => {
            const left = x + i * off;
            if (i >= n - gone) return crossed(left, y, FLAT, FLAT);
            // Only the one in front shows its squares, so the edges behind it can be counted
            return [rect(left, y, FLAT, FLAT, 'white'), i < n - gone - 1 ? [] : range(4, 1).map((k) => [line(left + k * U * 2, y, left + k * U * 2, y + FLAT, 'thin'), line(left, y + k * U * 2, left + FLAT, y + k * U * 2, 'thin')])];
        }),
        ringed ? ring(ringed === 1 ? x + (n - 1) * off : x, y, ringed === 1 ? FLAT : FLAT + (ringed - 1) * off, FLAT) : [],
    ];
};
const tensAt = (x, y, n, gone, ringed) => [
    range(n).map((i) => {
        const [left, top] = [x + (i % 10) * 8, y + Math.floor(i / 10) * 48];
        return i >= n - gone ? crossed(left, top, U + 1, FLAT) : [rect(left, top, U + 1, FLAT, 'soft'), range(4, 1).map((k) => line(left, top + k * U * 2, left + U + 1, top + k * U * 2, 'thin'))];
    }),
    ringed ? ring(x, y, ringed * 8 - 3, FLAT) : [],
];
const onesAt = (x, y, n, gone, ringed) => [
    range(n).map((i) => {
        const [left, top] = [x + (i % 5) * 10, y + Math.floor(i / 5) * 11 + (ringed === 10 && i > 9 ? 5 : 0)];
        return i >= n - gone ? crossed(left, top, 7, 7) : rect(left, top, 7, 7, 'a');
    }),
    ringed ? ring(x, y, Math.min(5, ringed) * 10 - 3, Math.ceil(ringed / 5) * 11 - 4) : [],
];
const DRAW = [hundredsAt, tensAt, onesAt];
// row: { n: [hundreds, tens, ones], gone, ring } with the same three places
const rowHeight = ({ n: [, tens, ones] }) => Math.max(FLAT, Math.ceil(tens / 10) * 48 - 6, Math.ceil(ones / 5) * 11 + 5) + 12;
export const mat = (x, y, rows, { active } = {}) => {
    const heights = rows.map(rowHeight);
    const h = 20 + heights.reduce((a, b) => a + b, 0);
    let top = y + 20;
    return {
        h,
        items: [
            PLACES.map(([left, w, name], p) => [rect(x + left, y, w, h, 'white', 'thin'), rect(x + left, y, w, 20, active === p ? 'a' : 'soft', 'thin'), text(x + left + w / 2, y + 11, name, { size: 13, bold: active === p })]),
            rows.map((row, i) => {
                const items = PLACES.map(([left], p) => DRAW[p](x + left + 6, top + 6, row.n[p], row.gone?.[p] ?? 0, row.ring?.[p] ?? 0));
                const rule = i ? line(x, top, x + MAT, top, 'thin') : [];
                top += heights[i];
                return [rule, items];
            }),
        ],
    };
};
export const matPic = (rows, opts) => { const { items, h } = mat(4, 2, rows, opts); return pic(MAT + 8, h + 5, items); };

export const digitsOf = (n) => String(n).padStart(3, '0').split('').map(Number);

// A sum in columns. done: digits of the answer already written, from the right.
// marks: { place from the right: small number above }. struck: places crossed out.
export const colSum = (x, y, { a, b, op, result, done = 0, marks = {}, struck = [], active, cell = 20 }) => {
    const long = Math.max(...[a, b, result].map((n) => String(n).length));
    const at = (p) => x + (long - p) * cell + cell / 2;
    const row = (n, top) => [...String(n)].reverse().map((digit, p) => text(at(p), top, digit, { size: 19 }));
    return {
        w: (long + 1) * cell, h: 102,
        items: [
            active === undefined ? [] : rect(at(active) - cell / 2, y + 16, cell, 86, 'soft', 'none'),
            row(a, y + 30), row(b, y + 56), text(x + cell / 2, y + 56, op, { size: 19 }),
            line(x, y + 71, x + (long + 1) * cell, y + 71),
            [...String(result)].reverse().map((digit, p) => (p < done ? text(at(p), y + 88, digit, { size: 19, bold: true }) : rect(at(p) - 7, y + 78, 14, 19, 'white', 'thin'))),
            struck.map((p) => line(at(p) - 7, y + 37, at(p) + 7, y + 23, 'line')),
            Object.entries(marks).map(([p, mark]) => text(at(Number(p)), y + 9, mark, { size: 13, bold: true, tone: 'help' })),
        ],
    };
};
const withSum = (rows, sumOpts, active) => {
    const built = mat(2, 2, rows, { active });
    const h = Math.max(built.h, 104);
    const side = colSum(MAT + 10, 2 + Math.max(0, (h - 104) / 2), { ...sumOpts, active: active === undefined ? undefined : 2 - active });
    return pic(MAT + side.w + 14, h + 5, [built.items, side.items]);
};

// Adding, place by place. at: the place worked on, 0 = ones. isTraded: ten of them have become one of the next.
export const addPic = (a, b, { at, isTraded = false } = {}) => {
    const [A, B] = [digitsOf(a).reverse(), digitsOf(b).reverse()];
    const sumOpts = { a, b, op: '+', result: a + b };
    if (at === undefined) return withSum([{ n: digitsOf(a) }, { n: digitsOf(b) }], sumOpts);
    const carry = [0, 0, 0, 0];
    range(3).forEach((p) => { carry[p + 1] = A[p] + B[p] + carry[p] > 9 ? 1 : 0; });
    const totals = range(3).map((p) => A[p] + B[p] + (p <= at || (isTraded && p === at + 1) ? carry[p] : 0));
    const n = totals.map((total, p) => (p < at || (p === at && isTraded && p < 2) ? total % 10 : total));
    const rings = range(3).map((p) => (p === at && total10(totals[p]) && (!isTraded || p === 2) ? 10 : isTraded && p === at + 1 && carry[p] ? 1 : 0));
    const marks = Object.fromEntries(range(3).filter((p) => carry[p] && (p <= at || (isTraded && p === at + 1))).map((p) => [p, '1']));
    const isAll = at === 2 && isTraded;
    return withSum([{ n: [...n].reverse(), ring: rings.reverse() }], { ...sumOpts, done: isAll ? 4 : at + (isTraded ? 1 : 0), marks }, 2 - at);
};
const total10 = (n) => n > 9;

// Everything that happens while taking b from a: trades { from, to } and takes { take }, places from the right
export const subEvents = (a, b) => {
    const [now, B] = [digitsOf(a).reverse(), digitsOf(b).reverse()];
    const events = [];
    const trade = (from) => { now[from] -= 1; now[from - 1] += 10; events.push({ from, to: from - 1, now: [...now] }); };
    range(3).forEach((p) => {
        if (now[p] < B[p]) { if (now[p + 1] === 0) trade(p + 2); trade(p + 1); }
        events.push({ take: p, now: [...now] });
    });
    return events;
};
// The picture after the first k events
export const subPic = (a, b, k = 0, active) => {
    const [A, B] = [digitsOf(a).reverse(), digitsOf(b).reverse()];
    const events = subEvents(a, b).slice(0, k);
    const now = events.at(-1)?.now ?? A;
    const taken = events.filter(({ take }) => take !== undefined).map(({ take }) => take);
    const last = events.at(-1);
    const changed = range(3).filter((p) => now[p] !== A[p]);
    return withSum([{ n: [...now].reverse(), gone: range(3).map((p) => (taken.includes(p) ? B[p] : 0)).reverse(), ring: range(3).map((p) => (last?.to === p ? 10 : 0)).reverse() }], {
        a, b, op: '-', result: a - b, done: taken.length, struck: changed, marks: Object.fromEntries(changed.map((p) => [p, now[p]])),
    }, active === undefined ? undefined : 2 - active);
};

// b rows of the number a, as rods of ten and single squares
export const rowsPic = (a, b, { names = true, shown = b, extra = [], extraH = 0 } = {}) => {
    const [tens, ones] = [Math.floor(a / 10), a % 10];
    const left = names ? 26 : 6;
    const gap = b > 6 ? 2.5 : 4;
    const u = Math.min(12, 118 / b - gap, (330 - left - tens * 3 - 10) / Math.max(a, 16));
    const step = u + gap;
    const top = names ? 22 : 5;
    const onesX = left + tens * (u * 10 + 3) + (tens ? 6 : 0);
    const w = 340;
    const h = top + b * step + 4;
    return pic(w, h + extraH, [
        range(shown).map((r) => [
            range(tens).map((t) => [rect(left + t * (u * 10 + 3), top + r * step, u * 10, u, 'soft', u < 8 ? 'thin' : 'line'), range(9, 1).map((k) => line(left + t * (u * 10 + 3) + k * u, top + r * step, left + t * (u * 10 + 3) + k * u, top + r * step + u, 'thin'))]),
            range(ones).map((o) => rect(onesX + o * u, top + r * step, u, u, 'a', 'thin')),
        ]),
        names ? [tens ? text(left + (tens * (u * 10 + 3)) / 2, 11, tens * 10, { size: 14 }) : [], ones ? text(onesX + (ones * u) / 2, 11, ones, { size: 14 }) : [], text(12, top + (b * step) / 2, b, { size: 14 })] : [],
        extra.map((make) => make(h)),
    ]);
};
// The two parts of a product under each other and their sum. shown: how many of the three lines are written.
export const partsColumn = (x, y, a, b, shown = 0) => {
    const rows = [a, b, (a % 10) * b, Math.floor(a / 10) * 10 * b, a * b].map(String);
    const long = Math.max(rows[4].length, 2);
    const at = (p) => x + (long - p) * 20 + 10;
    return {
        w: (long + 1) * 20, h: 118,
        items: [
            text(x + 10, y + 34, '×', { size: 19 }), line(x, y + 47, x + (long + 1) * 20, y + 47), line(x, y + 95, x + (long + 1) * 20, y + 95),
            rows.map((row, r) => [...row].reverse().map((digit, p) => {
                const top = y + [11, 34, 60, 82, 108][r];
                return r < 2 || r - 2 < shown ? text(at(p), top, digit, { size: 18, bold: r === 4 }) : rect(at(p) - 6, top - 8, 12, 16, 'white', 'thin');
            })),
            text(x + (long + 1) * 20 + 8, y + 60, `${a % 10} × ${b}`, { size: 13, anchor: 'start' }), text(x + (long + 1) * 20 + 8, y + 82, `${Math.floor(a / 10) * 10} × ${b}`, { size: 13, anchor: 'start' }),
        ],
    };
};
export const partsPic = (a, b, shown) => rowsPic(a, b, { extraH: 124, extra: [(h) => partsColumn(110, h + 2, a, b, shown).items] });
export const shortPic = (a, b, done, marks = {}) => rowsPic(a, b, { extraH: 108, extra: [(h) => colSum(120, h, { a, b, op: '×', result: a * b, done, marks }).items] });

// Two bars to compare: [[amount, name, label], ...]. gap: label of the part one is longer.
export const twoBars = ([[n1, name1, label1], [n2, name2, label2]], gap) => {
    const k = 250 / Math.max(n1, n2);
    const [low, high] = [Math.min(n1, n2) * k, 250];
    const y = n1 > n2 ? 46 : 4;
    return pic(330, 90, [
        text(34, 21, name1, { size: 14 }), text(34, 63, name2, { size: 14 }),
        rect(68, 4, n1 * k, 34, 'soft'), rect(68, 46, n2 * k, 34, 'a'), text(68 + (n1 * k) / 2, 22, label1, { size: 15 }), text(68 + (n2 * k) / 2, 64, label2, { size: 15 }),
        gap ? [rect(68 + low, y, high - low, 34, 'none', 'dash'), text(68 + (low + high) / 2, y + 18, gap, { size: 15, bold: true })] : [],
    ]);
};

// --- Lines with marks
// marks: [value, name, isBelow]
export const markedLine = (from, to, ticks, marks, { w = 290 } = {}) => {
    const l = numberLine(24, 46, w, from, to, ticks, 13);
    return pic(w + 50, 76, [l.items, marks.map(([value, name]) => [line(l.at(value), 24, l.at(value), 40, 'bold'), poly([[l.at(value) - 5, 34], [l.at(value) + 5, 34], [l.at(value), 42]], 'dark'), text(l.at(value), 13, name, { size: 14, bold: true })])]);
};

// A bar of so many millimetres on a ruler
export const barOnRuler = (mm, { from = 0, fill = 'b', cm = 7, unit = 44, isMarked = false } = {}) => pic(cm * unit + 24, 80, [
    rect(12 + (from * unit) / 10, 6, (mm * unit) / 10, 20, fill), line(12 + ((from + mm) * unit) / 10, 6, 12 + ((from + mm) * unit) / 10, 40, 'dash'),
    ruler(12, 40, cm, { unit, hasMm: true }),
    isMarked ? line(12 + (Math.floor(mm / 10) * unit), 30, 12 + (mm * unit) / 10, 30, 'help') : [],
]);

// Hops of time on a line: stops = [[place 0..1, name above, name below]], hops = [[from, to, name]]
export const timeLine = (stops, hops) => {
    const at = (v) => 34 + v * 280;
    return pic(348, 92, [
        line(20, 60, 330, 60, 'bold'),
        stops.map(([v, name]) => [line(at(v), 53, at(v), 67), text(at(v), 80, name, { size: 13 })]),
        hops.map(([a, b, name]) => [curve(`M${at(a)},54 Q${(at(a) + at(b)) / 2},18 ${at(b)},54`, 'none', 'line'), text((at(a) + at(b)) / 2, 18, name, { size: 13 })]),
    ]);
};

// Bars cut into equal pieces under each other: [[name, pieces, filled]]
export const strips = (rows, { x = 46, w = 280, fill } = {}) => pic(x + w + 10, rows.length * 44 + 4, rows.flatMap(([name, n, filled], i) => [
    ...(name ? frac(22, 24 + i * 44, name, { size: 14 }) : []), ...strip(x, 8 + i * 44, w, 30, n, { filled, fill }),
]));
