import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../common/Button';
import confetti from 'canvas-confetti';
import { updateCoins } from '../../../utils/storage/storageManager';
import { isSameAnswer } from '../../../utils/math/checkAnswer';
import PageHeader from '../../common/PageHeader';
import { JsonLd, generateCourseSchema } from '../../seo/JsonLd';
import styles from './Shapes2nd.module.css';
import { waitForNext } from '../../../utils/nextStep';

const Shapes2nd = () => {
    const [mode, setMode] = useState('explore');
    const [selectedShape, setSelectedShape] = useState('triangle');
    const [quizData, setQuizData] = useState(null);
    const [userAnswer, setUserAnswer] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [showAnswer, setShowAnswer] = useState(false);

    const shapes = {
        triangle: { name: '삼각형', sides: 3, vertices: 3, color: '#FF6B6B', svg: 'M50,10 L90,90 L10,90 Z', vertexPoints: [[50, 10], [90, 90], [10, 90]] },
        quadrilateral: { name: '사각형', sides: 4, vertices: 4, color: '#4ECDC4', svg: 'M20,30 L80,30 L80,70 L20,70 Z', vertexPoints: [[20, 30], [80, 30], [80, 70], [20, 70]] },
        circle: { name: '원', sides: 0, vertices: 0, color: '#A78BFA', svg: 'M50,10 A40,40 0 0,1 50,90 A40,40 0 0,1 50,10 Z', vertexPoints: [] },
        pentagon: { name: '오각형', sides: 5, vertices: 5, color: '#FFA07A', svg: 'M50,10 L85,35 L70,75 L30,75 L15,35 Z', vertexPoints: [[50, 10], [85, 35], [70, 75], [30, 75], [15, 35]] },
        hexagon: { name: '육각형', sides: 6, vertices: 6, color: '#F9CA24', svg: 'M50,10 L80,30 L80,70 L50,90 L20,70 L20,30 Z', vertexPoints: [[50, 10], [80, 30], [80, 70], [50, 90], [20, 70], [20, 30]] }
    };

    const mainKeys = ['triangle', 'quadrilateral', 'circle'];
    const extraKeys = ['pentagon', 'hexagon'];

    const generateQuiz = () => {
        const types = ['identify', 'count-sides', 'count-vertices', 'classify'];
        const type = types[Math.floor(Math.random() * types.length)];
        // A circle has no sides or vertices to count
        const keys = type.startsWith('count') ? ['triangle', 'quadrilateral'] : mainKeys;
        const key = keys[Math.floor(Math.random() * keys.length)];

        if (type === 'identify') {
            setQuizData({
                type, question: '이 도형의 이름은?', shapeKey: key,
                choices: mainKeys.map(k => shapes[k].name).sort(() => 0.5 - Math.random()),
                answer: shapes[key].name, explanation: `이 도형은 ${shapes[key].name}이에요.`
            });
        } else if (type === 'count-sides') {
            setQuizData({
                type, question: `${shapes[key].name}의 변은 몇 개인가요?`, shapeKey: key,
                answer: shapes[key].sides, explanation: `${shapes[key].name}은 변이 ${shapes[key].sides}개예요.`
            });
        } else if (type === 'count-vertices') {
            setQuizData({
                type, question: `${shapes[key].name}의 꼭짓점은 몇 개인가요?`, shapeKey: key,
                answer: shapes[key].vertices, explanation: `${shapes[key].name}은 꼭짓점이 ${shapes[key].vertices}개예요.`
            });
        } else {
            const { name, sides } = shapes[key];
            const feature = sides ? `변이 ${sides}개인` : '변이 없는';
            setQuizData({
                type, question: `${feature} 도형을 고르세요.`,
                choices: mainKeys.map(k => shapes[k].name),
                answer: name,
                explanation: `${feature} 도형은 ${name}이에요.`
            });
        }
        setUserAnswer(''); setFeedback(null); setShowAnswer(false);
    };

    useEffect(() => { if (mode === 'practice' && !quizData) generateQuiz(); }, [mode]);

    const checkAnswer = () => {
        const isCorrect = quizData.choices ? userAnswer === quizData.answer : isSameAnswer(userAnswer, quizData.answer);

        if (isCorrect) {
            setFeedback('correct'); confetti(); updateCoins(10);
            waitForNext(generateQuiz);
        } else {
            setFeedback('incorrect');
        }
    };

    const renderShapeButton = (key) => {
        const shape = shapes[key];
        return (
            <button key={key} className={`${styles.shapeBtn} ${selectedShape === key ? styles.selected : ''}`}
                onClick={() => setSelectedShape(key)} aria-pressed={selectedShape === key} style={{ borderColor: shape.color }}>
                <svg width="100" height="100" viewBox="0 0 100 100" aria-hidden="true">
                    <path d={shape.svg} fill={shape.color} stroke="#333" strokeWidth="2" />
                    <g className={styles.vertexGroup}>
                        {shape.vertexPoints.map((pt, i) => (
                            <circle key={i} cx={pt[0]} cy={pt[1]} r="3" fill="inherit" />
                        ))}
                    </g>
                </svg>
                <div className={styles.shapeName}>{shape.name}</div>
            </button>
        );
    };

    return (
        <div className={styles.container}>
            <PageHeader title="여러 가지 도형 (삼각형, 사각형, 원)" />
            <div className={styles.modeTabs}>
                <Button onClick={() => setMode('explore')} variant={mode === 'explore' ? 'primary' : 'secondary'} size="large">🔍 탐험하기</Button>
                <Button onClick={() => setMode('practice')} variant={mode === 'practice' ? 'primary' : 'secondary'} size="large">✏️ 문제 풀기</Button>
            </div>

            {mode === 'explore' ? (
                <div className={styles.explore}>
                    <p className={styles.subtitle}>도형의 변과 꼭짓점을 배워봐요!</p>

                    <div className={styles.shapeSelector}>
                        {mainKeys.map(renderShapeButton)}
                    </div>

                    <div className={styles.shapeDetail}>
                        <svg width="300" height="300" viewBox="0 0 100 100">
                            <path d={shapes[selectedShape].svg} fill={shapes[selectedShape].color} stroke="#333" strokeWidth="2" />
                            <g className={styles.vertexGroup}>
                                {shapes[selectedShape].vertexPoints.map((pt, i) => (
                                    <circle key={i} cx={pt[0]} cy={pt[1]} r="4" fill="inherit" />
                                ))}
                            </g>
                        </svg>
                        <div className={styles.info}>
                            <h3>{shapes[selectedShape].name}</h3>
                            <p>📏 변: <strong>{shapes[selectedShape].sides ? `${shapes[selectedShape].sides}개` : '없음'}</strong></p>
                            <p>📍 꼭짓점: <strong>{shapes[selectedShape].vertices ? `${shapes[selectedShape].vertices}개` : '없음'}</strong></p>
                        </div>
                    </div>

                    <details className={styles.more}>
                        <summary>더 알아보기: 오각형, 육각형</summary>
                        <p>변이 5개이면 오각형, 6개이면 육각형이에요. 도형을 누르면 위에 크게 보여요.</p>
                        <div className={styles.shapeSelector}>{extraKeys.map(renderShapeButton)}</div>
                    </details>

                    <div className={styles.helpBox}>
                        <h3>💡 알아두기</h3>
                        <p>• <strong>변</strong>: 도형을 둘러싼 곧은 선</p>
                        <p>• <strong>꼭짓점</strong>: 변이 만나는 점</p>
                        <p>• 삼각형은 변 3개, 사각형은 변 4개</p>
                        <p>• 원은 굽은 선으로 둘러싸여 있어서 변과 꼭짓점이 없어요</p>
                    </div>
                </div>
            ) : (
                <div className={styles.practice}>
                    {quizData && (
                        <div className={styles.problemCard}>
                            <h3 className={styles.question}>{quizData.question}</h3>

                            {quizData.shapeKey && (
                                <div className={styles.quizShape}>
                                    <svg width="200" height="200" viewBox="0 0 100 100">
                                        <path d={shapes[quizData.shapeKey].svg} fill={shapes[quizData.shapeKey].color} stroke="#333" strokeWidth="2" />
                                        <g className={styles.vertexGroup}>
                                            {shapes[quizData.shapeKey].vertexPoints.map((pt, i) => (
                                                <circle key={i} cx={pt[0]} cy={pt[1]} r="4" fill="inherit" />
                                            ))}
                                        </g>
                                    </svg>
                                </div>
                            )}

                            {quizData.choices ? (
                                <div className={styles.choiceButtons}>
                                    {quizData.choices.map(c => (
                                        <button key={c} className={`${styles.choiceBtn} ${userAnswer === c ? styles.selected : ''}`}
                                            onClick={() => setUserAnswer(c)} disabled={feedback === 'correct' || showAnswer}>
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <input type="number" value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)}
                                    placeholder="개수 입력" disabled={feedback === 'correct' || showAnswer} className={styles.input} />
                            )}

                            <div className={styles.buttons}>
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
            <JsonLd data={generateCourseSchema("여러 가지 도형", "삼각형과 사각형의 변과 꼭짓점을 세고 원의 특징을 배웁니다.")} />
        </div>
    );
};

export default Shapes2nd;
