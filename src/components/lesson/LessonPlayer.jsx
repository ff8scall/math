import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { Volume2, VolumeX, X } from 'lucide-react';
import { fixParticles } from '../../problems/index';
import { buildLesson, buildPractice, makeTwin, PASS, PRACTICE } from '../../lessons/build';
import { getLesson, getNextLesson, getPreviousLesson, loadLesson } from '../../lessons/map';
import { useUser } from '../../context/UserContext';
import { failLesson, getDueLessons, passLesson, recordCorrectAnswer, recordReview, recordWrongAnswer, setSound, startLesson } from '../../utils/storage/storageManager';
import { allowSound, speak, stopSpeech } from '../../utils/speech';
import MathText from '../common/MathText';
import { Picture } from '../play/Scene';
import Pet from './Pet';
import Solve, { Footer } from './Solve';
import { INTRO, REVIEW_LINE, TWIN_LINE } from './lines';
import styles from './Lesson.module.css';

const STAGES = [['warm', '떠올리기'], ['explore', '해 보기'], ['show', '알아보기'], ['together', '같이 풀기'], ['practice', '혼자 풀기']];

const introOf = (screen) => {
    if (screen.review) return REVIEW_LINE;
    if (screen.isTwin) return TWIN_LINE;
    if (screen.item?.say) return screen.item.say;
    return screen.stage === 'together' ? INTRO.together[screen.guide] : INTRO[screen.stage];
};

const Bubble = ({ children, mood }) => (
    <div className={styles.talk}>
        <Pet mood={mood} />
        <p className={styles.bubble}><MathText>{children}</MathText></p>
    </div>
);

const Show = ({ frame, onNext, onBack, isLast }) => (
    <div className={styles.solve}>
        <Bubble>{fixParticles(frame.say)}</Bubble>
        {frame.pic && <div className={styles.picture} style={{ maxWidth: frame.pic.px, width: '100%', margin: '0 auto' }}><Picture {...frame.pic} label={frame.say} /></div>}
        {frame.eq && <p className={styles.equation}><MathText>{frame.eq}</MathText></p>}
        <Footer label={isLast ? '알겠어요' : '다음'} isFocused onClick={onNext}>
            {onBack && <button type="button" className={styles.textButton} onClick={onBack}>← 앞 장면 다시 보기</button>}
        </Footer>
    </div>
);

const Finish = ({ lesson, content, isPassed, solved, coins, onAgain, onShow }) => {
    const next = getNextLesson(lesson.key);
    return (
        <div className={styles.finish}>
            <Pet mood={isPassed ? 'happy' : undefined} isLarge />
            <h2>{isPassed ? '통과했어요!' : '조금만 더 하면 돼요'}</h2>
            <p>혼자 푼 문제 {PRACTICE}개 가운데 <strong>{solved}개</strong>를 스스로 맞혔어요.</p>
            <p className={styles.remember}><small>오늘 기억할 한 가지</small><MathText>{fixParticles(content.remember)}</MathText></p>
            {isPassed ? (
                <>
                    <p>🪙 코인 {coins}개를 받았어요.</p>
                    {next
                        ? <Link to={next.key} state={{ isStarted: true }} className={styles.mainButton}>다음 수업: {next.title}</Link>
                        : <Link to={`/grade/${lesson.unit.grade}`} className={styles.mainButton}>이 학년을 모두 끝냈어요!</Link>}
                    <Link to={`/grade/${lesson.unit.grade}`} className={styles.textButton}>오늘은 여기까지</Link>
                </>
            ) : (
                <>
                    <button type="button" className={styles.mainButton} onClick={onShow}>설명 다시 보고 풀기</button>
                    <button type="button" className={styles.textButton} onClick={onAgain}>바로 한 번 더 풀기</button>
                </>
            )}
        </div>
    );
};

// A review question comes from the lesson learned longest ago
const loadReviews = async (lessons, key) => {
    const due = getDueLessons(lessons).filter((other) => other !== key && getLesson(other)).slice(0, 1);
    return Promise.all(due.map(async (other) => ({ key: other, make: (await loadLesson(other)).make[0] })));
};

const LessonPlayer = ({ lessonKey, onClose }) => {
    const lesson = getLesson(lessonKey);
    const { userData } = useUser();
    const [content, setContent] = useState(null);
    const [screens, setScreens] = useState([]);
    const [at, setAt] = useState(0);
    const [solved, setSolved] = useState(0);
    const [result, setResult] = useState(null);
    const [isStuck, setIsStuck] = useState(false);
    const [hasError, setHasError] = useState(false);
    const isLoud = userData.sound ?? lesson.unit.grade <= 2;
    const unitPath = lesson.unit.path;

    useEffect(() => stopSpeech, []);
    useEffect(() => {
        let isHere = true;
        const lessons = userData.lessons;
        startLesson(lessonKey);
        Promise.all([loadLesson(lessonKey), loadReviews(lessons, lessonKey)]).then(([loaded, reviews]) => {
            if (!isHere) return;
            setContent(loaded);
            setScreens(buildLesson(loaded, reviews));
        }).catch((error) => {
            console.error('Lesson load error', error);
            if (isHere) setHasError(true);
        });
        return () => { isHere = false; };
        // Only when another lesson opens: the record changes while it is played
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lessonKey]);

    const screen = screens[at];
    const say = useCallback((text) => { if (isLoud) speak(text); }, [isLoud]);
    const spoken = useMemo(() => {
        if (!screen) return [];
        return screen.stage === 'show' ? [fixParticles(screen.frame.say)] : [introOf(screen), screen.item.q];
    }, [screen]);
    useEffect(() => { if (!result) say(spoken); }, [say, spoken, result]);

    if (hasError) return <div className={styles.player}><div className={styles.finish}><h2>수업을 불러오지 못했어요</h2><p>인터넷 연결을 확인하고 다시 열어 주세요.</p><button type="button" className={styles.mainButton} onClick={onClose}>돌아가기</button></div></div>;
    if (!screen) return <div className={styles.player}><p className={styles.loading}>수업을 준비하고 있어요…</p></div>;

    const finish = (count) => {
        const isPassed = count >= PASS;
        stopSpeech();
        setResult({ isPassed, coins: isPassed ? passLesson(lessonKey, count) : 0 });
        if (!isPassed) failLesson(lessonKey, count);
        if (isPassed && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
    };

    const done = ({ isSolved, isRight }) => {
        if (screen.review) recordReview(screen.review, isSolved);
        if (screen.stage === 'warm' && !isRight && !screen.review) setIsStuck(true);
        let [list, count] = [screens, solved];
        if (screen.stage === 'practice') {
            if (isSolved) {
                recordCorrectAnswer(unitPath);
                count += 1;
                setSolved(count);
            } else {
                recordWrongAnswer(undefined, unitPath);
                if (!screen.isTwin) {
                    list = [...screens, makeTwin(screen.item)];
                    setScreens(list);
                }
            }
        }
        if (at + 1 < list.length) setAt(at + 1);
        else finish(count);
    };

    const again = (withShow) => {
        const base = withShow ? screens.filter(({ stage }) => stage === 'show' || stage === 'together') : [];
        setScreens([...base, ...buildPractice(content)]);
        setAt(0);
        setSolved(0);
        setResult(null);
    };

    const stageAt = result ? STAGES.length : STAGES.findIndex(([id]) => id === screen.stage);
    const inStage = screens.filter(({ stage }) => stage === screen.stage);
    const previous = getPreviousLesson(lessonKey);

    return (
        <div className={styles.player}>
            <header className={styles.bar}>
                <button type="button" onClick={onClose} aria-label="수업 그만하기"><X size={26} aria-hidden="true" /></button>
                <ol className={styles.stages} aria-label="수업 순서">
                    {STAGES.map(([id, label], i) => (
                        <li key={id} className={i === stageAt ? styles.now : ''} aria-current={i === stageAt ? 'step' : undefined}>
                            <span style={{ '--done': i < stageAt ? 1 : i === stageAt ? (inStage.indexOf(screen) + 0.5) / inStage.length : 0 }} />
                            <small>{label}</small>
                        </li>
                    ))}
                </ol>
                <button type="button" onClick={() => { if (isLoud) stopSpeech(); else allowSound(); setSound(!isLoud); }} aria-pressed={isLoud} aria-label={isLoud ? '소리 끄기' : '소리로 듣기'}>
                    {isLoud ? <Volume2 size={26} aria-hidden="true" /> : <VolumeX size={26} aria-hidden="true" />}
                </button>
            </header>
            <main className={styles.stage}>
                {result ? (
                    <Finish lesson={lesson} content={content} solved={solved} isPassed={result.isPassed} coins={result.coins} onAgain={() => again(false)} onShow={() => again(true)} />
                ) : screen.stage === 'show' ? (
                    <Show key={at} frame={screen.frame} isLast={screen.at + 1 === screen.of} onNext={() => done({})} onBack={screen.at > 0 ? () => setAt(at - 1) : undefined} />
                ) : (
                    <>
                        <Bubble>{introOf(screen)}</Bubble>
                        {isStuck && screen.stage === 'explore' && previous && <p className={styles.notice}>앞 수업이 헷갈리면 <Link to={previous.key}>{previous.title}</Link>부터 해도 좋아요.</p>}
                        {screen.stage === 'practice' && <p className={styles.count}>{screen.isTwin ? '한 번 더' : `${inStage.indexOf(screen) + 1} / ${PRACTICE}`} · 스스로 맞힌 문제 {solved}개</p>}
                        <Solve key={at} item={screen.item} guide={screen.guide} onSay={say} onDone={done} />
                    </>
                )}
            </main>
        </div>
    );
};

export default LessonPlayer;
