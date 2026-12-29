// Solves the problems of the lesson pages again, another way than the generator does:
// by trying every number, by counting squares, or by reading the question itself.
import { foldNet } from '../../src/utils/math/nets.js';
import { gradeOne } from './lower.js';
import { gradeTwo } from './grade2.js';
import { gradeThree } from './grade3.js';

const range = (n, from = 0) => Array.from({ length: n }, (_, i) => i + from);
const sum = (list) => list.reduce((a, b) => a + b, 0);
const numbers = (text) => [...text.matchAll(/\d+(?:\.\d+)?/g)].map(Number);
const near = (a, b) => Math.abs(a - b) < 1e-9;
const clean = (n) => String(Number(n.toFixed(6)));
// Reads '1 3/4', '3/4', '2' or '0.5'
const value = (text) => {
    const [, whole = 0, n, d] = String(text).match(/^(?:(\d+) )?(\d+)\/(\d+)$/) ?? [];
    return d ? Number(whole) + n / d : Number(text);
};
// The simplest fraction with this value, found by trying denominators
const asFraction = (x) => {
    const d = range(4000, 1).find((k) => Math.abs(x * k - Math.round(x * k)) < 1e-7);
    const n = Math.round(x * d);
    const whole = Math.floor(n / d);
    if (n % d === 0) return String(whole);
    return whole ? `${whole} ${n % d}/${d}` : `${n}/${d}`;
};
// Calculates '3 1/2 + 4 × (2 - 1)' with JavaScript's own order of operations
const calculate = (text) => {
    const js = text.replace(/(\d+) (\d+)\/(\d+)/g, '($1+$2/$3)').replace(/(?<![\d+(])(\d+)\/(\d+)/g, '($1/$2)').replaceAll('×', '*').replaceAll('÷', '/');
    return Function(`return ${js}`)();
};
const shown = (choices, isRight) => choices.filter(isRight);
const only = (list) => (list.length === 1 ? list[0] : `${list.length} right choices: ${list.join(' | ')}`);
const first = (n) => range(n);
const isWord = (v, words) => {
    const tests = { 이상: (n) => v >= n, 초과: (n) => v > n, 이하: (n) => v <= n, 미만: (n) => v < n };
    return [...words.matchAll(/([\d.]+) (이상|초과|이하|미만)/g)].every(([, n, word]) => tests[word](Number(n)));
};
const nearest = (v, unit, way) => {
    // Walks from 0 so that rounding is not used
    let low = 0;
    while (low + unit <= v + 1e-9) low += unit;
    if (near(low, v) || way === '버림') return low;
    return way === '올림' || v - low >= unit / 2 - 1e-9 ? low + unit : low;
};
const area = (points) => {
    // Pick's theorem: inner points + boundary points / 2 - 1
    const on = (x, y) => points.some(([x1, y1], i) => { const [x2, y2] = points[(i + 1) % points.length]; return (x2 - x1) * (y - y1) === (y2 - y1) * (x - x1) && Math.min(x1, x2) <= x && x <= Math.max(x1, x2) && Math.min(y1, y2) <= y && y <= Math.max(y1, y2); });
    const inside = (x, y) => points.reduce((odd, [x1, y1], i) => { const [x2, y2] = points[(i + 1) % points.length]; return (y1 > y) !== (y2 > y) && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1 ? !odd : odd; }, false);
    const all = range(40).flatMap((x) => range(40).map((y) => [x, y]));
    const edge = all.filter(([x, y]) => on(x, y)).length;
    return all.filter(([x, y]) => !on(x, y) && inside(x, y)).length + edge / 2 - 1;
};
const distances = (points) => points.flatMap(([x, y], i) => points.slice(i + 1).map(([a, b]) => (x - a) ** 2 + (y - b) ** 2)).sort((a, b) => a - b).join();
const sidesOf = (points) => { const list = points.map(([x, y], i) => { const [a, b] = points[(i + 1) % points.length]; return (x - a) ** 2 + (y - b) ** 2; }); return range(list.length).flatMap((i) => { const turned = [...list.slice(i), ...list.slice(0, i)].join(); const back = [...list.slice(i), ...list.slice(0, i)].reverse().join(); return [turned, back]; }).sort()[0]; };

export const verifiers = {
    ...gradeOne,
    ...gradeTwo,
    ...gradeThree,
    // 5-1
    'g5-first-step': ({ given: { expression }, choices, solution }) => {
        // Doing the first step alone must keep the value of the whole expression
        const bare = expression.replaceAll('(', '').replaceAll(')', '');
        const keeps = choices.filter((choice) => {
            const at = bare.indexOf(choice);
            const result = calculate(choice);
            const inside = expression.includes(`(${choice})`);
            const after = inside ? expression.replace(`(${choice})`, result) : expression.includes('(') ? null : bare.slice(0, at) + result + bare.slice(at + choice.length);
            return after !== null && near(calculate(after), calculate(expression));
        });
        if (!keeps.includes(solution)) return 'the first step changes the value';
        const rank = (c) => (expression.includes(`(${c})`) ? 0 : /[×÷]/.test(c) ? 1 : 2);
        return choices.filter((c) => rank(c) === Math.min(...choices.map(rank)))[0];
    },
    'g5-mixed-story': ({ q, level }) => {
        const n = numbers(q);
        if (level === 4) return clean(n[4] - n[0] * n[1] - n[2] * n[3]);
        return clean(level === 2 ? (n[0] * n[1]) / n[2] - n[3] : (n[0] * n[1]) / (n[2] + n[3]));
    },
    'g5-bracket': ({ q, choices }) => { const target = Number(q.match(/값이 (\d+)/)[1]); return only(shown(choices, (c) => near(calculate(c), target))); },
    'g5-divisors': ({ q, choices }) => { const n = numbers(q)[0]; const all = range(n, 1).filter((k) => (n / k) % 1 === 0); return all.every((k) => choices.includes(String(k))) ? all.map(String) : 'a divisor is not offered'; },
    'g5-multiple-table': ({ q, level }) => { const [a, b] = numbers(q); const steps = (n) => range(40, 1).map((i) => i * n); return range(36, 1).filter((v) => steps(a).includes(v) && (level === 1 || steps(b).includes(v) === (level === 2))).map((v) => v - 1); },
    'g5-square-tile': ({ q, level }) => { const [w, h] = numbers(q); const side = range(w, 1).filter((s) => w % s === 0 && h % s === 0).at(-1); return String({ 2: side, 3: (w * h) / side ** 2, 4: w / side + h / side }[level]); },
    'g5-meet-again': ({ q, level }) => { const [a, b] = numbers(q); return String(range(200, 1).filter((m) => m % a === 0 && m % b === 0)[level === 4 ? 1 : 0]); },
    'g5-growing': ({ q, level }) => { const k = { 삼: 3, 사: 4, 오: 5, 육: 6 }[q.match(/(.)각형/)[1]]; const n = numbers(q)[0]; return clean(level === 3 ? n / k : n * k); },
    'g5-rule-table': ({ given: { xs, ys, isUp } }) => {
        const rules = range(12, 1).flatMap((k) => [(x) => x + k, (x) => x - k, (x) => x * k, (x) => x / k]).filter((rule) => range(3).every((i) => near(rule(xs[i]), ys[i])));
        const found = [...new Set(rules.map((rule) => (isUp ? range(400, 1).find((x) => near(rule(x), ys[3])) : rule(xs[3]))))];
        return found.length === 1 ? String(found[0]) : 'more than one rule fits';
    },
    'g5-rule-formula': ({ given: { xs, ys }, choices }) => only(shown(choices, (c) => { const [left, right] = c.split(' = '); return xs.every((x, i) => { const put = (t) => calculate(t.replace('□', x).replace('△', ys[i])); return near(put(left), put(right)); }); })),
    'g5-rule-talk': ({ given: { k, isAge }, choices }) => shown(choices, (c) => {
        const n = numbers(c);
        if (c.includes('□ =')) return isAge ? c.includes(`△ + ${k}`) : c.includes(`△ ÷ ${k}`);
        if (isAge) return c.startsWith('동생은 언니보다') || (c.startsWith('언니가') && n[0] - n[1] === k);
        return c.startsWith('자동차 한 대') || (c.startsWith('자동차가') && n[0] * k === n[1]);
    }),
    'g5-same-size': ({ q, given: { parts } }) => first(range(parts + 1).find((c) => near(c / parts, value(q.match(/\d+\/\d+/)[0])))),
    'g5-lowest-terms': ({ q, level, given: { total } }) => { const x = value(q.match(/\d+\/\d+/)[0]); if (level < 4) return asFraction(x); const d = range(total, 1).find((k) => near((total - k) / k, x)); return `${total - d}/${d}`; },
    'g5-common-denominator': ({ q, level, choices }) => {
        const [[, n, d], [, , e]] = [...q.matchAll(/(\d+)\/(\d+)/g)];
        if (level === 3) return shown(choices, (c) => c % d === 0 && c % e === 0);
        const common = range(200, 1).find((c) => c % d === 0 && c % e === 0);
        return clean((n / d) * common);
    },
    'g5-compare-fractions': ({ level, choices }) => { const sorted = [...choices].sort((a, b) => value(a) - value(b)); return level === 3 ? sorted : sorted.at(-1); },
    'g5-between': ({ q, choices }) => { const [low, high] = q.match(/\d+\/\d+/g).map(value); return shown(choices, (c) => value(c) > low + 1e-9 && value(c) < high - 1e-9 && asFraction(value(c)) === c); },
    'g5-bar-sum': ({ q, given: { n } }) => first(Math.round(calculate(q.split('의 값')[0]) * n)),
    'g5-fraction-sum': ({ q }) => asFraction(calculate(q.replace('계산하세요. ', ''))),
    'g5-wrong-line': ({ given: { lines } }) => { const values = lines.map((l) => calculate(l.replace('= ', ''))); const at = values.findIndex((v, i) => i > 0 && !near(v, values[i - 1])); return ['', '둘째 줄', '셋째 줄', '넷째 줄'][at]; },
    'g5-perimeter': ({ q, level, given }) => {
        if (level === 1) return String(given.w + given.h + given.w + given.h);
        if (level === 2) return String(sum(given.sides));
        if (level === 3) { const [total, w] = numbers(q); return String(range(200, 1).find((h) => w + w + h + h === total)); }
        return clean(sum(given.corner.map(([x, y], i) => { const [a, b] = given.corner[(i + 1) % 6]; return Math.abs(x - a) + Math.abs(y - b); })));
    },
    'g5-area-unit': ({ q, level, figure }) => {
        if (level === 1) return String(figure.items.filter((item) => item.fill === 'soft').length);
        if (level === 2) return /제주도|우리나라|서울/.test(q) ? 'km²' : /바닥|경기장|거실/.test(q) ? 'm²' : 'cm²';
        const [w, h] = numbers(q);
        return clean(q.includes('km²') ? w * (h / 1000) : w * (h / 100));
    },
    'g5-slant-area': ({ given }) => clean(area(given.points)),
    'g5-trapezoid-rhombus': ({ q, given }) => { if (given.points) return clean(area(given.points)); return String(range(300, 1).find((h) => near((sum(given.bases) * h) / 2, given.area)) ?? q); },
    'g5-largest-rectangle': ({ q }) => { const n = numbers(q)[0]; return String(Math.max(...range(n, 1).filter((w) => 2 * w < n).map((w) => w * (n / 2 - w)))); },

    // 5-2
    'g5-range-pick': ({ q, choices }) => shown(choices, (c) => isWord(Number(c), q)),
    'g5-range-line': ({ q, given: { drawn }, choices }) => only(choices.map((c) => c.label).filter((_, i) => { const [low, high, [a, b]] = drawn[i]; return range(120).every((k) => { const v = k / 2; const inside = (low === null || (a ? v > low : v >= low)) && (high === null || (b ? v < high : v <= high)); return inside === isWord(v, q); }); })),
    'g5-rounding': ({ q, level }) => { const way = q.match(/(반올림|올림|버림)하여/)[1]; const v = numbers(q)[0]; const unit = level === 3 ? (q.includes('첫째') ? 100 : 10) : { 십: 10, 백: 100, 천: 1000 }[q.match(/여 (.)의/)[1]]; return level === 3 ? clean(nearest(Math.round(v * 1000), unit, way) / 1000) : String(nearest(v, unit, way)); },
    'g5-round-back': ({ q, given: { unit, target } }) => { const way = q.match(/(반올림|올림|버림)하여/)[1]; const all = range(400, target - 200).filter((v) => nearest(v, unit, way) === target); return String(q.includes('가장 큰') ? all.at(-1) : all[0]); },
    'g5-part-of-part': ({ q, figure, places }) => { const [f, , g] = q.match(/\d+\/\d+/g).map(value); const cells = figure.items.length; const count = Math.round(f * g * cells); const cols = figure.items.filter((item) => item.y === figure.items[0].y).length; return near(count, f * g * cells) && places.length === Math.round(f * cells) ? range(count / Math.round(f * cols)).flatMap((r) => range(Math.round(f * cols)).map((c) => r * cols + c)) : 'not a whole number of squares'; },
    'g5-times-natural': ({ q, level, given }) => { if (level < 3) return first(Math.round(calculate(q.match(/(\d+\/\d+ × \d+)의/)[1]) * given.f[1])); const total = numbers(q)[0]; const [used, share] = q.match(/\d+\/\d+/g).map(value); return clean((total - total * used) * share); },
    'g5-product-size': ({ q, choices }) => { const base = Number(q.match(/값이 (\d+)/)[1]); return choices.filter((c) => (q.includes('작은') ? calculate(c) < base - 1e-9 : calculate(c) > base + 1e-9)); },
    'g5-mixed-product': ({ q, level, given }) => {
        if (level === 2) return asFraction(calculate(q.replace('계산하세요. ', '')));
        if (level === 3) { const [a, b] = q.match(/\d+ \d+\/\d+/g).map(value); return asFraction(a * b); }
        const orders = given.cards.flatMap((a) => given.cards.flatMap((b) => given.cards.flatMap((c) => given.cards.map((d) => [a, b, c, d])))).filter((o) => new Set(o).size === 4 && o[0] < o[1] && o[2] < o[3]).map(([a, b, c, d]) => (a / b) * (c / d));
        return asFraction(q.includes('작을') ? Math.min(...orders) : Math.max(...orders));
    },
    'g5-congruent': ({ given: { base, all }, choices }) => choices.map((c) => c.label).filter((_, i) => distances(all[i]) === distances(base) && sidesOf(all[i]) === sidesOf(base)),
    'g5-line-symmetry': ({ given: { n, axes, cells } }) => { const at = (i) => [i % n - (n - 1) / 2, Math.floor(i / n) - (n - 1) / 2]; const reflect = { x: ([x, y]) => [-x, y], y: ([x, y]) => [x, -y], d: ([x, y]) => [y, x] }; const has = (list, [x, y]) => list.some((p) => p[0] === x && p[1] === y); let full = cells.map(at); for (let i = 0; i < 3; i++) axes.forEach((axis) => full.forEach((p) => { const other = reflect[axis](p); if (!has(full, other)) full = [...full, other]; })); return range(n * n).filter((i) => has(full, at(i)) && !cells.includes(i)); },
    'g5-point-symmetry': ({ given: { n, cells } }) => range(n * n).filter((i) => cells.some((c) => c % n + i % n === n - 1 && Math.floor(c / n) + Math.floor(i / n) === n - 1)),
    'g5-hundred-board': ({ q, level }) => { const n = Math.round(calculate(q.match(/([\d.]+ × [\d.]+)의/)[1]) * (level === 1 ? 10 : 100)); if (level === 1) return first(n); const [, b] = q.match(/([\d.]+) × ([\d.]+)의/).slice(1).map(Number); const cols = n / Math.round(b * 10); return range(Math.round(b * 10)).flatMap((r) => range(cols).map((c) => r * 10 + c)); },
    'g5-decimal-point': ({ q, choices }) => { const target = calculate(q.match(/요\. ([\d.]+ × [\d.]+)의/)[1]); return only(shown(choices, (c) => near(Number(c), target))); },
    'g5-decimal-story': ({ q, level }) => { const n = numbers(q); if (level === 2) return clean(n[0] * { 정삼: 3, 정사: 4, 정오: 5, 정육: 6, 정칠: 7, 정팔: 8, 정구: 9 }[q.match(/정.(?=각형)/)[0]]); return clean(n[0] * n[1] - (level === 4 ? n[2] ** 2 : 0)); },
    'g5-box-face': ({ q, level, choices }) => { const base = q.match(/면 (....)과/)[1]; const right = choices.filter((c) => [...c.slice(2)].some((x) => base.includes(x)) === (level === 2)); return level === 1 ? only(right) : right; },
    'g5-box-count': ({ figure, given: { what, isSeen } }) => { const dashed = figure.items.filter((item) => item.style === 'dash').length; return String(what === '모서리' ? (isSeen ? 12 - dashed : dashed) : what === '면' ? 3 : isSeen ? 7 : 1); },
    'g5-box-edges': ({ q, level, given: { sides } }) => { const [w, d, h] = sides; const edges = [w, w, w, w, d, d, d, d, h, h, h, h]; if (level === 2) return String(sum(edges)); if (level === 3) return String(range(200, 1).find((x) => 4 * w + 4 * d + 4 * x === numbers(q)[0])); return String(2 * (w + h) + 2 * (d + h) + numbers(q)[0]); },
    'g5-cube-nets': ({ given: { all }, choices }) => choices.map((c) => c.label).filter((_, i) => { const { isConnected, partner } = foldNet(all[i]); return isConnected && partner.every((p) => p !== null) && new Set(partner).size === 6; }),
    'g5-level-bars': ({ table }) => { const values = table.columns.map(([, v]) => v); const list = [...values]; while (Math.max(...list) - Math.min(...list) > 1) { list[list.indexOf(Math.max(...list))] -= 1; list[list.indexOf(Math.min(...list))] += 1; } return list; },
    'g5-missing-value': ({ q, level, given, figure }) => { if (level === 4) { const [times, mean, , up] = [...numbers(q).slice(0, 2), 0, Number(q.match(/(\d+)점 올리/)[1])]; return String(range(101).find((x) => near((times * mean + x) / (times + 1), mean + up))); } const x = range(11).find((v) => near((sum(figure.start) + v) / figure.labels.length, given.mean)); return figure.start.map((v, i) => (figure.locked.includes(i) ? v : x)); },
    'g5-chance': ({ q, level, given }) => {
        const p = given.isBag ? given.red / (given.red + given.blue) : /7 이상|서쪽|흰 바둑돌만 든 주머니에서 검은|9가/.test(q) ? 0 : /6 이하|9월|흰 바둑돌만 든 주머니에서 흰/.test(q) ? 1 : 0.5;
        return (level === 1 ? { 0: '불가능하다', 0.5: '반반이다', 1: '확실하다' } : { 0: '0', 0.5: '1/2', 1: '1' })[p];
    },
    'g5-spinner': ({ q, figure }) => { const sectors = figure.items.filter((item) => item.t === 'path'); const done = sectors.filter((item) => item.part === undefined).length; const target = /1이 되/.test(q) && !q.includes('/') ? sectors.length : sectors.length / 2; return first(target - done); },

    // 6-1
    'g6-share-paint': ({ q, level, given }) => (level === 1 ? first(Math.round((numbers(q)[1] / numbers(q)[2]) * given.b)) : first(Math.round(calculate(q.match(/(\d+\/\d+ ÷ \d+)의/)[1]) * given.d * given.k))),
    'g6-pieces': ({ q }) => { const [, whole, piece] = q.match(/끈 (.+)m를 한 도막이 (.+)m가/); let left = value(whole); let count = 0; while (left > 1e-9) { left -= value(piece); count++; } return near(left, 0) ? String(count) : 'something is left over'; },
    'g6-fraction-quotient': ({ q }) => { const [a, b] = q.replace('계산하세요. ', '').split(' ÷ ').map(value); return asFraction(a / b); },
    'g6-wrong-operation': ({ q }) => { const [, k, wrong] = q.match(/수를 (\S+?)[으]?로 나누.*곱했더니 (.+?)[이가] 되었/); return asFraction(value(wrong) / value(k) / value(k)); },
    'g6-unit-rate': ({ q }) => { const [, time, amount] = q.match(/(\d+\/\d+)(?:분|시간) 동안 (.+?)(?:L|m) /); const target = Number(q.match(/빠르기로 (\d+)/)[1]); return asFraction((value(amount) / value(time)) * target); },
    'g6-pick-solids': ({ q, given: { all }, choices }) => choices.map((c) => c.label).filter((_, i) => all[i].shape === (q.includes('각기둥') ? 'prism' : 'pyramid')),
    'g6-count-parts': ({ q, level, given }) => {
        const names = ['삼각', '사각', '오각', '육각', '칠각', '팔각', '구각', '십각'];
        // Euler: corners - edges + faces = 2, with the corners and faces counted from the base
        const count = (kind, n) => { const [v, f] = kind === '기둥' ? [n + n, n + 2] : [n + 1, n + 1]; return { 면: f, 꼭짓점: v, 모서리: v + f - 2 }; };
        if (level === 2) { const [, side, kind, what] = q.match(/같은 (..)(기둥|뿔)의 (면|모서리|꼭짓점)/); return String(count(kind, names.indexOf(side) + 3)[what]); }
        const kind = q.includes('각기둥') ? '기둥' : '뿔';
        if (level === 3) return only(range(8, 3).filter((n) => count(kind, n)[q.match(/^(면|모서리|꼭짓점)/)[1]] === given.count).map((n) => names[n - 3] + kind));
        return only(range(8, 3).filter((n) => sum(Object.values(count(kind, n))) === numbers(q)[0]).map(String));
    },
    'g6-net-name': ({ q, level, figure, given }) => {
        const sides = figure.items.filter((item) => item.fill === 'soft');
        const kind = sides[0].t === 'rect' ? '기둥' : '뿔';
        if (level === 1) return `${['삼각', '사각', '오각', '육각'][sides.length - 3]}${kind}`;
        const [a, h] = numbers(q);
        return given.n === sides.length ? String(sum(range(sides.length).map(() => (kind === '기둥' ? a + a + h : a + h)))) : 'wrong net';
    },
    'g6-quotient-point': ({ q, choices }) => { const [, a, b] = q.match(/요\. ([\d.]+) ÷ ([\d.]+)의/); return only(shown(choices, (c) => near(Number(c) * Number(b), Number(a)))); },
    'g6-decimal-quotient': ({ q, level }) => { const [, a, b] = q.match(/([\d.]+) ÷ ([\d.]+)/).map(Number); if (level < 4) return clean(a / b); const unit = q.includes('첫째') ? 10 : 100; return clean(range(20000).find((k) => (k + 0.5) / unit > a / b) / unit); },
    'g6-leftover': ({ q, level }) => { const [total, k] = numbers(q); let left = Math.round(total * 10); let count = 0; while (left >= k * 10) { left -= k * 10; count++; } return level === 4 ? String(left > 0 ? count + 1 : count) : clean(left / 10); },
    'g6-ratio-pick': ({ q, given: { a, b } }) => { const amount = (t) => (t.includes('전체') ? a + b : t.includes('사과') ? a : b); const m = q.match(/^(.+)에 대한 (.+)의 비/); if (m && !q.includes('수의 귤')) return `${amount(m[2])} : ${amount(m[1])}`; const [, x, y] = q.match(/^(\S+ 수)[와의] (\S+ 수)/); return `${amount(x)} : ${amount(y)}`; },
    'g6-percent-paint': ({ q, figure }) => { const word = q.match(/전체의 (.+?)만큼/)[1]; return first(Math.round((word.endsWith('%') ? parseFloat(word) / 100 : value(word)) * figure.items.length)); },
    'g6-better-ratio': ({ choices, given: { rows } }) => only(choices.filter((_, i) => rows.every((r, j) => j === i || rows[i].hit * r.all > r.hit * rows[i].all))),
    'g6-discount': ({ q }) => { const [a, b] = numbers(q); if (q.includes('할인되는 금액')) return clean((a / 100) * b); if (q.includes('얼마를 내야')) return clean(a - (a / 100) * b); if (q.includes('할인율')) return clean(((a - b) / a) * 100); return String(range(400, 1).map((k) => k * 500).find((price) => near(price - (price / 100) * a, b))); },
    'g6-read-graph': ({ q, given, figure }) => {
        const texts = figure.items.filter((item) => item.t === 'text');
        const at = (name) => { const i = texts.findIndex((t) => t.s === name); return parseFloat(texts[i + 1].s); };
        const names = texts.filter((_, i) => /[%?]$/.test(texts[i + 1]?.s ?? '')).map((t) => t.s);
        const asked = names.filter((name) => q.split('예요. ')[1].includes(name));
        if (given.rest) return clean(100 - sum(names.filter((n) => n !== asked[0]).map(at)));
        if (given.add) return clean(sum(asked.map(at)));
        if (given.total) return clean((at(asked[0]) * given.total) / 100);
        const parts = given.people ? at(asked[0]) : Math.abs(at(asked[0]) - at(asked[1]));
        return String(range(400, 1).find((n) => near((n * parts) / 100, given.people ?? given.gap)));
    },
    'g6-paint-graph': ({ q, table, given: { n } }) => { const total = sum(table.columns.map(([, v]) => v)); const mine = table.columns.find(([name]) => new RegExp(`예요\\. ${name}`).test(q)); return first(Math.round((mine[1] / total) * n)); },
    'g6-box-volume': ({ q, level, given }) => { if (level <= 2) return String(range(given.w).flatMap(() => range(given.d).flatMap(() => range(given.h))).length); if (level === 3) return String(range(100, 1).find((h) => given.w * given.d * h === numbers(q)[0])); const [w, d, h, k] = numbers(q.replace('cm³', '')); let count = 0; for (let x = 0; x + k <= w; x += k) for (let y = 0; y + k <= d; y += k) for (let z = 0; z + k <= h; z += k) count++; return String(count); },
    'g6-surface': ({ q, level, given: { w, d, h, area: size, a } }) => { if (level < 4) return String(sum([w * d, w * d, w * h, w * h, d * h, d * h])); if (size) return String(range(50, 1).filter((s) => 6 * s * s === numbers(q)[0]).map((s) => s * s * s)[0]); return String((2 * a) ** 3 - a ** 3); },

    // 6-2
    'g6-paint-view': ({ given: { heights, side } }) => { const cubes = heights.flatMap((row, r) => row.flatMap((h, c) => range(h).map((z) => [r, c, z]))); return range(9).filter((i) => { const [y, x] = [Math.floor(i / 3), i % 3]; return cubes.some(([r, c, z]) => (side === '위' ? r === y && c === x : z === 2 - y && (side === '앞' ? c === x : r === 2 - x))); }); },
    'g6-count-blocks': ({ level, given }) => {
        if (level < 4) { const all = given.heights.flat().flatMap((h) => range(h, 1)); return String(level === 1 ? all.length : level === 2 ? all.filter((z) => z === given.layer).length : 27 - all.length); }
        // Fill the box and take away every cube a view forbids
        return String(range(27).filter((i) => { const [r, c, z] = [Math.floor(i / 9), Math.floor(i / 3) % 3, i % 3]; return given.top[r * 3 + c] && z < given.front[c] && z < given.right[2 - r]; }).length);
    },
    'g6-write-heights': ({ given }) => given.heights.flat().filter((h) => h > 0),
    'g6-simplest-ratio': ({ given, choices }) => { const [a, b] = given.given.split(' : ').map(value); return only(shown(choices, (c) => { const [x, y] = c.split(' : ').map(Number); return near(x * b, y * a) && range(Math.min(x, y), 1).filter((k) => x % k === 0 && y % k === 0).length === 1; })); },
    'g6-proportion': ({ q, level }) => { const n = numbers(q); if (level === 3) return clean((n[1] * n[2]) / 100); return clean((n[2] / n[0]) * n[1]); },
    'g6-share-out': ({ q, level }) => {
        const n = numbers(q);
        if (level === 1) { const [total, a, b] = n; return first(total).filter((i) => i % (a + b) < a); }
        if (level === 2) { const [total, a, b] = n; return String(Math.max(...range(total, 1).filter((x) => x * b === (total - x) * a).flatMap((x) => [x, total - x]))); }
        const [a, b, c] = n;
        return level === 3 ? clean(c + (c / a) * b) : String(range(400, 1).find((t) => { const x = (t * a) / (a + b); return near(Math.abs(x - (t - x)), c); }));
    },
    'g6-circumference': ({ q, figure }) => { const p = Number(q.match(/원주율: ([\d.]+)/)[1]); if (q.startsWith('원주가')) return clean(numbers(q)[0] / p); const length = parseFloat(figure.items.find((item) => item.t === 'text').s); const isRadius = figure.items.some((item) => item.t === 'line' && item.x1 === 95); return clean(length * (isRadius ? 2 : 1) * p * (q.includes('바퀴') ? numbers(q)[1] : 1)); },
    'g6-circle-area': ({ q, level, figure, given }) => {
        if (level === 1) { const { r, isInside } = given; const step = 40; return String(range(r).flatMap((x) => range(r).map((y) => { const inside = range(step * step).filter((i) => Math.hypot(x + ((i % step) + 0.5) / step, y + (Math.floor(i / step) + 0.5) / step) <= r).length; const corner = Math.hypot(x + 1, y + 1) <= r + 1e-9; return isInside ? corner : inside > 0 || Math.hypot(x, y) < r - 1e-9; })).filter(Boolean).length * 4); }
        const p = Number(q.match(/원주율: ([\d.]+)/)[1]);
        const lengths = figure.items.filter((item) => item.t === 'text').map((item) => parseFloat(item.s));
        if (level < 4) return clean((level === 3 ? lengths[0] / 2 : lengths[0]) ** 2 * p);
        const side = lengths[0];
        return clean([side ** 2 - (side / 2) ** 2 * p, (side ** 2 * p) / 4, ((side / 2) ** 2 - ((lengths[1] ?? 0) / 2) ** 2) * p][given.kind]);
    },
    'g6-cylinder-net': ({ q, level, figure }) => { const p = Number(q.match(/원주율: ([\d.]+)/)[1]); const [a, h] = figure.items.filter((item) => item.t === 'text').map((item) => parseFloat(item.s)); return clean({ 2: a * 2 * p, 3: a / p / 2, 4: (a * 2 * p) * 2 + h * 2 }[level]); },
    'g6-spin-shape': ({ q, level, given, figure }) => { if (level === 1) return '가나다'[given.order.indexOf(q.startsWith('직사각형') ? 'cylinder' : q.startsWith('직각삼각형') ? 'cone' : 'sphere')]; const lengths = figure.items.filter((item) => item.t === 'text').map((item) => numbers(item.s)[0]); return String(q.includes('높이') ? lengths[1] : lengths[0] + lengths[0]); },
    'g6-round-facts': ({ q, level, choices }) => {
        if (level === 3) { const [r, h] = numbers(q); return clean(q.includes('원기둥') ? (r + r) * h : ((r + r) * h) / 2); }
        const right = /2개|직사각형/.test(q) ? ['원기둥'] : /1개|뾰족|삼각형/.test(q) ? ['원뿔'] : q.includes('어느 쪽') ? ['구'] : q.includes('평평') ? ['원기둥', '원뿔'] : ['원기둥', '원뿔', '구'];
        return choices.map((c) => c.label).filter((name) => right.includes(name));
    },
};

// Wrong answers every problem must refuse
export const trapsOf = ({ input, solution, choices, figure, places }) => {
    const values = choices?.map((choice) => choice.label ?? choice);
    if (input === 'choice') return values.filter((v) => v !== solution);
    if (input === 'pick') return [solution.slice(1), ...values.filter((v) => !solution.includes(v)).map((v) => [...solution, v])];
    if (input === 'order') return [[...solution].reverse()];
    if (input === 'number') return [`1${solution}`, `${solution}1`];
    if (input === 'heights') return [solution.map((v, i) => (i === 0 ? v + 1 : v)), solution.map(() => 0)];
    if (input === 'bars') return [solution.map((v, i) => (i === 0 ? v + 1 : v)), figure.start];
    if (input === 'parts') {
        const all = figure.items.filter((item) => item.part !== undefined).map((item) => item.part);
        const free = all.find((i) => !solution.includes(i));
        const outside = places && places !== 'exact' && all.find((i) => !places.includes(i));
        return [solution.slice(1), ...(free === undefined ? [] : [[...solution, free]]), ...(typeof outside === 'number' ? [[...solution.slice(1), outside]] : [])];
    }
    return [];
};

// Everything drawn must lie inside the picture
export const outsideOf = ({ w, h, items }) => items.find((item) => {
    const margin = 3;
    const width = item.t === 'text' ? sum([...item.s].map((c) => (c.charCodeAt(0) > 0x1100 ? 0.95 : 0.58))) * item.size : 0;
    const [left, right, top, bottom] = {
        line: () => [Math.min(item.x1, item.x2), Math.max(item.x1, item.x2), Math.min(item.y1, item.y2), Math.max(item.y1, item.y2)],
        rect: () => [item.x, item.x + item.w, item.y, item.y + item.h],
        poly: () => [Math.min(...item.p.map((p) => p[0])), Math.max(...item.p.map((p) => p[0])), Math.min(...item.p.map((p) => p[1])), Math.max(...item.p.map((p) => p[1]))],
        ellipse: () => [item.x - item.rx, item.x + item.rx, item.y - item.ry, item.y + item.ry],
        text: () => { const x = { middle: item.x - width / 2, start: item.x, end: item.x - width }[item.anchor]; return [x, x + width, item.y - item.size / 2, item.y + item.size / 2]; },
        path: () => [0, 0, 0, 0],
    }[item.t]();
    return left < -margin || right > w + margin || top < -margin || bottom > h + margin;
});
