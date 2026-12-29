// Solves the problems of grades 1 to 3 again: by counting what is drawn, by trying every
// number, or by reading the question, never with the rule the generator used.
export const range = (n, from = 0) => Array.from({ length: n }, (_, i) => i + from);
export const sum = (list) => list.reduce((a, b) => a + b, 0);
export const numbers = (text) => (String(text).match(/\d+/g) ?? []).map(Number);
export const only = (list) => (list.length === 1 ? String(list[0]) : `${list.length} right answers: ${list.join(' | ')}`);
export const run = (expression) => Function(`return ${expression.replaceAll('×', '*').replaceAll('÷', '/')}`)();
const NAMES = ['가', '나', '다', '라', '마', '바', '사', '아', '자'];
const ORDER = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째'];
export const drawn = ({ figure }, t, test = () => true) => figure.items.filter((item) => item.t === t && test(item));
const best = (list, isMost, names = NAMES) => names[list.indexOf(isMost ? Math.max(...list) : Math.min(...list))];
const ranked = (list, isMost, names = NAMES) => list.map((v, i) => [v, names[i]]).sort((a, b) => (isMost ? b[0] - a[0] : a[0] - b[0])).map(([, name]) => name);
const cardsWith = (choices, test) => choices.filter(test).map((c) => c.label ?? c);
const orderIn = (choices, isUp) => { const walk = range(10001); return (isUp ? walk : walk.reverse()).map(String).filter((v) => choices.includes(v)); };
const between = (choices, low, high, test = () => true) => choices.filter((c) => range(1200).some((v) => String(v) === c && v > low && v < high && test(v)));
const pair = (text) => numbers(text).slice(0, 2);
const isEven = (n) => { let left = n; while (left > 1) left -= 2; return left === 0; };
// The single next value that keeps equal steps
const nextOf = (seen) => { const at = seen.indexOf(null); return String(range(1001).find((v) => { const all = seen.map((s, i) => (i === at ? v : s)); return all.slice(1).every((n, i) => n - all[i] === all[1] - all[0]); })); };
const solidOf = (items) => (items.every((i) => i.t === 'path' || i.t === 'line' || (i.t === 'ellipse' && i.rx === i.ry && i.fill !== 'soft')) ? 2 : items.some((i) => i.t === 'ellipse' && i.fill === 'soft') ? 1 : 0);
const SOLIDS = ['상자 모양', '둥근기둥 모양', '공 모양'];
// Counts the solids in a picture: a can has one soft end, a box one rect, the rest are balls
const solidsIn = (items) => { const cans = items.filter((i) => i.t === 'ellipse' && i.fill === 'soft').length; const boxes = items.filter((i) => i.t === 'rect').length; const balls = items.filter((i) => i.t === 'ellipse' && i.fill === 'white' && i.rx === i.ry).length; return [boxes, cans, balls]; };
const FLAT = ['네모', '세모', '동그라미'];
const flatOf = (item) => { if (item.t === 'rect') return 0; if (item.t === 'poly') return { 4: 0, 3: 1 }[item.p.length] ?? null; return item.t === 'ellipse' && item.rx === item.ry ? 2 : null; };
const blockCount = ({ figure }, items = [...figure.items, ...(figure.help ?? [])]) => sum(items.filter((i) => i.t === 'rect').map((i) => (i.fill === 'soft' ? 10 : i.fill === 'a' ? 1 : 0)));
const readHands = (items) => {
    // Short hand is bold, the long one starts in the middle and is a plain line
    const face = items.find((i) => i.t === 'ellipse' && i.rx > 20);
    const deg = (l) => (Math.atan2(l.x2 - face.x, face.y - l.y2) * 180 / Math.PI + 360) % 360;
    const hand = (style) => items.find((i) => i.t === 'line' && i.style === style && i.x1 === face.x && i.y1 === face.y);
    const [short, long] = [deg(hand('bold')), deg(hand('line'))];
    return { place: short / 30, minute: Math.round(long / 6) % 60 };
};
const isGoodClock = ({ place, minute }, h, m) => minute === m && Math.abs(((place - (h % 12) - m / 60 + 18) % 12) - 6) < 0.03;

const tenTests = (problem) => {
    const { q, input, choices, given: { n } } = problem;
    if (input === 'pick') return choices.filter((c) => run(c) === 10);
    const free = range(11).filter((k) => n + k === 10);
    return input === 'parts' ? range(10).filter((i) => i >= drawn(problem, 'ellipse').length) : q.includes('빈칸은') ? String(drawn(problem, 'rect').length - drawn(problem, 'ellipse').length) : String(free[0]);
};
const bundles = (problem) => {
    const { level, q } = problem;
    if (level === 4) { let [tens, ones] = numbers(q.replace('10개씩', '')); while (tens > 0) { tens -= 1; ones += 10; } return String(ones); }
    return level === 3 ? String(drawn(problem, 'ellipse').length) : String(blockCount(problem));
};
const chart = ({ q, level, given }) => {
    const all = range(10).map((r) => range(10).map((c) => r * 10 + c + 1));
    if (level === 1) return String(range(given.at).reduce((v) => v + 1, given.from));
    if (level === 2) { const [n, step] = numbers(q); return String(q.includes('큰') ? range(step).reduce((v) => v + 1, n) : range(step).reduce((v) => v - 1, n)); }
    const r = all.findIndex((row) => row.includes(given.known));
    return String(all[r + given.dr][all[r].indexOf(given.known) + given.dc]);
};
const compareNumbers = ({ q, level, choices, given }) => {
    if (level === 1) { const [a, b] = numbers(q); return range(101).find((v) => v === a || v === b) === a ? '<' : '>'; }
    if (level === 2) return orderIn(choices, q.startsWith('작은'));
    if (level === 3) return between(choices, ...pair(q));
    const made = range(90, 10).filter((v) => { const [a, b] = String(v).split('').map(Number); return a !== b && given.cards.includes(a) && given.cards.includes(b); });
    return String({ '가장 큰': made.at(-1), '가장 작은': made[0], '둘째로 큰': made.at(-2) }[given.word]);
};

export const gradeOne = {
    'g1-count-paint': ({ q, level }) => { const n = numbers(q)[0]; return range(level < 3 ? n : q.includes('큰') ? n + 1 : n - 1); },
    'g1-ordinal': ({ q, level, given: { n } }) => {
        if (level === 4) { const [a, b] = [...q.matchAll(/(앞|뒤)에서 (\S+째)/g)].map((m) => ORDER.indexOf(m[2])); return only(range(12, 1).filter((all) => range(all, 1).some((at) => at === a && all - at + 1 === b))); }
        const k = ORDER.indexOf(q.match(/에서 (\S+째)/)[1]);
        const line = /^(왼쪽|위)/.test(q) ? range(n) : range(n).reverse();
        return [line[k - 1]];
    },
    'g1-number-order': (p) => {
        const { q, level, choices, given } = p;
        if (level === 1) return String(range(10).filter((v) => v >= given.from)[given.blank]);
        if (level === 2) return String(range(10).find((v) => v + 1 === numbers(q)[0]));
        return level === 3 ? orderIn(choices, q.startsWith('작은')) : between(choices, ...pair(q));
    },
    'g1-split': ({ level, given: { total, a, b } }) => only(range(12).filter((v) => (level === 4 ? a + b + v === total : total === null ? v - a === b : a + v === total))),
    'g1-join-pairs': ({ q, level, choices }) => cardsWith(choices, (c) => (level === 2 ? c.items.filter((i) => i.t === 'ellipse').length : sum(c.items.filter((i) => i.t === 'text').map((i) => Number(i.s)))) === numbers(q)[0]),
    'g1-same-solid': ({ q, choices, level, given }) => (level === 3 ? NAMES.filter((_, i) => given.kinds[i] === given.target) : cardsWith(choices, (c) => q.startsWith(SOLIDS[solidOf(c.items)]))),
    'g1-solid-clue': ({ level, given }) => {
        if (level === 2) { const isStraight = given.lines.map((l) => l.length === 2); return SOLIDS[isStraight.every(Boolean) ? 0 : isStraight.some(Boolean) ? 1 : 2]; }
        const { trait } = given;
        const fits = [/뾰족|잘 굴러가지 않|어느 쪽으로 놓아도 쌓/, /평평한 부분과 둥근|세우면|위와 아래/, /하나도 없|모든 부분이 둥글|쌓을 수 없/];
        return only(SOLIDS.filter((_, i) => fits[i].test(trait)));
    },
    'g1-count-solids': (p) => {
        if (p.level === 4) { const want = numbers(p.q).join(); return only(p.choices.filter((c) => solidsIn(c.items).join() === want).map((c) => c.label)); }
        const counts = solidsIn(p.figure.items);
        return p.level === 2 ? String(counts[SOLIDS.findIndex((s) => p.q.startsWith(s))]) : SOLIDS[counts.indexOf(Math.max(...counts))];
    },
    'g1-picture-sum': (p) => {
        const count = drawn(p, 'ellipse').length;
        if (p.level === 1) return String(count);
        if (p.level === 2) return p.q.startsWith('가는') ? String(drawn(p, 'ellipse', (i) => i.fill === 'a').length - drawn(p, 'ellipse', (i) => i.fill === 'b').length) : String(count - drawn(p, 'line').length);
        const parts = ['a', 'b'].map((f) => drawn(p, 'ellipse', (i) => i.fill === f).length);
        return p.choices.filter((c) => numbers(c).sort().join() === [...parts, count].sort().join());
    },
    'g1-blank-sum': ({ q, level, choices }) => {
        const [left, right] = q.match(/[\d□○ +-]+ = [\d□ +]+/)[0].split('=');
        if (level === 3) return only(choices.filter((c) => run(left.replace('○', c)) === run(right)));
        return only(range(20).filter((v) => run(left.replace('□', v)) === run(right.replace('□', v))));
    },
    'g1-make-ten': tenTests, 'g1-split-ten': tenTests,
    'g1-three-numbers': ({ q, level, given }) => (level === 4 ? only(range(20).filter((v) => sum(given.rest) + v === given.total)) : String(run(q.match(/[\d +-]+/)[0]))),
    'g1-cross-ten': ({ q, level, choices }) => (level === 4 ? choices.filter((c) => run(c) === run(q.match(/^[\d +]+/)[0])) : String(range(pair(q)[1]).reduce((v) => v + 1, pair(q)[0]))),
    'g1-from-teen': ({ q, level, choices }) => (level === 4 ? choices.filter((c) => run(c) === numbers(q)[0]) : only(range(20).filter((v) => v + pair(q)[1] === pair(q)[0]))),
    'g1-two-digits': (p) => {
        const { q, level, choices } = p;
        if (level === 4) { const pairs = choices.flatMap((a, i) => choices.slice(i + 1).filter((b) => Number(a) + Number(b) === numbers(q)[0]).map((b) => [a, b])); return pairs.length === 1 ? pairs[0] : 'not one pair'; }
        const [a, b] = pair(q);
        if (q.includes('+')) return blockCount(p) === a + b ? String(a + b) : 'the blocks are wrong';
        return blockCount(p) === a ? String(a - b) : 'the blocks are wrong';
    },
    'g1-compare-length': (p) => {
        const { q, level, choices } = p;
        if (level === 4) return best(p.given.bends, q.includes('긴'));
        const rects = drawn(p, 'rect');
        const isTall = /높은|낮은/.test(q) || rects.every((r) => r.w === 44);
        const sizes = isTall ? ['a', 'b'].map((f) => rects.filter((r) => r.fill === f).length) : rects.map((r) => r.w);
        return level === 2 ? ranked(sizes, q.startsWith('긴')) : best(sizes, /긴|높은/.test(q), choices);
    },
    'g1-compare-weight': (p) => {
        const { q, level, given } = p;
        if (level === 1) return given.names[given.tilt === (q.includes('무거운') ? 1 : -1) ? 0 : 1];
        if (level === 2) return best(given.counts, q.includes('무거운'));
        const all = ['가나다', '가다나', '나가다', '나다가', '다가나', '다나가'].map((s) => [...s]);
        const fit = all.filter((o) => given.scales.every(([[a, b], tilt]) => (o.indexOf(a) < o.indexOf(b)) === (tilt === 1)));
        return fit.length !== 1 ? 'not one order' : q.startsWith('무거운') ? fit[0] : [...fit[0]].reverse();
    },
    'g1-compare-area': (p) => {
        const { q, level, given } = p;
        const rects = drawn(p, 'rect');
        if (level === 1) { const labels = drawn(p, 'text').map((t) => t.s); return labels[(rects[0].w * rects[0].h > rects[1].w * rects[1].h) === q.includes('넓은') ? 0 : 1]; }
        if (level === 2) return best(['a', 'b', 'c'].map((f) => rects.filter((r) => r.fill === f).length), q.includes('넓은'));
        if (level === 3) return best(rects.map((r) => r.w * r.h), q.includes('많이'));
        return ranked(given.cups, q.includes('많은'));
    },
    'g1-bundles-50': bundles, 'g1-bundles-100': bundles,
    'g1-teen-split': ({ q, level, choices, given: { a, b, total } }) => (level === 3 ? choices.filter((c) => sum(numbers(c)) === numbers(q)[0]) : only(range(30).filter((v) => (level === 1 ? v - a === b : v + a === total)))),
    'g1-chart-50': chart, 'g1-chart-100': chart, 'g1-compare-50': compareNumbers, 'g1-compare-100': compareNumbers,
    'g1-even-odd': ({ q, level, choices }) => {
        const test = (v) => isEven(v) === q.includes('짝수');
        if (level === 1) return isEven(numbers(q)[0]) ? '짝수' : '홀수';
        if (level === 2) return choices.filter((c) => test(Number(c)));
        if (level === 3) return between(choices, ...pair(q), test);
        const [a, b] = pair(q);
        const list = range(30).filter((v) => v > a && v < b && test(v));
        return String(q.includes('가장 큰') ? list.at(-1) : list[0]);
    },
    'g1-find-flat': ({ q, choices }) => cardsWith(choices, (c) => c.items.length === 1 && FLAT[flatOf(c.items[0])] === q.split('를')[0]),
    'g1-print-shape': ({ level, given, choices }) => { const sides = { 상자: ['네모'], 둥근기둥: ['동그라미'], '세모 기둥': ['네모', '세모'] }; return level === 3 ? choices.filter((c) => sides[given.name].includes(c)) : ['네모', '네모', '동그라미', '세모', '네모'][given.side]; },
    'g1-count-flat': (p) => {
        if (p.level === 4) { const { kind, n } = p.given; if (kind === '세모') return '5'; return String(range(n).flatMap((a) => range(n).filter((b) => b >= a)).length); }
        const counts = [0, 1, 2].map((k) => p.figure.items.filter((i) => flatOf(i) === k).length);
        return p.level === 2 ? String(counts[FLAT.findIndex((f) => p.q.includes(f))]) : FLAT[counts.indexOf(Math.max(...counts))];
    },
    'g1-read-clock': (p) => { const read = readHands(p.figure.items); const fit = range(12, 1).filter((h) => isGoodClock(read, h, read.minute)); return p.level === 3 ? only(fit) : `${only(fit)}시${read.minute ? ` ${read.minute}분` : ''}`; },
    'g1-choose-clock': ({ q, choices }) => { const [h, m = 0] = numbers(q); return only(cardsWith(choices, (c) => isGoodClock(readHands(c.items), h, m))); },
    'g1-time-order': ({ q, level, choices, given }) => { if (level === 3) return ranked(given.times, false); const [low, high, mark] = numbers(q); return choices.filter((c) => { const [h, m = 0] = numbers(c); const t = h * 60 + m; return t > low * 60 && t < high * 60 && m === (mark === 6 ? 30 : 0); }); },
    'g1-next-shape': ({ level, given }) => {
        const seen = level === 4 ? [...given.seen, null] : given.sequence;
        const at = seen.indexOf(null);
        const values = level === 4 ? [2, 4] : given.options;
        // Every period up to 4 that is shown twice
        const fits = range(4, 1).filter((n) => n * 2 <= seen.length).flatMap((n) => values.filter((v) => { const all = seen.map((s, i) => (i === at ? v : s)); return all.every((s, i) => i < n || s === all[i - n]); }));
        const right = [...new Set(fits)];
        if (right.length !== 1) return `${right.length} rules fit`;
        return level === 4 ? String(right[0]) : NAMES[values.indexOf(right[0])];
    },
    'g1-paint-rule': ({ figure, given: { known, cols, first, level } }) => {
        const total = known + figure.items.filter((i) => i.part !== undefined).length;
        if (level === 4) { const all = [...first]; for (let i = known; i < total; i += 1) all[i] = i % cols === cols - 1 ? null : all[i - cols + 1]; for (let i = known; i < total; i += 1) { if (all[i] === null) all[i] = all[i - 2] === all[i - 4] && all[i - 1] === all[i - 3] ? all[i - 2] : all[i - 3]; } return range(total - known, known).filter((i) => all[i]); }
        const periods = range(3, 1).filter((n) => n * 2 <= known && first.every((v, i) => i < n || v === first[i - n]));
        const all = [...first];
        for (let i = known; i < total; i += 1) all[i] = all[i - periods[0]];
        return range(total - known, known).filter((i) => all[i]);
    },
    'g1-number-rule': ({ level, given }) => nextOf(level === 4 ? [...given.marked, null] : given.seen),
};
