// 곱셈구구
import React, { useState, useEffect, useRef } from 'react';
import Button from '../../common/Button';
import confetti from 'canvas-confetti';
import { updateCoins } from '../../../utils/storage/storageManager';
import { isSameAnswer } from '../../../utils/math/checkAnswer';
import PageHeader from '../../common/PageHeader';
import { fixNumberParticles } from '../../../utils/math/particles';
import styles from './MultiplicationTable.module.css';

const MultiplicationTable = () => {
    const [dan, setDan] = useState(2);
    const [quizData, setQuizData] = useState(null);
    const [userAnswer, setUserAnswer] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [showAnswer, setShowAnswer] = useState(false);

    const nextTimer = useRef(null);

    const generateQuiz = () => {
        // A pending timer would replace this question with one for the old table
        clearTimeout(nextTimer.current);
        let n;
        do n = Math.floor(Math.random() * 9) + 1; while (n === quizData?.num);
        setQuizData({ dan, num: n, answer: dan * n, explanation: fixNumberParticles(`${dan}씩 ${n}묶음은 ${dan * n}이에요.`) });
        setUserAnswer(''); setFeedback(null); setShowAnswer(false);
    };

    useEffect(() => { generateQuiz(); }, [dan]);

    const checkAnswer = () => {
        if (isSameAnswer(userAnswer, quizData.answer)) {
            setFeedback('correct'); confetti(); updateCoins(10);
            nextTimer.current = setTimeout(generateQuiz, 2000);
        } else {
            setFeedback('incorrect');
        }
    };

    return (
        <div className={styles.container}>
            <PageHeader title="곱셈구구" />
            <div className={styles.tabs}>
                {[2, 3, 4, 5, 6, 7, 8, 9].map(d => (
                    <button key={d} onClick={() => setDan(d)} className={dan === d ? styles.active : ''}>{d}단</button>
                ))}
            </div>
            <div className={styles.table}>
                {[...Array(9)].map((_, i) => (
                    <div key={i} className={styles.row}>{dan} × {i + 1} = {dan * (i + 1)}</div>
                ))}
            </div>
            {quizData && (
                <div className={styles.quiz}>
                    <h3>{quizData.dan} × {quizData.num} = ?</h3>
                    <input type="number" value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)} disabled={feedback === 'correct' || showAnswer} className={styles.input} />
                    <div className={styles.buttons}>
                        <Button onClick={checkAnswer} disabled={!userAnswer || feedback === 'correct' || showAnswer} fullWidth size="large" variant="primary">제출하기</Button>
                        {!showAnswer && feedback !== 'correct' && (
                            <Button onClick={() => { setShowAnswer(true); setFeedback('skipped'); }} variant="ghost" fullWidth size="medium">💡 잘 모르겠어요</Button>
                        )}
                    </div>
                    {feedback === 'correct' && <div className={styles.correct}>🎉 정답!</div>}
                    {feedback === 'incorrect' && <div className={styles.incorrect}>😅 다시!</div>}
                    {showAnswer && (
                        <div>
                            <div className={styles.answerBox}><p><strong>정답:</strong> {quizData.answer}</p><p>{quizData.explanation}</p></div>
                            <Button onClick={generateQuiz} size="large">다음 문제</Button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default MultiplicationTable;
