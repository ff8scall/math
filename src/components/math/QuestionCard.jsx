import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import Button from '../common/Button';
import MathText from '../common/MathText';
import { isSameAnswer } from '../../utils/math/checkAnswer';
import styles from './MathQuiz.module.css';

// One question with grading, retry and explanation.
// question: { q, ans, exp, choices?, exact?, ordered?, label, format?, path? }
// onMiss runs once, on the first wrong answer or when the child gives up.
// onCorrect(isFirstTry) returns the coins earned. Give it a new key per question.
const QuestionCard = ({ question, onMiss, onCorrect, onNext, nextLabel = '다음 문제 ➔' }) => {
    const [userAnswer, setUserAnswer] = useState('');
    const [status, setStatus] = useState('asking'); // 'asking' | 'wrong' | 'correct' | 'revealed'
    const [attempts, setAttempts] = useState(0);
    const [earned, setEarned] = useState(0);
    const hasMissed = useRef(false);
    const isDone = status === 'correct' || status === 'revealed';

    const markMissed = () => {
        if (hasMissed.current) return;
        hasMissed.current = true;
        onMiss();
    };

    const submit = (answer) => {
        if (!answer.trim() || isDone) return;
        const { exact, ordered } = question;
        if (!isSameAnswer(answer, question.ans, { exact, ordered })) {
            markMissed();
            setAttempts(attempts + 1);
            setStatus('wrong');
            return;
        }
        setEarned(onCorrect(!hasMissed.current));
        setStatus('correct');
        confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
    };

    const reveal = () => {
        markMissed();
        setStatus('revealed');
    };

    return (
        <div className={styles.quizCard}>
            <div className={styles.topicLabel}>{question.label}</div>
            <div className={styles.problemDisplay}>
                <span className={styles.questionText}><MathText>{question.q}</MathText></span>
            </div>

            {question.choices ? (
                <div className={styles.choices}>
                    {question.choices.map((choice) => (
                        <Button key={choice} onClick={() => submit(choice)} disabled={isDone} variant="outline" fullWidth size="large"><MathText>{choice}</MathText></Button>
                    ))}
                </div>
            ) : (
                <form className={styles.answerForm} onSubmit={(e) => { e.preventDefault(); submit(userAnswer); }}>
                    <input
                        type="text"
                        inputMode={/^\d+(\.\d+)?$/.test(question.ans) ? 'decimal' : 'text'}
                        autoComplete="off"
                        autoFocus
                        aria-label="정답"
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        className={`${styles.input} ${status === 'wrong' ? styles.error : ''}`}
                        placeholder="정답"
                        disabled={isDone}
                    />
                    {question.format && <p className={styles.formatHint}>{question.format}</p>}
                    {!isDone && <Button type="submit" fullWidth size="large" variant="primary">제출하기</Button>}
                </form>
            )}

            {!isDone && (
                <Button onClick={reveal} variant="ghost" fullWidth size="medium">💡 잘 모르겠어요</Button>
            )}

            <div aria-live="polite">
                {status === 'wrong' && (
                    <motion.div key={attempts} className={styles.feedbackIncorrect} initial={{ x: 0 }} animate={{ x: [0, -8, 8, -8, 0] }}>
                        다시 한번 생각해 보세요! 🤔
                    </motion.div>
                )}
                {status === 'correct' && <div className={styles.feedbackCorrect}>정답이에요! +{earned} 코인 🪙</div>}
                {isDone && (
                    <div className={styles.feedbackSkipped}>
                        <div className={styles.answerBox}>
                            <p className={styles.finalAns}><strong>정답:</strong> <MathText>{question.ans}</MathText></p>
                            <p className={styles.explanation}><MathText>{question.exp}</MathText></p>
                        </div>
                        {/* Focused so that Enter goes on to the next question */}
                        <Button autoFocus onClick={onNext} fullWidth size="large">{nextLabel}</Button>
                        {status === 'revealed' && question.path && (
                            <Link to={question.path} className={styles.lessonLink}>{question.label} 다시 배우기</Link>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuestionCard;
