import React, { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { FlipHorizontal2, RotateCcw, RotateCw } from 'lucide-react';
import { tangramPuzzles } from '../../data/tangramPuzzles';
import { centre, decodePlaces, encodePlaces, getCorners, isCovered, PIECES, snap } from '../../utils/math/tangram';
import { updateCoins } from '../../utils/storage/storageManager';
import ToolFrame from './ToolFrame';
import { useTouchDrag } from './useTouchDrag';
import styles from './Tools.module.css';

const WIDTH = 11;
const HEIGHT = 12.6;
// The outline is above this line, the pieces wait below it
const TRAY = 8.6;

const LOOKS = [
    ['큰 삼각형 1', '#ef5350'],
    ['큰 삼각형 2', '#42a5f5'],
    ['중간 삼각형', '#66bb6a'],
    ['평행사변형', '#ff9f43'],
    ['정사각형', '#ffd93b'],
    ['작은 삼각형 1', '#ab47bc'],
    ['작은 삼각형 2', '#26c6da'],
];

// [turn, left, top] of each waiting piece
const TRAY_PLACES = [[4, 0.3, 8.8], [6, 4.5, 8.8], [0, 8.7, 8.8], [0, 0.3, 11.2], [1, 3.8, 11], [2, 5.7, 11.2], [0, 8.2, 11.2]];

const START = TRAY_PLACES.map(([turn, left, top], i) => {
    const corners = getCorners(i, { turn, flip: false, x: 0, y: 0 });
    return {
        turn,
        flip: false,
        x: left - Math.min(...corners.map(([x]) => x)),
        y: top - Math.min(...corners.map(([, y]) => y)),
    };
});

const toPoints = (corners) => corners.map((corner) => corner.map((n) => n.toFixed(3)).join(',')).join(' ');

const Silhouette = ({ places }) => places.map((place, i) => (
    <polygon key={PIECES[i].id} className={styles.outline} points={toPoints(getCorners(i, place))} />
));

const keepInside = (place) => ({
    ...place,
    x: Math.max(0.6, Math.min(WIDTH - 0.6, place.x)),
    y: Math.max(0.6, Math.min(HEIGHT - 0.6, place.y)),
});

const TangramBoard = ({ shared }) => {
    const sharedShape = decodePlaces(shared);
    const puzzles = sharedShape
        ? [{ id: 'shared', name: '받은 문제', solution: sharedShape.map(({ turn, flip, x, y }) => [turn, flip, x, y]) }, ...tangramPuzzles]
        : tangramPuzzles;

    const [puzzleId, setPuzzleId] = useState(puzzles[0].id); // null: free play
    const [places, setPlaces] = useState(START);
    const [order, setOrder] = useState(PIECES.map((_, i) => i)); // the last one is on top
    const [selected, setSelected] = useState(null);
    const [showSeams, setShowSeams] = useState(false);
    const [solved, setSolved] = useState([]);
    const [isDone, setIsDone] = useState(false);
    const svg = useRef(null);
    const drag = useRef(null);
    useTouchDrag(svg);

    const puzzle = puzzles.find((p) => p.id === puzzleId);
    const target = puzzle ? centre(puzzle.solution, WIDTH, TRAY) : null;

    const open = (id) => {
        setPuzzleId(id);
        setPlaces(START);
        setSelected(null);
        setShowSeams(false);
        setIsDone(false);
    };

    const settle = (next) => {
        setPlaces(next);
        const covered = Boolean(target) && isCovered(target, next);
        setIsDone(covered);
        if (!covered || isDone) return;
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 }, zIndex: 3000 });
        if (!solved.includes(puzzleId)) {
            setSolved([...solved, puzzleId]);
            updateCoins(20);
        }
    };

    const change = (i, update) => places.map((place, k) => (k === i ? keepInside({ ...place, ...update(place) }) : place));

    const turn = (i, step) => settle(change(i, (place) => ({ turn: (place.turn + step + 8) % 8 })));
    const flip = (i) => settle(change(i, (place) => ({ flip: !place.flip, turn: (8 - place.turn) % 8 })));

    const toBoard = (event) => {
        const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.current.getScreenCTM().inverse());
        return [point.x, point.y];
    };

    const onPointerDown = (event, i) => {
        if (event.button !== 0) return;
        // The board keeps the pointer, because moving a piece to the top re-inserts its element
        svg.current.setPointerCapture(event.pointerId);
        const [x, y] = toBoard(event);
        drag.current = { i, dx: places[i].x - x, dy: places[i].y - y, startX: event.clientX, startY: event.clientY, hasMoved: false };
        setSelected(i);
        setOrder([...order.filter((k) => k !== i), i]);
    };

    const onPointerMove = (event) => {
        const current = drag.current;
        if (!current) return;
        if (!current.hasMoved && Math.hypot(event.clientX - current.startX, event.clientY - current.startY) < 5) return;
        current.hasMoved = true;
        const [x, y] = toBoard(event);
        setPlaces(change(current.i, () => ({ x: x + current.dx, y: y + current.dy })));
    };

    const onPointerUp = () => {
        const current = drag.current;
        drag.current = null;
        if (!current) return;
        const { i, hasMoved } = current;
        if (!hasMoved) {
            turn(i, 1);
            return;
        }
        const corners = [
            ...(target ? target.flatMap((place, k) => getCorners(k, place)) : []),
            ...places.flatMap((place, k) => (k === i ? [] : getCorners(k, place))),
        ];
        settle(places.map((place, k) => (k === i ? snap(i, place, corners) : place)));
    };

    const onKeyDown = (event, i) => {
        const steps = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.25], ArrowDown: [0, 0.25] };
        const step = steps[event.key];
        if (step) {
            const moved = change(i, (place) => ({ x: place.x + step[0], y: place.y + step[1] }));
            const corners = target ? target.flatMap((place, k) => getCorners(k, place)) : [];
            settle(moved.map((place, k) => (k === i ? snap(i, place, corners, 0.15) : place)));
        } else if (event.key === 'Enter' || event.key === ' ') turn(i, 1);
        else if (event.key.toLowerCase() === 'f') flip(i);
        else return;
        event.preventDefault();
    };

    const next = puzzles[(puzzles.indexOf(puzzle) + 1) % puzzles.length];

    return (
        <ToolFrame
            lead="일곱 조각을 끌어서 옮기고 눌러서 돌려 보세요. 주어진 모양을 채우거나, 내가 만든 모양을 친구에게 문제로 보낼 수 있어요."
            shareLabel={puzzle ? '이 문제 링크 복사' : '내 모양을 문제로 보내기'}
            getShareCode={() => encodePlaces(target ?? places)}
        >
            <div className={styles.layout}>
                <svg
                    ref={svg}
                    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                    className={styles.board}
                    role="group"
                    aria-label="칠교판"
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                >
                    {target && <Silhouette places={target} />}
                    {target && showSeams && target.map((place, i) => (
                        <polygon key={PIECES[i].id} className={styles.seam} points={toPoints(getCorners(i, place))} />
                    ))}
                    {target && <line className={styles.trayLine} x1="0.3" x2={WIDTH - 0.3} y1={TRAY} y2={TRAY} />}
                    {order.map((i) => (
                        <polygon
                            key={PIECES[i].id}
                            data-drag
                            className={`${styles.piece} ${selected === i ? styles.selected : ''}`}
                            points={toPoints(getCorners(i, places[i]))}
                            fill={LOOKS[i][1]}
                            role="button"
                            tabIndex={0}
                            aria-label={`${LOOKS[i][0]}, 방향키로 옮기고 엔터로 돌리기`}
                            onPointerDown={(event) => onPointerDown(event, i)}
                            onFocus={() => setSelected(i)}
                            onKeyDown={(event) => onKeyDown(event, i)}
                        />
                    ))}
                </svg>

                <div className={styles.side}>
                    <p className={`${styles.message} ${isDone ? styles.good : ''}`} role="status">
                        {isDone && `완성! ${puzzle.name} 모양을 맞췄어요.`}
                        {!isDone && puzzle && `${puzzle.name}: 회색 모양을 일곱 조각으로 빈틈없이 채워 보세요.`}
                        {!isDone && !puzzle && '자유롭게 모양을 만들어 보세요. 다 만들면 친구에게 문제로 보낼 수 있어요.'}
                    </p>
                    <div className={styles.buttons}>
                        <button type="button" disabled={selected === null} onClick={() => turn(selected, -1)}><RotateCcw size={18} aria-hidden="true" /> 왼쪽으로</button>
                        <button type="button" disabled={selected === null} onClick={() => turn(selected, 1)}><RotateCw size={18} aria-hidden="true" /> 오른쪽으로</button>
                        <button type="button" disabled={selected === null} onClick={() => flip(selected)}><FlipHorizontal2 size={18} aria-hidden="true" /> 뒤집기</button>
                        {puzzle && <button type="button" aria-pressed={showSeams} onClick={() => setShowSeams(!showSeams)}>힌트</button>}
                        <button type="button" onClick={() => open(puzzleId)}>처음부터</button>
                        {isDone && <button type="button" onClick={() => open(next.id)}>다음 모양</button>}
                    </div>
                    <p className={styles.hint}>조각을 누를 때마다 45도씩 돌아가요. 꼭짓점끼리 가까이 놓으면 딱 붙어요.</p>
                    <div>
                        <h2>모양 고르기</h2>
                        <div className={styles.puzzles}>
                            <button type="button" aria-pressed={!puzzle} onClick={() => open(null)}>
                                <svg viewBox="0 0 48 40" aria-hidden="true"><text x="24" y="29" fontSize="26" textAnchor="middle">🎨</text></svg>
                                자유롭게
                            </button>
                            {puzzles.map((p) => (
                                <button key={p.id} type="button" aria-pressed={p.id === puzzleId} onClick={() => open(p.id)}>
                                    <svg viewBox="0 0 10 8.4" aria-hidden="true"><Silhouette places={centre(p.solution, 10, 8.4)} /></svg>
                                    {p.name}{solved.includes(p.id) && ' ✓'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </ToolFrame>
    );
};

// A new link opened in the same tab starts over
const Tangram = () => {
    const code = useLocation().hash.slice(1);
    return <TangramBoard key={code} shared={code} />;
};

export default Tangram;
