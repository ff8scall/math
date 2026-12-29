import React, { useRef } from 'react';
import { toSvgPoint } from './svgPoint';
import styles from './Figures.module.css';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

const Arrow = ({ from, to }) => {
    const [dx, dy] = [Math.sign(to[0] - from[0]), Math.sign(to[1] - from[1])];
    const tip = [to[0] - dx * 0.2, to[1] - dy * 0.2];
    return (
        <g className={styles.route}>
            <line x1={from[0]} y1={from[1]} x2={tip[0]} y2={tip[1]} />
            <path d={`M${tip} l${-dx * 0.28 - dy * 0.16},${-dy * 0.28 - dx * 0.16} M${tip} l${-dx * 0.28 + dy * 0.16},${-dy * 0.28 + dx * 0.16}`} />
        </g>
    );
};

// Grid dots with the given dot, the child's dot and the route so far
const DotBoard = ({ figure, dot, onChange, legs = 0 }) => {
    const svg = useRef(null);
    const { dots, given, isReverse, path } = figure;
    const clamp = (v) => Math.max(0, Math.min(dots - 1, v));
    const route = isReverse ? [...path].reverse() : path;

    const place = (event) => {
        const { x, y } = toSvgPoint(svg.current, event);
        onChange([clamp(Math.round(x)), clamp(Math.round(y))]);
    };
    const onKeyDown = (event) => {
        const step = ARROWS[event.key];
        if (!step) return;
        event.preventDefault();
        const [x, y] = dot ?? given;
        onChange([clamp(x + step[0]), clamp(y + step[1])]);
    };
    const describe = ([x, y]) => `왼쪽에서 ${x + 1}번째, 아래에서 ${dots - y}번째`;

    return (
        <svg
            ref={svg}
            className={`${styles.dotBoard} ${onChange ? styles.dragArea : ''}`}
            viewBox={`-0.55 -0.55 ${dots + 0.1} ${dots + 0.1}`}
            role={onChange ? 'application' : 'img'}
            aria-label={`점판. ${isReverse ? '★' : '●'}은 ${describe(given)} 점.${dot ? ` 내가 놓은 점은 ${describe(dot)} 점.` : ''}${onChange ? ' 방향키로 점을 옮겨요.' : ''}`}
            {...(onChange && {
                tabIndex: 0,
                onKeyDown,
                onPointerDown: (event) => { svg.current.setPointerCapture(event.pointerId); place(event); },
                onPointerMove: (event) => { if (event.buttons > 0) place(event); },
            })}
        >
            {range(dots).map((i) => (
                <g key={i} className={styles.thinLine}>
                    <line x1={i} x2={i} y1="0" y2={dots - 1} />
                    <line x1="0" x2={dots - 1} y1={i} y2={i} />
                </g>
            ))}
            {range(dots * dots).map((i) => <circle key={i} className={styles.smallDot} cx={i % dots} cy={Math.floor(i / dots)} r="0.06" />)}
            {range(legs).map((i) => route[i + 1] && <Arrow key={i} from={route[i]} to={route[i + 1]} />)}
            {isReverse
                ? <text className={styles.star} x={given[0]} y={given[1]} dy="0.2">★</text>
                : <circle className={styles.givenDot} cx={given[0]} cy={given[1]} r="0.2" />}
            {dot && (
                <g className={styles.myDot}>
                    <circle cx={dot[0]} cy={dot[1]} r="0.26" />
                    <circle cx={dot[0]} cy={dot[1]} r="0.09" />
                </g>
            )}
        </svg>
    );
};

export default DotBoard;
