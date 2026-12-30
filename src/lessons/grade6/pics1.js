// Pictures and small helpers shared by the lessons of the first semester
import { cuboid, decimal, frac, line, path, poly, range, rect, reduce, scene, sector, show, text } from '../kit.js';

// A picture that is never taller than a phone can show
export const draw = (w, h, items, opts) => scene(w, h, items, { px: Math.round(Math.min(460, w * 1.25, (255 * w) / h)), ...opts });

export const NAMES = ['민지', '준호', '서아', '하준', '지우'];

// --- What to say to wrong answers. list: [[value, sentence]], the first one that fits wins.
// A value is a number, a text or a fraction [n, d]. Values equal to the answer are left out.
const amount = (text) => {
    const [, whole = 0, n, d] = String(text).match(/^(?:(\d+) )?(\d+)\/(\d+)$/) ?? [];
    return d ? Number(whole) + n / d : Number(text);
};
const forms = (value) => {
    if (!Array.isArray(value)) return [String(value)];
    const [n, d] = reduce(value);
    return [`${value[0]}/${value[1]}`, `${n}/${d}`, show(value)];
};
export const because = (answer, list, other) => {
    const right = amount(Array.isArray(answer) ? answer.join('/') : answer);
    const said = {};
    list.forEach(([value, sentence]) => forms(value).forEach((key) => {
        const number = amount(key);
        if (key in said || (Number.isFinite(number) && (number < 0 || Math.abs(number - right) < 1e-9))) return;
        said[key] = sentence;
    }));
    return { ...said, _: other };
};

// --- Sums with fractions: tokens are texts or [top, bottom]
const widthOf = (s, size) => [...String(s)].reduce((w, c) => w + (/[가-힣]/.test(c) ? 0.95 : /[ .:]/.test(c) ? 0.3 : 0.62) * size, 0);
export const formula = (rows, { size = 18, gap = 12, w: least = 300 } = {}) => {
    const lines = rows.map((tokens) => tokens.map((token) => ({ token, w: (Array.isArray(token) ? Math.max(widthOf(token[0], size), widthOf(token[1], size)) + 6 : widthOf(token, size)) + gap })));
    const w = Math.max(least, ...lines.map((tokens) => tokens.reduce((all, one) => all + one.w, 20)));
    const high = size * 2.9;
    return draw(w, rows.length * high + 4, lines.flatMap((tokens, r) => {
        let x = (w - tokens.reduce((all, one) => all + one.w, 0)) / 2;
        const y = high * (r + 0.5) + 2;
        return tokens.flatMap(({ token, w: wide }) => {
            const cx = x + wide / 2;
            x += wide;
            if (!Array.isArray(token)) return [text(cx, y, token, { size })];
            return [text(cx, y - size * 0.68, token[0], { size }), line(cx - (wide - gap) / 2, y, cx + (wide - gap) / 2, y), text(cx, y + size * 0.72, token[1], { size })];
        });
    }));
};

// --- Bars cut into equal pieces. bars: [pieces painted, ...]
export const fractionBars = (bars, n, { h = 30, gap = 10, label, fill = 'soft', w = 300 } = {}) => draw(w + 20, bars.length * (h + gap) + (label ? 34 : 8), [
    ...bars.flatMap((filled, i) => range(n).map((k) => rect(10 + (w / n) * k, 6 + i * (h + gap), w / n, h, k < filled ? fill : 'white'))),
    ...(label ? frac(w / 2 + 10, bars.length * (h + gap) + 14, label, { size: 13 }) : []),
]);
// n pieces of d painted and tied into k equal groups
export const groupedBar = (n, d, k, { who = (i) => i + 1 } = {}) => {
    const one = 300 / d;
    const each = n / k;
    return draw(320, 76, [
        ...range(d).map((i) => rect(10 + one * i, 8, one, 34, i < n ? (Math.floor(i / each) % 2 ? 'a' : 'soft') : 'white')),
        ...range(k).flatMap((i) => {
            const [from, to] = [10 + one * each * i + 3, 10 + one * each * (i + 1) - 3];
            return [path([[from, 46], [from, 52], [to, 52], [to, 46]], 'thin'), text((from + to) / 2, 64, who(i), { size: 12 })];
        }),
    ]);
};
// n/d of a paper, cut across into k rows. mark: paint one row, the share of one
export const cutPaper = (n, d, k, { cut = true, mark = false, help } = {}) => {
    const [cw, ch] = [280 / d, 120 / k];
    return draw(300, 136, [
        ...range(d).map((i) => rect(10 + i * cw, 8, cw, 120, i < n ? 'soft' : 'white')),
        ...(mark ? range(n).map((i) => rect(10 + i * cw, 8, cw, ch, 'a')) : []),
        ...(cut ? range(k - 1, 1).map((r) => line(10, 8 + r * ch, 290, 8 + r * ch, 'line')) : []),
    ], help ? { help: range(k - 1, 1).map((r) => line(10, 8 + r * ch, 290, 8 + r * ch, 'help')) } : {});
};

// --- Prisms, pyramids and their nets
export const SIDES = { 3: '삼각', 4: '사각', 5: '오각', 6: '육각', 7: '칠각', 8: '팔각', 9: '구각', 10: '십각' };
// The same view as solid() in draw.js, but the faces can be coloured and the corners are known.
// base, side: fills. dots: [low, high] shows the corners. edges: sets of edges drawn bold ('low', 'high', 'up')
export const standing = ({ shape = 'prism', n, top = 1 }, x, y, w, h, { base, side, dots = [], edges = [] } = {}) => {
    const [cx, rx, ry] = [x + w / 2, w / 2, Math.min(w * 0.18, h * 0.2)];
    const [low, high] = [y + h - ry, shape === 'prism' ? y + ry : y];
    const angles = range(n).map((i) => (Math.PI * 2 * i) / n + (n === 4 ? 0.5 : n % 2 ? Math.PI / 2 + 0.25 : 0.28));
    const floor = angles.map((a) => [cx + rx * Math.cos(a), low + ry * Math.sin(a)]);
    const lid = angles.map((a) => (shape === 'prism' ? [cx + rx * top * Math.cos(a), high + ry * top * Math.sin(a)] : [cx, y]));
    const next = (i) => (i + 1) % n;
    const isFront = range(n).map((i) => Math.sin((angles[i] * 2 + (Math.PI * 2) / n) / 2) > 0.001);
    const isSeen = (i) => isFront[i] || isFront[(i + n - 1) % n];
    const style = (seen, name) => (edges.includes(name) ? (seen ? 'bold' : 'help') : seen ? 'line' : 'dash');
    return {
        floor, lid, cx, low, high,
        items: [
            ...(base ? [poly(floor, base, 'none')] : []),
            ...(side ? range(n).filter((i) => isFront[i]).map((i) => poly([floor[i], floor[next(i)], lid[next(i)], lid[i]], side, 'none')) : []),
            ...(shape === 'prism' ? [poly(lid, base ?? 'none', 'none'), ...range(n).map((i) => line(...lid[i], ...lid[next(i)], style(true, 'high')))] : []),
            ...range(n).map((i) => line(...floor[i], ...floor[next(i)], style(isFront[i], 'low'))),
            ...range(n).map((i) => line(...floor[i], ...lid[i], style(isSeen(i), 'up'))),
            ...(dots.includes('low') ? floor.map(([a, b]) => ({ t: 'ellipse', x: a, y: b, rx: 4.5, ry: 4.5, fill: 'mark', style: 'line' })) : []),
            ...(dots.includes('high') ? (shape === 'prism' ? lid : [lid[0]]).map(([a, b]) => ({ t: 'ellipse', x: a, y: b, rx: 4.5, ry: 4.5, fill: 'mark', style: 'line' })) : []),
        ],
    };
};
// A prism lying down: a base looks at us, the other one is behind, up to the right
export const lying = (n, cx, cy, r, { base, side, dx = 58, dy = -30 } = {}) => {
    const turn = n === 4 ? Math.PI / 4 : Math.PI / 2;
    const front = range(n).map((i) => [cx + r * Math.cos(turn + (Math.PI * 2 * i) / n + (n % 2 ? Math.PI : n === 6 ? Math.PI / 6 : 0)), cy + r * 0.92 * Math.sin(turn + (Math.PI * 2 * i) / n + (n % 2 ? Math.PI : n === 6 ? Math.PI / 6 : 0))]);
    const back = front.map(([a, b]) => [a + dx, b + dy]);
    const next = (i) => (i + 1) % n;
    const isSeen = range(n).map((i) => { const [p, q] = [front[i], front[next(i)]]; return (q[1] - p[1]) * dx - (q[0] - p[0]) * dy > 0.5; });
    return [
        ...(side ? range(n).filter((i) => isSeen[i]).map((i) => poly([front[i], front[next(i)], back[next(i)], back[i]], side, 'none')) : []),
        ...(base ? [poly(front, base, 'none')] : []),
        ...range(n).map((i) => line(...back[i], ...back[next(i)], isSeen[i] ? 'line' : 'dash')),
        ...range(n).map((i) => line(...front[i], ...back[i], isSeen[i] || isSeen[(i + n - 1) % n] ? 'line' : 'dash')),
        ...range(n).map((i) => line(...front[i], ...front[next(i)])),
    ];
};
// A regular shape on the left of the way from one point to the other
const regular = (x1, y1, x2, y2, n) => {
    const points = [[x1, y1], [x2, y2]];
    let angle = Math.atan2(y2 - y1, x2 - x1);
    const side = Math.hypot(x2 - x1, y2 - y1);
    while (points.length < n) { angle -= (2 * Math.PI) / n; const [x, y] = points.at(-1); points.push([x + side * Math.cos(angle), y + side * Math.sin(angle)]); }
    return points;
};
// The faces of a net: n rectangles in a row, and bases above (up) and below (down) the given rectangles
export const netFaces = (n, { x, y, s, h, up = [0], down = [0], count = n }) => [
    ...range(count).map((i) => [[x + i * s, y], [x + (i + 1) * s, y], [x + (i + 1) * s, y + h], [x + i * s, y + h]]),
    ...up.map((i) => regular(x + i * s, y, x + (i + 1) * s, y, n)),
    ...down.map((i) => regular(x + (i + 1) * s, y + h, x + i * s, y + h, n)),
];

// --- Long division. a: '7.5', places: decimals of the quotient. done: how many digits of the quotient stand there.
export const division = (a, k, places) => {
    const [whole, tail = ''] = String(a).split('.');
    const digits = [...whole, ...tail.padEnd(places, '0')].map(Number);
    const point = whole.length; // digits before the point
    const given = whole.length + tail.length;
    const steps = [];
    let left = 0;
    digits.forEach((digit, i) => {
        const now = left * 10 + digit;
        const q = Math.floor(now / k);
        left = now - q * k;
        if (steps.length || q > 0 || i >= point - 1) steps.push({ at: i, now, q, left, isAdded: i >= given });
    });
    return { digits, point, given, steps };
};
export const longPic = (a, k, places, { done = 99, ask = false } = {}) => {
    const { digits, point, given, steps } = division(a, k, places);
    const [cell, high, x0, y0] = [30, 27, 62, 14];
    const at = (i) => x0 + cell * (i + 0.5);
    const shown = steps.slice(0, done);
    const isOver = done >= steps.length;
    const last = shown.at(-1);
    // Zeros written behind the number stand there once they are brought down
    const upTo = Math.max(given, last ? Math.min(digits.length, last.at + (isOver ? 1 : 2)) : 0);
    const right = x0 + cell * digits.length + 4;
    const rows = [];
    const put = (value, end) => [...String(value)].map((c, i, all) => text(at(end - all.length + 1 + i), 0, c, { size: 19 }));
    shown.forEach((step, i) => {
        const isEnd = i === steps.length - 1;
        if (step.q > 0) {
            rows.push({ items: put(step.q * k, step.at), rule: [step.at - String(step.q * k).length + 1, step.at] });
            const down = steps[i + 1];
            rows.push({ items: isEnd ? put(step.left, step.at) : put(down.now, down.at) });
        } else if (!isEnd && rows.length) rows[rows.length - 1] = { items: put(steps[i + 1].now, steps[i + 1].at) };
    });
    // Room for the whole sum, so that the picture keeps its size from step to step
    const most = steps.filter(({ q }) => q > 0).length * 2;
    const top = y0 + high;
    const asked = ask && !isOver ? steps[done] : undefined;
    const dot = (y) => ({ t: 'ellipse', x: x0 + cell * point, y: y + 8, rx: 2.4, ry: 2.4, fill: 'dark', style: 'line' });
    return draw(right + 16, top + high * (done === 0 ? 1 : most + 1) + 8, [
        ...shown.map(({ at: i, q }) => text(at(i), y0, q, { size: 19, bold: true })),
        ...(asked ? [rect(at(asked.at) - 11, y0 - 12, 22, 23, 'a', 'thin')] : []),
        ...(places > 0 && shown.some(({ at: i }) => i >= point - 1) && (shown.length > 1 || shown.some(({ at: i }) => i >= point)) ? [dot(y0)] : []),
        text(x0 - 26, top + high / 2 - 2, k, { size: 19 }),
        path([[x0 - 10, top + high - 2], [x0 - 5, top + high / 2], [x0 - 8, top - 1], [right, top - 1]]),
        ...digits.slice(0, upTo).map((d, i) => text(at(i), top + high / 2, d, { size: 19, tone: i >= given ? 'help' : undefined })),
        ...(upTo > point ? [dot(top + high / 2)] : []),
        ...rows.flatMap(({ items, rule }, r) => {
            const y = top + high * (r + 1.5) + 1;
            return [...items.map((one) => ({ ...one, y })), ...(rule ? [line(x0 + cell * rule[0], y + high / 2 - 1, x0 + cell * (rule[1] + 1), y + high / 2 - 1)] : [])];
        }),
    ]);
};
// Small questions for every digit of the quotient
export const digitSteps = (a, k, places) => {
    const { steps, point } = division(a, k, places);
    return steps.map(({ now, q, at, isAdded }, i) => {
        const place = ['자연수 부분', '소수 첫째 자리', '소수 둘째 자리', '소수 셋째 자리'][at < point ? 0 : at - point + 1];
        const isLast = i === steps.length - 1;
        const written = decimal(Number(steps.slice(0, i + 1).map((one) => one.q).join('')), Math.max(0, at - point + 1));
        return {
            q: `${isAdded ? '0을 내렸어요. ' : ''}${now}에 ${k}이 몇 번 들어갈까요? 색칠한 자리에 쓸 수를 구하세요.`,
            a: q, pic: longPic(a, k, places, { done: i, ask: true }),
            why: because(q, [
                [q + 1, `${k} × ${q + 1} = ${k * (q + 1)}은 ${now}보다 커요. 하나 줄여 보세요.`],
                ...(q > 1 ? [[q - 1, `${k} × ${q - 1} = ${k * (q - 1)}이에요. 한 번 더 들어갈 수 있는지 보세요.`]] : []),
            ], q === 0 ? `${now}은 ${k}보다 작아요. 한 번도 들어가지 않으면 어떤 수를 쓸까요?` : `${k}단에서 ${now}과 같거나 바로 앞에 있는 수를 찾아보세요.`),
            exp: `${q === 0 ? `한 번도 안 들어가니까 ${place}에 0을 써요.` : `${place}에 ${q}을 써요.`}${isLast ? ` 몫은 ${written}이에요.` : ''}`,
        };
    });
};

// --- Hundred squares and strips of 100%
export const hundred = (n, fill = 'soft') => draw(216, 216, range(100).map((i) => rect(8 + (i % 10) * 20, 8 + Math.floor(i / 10) * 20, 20, 20, i < n ? fill : 'white', 'thin')), { px: 230 });
// A bar from 0% to 100% cut into ten; the first `part` percent are painted. over, under: [percent, text]
export const percentBar = (part, { cells = 10, over = [], under = [], fill = 'soft', inside } = {}) => {
    const at = (p) => 20 + 2.9 * p;
    return draw(330, 88, [
        rect(20, 28, 290, 32, 'white'), ...(part ? [rect(20, 28, 2.9 * part, 32, fill)] : []),
        ...range(cells - 1, 1).map((i) => line(at((100 * i) / cells), 28, at((100 * i) / cells), 60, 'thin')),
        ...[[0, '0%'], [100, '100%'], ...over].map(([p, s]) => text(at(p), 15, s, { size: 13 })),
        ...under.map(([p, s, bold]) => text(at(p), 74, s, { size: 13, bold })),
        ...(inside ? [rect(at(part / 2) - widthOf(inside, 14) / 2 - 3, 31, widthOf(inside, 14) + 6, 26, fill, 'none'), text(at(part / 2), 45, inside, { size: 14, bold: true })] : []),
    ]);
};

// --- Strip graphs and circle graphs
const GRAPH = ['soft', 'a', 'b', 'white', 'c'];
// labels(name, percent, i): what stands inside
export const stripItems = (names, parts, { y = 30, h = 44, isTicked = true, labels = (name, p) => [name, `${p}%`] } = {}) => {
    let at = 0;
    return [
        ...(isTicked ? range(11).flatMap((i) => [line(20 + i * 30, y - 7, 20 + i * 30, y), ...(i % 2 === 0 ? [text(20 + i * 30, y - 16, i === 10 ? '100(%)' : i * 10, { size: 12 })] : [])]) : []),
        ...names.flatMap((name, i) => {
            const [x, w] = [20 + at * 3, parts[i] * 3];
            at += parts[i];
            const lines = labels(name, parts[i], i).filter(Boolean);
            return [rect(x, y, w, h, GRAPH[i]), ...lines.map((s, k) => text(x + w / 2, y + h / 2 + (k - (lines.length - 1) / 2) * 16, s, { size: 12 }))];
        }),
    ];
};
export const stripPic = (names, parts, opts = {}) => draw(346, (opts.y ?? 30) + (opts.h ?? 44) + 8, stripItems(names, parts, opts), { px: 440 });
export const pieItems = (names, parts, cx, cy, r, { isTicked = true, labels = (name, p) => [name, `${p}%`] } = {}) => {
    let at = 0;
    const spot = (p, k) => [cx + r * k * Math.sin((p * Math.PI) / 50), cy - r * k * Math.cos((p * Math.PI) / 50)];
    return [
        ...names.flatMap((name, i) => {
            const [from, to] = [at, at + parts[i]];
            at = to;
            const lines = labels(name, parts[i], i).filter(Boolean);
            const [x, y] = spot((from + to) / 2, 0.62);
            return [sector(cx, cy, r, from * 3.6, to * 3.6, GRAPH[i]), ...lines.map((s, k) => text(x, y + (k - (lines.length - 1) / 2) * 15, s, { size: 12 }))];
        }),
        ...(isTicked ? [...range(20).map((i) => line(...spot(i * 5, i % 5 ? 0.95 : 0.9), ...spot(i * 5, 1.05))), ...[0, 25, 50, 75].map((p) => text(...spot(p, 1.17), p, { size: 12 }))] : []),
    ];
};
export const piePic = (names, parts, opts) => draw(250, 236, pieItems(names, parts, 125, 118, 92, opts), { px: 265 });

// --- Boxes
// labels: [across, deep, high]. s: size of 1. unit: draws the cubes of 1cm
export const boxPic = (w, d, h, { labels, s, unit = false, fill } = {}) => {
    const size = s ?? Math.min(26, 190 / (w + d * 0.5), 150 / (h + d * 0.4));
    const [W, D, H] = [w * size, d * size, h * size];
    const y = 12 + D * 0.4 + H;
    const x = 14;
    return draw(W + D * 0.5 + (labels ? 84 : 28), y + (labels ? 28 : 12), [
        ...cuboid(x, y, W, H, D, { hidden: !unit, unit: unit ? size : 0, fill: fill ?? 'white' }),
        ...(labels ? [text(x + W / 2, y + 15, labels[0], { size: 14 }), text(x + W + D * 0.27 + 7, y - D * 0.2 + 9, labels[1], { size: 14, anchor: 'start' }), text(x + W + D * 0.5 + 7, 12 + H / 2, labels[2], { size: 14, anchor: 'start' })] : []),
    ]);
};
// Two boxes side by side with a name under each: [w, d, h, name]
export const twoBoxes = (list, { s = 20, unit = true, gap = 34 } = {}) => {
    const tops = list.map(([, d, h]) => h * s + d * s * 0.4);
    const floor = Math.max(...tops) + 10;
    let x = 14;
    const items = list.flatMap(([w, d, h, name]) => {
        const [W, D, H] = [w * s, d * s, h * s];
        const drawn = [...cuboid(x, floor, W, H, D, { hidden: !unit, unit: unit ? s : 0 }), ...(name ? [text(x + W / 2, floor + 15, name, { size: 14, bold: true })] : [])];
        x += W + D * 0.5 + gap;
        return drawn;
    });
    return draw(Math.max(200, x - gap + 14), floor + 28, items);
};
// The net of a box: faces by name, with lengths. inside: { up, left, front, right, back, down } texts
export const boxNet = (w, d, h, { inside = {}, fills = {}, hasLengths = true, unit = 'cm' } = {}) => {
    const s = Math.min(22, 262 / (2 * w + 2 * d), 176 / (2 * d + h));
    const [W, D, H] = [w * s, d * s, h * s];
    const [x, y] = [10, 26 + D];
    const faces = { left: [x, y, D, H], front: [x + D, y, W, H], right: [x + D + W, y, D, H], back: [x + 2 * D + W, y, W, H], up: [x + D, y - D, W, D], down: [x + D, y + H, W, D] };
    const colour = { left: 'b', right: 'b', front: 'soft', back: 'soft', up: 'a', down: 'a' };
    return {
        w: 2 * W + 2 * D + 58, h: 2 * D + H + 36, faces,
        items: [
            ...Object.entries(faces).flatMap(([name, [a, b, c, e]]) => [rect(a, b, c, e, fills[name] ?? colour[name]), ...(inside[name] ? [text(a + c / 2, b + e / 2, inside[name], { size: 13 })] : [])]),
            ...(hasLengths ? [text(x + D + W / 2, 13, `${w}${unit}`, { size: 13 }), text(x + D + W + 6, y - D / 2, `${d}${unit}`, { size: 13, anchor: 'start' }), text(x + 2 * D + 2 * W + 6, y + H / 2, `${h}${unit}`, { size: 13, anchor: 'start' })] : []),
        ],
    };
};
export const netPic = (w, d, h, opts) => { const net = boxNet(w, d, h, opts); return draw(net.w, net.h, net.items); };
