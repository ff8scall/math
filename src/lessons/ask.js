// A question of a lesson, written as short as possible, becomes a problem the grading code knows.
// ask: { q, a, say, eq, pic, choices, input, unit, pad, exact, lowest, slide, tap, why, steps, exp }
import { fixParticles, makeProblem } from '../problems/index.js';
import { grade } from '../problems/grade.js';

const textOf = (value) => (typeof value === 'number' ? String(value) : value);
const fix = (value) => (typeof value === 'string' ? fixParticles(value) : value);
const inputOf = ({ input, choices, slide }) => input ?? (choices ? 'choice' : slide ? 'slide' : 'number');
const padOf = (answer) => (String(answer).includes('/') ? 'fraction' : String(answer).includes('.') ? 'decimal' : 'whole');

export const toItem = (ask) => {
    const input = inputOf(ask);
    const isText = ask.choices && typeof ask.choices[0] !== 'object';
    const choices = isText ? ask.choices.map(textOf).map(fix) : ask.choices;
    // Pictures answer with numbers (part numbers, heights), lists of choices with words
    const answer = Array.isArray(ask.a) ? (['pick', 'order'].includes(input) ? ask.a.map(textOf) : ask.a) : input === 'slide' ? ask.a : textOf(ask.a);
    const solution = isText ? (Array.isArray(answer) ? answer.map(fix) : fix(answer)) : answer;
    const figure = ask.pic ?? { kind: 'none' };
    return {
        q: fix(ask.q), say: fix(ask.say), eq: ask.eq, exp: fix(ask.exp), why: ask.why, tap: ask.tap, slide: ask.slide,
        steps: (ask.steps ?? []).map(toItem),
        problem: { q: ask.q, name: '문제', input, figure, solution, choices, unit: ask.unit ?? '', choiceUnit: ask.choiceUnit, pad: ask.pad ?? padOf(solution), exact: ask.exact, lowest: ask.lowest, places: ask.places },
    };
};

// One of the picture problems the site already had: 'g3-share:1'
export const itemFromType = (name, seed) => {
    const [id, level = 1] = name.split(':');
    const problem = makeProblem(id, Number(level), seed);
    if (!problem) throw new Error(`Unknown problem type: ${name}`);
    return { q: problem.q, exp: problem.exp, why: { _: problem.hint }, steps: [], problem: { ...problem, unit: problem.unit ?? problem.figure.unit ?? '' }, isType: true };
};

export const gradeItem = (item, response) => (item.problem.input === 'slide'
    ? { isCorrect: response === item.problem.solution }
    : grade(item.problem, response));

// What to say about this very answer. '_' is for every other wrong answer.
export const whyWrong = (item, response, result = {}) => {
    if (result.isUnfinished) return '크기는 맞아요. 더 간단한 분수로 나타내 보세요.';
    const { why } = item;
    const key = Array.isArray(response) ? response.join() : String(response);
    const said = typeof why === 'function' ? why(key) : (why?.[key] ?? why?._);
    return fix(said) ?? '다시 한 번 살펴볼까요?';
};

// How the right answer is written in a sentence
export const answerText = ({ problem }) => {
    if (problem.ans) return problem.ans;
    if (problem.input === 'parts' || problem.input === 'heights') return null;
    return `${[problem.solution].flat().join(', ')}${problem.input === 'choice' ? (problem.choiceUnit ?? '') : problem.unit}`;
};
