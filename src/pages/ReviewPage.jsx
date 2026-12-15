import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/common/Button';
import PageHeader from '../components/common/PageHeader';
import MathText from '../components/common/MathText';
import QuestionCard from '../components/math/QuestionCard';
import PrintSheets from '../components/math/PrintSheets';
import { useUser } from '../context/UserContext';
import { recordWrongAnswer, removeWrongNote, updateCoins } from '../utils/storage/storageManager';
import sheetStyles from '../components/math/WorksheetGenerator.module.css';
import styles from './ReviewPage.module.css';

const REWARD = 15;

const ReviewPage = () => {
    const { userData } = useUser();
    const notes = userData.wrongNotes;
    const [session, setSession] = useState(null); // { queue, index, solved }
    const [isPrinting, setIsPrinting] = useState(false);

    if (isPrinting) {
        return (
            <div className={sheetStyles.container}>
                <div className={sheetStyles.controls}>
                    <div className={sheetStyles.btnRow}>
                        <Button onClick={() => setIsPrinting(false)} variant="secondary">돌아가기</Button>
                        <Button onClick={() => window.print()}>인쇄 / PDF 저장</Button>
                    </div>
                </div>
                <PrintSheets title="오답 노트" problems={notes} showAnswers />
            </div>
        );
    }

    if (session && session.index < session.queue.length) {
        const note = session.queue[session.index];
        return (
            <div className={styles.container}>
                <PageHeader title="오답 노트" />
                <div className={styles.row}>
                    <Button onClick={() => setSession(null)} variant="secondary" size="small">그만 풀기</Button>
                    <strong>{session.index + 1} / {session.queue.length}</strong>
                </div>
                <QuestionCard
                    key={note.q}
                    question={note}
                    onMiss={() => recordWrongAnswer(note.topicId, note.unit)}
                    onCorrect={(isFirstTry) => {
                        if (isFirstTry) {
                            removeWrongNote(note.q);
                            setSession({ ...session, solved: session.solved + 1 });
                        }
                        return updateCoins(REWARD, { topic: note.topicId, unit: note.unit, count: isFirstTry ? 1 : 0 });
                    }}
                    onNext={() => setSession((current) => ({ ...current, index: current.index + 1 }))}
                    nextLabel={session.index + 1 < session.queue.length ? '다음 문제 ➔' : '끝내기 ➔'}
                />
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <PageHeader title="오답 노트" />
            {session && (
                <p className={styles.result}>
                    {session.queue.length}문제 중 {session.solved}문제를 한 번에 맞혀서 노트에서 지웠어요.
                </p>
            )}

            {notes.length === 0 ? (
                <div className={styles.empty}>
                    <p>다시 풀 문제가 없어요. 퀴즈나 문장제에서 틀린 문제가 여기에 모여요.</p>
                    <Link to="/grade-selection">학년을 골라 문제 풀기</Link>
                </div>
            ) : (
                <>
                    <p className={styles.lead}>틀린 문제 {notes.length}개가 있어요. 한 번에 맞히면 노트에서 지워집니다.</p>
                    <div className={styles.row}>
                        <Button onClick={() => setSession({ queue: notes.slice(0, 10), index: 0, solved: 0 })} size="large">다시 풀기</Button>
                        <Button onClick={() => setIsPrinting(true)} variant="secondary" size="large">종이로 인쇄하기</Button>
                    </div>
                    <ul className={styles.list}>
                        {notes.map((note) => (
                            <li key={note.q}>
                                <small>{note.grade}학년 {note.label} · {note.date}</small>
                                <p><MathText>{note.q}</MathText></p>
                                <button onClick={() => removeWrongNote(note.q)}>지우기</button>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </div>
    );
};

export default ReviewPage;
