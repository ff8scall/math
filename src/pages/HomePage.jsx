import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { checkDailyReset, getDueLessons, setGrade } from '../utils/storage/storageManager';
import { useUser } from '../context/UserContext';
import { pickLesson } from '../lessons/map';
import Pet from '../components/lesson/Pet';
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
    { '@context': 'https://schema.org', '@type': 'WebSite', name: '매쓰 펫토리', alternateName: 'Math Petory', url: 'https://math.lego-sia.com/', inLanguage: 'ko' },
    {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: '매쓰 펫토리',
        url: 'https://math.lego-sia.com',
        logo: 'https://math.lego-sia.com/favicon.png',
        description: '초등 1학년부터 6학년까지의 수학을 차시별 수업으로 혼자 배우는 무료 학습 사이트',
    },
];

const Tools = ({ items }) => (
    <div className={styles.toolGrid}>
        {items.map(([path, icon, name, description]) => <Link key={path} to={path}><span aria-hidden="true">{icon}</span> {name}{description && <small>{description}</small>}</Link>)}
    </div>
);

const HomePage = () => {
    const { userData: data } = useUser();
    useEffect(() => { checkDailyReset(); }, []);

    const lesson = data.grade && pickLesson(data.grade, data.lessons);
    const due = getDueLessons(data.lessons).length;
    const passed = Object.values(data.lessons).filter(({ state }) => state === 'passed').length;

    return (
        <div className={styles.container}>
            <JsonLd data={globalSchema} />
            <header className={styles.hero}>
                <Pet isLarge />
                <h1>혼자서도 끝까지, 초등 수학 수업</h1>
                {lesson ? (
                    <>
                        <Link to={lesson.key} state={{ isStarted: true }} className={styles.startButton}>
                            ▶ 오늘 수업 시작
                            <small>{data.grade}학년 {lesson.unit.title}: {lesson.title}</small>
                        </Link>
                        <p>{passed > 0 ? `지금까지 수업 ${passed}개를 통과했어요.` : '한 수업은 5~8분이면 끝나요.'}{due > 0 && ` 오늘은 배운 것도 하나 다시 물어볼게요.`}</p>
                        <Link to={`/grade/${data.grade}`} className={styles.pathLink}>{data.grade}학년 길 보기</Link>
                    </>
                ) : <p>몇 학년인가요? 학년을 누르면 첫 수업을 골라 줄게요. 가입 없이 모두 무료예요.</p>}
            </header>

            <nav className={styles.grades} aria-label="학년 고르기">
                {GRADES.map(([grade, topics]) => (
                    <Link key={grade} to={`/grade/${grade}`} onClick={() => setGrade(grade)} className={grade === data.grade ? styles.mine : ''}>
                        <strong>{grade}학년</strong>
                        <span>{topics}</span>
                    </Link>
                ))}
            </nav>

            <section className={styles.section}>
                <h2>이렇게 배워요</h2>
                <ol className={styles.how}>
                    <li><strong>해 보기</strong> 그림을 눌러 보며 먼저 생각해요.</li>
                    <li><strong>알아보기</strong> 그림과 식을 한 장면씩 보여 줘요.</li>
                    <li><strong>같이 풀기</strong> 빈칸을 하나씩 채워요.</li>
                    <li><strong>혼자 풀기</strong> 다섯 문제 중 네 개를 맞히면 통과예요. 틀리면 작은 질문으로 나눠 줘요.</li>
                </ol>
            </section>

            <section className={styles.section}>
                <h2>많이 찾는 교구</h2>
                <Tools items={[...POPULAR_TOOLS, ...mathTools.map(({ path, icon, title, description }) => [path, icon, title, description])].filter(([path], i, all) => all.findIndex(([other]) => other === path) === i)} />
            </section>

            <section className={styles.section}>
                <h2>무료 수학 학습지</h2>
                <p>누를 때마다 새 문제가 나와요. 정답지까지 인쇄하거나 PDF로 저장할 수 있어요.</p>
                <ul className={styles.sheets}>
                    {GRADES.map(([g]) => (
                        <li key={g}>
                            <strong>{g}학년</strong>
                            <Link to={`/grade/${g}/worksheet`} aria-label={`${g}학년 연산 학습지`}>연산 학습지</Link>
                            <Link to={`/grade/${g}/word-problem-worksheet`} aria-label={`${g}학년 문장제 학습지`}>문장제 학습지</Link>
                        </li>
                    ))}
                </ul>
                <p><Link to="/worksheets" className={styles.pathLink}>단원별 학습지 모두 보기</Link></p>
            </section>

            <section className={styles.section}>
                <h2>부모님께</h2>
                <p>교육부 2022 개정 교육과정의 성취기준에 맞추어 1학년부터 6학년까지 단원과 차시 순서대로 만들었어요. 아이가 틀리면 답을 바로 알려 주지 않고 왜 틀렸는지 말해 준 다음, 작은 질문으로 나누어 다시 풀게 해요.</p>
                <p>통과한 수업은 1일, 7일, 30일 뒤에 한 문제씩 다시 물어봐요. 어느 수업에서 막혔는지는 부모님 화면에서 볼 수 있어요. 학습 기록은 지금 쓰는 기기에만 저장돼요.</p>
            </section>

            <section className={styles.section}>
                <h2>더 보기</h2>
                <Tools items={[
                    ['/worksheets', '🖨️', '무료 학습지'],
                    ['/tools', '🧰', '교구 모두 보기'],
                    ['/review', '📒', `오답 노트${data.wrongNotes.length > 0 ? ` (${data.wrongNotes.length})` : ''}`],
                    ['/myroom', '🏠', '내 방 꾸미기'],
                    ['/shop', '🏪', '펫 상점'],
                    ['/parent', '📋', '부모님 화면'],
                ]} />
            </section>
        </div>
    );
};

export default HomePage;
