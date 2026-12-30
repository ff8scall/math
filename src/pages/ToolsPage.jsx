import React from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import { lessonTools, mathTools } from '../data/mathTools';
import info from './InfoPage.module.css';
import styles from './ToolsPage.module.css';

const Card = ({ path, icon, title, description, grades }) => (
    <Link to={path} className={styles.toolCard}>
        <span className={styles.toolIcon} aria-hidden="true">{icon}</span>
        <strong>{title}</strong>
        <span>{description}</span>
        {grades && <span>{grades}</span>}
    </Link>
);

const ToolsPage = () => (
    <div className={info.container}>
        <PageHeader />
        <p className={info.lead}>
            교구를 사지 않아도 컴퓨터, 태블릿, 휴대폰에서 바로 만져 볼 수 있어요. 설치와 가입 없이 무료입니다.
        </p>
        <section>
            <h2>모양을 만드는 교구</h2>
            <div className={styles.toolGrid}>
                {mathTools.filter((tool) => !tool.isCalculator).map((tool) => <Card key={tool.path} {...tool} />)}
            </div>
        </section>
        <section style={{ margin: '32px 0' }}>
            <h2>풀이를 보여 주는 계산기</h2>
            <div className={styles.toolGrid}>
                {mathTools.filter((tool) => tool.isCalculator).map((tool) => <Card key={tool.path} {...tool} />)}
            </div>
        </section>
        <section style={{ margin: '32px 0' }}>
            <h2>단원 속 교구</h2>
            <div className={styles.toolGrid}>
                {lessonTools.map(([path, icon, title, description]) => (
                    <Card key={path} path={path} icon={icon} title={title} description={description} grades={`${path.split('/')[2]}학년`} />
                ))}
            </div>
        </section>
        <section className={info.section}>
            <h2>교실과 집에서 쓰는 방법</h2>
            <ul>
                <li>칠교판, 점판, 전개도 접기의 "큰 화면"을 누르면 교구만 화면에 가득 차서 텔레비전이나 전자 칠판으로 함께 보기 좋습니다.</li>
                <li>만든 모양은 링크로 복사해 보낼 수 있습니다. 링크를 열면 같은 모양에서 시작합니다.</li>
                <li>손가락, 마우스, 키보드로 모두 움직일 수 있습니다.</li>
            </ul>
            <p>종이로 만들고 싶다면 <Link to="/worksheets/tangram">칠교놀이 도안</Link>, <Link to="/worksheets/nets">전개도 도안</Link>, <Link to="/worksheets/tessellation">테셀레이션 도안</Link>을 인쇄하세요.</p>
            <p>손으로 만져 본 다음에는 <Link to="/worksheets">단원별 학습지</Link>로 연습해 보세요.</p>
        </section>
    </div>
);

export default ToolsPage;
