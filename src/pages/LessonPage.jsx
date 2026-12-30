import React, { use, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getLesson, getLoadedLesson, getNextLesson, getPreviousLesson, waitForLesson } from '../lessons/map';
import { fixParticles } from '../problems/index';
import { useUser } from '../context/UserContext';
import MathText from '../components/common/MathText';
import { Picture } from '../components/play/Scene';
import { JsonLd, generateBreadcrumbSchema } from '../components/seo/JsonLd';
import Examples from '../components/lesson/Examples';
import LessonPlayer from '../components/lesson/LessonPlayer';
import Pet from '../components/lesson/Pet';
import { allowSound } from '../utils/speech';
import styles from '../components/lesson/Lesson.module.css';

// The door of a lesson: what it is about, one big button, and the explanation for parents to look through
const LessonPage = () => {
    const { pathname, state } = useLocation();
    const navigate = useNavigate();
    const key = pathname.replace(/\/+$/, '');
    const lesson = getLesson(key);
    const { userData } = useUser();
    const [isPlaying, setIsPlaying] = useState(Boolean(state?.isStarted));
    const content = getLoadedLesson(key) ?? use(waitForLesson(key));
    const { unit, title, goal, at } = lesson;
    const next = getNextLesson(key);
    const previous = getPreviousLesson(key);
    const isPassed = userData.lessons[key]?.state === 'passed';

    if (isPlaying) return <LessonPlayer lessonKey={key} onClose={() => { navigate(key, { replace: true, state: null }); setIsPlaying(false); }} />;

    return (
        <div className={styles.door}>
            <JsonLd data={generateBreadcrumbSchema([{ name: '홈', item: '/' }, { name: `${unit.grade}학년`, item: `/grade/${unit.grade}` }, { name: unit.title, item: unit.path }, { name: title, item: key }])} />
            <Link to={`/grade/${unit.grade}`} className={styles.textButton}>← {unit.grade}학년 길로</Link>
            <section className={styles.doorCard}>
                <Pet isLarge />
                <p>{unit.grade}학년 {unit.semester}학기 · {unit.title} {at + 1}번째 수업</p>
                <h1>{title}</h1>
                <p className={styles.goal}>{goal}</p>
                <button type="button" className={styles.mainButton} onClick={() => { allowSound(); setIsPlaying(true); }}>{isPassed ? '한 번 더 하기' : '수업 시작'}</button>
                <p><small>5~8분 걸려요. 틀리면 작은 질문으로 나눠서 도와줘요.</small></p>
            </section>
            <section className={styles.preview}>
                <h2>이 수업에서 배우는 내용</h2>
                <ol>
                    {content.show.map((frame, i) => (
                        <li key={i}>
                            <p><MathText>{fixParticles(frame.say)}</MathText></p>
                            {frame.pic && <div className={styles.previewPicture}><Picture {...frame.pic} label={frame.say} /></div>}
                            {frame.eq && <p className={styles.previewEquation}><MathText>{frame.eq}</MathText></p>}
                        </li>
                    ))}
                </ol>
                <p className={styles.remember}><small>기억할 한 가지</small><MathText>{fixParticles(content.remember)}</MathText></p>
            </section>
            <Examples lessonKey={key} content={content} />
            <section className={styles.preview}>
                <h2>이어서 배우기</h2>
                <p className={styles.previewLinks}>
                    {previous && <Link to={previous.key}>앞 수업: {previous.title}</Link>}
                    <Link to={unit.path}>{unit.title} 단원 보기</Link>
                    {next && <Link to={next.key}>다음 수업: {next.title}</Link>}
                </p>
            </section>
        </div>
    );
};

export default LessonPage;
