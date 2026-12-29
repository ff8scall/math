import React, { useRef } from 'react';
import styles from './Figures.module.css';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const STEPS = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };

// A square board with painted cells. With onChange the cells can be painted.
// film: { cells, move, progress } shows a see-through copy that is being moved.
export const CellBoard = ({ size, cells, onChange, label, film }) => {
    const board = useRef(null);
    const toggle = (cell) => onChange(cells.includes(cell) ? cells.filter((c) => c !== cell) : [...cells, cell].sort((a, b) => a - b));

    const onKeyDown = (event, cell) => {
        if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            toggle(cell);
            return;
        }
        const step = STEPS[event.key];
        if (!step) return;
        event.preventDefault();
        const [row, column] = [Math.floor(cell / size) + step[0], (cell % size) + step[1]];
        if (row >= 0 && column >= 0 && row < size && column < size) board.current.querySelector(`[data-cell="${row * size + column}"]`).focus();
    };

    const middle = size / 2;
    const filmTransform = film && (film.move.type === 'turn'
        ? `rotate(${film.move.angle * film.progress} ${middle} ${middle})`
        : `translate(${middle} ${middle}) scale(${film.move.axis === 'x' ? 1 - 2 * film.progress : 1} ${film.move.axis === 'y' ? 1 - 2 * film.progress : 1}) translate(${-middle} ${-middle})`);

    return (
        <svg
            ref={board}
            className={styles.cellBoard}
            viewBox={film ? `-0.7 -0.7 ${size + 1.4} ${size + 1.4}` : `-0.05 -0.05 ${size + 0.1} ${size + 0.1}`}
            role={onChange ? 'group' : 'img'}
            aria-label={onChange ? label : `${label}: ${cells.map((cell) => `${Math.floor(cell / size) + 1}째 줄 ${(cell % size) + 1}째 칸`).join(', ') || '빈 모눈'}`}
        >
            {range(size * size).map((cell) => {
                const isOn = cells.includes(cell);
                return (
                    <rect
                        key={cell}
                        x={cell % size}
                        y={Math.floor(cell / size)}
                        width="1"
                        height="1"
                        className={`${isOn ? styles.cellOn : styles.cellOff} ${onChange ? styles.tappable : ''}`}
                        {...(onChange && {
                            'data-cell': cell,
                            role: 'checkbox',
                            'aria-checked': isOn,
                            'aria-label': `${Math.floor(cell / size) + 1}째 줄 ${(cell % size) + 1}째 칸`,
                            tabIndex: 0,
                            onClick: () => toggle(cell),
                            onKeyDown: (event) => onKeyDown(event, cell),
                        })}
                    />
                );
            })}
            {film && (
                <g transform={filmTransform} className={styles.film}>
                    <rect width={size} height={size} />
                    {film.cells.map((cell) => <rect key={cell} className={styles.filmCell} x={cell % size + 0.12} y={Math.floor(cell / size) + 0.12} width="0.76" height="0.76" />)}
                </g>
            )}
        </svg>
    );
};

export default CellBoard;
