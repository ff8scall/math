// Every unit with lessons, in the order of the textbook. The lessons themselves load when they start.
import { units1 } from './grade1/index.js';
import { units2 } from './grade2/index.js';
import { units3 } from './grade3/index.js';
import { units4 } from './grade4/index.js';
import { units5 } from './grade5/index.js';
import { units6 } from './grade6/index.js';

const number = (grade, units) => {
    const used = {}; // two semesters may share one address: the numbers go on
    return units.map((unit) => ({
        ...unit,
        grade,
        lessons: unit.lessons.map(([title, goal], at) => {
            used[unit.path] = (used[unit.path] ?? 0) + 1;
            return { title, goal, at, n: used[unit.path], key: `${unit.path}/${used[unit.path]}` };
        }),
    }));
};

export const lessonUnits = [units1, units2, units3, units4, units5, units6].flatMap((units, i) => number(i + 1, units));

export const getGradeUnits = (grade) => lessonUnits.filter((unit) => unit.grade === Number(grade));
export const getUnitsAt = (path) => lessonUnits.filter((unit) => unit.path === path);

const flat = lessonUnits.flatMap((unit) => unit.lessons.map((lesson) => ({ ...lesson, unit })));
const byKey = new Map(flat.map((lesson) => [lesson.key, lesson]));

export const allLessons = flat;
export const getLesson = (key) => byKey.get(key);
export const isLessonPath = (path) => /^\/grade\/[1-6]\/[\w-]+\/\d+$/.test(path);

const beside = (key, step) => {
    const lesson = byKey.get(key);
    const other = flat[flat.findIndex((one) => one.key === key) + step];
    return other && other.unit.grade === lesson.unit.grade ? other : undefined;
};
export const getNextLesson = (key) => beside(key, 1);
export const getPreviousLesson = (key) => beside(key, -1);

const loaded = new Map();
export const getLoadedLesson = (key) => loaded.get(key);
export const loadLesson = async (key) => {
    const { unit, at } = getLesson(key);
    loaded.set(key, (await unit.load()).default[at]);
    return loaded.get(key);
};
const waiting = new Map();
// The same promise every time, as React asks for
export const waitForLesson = (key) => {
    if (!waiting.has(key)) waiting.set(key, loadLesson(key));
    return waiting.get(key);
};

// What to do today: a lesson begun but not finished, or else the first one not passed after the last
export const pickLesson = (grade, records) => {
    const mine = flat.filter((lesson) => lesson.unit.grade === Number(grade));
    const newest = mine.filter(({ key }) => records[key]).sort((a, b) => (records[b.key].at ?? 0) - (records[a.key].at ?? 0))[0];
    if (!newest) return mine[0];
    if (records[newest.key].state !== 'passed') return newest;
    const from = mine.indexOf(newest);
    return [...mine.slice(from + 1), ...mine.slice(0, from)].find(({ key }) => records[key]?.state !== 'passed') ?? newest;
};
