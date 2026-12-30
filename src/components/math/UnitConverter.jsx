import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../common/Button';
import confetti from 'canvas-confetti';
import { updateCoins } from '../../utils/storage/storageManager';
import { isSameAnswer } from '../../utils/math/checkAnswer';
import PageHeader from '../common/PageHeader';
import { JsonLd, generateCourseSchema } from '../seo/JsonLd';
import { waitForNext } from '../../utils/nextStep';

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const COMPARE_UNITS = [
    { big: 'km', small: 'm', ratio: 1000, step: 50 },
    { big: 'm', small: 'cm', ratio: 100, step: 5 },
    { big: 'cm', small: 'mm', ratio: 10, step: 1 },
];

const makeCompareQuiz = () => {
    const { big, small, ratio, step } = pick(COMPARE_UNITS);
    const whole = randomInt(1, 5);
    const rest = randomInt(1, ratio / step - 1) * step;
    const total = whole * ratio + rest;
    const other = total + pick([-1, 0, 1]) * randomInt(1, 3) * step;
    const mixedText = `${whole}${big} ${rest}${small}`;
    const otherText = `${other}${small}`;
    const [a, b] = pick([[mixedText, otherText], [otherText, mixedText]]);
    return {
        type: 'compare',
        question: `${a}와 ${b} 중 더 긴 것은 어느 것인가요? 길이가 같으면 '같음'을 골라요.`,
        questionType: 'choice',
        choices: [a, b, '같음'],
        answer: total === other ? '같음' : (total > other ? mixedText : otherText),
        hint: '같은 단위로 바꾸어 비교해 보세요.'
    };
};

// The centimetres always need 1m to be changed into 100cm
const makeSubtractionQuiz = () => {
    const m1 = randomInt(3, 9);
    const m2 = randomInt(1, m1 - 2);
    const cm1 = randomInt(1, 12) * 5;
    const cm2 = randomInt(cm1 / 5 + 1, 19) * 5;
    return {
        type: 'sub_borrow',
        question: `${m1}m ${cm1}cm - ${m2}m ${cm2}cm = ?`,
        questionType: 'two_parts',
        answer: m1 - m2 - 1,
        answerCm: 100 + cm1 - cm2,
        hint: 'cm끼리 뺄 수 없으면 1m를 100cm로 바꿔서 빼요.'
    };
};

const UnitConverter = () => {
    // Mode: 'explore' or 'practice'
    const [mode, setMode] = useState('explore');

    // Explore mode states
    const [cm, setCm] = useState(150);
    const [meters, setMeters] = useState(1500);

    // Practice mode states
    const [quizData, setQuizData] = useState(null);
    const [userAnswer, setUserAnswer] = useState('');
    const [feedback, setFeedback] = useState(null);

    // Conversions
    const m = Math.floor(cm / 100);
    const remCm = cm % 100;
    const mm = cm * 10;
    const km = Math.floor(meters / 1000);
    const remM = meters % 1000;

    // Practice Mode Logic
    const generateQuiz = () => {
        const problemTypes = [
            'cm_to_mm',    // cm를 mm로
            'm_to_cm',     // m를 cm로
            'km_to_m',     // km를 m로
            'compare',     // 크기 비교
            'sub_borrow'   // 길이의 뺄셈 (받아내림)
        ];

        const type = problemTypes[Math.floor(Math.random() * problemTypes.length)];

        if (type === 'cm_to_mm') {
            const value = Math.floor(Math.random() * 50) + 1;
            setQuizData({
                type,
                question: `${value}cm는 몇 mm일까요?`,
                answer: value * 10,
                hint: '1cm = 10mm'
            });
        } else if (type === 'm_to_cm') {
            const m = Math.floor(Math.random() * 5) + 1;
            const cm = Math.floor(Math.random() * 90) + 5;
            setQuizData({
                type,
                question: `${m}m ${cm}cm는 몇 cm일까요?`,
                answer: m * 100 + cm,
                hint: '1m = 100cm'
            });
        } else if (type === 'km_to_m') {
            const km = Math.floor(Math.random() * 5) + 1;
            const m = Math.floor(Math.random() * 900) + 50;
            setQuizData({
                type,
                question: `${km}km ${m}m는 몇 m일까요?`,
                answer: km * 1000 + m,
                hint: '1km = 1000m'
            });
        } else if (type === 'compare') {
            setQuizData(makeCompareQuiz());
        } else {
            setQuizData(makeSubtractionQuiz());
        }

        setUserAnswer('');
        setUserAnswerCm('');
        setFeedback(null);
    };


    const [userAnswerCm, setUserAnswerCm] = useState('');

    useEffect(() => {
        if (mode === 'practice' && !quizData) generateQuiz();
    }, [mode]);

    const checkAnswer = () => {
        if (!quizData || feedback === 'correct') return;

        let isCorrect = false;

        if (quizData.questionType === 'two_parts') {
            isCorrect = isSameAnswer(userAnswer, quizData.answer) && isSameAnswer(userAnswerCm, quizData.answerCm);
        } else if (quizData.questionType === 'choice') {
            isCorrect = userAnswer === quizData.answer;
        } else {
            isCorrect = isSameAnswer(userAnswer, quizData.answer);
        }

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
        <div style={{ padding: 'clamp(0px, 4vw - 15px, 30px)', maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
            <PageHeader title="길이 단위 변환" />
            {/* Mode Tabs */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '30px' }}>
                <Button onClick={() => setMode('explore')} variant={mode === 'explore' ? 'primary' : 'secondary'}>🔍 단위 변환기</Button>
                <Button onClick={() => setMode('practice')} variant={mode === 'practice' ? 'primary' : 'secondary'}>✏️ 문제 풀기</Button>
            </div>

            {mode === 'explore' ? (
                <>
                    <p style={{ marginBottom: '40px', fontSize: '1.2rem', color: '#666' }}>
                        센티미터(cm)가 모이면 미터(m)가 되고, 쪼개지면 밀리미터(mm)가 돼요!
                    </p>

                    <div style={{
                        backgroundColor: '#fff',
                        padding: 'clamp(14px, 4vw, 40px)',
                        borderRadius: '20px',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '30px'
                    }}>
                        {/* Visual Bar */}
                        <div style={{ position: 'relative', height: '60px', backgroundColor: '#f0f0f0', borderRadius: '30px', overflow: 'hidden' }}>
                            <motion.div
                                style={{ height: '100%', backgroundColor: '#48dbfb', borderRadius: '30px' }}
                                animate={{ width: `${Math.min(100, (cm / 200) * 100)}%` }}
                            />
                            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontWeight: 'bold' }}>
                                {cm} cm
                            </div>
                        </div>

                        {/* Input Control */}
                        <div>
                            <input
                                type="range"
                                min="1"
                                max="200"
                                value={cm}
                                onChange={(e) => setCm(Number(e.target.value))}
                                style={{ width: '100%', cursor: 'pointer' }}
                            />
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#999', marginTop: '5px' }}>
                                <span>1cm</span>
                                <span>200cm</span>
                            </div>
                        </div>

                        {/* Converters */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px' }}>
                            <div style={{ backgroundColor: '#FFF9C4', padding: '20px', borderRadius: '15px' }}>
                                <h3>미터(m)와 센티미터(cm)</h3>
                                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#333' }}>
                                    {m > 0 && `${m} m `}{(remCm > 0 || m === 0) && `${remCm} cm`}
                                </div>
                                <p style={{ fontSize: '0.9rem', color: '#666' }}>100cm = 1m</p>
                            </div>

                            <div style={{ backgroundColor: '#FFCCBC', padding: '20px', borderRadius: '15px' }}>
                                <h3>밀리미터(mm)</h3>
                                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#333' }}>
                                    {mm} mm
                                </div>
                                <p style={{ fontSize: '0.9rem', color: '#666' }}>1cm = 10mm</p>
                            </div>
                        </div>

                        <div style={{ backgroundColor: '#E8F5E9', padding: '20px', borderRadius: '15px' }}>
                            <h3>킬로미터(km)와 미터(m)</h3>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#333' }}>
                                {meters} m = {km > 0 && `${km} km `}{remM > 0 && `${remM} m`}
                            </div>
                            <input
                                type="range"
                                min="1000"
                                max="5000"
                                step="100"
                                value={meters}
                                onChange={(e) => setMeters(Number(e.target.value))}
                                aria-label="길의 길이(m)"
                                style={{ width: '100%', height: '44px', cursor: 'pointer' }}
                            />
                            <p style={{ fontSize: '0.9rem', color: '#666' }}>1000m = 1km</p>
                        </div>
                    </div>

                    <article style={{ marginTop: '40px', textAlign: 'left', lineHeight: '1.6', backgroundColor: '#E0F7FA', padding: '20px', borderRadius: '15px' }}>
                        <h3>💡 길이 박사님 노트</h3>
                        <ul>
                            <li><strong>1mm (밀리미터)</strong>: 자에서 가장 작은 눈금 한 칸의 길이예요.</li>
                            <li><strong>1cm (센티미터)</strong>: 손톱 너비 정도. 10mm가 모여 1cm가 돼요.</li>
                            <li><strong>1m (미터)</strong>: 양팔을 벌린 길이 정도. 100cm가 모여 1m가 돼요.</li>
                            <li><strong>1km (킬로미터)</strong>: 1000m가 모여 1km가 돼요. 마을과 마을 사이처럼 먼 거리를 나타낼 때 써요.</li>
                        </ul>
                    </article>
                </>
            ) : (
                <div style={{ maxWidth: '500px', margin: '0 auto' }}>
                    {quizData && (
                        <div style={{ backgroundColor: 'white', padding: 'clamp(14px, 4vw, 40px)', borderRadius: '20px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '30px', color: '#333' }}>{quizData.question}</h3>

                            {quizData.questionType === 'choice' ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px' }}>
                                    {quizData.choices.map(choice => (
                                        <button
                                            key={choice}
                                            onClick={() => setUserAnswer(choice)}
                                            style={{
                                                padding: '15px',
                                                fontSize: '1.3rem',
                                                borderRadius: '10px',
                                                border: userAnswer === choice ? '3px solid #4285F4' : '2px solid #ddd',
                                                backgroundColor: userAnswer === choice ? '#E3F2FD' : 'white',
                                                cursor: 'pointer',
                                                fontWeight: userAnswer === choice ? 'bold' : 'normal'
                                            }}
                                        >
                                            {choice}
                                        </button>
                                    ))}
                                </div>
                            ) : quizData.questionType === 'two_parts' ? (
                                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', alignItems: 'center', marginBottom: '20px' }}>
                                    <input
                                        type="number"
                                        value={userAnswer}
                                        onChange={(e) => setUserAnswer(e.target.value)}
                                        placeholder="미터"
                                        style={{ width: '80px', padding: '15px', fontSize: '1.5rem', borderRadius: '10px', border: '2px solid #ddd', textAlign: 'center' }}
                                    />
                                    <span style={{ fontSize: '1.3rem', fontWeight: 'bold' }}>m</span>
                                    <input
                                        type="number"
                                        value={userAnswerCm}
                                        onChange={(e) => setUserAnswerCm(e.target.value)}
                                        placeholder="센티"
                                        style={{ width: '80px', padding: '15px', fontSize: '1.5rem', borderRadius: '10px', border: '2px solid #ddd', textAlign: 'center' }}
                                    />
                                    <span style={{ fontSize: '1.3rem', fontWeight: 'bold' }}>cm</span>
                                </div>
                            ) : (
                                <div style={{ marginBottom: '20px' }}>
                                    <input
                                        type="number"
                                        value={userAnswer}
                                        onChange={(e) => setUserAnswer(e.target.value)}
                                        placeholder="정답 입력"
                                        onKeyDown={(e) => e.key === 'Enter' && checkAnswer()}
                                        style={{ width: '100%', padding: '15px', fontSize: '1.5rem', borderRadius: '10px', border: '2px solid #ddd', textAlign: 'center' }}
                                    />
                                </div>
                            )}

                            <Button onClick={checkAnswer} size="large" fullWidth>정답 확인</Button>

                            <AnimatePresence>
                                {feedback === 'correct' && (
                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '20px', color: 'green', fontSize: '1.5rem', fontWeight: 'bold' }}>
                                        정답입니다! 단위 변환을 잘했어요! 👏 (+10 코인)
                                    </motion.div>
                                )}
                                {feedback === 'incorrect' && (
                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '20px', color: 'red', fontSize: '1.5rem', fontWeight: 'bold' }}>
                                        다시 생각해보세요! 힌트: {quizData.hint}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            )}

            <JsonLd data={generateCourseSchema("길이 단위 변환", "mm, cm, m, km 단위의 관계를 시각적으로 확인하고 변환 문제를 풉니다.")} />
        </div>
    );
};

export default UnitConverter;
