import { blocks, card, circle, grid, LABELS, line, part, poly, rect, scene, sector, solid, strip, text } from '../draw.js';
import { decimal, gcd, lcm, range, reduce, sum } from '../numbers.js';
import { withParticle } from '../../utils/math/particles.js';

// --- 공간과 입체. heights[row][column], the last row is in front
const flat = (heights) => heights.flat();
const views = (heights) => {
    const n = heights.length;
    return {
        위: flat(heights).map((h) => h > 0),
        앞: range(n).map((c) => Math.max(...heights.map((row) => row[c]))),
        오른쪽: range(n).map((i) => Math.max(...heights[n - 1 - i])),
    };
};
// The top of a column is seen unless nearer columns cover it: whole, or its left and right half
const isTopSeen = (heights, r, c) => {
    const h = heights[r][c];
    const isCovered = (dr, dc, up) => range(3).some((k) => (heights[r + dr + k]?.[c + dc + k] ?? 0) >= h + up + k);
    return !isCovered(1, 1, 1) && !(isCovered(1, 0, 1) && isCovered(0, 1, 1));
};
// isAlone: no other picture tells which places are empty, so those must be seen too
const makeStack = (rand, top = 3, isAlone = false) => rand.until(() => range(3).map(() => range(3).map(() => Math.max(0, rand.int(-1, top)))), (heights) => {
    const seen = heights.every((row, r) => row.every((h, c) => (h === 0 && !isAlone) || isTopSeen(heights, r, c)));
    const filled = flat(heights).filter(Boolean).length;
    return seen && filled >= 4 && filled <= 7 && sum(flat(heights)) <= 14 && heights[2].some(Boolean) && heights.some((row) => row[2]) && isJoined(heights);
});
const isJoined = (heights) => {
    const cells = range(9).filter((i) => flat(heights)[i] > 0);
    const seen = new Set([cells[0]]);
    [...range(9)].forEach(() => [...seen].forEach((i) => [i - 3, i + 3, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1].forEach((j) => { if (cells.includes(j)) seen.add(j); })));
    return seen.size === cells.length;
};
const stackPicture = (heights, extra = []) => scene(230, 210, [...blocks(heights, 115, 178, 30), text(52, 184, '앞', { size: 14, bold: true }), text(182, 184, '오른쪽 옆', { size: 14, bold: true }), ...extra], { mm: 48, px: 280 });
const plan = (heights, x, y, cell) => [...range(9).flatMap((i) => (flat(heights)[i] ? [rect(x + (i % 3) * cell, y + Math.floor(i / 3) * cell, cell, cell, 'white'), text(x + (i % 3) * cell + cell / 2, y + Math.floor(i / 3) * cell + cell / 2, flat(heights)[i], { size: 18 })] : [])), text(x + cell * 1.5, y + cell * 3 + 14, '앞', { size: 14, bold: true })];
const paintView = {
    id: 'g6-paint-view',
    name: '앞과 옆에서 본 모양 칠하기',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const heights = makeStack(rand, level === 1 ? 2 : 3, level < 3);
        const side = level === 1 ? rand.pick(['위', '앞']) : rand.pick(['앞', '오른쪽']);
        const from = side === '오른쪽' ? '오른쪽 옆' : side;
        const view = views(heights)[side];
        const c = 34;
        const [x, y] = level === 3 ? [150, 20] : [244, 50];
        const board = range(9).map((i) => part(i, rect(x + (i % 3) * c, y + Math.floor(i / 3) * c, c, c, 'white'), `${Math.floor(i / 3) + 1}째 줄 ${(i % 3) + 1}째 칸`));
        const solution = range(9).filter((i) => (side === '위' ? view[i] : 3 - Math.floor(i / 3) <= view[i % 3]));
        const label = text(x + c * 1.5, y - 12, `${from}에서 본 모양`, { size: 13 });
        return {
            q: `${level === 3 ? '위에서 본 모양에 쌓기나무의 수를 쓴 그림이에요. ' : ''}쌓기나무를 ${from}에서 본 모양을 칠하세요.`, input: 'parts', places: 'exact',
            figure: level === 3 ? scene(270, 150, [...plan(heights, 10, 20, 34), label, ...board], { mm: 68, px: 380 }) : scene(360, 210, [...stackPicture(heights).items, label, ...board, ...(side === '위' ? [text(x + c * 1.5, y + c * 3 + 14, '앞', { size: 13, bold: true })] : [])], { mm: 78, px: 460 }),
            given: { heights, side }, solution, ans: `${solution.length}칸`,
            exp: side === '위' ? '위에서 보면 쌓은 높이와 상관없이 쌓기나무가 있는 자리만 보여요.' : `${from}에서 보면 각 줄에서 가장 높은 층만큼 보여요. 왼쪽 줄부터 ${view.join('층, ')}층이에요.`,
            hint: side === '위' ? '바로 위에서 내려다본다고 생각하고 자리만 찾아보세요. 앞쪽 줄이 아래예요.' : `${from}에서 보았을 때 한 줄로 겹치는 자리들 가운데 가장 높은 층을 찾아보세요.`,
        };
    },
};
const countBlocks = {
    id: 'g6-count-blocks',
    name: '쌓기나무의 수',
    levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const heights = makeStack(rand);
        const total = sum(flat(heights));
        if (level <= 2) {
            const side = level === 1 ? 'all' : 'layer';
            const layer = rand.int(1, 2);
            const count = side === 'all' ? total : flat(heights).filter((h) => h >= layer).length;
            return {
                q: side === 'all' ? '쌓기나무는 모두 몇 개일까요? 위에서 본 모양도 함께 보세요.' : `쌓기나무의 ${layer}층에는 몇 개가 있을까요? 위에서 본 모양도 함께 보세요.`, input: 'number', unit: '개',
                figure: scene(360, 210, [...stackPicture(heights).items, ...range(9).flatMap((i) => (flat(heights)[i] ? [rect(250 + (i % 3) * 32, 60 + Math.floor(i / 3) * 32, 32, 32, 'white')] : [])), text(298, 46, '위에서 본 모양', { size: 13 }), text(298, 170, '앞', { size: 13, bold: true })], { mm: 78, px: 460, after: range(9).flatMap((i) => (flat(heights)[i] ? [text(266 + (i % 3) * 32, 76 + Math.floor(i / 3) * 32, flat(heights)[i], { size: 17, tone: 'help' })] : [])) }),
                given: { heights, layer: side === 'all' ? 0 : layer }, solution: String(count), ans: `${count}개`,
                exp: side === 'all' ? `위에서 본 모양의 자리마다 쌓인 수를 쓰고 더하면 ${flat(heights).filter(Boolean).join(' + ')} = ${total}이에요.` : `${layer}층에는 ${layer}개 이상 쌓인 자리마다 하나씩 있으므로 ${count}개예요.`,
                hint: '위에서 본 모양의 자리마다 몇 층인지 써 보세요.',
            };
        }
        // Two or three views decide only the smallest and the largest number
        const { 앞: front, 오른쪽: right } = views(heights);
        const top = views(heights).위;
        const max = sum(range(9).map((i) => (top[i] ? Math.min(front[i % 3], right[2 - Math.floor(i / 3)]) : 0)));
        const boxed = 27;
        if (level === 3) {
            const answer = boxed - total;
            return { q: '한 모서리에 3개씩 쌓아 큰 정육면체를 만들려고 해요. 그림의 모양에 쌓기나무가 몇 개 더 필요할까요?', input: 'number', unit: '개', figure: scene(360, 210, [...stackPicture(heights).items, ...plan(heights, 250, 50, 32)], { mm: 78, px: 460 }), given: { heights, layer: -1 }, solution: String(answer), ans: `${answer}개`, exp: `큰 정육면체는 3 × 3 × 3 = 27개이고 지금은 ${total}개이므로 27 - ${total} = ${answer}이에요.`, hint: '한 모서리에 3개씩이면 모두 몇 개일까요? 오른쪽 그림의 수는 그 자리에 쌓인 수예요.' };
        }
        const c = 26;
        const side = (values, x, label) => [...values.flatMap((h, i) => range(h).map((k) => rect(x + i * c, 30 + (2 - k) * c, c, c, 'soft'))), text(x + 1.5 * c, 124, label, { size: 13 })];
        return {
            q: '쌓기나무를 위, 앞, 오른쪽 옆에서 본 모양이에요. 쌓기나무를 가장 많이 사용했다면 몇 개일까요?', input: 'number', unit: '개',
            figure: scene(320, 140, [...range(9).filter((i) => top[i]).map((i) => rect(14 + (i % 3) * c, 30 + Math.floor(i / 3) * c, c, c, 'white')), text(14 + 1.5 * c, 124, '위 (아래쪽이 앞)', { size: 12 }), ...side(front, 122, '앞'), ...side(right, 228, '오른쪽 옆')], { mm: 78, px: 420 }),
            given: { top, front, right }, solution: String(max), ans: `${max}개`,
            exp: `자리마다 앞에서 본 층수와 옆에서 본 층수 가운데 작은 수만큼 쌓을 수 있어요. 모두 더하면 ${max}개예요.`, hint: '위에서 본 모양의 자리마다 앞과 옆에서 본 층수를 넘지 않게 가장 높이 쌓아 보세요.',
        };
    },
};
const writeHeights = {
    id: 'g6-write-heights',
    name: '자리마다 쌓은 수 쓰기',
    levels: [2, 3],
    generate: (rand, level) => {
        const heights = makeStack(rand, level === 2 ? 2 : 3);
        const cells = range(9).filter((i) => flat(heights)[i]);
        const c = 36;
        return {
            q: '위에서 본 모양의 자리마다 쌓은 쌓기나무의 수를 쓰세요.', input: 'heights',
            figure: { ...scene(370, 210, [...stackPicture(heights).items, ...cells.map((cell, i) => part(i, rect(246 + (cell % 3) * c, 50 + Math.floor(cell / 3) * c, c, c, 'white'), `${Math.floor(cell / 3) + 1}째 줄 ${(cell % 3) + 1}째 자리`)), text(300, 36, '위에서 본 모양', { size: 13 }), text(300, 174, '앞', { size: 13, bold: true })], { mm: 78, px: 480 }), max: 3 },
            given: { heights }, solution: cells.map((i) => flat(heights)[i]), ans: cells.map((i) => flat(heights)[i]).join(', '),
            exp: `모두 ${sum(flat(heights))}개예요. 뒤쪽 자리부터 한 줄씩 층수를 세어요.`, hint: '맨 앞 자리부터 몇 층인지 세고, 그림의 윗면이 어느 자리의 것인지 맞추어 보세요.',
        };
    },
};

// --- 비례식과 비례배분
const simplest = {
    id: 'g6-simplest-ratio',
    name: '가장 간단한 자연수의 비',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const [a, b] = rand.until(() => [rand.int(2, 9), rand.int(2, 9)], ([x, y]) => gcd(x, y) === 1);
        const k = rand.int(2, 9);
        if (level === 3) {
            const { p, q } = rand.until(() => ({ p: [rand.int(1, 5), rand.int(2, 6)], q: [rand.int(1, 5), rand.int(2, 6)] }), (v) => [v.p, v.q].every(([n, d]) => n < d && gcd(n, d) === 1) && v.p[1] !== v.q[1]);
            const common = lcm(p[1], q[1]);
            const [x, y] = reduce([(p[0] * common) / p[1], (q[0] * common) / q[1]]);
            return makeRatio(`${p[0]}/${p[1]} : ${q[0]}/${q[1]}`, x, y, rand, `두 분모의 최소공배수 ${common}을 곱해 자연수의 비로 만든 다음 더 나눌 수 있으면 최대공약수로 나누어요.`, '두 분수에 같은 수를 곱해 자연수로 만들어 보세요.');
        }
        return level === 1
            ? makeRatio(`${a * k} : ${b * k}`, a, b, rand, `두 수를 최대공약수 ${k}로 나누어요.`, '두 수를 모두 나눌 수 있는 가장 큰 수를 찾아보세요.')
            : makeRatio(`${decimal(a * k, 1)} : ${decimal(b * k, 1)}`, a, b, rand, `10을 곱하면 ${a * k} : ${b * k}이고, 최대공약수 ${k}로 나누어요.`, '두 소수에 10을 곱해 자연수로 만들어 보세요.');
    },
};
const makeRatio = (given, x, y, rand, exp, hint) => {
    const right = `${x} : ${y}`;
    const others = [`${y} : ${x}`, `${x * 2} : ${y * 2}`, `${x + 1} : ${y + 1}`, `${x} : ${x + y}`].filter((v) => v !== right);
    return { q: `${given}를 가장 간단한 자연수의 비로 나타낸 것을 고르세요.`, input: 'choice', choices: rand.shuffle([right, ...new Set(others)].slice(0, 4)), given: { given }, solution: right, ans: right, exp: `${exp} 답은 ${right}이에요.`, hint };
};
const proportion = {
    id: 'g6-proportion',
    name: '비례식으로 풀기',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const { a, b, k } = rand.until(() => ({ a: rand.int(2, 9), b: rand.int(2, 9), k: rand.int(2, 9) }), (v) => gcd(v.a, v.b) === 1 && (level !== 2 || (v.a > v.b && v.a <= v.b * 3 && v.a * v.k <= 24))); // Level 2 is dough: more flour than water
        const exp = `외항의 곱과 내항의 곱이 같아요. ${a} × □ = ${b} × ${a * k}이므로 □ = ${b * k}이에요.`;
        if (level === 1) return { q: `비례식에서 □에 알맞은 수를 구하세요. ${a} : ${b} = ${a * k} : □`, input: 'number', given: { a, b, c: a * k }, solution: String(b * k), ans: String(b * k), exp, hint: `${a}에 얼마를 곱하면 ${a * k}이 될까요?` };
        if (level === 2) {
            return { q: `밀가루와 물을 ${a} : ${b}로 섞어 반죽을 만들어요. 밀가루를 ${a * k}컵 넣으면 물은 몇 컵 넣어야 할까요?`, input: 'number', unit: '컵', figure: scene(320, 86, [...strip(60, 10, a * 24, 26, a, { filled: a }), ...strip(60, 48, b * 24, 26, b, { filled: b, fill: 'a' }), text(30, 23, '밀가루', { size: 12 }), text(30, 61, '물', { size: 12 })], { mm: 70 }), given: { a, b, c: a * k }, solution: String(b * k), ans: `${b * k}컵`, exp: `${a} : ${b} = ${a * k} : □로 놓아요. ${exp}`, hint: `그림의 한 칸이 몇 컵인 셈인지 구해 보세요.` };
        }
        const scale = rand.pick([1000, 5000, 10000, 20000, 50000]);
        const cm = rand.int(2, 12);
        const meters = (cm * scale) / 100;
        return { q: `지도에서 1cm는 실제로 ${scale}cm예요. 지도에서 ${cm}cm인 두 곳의 실제 거리는 몇 m일까요?`, input: 'number', unit: 'm', given: { a: 1, b: scale / 100, c: cm }, solution: String(meters), ans: `${meters}m`, exp: `1 : ${scale} = ${cm} : □이므로 □ = ${cm * scale}cm이고, 100cm가 1m이므로 ${meters}m예요.`, hint: '실제 거리를 cm로 먼저 구한 다음 m로 바꾸세요.' };
    },
};
const shareOut = {
    id: 'g6-share-out',
    name: '비례배분',
    levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const { a, b, k } = rand.until(() => ({ a: rand.int(1, 7), b: rand.int(1, 7), k: rand.int(2, level === 1 ? 3 : 12) }), (v) => gcd(v.a, v.b) === 1 && v.a !== v.b && (level !== 1 || (v.a + v.b) * v.k <= 24));
        const total = (a + b) * k;
        if (level === 1) {
            return { q: `구슬 ${total}개를 언니와 동생이 ${a} : ${b}로 나누어 가져요. 언니의 몫만큼 칠하세요.`, input: 'parts', figure: scene(((a + b) * 38) + 20, k * 38 + 20, range(total).map((i) => part(i, circle(29 + (i % (a + b)) * 38, 29 + Math.floor(i / (a + b)) * 38, 15, 'white'), `${i + 1}번째 구슬`)), { mm: Math.min(72, (a + b) * 9), px: (a + b) * 48 }), given: { a, b, total }, solution: range(total).filter((i) => i % (a + b) < a), ans: `${a * k}개`, exp: `언니는 전체의 ${a}/${a + b}이므로 ${total} × ${a}/${a + b} = ${a * k}개예요.`, hint: `한 줄이 ${a + b}개예요. 한 줄마다 언니가 몇 개를 가질까요?` };
        }
        if (level === 4) {
            const gap = Math.abs(a - b) * k;
            return { q: `색종이를 민지와 준호가 ${a} : ${b}로 나누어 가졌더니 ${withParticle(a > b ? '민지' : '준호', '이')} ${gap}장 더 많이 가졌어요. 처음에 있던 색종이는 모두 몇 장일까요?`, input: 'number', unit: '장', given: { a, b, gap }, solution: String(total), ans: `${total}장`, exp: `비의 차 ${Math.abs(a - b)}이 ${gap}장이므로 비의 1은 ${k}장이에요. 전체는 (${a} + ${b}) × ${k} = ${total}장이에요.`, hint: '두 사람의 비의 차가 몇 장과 같은지 찾아보세요.' };
        }
        const isReverse = level === 3;
        return { q: isReverse ? `끈 하나를 ${a} : ${b}로 나누었더니 앞의 도막이 ${a * k}cm였어요. 처음 끈의 길이는 몇 cm일까요?` : `${total}cm인 끈을 ${a} : ${b}로 나누려고 해요. 더 긴 도막은 몇 cm일까요?`, input: 'number', unit: 'cm', figure: scene(320, 50, [...strip(10, 10, 300, 30, a + b, { filled: a })], { mm: 74 }), given: { a, b, total, isReverse }, solution: String(isReverse ? total : Math.max(a, b) * k), ans: `${isReverse ? total : Math.max(a, b) * k}cm`, exp: isReverse ? `${a}칸이 ${a * k}cm이므로 한 칸은 ${k}cm이고 전체 ${a + b}칸은 ${total}cm예요.` : `${total} × ${Math.max(a, b)}/${a + b} = ${Math.max(a, b) * k}이에요.`, hint: `끈을 ${a + b}칸으로 나누었다고 생각하고 한 칸의 길이를 구해 보세요.` };
    },
};

// --- 원주와 원의 넓이. pi is kept as a whole number of 1/100
const PIS = [300, 310, 314];
const pi = (p) => decimal(p, 2);
const circumference = {
    id: 'g6-circumference',
    name: '원주와 지름',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const p = rand.pick(PIS);
        const r = rand.int(2, 15);
        const d = r * 2;
        const answer = decimal(d * p, 2);
        const drawing = (label, isRadius) => scene(190, 170, [circle(95, 85, 72, 'soft'), circle(95, 85, 2.5, 'dark'), line(isRadius ? 95 : 23, 85, 167, 85), text(isRadius ? 131 : 95, 72, label, { size: 15 })], { mm: 44, px: 230 });
        if (level === 3) {
            const turns = rand.int(2, 9);
            return rand.bool()
                ? { q: `원주가 ${answer}cm인 원의 지름은 몇 cm일까요? (원주율: ${pi(p)})`, input: 'number', pad: 'decimal', unit: 'cm', given: { p, around: d * p, turns: 0 }, solution: String(d), ans: `${d}cm`, exp: `(지름) = (원주) ÷ (원주율) = ${answer} ÷ ${pi(p)} = ${d}이에요.`, hint: '원주는 지름의 약 3배예요. 거꾸로 생각해 보세요.' }
                : { q: `지름이 ${d}cm인 굴렁쇠를 ${turns}바퀴 굴렸어요. 굴렁쇠가 굴러간 거리는 몇 cm일까요? (원주율: ${pi(p)})`, input: 'number', pad: 'decimal', unit: 'cm', figure: drawing(`${d}cm`, false), given: { p, d, turns }, solution: decimal(d * p * turns, 2), ans: `${decimal(d * p * turns, 2)}cm`, exp: `한 바퀴 굴러간 거리가 원주예요. ${d} × ${pi(p)} × ${turns} = ${decimal(d * p * turns, 2)}`, hint: '한 바퀴 구르면 원의 둘레만큼 나아가요.' };
        }
        const isRadius = level === 2;
        return { q: `원의 원주는 몇 cm일까요? (원주율: ${pi(p)})`, input: 'number', pad: 'decimal', unit: 'cm', figure: drawing(isRadius ? `${r}cm` : `${d}cm`, isRadius), given: { p, d, turns: 1 }, solution: answer, ans: `${answer}cm`, exp: `(원주) = (지름) × (원주율) = ${isRadius ? `${r} × 2` : d} × ${pi(p)} = ${answer}이에요.`, hint: isRadius ? '그림의 길이는 반지름이에요. 지름을 먼저 구하세요.' : '원주는 지름의 몇 배인지 떠올려 보세요.' };
    },
};
const circleArea = {
    id: 'g6-circle-area',
    name: '원의 넓이',
    levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const p = rand.pick(PIS);
        const r = level === 1 ? rand.int(3, 6) : rand.int(2, 12);
        const area = decimal(r * r * p, 2);
        if (level === 1) {
            // Squares that lie wholly inside, and squares that touch the circle
            const inside = range(4 * r * r).filter((i) => { const [y, x] = [Math.floor(i / (2 * r)), i % (2 * r)]; const far = [Math.max(Math.abs(x - r), Math.abs(x + 1 - r)), Math.max(Math.abs(y - r), Math.abs(y + 1 - r))]; return Math.hypot(...far) <= r + 1e-9; });
            const touching = range(4 * r * r).filter((i) => { const [y, x] = [Math.floor(i / (2 * r)), i % (2 * r)]; const near = [Math.min(Math.abs(x - r), Math.abs(x + 1 - r)), Math.min(Math.abs(y - r), Math.abs(y + 1 - r))]; return Math.hypot(...near) < r - 1e-9; });
            const isInside = rand.bool();
            const c = 220 / (2 * r);
            const answer = isInside ? inside.length : touching.length;
            return { q: `모눈 한 칸의 넓이는 1cm²예요. 반지름이 ${r}cm인 원의 ${isInside ? '안에 완전히 들어가는 모눈은' : '안에 조금이라도 들어가는 모눈은 모두'} 몇 칸일까요?`, input: 'number', unit: '칸', figure: scene(240, 240, [...grid(10, 10, c, 2 * r, 2 * r, { soft: (y, x) => isInside && inside.includes(y * 2 * r + x) }), circle(120, 120, 110, 'none', 'bold')], { mm: 54, px: 320 }), given: { r, isInside }, solution: String(answer), ans: `${answer}칸`, exp: `원의 넓이는 완전히 들어가는 ${inside.length}칸보다 넓고, 조금이라도 들어가는 ${touching.length}칸보다 좁아요.`, hint: '원의 4분의 1만 세고 4배 하면 쉬워요.' };
        }
        if (level === 4) {
            const s = rand.int(1, 6) * 2;
            const kind = rand.int(0, 2);
            const side = s * 2;
            const S = 150;
            const [x, y] = [20, 14];
            // Everything in hundredths
            const [items, value, exp] = [
                [[rect(x, y, S, S, 'soft'), circle(x + S / 2, y + S / 2, S / 2, 'white')], side * side * 100 - s * s * p, `정사각형 ${side} × ${side} = ${side * side}에서 반지름 ${s}cm인 원 ${s} × ${s} × ${pi(p)} = ${decimal(s * s * p, 2)}를 빼면`],
                [[rect(x, y, S, S, 'white'), sector(x, y + S, S, 0, 90, 'soft')], (side * side * p) / 4, `반지름 ${side}cm인 원의 넓이의 1/4이에요. ${side} × ${side} × ${pi(p)} ÷ 4 = ${decimal((side * side * p) / 4, 2)}`],
                [[circle(x + S / 2, y + S / 2, S / 2, 'soft'), circle(x + S / 2, y + S / 2, S / 4, 'white')], s * s * p - (s * s * p) / 4, `반지름 ${s}cm인 큰 원에서 반지름 ${s / 2}cm인 작은 원을 빼면 ${decimal(s * s * p, 2)} - ${decimal((s * s * p) / 4, 2)} =`],
            ][kind];
            const answer = decimal(value, 2);
            return { q: `색칠한 부분의 넓이는 몇 cm²일까요? (원주율: ${pi(p)})`, input: 'number', pad: 'decimal', unit: 'cm²', figure: scene(190, 196, [...items, line(x, y + S + 8, x + S, y + S + 8, 'thin'), text(x + S / 2, y + S + 22, `${side}cm`), ...(kind === 2 ? [line(x + S / 2 - S / 4, y + S / 2, x + S / 2 + S / 4, y + S / 2), text(x + S / 2, y + S / 2 - 12, `${s}cm`, { size: 13 })] : [])], { mm: 46, px: 240 }), given: { p, side, kind }, solution: answer, ans: `${answer}cm²`, exp: `${exp}${kind === 1 ? '이에요.' : ` ${answer}이에요.`}`, hint: ['정사각형에서 원을 빼 보세요. 원의 지름은 정사각형의 한 변과 같아요.', '원의 몇 분의 1인지 살펴보세요.', '큰 원에서 작은 원을 빼 보세요. 그림의 길이는 지름이에요.'][kind] };
        }
        const isDiameter = level === 3;
        return { q: `원의 넓이는 몇 cm²일까요? (원주율: ${pi(p)})`, input: 'number', pad: 'decimal', unit: 'cm²', figure: scene(190, 170, [circle(95, 85, 72, 'soft'), circle(95, 85, 2.5, 'dark'), line(isDiameter ? 23 : 95, 85, 167, 85), text(isDiameter ? 95 : 131, 72, `${isDiameter ? r * 2 : r}cm`, { size: 15 })], { mm: 44, px: 230 }), given: { p, r }, solution: area, ans: `${area}cm²`, exp: `(원의 넓이) = (반지름) × (반지름) × (원주율) = ${r} × ${r} × ${pi(p)} = ${area}이에요.`, hint: isDiameter ? '그림의 길이는 지름이에요. 반지름을 먼저 구하세요.' : '반지름을 두 번 곱하고 원주율을 곱해요. 2를 곱하는 것이 아니에요.' };
    },
};

// --- 원기둥, 원뿔, 구
const cylinderNet = {
    id: 'g6-cylinder-net',
    name: '원기둥의 전개도',
    levels: [2, 3, 4],
    generate: (rand, level) => {
        const p = rand.pick(PIS);
        const r = rand.int(2, 9);
        const h = rand.int(4, 15);
        const width = 2 * r * p;
        const asks = { 2: 'width', 3: 'radius', 4: 'around' }[level];
        const answer = { width: decimal(width, 2), radius: String(r), around: decimal(2 * width + 2 * h * 100, 2) }[asks];
        return {
            q: { width: `원기둥의 전개도예요. 옆면의 가로는 몇 cm일까요? (원주율: ${pi(p)})`, radius: `원기둥의 전개도예요. 밑면의 반지름은 몇 cm일까요? (원주율: ${pi(p)})`, around: `원기둥의 전개도예요. 옆면의 둘레는 몇 cm일까요? (원주율: ${pi(p)})` }[asks],
            input: 'number', pad: 'decimal', unit: 'cm',
            figure: scene(300, 220, [rect(40, 66, 214, 88, 'soft'), circle(147, 32, 34, 'a'), circle(147, 188, 34, 'a'), ...(asks === 'radius' ? [text(147, 142, `${decimal(width, 2)}cm`, { size: 14 })] : [line(147, 32, 181, 32), circle(147, 32, 2, 'dark'), text(200, 26, `${r}cm`, { size: 13, anchor: 'start' })]), text(262, 110, `${h}cm`, { size: 14, anchor: 'start' })], { mm: 66 }),
            given: { p, r: asks === 'radius' ? null : r, width, h, asks }, solution: answer, ans: `${answer}cm`,
            exp: { width: `옆면의 가로는 밑면의 둘레와 같아요. ${r} × 2 × ${pi(p)} = ${answer}`, radius: `옆면의 가로가 밑면의 둘레이므로 지름은 ${decimal(width, 2)} ÷ ${pi(p)} = ${2 * r}cm, 반지름은 ${r}cm예요.`, around: `옆면은 직사각형이고 가로는 밑면의 둘레 ${decimal(width, 2)}cm예요. (${decimal(width, 2)} + ${h}) × 2 = ${answer}` }[asks],
            hint: '전개도를 접으면 옆면의 가로가 밑면의 어느 부분과 만날까요?',
        };
    },
};
const spinShape = {
    id: 'g6-spin-shape',
    name: '돌려서 만든 입체도형',
    levels: [1, 2],
    generate: (rand, level) => {
        const kind = rand.pick(['cylinder', 'cone', 'sphere']);
        const [r, h] = rand.until(() => [rand.int(2, 12), rand.int(3, 15)], ([x, y]) => x !== y);
        const s = 90 / Math.max(r, h);
        const [R, H] = [r * s, (kind === 'sphere' ? 2 * r : h) * s];
        const [x, y] = [60, 16];
        const shape = { cylinder: rect(x, y, R, H, 'soft'), cone: poly([[x, y], [x, y + H], [x + R, y + H]], 'soft'), sphere: sector(x, y + R, R, 0, 180, 'soft') }[kind];
        const labels = kind === 'sphere' ? [text(x + R + 12, y + R, `반지름 ${r}cm`, { size: 13, anchor: 'start' })] : [text(x + R / 2, y + H + 14, `${r}cm`, { size: 13 }), text(x - 10, y + H / 2, `${h}cm`, { size: 13, anchor: 'end' })];
        const figure = scene(245, H + 40, [shape, line(x, 4, x, y + H + 24, 'help'), ...labels], { mm: 54, px: 300 });
        const names = { cylinder: '원기둥', cone: '원뿔', sphere: '구' };
        const flatName = { cylinder: '직사각형', cone: '직각삼각형', sphere: '반원' }[kind];
        if (level === 1) {
            const order = rand.shuffle(['cylinder', 'cone', 'sphere']);
            const right = LABELS[order.indexOf(kind)];
            return { q: `${withParticle(flatName, '을')} 점선을 중심으로 한 바퀴 돌리면 어떤 입체도형이 될까요?`, input: 'choice', choices: order.map((k, i) => card(LABELS[i], 120, 120, solid({ shape: k }, 20, 10, 80, 100))), figure, given: { flatName, order }, solution: right, ans: `${right} (${names[kind]})`, exp: `${withParticle(flatName, '을')} 한 바퀴 돌리면 ${withParticle(names[kind], '이')} 돼요.`, hint: '점선에서 멀리 있는 변이나 점이 지나가는 자리를 상상해 보세요.' };
        }
        const isHeight = kind !== 'sphere' && rand.bool();
        const answer = isHeight ? h : r * 2;
        return { q: `${withParticle(flatName, '을')} 점선을 중심으로 한 바퀴 돌려 만든 입체도형의 ${isHeight ? '높이는' : kind === 'sphere' ? '지름은' : '밑면의 지름은'} 몇 cm일까요?`, input: 'number', unit: 'cm', figure, given: { r, h, isHeight }, solution: String(answer), ans: `${answer}cm`, exp: isHeight ? `돌리기 전 도형의 세로가 높이가 되므로 ${h}cm예요.` : `점선에서 끝까지의 거리 ${r}cm가 반지름이므로 지름은 ${r} × 2 = ${r * 2}cm예요.`, hint: '점선에서 가장 먼 곳까지의 거리는 입체도형의 어느 길이가 될까요?' };
    },
};
const sideView = {
    id: 'g6-round-facts',
    name: '원기둥, 원뿔, 구 견주기',
    levels: [1, 3],
    generate: (rand, level) => {
        const FACTS = [
            ['밑면이 원이고 2개예요.', ['원기둥']], ['밑면이 원이고 1개예요.', ['원뿔']], ['뾰족한 꼭짓점이 있어요.', ['원뿔']], ['어느 쪽에서 보아도 원으로 보여요.', ['구']],
            ['굽은 면이 있어요.', ['원기둥', '원뿔', '구']], ['위에서 보면 원으로 보여요.', ['원기둥', '원뿔', '구']], ['앞에서 보면 이등변삼각형으로 보여요.', ['원뿔']], ['앞에서 보면 직사각형으로 보여요.', ['원기둥']], ['평평한 면이 있어요.', ['원기둥', '원뿔']],
        ];
        if (level === 1) {
            const order = rand.shuffle(['원기둥', '원뿔', '구']);
            const [fact, names] = rand.pick(FACTS);
            return { q: `"${fact}" 이 말에 맞는 입체도형을 모두 고르세요.`, input: 'pick', choices: order.map((name) => card(name, 120, 120, solid({ shape: { 원기둥: 'cylinder', 원뿔: 'cone', 구: 'sphere' }[name] }, 20, 10, 80, 100))), given: { fact }, solution: order.filter((name) => names.includes(name)), ans: names.join(', '), exp: '원기둥은 밑면이 원 2개, 원뿔은 밑면이 원 1개와 꼭짓점 1개, 구는 밑면 없이 굽은 면만 있어요.', hint: '실제 물건을 떠올려 보세요. 원기둥은 통조림, 원뿔은 고깔, 구는 공과 비슷해요.' };
        }
        const [r, h] = rand.until(() => [rand.int(2, 12), rand.int(3, 20)], ([x, y]) => x * 2 !== y);
        const kind = rand.pick(['원기둥', '원뿔']);
        const area = kind === '원기둥' ? 2 * r * h : r * h;
        return { q: `밑면의 반지름이 ${r}cm, 높이가 ${h}cm인 ${withParticle(kind, '을')} 앞에서 본 모양의 넓이는 몇 cm²일까요?`, input: 'number', unit: 'cm²', figure: scene(180, 160, [...solid({ shape: kind === '원기둥' ? 'cylinder' : 'cone' }, 30, 10, 120, 136)], { mm: 42, px: 210 }), given: { r, h, kind }, solution: String(area), ans: `${area}cm²`, exp: kind === '원기둥' ? `앞에서 보면 가로가 지름 ${2 * r}cm, 세로가 ${h}cm인 직사각형이에요. ${2 * r} × ${h} = ${area}` : `앞에서 보면 밑변이 지름 ${2 * r}cm, 높이가 ${h}cm인 이등변삼각형이에요. ${2 * r} × ${h} ÷ 2 = ${area}`, hint: '앞에서 보면 어떤 평면도형으로 보일까요? 반지름이 아니라 지름만큼 보여요.' };
    },
};

export const units62 = {
    '/grade/6/block-builder': [paintView, countBlocks, writeHeights],
    '/grade/6/proportion': [simplest, proportion, shareOut],
    '/grade/6/circle-area': [circumference, circleArea],
    '/grade/6/round-geometry': [spinShape, sideView, cylinderNet],
};
