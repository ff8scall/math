// Worked examples for the page before a lesson: one of each kind of question, with its steps and usual mistakes.
import { answerText, gradeItem, whyWrong } from './ask.js';
import { makeItem } from './build.js';

const seedOf = (text) => [...text].reduce((hash, letter) => Math.imul(hash ^ letter.charCodeAt(0), 16777619) >>> 0, 2166136261);
const valueOf = (choice) => String(typeof choice === 'object' ? choice.label : choice);
const isNumber = (key) => /^\d+(\.\d+)?$|^(\d+ )?\d+\/\d+$/.test(key);

const mistakesOf = (item) => {
    const { input, choices } = item.problem;
    if (!item.why || !['number', 'choice'].includes(input)) return [];
    const wrong = input === 'choice' ? choices.map(valueOf) : typeof item.why === 'function' ? [] : Object.keys(item.why).filter(isNumber);
    const seen = new Set([typeof item.why === 'function' ? undefined : whyWrong(item, '_')]);
    return wrong.filter((key) => !gradeItem(item, key).isCorrect).map((key) => ({ key, text: whyWrong(item, key) })).filter(({ text }) => {
        if (seen.has(text) || text === '다시 한 번 살펴볼까요?') return false;
        seen.add(text);
        return true;
    }).slice(0, 3);
};

// The same lesson always shows the same examples, so its page only changes when the lesson does
export const getExamples = (key, lesson) => lesson.make.map((make, i) => {
    const item = makeItem(make, seedOf(`${key}#${i}`));
    return { item, answer: answerText(item), mistakes: mistakesOf(item) };
});
