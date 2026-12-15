import React from 'react';
import { Link } from 'react-router-dom';
import Button from './Button';
import BackupSection from './BackupSection';
import { getWeeklyReport } from '../../utils/storage/learningReport';
import { redeemCoupon } from '../../utils/storage/storageManager';
import styles from './ParentDashboard.module.css';

const ParentDashboard = ({ userData }) => {
    const report = getWeeklyReport(userData.learningLog);
    const busiest = Math.max(1, ...report.days.map((d) => d.correct));
    const coupons = [...userData.coupons].reverse();

    return (
        <div className={styles.container}>
            <p className={styles.lead}>
                최근 7일 동안 이 기기의 이 브라우저에서 푼 문제만 모아 보여 줍니다. 기록은 서버로 보내지 않습니다.
            </p>

            <div className={styles.statsSummary}>
                <div className={styles.statCard}>
                    <span className={styles.statLabel}>맞힌 문제</span>
                    <span className={styles.statValue}>{report.correct}개</span>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statLabel}>공부한 날</span>
                    <span className={styles.statValue}>7일 중 {report.activeDays}일</span>
                </div>
            </div>

            {report.units.length === 0 ? (
                <section className={styles.section}>
                    <h2>아직 기록이 없어요</h2>
                    <p>학습 도구나 퀴즈에서 문제를 맞히면 여기에 쌓입니다. <Link to="/grade-selection">학년을 골라 시작해 보세요.</Link></p>
                </section>
            ) : (
                <>
                    <section className={styles.section}>
                        <h2>날짜별로 맞힌 문제</h2>
                        <ol className={styles.bars}>
                            {report.days.map((day) => (
                                <li key={day.key}>
                                    <span className={styles.barValue}>{day.correct}</span>
                                    <span className={styles.bar} style={{ height: `${day.correct * 100 / busiest}px` }} />
                                    <span className={styles.barLabel}>{day.label}</span>
                                </li>
                            ))}
                        </ol>
                    </section>

                    {report.weakUnits.length > 0 && (
                        <section className={styles.section}>
                            <h2>다시 보면 좋은 단원</h2>
                            <p>5문제 이상 풀었고 정답률이 70%보다 낮은 단원입니다.</p>
                            <ul className={styles.unitList}>
                                {report.weakUnits.map((u) => (
                                    <li key={u.unit}><Link to={u.path}>{u.title}</Link><span>정답률 {u.accuracy}%</span></li>
                                ))}
                            </ul>
                        </section>
                    )}

                    <section className={styles.section}>
                        <h2>단원별 기록</h2>
                        <ul className={styles.unitList}>
                            {report.units.map((u) => (
                                <li key={u.unit}>
                                    <Link to={u.path}>{u.title}</Link>
                                    <span>맞힌 문제 {u.correct}개{u.accuracy !== null && `, 정답률 ${u.accuracy}%`}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </>
            )}

            {coupons.length > 0 && (
                <section className={styles.section}>
                    <h2>아이가 산 쿠폰</h2>
                    <ul className={styles.unitList}>
                        {coupons.map((c) => (
                            <li key={c.code}>
                                <div>{c.name}<small className={styles.couponCode}>{c.date} · {c.code}</small></div>
                                {c.used ? <span>사용 완료</span> : <Button size="small" variant="outline" onClick={() => redeemCoupon(c.code)}>사용했어요</Button>}
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <BackupSection />
        </div>
    );
};

export default ParentDashboard;
