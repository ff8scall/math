import React, { useState } from 'react';
import Button from '../../common/Button';
import PageHeader from '../../common/PageHeader';
import { rand } from '../../../utils/math/problemUtils';
import { updateCoins } from '../../../utils/storage/storageManager';
import styles from '../Activity.module.css';

const TOWNS = ['가람 마을', '나래 마을', '다솜 마을', '라온 마을'];

const makeData = () => {
    const counts = rand.uniqueInts(11, 45, TOWNS.length);
    return TOWNS.map((name, i) => ({ name, count: counts[i] }));
};

const EMPTY = { ten: 0, one: 0 };

const Pictograph3rd = () => {
    const [data, setData] = useState(makeData);
    const [drawn, setDrawn] = useState({});
    const [status, setStatus] = useState('drawing'); // 'drawing' | 'wrong' | 'right'
    const pictures = (name) => drawn[name] ?? EMPTY;

    const add = (name, key, step) => {
        if (status === 'right') return;
        const current = pictures(name);
        setStatus('drawing');
        setDrawn({ ...drawn, [name]: { ...current, [key]: Math.max(0, Math.min(9, current[key] + step)) } });
    };

    const wrongTowns = data.filter(({ name, count }) => {
        const { ten, one } = pictures(name);
        return ten !== Math.floor(count / 10) || one !== count % 10;
    });

    const check = () => {
        const isRight = wrongTowns.length === 0;
        if (isRight) updateCoins(15);
        setStatus(isRight ? 'right' : 'wrong');
    };

    const restart = () => {
        setData(makeData());
        setDrawn({});
        setStatus('drawing');
    };

    const most = [...data].sort((a, b) => b.count - a.count)[0];
    const total = data.reduce((sum, row) => sum + row.count, 0);

    return (
        <div>
            <PageHeader title="그림그래프" />
            <section className={styles.card}>
                <h2>표를 그림그래프로 나타내기</h2>
                <p className={styles.lead}>마을마다 심은 나무 수예요. <span className={styles.big}>🌳</span>는 10그루, 🌱는 1그루를 나타내요. 버튼을 눌러 그림을 맞춰 보세요.</p>
                <table className={styles.table}>
                    <thead>
                        <tr><th>마을</th><th>나무 수</th><th>그림그래프</th><th>그림 넣기</th></tr>
                    </thead>
                    <tbody>
                        {data.map(({ name, count }) => {
                            const { ten, one } = pictures(name);
                            return (
                                <tr key={name}>
                                    <th scope="row">{name}</th>
                                    <td>{count}그루</td>
                                    <td className={styles.trees}>
                                        <span className={styles.big}>{'🌳'.repeat(ten)}</span>{'🌱'.repeat(one)}
                                    </td>
                                    <td>
                                        <div className={styles.controls}>
                                            {[['ten', '🌳', '큰 그림'], ['one', '🌱', '작은 그림']].map(([key, icon, label]) => (
                                                <span key={key} className={styles.counter}>
                                                    <button onClick={() => add(name, key, -1)} aria-label={`${name} ${label} 하나 빼기`}>−</button>
                                                    {icon}
                                                    <button onClick={() => add(name, key, 1)} aria-label={`${name} ${label} 하나 넣기`}>+</button>
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                <p className={styles.message} aria-live="polite">
                    {status === 'drawing' && '십의 자리 수만큼 큰 그림, 일의 자리 수만큼 작은 그림을 넣어요.'}
                    {status === 'wrong' && `${wrongTowns.map((row) => row.name).join(', ')}을 다시 확인해 보세요.`}
                    {status === 'right' && `맞아요! +15 코인. 나무가 가장 많은 곳은 ${most.name}이고, 모두 ${total}그루예요.`}
                </p>
                <div className={`${styles.row} ${styles.center}`} style={{ marginTop: 16 }}>
                    {status === 'right' ? <Button onClick={restart}>새 자료로 하기</Button> : <Button onClick={check}>확인하기</Button>}
                </div>
            </section>
        </div>
    );
};

export default Pictograph3rd;
