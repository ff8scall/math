import { rand, math } from './problemUtils.js';
import * as contexts from '../../data/wordProblems/commonContexts.js';
import { fixNumberParticles, matchParticle, hasFinalConsonant } from './particles.js';
import { grade1Templates } from '../../data/wordProblems/grade1.js';
import { grade2Templates } from '../../data/wordProblems/grade2.js';
import { grade3Templates } from '../../data/wordProblems/grade3.js';
import { grade4Templates } from '../../data/wordProblems/grade4.js';
import { grade5Templates } from '../../data/wordProblems/grade5.js';
import { grade6Templates } from '../../data/wordProblems/grade6.js';

export const templatesByGrade = {
    1: grade1Templates,
    2: grade2Templates,
    3: grade3Templates,
    4: grade4Templates,
    5: grade5Templates,
    6: grade6Templates,
};

const {
    NAMES, ITEMS, ADDITION_CONTEXTS, SUBTRACTION_CONTEXTS, MULTIPLICATION_CONTEXTS, DIVISION_CONTEXTS,
    TIME_CONTEXTS, LENGTH_CONTEXTS, WEIGHT_CONTEXTS, FRACTION_CONTEXTS,
} = contexts;

// Words are substituted into fixed sentences, so the particle after them has to
// be matched to the final consonant (사탕를 -> 사탕을). Numbers: see particles.js.
const WORDS = [
    ...NAMES, ...ITEMS, ...ADDITION_CONTEXTS, ...SUBTRACTION_CONTEXTS,
    ...MULTIPLICATION_CONTEXTS.flatMap((c) => [c.item, c.container, c.unit]),
    ...DIVISION_CONTEXTS.flatMap((c) => [c.item, c.unit]),
    ...TIME_CONTEXTS.map((c) => c.event), ...LENGTH_CONTEXTS.map((c) => c.item),
    ...WEIGHT_CONTEXTS.map((c) => c.item), ...FRACTION_CONTEXTS.map((c) => c.item), '물', '주스', '우유',
];
const WORD_PATTERN = new RegExp(`(${[...new Set(WORDS)].sort((a, b) => b.length - a.length).join('|')})([을를은는이가과와])(?=[\\s,.?]|$)`, 'g');

export const fixParticles = (sentence) => fixNumberParticles(String(sentence)
    .replace(WORD_PATTERN, (_, word, particle) => word + matchParticle(particle, hasFinalConsonant(word))));

const getTemplates = (grade, difficulty) => {
    const all = templatesByGrade[grade] ?? templatesByGrade[1];
    return difficulty === 'mixed' ? all : all.filter((template) => template.difficulty === difficulty);
};

export const fillTemplate = (template) => {
    const problem = template.generate({ rand, math, ...contexts });
    return {
        ...problem,
        skill: template.skill,
        q: fixParticles(problem.q),
        exp: fixParticles(problem.exp),
        hint: fixParticles(problem.hint ?? ''),
    };
};

// difficulty: 'basic' | 'advanced' | 'mixed'
export const generateProblemData = (grade, difficulty = 'mixed') => fillTemplate(rand.pick(getTemplates(grade, difficulty)));

// For worksheets: every problem type appears once before any type repeats
export const generateProblemSet = (grade, difficulty, count) => {
    const picked = [];
    while (picked.length < count) picked.push(...rand.shuffle(getTemplates(grade, difficulty)));
    return picked.slice(0, count).map(fillTemplate);
};
