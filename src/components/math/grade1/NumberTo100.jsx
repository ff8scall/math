import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../common/Button';
import confetti from 'canvas-confetti';
import { updateCoins } from '../../../utils/storage/storageManager';
import { JsonLd, generateCourseSchema } from '../../seo/JsonLd';
import PageHeader from '../../common/PageHeader';
import { fixNumberParticles, hasFinalConsonant, matchParticle } from '../../../utils/math/particles';
import { isSameAnswer } from '../../../utils/math/checkAnswer';
import { rand } from '../../../utils/math/problemUtils';
import styles from './NumberTo100.module.css';
import { waitForNext } from '../../../utils/nextStep';

const NumberTo100 = () => {
    const [mode, setMode] = useState('explore');
    const [tens, setTens] = useState(5);
    const [ones, setOnes] = useState(7);
    const [quizData, setQuizData] = useState(null);
    const [userAnswer, setUserAnswer] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [showAnswer, setShowAnswer] = useState(false);

    const currentNumber = tens * 10 + ones;
    const moveBy = (diff) => {
        setTens(Math.floor((currentNumber + diff) / 10));
        setOnes((currentNumber + diff) % 10);
    };

    // 37 -> 삼십칠
    const readNumber = (n) => {
        if (n === 100) return '백';
        const digits = '영일이삼사오육칠팔구';
        const t = Math.floor(n / 10);
        return (t > 1 ? digits[t] : '') + '십' + (n % 10 ? digits[n % 10] : '');
    };

    // 25 -> 10개씩 묶음 2개와 낱개 5개
    const toBundles = (n) => `10개씩 묶음 ${Math.floor(n / 10)}개` + (n % 10 ? `와 낱개 ${n % 10}개` : '');

    // Some questions use only tens, so that 100 comes up too
    const pickNumber = () => rand.int(1, 5) === 1 ? rand.int(1, 10) * 10 : rand.int(10, 100);

    const generateQuiz = () => {
        const types = ['read', 'write', 'compare', 'count-tens'];
        const type = types[Math.floor(Math.random() * types.length)];

        if (type === 'read') {
            const num = pickNumber();
            const word = readNumber(num);
            setQuizData({
                type, question: `${word}${matchParticle('을', hasFinalConsonant(word))} 숫자로 쓰면?`,
                answer: num, explanation: fixNumberParticles(`${toBundles(num)}니까 ${num}이에요.`)
            });
        } else if (type === 'write') {
            const num = pickNumber();
            const o = num % 10;
            setQuizData({
                type, question: `${toBundles(num)}는 몇인가요?`,
                answer: num,
                explanation: fixNumberParticles(o === 0
                    ? `${toBundles(num)}는 ${num}이에요.`
                    : `${toBundles(num - o)}는 ${num - o}, 낱개 ${o}개는 ${o}이니까 ${num}이에요.`)
            });
        } else if (type === 'compare') {
            const n1 = pickNumber();
            let n2;
            do { n2 = pickNumber(); } while (n2 === n1);
            setQuizData({
                type, question: fixNumberParticles(`${n1}과 ${n2} 중 더 작은 수는?`),
                choices: [n1, n2], answer: Math.min(n1, n2),
                explanation: fixNumberParticles(`${Math.min(n1, n2)}가 더 작아요.`)
            });
        } else {
            const num = pickNumber();
            setQuizData({
                type, question: `${num}에는 10개씩 묶음이 몇 개 있나요?`,
                answer: Math.floor(num / 10),
                explanation: fixNumberParticles(`${num}은 ${toBundles(num)}예요.`)
            });
        }
        setUserAnswer(''); setFeedback(null); setShowAnswer(false);
    };

    useEffect(() => { if (mode === 'practice' && !quizData) generateQuiz(); }, [mode]);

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
            <div className={styles.modeTabs}>
                <Button onClick={() => setMode('explore')} variant={mode === 'explore' ? 'primary' : 'secondary'} size="large">🔍 탐험하기</Button>
                <Button onClick={() => setMode('practice')} variant={mode === 'practice' ? 'primary' : 'secondary'} size="large">✏️ 문제 풀기</Button>
            </div>

            {mode === 'explore' ? (
                <div className={styles.explore}>
                    <h2 className={styles.title}>100까지의 수 배우기</h2>
                    <p className={styles.subtitle}>100까지 세고 쓰기를 배워요!</p>

                    <div className={styles.numberDisplay}><span className={styles.bigNumber}>{currentNumber}</span></div>

                    <div className={styles.gridContainer}>
                        <div className={styles.grid100}>
                            {[...Array(100)].map((_, i) => {
                                const num = i + 1;
                                return (
                                    <div key={i} className={`${styles.cell} ${num === currentNumber ? styles.active : ''} ${num < currentNumber ? styles.passed : ''}`}
                                        onClick={() => { setTens(Math.floor(num / 10)); setOnes(num % 10); }}>
                                        {num}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className={styles.controls}>
                        <Button onClick={() => moveBy(-10)} disabled={currentNumber < 10}>10 작은 수</Button>
                        <Button onClick={() => moveBy(-1)} disabled={currentNumber === 0}>1 작은 수</Button>
                        <Button onClick={() => moveBy(1)} disabled={currentNumber === 100}>1 큰 수</Button>
                        <Button onClick={() => moveBy(10)} disabled={currentNumber > 90}>10 큰 수</Button>
                    </div>

                    <div className={styles.helpBox}>
                        <h3>💡 알아두기</h3>
                        <p>• 100은 10개씩 묶음 10개예요. 백이라고 읽어요.</p>
                        <p>• 57은 10개씩 묶음 5개와 낱개 7개예요.</p>
                        <p>• 10씩 뛰어 세기: 10, 20, 30...</p>
                    </div>
                </div>
            ) : (
                <div className={styles.practice}>
                    <h2 className={styles.title}>100까지의 수 문제</h2>
                    {quizData && (
                        <div className={styles.problemCard}>
                            <h3 className={styles.question}>{quizData.question}</h3>

                            {quizData.choices ? (
                                <div className={styles.choiceButtons}>
                                    {quizData.choices.map(c => (
                                        <button key={c} className={`${styles.choiceBtn} ${userAnswer == c ? styles.selected : ''}`}
                                            onClick={() => setUserAnswer(c.toString())} disabled={feedback === 'correct' || showAnswer}>
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <input type="number" value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)}
                                    placeholder="답 입력" disabled={feedback === 'correct' || showAnswer} className={styles.input} />
                            )}

                            <div className={styles.buttons}>
                                <Button
                                    onClick={checkAnswer}
                                    disabled={!userAnswer || feedback === 'correct' || showAnswer}
                                    fullWidth
                                    size="large"
                                    variant="primary"
                                >
                                    제출하기
                                </Button>
                                {!showAnswer && feedback !== 'correct' && (
                                    <Button
                                        onClick={() => { setShowAnswer(true); setFeedback('skipped'); }}
                                        variant="ghost"
                                        fullWidth
                                        size="medium"
                                    >
                                        💡 잘 모르겠어요
                                    </Button>
                                )}
                            </div>

                            <AnimatePresence>
                                {feedback === 'correct' && <motion.div className={styles.feedbackCorrect}>🎉 정답! (+10 코인)</motion.div>}
                                {feedback === 'incorrect' && <motion.div className={styles.feedbackIncorrect}>😅 다시!</motion.div>}
                                {showAnswer && (
                                    <motion.div className={styles.feedbackAnswer}>
                                        <div className={styles.answerBox}><p><strong>정답:</strong> {quizData.answer}</p><p>{quizData.explanation}</p></div>
                                        <Button onClick={generateQuiz} size="large">다음 문제</Button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            )}
            <JsonLd data={generateCourseSchema("100까지의 수", "100까지 수를 세고 읽고 쓰는 방법을 배웁니다.")} />
        </div>
    );
};

export default NumberTo100;
