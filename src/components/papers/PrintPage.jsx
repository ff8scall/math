import React from 'react';
import Button from '../common/Button';
import PageHeader from '../common/PageHeader';
import sheet from '../math/WorksheetGenerator.module.css';
import info from '../../pages/InfoPage.module.css';
import paper from '../../pages/GraphPaperPage.module.css';
import styles from './PrintPage.module.css';

// Inside the print margin of A4, with room for the title and the ruler
export const PAPER_WIDTH = 170;
export const PAPER_HEIGHT = 225;

export const Choices = ({ label, options, value, onChange }) => (
    <div className={paper.choices} role="group" aria-label={label}>
        {options.map(([id, name]) => <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>{name}</button>)}
    </div>
);

export const Select = ({ label, options, value, onChange }) => (
    <label>{label}:
        <select value={value} onChange={(event) => onChange(Number(event.target.value))}>
            {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
    </label>
);

// A drawing in real millimetres
export const Drawing = ({ width, height, label, children }) => (
    <svg className={paper.paper} viewBox={`0 0 ${width} ${height}`} style={{ '--w': `${width}mm` }} role="img" aria-label={label}>{children}</svg>
);

export const Paper = ({ title, note, hasRuler = true, children }) => (
    <div className={`${sheet.sheetPage} ${paper.page} ${styles.page}`}>
        <p className={styles.title}><strong>{title}</strong>{note && <span>{note}</span>}</p>
        <div className={styles.body}>{children}</div>
        {hasRuler && (
            <div className={paper.ruler}>
                <svg viewBox="-0.5 -2 101 4" aria-hidden="true"><path d="M0 -1.5V1.5M0 0H100M100 -1.5V1.5" stroke="#444" strokeWidth="0.3" fill="none" /></svg>
                <span>이 선이 10cm이면 크기가 맞아요</span>
            </div>
        )}
        <div className={styles.site}>매쓰 펫토리 math.lego-sia.com</div>
    </div>
);

// Controls, the sheets to print and a text guide below. Only the sheets are printed.
const PrintPage = ({ lead, controls, sheets, children }) => (
    <div className={sheet.container}>
        <PageHeader />
        <div className={sheet.controls}>
            <p className={info.lead}>{lead}</p>
            {controls}
            <div className={sheet.btnRow}><Button onClick={() => window.print()}>인쇄 / PDF 저장</Button></div>
        </div>
        <div className={sheet.printArea}>{sheets}</div>
        <div className={paper.guide}>{children}</div>
    </div>
);

export default PrintPage;
