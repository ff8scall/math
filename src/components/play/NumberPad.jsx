import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Delete } from 'lucide-react';
import MathText from '../common/MathText';
import styles from './Play.module.css';

const MAX_LENGTH = 7;
const FIELDS = [['whole', '자연수'], ['top', '분자'], ['bottom', '분모']];

const Keys = ({ onKey, onDelete, disabled, hasPoint }) => (
    <div className={styles.keys}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', ...(hasPoint ? ['.'] : [])].map((key) => (
            <button key={key} type="button" disabled={disabled} onClick={() => onKey(key)} aria-label={key === '.' ? '소수점' : undefined}>{key}</button>
        ))}
        <button type="button" className={hasPoint ? styles.deleteKey : styles.wideKey} disabled={disabled} onClick={onDelete} aria-label="한 자리 지우기"><Delete size={22} aria-hidden="true" /></button>
    </div>
);

// '' until it is a whole number or a complete fraction
const toValue = ({ whole, top, bottom }) => {
    if (!top && !bottom) return whole;
    if (!top || !bottom) return '';
    return `${whole ? `${whole} ` : ''}${top}/${bottom}`;
};

// keysAt: another place on the page for the keys. undefined: right under the field. null: not there yet.
const place = (keys, keysAt) => (keysAt === undefined ? keys : keysAt && createPortal(keys, keysAt));

const FractionPad = ({ keysAt, value, onChange, onEnter, unit, disabled }) => {
    const [fields, setFields] = useState({ whole: '', top: '', bottom: '' });
    const [active, setActive] = useState('top');
    const set = (name, next) => {
        const changed = { ...fields, [name]: next.replace(/\D/g, '').slice(0, 4) };
        setFields(changed);
        onChange(toValue(changed));
    };
    if (disabled) return <p className={styles.fractionResult}><MathText>{value}</MathText> {unit}</p>;
    const field = ([name, label]) => (
        <input
            key={name}
            inputMode="none"
            autoComplete="off"
            aria-label={label}
            placeholder={label}
            value={fields[name]}
            className={active === name ? styles.activeField : ''}
            onFocus={() => setActive(name)}
            onChange={(event) => set(name, event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter') onEnter(); }}
        />
    );
    return (
        <div className={styles.numberPad}>
            <div className={styles.fractionField}>
                {field(FIELDS[0])}
                <div>{field(FIELDS[1])}<hr />{field(FIELDS[2])}</div>
                {unit}
            </div>
            <p className={styles.howTo}>칸을 눌러 고른 다음 수를 넣으세요. 쓰지 않는 칸은 비워 두세요.</p>
            {place(<Keys onKey={(key) => set(active, fields[active] + key)} onDelete={() => set(active, fields[active].slice(0, -1))} />, keysAt)}
        </div>
    );
};

// Buttons instead of the phone keyboard, which would cover the picture.
// A real keyboard still works in the field. kind: 'whole' | 'decimal' | 'fraction'
const NumberPad = ({ kind = 'whole', ...props }) => {
    if (kind === 'fraction') return <FractionPad {...props} />;
    const { value, onChange, onEnter, unit, disabled, keysAt } = props;
    const hasPoint = kind === 'decimal';
    const set = (next) => {
        const clean = next.replace(hasPoint ? /[^\d.]/g : /\D/g, '').replace(/^\./, '0.').replace(/(\..*)\./, '$1');
        onChange(clean.slice(0, MAX_LENGTH));
    };
    return (
        <div className={styles.numberPad}>
            <label className={styles.numberField}>
                <input
                    inputMode="none"
                    autoComplete="off"
                    aria-label="정답"
                    value={value}
                    disabled={disabled}
                    onChange={(event) => set(event.target.value)}
                    onKeyDown={(event) => { if (event.key === 'Enter') onEnter(); }}
                />
                {unit}
            </label>
            {!(disabled && keysAt !== undefined) && place(<Keys onKey={(key) => set(value + key)} onDelete={() => set(value.slice(0, -1))} disabled={disabled} hasPoint={hasPoint} />, keysAt)}
        </div>
    );
};

export default NumberPad;
