import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { curriculumData } from '../../data/curriculum';
import { topicGuides } from '../../data/topicGuides';
import { getToolGuide } from '../../data/toolGuides';
import { getLessonTopics } from '../../data/quizTopics';
import { getWorksheetTopic } from '../../data/worksheetTopics';
import styles from './PageGuide.module.css';

const uniqueByLink = (items) => items.filter((item, i) => items.findIndex((other) => other.link === item.link) === i);

// Neighbouring topics plus the grade's tools, so every page links to the next step.
const getRelatedLinks = (path, grade) => {
    const data = curriculumData[grade];
    if (!data) return { topics: [], tools: [] };

    const topics = uniqueByLink(data.semesters.flatMap((s) => s.topics));
    const index = topics.findIndex((t) => t.link === path);
    const start = index === -1 ? 0 : Math.max(0, Math.min(index - 2, topics.length - 5));

    return {
        topics: topics.slice(start, index === -1 ? topics.length : start + 5).filter((t) => t.link !== path),
        tools: data.tools.filter((t) => t.link !== path),
    };
};

// What to do after this page: the quiz and the worksheet of the same unit
const NextSteps = ({ path, grade }) => {
    const sheetTopic = getWorksheetTopic(grade, path.split('/')[4]);
    const topics = getLessonTopics(sheetTopic?.path ?? path);
    if (topics.length === 0) return null;
    return (
        <nav className={styles.next} aria-label="이 단원 연습하기">
            <strong>이 단원 연습하기</strong>
            <div>
                {sheetTopic && <Link to={sheetTopic.path}>원리 보기</Link>}
                {topics.map((topic) => (
                    <Link key={topic.id} to={`/grade/${grade}/quiz?topic=${topic.id}`}>{topics.length > 1 && `${topic.label} `}퀴즈 10문제</Link>
                ))}
                {!sheetTopic && topics.map((topic) => (
                    <Link key={topic.id} to={`/grade/${grade}/worksheet/${topic.id}`}>{topics.length > 1 && `${topic.label} `}학습지 인쇄</Link>
                ))}
            </div>
        </nav>
    );
};

const PageGuide = () => {
    const path = useLocation().pathname.replace(/\/+$/, '');
    const guide = topicGuides[path] || getToolGuide(path);
    if (!guide) return null;

    const grade = path.split('/')[2];
    const tool = topicGuides[path] ? null : path.split('/')[3];
    const { topics, tools } = getRelatedLinks(path, grade);

    return (
        <section className={styles.guide} aria-label="학습 안내">
            {(!tool || path.split('/')[4]) && <NextSteps path={path} grade={grade} />}
            <h2>{tool ? '이렇게 활용하세요' : '꼭 알아야 할 개념'}</h2>
            <p>{guide.lead}</p>
            <ul>
                {guide.points.map((point) => <li key={point}>{point}</li>)}
            </ul>

            {guide.example && (
                <div className={styles.example}>
                    <h3>예제</h3>
                    <p>{guide.example[0]}</p>
                    <p><strong>풀이</strong> {guide.example[1]}</p>
                </div>
            )}

            {guide.faq && (
                <>
                    <h2>자주 묻는 질문</h2>
                    {guide.faq.map(([question, answer]) => (
                        <div key={question}>
                            <h3>{question}</h3>
                            <p>{answer}</p>
                        </div>
                    ))}
                </>
            )}

            <h2>{`${grade}학년 수학 이어서 공부하기`}</h2>
            <div className={styles.links}>
                {topics.map((t) => <Link key={t.link} to={t.link}>{t.title}</Link>)}
            </div>
            <h3>문제 풀기와 학습지</h3>
            <div className={styles.links}>
                {tools.map((t) => <Link key={t.link} to={t.link}>{`${grade}학년 ${t.title}`}</Link>)}
            </div>

            {tool && (
                <>
                    <h3>다른 학년</h3>
                    <div className={styles.links}>
                        {[1, 2, 3, 4, 5, 6].filter((g) => String(g) !== grade).map((g) => (
                            <Link key={g} to={`/grade/${g}/${tool}`}>{g}학년</Link>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
};

export default PageGuide;
