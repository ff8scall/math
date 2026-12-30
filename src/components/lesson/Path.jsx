import React from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import { getUnitsAt } from '../../lessons/map';
import { getDueLessons } from '../../utils/storage/storageManager';
import styles from './Path.module.css';

const STATES = { new: ['', '아직 안 함'], doing: ['✏️', '하는 중'], passed: ['⭐', '통과'], due: ['🔁', '다시 볼 때'] };

const Stop = ({ lesson, state, isNext, hasGoal }) => {
    const [icon, label] = STATES[state];
    return (
        <li className={`${styles.stop} ${styles[state]} ${isNext ? styles.next : ''}`}>
            <Link to={lesson.key}>
                <span className={styles.dot} aria-hidden="true">{icon || lesson.at + 1}</span>
                <span className={styles.name}>{lesson.title}<small>{isNext ? '여기부터 해요' : label}</small>{hasGoal && <span className={styles.goal}>{lesson.goal}</span>}</span>
            </Link>
        </li>
    );
};

// The lessons of one unit in a row
export const UnitStops = ({ unit, nextKey, hasGoals }) => {
    const { userData } = useUser();
    const due = getDueLessons(userData.lessons);
    return (
        <ol className={styles.stops}>
            {unit.lessons.map((lesson) => (
                <Stop key={lesson.key} lesson={lesson} hasGoal={hasGoals} isNext={lesson.key === nextKey} state={due.includes(lesson.key) ? 'due' : userData.lessons[lesson.key]?.state ?? 'new'} />
            ))}
        </ol>
    );
};

// On the page of a unit: its lessons come before everything else
const UnitLessons = ({ path }) => {
    const { userData } = useUser();
    const units = getUnitsAt(path);
    if (units.length === 0) return null;
    const all = units.flatMap((unit) => unit.lessons);
    const next = all.find(({ key }) => userData.lessons[key]?.state !== 'passed') ?? all[0];
    return (
        <section className={styles.unitLessons} aria-label="단원 수업">
            <Link to={next.key} className={styles.startButton}>▶ 수업 시작: {next.title}</Link>
            {units.map((unit) => (
                <div key={unit.semester + unit.title}>
                    {units.length > 1 && <h2>{unit.semester}학기 {unit.title}</h2>}
                    <UnitStops unit={unit} nextKey={next.key} hasGoals />
                </div>
            ))}
            <p className={styles.after}>아래에는 자유롭게 만져 보는 교구와 연습 문제가 있어요.</p>
        </section>
    );
};

export default UnitLessons;
