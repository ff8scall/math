import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageHeader from '../common/PageHeader';
import Button from '../common/Button';
import confetti from 'canvas-confetti';
import { updateCoins } from '../../utils/storage/storageManager';
import { fixNumberParticles } from '../../utils/math/particles';
import { JsonLd, generateCourseSchema } from '../seo/JsonLd';
import styles from './WeightVolumeConverter.module.css';
import { waitForNext } from '../../utils/nextStep';

const BEAKER_TOP = 2200; // mL, so 2 L does not fill the beaker to the brim
const DIAL_START = -150; // degrees from the top
const DIAL_TURN = 300; // less than a full turn, so 0 and 2 kg are apart
const DIAL_LABELS = { 0: '0', 500: '500g', 1000: '1kg', 1500: '1500g', 2000: '2kg' };

const dialAngle = (grams) => DIAL_START + (grams / 2000) * DIAL_TURN;

const dialPoint = (grams, radius) => {
    const angle = (dialAngle(grams) * Math.PI) / 180;
    return { x: 100 + radius * Math.sin(angle), y: 100 - radius * Math.cos(angle) };
};

// 1300, 'L', 'mL' -> "1 L 300 mL"; a part that is 0 is left out
const formatParts = (value, unit, smallUnit) => [
    value >= 1000 && `${Math.floor(value / 1000)} ${unit}`,
    value % 1000 > 0 && `${value % 1000} ${smallUnit}`,
].filter(Boolean).join(' ');

const makeCompareQuiz = (isVolume) => {
    const [unit, smallUnit] = isVolume ? ['L', 'mL'] : ['kg', 'g'];
    const total = (Math.floor(Math.random() * 2) + 1) * 1000 + (Math.floor(Math.random() * 19) + 1) * 50;
    const other = total + (Math.floor(Math.random() * 9) - 4) * 50;
    const mixedText = `${Math.floor(total / 1000)}${unit} ${total % 1000}${smallUnit}`;
    const otherText = `${other}${smallUnit}`;
    const [a, b] = Math.random() > 0.5 ? [mixedText, otherText] : [otherText, mixedText];
    return {
        category: isVolume ? 'volume' : 'weight', type: 'choice',
        question: fixNumberParticles(`${a}와 ${b} 중 어느 것이 더 ${isVolume ? '많은가요' : '무거운가요'}? 같으면 '같음'을 골라요.`),
        choices: [a, b, '같음'],
        ans: total === other ? '같음' : (total > other ? mixedText : otherText),
        hint: `1${unit} = 1000${smallUnit}예요. 같은 단위로 바꾸어 비교해 보세요.`
    };
};

const WeightVolumeConverter = () => {
    const [mode, setMode] = useState('explore');
    const [category, setCategory] = useState('volume'); // 'volume', 'weight'
    const [ml, setMl] = useState(500);
    const [g, setG] = useState(500);
    const [quizData, setQuizData] = useState(null);
    const [userAnswer, setUserAnswer] = useState('');
    const [userAnswerSmall, setUserAnswerSmall] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [showAnswer, setShowAnswer] = useState(false);

    const generateQuiz = () => {
        const isVolume = Math.random() > 0.5;
        const type = ['convert', 'compare', 'add'][Math.floor(Math.random() * 3)];

        let q = {};
        if (type === 'convert') {
            const val = (Math.floor(Math.random() * 2) + 1) * 1000 + (Math.floor(Math.random() * 9) + 1) * 100;
            if (isVolume) {
                q = {
                    category: 'volume', type: 'two_parts',
                    question: `${val}mL는 몇 L 몇 mL인가요?`,
                    ans: Math.floor(val / 1000).toString(),
                    ansSmall: (val % 1000).toString(),
                    unit: 'L', smallUnit: 'mL', hint: '1000mL = 1L'
                };
            } else {
                q = {
                    category: 'weight', type: 'two_parts',
                    question: `${val}g은 몇 kg 몇 g인가요?`,
                    ans: Math.floor(val / 1000).toString(),
                    ansSmall: (val % 1000).toString(),
                    unit: 'kg', smallUnit: 'g', hint: '1000g = 1kg'
                };
            }
        } else if (type === 'compare') {
            q = makeCompareQuiz(isVolume);
        } else {
            const a = Math.floor(Math.random() * 800) + 100;
            const b = Math.floor(Math.random() * 800) + 100;
            const unit = isVolume ? 'mL' : 'g';
            q = {
                category: isVolume ? 'volume' : 'weight', type: 'single',
                question: `${a}${unit} + ${b}${unit} = ?`,
                ans: (a + b).toString(),
                unit, hint: '두 수를 더해보세요.'
            };
        }

        setQuizData(q);
        setUserAnswer('');
        setUserAnswerSmall('');
        setFeedback(null);
        setShowAnswer(false);
    };

    useEffect(() => {
        if (mode === 'practice' && !quizData) generateQuiz();
    }, [mode]);

    const checkAnswer = () => {
        let correct = false;
        if (quizData.type === 'two_parts') {
            correct = userAnswer === quizData.ans && userAnswerSmall === quizData.ansSmall;
        } else if (quizData.type === 'choice') {
            correct = userAnswer === quizData.ans;
        } else {
            correct = userAnswer === quizData.ans;
        }

        if (correct) {
            setFeedback('correct');
            confetti();
            updateCoins(15);
            waitForNext(generateQuiz);
        } else {
            setFeedback('incorrect');
        }
    };

    return (
        <div className={styles.container}>
            <PageHeader />
            <div className={styles.tabHeader}>
                <Button onClick={() => setMode('explore')} variant={mode === 'explore' ? 'primary' : 'secondary'} size="large">🔍 원리 탐구</Button>
                <Button onClick={() => setMode('practice')} variant={mode === 'practice' ? 'primary' : 'secondary'} size="large">✏️ 문제 풀기</Button>
            </div>

            {mode === 'explore' ? (
                <div className={styles.explore}>
                        <h2 className={styles.title}>들이와 무게 측정의 원리 ⚖️</h2>
                    <p className={styles.subtitle}>비커와 저울을 사용해서 양을 측정해보세요.</p>

                    <div className={styles.categoryTabs}>
                        <Button onClick={() => setCategory('volume')} variant={category === 'volume' ? 'primary' : 'secondary'}>💧 들이 (mL, L)</Button>
                        <Button onClick={() => setCategory('weight')} variant={category === 'weight' ? 'primary' : 'secondary'}>⚖️ 무게 (g, kg)</Button>
                    </div>

                    <div className={styles.exploreCard}>
                        {category === 'volume' ? (
                            <div className={styles.volumeArea}>
                                <div className={styles.beakerContainer}>
                                    <motion.div
                                        className={styles.water}
                                        animate={{ height: `${(ml / BEAKER_TOP) * 100}%` }}
                                    />
                                    <div className={styles.beakerMarks}>
                                        {[2000, 1500, 1000, 500].map(val => (
                                            <div key={val} className={`${styles.mark} ${styles.majorMark}`} style={{ bottom: `${(val / BEAKER_TOP) * 100}%` }}>
                                                <span className={styles.markLabel}>{val === 1000 ? '1 L' : (val === 2000 ? '2 L' : `${val} mL`)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <input type="range" min="100" max="2000" step="50" value={ml} onChange={(e) => setMl(Number(e.target.value))} aria-label="물의 양(mL)" className={styles.slider} />
                                <div className={styles.resultBox}>
                                    <div>현재 양: <span className={styles.resultValue}>{ml} mL</span></div>
                                    <div style={{ fontSize: '1.2rem', color: '#666' }}>변환: {formatParts(ml, 'L', 'mL')}</div>
                                </div>
                            </div>
                        ) : (
                            <div className={styles.weightArea}>
                                <div className={styles.scaleContainer}>
                                    <div className={styles.scalePlate} />
                                    <div className={styles.scaleBody}>
                                        <svg viewBox="0 0 200 200" className={styles.scaleFace} role="img" aria-label={`${g}g을 가리키는 저울`}>
                                            <circle cx="100" cy="100" r="97" fill="white" stroke="#ddd" strokeWidth="3" />
                                            {Array.from({ length: 21 }, (_, i) => i * 100).map((grams) => {
                                                const isMajor = grams % 500 === 0;
                                                const outer = dialPoint(grams, 92);
                                                const inner = dialPoint(grams, isMajor ? 78 : 84);
                                                const label = dialPoint(grams, 60);
                                                return (
                                                    <g key={grams}>
                                                        <line x1={outer.x} y1={outer.y} x2={inner.x} y2={inner.y} stroke="#333" strokeWidth={isMajor ? 3 : 1.5} />
                                                        {isMajor && <text x={label.x} y={label.y} textAnchor="middle" dominantBaseline="central" fontSize="14" fontWeight="bold" fill="#333">{DIAL_LABELS[grams]}</text>}
                                                    </g>
                                                );
                                            })}
                                            <line x1="100" y1="100" x2="100" y2="24" className={styles.scaleNeedle} style={{ transform: `rotate(${dialAngle(g)}deg)` }} />
                                            <circle cx="100" cy="100" r="6" fill="#EA4335" />
                                        </svg>
                                        <div className={styles.scaleValue}>{g} g</div>
                                    </div>
                                </div>
                                <input type="range" min="100" max="2000" step="50" value={g} onChange={(e) => setG(Number(e.target.value))} aria-label="무게(g)" className={styles.slider} />
                                <div className={styles.resultBox}>
                                    <div>현재 무게: <span className={styles.resultValue}>{g} g</span></div>
                                    <div style={{ fontSize: '1.2rem', color: '#666' }}>변환: {formatParts(g, 'kg', 'g')}</div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className={styles.noteCard}>
                        <h3>💡 들이와 무게 핵심 정리</h3>
                        <p>• <strong>1 L (리터)</strong>는 1000 mL (밀리리터)와 같아요.</p>
                        <p>• <strong>1 kg (킬로그램)</strong>은 1000 g (그램)과 같아요.</p>
                        <p>• 단위가 다를 때는 1000 단위로 묶어서 생각하면 쉬워요!</p>
                    </div>
                </div>
            ) : (
                <div className={styles.practice}>
                    <h2 className={styles.title}>측정 마스터 퀴즈 ✏️</h2>
                    {quizData && (
                        <div className={styles.problemCard}>
                            <h3 className={styles.questionText}>{quizData.question}</h3>

                            {quizData.type === 'choice' ? (
                                <div className={styles.choiceGrid}>
                                    {quizData.choices.map(c => (
                                        <button
                                            key={c}
                                            className={`${styles.choiceItem} ${userAnswer === c ? styles.choiceActive : ''}`}
                                            onClick={() => setUserAnswer(c)}
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            ) : quizData.type === 'two_parts' ? (
                                <div className={styles.inputGroup}>
                                    <input type="number" value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)} className={styles.inputBox} />
                                    <span>{quizData.unit}</span>
                                    <input type="number" value={userAnswerSmall} onChange={(e) => setUserAnswerSmall(e.target.value)} className={styles.inputBox} />
                                    <span>{quizData.smallUnit}</span>
                                </div>
                            ) : (
                                <div className={styles.inputGroup}>
                                    <input type="number" value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)} className={styles.inputBox} />
                                    <span>{quizData.unit}</span>
                                </div>
                            )}

                            <Button onClick={checkAnswer} fullWidth size="large" variant="primary" disabled={feedback === 'correct'}>제출하기</Button>

                            <AnimatePresence>
                                {feedback === 'correct' && <motion.div className={styles.feedback} style={{ color: '#2e7d32', backgroundColor: '#e8f5e9' }}>🎉 정답입니다! (+15 코인)</motion.div>}
                                {feedback === 'incorrect' && <motion.div className={styles.feedback} style={{ color: '#c62828', backgroundColor: '#ffebee' }}>😅 다시 생각해보세요. 힌트: {quizData.hint}</motion.div>}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            )}
            <JsonLd data={generateCourseSchema("들이와 무게", "L, mL, kg, g 단위의 관계를 시각적으로 확인하고 문제를 풉니다.")} />
        </div>
    );
};

export default WeightVolumeConverter;
