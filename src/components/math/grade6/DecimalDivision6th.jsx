import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import Button from '../../common/Button';
import confetti from 'canvas-confetti';
import { updateCoins } from '../../../utils/storage/storageManager';
import { isSameAnswer } from '../../../utils/math/checkAnswer';
import { recordLessonMiss } from '../../../utils/storage/lessonMiss';
import { decimal } from '../../../problems/numbers';
import { JsonLd, generateCourseSchema } from '../../seo/JsonLd';
import PageHeader from '../../common/PageHeader';
import styles from './DecimalDivision6th.module.css';

const DecimalDivision6th = () => {
    const [mode, setMode] = useState('learn');
    const [quizData, setQuizData] = useState(null);
    const [userAns, setUserAns] = useState('');
    const [feedback, setFeedback] = useState(null);
    const timerRef = useRef(null);

    const generateQuiz = () => {
        clearTimeout(timerRef.current);
        const types = ['dec_nat', 'dec_dec', 'nat_dec', 'round'];
        const type = types[Math.floor(Math.random() * types.length)];

        const pick = (from, to) => from + Math.floor(Math.random() * (to - from + 1));
        const notRound = (from, to) => { let n; do n = pick(from, to); while (n % 10 === 0); return n; };
        let quiz;
        if (type === 'dec_nat') {
            const [d, q] = [pick(2, 9), notRound(11, 49)];
            quiz = { n: decimal(d * q, 1), d: String(d), ans: decimal(q, 1), exp: '자연수의 나눗셈처럼 계산하고, 몫의 소수점을 나누어지는 수의 소수점 자리에 맞추어 찍어요.' };
        } else if (type === 'dec_dec') {
            const [d, q] = [notRound(2, 29), notRound(2, 49)];
            quiz = { n: decimal(d * q, 2), d: decimal(d, 1), ans: decimal(q, 1), exp: '나누는 수가 자연수가 되도록 두 수의 소수점을 똑같이 옮겨요.' };
        } else if (type === 'nat_dec') {
            const [d, k] = [[5, 2], [15, 2], [25, 2], [4, 5], [12, 5], [16, 5], [8, 5]][pick(0, 6)];
            const times = pick(1, 6);
            quiz = { n: String(d * k * times / 10), d: decimal(d, 1), ans: String(k * times), exp: '두 수에 똑같이 10을 곱해 자연수의 나눗셈으로 바꾸어요.' };
        } else {
            let n, d;
            do [n, d] = [pick(10, 60), [3, 6, 7, 9][pick(0, 3)]]; while ((n * 10) % d === 0);
            quiz = { n: String(n), d: String(d), ans: decimal(Math.round(n * 10 / d), 1), isRound: true, exp: '몫을 소수 둘째 자리까지 구한 다음, 둘째 자리에서 반올림해요.' };
        }
        setQuizData({ ...quiz, text: quiz.isRound ? `${quiz.n} ÷ ${quiz.d}의 몫을 반올림하여 소수 첫째 자리까지 나타내세요.` : `${quiz.n} ÷ ${quiz.d} = ?` });
        setUserAns('');
        setFeedback(null);
    };


    const checkAnswer = () => {
        if (feedback === 'correct') return;
        if (isSameAnswer(userAns, quizData.ans)) {
            setFeedback('correct'); confetti(); updateCoins(5); timerRef.current = setTimeout(generateQuiz, 2000);
        } else { setFeedback('incorrect'); recordLessonMiss(quizData, { question: quizData.text, answer: quizData.ans, explanation: quizData.exp }); }
    };

    return (
        <div className={styles.container}>
            <PageHeader />
            <div className={styles.modeTabs}>
                <Button onClick={() => setMode('learn')} variant={mode === 'learn' ? 'primary' : 'secondary'}>📖 학습하기</Button>
                <Button onClick={() => { setMode('quiz'); generateQuiz(); }} variant={mode === 'quiz' ? 'primary' : 'secondary'}>✏️ 퀴즈왕</Button>
            </div>

            {mode === 'learn' ? (
                <div className={styles.content}>
                    <h2>소수의 나눗셈 원리 학습</h2>
                    <p>소수점의 위치를 옮겨서 자연수의 나눗셈처럼 계산해요.</p>
                    <div className={styles.expBox}>
                        <p>1.2 ÷ 0.3 = ?</p>
                        <p>똑같이 10배를 하면 12 ÷ 3 과 같아요.</p>
                        <p>정답은 4 입니다!</p>
                    </div>
                </div>
            ) : (
                <div className={styles.quizCard}>
                    {quizData && (
                        <>
                            <p className={styles.qText}>{quizData.text}</p>
                            <div className={styles.in}>
                                <input type="number" step="0.1" value={userAns} onChange={e => setUserAns(e.target.value)} />
                                <Button onClick={checkAnswer}>확인</Button>
                            </div>
                            {feedback && <p className={feedback === 'correct' ? styles.correct : styles.incorrect}>
                                {feedback === 'correct' ? '정답입니다!' : quizData.exp}
                            </p>}
                        </>
                    )}
                </div>
            )}
            <JsonLd data={generateCourseSchema("소수의 나눗셈", "소수의 나눗셈 원리와 소수점 옮기기를 배웁니다.")} />
        </div>
    );
};

export default DecimalDivision6th;
