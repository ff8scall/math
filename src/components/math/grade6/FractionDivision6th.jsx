import React, { useState } from 'react';
import Button from '../../common/Button';
import MathText from '../../common/MathText';
import FractionQuiz from '../FractionQuiz';
import { divide, gcd, show } from '../../../problems/numbers';
import { JsonLd, generateCourseSchema } from '../../seo/JsonLd';
import PageHeader from '../../common/PageHeader';
import styles from './FractionDivision6th.module.css';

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
    const kind = pick(0, 3);
    let a = kind === 1 ? [pick(2, 9), 1] : proper(8);
    const b = kind === 0 ? [pick(2, 7), 1] : proper(8);
    if (kind === 3) a = [a[0] + a[1] * pick(1, 2), a[1]];
    return {
        text: `${show(a)} ÷ ${show(b)}`,
        answer: divide(a, b),
        hint: kind === 0 ? '자연수로 나누는 것은 분모에 그 수를 곱하는 것과 같아요.' : `${kind === 3 ? '대분수를 가분수로 바꾸고, ' : ''}나누는 분수의 분모와 분자를 바꾸어 곱해요.`,
    };
};

const FractionDivision6th = () => {
    const [mode, setMode] = useState('learn');

    return (
        <div className={styles.container}>
            <PageHeader />
            <div className={styles.modeTabs}>
                <Button onClick={() => setMode('learn')} variant={mode === 'learn' ? 'primary' : 'secondary'}>📖 학습하기</Button>
                <Button onClick={() => { setMode('quiz'); }} variant={mode === 'quiz' ? 'primary' : 'secondary'}>✏️ 나눗셈 퀴즈</Button>
            </div>

            {mode === 'learn' ? (
                <div className={styles.content}>
                    <h2 className={styles.title}>분수 ÷ 분수의 원리 📖</h2>
                    <div className={styles.guide}>
                        <p>분수의 나눗셈은 <strong>곱셈</strong>으로 바꿔서 계산해요!</p>
                        <p>1. 나누는 분수의 <strong>분모와 분자를 바꿉니다</strong>.</p>
                        <p>2. 나눗셈 기호를 <strong>곱셈</strong> 기호로 바꿉니다.</p>
                        <p>3. 분자는 분자끼리, 분모는 분모끼리 곱합니다.</p>
                        <div className={styles.formula}>
                            <MathText>2/3 ÷ 5/7 = 2/3 × 7/5 = 14/15</MathText>
                        </div>
                    </div>
                </div>
            ) : (
                <div className={styles.quizArea}>
                    <h2 className={styles.qTitle}>나눗셈 실력을 뽐내봐요! 🎯</h2>
                    <FractionQuiz makeQuestion={makeQuestion} coins={5} />
                </div>
            )}
            <JsonLd data={generateCourseSchema("분수의 나눗셈", "분수의 나눗셈을 곱셈으로 바꾸어 계산하는 방법을 배웁니다.")} />
        </div>
    );
};

export default FractionDivision6th;
