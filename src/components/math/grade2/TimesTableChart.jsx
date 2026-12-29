import React, { useState } from 'react';
import Button from '../../common/Button';
import PageHeader from '../../common/PageHeader';
import { rand } from '../../../utils/math/problemUtils';
import sheet from '../WorksheetGenerator.module.css';
import styles from './TimesTableChart.module.css';

const TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const MODES = [
    { id: 'full', label: '답이 모두 있는 표', blanks: 0 },
    { id: 'some', label: '빈칸 3개씩', blanks: 3 },
    { id: 'half', label: '빈칸 6개씩', blanks: 6 },
    { id: 'empty', label: '답이 모두 빈 표', blanks: 9 },
];

const pickBlanks = (count) => Object.fromEntries(TABLES.map((n) => [n, rand.pickN(STEPS, count)]));

const TimesTableChart = () => {
    const [mode, setMode] = useState(MODES[0]);
    const [blanks, setBlanks] = useState(() => pickBlanks(0));

    const choose = (next) => {
        setMode(next);
        setBlanks(pickBlanks(next.blanks));
    };

    return (
        <div className={sheet.container}>
            <PageHeader title="구구단표" />
            <div className={sheet.controls}>
                <p className={styles.lead}>표의 종류를 고르고 인쇄하세요. 빈칸이 있는 표는 고를 때마다 빈칸의 자리가 바뀝니다.</p>
                <div className={styles.modes}>
                    {MODES.map((m) => (
                        <Button key={m.id} onClick={() => choose(m)} variant={m.id === mode.id ? 'primary' : 'outline'} size="small">{m.label}</Button>
                    ))}
                </div>
                <div className={sheet.btnRow}>
                    <Button onClick={() => window.print()}>인쇄 / PDF 저장</Button>
                </div>
            </div>

            <div className={sheet.printArea}>
                <div className={sheet.sheetPage}>
                    <div className={sheet.sheetHeader}>
                        <h2 className={sheet.sheetTitle}>{mode.blanks ? '구구단 빈칸 채우기' : '구구단표'}</h2>
                        {mode.blanks > 0 && (
                            <div className={sheet.sheetMeta}><span>이름: _______________</span><span>날짜: _______________</span></div>
                        )}
                    </div>
                    <div className={styles.grid}>
                        {TABLES.map((n) => (
                            <div key={n} className={styles.table}>
                                <h3>{n}단</h3>
                                {STEPS.map((k) => (
                                    <p key={k}>{n} × {k} = {blanks[n].includes(k) ? <span className={styles.blank}>&nbsp;</span> : <strong>{n * k}</strong>}</p>
                                ))}
                            </div>
                        ))}
                    </div>
                    <div className={sheet.sheetFooter}>매쓰 펫토리 math.lego-sia.com</div>
                </div>
            </div>
        </div>
    );
};

export default TimesTableChart;
