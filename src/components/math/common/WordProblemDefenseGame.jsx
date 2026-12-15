import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../common/Button';
import { updateCoins, recordWrongAnswer } from '../../../utils/storage/storageManager';
import { isSameAnswer } from '../../../utils/math/checkAnswer';
import { countDefenseProblems, generateDefenseProblem } from '../../../data/defenseProblems';
import confetti from 'canvas-confetti';
import { JsonLd, generateCourseSchema } from '../../seo/JsonLd';
import PageHeader from '../../common/PageHeader';
import MathText from '../../common/MathText';
import styles from './WordProblemDefenseGame.module.css';

const WordProblemDefenseGame = () => {
    const grade = Number(useParams().gradeId);
    // Stage logic: 1 = Identify Goal, 2 = Identify Conditions, 3 = Solve
    const [stage, setStage] = useState(1);
    const [problemIndex, setProblemIndex] = useState(0);
    const [currentProblem, setCurrentProblem] = useState(() => generateDefenseProblem(grade, 0));
    const [health, setHealth] = useState(3);
    const [feedback, setFeedback] = useState(null);
    const [userAnswer, setUserAnswer] = useState('');

    const generateProblem = () => {
        const nextIndex = (problemIndex + 1) % countDefenseProblems(grade);
        setProblemIndex(nextIndex);
        setCurrentProblem(generateDefenseProblem(grade, nextIndex));
        setStage(1);
        setUserAnswer('');
        setFeedback(null);
    };

    const handleGoalClick = (opt) => {
        if (feedback) return;
        if (opt === currentProblem.goal) {
            setFeedback('correct-stage1');
            setTimeout(() => {
                setFeedback(null);
                setStage(2);
            }, 1000);
        } else {
            takeDamage();
        }
    };

    const handleConditionClick = (opt) => {
        if (feedback) return;
        if (opt === currentProblem.condition) {
            setFeedback('correct-stage2');
            setTimeout(() => {
                setFeedback(null);
                setStage(3);
            }, 1000);
        } else {
            takeDamage();
        }
    };

    const checkFinalAnswer = () => {
        if (feedback || !userAnswer.trim()) return;
        if (isSameAnswer(userAnswer, currentProblem.answer)) {
            confetti();
            updateCoins(30);
            setFeedback('correct-stage3');
        } else {
            takeDamage();
        }
    };

    const takeDamage = () => {
        recordWrongAnswer();
        setHealth(h => Math.max(0, h - 1));
        setFeedback('error');
        if (health <= 1) {
            setTimeout(() => {
                setHealth(3);
                generateProblem();
            }, 2500);
        } else {
            setTimeout(() => setFeedback(null), 1000);
        }
    };

    return (
        <div className={styles.container}>
            <PageHeader title="문장제 방어 게임" />
            
            <div className={styles.intro}>
                <h3 className={styles.subtitle}>숫자만 보고 무작정 계산하는 습관은 NO! 문제의 진짜 의도를 파악하세요.</h3>
                
                <div className={styles.healthBar}>
                    생명력: {Array.from({ length: 3 }).map((_, i) => (
                        <span key={i} className={i < health ? styles.heartAlive : styles.heartDead}>❤️</span>
                    ))}
                </div>
            </div>

            <div className={styles.gameBoard}>
                <div className={styles.monsterArea}>
                    <motion.div 
                        className={styles.monster}
                        animate={feedback === 'error' ? { x: [-10, 10, -10, 0] } : { y: [0, -10, 0] }}
                        transition={feedback === 'error' ? { duration: 0.4 } : { repeat: Infinity, duration: 2 }}
                    >
                        👾 문장제 몬스터
                    </motion.div>
                </div>

                <div className={styles.problemBox}>
                    <p className={styles.problemText}><MathText>{currentProblem.text}</MathText></p>
                </div>

                <AnimatePresence mode="wait">
                    {stage === 1 && (
                        <motion.div key="stage1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={styles.stageBox}>
                            <h3>1단계: 이 문제에서 <strong>'구해야 하는 것'</strong>은 무엇인가요?</h3>
                            <div className={styles.options}>
                                {currentProblem.goalOptions.map(opt => (
                                    <Button key={opt} onClick={() => handleGoalClick(opt)} variant="outline" fullWidth><MathText>{opt}</MathText></Button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {stage === 2 && (
                        <motion.div key="stage2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={styles.stageBox}>
                            <h3>2단계: 문제를 풀기 위해 <strong>'필요한 조건(숫자)'</strong>은 무엇인가요?</h3>
                            <p className={styles.hintText}>💡 {currentProblem.hint}</p>
                            <div className={styles.options}>
                                {currentProblem.conditionOptions.map(opt => (
                                    <Button key={opt} onClick={() => handleConditionClick(opt)} variant="outline" fullWidth><MathText>{opt}</MathText></Button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {stage === 3 && (
                        <motion.div key="stage3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={styles.stageBox}>
                            <h3>3단계: 이제 식을 세워 정답을 계산하세요!</h3>
                            <div className={styles.solveArea}>
                                <input 
                                    type="text" inputMode="decimal" 
                                    value={userAnswer}
                                    onChange={(e) => setUserAnswer(e.target.value)}
                                    placeholder="정답(숫자) 입력"
                                    className={styles.answerInput}
                                    onKeyDown={(e) => e.key === 'Enter' && checkFinalAnswer()}
                                />
                                <Button onClick={checkFinalAnswer} size="large" variant="accent">공격하기! ⚔️</Button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {feedback === 'correct-stage1' && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className={styles.fbCorrect}>정답! 구해야 할 것을 정확히 찾았어요!</motion.div>}
                    {feedback === 'correct-stage2' && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className={styles.fbCorrect}>정확해요! 함정에 빠지지 않았군요!</motion.div>}
                    {feedback === 'correct-stage3' && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className={styles.fbVictory}>
                            🎉 몬스터 처치 완료! 완벽하게 풀었어요! (+30 코인)
                            <Button onClick={generateProblem} style={{ marginTop: '10px' }}>다음 몬스터 도전 👉</Button>
                        </motion.div>
                    )}
                    {feedback === 'error' && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={styles.fbError}>{health > 0 ? '앗! 다시 생각해 보세요. 생명력이 줄었어요!' : `생명력을 모두 썼어요. 정답: ${currentProblem.answer}. 새 문제로 다시 도전해요!`}</motion.div>}
                </AnimatePresence>
            </div>
            <JsonLd data={generateCourseSchema("문장제 문제 해석", "문장으로 된 수학 문제를 논리적으로 분석하고 해결하는 훈련을 합니다.")} />
        </div>
    );
};

export default WordProblemDefenseGame;
