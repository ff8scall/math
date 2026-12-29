import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Button from '../../common/Button';
import { JsonLd, generateCourseSchema } from '../../seo/JsonLd';
import PageHeader from '../../common/PageHeader';
import styles from './Cuboids5th.module.css';

const Cuboids5th = () => {
    const [l, setL] = useState(100); // Length
    const [w, setW] = useState(80);  // Width
    const [h, setH] = useState(60);  // Height
    const [rotate, setRotate] = useState({ x: -20, y: 35 });

    // Every face is centred on the same point, then pushed outwards
    const faceBox = (width, height) => ({ width, height, top: 0, left: 0, marginLeft: -width / 2, marginTop: -height / 2 });

    const edgeTotal = 4 * (l + w + h);

    return (
        <div className={styles.container}>
            <PageHeader />
            <header className={styles.header}>
                <h2 className={styles.title}>5학년 수학: 직육면체 원리 탐험</h2>
                <p className={styles.subtitle}>직육면체를 돌려 보며 면, 모서리, 꼭짓점을 알아봐요!</p>
            </header>

            <div className={styles.mainLayout}>
                <div className={styles.visualizer}>
                    <div className={styles.scene}>
                        <motion.div 
                            className={styles.cube}
                            animate={{ rotateX: rotate.x, rotateY: rotate.y }}
                            transition={{ type: 'spring', stiffness: 50 }}
                        >
                            {/* Faces */}
                            <div className={`${styles.face} ${styles.front}`} style={{ ...faceBox(l, h), transform: `translateZ(${w/2}px)` }}>앞</div>
                            <div className={`${styles.face} ${styles.back}`} style={{ ...faceBox(l, h), transform: `rotateY(180deg) translateZ(${w/2}px)` }}>뒤</div>
                            <div className={`${styles.face} ${styles.right}`} style={{ ...faceBox(w, h), transform: `rotateY(90deg) translateZ(${l/2}px)` }}>우</div>
                            <div className={`${styles.face} ${styles.left}`} style={{ ...faceBox(w, h), transform: `rotateY(-90deg) translateZ(${l/2}px)` }}>좌</div>
                            <div className={`${styles.face} ${styles.top}`} style={{ ...faceBox(l, w), transform: `rotateX(90deg) translateZ(${h/2}px)` }}>상</div>
                            <div className={`${styles.face} ${styles.bottom}`} style={{ ...faceBox(l, w), transform: `rotateX(-90deg) translateZ(${h/2}px)` }}>하</div>
                        </motion.div>
                    </div>

                    <div className={styles.rotationControls}>
                        <input type="range" min="-180" max="180" value={rotate.y} onChange={(e) => setRotate({...rotate, y: parseInt(e.target.value)})} />
                        <p>좌우로 돌리기</p>
                    </div>
                </div>

                <div className={styles.sidebar}>
                    <div className={styles.controlCard}>
                        <h3>📏 크기 조절 (cm)</h3>
                        <div className={styles.inputItem}>
                            <label>가로: {l}</label>
                            <input type="range" min="40" max="150" value={l} onChange={(e) => setL(parseInt(e.target.value))} />
                        </div>
                        <div className={styles.inputItem}>
                            <label>세로: {w}</label>
                            <input type="range" min="40" max="150" value={w} onChange={(e) => setW(parseInt(e.target.value))} />
                        </div>
                        <div className={styles.inputItem}>
                            <label>높이: {h}</label>
                            <input type="range" min="40" max="150" value={h} onChange={(e) => setH(parseInt(e.target.value))} />
                        </div>
                    </div>

                    <div className={styles.statsCard}>
                        <h3>📐 계산 결과</h3>
                        <p>모든 모서리의 길이의 합: <strong>{edgeTotal.toLocaleString()} cm</strong></p>
                        <p>길이가 같은 모서리가 4개씩 3묶음이에요. ({l} + {w} + {h}) × 4</p>
                        <p>입체도형 요소:</p>
                        <ul>
                            <li>면의 개수: <strong>6개</strong></li>
                            <li>모서리의 개수: <strong>12개</strong></li>
                            <li>꼭짓점의 개수: <strong>8개</strong></li>
                        </ul>
                    </div>
                    
                    <div className={styles.proTip}>
                        💡 <strong>직육면체 팁:</strong> 마주 보는 두 면은 서로 평행하고 크기가 같아요!
                    </div>
                </div>
            </div>
            <JsonLd data={generateCourseSchema("직육면체", "직육면체의 구성 요소와 성질을 입체적으로 배웁니다.")} />
        </div>
    );
};

export default Cuboids5th;
