import React, { useEffect } from 'react';
import { Link, useLocation, useNavigationType } from 'react-router-dom';
import { getLessonTitle } from '../../data/curriculum';
import { updateLastLearned } from '../../utils/storage/storageManager';
import NavigationBar from './NavigationBar';
import SEOHead from '../seo/SEOHead';
import PlaySection from '../play/PlaySection';
import PageGuide from '../common/PageGuide';
import styles from './MainLayout.module.css';

const MainLayout = ({ children }) => {
    const { pathname, search } = useLocation();
    const navigationType = useNavigationType();

    // A new page starts at the top; "back" keeps the position the browser restores
    useEffect(() => {
        if (navigationType !== 'POP') window.scrollTo(0, 0);
    }, [pathname, search, navigationType]);

    // Lets the home page offer to continue with the last lesson
    useEffect(() => {
        const path = pathname.replace(/\/+$/, '');
        const title = getLessonTitle(path);
        if (title) updateLastLearned(path, `${path.split('/')[2]}학년 ${title}`);
    }, [pathname]);

    return (
        <div className={styles.container}>
            <SEOHead />
            <NavigationBar />
            <main className={styles.mainContent}>
                {children}
                <PlaySection path={pathname.replace(/\/+$/, '')} />
                <PageGuide />
            </main>
            <footer className={styles.footer}>
                <div className={styles.footerLinks}>
                    {[1, 2, 3, 4, 5, 6].map(grade => (
                        <Link key={grade} to={`/grade/${grade}`}>{grade}학년 수학</Link>
                    ))}
                </div>
                <div className={styles.footerLinks}>
                    <Link to="/tools">온라인 교구관</Link>
                    <Link to="/worksheets">무료 학습지</Link>
                    <Link to="/about">사용 안내</Link>
                    <Link to="/parent">학부모 학습 기록</Link>
                    <Link to="/privacy">개인정보 안내</Link>
                </div>
                <div className={styles.footerLinks}>
                    <a href="https://tool.lego-sia.com/">무료 온라인 도구 (Tool Hive)</a>
                    <a href="https://tool.lego-sia.com/association-quiz">연상 퀴즈</a>
                    <a href="https://lego-sia.com/">lego-sia.com</a>
                </div>
                <p>© 2026 매쓰 펫토리. 부모님과 함께 재미있게 배워요!</p>
            </footer>
        </div>
    );
};


export default MainLayout;
