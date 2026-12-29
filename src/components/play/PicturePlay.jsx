import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../common/Button';
import { getPlayUnit, getUnitSections, makeRound } from '../../problems/index';
import { getWorksheetTopics } from '../../data/worksheetTopics';
import { addWrongNote, recordWrongAnswer, updateCoins } from '../../utils/storage/storageManager';
import { toWrongNote } from './wrongNote';
import PlayCard from './PlayCard';
import styles from './Play.module.css';

// "Find all" problems take much longer than the others
const roundSize = (level) => (level === 4 ? 3 : 6);
const REWARD = 10;

// Rounds of picture problems for one lesson page
const PicturePlay = ({ path }) => {
    const unit = getPlayUnit(path);
    const sections = getUnitSections(unit);
    const [round, setRound] = useState(null); // { section, problems, index, missed, solved }

    const start = (section) => setRound({ section, problems: makeRound(section.types, section.level, roundSize(section.level)), index: 0, missed: 0, solved: 0 });
    const sheet = getWorksheetTopics(unit.grade).find((topic) => topic.path === path);
    const sheetLink = (section) => sheet && <Link to={`/grade/${unit.grade}/worksheet/${sheet.id}?kind=picture-${section.id}`}>종이로 인쇄해서 풀기</Link>;

    if (!round) {
        return (
            <section className={styles.play}>
                <h2>{unit.label} 직접 풀어 보기</h2>
                <p>그림을 보고, 칠하고, 고르면서 풀어요. 문제는 풀 때마다 바뀌어요.</p>
                <div className={styles.levels}>
                    {sections.map((section) => (
                        <button key={section.id} type="button" onClick={() => start(section)}>
                            <strong>{section.label}</strong>
                            <span>{section.types.filter((type) => type.levels.includes(section.level)).map((type) => type.name).join(' · ')}</span>
                        </button>
                    ))}
                </div>
                <p className={styles.links}>{sheetLink(sections[0])}</p>
            </section>
        );
    }

    const { section, problems, index, missed, solved } = round;
    if (index >= problems.length) {
        const next = sections[sections.findIndex(({ id }) => id === section.id) + 1];
        const isReadyForNext = next && solved >= problems.length - 1;
        return (
            <section className={styles.play}>
                <div className={styles.card}>
                    <h2>{problems.length}문제 중 {solved}문제를 한 번에 맞혔어요</h2>
                    <p>{isReadyForNext ? `${section.label} 문제를 잘 풀었어요. ${next.label} 문제에 도전해 볼까요?` : '문제는 풀 때마다 바뀌어요. 한 번 더 풀어 볼까요?'}</p>
                    <div className={styles.actions}>
                        {isReadyForNext && <Button autoFocus onClick={() => start(next)} fullWidth size="large">{next.label} 풀기</Button>}
                        <Button onClick={() => start(section)} variant={isReadyForNext ? 'secondary' : 'primary'} fullWidth size="large">{section.label} 한 번 더</Button>
                        <Button onClick={() => setRound(null)} variant="secondary" fullWidth size="large">난이도 고르기</Button>
                    </div>
                    <p className={styles.links}>
                        {missed > 0 && <Link to="/review">오답 노트에서 다시 풀기</Link>}
                        {sheetLink(section)}
                    </p>
                </div>
            </section>
        );
    }

    const problem = problems[index];
    return (
        <section className={styles.play}>
            <div className={styles.top}>
                <Button onClick={() => setRound(null)} variant="secondary" size="small">난이도 고르기</Button>
                <strong>{index + 1} / {problems.length}번 문제</strong>
            </div>
            <PlayCard
                key={`${problem.key}/${index}`}
                problem={problem}
                onMiss={() => {
                    recordWrongAnswer();
                    addWrongNote(toWrongNote(problem, unit));
                    setRound((current) => ({ ...current, missed: current.missed + 1 }));
                }}
                onCorrect={(isFirstTry) => {
                    if (isFirstTry) setRound((current) => ({ ...current, solved: current.solved + 1 }));
                    return updateCoins(REWARD, { count: isFirstTry ? 1 : 0 });
                }}
                onNext={() => setRound((current) => ({ ...current, index: current.index + 1 }))}
                nextLabel={index + 1 < problems.length ? '다음 문제 ➔' : '결과 보기 ➔'}
            />
        </section>
    );
};

export default PicturePlay;
