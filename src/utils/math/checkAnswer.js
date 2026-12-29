// Compares what a child typed with the stored answer by value, so 2/4 and 1/2,
// 1 3/4 and 7/4, "12개" and "12" are all accepted.
const UNITS = /(시간|분|초|개|명|권|장|자루|마리|송이|대|병|원|도|°|점|번|배|쪽|cm[²³]?|mm|m[²³]?|km[²]?|kg|g|mL|ml|L|%)$/;

const toNumber = (text) => {
    const fraction = text.match(/^(?:(\d+)(?:\s*과\s*|\s*와\s*|\s+))?(\d+)\s*\/\s*(\d+)$/);
    if (fraction) {
        const [, whole = 0, numerator, denominator] = fraction;
        return Number(denominator) === 0 ? NaN : Number(whole) + Number(numerator) / Number(denominator);
    }
    return /^(\d+(\.\d*)?|\.\d+)$/.test(text) ? Number(text) : NaN;
};

const toRatio = (text) => {
    const match = text.match(/^(\d+)\s*:\s*(\d+)$/);
    return match ? Number(match[1]) / Number(match[2]) : NaN;
};

const splitParts = (text) => String(text)
    .trim()
    .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
    .replace(/(…|\.{2,}|나머지|시간|시(?!간)|분(?=\s*\d))/g, ',')
    .split(',')
    // An answer such as 원 or kg is a word of its own, not the unit of a number
    .map((part) => part.trim().replace(UNITS, '').trim() || part.trim())
    .filter(Boolean);

const isSamePart = (a, b, exact) => {
    if (a.replace(/\s+/g, ' ') === b) return true;
    if (exact) return a.replace(/\s/g, '') === b.replace(/\s/g, '') && !b.includes(' ');
    const isClose = (x, y) => Math.abs(x - y) < 1e-9;
    return isClose(toNumber(a), toNumber(b)) || isClose(toRatio(a), toRatio(b));
};

// ordered: false accepts "find all" answers in any order
// exact: true requires the written form itself, such as a ratio in lowest terms
export const isSameAnswer = (input, answer, { ordered = true, exact = false } = {}) => {
    // 8:40 is a common way to write a time, but means a ratio elsewhere
    const isTime = /\d시(?!간)/.test(answer);
    let given = splitParts(isTime ? String(input).replace(':', ',') : input);
    let expected = splitParts(answer);
    if (given.length === 0 || given.length !== expected.length) return false;
    if (!ordered) {
        given = [...given].sort();
        expected = [...expected].sort();
    }
    return expected.every((part, i) => isSamePart(given[i], part, exact));
};
