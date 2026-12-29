import React from 'react';
import { Link, useParams } from 'react-router-dom';
import MathText from '../components/common/MathText';
import PageHeader from '../components/common/PageHeader';
import { PrintedProblem } from '../components/play/PictureSheets';
import { curriculumData } from '../data/curriculum';
import { getLessonTopics } from '../data/quizTopics';
import { getUnitLevels, LEVELS, makeProblem, playUnits } from '../problems';
import info from './InfoPage.module.css';
import styles from './ProblemTypesPage.module.css';

const SAMPLES = 3;
// The same example on every visit, so the page and its search result agree
const seedOf = (text) => [...text].reduce((hash, letter) => (hash * 31 + letter.charCodeAt(0)) % 1000003, 7);
const spread = (list) => (list.length <= SAMPLES ? list : [list[0], list[Math.floor(list.length / 2)], list.at(-1)]);

const Unit = ({ unit, grade }) => {
    const { id } = unit;
    const [topic] = getLessonTopics(unit.path);
    return (
        <section id={id} className={info.section}>
            <h3 className={styles.unit}>{unit.label}</h3>
            <p>유형 {unit.types.length}가지, 난이도 {getUnitLevels(unit).map((level) => LEVELS[level]).join(', ')}</p>
            <ul className={styles.types}>{unit.types.map((type) => <li key={type.id}>{type.name}</li>)}</ul>
            <div className={styles.samples}>
                {spread(unit.types).map((type) => {
                    const problem = makeProblem(type.id, type.levels[0], seedOf(type.id));
                    return (
                        <article key={type.id} className={styles.sample}>
                            <h4>{type.name}</h4>
                            <PrintedProblem problem={problem} />
                            <details>
                                <summary>정답과 풀이</summary>
                                <p><strong><MathText>{problem.ans}</MathText></strong></p>
                                <p><MathText>{problem.exp}</MathText></p>
                            </details>
                        </article>
                    );
                })}
            </div>
            <div className={info.links}>
                <Link to={`${unit.path}#play`} aria-label={`${unit.label} 문제 풀기`}><strong>문제 풀기</strong></Link>
                {topic && <Link to={`/grade/${grade}/worksheet/${topic.id}`} aria-label={`${unit.label} 학습지 인쇄`}>학습지 인쇄</Link>}
                <Link to={unit.path} aria-label={`${unit.label} 원리 보기`}>원리 보기</Link>
            </div>
        </section>
    );
};

const ProblemTypesPage = () => {
    const { gradeId } = useParams();
    const units = playUnits.filter((unit) => String(unit.grade) === gradeId);
    const semesters = curriculumData[gradeId].semesters.map(({ semester, topics }) => {
        const isFirst = (unit) => curriculumData[gradeId].semesters.find((part) => part.topics.some((topic) => topic.link === unit.path)).semester === semester;
        const mine = units.filter((unit) => topics.some((topic) => topic.link === unit.path)).flatMap((unit) => {
            const name = unit.path.split('/')[3];
            // A page that serves both semesters is split, any other unit is listed once
            if (!unit.types.some((type) => type.semester)) return isFirst(unit) ? [{ ...unit, id: name }] : [];
            return [{ ...unit, id: isFirst(unit) ? name : `${name}-${semester}`, types: unit.types.filter((type) => type.semester === semester) }];
        });
        return { semester, units: mine };
    }).filter((part) => part.units.length > 0);
    const count = units.reduce((total, unit) => total + unit.types.length, 0);

    return (
        <div className={info.container}>
            <PageHeader />
            <p className={info.lead}>
                {gradeId}학년 수학 문제를 단원마다 유형으로 나누었습니다. {units.length}개 단원의 유형 {count}가지를 예시 문제와 풀이로 살펴보고, 바로 풀거나 학습지로 인쇄하세요.
            </p>
            <nav className={info.jump} aria-label="단원 바로 가기">
                {semesters.flatMap((part) => part.units).map((unit) => <a key={unit.id} href={`#${unit.id}`}>{unit.label}</a>)}
            </nav>
            {semesters.map((part) => (
                <React.Fragment key={part.semester}>
                    <h2 className={styles.semester}>{gradeId}학년 {part.semester}학기</h2>
                    {part.units.map((unit) => <Unit key={unit.id} unit={unit} grade={gradeId} />)}
                </React.Fragment>
            ))}
        </div>
    );
};

export default ProblemTypesPage;
