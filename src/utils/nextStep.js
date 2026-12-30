// After a right answer the next question waits until the child asks for it.
// Used in place of a timer: waitForNext(makeNextQuestion)
let listener = null;

export const onWaiting = (callback) => {
    listener = callback;
    return () => { listener = null; };
};

export const waitForNext = (go) => {
    if (listener) listener(go);
    else go();
};
