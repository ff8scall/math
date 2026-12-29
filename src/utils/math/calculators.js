import { gcd, lcm, reduce, sum } from '../../problems/numbers.js';

// Division ladder: first the primes that divide every number, then (for three numbers)
// the primes that still divide two of them. Only the first kind belongs to the GCD.
export const divisionLadder = (numbers) => {
    const rows = [];
    let current = numbers;
    const nextPrime = (count) => {
        for (let p = 2; p <= Math.max(...current); p += 1) {
            if (current.filter((n) => n % p === 0).length >= count) return p;
        }
        return null;
    };
    for (const count of [numbers.length, 2]) {
        for (let p = nextPrime(count); p !== null; p = nextPrime(count)) {
            rows.push({ divisor: p, numbers: current, isCommon: count === numbers.length });
            current = current.map((n) => (n % p === 0 ? n / p : n));
        }
        if (numbers.length === 2) break;
    }
    return { rows, last: current };
};

export const gcdOf = (numbers) => numbers.reduce((a, b) => gcd(a, b));
export const lcmOf = (numbers) => numbers.reduce((a, b) => lcm(a, b));

const write = ([n, d]) => `${n}/${d}`;
export const writeMixed = ([n, d]) => {
    const [top, bottom] = reduce([Math.abs(n), d]);
    const sign = n < 0 ? '-' : '';
    if (top % bottom === 0) return `${sign}${top / bottom}`;
    const whole = Math.floor(top / bottom);
    return `${sign}${whole ? `${whole} ` : ''}${top % bottom}/${bottom}`;
};

// a, b = [whole, numerator, denominator]; every step is [name, sentence]
export const calculateFractions = (a, op, b) => {
    const parts = [a, b];
    let [x, y] = parts.map(([w, n, d]) => [w * d + n, d]);
    if (op === '÷' && y[0] === 0) return null;
    const steps = [];
    const changed = parts.flatMap(([w, n, d], i) => {
        if (w === 0) return [];
        return [n === 0 ? `${w} = ${write([[x, y][i][0], d])}` : `${w} ${n}/${d} = ${write([x, y][i])}`];
    });
    if (changed.length) steps.push(['가분수로 바꾸기', changed.join(',  ')]);

    let result;
    if (op === '+' || op === '-') {
        const bottom = lcm(x[1], y[1]);
        const same = [x, y].map(([n, d]) => [n * (bottom / d), bottom]);
        if (x[1] !== y[1]) steps.push(['통분하기', `분모를 ${x[1]}과 ${y[1]}의 최소공배수 ${bottom}로 같게 합니다.  ${write(x)} = ${write(same[0])},  ${write(y)} = ${write(same[1])}`]);
        [x, y] = same;
        result = [op === '+' ? sum([x[0], y[0]]) : x[0] - y[0], bottom];
        steps.push([op === '+' ? '분자끼리 더하기' : '분자끼리 빼기', `${write(x)} ${op} ${write(y)} = ${write(result)}`]);
    } else {
        if (op === '÷') {
            steps.push(['곱셈으로 바꾸기', `나누는 수의 분모와 분자를 바꾸어 곱합니다.  ${write(x)} ÷ ${write(y)} = ${write(x)} × ${write([y[1], y[0]])}`]);
            y = [y[1], y[0]];
        }
        result = [x[0] * y[0], x[1] * y[1]];
        steps.push(['분모끼리, 분자끼리 곱하기', `${write(x)} × ${write(y)} = ${write(result)}`]);
    }
    const divisor = gcd(Math.abs(result[0]), result[1]);
    if (divisor > 1 && result[0] !== 0) {
        const small = [result[0] / divisor, result[1] / divisor];
        steps.push(['약분하기', `분모와 분자를 최대공약수 ${divisor}로 나눕니다.  ${write(result)} = ${small[1] === 1 ? small[0] : write(small)}`]);
        result = small;
    }
    if (Math.abs(result[0]) > result[1] && result[1] > 1) steps.push(['대분수로 나타내기', `${write(result)} = ${writeMixed(result)}`]);
    return { steps, answer: writeMixed(result), decimal: result[0] / result[1], isNegative: result[0] < 0 };
};
