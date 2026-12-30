import { card, circle, cuboid, frac, LABELS, line, part, pie, poly, rect, scene, sector, solid, strip, table, text } from '../draw.js';
import { decimal, divide, gcd, multiply, properFractions, range, show, sum } from '../numbers.js';
import { withParticle } from '../../utils/math/particles.js';

// --- 분수의 나눗셈
const flip = ([n, d]) => (n === 1 ? String(d) : `${d}/${n}`);
const sharePaint = {
    id: 'g6-share-paint',
    name: '똑같이 나눈 몫 칠하기',
    levels: [1, 2],
    generate: (rand, level) => {
        if (level === 1) {
            const [a, b] = rand.until(() => [rand.int(1, 5), rand.int(2, 8)], ([x, y]) => x % y !== 0 && gcd(x, y) === 1 && x * y <= 30);
            return {
                q: `길이가 1인 막대 ${a}개를 ${b}명이 똑같이 나누어 가져요. 한 명의 몫만큼 칠하세요.`, input: 'parts',
                figure: scene(320, a * 40 + 12, range(a).flatMap((i) => strip(10, 10 + i * 40, 300, 30, b, { from: i * b })), { mm: 76, px: 460 }),
                given: { a, b }, solution: range(a), ans: `${a}칸 (${show([a, b])})`,
                exp: `한 칸은 1/${b}이에요. 막대마다 한 칸씩 가지면 ${a}칸이므로 ${a} ÷ ${b} = ${a}/${b}${a > b ? ` = ${show([a, b])}` : ''}이에요.`,
                hint: `막대 하나를 ${b}명이 나누면 한 명이 몇 칸을 가질까요?`,
            };
        }
        const { n, d, k } = rand.until(() => { const [p, q] = rand.pick(properFractions(2, 5)); return { n: p, d: q, k: rand.int(2, 4) }; }, (v) => v.d * v.k <= 20);
        const [cw, ch] = [280 / d, 120 / k];
        const places = range(d * k).filter((i) => i % d < n);
        return {
            q: `연하게 칠한 부분은 ${n}/${d}이에요. ${n}/${d} ÷ ${k}의 몫만큼 진하게 칠하세요.`, input: 'parts', places,
            figure: scene(300, 140, range(d * k).map((i) => part(i, rect(10 + (i % d) * cw, 10 + Math.floor(i / d) * ch, cw, ch, i % d < n ? 'soft' : 'white'), `${Math.floor(i / d) + 1}째 줄 ${(i % d) + 1}째 칸`)), { mm: 70, px: 420 }),
            given: { n, d, k }, solution: range(n), ans: `${n}칸 (${n}/${d * k})`,
            exp: `연한 부분 ${n * k}칸을 ${k}묶음으로 똑같이 나누면 한 묶음이 ${n}칸이에요. ${n}/${d} ÷ ${k} = ${n}/${d} × 1/${k} = ${show([n, d * k])}`,
            hint: `연한 칸을 ${k}묶음으로 똑같이 나누어 보세요.`,
        };
    },
};
const pieces = {
    id: 'g6-pieces',
    name: '몇 도막이 나올까',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const { whole, piece } = rand.until(() => {
            const [m, d] = rand.pick(properFractions(3, 9));
            if (level === 1) return { whole: [m * rand.int(2, 5), d], piece: [m, d] };
            if (level === 2) return { whole: [rand.int(1, 6), 1], piece: [m, d] };
            const other = rand.pick(properFractions(2, 9));
            return { whole: [other[0] + (rand.bool() ? other[1] : 0), other[1]], piece: [m, d] };
        }, ({ whole: w, piece: p }) => {
            const count = (w[0] * p[1]) / (w[1] * p[0]);
            return Number.isInteger(count) && count >= 2 && count <= 15 && w[0] / w[1] <= 6 && (level !== 1 || (w[0] < w[1] || w[0] % w[1] !== 0)) && (level !== 3 || w[1] !== p[1]);
        });
        const count = (whole[0] * piece[1]) / (whole[1] * piece[0]);
        const length = whole[0] / whole[1];
        const w = 290;
        return {
            q: `끈 ${show(whole)}m를 한 도막이 ${piece[0]}/${piece[1]}m가 되게 자르면 모두 몇 도막이 될까요?`, input: 'number', unit: '도막',
            figure: scene(320, 76, [rect(14, 16, w, 28, 'soft'), ...range(Math.floor(length), 1).filter((i) => i < length).map((i) => line(14 + (w * i) / length, 10, 14 + (w * i) / length, 50)), ...frac(14 + w / 2, 62, `${show(whole)}`, { size: 12 }), text(14 + w / 2 + 22, 62, 'm', { size: 12 })], { mm: 76, help: [line(14 + w / count, 6, 14 + w / count, 54, 'help')], after: range(count - 1, 1).map((i) => line(14 + (w * i) / count, 6, 14 + (w * i) / count, 54, 'help')) }),
            given: { whole, piece }, solution: String(count), ans: `${count}도막`,
            exp: `${show(whole)} ÷ ${piece[0]}/${piece[1]} = ${whole[1] === 1 ? whole[0] : `${whole[0]}/${whole[1]}`} × ${flip(piece)} = ${count}이에요.`,
            hint: '점선까지가 한 도막이에요. 분모를 같게 만들면 분자끼리 나누어 구할 수 있어요.',
        };
    },
};
const writeMixed = ([n, d]) => (d === 1 ? String(n) : show([n, d]));
const fractionQuotient = {
    id: 'g6-fraction-quotient',
    name: '분수의 나눗셈 계산',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const { x, y } = rand.until(() => {
            const [f, g] = [rand.pick(properFractions(2, 9)), rand.pick(properFractions(2, 9))];
            if (level === 1) return { x: rand.bool() ? f : [f[0] + f[1] * rand.int(1, 3), f[1]], y: [rand.int(2, 6), 1] };
            if (level === 2) return { x: f, y: g };
            return { x: [f[0] + f[1] * rand.int(1, 3), f[1]], y: rand.bool() ? g : [g[0] + g[1], g[1]] };
        }, ({ x: a, y: b }) => { const q = divide(a, b); return a[1] !== b[1] && q[1] <= 40 && q[0] <= 99 && q[1] > 1; });
        const answer = show(divide(x, y));
        return {
            q: `계산하세요. ${writeMixed(x)} ÷ ${writeMixed(y)}`, input: 'number', pad: 'fraction', given: { x, y }, solution: answer, ans: answer,
            exp: `${x[0] > x[1] || (y[1] > 1 && y[0] > y[1]) ? '대분수는 가분수로 바꾸어요. ' : ''}${x[0]}/${x[1]} × ${flip(y)} = ${answer}이에요.`,
            hint: '나누는 수의 분모와 분자를 바꾸어 곱해요. 나누어지는 수는 그대로 두세요.',
        };
    },
};
const wrongOperation = {
    id: 'g6-wrong-operation',
    name: '잘못 계산한 식 바로잡기',
    levels: [4],
    generate: (rand) => {
        const { x, k } = rand.until(() => ({ x: rand.pick(properFractions(3, 9)), k: rand.pick(properFractions(2, 6)) }), (v) => v.x[1] !== v.k[1] && divide(v.x, v.k)[1] <= 30);
        const wrong = multiply(x, k);
        const answer = show(divide(x, k));
        return {
            q: `어떤 수를 ${k[0]}/${k[1]}로 나누어야 하는데 잘못하여 곱했더니 ${show(wrong)}이 되었어요. 바르게 계산한 값을 구하세요.`, input: 'number', pad: 'fraction',
            given: { wrong, k }, solution: answer, ans: answer,
            exp: `어떤 수는 ${show(wrong)} ÷ ${k[0]}/${k[1]} = ${show(x)}이에요. 바르게 계산하면 ${show(x)} ÷ ${k[0]}/${k[1]} = ${answer}이에요.`,
            hint: '곱셈을 거꾸로 하면 어떤 수를 먼저 구할 수 있어요.',
        };
    },
};
const unitRate = {
    id: 'g6-unit-rate',
    name: '1만큼의 양 구하기',
    levels: [3, 4],
    generate: (rand, level) => {
        const { x, y, k } = rand.until(() => {
            const f = rand.pick(properFractions(2, 8));
            return { x: [f[0] + f[1] * rand.int(0, 2), f[1]], y: rand.pick(properFractions(2, 6)), k: rand.int(2, 5) };
        }, (v) => { const r = divide(v.x, v.y); return r[1] <= 20 && r[0] < 80 && r[1] > 1; });
        const one = divide(x, y);
        const answer = level === 3 ? show(one) : show(multiply(one, [k, 1]));
        const [thing, unit, base] = rand.pick([['수도에서 물이', 'L', '분'], ['달팽이가', 'm', '시간']]);
        const doing = unit === 'L' ? '나와요' : '기어가요';
        return {
            q: `${thing} ${y[0]}/${y[1]}${base} 동안 ${show(x)}${unit} ${doing}. 같은 빠르기로 ${level === 3 ? 1 : k}${base} 동안에는 몇 ${unit} ${unit === 'L' ? '나올까요' : '기어갈까요'}?`,
            input: 'number', pad: 'fraction', unit, given: { x, y, k: level === 3 ? 1 : k }, solution: answer, ans: `${answer}${unit}`,
            exp: `1${base}에 ${show(x)} ÷ ${y[0]}/${y[1]} = ${show(one)}${unit}이에요.${level === 4 ? ` ${k}${base}에는 ${show(one)} × ${k} = ${answer}${unit}예요.` : ''}`,
            hint: `${y[1]}분의 1${base}만큼은 얼마인지 먼저 생각해 보세요.`,
        };
    },
};

// --- 각기둥과 각뿔
const SIDES = { 3: '삼각', 4: '사각', 5: '오각', 6: '육각', 7: '칠각', 8: '팔각', 9: '구각', 10: '십각' };
const solidName = ({ shape, n }) => ({ prism: `${SIDES[n]}기둥`, pyramid: `${SIDES[n]}뿔`, cylinder: '원기둥', cone: '원뿔', frustum: '뿔대' }[shape]);
const drawSolid = (s, x, y, w, h) => (s.shape === 'frustum' ? solid({ shape: 'prism', n: s.n, top: 0.5 }, x, y, w, h) : solid(s, x, y, w, h));
const pickSolids = {
    id: 'g6-pick-solids',
    name: '각기둥과 각뿔 찾기',
    levels: [1],
    generate: (rand) => {
        const target = rand.pick(['prism', 'pyramid']);
        const count = rand.int(2, 3);
        const make = (shape) => ({ shape, n: rand.int(3, 6) });
        const others = rand.shuffle([{ shape: 'cylinder' }, { shape: 'cone' }, { shape: 'frustum', n: rand.int(3, 5) }, make(target === 'prism' ? 'pyramid' : 'prism')]).slice(0, 6 - count);
        const mine = rand.pickN([3, 4, 5, 6], count).map((n) => ({ shape: target, n }));
        const all = rand.shuffle([...mine, ...others]);
        const solution = all.flatMap((s, i) => (s.shape === target ? [LABELS[i]] : []));
        return {
            q: `${withParticle(target === 'prism' ? '각기둥' : '각뿔', '을')} 모두 고르세요.`, input: 'pick', choices: all.map((s, i) => card(LABELS[i], 130, 130, drawSolid(s, 20, 10, 90, 110))),
            given: { target, all }, solution, ans: solution.join(', '),
            exp: target === 'prism' ? '각기둥은 두 밑면이 서로 평행하고 합동인 다각형이에요. 밑면이 원이거나 크기가 다르면 각기둥이 아니에요.' : '각뿔은 밑면이 다각형 하나이고 옆면이 모두 삼각형이에요. 밑면이 원이면 각뿔이 아니에요.',
            hint: '밑면의 모양과 수를 먼저 살펴보세요.',
        };
    },
};
const COUNTS = { prism: (n) => ({ 면: n + 2, 모서리: n * 3, 꼭짓점: n * 2 }), pyramid: (n) => ({ 면: n + 1, 모서리: n * 2, 꼭짓점: n + 1 }) };
const countParts = {
    id: 'g6-count-parts',
    name: '면, 모서리, 꼭짓점의 수',
    levels: [2, 3, 4],
    generate: (rand, level) => {
        const shape = rand.pick(['prism', 'pyramid']);
        const n = rand.int(3, level === 2 ? 6 : 10);
        const counts = COUNTS[shape](n);
        const what = rand.pick(['면', '모서리', '꼭짓점']);
        const name = solidName({ shape, n });
        if (level === 2) {
            return { q: `그림과 같은 ${name}의 ${withParticle(what, '은')} 몇 개일까요?`, input: 'number', unit: '개', figure: scene(170, 160, solid({ shape, n }, 20, 10, 130, 140), { mm: 42, px: 210 }), given: { shape, n, what }, solution: String(counts[what]), ans: `${counts[what]}개`, exp: shape === 'prism' ? `밑면의 변이 ${n}개인 각기둥은 면 ${n + 2}개, 모서리 ${n * 3}개, 꼭짓점 ${n * 2}개예요.` : `밑면의 변이 ${n}개인 각뿔은 면 ${n + 1}개, 모서리 ${n * 2}개, 꼭짓점 ${n + 1}개예요.`, hint: '점선으로 그린 보이지 않는 부분도 세어야 해요.' };
        }
        const names = range(8, 3).flatMap((k) => ['prism', 'pyramid'].map((s) => ({ s, k })));
        const kind = shape === 'prism' ? '각기둥' : '각뿔';
        if (level === 3) {
            const others = [{ shape: shape === 'prism' ? 'pyramid' : 'prism', n }, { shape, n: n === 10 ? 8 : n + 1 }, { shape, n: n === 3 ? 5 : n - 1 }].map(solidName);
            return { q: `${withParticle(what, '이')} ${counts[what]}개인 ${kind}의 이름을 고르세요.`, input: 'choice', choices: rand.shuffle([name, ...others]), given: { shape, what, count: counts[what] }, solution: name, ans: name, exp: `밑면의 변의 수를 □라고 하면 ${kind}의 ${what} 수는 ${{ prism: { 면: '□ + 2', 모서리: '□ × 3', 꼭짓점: '□ × 2' }, pyramid: { 면: '□ + 1', 모서리: '□ × 2', 꼭짓점: '□ + 1' } }[shape][what]}예요. □ = ${n}이므로 ${name}이에요.`, hint: '밑면이 삼각형일 때와 사각형일 때를 세어 보고 규칙을 찾아보세요.' };
        }
        const total = counts.면 + counts.모서리 + counts.꼭짓점;
        const answers = names.filter(({ s, k }) => s === shape && sum(Object.values(COUNTS[s](k))) === total);
        return { q: `면, 모서리, 꼭짓점의 수를 모두 더하면 ${total}개인 ${withParticle(kind, '이')} 있어요. 이 ${kind}의 밑면의 변은 몇 개일까요?`, input: 'number', unit: '개', given: { shape, total, ways: answers.length }, solution: String(n), ans: `${n}개 (${name})`, exp: shape === 'prism' ? `(□ + 2) + (□ × 3) + (□ × 2) = □ × 6 + 2 = ${total}이므로 □ = ${n}이에요.` : `(□ + 1) + (□ × 2) + (□ + 1) = □ × 4 + 2 = ${total}이므로 □ = ${n}이에요.`, hint: '밑면의 변의 수를 □로 놓고 세 가지 수를 각각 식으로 써 보세요.' };
    },
};
const regular = (x1, y1, x2, y2, n) => {
    // Turns to the left of the way from the first point to the second
    const points = [[x1, y1], [x2, y2]];
    let angle = Math.atan2(y2 - y1, x2 - x1);
    const side = Math.hypot(x2 - x1, y2 - y1);
    while (points.length < n) { angle -= (2 * Math.PI) / n; const [x, y] = points.at(-1); points.push([x + side * Math.cos(angle), y + side * Math.sin(angle)]); }
    return points;
};
const solidNet = ({ shape, n }) => {
    const s = 30;
    if (shape === 'prism') {
        const [x, y] = [12, 74];
        return [...range(n).map((i) => rect(x + i * s, y, s, 52, 'soft')), poly(regular(x, y, x + s, y, n), 'a'), poly(regular(x + s, y + 52, x, y + 52, n), 'a')];
    }
    const base = regular(82, 118, 82 + s, 118, n);
    return [poly(base, 'a'), ...base.map((p, i) => { const q = base[(i + 1) % n]; const h = 1.4; return poly([p, q, [(p[0] + q[0]) / 2 - (q[1] - p[1]) * h, (p[1] + q[1]) / 2 + (q[0] - p[0]) * h]], 'soft'); })];
};
const netName = {
    id: 'g6-net-name',
    name: '전개도를 접으면',
    levels: [1, 2],
    generate: (rand, level) => {
        const me = { shape: rand.pick(['prism', 'pyramid']), n: rand.int(3, 6) };
        const net = scene(204, 200, solidNet(me), { mm: 52, px: 260 });
        if (level === 1) {
            const name = solidName(me);
            const others = [solidName({ ...me, shape: me.shape === 'prism' ? 'pyramid' : 'prism' }), solidName({ ...me, n: me.n === 6 ? 4 : me.n + 1 }), solidName({ ...me, n: me.n === 3 ? 6 : me.n - 1 })];
            return { q: '전개도를 접으면 어떤 입체도형이 될까요?', input: 'choice', choices: rand.shuffle([name, ...others]), figure: net, given: me, solution: name, ans: name, exp: me.shape === 'prism' ? `밑면이 ${SIDES[me.n]}형 2개이고 옆면이 직사각형 ${me.n}개이므로 ${name}이에요.` : `밑면이 ${SIDES[me.n]}형 1개이고 옆면이 삼각형 ${me.n}개이므로 ${name}이에요.`, hint: '옆면이 직사각형인지 삼각형인지, 밑면이 몇 개인지 보세요.' };
        }
        const [a, h] = rand.until(() => [rand.int(3, 9), rand.int(5, 14)], ([x, y]) => x !== y);
        const total = me.shape === 'prism' ? 2 * me.n * a + me.n * h : me.n * a + me.n * h;
        return {
            q: `전개도를 접어 만든 ${withParticle(solidName(me), '은')} 밑면의 모든 변이 ${a}cm이고 ${me.shape === 'prism' ? '높이가' : '옆면의 나머지 모서리가 모두'} ${h}cm예요. 모든 모서리의 길이의 합은 몇 cm일까요?`,
            input: 'number', unit: 'cm', figure: net, given: { ...me, a, h }, solution: String(total), ans: `${total}cm`,
            exp: me.shape === 'prism' ? `${a}cm인 모서리가 ${me.n * 2}개, ${h}cm인 모서리가 ${me.n}개이므로 ${a} × ${me.n * 2} + ${h} × ${me.n} = ${total}이에요.` : `${a}cm인 모서리가 ${me.n}개, ${h}cm인 모서리가 ${me.n}개이므로 (${a} + ${h}) × ${me.n} = ${total}이에요.`,
            hint: '접었을 때 겹치는 변은 모서리 하나로 세어요.',
        };
    },
};

// --- 소수의 나눗셈
const quotientPoint = {
    id: 'g6-quotient-point',
    name: '몫의 소수점 위치',
    levels: [1, 2],
    generate: (rand, level) => {
        const [k, m] = rand.until(() => [rand.int(3, 12), rand.int(112, 398)], ([, y]) => y % 10 !== 0);
        const n = k * m;
        const [p, q] = level === 1 ? rand.pick([[1, 0], [2, 0]]) : rand.pick([[1, 1], [2, 1], [2, 2], [1, 2], [0, 1]]);
        const at = (places) => (places >= 0 ? decimal(m, places) : String(m * 10 ** -places));
        const right = at(p - q);
        return {
            q: `${n} ÷ ${k} = ${m}이에요. ${decimal(n, p)} ÷ ${decimal(k, q)}의 몫을 고르세요.`, input: 'choice', choices: [2, 1, 0, -1].map(at), given: { n, k, m, p, q }, solution: right, ans: right,
            exp: level === 1 ? `나누어지는 수가 1/${10 ** p}이 되었으므로 몫도 1/${10 ** p}인 ${right}이에요.` : `두 수에 똑같이 ${10 ** Math.max(p, q)}을 곱해도 몫은 같아요. ${decimal(n * 10 ** Math.max(p, q), p)} ÷ ${decimal(k * 10 ** Math.max(p, q), q)} = ${right}`,
            hint: level === 1 ? '나누는 수는 그대로예요. 나누어지는 수만 어떻게 바뀌었나요?' : '나누는 수가 자연수가 되도록 두 수의 소수점을 똑같이 옮겨 보세요.',
        };
    },
};
const decimalQuotient = {
    id: 'g6-decimal-quotient',
    name: '소수의 나눗셈 계산',
    levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const { a, b } = rand.until(() => ({ a: rand.int(11, 99), b: rand.pick([3, 6, 7, 9, 11, 13]) }), (v) => { const tail = (v.a * 100 / v.b) % 1; return v.a % v.b !== 0 && Math.abs(tail - 0.5) > 0.01; });
            const places = rand.int(1, 2);
            const answer = decimal(Math.floor((a * 10 ** places * 2 + b) / (b * 2)), places);
            const long = Math.floor((a * 1000) / b);
            return { q: `${a} ÷ ${b}의 몫을 반올림하여 소수 ${places === 1 ? '첫째' : '둘째'} 자리까지 나타내세요.`, input: 'number', pad: 'decimal', given: { a, b, places }, solution: answer, ans: answer, exp: `${a} ÷ ${b} = ${decimal(long, 3)}……이므로 소수 ${places === 1 ? '둘째' : '셋째'} 자리에서 반올림하면 ${answer}이에요.`, hint: `소수 ${places === 1 ? '둘째' : '셋째'} 자리까지 구한 다음 그 자리에서 반올림해요.` };
        }
        const { x, p, y, q, answer } = rand.until(() => {
            if (level === 1) { const [k, m, places] = [rand.int(2, 9), rand.int(12, 199), rand.int(1, 2)]; return { x: k * m, p: places, y: k, q: 0, answer: [m, places] }; }
            if (level === 2) { const [k, m] = [rand.int(12, 48), rand.int(3, 39)]; const more = rand.int(0, 1); return { x: k * m, p: 1 + more, y: k, q: 1, answer: [m, more] }; }
            const [k, m] = [rand.int(2, 48), rand.int(12, 99)];
            return { x: k * m, p: 0, y: k, q: 1, answer: [m, -1], tens: true };
        }, (v) => v.y % 10 !== 0 && v.answer[0] % 10 !== 0 && v.x < (level === 3 ? 1000 : 2000) && (level !== 3 || v.x % 10 === 0));
        // Level 3: a whole number divided by a decimal, 12 ÷ 0.8 = 120 ÷ 8
        const [left, right, result] = level === 3 ? [String(x / 10), decimal(y, 1), String(answer[0])] : [decimal(x, p), decimal(y, q), decimal(answer[0], answer[1])];
        return {
            q: `계산하세요. ${left} ÷ ${right}`, input: 'number', pad: 'decimal', given: { left, right }, solution: result, ans: result,
            exp: level === 1 ? `${x} ÷ ${y} = ${answer[0]}이므로 ${left} ÷ ${right} = ${result}이에요.` : `두 수에 10을 곱하면 ${Number((left * 10).toFixed(2))} ÷ ${y} = ${result}이에요.`,
            hint: level === 1 ? '몫의 소수점은 나누어지는 수의 소수점 자리에 맞추어 찍어요.' : '나누는 수가 자연수가 되도록 두 수에 똑같이 10을 곱해 보세요.',
        };
    },
};
const leftover = {
    id: 'g6-leftover',
    name: '나누어 주고 남는 양',
    levels: [2, 3, 4],
    generate: (rand, level) => {
        const k = level === 2 ? rand.int(2, 6) : rand.int(3, 9);
        const count = rand.int(3, 12);
        const rest = level === 2 ? rand.int(1, 9) : rand.int(1, k * 10 - 1);
        const total = k * count * 10 + rest;
        const isRest = level !== 4;
        return {
            q: isRest ? `쌀 ${decimal(total, 1)}kg을 한 사람에게 ${k}kg씩 나누어 주려고 해요. 나누어 주고 남는 쌀은 몇 kg일까요?` : `쌀 ${decimal(total, 1)}kg을 한 봉지에 ${k}kg까지 담을 수 있는 봉지에 모두 담으려고 해요. 봉지는 적어도 몇 장 필요할까요?`,
            input: 'number', pad: isRest ? 'decimal' : 'whole', unit: isRest ? 'kg' : '장',
            figure: scene(320, 60, [rect(10, 14, 300, 30, 'white'), ...range(count).map((i) => rect(10 + (300 * k * 10 * i) / total, 14, (300 * k * 10) / total, 30, 'soft'))], { mm: 74 }),
            given: { total, k, isRest }, solution: isRest ? decimal(rest, 1) : String(count + 1), ans: isRest ? `${decimal(rest, 1)}kg` : `${count + 1}장`,
            exp: isRest ? `${decimal(total, 1)}에서 ${k}를 ${count}번 빼면 ${decimal(rest, 1)}이 남아요. ${count}명에게 주고 ${decimal(rest, 1)}kg이 남아요.` : `${count}장에 ${k * count}kg을 담고 ${decimal(rest, 1)}kg이 남아요. 남은 쌀도 담아야 하므로 한 장이 더 필요해요.`,
            hint: isRest ? `${k}kg씩 몇 번 덜어 낼 수 있는지 세어 보세요. 몫은 사람 수이므로 자연수예요.` : '남은 쌀도 봉지에 담아야 해요.',
        };
    },
};

// --- 비와 비율
const ratioPick = {
    id: 'g6-ratio-pick',
    name: '비로 나타내기',
    levels: [1, 2],
    generate: (rand, level) => {
        const [a, b] = rand.until(() => [rand.int(2, 8), rand.int(2, 8)], ([x, y]) => x !== y);
        const form = rand.pick(level === 1 ? [0, 1] : [2, 3, 4]);
        const [q, x, y] = [
            [`사과 수와 귤 수의 비를 고르세요.`, a, b], [`사과 수의 귤 수에 대한 비를 고르세요.`, a, b],
            [`귤 수에 대한 사과 수의 비를 고르세요.`, a, b], [`전체 과일 수에 대한 귤 수의 비를 고르세요.`, b, a + b], [`사과 수에 대한 전체 과일 수의 비를 고르세요.`, a + b, a],
        ][form];
        const w = 18;
        return {
            q, input: 'choice', choices: rand.shuffle([...new Set([`${x} : ${y}`, `${y} : ${x}`, `${a} : ${a + b}`, `${b} : ${a}`, `${b} : ${a + b}`])].slice(0, 4)),
            figure: scene(320, 100, [...range(a).map((i) => circle(75 + i * 30, 21, w / 2, 'c')), ...range(b).map((i) => circle(75 + i * 30, 69, w / 2, 'a')), text(30, 21, '사과', { size: 14 }), text(30, 69, '귤', { size: 14 })], { mm: 70 }),
            given: { a, b, form }, solution: `${x} : ${y}`, ans: `${x} : ${y}`,
            exp: `${level === 1 ? '귤 수가' : "'~에 대한'의 수가"} 기준이 되는 양이고 : 의 오른쪽에 써요. 그래서 ${x} : ${y}예요.`, hint: '기준이 되는 양이 무엇인지 먼저 찾으세요.',
        };
    },
};
const percentPaint = {
    id: 'g6-percent-paint',
    name: '백분율만큼 칠하기',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const [rows, cols] = rand.pick(level === 1 ? [[10, 10]] : level === 2 ? [[2, 10], [2, 5], [5, 5], [4, 5], [2, 2]] : [[4, 10], [5, 6], [3, 8], [6, 10], [4, 4]]);
        const cells = rows * cols;
        const count = rand.until(() => rand.int(1, level === 1 ? 45 : cells - 1), (c) => Number.isInteger((c * 100) / cells) && (level > 1 || c % 10 !== 0));
        const percent = (count * 100) / cells;
        const kind = level === 1 ? 'percent' : rand.pick(['percent', 'decimal', 'fraction']);
        const cell = Math.min(30, 270 / cols);
        const words = { percent: `${percent}%`, decimal: decimal(percent, 2), fraction: show([count, cells]) }[kind];
        return {
            q: `전체의 ${words}만큼 칠하세요.`, input: 'parts',
            figure: scene(cols * cell + 16, rows * cell + 16, range(cells).map((i) => part(i, rect(8 + (i % cols) * cell, 8 + Math.floor(i / cols) * cell, cell, cell, 'white', 'thin'), `${Math.floor(i / cols) + 1}째 줄 ${(i % cols) + 1}째 칸`)), { mm: Math.min(70, cols * 8), px: Math.round(cols * cell * 1.3) }),
            given: { cells, percent }, solution: range(count), ans: `${count}칸`,
            exp: `전체 ${cells}칸의 ${percent}%는 ${cells} × ${percent}/100 = ${count}칸이에요.`,
            hint: cells === 100 ? '한 칸이 1%예요.' : `전체 ${cells}칸이 100%예요. 한 칸이 몇 %인지 먼저 구해 보세요.`,
        };
    },
};
const betterRatio = {
    id: 'g6-better-ratio',
    name: '비율로 견주기',
    levels: [2, 3],
    generate: (rand, level) => {
        const make = () => { const all = rand.pick([10, 20, 25, 40, 50]); return { all, hit: rand.int(2, all - 1) }; };
        const count = level === 2 ? 2 : 3;
        const rows = rand.until(() => range(count).map(make), (list) => {
            const rates = list.map((r) => r.hit / r.all);
            const best = rates.indexOf(Math.max(...rates));
            // The most hits must not be the best rate
            return new Set(rates).size === count && rates.every((r) => Number.isInteger(Math.round(r * 1e6) / 1e4)) && list.some((r) => r.hit > list[best].hit) && new Set(list.map((r) => r.all)).size === count;
        });
        const names = ['민지', '준호', '서연'].slice(0, count);
        const rates = rows.map((r) => (r.hit * 100) / r.all);
        const winner = names[rates.indexOf(Math.max(...rates))];
        return {
            q: '공을 던져 바구니에 넣은 기록이에요. 던진 횟수에 대한 넣은 횟수의 비율이 가장 높은 사람을 고르세요.', input: 'choice', choices: names,
            figure: scene(300, 30 * 3 + 12, table(6, 6, [90, ...names.map(() => 198 / count)], 30, [['이름', ...names], ['던진 횟수', ...rows.map((r) => r.all)], ['넣은 횟수', ...rows.map((r) => r.hit)]]), { mm: 72 }),
            given: { rows }, solution: winner, ans: winner, exp: `${names.map((name, i) => `${name} ${rows[i].hit}/${rows[i].all} = ${rates[i]}%`).join(', ')}예요. 넣은 횟수가 많다고 비율이 높은 것은 아니에요.`, hint: '던진 횟수가 100번이라면 몇 번을 넣은 셈인지 구해 보세요.',
        };
    },
};
const discount = {
    id: 'g6-discount',
    name: '할인과 비율',
    levels: [2, 3, 4],
    generate: (rand, level) => {
        const percent = rand.pick([10, 15, 20, 25, 30, 35, 40, 45]);
        const price = rand.int(4, 40) * (percent % 10 === 5 ? 1000 : 500);
        const now = price - (price * percent) / 100;
        const cut = price - now;
        const [solution, unit, q] = {
            2: [cut, '원', `${price}원짜리 물건을 ${percent}% 할인해서 팔아요. 할인되는 금액은 얼마일까요?`],
            3: rand.bool() ? [now, '원', `${price}원짜리 물건을 ${percent}% 할인해서 팔아요. 얼마를 내야 할까요?`] : [percent, '%', `${price}원짜리 물건을 ${now}원에 팔아요. 할인율은 몇 %일까요?`],
            4: [price, '원', `물건을 ${percent}% 할인하여 ${now}원에 샀어요. 할인하기 전의 가격은 얼마일까요?`],
        }[level];
        const cutAt = 10 + 3 * (100 - percent);
        return {
            q, input: 'number', unit,
            figure: scene(320, 80, [rect(10, 24, cutAt - 10, 32, 'soft'), rect(cutAt, 24, 310 - cutAt, 32, 'white'), text((10 + cutAt) / 2, 40, '내는 돈', { size: 13 }), text((310 + cutAt) / 2, 40, '할인', { size: 12 }), text(10, 12, '0%', { size: 12 }), text(305, 12, '100%', { size: 12 })], { mm: 76 }),
            given: { price, now, percent, asks: solution === price ? 'price' : unit === '%' ? 'percent' : solution === cut && level === 2 ? 'cut' : 'now' }, solution: String(solution), ans: `${solution}${unit}`,
            exp: level === 4 ? `낸 돈은 처음 가격의 ${100 - percent}%예요. ${now} ÷ ${100 - percent} × 100 = ${price}` : unit === '%' ? `할인된 금액은 ${cut}원이에요. ${cut} ÷ ${price} × 100 = ${percent}` : level === 2 ? `${price} × ${percent}/100 = ${cut}이에요.` : `${price} × ${100 - percent}/100 = ${now}이에요.`,
            hint: level === 4 ? `낸 돈이 처음 가격의 몇 %인지 생각하고 1%가 얼마인지 구해 보세요.` : '처음 가격이 100%예요. 1%가 얼마인지 구해 보세요.',
        };
    },
};

// --- 여러 가지 그래프
const TOPICS = [['좋아하는 운동', ['축구', '수영', '야구', '기타']], ['좋아하는 과목', ['체육', '수학', '음악', '기타']], ['기르고 싶은 동물', ['강아지', '고양이', '햄스터', '기타']], ['가고 싶은 곳', ['바다', '산', '놀이공원', '기타']]];
const FILLS = ['soft', 'a', 'b', 'white'];
const shares = (rand, step, count = 4) => rand.until(() => { const cuts = rand.pickN(range(100 / step - 1, 1), count - 1).sort((a, b) => a - b); return [...cuts, 100 / step].map((c, i) => (c - (cuts[i - 1] ?? 0)) * step); }, (list) => list.every((v) => v >= 10) && new Set(list.slice(0, -1)).size === count - 1 && list.at(-1) <= list[0]);
const stripGraph = (names, parts, y = 30) => {
    let x = 10;
    return [...range(11).flatMap((i) => [line(10 + i * 34, y - 8, 10 + i * 34, y), ...(i % 2 === 0 ? [text(10 + i * 34, y - 17, i * 10, { size: 11 })] : [])]), ...names.flatMap((name, i) => {
        const w = parts[i] * 3.4;
        const drawn = [rect(x, y, w, 46, FILLS[i]), text(x + w / 2, y + 15, name, { size: name.length > 3 && w < 50 ? 9 : 12 }), text(x + w / 2, y + 32, `${parts[i]}%`, { size: 11 })];
        x += w;
        return drawn;
    })];
};
const pieGraph = (names, parts, cx, cy, r, hidden = -1) => {
    let at = 0;
    return names.flatMap((name, i) => {
        const [from, to] = [at * 3.6, (at + parts[i]) * 3.6];
        at += parts[i];
        const middle = ((from + to) / 2) * Math.PI / 180;
        const [x, y] = [cx + r * 0.64 * Math.sin(middle), cy - r * 0.64 * Math.cos(middle)];
        return [sector(cx, cy, r, from, to, FILLS[i]), text(x, y - 7, name, { size: 12 }), text(x, y + 8, i === hidden ? '?' : `${parts[i]}%`, { size: 12 })];
    });
};
const readGraph = {
    id: 'g6-read-graph',
    name: '띠그래프와 원그래프 읽기',
    levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const [title, names] = rand.pick(TOPICS);
        const parts = shares(rand, 5);
        const isPie = rand.bool();
        const hidden = level === 1 && isPie ? rand.int(0, 2) : -1;
        const figure = isPie ? scene(230, 230, pieGraph(names, parts, 115, 115, 105, hidden), { mm: 52, px: 290 }) : scene(360, 86, stripGraph(names, parts), { mm: 78, px: 480 });
        const [i, j] = rand.pickN([0, 1, 2], 2).sort((a, b) => parts[b] - parts[a]);
        const total = rand.int(1, 6) * (level === 4 ? 40 : 20);
        const people = (parts[i] * total) / 100;
        const common = { figure, input: 'number' };
        if (level === 1) {
            if (isPie) return { ...common, q: `${withParticle(title, '을')} 조사한 원그래프예요. ${withParticle(names[hidden], '은')} 전체의 몇 %일까요?`, unit: '%', given: { rest: parts.filter((_, k) => k !== hidden) }, solution: String(parts[hidden]), ans: `${parts[hidden]}%`, exp: `모두 더하면 100%예요. 100에서 나머지를 빼면 ${parts[hidden]}이에요.`, hint: '원그래프 전체는 몇 %일까요?' };
            return { ...common, q: `${withParticle(title, '을')} 조사한 띠그래프예요. ${withParticle(names[i], '와')} ${withParticle(names[j], '을')} 고른 학생은 모두 전체의 몇 %일까요?`, unit: '%', given: { add: [parts[i], parts[j]] }, solution: String(parts[i] + parts[j]), ans: `${parts[i] + parts[j]}%`, exp: `${parts[i]} + ${parts[j]} = ${parts[i] + parts[j]}이에요.`, hint: '두 항목의 백분율을 찾아 더해 보세요.' };
        }
        if (level === 2) {
            return { ...common, q: `${withParticle(title, '을')} 조사한 그래프예요. 조사한 학생이 ${total}명일 때 ${withParticle(names[i], '을')} 고른 학생은 몇 명일까요?`, unit: '명', given: { total, percent: parts[i] }, solution: String(people), ans: `${people}명`, exp: `${total} × ${parts[i]}/100 = ${people}이에요.`, hint: `전체 ${total}명이 100%예요. 10%는 몇 명일까요?` };
        }
        if (level === 3) {
            return { ...common, q: `${withParticle(title, '을')} 조사한 그래프예요. ${withParticle(names[i], '을')} 고른 학생이 ${people}명일 때 조사한 학생은 모두 몇 명일까요?`, unit: '명', given: { people, percent: parts[i] }, solution: String(total), ans: `${total}명`, exp: `${parts[i]}%가 ${people}명이므로 1%는 ${people} ÷ ${parts[i]}명이에요. ${people} ÷ ${parts[i]} × 100 = ${total}`, hint: `${parts[i]}%가 ${people}명이면 100%는 몇 명일까요?` };
        }
        const gap = (parts[i] - parts[j]) * total / 100;
        return { ...common, q: `${withParticle(title, '을')} 조사한 그래프예요. ${withParticle(names[i], '을')} 고른 학생이 ${withParticle(names[j], '을')} 고른 학생보다 ${gap}명 많아요. 조사한 학생은 모두 몇 명일까요?`, unit: '명', given: { gap, diff: parts[i] - parts[j] }, solution: String(total), ans: `${total}명`, exp: `두 항목의 차는 ${parts[i]} - ${parts[j]} = ${parts[i] - parts[j]}%이고 ${gap}명이에요. ${gap} ÷ ${parts[i] - parts[j]} × 100 = ${total}`, hint: '몇 명 차이가 몇 % 차이와 같은지 찾아보세요.' };
    },
};
const paintGraph = {
    id: 'g6-paint-graph',
    name: '표를 보고 그래프 칠하기',
    levels: [2, 3],
    generate: (rand, level) => {
        const [title, names] = rand.pick(TOPICS);
        const step = level === 2 ? 10 : 5;
        const parts = shares(rand, step);
        const total = level === 2 ? rand.pick([20, 30, 40, 50]) : rand.pick([20, 40, 60, 80]);
        const counts = parts.map((v) => (v * total) / 100);
        const i = rand.int(0, 3);
        const n = 100 / step;
        const isPie = rand.bool();
        return {
            q: `${withParticle(title, '을')} 조사한 표예요. ${withParticle(names[i], '이')} 차지하는 비율만큼 ${isPie ? '원그래프' : '띠그래프'}를 칠하세요.`, input: 'parts',
            table: { head: ['항목', '학생 수 (명)'], columns: names.map((name, k) => [name, counts[k]]) },
            figure: isPie ? scene(210, 210, pie(105, 105, 98, n, { paint: true }), { mm: 50, px: 280 }) : scene(340, 76, [...strip(10, 26, 320, 40, n, { from: 0 }), text(14, 12, '0%', { size: 12 }), text(170, 12, '50%', { size: 12 }), text(322, 12, '100%', { size: 12 })], { mm: 78, px: 480 }),
            given: { counts, i, n }, solution: range(parts[i] / step), ans: `${parts[i] / step}칸 (${parts[i]}%)`,
            exp: `전체 ${total}명 가운데 ${counts[i]}명이므로 ${counts[i]} ÷ ${total} × 100 = ${parts[i]}%예요. 한 칸이 ${step}%이므로 ${parts[i] / step}칸이에요.`,
            hint: `표에서 전체가 몇 명인지 먼저 더하세요. 그래프 한 칸은 ${step}%예요.`,
        };
    },
};

// --- 직육면체의 부피와 겉넓이
const labelled = (w, d, h, labels, { s = 11, unit = 0 } = {}) => {
    const [W, D, H] = [w * s, d * s, h * s];
    const y = H + D * 0.4 + 12;
    return scene(W + D * 0.5 + 72, y + 30, [
        ...cuboid(14, y, W, H, D, { hidden: !unit, unit: unit * s }), ...(labels ? [text(14 + W / 2, y + 16, labels[0], { size: 14 }), text(22 + W + D * 0.27, y - D * 0.2 + 6, labels[1], { size: 14, anchor: 'start' }), text(20 + W + D * 0.5, 12 + H / 2, labels[2], { size: 14, anchor: 'start' })] : []),
    ], { mm: 58 });
};
const boxVolume = {
    id: 'g6-box-volume',
    name: '부피 구하기',
    levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const top = level === 1 ? 5 : 12;
        const [w, d, h] = rand.until(() => [rand.int(2, top), rand.int(2, top), rand.int(2, top)], (v) => level === 1 || (new Set(v).size === 3 && Math.max(...v) >= 4));
        const volume = w * d * h;
        if (level === 1) {
            return { q: '한 모서리가 1cm인 쌓기나무로 빈틈없이 쌓은 직육면체예요. 부피는 몇 cm³일까요?', input: 'number', unit: 'cm³', figure: labelled(w, d, h, null, { s: 26, unit: 1 }), given: { w, d, h }, solution: String(volume), ans: `${volume}cm³`, exp: `한 층에 ${w} × ${d} = ${w * d}개씩 ${h}층이므로 ${w * d} × ${h} = ${volume}이에요.`, hint: '한 층에 몇 개가 있는지, 몇 층인지 세어 보세요. 가려진 것도 있어요.' };
        }
        if (level === 2) {
            return { q: '직육면체의 부피는 몇 cm³일까요?', input: 'number', unit: 'cm³', figure: labelled(w, d, h, [`${w}cm`, `${d}cm`, `${h}cm`]), given: { w, d, h }, solution: String(volume), ans: `${volume}cm³`, exp: `(가로) × (세로) × (높이) = ${w} × ${d} × ${h} = ${volume}이에요.`, hint: '밑면의 넓이를 먼저 구하고 높이를 곱해 보세요.' };
        }
        if (level === 3) {
            return { q: `부피가 ${volume}cm³인 직육면체예요. ? 에 알맞은 길이는 몇 cm일까요?`, input: 'number', unit: 'cm', figure: labelled(w, d, h, [`${w}cm`, `${d}cm`, '?']), given: { w, d, volume }, solution: String(h), ans: `${h}cm`, exp: `${volume} ÷ (${w} × ${d}) = ${volume} ÷ ${w * d} = ${h}이에요.`, hint: '밑면의 넓이에 무엇을 곱하면 부피가 될까요?' };
        }
        const k = rand.int(1, Math.min(4, Math.min(w, d, h)));
        const big = [w, d, h].map((v) => v * k + rand.int(0, k - 1));
        const cubes = [0, 1, 2].reduce((total, i) => total * Math.floor(big[i] / k), 1);
        return { q: `안쪽 치수가 가로 ${big[0]}cm, 세로 ${big[1]}cm, 높이 ${big[2]}cm인 직육면체 모양 상자에 한 모서리가 ${k}cm인 정육면체 모양 주사위를 똑바로 쌓아 넣으려고 해요. 주사위는 최대 몇 개까지 들어갈까요?`, input: 'number', unit: '개', given: { big, k }, solution: String(cubes), ans: `${cubes}개`, exp: `가로로 ${Math.floor(big[0] / k)}개, 세로로 ${Math.floor(big[1] / k)}개, 높이로 ${Math.floor(big[2] / k)}층이므로 모두 ${cubes}개예요.`, hint: '부피끼리 나누지 말고, 가로와 세로와 높이에 몇 개씩 들어가는지 따로 생각해 보세요.' };
    },
};
const boxNet = (w, d, h, s) => {
    const [W, D, H] = [w * s, d * s, h * s];
    const [x, y] = [10, 26 + D];
    return { W: 2 * W + 2 * D + 54, H: 2 * D + H + 36, items: [rect(x, y, D, H, 'soft'), rect(x + D, y, W, H, 'soft'), rect(x + D + W, y, D, H, 'soft'), rect(x + 2 * D + W, y, W, H, 'soft'), rect(x + D, y - D, W, D, 'a'), rect(x + D, y + H, W, D, 'a'), text(x + D + W / 2, 14, `${w}cm`, { size: 13 }), text(x + D + W + 6, y - D / 2, `${d}cm`, { size: 13, anchor: 'start' }), text(x + 2 * D + 2 * W + 6, y + H / 2, `${h}cm`, { size: 13, anchor: 'start' })] };
};
const surface = {
    id: 'g6-surface',
    name: '겉넓이 구하기',
    levels: [2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const a = rand.int(2, 10);
            const isUp = rand.bool();
            const area = 6 * a * a;
            return isUp
                ? { q: `겉넓이가 ${area}cm²인 정육면체의 부피는 몇 cm³일까요?`, input: 'number', unit: 'cm³', given: { area, asks: 'volume' }, solution: String(a ** 3), ans: `${a ** 3}cm³`, exp: `한 면의 넓이는 ${area} ÷ 6 = ${a * a}cm²이고 ${a} × ${a} = ${a * a}이므로 한 모서리는 ${a}cm예요. ${a} × ${a} × ${a} = ${a ** 3}`, hint: '정육면체의 한 면의 넓이를 먼저 구해 보세요.' }
                : { q: `한 모서리가 ${a}cm인 정육면체의 모든 모서리를 2배로 늘렸어요. 늘린 정육면체의 부피는 처음 부피보다 몇 cm³ 더 클까요?`, input: 'number', unit: 'cm³', given: { a, asks: 'double' }, solution: String(7 * a ** 3), ans: `${7 * a ** 3}cm³`, exp: `처음 부피는 ${a ** 3}cm³, 늘린 부피는 ${(2 * a) ** 3}cm³예요. 부피는 2배가 아니라 8배가 돼요. ${(2 * a) ** 3} - ${a ** 3} = ${7 * a ** 3}`, hint: '늘린 정육면체의 한 모서리의 길이를 먼저 구해 보세요.' };
        }
        const [w, d, h] = rand.until(() => [rand.int(3, 9), rand.int(2, 6), rand.int(3, 8)], (v) => new Set(v).size === 3);
        const area = 2 * (w * d + d * h + w * h);
        const s = Math.min(14, 290 / (2 * w + 2 * d));
        const net = boxNet(w, d, h, Math.max(12, s));
        return {
            q: level === 2 ? '전개도를 접어 만든 직육면체의 겉넓이는 몇 cm²일까요?' : '직육면체의 겉넓이는 몇 cm²일까요?', input: 'number', unit: 'cm²',
            figure: level === 2 ? scene(net.W, net.H, net.items, { mm: 78, px: 420 }) : labelled(w, d, h, [`${w}cm`, `${d}cm`, `${h}cm`], { s: 14 }),
            given: { w, d, h }, solution: String(area), ans: `${area}cm²`, exp: `합동인 면이 2개씩 3쌍이에요. (${w} × ${d} + ${d} × ${h} + ${w} × ${h}) × 2 = ${area}`, hint: '크기가 다른 세 면의 넓이를 구하고, 같은 면이 몇 개씩 있는지 생각해 보세요.',
        };
    },
};

export const units61 = {
    '/grade/6/fraction-division': [sharePaint, pieces, fractionQuotient, unitRate, wrongOperation],
    '/grade/6/geometry': [pickSolids, countParts, netName],
    '/grade/6/decimal-division': [quotientPoint, decimalQuotient, leftover],
    '/grade/6/ratio': [ratioPick, percentPaint, betterRatio, discount],
    '/grade/6/graphs': [readGraph, paintGraph],
    '/grade/6/volume': [boxVolume, surface],
};
