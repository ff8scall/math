import React from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import { CONTACT_EMAIL } from '../data/site';
import styles from './InfoPage.module.css';

const AboutPage = () => (
    <div className={styles.container}>
        <PageHeader title="매쓰 펫토리 사용 안내" />
        <p className={styles.lead}>
            매쓰 펫토리는 초등 1학년부터 6학년까지의 수학을 아이가 혼자 순서대로 배우는 무료 사이트입니다. 회원 가입이 없습니다.
        </p>

        <section className={styles.section}>
            <h2>이렇게 공부해요</h2>
            <ol>
                <li><strong>오늘 수업 시작:</strong> <Link to="/grade-selection">학년</Link>을 고르고 시작 단추를 누르면 됩니다. 한 수업에 한 가지씩 배웁니다.</li>
                <li><strong>수업 순서:</strong> 배운 것 떠올리기, 직접 해 보기, 그림으로 알아보기, 같이 풀기, 혼자 풀기 차례로 이어집니다. 화면은 저절로 넘어가지 않으니 천천히 해도 됩니다.</li>
                <li><strong>틀렸을 때:</strong> 왜 틀렸는지 먼저 알려 주고, 또 틀리면 작은 질문으로 나누어 같이 풉니다.</li>
                <li><strong>통과:</strong> 혼자 풀기 5문제 가운데 4문제를 스스로 맞히면 통과입니다. 통과하지 못해도 바로 다시 할 수 있습니다.</li>
                <li><strong>잊기 전에 다시:</strong> 통과한 수업은 1일, 7일, 30일 뒤에 한 문제씩 다시 나옵니다.</li>
                <li><strong>더 연습하기:</strong> 단원 화면 아래의 교구와 퀴즈는 자유롭게 쓸 수 있습니다. 퀴즈에서 틀린 문제는 <Link to="/review">오답 노트</Link>에 자동으로 모입니다. 한 번에 맞히면 지워집니다.</li>
                <li><strong>종이로 연습하기:</strong> <Link to="/worksheets">학습지</Link>에서 단원별 문제와 정답지를 인쇄할 수 있습니다.</li>
            </ol>
        </section>

        <section className={styles.section}>
            <h2>코인과 펫</h2>
            <p>수업을 통과하거나 문제를 맞히면 코인이 쌓이고, 상점에서 펫과 가구를 사서 방을 꾸밀 수 있습니다. 코인은 게임 안에서만 쓰이며 실제 돈으로 결제하는 기능은 없습니다.</p>
            <p>상점의 쿠폰은 부모님과 아이가 정한 약속을 지키기 위한 표시입니다. 쿠폰을 사면 <Link to="/parent">학부모 학습 기록</Link>에서 사용 여부를 확인할 수 있습니다.</p>
        </section>

        <section className={styles.section}>
            <h2>자주 묻는 질문</h2>
            <h3>글을 읽기 어려운 아이도 쓸 수 있나요?</h3>
            <p>수업 위쪽의 스피커 단추를 누르면 글을 소리 내어 읽어 줍니다. 1학년과 2학년은 처음부터 켜져 있습니다. 기기에 있는 한국어 음성으로 읽으며, 기기에 한국어 음성이 없으면 소리가 나지 않습니다.</p>
            <h3>다른 기기에서 이어서 할 수 있나요?</h3>
            <p>기록은 지금 쓰는 기기의 브라우저에만 저장됩니다. <Link to="/parent">학부모 학습 기록</Link>에서 기록 파일을 내려받아 다른 기기에서 불러오면 이어서 할 수 있습니다.</p>
            <h3>기록이 사라졌어요.</h3>
            <p>브라우저의 방문 기록과 사이트 데이터를 지우거나 시크릿 모드로 열면 기록이 남지 않습니다. 오래 쓰신다면 가끔 기록 파일을 내려받아 두세요.</p>
            <h3>학교나 공부방에서 학습지를 써도 되나요?</h3>
            <p>네, 자유롭게 인쇄해 쓸 수 있습니다.</p>
            <h3>분수는 어떻게 입력하나요?</h3>
            <p>4분의 3은 3/4, 1과 4분의 3은 1 3/4처럼 씁니다. 나눗셈의 나머지는 "12 나머지 3"이나 "12...3"으로 쓰면 됩니다.</p>
        </section>

        {CONTACT_EMAIL && (
            <section className={styles.section}>
                <h2>문의</h2>
                <p>틀린 문제나 고칠 점을 알려 주세요: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
            </section>
        )}
    </div>
);

export default AboutPage;
