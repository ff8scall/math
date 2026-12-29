import { isSameAnswer } from '../utils/math/checkAnswer.js';
import { isSameCells, moveCells } from './cells.js';

// One answer of an "find all" problem
export const isAlbumItem = ({ figure }, item) => {
    if (figure.kind === 'cells-album') {
        return item.length === figure.count && isSameCells(moveCells(item, figure.size, figure.move), item);
    }
    const { total, longest, other } = figure.rule;
    const bars = [longest, other, ...item];
    return bars.reduce((sum, bar) => sum + bar, 0) === total
        && new Set(bars).size === bars.length
        && item.every((bar) => bar > 0 && bar < longest);
};

const sameSet = (a, b) => a.length === b.length && a.every((item) => b.includes(item));
const isLowest = (text) => {
    const [, n, d] = String(text).match(/(\d+)\/(\d+)$/) ?? [null, 0, 1];
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    return gcd(Number(n), Number(d)) === 1;
};

export const albumKey = (item) => [...item].sort((a, b) => a - b).join();

// wrongAt lists the places to look at again, when the picture can show them
export const grade = (problem, response) => {
    const { input, solution } = problem;
    if (input === 'dot') return { isCorrect: response !== null && response.join() === solution.join() };
    if (input === 'cells') return { isCorrect: isSameCells(response, solution) };
    if (input === 'bars' || input === 'points') {
        const wrongAt = solution.flatMap((value, i) => (response[i] === value ? [] : [i]));
        return { isCorrect: wrongAt.length === 0, wrongAt };
    }
    if (input === 'choice') return { isCorrect: response === solution };
    if (input === 'number') {
        const isSame = isSameAnswer(response, solution, { exact: problem.exact });
        // Only asked for when the question says so
        const isUnfinished = isSame && Boolean(problem.lowest) && !isLowest(response);
        return { isCorrect: isSame && !isUnfinished, isUnfinished };
    }
    // Any pieces will do as long as the amount is right, unless their place matters
    if (input === 'parts') {
        const { places } = problem;
        if (places === 'exact') return { isCorrect: sameSet(response, solution) };
        return { isCorrect: response.length === solution.length && (!places || response.every((part) => places.includes(part))) };
    }
    if (input === 'pick') return { isCorrect: sameSet(response, solution) };
    if (input === 'order') return { isCorrect: response.join('|') === solution.join('|') };
    if (input === 'heights') return { isCorrect: response.join() === solution.join() };
    if (input === 'near') {
        const gap = Math.abs(response - solution);
        return { isCorrect: gap <= problem.tolerance, isClose: gap > 0 && gap <= problem.tolerance };
    }
    if (input === 'album') {
        const found = new Set(response.filter((item) => isAlbumItem(problem, item)).map(albumKey));
        return { isCorrect: found.size === solution.length && found.size === response.length };
    }
    throw new Error(`Unknown input: ${input}`);
};
