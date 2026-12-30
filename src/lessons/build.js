// Puts one lesson together: which questions come, in which order.
import { createRand, newSeed } from '../problems/seededRand.js';
import { itemFromType, toItem } from './ask.js';

export const PRACTICE = 5;
export const PASS = 4;

// The same choices in another order are still the same question
const contentOf = ({ q, eq, problem }) => JSON.stringify([q, eq, problem.figure, (problem.choices ?? []).map((one) => JSON.stringify(one)).sort()]);

export const makeItem = (make, seed = newSeed()) => (typeof make === 'string' ? itemFromType(make, seed) : { ...toItem(make(createRand(seed))), make });

const makeNew = (make, seen) => {
    let item;
    for (let i = 0; i < 40; i++) {
        item = makeItem(make);
        if (!seen.has(contentOf(item))) break;
    }
    seen.add(contentOf(item));
    return { ...item, make };
};

// The lesson's own questions first, then up to two of the older picture problems
export const practiceMakers = ({ make, types = [] }) => {
    const extra = types.slice(0, 2);
    const own = Array.from({ length: PRACTICE - extra.length }, (_, i) => make[i % make.length]);
    return [...own, ...extra];
};

export const buildPractice = (lesson, seen = new Set()) => practiceMakers(lesson).map((make) => ({ stage: 'practice', item: makeNew(make, seen) }));

// The same kind of question with other numbers, after one that did not work out
export const makeTwin = (item) => ({ stage: 'practice', isTwin: true, item: makeNew(item.make, new Set([contentOf(item)])) });

const onlyFresh = (value) => (typeof value === 'function' ? value : () => value);

export const buildLesson = (lesson, reviews = []) => {
    const seen = new Set();
    const [first, second = first] = lesson.make;
    return [
        ...reviews.map(({ key, make }) => ({ stage: 'warm', review: key, item: makeNew(make, seen) })),
        ...lesson.warm.map((ask) => ({ stage: 'warm', item: makeNew(onlyFresh(ask), seen) })),
        { stage: 'explore', item: makeNew(onlyFresh(lesson.explore), seen) },
        ...lesson.show.map((frame, i) => ({ stage: 'show', frame, at: i, of: lesson.show.length })),
        { stage: 'together', guide: 'last', item: makeNew(first, seen) },
        { stage: 'together', guide: 'all', item: makeNew(second, seen) },
        ...buildPractice(lesson, seen),
    ];
};
