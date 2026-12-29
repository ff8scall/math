// Exact numbers for the generators: fractions as [n, d], decimals as whole numbers of 1/10^k
export const range = (n, from = 0) => Array.from({ length: n }, (_, i) => i + from);
export const sum = (list) => list.reduce((total, n) => total + n, 0);
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const lcm = (a, b) => (a / gcd(a, b)) * b;
export const reduce = ([n, d]) => [n / gcd(n, d), d / gcd(n, d)];
export const add = ([a, b], [c, d]) => reduce([a * d + c * b, b * d]);
export const subtract = ([a, b], [c, d]) => reduce([a * d - c * b, b * d]);
export const multiply = ([a, b], [c, d]) => reduce([a * c, b * d]);
export const divide = ([a, b], [c, d]) => reduce([a * d, b * c]);
// 17/12 -> '1 5/12', 6/3 -> '2'
export const show = (fraction) => {
    const [n, d] = reduce(fraction);
    const whole = Math.floor(n / d);
    if (n % d === 0) return String(whole);
    return whole ? `${whole} ${n % d}/${d}` : `${n}/${d}`;
};
// 1234, 2 -> '12.34' without zeros at the end
export const decimal = (n, places) => String(Number((n / 10 ** places).toFixed(places)));
export const divisors = (n) => range(n, 1).filter((d) => n % d === 0);
export const properFractions = (low, high) => range(high - low + 1, low).flatMap((d) => range(d - 1, 1).filter((n) => gcd(n, d) === 1).map((n) => [n, d]));
// Choices in a new order, the right one first in the list
export const mixChoices = (rand, right, others, count = 4) => {
    const wrong = [...new Set(others.map(String))].filter((other) => other !== String(right));
    return rand.shuffle([String(right), ...wrong.slice(0, count - 1)]);
};
