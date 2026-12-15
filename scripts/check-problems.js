// Generates thousands of problems and fails when one is wrong or unreadable.
// Runs before every build: `npm run check`.
import { getWorksheetTopics, makeSheet } from '../src/data/worksheetTopics.js';
import process from 'node:process';
import { calcTopics } from '../src/utils/math/calcProblems.js';
import { templatesByGrade, fillTemplate, generateProblemSet } from '../src/utils/math/wordProblemGenerator.js';
import { getQuizTopics, generateQuestion } from '../src/data/quizTopics.js';
import { countDefenseProblems, generateDefenseProblem } from '../src/data/defenseProblems.js';
import { isSameAnswer } from '../src/utils/math/checkAnswer.js';

const ROUNDS = 300;
const GRADES = [1, 2, 3, 4, 5, 6];
const failures = new Map();
let checked = 0;

const fail = (where, reason, sample) => {
    const key = `${where}: ${reason}`;
    if (!failures.has(key)) failures.set(key, sample);
};

// --- An exact fraction calculator that shares no code with the generators
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const frac = (n, d = 1) => {
    const g = gcd(n, d) || 1;
    return d < 0 ? [-n / g, -d / g] : [n / g, d / g];
};
const OPERATORS = {
    '+': ([a, b], [c, d]) => frac(a * d + c * b, b * d),
    '-': ([a, b], [c, d]) => frac(a * d - c * b, b * d),
    '×': ([a, b], [c, d]) => frac(a * c, b * d),
    '÷': ([a, b], [c, d]) => frac(a * d, b * c),
};
const parseNumber = (token) => {
    const mixed = token.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);
    if (mixed) return frac(Number(mixed[1] ?? 0) * Number(mixed[3]) + Number(mixed[2]), Number(mixed[3]));
    const places = token.split('.')[1]?.length ?? 0;
    return frac(Math.round(Number(token) * 10 ** places), 10 ** places);
};
const evaluate = (expression) => {
    const tokens = expression.match(/\d+ \d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|[-+×÷()]/g);
    const atom = () => {
        const token = tokens.shift();
        if (token !== '(') return parseNumber(token);
        const value = sum();
        tokens.shift();
        return value;
    };
    const chain = (next, operators) => {
        let value = next();
        while (operators.includes(tokens[0])) value = OPERATORS[tokens.shift()](value, next());
        return value;
    };
    const product = () => chain(atom, ['×', '÷']);
    const sum = () => chain(product, ['+', '-']);
    return sum();
};
const isEqual = (a, b) => a[0] === b[0] && a[1] === b[1];

const isRight = (text, ans) => {
    if (text.includes('□')) {
        const [a, b, c, d] = text.replace('□', ans).split(/[:=]/).map(Number);
        return a * d === b * c;
    }
    const [quotient, remainder] = ans.split('…');
    if (remainder === undefined) return isEqual(evaluate(text), parseNumber(ans));
    const [dividend, divisor] = text.split(' ÷ ').map(Number);
    return dividend === divisor * quotient + Number(remainder) && Number(remainder) < divisor;
};

// --- Sentences
const BROKEN = /undefined|NaN|Infinity|null|\[object|\$\{|\d\.\d{5,}/;
const checkText = (where, ...texts) => {
    for (const text of texts) {
        if (!String(text ?? '').trim() || BROKEN.test(text)) fail(where, 'broken text', text);
    }
};
const checkAnswer = (where, question, ans, options) => {
    checkText(where, question, ans);
    if (/^-/.test(ans)) fail(where, 'negative answer', `${question} => ${ans}`);
    if (!isSameAnswer(ans, ans, options)) fail(where, 'the stored answer is not accepted', `${question} => ${ans}`);
    checked += 1;
};
const checkChoices = (where, choices, ans) => {
    if (new Set(choices).size !== choices.length) fail(where, 'duplicate choices', choices.join(' | '));
    if (!choices.includes(ans)) fail(where, 'answer missing from choices', `${choices.join(' | ')} => ${ans}`);
};

for (const grade of GRADES) {
    for (const topic of calcTopics[grade]) {
        for (const advanced of [false, true]) {
            const where = `calc ${grade}/${topic.id}/${advanced ? 'advanced' : 'basic'}`;
            for (let i = 0; i < ROUNDS; i++) {
                const { text, ans } = topic.generate(advanced);
                checkAnswer(where, text, ans);
                if (!isRight(text, ans)) fail(where, 'wrong answer', `${text} => ${ans}`);
            }
        }
    }

    for (const topic of getQuizTopics(grade)) {
        const where = `quiz ${grade}/${topic.id}`;
        for (let i = 0; i < ROUNDS; i++) {
            const { q, ans, exp, choices, exact, ordered } = generateQuestion(topic);
            checkText(where, exp);
            checkAnswer(where, q, ans, { exact, ordered });
            if (choices) checkChoices(where, choices, ans);
            const expression = q.match(/^([\d ./+\-×÷()]+) = \?$/)?.[1];
            if (expression && !isRight(expression, ans)) fail(where, 'wrong answer', `${q} => ${ans}`);
        }
    }

    for (const [i, template] of templatesByGrade[grade].entries()) {
        const where = `word ${grade}/#${i + 1} ${template.skill ?? ''} (${template.difficulty})`;
        for (let round = 0; round < ROUNDS; round++) {
            const { q, ans, exp } = fillTemplate(template);
            checkText(where, exp);
            checkAnswer(where, q, String(ans));
        }
    }

    for (let i = 0; i < countDefenseProblems(grade); i++) {
        const where = `defense ${grade}/#${i + 1}`;
        for (let round = 0; round < ROUNDS; round++) {
            const p = generateDefenseProblem(grade, i);
            checkText(where, p.hint);
            checkAnswer(where, p.text, p.answer);
            checkChoices(where, p.goalOptions, p.goal);
            checkChoices(where, p.conditionOptions, p.condition);
        }
    }

    for (const topic of getWorksheetTopics(grade)) {
        for (const level of topic.levels) {
            const where = `worksheet ${grade}/${topic.id} (${level.id})`;
            const sheet = makeSheet([level.make], 30);
            if (sheet.length !== 30) fail(where, 'too few problems', sheet.length);
            for (const { q, text, ans, choices } of sheet) {
                checkAnswer(where, q ?? text, String(ans));
                if (choices) checkChoices(where, choices, ans);
            }
        }
    }

    for (const difficulty of ['basic', 'advanced', 'mixed']) {
        if (generateProblemSet(grade, difficulty, 20).length !== 20) fail(`word set ${grade}`, 'too few problems', difficulty);
    }
}

// --- What children may type: [input, answer, accepted, options]
const INPUTS = [
    ['12개', '12', true], [' 12 ', '12', true], ['13', '12', false], ['', '12', false],
    ['2/4', '1/2', true], ['7/4', '1 3/4', true], ['1과 3/4', '1 3/4', true], ['0.5', '1/2', true], ['13/4', '1 3/4', false],
    ['1200', '1,200', true], ['1,200', '1200', true], ['0.50', '0.5', true],
    ['12...3', '12…3', true], ['12 나머지 3', '12…3', true], ['12', '12…3', false], ['3…12', '12…3', false],
    ['3시30분', '3시 30분', true], ['3:30', '3시 30분', true], ['3시', '3시 30분', false], ['3:5', '3시 50분', false],
    ['4:6', '2:3', true], ['4:6', '2:3', false, { exact: true }], ['2 : 3', '2:3', true, { exact: true }],
    ['6, 1, 2, 3', '1, 2, 3, 6', true, { ordered: false }], ['1, 2, 3', '1, 2, 3, 6', false, { ordered: false }],
];
for (const [input, answer, accepted, options] of INPUTS) {
    if (isSameAnswer(input, answer, options) !== accepted) fail('checkAnswer', `"${input}" for "${answer}" should be ${accepted ? 'accepted' : 'rejected'}`, '');
}

if (failures.size > 0) {
    console.error(`❌ Problem check failed (${failures.size}):`);
    for (const [key, sample] of failures) console.error(`- ${key}\n    ${String(sample).replace(/\n/g, ' / ')}`);
    process.exit(1);
}
console.log(`✅ Checked ${checked.toLocaleString('en')} generated problems`);
