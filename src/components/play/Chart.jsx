import React, { useRef } from 'react';
import { toSvgPoint } from './svgPoint';
import styles from './Figures.module.css';

const WIDTH = 340;
const LEFT = 46;
const TOP = 24;
const ROW = 21;
const range = (n) => Array.from({ length: n }, (_, i) => i);

const Mark = ({ x, y }) => <text className={styles.wrongMark} x={x} y={y}>✗</text>;

// The frame of a bar graph or a line graph.
// values: one number or null per label. step null hides the numbers of the axis.
// onChange(index, value) makes the graph movable; locked columns stay as they are.
const Chart = ({
    kind = 'bar', labels, unit, rows, step, values, onChange, locked = [], wrongAt = [], isTorn = false,
    between = null, betweenLabel, betweenValue = null, onBetween, showEveryNumber = false,
}) => {
    const svg = useRef(null);
    const active = useRef(null);
    const scale = step ?? 1;
    const column = (WIDTH - LEFT - 6) / labels.length;
    const bottom = TOP + rows * ROW;
    const xOf = (i) => LEFT + column * (i + 0.5);
    const yOf = (value) => bottom - (value / scale) * ROW;
    const isMovable = Boolean(onChange || onBetween);

    const readValue = (y) => {
        const height = (bottom - y) / ROW;
        const value = onBetween ? Math.round(height * scale) : Math.round(height) * scale;
        return Math.max(0, Math.min(rows * scale, value));
    };
    const move = (event) => {
        const { y } = toSvgPoint(svg.current, event);
        if (onBetween) onBetween(readValue(y));
        else onChange(active.current, readValue(y));
    };
    const onPointerDown = (event) => {
        const { x } = toSvgPoint(svg.current, event);
        const index = Math.max(0, Math.min(labels.length - 1, Math.floor((x - LEFT) / column)));
        if (!onBetween && locked.includes(index)) return;
        active.current = index;
        svg.current.setPointerCapture(event.pointerId);
        move(event);
    };
    const sliderProps = (label, value, change, size) => ({
        role: 'slider',
        tabIndex: 0,
        'aria-label': label,
        'aria-orientation': 'vertical',
        'aria-valuemin': 0,
        'aria-valuemax': rows * scale,
        'aria-valuenow': value ?? 0,
        'aria-valuetext': value === null ? '아직 없음' : `${value}${unit}`,
        onKeyDown: (event) => {
            const direction = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key];
            if (!direction) return;
            event.preventDefault();
            change(Math.max(0, Math.min(rows * scale, (value ?? 0) + direction * size)));
        },
    });

    const middleX = between === null ? 0 : (xOf(between) + xOf(between + 1)) / 2;

    return (
        <svg
            ref={svg}
            className={`${styles.chart} ${isMovable ? styles.dragArea : ''}`}
            viewBox={`0 0 ${WIDTH} ${bottom + 26}`}
            role={isMovable ? 'group' : 'img'}
            aria-label={`${kind === 'bar' ? '막대그래프' : '꺾은선그래프'}. ${step === null ? '세로 눈금의 수가 보이지 않아요.' : `세로 눈금 한 칸은 ${step}${unit}.`} ${labels.map((label, i) => (values[i] === null || step === null ? label : `${label} ${values[i]}${unit}`)).join(', ')}`}
            {...(isMovable && {
                onPointerDown,
                onPointerMove: (event) => { if (event.buttons > 0 && active.current !== null) move(event); },
                onPointerUp: () => { active.current = null; },
                onPointerCancel: () => { active.current = null; },
            })}
        >
            {range(rows + 1).map((row) => (
                <g key={row}>
                    <line className={row === 0 ? styles.axisLine : row % 5 === 0 ? styles.boldLine : styles.thinLine} x1={LEFT} x2={WIDTH - 6} y1={bottom - row * ROW} y2={bottom - row * ROW} />
                    {step !== null && (showEveryNumber || row % 5 === 0) && (
                        <text className={styles.axisNumber} x={LEFT - 6} y={bottom - row * ROW + 5}>{row * step}</text>
                    )}
                </g>
            ))}
            <line className={styles.axisLine} x1={LEFT} x2={LEFT} y1={TOP} y2={bottom} />
            <text className={styles.axisUnit} x={LEFT - 6} y={TOP - 10}>({unit})</text>
            {isTorn && step === null && (
                <path className={styles.torn} d={`M4 ${TOP - 4} ${range(11).map((i) => `L${i % 2 ? 40 : 32} ${TOP + i * 21}`).join(' ')} L4 ${bottom + 4} Z`} />
            )}

            {kind === 'line' && labels.map((label, i) => <line key={label} className={styles.thinLine} x1={xOf(i)} x2={xOf(i)} y1={TOP} y2={bottom} />)}

            {kind === 'bar' && values.map((value, i) => {
                const isOver = value > rows * scale;
                const top = isOver ? TOP - 8 : yOf(value);
                return (
                    <g key={labels[i]}>
                        <rect className={styles.bar} x={xOf(i) - column * 0.28} y={top} width={column * 0.56} height={bottom - top} />
                        {isOver && <text className={styles.overMark} x={xOf(i)} y={TOP - 12}>넘쳐요</text>}
                        {onChange && !locked.includes(i) && (
                            <g className={styles.handle} {...sliderProps(`${labels[i]} 막대`, value, (next) => onChange(i, next), scale)}>
                                <rect x={xOf(i) - column * 0.36} y={top - 5} width={column * 0.72} height="10" rx="5" />
                            </g>
                        )}
                    </g>
                );
            })}

            {kind === 'line' && (
                <>
                    {values.map((value, i) => i > 0 && value !== null && values[i - 1] !== null && (
                        <line key={labels[i]} className={styles.dataLine} x1={xOf(i - 1)} y1={yOf(values[i - 1])} x2={xOf(i)} y2={yOf(value)} />
                    ))}
                    {values.map((value, i) => (onChange ? (
                        <g key={labels[i]} className={styles.handle} {...sliderProps(`${labels[i]}의 점`, value, (next) => onChange(i, next), scale)}>
                            <circle className={value === null ? styles.noPoint : ''} cx={xOf(i)} cy={value === null ? bottom : yOf(value)} r="8" />
                        </g>
                    ) : value !== null && <circle key={labels[i]} className={styles.dataPoint} cx={xOf(i)} cy={yOf(value)} r="5" />))}
                </>
            )}

            {between !== null && (
                <>
                    <line className={styles.guideLine} x1={middleX} x2={middleX} y1={TOP} y2={bottom} />
                    <text className={styles.betweenLabel} x={middleX} y={bottom + 18}>{betweenLabel}</text>
                    {(onBetween || betweenValue !== null) && (
                        <g className={onBetween ? styles.handle : styles.answerPoint} {...(onBetween && sliderProps(`${betweenLabel}의 점`, betweenValue, onBetween, 1))}>
                            <circle cx={middleX} cy={yOf(betweenValue ?? 0)} r="9" />
                        </g>
                    )}
                </>
            )}

            {labels.map((label, i) => <text key={label} className={styles.axisLabel} x={xOf(i)} y={bottom + 18}>{label}</text>)}
            {wrongAt.map((i) => <Mark key={i} x={xOf(i)} y={TOP - 6} />)}
        </svg>
    );
};

export default Chart;
