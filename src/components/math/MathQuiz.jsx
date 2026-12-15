import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Button from '../common/Button';
import PageHeader from '../common/PageHeader';
import MathText from '../common/MathText';
import QuestionCard from './QuestionCard';
import { updateCoins, recordWrongAnswer, addWrongNote } from '../../utils/storage/storageManager';
import { rand } from '../../utils/math/problemUtils';
import { getQuizTopics, generateQuestion } from '../../data/quizTopics';
import styles from './MathQuiz.module.css';

const ROUND = 10;
const REWARD = 10;
const PERFECT_BONUS = 50;

const makeQuestion = (topics, choice, asked) => {
    const last = asked.at(-1);
    const topic = choice === 'mix' ? rand.pick(topics.filter((t) => t !== last?.topic)) : choice;
    let question = generateQuestion(topic);
    // Small topics run out of different questions, so stop looking after a while
    for (let i = 0; i < 30 && asked.some((old) => old.q === question.q); i++) question = generateQuestion(topic);
    const { label, format, path } = topic;
    return { ...question, label, format, path };
};

const newRound = (topics, choice) => ({ choice, questions: [makeQuestion(topics, choice, [])], missed: [], isFinished: false });

const MathQuiz = () => {
    const grade = Number(useParams().gradeId);
    const [params] = useSearchParams();
    const topics = getQuizTopics(grade);
    // Lesson pages link here with ?topic=
    const [round, setRound] = useState(() => {
        const linked = topics.find((topic) => topic.id === params.get('topic'));
        return linked ? newRound(topics, linked) : null;
    });

    const start = (choice) => setRound(newRound(topics, choice));

    if (!round) {
        return (
            <div className={styles.container}>
                <PageHeader title={`${grade}학년 수학 퀴즈`} />
                <p className={styles.subtitle}>풀고 싶은 단원을 고르세요. 한 번에 {ROUND}문제씩, 숫자는 매번 바뀌어요.</p>
                <div className={styles.topicGrid}>
                    <button className={styles.topicBtn} onClick={() => start('mix')}>
                        <span className={styles.icon}>🎲</span> 골고루 섞어 풀기
                    </button>
                    {topics.map((topic) => (
                        <button key={topic.id} className={styles.topicBtn} onClick={() => start(topic)}>
                            <span className={styles.icon}>{topic.icon}</span> {topic.label}
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    const { choice, questions, missed, isFinished } = round;
    const question = questions.at(-1);
    const score = questions.length - missed.length;

    if (isFinished) {
        return (
            <div className={styles.container}>
                <PageHeader title={`${grade}학년 수학 퀴즈`} />
                <div className={styles.quizCard}>
                    <p className={styles.topicLabel}>{choice === 'mix' ? '골고루 섞어 풀기' : choice.label}</p>
                    <h2 className={styles.resultScore}>{ROUND}문제 중 {score}문제를 한 번에 맞혔어요</h2>
                    <p className={styles.resultText}>
                        {score === ROUND && `모두 맞혔어요! 보너스 ${PERFECT_BONUS} 코인을 받았어요. 🎉`}
                        {score >= 7 && score < ROUND && '잘했어요. 틀린 문제만 다시 보면 완벽해요.'}
                        {score < 7 && '괜찮아요. 단원을 다시 보고 한 번 더 풀어 봐요.'}
                    </p>

                    {missed.length > 0 && (
                        <div className={styles.missedBox}>
                            <h3>다시 볼 문제</h3>
                            <ol className={styles.missedList}>
                                {missed.map((item) => (
                                    <li key={item.q}>
                                        <p className={styles.missedQuestion}><MathText>{item.q}</MathText></p>
                                        <p>정답: <strong><MathText>{item.ans}</MathText></strong></p>
                                        <p className={styles.missedExp}><MathText>{item.exp}</MathText></p>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    )}

                    <div className={styles.resultActions}>
                        <Button autoFocus onClick={() => start(choice)} size="large" fullWidth>{ROUND}문제 더 풀기</Button>
                        <Button onClick={() => setRound(null)} variant="secondary" size="large" fullWidth>다른 단원 고르기</Button>
                    </div>
                    <div className={styles.resultLinks}>
                        {missed.length > 0 && <Link to="/review">오답 노트에서 다시 풀기</Link>}
                        {choice !== 'mix' && <Link to={choice.path}>{choice.label} 다시 배우기</Link>}
                        {choice !== 'mix' && <Link to={`/grade/${grade}/worksheet/${choice.id}`}>{choice.label} 학습지 인쇄</Link>}
                    </div>
                </div>
            </div>
        );
    }

    const handleMiss = () => {
        recordWrongAnswer(question.topic.id);
        addWrongNote({ ...question, grade, topicId: question.topic.id });
        setRound({ ...round, missed: [...missed, question] });
    };

    const handleCorrect = (isFirstTry) => updateCoins(REWARD, { topic: question.topic.id, count: isFirstTry ? 1 : 0 });

    const handleNext = () => {
        if (questions.length < ROUND) {
            setRound({ ...round, questions: [...questions, makeQuestion(topics, choice, questions)] });
            return;
        }
        if (missed.length === 0) updateCoins(PERFECT_BONUS, { topic: question.topic.id, count: 0 });
        setRound({ ...round, isFinished: true });
    };

    return (
        <div className={styles.container}>
            <PageHeader title={`${grade}학년 수학 퀴즈`} />
            <div className={styles.header}>
                <Button onClick={() => setRound(null)} variant="secondary" size="small">단원 고르기</Button>
                <div className={styles.scoreBadge}>{questions.length} / {ROUND}번 문제</div>
            </div>
            <div className={styles.progress} aria-hidden="true">
                <span style={{ width: `${questions.length * 100 / ROUND}%` }} />
            </div>
            <QuestionCard
                key={questions.length}
                question={question}
                onMiss={handleMiss}
                onCorrect={handleCorrect}
                onNext={handleNext}
                nextLabel={questions.length < ROUND ? '다음 문제 ➔' : '결과 보기 ➔'}
            />
        </div>
    );
};

export default MathQuiz;
