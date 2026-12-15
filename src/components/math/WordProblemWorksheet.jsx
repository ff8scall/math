import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import Button from '../common/Button';
import PageHeader from '../common/PageHeader';
import MathText from '../common/MathText';
import styles from './WordProblemWorksheet.module.css';
import { generateProblemSet } from '../../utils/math/wordProblemGenerator';

const PROBLEMS_PER_PAGE = 5;

const makeProblems = (gradeId, difficulty, count) => (
    generateProblemSet(Number(gradeId), difficulty, count).map((problem, i) => ({ id: i + 1, ...problem }))
);

const WordProblemWorksheet = () => {
    const { gradeId } = useParams();
    const [difficulty, setDifficulty] = useState('advanced');
    const [problemCount, setProblemCount] = useState(10);
    const [problems, setProblems] = useState(() => makeProblems(gradeId, difficulty, problemCount));

    const update = (nextDifficulty, nextCount) => {
        setDifficulty(nextDifficulty);
        setProblemCount(nextCount);
        setProblems(makeProblems(gradeId, nextDifficulty, nextCount));
    };

    const paginatedProblems = [];
    for (let i = 0; i < problems.length; i += PROBLEMS_PER_PAGE) {
        paginatedProblems.push(problems.slice(i, i + PROBLEMS_PER_PAGE));
    }
    const levelLabel = { basic: '기본 ', advanced: '심화 ', mixed: '' }[difficulty];

    return (
        <div className={styles.container}>
            <div className={styles.noPrint}>
                <PageHeader title={`${gradeId}학년 ${levelLabel}문장제 학습지 🖨️`} />
                
                <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>
                    문장형 문제를 종이에 직접 풀며 사고력을 키워보세요. 🐾
                </p>
                
                <div className={styles.configBox}>
                    <label>난이도 선택: </label>
                    <select 
                        value={difficulty} 
                        onChange={(e) => update(e.target.value, problemCount)}
                        className={styles.difficultySelect}
                    >
                        <option value="basic">기본 (원리 이해)</option>
                        <option value="advanced">심화 (사고력 도전)</option>
                        <option value="mixed">무작위 섞기</option>
                    </select>
                    <label style={{ marginLeft: '20px' }}>문제 개수: </label>
                    <select 
                        value={problemCount} 
                        onChange={(e) => update(difficulty, Number(e.target.value))}
                        className={styles.difficultySelect}
                    >
                        <option value="5">5문제 (1페이지)</option>
                        <option value="10">10문제 (2페이지)</option>
                        <option value="15">15문제 (3페이지)</option>
                        <option value="20">20문제 (4페이지)</option>
                    </select>
                </div>

                <div className={styles.actions}>
                    <Button onClick={() => update(difficulty, problemCount)} variant="secondary">문제 새로 만들기 🔄</Button>
                    <Button onClick={() => window.print()} variant="primary">출력 / PDF 저장 🖨️</Button>
                </div>
            </div>

            {/* 문제 페이지들 */}
            {paginatedProblems.map((pageProblems, pageIndex) => (
                <div key={`page-${pageIndex}`} className={styles.worksheet}>
                    <div className={styles.wsHeader}>
                        <div className={styles.wsTitle}>{gradeId}학년 수학 {levelLabel}문장제 ({pageIndex + 1}/{paginatedProblems.length})</div>
                        <div className={styles.wsMeta}>
                            <span>날짜: ______________</span>
                            <span>이름: ______________</span>
                        </div>
                    </div>

                    <div className={styles.problemList}>
                        {pageProblems.map((p) => (
                            <div key={p.id} className={styles.problemItem}>
                                <div className={styles.problemTop}>
                                    <span className={styles.pNum}>{p.id}.</span>
                                    <div className={styles.pContent}><MathText>{p.q}</MathText></div>
                                </div>
                                <div className={styles.answerSpace}>
                                    <div className={styles.solutionLine}>식: __________________________________________________</div>
                                    <div className={styles.answerLine}>답: _______________________</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className={styles.wsFooter}>
                        매쓰 펫토리(Math Petory) - 문장을 읽고 이해하는 힘!
                    </div>
                </div>
            ))}

            {/* 정답지 */}
            <div className={`${styles.worksheet} ${styles.answerKey}`}>
                <h2 className={styles.wsTitle}>[ 정답지 ]</h2>
                <div className={styles.answerGrid}>
                    {problems.map(p => (
                        <div key={p.id} className={styles.aItem}>
                            <strong>{p.id}번:</strong> <MathText>{p.ans}</MathText> (<MathText>{p.exp}</MathText>)
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default WordProblemWorksheet;
