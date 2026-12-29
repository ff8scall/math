// A picture problem is kept as its key and drawn again from it
export const toWrongNote = (problem, unit) => ({
    q: problem.q,
    ans: problem.ans,
    exp: problem.exp,
    picture: problem.key,
    label: `${unit.label} · ${problem.name}`,
    path: unit.path,
    grade: unit.grade,
});
