// Same helpers as rand in problemUtils.js, but the same seed always gives the same
// numbers, so a missed picture problem can be drawn again from its seed.
export const createRand = (seed) => {
    let state = seed >>> 0;
    const next = () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = Math.imul(state ^ (state >>> 15), state | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const int = (min, max) => Math.floor(next() * (max - min + 1)) + min;
    const shuffle = (list) => {
        const copy = [...list];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = int(0, i);
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    };
    return {
        int,
        shuffle,
        pick: (list) => list[int(0, list.length - 1)],
        pickN: (list, n) => shuffle(list).slice(0, n),
        bool: () => next() < 0.5,
        // Draws again until the result is allowed
        until: (make, isAllowed) => {
            for (let i = 0; i < 5000; i++) {
                const value = make();
                if (isAllowed(value)) return value;
            }
            throw new Error('No problem fits the conditions');
        },
    };
};

export const newSeed = () => Math.floor(Math.random() * 2 ** 31);
