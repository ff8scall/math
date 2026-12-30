import React from 'react';
import { Link } from 'react-router-dom';
import { getGradeUnits } from '../lessons/map';

import styles from './GradeSelection.module.css';

const GradeSelection = () => {
    const grades = [1, 2, 3, 4, 5, 6];

    const gradeDescriptions = {
        1: '수와 덧셈 시작!',
        2: '세 자리 수와 구구단',
        3: '분수와 나눗셈',
        4: '큰 수와 각도',
        5: '약수와 분수',
        6: '비와 비율'
    };

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>몇 학년 수학을 공부할까요? 🎒</h1>
            <p className={styles.subtitle}>자신의 학년을 선택하고 수학 여행을 떠나요!</p>

            <div className={styles.grid}>
                {grades.map((grade) => (
                    <Link
                        key={grade}
                        className={`${styles.card} ${styles.active}`}
                        to={`/grade/${grade}`}
                    >
                        <span className={styles.gradeNumber}>{grade}</span>
                        <span className={styles.gradeText}>학년</span>
                        <span className={styles.gradeDesc}>{gradeDescriptions[grade]}</span>
                    </Link>
                ))}
            </div>

            <section className={styles.units}>
                <h2>학년별로 배우는 단원</h2>
                <p>단원 이름을 누르면 그 단원의 수업과 연습 문제로 가요.</p>
                {grades.map((grade) => (
                    <div key={grade}>
                        <h3>{grade}학년</h3>
                        {[1, 2].map((semester) => (
                            <p key={semester}>
                                <strong>{semester}학기</strong>
                                {getGradeUnits(grade).filter((unit) => unit.semester === semester).map((unit) => <Link key={unit.title} to={unit.path}>{unit.title}</Link>)}
                            </p>
                        ))}
                    </div>
                ))}
            </section>
        </div>
    );
};

export default GradeSelection;
