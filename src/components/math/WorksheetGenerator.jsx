import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Button from '../common/Button';
import PageHeader from '../common/PageHeader';
import PrintSheets from './PrintSheets';
import { generateProblemSet } from '../../utils/math/wordProblemGenerator';
import { calcTopics } from '../../utils/math/calcProblems';
import { getWorksheetTopic, getWorksheetTopics, makeSheet } from '../../data/worksheetTopics';
import styles from './WorksheetGenerator.module.css';

// Without a topic in the address the sheet mixes the calculations of the grade
const mixedLevels = (grade) => [false, true].map((isAdvanced) => ({
    id: isAdvanced ? 'advanced' : 'basic',
    label: isAdvanced ? '심화' : '기본',
    makeAll: (count) => makeSheet(calcTopics[grade].map((topic) => () => topic.generate(isAdvanced)), count),
}));

const wordLevels = (grade) => [['word', '문장제 기본', 'basic'], ['word-advanced', '문장제 심화', 'advanced']].map(([id, label, difficulty]) => ({
    id,
    label,
    makeAll: (count) => generateProblemSet(grade, difficulty, count).map(({ q, ans }) => ({ q, ans: String(ans) })),
}));

const topicLevels = (topic) => topic.levels.map((level) => ({ ...level, makeAll: (count) => makeSheet([level.make], count) }));

const WorksheetGenerator = () => {
    const { gradeId, topicId } = useParams();
    const grade = Number(gradeId);
    const topic = topicId && getWorksheetTopic(grade, topicId);
    const levels = topic ? topicLevels(topic) : [...mixedLevels(grade), ...wordLevels(grade)];
    const name = topic ? `${grade}학년 ${topic.label}` : `${grade}학년 수학`;

    const [title, setTitle] = useState(`${name} 학습지`);
    const [levelId, setLevelId] = useState(levels[0].id);
    const [count, setCount] = useState(topic && !topic.isCalc ? 10 : 20);
    const [showAnswers, setShowAnswers] = useState(true);
    const [problems, setProblems] = useState(() => levels[0].makeAll(count));

    const refresh = (nextLevel = levelId, nextCount = count) => {
        setLevelId(nextLevel);
        setCount(nextCount);
        setProblems(levels.find((level) => level.id === nextLevel).makeAll(nextCount));
    };

    return (
        <div className={styles.container}>
            <PageHeader />
            <div className={styles.controls}>
                <div className={styles.configRow}>
                    <label>제목: <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
                    {levels.length > 1 && (
                        <label>종류:
                            <select value={levelId} onChange={(e) => refresh(e.target.value)}>
                                {levels.map((level) => <option key={level.id} value={level.id}>{level.label}</option>)}
                            </select>
                        </label>
                    )}
                    <label>문제 수:
                        <select value={count} onChange={(e) => refresh(levelId, Number(e.target.value))}>
                            {[10, 20, 30].map((n) => <option key={n} value={n}>{n}문제</option>)}
                        </select>
                    </label>
                    <label>
                        <input type="checkbox" checked={showAnswers} onChange={(e) => setShowAnswers(e.target.checked)} /> 정답지 포함
                    </label>
                </div>
                <div className={styles.btnRow}>
                    <Button onClick={() => refresh()} variant="secondary">새로운 문제 만들기</Button>
                    <Button onClick={() => window.print()}>인쇄 / PDF 저장</Button>
                </div>

                <nav className={styles.topicLinks} aria-label="단원별 학습지">
                    <strong>{topic ? '다른 단원 학습지' : '단원을 골라 만들기'}</strong>
                    {topic && <Link to={`/grade/${grade}/worksheet`}>연산 모두 섞기</Link>}
                    {getWorksheetTopics(grade).filter((t) => t !== topic).map((t) => (
                        <Link key={t.id} to={`/grade/${grade}/worksheet/${t.id}`}>{t.label}</Link>
                    ))}
                </nav>
            </div>

            <PrintSheets title={title} problems={problems} showAnswers={showAnswers} />
        </div>
    );
};

export default WorksheetGenerator;
