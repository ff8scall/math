import React from 'react';
import { emptyDraft, emptyResponse, itemToDraft } from '../../problems/response';
import { countLines } from '../../utils/math/countLines';
import MathText from '../common/MathText';
import CellBoard from './CellBoard';
import { PrintedChoices } from './Choices';
import Figure, { DataTable } from './Figure';
import sheet from '../math/WorksheetGenerator.module.css';
import styles from './PictureSheets.module.css';

// Millimetres on the printed A4 page
const PAGE_HEIGHT = 220;
const LINE = 6.4;
const GAP = 7;
const ALBUM_BOARDS = 6;
// Height of the picture and the answer line under the question
const KINDS = {
    dots: { isHalf: true, height: 60 },
    cells: { isHalf: true, height: 42 },
    'cells-album': { height: 40 },
    bars: { height: 87 },
    'bar-scale': { height: 88 },
    'bar-torn': { height: 77 },
    'bar-album': { height: 77 },
    line: { height: 87 },
    'line-between': { height: 77 },
};

const questionOf = (problem) => problem.printQ ?? problem.q
    .replace(/자리에 점을 놓으세요/, '자리에 점을 그리세요')
    .replace(/모두 누르세요/, '모두 고르세요')
    .replace(/차례대로 누르세요/, '차례대로 쓰세요');

const PICTURES_IN_ROW = 4;
const choicesHeight = ({ choices }, width) => {
    if (!choices) return 0;
    if (typeof choices[0] !== 'object') return Math.ceil(choices.reduce((total, choice) => total + String(choice).length * 3.2 + 14, 0) / width) * 8;
    const tallest = Math.max(...choices.map(({ w, h }) => h / w));
    return Math.ceil(choices.length / PICTURES_IN_ROW) * (tallest * (width / PICTURES_IN_ROW - 7) + 12);
};
// Pictures drawn from data know their own size
const layoutOf = (problem) => {
    const { figure, choices, table } = problem;
    if (figure.kind !== 'scene' && figure.kind !== 'none') return KINDS[figure.kind];
    const hasPicture = figure.items?.length > 0;
    const isHalf = !table && (hasPicture ? figure.mm : 0) <= 80 && !(choices && (typeof choices[0] === 'object' || choices.join('').length > 40));
    const picture = hasPicture ? (figure.mm * figure.h) / figure.w + 3 : 0;
    return { isHalf, height: picture + (table ? 22 : 0) + choicesHeight(problem, isHalf ? 78 : 165) + 12 };
};

const heightOf = (problem) => {
    const { isHalf, height } = layoutOf(problem);
    return countLines(questionOf(problem), isHalf ? 19 : 42) * LINE + height + GAP;
};

// Small pictures go side by side, so a page is a list of rows
const toPages = (problems) => {
    const numbered = problems.map((problem, i) => ({ problem, number: i + 1 }));
    const rows = [];
    for (const item of numbered) {
        const last = rows.at(-1);
        const { isHalf } = layoutOf(item.problem);
        if (isHalf && last?.isHalf && last.items.length === 1) last.items.push(item);
        else rows.push({ isHalf, items: [item] });
    }
    return fill(rows, (row) => Math.max(...row.items.map(({ problem }) => heightOf(problem))));
};

const fill = (rows, measure) => {
    const pages = [];
    let room = 0;
    for (const row of rows) {
        const height = measure(row);
        if (pages.length === 0 || height > room) {
            pages.push([]);
            room = PAGE_HEIGHT;
        }
        pages.at(-1).push(row);
        room -= height;
    }
    return pages;
};

const Blank = ({ problem }) => {
    const { figure, input } = problem;
    if (figure.kind === 'cells-album') {
        return (
            <>
                <div className={styles.blankBoards}>
                    {Array.from({ length: ALBUM_BOARDS }, (_, i) => <CellBoard key={i} size={figure.size} cells={[]} label="빈 모눈" />)}
                </div>
                <p className={styles.note}>빈 모눈이 남을 수 있어요.</p>
            </>
        );
    }
    return (
        <>
            {problem.table && <DataTable table={problem.table} />}
            <Figure problem={problem} response={input === 'album' ? emptyDraft(problem) : emptyResponse(problem)} />
            {problem.choices && figure.kind !== 'bar-scale' && <PrintedChoices problem={problem} />}
            {figure.kind === 'bar-scale' && <p className={styles.answerLine}>( {problem.choices.map((choice) => `${choice}${figure.unit}`).join(' , ')} )</p>}
            {['number', 'near', 'choice', 'pick', 'order'].includes(input) && figure.kind !== 'bar-scale' && <p className={styles.answerLine}>답: {input === 'near' && '약 '}____________ {problem.unit ?? figure.unit}</p>}
            {input === 'album' && <p className={styles.answerLine}>답: ______________________________</p>}
        </>
    );
};

// One problem as it looks on paper
export const PrintedProblem = ({ problem }) => (
    <>
        <p className={styles.question}><MathText>{questionOf(problem)}</MathText></p>
        <Blank problem={problem} />
    </>
);

const Answer = ({ problem }) => {
    const { figure, solution, input } = problem;
    if (figure.kind === 'cells-album') {
        return <div className={styles.blankBoards}>{solution.map((cells) => <CellBoard key={cells.join()} size={figure.size} cells={cells} label="정답 무늬" />)}</div>;
    }
    return (
        <>
            <Figure problem={problem} response={input === 'album' ? itemToDraft(problem, solution[0]) : solution} aids={{ legs: 9, step: figure.step, isDone: true }} />
            {problem.choices && figure.kind !== 'bar-scale' && <PrintedChoices problem={problem} isAnswer />}
        </>
    );
};

const ANSWER_HEIGHT = { dots: 46, cells: 34, 'cells-album': 26 };
const answerRows = (problems) => {
    const items = problems.map((problem, i) => ({ problem, number: i + 1 }));
    return items.flatMap((_, i) => (i % 2 === 0 ? [{ items: items.slice(i, i + 2) }] : []));
};
const answerPicture = (problem) => {
    const { figure } = problem;
    const picture = figure.kind === 'scene' ? (Math.min(figure.mm, 60) * figure.h) / figure.w + 3 : figure.kind === 'none' ? 0 : ANSWER_HEIGHT[figure.kind] ?? 50;
    return picture + (typeof problem.choices?.[0] === 'object' ? choicesHeight(problem, 78) : 0);
};
const answerHeight = ({ items }) => Math.max(...items.map(({ problem }) => (
    answerPicture(problem) + (countLines(problem.exp, 25) + countLines(problem.ans, 21)) * 5 + GAP
)));

const Page = ({ title, meta, children }) => (
    <div className={`${sheet.sheetPage} ${styles.page}`}>
        <div className={sheet.sheetHeader}>
            <h2 className={sheet.sheetTitle}>{title}</h2>
            {meta}
        </div>
        {children}
        <div className={sheet.sheetFooter}>매쓰 펫토리 math.lego-sia.com</div>
    </div>
);

// Printable picture problems and their answers with pictures
const PictureSheets = ({ title, problems, showAnswers }) => {
    const pages = toPages(problems);
    const answers = showAnswers ? fill(answerRows(problems), answerHeight) : [];
    const count = (i, all) => (all.length > 1 ? ` (${i + 1}/${all.length})` : '');

    return (
        <div className={sheet.printArea}>
            {pages.map((rows, i) => (
                <Page
                    key={i}
                    title={title + count(i, pages)}
                    meta={(
                        <div className={sheet.sheetMeta}>
                            <span>이름: _______________</span>
                            <span>날짜: _______________</span>
                            <span>점수: _______ / {problems.length}</span>
                        </div>
                    )}
                >
                    {rows.map(({ isHalf, items }) => (
                        <div key={items[0].number} className={isHalf ? styles.halves : styles.full}>
                            {items.map(({ problem, number }) => (
                                <div key={number} className={styles.item} data-kind={problem.figure.kind}>
                                    <p className={styles.question}><strong>{number}.</strong> <MathText>{questionOf(problem)}</MathText></p>
                                    <Blank problem={problem} />
                                </div>
                            ))}
                        </div>
                    ))}
                </Page>
            ))}
            {answers.map((rows, i) => (
                <Page key={`answer-${i}`} title={`${title} 정답${count(i, answers)}`}>
                    {rows.map(({ items }) => (
                        <div key={items[0].number} className={styles.halves}>
                            {items.map(({ problem, number }) => (
                                <div key={number} className={`${styles.item} ${styles.answer}`} data-kind={problem.figure.kind}>
                                    <p><strong>{number}. {problem.input === 'cells' ? problem.name : <MathText>{problem.ans}</MathText>}</strong></p>
                                    <Answer problem={problem} />
                                    <p><MathText>{problem.exp}</MathText></p>
                                </div>
                            ))}
                        </div>
                    ))}
                </Page>
            ))}
        </div>
    );
};

export default PictureSheets;
