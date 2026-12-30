import { balance, line, pic, range, rect, sum, text } from '../kit.js';
import { hopPic } from './pics1.js';

// --- 1. 수 배열의 규칙
const sequence = (r, kind = r.pick(['+', '+', '-', '×', '÷'])) => {
    if (kind === '×' || kind === '÷') {
        const by = r.pick([2, 2, 3]);
        const first = by === 2 ? r.int(3, 9) : r.int(1, 5);
        const up = range(5).map((i) => first * by ** i);
        return { kind, by, values: kind === '×' ? up : up.reverse(), rule: kind === '×' ? `${by}배씩 커져요` : `${by}으로 나누어요` };
    }
    const by = r.pick([r.int(4, 9), r.int(11, 25), 100, 101, 110, 105]);
    const first = kind === '+' ? r.int(101, 480) : r.int(4 * by + 101, 4 * by + 480);
    return { kind, by, values: range(5).map((i) => first + (kind === '+' ? i : -i) * by), rule: `${by}씩 ${kind === '+' ? '커져요' : '작아져요'}` };
};
const nextNumber = (r) => {
    const { kind, by, values, rule } = sequence(r);
    const [a, last, before] = [values[4], values[3], values[2]];
    const isTimes = kind === '×' || kind === '÷';
    const shown = [...values.slice(0, 4), '□'];
    return {
        q: '규칙을 찾아 □에 알맞은 수를 구하세요.', pic: hopPic(shown), a,
        why: {
            ...(isTimes ? { [kind === '×' ? last + (last - before) : Math.max(0, last - (before - last))]: '앞에서 바뀐 만큼만 더하거나 뺐어요. 이웃한 수의 차가 모두 같은지 확인해 보세요.' } : { [kind === '+' ? last - by : last + by]: '방향이 반대예요. 수가 커지고 있는지 작아지고 있는지 보세요.', [kind === '+' ? a + by : a - by]: '한 번 더 갔어요. 바로 앞의 수에서 한 번만 가요.' }),
            [last]: '바로 앞의 수와 같아요. 규칙대로 한 번 더 바꾸어 보세요.', _: '첫 번째와 두 번째 수가 어떻게 바뀌었는지 보고, 그다음도 같은지 확인해 보세요.',
        },
        steps: [
            isTimes
                ? { q: kind === '×' ? '다음 수는 앞의 수의 몇 배일까요?' : '얼마로 나누면 다음 수가 될까요?', eq: `${values[0]} → ${values[1]} → ${values[2]}`, a: by, why: { _: kind === '×' ? '차가 점점 커지니까 곱해지는 규칙이에요. 2배, 3배를 해 보세요.' : '점점 적게 줄어드니까 나누는 규칙이에요. 2, 3으로 나누어 보세요.' }, exp: kind === '×' ? `앞의 수의 ${by}배예요.` : `${by}으로 나누면 돼요.` }
                : { q: '이웃한 두 수의 차는 얼마일까요?', eq: `${Math.max(values[0], values[1])} - ${Math.min(values[0], values[1])} = □`, a: by, why: { _: '일의 자리부터 빼 보세요.' }, exp: `다음 두 수의 차도 ${by}이에요. ${rule}.` },
            { q: '마지막 수에 규칙을 한 번 더 쓰면 얼마일까요?', eq: `${last} ${kind} ${by} = □`, a, why: { _: '자리를 맞추어 차근차근 계산해 보세요.' }, exp: `${last} ${kind} ${by} = ${a}이에요.` },
        ],
        exp: `${rule}. ${last} ${kind} ${by} = ${a}이에요.`,
    };
};
const tableRule = (r) => {
    const [first, right, down] = r.until(() => [r.int(101, 350), r.pick([1, 2, 10, 5, 3]), r.pick([10, 100, 20, 50])], ([, x, y]) => x < y);
    const at = (row, col) => first + row * down + col * right;
    const [row, col] = [r.int(1, 3), r.int(1, 3)];
    const a = at(row, col);
    const hidden = (i, j) => (i === row && j === col ? '?' : at(i, j));
    const draw = (paint) => pic(300, 170, cells(hidden, paint));
    return {
        q: '수 배열표에서 규칙을 찾아 “?”에 알맞은 수를 구하세요.', pic: draw(), a,
        why: { [at(row, col - 1)]: `왼쪽 칸의 수와 같아요. 오른쪽으로 가면 수가 어떻게 되나요?`, [at(row - 1, col)]: '위 칸의 수와 같아요. 아래로 가면 수가 어떻게 되나요?', [at(row, col - 1) + down]: '아래로 가는 규칙을 옆으로 썼어요. 가로줄의 규칙을 다시 보세요.', _: '“?”의 왼쪽 칸이나 위 칸에서 시작해 규칙대로 가 보세요.' },
        steps: [
            { q: '오른쪽으로 한 칸 가면 얼마씩 커질까요?', pic: draw((i) => i === 0), a: right, why: { _: '색칠한 첫째 줄에서 이웃한 두 수의 차를 구해 보세요.' }, exp: `오른쪽으로 ${right}씩 커져요.` },
            { q: '아래로 한 칸 가면 얼마씩 커질까요?', pic: draw((i, j) => j === 0), a: down, why: { _: '색칠한 왼쪽 줄에서 위아래로 이웃한 두 수의 차를 구해 보세요.' }, exp: `아래로 ${down}씩 커져요.` },
            { q: '왼쪽 칸의 수에서 오른쪽으로 한 칸 가면 얼마일까요?', eq: `${at(row, col - 1)} + ${right} = □`, a, why: { _: '왼쪽 칸의 수에 오른쪽 규칙을 더해 보세요.' }, exp: `${a}이에요. 위 칸에서 ${down}을 더해도 같아요.` },
        ],
        exp: `오른쪽으로 ${right}씩, 아래로 ${down}씩 커지니까 ${a}이에요.`,
    };
};
function cells(value, paint = () => false) {
    const [w, h] = [65, 40];
    return range(16).flatMap((k) => {
        const [i, j] = [Math.floor(k / 4), k % 4];
        const v = value(i, j);
        return [rect(20 + j * w, 5 + i * h, w, h, v === '?' ? 'soft' : paint(i, j) ? 'a' : 'white', 'line'), text(20 + (j + 0.5) * w, 5 + (i + 0.5) * h + 1, v, { size: 16, bold: v === '?' })];
    });
}
const sayRule = (r) => {
    const { kind, by, values, rule } = sequence(r, r.pick(['+', '-', '×']));
    const gap = Math.abs(values[1] - values[0]);
    const all = kind === '×' ? [`${gap}씩 커져요`, `${by + 1}배씩 커져요`] : [`${by}씩 ${kind === '+' ? '작아져요' : '커져요'}`, `${by + (by >= 100 ? 10 : 1)}씩 ${kind === '+' ? '커져요' : '작아져요'}`, `${by >= 100 ? by - 10 : by - 1}씩 ${kind === '+' ? '커져요' : '작아져요'}`];
    const words = r.shuffle([rule, ...all.slice(0, 2)]);
    return {
        q: '오른쪽으로 갈수록 수는 어떻게 바뀌나요?', pic: hopPic(values), choices: words, a: rule,
        why: (said) => (kind === '×' && said.startsWith(`${gap}씩`) ? '처음 두 수만 맞아요. 그다음 두 수의 차도 같은지 확인해 보세요.' : said.includes('작아져요') !== (kind === '-') ? '수가 커지는지 작아지는지 먼저 살펴보세요.' : '두 번째 수에서 첫 번째 수와의 차를 다시 구해 보세요. 모든 칸에서 맞아야 해요.'),
        steps: [
            { q: '오른쪽으로 갈수록 수가 커지나요, 작아지나요?', choices: ['커져요', '작아져요'], a: kind === '-' ? '작아져요' : '커져요', why: { _: '맨 왼쪽과 맨 오른쪽의 수를 견주어 보세요.' }, exp: `점점 ${kind === '-' ? '작아져요' : '커져요'}.` },
            { q: '첫 번째와 두 번째 수의 차는 얼마일까요?', a: gap, why: { _: '큰 수에서 작은 수를 빼 보세요.' }, exp: `${gap}이에요.` },
            { q: '두 번째와 세 번째 수의 차는 얼마일까요?', a: Math.abs(values[2] - values[1]), why: { _: '큰 수에서 작은 수를 빼 보세요.' }, exp: kind === '×' ? `차가 달라졌어요. 그러니까 같은 수를 곱하는 규칙이에요. ${values[0]}에 ${by}을 곱하면 ${values[1]}이에요.` : `차가 똑같아요. 그래서 ${rule}.` },
        ],
        exp: `모든 칸에서 확인하면 ${rule}.`,
    };
};
const demo = (i, j) => 201 + i * 100 + j * 10;
const lesson1 = {
    warm: [{ q: '뛰어 센 수예요. □에 알맞은 수를 구하세요.', pic: hopPic(['120', '130', '140', '□']), a: 150, why: { 141: '1만 더했어요. 앞의 수들이 얼마씩 커졌는지 보세요.', _: '120에서 130까지 얼마나 커졌는지 보세요.' }, exp: '10씩 커지니까 150이에요.' }],
    explore: {
        say: '눌러서 수 배열표의 첫째 줄을 채워 보세요. 어떻게 바뀌나요?', q: '오른쪽으로 갈 때마다 얼마씩 커졌나요?',
        tap: { label: '다음 수 쓰기', n: 3, pic: (n) => pic(300, 170, cells((i, j) => (i === 0 && j <= n ? demo(i, j) : ''), (i) => i === 0)) }, a: 10,
        why: { 1: '일의 자리는 그대로예요. 어느 자리 숫자가 바뀌었나요?', 30: '세 칸을 간 만큼이에요. 한 칸에 얼마씩인지 보세요.', _: '두 번째 수에서 첫 번째 수를 빼 보세요.' }, exp: '201, 211, 221, 231. 10씩 커졌어요.',
    },
    show: [
        { say: '가로줄을 보면 오른쪽으로 갈수록 10씩 커져요.', pic: pic(300, 170, cells(demo, (i) => i === 0)), eq: '201 → 211 → 221 → 231' },
        { say: '세로줄을 보면 아래로 갈수록 100씩 커져요.', pic: pic(300, 170, cells(demo, (i, j) => j === 0)), eq: '201 → 301 → 401 → 501' },
        { say: '비스듬히 아래로 가면 10과 100을 더한 110씩 커져요.', pic: pic(300, 170, cells(demo, (i, j) => i === j)), eq: '201 → 311 → 421 → 531' },
        { say: '같은 수를 곱하거나 나누는 규칙도 있어요. 이때는 차가 같지 않아요.', pic: hopPic(['3', '6', '12', '24'], ['× 2', '× 2', '× 2']), eq: '차는 3, 6, 12로 달라요' },
        { say: '규칙을 찾으면 모든 칸에서 맞는지 꼭 확인해요.', pic: hopPic(['5', '15', '45', '135'], ['× 3', '× 3', '× 3']), eq: '45 × 3 = 135' },
    ],
    make: [nextNumber, tableRule, sayRule],
    remember: '이웃한 수를 견주어 규칙을 찾고, 다른 칸에서도 맞는지 확인해요.',
};

// --- 2. 도형 배열의 규칙
// Squares of the n-th picture, [column, row] with row 0 at the bottom
const SHAPES = {
    corner: { count: (n) => 2 * n - 1, at: (n) => [...range(n).map((i) => [0, i]), ...range(n - 1, 1).map((i) => [i, 0])], add: 2 },
    fork: { count: (n) => 3 * n - 2, at: (n) => [[n - 1, 0], ...range(n - 1, 1).flatMap((i) => [[n - 1 - i, 0], [n - 1 + i, 0], [n - 1, i]])], add: 3 },
    wide: { count: (n) => 2 * n + 1, at: (n) => [...range(n + 1).map((i) => [i, 0]), ...range(n).map((i) => [i, 1])], add: 2 },
    tower: { count: (n) => 3 * n, at: (n) => range(3 * n).map((i) => [i % 3, Math.floor(i / 3)]), add: 3 },
    square: { count: (n) => n * n, at: (n) => range(n * n).map((i) => [i % n, Math.floor(i / n)]), sum: (n) => `${n} × ${n}` },
    steps: { count: (n) => (n * (n + 1)) / 2, at: (n) => range(n).flatMap((c) => range(n - c).map((h) => [c, h])), sum: (n) => range(n, 1).join(' + ') },
    block: { count: (n) => n * (n + 1), at: (n) => range(n * (n + 1)).map((i) => [i % (n + 1), Math.floor(i / (n + 1))]), sum: (n) => `${n + 1} × ${n}` },
};
const NUMBER = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째'];
// The first pictures of a row. fresh: colours what is new in each of them.
const rowPic = (kind, count = 4, { fresh = false, s = 13 } = {}) => {
    const { at } = SHAPES[kind];
    const sizes = range(count, 1).map((n) => Math.max(...at(n).map(([c]) => c)) + 1);
    const high = Math.max(...at(count).map(([, h]) => h)) + 1;
    const gap = Math.min(34, (330 - sum(sizes) * s) / count);
    let x = gap / 2;
    const items = range(count, 1).flatMap((n) => {
        const list = at(n);
        const shiftBy = kind === 'fork' ? 1 : 0;
        const old = n > 1 ? at(n - 1).map(([c, h]) => `${c + shiftBy},${h}`) : [];
        const left = x;
        const width = Math.max(28, sizes[n - 1] * s);
        x += width + gap;
        return [...list.map(([c, h]) => rect(left + (width - sizes[n - 1] * s) / 2 + c * s, 6 + (high - 1 - h) * s, s, s, fresh && n > 1 && !old.includes(`${c},${h}`) ? 'a' : 'soft')), text(left + width / 2, high * s + 20, NUMBER[n], { size: 13 })];
    });
    return pic(Math.max(200, x), high * s + 34, items, { px: Math.round(Math.max(200, x) * 1.2) });
};
const NTH = { 5: '다섯째', 6: '여섯째' };
const LINEAR = ['corner', 'fork', 'wide', 'tower'];
const nthCount = (r) => {
    const [kind, n] = [r.pick(LINEAR), r.pick([5, 6])];
    const { count, add } = SHAPES[kind];
    const a = count(n);
    return {
        q: `규칙에 따라 놓았어요. ${NTH[n]}에는 사각형이 몇 개일까요?`, pic: rowPic(kind), a, unit: '개',
        why: { [count(4)]: '넷째 모양의 개수예요. 그다음에도 늘어나요.', [count(n - 1)]: '한 번 덜 늘렸어요. 몇째를 묻는지 다시 보세요.', [count(n + 1)]: '한 번 더 늘렸어요. 몇째를 묻는지 다시 보세요.', [count(4) + n - 4]: '한 개씩만 늘렸어요. 앞의 모양에서 몇 개씩 늘었는지 세어 보세요.', _: '첫째, 둘째, 셋째의 개수를 세어 몇 개씩 늘어나는지 찾아보세요.' },
        steps: [
            { q: '모양이 하나 다음으로 갈 때마다 몇 개씩 늘어날까요?', pic: rowPic(kind, 4, { fresh: true }), a: add, unit: '개', why: { _: '색이 다른 사각형이 새로 생긴 것이에요. 한 모양에서 세어 보세요.' }, exp: `${add}개씩 늘어나요.` },
            { q: '넷째에는 몇 개일까요?', a: count(4), unit: '개', why: { _: '넷째 모양의 사각형을 하나씩 짚으며 세어 보세요.' }, exp: `${count(4)}개예요.` },
            { q: `넷째에서 ${NTH[n]}까지 ${n - 4}번 더 늘어나면 몇 개일까요?`, eq: `${count(4)}${range(n - 4).map(() => ` + ${add}`).join('')} = □`, a, unit: '개', why: { _: `${add}씩 차례로 더해 보세요.` }, exp: `${a}개예요.` },
        ],
        exp: `${range(n, 1).map(count).join(', ')}. ${add}개씩 늘어나서 ${a}개예요.`,
    };
};
const whichSum = (r) => {
    const kind = r.pick(['square', 'steps', 'block']);
    const n = r.pick([4, 5, 6]);
    const { sum: say, count } = SHAPES[kind];
    const shownTo = n === 4 ? 3 : 4;
    const a = say(n);
    const others = { square: [`${n - 1} × ${n - 1}`, `${n} × ${n + 1}`, `${n} × 2`], steps: [range(n - 1, 1).join(' + '), `${n} × ${n}`, range(n + 1, 1).join(' + ')], block: [`${n} × ${n - 1}`, `${n} × ${n}`, `${n + 2} × ${n + 1}`] }[kind].slice(0, 2);
    const list = { square: '한 줄에 놓인 수와 줄의 수', steps: '세로줄마다 놓인 수', block: '한 줄에 놓인 수와 줄의 수' }[kind];
    const [q1, a1] = kind === 'steps' ? ['셋째 모양에서 가장 높은 세로줄은 몇 개일까요?', 3] : ['셋째 모양은 한 줄에 몇 개씩 놓였나요?', kind === 'square' ? 3 : 4];
    return {
        q: `규칙에 따라 놓았어요. ${NUMBER[n]} 모양의 사각형 수를 구하는 식은 무엇일까요?`, pic: rowPic(kind, shownTo), choices: r.shuffle([a, ...others]), a,
        why: { [others[0]]: `한 번 앞의 모양이에요. ${NUMBER[n]}인지 다시 세어 보세요.`, [others[1]]: `셋째 모양에 맞는 식부터 만들어 보고, 같은 방법인지 확인해 보세요.`, _: '셋째 모양의 식을 먼저 써 보세요.' },
        steps: [
            { q: q1, a: a1, unit: '개', pic: rowPic(kind, 3), why: { _: kind === 'steps' ? '셋째 모양의 맨 왼쪽 세로줄을 세어 보세요.' : '셋째 모양의 맨 아래 가로줄을 세어 보세요.' }, exp: `${a1}개예요.` },
            { q: '셋째 모양의 사각형 수를 나타내는 식은 무엇일까요?', choices: r.shuffle(kind === 'square' ? ['3 × 3', '3 + 3'] : kind === 'steps' ? ['1 + 2 + 3', '3 × 3'] : ['4 × 3', '4 + 3']), a: say(3), why: { _: `${list}를 보세요. 식의 답과 직접 센 수가 같아야 해요.` }, exp: `셋째는 ${say(3)}, 넷째는 ${say(4)}이에요.${n > 4 ? ' 이렇게 이어 가요.' : ''}` },
        ],
        exp: `첫째부터 ${range(3, 1).map((k) => (k === 1 && kind === 'steps' ? '1' : say(k))).join(', ')}, 이런 규칙이에요. ${NUMBER[n]}는 ${a}, 모두 ${count(n)}개예요.`,
    };
};
const cornerTap = (n) => rowPic('corner', n + 1, { fresh: true });
const lesson2 = {
    warm: [nextNumber],
    explore: {
        say: '다음 모양을 하나씩 만들어 보세요. 무엇이 새로 생기나요?', q: '모양이 다음으로 갈 때마다 사각형이 몇 개씩 늘어났나요?',
        tap: { label: '다음 모양 만들기', n: 3, pic: cornerTap }, a: 2, unit: '개',
        why: { 1: '위쪽과 오른쪽을 모두 살펴보세요. 새로 생긴 것은 색이 달라요.', 7: '넷째 모양의 전체 개수예요. 새로 생긴 것만 세어요.', _: '색이 다른 사각형만 세어 보세요.' }, exp: '위에 1개, 옆에 1개, 모두 2개씩 늘어났어요.',
    },
    show: [
        { say: '모양이 어떻게 늘어나는지 봐요. 위에 1개, 옆에 1개가 새로 생겨요.', pic: rowPic('corner', 4, { fresh: true }), eq: '2개씩 늘어나요' },
        { say: '개수를 수로 써 보면 규칙이 잘 보여요.', pic: rowPic('corner'), eq: '1, 3, 5, 7' },
        { say: '다섯째는 7개에서 2개가 더 늘어나 9개예요.', pic: rowPic('corner', 5, { fresh: true }), eq: '7 + 2 = 9' },
        { say: '늘어나는 수가 달라지는 모양도 있어요. 이때는 식으로 나타내 봐요.', pic: rowPic('square', 4), eq: '1 × 1, 2 × 2, 3 × 3, 4 × 4' },
        { say: '계단 모양은 세로줄에 놓인 수를 차례로 더해요.', pic: rowPic('steps', 4), eq: '1, 1 + 2, 1 + 2 + 3, 1 + 2 + 3 + 4' },
    ],
    make: [nthCount, whichSum],
    remember: '새로 생긴 부분을 찾고, 개수를 수나 식으로 써 보면 규칙이 보여요.',
};

// --- 3. 계산식의 규칙
const FAMILIES = [
    (r) => { const [a, b, s] = [r.int(1, 4) * 100 + r.int(1, 9) * 10, r.int(1, 4) * 100 + r.int(1, 9), r.pick([10, 100])]; return { op: '+', left: (i) => a + i * s, right: () => b, answer: (i) => a + b + i * s, moves: `더해지는 수가 ${s}씩 커지면 합도 ${s}씩 커져요`, change: s, isUp: true }; },
    (r) => { const [a, b, s] = [r.int(1, 3) * 100 + r.int(1, 9), r.int(6, 9) * 100, r.pick([10, 100])]; return { op: '+', left: (i) => a + i * s, right: (i) => b - i * s, answer: () => a + b, moves: `한 수가 ${s} 커지고 다른 수가 ${s} 작아지면 합은 그대로예요`, change: 0, isUp: true }; },
    (r) => { const [a, b, s] = [r.int(7, 9) * 100 + r.int(1, 9) * 10, r.int(1, 2) * 100, r.pick([10, 100])]; return { op: '-', left: () => a, right: (i) => b + i * s, answer: (i) => a - b - i * s, moves: `빼는 수가 ${s}씩 커지면 차는 ${s}씩 작아져요`, change: s, isUp: false }; },
    (r) => { const b = r.int(11, 25); return { op: '×', left: (i) => (i + 1) * 10, right: () => b, answer: (i) => (i + 1) * 10 * b, moves: `곱하는 두 수 가운데 하나가 10씩 커지면 곱은 ${10 * b}씩 커져요`, change: 10 * b, isUp: true }; },
    (r) => { const [b, q] = [r.pick([11, 12, 15, 20, 25]), r.pick([10, 11, 20])]; return { op: '÷', left: (i) => (i + 1) * q * b, right: () => b, answer: (i) => (i + 1) * q, moves: `나누어지는 수가 ${q * b}씩 커지면 몫은 ${q}씩 커져요`, change: q, isUp: true }; },
];
const write = ({ op, left, right, answer }, i, end = answer(i)) => `${left(i)} ${op} ${right(i)} = ${end}`;
const listPic = (rows) => pic(300, rows.length * 30 + 12, [rect(4, 4, 292, rows.length * 30 + 4, 'white'), ...rows.flatMap((s, i) => [text(48, 21 + i * 30, ['첫째', '둘째', '셋째', '넷째', '다섯째'][i], { size: 14 }), text(180, 21 + i * 30, s, { size: 17, bold: i === 4 })]), line(84, 4, 84, rows.length * 30 + 8, 'thin')]);
const answerNext = (r) => {
    const f = r.pick(FAMILIES)(r);
    const a = f.answer(4);
    return {
        q: '규칙을 찾아 다섯째 계산식의 답을 구하세요.', pic: listPic(range(5).map((i) => (i === 4 ? write(f, 4, '□') : write(f, i)))), a,
        why: { ...(f.change ? { [f.answer(3)]: '넷째 식의 답과 같아요. 식의 수가 바뀌면 답도 바뀌는지 살펴보세요.', [f.isUp ? a - 2 * f.change : a + 2 * f.change]: '답이 바뀌는 방향이 반대예요. 답이 커지는지 작아지는지 다시 보세요.' } : {}), _: '위에서부터 답만 차례로 읽어 보세요. 얼마씩 바뀌고 있나요?' },
        steps: [
            { q: '첫째에서 넷째로 갈수록 답은 어떻게 되나요?', choices: ['커져요', '작아져요', '그대로예요'], a: !f.change ? '그대로예요' : f.isUp ? '커져요' : '작아져요', why: { _: '등호 뒤의 수만 위에서부터 읽어 보세요.' }, exp: f.change ? `점점 ${f.isUp ? '커져요' : '작아져요'}.` : '모두 같아요.' },
            f.change
                ? { q: '답은 얼마씩 바뀌나요?', a: f.change, why: { _: '첫째 답과 둘째 답의 차를 구해 보세요.' }, exp: `${f.change}씩 ${f.isUp ? '커져요' : '작아져요'}. 넷째 답 ${f.answer(3)}에서 한 번 더 바꾸면 ${a}이에요.` }
                : { q: '한 수가 커진 만큼 다른 수는 어떻게 되었나요?', choices: ['똑같이 커졌어요', '똑같이 작아졌어요'], a: '똑같이 작아졌어요', why: { _: '두 번째 수를 위에서부터 읽어 보세요.' }, exp: '커진 만큼 작아져서 답이 그대로예요.' },
        ],
        exp: `${f.moves}. ${write(f, 4)}이에요.`,
    };
};
const pickNext = (r) => {
    const f = r.pick(FAMILIES)(r);
    const a = write(f, 4);
    const skip = write(f, 5);
    const stuck = `${f.left(4)} ${f.op} ${f.right(4)} = ${f.change ? f.answer(3) : f.answer(3) + 100}`;
    const again = write(f, 3);
    return {
        q: '규칙에 따라 다섯째에 올 계산식을 고르세요.', pic: listPic([...range(4).map((i) => write(f, i)), '?']), choices: r.shuffle([a, skip, stuck]), a,
        why: { [skip]: '하나를 건너뛰었어요. 넷째 식 바로 다음을 찾아요.', [stuck]: '왼쪽 식은 맞지만 답이 규칙과 달라요. 답이 어떻게 바뀌는지 보세요.', _: `넷째는 ${again}이에요. 바뀌는 수를 찾아보세요.` },
        steps: [
            { q: '다섯째 식의 첫 번째 수는 얼마일까요?', a: f.left(4), why: { _: '식의 맨 앞에 있는 수를 위에서부터 읽고, 얼마씩 바뀌는지 보세요. 그대로일 수도 있어요.' }, exp: `${f.left(4)}이에요.` },
            { q: '다섯째 식의 두 번째 수는 얼마일까요?', a: f.right(4), why: { _: '계산 기호 뒤의 수를 위에서부터 읽어 보세요. 그대로일 수도 있어요.' }, exp: `그래서 식은 ${f.left(4)} ${f.op} ${f.right(4)}이에요.` },
            { q: '답은 얼마일까요?', eq: `${f.left(4)} ${f.op} ${f.right(4)} = □`, a: f.answer(4), why: { _: '넷째까지의 답이 얼마씩 바뀌었는지 보고 이어 보세요.' }, exp: `${a}이에요.` },
        ],
        exp: `${f.moves}. 그래서 ${a}이에요.`,
    };
};
const SHOWN = { op: '+', left: (i) => 210 + 10 * i, right: () => 105, answer: (i) => 315 + 10 * i };
const EVEN = { op: '+', left: (i) => 210 + 10 * i, right: (i) => 190 - 10 * i, answer: () => 400 };
const TIMES = { op: '×', left: (i) => 10 * (i + 1), right: () => 12, answer: (i) => 120 * (i + 1) };
const lesson3 = {
    warm: [nthCount],
    explore: {
        say: '계산식을 하나씩 펼쳐 보세요. 어떤 수가 바뀌나요?', q: '다섯째 식의 답은 얼마일까요?',
        tap: { label: '다음 식 펼치기', n: 3, pic: (n) => listPic(range(5).map((i) => (i <= n ? write(SHOWN, i) : i === 4 ? '?' : ''))) }, a: 355,
        why: { 345: '넷째 식의 답이에요. 규칙대로 한 번 더 가요.', 365: '한 번 더 갔어요. 넷째 답에서 한 번만 가요.', _: '답이 315, 325, 335로 바뀌고 있어요. 얼마씩 커지나요?' }, exp: '답이 10씩 커지니까 345 다음은 355예요.',
    },
    show: [
        { say: '계산식에서 바뀌는 수와 그대로인 수를 찾아요.', pic: listPic(range(4).map((i) => write(SHOWN, i))), eq: '앞의 수만 10씩 커져요' },
        { say: '더하는 한 수가 10씩 커지면 합도 10씩 커져요.', pic: listPic(range(5).map((i) => write(SHOWN, i))), eq: '250 + 105 = 355' },
        { say: '한 수는 10 커지고 다른 수는 10 작아지면 합은 그대로예요.', pic: listPic(range(4).map((i) => write(EVEN, i))), eq: '합은 언제나 400' },
        { say: '곱셈에서도 찾을 수 있어요. 10씩 커지는 수에 12를 곱하면 곱은 120씩 커져요.', pic: listPic(range(4).map((i) => write(TIMES, i))), eq: '50 × 12 = 600' },
    ],
    make: [answerNext, pickNext],
    remember: '바뀌는 수와 그대로인 수를 찾으면 다음 계산식을 알 수 있어요.',
};

// --- 4. 등호와 크기가 같은 두 양
const scale = (left, right, tilt = 0) => {
    const sign = (s) => (x, y) => [rect(x - 48, y - 32, 96, 30, 'soft'), text(x, y - 16, s, { size: 17, bold: true })];
    return pic(320, 116, balance(0, 110, 320, sign(left), sign(right), tilt));
};
const tiltOf = (a, b) => Math.sign(a - b);
const fillSum = (r) => {
    const [a, b, k] = r.until(() => [r.int(6, 58), r.int(6, 38), r.pick([1, 2, 3, 5, -1, -2, -3])], ([x, y, d]) => x + y < 97 && y + d > 1 && x - d > 1 && x !== y && x - d !== y);
    const [c, answer, total] = [b + k, a - k, a + b];
    return {
        q: '양쪽의 크기가 같아지도록 □에 알맞은 수를 구하세요.', eq: `${a} + ${b} = □ + ${c}`, pic: scale(`${a} + ${b}`, `□ + ${c}`), a: answer,
        why: { [total]: `왼쪽의 합이에요. 그러면 오른쪽은 ${c}만큼 더 커져요. □와 ${c}을 더한 것이 왼쪽과 같아야 해요.`, [total + c]: '모두 더했어요. 등호의 왼쪽과 오른쪽을 따로 생각해 보세요.', [a + k]: `${b}에서 ${c}으로 바뀐 것과 반대로 바뀌어야 양쪽이 같아요.`, [a]: `그러면 오른쪽의 ${c}과 왼쪽의 ${b}이 달라서 양쪽이 같지 않아요.`, _: `왼쪽은 ${a} + ${b}이에요. 오른쪽도 그만큼 되어야 해요.` },
        steps: [
            { q: '왼쪽은 모두 얼마일까요?', eq: `${a} + ${b} = □`, a: total, why: { _: '일의 자리부터 더해 보세요.' }, exp: `오른쪽도 ${total}이 되어야 해요.` },
            { q: `${b}에서 ${c}으로 ${Math.abs(k)}만큼 어떻게 바뀌었나요?`, choices: ['커졌어요', '작아졌어요'], a: k > 0 ? '커졌어요' : '작아졌어요', why: { _: '두 수 가운데 어느 것이 더 큰지 보세요.' }, exp: `그러면 □는 ${a}보다 ${Math.abs(k)}만큼 ${k > 0 ? '작아야' : '커야'} 양쪽이 같아요.` },
            { q: `${a}보다 ${Math.abs(k)}만큼 ${k > 0 ? '작은' : '큰'} 수는 얼마일까요?`, a: answer, why: { _: `${a}에서 ${Math.abs(k)}${k > 0 ? '을 빼' : '을 더해'} 보세요.` }, exp: `${answer} + ${c} = ${total}이에요. 왼쪽과 같아요.` },
        ],
        exp: `${a} + ${b} = ${total}, ${answer} + ${c} = ${total}이에요. 양쪽의 크기가 같아요.`,
    };
};
const pickTrue = (r) => {
    const [a, b, k] = r.until(() => [r.int(14, 58), r.int(12, 38), r.int(1, 5)], ([x, y, d]) => x + y + 2 * d < 100 && Math.abs(x - y) !== d && x !== y);
    const said = (c, d) => `${a} + ${b} = ${c} + ${d}`;
    const right = r.pick([said(a + k, b - k), said(a - k, b + k), said(b, a)]);
    const wrong = r.shuffle([[said(a + k, b + k), '두 수가 모두 커졌어요. 그러면 오른쪽이 더 커져요.'], [said(a - k, b - k), '두 수가 모두 작아졌어요. 그러면 오른쪽이 더 작아져요.'], [`${a} + ${b} = ${a + b} + ${k}`, `등호 바로 뒤만 보지 말고 오른쪽 전체를 보세요. ${k}이 더 있어요.`]]).slice(0, 2);
    const [c, d] = right.split(' = ')[1].split(' + ').map(Number);
    return {
        q: '등호를 바르게 쓴 식을 고르세요.', choices: r.shuffle([right, ...wrong.map(([s]) => s)]), a: right, why: Object.fromEntries(wrong),
        steps: [
            { q: '등호(=)는 무슨 뜻일까요?', choices: r.shuffle(['양쪽의 크기가 같아요', '여기에 답을 써요', '계산이 끝났어요']), a: '양쪽의 크기가 같아요', why: { _: '저울이 어느 쪽으로도 기울지 않은 모습을 떠올려 보세요.' }, exp: '왼쪽 전체와 오른쪽 전체의 크기가 같다는 뜻이에요.' },
            { q: '왼쪽은 얼마일까요?', eq: `${a} + ${b} = □`, a: a + b, why: { _: '일의 자리부터 더해 보세요.' }, exp: `${a + b}이에요. 오른쪽도 ${a + b}인 식을 찾아요.` },
            { q: '이 오른쪽은 얼마일까요?', eq: `${c} + ${d} = □`, a: c + d, why: { _: '일의 자리부터 더해 보세요.' }, exp: `${c + d}이라서 왼쪽과 같아요.` },
        ],
        exp: `${right.split(' = ')[1]}도 ${a + b}이라서 양쪽의 크기가 같아요.`,
    };
};
const fillMinus = (r) => {
    const [a, b, k] = r.until(() => [r.int(31, 88), r.int(8, 40), r.pick([1, 2, 3, 5, 10])], ([x, y, d]) => x - y >= 10 && x + d < 99 && x - y !== y);
    const [c, answer, gap] = [b + k, a + k, a - b];
    return {
        q: '양쪽의 크기가 같아지도록 □에 알맞은 수를 구하세요.', eq: `${a} - ${b} = □ - ${c}`, pic: scale(`${a} - ${b}`, `□ - ${c}`), a: answer,
        why: { [gap]: `왼쪽의 차예요. □에서 ${c}을 뺀 것이 왼쪽과 같아야 해요.`, [a - k]: `빼는 수가 ${k} 커졌어요. 차가 그대로이려면 앞의 수도 같은 쪽으로 바뀌어야 해요.`, [a]: `그러면 오른쪽은 ${k}만큼 더 빼서 작아져요.`, _: `왼쪽은 ${a} - ${b}이에요. 오른쪽도 그만큼 되어야 해요.` },
        steps: [
            { q: '왼쪽은 얼마일까요?', eq: `${a} - ${b} = □`, a: gap, why: { _: '일의 자리부터 빼 보세요.' }, exp: `오른쪽도 ${gap}이 되어야 해요.` },
            { q: `${c}을 빼서 ${gap}이 되는 수는 얼마일까요?`, eq: `${gap} + ${c} = □`, a: answer, why: { _: '거꾸로 더하면 처음 수를 알 수 있어요.' }, exp: `${answer} - ${c} = ${gap}이에요. 왼쪽과 같아요.` },
        ],
        exp: `빼는 수가 ${k} 커졌으니 앞의 수도 ${k} 커져야 해요. ${a} - ${b} = ${gap}, ${answer} - ${c} = ${gap}이에요.`,
    };
};
const lesson4 = {
    warm: [answerNext],
    explore: {
        say: '저울이 어느 쪽으로도 기울지 않게 오른쪽의 수를 바꿔 보세요.', q: '저울이 평평해지게 만드세요.',
        slide: { min: 1, max: 12, step: 1, start: 1, pic: (v) => scale('8 + 4', `${v} + 5`, tiltOf(12, v + 5)), label: (v) => `8 + 4 와 ${v} + 5`, name: '오른쪽의 수' }, a: 7,
        why: (v) => (v === '12' ? '12는 왼쪽의 합이에요. 오른쪽에는 5가 더 있어서 오른쪽이 무거워요.' : Number(v) < 7 ? '왼쪽이 더 무거워요. 오른쪽의 수를 키워 보세요.' : '오른쪽이 더 무거워요. 오른쪽의 수를 줄여 보세요.'), exp: '8 + 4도 12, 7 + 5도 12예요. 양쪽의 크기가 같아요.',
    },
    show: [
        { say: '등호는 답을 쓰라는 뜻이 아니에요. 양쪽의 크기가 같다는 뜻이에요.', pic: scale('8 + 4', '7 + 5'), eq: '8 + 4 = 7 + 5' },
        { say: '양쪽의 크기가 다르면 등호를 쓸 수 없어요.', pic: scale('8 + 4', '12 + 5', -1), eq: '12와 17은 크기가 달라요' },
        { say: '계산하지 않고도 알 수 있어요. 한 수가 1 커지면 다른 수는 1 작아져요.', pic: scale('27 + 15', '28 + 14'), eq: '27 + 15 = 28 + 14' },
        { say: '뺄셈은 달라요. 두 수가 똑같이 커져야 차가 그대로예요.', pic: scale('30 - 12', '31 - 13'), eq: '30 - 12 = 31 - 13' },
        { say: '식을 쭉 이어 쓰면 안 돼요. 등호의 양쪽은 언제나 크기가 같아야 해요.', pic: scale('3 + 4', '7 + 2', -1), eq: '3 + 4 = 7,  7 + 2 = 9' },
    ],
    make: [fillSum, pickTrue, fillMinus],
    remember: '등호(=)는 왼쪽 전체와 오른쪽 전체의 크기가 같다는 뜻이에요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
