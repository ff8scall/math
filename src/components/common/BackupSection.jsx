import React, { useState } from 'react';
import Button from './Button';
import { exportBackup, importBackup, toDateKey } from '../../utils/storage/storageManager';
import styles from './ParentDashboard.module.css';

const download = () => {
    const url = URL.createObjectURL(new Blob([exportBackup()], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `math-petory-${toDateKey()}.json`;
    link.click();
    URL.revokeObjectURL(url);
};

// The record only lives in this browser, so parents can carry it over as a file
const BackupSection = () => {
    const [message, setMessage] = useState('');

    const load = async (event) => {
        const input = event.target;
        const file = input.files[0];
        if (!file) return;
        const text = await file.text();
        input.value = '';
        if (!window.confirm('지금 이 기기의 기록이 파일의 기록으로 바뀝니다. 계속할까요?')) return;
        setMessage(importBackup(text) ? '기록을 불러왔습니다.' : '매쓰 펫토리 기록 파일이 아닙니다. 파일을 다시 골라 주세요.');
    };

    return (
        <section className={styles.section}>
            <h2>기록 옮기기</h2>
            <p>기록은 이 브라우저에만 있습니다. 파일로 내려받아 두면 다른 기기에서 이어서 할 수 있습니다.</p>
            <div className={styles.backupRow}>
                <Button onClick={download} size="small">기록 파일 내려받기</Button>
                <label className={styles.fileLabel}>
                    기록 파일 불러오기
                    <input type="file" accept="application/json,.json" onChange={load} />
                </label>
            </div>
            <p aria-live="polite">{message}</p>
        </section>
    );
};

export default BackupSection;
