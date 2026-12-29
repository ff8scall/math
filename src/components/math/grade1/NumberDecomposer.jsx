import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageHeader from '../../common/PageHeader';
import Button from '../../common/Button';
import { JsonLd, generateCourseSchema } from '../../seo/JsonLd';
import { fixNumberParticles } from '../../../utils/math/particles';
import styles from './NumberDecomposer.module.css';
import confetti from 'canvas-confetti';

const NumberDecomposer = () => {
    const [mode, setMode] = useState('split'); // 'split' (가르기), 'gather' (모으기)
    const [targetNumber, setTargetNumber] = useState(7);
    const [counts, setCounts] = useState({ left: 0, right: 0 });
    const [remaining, setRemaining] = useState(7);
    const [gatherStart, setGatherStart] = useState({ left: 0, right: 0 });

    const [moves, setMoves] = useState([]);

    useEffect(() => {
        reset();
    }, [targetNumber, mode]);

    const reset = () => {
        setMoves([]);
        if (mode === 'split') {
            setRemaining(targetNumber);
            setCounts({ left: 0, right: 0 });
        } else {
            // Randomly split for gather mode
            const left = Math.floor(Math.random() * (targetNumber - 1)) + 1;
            setCounts({ left, right: targetNumber - left });
            setGatherStart({ left, right: targetNumber - left });
            setRemaining(0);
        }
    };

    const moveBall = (from, to) => {
        if (from === 'top' && remaining > 0) {
            setRemaining(prev => prev - 1);
            setCounts(prev => ({ ...prev, [to]: prev[to] + 1 }));
        } else if (to === 'top' && counts[from] > 0) {
            setCounts(prev => ({ ...prev, [from]: prev[from] - 1 }));
            setRemaining(prev => prev + 1);
        }

        // Check success
        if (mode === 'split' && remaining === 1 && (from === 'top')) {
            // The last ball being moved
            if (counts.left + counts.right + 1 === targetNumber) {
                setTimeout(() => confetti(), 500);
            }
        } else if (mode === 'gather' && counts[from] === 1 && to === 'top') {
             if (remaining + 1 === targetNumber) {
                setTimeout(() => confetti(), 500);
            }
        }
    };

    const play = (from, to) => {
        if ((from === 'top' ? remaining : counts[from]) === 0) return;
        moveBall(from, to);
        setMoves(prev => [...prev, { from, to }]);
    };

    const undo = () => {
        const { from, to } = moves[moves.length - 1];
        moveBall(to, from);
        setMoves(moves.slice(0, -1));
    };

    const { left, right } = mode === 'split' ? counts : gatherStart;
    const and = fixNumberParticles(`${left}와`).slice(-1);

    return (
        <div className={styles.container}>
            <PageHeader title="숫자 친구들 가르기와 모으기" />
            
            <div className={styles.card}>
                <div className={styles.modeToggle}>
                    <Button onClick={() => setMode('split')} variant={mode === 'split' ? 'primary' : 'secondary'}>🍌 가르기 (나누기)</Button>
                    <Button onClick={() => setMode('gather')} variant={mode === 'gather' ? 'primary' : 'secondary'}>🍎 모으기 (합치기)</Button>
                </div>

                <div className={styles.stats}>
                    <div className={styles.formula}>
                        {mode === 'split' ? (
                            <>
                                <div className={`${styles.numberCircle} ${styles.targetCircle}`}>{targetNumber}</div>
                                <span>→</span>
                                <div className={styles.numberCircle}>{left}</div>
                                <span>{and}</span>
                                <div className={styles.numberCircle}>{right}</div>
                            </>
                        ) : (
                            <>
                                <div className={styles.numberCircle}>{left}</div>
                                <span>{and}</span>
                                <div className={styles.numberCircle}>{right}</div>
                                <span>→</span>
                                <div className={`${styles.numberCircle} ${styles.targetCircle}`}>{remaining === targetNumber ? targetNumber : '?'}</div>
                            </>
                        )}
                    </div>
                </div>

                {/* Main Visual Zone */}
                <div style={{ padding: '2rem', background: '#f8fafc', borderRadius: '24px', marginTop: '2rem' }}>
                    {/* Top Box (Parent) */}
                    <div className={styles.box} onClick={() => mode === 'gather' && (counts.left > 0 ? play('left', 'top') : play('right', 'top'))}>
                        <div className={styles.boxLabel}>전체 구슬</div>
                        <AnimatePresence>
                            {Array.from({ length: remaining }).map((_, i) => (
                                <motion.div 
                                    key={`rem-${i}`} 
                                    className={styles.ball}
                                    layoutId={`ball-${i}`}
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0 }}
                                />
                            ))}
                        </AnimatePresence>
                    </div>

                    <div className={styles.playZone} style={{ marginTop: '2rem' }}>
                        <div className={styles.box} onClick={() => mode === 'split' ? play('top', 'left') : play('left', 'top')}>
                            <div className={styles.boxLabel}>왼쪽 친구</div>
                            {Array.from({ length: counts.left }).map((_, i) => (
                                <motion.div key={`l-${i}`} className={styles.ball} layoutId={`l-ball-${i}`} />
                            ))}
                        </div>
                        <div className={styles.box} onClick={() => mode === 'split' ? play('top', 'right') : play('right', 'top')}>
                            <div className={styles.boxLabel}>오른쪽 친구</div>
                            {Array.from({ length: counts.right }).map((_, i) => (
                                <motion.div key={`r-${i}`} className={styles.ball} layoutId={`r-ball-${i}`} />
                            ))}
                        </div>
                    </div>
                </div>

                <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                    <Button onClick={undo} disabled={moves.length === 0} variant="outline">↩️ 하나 되돌리기</Button>
                </div>

                <div className={styles.explanation}>
                    {mode === 'split' 
                        ? `💡 두 친구 칸을 눌러 구슬 ${targetNumber}개를 나누어 주세요. 어떻게 나눌 수 있을까요?`
                        : `💡 두 친구의 구슬을 눌러 한곳에 모아 보세요. 모두 몇 개가 될까요?`
                    }
                </div>

                <div className={styles.controls}>
                    <label style={{ display: 'block', marginBottom: '1rem', fontWeight: 'bold' }}>연습할 숫자 선택</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
                        {[2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                            <Button 
                                key={n} 
                                onClick={() => n === targetNumber ? reset() : setTargetNumber(n)} 
                                variant={targetNumber === n ? 'accent' : 'outline'}
                                size="small"
                                style={{ minWidth: 48, minHeight: 48 }}
                            >
                                {n}
                            </Button>
                        ))}
                    </div>
                </div>
            </div>

            <JsonLd data={generateCourseSchema("초등 1학년 수 가르기와 모으기", "덧셈과 뺄셈의 기초인 수의 분해와 합성을 구체물을 통해 직관적으로 학습합니다.")} />
        </div>
    );
};

export default NumberDecomposer;
