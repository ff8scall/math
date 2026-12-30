import React from 'react';
import { useParams, Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import { UnitStops } from '../components/lesson/Path';
import { useUser } from '../context/UserContext';
import { curriculumData } from '../data/curriculum';
import { getGradeUnits, pickLesson } from '../lessons/map';
import styles from './Curriculum.module.css';

const GOALS = {
    1: '100까지의 수를 세고, 모으기와 가르기로 덧셈과 뺄셈을 시작해요.',
    2: '네 자리 수까지 알고, 구구단으로 곱셈을 익혀요.',
    3: '나눗셈과 분수를 처음 만나고, 길이와 무게를 재요.',
    4: '큰 수와 각도를 배우고, 분수와 소수를 더하고 빼요.',
    5: '약수와 배수로 분수를 다루고, 도형의 넓이를 구해요.',
    6: '분수와 소수의 나눗셈, 비와 비율, 원의 넓이를 배워요.',
};
// Speed games stay at their addresses but do not stand in the way of learning
const GAMES = ['game', 'defense', 'number-card'];

const Links = ({ title, items }) => items.length > 0 && (
    <section className={styles.more}>
        <h3>{title}</h3>
        <div className={styles.moreLinks}>
            {items.map((item) => <Link key={item.id} to={item.link}><strong>{item.title}</strong><span>{item.description}</span></Link>)}
        </div>
    </section>
);

// The path of one grade: units from top to bottom, each with its lessons
const Curriculum = ({ gradeId: propGradeId }) => {
    const { gradeId: paramGradeId } = useParams();
    const gradeId = propGradeId || paramGradeId;
    const { userData } = useUser();
    const { semesters, tools } = curriculumData[gradeId];
    const units = getGradeUnits(gradeId);
    const today = pickLesson(gradeId, userData.lessons);
    const passed = units.flatMap((unit) => unit.lessons).filter(({ key }) => userData.lessons[key]?.state === 'passed').length;
    const total = units.reduce((sum, unit) => sum + unit.lessons.length, 0);

    const covered = units.map(({ path }) => path);
    const extras = semesters.flatMap(({ topics }) => topics).filter((topic, i, all) => !covered.includes(topic.link) && all.findIndex(({ link }) => link === topic.link) === i);

    return (
        <div className={styles.container}>
            <PageHeader title={`${gradeId}학년 수학 길`} />
            <p className={styles.goal}>{GOALS[gradeId]}</p>
            {today && (
                <div className={styles.today}>
                    <Link to={today.key} state={{ isStarted: true }} className={styles.startButton}>▶ 오늘 수업: {today.title}</Link>
                    <p>{total}개 가운데 {passed}개를 통과했어요. 다른 수업을 골라도 괜찮아요.</p>
                </div>
            )}
            {[1, 2].map((semester) => (
                <section key={semester} className={styles.semester}>
                    <h2>{semester}학기</h2>
                    {units.filter((unit) => unit.semester === semester).map((unit) => (
                        <article key={unit.path + unit.title} className={styles.unit}>
                            <h3><Link to={unit.path}>{unit.title}</Link></h3>
                            <UnitStops unit={unit} nextKey={today?.key} />
                        </article>
                    ))}
                </section>
            ))}
            <p className={styles.note}>교과서마다 단원의 순서와 학기가 조금씩 다를 수 있어요.</p>
            <Links title="더 해 보기" items={[...extras, ...tools.filter(({ id, category }) => category === 'practice' && !GAMES.includes(id))]} />
            <Links title="종이로 풀기" items={tools.filter(({ category }) => category === 'print')} />
        </div>
    );
};

export default Curriculum;
