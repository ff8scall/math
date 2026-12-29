import { drawn, numbers, only, range, run, sum } from './lower.js';

const NAMES = ['가', '나', '다', '라', '마', '바', '사', '아', '자'];
const labels = (list, test) => NAMES.filter((_, i) => i < list.length && test(list[i]));
const cardsWith = (choices, test) => choices.filter((c) => test(c.items)).map((c) => c.label);
const texts = (p) => p.figure.items.filter((i) => i.t === 'text').map((i) => i.s);
const cm = (s) => { const [m, c] = [s.match(/(\d+)m/)?.[1] ?? 0, s.match(/(\d+)cm/)?.[1] ?? 0]; return Number(m) * 100 + Number(c); };
const stepOnce = (seen) => { const at = seen.indexOf(null); const all = (v) => seen.map((s, i) => (i === at ? v : s)); return only(range(10001).filter((v) => { const n = all(v); return n.slice(1).every((x, i) => x - n[i] === n[1] - n[0]); })); };
const sorted = (choices, q, value = Number) => [...choices].sort((a, b) => (/^(작은|짧은)/.test(q) ? value(a) - value(b) : value(b) - value(a)));
const perms = (list) => (list.length < 2 ? [list] : list.flatMap((v, i) => perms(list.filter((_, k) => k !== i)).map((rest) => [v, ...rest])));
// Straight corners of a drawn card: its number of sides, 0 for a circle, null for anything else
const sidesOf = (items) => (items.length !== 1 ? null : items[0].t === 'poly' ? items[0].p.length : items[0].t === 'ellipse' && items[0].rx === items[0].ry ? 0 : null);
const blockValue = ({ figure }) => {
    // Hundreds are 80 x 80, tens 8 x 80, ones small
    const rects = figure.items.filter((i) => i.t === 'rect');
    return sum(rects.map((r) => (r.w > 50 ? 100 : r.h > 50 ? 10 : 1)));
};
const skip = ({ level, choices, given }) => (level === 4 ? only(choices.filter((c) => given.a + numbers(c)[0] + numbers(c)[0] + numbers(c)[0] === given.b)) : stepOnce(given.seen));
const tally = (p) => {
    const { level, given } = p;
    if (level === 3) return String(range(100).find((v) => sum(given.counts.map((c) => c ?? v)) === given.total));
    if (level === 4) return given.names.reduce((best, n, i) => { const c = given.counts; const b = given.names.indexOf(best); return (given.isMost ? c[i] > c[b] : c[i] < c[b]) ? n : best; });
    const top = p.figure.items.filter((i) => i.part === undefined && i.t !== 'text' && !(i.t === 'rect' && i.h === 28));
    const kinds = [(i) => i.t === 'poly' && i.p.length === 3, (i) => i.t === 'rect', (i) => i.t === 'ellipse', (i) => i.t === 'poly' && i.p.length === 10];
    return kinds.slice(0, given.kinds).map((test) => top.filter(test).length);
};
const DAY = 7;

export const gradeTwo = {
    'g2-block-number': (p) => (p.level === 4 ? p.choices.filter((c) => c.length === 3 && sum([...c].map(Number)) === p.given.count) : String(blockValue(p))),
    'g2-skip-three': skip, 'g2-skip-four': skip,
    'g2-compare-three': ({ q, level, choices, given }) => {
        if (level === 1) return run(q.match(/^\d+/)[0]) - numbers(q)[1] > 0 ? '>' : '<';
        if (level === 2) return sorted(choices, q);
        if (level === 3) { const all = perms(given.cards).map((c) => Number(c.join(''))).filter((n) => n > 99); return String(given.isBig ? Math.max(...all) : Math.min(...all)); }
        return choices.filter((c) => run(given.text.replace('□', c)));
    },
    'g2-find-shape': ({ q, choices }) => { const want = q.startsWith('삼각형') || q.includes('변이 3') ? 3 : q.startsWith('사각형') || q.includes('변이 4') ? 4 : 0; return cardsWith(choices, (items) => sidesOf(items) === want); },
    'g2-pieces': (p) => {
        const polys = drawn(p, 'poly');
        if (p.level === 1) return String(polys[0].p.length);
        if (p.level === 2) return String(polys.filter((i) => i.p.length === (p.given.name === '삼각형' ? 3 : 4)).length);
        if (p.level === 3) { const walls = p.given.n + 1; return String(range(walls).flatMap((a) => range(walls).filter((b) => b > a)).length); }
        // Lines that cross make one more piece at the crossing
        const { cuts } = p.given;
        const isCrossing = cuts.length > 1 && cuts[0][0] < cuts[1][0] && cuts[1][0] < cuts[0][1] && cuts[0][1] < cuts[1][1];
        return String(1 + cuts.length + (isCrossing ? 1 : 0));
    },
    'g2-cubes': (p) => {
        const { given, level } = p;
        const count = (h) => { let n = 0; h.forEach((row) => row.forEach((v) => { for (let i = 0; i < v; i++) n++; })); return n; };
        if (level === 1) return String(count(given.heights));
        if (level === 3) return String(range(20).find((v) => count(given.now) + v === count(given.goal)));
        if (level === 4) { const [r, c, h] = given.spots[given.from]; const move = { 위: [r, c, h + 1], 앞: [r + 1, c, h], 오른쪽: [r, c + 1, h], 왼쪽: [r, c - 1, h] }[given.way]; return given.paints[given.spots.findIndex((s) => s.join() === move.join())]; }
        const n = numbers(given.sentence)[0];
        const [, side, way] = given.sentence.match(/(맨 오른쪽|맨 왼쪽|가운데|왼쪽|오른쪽) 쌓기나무 (위|앞)에/);
        const more = numbers(given.sentence)[1];
        const at = side.includes('왼쪽') ? 0 : side === '가운데' ? 1 : n - 1;
        const built = [range(n).map((i) => (way === '위' && i === at ? 1 + more : 1)), range(n).map((i) => (way === '앞' && i === at ? more : 0))];
        return only(labels(given.all, (h) => [h[0], h[1] ?? h[0].map(() => 0)].join() === built.join()));
    },
    'g2-add-blocks': ({ given, level }) => (level === 4 ? String(run(`${given.a} ${given.signs[0]} ${given.b} ${given.signs[1]} ${given.c}`)) : String(range(200).find((v) => (given.op === '+' ? v - given.a === given.b : v + given.b === given.a)))),
    'g2-column-gap': ({ given, level }) => {
        if (level === 4) return String(Math.max(...perms(given.cards).map(([x, y, z]) => x * 10 + y + (given.isPlus ? z : -z))));
        return only(range(10).filter((d) => { const [a, b, c] = given.shown.map((r) => Number(r.replace('?', d))); return given.shown.every((r) => !r.startsWith('?') || d > 0) && (given.isPlus ? a + b === c : a - b === c); }));
    },
    'g2-unknown': (p) => {
        if (p.level === 1) { const [whole, a, b] = texts(p).map(Number); return p.choices.filter((c) => { const [l, r] = c.split(' = '); return run(l) === Number(r) && [...numbers(c)].sort().join() === [whole, a, b].sort().join(); }); }
        if (p.level < 4) return only(range(200).filter((v) => { const [l, r] = p.given.equation.replace('□', v).split(' = '); return run(l) === Number(r); }));
        const x = range(50).find((v) => v + v === p.given.twice);
        return only(range(60).filter((v) => { const [l, r] = p.given.second.replace('●', x).replace('▲', v).split(' = '); return run(l) === Number(r); }));
    },
    'g2-ruler': ({ given }) => only(range(13).filter((v) => Math.abs(given.from + v - given.end) < 0.5)),
    'g2-other-units': (p) => {
        const { level, given, choices, q } = p;
        if (level === 1) return String(p.figure.items.filter((i) => i.t === 'path').length);
        if (level === 2) return choices[(given.counts[0] < given.counts[1]) === q.includes('더 긴') ? 0 : 1];
        if (level === 3) return { '새 연필의 길이': '18cm', '지우개의 길이': '4cm', '숟가락의 길이': '20cm', '클립의 길이': '3cm', '색종이 한 변의 길이': '15cm', '교실 문의 높이': '2m', '9살 어린이의 키': '130cm', '어른이 양팔을 벌린 길이': '170cm', '책상의 높이': '70cm', '칫솔의 길이': '17cm' }[given.thing];
        const gap = given.guesses.map((g) => (g > given.real ? g - given.real : given.real - g));
        return only(choices.filter((_, i) => gap.every((v, k) => k === i || gap[i] < v)));
    },
    'g2-basis': ({ level, given, choices }) => {
        if (level < 3) return only(choices.filter((c) => !/예쁜|마음|멋|재미|좋|유명|타고 싶|편인|귀여|무서|키우|편한|비싸/.test(c)));
        const names = { colour: '색깔', shape: '모양', holes: '구멍 수' };
        return only(Object.keys(names).filter((f) => { const [l, r] = [given.left, given.right].map((s) => new Set(s.map((b) => b[f]))); return l.size === 1 && r.size === 1 && [...l][0] !== [...r][0]; }).map((f) => names[f]));
    },
    'g2-sort-buttons': ({ level, given }) => {
        if (level === 4) return Object.entries({ colour: '색깔', shape: '모양', holes: '구멍 수' }).filter(([f]) => given.list.some((b) => b[f] !== given.list[0][f])).map(([, n]) => n);
        const found = labels(given.list, (b) => (b[given.feature] === given.value) === (level < 3));
        return level === 3 ? only(found) : found;
    },
    'g2-tally': tally, 'g2-graph-tally': tally,
    'g2-grouping': (p) => {
        const { level, given, choices } = p;
        if (level === 1) return String(drawn(p, 'ellipse').length);
        if (level === 2) { const [boxes, all] = [drawn(p, 'rect').length, drawn(p, 'ellipse').length]; return only(choices.filter((c) => { const [a, b] = numbers(c); return c.includes('×') && b === boxes && a * b === all; })); }
        if (level === 3) return choices.filter((c) => { const [a, b] = numbers(c); return sum(range(b).map(() => a)) === given.total; });
        return String(sum(range(given.count).map(() => given.each)) + given.extra);
    },
    'g2-times': (p) => {
        const { level, given: g } = p;
        if (level === 1) return String(sum(range(g.k).map(() => g.base)));
        if (level === 2) return range(sum(range(g.m).map(() => g.b)));
        if (level === 3) return only(range(30).filter((v) => sum(range(v).map(() => g.base)) === g.total));
        const minji = sum(range(g.k).map(() => g.base));
        return String(g.isMore ? minji - g.base : minji + g.base);
    },
    'g2-sums-products': (p) => {
        const { q, level, choices, given: g } = p;
        if (level === 1) return String(q.split('=')[0].split('+').length);
        if (level === 2) return only(choices.filter((c) => c.startsWith(`${g.each} ×`) && run(c) === sum(range(g.n).map(() => g.each))));
        if (level === 3) return only(labels(g.all, (v) => v[0] === numbers(q)[0] && v[1] === q.split('에')[0].split('+').length));
        return choices.filter((c) => run(c) === sum(range(g.k).map(() => g.a)));
    },
    'g2-money': (p) => {
        const { level, given: g, q, choices } = p;
        if (level === 1) return g.goal ? String(range(101).find((v) => v * 100 === g.goal)) : String(range(1001).find((v) => v + g.have * 100 === 1000));
        if (level === 4) return choices.filter((c) => sum(c.split(', ').map((s) => numbers(s)[0] * numbers(s)[1])) === numbers(q)[0]);
        return String(sum(texts(p).map(Number)));
    },
    'g2-place-value': ({ level, given: g, choices, q }) => {
        if (level === 1) return String(g.n - Number(String(g.n).replace(g.digit, 0)));
        if (level === 2) return only(choices.filter((c) => Number(c) - Number(c.replace(g.d, 0)) === g.value));
        if (level === 3) return sorted(choices, q);
        return only(range(9000, 1000).filter((n) => { const [a, b, c, d] = String(n).split('').map(Number); return n > g.t * 1000 && n < g.t * 1000 + 1000 && b === g.h && c === g.z && d === (g.o === 'same' ? a : g.o); }));
    },
    'g2-times-table': ({ level, given: g }) => {
        if (level === 1) return stepOnce(g.seen);
        if (level === 2) return String(sum(range(g.a).map(() => g.b)));
        if (level === 3) return range(8, 2).flatMap((a) => range(8, 2).flatMap((b) => (a * b === g.product ? [(a - 2) * 8 + b - 2] : [])));
        const line = [0, 1, 2].map((i) => Math.floor(g.at / 3) * 3 + i).map((i) => g.cells[i]);
        return stepOnce(line);
    },
    'g2-dot-array': (p) => {
        const { level, given: g } = p;
        const n = drawn(p, 'ellipse').length;
        if (level === 1 || level === 4) return String(n);
        if (level === 2) return only(range(10).filter((v) => (g.isFirst ? n === g.cols * v : n === v * g.rows)));
        return String(g.asked ? n : drawn(p, 'ellipse', (i) => i.fill === 'b').length);
    },
    'g2-zero-one': ({ level, given: g }) => {
        if (level === 2) return only(range(100).filter((v) => { const [l, r] = g.text.replace('□', v).split(' = '); return run(l) === Number(r); }));
        if (level === 4) return only(range(20).filter((v) => g.one + v * g.best === g.total));
        let points = 0;
        g.hits.forEach((n, score) => { for (let i = 0; i < n; i++) points += score; });
        return String(points);
    },
    'g2-metres': ({ level, given: g, q, choices }) => {
        if (level === 1) return String(g.at);
        if (level === 2) return q.includes('는 몇 cm') ? String(cm(q)) : String(g.n - range(20).filter((m) => m * 100 <= g.n).at(-1) * 100);
        if (level === 3) return sorted(choices, q, cm);
        const all = perms(g.cards).map(([m, a, b]) => m * 100 + a * 10 + b);
        return String(g.isLong ? Math.max(...all) : Math.min(...all));
    },
    'g2-length-sum': ({ level, given: g, choices }) => only(choices.filter((c) => cm(c) === (level === 4 ? g.each + g.each - g.over : g.isPlus ? g.a + g.b : g.a - g.b))),
    'g2-read-time': (p) => {
        const { level, given: g, choices } = p;
        const minutes = (s) => { const [h, m = 0] = numbers(s); return s.endsWith('전') ? h * 60 - m : h * 60 + m; };
        if (level === 4) return ['가', '나', '다'].sort((a, b) => g.times[NAMES.indexOf(a)] - g.times[NAMES.indexOf(b)]);
        const face = p.figure.items.find((i) => i.t === 'ellipse' && i.rx > 20);
        const hand = p.figure.items.filter((i) => i.t === 'line' && i.x1 === face.x && i.y1 === face.y);
        const deg = (l) => (Math.atan2(l.x2 - face.x, face.y - l.y2) * 180 / Math.PI + 360) % 360;
        const minute = Math.round(deg(hand.find((l) => l.style === 'line')) / 6) % 60;
        if (level === 2) return String(minute);
        const now = Math.floor((deg(hand.find((l) => l.style === 'bold')) + 0.01) / 30) * 60 + minute;
        return only(choices.filter((c) => (minutes(c) + 720) % 720 === now % 720));
    },
    'g2-duration': ({ level, given: g, choices }) => {
        if (level === 1) return String(g.isDown ? sum([...range(60), ...range(g.m)].map(() => 1)) : g.m);
        if (level === 2) return range(12).filter((i) => i * 10 >= g.start && i * 10 < g.end);
        if (level === 3) return String(g.end - g.start);
        return only(choices.filter((c) => { const [h, m = 0] = numbers(c); return h * 60 + m + g.spent === g.end; }));
    },
    'g2-days': ({ level, given: g, q, choices }) => {
        const [a, b = 0] = numbers(q);
        if (level === 1) return String(q.includes('주일은') ? sum(range(a).map(() => DAY)) : q.includes('주일') ? DAY + b : q.includes('시간') ? 24 + b : 12 + b);
        if (level === 2) return String(range(31, 1).filter((d) => (g.first + d - 1) % DAY === g.day)[g.nth - 1]);
        if (level === 3) return String(range(24).filter((h) => h >= g.a && h < g.b + 12).length);
        let [month, day] = [g.month, g.start];
        for (let i = 0; i < g.add; i++) { day += 1; if (day > g.length) { day = 1; month += 1; } }
        return only(choices.filter((c) => c === `${month}월 ${day}일`));
    },
    'g2-pattern': ({ level, given: g }) => {
        if (level === 4) return String(Math.max(...g.list.join('').split('0').map((s) => s.length)) + 1);
        if (level === 3) { const at = g.list.indexOf(null); const step = (g.list[1] - g.list[0] + 4) % 4; return NAMES[g.options.indexOf((g.list[at - 1] + step) % 4)]; }
        const at = g.seen.indexOf(null);
        const repeat = (k, n) => g.seen.every((v, i) => i < n || !v || !g.seen[i - n] || v[k] === g.seen[i - n][k]);
        const value = (k) => { const n = [1, 2, 3, 4].find((m) => repeat(k, m) && g.seen.length >= m * 2); const same = g.seen.findIndex((v, i) => v && i % n === at % n); return g.seen[same][k]; };
        return NAMES[g.options.findIndex((o) => o[0] === value(0) && o[1] === value(1))];
    },
    'g2-sum-table': ({ level, given: g, choices }) => {
        if (level === 1) return String(range(g.b).reduce((v) => v + 1, g.a));
        if (level === 2) { const step = g.cells[1] - g.cells[0]; return choices.find((c) => (step === 0 ? c === '모두 같아요' : c === `${step}씩 커져요`)); }
        if (level === 3) return range(25).filter((i) => g.r0 + g.c0 + Math.floor(i / 5) + (i % 5) === g.total);
        return stepOnce(g.seen);
    },
    'g2-growing': (p) => {
        const { level, given: g, choices } = p;
        if (level === 3) { let seat = 0; for (let r = 1; r <= g.row; r++) for (let c = 1; c <= g.each; c++) { seat += 1; if (r === g.row && c === g.place) return String(seat); } }
        if (level === 2) return only(choices.filter((c) => g.on.slice(1).every((v, i) => v - g.on[i] === numbers(c)[0])));
        // Continues the differences: equal, or growing by one for the stairs
        const counts = [...g.counts];
        const drawnCounts = [0, 1, 2].map((i) => drawn(p, 'rect', (r) => r.x >= 14 + i * 112 - 1 && r.x < 14 + (i + 1) * 112 - 1).length);
        if (drawnCounts.join() !== counts.join()) return 'the picture is wrong';
        const bend = counts[2] - 2 * counts[1] + counts[0];
        while (counts.length < (level === 1 ? 4 : 5)) counts.push(counts.at(-1) + (counts.at(-1) - counts.at(-2)) + bend);
        return String(counts.at(-1));
    },
    'g2-draw-graph': ({ given: g }) => g.open.flatMap((c, k) => { const n = g.counts[c] ?? range(100).find((v) => sum(g.counts.map((x) => x ?? v)) === g.total); return range(n).map((r) => k * 7 + r); }),
    'g2-read-graph': (p) => {
        const { level, given: g, choices, q } = p;
        // Heights read from the marks in the picture
        const marks = p.figure.items.filter((i) => i.t === 'ellipse' || i.t === 'line');
        const isCross = marks.length === 2 * sum(g.counts);
        const heights = g.names.map((_, c) => marks.filter((i) => { const x = i.x ?? (i.x1 + i.x2) / 2; return Math.abs(x - 73 - c * 70) < 5; }).length / (isCross ? 2 : 1));
        const total = sum(heights);
        const most = g.names[heights.indexOf(Math.max(...heights))];
        const least = g.names[heights.indexOf(Math.min(...heights))];
        if (level === 1) return q.includes('많은') ? most : least;
        if (level === 2) return String(g.isTotal ? total : heights[g.a] - heights[g.b]);
        if (level === 3) return g.names.filter((_, i) => (g.isMore ? heights[i] > g.limit : heights[i] < g.limit));
        return choices.filter((c) => [`가장 많은 것은 ${most}이다`, `가장 적은 것은 ${least}이다`, `조사한 학생은 모두 ${total}명이다`].includes(c));
    },
};

