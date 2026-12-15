import React from 'react';
import PageHeader from '../components/common/PageHeader';
import { CONTACT_EMAIL } from '../data/site';
import styles from './InfoPage.module.css';

// Keep this in step with what the site really does. Adding analytics, ads or an
// account system means this page has to change first.
const PrivacyPage = () => (
    <div className={styles.container}>
        <PageHeader title="개인정보 안내" />
        <p className={styles.lead}>매쓰 펫토리는 이름, 전화번호, 이메일 같은 개인정보를 묻거나 모으지 않습니다. 회원 가입과 로그인도 없습니다.</p>

        <section className={styles.section}>
            <h2>기기에 저장되는 것</h2>
            <p>코인, 펫, 방 꾸미기, 맞히고 틀린 문제 수, 오답 노트는 지금 쓰는 브라우저의 저장 공간(localStorage)에만 남습니다. 이 기록은 저희에게 전송되지 않습니다.</p>
            <p>브라우저 설정에서 이 사이트의 데이터를 지우면 모두 사라집니다.</p>
        </section>

        <section className={styles.section}>
            <h2>다른 회사의 서비스</h2>
            <ul>
                <li>사이트는 Vercel 서버에서 제공됩니다. 페이지를 열 때 접속 주소(IP)와 브라우저 종류 같은 접속 정보가 Vercel에 전달될 수 있습니다.</li>
                <li>글꼴은 Google Fonts에서 불러옵니다. 글꼴을 받을 때 접속 정보가 Google에 전달될 수 있습니다.</li>
            </ul>
            <p>광고와 방문자 분석 도구는 쓰지 않습니다.</p>
        </section>

        {CONTACT_EMAIL && (
            <section className={styles.section}>
                <h2>문의</h2>
                <p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
            </section>
        )}

        <p>시행일: 2026년 12월 15일</p>
    </div>
);

export default PrivacyPage;
