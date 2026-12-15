import React from 'react';
import MathText from '../common/MathText';
import styles from './WorksheetGenerator.module.css';

const CALC_PER_PAGE = 20;
// Sizes in millimetres, measured on the printed A4 page
const PAGE_HEIGHT = 214;
const WIDE = { columns: 1, lineHeight: 7.4, itemSpace: 18, lettersPerLine: 34 };
const NARROW = { columns: 2, lineHeight: 6.9, itemSpace: 17, lettersPerLine: 16 };
// Questions whose lines are all this short fit side by side
const SHORT_LINE = 48;

const isSentence = (problem) => Boolean(problem.q);

const toLines = ({ q, choices }) => (choices ? `${q}\n( ${choices.join(' , ')} )` : q).split('\n');

// Words are not broken, so fill the lines word by word
const countLines = (text, lettersPerLine) => {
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

const estimateHeight = (problem, { lineHeight, itemSpace, lettersPerLine }) => (
    toLines(problem).reduce((sum, line) => sum + countLines(line, lettersPerLine), 0) * lineHeight + itemSpace
);

// An A4 page is cut off at the bottom, so split before it overflows.
// A page is a list of columns, a column is a list of problems.
const toPages = (problems) => {
    if (!isSentence(problems[0])) {
        return problems.flatMap((_, i) => (i % CALC_PER_PAGE === 0 ? [[problems.slice(i, i + CALC_PER_PAGE)]] : []));
    }
    const layout = problems.every((p) => toLines(p).every((line) => line.length <= SHORT_LINE)) ? NARROW : WIDE;
    const columns = [];
    let room = 0;
    for (const problem of problems) {
        const height = estimateHeight(problem, layout);
        if (columns.length === 0 || height > room) {
            columns.push([]);
            room = PAGE_HEIGHT;
        }
        columns.at(-1).push(problem);
        room -= height;
    }
    return columns.flatMap((_, i) => (i % layout.columns === 0 ? [columns.slice(i, i + layout.columns)] : []));
};

// The printable pages and the answer page.
// A problem is { text, ans, hasBlank? } for a calculation or { q, ans, choices? } for a sentence.
const PrintSheets = ({ title, problems, showAnswers }) => {
    const pages = toPages(problems);
    const isNarrow = pages.some((page) => page.length > 1);
    const numberOf = (problem) => problems.indexOf(problem) + 1;
    const answerColumns = problems.some((p) => p.ans.length > 20) ? styles.longAnswers : '';

    return (
        <div className={styles.printArea}>
            {pages.map((page, pageIndex) => (
                <div key={pageIndex} className={styles.sheetPage}>
                    <div className={styles.sheetHeader}>
                        <h2 className={styles.sheetTitle}>{title}{pages.length > 1 && ` (${pageIndex + 1}/${pages.length})`}</h2>
                        <div className={styles.sheetMeta}>
                            <span>이름: _______________</span>
                            <span>날짜: _______________</span>
                            <span>점수: _______ / {problems.length}</span>
                        </div>
                    </div>

                    {isSentence(problems[0]) ? (
                        <div className={`${styles.sentenceColumns} ${isNarrow ? styles.narrow : ''}`}>
                            {page.map((column, columnIndex) => (
                                <div key={columnIndex} className={styles.sentenceColumn}>
                                    {column.map((p) => (
                                        <div key={numberOf(p)} className={`${styles.problemItem} ${styles.wordProblemItem}`}>
                                            <div className={styles.problemNum}>{numberOf(p)}.</div>
                                            <div className={styles.wordContent}>
                                                <div className={styles.wordText}><MathText>{p.q}</MathText></div>
                                                {p.choices && <div>( <MathText>{p.choices.join(' , ')}</MathText> )</div>}
                                                <div className={styles.wordAnswerSpace}>답: _______________</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className={styles.problemGrid}>
                            {page[0].map((p) => (
                                <div key={numberOf(p)} className={styles.problemItem}>
                                    <div className={styles.problemNum}>{numberOf(p)}.</div>
                                    <div className={styles.equation}>
                                        <MathText>{p.text}</MathText>{!p.hasBlank && ' ='}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className={styles.sheetFooter}>매쓰 펫토리 math.lego-sia.com</div>
                </div>
            ))}

            {showAnswers && (
                <div className={styles.sheetPage}>
                    <div className={styles.sheetHeader}>
                        <h2 className={styles.sheetTitle}>{title} 정답지</h2>
                    </div>
                    <div className={`${styles.answerGrid} ${answerColumns}`}>
                        {problems.map((p, index) => (
                            <div key={index}><strong>{index + 1}.</strong> <MathText>{p.ans}</MathText></div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PrintSheets;
