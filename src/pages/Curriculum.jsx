import React from 'react';
import { useParams, Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import { useUser } from '../context/UserContext';
import { curriculumData } from '../data/curriculum';
import { getLessonTopics } from '../data/quizTopics';
import { getUnitProgress } from '../utils/storage/learningReport';
import styles from './Curriculum.module.css';

const MASTERED = 20;

const UnitCard = ({ unit, gradeId, solved }) => {
    const [topic] = getLessonTopics(unit.link);
    const correct = getUnitProgress(solved, unit.link);
    return (
        <div className={styles.topicCard}>
            <Link to={unit.link} className={styles.unitLink}>
                <h3 className={styles.topicTitle}>{unit.title}</h3>
                <p className={styles.topicDesc}>{unit.description}</p>
            </Link>
            {correct > 0 && (
                <p className={styles.unitProgress}>{correct >= MASTERED ? '🏅 ' : '⭐ '}맞힌 문제 {correct}개</p>
            )}
            <div className={styles.unitActions}>
                <Link to={unit.link} className={styles.playButton} aria-label={`${unit.title} 원리 보기`}>원리 보기</Link>
                {topic && (
                    <>
                        <Link to={`/grade/${gradeId}/quiz?topic=${topic.id}`} aria-label={`${unit.title} 퀴즈`}>퀴즈</Link>
                        <Link to={`/grade/${gradeId}/worksheet/${topic.id}`} aria-label={`${unit.title} 학습지`}>학습지</Link>
                    </>
                )}
            </div>
        </div>
    );
};

const Curriculum = ({ gradeId: propGradeId }) => {
    const { gradeId: paramGradeId } = useParams();
    const gradeId = propGradeId || paramGradeId;
    const { userData } = useUser();

    const currentCurriculum = curriculumData[gradeId] || { semesters: [], tools: [] };

    // 도구를 카테고리별로 분리
    const practiceTools = currentCurriculum.tools?.filter(t => t.category === 'practice') || [];
    const printTools = currentCurriculum.tools?.filter(t => t.category === 'print') || [];

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <PageHeader title={`${gradeId}학년 수학 탐험 지도 🗺️`} />
            </div>

            <div className={styles.content}>
                {/* 배우기 - 단원 */}
                {currentCurriculum.semesters && currentCurriculum.semesters.map((sem, index) => (
                    <section key={index} className={styles.semesterSection}>
                        <h2 className={styles.semesterTitle}>{sem.semester}학기</h2>
                        <div className={styles.topicGrid}>
                            {sem.topics.map((topic) => (
                                <UnitCard key={topic.id} unit={topic} gradeId={gradeId} solved={userData.solved} />
                            ))}
                        </div>
                    </section>
                ))}

                {/* 연습하기 */}
                {practiceTools.length > 0 && (
                    <section className={styles.semesterSection}>
                        <h2 className={styles.semesterTitle}>🎮 연습하기</h2>
                        <div className={styles.topicGrid}>
                            {practiceTools.map((tool) => (
                                <Link
                                    key={tool.id}
                                    to={tool.link}
                                    className={`${styles.topicCard} ${styles.toolCard}`}
                                >
                                    <h3 className={styles.topicTitle}>{tool.title}</h3>
                                    <p className={styles.topicDesc}>{tool.description}</p>
                                    <span className={styles.playButton}>시작하기 ▶</span>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* 종이로 풀기 */}
                {printTools.length > 0 && (
                    <section className={styles.semesterSection}>
                        <h2 className={styles.semesterTitle}>🖨️ 종이로 풀기</h2>
                        <div className={styles.topicGrid}>
                            {printTools.map((tool) => (
                                <Link
                                    key={tool.id}
                                    to={tool.link}
                                    className={`${styles.topicCard} ${styles.toolCard}`}
                                >
                                    <h3 className={styles.topicTitle}>{tool.title}</h3>
                                    <p className={styles.topicDesc}>{tool.description}</p>
                                    <span className={styles.playButton}>출력하기 ▶</span>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {/* SEO 및 정보성 콘텐츠 섹션 추가 */}
            <div className={styles.seoSection}>
                <section className={styles.guideCard}>
                    <h2 className={styles.guideTitle}>💡 {gradeId}학년 수학, 무엇을 어떻게 배울까요?</h2>
                    <div className={styles.guideContent}>
                        <p>
                            초등학교 {gradeId}학년 과정은 수학적 사고력의 기초를 다지는 매우 중요한 시기입니다. 
                            매쓰 펫토리에서는 공식을 단순히 암기하는 것이 아니라, 시각적 시뮬레이션과 
                            인터랙티브 활동을 통해 수의 원리를 몸소 체험하며 배울 수 있도록 설계되었습니다.
                        </p>
                        <p>
                            <strong>주요 학습 목표:</strong><br />
                            {gradeId === '1' && "100까지의 수 개념을 완벽히 이해하고, 모으기와 가르기를 통해 덧셈과 뺄셈의 기초를 형성합니다."}
                            {gradeId === '2' && "자릿값의 원리를 바탕으로 세 자리 수와 네 자리 수를 이해하며, 구구단을 통해 곱셈의 기초를 마스터합니다."}
                            {gradeId === '3' && "분수와 소수의 탄생 원리를 깨닫고, 나눗셈의 의미를 구체물 조작을 통해 정확히 파악합니다."}
                            {gradeId === '4' && "만, 억, 조 단위의 큰 수를 자신 있게 다루며, 각도와 도형의 이동을 통해 공간 지각력을 극대화합니다."}
                            {gradeId === '5' && "약수와 배수의 관계를 탐구하고, 분수의 약분과 통분을 통해 중등 수학으로 가는 중간 다리를 놓습니다."}
                            {gradeId === '6' && "비와 비율, 백분율의 실생활 활용 능력을 기르고, 입체도형의 부피와 겉넓이를 구하며 초등 수학을 총정리합니다."}
                        </p>
                        <p>
                            <strong>부모님을 위한 가이드:</strong><br />
                            수학은 단계별 학습이 중요한 과목입니다. 아이가 특정 단원을 어려워한다면, 
                            매쓰 펫토리의 시각화 도구를 활용해 원리부터 다시 차근차근 짚어주는 것이 좋습니다. 
                            공부가 끝난 후에는 펫에게 먹이를 주거나 방을 꾸미는 활동을 통해 
                            학습에 대한 긍정적인 보상을 제공해주세요.
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Curriculum;
