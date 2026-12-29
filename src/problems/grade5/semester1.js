import { circle, frac, grid, gridLines, line, numberLine, part, poly, rect, scene, strip, table, text } from '../draw.js';
import { add, divisors, gcd, lcm, properFractions, range, show, subtract, sum } from '../numbers.js';
import { withParticle } from '../../utils/math/particles.js';

// --- 자연수의 혼합 계산
const apply = (a, op, b) => ({ '+': a + b, '-': a - b, '×': a * b, '÷': a / b }[op]);
const isWhole = (n) => Number.isInteger(n) && n >= 0;

const PLANS = {
    1: [['+', '×'], ['-', '×'], ['+', '÷'], ['-', '÷']],
    2: [['-', '÷', '×'], ['+', '×', '-'], ['-', '×', '+'], ['+', '÷', '×']],
    3: [['×', '(+)'], ['÷', '(+)'], ['×', '(-)'], ['÷', '(-)', '+'], ['+', '×', '(-)']],
};
// Steps of [a, op, b] in the right order; null when a step is not a whole number
const solveSteps = (values, ops) => {
    const list = [...values];
    const signs = [...ops];
    const steps = [];
    while (signs.length > 0) {
        const find = (test) => signs.findIndex(test);
        const at = [find((s) => s.startsWith('(')), find((s) => '×÷'.includes(s)), 0].find((i) => i >= 0);
        const op = signs[at].replace(/[()]/g, '');
        const result = apply(list[at], op, list[at + 1]);
        if (!isWhole(result) || result > 200) return null;
        steps.push([list[at], op, list[at + 1], result]);
        list.splice(at, 2, result);
        signs.splice(at, 1);
    }
    return steps;
};
const write = (values, ops) => values.map((value, i) => {
    const open = ops[i]?.startsWith('(') ? '(' : '';
    const close = ops[i - 1]?.startsWith('(') ? ')' : '';
    return `${open}${value}${close}${i < ops.length ? ` ${ops[i].replace(/[()]/g, '')} ` : ''}`;
}).join('');

const firstStep = {
    id: 'g5-first-step',
    name: '먼저 계산할 곳 찾기',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const { ops, values, steps } = rand.until(() => {
            const plan = rand.pick(PLANS[level]);
            const numbers = [...plan, 0].map(() => rand.int(2, 24));
            return { ops: plan, values: numbers, steps: solveSteps(numbers, plan) };
        }, ({ steps: found, values: numbers }) => found && new Set(numbers).size === numbers.length);
        const parts = ops.map((op, i) => `${values[i]} ${op.replace(/[()]/g, '')} ${values[i + 1]}`);
        const [a, op, b] = steps[0];
        const expression = write(values, ops);
        const result = steps.at(-1)[3];
        return {
            q: '식을 계산할 때 가장 먼저 계산해야 하는 곳을 고르세요.',
            input: 'choice',
            choices: parts,
            figure: scene(320, 60, [rect(6, 6, 308, 48, 'soft'), text(160, 30, expression, { size: 22, bold: true })], { mm: 78 }),
            given: { expression },
            solution: `${a} ${op} ${b}`,
            ans: `${a} ${op} ${b}`,
            exp: `${level === 3 ? '괄호 안을 가장 먼저 계산해요.' : '곱셈과 나눗셈을 덧셈과 뺄셈보다 먼저, 왼쪽부터 차례로 계산해요.'} ${steps.map(([x, sign, y, r]) => `${x} ${sign} ${y} = ${r}`).join(', ')}이므로 답은 ${result}이에요.`,
            hint: level === 3 ? '괄호가 있는지 먼저 살펴보세요.' : '덧셈, 뺄셈, 곱셈, 나눗셈 가운데 무엇을 먼저 하는지 떠올려 보세요.',
        };
    },
};

const mixedStory = {
    id: 'g5-mixed-story',
    name: '이야기를 식으로 풀기',
    levels: [2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const [a, b] = [rand.int(3, 9) * 100, rand.int(3, 9) * 100];
            const [m, n] = [rand.int(2, 4), rand.int(2, 4)];
            const paid = Math.ceil((a * m + b * n + 100) / 1000) * 1000;
            const answer = paid - (a * m + b * n);
            return {
                q: `한 자루에 ${a}원인 연필 ${m}자루와 한 개에 ${b}원인 지우개 ${n}개를 사고 ${paid}원을 냈어요. 거스름돈은 얼마일까요?`,
                input: 'number', unit: '원', given: { a, b, m, n, paid }, solution: String(answer), ans: `${answer}원`,
                exp: `${paid} - (${a} × ${m} + ${b} × ${n}) = ${paid} - ${a * m + b * n} = ${answer}이에요.`,
                hint: '산 물건값을 모두 더한 값을 괄호로 묶어서 생각해 보세요.',
            };
        }
        const { box, boxes, people, eaten } = rand.until(
            () => ({ box: rand.int(4, 12), boxes: rand.int(2, 6), people: rand.int(2, 8), eaten: rand.int(1, 6) }),
            (v) => (v.box * v.boxes) % v.people === 0 && (v.box * v.boxes) / v.people > v.eaten + 1 && v.box % v.people !== 0,
        );
        const share = (box * boxes) / people;
        const picture = scene(boxes * 50 + 16, 74, range(boxes).map((i) => [rect(12 + i * 50, 12, 42, 50, 'a'), text(33 + i * 50, 37, `${box}개`, { size: 14 })]), { mm: boxes * 12 + 4 });
        if (level === 2) {
            return {
                q: `쿠키가 ${box}개씩 든 상자가 ${boxes}개 있어요. 모두 ${people}명이 똑같이 나누어 가진 뒤 민지가 자기 몫에서 ${eaten}개를 먹었어요. 민지에게 남은 쿠키는 몇 개일까요?`,
                input: 'number', unit: '개', figure: picture, given: { box, boxes, people, eaten }, solution: String(share - eaten), ans: `${share - eaten}개`,
                exp: `${box} × ${boxes} ÷ ${people} - ${eaten} = ${share} - ${eaten} = ${share - eaten}이에요.`,
                hint: '쿠키가 모두 몇 개인지부터 구해 보세요.',
            };
        }
        const boys = rand.int(1, people - 1);
        return {
            q: `쿠키가 ${box}개씩 든 상자가 ${boxes}개 있어요. 남학생 ${boys}명과 여학생 ${people - boys}명이 똑같이 나누어 가지면 한 명이 몇 개씩 가질까요?`,
            input: 'number', unit: '개', figure: picture, given: { box, boxes, people, eaten: 0 }, solution: String(share), ans: `${share}개`,
            exp: `${box} × ${boxes} ÷ (${boys} + ${people - boys}) = ${box * boxes} ÷ ${people} = ${share}이에요.`,
            hint: '사람 수를 먼저 한 덩어리로 묶어서 생각해 보세요.',
        };
    },
};

const evaluateText = (text_) => {
    // The bracket always holds one step
    const inside = text_.match(/\((\d+) (.) (\d+)\)/);
    const flat = inside ? text_.replace(inside[0], apply(Number(inside[1]), inside[2], Number(inside[3]))) : text_;
    const tokens = flat.split(' ');
    for (const group of ['×÷', '+-']) {
        for (let i = 1; i < tokens.length;) {
            if (!group.includes(tokens[i])) { i += 2; continue; }
            tokens.splice(i - 1, 3, apply(Number(tokens[i - 1]), tokens[i], Number(tokens[i + 1])));
        }
    }
    return Number(tokens[0]);
};

const bracket = {
    id: 'g5-bracket',
    name: '식을 완성하는 괄호와 기호',
    levels: [3, 4],
    generate: (rand, level) => {
        const found = rand.until(() => {
            const [a, b, c, d] = range(4).map(() => rand.int(2, 12));
            if (level === 3) {
                const [p, q, r] = rand.pick([['×', '+', '-'], ['÷', '+', '×'], ['×', '-', '+'], ['-', '+', '×'], ['+', '×', '-']]);
                const choices = [`(${a} ${p} ${b}) ${q} ${c} ${r} ${d}`, `${a} ${p} (${b} ${q} ${c}) ${r} ${d}`, `${a} ${p} ${b} ${q} (${c} ${r} ${d})`];
                return { choices, bare: `${a} ${p} ${b} ${q} ${c} ${r} ${d}` };
            }
            const signs = rand.pickN(['+', '-', '×', '÷'].flatMap((p) => ['+', '-', '×', '÷'].map((q) => [p, q])), 4);
            return { choices: signs.map(([p, q]) => `${a * 2} ${p} ${b} ${q} ${c}`), bare: `${a * 2} ○ ${b} ○ ${c}` };
        }, ({ choices }) => {
            const values = choices.map(evaluateText);
            return values.every((v) => isWhole(v) && v < 300) && new Set(values).size === values.length
                && choices.every((choice) => {
                    const inner = choice.match(/\((\d+) (.) (\d+)\)/);
                    return !inner || isWhole(apply(Number(inner[1]), inner[2], Number(inner[3])));
                });
        });
        const solution = rand.pick(found.choices);
        const target = evaluateText(solution);
        return {
            q: level === 3 ? `계산한 값이 ${target}이 되도록 괄호를 바르게 넣은 식을 고르세요.` : `○ 안에 +, -, ×, ÷를 알맞게 넣어 값이 ${target}이 되는 식을 고르세요. ${found.bare} = ${target}`,
            input: 'choice', choices: rand.shuffle(found.choices), given: { target }, solution, ans: solution,
            exp: found.choices.map((choice) => `${choice} = ${evaluateText(choice)}`).join(' / '),
            hint: level === 3 ? '식마다 괄호 안부터 계산해서 값을 견주어 보세요.' : '값이 처음 수보다 커졌는지 작아졌는지 보고 기호를 어림해 보세요.',
        };
    },
};

// --- 약수와 배수
const allDivisors = {
    id: 'g5-divisors',
    name: '약수 모두 찾기',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const n = rand.pick([[6, 8, 9, 10, 12], [14, 15, 16, 18, 20, 21, 24, 27, 28], [30, 32, 36, 40, 42, 45, 48]][level - 1]);
        const right = divisors(n);
        const near = range(n - 1, 2).filter((k) => n % k !== 0 && k < n && (n % (k - 1) === 0 || n % (k + 1) === 0 || k % 2 === 0));
        const wrong = rand.pickN(near, level === 1 ? 2 : 3);
        const pairs = right.filter((a) => a * a <= n).map((a) => [a, n / a]);
        const size = Math.min(12, 290 / n);
        let y = 8;
        const items = level === 1 ? pairs.flatMap(([a, b]) => {
            const drawn = [...grid(12, y, size * 1.6, a, Math.min(b, 12)), text(28 + b * size * 1.6, y + (a * size * 1.6) / 2, `${a} × ${b}`, { anchor: 'start', size: 14 })];
            y += a * size * 1.6 + 12;
            return drawn;
        }) : [];
        return {
            q: `${n}의 약수를 모두 누르세요.`,
            input: 'pick', choices: [...right, ...wrong].sort((a, b) => a - b).map(String),
            figure: level === 1 ? scene(310, y, items, { mm: 76, px: 340 }) : undefined,
            given: { n }, solution: right.map(String), ans: right.join(', '),
            exp: `곱해서 ${n}이 되는 두 수를 짝지어요. ${pairs.map(([a, b]) => `${a} × ${b}`).join(', ')}`,
            hint: `곱해서 ${n}이 되는 두 수를 짝으로 찾아보세요. 1과 자기 자신도 잊지 마세요.`,
        };
    },
};

const multipleTable = {
    id: 'g5-multiple-table',
    name: '수 배열표에서 배수 칠하기',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const [a, b] = rand.until(() => [rand.int(2, 9), rand.int(2, 9)], ([x, y]) => x < y && lcm(x, y) <= 18 && x !== 1);
        const n = level === 1 ? rand.int(3, 9) : a;
        const fits = { 1: (v) => v % n === 0, 2: (v) => v % a === 0 && v % b === 0, 3: (v) => v % a === 0 && v % b !== 0 }[level];
        const solution = range(36).filter((i) => fits(i + 1));
        const q = {
            1: `${n}의 배수를 모두 칠하세요.`,
            2: `${a}과 ${b}의 공배수를 모두 칠하세요.`,
            3: `${a}의 배수이면서 ${b}의 배수가 아닌 수를 모두 칠하세요.`,
        }[level];
        return {
            q, input: 'parts', places: 'exact',
            figure: scene(256, 256, range(36).flatMap((i) => {
                const [x, y] = [8 + (i % 6) * 40, 8 + Math.floor(i / 6) * 40];
                return [part(i, rect(x, y, 40, 40, 'white'), String(i + 1)), text(x + 20, y + 20, i + 1, { size: 15 })];
            }), { mm: 62, px: 330 }),
            given: { a: level === 1 ? n : a, b }, solution, ans: solution.map((i) => i + 1).join(', '),
            exp: level === 2 ? `${a}의 배수와 ${b}의 배수에 모두 있는 수예요. 가장 작은 공배수 ${lcm(a, b)}의 배수와 같아요.` : level === 1 ? `${n}에 1, 2, 3……을 곱한 수예요.` : `${a}의 배수를 모두 찾은 다음 ${b}로 나누어떨어지는 수를 빼요.`,
            hint: level === 2 ? '두 수로 모두 나누어떨어지는 칸만 칠해요.' : `먼저 ${level === 1 ? n : a}씩 뛰어 세어 보세요.`,
        };
    },
};

const RATIOS = [[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 6], [3, 7]];
const squareTile = {
    id: 'g5-square-tile',
    name: '가장 큰 정사각형으로 자르기',
    levels: [2, 3, 4],
    generate: (rand, level) => {
        const [p, q] = rand.pick(RATIOS);
        const g = rand.int(2, Math.min(9, Math.floor(54 / q)));
        const [w, h] = [q * g, p * g];
        if (level === 4) {
            const each = q + p;
            return {
                q: `사탕 ${w}개와 초콜릿 ${h}개를 되도록 많은 친구에게 남김없이 똑같이 나누어 주려고 해요. 한 친구가 받는 사탕과 초콜릿은 모두 몇 개일까요?`,
                input: 'number', unit: '개', given: { w, h, ask: 'each' }, solution: String(each), ans: `${each}개`,
                exp: `${w}와 ${h}의 최대공약수가 ${g}이므로 ${g}명에게 줄 수 있어요. 한 친구가 사탕 ${q}개, 초콜릿 ${p}개를 받아 모두 ${each}개예요.`,
                hint: '두 수를 모두 나누어떨어지게 하는 가장 큰 수가 친구의 수예요.',
            };
        }
        const s = Math.min(270 / w, 150 / h);
        const count = p * q;
        return {
            q: level === 2
                ? `가로 ${w}cm, 세로 ${h}cm인 종이를 남김없이 똑같은 정사각형으로 자르려고 해요. 가장 큰 정사각형의 한 변은 몇 cm일까요?`
                : `가로 ${w}cm, 세로 ${h}cm인 종이를 남김없이 가장 큰 정사각형으로 똑같이 자르면 모두 몇 장이 될까요?`,
            input: 'number', unit: level === 2 ? 'cm' : '장',
            figure: scene(320, h * s + 40, [rect(10, 8, w * s, h * s, 'soft'), text(10 + (w * s) / 2, h * s + 24, `${w}cm`), text(w * s + 18, 8 + (h * s) / 2, `${h}cm`, { anchor: 'start', size: 13 })], {
                mm: 76, after: [...range(q - 1, 1).map((i) => line(10 + i * g * s, 8, 10 + i * g * s, 8 + h * s, 'help')), ...range(p - 1, 1).map((i) => line(10, 8 + i * g * s, 10 + w * s, 8 + i * g * s, 'help'))],
            }),
            given: { w, h, ask: level === 2 ? 'side' : 'count' }, solution: String(level === 2 ? g : count), ans: level === 2 ? `${g}cm` : `${count}장`,
            exp: `${w}와 ${h}의 최대공약수가 ${g}이므로 한 변은 ${g}cm예요.${level === 3 ? ` 가로로 ${q}장, 세로로 ${p}장이므로 ${q} × ${p} = ${count}장이에요.` : ''}`,
            hint: '가로와 세로를 모두 남김없이 나눌 수 있는 길이를 찾아보세요.',
        };
    },
};

const meetAgain = {
    id: 'g5-meet-again',
    name: '다시 함께 만나는 때',
    levels: [2, 3, 4],
    generate: (rand, level) => {
        const [a, b] = rand.until(() => [rand.int(3, 12), rand.int(4, 15)], ([x, y]) => x < y && y % x !== 0 && lcm(x, y) >= 12 && lcm(x, y) <= (level === 4 ? 28 : 48));
        const together = lcm(a, b);
        const hour = rand.int(1, 11);
        const answer = level === 4 ? together * 2 : together;
        const axis = numberLine(24, 44, 270, 0, together, [[0, '0'], ...range(Math.floor(together / a), 1).map((i) => [i * a, i * a])]);
        const second = numberLine(24, 96, 270, 0, together, [[0, '0'], ...range(Math.floor(together / b), 1).map((i) => [i * b, i * b])]);
        return {
            q: `초록 전등은 ${a}분마다, 노란 전등은 ${b}분마다 켜져요. ${hour}시에 두 전등이 함께 켜졌어요. ${level === 2 ? '다음에 함께 켜지는 때는 몇 분 뒤일까요?' : level === 3 ? `다음에 함께 켜지는 시각은 ${hour}시 몇 분일까요?` : `${hour}시가 지나고 두 번째로 함께 켜지는 시각은 ${hour}시 몇 분일까요?`}`,
            input: 'number', unit: level === 2 ? '분 뒤' : '분',
            figure: scene(320, 128, [], { mm: 78, px: 420, after: [text(24, 12, '처음', { size: 12, anchor: 'start' }), ...axis.items, ...second.items, circle(294, 44, 7, 'mark'), circle(294, 96, 7, 'mark')] }),
            given: { a, b, times: level === 4 ? 2 : 1 }, solution: String(answer), ans: level === 2 ? `${answer}분 뒤` : `${hour}시 ${answer}분`,
            exp: `${a}와 ${b}의 최소공배수가 ${together}이므로 ${together}분마다 함께 켜져요.${level === 4 ? ` 두 번째는 ${together} × 2 = ${answer}분이에요.` : ''}`,
            hint: `${b}분, ${b * 2}분, ${b * 3}분……이 ${a}로 나누어떨어지는지 차례로 살펴보세요.`,
        };
    },
};

// --- 대응 관계
const THINGS = [
    { k: 3, of: '삼각형', made: '면봉', unit: '개', n: 3 },
    { k: 4, of: '사각형', made: '면봉', unit: '개', n: 4 },
    { k: 5, of: '오각형', made: '면봉', unit: '개', n: 5 },
    { k: 6, of: '육각형', made: '면봉', unit: '개', n: 6 },
];
const polygonAt = (cx, cy, r, n) => poly(range(n).map((i) => [cx + r * Math.sin((2 * Math.PI * i) / n + (n % 2 ? 0 : Math.PI / n)), cy - r * Math.cos((2 * Math.PI * i) / n + (n % 2 ? 0 : Math.PI / n))]), 'white', 'bold');
const growing = {
    id: 'g5-growing',
    name: '도형이 늘어날 때',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const thing = rand.pick(THINGS);
        const count = level === 1 ? rand.int(4, 6) : rand.int(8, 15);
        const total = thing.k * count;
        const isReverse = level === 3;
        return {
            q: isReverse
                ? `그림처럼 ${thing.made}으로 ${withParticle(thing.of, '을')} 서로 떨어지게 만들어요. ${thing.made} ${total}개로 만들 수 있는 ${withParticle(thing.of, '은')} 몇 개일까요?`
                : `그림처럼 ${thing.made}으로 ${withParticle(thing.of, '을')} 서로 떨어지게 만들어요. ${withParticle(thing.of, '을')} ${count}개 만들려면 ${withParticle(thing.made, '이')} 몇 개 필요할까요?`,
            input: 'number', unit: '개',
            figure: scene(320, 130, [
                ...[1, 2, 3].flatMap((n) => {
                    const left = [10, 70, 180][n - 1];
                    return [...range(n).map((i) => polygonAt(left + 22 + i * 44, 34, 18, thing.n)), text(left + n * 22, 74, `${n}개`, { size: 14 }), text(left + n * 22, 98, `${thing.made} ${n * thing.k}개`, { size: 13 })];
                }),
            ], { mm: 76 }),
            given: { k: thing.k, value: isReverse ? total : count, isReverse }, solution: String(isReverse ? count : total), ans: `${isReverse ? count : total}개`,
            exp: `(${thing.made}의 수) = (${thing.of}의 수) × ${thing.k}이에요. ${isReverse ? `${total} ÷ ${thing.k} = ${count}` : `${count} × ${thing.k} = ${total}`}`,
            hint: `${withParticle(thing.of, '이')} 1개 늘 때마다 ${withParticle(thing.made, '이')} 몇 개씩 느는지 보세요.`,
        };
    },
};

const makeRule = (rand, ops) => {
    const op = rand.pick(ops);
    const k = rand.int(2, 9);
    const columns = rand.until(() => rand.pickN(range(11, 2), 4), (list) => {
        const sorted = [...list].sort((a, b) => a - b);
        return sorted[3] - sorted[2] > 1;
    }).sort((a, b) => a - b).map((x) => (op === '÷' ? x * k : op === '-' ? x + k : x));
    return { op, k, xs: columns, ys: columns.map((x) => apply(x, op, k)) };
};
const ruleTable = {
    id: 'g5-rule-table',
    name: '표에서 규칙 찾기',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const { op, k, xs, ys } = makeRule(rand, level === 1 ? ['×'] : ['+', '-', '×', '÷']);
        const isUp = level === 3;
        const answer = isUp ? xs[3] : ys[3];
        const inverse = { '+': '-', '-': '+', '×': '÷', '÷': '×' }[op];
        return {
            q: '□와 △ 사이의 규칙을 찾아 ? 에 알맞은 수를 쓰세요.',
            input: 'number',
            figure: scene(300, 92, table(10, 10, [48, 58, 58, 58, 58], 36, [['□', ...xs.slice(0, 3), isUp ? '?' : xs[3]], ['△', ...ys.slice(0, 3), isUp ? ys[3] : '?']]), { mm: 76 }),
            given: { xs, ys, isUp }, solution: String(answer), ans: String(answer),
            exp: `△ = □ ${op} ${k}이에요. ${isUp ? `거꾸로 ${ys[3]} ${inverse} ${k} = ${answer}` : `${xs[3]} ${op} ${k} = ${answer}`}`,
            hint: '옆으로 보지 말고 위아래 두 수를 한 쌍씩 견주어 보세요.',
        };
    },
};

const ruleFormula = {
    id: 'g5-rule-formula',
    name: '대응 관계를 식으로',
    levels: [2, 3],
    generate: (rand, level) => {
        const { op, k, xs, ys } = rand.until(() => makeRule(rand, level === 2 ? ['×', '+'] : ['+', '-', '×', '÷']), (r) => r.ys[0] !== r.xs[0]);
        const right = `△ = □ ${op} ${k}`;
        const gap = Math.abs(ys[0] - xs[0]);
        const inverse = { '+': '-', '-': '+', '×': '÷', '÷': '×' }[op];
        const byFirst = '+-'.includes(op) ? `△ = □ × ${k}` : `△ = □ ${ys[0] > xs[0] ? '+' : '-'} ${gap}`;
        const others = [byFirst, `□ = △ ${op} ${k}`, `△ = □ ${inverse} ${k}`];
        return {
            q: '표를 보고 □와 △ 사이의 관계를 바르게 나타낸 식을 고르세요.',
            input: 'choice', choices: rand.shuffle([right, ...others]),
            figure: scene(300, 92, table(10, 10, [48, 58, 58, 58, 58], 36, [['□', ...xs], ['△', ...ys]]), { mm: 76 }),
            given: { xs, ys }, solution: right, ans: right,
            exp: `${xs.map((x, i) => `${x} ${op} ${k} = ${ys[i]}`).join(', ')}로 모든 칸에 맞아요. □와 △의 자리를 바꾸면 다른 식이 돼요.`,
            hint: '첫 번째 칸뿐 아니라 다른 칸의 수도 식에 넣어 보세요.',
        };
    },
};

const ruleTalk = {
    id: 'g5-rule-talk',
    name: '식을 보고 바르게 말하기',
    levels: [4],
    generate: (rand) => {
        const k = rand.int(2, 6);
        const isAge = rand.bool();
        const say = isAge ? {
            q: `언니의 나이를 □, 동생의 나이를 △라고 하면 △ = □ - ${k}이에요. 바르게 말한 것을 모두 고르세요.`,
            right: [`동생은 언니보다 ${k}살 적어요.`, `□ = △ + ${k}로 나타낼 수 있어요.`, `언니가 ${k + 10}살이면 동생은 10살이에요.`],
            wrong: [`언니의 나이는 동생의 나이의 ${k}배예요.`, `동생이 10살이면 언니는 ${10 - k}살이에요.`, `□ = △ - ${k}로 나타낼 수 있어요.`],
            exp: `언니의 나이에서 ${k}를 빼면 동생의 나이예요. 거꾸로 동생의 나이에 ${k}를 더하면 언니의 나이예요.`,
        } : {
            q: `자동차의 수를 □, 자동차에 탄 사람의 수를 △라고 하면 △ = □ × ${k}예요. 바르게 말한 것을 모두 고르세요.`,
            right: [`자동차 한 대에 ${k}명씩 탔어요.`, `□ = △ ÷ ${k}로 나타낼 수 있어요.`, `자동차가 5대이면 사람은 ${5 * k}명이에요.`],
            wrong: [`사람이 자동차보다 늘 ${k}만큼 많아요.`, `사람이 ${k * 6}명이면 자동차는 ${k * 6 * k}대예요.`, `□ = △ × ${k}로 나타낼 수 있어요.`],
            exp: `자동차의 수에 ${k}를 곱하면 사람의 수예요. 거꾸로 사람의 수를 ${k}로 나누면 자동차의 수예요.`,
        };
        const right = rand.pickN(say.right, rand.int(1, 3));
        const wrong = rand.pickN(say.wrong, 4 - right.length);
        return { q: say.q, input: 'pick', choices: rand.shuffle([...right, ...wrong]), given: { k, isAge }, solution: right, ans: right.join(' / '), exp: say.exp, hint: '식의 □에 수를 하나 넣어서 △를 구해 보고 말과 견주어 보세요.' };
    },
};

// --- 약분과 통분
const samePaint = {
    id: 'g5-same-size',
    name: '크기가 같게 칠하기',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const [n, d] = rand.pick(properFractions(2, 6));
        const k = level === 1 ? 2 : rand.int(3, Math.max(3, Math.min(4, Math.floor(24 / d))));
        const isDown = level === 3;
        const [given, blank] = isDown ? [[n * k, d * k], [n, d]] : [[n, d], [n * k, d * k]];
        return {
            q: `위의 막대는 ${given[0]}/${given[1]}만큼 칠했어요. 아래 막대에 같은 크기만큼 칠하세요.`,
            input: 'parts',
            figure: scene(320, 116, [...strip(10, 10, 300, 40, given[1], { filled: given[0] }), ...strip(10, 66, 300, 40, blank[1], { from: 0 })], { mm: 78, px: 480, help: [line(10 + (300 * n) / d, 6, 10 + (300 * n) / d, 110, 'help')] }),
            given: { given, parts: blank[1] }, solution: range(blank[0]), ans: `${blank[0]}칸 (${blank[0]}/${blank[1]})`,
            exp: isDown
                ? `분모와 분자를 같은 수 ${k}로 나누면 크기가 같아요. ${given[0]}/${given[1]} = ${n}/${d}`
                : `분모와 분자에 같은 수 ${k}를 곱하면 크기가 같아요. ${n}/${d} = ${blank[0]}/${blank[1]}`,
            hint: '칠한 부분이 끝나는 곳을 아래로 곧게 내려 보세요.',
        };
    },
};

const lowestTerms = {
    id: 'g5-lowest-terms',
    name: '기약분수로 나타내기',
    levels: [2, 3, 4],
    generate: (rand, level) => {
        const [n, d] = rand.pick(properFractions(2, 9));
        const k = level === 2 ? rand.pick([2, 3, 5]) : rand.pick([4, 6, 8, 9]);
        if (level === 4) {
            const total = (n + d) * k;
            return {
                q: `약분하면 ${n}/${d}이 되는 분수 가운데 분모와 분자의 합이 ${total}인 분수를 구하세요.`,
                input: 'number', pad: 'fraction', given: { n, d, total }, exact: true, solution: `${n * k}/${d * k}`, ans: `${n * k}/${d * k}`,
                exp: `${n}/${d}의 분모와 분자의 합은 ${n + d}예요. ${total} ÷ ${n + d} = ${k}이므로 분모와 분자에 ${k}를 곱해요.`,
                hint: `${n}/${d}과 크기가 같은 분수를 차례로 쓰고 분모와 분자를 더해 보세요.`,
            };
        }
        return {
            q: `${n * k}/${d * k}을 기약분수로 나타내세요.`,
            input: 'number', pad: 'fraction', lowest: true, given: { n: n * k, d: d * k }, solution: `${n}/${d}`, ans: `${n}/${d}`,
            exp: `${n * k}와 ${d * k}의 최대공약수 ${k}로 분모와 분자를 나누면 ${n}/${d}이에요.`,
            hint: '분모와 분자를 모두 나눌 수 있는 수가 더 있는지 살펴보세요.',
        };
    },
};

const PAIRS = [[2, 3], [3, 4], [4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [5, 10], [2, 5], [3, 5]];
const commonDenominator = {
    id: 'g5-common-denominator',
    name: '분모를 같게 만들기',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const pair = rand.shuffle(rand.pick(level === 1 ? [[2, 3], [3, 4], [2, 5], [4, 6]] : PAIRS));
        const [f, g] = pair.map((d) => rand.pick(properFractions(d, d)));
        const common = lcm(...pair);
        const cuts = range(common - 1, 1).map((i) => line(10 + (300 / common) * i, 6, 10 + (300 / common) * i, 110, 'dash'));
        const bars = scene(320, 116, [...strip(10, 10, 300, 40, f[1], { filled: f[0] }), ...strip(10, 66, 300, 40, g[1], { filled: g[0] }), ...(level === 1 ? cuts : [])], { mm: 78, after: cuts });
        if (level === 3) {
            const right = [1, 2, 3].map((i) => common * i).filter((v) => v <= 100);
            const wrong = rand.pickN([...pair.map((d) => d * 5), common + pair[0], pair[0] + pair[1], common * 2 - pair[1], common * 3 + 1].filter((v) => v % common !== 0), 3);
            const choices = [...new Set([...right, ...wrong])].sort((a, b) => a - b);
            return {
                q: `${f[0]}/${f[1]}과 ${g[0]}/${g[1]}을 통분할 때 공통분모가 될 수 있는 수를 모두 누르세요.`,
                input: 'pick', choices: choices.map(String), given: { pair }, solution: right.map(String), ans: right.join(', '),
                exp: `공통분모는 두 분모 ${pair[0]}와 ${pair[1]}의 공배수예요. 가장 작은 공통분모는 ${common}이에요.`,
                hint: '두 분모로 모두 나누어떨어지는 수를 찾아보세요.',
            };
        }
        const k = common / f[1];
        return {
            q: `${f[0]}/${f[1]}과 ${g[0]}/${g[1]}을 가장 작은 공통분모로 통분하면 ${f[0]}/${f[1]} = □/${common}이에요. □ 안에 알맞은 수를 쓰세요.`,
            input: 'number', figure: bars, given: { f, pair }, solution: String(f[0] * k), ans: `${f[0] * k} (${f[0] * k}/${common})`,
            exp: `공통분모는 ${common}이에요. ${f[1]}에 ${k}를 곱했으므로 분자 ${f[0]}에도 ${k}를 곱해 ${f[0] * k}/${common}이에요.`,
            hint: '분모에 곱한 수를 분자에도 똑같이 곱해야 크기가 그대로예요.',
        };
    },
};

const compareFractions = {
    id: 'g5-compare-fractions',
    name: '분수의 크기 비교',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const count = level === 3 ? 3 : 2;
        const list = rand.until(() => rand.pickN(properFractions(2, level === 1 ? 6 : 12), count), (fs) => {
            const values = fs.map(([n, d]) => n / d);
            const common = fs.reduce((m, [, d]) => lcm(m, d), 1);
            const spread = Math.max(...values) - Math.min(...values);
            return new Set(fs.map(([, d]) => d)).size === count && common <= 48 && spread > 0.03 && spread < (level === 1 ? 0.6 : 0.35) && (level === 1 || fs[0][0] !== fs[1][0]);
        });
        const common = list.reduce((m, [, d]) => lcm(m, d), 1);
        const sorted = [...list].sort((a, b) => a[0] / a[1] - b[0] / b[1]);
        const names = (fs) => fs.map(([n, d]) => `${n}/${d}`);
        const bars = list.map(([n, d], i) => [...frac(20, 28 + i * 44, `${n}/${d}`, { size: 14 }), ...strip(46, 12 + i * 44, 262, 32, d, { filled: n })]);
        return {
            q: level === 3 ? '작은 분수부터 차례대로 누르세요.' : '더 큰 분수를 고르세요.',
            input: level === 3 ? 'order' : 'choice', choices: names(list),
            figure: level === 1 ? scene(320, 8 + count * 44, bars, { mm: 78 }) : scene(320, 8 + count * 44, [], { mm: 60, after: bars }),
            given: { list }, solution: level === 3 ? names(sorted) : names(sorted).at(-1), ans: level === 3 ? names(sorted).join(', ') : names(sorted).at(-1),
            exp: `분모를 ${common}으로 같게 하면 ${list.map(([n, d]) => `${n}/${d} = ${(n * common) / d}/${common}`).join(', ')}이에요.`,
            hint: '분모를 같게 만든 다음 분자를 견주어 보세요.',
        };
    },
};

const between = {
    id: 'g5-between',
    name: '두 분수 사이의 분수',
    levels: [4],
    generate: (rand) => {
        const { low, high, d, right } = rand.until(() => {
            const [a, b] = rand.pickN(properFractions(2, 5), 2).sort((x, y) => x[0] / x[1] - y[0] / y[1]);
            const bottom = lcm(a[1], b[1]) * rand.int(2, 4);
            const inside = range(bottom - 1, 1).filter((n) => n / bottom > a[0] / a[1] && n / bottom < b[0] / b[1]);
            return { low: a, high: b, d: bottom, right: inside.filter((n) => gcd(n, bottom) === 1), inside };
        }, (v) => v.d <= 36 && v.right.length >= 1 && v.right.length <= 4 && v.inside.length > v.right.length);
        const start = (low[0] * d) / low[1];
        const end = (high[0] * d) / high[1];
        const others = range(end - start + 1, start).filter((n) => !right.includes(n));
        const choices = [...right, ...rand.pickN(others, 4)].sort((a, b) => a - b).map((n) => `${n}/${d}`);
        return {
            q: `${low[0]}/${low[1]}보다 크고 ${high[0]}/${high[1]}보다 작은 기약분수를 모두 누르세요.`,
            input: 'pick', choices, given: { low, high }, solution: right.map((n) => `${n}/${d}`), ans: right.map((n) => `${n}/${d}`).join(', '),
            exp: `${low[0]}/${low[1]} = ${start}/${d}, ${high[0]}/${high[1]} = ${end}/${d}이에요. 그 사이의 분수 가운데 더 약분되지 않는 것만 골라요.`,
            hint: `두 분수를 분모가 ${d}인 분수로 바꾸어 보세요.`,
        };
    },
};

// --- 분수의 덧셈과 뺄셈
const barSum = {
    id: 'g5-bar-sum',
    name: '분수 막대로 더하고 빼기',
    levels: [1, 2],
    generate: (rand, level) => {
        const { f, g, isMinus, answer, n } = rand.until(() => {
            const [a, b] = [rand.pick(properFractions(2, 6)), rand.pick(properFractions(2, 6))];
            const minus = rand.bool();
            const common = lcm(a[1], b[1]);
            return { f: a, g: b, isMinus: minus, n: common, answer: (minus ? a[0] / a[1] - b[0] / b[1] : a[0] / a[1] + b[0] / b[1]) * common };
        }, (v) => v.f[1] !== v.g[1] && v.n <= 12 && v.answer > 0.5 && v.answer <= v.n + 0.01 && (level === 1) === (v.n === Math.max(v.f[1], v.g[1])));
        const count = Math.round(answer);
        const sign = isMinus ? '-' : '+';
        return {
            q: `${f[0]}/${f[1]} ${sign} ${g[0]}/${g[1]}의 값만큼 맨 아래 막대를 칠하세요.`,
            input: 'parts',
            figure: scene(320, 162, [
                ...frac(18, 28, `${f[0]}/${f[1]}`, { size: 14 }), ...strip(42, 10, 266, 34, f[1], { filled: f[0] }),
                ...frac(18, 80, `${g[0]}/${g[1]}`, { size: 14 }), ...strip(42, 62, 266, 34, g[1], { filled: g[0], fill: 'a' }),
                ...strip(42, 116, 266, 38, n, { from: 0 }),
            ], { mm: 78, px: 480, help: range(n - 1, 1).map((i) => line(42 + (266 / n) * i, 6, 42 + (266 / n) * i, 100, 'thin')) }),
            given: { f, g, isMinus, n }, solution: range(count), ans: `${count}/${n}`,
            exp: `한 칸이 1/${n}이 되게 나누면 ${(f[0] * n) / f[1]}칸 ${isMinus ? '빼기' : '더하기'} ${(g[0] * n) / g[1]}칸이므로 ${count}칸, 곧 ${count}/${n}이에요.`,
            hint: `맨 아래 막대의 한 칸은 1/${n}이에요. ${f[0]}/${f[1]}은 몇 칸인지 먼저 보세요.`,
        };
    },
};

const mixedText = (whole, [n, d]) => (whole ? `${whole} ${n}/${d}` : `${n}/${d}`);
const fractionSum = {
    id: 'g5-fraction-sum',
    name: '분모가 다른 분수의 계산',
    levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const { terms, signs, answer } = rand.until(() => {
            const parts = range(level === 4 ? 3 : 2).map(() => rand.pick(properFractions(2, 10)));
            const wholes = parts.map((_, i) => (level === 3 ? rand.int(1, 3) + (i === 0 ? 2 : 0) : 0));
            const ops = range(parts.length - 1).map(() => (level === 2 ? '+' : rand.pick(['+', '-'])));
            const values = parts.map(([n, d], i) => [wholes[i] * d + n, d]);
            const total = ops.reduce((acc, op, i) => acc && (op === '+' ? add(acc, values[i + 1]) : acc[0] / acc[1] > values[i + 1][0] / values[i + 1][1] ? subtract(acc, values[i + 1]) : null), values[0]);
            return { terms: parts.map((p, i) => ({ whole: wholes[i], p, value: values[i] })), signs: ops, answer: total };
        }, (v) => {
            if (!v.answer || new Set(v.terms.map(({ p }) => p[1])).size !== v.terms.length) return false;
            const common = v.terms.reduce((m, { p }) => lcm(m, p[1]), 1);
            const [a, b] = v.terms.map(({ p }) => p[0] / p[1]);
            if (common > 36) return false;
            if (level === 1) return common === Math.max(...v.terms.map(({ p }) => p[1])) && a + b <= 1;
            if (level === 2) return a + b > 1;
            if (level === 3) return v.signs[0] === '-' ? a < b : a + b > 1;
            return true;
        });
        const common = terms.reduce((m, { p }) => lcm(m, p[1]), 1);
        const expression = terms.map(({ whole, p }, i) => `${i ? ` ${signs[i - 1]} ` : ''}${mixedText(whole, p)}`).join('');
        const top = (answer[0] * common) / answer[1];
        const steps = terms.map(({ value: [n, d] }, i) => `${i ? ` ${signs[i - 1]} ` : ''}${(n * common) / d}/${common}`).join('');
        return {
            q: `계산하세요. ${expression}`,
            input: 'number', pad: 'fraction', given: { expression }, solution: show(answer), ans: show(answer),
            exp: `통분하면 ${steps} = ${top}/${common}${show(answer) === `${top}/${common}` ? '' : ` = ${show(answer)}`}이에요.${level === 3 ? ' 대분수를 가분수로 바꾸어 계산했어요.' : ''}`,
            hint: level === 3 && signs[0] === '-' ? '분수끼리 뺄 수 없으면 자연수에서 1을 분수로 바꾸어 보세요.' : '분모를 같게 만든 다음 분자끼리 계산해요. 분모끼리는 더하지 않아요.',
        };
    },
};

const wrongLine = {
    id: 'g5-wrong-line',
    name: '처음 틀린 줄 찾기',
    levels: [2, 3],
    generate: (rand, level) => {
        const at = rand.pick(level === 2 ? [2, 3] : [2, 3, 4]);
        const { f, g, a, b, x, y, common, bottom, total } = rand.until(() => {
            const pair = rand.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 6], [6, 4], [4, 5], [6, 9], [5, 6]]);
            const [p, q] = pair.map((d) => rand.pick(properFractions(d, d)));
            const shared = lcm(...pair);
            const right = [(p[0] * shared) / p[1], (q[0] * shared) / q[1]];
            // Every line after the mistake follows the wrong value correctly
            const used = at === 2 ? [p[0], q[0]] : right;
            return { f: p, g: q, a: right[0], b: right[1], x: used[0], y: used[1], common: shared, bottom: at === 3 ? shared * 2 : shared, total: used[0] + used[1] };
        }, (v) => at === 4 ? v.total !== v.common : show([v.total, v.bottom]) !== `${v.total}/${v.bottom}`);
        const last = at === 4 ? `${Math.floor(total / common) + 1} ${total % common || 1}/${common}` : `${show([total, bottom])}`;
        const lines = [`${f[0]}/${f[1]} + ${g[0]}/${g[1]}`, `= ${x}/${common} + ${y}/${common}`, `= ${total}/${bottom}`, `= ${last}`];
        const reasons = { 2: '분모를 바꾸면서 분자에는 같은 수를 곱하지 않았어요.', 3: '분모끼리는 더하지 않아요.', 4: '분수를 대분수나 기약분수로 고칠 때 틀렸어요.' };
        const choices = ['둘째 줄', '셋째 줄', '넷째 줄'];
        return {
            q: '계산이 처음으로 틀린 줄을 고르세요.',
            input: 'choice', choices,
            figure: scene(300, 190, lines.flatMap((s, i) => {
                const tokens = s.replace(/(\d+) (\d+\/\d+)/, '$1_$2').split(' ');
                return [text(34, 26 + i * 46, ['첫째', '둘째', '셋째', '넷째'][i], { size: 12 }), ...tokens.flatMap((token, k) => frac(94 + k * 46, 26 + i * 46, token.replace('_', ' '), { size: 15 }))];
            }), { mm: 70 }),
            given: { f, g, lines }, solution: choices[at - 2], ans: choices[at - 2],
            exp: `${reasons[at]} 바르게 계산하면 ${a}/${common} + ${b}/${common} = ${show([a + b, common])}이에요.`,
            hint: '바로 윗줄과 크기가 같은지 한 줄씩 확인해 보세요.',
        };
    },
};

// --- 다각형의 둘레와 넓이
const NAMES = { 3: '정삼각형', 4: '정사각형', 5: '정오각형', 6: '정육각형', 8: '정팔각형' };
const perimeter = {
    id: 'g5-perimeter',
    name: '둘레 구하기',
    levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 2) {
            const n = rand.pick([3, 5, 6, 8]);
            const side = rand.int(3, 14);
            return {
                q: `한 변이 ${side}cm인 ${NAMES[n]}의 둘레는 몇 cm일까요?`, input: 'number', unit: 'cm',
                figure: scene(220, 170, [polygonAt(110, 76, 62, n), text(110, 158, `한 변 ${side}cm`)], { mm: 50 }),
                given: { sides: range(n).map(() => side) }, solution: String(n * side), ans: `${n * side}cm`,
                exp: `변 ${n}개의 길이가 모두 같으므로 ${side} × ${n} = ${n * side}이에요.`, hint: '길이가 같은 변이 몇 개인지 세어 보세요.',
            };
        }
        const [w, h] = rand.until(() => [rand.int(4, 12), rand.int(3, 8)], ([a, b]) => a > b);
        if (level === 4) {
            const [cw, ch] = [rand.int(1, w - 2), rand.int(1, h - 2)];
            const c = 20;
            const corner = [[48, 14], [48 + (w - cw) * c, 14], [48 + (w - cw) * c, 14 + ch * c], [48 + w * c, 14 + ch * c], [48 + w * c, 14 + h * c], [48, 14 + h * c]];
            const total = 2 * (w + h);
            return {
                q: '도형의 둘레는 몇 cm일까요? 모든 각은 직각이에요.', input: 'number', unit: 'cm',
                figure: scene(w * c + 100, h * c + 46, [poly(corner, 'soft'), text(48 + (w * c) / 2, h * c + 32, `${w}cm`), text(42, 14 + (h * c) / 2, `${h}cm`, { size: 13, anchor: 'end' }), text(54 + (w - cw) * c, 14 + (ch * c) / 2, `${ch}cm`, { size: 13, anchor: 'start' })], { mm: 66, after: [line(48 + (w - cw) * c, 14, 48 + w * c, 14, 'help'), line(48 + w * c, 14, 48 + w * c, 14 + ch * c, 'help')] }),
                given: { corner: corner.map(([x, y]) => [x / c, y / c]) }, solution: String(total), ans: `${total}cm`,
                exp: `안으로 들어간 변을 밖으로 밀면 가로 ${w}cm, 세로 ${h}cm인 직사각형과 둘레가 같아요. (${w} + ${h}) × 2 = ${total}`,
                hint: '안으로 들어간 변을 밖으로 옮기면 어떤 모양이 될까요?',
            };
        }
        const isReverse = level === 3;
        const c = 20;
        const total = 2 * (w + h);
        return {
            q: isReverse ? `둘레가 ${total}cm인 직사각형의 가로가 ${w}cm예요. 세로는 몇 cm일까요?` : '모눈 한 칸의 길이는 1cm예요. 직사각형의 둘레는 몇 cm일까요?',
            input: 'number', unit: 'cm',
            figure: isReverse
                ? scene(300, 150, [rect(40, 14, 200, 100, 'soft'), text(140, 132, `${w}cm`), text(262, 64, '?', { size: 20, bold: true })], { mm: 62 })
                : scene(w * c + 40, h * c + 40, [...gridLines(0, 0, c, h + 2, w + 2), rect(c, c, w * c, h * c, 'soft', 'bold'), ...gridLines(c, c, c, h, w)], { mm: 66 }),
            given: { w, h, isReverse, total }, solution: String(isReverse ? h : total), ans: `${isReverse ? h : total}cm`,
            exp: isReverse ? `가로와 세로의 합은 ${total} ÷ 2 = ${w + h}cm예요. ${w + h} - ${w} = ${h}` : `(가로 + 세로) × 2 = (${w} + ${h}) × 2 = ${total}이에요.`,
            hint: isReverse ? '가로와 세로를 한 번씩 더하면 둘레의 얼마일까요?' : '도형을 둘러싼 선의 길이만 세어요. 칸의 수가 아니에요.',
        };
    },
};

const areaUnit = {
    id: 'g5-area-unit',
    name: '넓이의 단위',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        if (level === 1) {
            const [w, h] = [rand.int(3, 9), rand.int(2, 6)];
            const extra = rand.int(1, w - 1);
            return {
                q: '작은 정사각형 하나의 넓이는 1cm²예요. 색칠한 도형의 넓이는 몇 cm²일까요?', input: 'number', unit: 'cm²',
                figure: scene(w * 26 + 8, (h + 1) * 26 + 8, grid(4, 4, 26, h + 1, w, { soft: (r, c) => r < h || c < extra }), { mm: Math.min(70, w * 8 + 4) }),
                given: { cells: [w, h, extra] }, solution: String(w * h + extra), ans: `${w * h + extra}cm²`,
                exp: `한 줄에 ${w}칸씩 ${h}줄과 ${extra}칸이므로 ${w} × ${h} + ${extra} = ${w * h + extra}이에요.`, hint: '가득 찬 줄은 곱셈으로 한꺼번에 셀 수 있어요.',
            };
        }
        if (level === 2) {
            const items = [['공책 한 장', 'cm²'], ['지우개의 한 면', 'cm²'], ['우표 한 장', 'cm²'], ['교실 바닥', 'm²'], ['농구 경기장', 'm²'], ['우리 집 거실', 'm²'], ['제주도', 'km²'], ['우리나라', 'km²'], ['서울특별시', 'km²']];
            const [name, unit] = rand.pick(items);
            return { q: `${name}의 넓이를 나타내기에 가장 알맞은 단위를 고르세요.`, input: 'choice', choices: ['cm²', 'm²', 'km²'], given: { name }, solution: unit, ans: unit, exp: '1cm²는 손톱만 한 넓이, 1m²는 한 변이 1m인 정사각형의 넓이, 1km²는 한 변이 1km인 정사각형의 넓이예요.', hint: '한 변이 1cm, 1m, 1km인 정사각형을 떠올려 보세요.' };
        }
        const isKm = rand.bool();
        const [w, h] = [rand.int(2, 9), rand.int(2, 9)];
        const area = w * h;
        return {
            q: isKm ? `가로 ${w}km, 세로 ${h * 1000}m인 직사각형 모양 땅의 넓이는 몇 km²일까요?` : `가로 ${w}m, 세로 ${h * 100}cm인 직사각형 모양 꽃밭의 넓이는 몇 m²일까요?`,
            input: 'number', unit: isKm ? 'km²' : 'm²', given: { isKm }, solution: String(area), ans: `${area}${isKm ? 'km²' : 'm²'}`,
            exp: isKm ? `${h * 1000}m = ${h}km이므로 ${w} × ${h} = ${area}이에요.` : `${h * 100}cm = ${h}m이므로 ${w} × ${h} = ${area}이에요.`,
            hint: '두 길이의 단위를 먼저 같게 만드세요.',
        };
    },
};

const largestRectangle = {
    id: 'g5-largest-rectangle',
    name: '둘레가 같은 직사각형',
    levels: [4],
    generate: (rand) => {
        const half = rand.int(7, 20);
        const total = half * 2;
        const best = Math.floor(half / 2) * Math.ceil(half / 2);
        return {
            q: `둘레가 ${total}cm인 직사각형을 그리려고 해요. 가로와 세로가 자연수(cm)일 때 가장 넓은 직사각형의 넓이는 몇 cm²일까요?`,
            input: 'number', unit: 'cm²', given: { total }, solution: String(best), ans: `${best}cm²`,
            exp: `가로와 세로의 합은 ${half}cm예요. 두 수의 차가 가장 작은 ${Math.floor(half / 2)}cm와 ${Math.ceil(half / 2)}cm일 때 가장 넓어서 ${best}cm²예요.`,
            hint: `합이 ${half}인 두 수를 차례로 쓰고 곱해 보세요. 정사각형도 직사각형이에요.`,
        };
    },
};

const board = (points, w, h, extra, options) => {
    const c = 22;
    const at = ([x, y]) => [10 + x * c, 10 + (h - y) * c];
    return scene(w * c + 20, h * c + 20, [...gridLines(10, 10, c, h, w), poly(points.map(at), 'soft', 'bold'), ...(extra?.(at, c) ?? [])], { mm: Math.min(78, w * 6.5), ...options?.(at, c) });
};
const shoe = (points) => Math.abs(sum(points.map(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return x * ny - nx * y;
}))) / 2;

const slantArea = {
    id: 'g5-slant-area',
    name: '평행사변형과 삼각형의 넓이',
    levels: [1, 2, 3],
    generate: (rand, level) => {
        const isTriangle = level === 3 || (level === 2 && rand.bool());
        const { b, h, shift } = rand.until(() => ({ b: rand.int(3, 8), h: rand.int(2, 6), shift: rand.int(1, 4) }), (v) => !isTriangle || (v.b * v.h) % 2 === 0);
        // The top of the level 3 triangle is outside the base
        const top = level === 3 ? b + shift : Math.min(shift, b);
        const points = isTriangle ? [[1, 1], [1 + b, 1], [1 + top, 1 + h]] : [[1, 1], [1 + b, 1], [1 + b + shift, 1 + h], [1 + shift, 1 + h]];
        const area = shoe(points);
        const width = Math.max(...points.map(([x]) => x)) + 1;
        const name = isTriangle ? '삼각형' : '평행사변형';
        const foot = isTriangle ? 1 + top : 1 + shift;
        return {
            q: `모눈 한 칸의 길이는 1cm예요. ${name}의 넓이는 몇 cm²일까요?`, input: 'number', unit: 'cm²',
            figure: board(points, width, h + 2, undefined, (at) => ({ help: [line(...at([foot, 1]), ...at([foot, 1 + h]), 'help'), ...(level === 3 ? [line(...at([1 + b, 1]), ...at([foot, 1]), 'help')] : [])] })),
            given: { points }, solution: String(area), ans: `${area}cm²`,
            exp: isTriangle ? `밑변 ${b}cm, 높이 ${h}cm이므로 ${b} × ${h} ÷ 2 = ${area}이에요.${level === 3 ? ' 높이는 삼각형 밖에 있을 수도 있어요.' : ''}` : `밑변 ${b}cm, 높이 ${h}cm이므로 ${b} × ${h} = ${area}이에요.`,
            hint: '높이는 비스듬한 변이 아니라 밑변과 직각으로 만나는 길이예요.',
        };
    },
};

const trapezoidRhombus = {
    id: 'g5-trapezoid-rhombus',
    name: '사다리꼴과 마름모의 넓이',
    levels: [2, 3, 4],
    generate: (rand, level) => {
        const isRhombus = rand.bool();
        if (level === 4) {
            const [a, b] = rand.until(() => [rand.int(3, 12), rand.int(5, 15)], ([x, y]) => x < y);
            const h = rand.int(2, 6) * 2;
            const area = isRhombus ? (b * h) / 2 : ((a + b) * h) / 2;
            return {
                q: isRhombus ? `넓이가 ${area}cm²인 마름모의 한 대각선이 ${b}cm예요. 다른 대각선은 몇 cm일까요?` : `윗변 ${a}cm, 아랫변 ${b}cm인 사다리꼴의 넓이가 ${area}cm²예요. 높이는 몇 cm일까요?`,
                input: 'number', unit: 'cm', given: { area, bases: isRhombus ? [b, 0] : [a, b] }, solution: String(h), ans: `${h}cm`,
                exp: isRhombus ? `${area} × 2 ÷ ${b} = ${h}이에요.` : `${area} × 2 ÷ (${a} + ${b}) = ${h}이에요.`, hint: '넓이를 2배 하면 어떤 도형의 넓이가 될까요?',
            };
        }
        const { a, b, h, s } = rand.until(() => ({ a: rand.int(2, 5), b: rand.int(4, 9), h: rand.int(2, 6), s: rand.int(0, 3) }), (v) => v.a < v.b && ((v.a + v.b) * v.h) % 2 === 0 && (level === 2 || v.s > 0));
        const [p, q] = [rand.int(2, 5), rand.int(1, 3)];
        const points = isRhombus ? [[1 + p, 1], [1 + 2 * p, 1 + q], [1 + p, 1 + 2 * q], [1, 1 + q]] : [[1, 1], [1 + b, 1], [1 + s + a, 1 + h], [1 + s, 1 + h]];
        const area = shoe(points);
        const [w, tall] = [Math.max(...points.map(([x]) => x)) + 1, Math.max(...points.map(([, y]) => y)) + 1];
        return {
            q: `모눈 한 칸의 길이는 1cm예요. ${isRhombus ? '마름모' : '사다리꼴'}의 넓이는 몇 cm²일까요?`, input: 'number', unit: 'cm²',
            figure: board(points, w, tall, undefined, (at) => ({
                help: isRhombus ? [rect(...at([1, 1 + 2 * q]), 2 * p * 22, 2 * q * 22, 'none', 'help')] : [line(...at([1 + s, 1]), ...at([1 + s, 1 + h]), 'help'), line(...at([1 + s, 1 + h]), ...at([1 + b, 1]), 'help')],
            })),
            given: { points }, solution: String(area), ans: `${area}cm²`,
            exp: isRhombus ? `두 대각선이 ${2 * p}cm, ${2 * q}cm이므로 ${2 * p} × ${2 * q} ÷ 2 = ${area}이에요.` : `(${a} + ${b}) × ${h} ÷ 2 = ${area}이에요.`,
            hint: isRhombus ? '마름모를 둘러싼 직사각형의 넓이와 견주어 보세요.' : '삼각형 두 개로 나누거나, 똑같은 사다리꼴을 하나 더 붙여 보세요.',
        };
    },
};

export const units51 = {
    '/grade/5/mixed-arithmetic': [firstStep, mixedStory, bracket],
    '/grade/5/factors-multiples': [allDivisors, multipleTable, squareTile, meetAgain],
    '/grade/5/rules': [growing, ruleTable, ruleFormula, ruleTalk],
    '/grade/5/reduction': [samePaint, lowestTerms, commonDenominator, compareFractions, between],
    '/grade/5/fraction-arithmetic': [barSum, fractionSum, wrongLine],
    '/grade/5/area': [perimeter, areaUnit, slantArea, trapezoidRhombus, largestRectangle],
};
