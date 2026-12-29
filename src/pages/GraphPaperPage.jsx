import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/common/Button';
import PageHeader from '../components/common/PageHeader';
import sheet from '../components/math/WorksheetGenerator.module.css';
import info from './InfoPage.module.css';
import styles from './GraphPaperPage.module.css';

// Inside the 20 mm print margin of A4
const WIDTH = 170;
const HEIGHT = 240;
const PAPERS = [
    { id: 'grid-10', label: '모눈종이 1cm', size: 10 },
    { id: 'grid-5', label: '모눈종이 5mm', size: 5, bold: 2 },
    { id: 'grid-1', label: '모눈종이 1mm', size: 1, bold: 10, middle: 5 },
    { id: 'dots-10', label: '점종이 1cm', size: 10, isDots: true },
    { id: 'dots-5', label: '점종이 5mm', size: 5, isDots: true },
];
const SHADES = [['light', '연하게'], ['dark', '진하게']];
const range = (n) => Array.from({ length: n }, (_, i) => i);

const Paper = ({ paper: { size, bold, middle, isDots }, isDark }) => {
    const [columns, rows] = [Math.floor(WIDTH / size), Math.floor(HEIGHT / size)];
    const [width, height] = [columns * size, rows * size];
    const color = isDark ? '#444' : '#999';
    const weight = (i) => {
        if (bold && i % bold === 0) return size === 1 ? 0.3 : 0.25;
        if (middle && i % middle === 0) return 0.2;
        return size === 1 ? 0.1 : 0.2;
    };
    // One path per line weight keeps the 1 mm paper light
    const paths = {};
    const add = (i, d) => { paths[weight(i)] = `${paths[weight(i)] ?? ''}${d}`; };
    if (!isDots) {
        range(columns + 1).forEach((i) => add(i, `M${i * size} 0V${height}`));
        range(rows + 1).forEach((i) => add(i, `M0 ${i * size}H${width}`));
    }
    return (
        <svg className={styles.paper} viewBox={`0 0 ${width} ${height}`} style={{ '--w': `${width}mm` }} role="img" aria-label="인쇄할 모눈">
            {isDots
                ? <path d={range(rows + 1).flatMap((y) => range(columns + 1).map((x) => `M${x * size} ${y * size}h0`)).join('')} stroke={isDark ? '#222' : '#777'} strokeWidth={size === 10 ? 1 : 0.8} strokeLinecap="round" />
                : Object.entries(paths).map(([strokeWidth, d]) => <path key={strokeWidth} d={d} fill="none" stroke={color} strokeWidth={strokeWidth} />)}
        </svg>
    );
};

const GraphPaperPage = () => {
    const [paperId, setPaperId] = useState(PAPERS[0].id);
    const [shade, setShade] = useState('light');
    const [copies, setCopies] = useState(1);
    const paper = PAPERS.find(({ id }) => id === paperId);

    return (
        <div className={sheet.container}>
            <PageHeader />
            <div className={sheet.controls}>
                <p className={info.lead}>칸의 크기를 고르고 인쇄하세요. A4 한 장에 맞춰 나오고, PDF로도 저장할 수 있습니다.</p>
                <div className={styles.choices} role="group" aria-label="종이 종류">
                    {PAPERS.map(({ id, label }) => <button key={id} type="button" aria-pressed={id === paperId} onClick={() => setPaperId(id)}>{label}</button>)}
                </div>
                <div className={styles.choices} role="group" aria-label="선의 진하기">
                    {SHADES.map(([id, label]) => <button key={id} type="button" aria-pressed={id === shade} onClick={() => setShade(id)}>{label}</button>)}
                </div>
                <div className={sheet.configRow}>
                    <label>장수:
                        <select value={copies} onChange={(event) => setCopies(Number(event.target.value))}>
                            {[1, 2, 5, 10].map((n) => <option key={n} value={n}>{n}장</option>)}
                        </select>
                    </label>
                </div>
                <div className={sheet.btnRow}><Button onClick={() => window.print()}>인쇄 / PDF 저장</Button></div>
            </div>

            <div className={sheet.printArea}>
                {range(copies).map((i) => (
                    <div key={i} className={`${sheet.sheetPage} ${styles.page}`}>
                        <Paper paper={paper} isDark={shade === 'dark'} />
                        <div className={styles.ruler}>
                            <svg viewBox="-0.5 -2 101 4" aria-hidden="true"><path d="M0 -1.5V1.5M0 0H100M100 -1.5V1.5" stroke="#444" strokeWidth="0.3" fill="none" /></svg>
                            <span>이 선이 10cm이면 크기가 맞아요</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className={styles.guide}>
                <section className={info.section}>
                    <h2>크기에 맞게 인쇄하는 방법</h2>
                    <ol>
                        <li>인쇄 창에서 용지를 A4로, 배율을 100%(실제 크기)로 둡니다. "용지에 맞춤"을 고르면 칸이 조금 작아집니다.</li>
                        <li>인쇄한 뒤 종이 아래쪽의 선을 자로 재서 10cm인지 확인합니다.</li>
                        <li>선이 흐리게 나오면 "진하게"를 고릅니다. 1mm 모눈은 프린터에 따라 가는 선이 흐릴 수 있습니다.</li>
                    </ol>
                </section>
                <section className={info.section}>
                    <h2>어떤 종이를 고를까요?</h2>
                    <ul>
                        <li><strong>1cm 모눈</strong>: 도형의 이동, 막대그래프, 넓이와 둘레를 처음 배울 때 알맞습니다. 한 칸의 넓이가 1cm²입니다.</li>
                        <li><strong>5mm 모눈</strong>: 꺾은선그래프나 큰 도형을 그릴 때, 세로셈의 자리를 맞출 때 씁니다.</li>
                        <li><strong>1mm 모눈</strong>: 길이를 자세히 재거나 소수를 나타낼 때 씁니다. 5mm와 1cm마다 선이 더 굵습니다.</li>
                        <li><strong>점종이</strong>: 점을 이어 삼각형, 사각형, 다각형을 그릴 때 씁니다.</li>
                    </ul>
                    <div className={info.links}>
                        <Link to="/grade/4/geometry-move">평면도형의 이동</Link>
                        <Link to="/grade/4/bar-graph">막대그래프</Link>
                        <Link to="/grade/4/line-graph">꺾은선그래프</Link>
                        <Link to="/tools/geoboard">온라인 점판</Link>
                        <Link to="/worksheets">학습지 모두 보기</Link>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default GraphPaperPage;
