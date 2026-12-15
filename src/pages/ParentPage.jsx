import React from 'react';
import ParentDashboard from '../components/common/ParentDashboard';
import PageHeader from '../components/common/PageHeader';
import { useUser } from '../context/UserContext';

const ParentPage = () => {
    const { userData } = useUser();

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
            <PageHeader title="학부모 학습 기록" />
            <ParentDashboard userData={userData} />
        </div>
    );
};

export default ParentPage;
