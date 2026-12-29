import React, { useState, useEffect, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';
import PageHeader from '../../common/PageHeader';
import Button from '../../common/Button';
import { JsonLd, generateCourseSchema } from '../../seo/JsonLd';
import styles from './CompassSimulator.module.css';

const LEG_LENGTH = 130;

const CompassSimulator = () => {
    const [radius, setRadius] = useState(100);
    const [isDrawing, setIsDrawing] = useState(false);
    const [progress, setProgress] = useState(0); // 0 to 1
    const [showRadius, setShowRadius] = useState(true);

    const canvasSize = 500;
    const center = { x: canvasSize / 2, y: canvasSize / 2 };

    const drawCircle = async () => {
        setIsDrawing(true);
        setProgress(0);
        
        let start = null;
        const duration = 2000;

        const animate = (timestamp) => {
            if (!start) start = timestamp;
            const elapsed = timestamp - start;
            const p = Math.min(1, elapsed / duration);
            setProgress(p);

            if (p < 1) {
                requestAnimationFrame(animate);
            } else {
                setIsDrawing(false);
            }
        };

        requestAnimationFrame(animate);
    };

    const currentAngle = progress * 360;
    const rad = (currentAngle - 90) * (Math.PI / 180);
    const pencilX = center.x + radius * Math.cos(rad);
    const pencilY = center.y + radius * Math.sin(rad);

    // Both legs keep their length, so opening them wider brings the handle closer to the paper line
    const hinge = { x: center.x + Math.sqrt(LEG_LENGTH ** 2 - (radius / 2) ** 2), y: center.y - radius / 2 };

    // Path for the traced circle
    const pathData = Array.from({ length: Math.floor(progress * 100) + 1 }).map((_, i) => {
        const a = (i / 100) * 360;
        const r = (a - 90) * (Math.PI / 180);
        const x = center.x + radius * Math.cos(r);
        const y = center.y + radius * Math.sin(r);
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');

    return (
        <div className={styles.container}>
            <PageHeader title="마법의 컴퍼스 나라" />

            <div className={styles.card}>
                <div className={styles.overlay}>
                    <h4>📏 컴퍼스의 비밀</h4>
                    <p>컴퍼스의 침(중심)을 고정하고 다리를 벌려 빙글 돌리면, 모든 곳의 거리가 똑같은 <strong>원</strong>이 그려져요!</p>
                </div>

                <div className={styles.canvasArea}>
                    <svg viewBox={`0 0 ${canvasSize} ${canvasSize}`} role="img" aria-label={`반지름이 ${(radius / 20).toFixed(1)}cm인 원`}>
                        {/* 20 units are 1 cm */}
                        <defs>
                            <pattern id="compass-grid" width="20" height="20" x="10" y="10" patternUnits="userSpaceOnUse">
                                <path d="M 20 0 H 0 V 20" fill="none" stroke="#edf2f7" />
                            </pattern>
                        </defs>
                        <rect width={canvasSize} height={canvasSize} fill="url(#compass-grid)" />
                        {/* The traced circle path */}
                        <path 
                            d={progress === 1 ? `M ${center.x} ${center.y - radius} A ${radius} ${radius} 0 1 1 ${center.x - 0.01} ${center.y - radius} Z` : pathData} 
                            className={styles.pencilPath} 
                        />
                        
                        {/* Center Point (Pin) */}
                        <circle cx={center.x} cy={center.y} r="4" className={styles.centerPoint} />
                        
                        {/* Radius Preview Line */}
                        {showRadius && (
                            <line 
                                x1={center.x} y1={center.y} 
                                x2={pencilX} y2={pencilY} 
                                className={styles.radiusLine}
                            />
                        )}

                        {/* Compass Visual Representation */}
                        <g transform={`rotate(${currentAngle} ${center.x} ${center.y})`}>
                            {/* Needle leg */}
                            <line x1={hinge.x} y1={hinge.y} x2={center.x} y2={center.y} stroke="#4a5568" strokeWidth="5" strokeLinecap="round" />
                            {/* Pencil leg */}
                            <line x1={hinge.x} y1={hinge.y} x2={center.x} y2={center.y - radius} stroke="#ed8936" strokeWidth="5" strokeLinecap="round" />
                            <circle cx={center.x} cy={center.y - radius} r="5" fill="var(--primary)" />
                            {/* Handle */}
                            <line x1={hinge.x} y1={hinge.y} x2={hinge.x + 24} y2={hinge.y} stroke="#718096" strokeWidth="8" strokeLinecap="round" />
                            <circle cx={hinge.x} cy={hinge.y} r="10" fill="#718096" />
                        </g>
                    </svg>
                </div>

                <div className={styles.controls}>
                    <div className={styles.stats}>
                        <div className={styles.statItem}>
                            <span className={styles.statLabel}>반지름 (컴퍼스 벌린 너비)</span>
                            <span className={styles.statValue}>{(radius / 20).toFixed(1)} cm</span>
                        </div>
                    </div>

                    <div className={styles.sliderGroup}>
                        <input 
                            type="range" min="40" max="200" step="10" value={radius} aria-label="컴퍼스를 벌린 너비"
                            onChange={(e) => {
                                setRadius(parseInt(e.target.value));
                                setProgress(0); // Reset drawing when radius changes
                            }}
                            className={styles.slider}
                            disabled={isDrawing}
                        />
                    </div>

                    <div className={styles.btnGroup}>
                        <Button 
                            onClick={drawCircle} 
                            disabled={isDrawing}
                            variant="primary"
                            size="large"
                        >
                            {progress === 1 ? '다시 그리기' : '원 그리기 ✨'}
                        </Button>
                    </div>
                </div>
            </div>

            <JsonLd data={generateCourseSchema("초등 3학년 원과 컴퍼스", "컴퍼스를 이용해 원을 그리는 과정을 시뮬레이션하며 원의 중심과 반지름의 정의를 이해합니다.")} />
        </div>
    );
};

export default CompassSimulator;
