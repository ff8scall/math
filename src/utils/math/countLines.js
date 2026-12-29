// How many printed lines a Korean sentence needs. Words are not broken, so fill the lines word by word.
export const countLines = (text, lettersPerLine) => {
    let lines = 1;
    let used = 0;
    for (const word of text.split(' ')) {
        if (used > 0 && used + word.length > lettersPerLine) {
            lines += 1;
            used = 0;
        }
        lines += Math.max(0, Math.ceil(word.length / lettersPerLine) - 1);
        used += word.length + 0.4;
    }
    return lines;
};
