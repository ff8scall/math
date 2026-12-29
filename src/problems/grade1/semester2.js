import { can, card, circle, clock, cross, curve, ellipse, LABELS, line, part, path, poly, rect, scene, tenBlocks, tenFrame, text } from '../draw.js';
import { range, sum } from '../numbers.js';
import { bond, firstSums, makeTen } from './semester1.js';

// --- 덧셈과 뺄셈 (2학기)
const COLOUR = ['a', 'b', 'c'];
const threeNumbers = {
    id: 'g1-three-numbers', name: '세 수의 덧셈과 뺄셈', levels: [2, 3, 4],
    generate: (rand, level) => {
        if (level === 2) {
            const isPlus = rand.bool();
            const n = rand.until(() => [rand.int(1, 9), rand.int(1, 5), rand.int(1, 5)], ([a, b, c]) => (isPlus ? a + b + c <= 9 : a - b - c >= 0));
            const answer = isPlus ? sum(n) : n[0] - n[1] - n[2];
            const items = isPlus
                ? range(answer).map((i) => circle(24 + i * 34, 25, 14, COLOUR[i < n[0] ? 0 : i < n[0] + n[1] ? 1 : 2]))
                : [...range(n[0]).map((i) => circle(24 + i * 34, 25, 14, 'a')), ...range(n[1] + n[2]).map((i) => cross(24 + (n[0] - 1 - i) * 34, 25, 16))];
            const e = n.join(isPlus ? ' + ' : ' - ');
            return { q: `${e}은 얼마일까요?`, input: 'number', figure: scene(320, 50, items, { mm: 74 }), given: { e }, solution: String(answer), ans: String(answer), exp: `앞에서부터 차례로 계산하면 ${isPlus ? n[0] + n[1] : n[0] - n[1]} ${isPlus ? '+' : '-'} ${n[2]} = ${answer}이에요.`, hint: '앞의 두 수를 먼저 계산해 보세요.' };
        }
        const a = rand.int(1, 9);
        const c = rand.until(() => rand.int(1, 9), (v) => v !== a && v !== 10 - a);
        const list = rand.shuffle([a, 10 - a, c]);
        const total = 10 + c;
        if (level === 4) {
            const at = rand.int(0, 2);
            return { q: `${list.map((v, i) => (i === at ? '□' : v)).join(' + ')} = ${total}에서 □에 알맞은 수를 쓰세요.`, input: 'number', given: { rest: list.filter((_, i) => i !== at), total }, solution: String(list[at]), ans: String(list[at]), exp: `${list.join(' + ')} = ${total}이에요.`, hint: '아는 두 수를 먼저 더한 다음, 얼마가 더 있어야 하는지 세어 보세요.' };
        }
        const places = list.map((v, i) => (v === c && i === list.indexOf(c) ? null : 55 + i * 105)).filter((x) => x !== null);
        return {
            q: `${list.join(' + ')}은 얼마일까요?`, input: 'number',
            figure: scene(320, 96, list.flatMap((v, i) => range(v).map((k) => circle(27 + i * 105 + (k % 3) * 28, 22 + Math.floor(k / 3) * 26, 11, COLOUR[i]))), { mm: 72, help: [line(places[0], 90, places[1], 90, 'help'), text((places[0] + places[1]) / 2, 82, 10, { size: 14, tone: 'help', bold: true })] }),
            given: { e: list.join(' + ') }, solution: String(total), ans: String(total), exp: `${a}과 ${10 - a}으로 10을 먼저 만들면 10 + ${c} = ${total}이에요.`, hint: '더해서 10이 되는 두 수를 찾아보세요.',
        };
    },
};
const twoFrames = (a, b, options) => scene(480, 108, [...tenFrame(10, 10, a), ...tenFrame(250, 10, 0, { extra: b })], { mm: 78, px: 480, ...options });
const crossTen = {
    id: 'g1-cross-ten', name: '10이 넘는 덧셈', levels: [2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const total = rand.int(11, 17);
            const pairs = range(8, 2).map((x) => [x, total - x]).filter(([, y]) => y >= 2 && y <= 9);
            const base = rand.pick(pairs);
            const right = rand.shuffle(pairs.filter((p) => p !== base)).slice(0, rand.int(2, 3));
            const wrong = rand.shuffle([total - 1, total + 1].flatMap((t) => range(8, 2).map((x) => [x, t - x])).filter(([, y]) => y >= 2 && y <= 9)).slice(0, 5 - right.length);
            const name = ([x, y]) => `${x} + ${y}`;
            const choices = rand.shuffle([...right, ...wrong]);
            const solution = choices.filter((p) => right.includes(p)).map(name);
            return { q: `${name(base)}과 합이 같은 식을 모두 누르세요.`, input: 'pick', choices: choices.map(name), given: { base }, solution, ans: solution.join(', '), exp: `${name(base)} = ${total}이에요. 한 수가 1만큼 커지고 다른 수가 1만큼 작아지면 합은 같아요.`, hint: '먼저 주어진 식을 계산해 보세요.' };
        }
        const [a, b] = rand.until(() => [rand.int(2, 9), rand.int(2, 9)], ([x, y]) => x + y > 10);
        const fill = 10 - a;
        return {
            q: `${a} + ${b}은 얼마일까요?`, input: 'number',
            ...(level === 2 ? { figure: twoFrames(a, b, { after: range(fill).map((i) => circle(32 + ((a + i) % 5) * 44, 32 + Math.floor((a + i) / 5) * 44, 14, 'b')).concat(range(fill).map((i) => cross(272 + ((b - 1 - i) % 5) * 44, 32 + Math.floor((b - 1 - i) / 5) * 44, 17))) }) } : {}),
            given: { a, b }, solution: String(a + b), ans: String(a + b), exp: `${b}을 ${fill}과 ${b - fill}으로 갈라 ${a} + ${fill} = 10, 10 + ${b - fill} = ${a + b}이에요.`, hint: `${a}에 얼마를 더하면 10이 될까요?`,
        };
    },
};
const fromTeen = {
    id: 'g1-from-teen', name: '십몇에서 몇 빼기', levels: [2, 3, 4],
    generate: (rand, level) => {
        const all = range(8, 11).flatMap((a) => range(8, 2).filter((b) => b > a - 10 && a - b >= 2 && a - b <= 9).map((b) => [a, b]));
        if (level === 4) {
            const d = rand.int(3, 9);
            const right = rand.shuffle(all.filter(([a, b]) => a - b === d)).slice(0, rand.int(2, 3));
            const wrong = rand.shuffle(all.filter(([a, b]) => Math.abs(a - b - d) === 1)).slice(0, 5 - right.length);
            const name = ([a, b]) => `${a} - ${b}`;
            const choices = rand.shuffle([...right, ...wrong]);
            const solution = choices.filter((p) => right.includes(p)).map(name);
            return { q: `차가 ${d}인 식을 모두 누르세요.`, input: 'pick', choices: choices.map(name), given: { d }, solution, ans: solution.join(', '), exp: `${solution.map((s) => `${s} = ${d}`).join(', ')}이에요.`, hint: `빼는 수에 ${d}을 더하면 처음 수가 되는지 확인해 보세요.` };
        }
        const [a, b] = rand.pick(all);
        const ones = a - 10;
        const spot = (i) => (i < 10 ? [32 + (i % 5) * 44, 32 + Math.floor(i / 5) * 44] : [272 + ((i - 10) % 5) * 44, 32 + Math.floor((i - 10) / 5) * 44]);
        return {
            q: `${a} - ${b}은 얼마일까요?`, input: 'number', ...(level === 2 ? { figure: twoFrames(10, ones, { after: range(b).map((i) => cross(...spot(a - 1 - i), 17)) }) } : {}),
            given: { a, b }, solution: String(a - b), ans: String(a - b), exp: `${a}에서 ${ones}을 빼면 10, 10에서 ${b - ones}을 더 빼면 ${a - b}이에요.`, hint: `낱개 ${ones}개를 먼저 덜어 내면 몇이 남을까요?`,
        };
    },
};
const twoDigits = {
    id: 'g1-two-digits', name: '두 자리 수의 덧셈과 뺄셈', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const carries = (a, b) => (a % 10) + (b % 10) > 9 || a + b > 99;
        if (level === 4) {
            const [a, b, c, d] = rand.until(() => range(4).map(() => rand.int(11, 78)), (n) => {
                const pairs = n.flatMap((x, i) => n.slice(i + 1).map((y) => x + y));
                return new Set(n).size === 4 && !carries(n[0], n[1]) && pairs.filter((s) => s === pairs[0]).length === 1 && Math.abs(n[2] - n[0]) < 25;
            });
            const choices = rand.shuffle([a, b, c, d]).map(String);
            const solution = choices.filter((v) => [a, b].includes(Number(v)));
            return { q: `더해서 ${a + b}이 되는 두 수를 누르세요.`, input: 'pick', choices, given: { total: a + b }, solution, ans: solution.join(', '), exp: `${solution[0]} + ${solution[1]} = ${a + b}`, hint: '낱개끼리 더한 수가 맞는 두 수부터 찾아보세요.' };
        }
        const isPlus = rand.bool();
        const [a, b] = rand.until(() => (level === 1 ? [rand.int(1, 9) * 10, rand.int(1, 9) * 10] : level === 2 ? [rand.int(11, 98), rand.int(1, 9)] : [rand.int(21, 98), rand.int(11, 87)]), ([x, y]) => (isPlus ? !carries(x, y) : x > y && x % 10 >= y % 10) && (level === 1 || x % 10 > 0));
        const answer = isPlus ? a + b : a - b;
        const digits = (n) => [Math.floor(n / 10), n % 10];
        const one = tenBlocks(6, 92, digits(a), 7.6);
        const two = isPlus ? tenBlocks(172, 92, digits(b), 7.6) : { items: [] };
        const [ta, oa] = digits(a);
        const [tb, ob] = digits(b);
        const removed = isPlus ? [] : [...range(tb).map((i) => line(6 + (ta - 1 - i) * 11.4 - 2, 92, 6 + (ta - 1 - i) * 11.4 + 10, 16, 'help')), ...range(ob).map((i) => { const [x, y] = one.ones[oa - 1 - i]; return cross(x + 4.5, y + 4.5, 7); })];
        const picture = [...one.items, ...two.items];
        return {
            q: `${a} ${isPlus ? '+' : '-'} ${b}은 얼마일까요?`, input: 'number',
            figure: level < 3 ? scene(330, 100, picture, { mm: 74, ...(isPlus ? {} : { after: removed }) }) : scene(330, 100, [], { mm: 74, help: picture }),
            given: { a, b, isPlus }, solution: String(answer), ans: String(answer), exp: level === 1 ? `10개씩 묶음이 ${a / 10} ${isPlus ? '+' : '-'} ${b / 10} = ${answer / 10}개이므로 ${answer}이에요.` : `묶음은 묶음끼리, 낱개는 낱개끼리 계산하면 ${answer}이에요.`, hint: '10개씩 묶음과 낱개를 따로 세어 보세요.',
        };
    },
};

// --- 50까지의 수, 100까지의 수
const makeBundles = (id, low, high) => ({
    id, name: '10개씩 묶어 세기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const ones = rand.int(11, 18);
            const tens = rand.int(Math.max(1, Math.floor(low / 10) - 1), Math.floor((high - ones) / 10));
            const n = tens * 10 + ones;
            const start = 14 + tens * 15.2 + 8;
            return {
                q: `10개씩 묶음 ${tens}개와 낱개 ${ones}개는 모두 몇 개일까요?`, input: 'number', unit: '개',
                figure: scene(320, 112, tenBlocks(14, 100, [tens, ones], 8).items, { mm: 70, help: [rect(start - 6, 16, 29, 88, 'none', 'help')] }),
                given: { tens, ones }, solution: String(n), ans: `${n}개`, exp: `낱개 ${ones}개는 묶음 1개와 낱개 ${ones - 10}개이므로 모두 ${n}개예요.`, hint: '낱개 10개를 모으면 묶음이 하나 더 생겨요.',
            };
        }
        if (level === 3) {
            const n = rand.int(Math.min(low, 21), 40);
            const count = low > 50 ? rand.int(41, 60) : n;
            return {
                q: '모두 몇 개일까요? 10개씩 묶어 세어 보세요.', input: 'number', unit: '개',
                figure: scene(320, Math.ceil(count / 10) * 28 + 14, range(count).map((i) => circle(24 + (i % 10) * 28 + (i % 10 >= 5 ? 14 : 0), 20 + Math.floor(i / 10) * 28, 9, 'a')), { mm: 70, help: range(Math.floor(count / 10)).map((i) => rect(10, 8 + i * 28, 296, 25, 'none', 'help')) }),
                given: { count }, solution: String(count), ans: `${count}개`, exp: `10개씩 묶음 ${Math.floor(count / 10)}개와 낱개 ${count % 10}개이므로 ${count}개예요.`, hint: '한 줄에 10개씩 있어요.',
            };
        }
        const n = level === 1 && low <= 11 ? rand.int(11, 19) : rand.int(1, 5) === 1 ? rand.int(Math.ceil(low / 10), high / 10) * 10 : rand.int(low, high);
        return {
            q: '모두 몇 개일까요?', input: 'number', unit: '개', figure: scene(320, 100, tenBlocks(14, 92, n === 100 ? [10, 0] : [Math.floor(n / 10), n % 10], 8).items, { mm: 70 }),
            given: { n }, solution: String(n), ans: `${n}개`, exp: `10개씩 묶음 ${Math.floor(n / 10)}개와 낱개 ${n % 10}개는 ${n}이에요.`, hint: '긴 막대 하나가 10개예요. 10, 20, 30으로 세어 보세요.',
        };
    },
});
const teenSplit = {
    id: 'g1-teen-split', name: '십몇 모으기와 가르기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const total = rand.int(11, 18);
        if (level === 3) {
            const right = rand.shuffle(range(8, 2).filter((a) => total - a >= 2 && total - a <= 9)).slice(0, 2).map((a) => [a, total - a]);
            const wrong = rand.shuffle([total - 1, total + 1].flatMap((t) => range(8, 2).map((a) => [a, t - a])).filter(([, b]) => b >= 2 && b <= 9)).slice(0, 5 - right.length);
            const name = ([a, b]) => `${a}, ${b}`;
            const pairs = rand.shuffle([...right, ...wrong]);
            const choices = pairs.map(([a, b]) => `${a}과 ${b}`.replace(/([2459])과/, '$1와'));
            const solution = choices.filter((_, i) => right.includes(pairs[i]));
            return { q: `${total}을 바르게 가른 것을 모두 누르세요.`, input: 'pick', choices, given: { total, pairs: pairs.map(name) }, solution, ans: solution.join(' / '), exp: `두 수를 모아 ${total}이 되는지 확인해요.`, hint: '앞의 수 다음부터 이어서 세어 보세요.' };
        }
        const a = rand.until(() => rand.int(2, 9), (v) => total - v >= 2 && total - v <= 9);
        const b = total - a;
        const answer = level === 1 ? total : b;
        return {
            q: `${level === 1 ? '모으기' : '가르기'}를 했어요. ?에 알맞은 수를 쓰세요.`, input: 'number',
            figure: scene(420, 150, [...bond(100, 34, level === 1 ? '?' : total, [a, level === 1 ? b : '?']), ...range(total).map((i) => circle(222 + (i % 5) * 40, 24 + Math.floor(i / 5) * 34, 13, level === 1 && i >= a ? 'b' : 'a'))], { mm: 74, px: 440, ...(level === 2 ? { after: range(a).map((i) => cross(222 + (i % 5) * 40, 24 + Math.floor(i / 5) * 34, 15)) } : {}) }),
            given: { a, b, total }, solution: String(answer), ans: String(answer), exp: `${a}과 ${b}을 모으면 ${total}이에요.`, hint: level === 1 ? `${a} 다음부터 이어서 세어 보세요.` : `${a} 다음부터 ${total}까지 세어 보세요.`,
        };
    },
};
const makeChart = (id, low, high) => ({
    id, name: '수 배열표의 빈칸', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const at = (n) => [Math.floor((n - 1) / 10), (n - 1) % 10];
        if (level === 1) {
            const answer = rand.int(1, 6) === 1 ? high : rand.int(low + 2, high);
            const from = Math.max(low, Math.min(answer - rand.int(1, 3), high - 4));
            return { q: '순서에 맞게 ?에 알맞은 수를 쓰세요.', input: 'number', figure: scene(300, 60, range(5).flatMap((i) => [rect(10 + i * 56, 8, 56, 44, from + i === answer ? 'mark' : 'white'), text(38 + i * 56, 31, from + i === answer ? '?' : from + i, { size: 19 })]), { mm: 66 }), given: { from, at: answer - from }, solution: String(answer), ans: String(answer), exp: `${answer - 1}보다 1만큼 더 큰 수는 ${answer}이에요.`, hint: '왼쪽 수보다 1만큼 더 큰 수예요.' };
        }
        if (level === 2) {
            const step = rand.pick([1, -1, 10, -10]);
            const n = rand.until(() => rand.int(low, high), (v) => v + step >= low && v + step <= high);
            return { q: `${n}보다 ${Math.abs(step)}만큼 더 ${step > 0 ? '큰' : '작은'} 수는 무엇일까요?`, input: 'number', given: { n, step }, solution: String(n + step), ans: String(n + step), exp: `${Math.abs(step) === 10 ? '10개씩 묶음' : '낱개'}이 하나 ${step > 0 ? '늘어나' : '줄어들어'} ${n + step}이에요.`.replace('낱개이', '낱개가'), hint: `${Math.abs(step) === 10 ? '10개씩 묶음의 수' : '낱개의 수'}가 어떻게 달라지는지 생각해 보세요.` };
        }
        const [known, answer] = rand.until(() => {
            const n = rand.int(low, high);
            const [dr, dc] = level === 3 ? rand.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]) : rand.pick([[1, 1], [1, -1], [-1, 1], [-1, -1], [2, 0], [2, -1], [-2, 1]]);
            const [r, c] = at(n);
            return [n, r + dr < 0 || c + dc < 0 || c + dc > 9 ? 0 : (r + dr) * 10 + c + dc + 1];
        }, ([, v]) => v >= low && v <= high);
        const [r1, c1] = at(known);
        const [r2, c2] = at(answer);
        const top = Math.min(Math.min(r1, r2), Math.max(0, high / 10 - 3));
        const left = Math.min(Math.min(c1, c2), 7);
        const squares = range(9).map((i) => [top + Math.floor(i / 3), left + (i % 3)]);
        const show = (v) => v === known || (level === 3 && Math.abs(v - known) <= 1 && v !== answer);
        return {
            q: '수 배열표의 한 부분이에요. ?에 알맞은 수를 쓰세요.', input: 'number',
            figure: scene(170, 170, squares.flatMap(([r, c]) => { const v = r * 10 + c + 1; const [x, y] = [10 + (c - left) * 50, 10 + (r - top) * 50]; return [rect(x, y, 50, 50, v === answer ? 'mark' : 'white'), ...(v === answer ? [text(x + 25, y + 26, '?', { size: 20, bold: true })] : show(v) ? [text(x + 25, y + 26, v, { size: 19 })] : [])]; }), { mm: 40, px: 230 }),
            given: { known, dr: r2 - r1, dc: c2 - c1 }, solution: String(answer), ans: String(answer), exp: '오른쪽으로 한 칸 가면 1만큼, 아래로 한 칸 가면 10만큼 커져요.', hint: '바로 아래 칸은 10만큼 더 큰 수예요.',
        };
    },
});
const makeCompare = (id, low, high) => ({
    id, name: '크기 비교와 수 카드', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const top = Math.min(high, 99);
        const tricky = () => rand.until(() => [rand.int(low, top), rand.int(low, top)], ([a, b]) => a !== b && (a > b) !== (a % 10 > b % 10) && a % 10 !== b % 10);
        const near = () => rand.until(() => { const a = rand.int(low, top); return [a, Math.floor(a / 10) * 10 + rand.int(0, 9)]; }, ([a, b]) => a !== b && b >= low && b <= top);
        if (level === 1) {
            const [a, b] = rand.bool() ? tricky() : near();
            const answer = a > b ? '>' : '<';
            const digits = (n) => [Math.floor(n / 10), n % 10];
            return { q: `${a} ○ ${b}에서 ○에 알맞은 것을 고르세요.`, input: 'choice', choices: ['>', '<'], figure: scene(330, 90, [], { mm: 74, help: [...tenBlocks(6, 84, digits(a), 7).items, ...tenBlocks(175, 84, digits(b), 7).items] }), given: { a, b }, solution: answer, ans: answer, exp: `10개씩 묶음의 수를 먼저 보고, 같으면 낱개의 수를 봐요. ${Math.max(a, b)}이 더 커요.`, hint: '10개씩 묶음의 수부터 견주어 보세요.' };
        }
        if (level === 2) {
            const list = rand.until(() => { const [a, b] = tricky(); return [a, b, rand.int(low, top)]; }, (n) => new Set(n).size === 3);
            const isUp = rand.bool();
            const solution = [...list].sort((a, b) => (isUp ? a - b : b - a)).map(String);
            return { q: `${isUp ? '작은' : '큰'} 수부터 차례대로 누르세요.`, input: 'order', choices: list.map(String), given: { isUp }, solution, ans: solution.join(', '), exp: '10개씩 묶음의 수가 클수록 큰 수예요. 묶음의 수가 같으면 낱개를 봐요.', hint: '10개씩 묶음의 수부터 견주어 보세요.' };
        }
        if (level === 3) {
            const from = rand.int(low, top - 6);
            const to = from + rand.int(3, 5);
            const inside = range(to - from - 1, from + 1);
            const choices = [...new Set([from - 1, from, ...inside, to, to + 1])].filter((v) => v > 0 && v <= 100).map(String);
            return { q: `${from}보다 크고 ${to}보다 작은 수를 모두 누르세요.`, input: 'pick', choices, given: { from, to }, solution: inside.map(String), ans: inside.join(', '), exp: `${from}과 ${to}은 들어가지 않아요.`, hint: `${from} 다음 수부터 세어 보세요.` };
        }
        const max = high === 50 ? 4 : 9;
        const cards = rand.shuffle(range(max, 1)).slice(0, 3);
        const numbers = cards.flatMap((a) => cards.filter((b) => b !== a).map((b) => a * 10 + b)).sort((a, b) => b - a);
        const [word, answer] = rand.pick([['가장 큰', numbers[0]], ['가장 작은', numbers.at(-1)], ['둘째로 큰', numbers[1]]]);
        return {
            q: `카드 두 장으로 두 자리 수를 만들어요. ${word} 수는 무엇일까요?`, input: 'number',
            figure: scene(220, 80, cards.flatMap((v, i) => [rect(20 + i * 64, 8, 50, 64, 'white', 'bold'), text(45 + i * 64, 41, v, { size: 26, bold: true })]), { mm: 46, px: 260 }),
            given: { cards, word }, solution: String(answer), ans: String(answer), exp: `만들 수 있는 수는 큰 것부터 ${numbers.join(', ')}이에요.`, hint: '10개씩 묶음의 자리에 어떤 카드를 놓을지 먼저 정해 보세요.',
        };
    },
});
const evenOdd = {
    id: 'g1-even-odd', name: '짝수와 홀수', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const word = rand.pick(['짝수', '홀수']);
        const isRight = (n) => (n % 2 === 0) === (word === '짝수');
        if (level === 1) {
            const n = rand.int(3, 16);
            const at = (i) => [30 + Math.floor(i / 2) * 34, 22 + (i % 2) * 32];
            const answer = n % 2 ? '홀수' : '짝수';
            return { q: `동그라미가 ${n}개예요. ${n}은 짝수일까요, 홀수일까요?`, input: 'choice', choices: ['짝수', '홀수'], figure: scene(310, 76, range(n).map((i) => circle(...at(i), 12, 'a')), { mm: 66, after: range(Math.floor(n / 2)).map((i) => rect(14 + i * 34, 6, 32, 64, 'none', 'help')) }), given: { n }, solution: answer, ans: answer, exp: n % 2 ? '둘씩 짝을 지으면 하나가 남으므로 홀수예요.' : '둘씩 짝을 지으면 남는 것이 없으므로 짝수예요.', hint: '둘씩 짝을 지으면 하나가 남나요?' };
        }
        if (level === 2) {
            const choices = rand.until(() => rand.shuffle(range(20, 1)).slice(0, 6), (n) => { const c = n.filter(isRight).length; return c >= 2 && c <= 4; });
            const solution = choices.filter(isRight).map(String);
            return { q: `${word}를 모두 누르세요.`, input: 'pick', choices: choices.map(String), given: { word }, solution, ans: solution.join(', '), exp: '낱개의 수가 0, 2, 4, 6, 8이면 짝수, 1, 3, 5, 7, 9이면 홀수예요.', hint: '낱개의 수만 보고도 알 수 있어요.' };
        }
        const from = rand.int(1, 12);
        const to = from + rand.int(5, 8);
        const right = range(to - from - 1, from + 1).filter(isRight);
        if (level === 3) return { q: `${from}보다 크고 ${to}보다 작은 ${word}를 모두 누르세요.`, input: 'pick', choices: range(to - from + 1, from).map(String), given: { from, to, word }, solution: right.map(String), ans: right.join(', '), exp: `${from}과 ${to}은 들어가지 않아요.`, hint: `${from} 다음 수부터 하나씩 살펴보세요.` };
        const isLast = rand.bool();
        const answer = isLast ? right.at(-1) : right[0];
        return { q: `${from}보다 크고 ${to}보다 작은 ${word} 가운데 가장 ${isLast ? '큰' : '작은'} 수는 무엇일까요?`, input: 'number', given: { from, to, word, isLast }, solution: String(answer), ans: String(answer), exp: `조건에 맞는 ${word}는 ${right.join(', ')}이에요.`, hint: `먼저 두 수 사이의 ${word}를 모두 찾아보세요.` };
    },
};

// --- 네모, 세모, 동그라미
const FLAT = ['네모', '세모', '동그라미'];
const turn = (points, deg) => { const a = deg * Math.PI / 180; return points.map(([x, y]) => [50 + (x - 50) * Math.cos(a) - (y - 50) * Math.sin(a), 50 + (x - 50) * Math.sin(a) + (y - 50) * Math.cos(a)]); };
const FLAT_SHAPES = [
    [[[20, 20], [80, 20], [80, 80], [20, 80]], [[12, 32], [88, 32], [88, 68], [12, 68]], [[34, 14], [66, 14], [66, 86], [34, 86]]],
    [[[50, 14], [86, 78], [14, 78]], [[24, 14], [84, 80], [24, 80]], [[50, 10], [70, 86], [30, 86]]],
    [40, 30, 22],
];
const FAKES = [
    () => curve('M50,14 Q50,55 86,80 Q50,68 14,80 Q50,55 50,14 Z', 'white'),
    () => path([[34, 36], [50, 14], [86, 80], [14, 80], [26, 56]]),
    () => curve('M15,65 A35,35 0 0 1 85,65 Z', 'white'),
    () => poly([[50, 12], [88, 40], [74, 84], [26, 84], [12, 40]], 'white'),
    () => ellipse(50, 50, 42, 24, 'white'),
    () => path([[80, 40], [80, 20], [20, 20], [20, 80], [80, 80], [80, 62]]),
];
const findFlat = {
    id: 'g1-find-flat', name: '같은 모양 모두 찾기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const target = rand.int(0, 2);
        const draw = (kind) => {
            const base = rand.pick(level === 1 && kind !== 2 ? [FLAT_SHAPES[kind][0]] : FLAT_SHAPES[kind]);
            return kind === 2 ? circle(50, 50, base, 'white') : poly(level === 1 ? base : turn(base, rand.pick([0, 20, 45, 90, 180, 335])), 'white');
        };
        const count = rand.int(2, 3);
        const wrong = level === 3 ? rand.shuffle(FAKES).slice(0, 3).map((make) => make()) : [0, 1, 2].filter((k) => k !== target).flatMap((k) => [draw(k), ...(level === 2 ? [draw(k)] : [])]);
        const items = rand.shuffle([...range(count).map(() => [true, draw(target)]), ...wrong.map((item) => [false, item])]).slice(0, 9);
        const solution = items.flatMap(([isRight], i) => (isRight ? [LABELS[i]] : []));
        return { q: `${FLAT[target]}를 모두 누르세요.`, input: 'pick', choices: items.map(([, item], i) => card(LABELS[i], 100, 100, [item])), given: { target }, solution, ans: solution.join(', '), exp: ['곧은 선 4개로 둘러싸이고 뾰족한 곳이 4군데면 네모예요. 돌려도 네모예요.', '곧은 선 3개로 둘러싸이고 뾰족한 곳이 3군데면 세모예요. 거꾸로 있어도 세모예요.', '어느 쪽에서 보아도 똑같이 둥글면 동그라미예요.'][target], hint: '선이 곧은지, 끊어진 곳은 없는지, 뾰족한 곳이 몇 군데인지 보세요.' };
    },
};
// A box, a can and a triangular block with one side coloured
const PRINTS = [
    ['상자', '네모', () => [rect(20, 50, 90, 60, 'mark'), poly([[20, 50], [45, 28], [135, 28], [110, 50]], 'white'), poly([[110, 110], [135, 88], [135, 28], [110, 50]], 'white')]],
    ['상자', '네모', () => [rect(20, 50, 90, 60, 'white'), poly([[20, 50], [45, 28], [135, 28], [110, 50]], 'white'), poly([[110, 110], [135, 88], [135, 28], [110, 50]], 'mark')]],
    ['둥근기둥', '동그라미', () => [...can(40, 20, 80, 96), ellipse(80, 32.8, 40, 12.8, 'mark')]],
    ['세모 기둥', '세모', () => [poly([[30, 110], [66, 40], [102, 110]], 'mark'), poly([[66, 40], [112, 24], [148, 94], [102, 110]], 'white')]],
    ['세모 기둥', '네모', () => [poly([[30, 110], [66, 40], [102, 110]], 'white'), poly([[66, 40], [112, 24], [148, 94], [102, 110]], 'mark')]],
];
const printShape = {
    id: 'g1-print-shape', name: '대고 그리면 나오는 모양', levels: [1, 2, 3],
    generate: (rand, level) => {
        if (level === 3) {
            const name = rand.pick(['상자', '둥근기둥', '세모 기둥']);
            const answers = FLAT.filter((shape) => PRINTS.some(([n, s]) => n === name && s === shape));
            const order = rand.shuffle(FLAT);
            const picture = { 상자: PRINTS[0], 둥근기둥: PRINTS[2], '세모 기둥': PRINTS[3] }[name][2]().map((item) => (item.fill === 'mark' ? { ...item, fill: 'white' } : item));
            const solution = order.filter((shape) => answers.includes(shape));
            return { q: `${name}을 여러 쪽으로 대고 그렸어요. 나올 수 있는 모양을 모두 누르세요.`.replace('상자을', '상자를'), input: 'pick', choices: order, figure: scene(170, 130, picture, { mm: 38, px: 220 }), given: { name }, solution, ans: solution.join(', '), exp: { 상자: '상자는 어느 쪽을 대고 그려도 네모예요.', 둥근기둥: '둥근기둥의 평평한 부분은 동그라미예요. 둥근 부분은 대고 그릴 수 없어요.', '세모 기둥': '세모 기둥은 앞과 뒤가 세모이고 옆은 네모예요.' }[name], hint: '평평한 부분을 하나씩 떠올려 보세요.' };
        }
        const [name, answer, draw] = rand.pick(level === 1 ? PRINTS.slice(0, 3) : PRINTS);
        const choices = rand.shuffle(FLAT);
        return { q: level === 1 ? `${name}의 색칠한 부분은 어떤 모양일까요?` : `${name}의 색칠한 부분을 종이에 대고 그리면 어떤 모양이 나올까요?`, input: 'choice', choices, figure: scene(170, 130, draw(), { mm: 38, px: 220 }), given: { name, side: PRINTS.findIndex((p) => p[2] === draw) }, solution: answer, ans: answer, exp: `색칠한 부분의 가장자리를 따라 그리면 ${answer}예요.`, hint: '색칠한 부분의 가장자리를 손가락으로 따라가 보세요.' };
    },
};
const DRAWINGS = [
    // [kind, x, y, w, h]: a house, a bus and a fish
    [[1, 50, 10, 140, 60], [0, 60, 70, 120, 100], [0, 75, 85, 30, 30], [0, 132, 85, 30, 30], [2, 110, 128, 26, 26], [2, 195, 20, 34, 34], [1, 4, 110, 44, 60], [1, 192, 110, 44, 60], [2, 14, 20, 24, 24]],
    [[0, 20, 50, 200, 80], [0, 32, 64, 36, 30], [0, 80, 64, 36, 30], [0, 128, 64, 36, 30], [2, 45, 118, 42, 42], [2, 150, 118, 42, 42], [1, 176, 62, 36, 34], [2, 190, 6, 34, 34], [1, 24, 14, 40, 32], [1, 76, 14, 40, 32]],
    [[2, 60, 40, 110, 110], [1, 168, 60, 60, 70], [2, 82, 70, 16, 16], [1, 98, 8, 40, 32], [1, 98, 150, 40, 26], [2, 26, 36, 18, 18], [2, 14, 70, 24, 24], [0, 112, 82, 24, 24], [0, 12, 140, 40, 30]],
];
const drawFlat = ([kind, x, y, w, h], fill = ['a', 'b', 'c']) => (kind === 0 ? rect(x, y, w, h, fill[0]) : kind === 1 ? poly([[x + w / 2, y], [x + w, y + h], [x, y + h]], fill[1]) : circle(x + w / 2, y + h / 2, w / 2, fill[2]));
const countFlat = {
    id: 'g1-count-flat', name: '꾸민 그림에서 모양 세기', levels: [2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const kind = rand.pick(['네모', '세모', '줄 세모']);
            const n = kind === '세모' ? 4 : rand.int(2, 4);
            const items = kind === '네모' ? range(n).map((i) => rect(14 + i * 48, 50, 48, 48, 'white')) : kind === '세모'
                ? [poly([[110, 10], [200, 150], [20, 150]], 'white'), poly([[65, 80], [155, 80], [110, 150]], 'white')]
                : [poly([[110, 12], [205, 150], [15, 150]], 'white'), ...range(n - 1, 1).map((i) => line(110, 12, 15 + (190 * i) / n, 150))];
            const answer = kind === '세모' ? 5 : sum(range(n, 1));
            const name = kind === '네모' ? '네모' : '세모';
            return { q: `크고 작은 ${name}는 모두 몇 개일까요?`, input: 'number', unit: '개', figure: scene(220, 162, items, { mm: 44, px: 270 }), given: { kind, n }, solution: String(answer), ans: `${answer}개`, exp: `작은 ${name} ${n}개와, 작은 것이 붙어서 된 큰 ${name} ${answer - n}개가 있어요.`, hint: '작은 것끼리 붙어서 된 큰 모양도 찾아보세요.' };
        }
        const all = rand.pick(DRAWINGS);
        const count = (list) => [0, 1, 2].map((k) => list.filter(([kind]) => kind === k).length);
        const list = rand.until(() => all.filter((_, i) => i < 2 || rand.int(1, 4) > 1), (v) => { const c = count(v); const s = [...c].sort((a, b) => b - a); return c.every((n) => n > 0) && (level === 2 || s[0] > s[1]); });
        const counts = count(list);
        const figure = scene(240, 182, list.map((shape) => drawFlat(shape)), { mm: 50, px: 320 });
        const words = `네모 ${counts[0]}개, 세모 ${counts[1]}개, 동그라미 ${counts[2]}개`;
        if (level === 2) {
            const target = rand.int(0, 2);
            return { q: `그림에서 ${FLAT[target]}는 몇 개일까요?`, input: 'number', unit: '개', figure, given: { target }, solution: String(counts[target]), ans: `${counts[target]}개`, exp: `${words}가 있어요.`, hint: '큰 모양 안에 있는 작은 모양도 빠뜨리지 마세요.' };
        }
        const best = FLAT[counts.indexOf(Math.max(...counts))];
        return { q: '그림에 가장 많이 있는 모양은 무엇일까요?', input: 'choice', choices: FLAT, figure, given: {}, solution: best, ans: best, exp: `${words}가 있어요.`, hint: '모양마다 하나씩 표시하며 세어 보세요.' };
    },
};

// --- 시계 보기
const timeText = (h, m) => (m ? `${h}시 30분` : `${h}시`);
const nextHour = (h, k = 1) => ((h - 1 + k + 12) % 12) + 1;
const readClock = {
    id: 'g1-read-clock', name: '시계 읽기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const h = rand.int(1, 12);
        const m = level === 1 ? 0 : 30;
        const figure = scene(200, 200, clock(100, 100, 92, h, m), { mm: 42, px: 250 });
        const exp = m ? `짧은바늘이 ${h}과 ${nextHour(h)} 사이에 있고 긴바늘이 6을 가리키므로 ${h}시 30분이에요.` : `긴바늘이 12를 가리키고 짧은바늘이 ${h}을 가리키므로 ${h}시예요.`;
        const hint = m ? '짧은바늘이 어느 수를 막 지났는지 보세요.' : '짧은바늘이 가리키는 수를 읽어 보세요.';
        const base = { figure, given: { h, m }, exp, hint, ans: timeText(h, m) };
        if (level === 3) return { ...base, q: '몇 시 30분일까요?', input: 'number', unit: '시 30분', solution: String(h) };
        const wrong = m ? [timeText(nextHour(h), 30), timeText(6, 0), timeText(h, 0)] : [timeText(12, 0), timeText(nextHour(h), 0), timeText(h, 30)];
        const choices = rand.shuffle([...new Set([timeText(h, m), ...wrong])]);
        return { ...base, q: '시계가 나타내는 시각은 몇 시일까요?', input: 'choice', choices, solution: timeText(h, m) };
    },
};
const chooseClock = {
    id: 'g1-choose-clock', name: '시각에 맞는 시계 고르기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const h = rand.until(() => rand.int(1, 12), (v) => v !== 6 && v !== 12);
        const m = level === 1 ? 0 : 30;
        // [place of the short hand in hours, minutes of the long hand]
        const right = [h + m / 60, m];
        const wrong = level === 1 ? [[nextHour(h), 0], [12, h * 5], [nextHour(h, -1), 0]] : level === 2 ? [[nextHour(h) + 0.5, 30], [h, 0], [nextHour(h, -1) + 0.5, 30]] : [[h, 30], [nextHour(h) + 0.5, 30], [6, h * 5]];
        const all = rand.shuffle([right, ...wrong]);
        const draw = ([hand, minute]) => clock(60, 60, 55, hand - minute / 60, minute);
        const label = LABELS[all.indexOf(right)];
        return { q: `${timeText(h, m)}${m ? '을' : '를'} 나타낸 시계를 고르세요.`, input: 'choice', choices: all.map((v, i) => card(LABELS[i], 120, 120, draw(v))), given: { h, m, all }, solution: label, ans: label, exp: m ? `긴바늘은 6을, 짧은바늘은 ${h}과 ${nextHour(h)}의 가운데를 가리켜요.` : `긴바늘은 12를, 짧은바늘은 ${h}을 똑바로 가리켜요.`, hint: m ? '30분이면 짧은바늘은 두 수의 가운데에 있어요.' : '몇 시일 때 긴바늘은 어디를 가리킬까요?' };
    },
};
const timeOrder = {
    id: 'g1-time-order', name: '시각의 순서', levels: [3, 4],
    generate: (rand, level) => {
        if (level === 3) {
            const times = rand.shuffle(range(9, 14)).slice(0, 3); // half hours from midnight: 7:00 to 11:00
            const names = ['가', '나', '다'];
            const solution = [...names].sort((a, b) => times[names.indexOf(a)] - times[names.indexOf(b)]);
            return { q: '모두 오전이에요. 빠른 시각부터 차례대로 누르세요.', input: 'order', choices: names, figure: scene(390, 146, times.flatMap((t, i) => [...clock(65 + i * 130, 62, 56, Math.floor(t / 2), (t % 2) * 30), text(65 + i * 130, 134, names[i], { bold: true })]), { mm: 78, px: 460 }), given: { times }, solution, ans: solution.join(', '), exp: solution.map((n) => { const t = times[names.indexOf(n)]; return timeText(Math.floor(t / 2), t % 2); }).join(', ') + '의 순서예요.', hint: '먼저 시계마다 몇 시인지 읽어 보세요.' };
        }
        const h = rand.int(1, 9);
        const isHalf = rand.bool();
        const right = isHalf ? [timeText(h, 30), timeText(h + 1, 30)] : [timeText(h + 1, 0), timeText(h + 2, 0)];
        const to = isHalf ? h + 2 : h + 3;
        const choices = isHalf ? [timeText(h, 0), timeText(h, 30), timeText(h + 1, 0), timeText(h + 1, 30), timeText(h + 2, 30)] : [timeText(h, 30), timeText(h + 1, 0), timeText(h + 1, 30), timeText(h + 2, 0), timeText(h + 2, 30)];
        return { q: `${h}시와 ${to}시 사이에 긴바늘이 ${isHalf ? 6 : 12}을 가리키는 시각을 모두 누르세요.`, input: 'pick', choices, given: { h, to, isHalf }, solution: right, ans: right.join(', '), exp: `긴바늘이 ${isHalf ? '6을 가리키면 몇 시 30분' : '12를 가리키면 몇 시'}이에요.`.replace('몇 시이에요', '몇 시예요'), hint: `긴바늘이 ${isHalf ? 6 : 12}을 가리키면 몇 분인지 먼저 떠올려 보세요.` };
    },
};

// --- 규칙 찾기
const FIGURES = [
    (x, y, r) => circle(x, y, r, 'a'), (x, y, r) => poly([[x, y - r], [x + r, y + r * 0.8], [x - r, y + r * 0.8]], 'b'),
    (x, y, r) => rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8, 'c'), (x, y, r) => poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], 'dark'),
    (x, y, r) => circle(x, y, r * 0.55, 'white'), (x, y, r) => rect(x - r * 0.5, y - r * 0.5, r, r, 'white'),
];
const MOTIFS = { 1: ['AB'], 2: ['AAB', 'ABB', 'ABC'], 3: ['AAB', 'ABB', 'ABC', 'AABB'], 4: ['AB', 'AAB', 'ABB'] };
const nextShape = {
    id: 'g1-next-shape', name: '빈칸에 알맞은 모양', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const motif = rand.pick(MOTIFS[level]);
        const kinds = rand.shuffle(level === 3 ? range(6) : range(4)).slice(0, 3);
        const length = motif.length * 2 + rand.int(1, motif.length);
        const sequence = range(length).map((i) => kinds['ABC'.indexOf(motif[i % motif.length])]);
        // With the gap in the middle, one whole group still stands before or after it
        const gap = level === 1 || level === 4 ? length - 1 : rand.int(motif.length, length - 1);
        if (level === 4) {
            const [name, legs] = [['강아지', '병아리'], [4, 2]];
            const numbers = sequence.map((k) => legs[k === kinds[0] ? 0 : 1]);
            return {
                q: `강아지는 다리가 4개, 병아리는 2개예요. 규칙을 다리의 수로 나타낼 때 ?에 알맞은 수를 쓰세요.`, input: 'number',
                figure: scene(length * 50 + 20, 96, numbers.flatMap((v, i) => [rect(12 + i * 50, 8, 46, 36, v === 4 ? 'a' : 'b'), text(35 + i * 50, 27, name[v === 4 ? 0 : 1], { size: 13 }), rect(12 + i * 50, 50, 46, 36, i === gap ? 'mark' : 'white'), text(35 + i * 50, 69, i === gap ? '?' : v, { size: 18, bold: true })]), { mm: 76, px: 480 }),
                given: { seen: numbers.slice(0, gap) }, solution: String(numbers[gap]), ans: String(numbers[gap]), exp: `${numbers.slice(0, motif.length).join(', ')}가 되풀이돼요.`, hint: '위의 동물이 무엇인지 보고 다리의 수를 떠올려 보세요.',
            };
        }
        const options = rand.shuffle([...new Set([...kinds.slice(0, new Set(motif).size), kinds[2]])]);
        const label = LABELS[options.indexOf(sequence[gap])];
        return {
            q: '규칙에 따라 ?에 알맞은 모양을 고르세요.', input: 'choice', choices: options.map((k, i) => card(LABELS[i], 60, 60, [FIGURES[k](30, 30, 22)])),
            figure: scene(320, length > 6 ? 112 : 58, sequence.flatMap((k, i) => { const [x, y] = [34 + (i % 6) * 50, 28 + Math.floor(i / 6) * 54]; return i === gap ? [rect(x - 21, y - 21, 42, 42, 'mark'), text(x, y + 1, '?', { size: 20, bold: true })] : [FIGURES[k](x, y, 18)]; }), { mm: 70 }),
            given: { sequence: sequence.map((k, i) => (i === gap ? null : k)), options }, solution: label, ans: label, exp: `모양 ${motif.length}개가 한 묶음으로 되풀이돼요.`, hint: '똑같이 되풀이되는 묶음마다 금을 그어 보세요.',
        };
    },
};
const paintRule = {
    id: 'g1-paint-rule', name: '규칙대로 색칠하기', levels: [2, 3, 4],
    generate: (rand, level) => {
        const cols = 6;
        const motif = rand.pick(level === 3 ? [[1, 0, 0], [0, 1, 1], [1, 1, 0], [0, 0, 1], [0, 1, 0], [1, 0, 1]] : level === 2 ? [[1, 0], [0, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1]] : [[1, 0], [0, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1]]);
        const rows = level === 4 ? 4 : 2;
        const shift = level === 4 ? 1 : 0;
        // Level 2 and 3 read on from the first row; level 4 moves one place in every row
        const isOn = (i) => { const [r, c] = [Math.floor(i / cols), i % cols]; return motif[(level === 4 ? c + r * shift : i) % motif.length] === 1; };
        const count = rows * cols;
        const known = level === 3 ? motif.length * 2 + rand.int(1, 2) : count / 2;
        const items = range(count).map((i) => { const cell = rect(10 + (i % cols) * 48, 10 + Math.floor(i / cols) * 48, 48, 48, i < known && isOn(i) ? 'b' : 'white', i < known ? 'line' : 'dash'); return i < known ? cell : part(i, cell, `${Math.floor(i / cols) + 1}째 줄 ${(i % cols) + 1}째 칸`); });
        const solution = range(count - known, known).filter(isOn);
        return {
            q: '규칙에 따라 점선으로 된 칸을 마저 칠하세요.', input: 'parts', places: 'exact', figure: scene(308, rows * 48 + 20, items, { mm: 64 }),
            given: { known, cols, first: range(known).map(isOn), level }, solution, ans: `${solution.length}칸`, exp: level === 4 ? '아랫줄로 갈수록 색칠한 칸이 한 칸씩 옆으로 옮겨 가요.' : `${motif.map((v) => (v ? '색칠' : '빈칸')).join(', ')}이 되풀이돼요.`,
            hint: level === 4 ? '윗줄과 아랫줄을 견주어 보세요.' : '앞에서 되풀이되는 묶음을 소리 내어 읽고, 다음 줄로 이어서 가세요.',
        };
    },
};
const numberRule = {
    id: 'g1-number-rule', name: '수의 규칙', levels: [2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const step = rand.pick([2, 5, 9, 10, 11]);
            const start = rand.int(1, 50 - step * 3 > 20 ? 20 : 50 - step * 3);
            const marked = range(3).map((i) => start + i * step);
            const answer = start + 3 * step;
            return {
                q: '색칠한 수에는 규칙이 있어요. 다음에 색칠할 수를 쓰세요.', input: 'number',
                figure: scene(320, 170, range(50, 1).flatMap((v) => { const [x, y] = [10 + ((v - 1) % 10) * 30, 8 + Math.floor((v - 1) / 10) * 30]; return [rect(x, y, 30, 30, marked.includes(v) ? 'mark' : 'white', 'thin'), text(x + 15, y + 16, v, { size: 13 })]; }), { mm: 74 }),
                given: { marked }, solution: String(answer), ans: String(answer), exp: `${step}씩 커지는 규칙이에요.`, hint: '색칠한 수가 얼마씩 커지는지 세어 보세요.',
            };
        }
        const steps = level === 2 ? [1, 2] : [5, 10, -1, -2, -5, -10];
        const step = rand.pick(steps);
        const start = rand.until(() => (Math.abs(step) >= 5 ? rand.int(0, 20) * 5 : rand.int(0, 60)), (v) => v + step * 4 >= 0 && v + step * 4 <= 100);
        const numbers = range(5).map((i) => start + i * step);
        const gap = rand.int(2, 4);
        return {
            q: '규칙에 따라 ?에 알맞은 수를 쓰세요.', input: 'number', figure: scene(320, 60, numbers.flatMap((v, i) => [rect(10 + i * 62, 8, 52, 44, i === gap ? 'mark' : 'white'), text(36 + i * 62, 31, i === gap ? '?' : v, { size: 19, bold: true })]), { mm: 70 }),
            given: { seen: numbers.map((v, i) => (i === gap ? null : v)) }, solution: String(numbers[gap]), ans: String(numbers[gap]), exp: `${Math.abs(step)}씩 ${step > 0 ? '커지는' : '작아지는'} 규칙이에요.`, hint: '옆의 수로 갈 때 얼마만큼 커지거나 작아지나요?',
        };
    },
};

export const units12 = {
    '/grade/1/arithmetic': [...firstSums, makeTen('g1-make-ten'), threeNumbers, crossTen, fromTeen, twoDigits],
    '/grade/1/number-50': [makeBundles('g1-bundles-50', 11, 50), teenSplit, makeChart('g1-chart-50', 1, 50), makeCompare('g1-compare-50', 11, 50)],
    '/grade/1/number-100': [makeBundles('g1-bundles-100', 51, 100), makeChart('g1-chart-100', 11, 100), makeCompare('g1-compare-100', 11, 100), evenOdd],
    '/grade/1/shapes': [findFlat, printShape, countFlat],
    '/grade/1/clock': [readClock, chooseClock, timeOrder],
    '/grade/1/patterns': [nextShape, paintRule, numberRule],
};
