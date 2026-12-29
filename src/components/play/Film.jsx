import React, { useEffect, useRef, useState } from 'react';
import CellBoard from './CellBoard';
import styles from './Play.module.css';

// Moves a see-through copy of the painted cells, by hand or by itself
const Film = ({ size, below, cells, move, label }) => {
    const [progress, setProgress] = useState(0);
    const frame = useRef(0);
    useEffect(() => () => cancelAnimationFrame(frame.current), []);

    const play = () => {
        cancelAnimationFrame(frame.current);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setProgress(1);
            return;
        }
        let start = null;
        const tick = (now) => {
            start ??= now;
            const t = Math.min(1, (now - start) / 1800);
            setProgress(t * t * (3 - 2 * t));
            if (t < 1) frame.current = requestAnimationFrame(tick);
        };
        frame.current = requestAnimationFrame(tick);
    };

    return (
        <div className={styles.film}>
            <p>{label}</p>
            <div className={styles.filmBoard}>
                <CellBoard size={size} cells={below} label="필름 아래의 모눈" film={{ cells, move, progress }} />
            </div>
            <div className={styles.filmControls}>
                <button type="button" onClick={play}>필름 움직이기</button>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={progress}
                    aria-label="필름을 천천히 움직이기"
                    aria-valuetext={`${Math.round(progress * 100)}% 움직임`}
                    onChange={(event) => { cancelAnimationFrame(frame.current); setProgress(Number(event.target.value)); }}
                />
            </div>
        </div>
    );
};

export default Film;
