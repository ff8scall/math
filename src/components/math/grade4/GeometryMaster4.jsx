import React, { useEffect, useRef, useState } from 'react';
import Button from '../../common/Button';
import PageHeader from '../../common/PageHeader';
import PicturePlay from '../../play/PicturePlay';
import { JsonLd, generateCourseSchema } from '../../seo/JsonLd';
import { describePolygon } from '../../../utils/math/geoboard';
import {
    LIMIT, NAMES, SHAPES, describeMove, explainCorner, farthest, isOnBoard, movePoint, moveShape, pathOf,
} from '../../../utils/math/planeMoves';
import styles from './GeometryMaster4.module.css';

const LINES = Array.from({ length: LIMIT * 2 + 1 }, (_, i) => i - LIMIT);
const VIEW = LIMIT + 1.5; // room around the grid for corners swinging past its edge
const TURNS = [90, 180, 270, 360];
const PUSHES = [['위', 0, -1], ['아래', 0, 1], ['왼쪽', -1, 0], ['오른쪽', 1, 0]];
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

const toPoints = (points) => points.map((point) => point.join(',')).join(' ');
const isSame = (a, b) => a[0] === b[0] && a[1] === b[1];
const clamp = (v) => Math.max(-LIMIT, Math.min(LIMIT, v));

const Corner = ({ at: [x, y], name, className, onClick }) => (
    <g className={className} onClick={onClick}>
        {onClick && <circle className={styles.hit} cx={x} cy={y} r="0.6" />}
        <circle cx={x} cy={y} r="0.33" />
        <text x={x} y={y} dy="0.15">{name}</text>
    </g>
);

const GeometryMaster4 = () => {
    const [isPlaying, setIsPlaying] = useState(false); // solving picture problems instead of exploring
    const [mode, setMode] = useState('basic');
    const [shapeId, setShapeId] = useState(SHAPES[0].id);
    const [drawn, setDrawn] = useState(null); // the finished drawing, kept when switching modes
    const [draft, setDraft] = useState(null); // corners placed so far while drawing
    const [cursor, setCursor] = useState(null); // grid point under the pointer while drawing
    const [notice, setNotice] = useState('');

    // The shape before the last move, that move, and how much of it is done (0 to 1)
    const [before, setBefore] = useState(SHAPES[0].points);
    const [move, setMove] = useState(null);
    const [progress, setProgress] = useState(1);
    const [tracked, setTracked] = useState(farthest(SHAPES[0].points));

    const svg = useRef(null);
    const frame = useRef(0);
    useEffect(() => () => cancelAnimationFrame(frame.current), []);

    const isDrawing = draft !== null;
    const after = move ? moveShape(move, before) : before;
    const shown = move ? moveShape(move, before, progress) : before;

    const play = (next) => {
        cancelAnimationFrame(frame.current);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setProgress(1);
            return;
        }
        const duration = next.type === 'turn' ? 700 + Math.abs(next.angle) * 9 : 900;
        let start = null;
        const tick = (now) => {
            start ??= now;
            const t = Math.min(1, (now - start) / duration);
            setProgress(t * t * (3 - 2 * t));
            if (t < 1) frame.current = requestAnimationFrame(tick);
        };
        setProgress(0);
        frame.current = requestAnimationFrame(tick);
    };

    const run = (next) => {
        setBefore(after);
        setMove(next);
        play(next);
    };

    const place = (points) => {
        cancelAnimationFrame(frame.current);
        setBefore(points);
        setMove(null);
        setProgress(1);
        setTracked(farthest(points));
        setDraft(null);
        setNotice('');
    };

    const startDrawing = () => {
        cancelAnimationFrame(frame.current);
        setMove(null);
        setDraft([]);
        setCursor(null);
        setNotice('');
    };

    const chooseMode = (next) => {
        setMode(next);
        if (next === 'basic') place(SHAPES.find((shape) => shape.id === shapeId).points);
        else if (drawn) place(drawn);
        else startDrawing();
    };

    const finish = () => {
        if (!describePolygon(draft)) {
            setNotice('선이 서로 겹치거나 한 줄로 놓여서 도형이 되지 않아요. 한 점 지우고 다시 이어 보세요.');
            return;
        }
        setDrawn(draft);
        place(draft);
    };

    const addCorner = (dot) => {
        setNotice('');
        const at = draft.findIndex((point) => isSame(point, dot));
        if (at === 0 && draft.length >= 3) finish();
        else if (at !== -1) setNotice(at === 0 ? '꼭짓점을 3개 이상 찍은 다음 이어 주세요.' : '이미 찍은 점이에요. 다른 곳을 눌러 보세요.');
        else if (draft.length >= NAMES.length) setNotice('꼭짓점은 14개까지 찍을 수 있어요. ㄱ을 눌러 도형을 완성해 보세요.');
        else setDraft([...draft, dot]);
    };

    const toDot = (event) => {
        const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.current.getScreenCTM().inverse());
        return [clamp(Math.round(point.x)), clamp(Math.round(point.y))];
    };

    const onKeyDown = (event) => {
        const step = ARROWS[event.key];
        if (step) {
            const [x, y] = cursor ?? [0, 0];
            setCursor([clamp(x + step[0]), clamp(y + step[1])]);
        } else if (event.key === 'Enter' || event.key === ' ') {
            addCorner(cursor ?? [0, 0]);
        } else return;
        event.preventDefault();
    };

    const drawingProps = isDrawing ? {
        tabIndex: 0,
        onClick: (event) => addCorner(toDot(event)),
        onPointerMove: (event) => setCursor(toDot(event)),
        onPointerLeave: () => setCursor(null),
        onKeyDown,
    } : {};

    const isTurn = move?.type === 'turn';
    const start = before[tracked];
    const now = shown[tracked];
    const name = NAMES[tracked];
    const parts = move && move.type !== 'push' ? explainCorner(move, start) : [];

    return (
        <div className={styles.container}>
            <PageHeader title="평면도형 이동 마스터" />
            <div className={styles.tabs}>
                <Button onClick={() => setIsPlaying(false)} variant={isPlaying ? 'secondary' : 'primary'} size="large">🔍 움직여 보기</Button>
                <Button onClick={() => setIsPlaying(true)} variant={isPlaying ? 'primary' : 'secondary'} size="large">🖐️ 직접 풀어 보기</Button>
            </div>
            {isPlaying && <PicturePlay path="/grade/4/geometry-move" />}

            {/* Only hidden, so the drawn shape is still there afterwards */}
            <div className={styles.workspace} hidden={isPlaying}>
                <div className={styles.modes}>
                    <button type="button" aria-pressed={mode === 'basic'} onClick={() => chooseMode('basic')}>기본: 도형 고르기</button>
                    <button type="button" aria-pressed={mode === 'draw'} onClick={() => chooseMode('draw')}>고급: 직접 그리기</button>
                </div>

                <div className={styles.shapes}>
                    {mode === 'basic' ? SHAPES.map((shape) => (
                        <button
                            key={shape.id}
                            type="button"
                            aria-pressed={shape.id === shapeId}
                            onClick={() => { setShapeId(shape.id); place(shape.points); }}
                        >
                            <svg viewBox="-4.5 -4.5 9 9" aria-hidden="true"><polygon points={toPoints(shape.points)} /></svg>
                            {shape.label}
                        </button>
                    )) : isDrawing ? (
                        <>
                            <button type="button" disabled={draft.length < 3} onClick={finish}>도형 완성</button>
                            <button type="button" disabled={!draft.length} onClick={() => { setDraft(draft.slice(0, -1)); setNotice(''); }}>한 점 지우기</button>
                            {drawn && <button type="button" onClick={() => place(drawn)}>그리기 취소</button>}
                        </>
                    ) : <button type="button" onClick={startDrawing}>새로 그리기</button>}
                </div>

                <div className={styles.boardArea}>
                    <p className={styles.message} role="status">
                        {isDrawing
                            ? notice || (draft.length < 3
                                ? '모눈이 만나는 곳을 차례로 눌러 꼭짓점을 찍어요. ★은 돌릴 때 움직이지 않는 가운데 점이에요.'
                                : '더 찍어도 되고, ㄱ을 다시 누르면 도형이 완성돼요.')
                            : move ? describeMove(move) : '도형을 어떻게 움직일지 골라 보세요.'}
                    </p>

                    <svg
                        ref={svg}
                        viewBox={`${-VIEW} ${-VIEW} ${VIEW * 2} ${VIEW * 2}`}
                        className={`${styles.board} ${isDrawing ? styles.drawing : ''}`}
                        role="group"
                        aria-label={isDrawing ? '모눈종이, 방향키로 옮기고 엔터로 꼭짓점 찍기' : '도형이 놓인 모눈종이'}
                        {...drawingProps}
                    >
                        {LINES.map((i) => (
                            <g key={i} className={i === 0 ? styles.axis : styles.gridLine}>
                                <line x1={i} x2={i} y1={-LIMIT} y2={LIMIT} />
                                <line x1={-LIMIT} x2={LIMIT} y1={i} y2={i} />
                            </g>
                        ))}

                        {!isDrawing && (
                            <>
                                {move?.type === 'flip' && (
                                    <line
                                        className={styles.mirror}
                                        {...(move.axis === 'x' ? { x1: 0, x2: 0, y1: -LIMIT, y2: LIMIT } : { x1: -LIMIT, x2: LIMIT, y1: 0, y2: 0 })}
                                    />
                                )}
                                {move && <polygon className={styles.ghost} points={toPoints(before)} />}
                                <polygon className={styles.shape} points={toPoints(shown)} />
                                {move && (
                                    <>
                                        {isTurn && <line className={styles.oldHand} x1="0" y1="0" x2={start[0]} y2={start[1]} />}
                                        <polyline className={styles.path} points={toPoints(pathOf(move, start, progress))} />
                                        <Corner at={start} name={name} className={styles.oldCorner} />
                                    </>
                                )}
                                {(!move || isTurn) && <line className={styles.hand} x1="0" y1="0" x2={now[0]} y2={now[1]} />}
                                {shown.map((point, i) => i !== tracked && (
                                    <Corner key={i} at={point} name={NAMES[i]} className={styles.corner} onClick={() => setTracked(i)} />
                                ))}
                                <Corner at={now} name={name} className={styles.trackedCorner} />
                            </>
                        )}

                        {isDrawing && (
                            <>
                                {draft.length > 0 && <polyline className={styles.draft} points={toPoints(draft)} />}
                                {draft.length > 0 && cursor && <polyline className={styles.preview} points={toPoints([draft.at(-1), cursor])} />}
                                {cursor && <circle className={styles.cursor} cx={cursor[0]} cy={cursor[1]} r="0.25" />}
                                {draft.map((point, i) => (
                                    <Corner key={i} at={point} name={NAMES[i]} className={i === 0 ? styles.trackedCorner : styles.corner} />
                                ))}
                            </>
                        )}

                        <text className={styles.star} x="0" y="0" dy="0.24">★</text>
                    </svg>

                    {move && !isDrawing && (
                        <div className={styles.replay}>
                            <label htmlFor="move-progress">천천히 움직여 보기</label>
                            <input
                                id="move-progress"
                                type="range"
                                min="0"
                                max="1"
                                step="0.01"
                                value={progress}
                                onChange={(event) => { cancelAnimationFrame(frame.current); setProgress(Number(event.target.value)); }}
                            />
                            <output>{isTurn ? `${Math.round(Math.abs(move.angle) * progress)}°` : `${Math.round(progress * 100)}%`}</output>
                            <button type="button" onClick={() => play(move)}>다시 보기</button>
                        </div>
                    )}
                </div>

                <div className={styles.sidePanel}>
                    <fieldset className={styles.controls} disabled={isDrawing}>
                        <h2>돌리기</h2>
                        {[[-1, '↺ 왼쪽 (시계 반대 방향)'], [1, '↻ 오른쪽 (시계 방향)']].map(([sign, label]) => (
                            <div key={sign} role="group" aria-label={label}>
                                <p>{label}</p>
                                <div className={styles.four}>
                                    {TURNS.map((angle) => (
                                        <button key={angle} type="button" onClick={() => run({ type: 'turn', angle: angle * sign })}>{angle}°</button>
                                    ))}
                                </div>
                            </div>
                        ))}

                        <h2>뒤집기</h2>
                        <div className={styles.two}>
                            <button type="button" onClick={() => run({ type: 'flip', axis: 'x' })}>왼쪽·오른쪽</button>
                            <button type="button" onClick={() => run({ type: 'flip', axis: 'y' })}>위·아래</button>
                        </div>

                        <h2>밀기</h2>
                        <div className={styles.four}>
                            {PUSHES.map(([label, dx, dy]) => {
                                const next = { type: 'push', dx, dy };
                                return <button key={label} type="button" disabled={!isOnBoard(moveShape(next, after))} onClick={() => run(next)}>{label}</button>;
                            })}
                        </div>

                        <button
                            type="button"
                            disabled={!move}
                            onClick={() => place(mode === 'draw' ? drawn : SHAPES.find((shape) => shape.id === shapeId).points)}
                        >
                            처음 상태로
                        </button>
                    </fieldset>
                </div>
            </div>

            {!isDrawing && !isPlaying && (
                <div className={styles.explanation}>
                    <h2>꼭짓점 {name} 하나만 따라가 보세요</h2>
                    <div className={styles.names} role="group" aria-label="따라갈 꼭짓점">
                        {before.map((_, i) => (
                            <button key={i} type="button" aria-pressed={i === tracked} onClick={() => setTracked(i)}>{NAMES[i]}</button>
                        ))}
                    </div>
                    {!move && <p>★에서 꼭짓점까지 이은 빨간 선을 시곗바늘이라고 생각해요. 도형을 돌리면 이 바늘이 돌아가요.</p>}
                    {move?.type === 'push' && <p>모든 꼭짓점이 같은 쪽으로 1칸씩 움직여요. 모양과 방향은 그대로예요.</p>}
                    {move && move.type !== 'push' && (parts.length ? (
                        <>
                            <p>★에서 꼭짓점 {name}까지 가는 길이 이렇게 바뀌어요.</p>
                            <ul className={styles.parts}>
                                {parts.map(([from, to]) => <li key={from}>{from} <span aria-label="에서">→</span> <strong>{to}</strong></li>)}
                            </ul>
                            <p>칸 수는 그대로이고 방향만 바뀌어요.{isSame(movePoint(move, start), start) && ' 이번에는 처음 자리로 돌아와요.'}</p>
                        </>
                    ) : <p>꼭짓점 {name}은 ★ 자리에 있어서 움직이지 않아요. 다른 꼭짓점을 골라 보세요.</p>)}
                </div>
            )}

            <JsonLd data={generateCourseSchema("초등 4학년 평면도형의 이동 마스터", "밀기, 뒤집기, 돌리기의 원리를 모눈종이에서 직접 그린 도형과 꼭짓점의 움직임을 보며 이해합니다.")} />
        </div>
    );
};

export default GeometryMaster4;
