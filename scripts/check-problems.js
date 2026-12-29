// Generates thousands of problems and fails when one is wrong or unreadable.
// Runs before every build: `npm run check`.
import { getWorksheetTopics, makeSheet } from '../src/data/worksheetTopics.js';
import process from 'node:process';
import { calcTopics } from '../src/utils/math/calcProblems.js';
import { templatesByGrade, fillTemplate, generateProblemSet } from '../src/utils/math/wordProblemGenerator.js';
import { getQuizTopics, generateQuestion } from '../src/data/quizTopics.js';
import { countDefenseProblems, generateDefenseProblem } from '../src/data/defenseProblems.js';
import { isSameAnswer } from '../src/utils/math/checkAnswer.js';
import { getUnitLevels, makeProblem, makeRound, playUnits, problemFromKey } from '../src/problems/index.js';
import { outsideOf, trapsOf, verifiers } from './verify/play.js';
import { grade } from '../src/problems/grade.js';
import { unitSummaries } from '../src/problems/summary.js';

// One part only: `base` for everything but the picture problems, `4` for the picture
// problems of a grade, `g2-pat` for those whose id starts with it. check-all.js runs all parts.
const ONLY = process.argv[2];
const ROUNDS = 300;
const GRADES = ONLY && ONLY !== 'base' ? [] : [1, 2, 3, 4, 5, 6];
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
            if (q.includes('작은 쪽') && q.includes('도인가요') && Number(ans) > 180) fail(where, 'the smaller angle is over 180', `${q} => ${ans}`);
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

// --- Picture problems: solve each one again in another way and compare
const range = (n) => Array.from({ length: n }, (_, i) => i);
const MOVES = { 오른쪽: [1, 0], 왼쪽: [-1, 0], 위쪽: [0, -1], 아래쪽: [0, 1] };

// Rotation and reflection with coordinates around the middle of the board
const movedBy = (cells, size, { type, angle, axis }) => cells.map((cell) => {
    const middle = (size - 1) / 2;
    const [x, y] = [(cell % size) - middle, Math.floor(cell / size) - middle];
    const turn = (angle * Math.PI) / 180;
    const [nx, ny] = type === 'flip'
        ? (axis === 'x' ? [-x, y] : [x, -y])
        : [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)];
    return Math.round(ny + middle) * size + Math.round(nx + middle);
}).sort((a, b) => a - b);

const solveAgain = ({ q, input, figure, table, tolerance }) => {
    const tableValues = table?.columns.map(([, value]) => value);
    if (input === 'dot') {
        const sign = figure.isReverse ? -1 : 1;
        return [...q.matchAll(/(오른쪽|왼쪽|위쪽|아래쪽)으로 (\d)칸/g)]
            .reduce(([x, y], [, name, count]) => [x + MOVES[name][0] * count * sign, y + MOVES[name][1] * count * sign], figure.given);
    }
    if (input === 'cells') {
        if (!figure.isReverse) return movedBy(figure.cells, figure.size, figure.move);
        return range(2 ** (figure.size ** 2)).map((bits) => range(figure.size ** 2).filter((i) => bits & (1 << i)))
            .find((cells) => movedBy(cells, figure.size, figure.move).join() === figure.cells.join());
    }
    if (input === 'bars' || input === 'points') return tableValues;
    if (input === 'choice') return [2, 5, 10].filter((step) => tableValues.every((v) => Number.isInteger(v / step) && v <= step * figure.rows)).join();
    if (input === 'number') return String((figure.knownValue / figure.heights[figure.known]) * figure.heights[figure.asked]);
    if (input === 'near') {
        const [low, high] = [figure.values[figure.at], figure.values[figure.at + 1]];
        if (Math.abs(high - low) / 2 <= tolerance) return 'a measured value would be accepted';
        return low + (high - low) / 2;
    }
    if (figure.kind === 'cells-album') {
        return range(2 ** 9).map((bits) => range(9).filter((i) => bits & (1 << i)))
            .filter((cells) => cells.length === figure.count && movedBy(cells, 3, figure.move).join() === cells.join());
    }
    const { total, longest, other } = figure.rule;
    return range(longest).flatMap((a) => range(longest).map((b) => [a, b]))
        .filter(([a, b]) => a > 0 && a < b && a !== other && b !== other && a + b + longest + other === total);
};
const inOrder = ({ input }, value) => (input === 'pick' && Array.isArray(value) ? [...value].sort() : value);
const plain = (value) => (Array.isArray(value) && Array.isArray(value[0]) ? value.map((item) => item.join()).sort().join(' / ') : String(value));

const summary = playUnits.map((unit) => ({ grade: unit.grade, path: unit.path, label: unit.label, count: unit.types.length, levels: getUnitLevels(unit) }));
if (JSON.stringify(summary) !== JSON.stringify(unitSummaries)) fail('src/problems/summary.js', 'does not match the problems', JSON.stringify(summary.filter((unit, i) => JSON.stringify(unit) !== JSON.stringify(unitSummaries[i]))));

const pictureIds = new Set();
for (const { path, grade: unitGrade, types } of playUnits) {
    for (const type of types) {
        if (pictureIds.has(type.id)) fail(`picture ${path}`, 'type id used twice', type.id);
        pictureIds.add(type.id);
        if (ONLY && ONLY !== String(unitGrade) && !type.id.startsWith(ONLY)) continue;
        for (const level of type.levels) {
            const where = `picture ${type.id} (${level})`;
            const seen = new Set();
            for (let seed = 1; seed <= 300; seed++) {
                const problem = makeProblem(type.id, level, seed * 7919);
                const sample = `${problem.key} ${problem.q}`;
                const { figure } = problem;
                checked++;
                [problem.q, problem.printQ ?? problem.q, problem.ans, problem.exp, problem.hint].forEach((text) => checkText(where, text));
                if (JSON.stringify(problem) !== JSON.stringify(problemFromKey(problem.key))) fail(where, 'the same seed gives another problem', sample);
                const again = plain(inOrder(problem, (verifiers[type.id] ?? solveAgain)(problem)));
                if (again !== plain(inOrder(problem, problem.solution))) fail(where, 'wrong solution', `${sample} => ${plain(problem.solution)}, expected ${again}`);
                if (!grade(problem, problem.solution).isCorrect) fail(where, 'the solution is marked wrong', sample);
                const traps = problem.traps ?? trapsOf(problem);
                if (traps.length === 0) fail(where, 'no wrong answer to test', sample);
                for (const trap of traps) {
                    if (grade(problem, trap).isCorrect) fail(where, 'a wrong answer is accepted', `${sample} => ${plain(trap)}`);
                }
                if (problem.choices) {
                    const values = problem.choices.map((choice) => choice.label ?? choice);
                    if (new Set(values).size !== values.length || values.length < 2) fail(where, 'bad choices', `${sample} => ${values.join(' | ')}`);
                    if (![problem.solution].flat().every((v) => values.includes(v))) fail(where, 'the answer is not offered', sample);
                }
                const pictures = [...(figure.kind === 'scene' ? [{ ...figure, items: [...figure.items, ...(figure.help ?? []), ...(figure.after ?? [])] }] : []), ...(problem.choices ?? []).filter((choice) => choice.items)];
                for (const picture of pictures) {
                    const outside = outsideOf(picture);
                    if (outside) fail(where, 'drawn outside the picture', `${sample} => ${JSON.stringify(outside)} in ${picture.w} x ${picture.h}`);
                    if (/null|NaN|undefined/.test(JSON.stringify(picture.items))) fail(where, 'broken picture', sample);
                }
                if (figure.kind === 'dots' && figure.path.flat().some((v) => v < 0 || v >= figure.dots)) fail(where, 'outside the board', sample);
                const bars = [figure.start, figure.values, Array.isArray(problem.solution) && ['bars', 'points'].includes(problem.input) ? problem.solution : null].filter(Boolean).flat();
                if (figure.step && bars.some((v) => v < 0 || v > figure.rows * figure.step)) fail(where, 'outside the graph', sample);
                seen.add(JSON.stringify([problem.q, problem.table, figure, problem.choices]));
            }
            // Finding every symmetric pattern is a small family by nature, and so are fractions with small denominators
            if (seen.size < (type.id === 'same-paint' || verifiers[type.id] ? 7 : 50)) fail(where, 'too little variety', seen.size);
        }
    }
    for (const level of getUnitLevels({ types })) {
        if (makeRound(types, level, 6).length !== 6) fail(`picture ${path}`, 'too few problems in a round', level);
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
