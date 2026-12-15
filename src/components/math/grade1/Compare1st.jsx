import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Button from '../../common/Button';
import PageHeader from '../../common/PageHeader';
import { rand } from '../../../utils/math/problemUtils';
import { updateCoins } from '../../../utils/storage/storageManager';
import styles from '../Activity.module.css';

const COLORS = ['#ff8a80', '#64b5f6'];
const HEAVY = [['🍉', '수박'], ['🎒', '책가방'], ['📚', '책 묶음'], ['🪑', '의자']];
const LIGHT = [['🍓', '딸기'], ['✏️', '연필'], ['🎈', '풍선'], ['🪶', '깃털']];

// Each kind: the two words, a hint and a pair whose first item is the "more" one
const KINDS = {
    length: {
        label: '길이', more: '더 길어요', less: '더 짧아요',
        hint: '왼쪽 끝을 맞추고 오른쪽 끝을 비교해요.',
        make: () => [rand.int(62, 78), rand.int(40, 56)],
    },
    weight: {
        label: '무게', more: '더 무거워요', less: '더 가벼워요',
        hint: '저울은 무거운 쪽이 아래로 내려가요.',
        make: () => [rand.pick(HEAVY), rand.pick(LIGHT)],
    },
    area: {
        label: '넓이', more: '더 넓어요', less: '더 좁아요',
        hint: '겹쳐 보았을 때 남는 쪽이 더 넓어요.',
        make: () => [rand.int(105, 125), rand.int(60, 90)],
    },
    capacity: {
        label: '담을 수 있는 양', more: '더 많이 담을 수 있어요', less: '더 적게 담을 수 있어요',
        hint: '높이가 같을 때는 그릇이 넓을수록 더 많이 담을 수 있어요.',
        make: () => [rand.int(90, 120), rand.int(40, 70)],
    },
};

const makeRound = (kind) => {
    const [more, less] = KINDS[kind].make();
    const items = rand.shuffle([{ value: more, isMore: true }, { value: less, isMore: false }]);
    // The bars start at different places, so the child has to line them up first
    const offsets = rand.shuffle([0, rand.int(12, 20)]);
    return { items: items.map((item, i) => ({ ...item, name: ['가', '나'][i], offset: offsets[i] })), asksMore: rand.bool() };
};

const Compare1st = () => {
    const [kind, setKind] = useState('length');
    const [round, setRound] = useState(() => makeRound('length'));
    const [isHelped, setIsHelped] = useState(false);
    const [result, setResult] = useState(null); // null | 'right' | 'wrong'
    const { label, more, less, hint } = KINDS[kind];
    const { items, asksMore } = round;

    const start = (nextKind) => {
        setKind(nextKind);
        setRound(makeRound(nextKind));
        setIsHelped(false);
        setResult(null);
    };

    const choose = (item) => {
        if (result === 'right') return;
        const isRight = item.isMore === asksMore;
        if (isRight) updateCoins(5);
        setIsHelped(true);
        setResult(isRight ? 'right' : 'wrong');
    };

    const word = asksMore ? more : less;
    const left = items[0].isMore;

    return (
        <div>
            <PageHeader title="비교하기" />

            <section className={styles.card}>
                <div className={`${styles.row} ${styles.center}`}>
                    {Object.entries(KINDS).map(([id, { label: name }]) => (
                        <Button key={id} onClick={() => start(id)} variant={id === kind ? 'primary' : 'outline'}>{name}</Button>
                    ))}
                </div>

                <h2 style={{ marginTop: 20 }}>{label} 비교: 어느 {kind === 'capacity' ? '그릇에' : '것이'} {word}?</h2>
                <p className={styles.lead}>그림을 눌러 골라 보세요.</p>

                {kind === 'length' && (
                    <div className={styles.lines}>
                        {items.map((item, i) => (
                            <button key={item.name} className={styles.line} onClick={() => choose(item)} aria-label={`${item.name} 막대`}>
                                {item.name}
                                <span style={{ width: `${item.value}%`, marginLeft: `${isHelped ? 0 : item.offset}%`, background: COLORS[i] }} />
                            </button>
                        ))}
                    </div>
                )}

                {kind === 'weight' && (
                    <>
                        {isHelped && (
                            <svg viewBox="0 0 300 110" width="100%" style={{ maxWidth: 340, display: 'block', margin: '16px auto 0' }} role="img" aria-label="한쪽으로 기울어진 저울">
                                <polygon points="150,50 130,105 170,105" fill="#90a4ae" />
                                <motion.g initial={{ rotate: 0 }} animate={{ rotate: left ? -12 : 12 }} style={{ originX: '150px', originY: '50px' }}>
                                    <rect x="30" y="46" width="240" height="8" rx="4" fill="#607d8b" />
                                    <text x="55" y="40" fontSize="34" textAnchor="middle">{items[0].value[0]}</text>
                                    <text x="245" y="40" fontSize="34" textAnchor="middle">{items[1].value[0]}</text>
                                </motion.g>
                            </svg>
                        )}
                        <div className={styles.pair}>
                            {items.map((item) => (
                                <button key={item.name} className={styles.pick} onClick={() => choose(item)}>
                                    <span className={styles.emoji}>{item.value[0]}</span>{item.value[1]}
                                </button>
                            ))}
                        </div>
                    </>
                )}

                {kind === 'area' && (
                    <div className={styles.pair}>
                        {items.map((item, i) => (
                            <button key={item.name} className={styles.pick} onClick={() => choose(item)}>
                                <svg width="130" height="130" viewBox="0 0 130 130" aria-hidden="true">
                                    <rect x="2" y="2" width={item.value} height={item.value} fill={COLORS[i]} />
                                    {isHelped && <rect x="2" y="2" width={items[1 - i].value} height={items[1 - i].value} fill="none" stroke="#333" strokeWidth="2" strokeDasharray="6 4" />}
                                </svg>
                                {item.name}
                            </button>
                        ))}
                    </div>
                )}

                {kind === 'capacity' && (
                    <div className={styles.pair}>
                        {items.map((item) => (
                            <button key={item.name} className={styles.pick} onClick={() => choose(item)}>
                                <svg width="130" height="130" viewBox="0 0 130 130" aria-hidden="true">
                                    <motion.rect x={65 - item.value / 2} width={item.value} fill="#81d4fa" initial={false} animate={{ y: isHelped ? 24 : 122, height: isHelped ? 98 : 2 }} />
                                    <path d={`M${65 - item.value / 2} 10 V124 H${65 + item.value / 2} V10`} fill="none" stroke="#455a64" strokeWidth="5" />
                                </svg>
                                {item.name}
                            </button>
                        ))}
                    </div>
                )}

                <p className={styles.message} aria-live="polite">
                    {result === null && '눈으로 먼저 어림해 보세요.'}
                    {result === 'wrong' && `다시 볼까요? ${hint}`}
                    {result === 'right' && `맞아요! +5 코인. ${hint}`}
                </p>
                <div className={`${styles.row} ${styles.center}`} style={{ marginTop: 16 }}>
                    {!isHelped && <Button onClick={() => setIsHelped(true)} variant="ghost">비교하는 방법 보기</Button>}
                    {result === 'right' && <Button onClick={() => start(kind)}>다음 문제</Button>}
                </div>
            </section>
        </div>
    );
};

export default Compare1st;
