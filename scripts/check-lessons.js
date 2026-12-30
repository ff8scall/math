// Solves every lesson many times: node scripts/check-lessons.js [grade] [semester] [text to find in the address]
import process from 'node:process';
import { gradeItem, whyWrong } from '../src/lessons/ask.js';
import { buildLesson, makeItem } from '../src/lessons/build.js';
import { lessonUnits } from '../src/lessons/map.js';

const [onlyGrade, onlySemester, onlyPath = ''] = process.argv.slice(2);
const RUNS = 150;
// Longest sentence and most sentences of one line the pet says
const SAY = { 1: 45, 2: 50, 3: 70, 4: 75, 5: 85, 6: 90 };
const WORDS = {
    1: /나눗셈|곱셈|분수|소수|직육면체|원기둥|삼각형|사각형|꼭짓점|모서리|받아올림|받아내림/,
    2: /나눗셈|분수|소수(?!의)|직각|평행|mm|km|직육면체|자릿값/,
    3: /통분|약분|(?<!조)각도|평행|수직(?!선)|원주|배수|약수/,
    4: /통분|약분|평각|대칭|배수|약수|평균|밑변|기울기/,
    5: /소인수|함수|확률|경우의 수|비례|퍼센트|%/,
    6: /π|소인수|회전체|회전축|확률|정비례|반비례|부채꼴|할푼리/,
};
const INPUTS = ['number', 'choice', 'pick', 'order', 'parts', 'heights', 'cells', 'bars', 'points', 'dot', 'slide'];

const errors = [];
let [lessonCount, checked] = [0, 0];

const num = (text) => {
    const mixed = text.trim().match(/^(?:(\d+) )?(\d+)\/(\d+)$/);
    return mixed ? Number(mixed[1] ?? 0) + mixed[2] / mixed[3] : Number(text);
};
// Every sum like "3 × 4 + 2 = 14" in a text must be right
const wrongSums = (text) => {
    const n = '(?:\\d+ )?\\d+/\\d+|\\d+(?:\\.\\d+)?';
    const chain = new RegExp(`(?<![\\d□?./()△○+×÷=-] ?|[+×÷=-] )(?:${n})(?: [+×÷-] (?:${n}))+ = (?:${n})(?![\\d./]| ?[+×÷(:~…]| -| ?\\.\\.)`, 'g');
    return (String(text).match(chain) ?? []).filter((sum) => {
        const [left, right] = sum.split(' = ');
        const parts = left.split(/ ([+×÷-]) /);
        const list = [num(parts[0])];
        for (let i = 1; i < parts.length; i += 2) {
            const value = num(parts[i + 1]);
            if (parts[i] === '×') list.push(list.pop() * value);
            else if (parts[i] === '÷') list.push(list.pop() / value);
            else list.push(parts[i] === '-' ? -value : value);
        }
        return Math.abs(list.reduce((a, b) => a + b, 0) - num(right)) > 1e-6;
    });
};

const checkText = (where, text, grade, isSaid) => {
    if (text === undefined) return;
    if (typeof text !== 'string' || !text.trim()) return errors.push(`${where}: empty text`);
    if (/undefined|NaN|null|\[object|Infinity|\$\{/.test(text)) errors.push(`${where}: broken text: ${text}`);
    if (/\d\.\d{5,}/.test(text)) errors.push(`${where}: long decimal: ${text}`);
    if (/[을를은는이가]\([를을는은가이]\)|\(으\)로/.test(text)) errors.push(`${where}: write one particle: ${text}`);
    if (/&[a-z]+;|\*\*|--|–|—/.test(text)) errors.push(`${where}: odd marks: ${text}`);
    const word = text.match(WORDS[grade]);
    if (word) errors.push(`${where}: "${word[0]}" is not a word of grade ${grade}: ${text}`);
    if (isSaid && text.length > SAY[grade]) errors.push(`${where}: too long (${text.length}/${SAY[grade]}): ${text}`);
    wrongSums(text).forEach((sum) => errors.push(`${where}: wrong sum: ${sum}`));
};

const checkPicture = (where, figure, limit = 270) => {
    if (!figure || figure.kind !== 'scene') return;
    const all = [...figure.items, ...(figure.help ?? []), ...(figure.after ?? [])];
    if (/NaN|undefined|null/.test(JSON.stringify(all.map((item) => Object.values(item).filter((value) => value !== undefined))))) errors.push(`${where}: broken picture`);
    for (const item of all) {
        const xs = [item.x, item.x1, item.x2, item.x === undefined ? undefined : item.x + (item.w ?? 0)].filter((v) => v !== undefined);
        const ys = [item.y, item.y1, item.y2, item.y === undefined ? undefined : item.y + (item.h ?? 0)].filter((v) => v !== undefined);
        if (xs.some((x) => x < -4 || x > figure.w + 4) || ys.some((y) => y < -4 || y > figure.h + 4)) {
            errors.push(`${where}: something lies outside the picture (${figure.w}x${figure.h}): ${JSON.stringify(item)}`);
            return;
        }
    }
    // Choices are drawn small, whatever their size
    if (figure.px && (figure.h * Math.min(figure.px, 340)) / figure.w > limit) errors.push(`${where}: picture too tall for a phone (${figure.w}x${figure.h}, px ${figure.px})`);
};

const checkItem = (where, item, grade, { isStep = false } = {}) => {
    checked++;
    const { problem } = item;
    if (!INPUTS.includes(problem.input)) return errors.push(`${where}: input "${problem.input}" cannot be used in a lesson`);
    if (['bar-scale', 'bar-torn', 'line-between', 'cells-album', 'bar-album'].includes(problem.figure.kind)) errors.push(`${where}: picture "${problem.figure.kind}" cannot be used in a lesson`);
    if (problem.solution === undefined || problem.solution === null || /NaN|undefined/.test(String(problem.solution))) return errors.push(`${where}: no answer`);
    checkText(`${where} q`, item.q, grade);
    checkText(`${where} exp`, item.exp, grade);
    checkText(`${where} eq`, item.eq, grade);
    if (!item.isType) checkText(`${where} say`, item.say, grade, true);
    if (!gradeItem(item, problem.solution).isCorrect) errors.push(`${where}: its own answer is wrong: ${JSON.stringify(problem.solution)} for ${item.q}`);
    if (problem.input === 'number' && !/^[\d./ ]+$/.test(problem.solution)) errors.push(`${where}: the number pad cannot write "${problem.solution}"`);
    if (problem.choices) {
        const values = problem.choices.map((choice) => (typeof choice === 'object' ? choice.label : choice));
        if (new Set(values).size !== values.length) errors.push(`${where}: same choice twice: ${values.join(' | ')}`);
        if ([problem.solution].flat().some((value) => !values.includes(value))) errors.push(`${where}: answer not among the choices: ${problem.solution} / ${values.join(' | ')}`);
        if (problem.input === 'choice' && values.length < 2) errors.push(`${where}: only one choice`);
        problem.choices.forEach((choice, i) => typeof choice === 'object' && checkPicture(`${where} choice ${i + 1}`, { kind: 'scene', ...choice }));
    }
    if (item.slide) {
        const { min, max, step = 1, start = min, pic, label } = item.slide;
        if (start === problem.solution) errors.push(`${where}: the slider starts at the answer`);
        for (let v = min; v <= max + 1e-9; v += step) { checkPicture(`${where} slide ${v}`, pic(v)); if (label) checkText(`${where} slide label`, label(v), grade); }
        if ((problem.solution - min) % step !== 0 || problem.solution > max || problem.solution < min) errors.push(`${where}: the slider cannot reach ${problem.solution}`);
    }
    if (item.tap) for (let k = 0; k <= item.tap.n; k++) checkPicture(`${where} tap ${k}`, item.tap.pic(k));
    checkPicture(where, problem.figure, item.isType ? 420 : undefined);

    // The cells to paint must stand in the picture, under the same numbers
    if (problem.input === 'parts' && !item.isType) {
        const ids = (item.tap ? item.tap.pic(item.tap.n) : problem.figure).items.flat(9).filter((one) => one.part !== undefined).map((one) => one.part);
        if (ids.some((id) => typeof id !== 'number') || new Set(ids).size !== ids.length || problem.solution.some((id) => !ids.includes(id))) errors.push(`${where}: cells ${ids.slice(0, 5)} do not fit the answer ${problem.solution}`);
    }

    // What it says to wrong answers
    if (item.isType) return undefined;
    if (!item.why) errors.push(`${where}: no why`);
    else {
        const tries = problem.input === 'choice' ? problem.choices.map((choice) => (typeof choice === 'object' ? choice.label : choice)).filter((value) => value !== problem.solution)
            : [...(typeof item.why === 'object' ? Object.keys(item.why) : []), '987654'].filter((value) => value !== String(problem.solution) && value !== '_');
        if (typeof item.why === 'object' && problem.input !== 'choice' && !item.why._) errors.push(`${where}: why needs "_" for other answers`);
        // A function gets answers in the shape the screen sends them
        if (typeof item.why === 'function') {
            const n = Number(problem.solution);
            if (problem.input === 'number' && !Number.isNaN(n)) tries.push(...[n + 1, n - 1, n * 10, n / 10, n * 2, n / 2, 1, 0].map((v) => Number(v.toFixed(3))).filter((v) => v >= 0 && v !== n).map(String));
            else if (problem.input === 'number') tries.push('1', '1/2', '3/5', '1 2/3');
            else if (item.slide) tries.splice(0, tries.length, ...[item.slide.min, item.slide.max, problem.solution + (item.slide.step ?? 1), problem.solution - (item.slide.step ?? 1)].filter((v) => v !== problem.solution && v >= item.slide.min && v <= item.slide.max));
            else if (problem.input === 'parts') tries.splice(0, tries.length, problem.solution.slice(1), [...problem.solution, 99]);
        }
        for (const value of tries) {
            const text = whyWrong(item, ['pick', 'order'].includes(problem.input) ? [value] : value);
            checkText(`${where} why ${value}`, text, grade);
            if (text.length > 95) errors.push(`${where}: why too long: ${text}`);
            if (text === '다시 한 번 살펴볼까요?') errors.push(`${where}: nothing useful said to "${value}"`);
        }
    }
    if (!item.exp) errors.push(`${where}: no exp`);
    if (isStep && item.steps.length) errors.push(`${where}: a step cannot have steps`);
    item.steps.forEach((step, i) => checkItem(`${where} step ${i + 1}`, step, grade, { isStep: true }));
    return undefined;
};

const units = lessonUnits.filter((unit) => (!onlyGrade || unit.grade === Number(onlyGrade)) && (!onlySemester || unit.semester === Number(onlySemester)) && unit.path.includes(onlyPath));
for (const unit of units) {
    const contents = (await unit.load()).default;
    if (contents.length !== unit.lessons.length) errors.push(`${unit.path} ${unit.semester}: ${unit.lessons.length} titles but ${contents.length} lessons`);
    for (const { key, at, title, goal } of unit.lessons) {
        const lesson = contents[at];
        if (!lesson) continue;
        lessonCount++;
        checkText(`${key} title`, title, unit.grade);
        checkText(`${key} goal`, goal, unit.grade, true);
        checkText(`${key} remember`, lesson.remember ?? '', unit.grade, true);
        const missing = ['warm', 'explore', 'show', 'make'].filter((part) => !lesson[part]);
        if (missing.length) { errors.push(`${key}: missing ${missing.join(', ')}`); continue; }
        if (lesson.warm.length < 1 || lesson.warm.length > 2) errors.push(`${key}: warm needs 1 or 2 questions`);
        if (lesson.show.length < 3 || lesson.show.length > 7) errors.push(`${key}: show needs 3 to 7 frames, has ${lesson.show.length}`);
        if (lesson.show.filter(({ pic }) => pic).length < 2) errors.push(`${key}: show needs pictures in at least 2 frames`);
        lesson.show.forEach((frame, i) => {
            checkText(`${key} show ${i + 1}`, frame.say, unit.grade, true);
            checkText(`${key} show ${i + 1} eq`, frame.eq, unit.grade);
            checkPicture(`${key} show ${i + 1}`, frame.pic);
        });
        if (typeof lesson.explore !== 'function' && !lesson.explore.say) errors.push(`${key}: explore needs say`);
        lesson.make.forEach((make, m) => {
            const seen = new Set();
            const spots = new Set(); // where the right answer stands among the choices
            for (let i = 0; i < RUNS; i++) {
                try {
                    const item = makeItem(make, i * 7919 + 1);
                    checkItem(`${key} make ${m + 1}`, item, unit.grade);
                    if (item.steps.length < 2 || item.steps.length > 4) errors.push(`${key} make ${m + 1}: needs 2 to 4 steps, has ${item.steps.length}`);
                    const { choices, solution, input } = item.problem;
                    spots.add(!choices || input === 'pick' ? 'free' : input === 'order' ? String(solution) === String(choices) ? 'as given' : 'mixed' : choices.findIndex((choice) => (choice.label ?? choice) === solution));
                    seen.add(JSON.stringify([item.q, item.eq, item.problem.figure, item.problem.choices]));
                } catch (error) { errors.push(`${key} make ${m + 1}: ${error.stack.split('\n').slice(0, 2).join(' ')}`); break; }
            }
            if (spots.size === 1 && !spots.has('free') && !spots.has('mixed')) errors.push(`${key} make ${m + 1}: the answer always stands in the same place`);
            if (seen.size < 6) errors.push(`${key} make ${m + 1}: only ${seen.size} different questions`);
        });
        (lesson.types ?? []).forEach((type) => {
            try { for (let i = 0; i < 20; i++) checkItem(`${key} ${type}`, makeItem(type, i + 1), unit.grade); } catch (error) { errors.push(`${key}: ${error.message}`); }
        });
        try {
            for (let i = 0; i < 20; i++) buildLesson(lesson).forEach((screen) => screen.item && checkItem(`${key} ${screen.stage}`, screen.item, unit.grade));
        } catch (error) { errors.push(`${key}: ${error.stack.split('\n').slice(0, 3).join(' ')}`); }
    }
}


const unique = [...new Set(errors)];
if (unique.length) {
    // One line for each kind of mistake, numbers aside
    const kinds = [...new Map(unique.map((error) => [error.replace(/\d+/g, '#'), error])).values()];
    console.error(`${unique.length} problems, ${kinds.length} kinds:\n${kinds.slice(0, 60).join('\n')}`);
    process.exit(1);
}
console.log(`${lessonCount} lessons in ${units.length} units, ${checked} questions checked`);
