import { getLessonTitle } from '../../data/curriculum.js';
import { addWrongNote, recordWrongAnswer } from './storageManager.js';

const logged = new WeakSet();

// A lesson quiz calls this for every wrong try; only the first one of a question counts.
// note is what the review page shows, or null when the question needs a picture.
export const recordLessonMiss = (quiz, note = quiz) => {
    if (logged.has(quiz)) return;
    logged.add(quiz);
    recordWrongAnswer();
    if (!note) return;
    const path = window.location.pathname.replace(/\/+$/, '');
    addWrongNote({
        q: note.question,
        ans: note.answer,
        exp: note.explanation,
        choices: note.choices,
        label: getLessonTitle(path),
        path,
        grade: Number(path.split('/')[2]),
    });
};
