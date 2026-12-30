// 시각과 시간 (2학년 버전)
import React, { useState, useEffect } from 'react';
import Button from '../../common/Button';
import confetti from 'canvas-confetti';
import { updateCoins } from '../../../utils/storage/storageManager';
import { isSameAnswer } from '../../../utils/math/checkAnswer';
import PageHeader from '../../common/PageHeader';
import { JsonLd, generateCourseSchema } from '../../seo/JsonLd';
import styles from './TimeCalculation.module.css';
import { waitForNext } from '../../../utils/nextStep';

const TimeCalculation = () => {
    const [startHour, setStartHour] = useState(2);
    const [duration, setDuration] = useState(3);
    const [quizData, setQuizData] = useState(null);
    const [userAnswer, setUserAnswer] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [showAnswer, setShowAnswer] = useState(false);

    const endHour = (startHour + duration) % 12 || 12;

    const generateQuiz = () => {
        const s = Math.floor(Math.random() * 10) + 1;
        const d = Math.floor(Math.random() * 5) + 1;
        setQuizData({
            start: s, duration: d, answer: (s + d) % 12 || 12,
            question: `${s}시부터 ${d}시간 후는 몇 시인가요?`,
            explanation: s + d > 12
                ? `시계에서 12시 다음은 1시예요. ${s}시에서 ${d}시간이 지나면 ${s + d - 12}시예요.`
                : `${s}시에서 ${d}시간이 지나면 ${s + d}시예요.`
        });
        setUserAnswer(''); setFeedback(null); setShowAnswer(false);
    };

    useEffect(() => { generateQuiz(); }, []);

    const checkAnswer = () => {
        if (isSameAnswer(userAnswer, quizData.answer)) {
            setFeedback('correct'); confetti(); updateCoins(10);
            waitForNext(generateQuiz);
        } else {
            setFeedback('incorrect');
        }
    };

    return (
        <div className={styles.container}>
            <PageHeader />
            <h2 className={styles.title}>시각과 시간 탐험</h2>
            <div className={styles.visual}>
                <div className={styles.timeBox}><div className={styles.label}>시작</div><div className={styles.time}>{startHour}시</div></div>
                <div className={styles.arrow}>+ {duration}시간 →</div>
                <div className={styles.timeBox}><div className={styles.label}>끝</div><div className={styles.time}>{endHour}시</div></div>
            </div>
            <div className={styles.controls}>
                <div><label>시작 시각:</label><select value={startHour} onChange={(e) => setStartHour(Number(e.target.value))}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></div>
                <div><label>시간:</label><select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>{Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></div>
            </div>
            {quizData && (
                <div className={styles.quiz}>
                    <h3>{quizData.question}</h3>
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
            <JsonLd data={generateCourseSchema("시각과 시간", "시각과 시간의 개념을 이해하고 시간의 흐름을 배웁니다.")} />
        </div>
    );
};

export default TimeCalculation;
