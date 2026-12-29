import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Button from '../../common/Button';
import PageHeader from '../../common/PageHeader';
import { rand } from '../../../utils/math/problemUtils';
import { updateCoins } from '../../../utils/storage/storageManager';
import styles from '../Activity.module.css';

const RULES = {
    color: { label: '색깔', groups: [['red', '빨간색'], ['blue', '파란색'], ['green', '초록색']] },
    shape: { label: '모양', groups: [['circle', '원'], ['triangle', '삼각형'], ['square', '사각형']] },
    holes: { label: '구멍 수', groups: [[2, '구멍 2개'], [4, '구멍 4개']] },
};
const COLORS = { red: '#ef5350', blue: '#42a5f5', green: '#66bb6a' };
const HOLES = { 2: [[18, 26], [32, 26]], 4: [[19, 20], [31, 20], [19, 32], [31, 32]] };

// Every group gets at least one button
const makeButtons = () => {
    const pickFrom = (rule, i) => {
        const values = RULES[rule].groups.map(([value]) => value);
        return i < values.length ? values[i] : rand.pick(values);
    };
    const size = 12;
    const orders = Object.keys(RULES).map((rule) => rand.shuffle(Array.from({ length: size }, (_, i) => pickFrom(rule, i))));
    return Array.from({ length: size }, (_, id) => ({ id, color: orders[0][id], shape: orders[1][id], holes: orders[2][id] }));
};

const ClothesButton = ({ button }) => (
    <motion.svg layout width="46" height="46" viewBox="0 0 50 50" aria-hidden="true">
        {button.shape === 'circle' && <circle cx="25" cy="26" r="22" fill={COLORS[button.color]} />}
        {button.shape === 'square' && <rect x="4" y="5" width="42" height="42" fill={COLORS[button.color]} />}
        {button.shape === 'triangle' && <polygon points="25,-6 52,48 -2,48" fill={COLORS[button.color]} transform="translate(2.5 4) scale(0.9)" />}
        {HOLES[button.holes].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y + (button.shape === 'triangle' ? 8 : 0)} r="3.2" fill="white" />)}
    </motion.svg>
);

const Sorting2nd = () => {
    const [buttons, setButtons] = useState(makeButtons);
    const [rule, setRule] = useState(null);
    const [counts, setCounts] = useState({});
    const [status, setStatus] = useState('counting'); // 'counting' | 'wrong' | 'right'

    const [paidRules, setPaidRules] = useState([]); // rules that already gave coins for these buttons
    const [isPaid, setIsPaid] = useState(false);

    const choose = (next) => {
        setRule(next);
        setCounts({});
        setStatus('counting');
    };

    const restart = () => {
        setButtons(makeButtons());
        setPaidRules([]);
        choose(null);
    };

    const groups = rule ? RULES[rule].groups.map(([value, name]) => ({ name, items: buttons.filter((b) => b[rule] === value) })) : [];

    const add = (name, step) => {
        if (status === 'right') return;
        setStatus('counting');
        setCounts({ ...counts, [name]: Math.max(0, Math.min(12, (counts[name] ?? 0) + step)) });
    };

    const check = () => {
        const isRight = groups.every(({ name, items }) => (counts[name] ?? 0) === items.length);
        if (isRight) {
            const isFirst = !paidRules.includes(rule);
            if (isFirst) {
                updateCoins(10);
                setPaidRules([...paidRules, rule]);
            }
            setIsPaid(isFirst);
        }
        setStatus(isRight ? 'right' : 'wrong');
    };

    return (
        <div>
            <PageHeader title="분류하기" />
            <section className={styles.card}>
                <h2>단추를 분류해 보기</h2>
                <p className={styles.lead}>분류 기준을 고르면 같은 것끼리 모여요. 기준이 달라지면 결과도 달라져요.</p>
                <div className={`${styles.row} ${styles.center}`}>
                    {Object.entries(RULES).map(([id, { label }]) => (
                        <Button key={id} onClick={() => choose(id)} variant={id === rule ? 'primary' : 'outline'}>{label}</Button>
                    ))}
                </div>

                {!rule ? (
                    <div className={styles.tray}>{buttons.map((b) => <ClothesButton key={b.id} button={b} />)}</div>
                ) : (
                    <>
                        <div className={styles.groups}>
                            {groups.map(({ name, items }) => (
                                <div key={name} className={styles.group}>
                                    <strong>{name}</strong>
                                    <div className={styles.items}>{items.map((b) => <ClothesButton key={b.id} button={b} />)}</div>
                                    <div className={styles.counter}>
                                        <button onClick={() => add(name, -1)} aria-label={`${name} 하나 빼기`}>−</button>
                                        <strong>{counts[name] ?? 0}개</strong>
                                        <button onClick={() => add(name, 1)} aria-label={`${name} 하나 더하기`}>+</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className={styles.message} aria-live="polite">
                            {status === 'counting' && '빠뜨리거나 두 번 세지 않게 하나씩 세어 개수를 맞춰 보세요.'}
                            {status === 'wrong' && `수가 다른 곳이 있어요. 모두 더하면 ${buttons.length}개가 되어야 해요.`}
                            {status === 'right' && `맞아요! ${isPaid ? '+10 코인. ' : ''}${groups.map((g) => g.items.length).join(' + ')} = ${buttons.length}`}
                        </p>
                        <div className={`${styles.row} ${styles.center}`} style={{ marginTop: 16 }}>
                            {status === 'right' ? <Button onClick={restart}>새 단추로 하기</Button> : <Button onClick={check}>확인하기</Button>}
                        </div>
                    </>
                )}
            </section>
        </div>
    );
};

export default Sorting2nd;
