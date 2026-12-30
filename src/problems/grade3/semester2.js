import { withParticle } from '../../utils/math/particles.js';
import { arrow, balance, boxes, circle, clock, column, curve, grid, LABELS, line, numberLine, part, path, pie, poly, rect, ruler, scene, strip, table, tenBlocks, text } from '../draw.js';
import { mixChoices, range, sum } from '../numbers.js';

const carriesIn = (a, b) => { let [n, carry, rest] = [0, 0, a]; while (rest) { carry = Math.floor(((rest % 10) * b + carry) / 10); if (carry) n += 1; rest = Math.floor(rest / 10); } return n; };

// --- 곱셈: (세 자리)x(한 자리), (두 자리)x(두 자리)
const areaSplit = {
    id: 'g3-area-split', name: '직사각형을 나누어 곱하기', levels: [1, 2],
    generate: (rand, level) => {
        const [a, b] = rand.until(() => [rand.int(12, 49), rand.int(12, 39)], ([x, y]) => x % 10 > 0 && y % 10 > 0 && x !== y);
        const [ws, hs] = [[Math.floor(a / 10) * 10, a % 10], [Math.floor(b / 10) * 10, b % 10]];
        const values = hs.flatMap((h) => ws.map((w) => w * h));
        const hidden = level === 1 ? rand.int(0, 3) : -1;
        const [w1, w2, h1, h2] = [150, 90, 60, 48];
        const cell = (i) => [40 + (i % 2) * w1, 30 + Math.floor(i / 2) * h1, i % 2 ? w2 : w1, i < 2 ? h1 : h2];
        const answer = level === 1 ? values[hidden] : a * b;
        return {
            q: level === 1 ? `${a} × ${b}를 구하려고 직사각형을 나누었어요. ?에 알맞은 수를 쓰세요.` : `나눈 네 부분을 보고 ${a} × ${b}를 구하세요.`, input: 'number',
            figure: scene(292, 146, [...values.map((v, i) => { const [x, y, w, h] = cell(i); return [rect(x, y, w, h, i === hidden ? 'mark' : ['soft', 'a', 'b', 'white'][i]), text(x + w / 2, y + h / 2 + 1, i === hidden ? '?' : v, { size: 17, bold: i === hidden })]; }), text(40 + w1 / 2, 16, ws[0]), text(40 + w1 + w2 / 2, 16, ws[1]), text(20, 30 + h1 / 2, hs[0]), text(20, 30 + h1 + h2 / 2, hs[1])], { mm: 70, px: 380 }),
            given: { a, b, hidden }, solution: String(answer), ans: String(answer), exp: level === 1 ? `가로 ${ws[hidden % 2]}, 세로 ${hs[Math.floor(hidden / 2)]}인 부분이므로 ${ws[hidden % 2]} × ${hs[Math.floor(hidden / 2)]} = ${answer}이에요.` : `${values.join(' + ')} = ${answer}이에요.`, hint: level === 1 ? '빈 곳의 가로와 세로가 얼마인지 보세요.' : '네 부분을 빠짐없이 더하세요.',
        };
    },
};
const wrongRow = {
    id: 'g3-wrong-row', name: '세로셈에서 잘못된 줄', levels: [2, 3],
    generate: (rand, level) => {
        const kind = rand.int(0, 2);
        const make = () => { const [a, b] = [rand.int(13, 89), rand.int(13, 69)]; return { a, b, o: b % 10, t: Math.floor(b / 10) }; };
        const noCarrySum = (x, y) => { let [r, k, p, q] = [0, 1, x, y]; while (p || q) { const last = p < 10 && q < 10; const d = (p % 10) + (q % 10); r += (last ? d : d % 10) * k; k *= 10; p = Math.floor(p / 10); q = Math.floor(q / 10); } return r; };
        const { a, b, o, t } = rand.until(make, (v) => v.o > 1 && v.t > 0 && (kind !== 1 || carriesIn(v.a, v.o) > 0 && (v.a % 10) * v.o > 9) && (kind !== 2 || noCarrySum(v.a * v.o, v.a * v.t * 10) !== v.a * v.b));
        const first = kind === 1 ? Math.floor(a / 10) * o * 10 + ((a % 10) * o) % 10 : a * o;
        const second = kind === 0 ? a * t : a * t * 10;
        const total = kind === 2 ? noCarrySum(first, second) : first + second;
        const built = column(10, 6, [a, b, first, second, total], '×', { cell: 32, rules: [2, 4] });
        const names = [`㉠ ${a} × ${o}`, `㉡ ${a} × ${t * 10}`, '㉢ 두 줄의 합'];
        const [solution, tail] = [level === 2 ? names[[1, 0, 2][kind]] : String(a * b), `${a} × ${o} = ${a * o}, ${a} × ${t * 10} = ${a * t * 10}, 합은 ${a * b}이에요.`];
        return {
            q: level === 2 ? `세로셈이 틀렸어요. 처음으로 잘못된 줄을 고르세요.` : '세로셈이 틀렸어요. 바르게 계산한 값을 쓰세요.', input: level === 2 ? 'choice' : 'number', ...(level === 2 && { choices: names }),
            figure: scene(built.w + 50, built.h + 14, [...built.items, ...['㉠', '㉡', '㉢'].map((s, i) => text(built.w + 28, 6 + (i + 2.5) * 32 + 4, s, { size: 16 }))], { mm: 50, px: 280 }), given: { a, b, first, second, total }, solution, ans: solution,
            exp: `${['둘째 줄은 몇십을 곱한 값이라 끝자리에 0이 와야 해요.', '첫째 줄에서 올림한 수를 더하지 않았어요.', '두 줄을 더할 때 받아올림한 수를 더하지 않았어요.'][kind]} ${tail}`, hint: '곱하는 수의 십의 자리 숫자가 실제로 얼마를 뜻하는지 보세요.',
        };
    },
};
const coin = (x, y, value) => [circle(x, y, 13, { 100: 'b', 10: 'c', 1: 'white' }[value]), text(x, y + 1, value, { size: value === 100 ? 11 : 13 })];
const threeByOne = {
    id: 'g3-three-by-one', name: '(세 자리 수) × (한 자리 수)', levels: [1, 2, 3],
    generate: (rand, level) => {
        const [a, b] = rand.until(() => (level === 3 ? [rand.int(112, 987), rand.int(3, 9)] : [rand.int(1, 4) * 100 + rand.int(0, 4) * 10 + rand.int(1, 5), rand.int(2, 4)]), ([x, y]) => (level === 3 ? carriesIn(x, y) >= 2 && x % 10 && Math.floor(x / 10) % 10 : carriesIn(x, y) === level - 1));
        const ds = [Math.floor(a / 100), Math.floor(a / 10) % 10, a % 10];
        const gap = 29;
        const widths = ds.map((d) => Math.max(1, d) * gap + 14);
        const lefts = widths.map((_, i) => 6 + sum(widths.slice(0, i)));
        const w = sum(widths) + 12;
        return {
            q: `${level === 3 ? '' : `100, 10, 1이 적힌 동그라미가 ${b}줄 있어요. `}${a} × ${b}를 구하세요.`, input: 'number',
            ...(level < 3 && { figure: scene(w, b * 34 + 10, [...range(b).map((r) => ds.map((d, i) => range(d).map((k) => coin(lefts[i] + 20 + k * gap, 22 + r * 34, [100, 10, 1][i])))), ...lefts.slice(1).map((x) => line(x + 1, 4, x + 1, b * 34 + 6, 'dash'))], { mm: Math.min(78, w / 4), px: Math.round(w * 1.2) }) }),
            given: { a, b }, solution: String(a * b), ans: String(a * b), exp: `${ds.map((d, i) => d * [100, 10, 1][i]).filter(Boolean).map((v) => `${v} × ${b} = ${v * b}`).join(', ')}이므로 ${a} × ${b} = ${a * b}이에요.`, hint: level === 1 ? '백, 십, 일의 자리를 따로 곱해 보세요.' : '10이 되면 윗자리로 1을 올려요. 올린 수를 잊지 마세요.',
        };
    },
};
const conditions = {
    id: 'g3-product-conditions', name: '조건에 맞는 곱셈식', levels: [3, 4],
    generate: (rand, level) => {
        if (level === 3) {
            const [a, answer, limit] = rand.until(() => { const x = rand.int(21, 89); const n = rand.int(2, 8); return [x, n, Math.round((x * n * 10 + rand.int(1, x * 10 - 1)) / 100) * 100]; }, ([x, n, l]) => x % 10 > 0 && l > x * n * 10 && l < x * (n + 1) * 10);
            return { q: `□에 들어갈 수 있는 숫자 가운데 가장 큰 숫자를 쓰세요. ${a} × □0 < ${limit}`, input: 'number', given: { a, limit }, solution: String(answer), ans: String(answer), exp: `${a} × ${answer}0 = ${a * answer * 10}은 ${limit}보다 작고, ${a} × ${answer + 1}0 = ${a * (answer + 1) * 10}은 ${limit}보다 커요.`, hint: `${a}를 몇십으로 어림해 가까운 수를 먼저 찾아보세요.` };
        }
        const cards = rand.shuffle(range(9, 1)).slice(0, 4);
        const [p, q, r, s] = [...cards].sort((x, y) => y - x);
        const answer = (p * 10 + s) * (q * 10 + r);
        return { q: '수 카드 4장을 한 번씩 써서 (두 자리 수) × (두 자리 수)를 만들어요. 가장 큰 곱은 얼마일까요?', input: 'number', figure: scene(250, 58, boxes(8, 8, cards), { mm: 56, px: 320 }), given: { cards }, solution: String(answer), ans: String(answer), exp: `십의 자리에 큰 수 ${p}와 ${q}를 놓아요. ${p}${s} × ${q}${r} = ${answer}이 ${p}${r} × ${q}${s} = ${(p * 10 + r) * (q * 10 + s)}보다 커요.`, hint: '십의 자리에 어떤 카드를 놓아야 할지 먼저 정하고, 남은 두 카드는 바꾸어 견주어 보세요.' };
    },
};
const bigStory = {
    id: 'g3-big-product-story', name: '큰 수 곱셈 이야기', levels: [2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const [x, k] = rand.until(() => [rand.int(12, 68), rand.int(12, 39)], ([n, m]) => m % 10 && n !== m);
            const isPlus = rand.bool() || x < k + 10;
            const seen = isPlus ? x + k : x - k;
            return { q: `어떤 수에 ${k}를 곱해야 할 것을 잘못해서 ${isPlus ? '더했더니' : '뺐더니'} ${seen}이 되었어요. 바르게 계산하면 얼마일까요?`, input: 'number', given: { k, seen, isPlus }, solution: String(x * k), ans: String(x * k), exp: `어떤 수는 ${seen} ${isPlus ? '-' : '+'} ${k} = ${x}이므로 ${x} × ${k} = ${x * k}이에요.`, hint: '어떤 수부터 구하고 다시 곱해 보세요.' };
        }
        const isTwo = rand.bool();
        const [a, b] = isTwo ? rand.until(() => [rand.int(12, 48), rand.int(12, 36)], ([x, y]) => x % 10 && y % 10) : [rand.int(112, 385), rand.int(3, 8)];
        const [story, unit, more, less] = isTwo ? rand.pick([[`한 상자에 사과가 ${a}개씩 ${b}상자`, '개', '낱개로', '팔면'], [`한 줄에 의자가 ${a}개씩 ${b}줄`, '개', '따로', '치우면']]) : rand.pick([[`한 봉지에 구슬이 ${a}개씩 ${b}봉지`, '개', '낱개로', '쓰면'], [`한 묶음에 색종이가 ${a}장씩 ${b}묶음`, '장', '낱장으로', '쓰면']]);
        const thing = story.match(/에 (.+?)[이가] /)[1];
        const total = a * b;
        if (level === 2) return { q: `${story} 있어요. ${withParticle(thing, '은')} 모두 몇 ${unit}일까요?`, input: 'number', unit, given: { a, b, extra: 0 }, solution: String(total), ans: `${total}${unit}`, exp: `${a} × ${b} = ${total}이에요.`, hint: `${a}씩 ${b}번이에요. 어림해서 답이 알맞은지 살펴보세요.` };
        const isMore = rand.bool();
        const extra = rand.int(12, 95);
        const answer = total + (isMore ? extra : -extra);
        return { q: isMore ? `${story} 있고, ${more} ${extra}${unit} 더 있어요. ${withParticle(thing, '은')} 모두 몇 ${unit}일까요?` : `${story} 있어요. 그중에서 ${extra}${withParticle(unit, '을')} ${less} 몇 ${withParticle(unit, '이')} 남을까요?`, input: 'number', unit, given: { a, b, extra: isMore ? extra : -extra }, solution: String(answer), ans: `${answer}${unit}`, exp: `${a} × ${b} = ${total}, ${total} ${isMore ? '+' : '-'} ${extra} = ${answer}이에요.`, hint: '곱셈으로 구할 것과 더하거나 뺄 것을 나누어 보세요.' };
    },
};

// --- 나눗셈: 나머지
const leftover = {
    id: 'g3-leftover', name: '묶고 남은 것', levels: [1],
    generate: (rand) => {
        const [b, k] = [rand.int(3, 6), rand.int(3, 8)];
        const r = rand.int(1, b - 1);
        const total = b * k + r;
        const isRest = rand.bool();
        const perRow = b * Math.floor(10 / b);
        const at = (i) => [26 + (i % perRow) * 30, 24 + Math.floor(i / perRow) * 34];
        const ring = (g) => { const [x, y] = at(g * b); return rect(x - 13, y - 14, b * 30 - 4, 28, 'none', 'help'); };
        return { q: `구슬 ${total}개를 ${b}개씩 묶으면 ${isRest ? '몇 개가 남을까요?' : '몇 묶음이 될까요?'}`, input: 'number', unit: isRest ? '개' : '묶음', figure: scene(perRow * 30 + 22, Math.ceil(total / perRow) * 34 + 14, range(total).map((i) => circle(...at(i), 9, 'c')), { mm: perRow * 7, px: perRow * 40, help: [ring(0)], after: range(k - 1, 1).map(ring) }), given: { total, b, isRest }, solution: String(isRest ? r : k), ans: isRest ? `${r}개` : `${k}묶음`, exp: `${total} ÷ ${b} = ${k}…${r}이므로 ${k}묶음이 되고 ${r}개가 남아요.`, hint: `${b}개씩 묶고 나면 더 묶을 수 있는지 살펴보세요.` };
    },
};
const tradeTens = {
    id: 'g3-trade-tens', name: '십 모형을 바꾸어 나누기', levels: [1, 2],
    generate: (rand, level) => {
        const [n, d] = rand.until(() => [rand.int(30, 98), rand.int(2, 6)], ([a, b]) => a % b === 0 && Math.floor(a / 10) >= b && Math.floor(a / 10) % b > 0 && a % 10 > 0);
        const [t, o] = [Math.floor(n / 10), n % 10];
        const loose = (t % d) * 10 + o;
        const built = tenBlocks(10, 78, [t, o], 6.6);
        const w = 330 / d;
        return {
            q: level === 1 ? `${n} ÷ ${d}를 하려고 십 모형을 접시 ${d}개에 똑같이 놓았어요. 남은 십 모형을 낱개로 바꾸면 낱개는 모두 몇 개일까요?` : `${n} ÷ ${d}의 몫을 구하세요.`, input: 'number', ...(level === 1 && { unit: '개' }),
            figure: scene(350, 176, [...built.items, ...range(d).map((i) => rect(10 + i * w, 92, w - 6, 76, 'white'))], { mm: 78, px: 460, after: range(d).map((i) => { const q = n / d; const k = level === 1 ? [Math.floor(q / 10), 0] : [Math.floor(q / 10), q % 10]; return tenBlocks(14 + i * w, 162, k, 5).items; }) }),
            given: { n, d }, solution: String(level === 1 ? loose : n / d), ans: level === 1 ? `${loose}개` : String(n / d), exp: `십 모형 ${t}개를 ${Math.floor(t / d)}개씩 놓으면 ${t % d}개가 남아요. 낱개 ${(t % d) * 10}개로 바꾸면 낱개는 ${loose}개이고, 몫은 ${n / d}이에요.`, hint: '십 모형을 접시에 똑같이 놓고 몇 개가 남는지 먼저 보세요.',
        };
    },
};
const remainders = {
    id: 'g3-remainders', name: '나머지가 될 수 있는 수', levels: [2, 3],
    generate: (rand, level) => {
        if (level === 2) {
            const d = rand.int(4, 8);
            const choices = rand.shuffle([...rand.shuffle(range(d - 1, 1)).slice(0, rand.int(2, 3)), d, ...rand.shuffle(range(4, d + 1)).slice(0, 2)]).map(String);
            const solution = choices.filter((c) => Number(c) < d);
            return { q: `어떤 수를 ${d}로 나눌 때 나머지가 될 수 있는 수를 모두 누르세요.`, input: 'pick', choices, given: { d }, solution, ans: solution.join(', '), exp: `나머지는 나누는 수보다 작아야 하므로 ${d}보다 작은 수만 될 수 있어요.`, hint: `나머지가 ${d}이면 한 번 더 나눌 수 있지 않을까요?` };
        }
        const r = rand.int(3, 6);
        const low = rand.shuffle(range(r - 2, 2)).slice(0, rand.int(1, 2));
        const ds = rand.shuffle([...low, r, ...rand.shuffle(range(9 - r, r + 1)).slice(0, 2)]);
        const choices = ds.map((d) => `□ ÷ ${d}`);
        const solution = choices.filter((_, i) => ds[i] <= r);
        return { q: `나머지가 ${r}이 될 수 없는 식을 모두 누르세요.`, input: 'pick', choices, given: { r }, solution, ans: solution.join(', '), exp: `나누는 수가 ${r}이거나 ${r}보다 작으면 나머지가 ${r}이 될 수 없어요.`, hint: '나머지와 나누는 수 가운데 어느 쪽이 더 커야 할까요?' };
    },
};
const checkDivision = {
    id: 'g3-check-division', name: '바르게 계산한 몫과 나머지', levels: [2, 3],
    generate: (rand, level) => {
        if (level === 2) {
            const [n, d] = rand.until(() => [rand.int(31, 98), rand.int(3, 8)], ([a, b]) => a % b > 0 && Math.floor(a / b) > 10);
            const [q, r] = [Math.floor(n / d), n % d];
            const show = (a, b) => `${a}…${b}`;
            const right = show(q, r);
            return { q: `${n} ÷ ${d}를 바르게 계산한 것을 고르세요.`, input: 'choice', choices: mixChoices(rand, right, [show(q - 1, r + d), show(q + 1, r === 1 ? 2 : 1), show(q, r === d - 1 ? r - 1 : r + 1)]), given: { n, d }, solution: right, ans: right, exp: `${d} × ${q} = ${d * q}, ${d * q} + ${r} = ${n}이고 나머지 ${r}은 ${d}보다 작아요.`, hint: '나누는 수와 몫을 곱하고 나머지를 더해 보세요. 나머지가 나누는 수보다 작은지도 살펴보세요.' };
        }
        const [q, d] = rand.until(() => [rand.pick([rand.int(1, 3) * 100 + rand.int(1, 9), rand.int(11, 32) * 10]), rand.int(2, 8)], ([a, b]) => a * b < 1000 && a % 100 !== 0);
        const short = Number(String(q).replace('0', ''));
        const isMiddle = q % 10 !== 0;
        return { q: `${q * d} ÷ ${d}의 몫을 고르세요.`, input: 'choice', choices: mixChoices(rand, q, [short, isMiddle ? short * 10 : Math.floor(q / 100) * 100 + (q % 100) / 10, q + (isMiddle ? 10 : 1)]), given: { n: q * d, d }, solution: String(q), ans: String(q), exp: `${d} × ${q} = ${q * d}이므로 몫은 ${q}이에요. 나눌 수 없는 자리에는 0을 써야 해요.`, hint: '몫과 나누는 수를 곱해 처음 수가 되는지 살펴보세요.' };
    },
};
const restStory = {
    id: 'g3-rest-story', name: '남는 것을 생각하는 이야기', levels: [2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const d = rand.int(4, 9);
            const from = rand.int(30, 88);
            const r = rand.int(1, d - 1);
            const answer = range(d, from + 1).find((v) => v % d === r);
            return { q: `${from}보다 크고 ${from + d + 1}보다 작은 수 가운데 ${d}로 나누면 ${r}이 남는 수를 쓰세요.`, input: 'number', given: { from, to: from + d + 1, d, r }, solution: String(answer), ans: String(answer), exp: `${answer} ÷ ${d} = ${Math.floor(answer / d)}…${r}이에요.`, hint: `${d}로 나누어떨어지는 수를 먼저 찾고 ${r}을 더해 보세요.` };
        }
        const [n, d] = rand.until(() => [rand.int(35, 99), rand.int(3, 8)], ([a, b]) => a % b > 0 && Math.floor(a / b) >= 11 && Math.floor(a / b) !== a % b);
        const [q, r] = [Math.floor(n / d), n % d];
        if (level === 2) {
            const [thing, box, unit] = rand.pick([['쿠키', '봉지', '개'], ['색연필', '통', '자루'], ['귤', '바구니', '개']]);
            return { q: `${thing} ${n}${withParticle(unit, '을')} 한 ${box}에 ${d}${unit}씩 담으면 몇 ${withParticle(unit, '이')} 남을까요?`, input: 'number', unit, given: { n, d, isCeil: false }, solution: String(r), ans: `${r}${unit}`, exp: `${n} ÷ ${d} = ${q}…${r}이므로 ${r}${withParticle(unit, '이')} 남아요.`, hint: `${d}씩 담을 수 있을 만큼 담아 보세요.` };
        }
        const boat = (x) => [path([[x, 34], [x + 12, 54], [x + 88, 54], [x + 100, 34]], 'line'), line(x, 34, x + 100, 34), ...range(d).map((i) => circle(x + 50 + (i - (d - 1) / 2) * 12, 25, 5, 'c'))];
        return { q: `${n}명이 한 척에 ${d}명씩 타는 배에 모두 타려고 해요. 배는 적어도 몇 척 있어야 할까요?`, input: 'number', unit: '척', figure: scene(350, 66, [...boat(8), ...boat(120), text(236, 38, '…', { size: 20 }), ...(r ? range(r).map((i) => circle(262 + i * 12, 40, 5, 'c')) : []), text(262 + ((r - 1) * 12) / 2, 58, '남은 사람', { size: 11, anchor: r < 3 ? 'start' : 'middle' })], { mm: 78, px: 460 }), given: { n, d, isCeil: true }, solution: String(q + 1), ans: `${q + 1}척`, exp: `${n} ÷ ${d} = ${q}…${r}이에요. ${q}척에 타고 남은 ${r}명도 타야 하므로 ${q + 1}척이 필요해요.`, hint: '남은 사람도 배에 타야 해요.' };
    },
};

// --- 원
const at = (cx, cy, r, deg) => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];
const radiusOrDiameter = {
    id: 'g3-radius-diameter', name: '반지름과 지름 찾기', levels: [1, 2],
    generate: (rand, level) => {
        const [c, r] = [120, 84];
        // Directions 36 degrees apart keep the names away from each other
        const free = rand.shuffle(range(10).map((i) => i * 36 + 9));
        const kinds = rand.shuffle(level === 1 ? ['radius', 'radius', 'diameter', 'chord', 'short'] : ['diameter', 'diameter', 'radius', 'chord', 'chord']);
        const used = new Set();
        const take = (test) => { const a = free.find((v) => !used.has(v) && test(v)); used.add(a); return a; };
        const dias = kinds.filter((k) => k === 'diameter').map(() => { const a = take((v) => v < 180 && !used.has(v + 180)); used.add(a + 180); return a; });
        const rows = kinds.map((k) => {
            if (k === 'diameter') { const a = dias.pop(); return { k, p: at(c, c, r, a), q: at(c, c, r, a + 180), n: at(c, c, r + 15, a) }; }
            if (k === 'chord') { const a = take(() => true); const b = a + 72 + rand.int(0, 12); return { k, p: at(c, c, r, a), q: at(c, c, r, b), n: at(c, c, r + 15, a) }; }
            const a = take(() => true);
            return { k, p: [c, c], q: at(c, c, k === 'radius' ? r : r * 0.62, a), n: at(c, c, k === 'radius' ? r + 15 : r * 0.62 + 13, a) };
        });
        const want = level === 1 ? 'radius' : 'diameter';
        const solution = rows.flatMap(({ k }, i) => (k === want ? [LABELS[i]] : []));
        return { q: `원의 ${level === 1 ? '반지름' : '지름'}을 모두 누르세요. 점 ㅇ은 원의 중심이에요.`, input: 'pick', choices: LABELS.slice(0, 5), figure: scene(240, 240, [circle(c, c, r), ...rows.map(({ p, q }) => line(...p, ...q)), circle(c, c, 4, 'dark'), text(c + 13, c + 13, 'ㅇ', { size: 14, bold: true }), ...rows.map(({ n }, i) => text(...n, LABELS[i], { size: 15, bold: true }))], { mm: 56, px: 320 }), given: { rows: rows.map(({ p, q }) => [p, q]), centre: [c, c], r }, solution, ans: solution.join(', '), exp: level === 1 ? '반지름은 원의 중심과 원 위의 한 점을 이은 선분이에요.' : '지름은 원의 중심을 지나고 양 끝이 원 위에 있는 선분이에요.', hint: '선분이 원의 중심과 만나는지, 끝이 원에 닿는지 살펴보세요.' };
    },
};
const circleInBox = {
    id: 'g3-circle-in-box', name: '사각형 안의 원', levels: [1, 2, 3],
    generate: (rand, level) => {
        const r = rand.int(2, 12);
        const n = level === 3 ? rand.int(2, 4) : 1;
        const askRadius = level > 1 || rand.bool();
        const R = level === 3 ? Math.min(44, 150 / n) : 62;
        const [w, x0] = [n * R * 2, 14];
        const y0 = level === 1 ? 14 : 28;
        const mark = (y, label, x1 = x0, x2 = x0 + w) => [line(x1, y, x2, y, 'thin'), line(x1, y - 5, x1, y + 5, 'thin'), line(x2, y - 5, x2, y + 5, 'thin'), text((x1 + x2) / 2, y - 11, label, { size: 14 })];
        const cy = y0 + R + (level === 1 ? 0 : 8);
        const items = [...(level > 1 ? [rect(x0, cy - R, w, R * 2, 'soft'), ...mark(cy - R - 10, `${2 * r * n}cm`)] : []), ...range(n).map((i) => circle(x0 + R + i * 2 * R, cy, R, 'white')), ...range(n).map((i) => circle(x0 + R + i * 2 * R, cy, 3, 'dark')), ...(level === 1 ? (askRadius ? [line(x0, cy, x0 + 2 * R, cy), text(x0 + R, cy - 12, `${2 * r}cm`, { size: 14 })] : [line(x0 + R, cy, x0 + 2 * R, cy), text(x0 + R * 1.5, cy - 12, `${r}cm`, { size: 14 })]) : [])];
        const answer = askRadius ? r : 2 * r;
        return { q: level === 1 ? `원의 ${askRadius ? '반지름' : '지름'}은 몇 cm일까요?` : level === 2 ? '정사각형 안에 꼭 맞는 원이 있어요. 원의 반지름은 몇 cm일까요?' : `직사각형 안에 같은 원 ${n}개가 꼭 맞게 있어요. 원의 반지름은 몇 cm일까요?`, input: 'number', unit: 'cm', figure: scene(w + 28, cy + R + 12, items, { mm: level === 3 ? 60 : 40, px: level === 3 ? 380 : 220, after: level === 1 ? [] : [line(x0 + R, cy, x0 + 2 * R, cy, 'help')] }), given: { r: level === 1 && !askRadius ? r : null, length: level === 1 && !askRadius ? null : 2 * r * n, n }, solution: String(answer), ans: `${answer}cm`, exp: level === 1 ? (askRadius ? `반지름은 지름의 반이므로 ${2 * r} ÷ 2 = ${r}이에요.` : `지름은 반지름의 2배이므로 ${r} × 2 = ${2 * r}이에요.`) : level === 2 ? `정사각형의 한 변은 원의 지름과 같아요. ${2 * r} ÷ 2 = ${r}이에요.` : `지름 ${n}개가 ${2 * r * n}cm이므로 지름은 ${2 * r}cm, 반지름은 ${r}cm예요.`, hint: level === 1 ? '지름 안에는 반지름이 몇 개 들어갈까요?' : '사각형의 변이 원의 지름 몇 개와 같은지 보세요.' };
    },
};
const centres = {
    id: 'g3-centres', name: '원의 중심을 이은 길이', levels: [2, 3, 4],
    generate: (rand, level) => {
        const name = (x, y, r, dy = -11) => text(x, y + dy, `${r}cm`, { size: 12 });
        if (level === 2) {
            const [a, b] = rand.until(() => [rand.int(3, 9), rand.int(3, 9)], ([x, y]) => x !== y);
            const u = 150 / (a + b);
            const cy = Math.max(a, b) * u + 12;
            const [x1, x2] = [12 + a * u, 12 + (2 * a + b) * u];
            return { q: `두 원이 맞닿아 있어요. 두 원의 중심을 이은 선분의 길이는 몇 cm일까요?`, input: 'number', unit: 'cm', figure: scene(324, cy * 2, [circle(x1, cy, a * u, 'soft'), circle(x2, cy, b * u, 'soft'), line(x1, cy, x2, cy, 'bold'), circle(x1, cy, 3.5, 'dark'), circle(x2, cy, 3.5, 'dark'), line(x1, cy, x1, cy + a * u, 'dash'), line(x2, cy, x2, cy + b * u, 'dash'), text(x1 - 7, cy + a * u * 0.55, `${a}cm`, { size: 13, anchor: 'end' }), text(x2 + 7, cy + b * u * 0.55, `${b}cm`, { size: 13, anchor: 'start' })], { mm: 66, px: 400, after: [line(x1 + a * u, cy - 9, x1 + a * u, cy + 9, 'help')] }), given: { parts: [a, b] }, solution: String(a + b), ans: `${a + b}cm`, exp: `선분은 두 원의 반지름을 이은 것이므로 ${a} + ${b} = ${a + b}이에요.`, hint: '선분이 두 원이 만나는 점에서 어떻게 나뉘는지 보세요.' };
        }
        if (level === 3) {
            const [r, n] = [rand.int(2, 9), rand.int(3, 5)];
            const R = 300 / (n + 1);
            const cy = R + 12;
            const y = cy + R + 16;
            return { q: `반지름이 ${r}cm인 원 ${n}개를 서로의 중심을 지나게 겹쳐 그렸어요. 왼쪽 끝에서 오른쪽 끝까지의 길이는 몇 cm일까요?`, input: 'number', unit: 'cm', figure: scene(324, y + 18, [...range(n).map((i) => circle(12 + R * (i + 1), cy, R)), line(12, cy, 312, cy, 'thin'), ...range(n).map((i) => circle(12 + R * (i + 1), cy, 3.5, 'dark')), line(12, y, 312, y), line(12, y - 6, 12, y + 6), line(312, y - 6, 312, y + 6), text(162, y + 11, '?', { size: 15, bold: true })], { mm: 74, px: 440, after: range(n).map((i) => line(12 + R * (i + 1), y - 6, 12 + R * (i + 1), y + 6, 'help')) }), given: { r, n }, solution: String(r * (n + 1)), ans: `${r * (n + 1)}cm`, exp: `전체 길이는 반지름 ${n + 1}개와 같으므로 ${r} × ${n + 1} = ${r * (n + 1)}이에요.`, hint: '이웃한 중심 사이의 길이는 반지름과 같아요. 반지름이 모두 몇 개인지 세어 보세요.' };
        }
        const [a, b, c] = rand.until(() => range(3).map(() => rand.int(2, 8)), (l) => new Set(l).size === 3 && Math.max(...l) - Math.min(...l) <= 4);
        // Corners from the three sides
        const [ab, ac, bc] = [a + b, a + c, b + c];
        const cx = (ab ** 2 + ac ** 2 - bc ** 2) / (2 * ab);
        const pts = [[0, 0, a], [ab, 0, b], [cx, -Math.sqrt(ac ** 2 - cx ** 2), c]];
        const [left, right, top, bottom] = [Math.min(...pts.map(([x, , r]) => x - r)), Math.max(...pts.map(([x, , r]) => x + r)), Math.min(...pts.map(([, y, r]) => y - r)), Math.max(...pts.map(([, y, r]) => y + r))];
        const u = 236 / Math.max(right - left, bottom - top);
        const place = pts.map(([x, y, r]) => [12 + (x - left) * u, 12 + (y - top) * u, r * u, r]);
        const total = 2 * (a + b + c);
        const mid = [0, 1].map((k) => sum(place.map((p) => p[k])) / 3);
        const away = ([x, y]) => { const d = Math.hypot(x - mid[0], y - mid[1]); return [x + ((x - mid[0]) / d) * 20, y + ((y - mid[1]) / d) * 16]; };
        return { q: '세 원이 서로 맞닿아 있어요. 세 원의 중심을 이은 삼각형의 세 변의 길이를 모두 더하면 몇 cm일까요?', input: 'number', unit: 'cm', figure: scene(24 + (right - left) * u, 24 + (bottom - top) * u, [...place.map(([x, y, r]) => circle(x, y, r, 'soft')), poly(place.map(([x, y]) => [x, y]), 'none', 'bold'), ...place.flatMap(([x, y, , r]) => [circle(x, y, 3.5, 'dark'), name(...away([x, y]), r, 0)])], { mm: 56, px: 320 }), given: { radii: [a, b, c] }, solution: String(total), ans: `${total}cm`, exp: `세 변은 ${ab}cm, ${ac}cm, ${bc}cm이므로 모두 더하면 ${total}cm예요. 반지름이 두 번씩 들어가요.`, hint: '원 안의 수는 반지름이에요. 한 변은 어느 두 원의 반지름을 더한 길이일까요?' };
    },
};
const compassPicture = (x1, x2, y) => { const [mx, top] = [(x1 + x2) / 2, y - 92]; return [line(mx, top, x1, y, 'bold'), line(mx, top, x2, y, 'bold'), circle(mx, top, 7, 'b'), line(mx, top - 6, mx, top - 18, 'bold'), poly([[x2 - 5, y - 16], [x2 + 5, y - 16], [x2, y]], 'c'), poly([[x1 - 3, y - 12], [x1 + 3, y - 12], [x1, y]], 'dark')]; };
const compassWidth = {
    id: 'g3-compass-width', name: '컴퍼스를 벌린 너비', levels: [1, 2, 3],
    generate: (rand, level) => {
        if (level === 3) {
            const r = rand.int(2, 15);
            const isDown = rand.bool();
            return { q: isDown ? `지름이 ${2 * r}cm인 원을 그리려면 컴퍼스를 몇 cm만큼 벌려야 할까요?` : `컴퍼스를 ${r}cm만큼 벌려 그린 원의 지름은 몇 cm일까요?`, input: 'number', unit: 'cm', figure: scene(190, 134, [...compassPicture(50, 140, 118), line(30, 122, 160, 122, 'thin')], { mm: 36, px: 220 }), given: { value: isDown ? 2 * r : r, isDown }, solution: String(isDown ? r : 2 * r), ans: `${isDown ? r : 2 * r}cm`, exp: `컴퍼스를 벌린 너비는 반지름과 같아요. ${isDown ? `${2 * r} ÷ 2 = ${r}` : `${r} × 2 = ${2 * r}`}이에요.`, hint: '컴퍼스를 벌린 너비는 반지름일까요, 지름일까요?' };
        }
        const from = level === 1 ? 0 : rand.int(1, 4);
        const r = rand.int(2, Math.min(8, 10 - from));
        const askDiameter = rand.bool();
        const u = 32;
        const answer = askDiameter ? 2 * r : r;
        return { q: `자에 맞추어 컴퍼스를 벌렸어요. 이 컴퍼스로 그린 원의 ${askDiameter ? '지름' : '반지름'}은 몇 cm일까요?`, input: 'number', unit: 'cm', figure: scene(352, 166, [...ruler(16, 122, 10, { unit: u }), ...compassPicture(16 + from * u, 16 + (from + r) * u, 122)], { mm: 78, px: 460, after: [line(16 + from * u, 112, 16 + (from + r) * u, 112, 'help')] }), given: { from, end: from + r, askDiameter }, solution: String(answer), ans: `${answer}cm`, exp: `벌린 너비는 ${from + r} - ${from} = ${r}cm이고 이것이 반지름이에요.${askDiameter ? ` 지름은 ${r} × 2 = ${2 * r}cm예요.` : ''}`, hint: '침이 있는 눈금에서 연필심이 있는 눈금까지 몇 칸인지 보세요.' };
    },
};
// Patterns on a 6 x 6 board: [centre, radius, from, to] in squares and degrees
const PATTERNS = {
    2: [
        [[1, 3, 1, 0, 360], [5, 3, 1, 0, 360]], [[3, 3, 3, 0, 360], [3, 3, 1, 0, 360], [3, 1, 1, 0, 360]], [[2, 2, 2, 0, 360], [4, 4, 2, 0, 360]], [[3, 3, 2, 0, 360], [1, 1, 1, 0, 360]],
        [[2, 3, 2, 0, 360], [4, 3, 2, 0, 360]], [[3, 2, 2, 0, 360], [3, 4, 2, 0, 360]], [[1, 1, 1, 0, 360], [3, 3, 1, 0, 360], [5, 5, 1, 0, 360]], [[2, 4, 2, 0, 360], [5, 1, 1, 0, 360]], [[3, 3, 3, 0, 360], [2, 3, 1, 0, 360], [4, 3, 1, 0, 360]],
    ],
    3: [
        [[1, 1, 2, 90, 180], [5, 1, 2, 180, 270], [5, 5, 2, 270, 360], [1, 5, 2, 0, 90], [3, 3, 2, 0, 360]], [[3, 1, 2, 90, 270], [3, 5, 2, 270, 450], [1, 3, 2, 0, 180], [5, 3, 2, 180, 360]],
        [[1, 3, 1, 270, 450], [3, 3, 1, 90, 270], [5, 3, 1, 270, 450]], [[3, 3, 3, 0, 360], [3, 3, 1, 0, 360], [3, 0, 2, 90, 270], [3, 6, 2, 270, 450]], [[1, 1, 3, 90, 180], [4, 4, 1, 0, 360]],
        [[0, 0, 3, 90, 180], [6, 6, 3, 270, 360], [3, 3, 1, 0, 360]], [[3, 3, 3, 270, 450], [2, 3, 2, 90, 270], [5, 3, 1, 90, 270]], [[1, 1, 1, 0, 360], [3, 3, 3, 0, 90], [3, 3, 2, 180, 270]], [[3, 6, 3, 270, 450], [3, 6, 2, 270, 450], [3, 1, 1, 0, 360]],
    ],
};
const needleSpots = {
    id: 'g3-needle-spots', name: '컴퍼스의 침을 꽂을 곳', levels: [2, 3],
    generate: (rand, level) => {
        const turn = rand.int(0, 3);
        const list = range(turn).reduce((l) => l.map(([x, y, r, a, b]) => [6 - y, x, r, a + 90, b + 90]), rand.pick(PATTERNS[level]));
        const u = 40;
        const [o, spots] = [16, [...new Set(list.map(([x, y]) => y * 7 + x))].sort((a, b) => a - b)];
        const arc = ([x, y, r, a, b]) => { if (b - a === 360) return circle(o + x * u, o + y * u, r * u, 'none', 'bold'); const [p, q] = [a, b].map((d) => at(o + x * u, o + y * u, r * u, d).map((v) => Math.round(v * 100) / 100)); return curve(`M${p} A${r * u},${r * u} 0 ${b - a > 180 ? 1 : 0} 1 ${q}`, 'none', 'bold'); };
        return { q: '무늬를 그리려면 컴퍼스의 침을 어디에 꽂아야 할까요? 꽂을 곳을 모두 누르세요.', printQ: '무늬를 그리려면 컴퍼스의 침을 어디에 꽂아야 할까요? 꽂을 곳에 모두 칠하세요.', input: 'parts', places: 'exact', figure: scene(272, 272, [...grid(o, o, u, 6, 6), ...list.map(arc), ...range(49).map((i) => part(i, circle(o + (i % 7) * u, o + Math.floor(i / 7) * u, 11, 'white', 'thin'), `${Math.floor(i / 7) + 1}째 줄 ${(i % 7) + 1}째 점`))], { mm: 62, px: 380 }), given: { arcs: list }, solution: spots, ans: `${spots.length}곳`, exp: `원이나 원의 일부마다 중심이 하나씩 있어요. 중심이 같은 원은 한 곳이면 되므로 모두 ${spots.length}곳이에요.`, hint: '굽은 선마다 같은 거리에 있는 점을 찾아보세요. 원의 한가운데예요.' };
    },
};
const circleRule = {
    id: 'g3-circle-rule', name: '원을 그린 규칙', levels: [3, 4],
    generate: (rand, level) => {
        const asked = rand.int(4, 5);
        if (level === 3) {
            const [first, step] = rand.pick([[1, 1], [2, 1], [1, 2], [3, 1], [2, 2]]);
            const radii = range(3).map((i) => first + step * i);
            const top = radii[2];
            const u = 110 / top;
            const answer = 2 * (first + step * (asked - 1));
            return { q: `원의 중심은 그대로 두고 규칙에 따라 원을 그려요. ${['', '', '', '', '넷째', '다섯째'][asked]} 원의 지름은 모눈 몇 칸일까요?`, input: 'number', unit: '칸', figure: scene(244, 244, [...grid(12, 12, u, 2 * top, 2 * top), ...radii.map((r) => circle(122, 122, r * u, 'none', 'bold')), circle(122, 122, 3.5, 'dark')], { mm: 54, px: 320 }), given: { radii, asked }, solution: String(answer), ans: `${answer}칸`, exp: `반지름이 ${radii.join('칸, ')}칸으로 ${step}칸씩 늘어나요. ${asked}번째 원의 반지름은 ${answer / 2}칸, 지름은 ${answer}칸이에요.`, hint: '원마다 반지름이 몇 칸인지 차례로 써 보세요.' };
        }
        const [c0, move, grow] = [rand.int(1, 2), rand.int(1, 3), 1];
        const list = range(3).map((i) => [c0 + move * i, 1 + grow * i]);
        const answer = c0 + move * (asked - 1) + 1 + grow * (asked - 1);
        const low = Math.min(0, ...list.map(([c, r]) => c - r));
        const cols = 12;
        const u = 26;
        const X = (v) => 16 + (v - low) * u;
        const cy = 14 + 3 * u;
        const shown = Math.max(cols + low, list[2][0] + 3);
        return { q: `규칙에 따라 원을 그려요. ${asked}번째 원의 오른쪽 끝은 몇 번 눈금에 닿을까요?`, input: 'number', unit: '번', figure: scene(32 + (shown - low) * u, cy + 3 * u + 28, [...grid(16, 14, u, 6, shown - low), ...list.map(([c, r]) => circle(X(c), cy, r * u, 'none', 'bold')), ...list.map(([c]) => circle(X(c), cy, 3.5, 'dark')), ...range(shown + 1).map((v) => text(X(v), cy + 3 * u + 13, v, { size: 12 }))], { mm: 78, px: 460 }), given: { list, asked }, solution: String(answer), ans: `${answer}번 눈금`, exp: `중심은 ${move}칸씩 오른쪽으로 가고 반지름은 ${grow}칸씩 늘어요. ${asked}번째 원은 중심이 ${c0 + move * (asked - 1)}번, 반지름이 ${asked}칸이므로 ${answer}번에 닿아요.`, hint: '원마다 중심의 눈금과 반지름을 차례로 써 보세요.' };
    },
};

// --- 분수
const groups = (total, each, { gap = 9, perRow } = {}) => {
    const n = total / each;
    const cols = perRow ?? Math.max(1, Math.floor(330 / (each * 21 + gap)));
    const at2 = (i) => { const g = Math.floor(i / each); return [20 + (g % cols) * (each * 21 + gap) + (i % each) * 21, 20 + Math.floor(g / cols) * 34]; };
    return { at: at2, w: 20 + Math.min(n, cols) * (each * 21 + gap), h: Math.ceil(n / cols) * 34 + 8, ring: (g, style) => { const [x, y] = at2(g * each); return rect(x - 13, y - 13, each * 21 + 5, 26, 'none', style); } };
};
const groupFraction = {
    id: 'g3-group-fraction', name: '묶어서 분수로 나타내기', levels: [1, 2],
    generate: (rand, level) => {
        const [n, each] = [rand.int(3, 8), rand.int(2, 5)];
        const k = rand.int(1, n - 1);
        const [total, some] = [n * each, k * each];
        const g = groups(total, each);
        const rings = range(n).map((i) => g.ring(i, level === 1 ? 'line' : 'help'));
        return { q: `사탕 ${total}개를 ${each}개씩 묶으면 ${some}개는 ${total}개의 몇 분의 몇일까요?`, input: 'number', pad: 'fraction', figure: scene(g.w, g.h, [...range(total).map((i) => circle(...g.at(i), 8, i < some ? 'mark' : 'white')), ...(level === 1 ? rings : [])], { mm: Math.min(78, g.w / 4), px: Math.round(g.w * 1.3), ...(level === 2 && { help: rings }) }), given: { total, some }, solution: `${k}/${n}`, ans: `${k}/${n}`, exp: `${each}개씩 묶으면 ${n}묶음이고, ${some}개는 그중 ${k}묶음이므로 ${k}/${n}이에요.`, hint: `전체는 몇 묶음이고, ${some}개는 몇 묶음일까요?` };
    },
};
const fractionOf = {
    id: 'g3-fraction-of', name: '전체의 몇 분의 몇만큼', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const [d, each] = rand.until(() => [rand.int(level === 1 ? 2 : 3, 9), rand.int(2, 8)], ([a, b]) => a * b <= (level === 1 ? 30 : 40) && a !== b && (level > 1 || b < 6));
        const n = level === 1 && d === 2 ? 1 : rand.int(level === 4 ? 2 : 1, d - 1);
        const total = d * each;
        if (level === 1) {
            const g = groups(total, each);
            return { q: `구슬 ${total}개의 ${n}/${d}만큼 칠하세요.`, input: 'parts', figure: scene(g.w, g.h, range(total).map((i) => part(i, circle(...g.at(i), 9, 'white'), `${i + 1}번째 구슬`)), { mm: Math.min(78, g.w / 4), px: Math.round(g.w * 1.4), help: range(d).map((i) => g.ring(i, 'help')) }), given: { total, n, d }, solution: range(n * each), ans: `${n * each}개`, exp: `${total}개를 ${d}묶음으로 똑같이 나누면 한 묶음은 ${each}개예요. ${n}묶음은 ${n * each}개예요.`, hint: `${total}개를 똑같이 ${d}묶음으로 나누어 보세요.` };
        }
        const bar = (label, filled = n) => [...strip(14, 32, 322, 30, d, { filled }), ...label];
        const brace = (y, x1, x2, s) => [line(x1, y, x2, y, 'thin'), line(x1, y - 5, x1, y + 5, 'thin'), line(x2, y - 5, x2, y + 5, 'thin'), text((x1 + x2) / 2, y - 11 + (y > 50 ? 23 : 0), s, { size: 14 })];
        if (level === 2) { const [thing, unit] = rand.pick([['구슬', '개'], ['색종이', '장'], ['학생', '명']]); return { q: `${thing} ${total}${unit}의 ${n}/${d}은 몇 ${unit}일까요?`, input: 'number', unit, figure: scene(350, 72, bar(brace(22, 14, 336, `${total}${unit}`)), { mm: 78, px: 460 }), given: { total, n, d }, solution: String(n * each), ans: `${n * each}${unit}`, exp: `${total} ÷ ${d} = ${each}, ${each} × ${n} = ${n * each}이에요.`, hint: '띠 한 칸은 얼마일까요?' }; }
        if (level === 3) {
            const [whole, name, unit] = rand.pick([[60, '1시간', '분'], [60, '1시간', '분'], [100, '1m', 'cm'], [24, '하루', '시간'], [12, '1년', '개월']]);
            const k = rand.pick(range(9, 2).filter((v) => whole % v === 0 && (whole !== 100 || v < 6)));
            const m = k === 2 ? 1 : rand.int(1, k - 1);
            const answer = (whole / k) * m;
            return { q: `${name}의 ${m}/${k}은 몇 ${unit}일까요?`, input: 'number', unit, figure: whole === 60 ? scene(190, 190, clock(95, 95, 84, null, 0), { mm: 42, px: 250, after: [line(95, 95, ...at(95, 95, 60, answer * 6), 'help')] }) : scene(350, 72, [...strip(14, 32, 322, 30, k, { filled: m }), ...brace(22, 14, 336, name)], { mm: 78, px: 460 }), given: { total: whole, n: m, d: k }, solution: String(answer), ans: `${answer}${unit}`, exp: `${name}은 ${whole}${unit}이에요. ${whole}을 ${k}로 똑같이 나누면 ${whole / k}이고, ${m}묶음은 ${answer}이에요.`, hint: `${name}은 몇 ${unit}인지부터 떠올려 보세요.` };
        }
        return { q: `어떤 수의 ${n}/${d}이 ${n * each}이에요. 어떤 수는 얼마일까요?`, input: 'number', figure: scene(350, 92, bar(brace(74, 14, 14 + (322 / d) * n, n * each)), { mm: 78, px: 460 }), given: { part: n * each, n, d }, solution: String(total), ans: String(total), exp: `${n}칸이 ${n * each}이므로 한 칸은 ${n * each} ÷ ${n} = ${each}이고, 어떤 수는 ${each} × ${d} = ${total}이에요.`, hint: '띠 한 칸이 얼마인지 먼저 구해 보세요.' };
    },
};
const mixed = (n, d) => (n % d ? `${Math.floor(n / d) ? `${Math.floor(n / d)} ` : ''}${n % d}/${d}` : String(n / d));
const kinds3 = {
    id: 'g3-fraction-kinds', name: '진분수, 가분수, 대분수', levels: [1, 2],
    generate: (rand, level) => {
        const proper = () => { const d = rand.int(3, 9); return `${rand.int(1, d - 1)}/${d}`; };
        const improper = () => { const d = rand.int(2, 8); return `${rand.int(d + 1, 2 * d + 3)}/${d}`; };
        const mix = () => `${rand.int(1, 4)} ${proper()}`;
        const same = () => { const d = rand.int(3, 9); return `${d}/${d}`; };
        const target = rand.int(0, level === 1 ? 1 : 2);
        const list = rand.until(() => (level === 1 ? [proper(), proper(), improper(), improper(), rand.bool() ? proper() : improper()] : [proper(), proper(), improper(), same(), mix(), mix()]), (l) => new Set(l).size === l.length);
        const kindOf = (s) => { if (s.includes(' ')) return 2; const [n, d] = s.split('/').map(Number); return n < d ? 0 : 1; };
        const choices = rand.shuffle(list);
        const solution = choices.filter((c) => kindOf(c) === target);
        return { q: `${['진분수', '가분수', '대분수'][target]}를 모두 누르세요.`, input: 'pick', choices, given: { target }, solution, ans: solution.join(', '), exp: ['분자가 분모보다 작은 분수가 진분수예요.', '분자가 분모와 같거나 분모보다 큰 분수가 가분수예요.', '자연수와 진분수로 이루어진 분수가 대분수예요.'][target], hint: '분자와 분모 가운데 어느 것이 더 큰지, 앞에 자연수가 있는지 보세요.' };
    },
};
const convert = {
    id: 'g3-convert-fraction', name: '가분수와 대분수 바꾸기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const [w, d] = [rand.int(1, level === 3 ? 4 : 3), rand.int(2, level === 3 ? 9 : 8)];
        const n = w * d + rand.int(1, d - 1);
        const toMixed = level === 1 || (level === 3 && rand.bool());
        const [from, answer] = toMixed ? [`${n}/${d}`, mixed(n, d)] : [mixed(n, d), `${n}/${d}`];
        const R = 38;
        return { q: level === 3 ? `${from}을 ${toMixed ? '대분수' : '가분수'}로 나타내세요.` : `색칠한 부분을 ${toMixed ? '대분수' : '가분수'}로 나타내세요. 원 하나가 1이에요.`, input: 'number', pad: 'fraction', exact: true, ...(level < 3 && { figure: scene((w + 1) * (2 * R + 10) + 6, 2 * R + 14, range(w + 1).map((i) => pie(8 + R + i * (2 * R + 10), R + 7, R, d, { filled: i < w ? d : n % d })), { mm: (w + 1) * 21, px: (w + 1) * 112 }) }), given: { n, d, toMixed }, solution: answer, ans: answer, exp: `1은 ${d}/${d}이에요. ${toMixed ? `${n}/${d}에는 ${d}/${d}가 ${w}번 들어가고 ${n % d}/${d}가 남으므로 ${answer}이에요.` : `${w}은 ${w * d}/${d}이고 ${n % d}/${d}를 모으면 ${n}/${d}이에요.`}`, hint: `1은 1/${d}이 몇 개일까요?` };
    },
};
const orderFractions = {
    id: 'g3-order-fractions', name: '분모가 같은 분수의 차례', levels: [2, 3],
    generate: (rand, level) => {
        const d = rand.int(3, 9);
        const isMixed = rand.bool();
        const values = rand.shuffle(range(2 * d + 1, d + 1).filter((v) => v % d)).slice(0, level + 1);
        const forms = level === 2 ? range(3).map(() => isMixed) : rand.shuffle([true, true, false, false]);
        const name = (v, i) => (forms[i] ? mixed(v, d) : `${v}/${d}`);
        const list = values.map((v, i) => [v, name(v, i)]);
        const isUp = rand.bool();
        const order = [...list].sort((a, b) => (isUp ? 1 : -1) * (a[0] - b[0]));
        const solution = order.map(([, s]) => s);
        const l = numberLine(22, 26, 316, 0, 4, range(4 * d + 1).map((v) => [v / d, v % d ? undefined : v / d]), 13);
        return { q: `${isUp ? '작은' : '큰'} 분수부터 차례대로 누르세요.`, input: 'order', choices: list.map(([, s]) => s), figure: scene(360, 58, l.items, { mm: 78, px: 480, after: values.map((v) => circle(l.at(v / d), 26, 4.5, 'mark')) }), given: { isUp }, solution, ans: solution.join(', '), exp: `모두 가분수로 바꾸면 ${order.map(([v]) => `${v}/${d}`).join(', ')}이에요.`, hint: '모두 가분수나 대분수 한 가지로 바꾸어 견주어 보세요.' };
    },
};
const conditionFraction = {
    id: 'g3-condition-fraction', name: '조건에 맞는 분수', levels: [3, 4],
    generate: (rand, level) => {
        if (level === 3) {
            const cards = rand.shuffle(range(8, 2)).slice(0, 3);
            const isBig = rand.bool();
            const s = [...cards].sort((a, b) => a - b);
            const answer = isBig ? `${s[2]} ${s[0]}/${s[1]}` : `${s[0]} ${s[1]}/${s[2]}`;
            return { q: `수 카드 3장을 한 번씩 써서 가장 ${isBig ? '큰' : '작은'} 대분수를 만드세요.`, input: 'number', pad: 'fraction', exact: true, figure: scene(192, 58, boxes(8, 8, cards), { mm: 44, px: 250 }), given: { cards, isBig }, solution: answer, ans: answer, exp: `자연수 자리에 가장 ${isBig ? '큰' : '작은'} 수를 놓고, 나머지 두 수로 진분수를 만들면 ${answer}이에요.`, hint: '대분수는 자연수 부분이 크기를 먼저 정해요. 분수 부분은 진분수여야 해요.' };
        }
        const d = rand.int(3, 9);
        const [a, b] = rand.until(() => [rand.int(d + 1, 3 * d), rand.int(d + 1, 4 * d)], ([x, y]) => y - x >= 4 && y - x <= 8 && x % d && y % d);
        return { q: `${mixed(a, d)}보다 크고 ${mixed(b, d)}보다 작은 가분수 가운데 분모가 ${d}인 분수는 모두 몇 개일까요?`, input: 'number', unit: '개', given: { a: mixed(a, d), b: mixed(b, d), d }, solution: String(b - a - 1), ans: `${b - a - 1}개`, exp: `${mixed(a, d)}은 ${a}/${d}, ${mixed(b, d)}은 ${b}/${d}이므로 분자는 ${a + 1}부터 ${b - 1}까지 ${b - a - 1}개예요.`, hint: '두 대분수를 가분수로 바꾸어 보세요.' };
    },
};

// --- 들이와 무게. Everything in mL and g
const say = (n, big, small) => (n % 1000 ? `${n >= 1000 ? `${Math.floor(n / 1000)}${big} ` : ''}${n % 1000}${small}` : `${n / 1000}${big}`);
const L = (n) => say(n, 'L', 'mL');
const KG = (n) => say(n, 'kg', 'g');
const beaker = (x, y, w, h, max, step, value, big = 1000) => {
    const level = (v) => y + h - 8 - ((h - 22) * v) / max;
    return [rect(x, level(value), w, y + h - level(value), 'b', 'thin'), path([[x - 5, y], [x, y + 6], [x, y + h], [x + w, y + h], [x + w, y + 6], [x + w + 5, y]]), ...range(max / step, 1).map((i) => line(x, level(i * step), x + ((i * step) % big ? 12 : 24), level(i * step), (i * step) % big ? 'thin' : 'line')), ...range(max / big, 1).map((i) => text(x + 28, level(i * big), `${i * big >= 1000 ? `${(i * big) / 1000}L` : `${i * big}mL`}`, { size: 12, anchor: 'start' }))];
};
const dial = (cx, cy, r, max, step, value) => {
    const deg = (v) => 200 + (320 * v) / max;
    return [circle(cx, cy, r, 'white'), ...range(max / step + 1).map((i) => { const v = i * step; const k = v % 1000 ? 0.9 : 0.84; return line(...at(cx, cy, r * k, deg(v)), ...at(cx, cy, r * 0.98, deg(v)), v % 1000 ? 'thin' : 'line'); }), ...range(max / 1000 + 1).map((i) => text(...at(cx, cy, r * 0.69, deg(i * 1000)), i === 0 ? '0' : `${i}kg`, { size: Math.max(10, r * 0.15) })), line(cx, cy, ...at(cx, cy, r * 0.88, deg(value)), 'bold'), circle(cx, cy, r * 0.05 + 1, 'dark')];
};
const readScale = {
    id: 'g3-read-scale', name: '비커와 저울 읽기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const isWater = rand.bool();
        const max = isWater ? (level === 3 ? 1000 : 2000) : level === 1 ? 4000 : level === 2 ? 2000 : 1000;
        const step = level === 1 ? 100 : level === 2 ? rand.pick([50, 200]) : 20;
        const value = rand.until(() => rand.int(1, max / step - 1) * step, (v) => v % 1000 && (level < 3 || v % 100));
        const big = level === 3 && isWater ? 200 : 1000;
        const unit = isWater ? 'mL' : 'g';
        const marks = level === 3 && !isWater;
        const figure = isWater ? scene(150, 226, beaker(24, 8, 100, 208, max, step, value, big), { mm: 34, px: 210 }) : scene(236, 236, [...dial(118, 118, 110, max, step, value), ...(marks ? range(4, 1).map((i) => text(...at(118, 118, 76, 200 + 64 * i), `${i * 200}g`, { size: 13 })) : [])], { mm: 54, px: 310 });
        const answer = String(value);
        return { q: isWater ? '물은 몇 mL일까요?' : '저울이 가리키는 무게는 몇 g일까요?', input: 'number', unit, figure, given: { max, step, value }, solution: answer, ans: `${value}${unit}${value > 1000 ? ` (${isWater ? L(value) : KG(value)})` : ''}`, exp: `숫자가 적힌 눈금 사이 ${marks ? 200 : big}${unit}을 ${(marks ? 200 : big) / step}칸으로 나누었으니 작은 눈금 한 칸이 ${step}${unit}이에요. 숫자가 적힌 눈금에서 몇 칸인지 세면 ${value}${unit}이에요.`, hint: `숫자가 적힌 눈금 사이를 몇 칸으로 나누었는지 세고, 한 칸이 몇 ${unit}인지 구하세요.` };
    },
};
const units = {
    id: 'g3-weight-units', name: '들이와 무게의 단위 바꾸기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const isL = rand.bool();
        const [show, unit, bigUnit] = isL ? [L, 'mL', 'L'] : [KG, 'g', 'kg'];
        if (level < 3) {
            if (level === 2 && rand.int(1, 4) === 1) { const t = rand.int(2, 9); const isDown = rand.bool(); return { q: isDown ? `${t}t은 몇 kg일까요?` : `${t * 1000}kg은 몇 t일까요?`, input: 'number', unit: isDown ? 'kg' : 't', given: { t, isDown }, solution: String(isDown ? t * 1000 : t), ans: isDown ? `${t * 1000}kg` : `${t}t`, exp: `1t은 1000kg이에요.`, hint: '1t은 1kg이 1000개인 무게예요.' }; }
            const n = rand.int(1, 9) * 1000 + (level === 1 ? rand.int(1, 9) * 100 : rand.pick([rand.int(1, 9) * 10, rand.int(1, 9), rand.int(11, 99)]));
            return { q: `${show(n)}은 몇 ${unit}일까요?`, input: 'number', unit, given: { text: show(n) }, solution: String(n), ans: `${n}${unit}`, exp: `${Math.floor(n / 1000)}${bigUnit} = ${Math.floor(n / 1000) * 1000}${unit}이므로 ${Math.floor(n / 1000) * 1000} + ${n % 1000} = ${n}이에요.`, hint: `1${bigUnit}는 1000${unit}예요.` };
        }
        const [k, d] = [rand.int(1, 8), rand.int(1, 9)];
        const list = rand.shuffle([[k * 1000 + d * 10, true], [k * 1000 + d * 100, false], [k * 1000 + d, rand.bool()], [k * 1000 + 1000, true]]);
        const name = ([v, isMixed]) => (isMixed ? show(v) : `${v}${unit}`);
        const isUp = rand.bool();
        const order = [...list].sort((a, b) => (isUp ? 1 : -1) * (a[0] - b[0]));
        const solution = order.map(name);
        return { q: `${isL ? (isUp ? '적은' : '많은') : isUp ? '가벼운' : '무거운'} 것부터 차례대로 누르세요.`, input: 'order', choices: list.map(name), given: { isUp }, solution, ans: solution.join(', '), exp: `모두 몇 ${unit}로 바꾸면 ${order.map(([v]) => `${v}${unit}`).join(', ')}이에요.`, hint: `모두 몇 ${unit}인지로 바꾸어 견주어 보세요.` };
    },
};
const THINGS3 = [['종이컵의 들이', '약 180mL', 'mL', ['약 180L']], ['양동이의 들이', '약 10L', 'L', ['약 10mL']], ['욕조의 들이', '약 200L', 'L', ['약 200mL']], ['요구르트병의 들이', '약 80mL', 'mL', ['약 80L']], ['숟가락의 들이', '약 10mL', 'mL', ['약 10L']], ['연필 한 자루의 무게', '약 6g', 'g', ['약 6kg']], ['귤 한 개의 무게', '약 100g', 'g', ['약 100kg']], ['책가방의 무게', '약 3kg', 'kg', ['약 3g', '약 3t']], ['코끼리의 무게', '약 5t', 't', ['약 5kg', '약 5g']], ['자전거의 무게', '약 15kg', 'kg', ['약 15g', '약 15t']], ['트럭의 무게', '약 8t', 't', ['약 8g', '약 8kg']], ['수박 한 통의 무게', '약 6kg', 'kg', ['약 6g', '약 6t']], ['주전자의 들이', '약 2L', 'L', ['약 2mL']]];
const sense = {
    id: 'g3-weight-sense', name: '알맞은 단위와 어림', levels: [1, 2, 3],
    generate: (rand, level) => {
        if (level === 1) {
            const [thing, value, unit] = rand.pick(THINGS3);
            return { q: `${thing}는 약 ${value.match(/\d+/)[0]}□예요. □에 알맞은 단위를 고르세요.`, input: 'choice', choices: thing.endsWith('들이') ? ['mL', 'L'] : ['g', 'kg', 't'], given: { thing }, solution: unit, ans: unit, exp: `${thing}는 ${value}예요.`, hint: thing.endsWith('들이') ? '1L는 큰 우유 한 갑만큼이에요.' : '1kg은 1L 우유 한 갑쯤, 1t은 1000kg이에요.' };
        }
        if (level === 2) {
            const list = rand.shuffle(THINGS3).slice(0, 5);
            const n = rand.int(2, 3);
            const all = rand.shuffle(list.map(([thing, value, , wrong], i) => [`${thing}는 ${i < n ? value : rand.pick(wrong)}예요.`.replace(/([gt])예요/, '$1이에요'), i < n]));
            const solution = all.filter(([, ok]) => ok).map(([s]) => s);
            return { q: '알맞게 말한 문장을 모두 누르세요.', input: 'pick', choices: all.map(([s]) => s), given: {}, solution, ans: solution.join(' / '), exp: '1L 우유 한 갑의 들이와 무게(약 1kg)를 떠올리면 알맞은지 어림할 수 있어요.', hint: '1L 우유 한 갑보다 많은지 적은지, 무거운지 가벼운지 견주어 보세요.' };
        }
        const isL = rand.bool();
        const show = isL ? L : KG;
        const real = rand.int(1, 3) * 1000 + rand.pick([0, 500]);
        const gaps = rand.until(() => range(3).map(() => rand.int(1, 9) * 50 * rand.pick([1, -1])), (g) => new Set(g.map(Math.abs)).size === 3 && g.some((v) => v > 0) && g.some((v) => v < 0));
        const names = ['민지', '서준', '하윤'];
        const best = names[gaps.findIndex((g) => Math.abs(g) === Math.min(...gaps.map(Math.abs)))];
        const say2 = (v) => (rand.bool() ? `${v}${isL ? 'mL' : 'g'}` : show(v));
        const guesses = gaps.map((g) => say2(real + g));
        return { q: `실제 ${isL ? '들이는' : '무게는'} ${show(real)}예요. 가장 가깝게 어림한 사람은 누구일까요?`.replace('g예요', 'g이에요'), input: 'choice', choices: names, table: { head: ['이름', '어림'], columns: names.map((name, i) => [name, guesses[i]]) }, given: { guesses, real: show(real) }, solution: best, ans: best, exp: `실제와의 차가 ${gaps.map((g, i) => `${names[i]} ${Math.abs(g)}${isL ? 'mL' : 'g'}`).join(', ')}이므로 ${best}${best === '서준' || best === '하윤' ? '이' : '가'} 가장 가까워요.`, hint: '실제보다 큰지 작은지가 아니라 차이가 얼마인지 보세요.' };
    },
};
const weightSum = {
    id: 'g3-weight-sum', name: '들이와 무게의 덧셈과 뺄셈', levels: [2, 3, 4],
    generate: (rand, level) => {
        const isL = rand.bool();
        const [show, unit, heads] = isL ? [L, 'mL', ['L', 'mL']] : [KG, 'g', ['kg', 'g']];
        if (level === 4) {
            const [cap, a, b] = rand.until(() => [rand.int(3, 6) * 1000, rand.int(12, 50) * 50, rand.int(6, 38) * 50], ([c, x, y]) => c - x - y >= 200 && x % 1000 && y % 1000 && (x % 1000) + (y % 1000) > 1000);
            const answer = cap - a - b;
            return { q: isL ? `들이가 ${L(cap)}인 수조에 물을 ${L(a)}와 ${L(b)} 부었어요. 물을 몇 mL 더 부을 수 있을까요?` : `${KG(cap)}까지 담을 수 있는 바구니에 감자 ${KG(a)}과 양파 ${KG(b)}을 담았어요. 몇 g을 더 담을 수 있을까요?`, input: 'number', unit, given: { cap, a, b }, solution: String(answer), ans: `${answer}${unit}`, exp: `${show(a)} + ${show(b)} = ${show(a + b)}이고, ${show(cap)} - ${show(a + b)} = ${show(answer)}이에요. ${answer}${unit}예요.`.replace('g예요', 'g이에요'), hint: '담은 것을 먼저 더하고, 전체에서 빼 보세요.' };
        }
        const isPlus = rand.bool();
        const [a, b] = rand.until(() => [rand.int(11, 79) * 100, rand.int(11, 49) * 100], ([x, y]) => x % 1000 && y % 1000 && (isPlus ? ((x % 1000) + (y % 1000) >= 1000) === (level === 3) && ((x % 1000) + (y % 1000)) !== 1000 : x - y >= 300 && (x % 1000 < y % 1000) === (level === 3) && x % 1000 !== y % 1000));
        const answer = isPlus ? a + b : a - b;
        const rowOf = (v) => [Math.floor(v / 1000), v % 1000];
        return { q: `${show(a)} ${isPlus ? '+' : '-'} ${show(b)}는 몇 ${unit}일까요?`, input: 'number', unit, figure: scene(224, 106, [text(16, 82, isPlus ? '+' : '-', { size: 20 }), ...table(34, 6, [80, 100], 31, [heads, rowOf(a), rowOf(b)], true)], { mm: 48, px: 290 }), given: { a, b, op: isPlus ? '+' : '-' }, solution: String(answer), ans: `${answer}${unit} (${show(answer)})`, exp: `${level === 2 ? `같은 단위끼리 ${isPlus ? '더해요' : '빼요'}.` : isPlus ? `${unit}끼리 더해 1000이 넘으면 1${heads[0]}로 바꿔요.` : `${unit}끼리 뺄 수 없으면 1${heads[0]}를 1000${unit}로 바꿔요.`} ${show(answer)} = ${answer}${unit}예요.`.replace('g예요', 'g이에요'), hint: `${heads[0]}는 ${heads[0]}끼리, ${unit}는 ${unit}끼리 계산하세요.` };
    },
};
const basket = (x, y, n) => [...range(n).map((i) => circle(x + (i - (n - 1) / 2) * 15, y - 20, 9, 'c')), poly([[x - 40, y - 18], [x + 40, y - 18], [x + 30, y], [x - 30, y]], 'soft')];
const scaleWith = (x, n, label) => [...basket(x, 42, n), rect(x - 44, 42, 88, 8, 'white'), rect(x - 32, 50, 64, 40, 'white'), text(x, 71, label, { size: 15, bold: true })];
const twoScales = {
    id: 'g3-two-scales', name: '저울로 하나의 무게 알아내기', levels: [2, 3, 4],
    generate: (rand, level) => {
        const [one, box] = [rand.int(2, 10) * 50, rand.int(4, 12) * 50];
        const thing = rand.pick(['배', '사과', '복숭아']);
        const n = rand.int(2, 4);
        const more = rand.int(1, 3);
        const g = (v) => `${v}g`;
        if (level === 2) { const all = one * n + box; return { q: `무게가 ${box}g인 바구니에 무게가 같은 ${withParticle(thing, '을')} ${n}개 담아 재었어요. ${thing} 1개는 몇 g일까요?`, input: 'number', unit: 'g', figure: scene(110, 98, scaleWith(55, n, g(all)), { mm: 32, px: 190 }), given: { box, all, n }, solution: String(one), ans: g(one), exp: `${all} - ${box} = ${one * n}, ${one * n} ÷ ${n} = ${one}이에요.`, hint: '바구니의 무게를 먼저 빼 보세요.' }; }
        const [a, b] = [one * n + box, one * (n + more) + box];
        const askBox = level === 4;
        return { q: `같은 바구니에 무게가 같은 ${withParticle(thing, '을')} ${n}개, ${n + more}개 담아 재었어요. ${askBox ? '빈 바구니는' : `${thing} 1개는`} 몇 g일까요?`, input: 'number', unit: 'g', figure: scene(260, 98, [...scaleWith(66, n, g(a)), ...scaleWith(194, n + more, g(b))], { mm: 62, px: 380 }), given: { a, b, n, m: n + more, askBox }, solution: String(askBox ? box : one), ans: g(askBox ? box : one), exp: `${more}개만큼 늘어난 무게가 ${b} - ${a} = ${b - a}g이므로 1개는 ${one}g이에요.${askBox ? ` 바구니는 ${a} - ${one * n} = ${box}g이에요.` : ''}`, hint: '두 저울에서 달라진 것은 무엇일까요?' };
    },
};
const cup = (x, y, s, fill = 'b') => poly([[x - 11 * s, y - 24 * s], [x + 11 * s, y - 24 * s], [x + 8 * s, y], [x - 8 * s, y]], fill);
const cupsAndStones = {
    id: 'g3-cups-stones', name: '컵과 바둑돌로 견주기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const [a, b] = rand.until(() => [rand.int(3, 9), rand.int(3, 9)], ([x, y]) => x !== y);
        if (level === 1) {
            const isBig = rand.bool();
            const answer = (a > b) === isBig ? '가' : '나';
            const row = (y, name, n) => [text(16, y + 14, name, { size: 16, bold: true }), rect(34, y - 6, 34, 40, 'soft'), ...arrow(76, y + 14, 96, y + 14), ...range(n).map((i) => cup(116 + i * 25, y + 28, 0.9))];
            return { q: `물병에 물을 가득 채워 같은 컵에 모두 따랐어요. 들이가 더 ${isBig ? '많은' : '적은'} 물병은 어느 것일까요?`, input: 'choice', choices: ['가', '나'], figure: scene(336, 106, [...row(14, '가', a), ...row(66, '나', b)], { mm: 76, px: 440 }), given: { a, b, isBig }, solution: answer, ans: answer, exp: `가는 ${a}컵, 나는 ${b}컵이에요. 같은 컵이면 컵의 수가 많을수록 들이가 많아요.`, hint: '컵이 같으니 컵의 수를 견주면 돼요.' };
        }
        if (level === 2) {
            const isBig = rand.bool();
            const answer = (a < b) === isBig ? '가' : '나';
            return { q: `똑같은 물통을 가득 채우는 데 가 컵으로는 ${a}번, 나 컵으로는 ${b}번 부었어요. 들이가 더 ${isBig ? '많은' : '적은'} 컵은 어느 것일까요?`, input: 'choice', choices: ['가', '나'], given: { a, b, isBig }, solution: answer, ans: answer, exp: `같은 물통을 채울 때 부은 횟수가 적을수록 컵의 들이가 많아요.`, hint: '큰 컵으로 부으면 여러 번 부어야 할까요, 적게 부어도 될까요?' };
        }
        if (level === 3) {
            const names = rand.pick([['지우개', '풀'], ['가위', '자석'], ['당근', '오이']]);
            const [x, y] = [a + 2, b + 2];
            const isBig = rand.bool();
            const answer = names[(x > y) === isBig ? 0 : 1];
            const stones = (n) => (px, py) => range(n).map((i) => circle(px + ((i % 4) - 1.5) * 11, py - 5 - Math.floor(i / 4) * 11, 5, 'dark'));
            const thing = (s) => (px, py) => [rect(px - 24, py - 24, 48, 24, 'c'), text(px, py - 11, s, { size: 13 })];
            return { q: `바둑돌로 무게를 재었더니 저울이 어느 쪽으로도 기울지 않았어요. 더 ${isBig ? '무거운' : '가벼운'} 것은 어느 것일까요?`, input: 'choice', choices: names, figure: scene(350, 104, [...balance(4, 96, 168, thing(names[0]), stones(x)), ...balance(178, 96, 168, thing(names[1]), stones(y))], { mm: 78, px: 470 }), given: { x, y, isBig, names }, solution: answer, ans: answer, exp: `${names[0]} = 바둑돌 ${x}개, ${names[1]} = 바둑돌 ${y}개예요. 바둑돌이 많을수록 무거워요.`, hint: '바둑돌이 각각 몇 개인지 세어 보세요.' };
        }
        const [p, q, goal, right] = rand.until(() => { const [u, v] = [rand.int(3, 9) * 100, rand.int(2, 8) * 100]; return rand.pick([[u, v, 2 * u - v, [2, -1]], [u, v, 2 * u + v, [2, 1]], [u, v, u - v, [1, -1]]]); }, ([u, v, g]) => u > v && g > 0 && g !== u && g !== v && new Set([2 * u - v, 2 * u + v, u - v, u + v, 2 * v]).size === 5);
        const how = ([m, k]) => { const pour = `${p}mL 그릇으로 ${m === 1 ? '한' : '두'} 번 붓고`; return k > 0 ? `${pour} ${q}mL 그릇으로 한 번 더 붓기` : `${pour} ${q}mL 그릇으로 한 번 덜어 내기`; };
        const choices = rand.shuffle([[2, -1], [2, 1], [1, -1], [1, 1]].map(how));
        return { q: `${p}mL 그릇과 ${q}mL 그릇으로 물 ${goal}mL를 담으려고 해요. 알맞은 방법을 고르세요.`, input: 'choice', choices, given: { p, q, goal }, solution: how(right), ans: how(right), exp: `${right[0] === 2 ? `${p} + ${p}` : p} ${right[1] > 0 ? '+' : '-'} ${q} = ${goal}이에요.`, hint: '방법마다 물이 몇 mL가 되는지 계산해 보세요.' };
    },
};

// --- 그림그래프. icons: sizes of the pictures from the biggest unit
const ICONS = [11, 7.5, 4.5];
const amount = (counts, us) => sum(counts.map((c, i) => c * us[i]));
const split = (n, us) => { let rest = n; return us.map((u) => { const k = Math.floor(rest / u); rest -= k * u; return k; }); };
const iconRow = (x, y, counts, sizes = ICONS) => { let left = x; return counts.flatMap((c, i) => range(c).map(() => { const r = sizes[i]; left += r * 2 + 3; return [circle(left - r - 3, y, r, ['c', 'a', 'b'][i])]; })).flat(); };
const pictograph = (names, rows, us, unit, { h = 34, extra = [], more = {} } = {}) => {
    const w = 330;
    return scene(w + 12, names.length * h + 40, [
        ...us.flatMap((u, i) => { const x = w - (us.length - i) * 74 + 10; return [circle(x, 16, ICONS[i], ['c', 'a', 'b'][i]), text(x + ICONS[i] + 5, 17, `${u}${unit}`, { size: 13, anchor: 'start' })]; }),
        ...names.flatMap((name, r) => [rect(6, 34 + r * h, 62, h, 'soft'), rect(68, 34 + r * h, w - 62, h, 'white'), text(37, 34 + (r + 0.5) * h + 1, name, { size: 14 }), ...(rows[r] ? iconRow(76, 34 + (r + 0.5) * h, rows[r]) : [text(200, 34 + (r + 0.5) * h + 1, '?', { size: 18, bold: true })])]), ...extra,
    ], { mm: 78, px: 460, ...more });
};
const TOPICS = [['마을별 학생 수', ['가 마을', '나 마을', '다 마을', '라 마을'], '명'], ['반별 읽은 책', ['1반', '2반', '3반', '4반'], '권'], ['좋아하는 과일', ['사과', '포도', '딸기', '수박'], '명'], ['요일별 판 빵', ['월요일', '화요일', '수요일', '목요일'], '개']];
const readPicto = {
    id: 'g3-read-pictograph', name: '그림그래프 읽기', levels: [1, 2],
    generate: (rand, level) => {
        const [title, all, unit] = rand.pick(TOPICS);
        const n = rand.int(3, 4);
        const names = all.slice(0, n);
        const us = level === 1 ? [10, 1] : rand.pick([[100, 10], [10, 1]]);
        // The row with the most pictures is not the largest amount
        const rows = rand.until(() => range(n).map(() => [rand.int(1, 5), rand.int(0, 7)]), (r) => { const v = r.map((c) => amount(c, us)); const k = r.map(sum); return new Set(v).size === n && k.filter((c) => c === Math.max(...k)).length === 1 && k.indexOf(Math.max(...k)) !== v.indexOf(Math.max(...v)); });
        const values = rows.map((r) => amount(r, us));
        const figure = pictograph(names, rows, us, unit);
        const base = { figure, given: { rows, us, names } };
        const head = `${withParticle(title, '을')} 나타낸 그림그래프예요. `;
        if (level === 1 && rand.bool()) {
            const best = names[values.indexOf(Math.max(...values))];
            return { ...base, q: `${head}가장 많은 것은 어느 것일까요?`, input: 'choice', choices: names, solution: best, ans: best, exp: `${names.map((name, i) => `${name} ${values[i]}${unit}`).join(', ')}이에요. 그림이 많다고 수가 큰 것은 아니에요.`, hint: '큰 그림의 수부터 견주어 보세요.' };
        }
        const [a, b] = rand.shuffle(range(n)).slice(0, 2).sort((x, y) => values[y] - values[x]);
        const answer = level === 1 ? values[a] : values[a] - values[b];
        return { ...base, q: `${head}${level === 1 ? `${withParticle(names[a], '은')} 몇 ${unit}일까요?` : `${withParticle(names[a], '은')} ${names[b]}보다 몇 ${unit} 더 많을까요?`}`, input: 'number', unit, given: { ...base.given, a, b: level === 1 ? null : b }, solution: String(answer), ans: `${answer}${unit}`, exp: level === 1 ? `${[0, 1].filter((i) => rows[a][i]).map((i) => `${i ? '작은' : '큰'} 그림 ${rows[a][i]}개는 ${rows[a][i] * us[i]}`).join(', ')}이므로 ${answer}${withParticle(unit, '이에요')}.` : `${values[a]} - ${values[b]} = ${answer}이에요.`, hint: `큰 그림 하나와 작은 그림 하나가 각각 몇 ${unit}인지 다시 보세요.` };
    },
};
const finishPicto = {
    id: 'g3-finish-pictograph', name: '그림그래프 완성하기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const [, all, unit] = rand.pick(TOPICS);
        const names = all.slice(0, 3);
        const us = [[10, 1], [100, 10], [10, 5, 1]][level - 1];
        const values = rand.until(() => range(3).map((i) => (level === 3 ? rand.int(11, 49) : (rand.int(1, 5) * 10 + (i === 1 ? 0 : rand.int(1, 5))) * us[1])), (v) => new Set(v).size === 3 && (level < 3 || v.some((x) => x % 10 > 5)));
        const order = rand.shuffle(range(3));
        const list = order.map((i) => values[i]);
        const solution = list.flatMap((v) => split(v, us));
        const cw = 230 / us.length;
        return {
            q: `표를 보고 그림그래프를 그리려고 해요. 그림을 몇 개씩 그려야 하는지 쓰세요.${level === 3 ? ' 그림의 수가 가장 적게 그려요.' : ''} 0개이면 빈칸으로 두세요.`, input: 'heights', table: { head: ['이름', `수 (${unit})`], columns: names.map((name, i) => [name, list[i]]) },
            figure: { ...scene(320, 156, [rect(6, 6, 76, 36, 'soft'), ...us.flatMap((u, k) => [rect(82 + k * cw, 6, cw, 36, 'soft'), circle(82 + k * cw + 20, 24, ICONS[k], ['c', 'a', 'b'][k]), text(82 + k * cw + 36, 25, `${u}${unit}`, { size: 13, anchor: 'start' })]), ...names.flatMap((name, r) => [rect(6, 42 + r * 36, 76, 36, 'soft'), text(44, 61 + r * 36, name, { size: 14 }), ...us.map((u, k) => part(r * us.length + k, rect(82 + k * cw, 42 + r * 36, cw, 36, 'white'), `${name} ${u}${unit} 그림의 수`))])], { mm: 74, px: 430 }), max: 9 },
            given: { list, us }, solution, ans: names.map((name, r) => `${name}: ${solution.slice(r * us.length, (r + 1) * us.length).map((c, k) => `${us[k]}${unit} 그림 ${c}개`).join(', ')}`).join(' / '), exp: `${list[0]}${withParticle(unit, '은')} ${split(list[0], us).map((c, k) => (c ? `${us[k]}${unit} 그림 ${c}개` : '')).filter(Boolean).join(', ')}로 나타내요.`, hint: `수 안에 ${us[0]}이 몇 번 들어가는지 먼저 보세요.`,
        };
    },
};
const missingPicto = {
    id: 'g3-missing-pictograph', name: '합계로 빈 곳 알아내기', levels: [3, 4],
    generate: (rand, level) => {
        const [title, names, unit] = rand.pick(TOPICS);
        const kind = rand.int(0, 2); // twice, same, some more
        const more = rand.int(1, 5) * 2;
        const values = rand.until(() => { const d = rand.int(11, 23); return [rand.int(11, 45), rand.int(11, 45), level === 3 ? rand.int(11, 45) : kind === 0 ? 2 * d : kind === 1 ? d : d + more, d]; }, (v) => v.every((x) => sum(split(x, [10, 1])) <= 11) && (level === 3 || v[2] < 47));
        const total = sum(values);
        const rows = values.map((v, i) => (i === 3 || (level === 4 && i === 2) ? null : split(v, [10, 1])));
        const relation = [`${withParticle(names[2], '은')} ${names[3]}의 2배예요.`, `${withParticle(names[2], '과')} ${withParticle(names[3], '은')} 수가 같아요.`, `${withParticle(names[2], '은')} ${names[3]}보다 ${more}${unit} 더 많아요.`][kind];
        const rest = total - values[0] - values[1];
        return { q: `${title}의 합계는 ${total}${withParticle(unit, '이에요')}. ${level === 4 ? `${relation} ` : ''}${withParticle(names[3], '은')} 몇 ${unit}일까요?`, input: 'number', unit, figure: pictograph(names, rows, [10, 1], unit), given: { known: values.slice(0, level === 3 ? 3 : 2), total, kind: level === 3 ? null : kind, more }, solution: String(values[3]), ans: `${values[3]}${unit}`, exp: level === 3 ? `${total} - ${values.slice(0, 3).join(' - ')} = ${values[3]}이에요.` : `남은 수는 ${total} - ${values[0]} - ${values[1]} = ${rest}이에요. ${[`${rest}을 3묶음으로 나누면 한 묶음이 ${values[3]}이에요.`, `${rest}을 2로 나누면 ${values[3]}이에요.`, `${more}을 먼저 빼고 2로 나누면 ${values[3]}이에요.`][kind]}`, hint: '아는 수를 합계에서 먼저 빼 보세요.' };
    },
};
const unitPicto = {
    id: 'g3-unit-pictograph', name: '그림의 단위와 바른 설명', levels: [2, 3],
    generate: (rand, level) => {
        const [title, all, unit] = rand.pick(TOPICS);
        if (level === 3) {
            const names = all.slice(0, 3);
            const list = rand.until(() => range(3).map(() => rand.int(11, 48) * 10), (v) => new Set(v).size === 3 && v.some((x) => x % 50));
            const pairs = [[100, 10], [10, 1], [100, 50]];
            const name = ([a, b]) => `${a}${withParticle(unit, '과')} ${b}${unit}`;
            const right = name(pairs[0]);
            return { q: `표의 수를 두 가지 그림으로 정확하게 나타내려고 해요. 그림의 수가 가장 적은 단위를 고르세요.`, input: 'choice', choices: rand.shuffle(pairs.map(name)), table: { head: ['이름', `수 (${unit})`], columns: names.map((n, i) => [n, list[i]]) }, given: { list }, solution: right, ans: right, exp: `100과 10이면 그림 ${sum(list.map((v) => sum(split(v, [100, 10]))))}개, 10과 1이면 ${sum(list) / 10}개가 필요해요. 100과 50으로는 정확하게 나타낼 수 없는 수가 있어요.`, hint: '가장 큰 수를 나타낼 때 그림이 몇 개 필요한지 세어 보세요.' };
        }
        const rows = rand.until(() => range(4).map(() => [rand.int(1, 4), rand.int(0, 6)]), (r) => { const v = r.map((c) => amount(c, [10, 1])); return new Set(v).size === 4; });
        const v = rows.map((r) => amount(r, [10, 1]));
        const [top, low] = [all[v.indexOf(Math.max(...v))], all[v.indexOf(Math.min(...v))]];
        const total = sum(v);
        const second = all.find((n) => n !== top && n !== low);
        const right = rand.shuffle([`가장 많은 것은 ${withParticle(top, '이에요')}`, `가장 적은 것은 ${withParticle(low, '이에요')}`, `모두 더하면 ${total}${withParticle(unit, '이에요')}`]).slice(0, 2);
        const wrong = [rand.pick([`가장 많은 것은 ${withParticle(second, '이에요')}`, `모두 더하면 ${total + 10}${withParticle(unit, '이에요')}`, `${withParticle(all[0], '은')} ${sum(rows[0]) === v[0] ? v[0] + 1 : sum(rows[0])}${withParticle(unit, '이에요')}`]), `${withParticle(top, '이')} 가장 많은 까닭을 알 수 있어요`];
        const choices = rand.shuffle([...right, ...wrong]);
        const solution = choices.filter((c) => right.includes(c));
        return { q: `${withParticle(title, '을')} 나타낸 그림그래프예요. 바르게 설명한 것을 모두 누르세요.`, input: 'pick', choices, figure: pictograph(all, rows, [10, 1], unit), given: { rows, names: all }, solution, ans: solution.join(' / '), exp: `${all.map((n, i) => `${n} ${v[i]}${unit}`).join(', ')}이고 모두 ${total}${withParticle(unit, '이에요')}. 까닭은 그래프만 보고 알 수 없어요.`, hint: '큰 그림은 10, 작은 그림은 1로 보고 수를 써 놓은 다음 문장마다 살펴보세요.' };
    },
};

const term = (types) => types.map((type) => ({ ...type, semester: 2 }));
export const units32 = {
    '/grade/3/multiplication': term([areaSplit, wrongRow, threeByOne, conditions, bigStory]),
    '/grade/3/division': term([leftover, tradeTens, remainders, checkDivision, restStory]),
    '/grade/3/circle': [radiusOrDiameter, circleInBox, centres, compassWidth, needleSpots, circleRule],
    '/grade/3/fraction': term([groupFraction, fractionOf, kinds3, convert, orderFractions, conditionFraction]),
    '/grade/3/weight-volume': [readScale, units, sense, weightSum, twoScales, cupsAndStones],
    '/grade/3/pictograph': [readPicto, finishPicto, missingPicto, unitPicto],
};
