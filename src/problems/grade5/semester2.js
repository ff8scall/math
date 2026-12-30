import { CUBE_NETS, foldNet } from '../../utils/math/nets.js';
import { card, circle, cuboid, frac, grid, gridLines, LABELS, line, numberLine, part, pie, poly, rect, scene, strip, text } from '../draw.js';
import { decimal, multiply, properFractions, range, show, sum } from '../numbers.js';
import { withParticle } from '../../utils/math/particles.js';

const inTenths = (n) => decimal(n, 1);

// --- 수의 범위와 어림하기
const WORDS = { from: ['이상', '초과'], to: ['이하', '미만'] };
const inRange = (value, low, high, [isLowOpen, isHighOpen]) => (low === null || (isLowOpen ? value > low : value >= low)) && (high === null || (isHighOpen ? value < high : value <= high));
const rangeWords = (low, high, [lowOpen, highOpen]) => [low !== null && `${low} ${WORDS.from[Number(lowOpen)]}`, high !== null && `${high} ${WORDS.to[Number(highOpen)]}`].filter(Boolean).join(' ');
const rangePicture = (from, to, low, high, [lowOpen, highOpen], w = 270, size = 13) => {
    const axis = numberLine(20, 40, w, from, to, range(to - from + 1).map((i) => [from + i, (to - from <= 8 || i % 2 === 0) ? from + i : undefined]), size);
    const [a, b] = [low === null ? 12 : axis.at(low), high === null ? w + 28 : axis.at(high)];
    return [
        ...axis.items, line(a, 18, b, 18, 'bold'),
        ...(low === null ? [line(a, 18, a + 8, 12, 'bold'), line(a, 18, a + 8, 24, 'bold')] : [line(a, 18, a, 40), circle(a, 18, 6, lowOpen ? 'white' : 'dark')]),
        ...(high === null ? [line(b, 18, b - 8, 12, 'bold'), line(b, 18, b - 8, 24, 'bold')] : [line(b, 18, b, 40), circle(b, 18, 6, highOpen ? 'white' : 'dark')]),
    ];
};
const rangePick = {
    id: 'g5-range-pick',
    name: '범위에 드는 수 찾기',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const open = [rand.bool(), rand.bool()];
        const start = rand.int(11, 80);
        const size = rand.int(3, 6);
        const side = rand.pick(['low', 'high']);
        const [low, high] = level === 1 ? (side === 'low' ? [start, null] : [null, start + size]) : [start, start + size];
        const ends = [low, high].filter((v) => v !== null);
        const pool = level === 3
            ? [...ends, ...ends.flatMap((v) => [v - 0.1, v + 0.1]), start + 1.5, start + size - 1.7]
            : [...ends, ...ends.flatMap((v) => [v - 1, v + 1]), start + 2, start - 3, start + size + 4];
        const numbers = [...new Set(pool.map((v) => Number(v.toFixed(1))))].sort((a, b) => a - b).slice(0, 8);
        const right = numbers.filter((v) => inRange(v, low, high, open));
        const words = rangeWords(low, high, open);
        return {
            q: `${words}인 수를 모두 누르세요.`, input: 'pick', choices: numbers.map(String),
            figure: scene(320, 72, [], { mm: 60, after: rangePicture(start - 1, start + size + 1, low, high, open) }),
            given: { words }, solution: right.map(String), ans: right.join(', '),
            exp: '이상과 이하는 그 수를 포함하고, 초과와 미만은 그 수를 포함하지 않아요.',
            hint: '경계에 있는 수부터 같아도 되는지 살펴보세요.',
        };
    },
};
const rangeLine = {
    id: 'g5-range-line',
    name: '범위를 나타낸 수직선',
    levels: [1, 2],
    generate: (rand, level) => {
        const low = rand.int(3, 40);
        const high = low + rand.int(2, 4);
        const all = level === 1
            ? [[low, null, [false, false]], [low, null, [true, false]], [null, low, [false, false]], [null, low, [false, true]]]
            : [[low, high, [false, false]], [low, high, [true, false]], [low, high, [false, true]], [low, high, [true, true]]];
        const right = rand.pick(all);
        const [from, to] = level === 1 ? [low - 2, low + 3] : [low - 1, high + 1];
        const order = rand.shuffle(all);
        const label = LABELS[order.indexOf(right)];
        const words = rangeWords(...right);
        return {
            q: `${words}인 수의 범위를 바르게 나타낸 수직선을 고르세요.`, input: 'choice',
            choices: order.map(([a, b, open], i) => card(LABELS[i], 210, 72, rangePicture(from, to, a, b, open, 170, 17))),
            given: { words, drawn: order }, solution: label, ans: label,
            exp: '●은 그 수를 포함하고, ○은 포함하지 않아요. 이상과 초과는 오른쪽, 이하와 미만은 왼쪽이에요.',
            hint: '색칠한 점은 그 수도 들어간다는 뜻이에요.',
        };
    },
};
const roundTo = (value, unit, way) => ({ 올림: Math.ceil(value / unit), 버림: Math.floor(value / unit), 반올림: Math.floor(value / unit + 0.5) }[way] * unit);
const PLACES = { 10: '십', 100: '백', 1000: '천' };
const rounding = {
    id: 'g5-rounding',
    name: '올림, 버림, 반올림',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const way = rand.pick(['올림', '버림', '반올림']);
        if (level === 3) {
            const value = rand.until(() => rand.int(1011, 9989), (v) => v % 100 !== 0 && v % 10 !== 0); // in 1/1000
            const unit = rand.pick([10, 100]);
            const answer = decimal(roundTo(value, unit, way), 3);
            return {
                q: `${decimal(value, 3)}을 ${way}하여 소수 ${unit === 100 ? '첫째' : '둘째'} 자리까지 나타내세요.`, input: 'number', pad: 'decimal',
                given: { value, unit, way }, solution: answer, ans: answer,
                exp: `소수 ${unit === 100 ? '둘째' : '셋째'} 자리 ${way === '반올림' ? '숫자가 5보다 작으면 버리고, 5이거나 크면 올려요.' : `아래를 ${way === '올림' ? '올려서' : '버려서'} 나타내요.`} 답은 ${answer}이에요.`,
                hint: way === '반올림' ? '구하려는 자리 바로 아래 숫자를 보세요.' : '구하려는 자리 아래에 0이 아닌 숫자가 있는지 보세요.',
            };
        }
        const unit = level === 1 ? 10 : rand.pick([100, 1000]);
        const value = rand.until(() => (level === 1 ? rand.int(101, 989) : rand.int(1101, 9899)), (v) => v % unit !== 0);
        const low = Math.floor(value / unit) * unit;
        const axis = numberLine(34, 56, 250, low, low + unit, [[low, low], ...range(9, 1).map((i) => [low + (unit / 10) * i]), [low + unit, low + unit]]);
        const answer = roundTo(value, unit, way);
        return {
            q: `${value}을 ${way}하여 ${PLACES[unit]}의 자리까지 나타내세요.`, input: 'number',
            figure: scene(320, 92, [...axis.items, circle(axis.at(value), 56, 6, 'mark'), text(axis.at(value), 34, value, { size: 15, bold: true })], { mm: 76, help: way !== '반올림' ? undefined : [line(axis.at(low + unit / 2), 44, axis.at(low + unit / 2), 68, 'help')] }),
            given: { value, unit, way }, solution: String(answer), ans: String(answer),
            exp: way === '올림' ? `${PLACES[unit]}의 자리 아래에 0이 아닌 수가 있으므로 올려서 ${answer}이에요.` : way === '버림' ? `${PLACES[unit]}의 자리 아래를 모두 0으로 바꾸면 ${answer}이에요.` : `${low}과 ${low + unit} 가운데 어디에 더 가까운지 보면 ${answer}이에요. 바로 아래 자리 숫자가 5이거나 5보다 크면 올려요.`,
            hint: way === '반올림' ? '바로 아래 자리의 숫자를 보세요. 점선이 한가운데예요.' : `${value}은 ${low}과 ${low + unit} 사이에 있어요. ${way}은 어느 쪽일까요?`,
        };
    },
};
const roundBack = {
    id: 'g5-round-back',
    name: '어림하기 전의 수',
    levels: [4],
    generate: (rand) => {
        const way = rand.pick(['올림', '버림', '반올림']);
        const unit = rand.pick([10, 100]);
        const target = rand.int(12, 95) * unit;
        const list = range(unit * 3, target - unit).filter((v) => roundTo(v, unit, way) === target);
        const ask = rand.pick(['largest', 'smallest']);
        const answer = ask === 'largest' ? list.at(-1) : list[0];
        return {
            q: `${way}하여 ${PLACES[unit]}의 자리까지 나타내면 ${target}이 되는 자연수 가운데 가장 ${ask === 'largest' ? '큰' : '작은'} 수를 구하세요.`,
            input: 'number', given: { way, unit, target, ask }, solution: String(answer), ans: String(answer),
            exp: `${target}이 되는 자연수는 ${list[0]}부터 ${list.at(-1)}까지예요.`,
            hint: `${target} 근처의 수를 ${way}해 보면서 어디까지 되는지 찾아보세요.`,
        };
    },
};

// --- 분수의 곱셈
const partOfPart = {
    id: 'g5-part-of-part',
    name: '분수의 분수만큼 칠하기',
    levels: [1, 2],
    generate: (rand, level) => {
        const pool = properFractions(2, 6).filter(([n]) => (level === 1 ? n === 1 : true));
        const [f, g] = rand.until(() => [rand.pick(pool), rand.pick(pool)], ([a, b]) => a[1] * b[1] <= 30 && (level === 1 || (a[0] > 1 && b[1] > 2)));
        const [cols, rows] = [f[1], g[1]];
        const [cw, ch] = [250 / cols, 170 / rows];
        const places = range(rows * cols).filter((i) => i % cols < f[0]);
        const count = f[0] * g[0];
        return {
            q: `연하게 칠한 부분은 전체의 ${f[0]}/${f[1]}이에요. ${f[0]}/${f[1]}의 ${g[0]}/${g[1]}만큼 진하게 칠하세요.`,
            input: 'parts', places,
            figure: scene(270, 190, range(rows * cols).map((i) => part(i, rect(10 + (i % cols) * cw, 10 + Math.floor(i / cols) * ch, cw, ch, i % cols < f[0] ? 'soft' : 'white'), `${Math.floor(i / cols) + 1}째 줄 ${(i % cols) + 1}째 칸`)), { mm: 60, px: 380 }),
            given: { f, g }, solution: places.filter((i) => Math.floor(i / cols) < g[0]), ans: `${count}칸 (${count}/${cols * rows})`,
            exp: `전체 ${cols * rows}칸 가운데 ${f[0]} × ${g[0]} = ${count}칸이므로 ${f[0]}/${f[1]} × ${g[0]}/${g[1]} = ${show([count, cols * rows])}이에요.`,
            hint: `연한 부분만 보고, 가로줄 ${rows}개 가운데 ${g[0]}개만큼 칠해 보세요.`,
        };
    },
};
const timesNatural = {
    id: 'g5-times-natural',
    name: '분수와 자연수의 곱',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        if (level === 3) {
            const [n, d] = rand.pick(properFractions(3, 8).filter(([top]) => top > 1));
            const [p, q] = rand.pick(properFractions(2, 5));
            const total = d * q * rand.int(1, 3);
            return restStory(total, n, d, p, q, (((total * (d - n)) / d) * p) / q);
        }
        const [n, d] = rand.pick(properFractions(3, 8).filter(([top]) => (level === 1 ? top === 1 : top > 1)));
        const k = rand.until(() => rand.int(2, 6), (v) => (n * v) / d < 4 && (level === 1 || n * v > d));
        const bars = Math.ceil((n * k) / d) + ((n * k) % d === 0 ? 1 : 0);
        const count = n * k;
        return {
            q: `막대 하나가 1이에요. ${n}/${d} × ${k}의 값만큼 칠하세요.`, input: 'parts',
            figure: scene(320, bars * 42 + 12, range(bars).flatMap((i) => strip(10, 10 + i * 42, 300, 32, d, { from: i * d })), { mm: 76, px: 460 }),
            given: { f: [n, d], k }, solution: range(count), ans: `${count}칸 (${show([count, d])})`,
            exp: `1/${d}이 ${n} × ${k} = ${count}개이므로 ${count}/${d}${show([count, d]) === `${count}/${d}` ? '' : ` = ${show([count, d])}`}이에요. 분모에는 곱하지 않아요.`,
            hint: `한 칸은 1/${d}이에요. ${n}칸씩 ${k}번 칠해 보세요.`,
        };
    },
};
const restStory = (total, n, d, p, q, answer) => ({
    q: `리본이 ${total}cm 있어요. 전체의 ${n}/${d}을 쓰고, 남은 리본의 ${p}/${q}을 동생에게 주었어요. 동생에게 준 리본은 몇 cm일까요?`,
    input: 'number', unit: 'cm',
    figure: scene(320, 66, [rect(10, 14, (300 * n) / d, 34, 'soft'), rect(10 + (300 * n) / d, 14, 300 - (300 * n) / d, 34, 'white'), text(10 + (150 * n) / d, 31, '쓴 부분', { size: 13 }), text(310 - (150 * (d - n)) / d, 31, '남음', { size: 13 })], { mm: 76 }),
    given: { total, n, d, p, q }, solution: String(answer), ans: `${answer}cm`,
    exp: `남은 리본은 전체의 ${d - n}/${d}이므로 ${total} × ${d - n}/${d} × ${p}/${q} = ${answer}이에요.`,
    hint: '쓰고 남은 부분이 전체의 몇 분의 몇인지 먼저 구해 보세요.',
});
const productSize = {
    id: 'g5-product-size',
    name: '곱의 크기 어림하기',
    levels: [2, 3],
    generate: (rand, level) => {
        const base = rand.int(3, 15);
        const fs = rand.pickN(properFractions(2, 9), 4).map(([n, d]) => `${n}/${d}`);
        const factors = level === 2 ? [fs[0], fs[1], '1', `1 ${fs[2]}`] : [fs[0], fs[1], '1', `1 ${fs[2]}`, `2 ${fs[3]}`, `${rand.int(7, 9)}/6`];
        const isLess = rand.bool();
        const right = factors.filter((f) => (isLess ? f.includes('/') && !f.includes(' ') && Number(f.split('/')[0]) < Number(f.split('/')[1]) : f.includes(' ') || (f.includes('/') && Number(f.split('/')[0]) > Number(f.split('/')[1]))));
        return {
            q: `계산하지 않고, 값이 ${base}보다 ${isLess ? '작은' : '큰'} 것을 모두 고르세요.`, input: 'pick', choices: rand.shuffle(factors).map((f) => `${base} × ${f}`),
            given: { base, isLess }, solution: right.map((f) => `${base} × ${f}`), ans: right.map((f) => `${base} × ${f}`).join(', '),
            exp: '1보다 작은 수를 곱하면 작아지고, 1을 곱하면 그대로이고, 1보다 큰 수를 곱하면 커져요.',
            hint: '곱하는 수를 1과 견주어 보세요.',
        };
    },
};
const mixedProduct = {
    id: 'g5-mixed-product',
    name: '분수의 곱 구하기',
    levels: [2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const cards = rand.pickN(range(8, 2), 4).sort((a, b) => a - b);
            const isSmall = rand.bool();
            const [a, b, c, d] = cards;
            const answer = isSmall ? [a * b, c * d] : null;
            // The largest product of two proper fractions, by trying every way
            const best = range(4).flatMap((i) => range(4).flatMap((j) => range(4).flatMap((k) => range(4).map((l) => [i, j, k, l]))))
                .filter((order) => new Set(order).size === 4).map((order) => order.map((i) => cards[i]))
                .filter(([n, m, p, q]) => n < m && p < q).map(([n, m, p, q]) => [n * p, m * q]).sort((x, y) => y[0] / y[1] - x[0] / x[1])[0];
            const result = answer ?? best;
            return {
                q: `수 카드 ${cards.join(', ')}를 한 번씩 모두 써서 진분수 2개를 만들어 곱하려고 해요. 곱이 가장 ${isSmall ? '작을' : '클'} 때의 값을 구하세요.`,
                input: 'number', pad: 'fraction', given: { cards, isSmall }, solution: show(result), ans: show(result),
                exp: isSmall ? `분자에 작은 수 ${a}, ${b}를, 분모에 큰 수 ${c}, ${d}를 놓아요. ${a * b}/${c * d}${show(result) === `${a * b}/${c * d}` ? '' : ` = ${show(result)}`}` : `두 분수가 모두 진분수가 되도록 놓으면 가장 큰 곱은 ${show(result)}이에요.`,
                hint: isSmall ? '분자와 분모 가운데 어디에 작은 수를 두어야 할까요?' : '분모는 분자보다 커야 해요. 만들 수 있는 짝을 하나씩 써서 견주어 보세요.',
            };
        }
        const make = () => { const [n, d] = rand.pick(properFractions(2, level === 2 ? 9 : 5)); return { whole: level === 2 ? 0 : rand.int(1, 3), n, d }; };
        const [f, g] = rand.until(() => [make(), make()], ([a, b]) => a.d !== b.d && a.d * b.d <= 60);
        const [x, y] = [f, g].map(({ whole, n, d }) => [whole * d + n, d]);
        const write = ({ whole, n, d }) => (whole ? `${whole} ${n}/${d}` : `${n}/${d}`);
        const answer = show(multiply(x, y));
        const w = 230;
        const cutX = (w * f.whole) / (x[0] / x[1]);
        const cutY = (130 * g.whole) / (y[0] / y[1]);
        return {
            q: level === 2 ? `계산하세요. ${write(f)} × ${write(g)}` : `가로 ${write(f)}m, 세로 ${write(g)}m인 직사각형의 넓이는 몇 m²일까요?`,
            input: 'number', pad: 'fraction', unit: level === 2 ? '' : 'm²',
            figure: level === 2 ? undefined : scene(310, 170, [rect(10, 10, w, 130, 'soft'), ...frac(10 + w / 2, 156, write(f), { size: 13 }), ...frac(276, 75, write(g), { size: 13 })], { mm: 70, help: [line(10 + cutX, 10, 10 + cutX, 140, 'help'), line(10, 10 + cutY, 10 + w, 10 + cutY, 'help')] }),
            given: { f, g }, solution: answer, ans: `${answer}${level === 2 ? '' : 'm²'}`,
            exp: level === 2 ? `분자끼리, 분모끼리 곱하면 ${f.n * g.n}/${f.d * g.d}${answer === `${f.n * g.n}/${f.d * g.d}` ? '' : ` = ${answer}`}이에요.` : `대분수를 가분수로 바꾸면 ${x[0]}/${x[1]} × ${y[0]}/${y[1]} = ${answer}이에요.`,
            hint: level === 2 ? '분자는 분자끼리, 분모는 분모끼리 곱해요.' : '점선으로 나눈 네 조각을 모두 더해야 해요. 가분수로 바꾸면 한 번에 구할 수 있어요.',
        };
    },
};

// --- 합동과 대칭
const turnPoints = (points, times) => range(times).reduce((ps) => ps.map(([x, y]) => [-y, x]), points);
const flipPoints = (points) => points.map(([x, y]) => [-x, y]);
const settle = (points) => { const [mx, my] = [Math.min(...points.map(([x]) => x)), Math.min(...points.map(([, y]) => y))]; return points.map(([x, y]) => [x - mx, y - my]); };
const onDots = (label, points, size = 4) => {
    const c = 26;
    return card(label, size * c + 16, size * c + 16, [...gridLines(8, 8, c, size, size), poly(points.map(([x, y]) => [8 + x * c, 8 + y * c]), 'soft', 'bold')]);
};
const SHAPES = [
    [[0, 0], [3, 0], [0, 2]], [[0, 0], [4, 0], [1, 2]], [[0, 0], [3, 0], [4, 2], [0, 2]], [[0, 0], [2, 0], [2, 1], [1, 1], [1, 3], [0, 3]],
    [[0, 0], [3, 0], [3, 1], [1, 1], [1, 2], [0, 2]], [[0, 0], [2, 0], [3, 3], [0, 2]],
];
const congruent = {
    id: 'g5-congruent',
    name: '합동인 도형 찾기',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const base = rand.pick(SHAPES);
        const same = range(4).flatMap((i) => (level === 1 ? (i % 2 === 0 ? [turnPoints(base, i)] : []) : level === 2 ? [turnPoints(base, i)] : [turnPoints(base, i), turnPoints(flipPoints(base), i)])).map(settle);
        const looks = (points) => [...points].map((p) => p.join()).sort().join(' ');
        const unique = same.filter((points, i) => same.findIndex((other) => looks(other) === looks(points)) === i);
        // One corner moved by one square makes a shape that only looks alike
        const isMatch = (points) => range(4).some((i) => [turnPoints(base, i), turnPoints(flipPoints(base), i)].some((p) => looks(settle(p)) === looks(points)));
        const wrong = base.length === 6
            ? base.flatMap((_, i) => (i === 1 ? [base.map(([x, y]) => (x > 1 ? [x + 1, y] : [x, y])), base.map(([x, y]) => (y > 1 ? [x, y + 1] : [x, y]))] : []))
            : base.flatMap((_, i) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => base.map(([x, y], k) => (k === i ? [x + dx, y + dy] : [x, y]))));
        const usable = wrong.map(settle).filter((points) => points.flat().every((v) => v <= 4) && !isMatch(points) && Math.abs(sum(points.map(([x, y], i) => { const [nx, ny] = points[(i + 1) % points.length]; return x * ny - nx * y; }))) > 3);
        const rights = rand.pickN(unique, Math.min(unique.length, rand.int(level === 1 ? 1 : 2, level === 1 ? 2 : 3)));
        const wrongs = rand.pickN(usable.filter((p, i) => usable.findIndex((o) => looks(o) === looks(p)) === i), 5 - rights.length);
        const all = rand.shuffle([...rights, ...wrongs]);
        const solution = all.flatMap((points, i) => (rights.includes(points) ? [LABELS[i]] : []));
        return {
            q: '맨 위의 도형과 합동인 도형을 모두 고르세요.', input: 'pick', choices: all.map((points, i) => onDots(LABELS[i], points)),
            figure: scene(120, 120, onDots('', settle(base)).items, { mm: 28, px: 150 }), given: { base, all }, solution, ans: solution.join(', '),
            exp: '모양과 크기가 같아서 포개었을 때 완전히 겹치면 합동이에요. 돌리거나 뒤집어서 겹쳐도 합동이에요.',
            hint: '변의 길이를 모눈으로 세어 보고, 돌리거나 뒤집은 모양도 생각해 보세요.',
        };
    },
};
const blob = (rand, cells, start, count, near) => {
    const shape = [start];
    while (shape.length < count) {
        const next = [...new Set(shape.flatMap(near))].filter((c) => cells.includes(c) && !shape.includes(c));
        if (next.length === 0) break;
        shape.push(rand.pick(next));
    }
    return shape;
};
const nearIn = (n) => (cell) => { const [r, c] = [Math.floor(cell / n), cell % n]; return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n).map(([a, b]) => a * n + b); };
const symmetryBoard = (n, given, extra) => scene(n * 40 + 16, n * 40 + 16, [
    ...range(n * n).map((i) => {
        const [r, c] = [Math.floor(i / n), i % n];
        const square = rect(8 + c * 40, 8 + r * 40, 40, 40, given.includes(i) ? 'soft' : 'white', 'thin');
        return given.includes(i) ? square : part(i, square, `${r + 1}째 줄 ${c + 1}째 칸`);
    }), ...extra,
], { mm: 58, px: 320 });
const lineSymmetry = {
    id: 'g5-line-symmetry',
    name: '선대칭도형 완성하기',
    levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const n = level === 1 ? 4 : 6;
        const near = nearIn(n);
        const mirrors = { x: (r, c) => [r, n - 1 - c], y: (r, c) => [n - 1 - r, c], d: (r, c) => [c, r] };
        const axes = level === 1 ? ['x'] : level === 2 ? [rand.pick(['x', 'y'])] : level === 3 ? ['d'] : ['x', 'y'];
        const move = (cell, axis) => { const [r, c] = mirrors[axis](Math.floor(cell / n), cell % n); return r * n + c; };
        const isGivenSide = (cell) => { const [r, c] = [Math.floor(cell / n), cell % n]; return axes.every((axis) => ({ x: c < n / 2, y: r < n / 2, d: c <= r })[axis]); };
        const side = range(n * n).filter(isGivenSide);
        const given = rand.until(() => blob(rand, side, rand.pick(side), level === 1 ? rand.int(3, 5) : level === 4 ? rand.int(3, 6) : rand.int(4, 8), near), (shape) => {
            // Touches the axis, and is not the same when only moved across
            const touches = axes.every((axis) => shape.some((cell) => ({ x: cell % n === n / 2 - 1, y: Math.floor(cell / n) === n / 2 - 1, d: cell % n === Math.floor(cell / n) })[axis]));
            const slid = shape.map((cell) => (axes[0] === 'x' ? cell + n / 2 : cell + (n * n) / 2)).sort((a, b) => a - b).join();
            return shape.length >= 3 && touches && slid !== shape.map((cell) => move(cell, axes[0])).sort((a, b) => a - b).join();
        });
        const full = axes.reduce((cells, axis) => [...new Set([...cells, ...cells.map((cell) => move(cell, axis))])], given);
        const solution = full.filter((cell) => !given.includes(cell)).sort((a, b) => a - b);
        const [mid, end] = [8 + n * 20, 8 + n * 40];
        const drawn = axes.map((axis) => ({ x: line(mid, 2, mid, end + 6, 'help'), y: line(2, mid, end + 6, mid, 'help'), d: line(4, 4, end + 4, end + 4, 'help') })[axis]);
        return {
            q: level === 4 ? '점선 두 개가 모두 대칭축인 선대칭도형이 되도록 빈칸을 칠하세요.' : '점선을 대칭축으로 하는 선대칭도형이 되도록 빈칸을 칠하세요.',
            input: 'parts', places: 'exact', figure: symmetryBoard(n, given, drawn), given: { n, axes, cells: given }, solution, ans: `${solution.length}칸`,
            exp: '대칭축을 따라 접으면 완전히 겹쳐야 해요. 대응하는 칸은 대칭축에서 같은 거리에 있어요.',
            hint: '연한 칸이 점선에서 몇 칸 떨어져 있는지 세고, 반대쪽으로 똑같이 세어 보세요.',
        };
    },
};
const pointSymmetry = {
    id: 'g5-point-symmetry',
    name: '점대칭도형 완성하기',
    levels: [2, 3],
    generate: (rand, level) => {
        const n = level === 2 ? 4 : 6;
        const side = range((n * n) / 2);
        const given = rand.until(() => blob(rand, side, (n * n) / 2 - 1 - rand.int(0, n - 1), level === 2 ? rand.int(3, 5) : rand.int(4, 8), nearIn(n)), (shape) => {
            const flat = shape.map((cell) => (n - 1 - Math.floor(cell / n)) * n + (cell % n)).sort((a, b) => a - b).join();
            return shape.length >= 3 && flat !== shape.map((cell) => n * n - 1 - cell).sort((a, b) => a - b).join();
        });
        const solution = given.map((cell) => n * n - 1 - cell).sort((a, b) => a - b);
        const mid = 8 + n * 20;
        return {
            q: '●을 대칭의 중심으로 하는 점대칭도형이 되도록 빈칸을 칠하세요.', input: 'parts', places: 'exact',
            figure: symmetryBoard(n, given, [circle(mid, mid, 6, 'dark')]), given: { n, cells: given }, solution, ans: `${solution.length}칸`,
            exp: '대칭의 중심을 두고 180° 돌리면 완전히 겹쳐야 해요. 위아래와 좌우가 모두 바뀌어요.',
            hint: '한 칸에서 중심까지 간 만큼, 중심을 지나 똑같이 더 가 보세요.',
        };
    },
};

// --- 소수의 곱셈
const hundredBoard = {
    id: 'g5-hundred-board',
    name: '모눈 100칸으로 보는 소수의 곱',
    levels: [1, 2],
    generate: (rand, level) => {
        if (level === 1) {
            const [a, k] = rand.until(() => [rand.int(2, 9), rand.int(2, 6)], ([x, y]) => x * y <= 30);
            const bars = Math.ceil((a * k) / 10) + ((a * k) % 10 === 0 ? 1 : 0);
            return {
                q: `막대 하나가 1이에요. ${inTenths(a)} × ${k}의 값만큼 칠하세요.`, input: 'parts',
                figure: scene(320, bars * 42 + 12, range(bars).flatMap((i) => strip(10, 10 + i * 42, 300, 32, 10, { from: i * 10 })), { mm: 76, px: 460 }),
                given: { a, k }, solution: range(a * k), ans: `${a * k}칸 (${inTenths(a * k)})`, exp: `0.1이 ${a} × ${k} = ${a * k}개이므로 ${inTenths(a * k)}이에요.`, hint: `한 칸은 0.1이에요. ${a}칸씩 ${k}번 칠해 보세요.`,
            };
        }
        const [a, b] = [rand.int(2, 9), rand.int(2, 9)];
        const places = range(100).filter((i) => i % 10 < a);
        return {
            q: `큰 정사각형이 1이고, 연하게 칠한 부분은 ${inTenths(a)}이에요. ${inTenths(a)} × ${inTenths(b)}의 값만큼 진하게 칠하세요.`, input: 'parts', places,
            figure: scene(276, 276, grid(8, 8, 26, 10, 10, { soft: (r, c) => c < a, paint: true }), { mm: 62, px: 380 }),
            given: { a, b }, solution: places.filter((i) => Math.floor(i / 10) < b), ans: `${a * b}칸 (${decimal(a * b, 2)})`,
            exp: `작은 한 칸은 0.01이에요. ${a} × ${b} = ${a * b}칸이므로 ${decimal(a * b, 2)}이에요.`,
            hint: `연한 부분에서 가로줄 10개 가운데 ${b}개만큼 칠해요. 누른 채 움직이면 여러 칸이 칠해져요.`,
        };
    },
};
const decimalPoint = {
    id: 'g5-decimal-point',
    name: '곱의 소수점 위치',
    levels: [2, 3],
    generate: (rand, level) => {
        const [a, b] = rand.until(() => [rand.int(12, 98), rand.int(12, 98)], ([x, y]) => (x * y) % 10 !== 0 && x % 10 !== 0 && y % 10 !== 0);
        const [p, q] = level === 2 ? rand.pick([[1, 0], [2, 0], [0, 1]]) : rand.pick([[1, 1], [1, 2], [2, 1]]);
        const at = (places) => decimal(a * b, places);
        const right = at(p + q);
        const choices = [p + q - 1, p + q, p + q + 1, p + q + 2].filter((v) => v >= 0).map(at);
        return {
            q: `${a} × ${b} = ${a * b}이에요. ${decimal(a, p)} × ${decimal(b, q)}의 값을 고르세요.`, input: 'choice', choices, given: { a, b, p, q }, solution: right, ans: right,
            exp: `곱하는 두 수의 소수점 아래 자리 수를 더하면 ${p} + ${q} = ${p + q}이므로 곱도 소수 ${['한', '두', '세', '네', '다섯', '여섯'][p + q - 1]} 자리 수예요.`,
            hint: '두 수가 각각 몇 분의 1이 되었는지 생각해 보세요. 자연수로 어림해 보는 것도 좋아요.',
        };
    },
};
const decimalStory = {
    id: 'g5-decimal-story',
    name: '소수의 곱셈 활용하기',
    levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 1) {
            const [a, k] = [rand.int(2, 9), rand.int(3, 9)];
            return { q: `우유가 한 병에 ${inTenths(a)}L씩 들어 있어요. ${k}병에 든 우유는 모두 몇 L일까요?`, input: 'number', pad: 'decimal', unit: 'L', figure: scene(320, 80, range(k).map((i) => [rect(14 + i * 34, 26, 24, 44, 'soft'), rect(20 + i * 34, 12, 12, 14, 'white')]), { mm: 70 }), given: { x: [a, 10], y: [k, 1], minus: 0 }, solution: inTenths(a * k), ans: `${inTenths(a * k)}L`, exp: `${inTenths(a)} × ${k} = ${inTenths(a * k)}이에요. 0.1이 ${a * k}개예요.`, hint: `0.1이 모두 몇 개인지 생각해 보세요.` };
        }
        const [a, b] = rand.until(() => [rand.int(12, 98), rand.int(12, 98)], ([x, y]) => x % 10 !== 0 && y % 10 !== 0 && x > y);
        if (level === 2) {
            const k = rand.int(3, 9);
            return { q: `한 변이 ${inTenths(b)}cm인 ${{ 3: '정삼각형', 4: '정사각형', 5: '정오각형', 6: '정육각형', 7: '정칠각형', 8: '정팔각형', 9: '정구각형' }[k]}의 둘레는 몇 cm일까요?`, input: 'number', pad: 'decimal', unit: 'cm', given: { x: [b, 10], y: [k, 1], minus: 0 }, solution: inTenths(b * k), ans: `${inTenths(b * k)}cm`, exp: `${b} × ${k} = ${b * k}이므로 ${inTenths(b)} × ${k} = ${inTenths(b * k)}이에요.`, hint: '변이 몇 개인지 생각하고, 자연수의 곱셈으로 바꾸어 보세요.' };
        }
        const [w, h] = [230, Math.max(50, (230 * b) / a)];
        const hole = level === 4 ? rand.int(2, 9) : 0;
        const answer = decimal(a * b - hole * hole, 2);
        return {
            q: level === 3 ? `가로 ${inTenths(a)}m, 세로 ${inTenths(b)}m인 텃밭의 넓이는 몇 m²일까요?` : `가로 ${inTenths(a)}m, 세로 ${inTenths(b)}m인 텃밭 안에 한 변이 ${inTenths(hole)}m인 정사각형 모양 창고가 있어요. 창고를 뺀 텃밭의 넓이는 몇 m²일까요?`,
            input: 'number', pad: 'decimal', unit: 'm²',
            figure: scene(310, h + 40, [rect(10, 8, w, h, 'soft'), ...(hole ? [rect(30, 20, 26, 26, 'white')] : []), text(10 + w / 2, h + 26, `${inTenths(a)}m`), text(w + 18, 8 + h / 2, `${inTenths(b)}m`, { anchor: 'start', size: 14 })], { mm: 66 }),
            given: { x: [a, 10], y: [b, 10], minus: hole * hole }, solution: answer, ans: `${answer}m²`,
            exp: `${a} × ${b} = ${a * b}이므로 ${inTenths(a)} × ${inTenths(b)} = ${decimal(a * b, 2)}이에요.${hole ? ` 창고 ${inTenths(hole)} × ${inTenths(hole)} = ${decimal(hole * hole, 2)}를 빼면 ${answer}이에요.` : ''}`,
            hint: `${Math.round(a / 10)} × ${Math.round(b / 10)}로 어림해서 소수점의 자리를 확인해 보세요.`,
        };
    },
};

// --- 직육면체
const CORNERS = { ㄱ: [0, 1, 0], ㄴ: [0, 0, 0], ㄷ: [1, 0, 0], ㄹ: [1, 1, 0], ㅁ: [0, 1, 1], ㅂ: [0, 0, 1], ㅅ: [1, 0, 1], ㅇ: [1, 1, 1] };
const FACES = ['ㄱㄴㄷㄹ', 'ㅁㅂㅅㅇ', 'ㄱㄴㅂㅁ', 'ㄹㄷㅅㅇ', 'ㄱㅁㅇㄹ', 'ㄴㅂㅅㄷ'];
const boxAt = (name, x, y, w, h, d) => { const [cx, cy, cz] = CORNERS[name]; return [x + cx * w + cz * d * 0.5, y - cy * h - cz * d * 0.4]; };
const boxFace = {
    id: 'g5-box-face',
    name: '직육면체의 평행한 면과 수직인 면',
    levels: [1, 2],
    generate: (rand, level) => {
        const base = rand.pick(FACES);
        const shared = (face) => [...face].filter((c) => base.includes(c)).length;
        const right = FACES.filter((face) => face !== base && shared(face) === (level === 1 ? 0 : 2));
        const [w, h, d] = [rand.int(90, 150), rand.int(60, 110), rand.int(70, 120)];
        const [x, y] = [34, h + d * 0.4 + 24];
        return {
            q: `직육면체에서 색칠한 면 ${base}과 ${level === 1 ? '평행한 면을' : '수직인 면을 모두'} 고르세요.`, input: level === 1 ? 'choice' : 'pick',
            choices: FACES.filter((face) => face !== base).map((face) => `면 ${face}`),
            figure: scene(w + d * 0.5 + 70, y + 26, [
                poly([...base].map((c) => boxAt(c, x, y, w, h, d)), 'soft'),
                ...cuboid(x, y, w, h, d, { fill: 'none' }),
                ...Object.keys(CORNERS).map((c) => { const [cx, cy] = boxAt(c, x, y, w, h, d); const [px, py] = CORNERS[c]; const isInner = c === 'ㄹ' || c === 'ㅂ'; const right = Boolean(px) !== isInner; const up = Boolean(py) !== isInner; return text(cx + (right ? 11 : -11), cy + (up ? -10 : 11), c, { size: 14 }); }),
            ], { mm: 66 }),
            given: { base, level }, solution: level === 1 ? `면 ${right[0]}` : right.map((face) => `면 ${face}`), ans: right.map((face) => `면 ${face}`).join(', '),
            exp: level === 1 ? '서로 마주 보는 두 면은 만나지 않으므로 평행해요. 직육면체에는 평행한 면이 3쌍 있어요.' : '한 면과 만나는 네 면은 모두 그 면과 수직이에요.',
            hint: level === 1 ? '색칠한 면과 꼭짓점이 하나도 겹치지 않는 면을 찾아보세요.' : '색칠한 면과 모서리에서 만나는 면을 모두 찾아보세요.',
        };
    },
};
const boxCount = {
    id: 'g5-box-count',
    name: '겨냥도에서 보이는 것과 안 보이는 것',
    levels: [1],
    generate: (rand) => {
        const [what, isSeen, answer] = rand.pick([['면', true, 3], ['면', false, 3], ['모서리', true, 9], ['모서리', false, 3], ['꼭짓점', true, 7], ['꼭짓점', false, 1]]);
        const [w, h, d] = [rand.int(70, 160), rand.int(50, 110), rand.int(50, 120)];
        return {
            q: `직육면체의 겨냥도에서 ${isSeen ? '보이는' : '보이지 않는'} ${withParticle(what, '은')} 몇 개일까요?`, input: 'number', unit: '개',
            figure: scene(w + d * 0.5 + 24, h + d * 0.4 + 24, cuboid(12, h + d * 0.4 + 12, w, h, d), { mm: 60 }), given: { what, isSeen }, solution: String(answer), ans: `${answer}개`,
            exp: '보이는 것은 면 3개, 모서리 9개, 꼭짓점 7개이고, 보이지 않는 것은 면 3개, 모서리 3개, 꼭짓점 1개예요.', hint: '보이는 모서리는 실선으로, 보이지 않는 모서리는 점선으로 그려요.',
        };
    },
};
const boxEdges = {
    id: 'g5-box-edges',
    name: '모서리의 길이',
    levels: [2, 3, 4],
    generate: (rand, level) => {
        const [w, d, h] = rand.until(() => [rand.int(3, 12), rand.int(3, 12), rand.int(3, 12)], (v) => new Set(v).size === 3);
        const total = 4 * (w + d + h);
        const s = 11;
        const box = [...cuboid(14, h * s + d * s * 0.4 + 12, w * s, h * s, d * s), text(14 + (w * s) / 2, h * s + d * s * 0.4 + 28, `${w}cm`, { size: 14 }), text(22 + w * s + d * s * 0.27, h * s + d * s * 0.3 + 16, `${d}cm`, { size: 14, anchor: 'start' }), text(20 + w * s + d * s * 0.5, (h * s) / 2 + 10, level === 3 ? '?' : `${h}cm`, { size: 14, anchor: 'start' })];
        const picture = scene(w * s + d * s * 0.5 + 62, h * s + d * s * 0.4 + 42, box, { mm: 62 });
        if (level === 4) {
            const knot = rand.int(2, 5) * 5;
            const ribbon = 2 * w + 2 * d + 4 * h + knot;
            return {
                q: `그림과 같은 상자를 끈으로 둘러 묶었어요. 끈은 가로 방향과 세로 방향으로 한 번씩 둘렀고 매듭에 ${knot}cm를 썼어요. 사용한 끈은 모두 몇 cm일까요?`, input: 'number', unit: 'cm', figure: picture,
                given: { sides: [w, d, h], knot }, solution: String(ribbon), ans: `${ribbon}cm`, exp: `가로 2번, 세로 2번, 높이 4번과 매듭이므로 ${w} × 2 + ${d} × 2 + ${h} × 4 + ${knot} = ${ribbon}이에요.`, hint: '끈이 윗면, 아랫면, 옆면을 각각 몇 번 지나는지 세어 보세요.',
            };
        }
        return {
            q: level === 2 ? '직육면체의 모든 모서리의 길이의 합은 몇 cm일까요?' : `모든 모서리의 길이의 합이 ${total}cm인 직육면체예요. ? 에 알맞은 길이는 몇 cm일까요?`, input: 'number', unit: 'cm', figure: picture,
            given: { sides: [w, d, h], total, isReverse: level === 3 }, solution: String(level === 2 ? total : h), ans: `${level === 2 ? total : h}cm`,
            exp: level === 2 ? `길이가 같은 모서리가 4개씩 있어요. (${w} + ${d} + ${h}) × 4 = ${total}` : `세 모서리의 합은 ${total} ÷ 4 = ${total / 4}cm이므로 ${total / 4} - ${w} - ${d} = ${h}이에요.`,
            hint: '길이가 같은 모서리가 몇 개씩 있는지 세어 보세요.',
        };
    },
};
const drawNet = (label, cells) => {
    const c = 26;
    const [w, h] = [Math.max(...cells.map(([x]) => x)) + 1, Math.max(...cells.map(([, y]) => y)) + 1];
    return card(label, 5 * c + 12, 4 * c + 12, cells.map(([x, y]) => rect(6 + (x + (5 - w) / 2) * c, 6 + (y + (4 - h) / 2) * c, c, c, 'soft')));
};
const settleNet = (cells) => { const [mx, my] = [Math.min(...cells.map(([x]) => x)), Math.min(...cells.map(([, y]) => y))]; const list = cells.map(([x, y]) => [x - mx, y - my]); return Math.max(...list.map(([, y]) => y)) > 3 ? list.map(([x, y]) => [y, x]) : list; };
const cubeNets = {
    id: 'g5-cube-nets',
    name: '정육면체의 전개도 찾기',
    levels: [2, 3],
    generate: (rand, level) => {
        const looks = (cells) => cells.map((c) => c.join()).sort().join(' ');
        const flips = (cells) => settleNet(cells.map(([x, y]) => (level === 3 ? [x, -y] : [x, y])));
        const good = rand.pickN(CUBE_NETS, rand.int(1, 3)).map(({ cells }) => flips(cells));
        const bad = [];
        while (bad.length < 4 - good.length) {
            const cells = settleNet(rand.pick(CUBE_NETS).cells);
            const moved = rand.pickN(cells, 5);
            const spots = moved.flatMap(([x, y]) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]).filter(([x, y]) => !moved.some(([a, b]) => a === x && b === y));
            const next = settleNet([...moved, rand.pick(spots)]);
            const { isConnected, isCube } = foldNet(next);
            const fits = Math.max(...next.map(([x]) => x)) < 5 && Math.max(...next.map(([, y]) => y)) < 4;
            if (next.length === 6 && isConnected && !isCube && fits && !bad.some((other) => looks(other) === looks(next))) bad.push(next);
        }
        const all = rand.shuffle([...good, ...bad]);
        const solution = all.flatMap((cells, i) => (good.includes(cells) ? [LABELS[i]] : []));
        return {
            q: '접어서 정육면체를 만들 수 있는 전개도를 모두 고르세요.', input: 'pick', choices: all.map((cells, i) => drawNet(LABELS[i], cells)), given: { all }, solution, ans: solution.join(', '),
            exp: '접었을 때 겹치는 면이 없고 서로 마주 보는 면이 3쌍이어야 해요.', hint: '한 면을 바닥에 놓고 접는다고 생각하면서 같은 자리에 오는 면이 있는지 찾아보세요.',
        };
    },
};

// --- 평균과 가능성
const DAYS = ['월', '화', '수', '목', '금'];
const levelBars = {
    id: 'g5-level-bars',
    name: '고르게 만들어 평균 구하기',
    levels: [1, 2],
    generate: (rand, level) => {
        const count = level === 1 ? 3 : 4;
        const values = rand.until(() => range(count).map(() => rand.int(1, 10)), (v) => sum(v) % count === 0 && new Set(v).size > 2 && sum(v) / count >= 3);
        const mean = sum(values) / count;
        return {
            q: '요일별로 접은 종이학의 수예요. 전체 수는 그대로 두고 막대의 높이를 모두 같게 만드세요.', input: 'bars',
            printQ: '요일별로 접은 종이학의 수예요. 전체 수는 그대로 두고 막대의 높이를 모두 같게 하면 몇 개가 될까요? 그 높이에 가로선을 그으세요.',
            table: { head: ['요일', '수 (개)'], columns: values.map((v, i) => [DAYS[i], v]) },
            figure: { kind: 'bars', labels: DAYS.slice(0, count), unit: '개', rows: 10, step: 1, start: values }, given: { values }, solution: values.map(() => mean), ans: `모두 ${mean}개`,
            exp: `(${values.join(' + ')}) ÷ ${count} = ${mean}이에요. 고르게 만든 이 높이가 평균이에요.`, hint: '높은 막대에서 낮은 막대로 하나씩 옮긴다고 생각하세요. 막대의 합은 바뀌지 않아요.',
        };
    },
};
const missingValue = {
    id: 'g5-missing-value',
    name: '평균으로 모르는 값 찾기',
    levels: [2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const times = rand.int(3, 5);
            const mean = rand.int(70, 88);
            const up = rand.int(1, Math.floor((99 - mean) / (times + 1)));
            const answer = (mean + up) * (times + 1) - mean * times;
            return { q: `수학 단원평가를 ${times}번 보았는데 평균이 ${mean}점이에요. 한 번 더 보아서 평균을 ${up}점 올리려면 다음에 몇 점을 받아야 할까요?`, input: 'number', unit: '점', given: { times, mean, up }, solution: String(answer), ans: `${answer}점`, exp: `${times + 1}번의 총점이 ${mean + up} × ${times + 1} = ${(mean + up) * (times + 1)}점이어야 해요. 지금까지의 총점 ${mean * times}점을 빼면 ${answer}점이에요.`, hint: '평균에 횟수를 곱하면 총점이에요. 두 총점을 견주어 보세요.' };
        }
        const count = level === 2 ? 4 : 5;
        const { values, at } = rand.until(() => ({ values: range(count).map(() => rand.int(1, 10)), at: rand.int(0, count - 1) }), ({ values: v, at: i }) => sum(v) % count === 0 && v[i] !== sum(v) / count && new Set(v).size > 2);
        const mean = sum(values) / count;
        return {
            q: `요일별로 읽은 책의 쪽수를 나타낸 그래프예요. 평균이 ${mean}쪽일 때 ${DAYS[at]}요일의 막대를 알맞게 올리세요.`, input: 'bars',
            printQ: `요일별로 읽은 책의 쪽수를 나타낸 그래프예요. 평균이 ${mean}쪽일 때 ${DAYS[at]}요일의 막대를 알맞게 그리세요.`,
            figure: { kind: 'bars', labels: DAYS.slice(0, count), unit: '쪽', rows: 10, step: 1, start: values.map((v, i) => (i === at ? 0 : v)), locked: range(count).filter((i) => i !== at) },
            given: { values: values.filter((_, i) => i !== at), mean, count, at }, solution: values, ans: `${values[at]}쪽`,
            exp: `전체는 ${mean} × ${count} = ${mean * count}쪽이에요. 다른 요일의 합 ${mean * count - values[at]}쪽을 빼면 ${values[at]}쪽이에요.`, hint: `평균 ${mean}쪽에 날수를 곱하면 전체 쪽수를 알 수 있어요.`,
        };
    },
};
const EVENTS = [
    ['주사위를 한 번 굴릴 때 7 이상의 눈이 나올 가능성', 0], ['주사위를 한 번 굴릴 때 6 이하의 눈이 나올 가능성', 1], ['주사위를 한 번 굴릴 때 짝수의 눈이 나올 가능성', 0.5], ['주사위를 한 번 굴릴 때 4 이상의 눈이 나올 가능성', 0.5],
    ['동전을 한 번 던질 때 숫자 면이 나올 가능성', 0.5], ['내일 아침에 해가 서쪽에서 뜰 가능성', 0], ['8월 다음에 9월이 올 가능성', 1], ['1부터 10까지의 수 카드에서 한 장을 뽑을 때 홀수일 가능성', 0.5],
    ['흰 바둑돌만 든 주머니에서 검은 바둑돌을 꺼낼 가능성', 0], ['흰 바둑돌만 든 주머니에서 흰 바둑돌을 꺼낼 가능성', 1], ['1부터 8까지의 수 카드에서 한 장을 뽑을 때 9가 나올 가능성', 0],
];
const TALK = [[0, '불가능하다'], [0.5, '반반이다'], [1, '확실하다']];
const chance = {
    id: 'g5-chance',
    name: '가능성을 말과 수로',
    levels: [1, 2],
    generate: (rand, level) => {
        const isBag = rand.bool();
        const [red, blue] = rand.pick([[4, 0], [0, 4], [2, 2], [3, 3], [5, 0], [0, 5], [1, 1], [0, 6], [6, 0], [4, 4]]);
        const [event, value] = isBag ? ['주머니에서 구슬 한 개를 꺼낼 때 빨간색 구슬이 나올 가능성', red / (red + blue)] : rand.pick(EVENTS);
        const numbers = ['0', '1/2', '1'];
        const solution = level === 1 ? TALK.find(([v]) => v === value)[1] : numbers[value * 2];
        const balls = rand.shuffle([...Array(red).fill(true), ...Array(blue).fill(false)]);
        return {
            q: `${withParticle(event, '을')} ${level === 1 ? '말로' : '수로'} 나타내면 어느 것일까요?`, input: 'choice', choices: level === 1 ? TALK.map(([, t]) => t) : numbers,
            figure: isBag ? scene(300, 100, [rect(10, 10, 280, 80, 'white'), ...balls.flatMap((isRed, i) => [circle(42 + i * 31, 50, 14, isRed ? 'c' : 'soft'), text(42 + i * 31, 50, isRed ? '빨' : '파', { size: 12 })])], { mm: 66 }) : undefined,
            given: { event, red, blue, isBag, level }, solution, ans: solution,
            exp: `${TALK.map(([v, t]) => `${t} ${v === 0.5 ? '1/2' : v}`).join(', ')}로 나타내요. 이 일은 '${TALK.find(([v]) => v === value)[1]}'예요.`, hint: '일어나는 경우와 일어나지 않는 경우를 모두 떠올려 보세요.',
        };
    },
};
const spinner = {
    id: 'g5-spinner',
    name: '회전판 칠하기',
    levels: [2, 3],
    generate: (rand, level) => {
        const n = rand.pick([4, 6, 8, 10, 12]);
        const [value, talk] = level === 2 ? rand.pick([[0.5, '1/2이 되도록'], [1, '1이 되도록'], [0.5, '반반이 되도록']]) : [0.5, null];
        const filled = level === 3 ? rand.int(1, n / 2 - 1) : 0;
        const count = n * value - filled;
        return {
            q: level === 2 ? `화살이 색칠한 곳에 멈출 가능성이 ${talk} 회전판을 칠하세요.` : `이미 ${filled}칸이 칠해져 있어요. 화살이 색칠한 곳에 멈출 가능성이 1/2이 되도록 더 칠하세요.`, input: 'parts',
            figure: scene(210, 210, pie(105, 105, 95, n, { paint: true }).map((item, i) => (i < filled ? { ...item, part: undefined, fill: 'mark' } : { ...item, part: i - filled })).concat([circle(105, 105, 5, 'dark')]), { mm: 48, px: 280 }),
            given: { n, value, filled }, solution: range(count), ans: `${count}칸`,
            exp: value === 1 ? '반드시 색칠한 곳에 멈추려면 모든 칸을 칠해야 해요.' : `${n}칸의 절반인 ${n / 2}칸이 칠해져 있어야 해요.${filled ? ` ${n / 2} - ${filled} = ${count}` : ''}`,
            hint: '칠한 칸과 칠하지 않은 칸의 수를 견주어 보세요.',
        };
    },
};

export const units52 = {
    '/grade/5/range': [rangePick, rangeLine, rounding, roundBack],
    '/grade/5/fraction-multiplication': [partOfPart, timesNatural, productSize, mixedProduct],
    '/grade/5/congruence': [congruent, lineSymmetry, pointSymmetry],
    '/grade/5/decimal-multiplication': [hundredBoard, decimalPoint, decimalStory],
    '/grade/5/cuboid': [boxFace, boxCount, boxEdges, cubeNets],
    '/grade/5/average': [levelBars, missingValue, chance, spinner],
};
