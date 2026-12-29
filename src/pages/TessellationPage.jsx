import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import PrintPage, { Choices, Drawing, Paper, PAPER_HEIGHT, PAPER_WIDTH, Select } from '../components/papers/PrintPage';
import styles from '../components/papers/PrintPage.module.css';
import { EDGES, makePattern, makeTile, PATTERNS } from '../utils/math/tessellation';
import info from './InfoPage.module.css';

const KINDS = [['make', '내가 만드는 조각'], ...Object.entries(PATTERNS).map(([id, [name]]) => [id, name])];
const TONES = ['#aecbfa', '#fff1b8', '#f8bbd0'];
const edgeOptions = Object.entries(EDGES).map(([id, [name]]) => [id, name]);
const toPoints = (points, unit) => points.map((p) => p.map((n) => (n * unit).toFixed(2)).join()).join(' ');

const Pattern = ({ tiles, unit, isColoured, label }) => (
    <Drawing width={PAPER_WIDTH} height={PAPER_HEIGHT} label={label}>
        <clipPath id="tessellation"><rect width={PAPER_WIDTH} height={PAPER_HEIGHT} /></clipPath>
        <g clipPath="url(#tessellation)" stroke="#333" strokeWidth="0.4" strokeLinejoin="round">
            {tiles.map(({ points, tone }, i) => <polygon key={i} points={toPoints(points, unit)} fill={isColoured ? TONES[tone] : 'white'} />)}
        </g>
        <rect width={PAPER_WIDTH} height={PAPER_HEIGHT} fill="none" stroke="#333" strokeWidth="0.6" />
    </Drawing>
);

// Tiles to cut out: with room for the parts that stick out
const Pieces = ({ top, side, unit }) => {
    const step = unit * 1.45;
    const [columns, rows] = [Math.floor(PAPER_WIDTH / step), Math.floor(PAPER_HEIGHT / step)];
    return (
        <Drawing width={columns * step} height={rows * step} label="오려서 쓰는 조각">
            {Array.from({ length: columns * rows }, (_, i) => (
                <polygon
                    key={i}
                    transform={`translate(${(i % columns) * step + unit * 0.08} ${Math.floor(i / columns) * step + unit * 0.36})`}
                    points={toPoints(makeTile(top, side, 0, 0), unit)}
                    fill="white"
                    stroke="#333"
                    strokeWidth="0.4"
                />
            ))}
        </Drawing>
    );
};

const TessellationPage = () => {
    const [kind, setKind] = useState('make');
    const [top, setTop] = useState('puzzle');
    const [side, setSide] = useState('wave');
    const [size, setSize] = useState(3);
    const [isColoured, setIsColoured] = useState(false);
    const isMine = kind === 'make';
    const unit = size * 10;
    const name = isMine ? '내가 만든 조각' : PATTERNS[kind][0];
    const [w, h] = [PAPER_WIDTH / unit, PAPER_HEIGHT / unit];
    const tiles = isMine ? makePattern(w, h, top, side) : PATTERNS[kind][1](w, h);

    const controls = (
        <>
            <Choices label="무늬 고르기" options={KINDS} value={kind} onChange={setKind} />
            {isMine && (
                <>
                    <p><strong>위아래 변</strong></p>
                    <Choices label="위아래 변" options={edgeOptions} value={top} onChange={setTop} />
                    <p><strong>왼쪽 오른쪽 변</strong></p>
                    <Choices label="왼쪽 오른쪽 변" options={edgeOptions} value={side} onChange={setSide} />
                </>
            )}
            <div className={styles.fields}>
                <Select label="한 변" options={[2, 3, 4].map((n) => [n, `${n}cm`])} value={size} onChange={setSize} />
                <label><input type="checkbox" checked={isColoured} onChange={(event) => setIsColoured(event.target.checked)} /> 색을 칠해서 인쇄하기</label>
            </div>
        </>
    );

    return (
        <PrintPage
            lead="무늬를 골라 색칠 도안으로 인쇄하세요. 변의 모양을 바꾸면 나만의 테셀레이션 조각도 만들 수 있습니다."
            controls={controls}
            sheets={(
                <>
                    <Paper title="테셀레이션 도안" note={name} hasRuler={false}><Pattern tiles={tiles} unit={unit} isColoured={isColoured} label={`${name} 테셀레이션 무늬`} /></Paper>
                    {isMine && <Paper title="테셀레이션 조각" note="오려서 빈틈없이 맞춰 보세요"><Pieces top={top} side={side} unit={unit} /></Paper>}
                </>
            )}
        >
            <section className={info.section}>
                <h2>테셀레이션이란?</h2>
                <p>같은 모양의 조각을 서로 겹치지 않고 빈틈도 없이 늘어놓아 평면을 덮는 것을 테셀레이션이라고 합니다. 우리말로는 쪽매맞춤이라고도 합니다. 욕실의 타일, 보도블록, 벌집에서 볼 수 있습니다.</p>
            </section>
            <section className={info.section}>
                <h2>한 가지 정다각형으로 덮을 수 있는 것은 세 가지</h2>
                <p>한 점에 모인 각을 모두 더해 360°가 되어야 빈틈이 생기지 않습니다.</p>
                <ul>
                    <li><strong>정삼각형</strong>: 한 각이 60°라서 6개가 모이면 360°입니다.</li>
                    <li><strong>정사각형</strong>: 한 각이 90°라서 4개가 모이면 360°입니다.</li>
                    <li><strong>정육각형</strong>: 한 각이 120°라서 3개가 모이면 360°입니다.</li>
                    <li><strong>정오각형은 안 됩니다</strong>: 한 각이 108°라서 3개를 모으면 324°로 틈이 남고, 4개를 모으면 432°로 겹칩니다.</li>
                </ul>
                <p>정팔각형은 혼자서는 안 되지만, 정팔각형 2개와 정사각형 1개를 모으면 135° + 135° + 90° = 360°가 되어 덮을 수 있습니다.</p>
            </section>
            <section className={info.section}>
                <h2>나만의 조각을 만드는 방법</h2>
                <ol>
                    <li>정사각형 종이의 위쪽 변에서 원하는 모양을 오려 냅니다.</li>
                    <li>오려 낸 조각을 그대로 밀어 아래쪽 변에 붙입니다. 돌리거나 뒤집지 않습니다.</li>
                    <li>왼쪽 변에서 오린 조각도 똑같이 밀어 오른쪽 변에 붙입니다.</li>
                    <li>완성한 조각을 본으로 삼아 옆과 아래로 밀면서 그리면 빈틈없이 이어집니다. 눈이나 무늬를 그려 넣으면 동물처럼 꾸밀 수 있습니다.</li>
                </ol>
                <p>한쪽에서 뺀 만큼 맞은편에 더하기 때문에 조각의 넓이는 처음 정사각형과 같습니다.</p>
                <div className={info.links}>
                    <Link to="/grade/4/polygons">4학년 다각형</Link>
                    <Link to="/grade/4/geometry-move">4학년 평면도형의 이동</Link>
                    <Link to="/worksheets/tangram">칠교놀이 도안</Link>
                    <Link to="/worksheets/graph-paper">모눈종이와 점종이</Link>
                    <Link to="/worksheets">학습지 모두 보기</Link>
                </div>
            </section>
        </PrintPage>
    );
};

export default TessellationPage;
