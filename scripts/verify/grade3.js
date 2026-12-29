import { drawn, numbers, only, range, run, sum } from './lower.js';

const NAMES = ['가', '나', '다', '라', '마', '바', '사', '아', '자'];
const labels = (list, test) => NAMES.filter((_, i) => i < list.length && test(list[i], i));
const times = (a, b) => sum(range(b).map(() => a));
const perms = (list) => (list.length < 2 ? [list] : list.flatMap((v, i) => perms(list.filter((_, k) => k !== i)).map((rest) => [v, ...rest])));
const calc = (a, op, b) => (op === '+' ? a + b : op === '-' ? a - b : times(a, b));
const metric = { km: 1000, m: 1, cm: 0.01, mm: 0.001, L: 1000, mL: 1, kg: 1000, g: 1, t: 1000000 };
const measure = (s) => sum([...s.matchAll(/(\d+)(km|cm|mm|mL|kg|m|L|g|t)/g)].map(([, n, u]) => Number(n) * metric[u]));
const same = (a, b) => Math.abs(a - b) < 1e-9;
const value = (s) => { const decimal = s.match(/^0\.1이 (\d+)개/); if (decimal) return decimal[1] / 10; const [, w = 0, n, d] = s.match(/^(?:(\d+) )?(\d+)\/(\d+)$/) ?? []; return d ? Number(w) + n / d : Number(s); };
const sorted = (choices, q, of) => [...choices].sort((a, b) => (/^(곱이 )?(작은|짧은|적은|가벼운)/.test(q) ? of(a) - of(b) : of(b) - of(a)));
const seconds = (s) => { const at = (u) => Number(s.match(new RegExp(`(\\d+)${u}`))?.[1] ?? 0); return at('시간|시') || at('시') ? at('시') * 3600 + at('분') * 60 + at('초') : at('분') * 60 + at('초'); };
const clockSame = (a, b) => (a - b) % 43200 === 0;
const texts = (p) => p.figure.items.filter((i) => i.t === 'text').map((i) => i.s);
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const dot = (o, a, b) => (a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1]);
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const right = (p) => p.filter((o, i) => Math.abs(dot(o, p[(i + 1) % p.length], p[(i + p.length - 1) % p.length])) < 1e-6).length;
const isProper = (p) => { const turns = p.map((o, i) => Math.sign(cross(o, p[(i + 1) % p.length], p[(i + 2) % p.length]))); return turns.every((t) => t && t === turns[0]); };
const isShape = (name, p) => {
    if (!isProper(p)) return false;
    if (name === '직각삼각형') return p.length === 3 && right(p) === 1;
    const sides = p.map((a, i) => len(a, p[(i + 1) % p.length]));
    return p.length === 4 && right(p) === 4 && (name === '직사각형' || sides.every((s) => same(s, sides[0])));
};
const shoelace = (points) => Math.abs(sum(points.map(([x, y], i) => { const [a, b] = points[(i + 1) % points.length]; return x * b - a * y; }))) / 2;
// Area of a drawn piece: a rectangle, a polygon or a sector
const sizeOf = (i) => { if (i.t === 'rect') return i.w * i.h; if (i.t === 'poly') return shoelace(i.p); if (i.t === 'path') { const v = i.d.match(/-?\d+(\.\d+)?/g).map(Number); const [cx, cy, x1, y1, r] = v; const [x2, y2] = v.slice(-2); let a = Math.atan2(y2 - cy, x2 - cx) - Math.atan2(y1 - cy, x1 - cx); if (a < 0) a += 2 * Math.PI; return (r * r * a) / 2; } return NaN; };
const num = (d) => d.match(/-?\d+(\.\d+)?/g).map(Number);
const share = (total, n, d) => only(range(total + 1).filter((v) => v * d === total * n));

export const gradeThree = {
    'g3-block-sum': (p) => {
        const count = (items) => sum(items.filter((i) => i.t === 'rect').map((r) => (r.w > 40 ? 100 : r.h > 40 ? 10 : 1)));
        const all = count(p.figure.items);
        return p.given.op === '+' ? String(all) : only(range(1000).filter((v) => v + p.given.b === all));
    },
    'g3-column-gap': ({ given: g }) => {
        const digits = g.shown.map((r) => [...r]);
        const box = g.shown.some((r) => r.includes('□'));
        return only([...new Set(range(10).filter((d) => range(box ? 10 : 1).some((e) => { const rows = digits.map((r) => Number(r.map((c) => (c === '?' ? d : c === '□' ? e : c)).join(''))); return rows.every((v) => String(v).length === 3) && (g.isPlus ? rows[0] + rows[1] === rows[2] : rows[0] - rows[1] === rows[2]); })))]);
    },
    'g3-fix-sum': ({ given: g }) => (g.wrong === calc(g.a, g.op, g.b) ? 'the shown sum is right' : String(calc(g.a, g.op, g.b))),
    'g3-estimate': ({ level, choices, given: g }) => {
        if (level > 1) return choices.filter((c) => run(c) > g.goal);
        const near = (n) => range(11).map((k) => k * 100).sort((x, y) => Math.abs(x - n) - Math.abs(y - n))[0];
        return `${calc(near(g.a), g.isPlus ? '+' : '-', near(g.b))}쯤`;
    },
    'g3-roads': ({ level, given: g }) => (level === 2 ? String(g.p + g.q) : level === 3 ? only(range(1000).filter((v) => g.p + v === g.all)) : only(range(1000).filter((v) => g.ac + g.bd - v === g.ad))),
    'g3-rays': (p) => {
        // Does the line go past its two points?
        const kindOf = ({ items }) => { const l = items.find((i) => i.t === 'line'); if (!l) return null; const [a, b] = items.filter((i) => i.t === 'ellipse').map((i) => [i.x, i.y]); const [s, e] = [[l.x1, l.y1], [l.x2, l.y2]]; const past = [len(s, a), len(e, b)].map((d) => d > 5); return past[0] && past[1] ? '직선' : past[0] ? '반직선 ㄴㄱ' : past[1] ? '반직선 ㄱㄴ' : '선분'; };
        const name = p.level === 1 ? p.given.name : p.q.match(/^(선분|반직선 ㄱㄴ|반직선 ㄴㄱ|직선)/)[0];
        const found = p.choices.filter((c) => kindOf(c)?.startsWith(name)).map((c) => c.label);
        return p.level === 1 ? found : only(found);
    },
    'g3-right-angles': ({ choices }) => choices.filter(({ items: [u, v] }) => { const cos = dot([u.x1, u.y1], [u.x2, u.y2], [v.x2, v.y2]) / len([u.x1, u.y1], [u.x2, u.y2]) / len([v.x1, v.y1], [v.x2, v.y2]); return Math.abs(cos) < 0.01; }).map((c) => c.label),
    'g3-count-angles': (p) => String(sum(drawn(p, 'poly').map((i) => i.p.filter((o, k) => Math.abs(dot(o, i.p[(k + 1) % i.p.length], i.p[(k + i.p.length - 1) % i.p.length])) < 1).length))),
    'g3-named-shapes': ({ given: g }) => labels(g.shapes, (s) => isShape(g.name, s)),
    'g3-join-point': ({ given: g }) => only(['㉠', '㉡', '㉢', '㉣'].filter((_, i) => isShape(g.name, [...g.fixed, g.points[i]]))),
    'g3-count-rects': ({ given: g }) => { let n = 0; for (let a = 0; a < g.c; a++) for (let b = a + 1; b <= g.c; b++) for (let c = 0; c < g.r; c++) for (let d = c + 1; d <= g.r; d++) if (!g.isSquare || b - a === d - c) n += 1; return String(n); },
    'g3-share': ({ given: g }) => only(range(50).filter((v) => times(v, g.k) === g.total)),
    'g3-take-away': ({ given: g }) => { let [n, rest] = [0, g.total]; while (rest > 0) { rest -= g.b; n += 1; } return rest === 0 ? String(n) : 'does not divide'; },
    'g3-division-story': ({ level, given: g, choices }) => {
        if (level === 2) return only(labels(g.all, ([e, n, x]) => x === 0 && times(e, n) === g.total && (g.isGroup ? e : n) === g.each));
        const [each, n] = g.right;
        return only(choices.filter((c) => { const isGroup = c.includes('씩 담기'); const [, k] = numbers(c); return isGroup ? k === each : k === n; }));
    },
    'g3-inverse': ({ level, given: g, choices }) => {
        const holds = (s) => { const [l, r] = s.split(' = '); const [a, op, b] = l.split(' '); return op === '÷' ? Number(b) * Number(r) === Number(a) : calc(Number(a), { '×': '×', '+': '+', '-': '-' }[op], Number(b)) === Number(r); };
        if (level === 3) return only(range(100, 1).filter((v) => holds(g.equation.replace('□', v))));
        const all = g.a * g.b;
        return choices.filter((c) => holds(c) && /[×÷]/.test(c) && numbers(c).includes(all));
    },
    'g3-division-two-step': ({ level, given: g }) => {
        if (level === 3) return only(range(50).filter((v) => times(v, g.people) === times(g.each, g.packs)));
        let flags = 0;
        for (let m = 0; g.isRound ? m < g.total : m <= g.total; m += g.gap) flags += 1;
        return String(flags);
    },
    'g3-split-grid': (p) => String(drawn(p, 'rect').length),
    'g3-product-gap': ({ given: g }) => only(range(10).filter((d) => { const [a, b, c] = g.shown.map((r) => Number(r.replace('?', d))); return a > 9 && b > 0 && times(a, b) === c; })),
    'g3-fix-product': ({ given: g }) => (g.wrong === times(g.a, g.b) ? 'the shown product is right' : String(times(g.a, g.b))),
    'g3-product-order': ({ q, choices }) => sorted(choices, q, run),
    'g3-product-story': ({ level, given: g }) => (level === 4 ? String(g.len + times(g.len - g.over, g.n - 1)) : String(times(g.a, g.b) + g.extra)),
    'g3-ruler-mm': (p) => { const [bar] = drawn(p, 'rect'); const unit = drawn(p, 'text').filter((i) => /^\d+$/.test(i.s)); const at = (k) => unit.find((i) => i.s === String(k)).x; const mm = Math.round((bar.w / (at(1) - at(0))) * 10); return p.level > 1 ? String(mm) : only(p.choices.filter((c) => same(measure(c) * 1000, mm))); },
    'g3-map-roads': (p) => { const [ab, bc, ac] = texts(p).filter((s) => /\d/.test(s)).map(measure); return String([ab + bc, ab + bc - ac, ab + bc + ac][p.level - 2]); },
    'g3-length-order': ({ q, choices }) => sorted(choices, q, measure),
    'g3-read-seconds': (p) => {
        const face = p.figure.items.find((i) => i.t === 'ellipse' && i.rx > 50);
        const hands = p.figure.items.filter((i) => i.t === 'line' && len([i.x1, i.y1], [face.x, face.y]) < 20);
        const deg = (l) => (Math.atan2(l.x2 - face.x, face.y - l.y2) * 180 / Math.PI + 360) % 360;
        const s = Math.round(deg(hands.find((l) => l.style === 'thin')) / 6) % 60;
        if (p.level === 1) return String(s);
        const m = Math.round((deg(hands.find((l) => l.style === 'line')) - s / 10) / 6 + 60) % 60;
        const h = Math.round((deg(hands.find((l) => l.style === 'bold')) - m / 2) / 30 + 12) % 12 || 12;
        return only(p.choices.filter((c) => c === `${h}시 ${m}분 ${s}초`));
    },
    'g3-time-sum': ({ given: g, choices }) => only(choices.filter((c) => (g.level === 3 ? clockSame(seconds(c), g.a + g.b) : seconds(c) === (g.op === '+' ? g.a + g.b : g.a - g.b)))),
    'g3-time-strip': ({ level, given: g }) => (level === 4 ? only(range(60).filter((m) => m + g.move + g.early === g.start)) : g.d === null ? only(range(120).filter((v) => g.a + v === g.end)) : String((g.a + g.d) % 60)),
    'g3-equal-parts': ({ level, given: g, choices }) => choices.filter(({ items }) => { const sizes = items.filter((i) => i.t !== 'line' && i.t !== 'ellipse').map(sizeOf); return sizes.length === g.n && Math.max(...sizes) - Math.min(...sizes) < 20 && (level === 1 || items.filter((i) => i.fill === 'mark').length === 1); }).map((c) => c.label),
    'g3-paint-fraction': (p) => { const all = p.figure.items.filter((i) => i.part !== undefined).length; const n = only(range(all + 1).filter((k) => k * p.given.d === p.given.n * all)); return range(p.given.level === 3 ? all - n : Number(n)); },
    'g3-compare-fractions': ({ level, q, choices, given: g }) => (level === 4 ? String(range(30, 1).filter((d) => 1 / d < 1 / g.a && 1 / d > 1 / g.b).length) : sorted(choices, q, value)),
    'g3-read-decimal': ({ level, q, given: g }) => {
        if (level < 3) return (g.n * 0.1).toFixed(1);
        if (q.includes('mm')) return (measure(q.split('몇')[0].replace('는', '')) * 100).toFixed(1);
        const [first, second] = q.match(/\d+(\.\d+)?/g).map(Number);
        return (q.startsWith('0.1이') ? first * second : first + second).toFixed(1);
    },
    'g3-decimal-fraction': ({ level, q, choices, given: g }) => (level === 4 ? String(range(100).map((v) => v / 10).filter((v) => v > value(g.left) + 1e-9 && v < value(g.right) - 1e-9 && v % 1).length) : sorted(choices, q, value)),

    'g3-area-split': (p) => { const { a, b, hidden } = p.given; if (hidden < 0) return String(times(a, b)); const shown = drawn(p, 'rect').map((r) => texts(p) && p.figure.items.find((i) => i.t === 'text' && i.x > r.x && i.x < r.x + r.w && i.y > r.y && i.y < r.y + r.h).s); return String(times(a, b) - sum(shown.filter((s) => s !== '?').map(Number))); },
    'g3-wrong-row': ({ level, given: g, choices }) => { if (level === 3) return String(times(g.a, g.b)); const wrong = [g.first !== times(g.a, g.b % 10), g.second !== times(g.a, g.b - (g.b % 10)), g.total !== g.first + g.second]; return only(choices.filter((_, i) => wrong[i])); },
    'g3-three-by-one': (p) => (p.level === 3 ? String(times(p.given.a, p.given.b)) : String(sum(texts(p).map(Number)))),
    'g3-product-conditions': ({ level, given: g }) => (level === 3 ? String(Math.max(...range(10).filter((d) => times(g.a, d * 10) < g.limit))) : String(Math.max(...perms(g.cards).map(([a, b, c, d]) => (a * 10 + b) * (c * 10 + d))))),
    'g3-big-product-story': ({ level, given: g }) => (level === 4 ? String(times(only(range(200).filter((v) => (g.isPlus ? v + g.k : v - g.k) === g.seen)) * 1, g.k)) : String(times(g.a, g.b) + g.extra)),
    'g3-leftover': (p) => { let [rest, n] = [drawn(p, 'ellipse').length, 0]; while (rest >= p.given.b) { rest -= p.given.b; n += 1; } return String(p.given.isRest ? rest : n); },
    'g3-trade-tens': ({ level, given: g }) => { let tens = Math.floor(g.n / 10); while (tens >= g.d) tens -= g.d; return level === 1 ? String(tens * 10 + (g.n % 10)) : only(range(100).filter((v) => times(v, g.d) === g.n)); },
    'g3-remainders': ({ level, given: g, choices }) => { const rests = (d) => new Set(range(100).map((n) => n % d)); return level === 2 ? choices.filter((c) => rests(g.d).has(Number(c))) : choices.filter((c) => !rests(numbers(c)[0]).has(g.r)); },
    'g3-check-division': ({ given: g, choices }) => only(choices.filter((c) => { const [q, r = 0] = c.split('…').map(Number); return times(q, g.d) + r === g.n && r < g.d; })),
    'g3-rest-story': ({ level, given: g }) => {
        if (level === 4) return only(range(200).filter((v) => v > g.from && v < g.to && v % g.d === g.r));
        let [rest, boats] = [g.n, 0];
        while (g.isCeil ? rest > 0 : rest >= g.d) { rest -= g.d; boats += 1; }
        return String(g.isCeil ? boats : rest);
    },
    'g3-radius-diameter': ({ level, given: g }) => labels(g.rows, ([p, q]) => { const on = [p, q].map((x) => Math.abs(len(x, g.centre) - g.r) < 0.1); const from = [p, q].map((x) => len(x, g.centre) < 0.1); return level === 1 ? (from[0] && on[1]) || (from[1] && on[0]) : on[0] && on[1] && Math.abs(len(p, q) - 2 * g.r) < 0.1; }),
    'g3-circle-in-box': ({ given: g }) => (g.r ? String(g.r + g.r) : only(range(100).filter((r) => (r + r) * g.n === g.length))),
    'g3-centres': ({ level, given: g }) => { if (level === 2) return String(sum(g.parts)); if (level === 3) { const spots = range(g.n).map((i) => g.r * i); return String(spots.at(-1) + g.r - (spots[0] - g.r)); } const [a, b, c] = g.radii; return String((a + b) + (b + c) + (c + a)); },
    'g3-compass-width': ({ level, given: g }) => { if (level === 3) return g.isDown ? only(range(50).filter((r) => r + r === g.value)) : String(g.value + g.value); const r = range(20).find((v) => g.from + v === g.end); return String(g.askDiameter ? r + r : r); },
    'g3-needle-spots': (p) => {
        // The board point as far from three points of each drawn curve
        const o = 16; const u = 40;
        const board = range(49).map((i) => [o + (i % 7) * u, o + Math.floor(i / 7) * u]);
        const curves = p.figure.items.filter((i) => i.part === undefined && i.style === 'bold');
        const found = curves.map((c) => {
            if (c.t === 'ellipse') return board.findIndex((b) => len(b, [c.x, c.y]) < 0.1);
            const [x1, y1, r, , , large, , x2, y2] = num(c.d);
            const spots = board.map((b, i) => [b, i]).filter(([b]) => Math.abs(len(b, [x1, y1]) - r) < 0.1 && Math.abs(len(b, [x2, y2]) - r) < 0.1 && (large || cross(b, [x1, y1], [x2, y2]) >= -0.1));
            // A half circle has one centre, a quarter circle is left with the one on the inner side
            return Number(only(spots.map(([, i]) => i)));
        });
        return [...new Set(found)].sort((a, b) => a - b);
    },
    'g3-circle-rule': ({ level, given: g }) => { const next = (list) => { const l = [...list]; while (l.length < g.asked) l.push(l.at(-1) + l[1] - l[0]); return l.at(-1); }; return String(level === 3 ? next(g.radii) * 2 : next(g.list.map((v) => v[0])) + next(g.list.map((v) => v[1]))); },
    'g3-group-fraction': (p) => { const all = drawn(p, 'ellipse'); const each = numbers(p.q)[1]; return `${all.filter((i) => i.fill === 'mark').length / each}/${all.length / each}`; },
    'g3-fraction-of': (p) => { const { level, given: g } = p; if (level === 4) return only(range(200).filter((v) => v * g.n === g.part * g.d)); const n = share(level === 1 ? p.figure.items.filter((i) => i.part !== undefined).length : g.total, g.n, g.d); return level === 1 ? range(Number(n)) : n; },
    'g3-fraction-kinds': ({ given: g, choices }) => choices.filter((c) => { const isMixed = c.includes(' '); return g.target === 2 ? isMixed : !isMixed && (value(c) < 1) === (g.target === 0); }),
    'g3-convert-fraction': (p) => { let { n, d } = p.given; if (p.level < 3) { n = p.figure.items.filter((i) => i.fill === 'soft').length; d = p.figure.items.length / Math.ceil(n / d); } if (!p.given.toMixed) return `${n}/${d}`; let whole = 0; while (n > d) { n -= d; whole += 1; } return `${whole} ${n}/${d}`; },
    'g3-order-fractions': ({ q, choices }) => sorted(choices, q, value),
    'g3-condition-fraction': ({ level, given: g }) => {
        if (level === 4) return String(range(100, 1).filter((n) => n >= g.d && n / g.d > value(g.a) + 1e-9 && n / g.d < value(g.b) - 1e-9).length);
        const all = perms(g.cards).filter(([, n, d]) => n < d).map(([w, n, d]) => `${w} ${n}/${d}`);
        return all.sort((a, b) => (g.isBig ? value(b) - value(a) : value(a) - value(b)))[0];
    },
    'g3-read-scale': (p) => {
        const { given: g, unit } = p;
        if (unit === 'mL') { const marks = p.figure.items.filter((i) => i.t === 'line').map((i) => i.y1).sort((a, b) => b - a); const water = p.figure.items.find((i) => i.fill === 'b').y; const at = marks.findIndex((y) => Math.abs(y - water) < 0.05); return at < 0 ? 'between the marks' : String((at + 1) * (g.max / marks.length)); }
        const face = p.figure.items.find((i) => i.t === 'ellipse' && i.rx > 50);
        const hand = p.figure.items.find((i) => i.t === 'line' && i.style === 'bold');
        const deg = (x, y) => (Math.atan2(x - face.x, face.y - y) * 180 / Math.PI + 160 + 360) % 360;
        const marks = p.figure.items.filter((i) => i.t === 'line' && i.style !== 'bold').map((i) => deg(i.x2, i.y2));
        const at = marks.findIndex((d) => Math.abs(d - deg(hand.x2, hand.y2)) < 0.3);
        return at < 0 ? 'between the marks' : String((at * g.max) / (marks.length - 1));
    },
    'g3-weight-units': ({ level, q, given: g, choices }) => { if (level === 3) return sorted(choices, q, measure); if (g.t) return String(g.isDown ? times(1000, g.t) : range(20).find((v) => times(1000, v) === times(1000, g.t))); return String(measure(g.text)); },
    'g3-weight-sense': ({ level, given: g, choices }) => {
        const real = { '종이컵의 들이': 180, '양동이의 들이': 10000, '욕조의 들이': 200000, '요구르트병의 들이': 80, '숟가락의 들이': 10, '연필 한 자루의 무게': 6, '귤 한 개의 무게': 100, '책가방의 무게': 3000, '코끼리의 무게': 5000000, '자전거의 무게': 15000, '트럭의 무게': 8000000, '수박 한 통의 무게': 6000, '주전자의 들이': 2000 };
        if (level === 1) return only(choices.filter((u) => { const n = real[g.thing] / metric[u]; return Number.isInteger(n) && n < 1000 && [6, 180, 10, 200, 80, 100, 3, 5, 15, 8, 2].includes(n); }));
        if (level === 2) return choices.filter((c) => { const [thing] = Object.keys(real).filter((k) => c.startsWith(k)); return measure(c) === real[thing]; });
        const gaps = g.guesses.map((v) => Math.abs(measure(v) - measure(g.real)));
        return only(choices.filter((_, i) => gaps.every((v, k) => k === i || v > gaps[i])));
    },
    'g3-weight-sum': ({ level, q, given: g }) => { if (level < 4) { const [a, b] = q.split('는 몇')[0].split(/ [+-] /).map(measure); return String(q.includes(' + ') ? a + b : a - b); } return only(range(8000).filter((v) => v + g.a + g.b === g.cap)); },
    'g3-two-scales': ({ level, given: g }) => { if (level === 2) return only(range(2000).filter((v) => times(v, g.n) + g.box === g.all)); const found = range(601, 1).filter((v) => { const box = g.a - v * g.n; return box > 0 && box + v * g.m === g.b; }); const one = Number(only(found)); return String(g.askBox ? g.a - one * g.n : one); },
    'g3-cups-stones': (p) => {
        const { level, given: g, choices } = p;
        if (level === 1) { const cups = drawn(p, 'poly', (i) => i.fill === 'b'); const top = cups.filter((c) => c.p[0][1] < 53).length; return (top > cups.length - top) === g.isBig ? '가' : '나'; }
        if (level === 2) { const [x, y] = [1 / g.a, 1 / g.b]; return (x > y) === g.isBig ? '가' : '나'; }
        if (level === 3) { const stones = p.figure.items.filter((i) => i.t === 'ellipse'); const left = stones.filter((i) => i.x < 175).length; return g.names[(left > stones.length - left) === g.isBig ? 0 : 1]; }
        return only(choices.filter((c) => { const [a, b] = numbers(c); return times(a, c.includes('두 번') ? 2 : 1) + (c.includes('덜어') ? -b : b) === g.goal; }));
    },
    'g3-read-pictograph': ({ q, given: g }) => { const v = g.rows.map((r) => sum(r.flatMap((n, i) => range(n).map(() => g.us[i])))); return q.includes('어느 것') ? only(g.names.filter((_, i) => v.every((x, k) => k === i || x < v[i]))) : String(g.b === null ? v[g.a] : v[g.a] - v[g.b]); },
    'g3-finish-pictograph': ({ given: g }) => g.list.flatMap((v) => { let best = null; const go = (rest, i, used) => { if (i === g.us.length) { if (rest === 0 && (!best || sum(used) < sum(best))) best = used; return; } for (let k = 0; k <= 9 && k * g.us[i] <= rest; k++) go(rest - k * g.us[i], i + 1, [...used, k]); }; go(v, 0, []); return best; }),
    'g3-missing-pictograph': ({ given: g }) => only(range(100).filter((d) => sum(g.known) + d + (g.kind === null ? 0 : [2 * d, d, d + g.more][g.kind]) === g.total)),
    'g3-unit-pictograph': ({ level, given: g, choices }) => {
        if (level === 3) { const counts = choices.map((c) => { const [a, b] = numbers(c); return g.list.every((v) => (v % a) % b === 0) ? sum(g.list.map((v) => Math.floor(v / a) + (v % a) / b)) : Infinity; }); return only(choices.filter((_, i) => counts.every((v, k) => k === i || v > counts[i]))); }
        const v = g.rows.map(([a, b]) => a * 10 + b);
        const name = (s) => g.names.find((n) => s.includes(n));
        return choices.filter((c) => { if (c.includes('까닭')) return false; if (c.startsWith('가장')) return v[g.names.indexOf(name(c))] === (c.includes('많은') ? Math.max(...v) : Math.min(...v)); if (c.startsWith('모두')) return numbers(c)[0] === sum(v); return numbers(c.replace(name(c), ''))[0] === v[g.names.indexOf(name(c))]; });
    },
};
