// Calculation problems by grade, shared by worksheets and quizzes.
// generate(advanced) returns { text, ans }. levels names the basic and the advanced version.
import { rand, math } from './problemUtils.js';

const { gcd } = math;

// 7/4 -> "1 3/4". Grade 4 has not learned reducing yet, so it can be turned off.
export const toMixed = (numerator, denominator, reduce = true) => {
    const g = reduce ? gcd(numerator, denominator) : 1;
    const n = numerator / g;
    const d = denominator / g;
    const whole = Math.floor(n / d);
    const rest = n % d;
    if (rest === 0) return String(whole);
    return whole > 0 ? `${whole} ${rest}/${d}` : `${rest}/${d}`;
};

// Decimals are kept as integers so 0.1 + 0.2 never prints as 0.30000000000000004
export const toDecimal = (scaled, places) => String(Number((scaled / 10 ** places).toFixed(places)));

const until = (make, accept) => {
    let value = make();
    while (!accept(value)) value = make();
    return value;
};

const properFraction = (denominators) => {
    const d = rand.pick(denominators);
    return [until(() => rand.int(1, d - 1), (n) => gcd(n, d) === 1), d];
};

const ones = (n) => n % 10;
const tens = (n) => Math.floor(n / 10) % 10;

const add = (a, b) => ({ text: `${a} + ${b}`, ans: String(a + b) });
const subtract = (a, b) => ({ text: `${a} - ${b}`, ans: String(a - b) });
const multiply = (a, b) => ({ text: `${a} × ${b}`, ans: String(a * b) });
const divide = (divisor, quotient, remainder = 0) => ({
    text: `${divisor * quotient + remainder} ÷ ${divisor}`,
    ans: remainder ? `${quotient}…${remainder}` : String(quotient),
});

// Two fractions with different denominators; mixed numbers when advanced
const unlikeFractions = (advanced) => {
    const pool = advanced ? [3, 4, 5, 6, 8, 9, 10, 12] : [2, 3, 4, 5, 6, 8];
    const [n1, d1] = properFraction(pool);
    const [n2, d2] = properFraction(pool.filter((d) => d !== d1));
    const w1 = advanced ? rand.int(1, 4) : 0;
    const w2 = advanced ? rand.int(1, 3) : 0;
    return [[n1 + w1 * d1, d1], [n2 + w2 * d2, d2]];
};

export const calcTopics = {
    1: [
        {
            id: 'addition',
            label: '덧셈',
            levels: ['한 자리 수의 덧셈', '받아올림이 없는 두 자리 수의 덧셈'],
            generate: (advanced) => {
                if (!advanced) return add(rand.int(1, 9), rand.int(1, 9));
                // Two-digit numbers without carrying
                const a = rand.int(11, 88);
                return add(a, until(() => rand.int(1, 88), (v) => ones(a) + ones(v) <= 9 && tens(a) + tens(v) <= 9));
            },
            variants: [{ id: 'within-9', label: '합이 9까지인 덧셈', generate: () => { const total = rand.int(2, 9); const a = rand.int(0, total); return add(a, total - a); } }],
        },
        {
            id: 'subtraction',
            label: '뺄셈',
            levels: ['한 자리 수를 빼는 뺄셈', '받아내림이 없는 두 자리 수의 뺄셈'],
            generate: (advanced) => {
                if (!advanced) {
                    const b = rand.int(1, 9);
                    return subtract(b + rand.int(1, 9), b);
                }
                // Two-digit numbers without borrowing
                const a = rand.int(21, 99);
                return subtract(a, until(() => rand.int(10, a - 1), (v) => ones(v) <= ones(a)));
            },
            variants: [{ id: 'within-9', label: '9까지의 수의 뺄셈', generate: () => { const a = rand.int(1, 9); return subtract(a, rand.int(0, a)); } }],
        },
        {
            id: 'three-numbers',
            label: '세 수의 계산',
            levels: ['한 자리 수 안에서', '10을 만들어 더하기'],
            generate: (advanced) => {
                if (advanced) {
                    // Two of the three numbers always make 10
                    const pair = rand.int(1, 9);
                    const parts = rand.shuffle([pair, 10 - pair, rand.int(1, 9)]);
                    return { text: parts.join(' + '), ans: String(parts[0] + parts[1] + parts[2]) };
                }
                const [a, b, c] = [rand.int(1, 3), rand.int(1, 3), rand.int(1, 3)];
                return rand.bool()
                    ? { text: `${a} + ${b} + ${c}`, ans: String(a + b + c) }
                    : { text: `${a + b + c} - ${b} - ${c}`, ans: String(a) };
            },
        },
    ],
    2: [
        {
            id: 'addition',
            label: '덧셈',
            levels: ['두 자리 수의 덧셈', '받아올림이 있는 덧셈'],
            generate: (advanced) => {
                const a = until(() => rand.int(11, 89), (v) => ones(v) !== 0);
                return add(a, until(() => rand.int(11, 89), (v) => !advanced || ones(a) + ones(v) >= 10));
            },
        },
        {
            id: 'subtraction',
            label: '뺄셈',
            levels: ['두 자리 수의 뺄셈', '받아내림이 있는 뺄셈'],
            generate: (advanced) => {
                const a = until(() => rand.int(31, 98), (v) => ones(v) !== 9);
                return subtract(a, until(() => rand.int(11, a - 1), (v) => !advanced || ones(v) > ones(a)));
            },
        },
        {
            id: 'multiplication',
            label: '곱셈구구',
            levels: ['2단부터 5단까지', '6단부터 9단까지'],
            generate: (advanced) => multiply(advanced ? rand.int(6, 9) : rand.int(2, 5), rand.int(1, 9)),
            variants: [2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ id: `table-${n}`, label: `${n}단만`, generate: () => multiply(n, rand.int(1, 9)) })),
        },
    ],
    3: [
        {
            id: 'addition',
            label: '덧셈',
            levels: ['세 자리 수의 덧셈', '받아올림이 있는 덧셈'],
            generate: (advanced) => {
                const a = until(() => rand.int(101, 899), (v) => ones(v) !== 0);
                return add(a, until(() => rand.int(101, 899), (v) => !advanced || ones(a) + ones(v) >= 10));
            },
        },
        {
            id: 'subtraction',
            label: '뺄셈',
            levels: ['세 자리 수의 뺄셈', '받아내림이 있는 뺄셈'],
            generate: (advanced) => {
                const a = until(() => rand.int(301, 989), (v) => ones(v) !== 9);
                return subtract(a, until(() => rand.int(101, a - 1), (v) => !advanced || ones(v) > ones(a)));
            },
        },
        {
            id: 'multiplication',
            label: '곱셈',
            levels: ['(두 자리 수) × (한 자리 수)', '(두 자리 수) × (두 자리 수), (세 자리 수) × (한 자리 수)'],
            generate: (advanced) => {
                if (!advanced) return multiply(rand.int(11, 99), rand.int(2, 9));
                return rand.bool()
                    ? multiply(rand.int(11, 99), rand.int(11, 99))
                    : multiply(rand.int(101, 999), rand.int(2, 9));
            },
        },
        {
            id: 'division',
            label: '나눗셈',
            levels: ['나머지가 없는 나눗셈', '나머지가 있는 나눗셈'],
            generate: (advanced) => {
                const divisor = rand.int(2, 9);
                return advanced
                    ? divide(divisor, rand.int(11, 40), rand.int(1, divisor - 1))
                    : divide(divisor, rand.int(2, 9));
            },
            variants: [{ id: 'two-digit', label: '몫이 두 자리 수, 나머지 없음', generate: () => { const divisor = rand.int(2, 9); return divide(divisor, rand.int(11, Math.floor(99 / divisor))); } }],
        },
    ],
    4: [
        {
            id: 'multiplication',
            label: '곱셈',
            levels: ['(세 자리 수) × (두 자리 수) 기본', '(세 자리 수) × (두 자리 수) 큰 수'],
            generate: (advanced) => multiply(rand.int(101, advanced ? 999 : 399), rand.int(11, advanced ? 99 : 39)),
        },
        {
            id: 'division',
            label: '나눗셈',
            levels: ['두 자리 수로 나누기, 나머지 없음', '두 자리 수로 나누기, 나머지 있음'],
            generate: (advanced) => {
                const divisor = rand.int(11, advanced ? 32 : 39);
                return divide(divisor, rand.int(4, advanced ? 30 : 12), advanced ? rand.int(1, divisor - 1) : 0);
            },
        },
        {
            id: 'fraction',
            label: '분수의 덧셈과 뺄셈',
            levels: ['분모가 같은 진분수', '분모가 같은 대분수'],
            generate: (advanced) => {
                const d = rand.int(4, 12);
                const mixed = (n) => toMixed(n, d, false);
                const b = rand.int(1, d - 1) + (advanced ? d : 0);
                if (rand.bool()) {
                    const a = rand.int(1, d - 1) + (advanced ? d : 0);
                    return { text: `${mixed(a)} + ${mixed(b)}`, ans: mixed(a + b) };
                }
                const a = until(() => b + rand.int(1, advanced ? 2 * d : d), (v) => v % d !== 0 && (advanced || v < 2 * d));
                return { text: `${mixed(a)} - ${mixed(b)}`, ans: mixed(a - b) };
            },
        },
        {
            id: 'decimal',
            label: '소수의 덧셈과 뺄셈',
            levels: ['소수 한 자리 수', '소수 두 자리 수'],
            generate: (advanced) => {
                const places = advanced ? 2 : 1;
                const [low, high] = advanced ? [101, 999] : [11, 99];
                const b = rand.int(low, high - 10);
                const a = rand.int(b + 1, high);
                return rand.bool()
                    ? { text: `${toDecimal(a, places)} + ${toDecimal(b, places)}`, ans: toDecimal(a + b, places) }
                    : { text: `${toDecimal(a, places)} - ${toDecimal(b, places)}`, ans: toDecimal(a - b, places) };
            },
        },
    ],
    5: [
        {
            id: 'mixed',
            label: '자연수의 혼합 계산',
            levels: ['괄호가 없는 계산', '괄호가 있는 계산'],
            generate: (advanced) => {
                const [a, b, c] = [rand.int(2, 9), rand.int(2, 9), rand.int(2, 9)];
                if (advanced) {
                    const product = a * (b + c);
                    const rest = rand.int(3, 30);
                    return rand.bool()
                        ? { text: `${product + rest} - ${a} × (${b} + ${c})`, ans: String(rest) }
                        : { text: `${product} ÷ (${b} + ${c}) + ${rest}`, ans: String(a + rest) };
                }
                const rest = rand.int(5, 30);
                return rand.bool()
                    ? { text: `${a * b + rest} - ${a} × ${b}`, ans: String(rest) }
                    : { text: `${c} + ${a * b} ÷ ${b}`, ans: String(c + a) };
            },
        },
        {
            id: 'fraction-addition',
            label: '분수의 덧셈',
            levels: ['진분수', '대분수'],
            generate: (advanced) => {
                const [[n1, d1], [n2, d2]] = unlikeFractions(advanced);
                return { text: `${toMixed(n1, d1)} + ${toMixed(n2, d2)}`, ans: toMixed(n1 * d2 + n2 * d1, d1 * d2) };
            },
        },
        {
            id: 'fraction-subtraction',
            label: '분수의 뺄셈',
            levels: ['진분수', '대분수'],
            generate: (advanced) => {
                const [[n1, d1], [n2, d2]] = unlikeFractions(advanced).sort((x, y) => y[0] / y[1] - x[0] / x[1]);
                return { text: `${toMixed(n1, d1)} - ${toMixed(n2, d2)}`, ans: toMixed(n1 * d2 - n2 * d1, d1 * d2) };
            },
        },
        {
            id: 'fraction-multiplication',
            label: '분수의 곱셈',
            levels: ['진분수', '대분수'],
            generate: (advanced) => {
                const [[n1, d1], [n2, d2]] = unlikeFractions(advanced);
                return { text: `${toMixed(n1, d1)} × ${toMixed(n2, d2)}`, ans: toMixed(n1 * n2, d1 * d2) };
            },
        },
        {
            id: 'decimal-multiplication',
            label: '소수의 곱셈',
            levels: ['1보다 작은 소수', '1보다 큰 소수'],
            generate: (advanced) => {
                const a = until(() => rand.int(advanced ? 11 : 2, advanced ? 99 : 9), (v) => ones(v) !== 0);
                const b = until(() => rand.int(advanced ? 11 : 2, advanced ? 99 : 9), (v) => ones(v) !== 0);
                return { text: `${toDecimal(a, 1)} × ${toDecimal(b, 1)}`, ans: toDecimal(a * b, 2) };
            },
        },
    ],
    6: [
        {
            id: 'fraction-division',
            label: '분수의 나눗셈',
            levels: ['진분수', '대분수'],
            generate: (advanced) => {
                const [[n1, d1], [n2, d2]] = unlikeFractions(advanced);
                if (!advanced && rand.bool()) {
                    const k = rand.int(2, 6);
                    return { text: `${toMixed(n1, d1)} ÷ ${k}`, ans: toMixed(n1, d1 * k) };
                }
                return { text: `${toMixed(n1, d1)} ÷ ${toMixed(n2, d2)}`, ans: toMixed(n1 * d2, d1 * n2) };
            },
        },
        {
            id: 'decimal-division',
            label: '소수의 나눗셈',
            levels: ['몫이 자연수인 나눗셈', '몫이 소수인 나눗셈'],
            generate: (advanced) => {
                if (advanced) {
                    const divisor = until(() => rand.int(12, 49), (v) => ones(v) !== 0);
                    const quotient = until(() => rand.int(11, 99), (v) => ones(v) !== 0);
                    return { text: `${toDecimal(divisor * quotient, 2)} ÷ ${toDecimal(divisor, 1)}`, ans: toDecimal(quotient, 1) };
                }
                const divisor = rand.int(2, 9);
                const quotient = rand.int(2, 15);
                return { text: `${toDecimal(divisor * quotient, 1)} ÷ ${toDecimal(divisor, 1)}`, ans: String(quotient) };
            },
        },
        {
            id: 'proportion',
            label: '비례식',
            levels: ['작은 수', '큰 수'],
            generate: (advanced) => {
                const [a, b] = until(() => [rand.int(2, 9), rand.int(2, 9)], ([x, y]) => gcd(x, y) === 1);
                const k = rand.int(2, advanced ? 15 : 6);
                // The blank is inside the text, so no "= ?" may follow it
                return rand.bool()
                    ? { text: `${a} : ${b} = ${a * k} : □`, ans: String(b * k), hasBlank: true }
                    : { text: `${a} : ${b} = □ : ${b * k}`, ans: String(a * k), hasBlank: true };
            },
        },
    ],
};

export const generateCalc = (grade, topicId, advanced = false) =>
    calcTopics[grade].find((topic) => topic.id === topicId).generate(advanced);
