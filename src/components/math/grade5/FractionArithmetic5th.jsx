import React, { useState } from 'react';
import Button from '../../common/Button';
import MathText from '../../common/MathText';
import FractionQuiz from '../FractionQuiz';
import { add, gcd, lcm, show, subtract } from '../../../problems/numbers';
import { fixNumberParticles } from '../../../utils/math/particles';
import { JsonLd, generateCourseSchema } from '../../seo/JsonLd';
import PageHeader from '../../common/PageHeader';
import styles from './FractionArithmetic5th.module.css';

const pick = (from, to) => from + Math.floor(Math.random() * (to - from + 1));
// A fraction smaller than 1 in lowest terms
const proper = (max) => {
    let n, d;
    do {
        d = pick(2, max);
        n = pick(1, d - 1);
    } while (gcd(n, d) > 1);
    return [n, d];
};

const makeQuestion = () => {
    const isPlus = Math.random() < 0.5;
    let a, b;
    do {
        [a, b] = [proper(8), proper(8)];
        if (Math.random() < 0.4) a = [a[0] + a[1] * pick(1, 3), a[1]];
        if (Math.random() < 0.4) b = [b[0] + b[1] * pick(1, 3), b[1]];
    } while (a[1] === b[1] || (!isPlus && a[0] * b[1] <= b[0] * a[1]));
    return {
        text: `${show(a)} ${isPlus ? '+' : '-'} ${show(b)}`,
        answer: (isPlus ? add : subtract)(a, b),
        hint: fixNumberParticles(`분모를 ${lcm(a[1], b[1])}으로 통분하고 분자끼리 ${isPlus ? '더해' : '빼'} 보세요.`),
    };
};

const FractionArithmetic5th = () => {
    const [mode, setMode] = useState('plus'); // plus, minus, quiz

    return (
        <div className={styles.container}>
            <PageHeader />
            <div className={styles.modeTabs}>
                <Button onClick={() => setMode('plus')} variant={mode === 'plus' ? 'primary' : 'secondary'}>➕ 분수의 덧셈</Button>
                <Button onClick={() => setMode('minus')} variant={mode === 'minus' ? 'primary' : 'secondary'}>➖ 분수의 뺄셈</Button>
                <Button onClick={() => setMode('quiz')} variant={mode === 'quiz' ? 'primary' : 'secondary'}>🎯 도전 퀴즈</Button>
            </div>

            {mode !== 'quiz' ? (
                <div className={styles.learningArea}>
                    <h2 className={styles.title}>{mode === 'plus' ? '분모가 다른 분수의 덧셈 원리' : '분모가 다른 분수의 뺄셈 원리'}</h2>
                    <div className={styles.stepCard}>
                        <h3>💡 계산 방법 (통분하기)</h3>
                        <div className={styles.steps}>
                            <p>1. 두 분모의 <strong>최소공배수</strong>를 공통분모로 하여 통분해요.</p>
                            <p>2. 분자끼리 더하거나 빼서 계산해요.</p>
                            <p>3. 계산 결과가 약분되면 <strong>기약분수</strong>로 나타내요.</p>
                        </div>
                        <div className={styles.exampleBox}>
                            <p>예시: </p>
                            {mode === 'plus' ? (
                                <div className={styles.expr}>
                                    <span><MathText>{'1/2 + 1/3'}</MathText></span>
                                    <span><MathText>{'= 3/6 + 2/6'}</MathText></span>
                                    <span><MathText>{'= 5/6'}</MathText></span>
                                </div>
                            ) : (
                                <div className={styles.expr}>
                                    <span><MathText>{'1/2 - 1/3'}</MathText></span>
                                    <span><MathText>{'= 3/6 - 2/6'}</MathText></span>
                                    <span><MathText>{'= 1/6'}</MathText></span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <div className={styles.quizArea}>
                    <h2 className={styles.title}>분수 계산 퀴즈! 🎯</h2>
                    <FractionQuiz makeQuestion={makeQuestion} coins={5} />
                </div>
            )}

            <div className={styles.tipBox}>
                <h3>💡 꿀팁</h3>
                <p>계산 결과가 <strong>가분수</strong>일 때는 <strong>대분수</strong>로 바꾸어 나타내면 더 멋져요!</p>
            </div>

            <JsonLd data={generateCourseSchema("분수의 덧셈과 뺄셈", "분모가 다른 분수의 덧셈과 뺄셈 원리를 배우고 통분을 활용해 계산합니다.")} />
        </div>
    );
};

export default FractionArithmetic5th;
