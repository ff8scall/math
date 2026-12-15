import React, { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { CUBE_NETS, decodeNet, encodeNet, foldNet, layOut, makeCuboidNet, makeNetQuestion, normalise, pairColours } from '../../utils/math/nets';
import { updateCoins } from '../../utils/storage/storageManager';
import ToolFrame from './ToolFrame';
import styles from './Tools.module.css';

const COLUMNS = 6;
const ROWS = 5;
const MODES = [['cube', '정육면체 11가지'], ['draw', '직접 그리기'], ['quiz', '맞히기'], ['cuboid', '직육면체']];
const COLOURS = ['#ffd54f', '#81d4fa', '#a5d6a7', '#ffab91', '#ce93d8', '#e0e0e0'];
const PLAIN = 0;
const OVERLAP = COLOURS.push('#ff5252') - 1;
const NAMES = ['가', '나', '다', '라', '마', '바'];

// Where a face hangs on its parent and which way it turns: away from the viewer, so the
// names stay readable on the outside of the closed box
const HINGES = {
    right: { left: '100%', top: 0, transformOrigin: 'left center', turn: (a) => `rotateY(${a}deg)` },
    left: { right: '100%', top: 0, transformOrigin: 'right center', turn: (a) => `rotateY(${-a}deg)` },
    down: { top: '100%', left: 0, transformOrigin: 'center top', turn: (a) => `rotateX(${-a}deg)` },
    up: { bottom: '100%', left: 0, transformOrigin: 'center bottom', turn: (a) => `rotateX(${a}deg)` },
};

const size = (n) => `calc(var(--u) * ${n})`;

const Face = ({ face, angle, colours, showNames }) => {
    const { w = 1, h = 1, side } = face;
    const { turn, ...position } = HINGES[side] ?? { left: 0, top: 0 };
    return (
        <div className={styles.face} style={{ ...position, width: size(w), height: size(h), transform: turn?.(angle) }}>
            <div className={styles.faceFill} style={{ background: COLOURS[colours[face.id]] }}>{showNames && NAMES[face.id]}</div>
            {face.children.map((child) => <Face key={child.id} face={child} angle={angle} colours={colours} showNames={showNames} />)}
        </div>
    );
};

// The net lies flat at fold 0 and is a closed box at fold 100
const Scene = ({ root, colours, thickness = 1, fold, isSmooth, showNames }) => {
    const [view, setView] = useState({ x: 0, z: 0 });
    const drag = useRef(null);
    const { faces, width, height } = layOut(root);
    const base = faces.find((face) => face.id === root.id);
    const part = fold / 100;
    const zoom = 1 + 0.6 * part; // a closed box is much smaller than its net
    // The middle of the net while flat, the middle of the box when closed
    const shiftX = (width / 2 - base.x - base.w / 2) * (1 - part);
    const shiftY = (height / 2 - base.y - base.h / 2) * (1 - part);

    return (
        <div
            className={styles.scene}
            role="img"
            aria-label={fold === 0 ? '펼친 전개도' : fold === 100 ? '다 접은 모양' : '접는 중인 전개도'}
            onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                drag.current = { x: event.clientX, y: event.clientY, view };
            }}
            onPointerMove={(event) => {
                if (!drag.current) return;
                const { x, y, view: from } = drag.current;
                setView({ x: from.x - (event.clientY - y) * 0.5, z: from.z - (event.clientX - x) * 0.5 });
            }}
            onPointerUp={() => { drag.current = null; }}
            onPointerCancel={() => { drag.current = null; }}
        >
            <div
                className={`${styles.turntable} ${isSmooth ? styles.smooth : ''}`}
                style={{
                    '--u': `min(100cqw / ${Math.max(width, 4) + 1}, 100cqh / ${Math.max(height, 3) + 1})`,
                    width: size(base.w),
                    height: size(base.h),
                    transform: `scale3d(${zoom}, ${zoom}, ${zoom}) rotateX(${55 * part + view.x}deg) rotateZ(${35 * part + view.z}deg) translate3d(${size(-shiftX)}, ${size(-shiftY)}, ${size(thickness * part / 2)})`,
                }}
            >
                <Face face={root} angle={90 * part} colours={colours} showNames={showNames} />
            </div>
        </div>
    );
};

const NetIcon = ({ cells }) => (
    <svg viewBox="-0.2 -0.2 5.4 3.4" aria-hidden="true">
        {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#ffd54f" stroke="#37474f" strokeWidth="0.08" />)}
    </svg>
);

const judge = (cells) => {
    if (cells.length < 6) return `정육면체는 면이 6개예요. ${6 - cells.length}칸을 더 칠해 보세요.`;
    const net = foldNet(cells);
    if (!net.isConnected) return '떨어진 칸이 있어요. 변끼리 이어 주세요.';
    return net.isCube ? '접으면 정육면체가 돼요! 맞는 전개도예요.' : '접으면 빨간 면끼리 겹쳐서 정육면체가 안 돼요.';
};

const Folder = ({ shared }) => {
    const sharedBox = shared.match(/^box([1-4])([1-4])([1-4])$/)?.slice(1).map(Number);
    const start = shared && !sharedBox ? decodeNet(shared, COLUMNS, ROWS) : null;
    const [mode, setMode] = useState(sharedBox ? 'cuboid' : start ? 'draw' : 'cube');
    const [netIndex, setNetIndex] = useState(3);
    const [drawn, setDrawn] = useState(start ?? CUBE_NETS[3].cells);
    const [question, setQuestion] = useState(null);
    const [answer, setAnswer] = useState(null);
    const [score, setScore] = useState({ right: 0, total: 0 });
    const [box, setBox] = useState(sharedBox ? { w: sharedBox[0], d: sharedBox[1], h: sharedBox[2] } : { w: 3, d: 2, h: 1 });
    const [fold, setFold] = useState(0);
    const [isSmooth, setIsSmooth] = useState(false);
    const [showPairs, setShowPairs] = useState(true);
    const [showNames, setShowNames] = useState(true);

    const cells = { cube: CUBE_NETS[netIndex].cells, draw: drawn, quiz: question?.cells }[mode];
    const net = cells?.length ? foldNet(cells) : null;
    const canFold = mode === 'cuboid' || Boolean(net?.isConnected);

    const foldTo = (value) => {
        setIsSmooth(true);
        setFold(value);
    };

    const open = (nextMode) => {
        setMode(nextMode);
        setIsSmooth(false);
        setFold(0);
        if (nextMode === 'quiz') {
            setQuestion(makeNetQuestion());
            setAnswer(null);
        }
    };

    const toggleCell = (x, y) => {
        const isOn = drawn.some((cell) => cell[0] === x && cell[1] === y);
        if (!isOn && drawn.length >= 6) return;
        setDrawn(isOn ? drawn.filter((cell) => cell[0] !== x || cell[1] !== y) : [...drawn, [x, y]]);
        setIsSmooth(false);
        setFold(0);
    };

    const reply = (value) => {
        const isRight = value === question.isCube;
        setAnswer(value);
        setScore({ right: score.right + isRight, total: score.total + 1 });
        foldTo(100);
        if (isRight) {
            confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 }, zIndex: 3000 });
            updateCoins(10);
        }
    };

    const isHidden = mode === 'quiz' && answer === null; // the colours would give the answer away
    let scene = null;
    if (mode === 'cuboid') {
        const cuboid = makeCuboidNet(box.w, box.d, box.h);
        scene = { ...cuboid, colours: showPairs ? cuboid.colours : cuboid.colours.map(() => PLAIN) };
    } else if (net) {
        const colours = showPairs && !isHidden ? pairColours(net) : cells.map(() => PLAIN);
        scene = { root: net.root, colours: colours.map((colour, i) => (net.overlaps[i] && !isHidden ? OVERLAP : colour)) };
    }

    const surface = 2 * (box.w * box.d + box.w * box.h + box.d * box.h);

    return (
        <ToolFrame
            lead="전개도를 접어 정육면체와 직육면체를 만들어 보세요. 직접 그린 전개도가 정말 접히는지도 바로 확인할 수 있어요."
            shareLabel="이 전개도 링크 복사"
            getShareCode={() => (mode === 'cuboid' ? `box${box.w}${box.d}${box.h}` : encodeNet(normalise(cells?.length ? cells : CUBE_NETS[netIndex].cells)))}
        >
            <div className={styles.tabs}>
                {MODES.map(([id, label]) => <button key={id} type="button" aria-pressed={mode === id} onClick={() => open(id)}>{label}</button>)}
            </div>
            <div className={styles.layout}>
                <div className={styles.side}>
                    {scene && canFold
                        ? <Scene key={`${mode}-${netIndex}`} {...scene} fold={fold} isSmooth={isSmooth} showNames={showNames} />
                        : <div className={styles.scene}><p className={styles.hint}>칸을 변끼리 이어서 칠하면 접을 수 있어요.</p></div>}
                    <label className={styles.slider}>
                        접기
                        <input type="range" min="0" max="100" value={fold} disabled={!canFold || isHidden} onChange={(e) => { setIsSmooth(false); setFold(Number(e.target.value)); }} />
                        {fold}%
                    </label>
                    <div className={styles.buttons}>
                        <button type="button" disabled={!canFold || isHidden} onClick={() => foldTo(fold < 100 ? 100 : 0)}>{fold < 100 ? '접기' : '펼치기'}</button>
                    </div>
                    <p className={styles.hint}>그림을 끌면 여러 방향에서 볼 수 있어요.</p>
                </div>

                <div className={styles.side}>
                    {mode === 'cube' && (
                        <div>
                            <h2>정육면체의 전개도 11가지</h2>
                            <div className={styles.puzzles}>
                                {CUBE_NETS.map((item, i) => (
                                    <button key={encodeNet(item.cells)} type="button" aria-pressed={i === netIndex} aria-label={`${i + 1}번 전개도, ${item.group} 모양`} onClick={() => { setNetIndex(i); setIsSmooth(false); setFold(0); }}>
                                        <NetIcon cells={item.cells} />
                                        {item.group}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {mode === 'draw' && (
                        <div>
                            <h2>칸을 눌러 전개도 그리기</h2>
                            <div className={styles.cells}>
                                {Array.from({ length: ROWS * COLUMNS }, (_, i) => [i % COLUMNS, Math.floor(i / COLUMNS)]).map(([x, y]) => (
                                    <button
                                        key={`${x}-${y}`}
                                        type="button"
                                        aria-label={`${y + 1}줄 ${x + 1}칸`}
                                        aria-pressed={drawn.some((cell) => cell[0] === x && cell[1] === y)}
                                        onClick={() => toggleCell(x, y)}
                                    />
                                ))}
                            </div>
                            <p className={`${styles.message} ${net?.isCube ? styles.good : ''}`} role="status" style={{ margin: '12px 0' }}>{judge(drawn)}</p>
                            <button type="button" onClick={() => { setDrawn([]); setFold(0); }}>모두 지우기</button>
                        </div>
                    )}

                    {mode === 'quiz' && question && (
                        <div>
                            <h2>접으면 정육면체가 될까요?</h2>
                            <div className={styles.buttons}>
                                <button type="button" disabled={answer !== null} onClick={() => reply(true)}>돼요</button>
                                <button type="button" disabled={answer !== null} onClick={() => reply(false)}>안 돼요</button>
                                {answer !== null && <button type="button" onClick={() => open('quiz')}>다음 문제</button>}
                            </div>
                            <div role="status">
                                {answer !== null && (
                                    <p className={`${styles.message} ${answer === question.isCube ? styles.good : ''}`} style={{ marginTop: 12 }}>
                                        {answer === question.isCube ? '맞았어요! ' : '아쉬워요. '}
                                        {question.isCube ? '여섯 면이 겹치지 않고 정육면체가 돼요.' : '접으면 빨간 면끼리 겹쳐서 정육면체가 안 돼요.'}
                                    </p>
                                )}
                            </div>
                            <p className={styles.hint} style={{ marginTop: 12 }}>지금까지 {score.total}문제 중 {score.right}문제를 맞혔어요.</p>
                        </div>
                    )}

                    {mode === 'cuboid' && (
                        <div>
                            <h2>모서리 길이 정하기</h2>
                            {[['w', '가로'], ['d', '세로'], ['h', '높이']].map(([key, label]) => (
                                <label key={key} className={styles.slider}>
                                    {label}
                                    <input type="range" min="1" max="4" value={box[key]} onChange={(e) => { setIsSmooth(false); setBox({ ...box, [key]: Number(e.target.value) }); }} />
                                    {box[key]}cm
                                </label>
                            ))}
                            <dl className={styles.facts} style={{ marginTop: 10 }}>
                                <dt>겉넓이</dt><dd>({box.w}×{box.d} + {box.w}×{box.h} + {box.d}×{box.h}) × 2 = {surface}cm²</dd>
                                <dt>부피</dt><dd>{box.w} × {box.d} × {box.h} = {box.w * box.d * box.h}cm³</dd>
                            </dl>
                        </div>
                    )}

                    <div>
                        <label className={styles.check}><input type="checkbox" checked={showPairs} onChange={(e) => setShowPairs(e.target.checked)} /> 마주 보는 면을 같은 색으로</label>
                        <label className={styles.check}><input type="checkbox" checked={showNames} onChange={(e) => setShowNames(e.target.checked)} /> 면 이름 보기</label>
                    </div>
                </div>
            </div>
        </ToolFrame>
    );
};

const NetFolder = () => {
    const code = useLocation().hash.slice(1);
    return <Folder key={code} shared={code} />;
};

export default NetFolder;
