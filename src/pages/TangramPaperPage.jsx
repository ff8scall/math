import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import PrintPage, { Choices, Drawing, Paper, PAPER_HEIGHT, PAPER_WIDTH, Select } from '../components/papers/PrintPage';
import styles from '../components/papers/PrintPage.module.css';
import { tangramPuzzles } from '../data/tangramPuzzles';
import { centre, getCorners } from '../utils/math/tangram';
import info from './InfoPage.module.css';

const KINDS = [['pieces', '칠교 조각'], ['puzzles', '모양 문제 모음'], ['one', '조각을 올려놓는 문제판']];
const COLOURS = ['#f28b82', '#8ab4f8', '#fdd663', '#c58af9', '#ff8bcb', '#81c995', '#fcad70'];
const PER_PAGE = 6;
const SIZES = [6, 8, 10, 12, 16];

// The whole tangram is 4 units wide
const outline = (puzzle) => {
    const places = centre(puzzle.solution, 0, 0);
    const corners = places.map((place, i) => getCorners(i, place));
    const [w, h] = [0, 1].map((k) => 2 * Math.max(...corners.flat().map((p) => Math.abs(p[k]))));
    return { corners, w, h };
};
const points = (corners, unit) => corners.map((p) => p.map((n) => (n * unit).toFixed(2)).join()).join(' ');

const Shape = ({ puzzle, unit, look }) => {
    const { corners, w, h } = outline(puzzle);
    const [width, height] = [w * unit + 2, h * unit + 2];
    const paint = (i) => ({
        colour: { fill: COLOURS[i], stroke: '#333', strokeWidth: 0.4 },
        line: { fill: 'white', stroke: '#333', strokeWidth: 0.4 },
        shadow: { fill: '#9aa0a6', stroke: '#9aa0a6', strokeWidth: 1 },
    }[look]);
    return (
        <Drawing width={width} height={height} label={look === 'shadow' ? `${puzzle.name} 모양 문제` : `${puzzle.name} 모양과 조각의 자리`}>
            <g transform={`translate(${width / 2} ${height / 2})`} strokeLinejoin="round">
                {corners.map((piece, i) => <polygon key={i} points={points(piece, unit)} {...paint(i)} />)}
            </g>
        </Drawing>
    );
};

const pagesOf = (list) => Array.from({ length: Math.ceil(list.length / PER_PAGE) }, (_, i) => list.slice(i * PER_PAGE, (i + 1) * PER_PAGE));
const square = tangramPuzzles.find(({ id }) => id === 'square');
const shapes = tangramPuzzles.filter(({ id }) => id !== 'square');
const fitsAt = (puzzle, unit) => {
    const { w, h } = outline(puzzle);
    return w * unit <= PAPER_WIDTH && h * unit <= PAPER_HEIGHT;
};

const Gallery = ({ title, look }) => pagesOf(shapes).map((list, page) => (
    <Paper key={`${look}${page}`} title={title} note={look === 'shadow' ? '일곱 조각을 모두 써서 만들어 보세요' : '다르게 놓아도 모양이 같으면 정답'} hasRuler={false}>
        <div className={styles.grid} style={{ '--columns': 2 }}>
            {list.map((puzzle) => {
                const { w, h } = outline(puzzle);
                return <div key={puzzle.id} className={styles.cell}><Shape puzzle={puzzle} unit={Math.min(66 / w, 56 / h)} look={look} /><div>{puzzle.name}</div></div>;
            })}
        </div>
    </Paper>
));

const TangramPaperPage = () => {
    const [kind, setKind] = useState('pieces');
    const [size, setSize] = useState(12);
    const [look, setLook] = useState('colour');
    const [puzzleId, setPuzzleId] = useState('house');
    const [showAnswers, setShowAnswers] = useState(true);
    const puzzle = shapes.find(({ id }) => id === puzzleId);
    // Tall shapes only fit the page with a smaller set of pieces
    const sizes = SIZES.filter((n) => kind !== 'one' || fitsAt(puzzle, n * 2.5));
    const realSize = sizes.includes(size) ? size : sizes.at(-1);
    const unit = realSize * 2.5;

    const controls = (
        <>
            <Choices label="도안 고르기" options={KINDS} value={kind} onChange={setKind} />
            {kind === 'pieces' && <Choices label="색" options={[['colour', '색깔 조각'], ['line', '선만 (색칠하기)']]} value={look} onChange={setLook} />}
            {kind === 'one' && <Choices label="모양" options={shapes.map(({ id, name }) => [id, name])} value={puzzleId} onChange={setPuzzleId} />}
            <div className={styles.fields}>
                {kind !== 'puzzles' && <Select label="칠교판 한 변" options={sizes.map((n) => [n, `${n}cm`])} value={realSize} onChange={setSize} />}
                {kind === 'puzzles' && <label><input type="checkbox" checked={showAnswers} onChange={(event) => setShowAnswers(event.target.checked)} /> 정답도 인쇄하기</label>}
            </div>
        </>
    );

    let sheets;
    if (kind === 'pieces') sheets = <Paper title="칠교놀이 도안" note={`한 변 ${realSize}cm`}><Shape puzzle={square} unit={unit} look={look} /></Paper>;
    else if (kind === 'puzzles') sheets = <><Gallery title="칠교놀이 모양 문제" look="shadow" />{showAnswers && <Gallery title="칠교놀이 모양 정답" look="line" />}</>;
    else {
        sheets = (
            <Paper title={`칠교놀이: ${puzzle.name}`} note={`한 변이 ${realSize}cm인 칠교 조각을 올려놓으세요`}>
                <Shape puzzle={puzzle} unit={unit} look="shadow" />
            </Paper>
        );
    }

    return (
        <PrintPage
            lead="칠교 조각을 인쇄해 오리면 바로 놀 수 있습니다. 모양 문제와 정답, 조각을 그대로 올려놓는 문제판도 함께 뽑을 수 있습니다."
            controls={controls}
            sheets={sheets}
        >
            <section className={info.section}>
                <h2>칠교놀이 하는 방법</h2>
                <ol>
                    <li>칠교 조각을 두꺼운 종이에 인쇄하거나, 인쇄한 종이를 상자 종이에 붙인 다음 선을 따라 오립니다.</li>
                    <li>모양 문제를 하나 고릅니다. 일곱 조각을 모두 쓰고, 서로 겹치지 않게 놓아야 합니다.</li>
                    <li>가장 큰 삼각형 두 개의 자리를 먼저 찾으면 쉽습니다. 평행사변형은 뒤집어야 맞을 때가 있습니다.</li>
                </ol>
                <p>문제판을 쓸 때는 조각과 문제판의 "칠교판 한 변"을 같은 길이로 골라야 크기가 맞습니다.</p>
            </section>
            <section className={info.section}>
                <h2>일곱 조각의 이름과 넓이</h2>
                <ul>
                    <li>큰 삼각형 2개, 중간 삼각형 1개, 작은 삼각형 2개, 정사각형 1개, 평행사변형 1개로 모두 7개입니다.</li>
                    <li>작은 삼각형 2개를 붙이면 중간 삼각형, 정사각형, 평행사변형을 모두 만들 수 있습니다. 그래서 세 조각은 넓이가 같습니다.</li>
                    <li>큰 삼각형 하나는 작은 삼각형 4개와 넓이가 같습니다.</li>
                </ul>
            </section>
            <section className={info.section}>
                <h2>이어서 해 보기</h2>
                <div className={info.links}>
                    <Link to="/tools/tangram">온라인 칠교놀이</Link>
                    <Link to="/grade/2/shapes">2학년 여러 가지 도형</Link>
                    <Link to="/grade/4/polygons">4학년 다각형</Link>
                    <Link to="/worksheets/tessellation">테셀레이션 도안</Link>
                    <Link to="/worksheets">학습지 모두 보기</Link>
                </div>
            </section>
        </PrintPage>
    );
};

export default TangramPaperPage;
