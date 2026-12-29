import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Button from '../../common/Button';
import PageHeader from '../../common/PageHeader';
import { hasFinalConsonant, matchParticle } from '../../../utils/math/particles';
import { rand } from '../../../utils/math/problemUtils';
import { updateCoins } from '../../../utils/storage/storageManager';
import styles from '../Activity.module.css';

const SHAPES = {
    box: {
        name: '상자 모양',
        roll: '평평한 부분만 있어서 잘 굴러가지 않아요.',
        stack: '평평한 부분이 있어서 차곡차곡 쌓을 수 있어요.',
        canRoll: false,
        canStack: true,
    },
    cylinder: {
        name: '둥근기둥 모양',
        roll: '눕히면 둥근 부분으로 잘 굴러가요.',
        stack: '세우면 위와 아래가 평평해서 쌓을 수 있어요.',
        canRoll: true,
        canStack: true,
    },
    ball: {
        name: '공 모양',
        roll: '모든 부분이 둥글어서 어느 쪽으로도 잘 굴러가요.',
        stack: '평평한 부분이 없어서 쌓을 수 없어요.',
        canRoll: true,
        canStack: false,
    },
};

const THINGS = [
    ['📦', '택배 상자', 'box'], ['🎁', '선물 상자', 'box'], ['🎲', '주사위', 'box'], ['🧱', '벽돌', 'box'],
    ['🥫', '통조림', 'cylinder'], ['🔋', '건전지', 'cylinder'], ['🧻', '두루마리 휴지', 'cylinder'], ['🥁', '북', 'cylinder'],
    ['⚽', '축구공', 'ball'], ['🏀', '농구공', 'ball'], ['🎾', '테니스공', 'ball'], ['🎱', '당구공', 'ball'],
];

const ROUND = 6;

const Drawing = ({ type }) => (
    <svg width="76" height="76" viewBox="0 0 76 76" style={{ display: 'block' }} aria-hidden="true">
        {type === 'box' && (
            <>
                <polygon points="4,20 20,4 72,4 56,20" fill="#ffd9a0" />
                <polygon points="56,20 72,4 72,56 56,72" fill="#d99a4e" />
                <rect x="4" y="20" width="52" height="52" fill="#f0b66a" />
            </>
        )}
        {type === 'ball' && (
            <>
                <circle cx="38" cy="38" r="34" fill="#ff8a80" />
                <path d="M8 30 Q38 48 68 30" fill="none" stroke="white" strokeWidth="4" />
            </>
        )}
        {type === 'cylinder' && (
            <>
                <path d="M10 14 V62 A28 10 0 0 0 66 62 V14" fill="#8ecdf7" />
                <ellipse cx="38" cy="14" rx="28" ry="10" fill="#c6e7fd" />
            </>
        )}
    </svg>
);

// Seen from its flat end, because a lying cylinder only rolls sideways to its axis
const RollingCylinder = () => (
    <svg width="76" height="76" viewBox="0 0 76 76" style={{ display: 'block' }} aria-hidden="true">
        <line x1="30" y1="44" x2="46" y2="32" stroke="#8ecdf7" strokeWidth="56" strokeLinecap="round" />
        <motion.g initial={{ rotate: 0 }} animate={{ rotate: 450 }} transition={{ duration: 1.8 }}>
            <circle cx="30" cy="44" r="28" fill="#c6e7fd" />
            <path d="M30 20 V68 M6 44 H54" stroke="#5aa9dc" strokeWidth="4" strokeLinecap="round" />
        </motion.g>
    </svg>
);

const SolidShapes1st = () => {
    const [type, setType] = useState('box');
    const [action, setAction] = useState('stack');
    const [things, setThings] = useState(() => rand.pickN(THINGS, ROUND));
    const [index, setIndex] = useState(0);
    const [message, setMessage] = useState('물건을 보고 알맞은 모양을 골라요.');
    const shape = SHAPES[type];
    const works = action === 'roll' ? shape.canRoll : shape.canStack;

    const choose = (choice) => {
        const [, name, answer] = things[index];
        if (choice !== answer) {
            setMessage(`${name}${matchParticle('을', hasFinalConsonant(name))} 다시 살펴보세요. 평평한 부분과 둥근 부분은 어디에 있나요?`);
            return;
        }
        updateCoins(3);
        setIndex(index + 1);
        setMessage(index + 1 === ROUND ? '모두 알맞게 모았어요! 🎉' : `맞아요! ${SHAPES[answer].name}이에요.`);
    };

    const restart = () => {
        setThings(rand.pickN(THINGS, ROUND));
        setIndex(0);
        setMessage('물건을 보고 알맞은 모양을 골라요.');
    };

    return (
        <div>
            <PageHeader title="상자, 둥근기둥, 공 모양" />

            <section className={styles.card}>
                <h2>굴리고 쌓아 보기</h2>
                <p className={styles.lead}>모양을 고르고 굴리기와 쌓기를 눌러 보세요.</p>
                <div className={`${styles.row} ${styles.center}`}>
                    {Object.entries(SHAPES).map(([id, { name }]) => (
                        <Button key={id} onClick={() => setType(id)} variant={id === type ? 'primary' : 'outline'}>{name}</Button>
                    ))}
                </div>
                <div className={styles.stage}>
                    {action === 'roll' ? (
                        <motion.div
                            key={`${type}-roll`}
                            initial={{ x: -110, rotate: 0 }}
                            animate={works ? { x: 110, rotate: type === 'ball' ? 360 : 0 } : { x: -95, rotate: [0, 8, 0] }}
                            transition={{ duration: works ? 1.8 : 0.6 }}
                            style={{ transformOrigin: '38px 38px' }}
                        >
                            {type === 'cylinder' ? <RollingCylinder /> : <Drawing type={type} />}
                        </motion.div>
                    ) : (
                        <motion.div
                            key={`${type}-stack`}
                            initial={{ y: -60 }}
                            animate={{ y: 0 }}
                            transition={{ duration: 0.6 }}
                            style={{ display: 'flex', flexDirection: works ? 'column' : 'row', marginBottom: 0 }}
                        >
                            <Drawing type={type} />
                            <Drawing type={type} />
                        </motion.div>
                    )}
                </div>
                <div className={`${styles.row} ${styles.center}`}>
                    <Button onClick={() => setAction('roll')} variant={action === 'roll' ? 'accent' : 'outline'}>굴리기</Button>
                    <Button onClick={() => setAction('stack')} variant={action === 'stack' ? 'accent' : 'outline'}>쌓기</Button>
                </div>
                <p className={styles.message} style={{ marginTop: 16 }}>{shape[action]}</p>
            </section>

            <section className={styles.card}>
                <h2>같은 모양끼리 모으기</h2>
                <p className={styles.lead}>{Math.min(index + 1, ROUND)} / {ROUND}번째 물건</p>
                {index < ROUND ? (
                    <>
                        <div className={styles.tray}>
                            <div style={{ textAlign: 'center' }}>
                                <div className={styles.emoji}>{things[index][0]}</div>
                                <strong>{things[index][1]}</strong>
                            </div>
                        </div>
                        <div className={`${styles.row} ${styles.center}`}>
                            {Object.entries(SHAPES).map(([id, { name }]) => (
                                <Button key={id} onClick={() => choose(id)} variant="outline">{name}</Button>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className={`${styles.row} ${styles.center}`}><Button onClick={restart}>다시 하기</Button></div>
                )}
                <p className={styles.message} style={{ marginTop: 16 }} aria-live="polite">{message}</p>
            </section>
        </div>
    );
};

export default SolidShapes1st;
