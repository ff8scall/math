import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { seoData } from '../../data/seoData';
import { getPlayPath } from '../../problems/paths';
import { JsonLd, generateBreadcrumbSchema } from '../seo/JsonLd';
import UnitLessons from '../lesson/Path';
import styles from './PageHeader.module.css';

const PageHeader = ({ title: propTitle }) => {
    const location = useLocation();
    const currentPath = location.pathname.replace(/\/+$/, '') || '/';
    // Grade routes are nested without a param, so read the grade from the URL
    const gradeId = currentPath.match(/^\/grade\/([1-6])(?:\/|$)/)?.[1];
    const isGradePage = currentPath === `/grade/${gradeId}`;
    const isTool = currentPath.startsWith('/tools/');
    const isPaper = currentPath.startsWith('/worksheets/');
    const parentPath = isTool ? '/tools' : isPaper ? '/worksheets' : gradeId && !isGradePage ? `/grade/${gradeId}` : '/';

    // Find centralized data
    const routeData = seoData.find(item => item.path === currentPath) || {};

    // Determine Grade Label
    const gradeLabel = gradeId ? `${gradeId}학년` : null;

    // Determine Title
    // If routeData.title is "4학년 수학: 수조 단위 큰 수", let's clean it up to just topic
    const rawTitle = propTitle || routeData.h1 || routeData.title || "매쓰 펫토리";
    const cleanedTitle = rawTitle.includes(': ') ? rawTitle.split(': ')[1] : rawTitle;

    // Build Breadcrumbs for SEO
    const breadcrumbs = [
        { name: "홈", item: "/" }
    ];
    if (gradeId) {
        breadcrumbs.push({ name: `${gradeId}학년`, item: `/grade/${gradeId}` });
    }
    if (isTool) {
        breadcrumbs.push({ name: '교구관', item: '/tools' });
    }
    if (isPaper) {
        breadcrumbs.push({ name: '학습지', item: '/worksheets' });
    }
    if (!isGradePage) {
        breadcrumbs.push({ name: cleanedTitle, item: currentPath });
    }

    return (
        <div className={styles.header}>
            <JsonLd data={generateBreadcrumbSchema(breadcrumbs)} />
            
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
                {breadcrumbs.map((crumb, index) => (
                    <React.Fragment key={crumb.item}>
                        <Link to={crumb.item} className={styles.breadcrumbLink}>
                            {crumb.name}
                        </Link>
                        {index < breadcrumbs.length - 1 && <span className={styles.separator}>/</span>}
                    </React.Fragment>
                ))}
            </nav>

            <div className={styles.topRow}>
                <Link to={parentPath} className={styles.backLink}>
                    <ChevronLeft size={20} />
                    <span>돌아가기</span>
                </Link>
                {getPlayPath(currentPath) && <a href="#play" className={styles.playLink}>✏️ 문제 풀기</a>}
                {gradeLabel && <span className={styles.gradeBadge}>{gradeLabel}</span>}
            </div>
            <h1 className={styles.title}>{cleanedTitle}</h1>
            <div className={styles.divider}></div>
            <UnitLessons path={currentPath} />
        </div>
    );
};

export default PageHeader;
