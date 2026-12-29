import React, { useState } from 'react';
import { fixNumberParticles } from '../../utils/math/particles';
import { albumKey, isAlbumItem } from '../../problems/grade';
import { draftToItem, emptyDraft, itemToDraft } from '../../problems/response';
import Figure from './Figure';
import Film from './Film';
import styles from './Play.module.css';

const explainMiss = ({ figure }, item) => {
    if (figure.kind === 'cells-album') {
        if (item.length !== figure.count) return `지금은 ${item.length}칸이에요. ${figure.count}칸을 칠해 보세요.`;
        return '움직이면 다른 무늬가 돼요. 필름을 움직여서 어느 칸이 어긋나는지 보세요.';
    }
    const { total, longest, other } = figure.rule;
    const sum = longest + other + item[0] + item[1];
    if (item.includes(0)) return '두 막대를 모두 올려 보세요.';
    if (sum !== total) return fixNumberParticles(`지금 막대 4개의 합은 ${sum}이에요. ${total}이 되어야 해요.`);
    if (Math.max(...item) >= longest) return '가장 긴 막대보다 짧아야 해요.';
    return '길이가 같은 막대가 있어요. 모두 달라야 해요.';
};

export const AlbumItems = ({ problem, items, onRemove }) => (
    <ul className={styles.album}>
        {items.map((item, i) => (
            <li key={albumKey(item)}>
                {problem.figure.kind === 'cells-album'
                    ? <Figure problem={problem} response={item} />
                    : <strong>{[...item].sort((a, b) => a - b).join(', ')}</strong>}
                {onRemove && <button type="button" onClick={() => onRemove(item)} aria-label={`${i + 1}번째로 담은 것 빼기`}>빼기</button>}
            </li>
        ))}
    </ul>
);

// The board of a "find all" problem: make one, keep it, make another
const Album = ({ problem, items, onChange, isDone }) => {
    const [draft, setDraft] = useState(() => emptyDraft(problem));
    const [message, setMessage] = useState('');
    const { figure } = problem;
    const isCells = figure.kind === 'cells-album';
    const name = isCells ? '무늬' : '그래프';

    const change = (next) => {
        setDraft(next);
        setMessage('');
    };

    const keep = () => {
        const item = draftToItem(problem, draft);
        if (!isAlbumItem(problem, item)) setMessage(explainMiss(problem, item));
        else if (items.some((old) => albumKey(old) === albumKey(item))) setMessage(`이미 담은 ${name}예요. 다른 것을 찾아보세요.`);
        else {
            onChange([...items, item]);
            setDraft(emptyDraft(problem));
            setMessage(`${items.length + 1}번째 ${name}를 담았어요. 또 있을까요?`);
        }
    };

    if (isDone) {
        return (
            <>
                {!isCells && <Figure problem={problem} response={itemToDraft(problem, items[0])} />}
                <AlbumItems problem={problem} items={items} />
            </>
        );
    }

    return (
        <>
            <Figure problem={problem} response={draft} onChange={change} />
            {isCells && draft.length > 0 && (
                <Film size={figure.size} below={draft} cells={draft} move={figure.move} label="내가 칠한 무늬를 움직여 보세요. 딱 겹치면 그대로인 무늬예요." />
            )}
            <button type="button" className={styles.keep} onClick={keep}>이 {name} 담기</button>
            <p role="status" className={styles.albumMessage}>{message}</p>
            {items.length > 0 && (
                <>
                    <p className={styles.albumTitle}>찾은 {name} {items.length}개</p>
                    <AlbumItems problem={problem} items={items} onRemove={(item) => onChange(items.filter((old) => old !== item))} />
                </>
            )}
        </>
    );
};

export default Album;
