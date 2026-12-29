import React from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import { getWorksheetTopics } from '../data/worksheetTopics';
import styles from './InfoPage.module.css';

const GRADES = [1, 2, 3, 4, 5, 6];

const WorksheetsPage = () => (
    <div className={styles.container}>
        <PageHeader />
        <p className={styles.lead}>
            단원을 고르면 바로 문제가 만들어집니다. 새 문제는 몇 번이든 만들 수 있고, 정답지까지 A4로 인쇄하거나 PDF로 저장할 수 있습니다.
        </p>
        <section className={styles.section}>
            <h2>종이만 필요할 때</h2>
            <div className={styles.links}>
                <Link to="/worksheets/graph-paper"><strong>모눈종이·점종이 출력</strong></Link>
                <Link to="/grade/2/times-table">구구단표</Link>
                <Link to="/worksheets/nets">정육면체·직육면체 전개도</Link>
                <Link to="/worksheets/tangram">칠교놀이 도안</Link>
                <Link to="/worksheets/tessellation">테셀레이션 도안</Link>
            </div>
        </section>
        <nav className={styles.jump} aria-label="학년 바로 가기">
            {GRADES.map((grade) => <a key={grade} href={`#grade-${grade}`}>{grade}학년</a>)}
        </nav>
        {GRADES.map((grade) => (
            <section key={grade} id={`grade-${grade}`} className={styles.section}>
                <h2>{grade}학년 수학 학습지</h2>
                <div className={styles.links}>
                    <Link to={`/grade/${grade}/problems`}><strong>문제 유형 보기</strong></Link>
                    <Link to={`/grade/${grade}/worksheet`}><strong>연산 모두 섞기</strong></Link>
                    <Link to={`/grade/${grade}/word-problem-worksheet`}><strong>문장제</strong></Link>
                    {grade === 2 && <Link to="/grade/2/times-table"><strong>구구단표</strong></Link>}
                    {getWorksheetTopics(grade).map((topic) => (
                        <Link key={topic.id} to={`/grade/${grade}/worksheet/${topic.id}`}>{topic.label}</Link>
                    ))}
                </div>
            </section>
        ))}
        <section className={styles.section}>
            <h2>인쇄하는 방법</h2>
            <ol>
                <li>단원을 고르고 종류와 문제 수를 정합니다.</li>
                <li>"인쇄 / PDF 저장"을 누릅니다.</li>
                <li>종이로 뽑으려면 프린터를, 파일로 받으려면 "PDF로 저장"을 고릅니다.</li>
            </ol>
            <p>집과 학교, 공부방에서 자유롭게 인쇄해 쓸 수 있습니다.</p>
        </section>
    </div>
);

export default WorksheetsPage;
