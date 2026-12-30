import { fixNumberParticles, matchParticle, withParticle } from '../utils/math/particles.js';
import { barGraphTypes } from './grade4/barGraph.js';
import { lineGraphTypes } from './grade4/lineGraph.js';
import { moveTypes } from './grade4/move.js';
import { units11 } from './grade1/semester1.js';
import { units12 } from './grade1/semester2.js';
import { units21 } from './grade2/semester1.js';
import { units22 } from './grade2/semester2.js';
import { units31 } from './grade3/semester1.js';
import { units32 } from './grade3/semester2.js';
import { units51 } from './grade5/semester1.js';
import { units52 } from './grade5/semester2.js';
import { units61 } from './grade6/semester1.js';
import { units62 } from './grade6/semester2.js';
import { PLAY_LABELS } from './paths.js';
import { createRand, newSeed } from './seededRand.js';
import { LEVELS } from './summary.js';

// Some pages of grade 3 serve both semesters
const units3 = Object.fromEntries([...new Set([...Object.keys(units31), ...Object.keys(units32)])].map((path) => [path, [...(units31[path] ?? []), ...(units32[path] ?? [])]]));

export { LEVELS };

// Picture problems by lesson page. Each type makes the same problem from the same seed.
export const playUnits = [
    { grade: 4, path: '/grade/4/geometry-move', label: '평면도형의 이동', types: moveTypes },
    { grade: 4, path: '/grade/4/bar-graph', label: '막대그래프', types: barGraphTypes },
    { grade: 4, path: '/grade/4/line-graph', label: '꺾은선그래프', types: lineGraphTypes },
    ...Object.entries({ ...units11, ...units12, ...units21, ...units22, ...units3, ...units51, ...units52, ...units61, ...units62 })
        .map(([path, types]) => ({ grade: Number(path.split('/')[2]), path, label: PLAY_LABELS[path], types })),
];

export const getPlayUnit = (path) => playUnits.find((unit) => unit.path === path);
export const getUnitLevels = (unit) => [...new Set(unit.types.flatMap((type) => type.levels))].sort();

// What a child can start: a level, or a level of one semester when the page serves both
export const getUnitSections = (unit) => {
    const semesters = [...new Set(unit.types.map((type) => type.semester))];
    return semesters.flatMap((semester) => {
        const types = unit.types.filter((type) => type.semester === semester);
        return getUnitLevels({ types }).map((level) => ({ id: semester ? `${semester}-${level}` : String(level), semester, level, types, label: semester ? `${semester}학기 ${LEVELS[level]}` : LEVELS[level] }));
    });
};

const typesById = new Map(playUnits.flatMap((unit) => unit.types.map((type) => [type.id, { type, unit }])));

// 3개을 -> 3개를, 몇 권를 -> 몇 권을
// 5cm이에요 -> 5cm예요, 3kg는 -> 3kg은: read as 센티미터, 킬로그램, 톤
const fixUnits = (text) => text.replace(/(\d|몇 )(mL|L|km²|cm²|m²|cm³|m³|cm|mm|km|m|kg|g|t)(이에요|예요|을|를|은|는|이|가|과|와)(?=[\s,.?!]|$)/g, (_, before, unit, particle) => before + unit + matchParticle(particle, /[gt]$/.test(unit)));
export const fixParticles = (text) => fixUnits(fixNumberParticles(text))
    .replace(/(\d+|몇 )(명|권|개)(이에요|을|으로|은|이)(?=[\s,.?!]|$)/g, (_, number, unit, particle) => number + withParticle(unit, particle));

// A row to put in order must not stand in order already. Names of pictures (가, 나, 다) may.
const unsorted = (problem, choices, solution) => (problem.input === 'order' && choices[0] !== '가' && choices.join() === solution.join() ? [...choices.slice(1), choices[0]] : choices);

export const makeProblem = (typeId, level, seed) => {
    const found = typesById.get(typeId);
    if (!found?.type.levels.includes(level)) return null;
    const problem = found.type.generate(createRand(seed), level);
    const text = Object.fromEntries(['q', 'printQ', 'ans', 'exp', 'hint']
        .filter((key) => problem[key])
        .map((key) => [key, fixParticles(problem[key])]));
    // Written choices are sentences too, and the answer is one of them
    const isWritten = problem.choices && typeof problem.choices[0] === 'string';
    const written = isWritten ? {
        choices: problem.choices.map(fixParticles),
        solution: Array.isArray(problem.solution) ? problem.solution.map(fixParticles) : fixParticles(problem.solution),
    } : {};
    if (isWritten) written.choices = unsorted(problem, written.choices, written.solution);
    const figure = problem.figure ?? { kind: 'none' };
    return { ...problem, ...text, ...written, figure, key: `${typeId}:${level}:${seed}`, typeId, name: found.type.name, level, seed };
};

export const problemFromKey = (key) => {
    const [typeId, level, seed] = String(key).split(':');
    return makeProblem(typeId, Number(level), Number(seed));
};

const contentOf = ({ q, table, figure, choices }) => JSON.stringify([q, table, figure, choices]);

// Goes through the types in turn, so a round never repeats one kind only
export const makeRound = (types, level, count) => {
    const usable = types.filter((type) => type.levels.includes(level));
    const order = [...usable].sort(() => Math.random() - 0.5);
    const seen = new Set();
    const round = [];
    for (let tries = 0; round.length < count && tries < count * 50; tries++) {
        const problem = makeProblem(order[round.length % order.length].id, level, newSeed());
        const content = contentOf(problem);
        // A type with only a few problems may repeat once they are used up
        if (seen.has(content) && tries < count * 25) continue;
        seen.add(content);
        round.push(problem);
    }
    return round;
};
