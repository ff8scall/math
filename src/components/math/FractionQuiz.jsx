import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import Button from '../common/Button';
import MathText from '../common/MathText';
import { recordLessonMiss } from '../../utils/storage/lessonMiss';
import { updateCoins } from '../../utils/storage/storageManager';
import { reduce, show } from '../../problems/numbers';
import styles from './FractionQuiz.module.css';

const BLANK = { whole: '', num: '', den: '' };

// The typed boxes as [numerator, denominator], or null while something is missing.
// A whole number may be written in either the whole box or the numerator box.
const readFraction = ({ whole, num, den }) => {
    if (den !== '' && (num === '' || Number(den) === 0)) return null;
    if (whole !== '' && num !== '' && den === '') return null;
    if (whole === '' && num === '') return null;
    const d = Number(den || 1);
    return [Number(whole || 0) * d + Number(num || 0), d];
};

// makeQuestion returns { text, answer: [n, d], hint }
const FractionQuiz = ({ makeQuestion, coins }) => {
    const [quiz, setQuiz] = useState(null);
    const [typed, setTyped] = useState(BLANK);
    const [feedback, setFeedback] = useState(null);
    const timer = useRef(null);

    const next = () => {
        clearTimeout(timer.current);
        setQuiz(makeQuestion());
        setTyped(BLANK);
        setFeedback(null);
    };

    useEffect(() => {
        next();
        return () => clearTimeout(timer.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!quiz) return null;
    const answer = show(quiz.answer);

    const check = () => {
        if (feedback?.isRight) return;
        const given = readFraction(typed);
        if (!given) {
            setFeedback({ text: '분자와 분모를 모두 써 주세요.' });
            return;
        }
        if (given[0] * quiz.answer[1] === quiz.answer[0] * given[1]) {
            const isLowest = reduce(given)[1] === given[1];
            setFeedback({ isRight: true, text: isLowest ? `정답입니다! ${quiz.text} = ${answer} ✨` : `맞았어요! 약분해서 나타내면 ${answer} ✨` });
            confetti();
            updateCoins(coins);
            timer.current = setTimeout(next, 3000);
        } else {
            setFeedback({ text: quiz.hint });
            recordLessonMiss(quiz, { question: `${quiz.text} = ?`, answer, explanation: quiz.hint });
        }
    };

    const box = (key, label) => (
        <input
            type="text"
            inputMode="numeric"
            value={typed[key]}
            onChange={(e) => setTyped({ ...typed, [key]: e.target.value.replace(/\D/g, '').slice(0, 4) })}
            onKeyDown={(e) => e.key === 'Enter' && check()}
            aria-label={label}
            placeholder={label}
        />
    );

    return (
        <div className={styles.card}>
            <div className={styles.problem}>
                <span className={styles.expression}><MathText>{`${quiz.text} =`}</MathText></span>
                <span className={styles.answer}>
                    {box('whole', '자연수')}
                    <span className={styles.fraction}>
                        {box('num', '분자')}
                        <span className={styles.line} />
                        {box('den', '분모')}
                    </span>
                </span>
            </div>
            <p className={styles.note}>필요 없는 칸은 비워 두세요.</p>
            <Button onClick={check} variant="primary" size="large">정답 확인</Button>
            <p className={feedback?.isRight ? styles.correct : styles.incorrect} aria-live="polite">
                {feedback && <MathText>{feedback.text}</MathText>}
            </p>
        </div>
    );
};

export default FractionQuiz;
