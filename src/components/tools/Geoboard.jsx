import React, { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { CHALLENGES, decodeBoard, describePolygon, encodeBoard } from '../../utils/math/geoboard';
import { rand } from '../../utils/math/problemUtils';
import { updateCoins } from '../../utils/storage/storageManager';
import ToolFrame from './ToolFrame';
import { useTouchDrag } from './useTouchDrag';
import styles from './Tools.module.css';

const SIZES = [5, 7, 11];
const COLOURS = [['빨강', '#e53935'], ['파랑', '#1e88e5'], ['초록', '#2e9e4f'], ['보라', '#8e24aa']];
const MAX_POINTS = 16;

const starter = (size, index = 0) => {
    const at = index % Math.max(1, size - 3);
    return [[at + 1, 1], [at + 1, 3], [at + 3, 3]].map(([x, y]) => [Math.min(x, size - 1), y]);
};

const toPoints = (points) => points.map((point) => point.join(',')).join(' ');
const isSame = (a, b) => a[0] === b[0] && a[1] === b[1];

const Board = ({ shared }) => {
    const start = decodeBoard(shared, SIZES);
    const [size, setSize] = useState(start?.size ?? 7);
    const [bands, setBands] = useState(start?.bands.slice(0, COLOURS.length) ?? [starter(7)]);
    const [active, setActive] = useState(0);
    const [corner, setCorner] = useState(null); // chosen corner of the active band
    const [showGrid, setShowGrid] = useState(true);
    const [showFacts, setShowFacts] = useState(true);
    const [challenge, setChallenge] = useState(null);
    const [isDone, setIsDone] = useState(false);
    const svg = useRef(null);
    const drag = useRef(null);
    useTouchDrag(svg);

    const points = bands[active] ?? null;
    const shape = points && describePolygon(points);

    const toDot = (event) => {
        const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.current.getScreenCTM().inverse());
        return [point.x, point.y].map((v) => Math.max(0, Math.min(size - 1, Math.round(v))));
    };

    const checkChallenge = (next) => {
        if (!challenge || isDone) return;
        const made = describePolygon(next);
        if (!made || !challenge.check(made)) return;
        setIsDone(true);
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 }, zIndex: 3000 });
        updateCoins(10);
    };

    const setPoints = (next, index = active) => setBands(bands.map((band, i) => (i === index ? next : band)));

    const grab = (event, index, at, isNew) => {
        if (event.button !== 0) return;
        svg.current.setPointerCapture(event.pointerId);
        setActive(index);
        const band = bands[index];
        if (isNew) {
            if (band.length >= MAX_POINTS) return;
            setPoints([...band.slice(0, at), toDot(event), ...band.slice(at)], index);
        }
        setCorner(at);
        drag.current = { index, at };
    };

    const onPointerMove = (event) => {
        if (!drag.current) return;
        const { index, at } = drag.current;
        const dot = toDot(event);
        if (!isSame(bands[index][at], dot)) setPoints(bands[index].map((point, i) => (i === at ? dot : point)), index);
    };

    const onPointerUp = () => {
        if (!drag.current) return;
        const { index, at } = drag.current;
        drag.current = null;
        const band = bands[index];
        const dot = band[at];
        // Two corners on one dot become one
        const isDouble = isSame(dot, band.at(at - 1)) || isSame(dot, band[(at + 1) % band.length]);
        const next = isDouble && band.length > 3 ? band.filter((_, i) => i !== at) : band;
        if (next !== band) {
            setPoints(next, index);
            setCorner(null);
        }
        checkChallenge(next);
    };

    const onKeyDown = (event, index, at) => {
        const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
        if (!step) return;
        event.preventDefault();
        const next = bands[index].map((point, i) => (
            i === at ? point.map((v, axis) => Math.max(0, Math.min(size - 1, v + step[axis]))) : point
        ));
        setPoints(next, index);
        checkChallenge(next);
    };

    // The new corner starts on the middle of the longest side
    const addCorner = () => {
        const lengths = points.map(([x, y], i) => {
            const [nx, ny] = points[(i + 1) % points.length];
            return Math.hypot(nx - x, ny - y);
        });
        const at = lengths.indexOf(Math.max(...lengths));
        const [a, b] = [points[at], points[(at + 1) % points.length]];
        const middle = [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)];
        setPoints([...points.slice(0, at + 1), middle, ...points.slice(at + 1)]);
        setCorner(at + 1);
    };

    const removeCorner = () => {
        const next = points.filter((_, i) => i !== corner);
        setPoints(next);
        setCorner(null);
        checkChallenge(next);
    };

    const addBand = () => {
        setBands([...bands, starter(size, bands.length)]);
        setActive(bands.length);
        setCorner(null);
    };

    const removeBand = () => {
        setBands(bands.filter((_, i) => i !== active));
        setActive(Math.max(0, active - 1));
        setCorner(null);
    };

    const reset = (nextSize) => {
        setSize(nextSize);
        setBands([starter(nextSize)]);
        setActive(0);
        setCorner(null);
        setIsDone(false);
    };

    const startChallenge = () => {
        const others = CHALLENGES.filter((c) => c !== challenge && !(points && shape && c.check(shape)));
        setChallenge(rand.pick(others));
        setIsDone(false);
    };

    const lines = Array.from({ length: size }, (_, i) => i);
    const radius = size > 7 ? 0.24 : 0.2;

    return (
        <ToolFrame
            lead="점에 고무줄을 걸어 도형을 만드는 온라인 점판(지오보드)입니다. 꼭짓점을 끌어 옮기고, 변을 잡아당기면 새 꼭짓점이 생겨요."
            shareLabel="이 도형 링크 복사"
            getShareCode={() => encodeBoard(size, bands)}
        >
            <div className={styles.layout}>
                <svg
                    ref={svg}
                    viewBox={`-0.6 -0.6 ${size + 0.2} ${size + 0.2}`}
                    className={styles.board}
                    role="group"
                    aria-label={`가로 ${size}개, 세로 ${size}개 점판`}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                >
                    {showGrid && lines.map((i) => (
                        <g key={i} className={styles.gridLine}>
                            <line x1={i} x2={i} y1="0" y2={size - 1} />
                            <line x1="0" x2={size - 1} y1={i} y2={i} />
                        </g>
                    ))}
                    {lines.flatMap((y) => lines.map((x) => <circle key={`${x}-${y}`} className={styles.dot} cx={x} cy={y} r="0.07" />))}
                    {/* The active band is drawn last, on top */}
                    {bands.map((_, i) => i).sort((a, b) => (a === active) - (b === active)).map((index) => {
                        const band = bands[index];
                        const colour = COLOURS[index][1];
                        return (
                            <g key={index}>
                                <polygon className={styles.band} points={toPoints(band)} fill={colour} stroke={colour} strokeWidth={index === active ? 0.1 : 0.06} />
                                {band.map(([x, y], i) => {
                                    const [nx, ny] = band[(i + 1) % band.length];
                                    return <line key={i} data-drag className={styles.edge} x1={x} y1={y} x2={nx} y2={ny} onPointerDown={(event) => grab(event, index, i + 1, true)} />;
                                })}
                                {band.map(([x, y], i) => (
                                    <circle
                                        key={i}
                                        data-drag
                                        className={`${styles.corner} ${index === active && corner === i ? styles.cornerSelected : ''}`}
                                        cx={x}
                                        cy={y}
                                        r={radius}
                                        fill={colour}
                                        role="button"
                                        tabIndex={0}
                                        aria-label={`${COLOURS[index][0]} 고무줄 꼭짓점 ${i + 1}, 방향키로 옮기기`}
                                        onPointerDown={(event) => grab(event, index, i, false)}
                                        onFocus={() => { setActive(index); setCorner(i); }}
                                        onKeyDown={(event) => onKeyDown(event, index, i)}
                                    />
                                ))}
                            </g>
                        );
                    })}
                </svg>

                <div className={styles.side}>
                    <div role="status">
                        {challenge && (
                            <p className={`${styles.message} ${isDone ? styles.good : ''}`}>
                                {isDone ? `맞았어요! ${challenge.text}` : `만들어 보세요: ${challenge.text}`}
                            </p>
                        )}
                    </div>
                    <div className={styles.buttons}>
                        <button type="button" onClick={startChallenge}>{challenge ? '다른 도전 문제' : '도전 문제 풀기'}</button>
                        {challenge && <button type="button" onClick={() => setChallenge(null)}>그만하기</button>}
                    </div>

                    {points && showFacts && (
                        <div>
                            <h2>{COLOURS[active][0]} 고무줄</h2>
                            {shape ? (
                                <dl className={styles.facts}>
                                    <dt>이름</dt><dd>{shape.name}</dd>
                                    <dt>넓이</dt><dd>{shape.area}칸</dd>
                                    <dt>둘레</dt><dd>{shape.perimeter ?? '비스듬한 변이 있어 칸으로 셀 수 없어요'}</dd>
                                    <dt>변</dt><dd>{shape.sides}개</dd>
                                    <dt>직각</dt><dd>{shape.rightAngles}개</dd>
                                </dl>
                            ) : <p className={styles.hint}>고무줄이 겹치거나 한 줄로 놓여 도형이 아니에요. 꼭짓점을 옮겨 보세요.</p>}
                        </div>
                    )}

                    <div className={styles.buttons}>
                        <button type="button" disabled={!points || points.length >= MAX_POINTS} onClick={addCorner}>꼭짓점 더하기</button>
                        <button type="button" disabled={!points || corner === null || points.length <= 3} onClick={removeCorner}>꼭짓점 빼기</button>
                        <button type="button" disabled={bands.length >= COLOURS.length} onClick={addBand}>고무줄 더하기</button>
                        <button type="button" disabled={bands.length <= 1} onClick={removeBand}>고무줄 빼기</button>
                        <button type="button" onClick={() => reset(size)}>처음부터</button>
                    </div>

                    <div>
                        <h2>점판 크기</h2>
                        <div className={styles.buttons}>
                            {SIZES.map((n) => <button key={n} type="button" aria-pressed={n === size} onClick={() => reset(n)}>{n} × {n}</button>)}
                        </div>
                        <label className={styles.check}><input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} /> 모눈 보기</label>
                        <label className={styles.check}><input type="checkbox" checked={showFacts} onChange={(e) => setShowFacts(e.target.checked)} /> 이름과 넓이 보기</label>
                    </div>
                </div>
            </div>
        </ToolFrame>
    );
};

const Geoboard = () => {
    const code = useLocation().hash.slice(1);
    return <Board key={code} shared={code} />;
};

export default Geoboard;
