import React, { lazy, Suspense, useEffect, useState } from 'react';
import { getPlayPath, PLAY_LABELS } from '../../problems/paths';
import styles from './Play.module.css';

const PicturePlay = lazy(() => import('./PicturePlay'));

const Waiting = ({ label }) => (
    <section className={styles.play}>
        <h2>{label} 직접 풀어 보기</h2>
        <p>그림을 보고, 칠하고, 고르면서 풀어요. 문제는 풀 때마다 바뀌어요.</p>
    </section>
);

// Problems to solve under a lesson. The generators are large, so they load after the page.
const PlaySection = ({ path }) => {
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => setIsMounted(true), []);
    const unitPath = getPlayPath(path);
    if (!unitPath) return null;
    const label = PLAY_LABELS[unitPath];
    return (
        <div id="play" className={styles.playArea}>
            {isMounted ? <Suspense fallback={<Waiting label={label} />}><PicturePlay key={unitPath} path={unitPath} /></Suspense> : <Waiting label={label} />}
        </div>
    );
};

export default PlaySection;
