import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { checkDailyReset } from '../utils/storage/storageManager';
import { useUser } from '../context/UserContext';
import BadgeInventory from '../components/common/BadgeInventory';
import PetWidget from '../components/common/PetWidget';
import DailyQuestWidget from '../components/common/DailyQuestWidget';
import { JsonLd } from '../components/seo/JsonLd';
import { mathTools } from '../data/mathTools';
import styles from './HomePage.module.css';

const GRADES = [
    [1, '수와 덧셈, 뺄셈'],
    [2, '세 자리 수와 구구단'],
    [3, '분수와 나눗셈'],
    [4, '큰 수와 각도'],
    [5, '약수와 배수, 넓이'],
    [6, '비와 비율, 원'],
];

const POPULAR_TOOLS = [
    ['/grade/6/block-builder', '🧊', '쌓기나무 시뮬레이터', '쌓고 돌려 보며 위, 앞, 옆 모양 찾기'],
    ['/grade/2/multiplication', '✖️', '구구단 익히기', '2단부터 9단까지 연습하기'],
    ['/grade/3/fraction', '🍕', '분수 피자', '피자를 나누며 분수의 뜻 알기'],
    ['/grade/4/angles', '📐', '각도기 연습', '각도기를 대고 각의 크기 재기'],
    ['/grade/5/factors-multiples', '⚙️', '약수와 배수', '두 수의 공약수와 공배수 찾기'],
    ['/grade/6/circle-area', '⭕', '원의 넓이', '원을 잘라 넓이 공식 알아내기'],
];

const globalSchema = [
    {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "매쓰 펫토리",
        "alternateName": "Math Petory",
        "url": "https://math.lego-sia.com/",
        "inLanguage": "ko"
    },
    {
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "매쓰 펫토리",
        "url": "https://math.lego-sia.com",
        "logo": "https://math.lego-sia.com/favicon.png",
        "description": "초등 1학년부터 6학년까지의 수학을 직접 만져 보며 배우는 무료 학습 사이트"
    }
];

const HomePage = () => {
    const { userData: data } = useUser();

    useEffect(() => {
        checkDailyReset();
    }, []);

    return (
        <div className={styles.container}>
            <JsonLd data={globalSchema} />

            <header className={styles.hero}>
                <h1 className={styles.title}>직접 만져 보며 배우는 초등 수학</h1>
                <p className={styles.subtitle}>
                    1학년부터 6학년까지, 눈으로 보고 손으로 움직이며 원리를 익혀요. 가입 없이 모두 무료예요.
                </p>
                {data.lastLearned && (
                    <Link to={data.lastLearned.path} className={styles.continueButton}>
                        이어서 하기: {data.lastLearned.title} ➔
                    </Link>
                )}
                <nav className={styles.gradeGrid} aria-label="학년 고르기">
                    {GRADES.map(([grade, topics]) => (
                        <Link key={grade} to={`/grade/${grade}`} className={styles.gradeCard}>
                            <strong>{grade}학년</strong>
                            <span>{topics}</span>
                        </Link>
                    ))}
                </nav>
            </header>

            <section className={styles.section}>
                <h2>많이 찾는 학습 도구</h2>
                <div className={styles.toolGrid}>
                    {POPULAR_TOOLS.map(([path, icon, name, desc]) => (
                        <Link key={path} to={path} className={styles.toolCard}>
                            <span className={styles.toolIcon} aria-hidden="true">{icon}</span>
                            <strong>{name}</strong>
                            <span>{desc}</span>
                        </Link>
                    ))}
                </div>
            </section>

            <section className={styles.section}>
                <h2>온라인 수학 교구</h2>
                <p>손으로 옮기고 돌리고 접어 보세요. 큰 화면으로 함께 볼 수도 있어요.</p>
                <div className={styles.toolGrid}>
                    {mathTools.map(({ path, icon, title, description }) => (
                        <Link key={path} to={path} className={styles.toolCard}>
                            <span className={styles.toolIcon} aria-hidden="true">{icon}</span>
                            <strong>{title}</strong>
                            <span>{description}</span>
                        </Link>
                    ))}
                </div>
                <p><Link to="/tools" className={styles.allSheets}>교구 모두 보기 ➔</Link></p>
            </section>

            <section className={styles.section}>
                <h2>무료 수학 학습지</h2>
                <p>누를 때마다 새 문제가 나옵니다. 정답지까지 인쇄하거나 PDF로 저장할 수 있어요.</p>
                <Link to="/worksheets" className={styles.allSheets}>단원별 학습지 모두 보기 ➔</Link>
                <div className={styles.sheetGrid}>
                    {GRADES.map(([g]) => (
                        <div key={g} className={styles.sheetRow}>
                            <strong>{g}학년</strong>
                            <Link to={`/grade/${g}/worksheet`} aria-label={`${g}학년 연산 학습지`}>연산 학습지</Link>
                            <Link to={`/grade/${g}/word-problem-worksheet`} aria-label={`${g}학년 문장제 학습지`}>문장제 학습지</Link>
                        </div>
                    ))}
                </div>
            </section>

            <section className={styles.section}>
                <h2>나의 수학 친구</h2>
                <p>문제를 맞히면 코인이 쌓여요. 코인으로 펫을 데려오고 방을 꾸며 보세요.</p>
                <div className={styles.dashboardGrid}>
                    <div className={styles.column}>
                        <PetWidget selectedPet={data.selectedPet} activeBuffs={data.activeBuffs} />
                        <div className={styles.statsCard}>
                            <strong>Lv. {data.level}</strong>
                            <div className={styles.xpBar}>
                                <div className={styles.xpProgress} style={{ width: `${(data.xp % 1000) / 10}%` }} />
                            </div>
                            <span className={styles.xpLabel}>다음 레벨까지 {1000 - data.xp % 1000} XP</span>
                        </div>
                        <div className={styles.linkList}>
                            <Link to="/review">📒 오답 노트{data.wrongNotes.length > 0 && ` (${data.wrongNotes.length})`}</Link>
                            <Link to="/myroom">🏠 내 방 꾸미기</Link>
                            <Link to="/shop">🏪 상점</Link>
                            <Link to="/parent">📋 학부모 학습 기록</Link>
                        </div>
                    </div>
                    <div className={styles.column}>
                        <DailyQuestWidget />
                        <BadgeInventory ownedBadges={data.badges} />
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
