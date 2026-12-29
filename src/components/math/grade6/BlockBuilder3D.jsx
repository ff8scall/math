import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../common/Button';
import { updateCoins } from '../../../utils/storage/storageManager';
import confetti from 'canvas-confetti';
import { JsonLd, generateCourseSchema } from '../../seo/JsonLd';
import PageHeader from '../../common/PageHeader';
import styles from './BlockBuilder3D.module.css';

// Isometric projection: half tile width, half tile height, cube height
const TILE_W = 42;
const TILE_H = 24;
const CUBE_H = 44;

const project = (r, c, h) => [(c - r) * TILE_W, (c + r) * TILE_H - h * CUBE_H];
const polygon = (...corners) => corners.map(([r, c, h]) => project(r, c, h).join(',')).join(' ');

// Drawn back to front, so nearer cubes cover the ones behind them
const IsometricBlocks = ({ grid, onCellClick }) => (
    <svg viewBox="-150 -140 300 312" className={styles.isoSvg} role="img" aria-label="쌓기나무를 비스듬히 본 모양">
        {grid.map((row, r) => row.map((_, c) => (
            <polygon
                key={`tile-${r}-${c}`}
                className={styles.tile}
                points={polygon([r, c, 0], [r, c + 1, 0], [r + 1, c + 1, 0], [r + 1, c, 0])}
                onClick={() => onCellClick(r, c)}
            />
        )))}
        {grid.map((row, r) => row.map((val, c) => Array.from({ length: val }, (_, h) => (
            <g key={`block-${r}-${c}-${h}`} className={styles.cube} onClick={() => onCellClick(r, c)}>
                <polygon className={styles.cubeFront} points={polygon([r + 1, c, h], [r + 1, c + 1, h], [r + 1, c + 1, h + 1], [r + 1, c, h + 1])} />
                <polygon className={styles.cubeSide} points={polygon([r, c + 1, h], [r + 1, c + 1, h], [r + 1, c + 1, h + 1], [r, c + 1, h + 1])} />
                <polygon className={styles.cubeTop} points={polygon([r, c, h + 1], [r, c + 1, h + 1], [r + 1, c + 1, h + 1], [r + 1, c, h + 1])} />
            </g>
        ))))}
        <text x="-92" y="140" className={styles.isoLabel}>앞</text>
        <text x="92" y="140" className={styles.isoLabel}>옆 (오른쪽)</text>
    </svg>
);

const BlockBuilder3D = () => {
    // 3x3 grid representing heights of blocks (max 3)
    const initialGrid = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
    ];
    const [grid, setGrid] = useState(initialGrid);
    const [mode, setMode] = useState('explore'); // 'explore' or 'challenge'
    const [targetViews, setTargetViews] = useState(null);
    const [feedback, setFeedback] = useState(null);

    const handleGridClick = (r, c) => {
        if (feedback === 'correct') return;
        const newGrid = [...grid.map(row => [...row])];
        newGrid[r][c] = (newGrid[r][c] + 1) % 4; // Max height 3, then reset to 0
        setGrid(newGrid);
        setFeedback(null);
    };

    const getViews = (currentGrid) => {
        const topView = currentGrid.map(row => row.map(val => val > 0 ? 1 : 0));
        
        const frontView = [0, 0, 0];
        for (let col = 0; col < 3; col++) {
            let maxInCol = 0;
            for (let row = 0; row < 3; row++) {
                if (currentGrid[row][col] > maxInCol) maxInCol = currentGrid[row][col];
            }
            frontView[col] = maxInCol;
        }

        const sideView = [0, 0, 0];
        for (let row = 0; row < 3; row++) {
            let maxInRow = 0;
            for (let col = 0; col < 3; col++) {
                if (currentGrid[row][col] > maxInRow) maxInRow = currentGrid[row][col];
            }
            sideView[2 - row] = maxInRow; // Right side view mapping
        }

        return { top: topView, front: frontView, side: sideView };
    };

    const generateChallenge = () => {
        const challengeGrid = [
            [Math.floor(Math.random()*3), Math.floor(Math.random()*3), Math.floor(Math.random()*3)],
            [Math.floor(Math.random()*3), Math.floor(Math.random()*3), Math.floor(Math.random()*3)],
            [Math.floor(Math.random()*3), Math.floor(Math.random()*3), Math.floor(Math.random()*3)]
        ];
        // Ensure at least one block exists
        challengeGrid[1][1] = Math.max(1, challengeGrid[1][1]);

        setTargetViews(getViews(challengeGrid));
        setGrid(initialGrid);
        setMode('challenge');
        setFeedback(null);
    };

    const checkAnswer = () => {
        if (feedback === 'correct') return;
        const currentViews = getViews(grid);
        const isCorrect = 
            JSON.stringify(currentViews.top) === JSON.stringify(targetViews.top) &&
            JSON.stringify(currentViews.front) === JSON.stringify(targetViews.front) &&
            JSON.stringify(currentViews.side) === JSON.stringify(targetViews.side);
        
        if (isCorrect) {
            confetti();
            updateCoins(30);
            setFeedback('correct');
        } else {
            setFeedback('incorrect');
        }
    };

    const views = getViews(grid);

    return (
        <div className={styles.container}>
            <PageHeader title="쌓기나무 3D 시뮬레이터" />
            
            <div className={styles.intro}>
                <h3 className={styles.subtitle}>위, 앞, 옆에서 본 모양을 통해 입체도형의 구조를 완벽하게 파악해봐요!</h3>
                <div className={styles.nav}>
                    <Button onClick={() => { setMode('explore'); setFeedback(null); setTargetViews(null); setGrid(initialGrid); }} variant={mode === 'explore' ? 'primary' : 'secondary'}>🔍 자유 조립</Button>
                    <Button onClick={generateChallenge} variant={mode === 'challenge' ? 'primary' : 'secondary'}>🎯 모양 맞추기 챌린지</Button>
                </div>
            </div>

            <div className={styles.mainContent}>
                <div className={styles.builderArea}>
                    <h3>클릭하여 쌓기나무 쌓기 (최대 3층)</h3>
                    <IsometricBlocks grid={grid} onCellClick={handleGridClick} />
                    <div className={styles.padArea}>
                        <div className={styles.heightPad}>
                            {grid.map((row, r) => row.map((val, c) => (
                                <button
                                    key={`pad-${r}-${c}`}
                                    type="button"
                                    onClick={() => handleGridClick(r, c)}
                                    aria-label={`위에서 ${r + 1}번째 줄 ${c + 1}번째 칸, 지금 ${val}층`}
                                >
                                    {val}
                                </button>
                            )))}
                        </div>
                        <p>
                            칸마다 쌓은 층수예요. 가려진 칸은 여기를 눌러 쌓으세요.
                            <strong>쌓기나무 {grid.flat().reduce((sum, val) => sum + val, 0)}개</strong>
                        </p>
                    </div>
                    {mode === 'explore' && (
                        <Button onClick={() => setGrid(initialGrid)} variant="ghost" className={styles.clearBtn}>전체 지우기 🗑️</Button>
                    )}
                </div>

                <div className={styles.viewsArea}>
                    <h3>{mode === 'challenge' ? '🎯 목표 모양' : '👀 위, 앞, 옆에서 본 모양'}</h3>
                    <div className={styles.viewsContainer}>
                        <div className={styles.viewBox}>
                            <h4>위</h4>
                            <div className={styles.viewGridTop}>
                                {(mode === 'challenge' ? targetViews.top : views.top).map((row, r) => (
                                    row.map((val, c) => (
                                        <div key={`top-${r}-${c}`} className={`${styles.vCell} ${val ? styles.vFilled : ''}`}></div>
                                    ))
                                ))}
                            </div>
                        </div>

                        <div className={styles.viewBox}>
                            <h4>앞</h4>
                            <div className={styles.viewGridFront}>
                                {[2, 1, 0].map((h) => (
                                    [0, 1, 2].map((col) => {
                                        const tViews = mode === 'challenge' ? targetViews.front : views.front;
                                        return <div key={`front-${h}-${col}`} className={`${styles.vCell} ${tViews[col] > h ? styles.vFilledFront : ''}`}></div>
                                    })
                                ))}
                            </div>
                        </div>

                        <div className={styles.viewBox}>
                            <h4>옆 (오른쪽)</h4>
                            <div className={styles.viewGridFront}>
                                {[2, 1, 0].map((h) => (
                                    [0, 1, 2].map((col) => {
                                        const tViews = mode === 'challenge' ? targetViews.side : views.side;
                                        return <div key={`side-${h}-${col}`} className={`${styles.vCell} ${tViews[col] > h ? styles.vFilledSide : ''}`}></div>
                                    })
                                ))}
                            </div>
                        </div>
                    </div>

                    {mode === 'challenge' && (
                        <div className={styles.challengeControls}>
                            <Button onClick={checkAnswer} size="large" fullWidth variant="accent">정답 제출하기</Button>
                            
                            <AnimatePresence>
                                {feedback === 'correct' && (
                                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={styles.success}>
                                        🎉 완벽해요! 세 방향에서 본 모양이 모두 같아요! (+30 코인)
                                        <Button onClick={generateChallenge} variant="primary" style={{ marginTop: '10px' }}>다음 챌린지 👉</Button>
                                    </motion.div>
                                )}
                                {feedback === 'incorrect' && (
                                    <motion.div initial={{ x: -10 }} animate={{ x: [0, -10, 10, 0] }} className={styles.error}>
                                        모양이 다릅니다. 목표 모양을 다시 확인하고 쌓기나무를 고쳐 보세요!
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </div>
            <JsonLd data={generateCourseSchema("공간과 입체", "쌓기나무를 활용하여 공간 지각력과 입체도형의 개념을 배웁니다.")} />
        </div>
    );
};

export default BlockBuilder3D;
