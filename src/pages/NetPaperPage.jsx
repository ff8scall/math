import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import PrintPage, { Choices, Drawing, Paper, PAPER_HEIGHT, PAPER_WIDTH, Select } from '../components/papers/PrintPage';
import styles from '../components/papers/PrintPage.module.css';
import { CUBE_NETS, normalise } from '../utils/math/nets';
import { cubePaper, cuboidPaper, diceNumbers } from '../utils/math/netPaper';
import { range } from '../problems/numbers';
import info from './InfoPage.module.css';

const KINDS = [['cube', '정육면체'], ['dice', '주사위'], ['all', '11가지 한눈에'], ['cuboid', '직육면체'], ['prism', '삼각기둥'], ['cylinder', '원기둥']];
const CUT = { stroke: '#222', strokeWidth: 0.4, fill: 'none' };
const FOLD = { stroke: '#555', strokeWidth: 0.3, strokeDasharray: '2 1.5', fill: 'none' };
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const line = ([[a, b], [c, d]]) => `M${a} ${b}L${c} ${d}`;
const path = (points) => `M${points.map((p) => p.join(' ')).join('L')}`;
const cm = (list) => list.map((n) => [n, `${n}cm`]);

const Net = ({ net, numbers, label }) => {
    const [x, y, w, h] = net.box;
    // Long nets stand upright so that they fit the page
    const isTurned = w > h && w > PAPER_WIDTH;
    const [width, height] = isTurned ? [h, w] : [w, h];
    return (
        <Drawing width={width + 1} height={height + 1} label={label}>
            <g transform={isTurned ? `translate(${h + y + 0.5} ${0.5 - x}) rotate(90)` : `translate(${0.5 - x} ${0.5 - y})`}>
                <path d={net.cuts.map(line).join('') + net.tabs.map(path).join('')} {...CUT} />
                <path d={net.folds.map(line).join('')} {...FOLD} />
                {numbers && net.faces.map((face, i) => PIPS[numbers[i]].map(([px, py]) => (
                    <circle key={`${face.id}${px}${py}`} cx={face.x + face.w / 2 + px * face.w * 0.27} cy={face.y + face.h / 2 + py * face.h * 0.27} r={face.w * 0.08} fill={numbers[i] === 1 ? '#c5221f' : '#222'} />
                )))}
            </g>
        </Drawing>
    );
};

const CubeIcon = ({ cells, size = 1 }) => {
    const flat = normalise(cells);
    const [w, h] = [0, 1].map((i) => Math.max(...flat.map((cell) => cell[i])) + 1);
    return (
        <svg viewBox={`-0.1 -0.1 ${w + 0.2} ${h + 0.2}`} style={size > 1 ? { width: `${w * size}mm`, maxWidth: '100%', height: 'auto' } : undefined} aria-hidden="true">
            {flat.map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="1" height="1" fill="white" stroke="#333" strokeWidth="0.06" />)}
        </svg>
    );
};

// Three rectangles in a row with a triangle above and below the middle one
const Prism = ({ side, height }) => {
    const [s, h] = [side * 10, height * 10];
    const t = s * Math.sqrt(3) / 2;
    const tab = 6;
    const slant = (from, to) => {
        const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
        const [dx, dy] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
        const at = (along, out) => [from[0] + dx * along + dy * out, from[1] + dy * along - dx * out];
        return [from, at(tab * 1.3, tab), at(length - tab * 1.3, tab), to];
    };
    const [top, bottom] = [[[s, 0], [s * 1.5, -t], [2 * s, 0]], [[2 * s, h], [s * 1.5, h + t], [s, h]]];
    const tabs = [slant([0, h], [0, 0]), ...[top, bottom].flatMap(([a, b, c]) => [slant(a, b), slant(b, c)])];
    const width = 3 * s + tab;
    const full = h + 2 * t + 2 * tab;
    return (
        <Drawing width={width + 1} height={full} label={`삼각기둥 전개도, 밑면의 한 변 ${side}cm, 높이 ${height}cm`}>
            <g transform={`translate(${tab + 0.5} ${t + tab})`}>
                <path d={`M0 0H${s}M${2 * s} 0H${3 * s}V${h}H${2 * s}M${s} ${h}H0${tabs.map(path).join('')}`} {...CUT} />
                <path d={`M${s} 0V${h}M${2 * s} 0V${h}M${s} 0H${2 * s}M${s} ${h}H${2 * s}M0 0V${h}${path(top)}${path(bottom)}`} {...FOLD} />
            </g>
        </Drawing>
    );
};

const Cylinder = ({ radius, height }) => {
    const [r, h] = [radius * 10, height * 10];
    const round = 2 * Math.PI * r;
    return (
        <Drawing width={round + 9} height={h + 4 * r + 1} label={`원기둥 전개도, 밑면의 반지름 ${radius}cm, 높이 ${height}cm`}>
            <g transform={`translate(0.5 ${2 * r + 0.5})`}>
                <path d={`M0 0H${round}M${round} ${h}H0V0M${round} 0l7 5V${h - 5}l-7 5`} {...CUT} />
                <path d={`M${round} 0V${h}`} {...FOLD} />
                {[-r, h + r].map((y) => <circle key={y} cx={round / 2} cy={y} r={r} {...CUT} />)}
            </g>
        </Drawing>
    );
};

const Overview = () => (
    <div className={styles.grid} style={{ '--columns': 3 }}>
        {CUBE_NETS.map(({ cells, group }, i) => <div key={i} className={styles.cell}><CubeIcon cells={cells} size={10} /><div>{i + 1}번 ({group})</div></div>)}
    </div>
);

const fits = ({ box: [, , w, h] }) => Math.min(w, h) <= PAPER_WIDTH && Math.max(w, h) <= PAPER_HEIGHT;

const NetPaperPage = () => {
    const [kind, setKind] = useState('cube');
    const [index, setIndex] = useState(3);
    const [size, setSize] = useState(4);
    const [box, setBox] = useState({ w: 5, d: 3, h: 2 });
    const [prism, setPrism] = useState({ side: 4, height: 7 });
    const [round, setRound] = useState({ radius: 2, height: 6 });

    const isCube = kind === 'cube' || kind === 'dice';
    const net = isCube ? cubePaper(index, size * 10) : kind === 'cuboid' ? cuboidPaper(box.w, box.d, box.h) : null;
    const [title, note] = {
        cube: [`정육면체 전개도 ${index + 1}번`, `한 모서리 ${size}cm`],
        dice: ['주사위 전개도', `한 모서리 ${size}cm`],
        all: ['정육면체 전개도 11가지', '한 칸 1cm'],
        cuboid: ['직육면체 전개도', `가로 ${box.w}cm, 세로 ${box.d}cm, 높이 ${box.h}cm`],
        prism: ['삼각기둥 전개도', `밑면의 한 변 ${prism.side}cm, 높이 ${prism.height}cm`],
        cylinder: ['원기둥 전개도', `밑면의 반지름 ${round.radius}cm, 높이 ${round.height}cm`],
    }[kind];

    const controls = (
        <>
            <Choices label="도형 고르기" options={KINDS} value={kind} onChange={setKind} />
            {isCube && (
                <div className={styles.icons} role="group" aria-label="전개도 모양">
                    {CUBE_NETS.map(({ cells, group }, i) => <button key={i} type="button" aria-pressed={i === index} aria-label={`${i + 1}번 전개도, ${group} 모양`} onClick={() => setIndex(i)}><CubeIcon cells={cells} />{i + 1}번</button>)}
                </div>
            )}
            <div className={styles.fields}>
                {isCube && <Select label="한 모서리" options={cm([2, 3, 4, 5])} value={size} onChange={setSize} />}
                {kind === 'cuboid' && [['w', '가로'], ['d', '세로'], ['h', '높이']].map(([key, name]) => (
                    <Select key={key} label={name} options={cm(range(8, 1))} value={box[key]} onChange={(value) => setBox({ ...box, [key]: value })} />
                ))}
                {kind === 'prism' && (
                    <>
                        <Select label="밑면의 한 변" options={cm([2, 3, 4, 5])} value={prism.side} onChange={(side) => setPrism({ ...prism, side })} />
                        <Select label="높이" options={cm(range(8, 3))} value={prism.height} onChange={(height) => setPrism({ ...prism, height })} />
                    </>
                )}
                {kind === 'cylinder' && (
                    <>
                        <Select label="밑면의 반지름" options={cm([1, 1.5, 2, 2.5])} value={round.radius} onChange={(radius) => setRound({ ...round, radius })} />
                        <Select label="높이" options={cm(range(8, 3))} value={round.height} onChange={(height) => setRound({ ...round, height })} />
                    </>
                )}
            </div>
            {net && !fits(net) && <p role="alert">이 크기는 A4 한 장에 들어가지 않아요. 길이를 줄여 주세요.</p>}
        </>
    );

    return (
        <PrintPage
            lead="도형과 크기를 고르고 인쇄하세요. 실제 길이로 나오고 풀칠하는 면까지 그려져 있어, 오려서 접으면 바로 도형이 됩니다."
            controls={controls}
            sheets={(
                <Paper title={title} note={note}>
                    {net && (fits(net) ? <Net net={net} label={`${title}, ${note}`} numbers={kind === 'dice' ? diceNumbers(net.partner) : null} /> : <p>길이를 줄이면 전개도가 나와요.</p>)}
                    {kind === 'all' && <Overview />}
                    {kind === 'prism' && <Prism {...prism} />}
                    {kind === 'cylinder' && <Cylinder {...round} />}
                </Paper>
            )}
        >
            <section className={info.section}>
                <h2>전개도로 도형 만드는 방법</h2>
                <ol>
                    <li>인쇄 창에서 용지를 A4로, 배율을 100%(실제 크기)로 둡니다. 두꺼운 종이를 쓰면 더 튼튼합니다.</li>
                    <li>실선을 따라 오립니다. 가장자리에 붙은 사다리꼴은 풀칠하는 면이니 잘라 내지 않습니다.</li>
                    <li>점선을 자에 대고 모두 접은 다음, 풀칠하는 면에 풀을 발라 붙입니다. 원기둥의 두 원은 테이프로 붙이면 쉽습니다.</li>
                </ol>
            </section>
            <section className={info.section}>
                <h2>정육면체 전개도는 왜 11가지일까요?</h2>
                <p>정사각형 6개를 변끼리 이어 붙인 모양 가운데 접어서 정육면체가 되는 것은 11가지뿐입니다. 돌리거나 뒤집어서 같아지는 것은 하나로 셉니다. 줄마다 놓인 칸의 수로 나누어 세면 빠뜨리지 않습니다.</p>
                <ul>
                    <li><strong>1-4-1 모양 6가지</strong>: 네 칸이 한 줄로 있고 위와 아래에 한 칸씩 붙습니다.</li>
                    <li><strong>2-3-1 모양 3가지</strong>: 가운데 줄이 세 칸입니다.</li>
                    <li><strong>2-2-2 모양 1가지</strong>: 두 칸씩 계단처럼 이어집니다.</li>
                    <li><strong>3-3 모양 1가지</strong>: 세 칸씩 두 줄이 엇갈려 이어집니다.</li>
                </ul>
            </section>
            <section className={info.section}>
                <h2>전개도를 그릴 때 확인할 것</h2>
                <ul>
                    <li>직육면체는 마주 보는 면끼리 모양과 크기가 같으므로 같은 직사각형이 두 개씩 세 쌍 있어야 합니다.</li>
                    <li>접었을 때 만나는 변은 길이가 같아야 합니다.</li>
                    <li>주사위는 마주 보는 두 면의 눈의 수를 더하면 7입니다.</li>
                    <li>원기둥 전개도에서 직사각형의 가로는 밑면의 둘레와 같습니다. 반지름이 2cm이면 2 × 2 × 3.14 = 12.56cm입니다.</li>
                </ul>
                <div className={info.links}>
                    <Link to="/tools/nets">화면에서 접어 보는 3D 전개도</Link>
                    <Link to="/grade/5/cuboid">5학년 직육면체</Link>
                    <Link to="/grade/6/geometry">6학년 각기둥과 각뿔</Link>
                    <Link to="/worksheets/graph-paper">모눈종이 출력</Link>
                    <Link to="/worksheets">학습지 모두 보기</Link>
                </div>
            </section>
        </PrintPage>
    );
};

export default NetPaperPage;
