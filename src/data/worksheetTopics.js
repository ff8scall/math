// Printable worksheets per unit: /grade/N/worksheet/<id>.
// Calculations come from calcProblems.js, everything else from the quiz questions.
import { calcTopics } from '../utils/math/calcProblems.js';
import { rand } from '../utils/math/problemUtils.js';
import { getQuizTopics, generateQuestion } from './quizTopics.js';

// The quiz has richer questions than the calculation list for these
const KEEP_QUIZ = ['6/proportion'];
// One sheet that mixes two calculations
const COMBINED = { '5/fraction': ['fraction-addition', 'fraction-subtraction'] };
// Calculations without a quiz topic of the same name
const CALC_PATHS = {
    '1/three-numbers': '/grade/1/arithmetic',
    '5/fraction-addition': '/grade/5/fraction-arithmetic',
    '5/fraction-subtraction': '/grade/5/fraction-arithmetic',
};

const fromCalc = (parts, { id, label, path }) => ({
    id,
    label,
    path,
    isCalc: true,
    levels: [
        ...parts[0].levels.map((name, i) => ({ id: i ? 'advanced' : 'basic', label: name, make: () => rand.pick(parts).generate(i === 1) })),
        ...(parts[0].variants ?? []).map(({ id: variant, label: name, generate }) => ({ id: variant, label: name, make: generate })),
    ],
});

const fromQuiz = (topic) => ({
    id: topic.id,
    label: topic.label,
    path: topic.path,
    levels: [{ id: 'basic', label: '기본', make: () => {
        const { q, ans, choices } = generateQuestion(topic);
        return { q: q.replace(/ = \?$/, ' = □'), ans, choices };
    } }],
});

const build = (grade) => {
    const quiz = getQuizTopics(grade);
    const calc = calcTopics[grade];
    const sheets = quiz.map((topic) => {
        const key = `${grade}/${topic.id}`;
        if (KEEP_QUIZ.includes(key)) return fromQuiz(topic);
        const ids = COMBINED[key] ?? [topic.id];
        const parts = calc.filter((c) => ids.includes(c.id));
        return parts.length > 0 ? fromCalc(parts, topic) : fromQuiz(topic);
    });
    const rest = calc
        .filter((c) => !quiz.some((topic) => topic.id === c.id))
        .map((c) => fromCalc([c], { ...c, path: CALC_PATHS[`${grade}/${c.id}`] }));
    return [...sheets, ...rest];
};

const byGrade = Object.fromEntries([1, 2, 3, 4, 5, 6].map((grade) => [grade, build(grade)]));

export const getWorksheetTopics = (grade) => byGrade[grade] ?? [];

export const getWorksheetTopic = (grade, id) => getWorksheetTopics(grade).find((topic) => topic.id === id);

const signature = ({ text, q }) => text ?? q;

// makers: one function per kind of problem; going round them keeps a mixed sheet balanced
export const makeSheet = (makers, count) => {
    const problems = [];
    let seen = new Set();
    for (let misses = 0; problems.length < count;) {
        const problem = makers[problems.length % makers.length]();
        if (seen.has(signature(problem))) {
            misses += 1;
            // A small topic, such as one times table, has fewer problems than asked for
            if (misses > 300) {
                seen = new Set([signature(problems.at(-1))]);
                misses = 0;
            }
            continue;
        }
        seen.add(signature(problem));
        problems.push(problem);
        misses = 0;
    }
    return problems;
};
