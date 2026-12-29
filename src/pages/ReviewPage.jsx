import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/common/Button';
import PageHeader from '../components/common/PageHeader';
import MathText from '../components/common/MathText';
import QuestionCard from '../components/math/QuestionCard';
import PrintSheets from '../components/math/PrintSheets';
import PictureSheets from '../components/play/PictureSheets';
import PlayCard from '../components/play/PlayCard';
import { problemFromKey } from '../problems/index';
import { useUser } from '../context/UserContext';
import { noteId, recordWrongAnswer, removeWrongNote, updateCoins } from '../utils/storage/storageManager';
import sheetStyles from '../components/math/WorksheetGenerator.module.css';
import styles from './ReviewPage.module.css';

const REWARD = 15;

const ReviewPage = () => {
    const { userData } = useUser();
    const notes = userData.wrongNotes;
    const [session, setSession] = useState(null); // { queue, index, solved }
    const [isPrinting, setIsPrinting] = useState(false);

    if (isPrinting) {
        const written = notes.filter((note) => !note.picture);
        const pictures = notes.filter((note) => note.picture).map((note) => problemFromKey(note.picture)).filter(Boolean);
        return (
            <div className={sheetStyles.container}>
                <div className={sheetStyles.controls}>
                    <div className={sheetStyles.btnRow}>
                        <Button onClick={() => setIsPrinting(false)} variant="secondary">돌아가기</Button>
                        <Button onClick={() => window.print()}>인쇄 / PDF 저장</Button>
                    </div>
                </div>
                {written.length > 0 && <PrintSheets title="오답 노트" problems={written} showAnswers />}
                {pictures.length > 0 && <PictureSheets title="오답 노트 그림 문제" problems={pictures} showAnswers />}
            </div>
        );
    }

    if (session && session.index < session.queue.length) {
        const note = session.queue[session.index];
        const problem = note.picture && problemFromKey(note.picture);
        const Card = problem ? PlayCard : QuestionCard;
        return (
            <div className={styles.container}>
                <PageHeader title="오답 노트" />
                <div className={styles.row}>
                    <Button onClick={() => setSession(null)} variant="secondary" size="small">그만 풀기</Button>
                    <strong>{session.index + 1} / {session.queue.length}</strong>
                </div>
                <Card
                    key={noteId(note)}
                    {...(problem ? { problem } : { question: note })}
                    onMiss={() => recordWrongAnswer(note.topicId, note.unit)}
                    onCorrect={(isFirstTry) => {
                        if (isFirstTry) {
                            removeWrongNote(noteId(note));
                            setSession((current) => ({ ...current, solved: current.solved + 1 }));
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
                            <li key={noteId(note)}>
                                <small>{note.grade}학년 {note.label} · {note.date}</small>
                                <p><MathText>{note.q}</MathText></p>
                                <button onClick={() => removeWrongNote(noteId(note))}>지우기</button>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </div>
    );
};

export default ReviewPage;
