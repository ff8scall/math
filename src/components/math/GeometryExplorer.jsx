import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../common/Button';
import confetti from 'canvas-confetti';
import { updateCoins } from '../../utils/storage/storageManager';
import { isSameAnswer } from '../../utils/math/checkAnswer';
import { JsonLd, generateCourseSchema } from '../seo/JsonLd';
import PageHeader from '../common/PageHeader';
import styles from './GeometryExplorer.module.css';
import { waitForNext } from '../../utils/nextStep';

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 400;

const TOOLS = [
    { id: 'line', label: '📏 선분' },
    { id: 'ray', label: '➡️ 반직선' },
    { id: 'straight', label: '↔️ 직선' },
    { id: 'angle', label: '📐 각' },
    { id: 'rectangle', label: '⬜ 직사각형' },
    { id: 'square', label: '🟨 정사각형' },
    { id: 'triangle', label: '🔺 직각삼각형' },
];

const SHAPE_NAMES = ['삼각형', '직각삼각형', '사각형', '직사각형', '정사각형'];

// A point `length` away from `from`, in the direction of `to`
const pointToward = (from, to, length) => {
    const distance = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    return {
        x: from.x + ((to.x - from.x) / distance) * length,
        y: from.y + ((to.y - from.y) / distance) * length,
    };
};

const DrawnShape = ({ type, start, end, pending = false }) => {
    const dash = pending ? '5,5' : undefined;
    const line = (a, b) => <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#333" strokeWidth="3" strokeDasharray={dash} />;
    let body;
    let vertices = [start, end];

    if (type === 'line') {
        body = line(start, end);
    } else if (type === 'ray') {
        body = line(start, pointToward(start, end, 1000));
    } else if (type === 'straight') {
        body = line(pointToward(start, end, -1000), pointToward(start, end, 1000));
    } else if (type === 'angle') {
        const base = { x: start.x + (start.x < CANVAS_WIDTH / 2 ? 160 : -160), y: start.y };
        const arcStart = pointToward(start, base, 30);
        const arcEnd = pointToward(start, end, 30);
        const sweep = (base.x - start.x) * (end.y - start.y) > 0 ? 1 : 0;
        vertices = [start];
        body = (
            <>
                {line(start, pointToward(start, base, 1000))}
                {line(start, pointToward(start, end, 1000))}
                <path d={`M ${arcStart.x} ${arcStart.y} A 30 30 0 0 ${sweep} ${arcEnd.x} ${arcEnd.y}`} fill="none" stroke="#FF6B6B" strokeWidth="3" />
            </>
        );
    } else if (type === 'triangle') {
        vertices.push({ x: start.x, y: end.y });
        body = (
            <path
                d={`M ${start.x} ${start.y} L ${end.x} ${end.y} L ${start.x} ${end.y} Z`}
                stroke="#54a0ff"
                strokeWidth="3"
                fill={pending ? 'none' : 'rgba(84, 160, 255, 0.2)'}
            />
        );
    } else {
        vertices.push({ x: start.x, y: end.y }, { x: end.x, y: start.y });
        body = (
            <rect
                x={Math.min(start.x, end.x)}
                y={Math.min(start.y, end.y)}
                width={Math.abs(start.x - end.x)}
                height={Math.abs(start.y - end.y)}
                stroke="#FF9F43"
                strokeWidth="3"
                fill={pending ? 'none' : 'rgba(255, 159, 67, 0.2)'}
            />
        );
    }

    return (
        <g opacity={pending ? 0.6 : 1}>
            {body}
            {!pending && vertices.map((point, i) => <circle key={i} cx={point.x} cy={point.y} r="4" fill="red" />)}
        </g>
    );
};

const GeometryExplorer = () => {
    const canvasRef = useRef(null);

    // Mode: 'explore' or 'practice'
    const [mode, setMode] = useState('explore');

    // Explore mode states
    const [drawMode, setDrawMode] = useState('line'); // see TOOLS
    const [shapes, setShapes] = useState([]);
    const [isDrawing, setIsDrawing] = useState(false);
    const [startPos, setStartPos] = useState({ x: 0, y: 0 });
    const [currentPos, setCurrentPos] = useState({ x: 0, y: 0 });

    // Practice mode states
    const [quizData, setQuizData] = useState(null);
    const [userAnswer, setUserAnswer] = useState('');
    const [feedback, setFeedback] = useState(null);

    // Grid settings
    const gridSize = 40;

    const getPointerPos = (e) => {
        const rect = canvasRef.current.getBoundingClientRect();
        // The drawing shrinks on narrow screens
        const rawX = (e.clientX - rect.left) * (CANVAS_WIDTH / rect.width);
        const rawY = (e.clientY - rect.top) * (CANVAS_HEIGHT / rect.height);
        // Snap to grid
        const x = Math.round(Math.min(Math.max(rawX, 0), CANVAS_WIDTH) / gridSize) * gridSize;
        const y = Math.round(Math.min(Math.max(rawY, 0), CANVAS_HEIGHT) / gridSize) * gridSize;
        return { x, y };
    };

    const getEndPos = (e) => {
        const pos = getPointerPos(e);
        if (drawMode !== 'square') return pos;
        // Keep both sides equal: the shorter one decides, so the square stays on the canvas
        const side = Math.min(Math.abs(pos.x - startPos.x), Math.abs(pos.y - startPos.y));
        return {
            x: startPos.x + Math.sign(pos.x - startPos.x) * side,
            y: startPos.y + Math.sign(pos.y - startPos.y) * side,
        };
    };

    const handlePointerDown = (e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        const pos = getPointerPos(e);
        setStartPos(pos);
        setCurrentPos(pos);
        setIsDrawing(true);
    };

    const handlePointerMove = (e) => {
        if (!isDrawing) return;
        setCurrentPos(getEndPos(e));
    };

    const handlePointerUp = () => {
        if (!isDrawing) return;
        setIsDrawing(false);

        // Add new shape (lines need a length, an angle a slanted or upright side, the rest a width and a height)
        const hasWidth = startPos.x !== currentPos.x;
        const hasHeight = startPos.y !== currentPos.y;
        const isLine = ['line', 'ray', 'straight'].includes(drawMode);
        if (isLine ? hasWidth || hasHeight : hasHeight && (hasWidth || drawMode === 'angle')) {
            setShapes([...shapes, {
                type: drawMode,
                start: startPos,
                end: currentPos,
                id: Date.now()
            }]);
        }
    };

    const clearCanvas = () => {
        setShapes([]);
    };

    // Practice Mode Logic
    const generateQuiz = () => {
        const shapeTemplates = [
            { name: '삼각형', type: 'triangle', vertices: 3, sides: 3, rightAngles: 0, points: [[100, 80], [200, 80], [150, 180]] },
            { name: '직각삼각형', type: 'rightTriangle', vertices: 3, sides: 3, rightAngles: 1, points: [[100, 80], [200, 80], [100, 180]] },
            { name: '사각형', type: 'quadrilateral', vertices: 4, sides: 4, rightAngles: 0, points: [[120, 80], [200, 80], [250, 200], [70, 180]] },
            { name: '직사각형', type: 'rectangle', vertices: 4, sides: 4, rightAngles: 4, points: [[80, 80], [240, 80], [240, 200], [80, 200]] },
            { name: '정사각형', type: 'square', vertices: 4, sides: 4, rightAngles: 4, points: [[100, 80], [220, 80], [220, 200], [100, 200]] }
        ];

        const problemTypes = [
            { type: 'countVertices', question: '이 도형의 꼭짓점은 몇 개일까요?' },
            { type: 'countSides', question: '이 도형의 변은 몇 개일까요?' },
            { type: 'countRightAngles', question: '이 도형에서 직각(ㄱ 모양)은 몇 개일까요?' },
            { type: 'nameShape', question: '이 도형에 가장 알맞은 이름은 무엇일까요?' }
        ];

        const shape = shapeTemplates[Math.floor(Math.random() * shapeTemplates.length)];
        const problem = problemTypes[Math.floor(Math.random() * problemTypes.length)];

        let answer;
        if (problem.type === 'countVertices') answer = shape.vertices;
        else if (problem.type === 'countSides') answer = shape.sides;
        else if (problem.type === 'countRightAngles') answer = shape.rightAngles;
        else if (problem.type === 'nameShape') answer = shape.name;

        setQuizData({ shape, problem, answer });
        setUserAnswer('');
        setFeedback(null);
    };

    useEffect(() => {
        if (mode === 'practice' && !quizData) generateQuiz();
    }, [mode]);

    const checkAnswer = () => {
        if (!quizData || feedback === 'correct') return;

        const isCorrect = quizData.problem.type === 'nameShape'
            ? userAnswer === quizData.answer
            : isSameAnswer(userAnswer, quizData.answer);

        if (isCorrect) {
            setFeedback('correct');
            confetti();
            updateCoins(10);
            waitForNext(generateQuiz);
        } else {
            setFeedback('incorrect');
        }
    };

    return (
        <div className={styles.container}>
            <PageHeader />
            {/* Mode Tabs */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '30px' }}>
                <Button onClick={() => setMode('explore')} variant={mode === 'explore' ? 'primary' : 'secondary'}>🔍 도형 그리기</Button>
                <Button onClick={() => setMode('practice')} variant={mode === 'practice' ? 'primary' : 'secondary'}>✏️ 문제 풀기</Button>
            </div>

            {mode === 'explore' ? (
                <>
                    <h2 className={styles.title}>도형 탐험대: 내가 만드는 도형 📐</h2>
                    <p className={styles.description}>
                        모눈 위를 끌어서 도형을 만들어보세요. <strong>직각삼각형</strong>과 <strong>직사각형</strong>을 찾아볼까요?
                    </p>

                    <div className={styles.toolbar}>
                        {TOOLS.map(({ id, label }) => (
                            <button
                                key={id}
                                className={`${styles.toolBtn} ${drawMode === id ? styles.active : ''}`}
                                onClick={() => setDrawMode(id)}
                                aria-pressed={drawMode === id}
                            >
                                {label}
                            </button>
                        ))}
                        <Button onClick={clearCanvas} variant="secondary" size="small">지우기</Button>
                    </div>

                    <div className={styles.canvasWrapper}>
                        <svg
                            ref={canvasRef}
                            className={styles.canvas}
                            viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
                            role="img"
                            aria-label="도형을 그리는 모눈판"
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            onPointerCancel={() => setIsDrawing(false)}
                        >
                            {/* Grid Lines */}
                            <defs>
                                <pattern id="grid" width={gridSize} height={gridSize} patternUnits="userSpaceOnUse">
                                    <path d={`M ${gridSize} 0 L 0 0 0 ${gridSize}`} fill="none" stroke="#eee" strokeWidth="1" />
                                    <circle cx="0" cy="0" r="2" fill="#ddd" />
                                </pattern>
                            </defs>
                            <rect width="100%" height="100%" fill="url(#grid)" />

                            {/* Existing Shapes */}
                            {shapes.map(({ id, ...shape }) => <DrawnShape key={id} {...shape} />)}

                            {/* Pending Shape (Drawing) */}
                            {isDrawing && <DrawnShape type={drawMode} start={startPos} end={currentPos} pending />}
                        </svg>
                    </div>

                    <article style={{ marginTop: '40px', padding: '20px', backgroundColor: '#f9f9f9', borderRadius: '15px', textAlign: 'left', lineHeight: '1.6' }}>
                        <h3>💡 도형 박사님 노트</h3>
                        <ul>
                            <li><strong>선분:</strong> 두 점을 곧게 이은 선이에요.</li>
                            <li><strong>반직선:</strong> 한 점에서 시작해 한쪽으로 끝없이 늘인 곧은 선이에요.</li>
                            <li><strong>직선:</strong> 선분을 양쪽으로 끝없이 늘인 곧은 선이에요.</li>
                            <li><strong>각:</strong> 한 점에서 그은 두 반직선으로 이루어진 도형이에요.</li>
                            <li><strong>직각:</strong> 종이를 반듯하게 두 번 접었을 때 생기는 각이에요.</li>
                            <li><strong>직각삼각형:</strong> 한 각이 직각인 삼각형이에요. 'ㄴ'자 모양을 찾아보세요!</li>
                            <li><strong>직사각형:</strong> 네 각이 모두 직각인 사각형이에요.</li>
                            <li><strong>정사각형:</strong> 네 각이 모두 직각이고 네 변의 길이가 모두 같은 사각형이에요.</li>
                            <li><strong>꼭짓점:</strong> 선분과 선분이 만나는 뾰족한 점이에요. (빨간 점)</li>
                        </ul>
                    </article>
                </>
            ) : (
                <div style={{ maxWidth: '500px', margin: '0 auto' }}>
                    <h2 className={styles.title}>도형 문제 풀기 ✏️</h2>
                    {quizData && (
                        <div style={{ backgroundColor: 'white', padding: 'clamp(14px, 4vw, 40px)', borderRadius: '20px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '30px', color: '#333' }}>{quizData.problem.question}</h3>

                            {/* Draw Shape */}
                            <svg width="320" height="280" viewBox="0 0 320 280" role="img" aria-label="문제의 도형" style={{ maxWidth: '100%', height: 'auto', margin: '20px auto', display: 'block', backgroundColor: '#f9f9f9', borderRadius: '15px' }}>
                                <polygon
                                    points={quizData.shape.points.map(p => `${p[0]},${p[1]}`).join(' ')}
                                    fill="rgba(84, 160, 255, 0.3)"
                                    stroke="#4285F4"
                                    strokeWidth="3"
                                />
                                {quizData.shape.points.map((point, idx) => (
                                    <circle key={idx} cx={point[0]} cy={point[1]} r="5" fill="red" />
                                ))}
                                {quizData.shape.rightAngles > 0 && quizData.shape.type === 'rightTriangle' && (
                                    <rect x={quizData.shape.points[0][0]} y={quizData.shape.points[0][1]} width="15" height="15" fill="none" stroke="#FF6B6B" strokeWidth="2" />
                                )}
                            </svg>

                            <div style={{ marginTop: '30px' }}>
                                {quizData.problem.type === 'nameShape' ? (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px', marginBottom: '20px' }}>
                                        {SHAPE_NAMES.map((name) => (
                                            <button
                                                key={name}
                                                className={`${styles.toolBtn} ${userAnswer === name ? styles.active : ''}`}
                                                onClick={() => setUserAnswer(name)}
                                                aria-pressed={userAnswer === name}
                                            >
                                                {name}
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <input
                                        type="number"
                                        value={userAnswer}
                                        onChange={(e) => setUserAnswer(e.target.value)}
                                        placeholder="숫자 입력"
                                        onKeyDown={(e) => e.key === 'Enter' && checkAnswer()}
                                        style={{ width: '100%', padding: '15px', fontSize: '1.5rem', borderRadius: '10px', border: '2px solid #ddd', marginBottom: '20px', textAlign: 'center' }}
                                    />
                                )}
                                <Button onClick={checkAnswer} size="large" fullWidth>정답 확인</Button>
                            </div>

                            <AnimatePresence>
                                {feedback === 'correct' && (
                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '20px', color: 'green', fontSize: '1.5rem', fontWeight: 'bold' }}>
                                        정답입니다! 👏 (+10 코인)
                                    </motion.div>
                                )}
                                {feedback === 'incorrect' && (
                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '20px', color: 'red', fontSize: '1.5rem', fontWeight: 'bold' }}>
                                        다시 생각해보세요! 힌트: {quizData.problem.type === 'nameShape' ? '직각이 몇 개인지, 변의 길이가 모두 같은지 살펴보세요' : '하나씩 차근차근 세어보세요'}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            )}

            <JsonLd data={generateCourseSchema("평면도형 학습", "격자 위에서 선분, 반직선, 직선, 각, 직각삼각형, 직사각형, 정사각형을 직접 그려보고 도형 문제를 풀며 학습합니다.")} />
        </div>
    );
};

export default GeometryExplorer;
