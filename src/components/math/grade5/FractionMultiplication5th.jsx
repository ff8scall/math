import React, { useState } from 'react';
import Button from '../../common/Button';
import MathText from '../../common/MathText';
import FractionQuiz from '../FractionQuiz';
import { gcd, multiply, show } from '../../../problems/numbers';
import { JsonLd, generateCourseSchema } from '../../seo/JsonLd';
import PageHeader from '../../common/PageHeader';
import styles from './FractionMultiplication5th.module.css';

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

// (fraction) × (whole number), (fraction) × (fraction) and mixed numbers all belong to this unit
const makeQuestion = () => {
    const kind = pick(0, 2);
    let a = proper(9);
    let b = kind === 0 ? [pick(2, 9), 1] : proper(9);
    if (kind === 0 && Math.random() < 0.5) [a, b] = [b, a];
    if (kind === 2) {
        a = [a[0] + a[1] * pick(1, 2), a[1]];
        b = [b[0] + b[1] * pick(1, 2), b[1]];
    }
    return {
        text: `${show(a)} × ${show(b)}`,
        answer: multiply(a, b),
        hint: kind === 0 ? '분모는 그대로 두고 분자와 자연수를 곱해요.' : kind === 1 ? '분모는 분모끼리, 분자는 분자끼리 곱해요.' : '대분수를 가분수로 바꾼 다음 곱해요.',
    };
};

const FractionMultiplication5th = () => {
    const [mode, setMode] = useState('learn');

    return (
        <div className={styles.container}>
            <PageHeader />
            <div className={styles.modeTabs}>
                <Button onClick={() => setMode('learn')} variant={mode === 'learn' ? 'primary' : 'secondary'}>📖 학습하기</Button>
                <Button onClick={() => { setMode('quiz'); }} variant={mode === 'quiz' ? 'primary' : 'secondary'}>✏️ 계산하기</Button>
            </div>

            {mode === 'learn' ? (
                <div className={styles.content}>
                    <h2>분수 곱셈의 원리</h2>
                    <div className={styles.guide}>
                        <p>분수의 곱셈은 아주 쉬워요!</p>
                        <p>1. <strong>분모는 분모끼리</strong> 곱해요.</p>
                        <p>2. <strong>분자는 분자끼리</strong> 곱해요.</p>
                        <div className={styles.formula}><MathText>2/3 × 4/5 = 8/15</MathText></div>
                        <p>분모 3 × 5 = 15, 분자 2 × 4 = 8이에요.</p>
                        <p>3. <strong>자연수</strong>와 곱할 때는 분자에만 곱해요. 예: <MathText>2/7 × 3 = 6/7</MathText></p>
                        <p>4. <strong>대분수</strong>는 가분수로 바꾸어 곱해요. 예: <MathText>1 1/2 × 1/4 = 3/2 × 1/4 = 3/8</MathText></p>
                    </div>
                </div>
            ) : (
                <div className={styles.quizArea}>
                    <FractionQuiz makeQuestion={makeQuestion} coins={4} />
                </div>
            )}
            <JsonLd data={generateCourseSchema("분수의 곱셈", "분수와 분수의 곱셈 원리를 배우고 연습합니다.")} />
        </div>
    );
};
export default FractionMultiplication5th;
