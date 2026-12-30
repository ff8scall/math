import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { onWaiting } from '../../utils/nextStep';
import styles from './NextGate.module.css';

// Covers the page after a right answer, so that the explanation stays until "다음 문제" is pressed
const NextGate = () => {
    const { pathname } = useLocation();
    const [waiting, setWaiting] = useState(null); // { go, pathname }
    const button = useRef(null);
    const here = useRef(pathname);
    const isOpen = waiting !== null && waiting.pathname === pathname;

    useEffect(() => { here.current = pathname; }, [pathname]);
    useEffect(() => onWaiting((go) => setWaiting({ go, pathname: here.current })), []);
    useEffect(() => { if (isOpen) button.current.focus({ preventScroll: true }); }, [isOpen]);

    if (!isOpen) return null;
    return (
        <div className={styles.cover}>
            <button ref={button} type="button" className={styles.next} onClick={() => { setWaiting(null); waiting.go(); }}>다음 문제 →</button>
        </div>
    );
};

export default NextGate;
