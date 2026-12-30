import { arrow, card, circle, clock, column, curve, dots, ellipse, frac, grid, LABELS, line, numberLine, pie, poly, rect, ruler, scene, strip, table, tenBlocks, text } from '../draw.js';
import { mixChoices, range, sum } from '../numbers.js';

const digitsOf = (n) => String(n).padStart(3, '0').split('').map(Number);
const carriesOf = (a, b) => { let [n, carry] = [0, 0]; for (const k of [1, 10, 100]) { carry = Math.floor(a / k) % 10 + Math.floor(b / k) % 10 + carry > 9 ? 1 : 0; n += carry; } return n; };
const borrowsOf = (a, b) => carriesOf(a - b, b);
const calcScene = (built, extra = {}) => scene(built.w + 20, built.h + 12, built.items, { mm: Math.min(60, built.w / 3.4), px: Math.round(built.w * 1.35), ...extra });

// --- 덧셈과 뺄셈
const blockSum = {
    id: 'g3-block-sum', name: '수 모형으로 더하고 빼기', levels: [1, 2],
    generate: (rand, level) => {
        const isPlus = level === 1 || rand.bool();
        const [a, b] = rand.until(() => [rand.int(112, 498), rand.int(112, 389)], ([x, y]) => (isPlus ? x + y < 1000 && carriesOf(x, y) === level : x - y > 20 && borrowsOf(x, y) >= 1 && borrowsOf(x, y) <= 2));
        const answer = isPlus ? a + b : a - b;
        const one = tenBlocks(6, 74, digitsOf(a), 6.4);
        const two = tenBlocks(6, 156, digitsOf(b), 6.4);
        const op = isPlus ? '+' : '-';
        return {
            q: isPlus ? `수 모형을 합하면 얼마일까요?` : `수 모형에서 ${b}만큼 덜어 내면 얼마가 남을까요?`, input: 'number',
            figure: isPlus ? scene(320, 164, [...one.items, ...two.items, text(290, 42, a, { size: 16 }), text(290, 124, b, { size: 16 })], { mm: 76, px: 420 }) : scene(320, 82, [...one.items, text(290, 42, a, { size: 16 })], { mm: 76, px: 420 }),
            given: { a, b, op }, solution: String(answer), ans: String(answer), exp: isPlus ? `낱개 ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}처럼 같은 모형끼리 모으고, 10개가 되면 윗자리로 바꿔요. ${a} + ${b} = ${answer}이에요.` : `모자라면 윗자리 모형 1개를 아랫자리 10개로 바꿔요. ${a} - ${b} = ${answer}이에요.`,
            hint: isPlus ? '같은 모형이 10개가 되면 무엇으로 바꿀 수 있을까요?' : '낱개부터 덜어 내 보세요. 모자라면 십 모형 1개를 바꾸세요.',
        };
    },
};
const columnGap = {
    id: 'g3-column-gap', name: '세로셈의 빈칸', levels: [2, 3, 4],
    generate: (rand, level) => {
        const isPlus = level === 2 || (level === 4 && rand.bool());
        const [a, b] = rand.until(() => [rand.int(213, 987), rand.int(113, 789)], ([x, y]) => (isPlus ? x + y < 1000 && carriesOf(x, y) >= 1 : x - y >= 100 && borrowsOf(x, y) >= 1));
        const rows = [a, b, isPlus ? a + b : a - b].map(String);
        const spots = rand.until(() => range(level === 4 ? 2 : 1).map(() => [rand.int(0, level === 4 ? 2 : 1), rand.int(0, 2)]), (s) => s.length === 1 || s[0][1] !== s[1][1]);
        const shown = rows.map((row, r) => [...row].map((d, c) => (r === spots[0][0] && c === spots[0][1] ? '?' : spots[1] && r === spots[1][0] && c === spots[1][1] ? '□' : d)).join(''));
        const answer = rows[spots[0][0]][spots[0][1]];
        return { q: '세로셈의 ?에 알맞은 숫자를 쓰세요.', input: 'number', figure: calcScene(column(10, 6, shown, isPlus ? '+' : '-', { cell: 36 })), given: { shown, isPlus }, solution: answer, ans: answer, exp: `${rows[0]} ${isPlus ? '+' : '-'} ${rows[1]} = ${rows[2]}이에요. ${isPlus ? '받아올림' : '받아내림'}이 있는 자리를 조심하세요.`, hint: `일의 자리부터 보며 ${isPlus ? '윗자리로 받아올렸는지' : '윗자리에서 받아내렸는지'} 살펴보세요.` };
    },
};
const fixSum = {
    id: 'g3-fix-sum', name: '잘못 계산한 곳 고치기', levels: [2, 3],
    generate: (rand, level) => {
        const isPlus = level === 2;
        const [a, b, wrong] = rand.until(() => {
            const x = level === 3 && rand.bool() ? rand.int(3, 9) * 100 + rand.int(1, 8) : rand.int(203, 899);
            const y = rand.int(118, 688);
            const [p, q] = [digitsOf(x), digitsOf(y)];
            // Forgotten carry, or the smaller digit taken from the larger one
            const w = isPlus ? Number(p.map((d, i) => (d + q[i]) % 10).join('')) + (p[0] + q[0] > 9 ? 1000 : 0) : Number(p.map((d, i) => Math.abs(d - q[i])).join(''));
            return [x, y, w];
        }, ([x, y, w]) => (isPlus ? x + y < 1000 && carriesOf(x, y) >= 1 && w !== x + y : x - y >= 100 && borrowsOf(x, y) >= 1 && w !== x - y && w >= 100));
        const op = isPlus ? '+' : '-';
        const answer = isPlus ? a + b : a - b;
        const built = column(10, 6, [a, b, wrong], op, { cell: 34 });
        const right = column(190, 6, [a, b, answer], op, { cell: 34, tone: 'help' });
        return { q: '잘못 계산했어요. 바르게 계산한 값을 쓰세요.', input: 'number', figure: scene(340, built.h + 12, [...built.items, line(24, 78, built.w - 4, 108, 'thin'), line(24, 108, built.w - 4, 78, 'thin')], { mm: 74, px: 420, after: right.items }), given: { a, b, op, wrong }, solution: String(answer), ans: String(answer), exp: isPlus ? `받아올린 1을 더하지 않았어요. ${a} + ${b} = ${answer}이에요.` : `자리마다 큰 숫자에서 작은 숫자를 뺐어요. 윗자리에서 받아내리면 ${a} - ${b} = ${answer}이에요.`, hint: isPlus ? '한 자리의 합이 10이거나 10보다 크면 윗자리로 1을 보내야 해요.' : `일의 자리 ${a % 10}에서 ${b % 10}을 뺄 수 있는지부터 보세요.` };
    },
};
const estimate = {
    id: 'g3-estimate', name: '어림해서 고르기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const near = (h, side) => h * 100 + side * rand.int(1, 15);
        if (level === 1) {
            const [h, k] = [rand.int(2, 5), rand.int(1, 4)];
            const isPlus = rand.bool() || h <= k;
            const [a, b] = [near(h, rand.pick([1, -1])), near(k, rand.pick([1, -1]))];
            const answer = (isPlus ? h + k : h - k) * 100;
            return { q: `${a} ${isPlus ? '+' : '-'} ${b}를 몇백으로 어림하면 얼마쯤일까요?`, input: 'choice', choices: rand.shuffle([answer, answer + 100, answer + 200, answer > 100 ? answer - 100 : answer + 300].map((v) => `${v}쯤`)), figure: (() => { const l = numberLine(20, 24, 320, 0, 1000, range(11).map((i) => [i * 100, i % 2 ? undefined : i * 100]), 12); return scene(360, 56, l.items, { mm: 78, px: 460 }); })(), given: { a, b, isPlus }, solution: `${answer}쯤`, ans: `${answer}쯤`, exp: `${a}은 ${h * 100}쯤, ${b}은 ${k * 100}쯤이므로 ${answer}쯤이에요.`, hint: '각 수가 몇백에 가까운지 먼저 찾아보세요.' };
        }
        const goal = rand.int(4, 8);
        const make = (isMore, isPlus) => { const k = isPlus ? rand.int(1, goal - 1) : rand.int(1, 9 - goal); const s = isMore ? 1 : -1; return isPlus ? `${near(goal - k, s)} + ${near(k, s)}` : `${near(goal + k, s)} - ${near(k, -s)}`; };
        const n = rand.int(2, 3);
        const signs = level === 2 ? [true, true, true, true, true] : rand.shuffle([true, true, false, false, false]);
        const all = rand.until(() => signs.map((isPlus, i) => [make(i < n, isPlus), i < n]), (list) => new Set(list.map(([e]) => e)).size === 5);
        const choices = rand.shuffle(all.map(([e]) => e));
        const solution = choices.filter((c) => all.find(([e]) => e === c)[1]);
        return { q: `계산 결과가 ${goal * 100}보다 큰 식을 모두 누르세요. 어림해서 찾아보세요.`, input: 'pick', choices, given: { goal: goal * 100 }, solution, ans: solution.join(' / '), exp: '두 수를 몇백으로 어림하고, 그보다 큰지 작은지 보면 계산하지 않아도 알 수 있어요.', hint: '각 수가 몇백에 가까운지, 그보다 큰지 작은지 보세요.' };
    },
};
const bend = (x1, x2, y, label, up = true) => { const m = (x1 + x2) / 2; return [curve(`M${x1},${y} Q${m},${y + (up ? -26 : 26)} ${x2},${y}`, 'none', 'thin'), text(m, y + (up ? -24 : 24), label, { size: 13 })]; };
const roads = {
    id: 'g3-roads', name: '길 그림에서 거리 구하기', levels: [2, 3, 4],
    generate: (rand, level) => {
        const [p, q, r] = rand.until(() => range(3).map(() => rand.int(105, 440)), (v) => sum(v) < 999 && carriesOf(v[0], v[1]) > 0);
        const names = ['집', '학교', '공원', '시장'];
        const w = 300 / (p + q + (level === 4 ? r : 0));
        const xs = [20, 20 + p * w, 20 + (p + q) * w, ...(level === 4 ? [320] : [])];
        const road = [line(20, 66, 320, 66, 'bold'), ...xs.map((x) => circle(x, 66, 5, 'dark')), ...xs.map((x, i) => text(x, level === 4 ? 122 : 84, names[i], { size: 14 })), ...(level === 4 ? xs.map((x) => line(x, 70, x, 112, 'thin')) : [])];
        const show = (items, more) => scene(340, level === 4 ? 134 : 96, [...road, ...items], { mm: 78, px: 460, ...more });
        if (level < 4) {
            const isSum = level === 2;
            const answer = isSum ? p + q : q;
            return { q: isSum ? '집에서 학교를 지나 공원까지 가는 거리는 몇 m일까요?' : '학교에서 공원까지의 거리는 몇 m일까요?', input: 'number', unit: 'm', figure: show(isSum ? [...bend(xs[0], xs[1], 58, `${p}m`), ...bend(xs[1], xs[2], 58, `${q}m`)] : [...bend(xs[0], xs[1], 58, `${p}m`), ...bend(xs[0], xs[2], 40, `${p + q}m`)]), given: isSum ? { p, q } : { p, all: p + q }, solution: String(answer), ans: `${answer}m`, exp: isSum ? `${p} + ${q} = ${answer}이에요.` : `전체 거리에서 집~학교를 빼면 ${p + q} - ${p} = ${answer}이에요.`, hint: isSum ? '두 길을 이으면 전체 길이 돼요.' : '전체에서 아는 부분을 빼 보세요.' };
        }
        const [ac, bd, ad] = [p + q, q + r, p + q + r];
        return { q: '학교에서 공원까지의 거리는 몇 m일까요?', input: 'number', unit: 'm', figure: show([...bend(xs[0], xs[2], 58, `${ac}m`), ...bend(xs[1], xs[3], 74, `${bd}m`, false), ...bend(xs[0], xs[3], 38, `${ad}m`)], { after: [line(xs[1], 66, xs[2], 66, 'help')] }), given: { ac, bd, ad }, solution: String(q), ans: `${q}m`, exp: `${ac} + ${bd} = ${ac + bd}에는 학교~공원이 두 번 들어 있어요. ${ac + bd} - ${ad} = ${q}이에요.`, hint: '아래와 위의 짧은 두 거리를 더하면 두 번 더해지는 곳이 어디일까요?' };
    },
};

// --- 평면도형
const pointName = (p, q, name) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); const [nx, ny] = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d]; const s = ny < 0 ? -1 : 1; return text(p[0] + nx * 16 * s, p[1] + ny * 16 * s, name, { size: 14 }); };
const lineCard = (kind, a, b, names = ['ㄱ', 'ㄴ']) => {
    // kind: 0 segment, 1 ray from a, 2 ray from b, 3 line
    const d = [b[0] - a[0], b[1] - a[1]];
    const far = (p, s) => { let k = 0; while (k < 3 && [0, 1].every((i) => p[i] + s * d[i] * (k + 0.05) >= 6 && p[i] + s * d[i] * (k + 0.05) <= [144, 94][i])) k += 0.05; return [p[0] + s * d[0] * k, p[1] + s * d[1] * k]; };
    const from = kind === 2 || kind === 3 ? far(a, -1) : a;
    const to = kind === 1 || kind === 3 ? far(b, 1) : b;
    return [line(...from, ...to), circle(...a, 3.5, 'dark'), circle(...b, 3.5, 'dark'), pointName(a, b, names[0]), pointName(b, a, names[1])];
};
const LINE_NAMES = ['선분 ㄱㄴ', '반직선 ㄱㄴ', '반직선 ㄴㄱ', '직선 ㄱㄴ'];
const PLACES = [[[45, 50], [105, 50]], [[105, 50], [45, 50]], [[45, 68], [105, 32]], [[105, 32], [45, 68]], [[48, 30], [102, 66]], [[102, 66], [48, 30]]];
const rays = {
    id: 'g3-rays', name: '선분, 반직선, 직선', levels: [1, 2],
    generate: (rand, level) => {
        if (level === 1) {
            const target = rand.int(0, 2);
            const kinds = [[0], [1, 2], [3]];
            const n = rand.int(2, 3);
            const others = [0, 1, 2].filter((k) => k !== target);
            const items = rand.shuffle([...range(n).map(() => [true, lineCard(rand.pick(kinds[target]), ...rand.pick(PLACES))]), ...others.map((k) => [false, lineCard(rand.pick(kinds[k]), ...rand.pick(PLACES))]), [false, [curve('M30,66 Q70,10 118,58', 'none'), circle(30, 66, 3.5, 'dark'), circle(118, 58, 3.5, 'dark')]]]);
            const solution = items.flatMap(([isRight], i) => (isRight ? [LABELS[i]] : []));
            const name = ['선분', '반직선', '직선'][target];
            return { q: `${name}을 모두 누르세요.`, input: 'pick', choices: items.map(([, item], i) => card(LABELS[i], 150, 100, item)), given: { name }, solution, ans: solution.join(', '), exp: ['두 점을 곧게 이은 선이 선분이에요. 양쪽에 끝이 있어요.', '한 점에서 시작해 한쪽으로 끝없이 늘인 곧은 선이 반직선이에요.', '양쪽으로 끝없이 늘인 곧은 선이 직선이에요.'][target], hint: '선이 점에서 끝나는지, 점을 지나 계속 가는지 양쪽을 다 살펴보세요.' };
        }
        const spot = rand.pick(PLACES);
        const kinds = rand.shuffle([0, 1, 2, 3]);
        const target = rand.pick([0, 1, 1, 2, 2, 3]);
        const label = LABELS[kinds.indexOf(target)];
        return { q: `${LINE_NAMES[target]}을 고르세요.`, input: 'choice', choices: kinds.map((k, i) => card(LABELS[i], 150, 100, lineCard(k, ...spot))), given: { kinds, target }, solution: label, ans: label, exp: target === 0 ? '선분은 두 점에서 끝나요.' : target === 3 ? '직선은 양쪽으로 끝없이 늘어나요.' : `이름의 첫 글자인 점 ${LINE_NAMES[target][4]}에서 시작해 점 ${LINE_NAMES[target][5]}을 지나 늘어나요.`, hint: '반직선은 이름의 첫 글자가 시작하는 점이에요.' };
    },
};
const angleOf = (u, v) => Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI;
const cornerMark = (o, u, v, style = 'help') => { const n = (w) => [w[0] / Math.hypot(...w) * 11, w[1] / Math.hypot(...w) * 11]; const [a, b] = [n(u), n(v)]; return [line(o[0] + a[0], o[1] + a[1], o[0] + a[0] + b[0], o[1] + a[1] + b[1], style), line(o[0] + b[0], o[1] + b[1], o[0] + a[0] + b[0], o[1] + a[1] + b[1], style)]; };
const rightAngles = {
    id: 'g3-right-angles', name: '직각 찾기', levels: [1, 2],
    generate: (rand, level) => {
        const make = (isRight) => {
            const spin = level === 1 ? rand.pick([0, 90, 180, 270]) : rand.pick([20, 35, 50, 110, 130, 155, 200, 230, 290, 320]);
            const gap = isRight ? 90 : rand.pick([40, 55, 65, 120, 135, 150]);
            const [m, n] = [rand.int(38, 60), rand.int(38, 60)];
            const rad = (d) => d * Math.PI / 180;
            const [u, v] = [[m * Math.cos(rad(spin)), m * Math.sin(rad(spin))], [n * Math.cos(rad(spin + gap)), n * Math.sin(rad(spin + gap))]];
            const [lx, ly] = [Math.min(0, u[0], v[0]), Math.min(0, u[1], v[1])];
            const [hx, hy] = [Math.max(0, u[0], v[0]), Math.max(0, u[1], v[1])];
            const o = [60 - (lx + hx) / 2, 60 - (ly + hy) / 2];
            return [line(...o, o[0] + u[0], o[1] + u[1]), line(...o, o[0] + v[0], o[1] + v[1])];
        };
        const n = rand.int(2, 3);
        const items = rand.shuffle(range(6).map((i) => [i < n, make(i < n)]));
        const solution = items.flatMap(([isRight], i) => (isRight ? [LABELS[i]] : []));
        return { q: '직각을 모두 누르세요.', input: 'pick', choices: items.map(([, item], i) => card(LABELS[i], 120, 120, item)), given: {}, solution, ans: solution.join(', '), exp: '종이를 반듯하게 두 번 접었을 때 생기는 각이 직각이에요. 변이 길거나 기울어져 있어도 직각일 수 있어요.', hint: '종이의 반듯한 모서리를 돌려서 대어 본다고 생각해 보세요.' };
    },
};
const isConvex = (p) => { const n = p.length; const s = p.map((a, i) => { const [b, c] = [p[(i + 1) % n], p[(i + 2) % n]]; return Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])); }); return s.every((v) => v !== 0 && v === s[0]); };
const cornersOf = (p) => p.filter((o, i) => { const [a, b] = [p[(i + 1) % p.length], p[(i + p.length - 1) % p.length]]; return (a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1]) === 0; });
const isClear = (p) => p.every((o, i) => { const [a, b] = [p[(i + 1) % p.length], p[(i + p.length - 1) % p.length]]; const deg = angleOf([a[0] - o[0], a[1] - o[1]], [b[0] - o[0], b[1] - o[1]]); return deg === 90 || Math.abs(deg - 90) > 12 || Math.abs(deg - 90) < 1e-6; });
const countAngles = {
    id: 'g3-count-angles', name: '도형 안의 직각 세기', levels: [2, 3],
    generate: (rand, level) => {
        const make = () => {
            const want = rand.pick([1, 1, 2, 2, 4, 0]);
            return rand.until(() => range(rand.pick([3, 4, 4, 4])).map(() => [rand.int(0, 5), rand.int(0, 5)]), (p) => isConvex(p) && isClear(p) && cornersOf(p).length === (p.length === 3 ? Math.min(want, 1) : want));
        };
        const shapes = level === 2 ? [make()] : [make(), make()];
        const answer = sum(shapes.map((p) => cornersOf(p).length));
        const at = (p, k) => p.map(([x, y]) => [12 + (x + k * 6.5) * 24, 12 + y * 24]);
        const w = shapes.length * 156 - (shapes.length - 1) * 12;
        return { q: `${level === 2 ? '도형에는' : '두 도형에는 모두'} 직각이 몇 개 있을까요?`, input: 'number', unit: '개', figure: scene(w, 146, shapes.flatMap((p, k) => [...grid(12 + k * 156, 12, 24, 5, 5), poly(at(p, k), 'soft')]), { mm: level === 2 ? 40 : 70, px: level === 2 ? 220 : 400, after: shapes.flatMap((p, k) => { const q = at(p, k); return p.flatMap((o, i) => (cornersOf(p).includes(o) ? cornerMark(q[i], [q[(i + 1) % q.length][0] - q[i][0], q[(i + 1) % q.length][1] - q[i][1]], [q[(i + q.length - 1) % q.length][0] - q[i][0], q[(i + q.length - 1) % q.length][1] - q[i][1]]) : [])); }) }), given: { shapes }, solution: String(answer), ans: `${answer}개`, exp: `꼭짓점마다 직각인지 살펴보면 직각은 ${answer}개예요.`, hint: '꼭짓점을 하나씩 짚으며 종이의 반듯한 모서리와 같은지 보세요.' };
    },
};
// Corners on a 6 x 6 board
const RECTS = [[[1, 1], [5, 1], [5, 4], [1, 4]], [[0, 2], [6, 2], [6, 4], [0, 4]], [[2, 0], [4, 0], [4, 5], [2, 5]], [[2, 0], [6, 4], [4, 6], [0, 2]], [[0, 3], [3, 0], [5, 2], [2, 5]]];
const SQUARES = [[[1, 1], [5, 1], [5, 5], [1, 5]], [[3, 0], [6, 3], [3, 6], [0, 3]], [[1, 0], [6, 1], [5, 6], [0, 5]], [[2, 1], [5, 1], [5, 4], [2, 4]]];
const NOT_RECT = [[[1, 1], [4, 1], [6, 5], [0, 5]], [[0, 5], [2, 1], [6, 1], [4, 5]], [[1, 0], [5, 1], [6, 5], [0, 4]], [[3, 0], [5, 3], [3, 6], [1, 3]], [[0, 1], [6, 1], [4, 5], [0, 5]]];
const RIGHT = [[[1, 1], [1, 5], [6, 5]], [[0, 1], [5, 1], [5, 5]], [[3, 0], [6, 3], [1, 2]], [[0, 3], [4, 1], [6, 5]], [[1, 5], [3, 1], [5, 2]]];
const NOT_RIGHT = [[[0, 5], [6, 5], [3, 0]], [[0, 4], [6, 5], [2, 1]], [[1, 1], [6, 3], [0, 5]], [[0, 1], [6, 1], [5, 4]]];
const named = {
    id: 'g3-named-shapes', name: '이름에 맞는 도형 고르기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const [name, right, wrong] = [
            ['직각삼각형', rand.shuffle(RIGHT.filter((p) => cornersOf(p).length === 1)).slice(0, rand.int(2, 3)), rand.shuffle(NOT_RIGHT.filter((p) => cornersOf(p).length === 0 && isClear(p))).slice(0, 3)],
            ['직사각형', [...rand.shuffle(RECTS).slice(0, 2), rand.pick(SQUARES)], rand.shuffle(NOT_RECT).slice(0, 2)],
            ['정사각형', rand.shuffle(SQUARES).slice(0, 2), [NOT_RECT[3], ...rand.shuffle(RECTS).slice(0, 2)]],
        ][level - 1];
        const all = rand.shuffle([...right.map((p) => [true, p]), ...wrong.map((p) => [false, p])]);
        const solution = all.flatMap(([ok], i) => (ok ? [LABELS[i]] : []));
        return { q: `${name}을 모두 누르세요.`, input: 'pick', choices: all.map(([, p], i) => card(LABELS[i], 132, 132, [...grid(12, 12, 18, 6, 6), poly(p.map(([x, y]) => [12 + x * 18, 12 + y * 18]), 'soft')])), given: { name, shapes: all.map(([, p]) => p) }, solution, ans: solution.join(', '), exp: ['한 각이 직각인 삼각형이 직각삼각형이에요.', '네 각이 모두 직각이면 직사각형이에요. 정사각형도 직사각형이에요.', '네 각이 모두 직각이고 네 변의 길이가 모두 같아야 정사각형이에요.'][level - 1], hint: '이름의 뜻을 떠올리고, 기울어진 도형도 직각이 몇 개인지 세어 보세요.' };
    },
};
const joinPoint = {
    id: 'g3-join-point', name: '어느 점과 이을까요?', levels: [2, 3],
    generate: (rand, level) => {
        const pick = () => [rand.int(0, 6), rand.int(0, 5)];
        const isDone = (p, square) => isConvex(p) && (level === 2 ? cornersOf(p).length === 1 : cornersOf(p).length === 4 && (!square || Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) === Math.hypot(p[1][0] - p[2][0], p[1][1] - p[2][1])));
        const square = level === 3 && rand.bool();
        const [fixed, answer] = rand.until(() => {
            const [a, b] = [pick(), pick()];
            const d = [b[0] - a[0], b[1] - a[1]];
            if (level === 2) { const k = rand.pick([1, -1]); const m = rand.pick([1, 0.5]); return [[a, b], [a[0] - d[1] * k * m, a[1] + d[0] * k * m]]; }
            const m = square ? 1 : rand.pick([0.5, 2]);
            const c = [b[0] - d[1] * m, b[1] + d[0] * m];
            return [[a, b, c], [a[0] - d[1] * m, a[1] + d[0] * m]];
        }, ([f, p]) => [...f, p].every(([x, y]) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x <= 6 && y >= 0 && y <= 5) && Math.hypot(f[0][0] - f[1][0], f[0][1] - f[1][1]) >= 2 && isDone([...f, p], square));
        const free = range(42).map((i) => [i % 7, Math.floor(i / 7)]).filter((p) => [...fixed, answer].every((q) => q.join() !== p.join()) && !cornersOf([...fixed, p]).length === (level === 2) && !isDone([...fixed, p], false) && (level === 3 || isConvex([...fixed, p])));
        const others = rand.shuffle(free).slice(0, 3);
        const points = rand.shuffle([answer, ...others]);
        const names = ['㉠', '㉡', '㉢', '㉣'];
        const at = ([x, y]) => [24 + x * 36, 22 + y * 36];
        const label = names[points.indexOf(answer)];
        const name = level === 2 ? '직각삼각형' : square ? '정사각형' : '직사각형';
        return { q: `${name}을 완성하려면 어느 점과 이어야 할까요?`, input: 'choice', choices: names, figure: scene(264, 226, [...range(42).map((i) => circle(...at([i % 7, Math.floor(i / 7)]), 1.6, 'dark')), ...fixed.slice(1).map((p, i) => line(...at(fixed[i]), ...at(p), 'bold')), ...points.flatMap((p, i) => [circle(...at(p), 5, 'mark'), text(at(p)[0] + 14, at(p)[1] - 8, names[i], { size: 15, bold: true })])], { mm: 56, px: 340, after: [line(...at(fixed.at(-1)), ...at(answer), 'help'), line(...at(answer), ...at(fixed[0]), 'help')] }), given: { fixed, points, name }, solution: label, ans: label, exp: `${label}과 이으면 ${level === 2 ? '한 각이 직각' : '네 각이 모두 직각'}이 돼요.`, hint: '이은 뒤 직각이 생기는 꼭짓점이 어디일지 먼저 짚어 보세요.' };
    },
};
const countRects = {
    id: 'g3-count-rects', name: '크고 작은 사각형의 수', levels: [3, 4],
    generate: (rand, level) => {
        const [r, c, isSquare] = rand.pick(level === 3 ? [[1, 3, false], [1, 4, false], [2, 2, false], [2, 2, true], [2, 3, true]] : [[2, 3, false], [3, 2, false], [3, 3, true], [2, 4, true], [3, 4, true]]);
        const [cw, ch] = isSquare ? [44, 44] : [rand.pick([50, 60]), rand.pick([36, 40])];
        const kinds = range(r, 1).flatMap((h) => range(c, 1).filter((w) => !isSquare || w === h).map((w) => [w * h, (r - h + 1) * (c - w + 1)]));
        const answer = sum(kinds.map(([, n]) => n));
        const bySize = [...new Set(kinds.map(([s]) => s))].sort((a, b) => a - b).map((s) => `${s}칸짜리 ${sum(kinds.filter(([v]) => v === s).map(([, n]) => n))}개`);
        return { q: `크고 작은 ${isSquare ? '정사각형' : '직사각형'}은 모두 몇 개일까요?${isSquare ? '' : ' 정사각형 모양이 있으면 그것도 세어요.'}`, input: 'number', unit: '개', figure: scene(c * cw + 24, r * ch + 24, range(r * c).map((i) => rect(12 + (i % c) * cw, 12 + Math.floor(i / c) * ch, cw, ch, 'white')), { mm: 44, px: 280 }), given: { r, c, isSquare }, solution: String(answer), ans: `${answer}개`, exp: `${bySize.join(', ')}이므로 모두 ${answer}개예요.`, hint: '1칸짜리, 2칸짜리처럼 크기별로 나누어 세어 보세요.' };
    },
};

// --- 나눗셈 (나머지 없음)
const THINGS = [['딸기', '접시'], ['사탕', '봉지'], ['구슬', '주머니'], ['귤', '바구니']];
const isVowel = (w) => (w.charCodeAt(w.length - 1) - 0xac00) % 28 === 0;
const share = {
    id: 'g3-share', name: '똑같이 나누기', levels: [1, 2],
    generate: (rand, level) => {
        const [k, each] = rand.until(() => [rand.int(2, 6), rand.int(2, 8)], ([a, b]) => a !== b && (level === 1 ? a * b <= 12 : a * b > 12 && a * b <= 30));
        const total = k * each;
        const [thing, box] = rand.pick(THINGS);
        const perRow = [10, 8, 9, 7].find((n) => n !== each && n !== k);
        const h = Math.ceil(total / perRow) * 28;
        const w = 320 / k;
        return { q: `${thing} ${total}개를 ${box} ${k}개에 똑같이 나누어 담으면 한 ${box}에 몇 개씩일까요?`, input: 'number', unit: '개', figure: scene(330, h + 86, [...range(total).map((i) => circle(24 + (i % perRow) * 30 + (Math.floor(i / perRow) % 2) * 10, 18 + Math.floor(i / perRow) * 28, 9, 'c')), ...range(k).map((i) => ellipse(5 + w * (i + 0.5), h + 48, w * 0.44, 30, 'white'))], { mm: 74, px: 420, after: range(k).flatMap((i) => range(each).map((j) => circle(5 + w * (i + 0.5) + ((j % 3) - 1) * Math.min(14, w * 0.2), h + 36 + Math.floor(j / 3) * 12, 5, 'c'))) }), given: { total, k }, solution: String(each), ans: `${each}개`, exp: `${total} ÷ ${k} = ${each}이에요. ${each}개씩 ${k}곳이면 ${total}개예요.`, hint: `${box}마다 한 개씩 차례로 담아 보세요.` };
    },
};
const takeAway = {
    id: 'g3-take-away', name: '묶어 덜어 내기', levels: [1, 2],
    generate: (rand, level) => {
        const [b, n] = rand.until(() => [rand.int(3, 9), rand.int(3, 6)], ([x, y]) => x !== y && (level === 1 || x * y <= 36));
        const total = b * n;
        if (level === 1) return { q: `${total}${range(n).map(() => ` - ${b}`).join('')} = 0을 나눗셈식으로 쓰면 ${total} ÷ ${b} = □예요. □에 알맞은 수를 쓰세요.`, input: 'number', given: { total, b }, solution: String(n), ans: String(n), exp: `${total}에서 ${b}을 ${n}번 빼면 0이 되므로 ${total} ÷ ${b} = ${n}이에요.`, hint: '같은 수를 몇 번 뺐는지 세어 보세요.' };
        const l = numberLine(20, 58, 310, 0, total, range(total + 1).map((v) => [v, v % b === 0 ? v : undefined]), 12);
        return { q: `수직선을 보고 ${total} ÷ ${b}의 몫을 구하세요.`, input: 'number', figure: scene(350, 88, [...l.items, ...range(n).map((i) => curve(`M${l.at(total - i * b)},50 Q${l.at(total - (i + 0.5) * b)},8 ${l.at(total - (i + 1) * b)},50`, 'none')), ...range(n).flatMap((i) => arrow(l.at(total - (i + 1) * b) + 5, 40, l.at(total - (i + 1) * b), 50).slice(1))], { mm: 78, px: 480 }), given: { total, b }, solution: String(n), ans: String(n), exp: `${total}에서 ${b}씩 ${n}번 거꾸로 뛰면 0이 되므로 몫은 ${n}이에요.`, hint: '0에 닿을 때까지 몇 번 뛰었는지 세어 보세요.' };
    },
};
const packs = (each, n, extra = 0, w = 200) => {
    const cols = Math.min(4, n);
    const s = Math.min(48, (w - 10) / cols);
    const rows = Math.ceil(n / cols);
    return [...range(n).flatMap((g) => { const [x, y] = [6 + (g % cols) * s, 6 + Math.floor(g / cols) * 48]; return [rect(x, y, s - 5, 43, 'none'), ...range(each).map((i) => circle(x + s / 2 - 13 + (i % 3) * 11, y + 9 + Math.floor(i / 3) * 12, 4.5, 'a'))]; }), ...range(extra).map((i) => circle(14 + i * 14, 14 + rows * 48, 4.5, 'b'))];
};
const storyPicture = {
    id: 'g3-division-story', name: '나눗셈 이야기와 그림', levels: [2, 3],
    generate: (rand, level) => {
        const [each, n] = rand.until(() => [rand.int(2, 7), rand.int(2, 7)], ([a, b]) => a !== b && a * b >= 10 && a * b <= 28);
        const total = each * n;
        const [thing, box] = rand.pick(THINGS);
        const [groups, shares] = [`${thing} ${total}개를 한 ${box}에 ${each}개씩 담기`, `${thing} ${total}개를 ${box} ${each}개에 똑같이 나누어 담기`];
        const isGroup = rand.bool();
        const right = isGroup ? [each, n, 0] : [n, each, 0];
        if (level === 2) {
            const all = rand.shuffle([[each, n, 0], [n, each, 0], isGroup ? [each, n - 1, each] : [n, each - 1, n]].filter(([, k]) => k > 0));
            const label = LABELS[all.findIndex((v) => v.join() === right.join())];
            return { q: `"${isGroup ? groups : shares}"에 알맞은 그림을 고르세요.`, input: 'choice', choices: all.map(([e, k, x], i) => card(LABELS[i], 204, 128, packs(e, k, x))), given: { all, each, total, isGroup }, solution: label, ans: label, exp: isGroup ? `${each}개씩 묶으면 ${n}묶음이 돼요.` : `${each}곳에 똑같이 나누면 한 곳에 ${n}개씩이에요.`, hint: `${each}이 ${box}의 수인지, 한 ${box}에 담는 수인지 살펴보세요.` };
        }
        const answer = isGroup ? groups : shares;
        return { q: '그림에 알맞은 이야기를 고르세요.', input: 'choice', choices: rand.shuffle([groups, shares]), figure: scene(204, 128, packs(...right), { mm: 60, px: 320 }), given: { right, each, isGroup }, solution: answer, ans: answer, exp: isGroup ? `한 묶음에 ${each}개씩 들어 있어요.` : `묶음이 ${each}개이고 한 묶음에 ${n}개씩 들어 있어요.`, hint: `그림에서 ${each}이 묶음의 수인지, 한 묶음에 든 수인지 찾아보세요.` };
    },
};
const inverse = {
    id: 'g3-inverse', name: '곱셈식과 나눗셈식', levels: [2, 3],
    generate: (rand, level) => {
        const [a, b] = rand.until(() => [rand.int(3, 9), rand.int(3, 9)], ([x, y]) => x !== y);
        const total = a * b;
        if (level === 2) {
            const right = rand.shuffle([`${a} × ${b} = ${total}`, `${total} ÷ ${b} = ${a}`, `${total} ÷ ${a} = ${b}`]).slice(0, rand.int(2, 3));
            const wrong = rand.shuffle([`${a} ÷ ${total} = ${b}`, `${total} - ${a} = ${b}`, `${b} ÷ ${total} = ${a}`, `${a} + ${b} = ${total}`]).slice(0, 5 - right.length);
            const choices = rand.shuffle([...right, ...wrong]);
            const solution = choices.filter((c) => right.includes(c));
            return { q: '그림에 알맞은 식을 모두 누르세요.', input: 'pick', choices, figure: scene(a * 22 + 20, b * 22 + 16, dots(21, 19, b, a, { gap: 22 }), { mm: 24 + a * 4, px: a * 26 + 40 }), given: { a, b }, solution, ans: solution.join(' / '), exp: `${a}개씩 ${b}줄이면 ${total}개예요. 곱셈식 하나로 나눗셈식 두 개를 만들 수 있어요.`, hint: '전체 수, 한 줄의 수, 줄의 수를 먼저 찾아보세요.' };
        }
        const [equation, answer, how] = rand.pick([[`□ ÷ ${a} = ${b}`, total, `${a} × ${b} = ${total}`], [`${total} ÷ □ = ${b}`, a, `${b} × ${a} = ${total}`], [`□ × ${b} = ${total}`, a, `${total} ÷ ${b} = ${a}`]]);
        return { q: `${equation}에서 □에 알맞은 수를 쓰세요.`, input: 'number', given: { equation }, solution: String(answer), ans: String(answer), exp: `${how}이므로 □는 ${answer}이에요.`, hint: '나눗셈식을 곱셈식으로 바꾸어 생각해 보세요.' };
    },
};
const twoStep = {
    id: 'g3-division-two-step', name: '두 단계 나눗셈 이야기', levels: [3, 4],
    generate: (rand, level) => {
        if (level === 3) {
            const [each, packs2, people] = rand.until(() => [rand.int(3, 9), rand.int(2, 8), rand.int(2, 9)], ([a, b, c]) => a * b <= 72 && (a * b) % c === 0 && (a * b) / c >= 2 && (a * b) / c <= 9 && c !== a && c !== b);
            const [thing, box] = rand.pick(THINGS);
            const answer = (each * packs2) / people;
            return { q: `${thing}${isVowel(thing) ? '가' : '이'} ${each}개씩 ${packs2}${box} 있어요. ${people}명이 똑같이 나누어 가지면 한 사람이 몇 개씩 가질까요?`, input: 'number', unit: '개', given: { each, packs: packs2, people }, solution: String(answer), ans: `${answer}개`, exp: `모두 ${each} × ${packs2} = ${each * packs2}개이고, ${each * packs2} ÷ ${people} = ${answer}이에요.`, hint: '모두 몇 개인지부터 구해 보세요.' };
        }
        const [gap, n] = rand.until(() => [rand.int(3, 9), rand.int(3, 8)], ([a, b]) => a !== b);
        const isRound = rand.int(1, 3) === 1;
        const total = gap * n;
        const x = (i) => 24 + (i * 292) / n;
        const flag = (px) => [line(px, 60, px, 26), poly([[px, 26], [px + 16, 32], [px, 38]], 'c')];
        if (isRound) {
            const p = range(n).map((i) => [100 + 66 * Math.sin((i * 2 * Math.PI) / n), 84 - 66 * Math.cos((i * 2 * Math.PI) / n)]);
            return { q: `한 바퀴가 ${total}m인 둥근 호수에 ${gap}m마다 나무를 심으려고 해요. 나무는 몇 그루 필요할까요?`, input: 'number', unit: '그루', figure: scene(200, 166, [circle(100, 84, 66, 'soft'), ...p.slice(0, 2).map(([a, b]) => circle(a, b, 8, 'b'))], { mm: 46, px: 260, after: p.slice(2).map(([a, b]) => circle(a, b, 8, 'b')) }), given: { total, gap, isRound }, solution: String(n), ans: `${n}그루`, exp: `둥글게 심으면 간격의 수와 나무의 수가 같아요. ${total} ÷ ${gap} = ${n}이에요.`, hint: '작은 수로 그려서 간격의 수와 나무의 수를 견주어 보세요.' };
        }
        return { q: `길이가 ${total}m인 곧은 길에 ${gap}m마다 깃발을 세워요. 처음과 끝에도 세우면 깃발은 몇 개 필요할까요?`, input: 'number', unit: '개', figure: scene(340, 88, [line(24, 60, 316, 60, 'bold'), ...flag(x(0)), ...flag(x(1)), text((x(0) + x(1)) / 2, 74, `${gap}m`, { size: 13 }), text(280, 74, `전체 ${total}m`, { size: 13 })], { mm: 78, px: 460, after: range(n - 1, 2).flatMap((i) => flag(x(i))) }), given: { total, gap, isRound }, solution: String(n + 1), ans: `${n + 1}개`, exp: `간격은 ${total} ÷ ${gap} = ${n}개이고, 처음에도 하나 세우므로 ${n} + 1 = ${n + 1}개예요.`, hint: '작은 수로 그려서 간격의 수와 깃발의 수를 견주어 보세요.' };
    },
};

// --- 곱셈 (두 자리 수) x (한 자리 수)
const splitGrid = {
    id: 'g3-split-grid', name: '모눈을 갈라 곱하기', levels: [1, 2],
    generate: (rand, level) => {
        const [a, b] = rand.until(() => [rand.int(11, 28), rand.int(2, 6)], ([x, y]) => x % 10 > 0 && (level === 1 ? (x % 10) * y < 10 : (x % 10) * y > 9));
        const [t, o] = [Math.floor(a / 10) * 10, a % 10];
        const u = 12;
        return { q: `모눈은 모두 몇 칸일까요? ${a} × ${b}을 구하세요.`, input: 'number', unit: '칸', figure: scene(a * u + 40, b * u + 34, [...grid(28, 24, u, b, t, { soft: () => true, fill: 'soft' }), ...grid(28 + t * u, 24, u, b, o, { soft: () => true, fill: 'a' }), line(28 + t * u, 18, 28 + t * u, 26 + b * u, 'bold'), text(28 + (t * u) / 2, 12, t, { size: 14 }), text(28 + (t + o / 2) * u, 12, o, { size: 14 }), text(14, 24 + (b * u) / 2, b, { size: 14 })], { mm: 78, px: a * 17 + 60 }), given: { a, b }, solution: String(a * b), ans: `${a * b}칸`, exp: `${t} × ${b} = ${t * b}, ${o} × ${b} = ${o * b}이므로 ${t * b} + ${o * b} = ${a * b}이에요.`, hint: '색이 다른 두 부분을 따로 구해 보세요.' };
    },
};
const productGap = {
    id: 'g3-product-gap', name: '곱셈 세로셈의 빈칸', levels: [3, 4],
    generate: (rand, level) => {
        const isEven = rand.bool();
        const [a, b] = rand.until(() => [rand.int(12, 99), rand.int(3, 9)], ([x, y]) => (x % 10) * y > 9 && x * y >= 100 && (level === 4 || !isEven || [2, 4, 6, 8, 5].includes(y)));
        const rows = [a, b, a * b].map(String);
        const [r, c] = level === 3 ? [0, 1] : rand.pick([[0, 0], [1, 0]]);
        const answer = rows[r][c];
        const shown = rows.map((row, i) => (i === r ? [...row].map((d, k) => (k === c ? '?' : d)).join('') : row));
        return { q: '세로셈의 ?에 알맞은 숫자를 쓰세요.', input: 'number', figure: calcScene(column(10, 6, shown, '×', { cell: 36 })), given: { shown }, solution: answer, ans: answer, exp: `${a} × ${b} = ${a * b}이에요.`, hint: '끝자리가 맞는 수가 여러 개면 모두 넣어 확인해 보세요.' };
    },
};
const fixProduct = {
    id: 'g3-fix-product', name: '잘못된 곱셈 고치기', levels: [2, 3],
    generate: (rand, level) => {
        const [a, b] = rand.until(() => [rand.int(13, 98), rand.int(3, 9)], ([x, y]) => (x % 10) * y > 9 && (level === 2 ? Math.floor(x / 10) * y < 10 : Math.floor(x / 10) * y > 9));
        const [t, o] = [Math.floor(a / 10), a % 10];
        const isJoined = rand.bool();
        const wrong = isJoined ? Number(`${t * b}${o * b}`) : t * b * 10 + ((o * b) % 10);
        const built = column(10, 6, [a, b, wrong], '×', { cell: 34 });
        return { q: '잘못 계산했어요. 바르게 계산한 값을 쓰세요.', input: 'number', figure: scene(340, built.h + 12, [...built.items, line(24, 78, built.w, 108, 'thin'), line(24, 108, built.w, 78, 'thin')], { mm: 74, px: 420, after: column(200, 6, [a, b, a * b], '×', { cell: 34, tone: 'help' }).items }), given: { a, b, wrong }, solution: String(a * b), ans: String(a * b), exp: `${o} × ${b} = ${o * b}에서 ${Math.floor((o * b) / 10)}을 십의 자리로 올려 ${t} × ${b}에 더해야 해요. ${a} × ${b} = ${a * b}이에요.`, hint: '일의 자리 곱에서 올린 수가 어디로 갔는지 찾아보세요.' };
    },
};
const productOrder = {
    id: 'g3-product-order', name: '곱의 크기 차례', levels: [2, 3],
    generate: (rand, level) => {
        const list = rand.until(() => range(level + 1).map(() => [rand.int(12, 59), rand.int(2, 9)]), (l) => { const p = l.map(([a, b]) => a * b).sort((x, y) => x - y); const byFirst = [...l].sort((x, y) => x[0] - y[0]).map(([a, b]) => a * b); return p.every((v, i) => i === 0 || v - p[i - 1] >= 3) && p.at(-1) - p[0] < 120 && byFirst.join() !== p.join(); });
        const isUp = rand.bool();
        const name = ([a, b]) => `${a} × ${b}`;
        const solution = [...list].sort((x, y) => (isUp ? 1 : -1) * (x[0] * x[1] - y[0] * y[1])).map(name);
        return { q: `곱이 ${isUp ? '작은' : '큰'} 것부터 차례대로 누르세요.`, input: 'order', choices: list.map(name), given: { isUp }, solution, ans: solution.join(', '), exp: `${list.map((v) => `${name(v)} = ${v[0] * v[1]}`).join(', ')}이에요.`, hint: '두 자리 수를 몇십으로 어림해 먼저 견주어 보세요.' };
    },
};
const productStory = {
    id: 'g3-product-story', name: '곱셈 이야기', levels: [2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const [len, n, over] = [rand.int(15, 45), rand.int(3, 5), rand.int(3, 9)];
            const answer = len * n - over * (n - 1);
            const w = 330 / (n - (n - 1) * 0.2);
            return { q: `길이가 ${len}cm인 색 테이프 ${n}장을 ${over}cm씩 겹쳐 한 줄로 이었어요. 전체 길이는 몇 cm일까요?`, input: 'number', unit: 'cm', figure: scene(350, 86, [...range(n).map((i) => rect(10 + i * w * 0.8, 32, w, 24, i % 2 ? 'b' : 'a')), ...range(n - 1).map((i) => rect(10 + (i + 1) * w * 0.8, 32, w * 0.2, 24, 'mark')), text(10 + w * 0.4, 18, `${len}cm`, { size: 14 }), text(10 + w * 0.9, 72, `${over}cm`, { size: 14 })], { mm: 78, px: 460 }), given: { len, n, over }, solution: String(answer), ans: `${answer}cm`, exp: `${len} × ${n} = ${len * n}에서 겹친 곳 ${n - 1}군데의 길이 ${over} × ${n - 1} = ${over * (n - 1)}을 빼면 ${answer}이에요.`, hint: '겹친 곳이 몇 군데인지 그림에서 세어 보세요.' };
        }
        const [a, b] = rand.until(() => [rand.int(12, 48), rand.int(3, 9)], ([x, y]) => (x % 10) * y > 9);
        const [text1, unit] = rand.pick([[`한 상자에 귤이 ${a}개씩 들어 있어요. ${b}상자에 든 귤`, '개'], [`한 줄에 의자가 ${a}개씩 있어요. ${b}줄에 있는 의자`, '개'], [`버스 한 대에 학생이 ${a}명씩 탔어요. 버스 ${b}대에 탄 학생`, '명'], [`하루에 책을 ${a}쪽씩 읽어요. ${b}일 동안 읽는 책`, '쪽']]);
        if (level === 2) return { q: `${text1}은 모두 몇 ${unit}일까요?`, input: 'number', unit, given: { a, b, extra: 0 }, solution: String(a * b), ans: `${a * b}${unit}`, exp: `${a} × ${b} = ${a * b}이에요.`, hint: `${a}씩 ${b}번이에요.` };
        const isMore = rand.bool();
        const extra = rand.int(5, 38);
        const answer = a * b + (isMore ? extra : -extra);
        const story = isMore ? rand.pick([`한 상자에 귤이 ${a}개씩 ${b}상자 있고 낱개로 ${extra}개 더 있어요. 귤은 모두`, `한 묶음에 색종이가 ${a}장씩 ${b}묶음 있고 낱장으로 ${extra}장 더 있어요. 색종이는 모두`]) : rand.pick([`한 상자에 귤이 ${a}개씩 ${b}상자 있어요. ${extra}개를 먹으면 남는 귤은`, `한 묶음에 색종이가 ${a}장씩 ${b}묶음 있어요. ${extra}장을 쓰면 남는 색종이는`]);
        const u = story.includes('색종이') ? '장' : '개';
        return { q: `${story} 몇 ${u}일까요?`, input: 'number', unit: u, given: { a, b, extra: isMore ? extra : -extra }, solution: String(answer), ans: `${answer}${u}`, exp: `${a} × ${b} = ${a * b}, ${a * b} ${isMore ? '+' : '-'} ${extra} = ${answer}이에요.`, hint: '곱셈으로 구할 것과 더하거나 뺄 것을 나누어 보세요.' };
    },
};

// --- 길이와 시간
const mm = (n) => (n % 10 ? `${Math.floor(n / 10)}cm ${n % 10}mm` : `${n / 10}cm`);
const km = (n) => (n % 1000 ? `${Math.floor(n / 1000) ? `${Math.floor(n / 1000)}km ` : ''}${n % 1000}m` : `${n / 1000}km`);
const rulerMm = {
    id: 'g3-ruler-mm', name: '자로 길이 재기 (mm)', levels: [1, 2, 3],
    generate: (rand, level) => {
        const from = level === 3 ? rand.int(1, 3) : 0;
        const length = rand.until(() => rand.int(23, Math.min(88, 98 - from * 10)), (v) => v % 10 !== 0);
        const u = 42;
        const [x1, x2] = [18 + from * u, 18 + from * u + (length * u) / 10];
        const figure = scene(456, 88, [rect(x1, 10, x2 - x1, 20, rand.pick(['a', 'b', 'c'])), line(x2, 30, x2, 42, 'dash'), ...ruler(18, 42, 10, { unit: u, hasMm: true })], { mm: 100, px: 640, help: [line(x1, 6, x1, 42, 'help')] });
        const base = { figure, given: { from: from * 10, end: from * 10 + length } };
        if (level === 1) return { ...base, q: '막대의 길이는 몇 cm 몇 mm일까요?', input: 'choice', choices: mixChoices(rand, mm(length), [`${length % 10}cm ${Math.floor(length / 10)}mm`, mm(length + 10), mm(length + (length % 10 < 9 ? 1 : -1)), mm(length + 20)].filter((v) => !v.includes(' 0mm'))), solution: mm(length), ans: mm(length), exp: `큰 눈금 ${Math.floor(length / 10)}을 지나 작은 눈금 ${length % 10}칸을 더 갔으므로 ${mm(length)}예요.`, hint: '작은 눈금 한 칸이 1mm예요.' };
        return { ...base, q: '막대의 길이는 몇 mm일까요?', input: 'number', unit: 'mm', solution: String(length), ans: `${length}mm`, exp: `${from ? `${from}cm 눈금에서 시작했어요. ` : ''}${mm(length)}이고, 1cm = 10mm이므로 ${length}mm예요.`, hint: '막대가 어느 눈금에서 시작하는지 먼저 보세요.' };
    },
};
const mapRoads = {
    id: 'g3-map-roads', name: '지도에서 거리 구하기', levels: [2, 3, 4],
    generate: (rand, level) => {
        const [a, b, c] = rand.until(() => [rand.int(8, 40) * 50, rand.int(8, 40) * 50, rand.int(16, 60) * 50], ([x, y, z]) => x + y > z + 200 && z > Math.abs(x - y) + 200 && x + y <= 4500 && (x % 1000) + (y % 1000) >= 1000 && x % 1000 && z % 1000 && y % 1000 && x > 1000 && z > 1000);
        const [A, B, C] = [[40, 112], [150 + rand.int(0, 60), 26], [310, 112]];
        const mid = (p, q, dy) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + dy];
        const roads2 = [line(...A, ...B, 'bold'), line(...B, ...C, 'bold'), line(...A, ...C, 'bold'), ...[A, B, C].map((p) => circle(...p, 5, 'dark')), text(A[0], 130, '학교', { size: 14 }), text(B[0], 10, '공원', { size: 14 }), text(C[0], 130, '도서관', { size: 14 }), text(...mid(A, B, -8), km(a), { size: 13, anchor: 'end' }), text(...mid(B, C, -8), km(b), { size: 13, anchor: 'start' }), text(...mid(A, C, 14), km(c), { size: 13 })];
        const figure = scene(350, 142, roads2, { mm: 78, px: 480 });
        const [q, answer, exp] = level === 2 ? ['학교에서 공원을 지나 도서관까지 가는 거리는 몇 m일까요?', a + b, `${a}m + ${b}m = ${a + b}m예요.`]
            : level === 3 ? ['공원을 지나서 가면 곧장 가는 것보다 몇 m 더 멀까요? 학교에서 도서관까지 가요.', a + b - c, `공원을 지나면 ${a} + ${b} = ${a + b}m이고 곧장 가면 ${c}m이므로 ${a + b - c}m 더 멀어요.`]
                : ['학교에서 공원을 지나 도서관에 갔다가, 곧은 길로 학교에 돌아왔어요. 모두 몇 m를 걸었을까요?', a + b + c, `${a} + ${b} + ${c} = ${a + b + c}m예요.`];
        return { q, input: 'number', unit: 'm', figure, given: { a, b, c }, solution: String(answer), ans: answer > 999 ? `${answer}m (${km(answer)})` : `${answer}m`, exp, hint: '1km는 1000m예요. 모든 길을 몇 m인지로 바꾸어 보세요.' };
    },
};
const lengthOrder = {
    id: 'g3-length-order', name: '길이 차례로 놓기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const n = level === 1 ? 3 : 4;
        const list = rand.until(() => (level < 3 ? range(n).map((i) => (i === 0 ? [rand.int(3, 9) * 10, 'cm'] : i % 2 ? [rand.int(21, 98), 'mm'] : [rand.int(2, 9) * 10 + rand.int(1, 9), 'mix'])) : (() => { const k = rand.int(1, 6); const d = rand.int(1, 9); return [[k * 1000 + d * 10, 'mix'], [k * 1000 + d * 100, 'm'], [k * 1000 + d, 'mix'], [rand.int(1, 7) * 1000, 'km']]; })()), (l) => new Set(l.map(([v]) => v)).size === n && (level === 3 || Math.max(...l.map(([v]) => v)) - Math.min(...l.map(([v]) => v)) < 40));
        const name = ([v, kind]) => (level < 3 ? (kind === 'mm' ? `${v}mm` : mm(v)) : kind === 'm' ? `${v}m` : km(v));
        const isUp = rand.bool();
        const solution = [...list].sort((a, b) => (isUp ? 1 : -1) * (a[0] - b[0])).map(name);
        const unit = level < 3 ? 'mm' : 'm';
        return { q: `${isUp ? '짧은' : '긴'} 길이부터 차례대로 누르세요.`, input: 'order', choices: rand.shuffle(list).map(name), given: { isUp }, solution, ans: solution.join(', '), exp: `모두 몇 ${unit}로 바꾸면 ${solution.map((s) => `${list.find((v) => name(v) === s)[0]}${unit}`).join(', ')}예요.`, hint: '모두 같은 단위로 바꾸면 견주기 쉬워요.' };
    },
};
const clockOf = (t) => [Math.floor(t / 3600) % 12 || 12, Math.floor(t / 60) % 60, t % 60];
const hms = (t) => { const [h, m, s] = clockOf(t); return `${h}시${m ? ` ${m}분` : ''}${s ? ` ${s}초` : ''}`; };
const readSeconds = {
    id: 'g3-read-seconds', name: '초까지 시각 읽기', levels: [1, 2],
    generate: (rand, level) => {
        const [h, m, s] = rand.until(() => [rand.int(1, 12), rand.int(1, 59), level === 1 ? rand.int(1, 11) * 5 : rand.int(1, 59)], ([a, b, c]) => { const hands = [(a % 12) * 30 + b / 2, b * 6 + c / 10, c * 6]; const far = (x, y) => { const d = Math.abs(x - y) % 360; return Math.min(d, 360 - d) > 20; }; return far(hands[0], hands[1]) && far(hands[1], hands[2]) && far(hands[0], hands[2]); });
        const figure = scene(220, 200, clock(110, 100, 92, h, m, s), { mm: 46, px: 290 });
        const base = { figure, given: { h, m, s } };
        if (level === 1) return { ...base, q: `시계가 ${h}시 ${m}분 몇 초를 나타낼까요? 가장 가는 바늘이 초바늘이에요.`, input: 'number', unit: '초', solution: String(s), ans: `${s}초`, exp: `초바늘이 ${s / 5}을 가리키므로 ${s}초예요.`, hint: '숫자 한 칸은 5초예요.' };
        const right = `${h}시 ${m}분 ${s}초`;
        return { ...base, q: '시계가 나타내는 시각을 고르세요. 가장 가는 바늘이 초바늘이에요.', input: 'choice', choices: mixChoices(rand, right, [`${h}시 ${s}분 ${m}초`, `${(h % 12) + 1}시 ${m}분 ${s}초`, `${h}시 ${m}분 ${s > 30 ? s - 5 : s + 5}초`, `${h}시 ${m > 30 ? m - 5 : m + 5}분 ${s}초`]), solution: right, ans: right, exp: '짧은바늘은 시, 긴바늘은 분, 가는 바늘은 초를 나타내요.', hint: '짧은바늘, 긴바늘, 초바늘 차례로 읽으세요. 초바늘이 작은 눈금 한 칸 가는 데 1초예요.' };
    },
};
const spanText = (t) => [[Math.floor(t / 3600), '시간'], [Math.floor(t / 60) % 60, '분'], [t % 60, '초']].filter(([v]) => v).map(([v, u]) => `${v}${u}`).join(' ');
const timeSum = {
    id: 'g3-time-sum', name: '시각과 시간의 계산', levels: [2, 3, 4],
    generate: (rand, level) => {
        const cells = (t, isClock) => (isClock ? clockOf(t) : [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60]);
        const [a, b, isPlus] = rand.until(() => (level === 2 ? [rand.int(5, 40) * 60 + rand.int(5, 58), rand.int(3, 19) * 60 + rand.int(5, 58), rand.bool()] : level === 3 ? [rand.int(1, 9) * 3600 + rand.int(5, 55) * 60 + rand.int(1, 11) * 5, rand.int(5, 45) * 60 + rand.int(1, 11) * 5, true] : [rand.int(3, 11) * 3600 + rand.int(5, 40) * 60 + rand.int(1, 9) * 5, rand.int(1, 2) * 3600 + rand.int(20, 55) * 60 + rand.int(4, 11) * 5, false]), ([x, y, p]) => {
            const carry = p ? (x % 60) + (y % 60) >= 60 : x % 60 < y % 60;
            const r = p ? x + y : x - y;
            return r > 60 && carry && r % 60 && Math.floor(r / 60) % 60 && (level > 2 || r < 3600) && (level < 4 || r > 3600);
        });
        const result = isPlus ? a + b : a - b;
        // Level 4 takes one time of day from another, so the answer is a length of time
        const start = level === 4 ? result : null;
        const [first, second, answer] = level === 4 ? [a, start, b] : [a, b, result];
        const say = level === 3 ? hms : spanText;
        const right = say(answer);
        const wrong = [answer + 60, answer - 60, answer + (level > 2 ? 3600 : 40), answer + 40].filter((v) => v > 0 && v % 60).map(say);
        const heads = level === 2 ? ['분', '초'] : ['시', '분', '초'];
        const rowOf = (t, isClock) => cells(t, isClock).slice(level === 2 ? 1 : 0).map(String);
        const op = level === 4 || !isPlus ? '-' : '+';
        return {
            q: level === 2 ? `${spanText(a)} ${op} ${spanText(b)}는 얼마일까요?` : level === 3 ? `${hms(a)}에서 ${spanText(b)}가 지난 시각은 언제일까요?` : `${hms(start)}에 시작해서 ${hms(a)}에 끝났어요. 걸린 시간은 얼마일까요?`, input: 'choice', choices: mixChoices(rand, right, wrong),
            figure: scene(260, 106, [text(20, 74, op, { size: 20 }), ...table(40, 6, heads.map(() => 210 / heads.length), 31, [heads, rowOf(first, level > 2), rowOf(second, level === 4)], true)], { mm: 58, px: 330 }),
            given: { a: first, b: second, op, level }, solution: right, ans: right, exp: op === '+' ? `초끼리 더해 60초가 되거나 넘으면 60초를 1분으로, 60분이 되거나 넘으면 60분을 1시간으로 바꿔요. 답은 ${right}예요.` : `초끼리 뺄 수 없으면 1분을 60초로, 분끼리 뺄 수 없으면 1시간을 60분으로 바꿔요. 답은 ${right}예요.`, hint: op === '+' ? '60초가 되면 무엇으로 바꿀 수 있을까요?' : '초끼리 뺄 수 있나요? 모자라면 1분을 60초로 바꾸세요.',
        };
    },
};
const timeStrip = {
    id: 'g3-time-strip', name: '시간 띠로 시각 구하기', levels: [3, 4],
    generate: (rand, level) => {
        const h = rand.int(2, 9);
        const draw = (marks, spans) => scene(356, 88, [...range(12).map((i) => rect(22 + i * 26, 26, 26, 28, 'white', 'thin')), ...[0, 6, 12].flatMap((i) => [line(22 + i * 26, 18, 22 + i * 26, 60, 'bold'), text(22 + i * 26, 72, `${h + i / 6}시`, { size: 13 })]), ...marks.map(([m, name]) => [line(22 + m * 2.6, 18, 22 + m * 2.6, 58), text(22 + m * 2.6, 9, name, { size: 13 })]).flat()], { mm: 78, px: 480, after: spans.map(([a, b, fill]) => rect(22 + a * 2.6, 32, (b - a) * 2.6, 16, fill)) });
        if (level === 3) {
            const [a, d] = rand.until(() => [rand.int(3, 11) * 5, rand.int(4, 15) * 5], ([x, y]) => x + y > 60 && x + y < 120 && y !== 60);
            const isEnd = rand.bool();
            const answer = isEnd ? a + d - 60 : d;
            return { q: isEnd ? `${h}시 ${a}분에 시작해서 ${d}분 동안 놀았어요. 끝난 시각은 ${h + 1}시 몇 분일까요?` : `${h}시 ${a}분부터 ${h + 1}시 ${a + d - 60}분까지 책을 읽었어요. 몇 분 동안 읽었을까요?`, input: 'number', unit: '분', figure: draw([[a, '시작'], ...(isEnd ? [] : [[a + d, '끝']])], [[a, 60, 'a'], [60, a + d, 'b']]), given: { a, d: isEnd ? d : null, end: isEnd ? null : a + d }, solution: String(answer), ans: isEnd ? `${h + 1}시 ${answer}분` : `${answer}분`, exp: isEnd ? `${h + 1}시까지 ${60 - a}분이 걸리고 ${d - 60 + a}분이 남으므로 ${h + 1}시 ${answer}분이에요.` : `${h + 1}시까지 ${60 - a}분, 그 뒤로 ${a + d - 60}분이므로 ${d}분이에요.`, hint: '먼저 다음 정각까지 몇 분인지 보세요.' };
        }
        const [start, early, move] = rand.until(() => [60 + rand.int(1, 8) * 5, rand.int(2, 6) * 5, rand.int(4, 12) * 5], ([s, e, m]) => { const r = s - e - m; return r > 0 && r < 60; });
        const answer = start - early - move;
        return { q: `공연이 ${h + 1}시 ${start - 60}분에 시작해요. ${early}분 먼저 도착하려고 하는데 가는 데 ${move}분이 걸려요. 늦어도 ${h}시 몇 분에 나서야 할까요?`, input: 'number', unit: '분', figure: draw([[start, '공연']], [[start - early, start, 'a'], [answer, start - early, 'b']]), given: { start, early, move }, solution: String(answer), ans: `${h}시 ${answer}분`, exp: `${early}분 먼저 도착하고 ${move}분이 걸리니 공연 시각에서 ${early + move}분 앞인 ${h}시 ${answer}분이에요.`, hint: '도착해야 하는 시각부터 띠에서 찾아보세요.' };
    },
};

// --- 분수와 소수
const equalParts = {
    id: 'g3-equal-parts', name: '똑같이 나눈 것 고르기', levels: [1, 2],
    generate: (rand, level) => {
        const n = rand.int(2, 4);
        const fillOf = (i) => (level === 2 && i === 0 ? 'mark' : 'white');
        const bars = (sizes, isDown) => { const all = sum(sizes); let at = 0; return sizes.map((s, i) => { const [from, w] = [at, (s / all) * 90]; at += w; return isDown ? rect(25, 15 + from, 70, w, fillOf(i)) : rect(15 + from, 30, w, 60, fillOf(i)); }); };
        const round = (k) => pie(60, 60, 46, k).map((p, i) => ({ ...p, fill: fillOf(i) }));
        const even = (k) => rand.pick([() => bars(range(k).map(() => 1)), () => bars(range(k).map(() => 1), true), ...(k > 2 ? [() => round(k)] : [() => [poly([[15, 15], [105, 15], [15, 105]], fillOf(0)), poly([[105, 15], [105, 105], [15, 105]], fillOf(1))]]), ...(k === 4 ? [() => range(4).map((i) => rect(17 + (i % 2) * 43, 17 + Math.floor(i / 2) * 43, 43, 43, fillOf(i)))] : [])]);
        const uneven = [() => bars(range(n).map((i) => (i === 0 ? 1 : 2))), () => bars(range(n).map((i) => (i === n - 1 ? 3 : 1.4)), true), () => [circle(60, 60, 46), ...range(n - 1).map((i) => { const x = 60 - 46 + (92 * (i + 1)) / n - (n === 2 ? 16 : 0); const h = Math.sqrt(46 ** 2 - (x - 60) ** 2); return line(x, 60 - h, x, 60 + h); })]];
        const right = [even(n), even(n), ...(rand.bool() ? [even(n)] : [])];
        const wrong = [...rand.shuffle(level === 2 ? uneven.slice(0, 2) : uneven).slice(0, 2), even(n === 4 ? 3 : n + 1)];
        const items = rand.shuffle([...right.map((f) => [true, f()]), ...wrong.map((f) => [false, f()])]);
        const solution = items.flatMap(([ok], i) => (ok ? [LABELS[i]] : []));
        const words = ['', '', '둘', '셋', '넷'][n];
        return { q: level === 1 ? `${words}으로 똑같이 나눈 도형을 모두 누르세요.`.replace('둘으로', '둘로') : `전체의 1/${n}만큼 색칠한 도형을 모두 누르세요.`, input: 'pick', choices: items.map(([, item], i) => card(LABELS[i], 120, 120, item)), given: { n }, solution, ans: solution.join(', '), exp: `나눈 조각의 모양과 크기가 모두 같아야 똑같이 나눈 거예요. ${n}조각이어도 크기가 다르면 아니에요.`, hint: '조각을 겹쳐 보면 꼭 맞을지 생각해 보세요.' };
    },
};
const paintFraction = {
    id: 'g3-paint-fraction', name: '분수만큼 칠하기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const d = rand.int(level === 1 ? 2 : 3, 10);
        const n = level === 1 ? 1 : rand.int(2, d - 1);
        const count = level === 3 ? d - n : n;
        const kind = rand.pick(d <= 8 ? ['strip', 'pie', 'grid'] : ['strip', 'grid']);
        const cols = [5, 4, 3, 2].find((c) => d % c === 0 && d / c > 1);
        const figure = kind === 'pie' ? scene(180, 180, pie(90, 90, 82, d, { paint: true }), { mm: 42, px: 230 }) : kind === 'grid' && cols ? scene(cols * 52 + 16, (d / cols) * 52 + 16, grid(8, 8, 52, d / cols, cols, { paint: true }).map((i) => ({ ...i, style: 'line' })), { mm: cols * 12, px: cols * 60 }) : scene(336, 66, strip(8, 8, 320, 50, d, { from: 0 }), { mm: 74, px: 460 });
        return { q: level === 3 ? `칠하지 않은 부분이 전체의 ${n}/${d}가 되도록 칠하세요.` : `전체의 ${n}/${d}만큼 칠하세요.`, input: 'parts', figure, given: { n, d, level }, solution: range(count), ans: `${count}칸`, exp: level === 3 ? `똑같이 나눈 ${d}칸 가운데 ${n}칸을 남겨야 하므로 ${count}칸을 칠해요.` : `똑같이 나눈 ${d}칸 가운데 ${n}칸을 칠해요. 어느 칸을 칠해도 돼요.`, hint: '전체가 몇 칸인지 세고, 몇 칸을 칠할지 정해 보세요.' };
    },
};
const compareFractions = {
    id: 'g3-compare-fractions', name: '분수의 크기', levels: [2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const [a, b] = rand.until(() => [rand.int(2, 6), rand.int(5, 12)], ([x, y]) => y - x >= 3 && y - x <= 6);
            const inside = range(b - a - 1, a + 1);
            return { q: `1/${a}보다 작고 1/${b}보다 큰 단위분수는 모두 몇 개일까요?`, input: 'number', unit: '개', figure: scene(320, 84, [], { mm: 74, after: [a, a + 1, b].flatMap((d, i) => [...strip(60, 6 + i * 25, 250, 20, d, { filled: 1 }), text(30, 16 + i * 25, `1/${d}`, { size: 14, tone: 'help' })]) }), given: { a, b }, solution: String(inside.length), ans: `${inside.length}개`, exp: `${inside.map((d) => `1/${d}`).join(', ')}이에요. 단위분수는 분모가 클수록 작아요.`, hint: '같은 띠를 더 많이 나누면 한 칸은 어떻게 될까요?' };
        }
        const d = rand.int(5, 10);
        const list = level === 2 ? rand.shuffle(range(d - 1, 1)).slice(0, 3).map((n) => [n, d]) : rand.shuffle(range(9, 2)).slice(0, 4).map((k) => [1, k]);
        const isUp = rand.bool();
        const name = ([n, k]) => `${n}/${k}`;
        const solution = [...list].sort((x, y) => (isUp ? 1 : -1) * (x[0] / x[1] - y[0] / y[1])).map(name);
        return { q: `${isUp ? '작은' : '큰'} 분수부터 차례대로 누르세요.`, input: 'order', choices: list.map(name), figure: scene(320, list.length * 28 + 10, [], { mm: 74, help: list.flatMap(([n, k], i) => [...frac(26, 20 + i * 28, `${n}/${k}`, { size: 11 }), ...strip(60, 8 + i * 28, 250, 22, k, { filled: n })]) }), given: { isUp }, solution, ans: solution.join(', '), exp: level === 2 ? '분모가 같으면 분자가 클수록 큰 분수예요.' : '단위분수는 분모가 작을수록 커요. 적게 나눌수록 한 칸이 커지기 때문이에요.', hint: level === 2 ? '한 칸의 크기가 모두 같아요. 몇 칸인지 견주어 보세요.' : '같은 띠를 더 많이 나누면 한 칸은 어떻게 될까요?' };
    },
};
const one = (n) => `${Math.floor(n / 10)}.${n % 10}`;
const readDecimal = {
    id: 'g3-read-decimal', name: '소수 읽기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const n = rand.until(() => (level === 1 ? rand.int(1, 9) : rand.int(11, 49)), (v) => v % 10 !== 0);
        const base = { input: 'number', pad: 'decimal', solution: one(n), ans: one(n) };
        if (level === 3) {
            const m = rand.until(() => rand.int(11, 99), (v) => v % 10 !== 0);
            const [q, exp, unit] = rand.pick([[`${Math.floor(m / 10)}cm ${m % 10}mm는 몇 cm인지 소수로 나타내세요.`, `1mm = 0.1cm이므로 ${m % 10}mm = 0.${m % 10}cm예요.`, 'cm'], [`${m}mm는 몇 cm인지 소수로 나타내세요.`, `${m}mm = ${Math.floor(m / 10)}cm ${m % 10}mm = ${one(m)}cm예요.`, 'cm'], [`0.1이 ${m}개인 수를 쓰세요.`, `0.1이 10개이면 1이므로 0.1이 ${m}개이면 ${one(m)}이에요.`, undefined], [`${Math.floor(m / 10)}과 0.${m % 10}만큼을 소수로 쓰세요.`, `${Math.floor(m / 10)}보다 0.${m % 10}만큼 더 큰 수는 ${one(m)}이에요.`, undefined]]);
            return { ...base, q, ...(unit && { unit }), given: { m }, solution: one(m), ans: `${one(m)}${unit ?? ''}`, exp, hint: '0.1이 10개이면 1이에요. 1cm는 10mm예요.' };
        }
        const from = level === 1 ? 0 : Math.floor(n / 10) - rand.int(0, 1);
        const to = from + (level === 1 ? 1 : 2);
        const l = numberLine(20, 52, 310, from * 10, to * 10, range((to - from) * 10 + 1, from * 10).map((v) => [v, v % 10 === 0 ? v / 10 : undefined]), 15);
        return { ...base, q: '화살표가 가리키는 수를 소수로 쓰세요.', figure: scene(350, 86, [...l.items, ...arrow(l.at(n), 12, l.at(n), 44)], { mm: 78, px: 480 }), given: { n }, exp: `1을 똑같이 10칸으로 나눈 한 칸은 0.1이에요. ${level === 1 ? `0에서 ${n}칸` : `${Math.floor(n / 10)}에서 ${n % 10}칸 더`} 갔으므로 ${one(n)}이에요.`, hint: '큰 눈금 하나를 몇 칸으로 나누었는지 세어 보세요.' };
    },
};
const mixedOrder = {
    id: 'g3-decimal-fraction', name: '소수와 분수의 크기', levels: [3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const [a, b] = rand.until(() => [rand.int(1, 7), rand.int(3, 9)], ([x, y]) => y - x >= 3 && y - x <= 7);
            const [left, right] = [rand.bool() ? one(a) : `${a}/10`, rand.bool() ? one(b) : `${b}/10`];
            const inside = range(b - a - 1, a + 1);
            return { q: `${left}보다 크고 ${right}보다 작은 소수 가운데 소수점 아래 숫자가 하나인 수는 몇 개일까요?`, input: 'number', unit: '개', given: { left, right }, solution: String(inside.length), ans: `${inside.length}개`, exp: `${inside.map(one).join(', ')}이에요. ${left}과 ${right}은 들어가지 않아요.`, hint: '두 수가 0.1이 몇 개인지로 바꾸어 보세요.' };
        }
        const list = rand.until(() => [[rand.int(1, 9), 'd'], [rand.int(1, 9), 'f'], [rand.int(1, 19), 'n'], [rand.int(11, 19), 'd']], (l) => new Set(l.map(([v]) => v)).size === 4 && l.every(([v]) => v !== 10));
        const name = ([v, kind]) => (kind === 'd' ? one(v) : kind === 'f' ? `${v}/10` : `0.1이 ${v}개인 수`);
        const isUp = rand.bool();
        const solution = [...list].sort((x, y) => (isUp ? 1 : -1) * (x[0] - y[0])).map(name);
        return { q: `${isUp ? '작은' : '큰'} 수부터 차례대로 누르세요.`, input: 'order', choices: rand.shuffle(list).map(name), given: { isUp }, solution, ans: solution.join(', '), exp: `0.1의 개수로 바꾸면 ${solution.map((s) => `${list.find((v) => name(v) === s)[0]}개`).join(', ')}예요.`, hint: '모두 0.1이 몇 개인지로 바꾸어 보세요.' };
    },
};

const term = (types) => types.map((type) => ({ ...type, semester: 1 }));
export const units31 = {
    '/grade/3/arithmetic': [blockSum, columnGap, fixSum, estimate, roads],
    '/grade/3/geometry': [rays, rightAngles, countAngles, named, joinPoint, countRects],
    '/grade/3/division': term([share, takeAway, storyPicture, inverse, twoStep]),
    '/grade/3/multiplication': term([splitGrid, productGap, fixProduct, productOrder, productStory]),
    '/grade/3/length': [rulerMm, mapRoads, lengthOrder],
    '/grade/3/clock': [readSeconds, timeSum, timeStrip],
    '/grade/3/fraction': term([equalParts, paintFraction, compareFractions, readDecimal, mixedOrder]),
};
