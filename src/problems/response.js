// What the child has put on the picture before doing anything
export const emptyResponse = ({ input, figure, solution }) => {
    if (input === 'bars') return figure.start;
    if (input === 'points') return solution.map(() => null);
    if (['cells', 'album', 'parts', 'pick', 'order'].includes(input)) return [];
    if (input === 'heights') return solution.map(() => 0);
    if (input === 'number') return '';
    return null;
};

export const isReady = ({ input, choices }, response) => {
    if (input === 'order') return response.length === choices.length;
    if (input === 'heights') return response.some((value) => value > 0);
    if (input === 'points') return response.every((value) => value !== null);
    if (input === 'bars') return true;
    if (Array.isArray(response)) return response.length > 0;
    return response !== null && response !== '';
};

// The starting work of an album problem: what is on the board before it is kept
export const emptyDraft = ({ figure }) => (figure.kind === 'bar-album' ? figure.start : []);
export const draftToItem = ({ figure }, draft) => (figure.kind === 'bar-album' ? draft.slice(2) : draft);
export const itemToDraft = ({ figure }, item) => (figure.kind === 'bar-album' ? [figure.rule.longest, figure.rule.other, ...item] : item);
