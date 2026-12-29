import React, { useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import Button from '../common/Button';
import { undo } from '../../problems/cells';
import { grade } from '../../problems/grade';
import { LEVELS } from '../../problems/index';
import { emptyResponse, isReady } from '../../problems/response';
import MathText from '../common/MathText';
import Album from './Album';
import Choices from './Choices';
import Figure, { DataTable } from './Figure';
import Film from './Film';
import NumberPad from './NumberPad';
import styles from './Play.module.css';

const HOW_TO = {
    dot: '모눈의 점을 눌러 놓으세요. 다시 누르면 옮겨져요.',
    cells: '칸을 누르면 칠해지고, 다시 누르면 지워져요.',
    bars: '막대를 끌거나 원하는 높이를 누르세요.',
    points: '세로선 위를 눌러 점을 찍으세요. 끌어서 고칠 수 있어요.',
    near: '점을 위아래로 움직이세요.',
    parts: '칸을 누르면 칠해지고, 다시 누르면 지워져요.',
    pick: '맞는 것을 모두 눌러 고르세요.',
    order: '차례대로 누르세요. 다시 누르면 취소돼요.',
    heights: '칸을 누를 때마다 수가 1씩 커져요. 끝까지 가면 다시 빈칸이 돼요.',
    album: '하나를 만들 때마다 담으세요. 다 찾으면 확인을 누르세요.',
};

const retryText = (problem, response, isUnfinished) => {
    if (problem.input === 'album') return `아직 다 찾지 못했어요. 지금까지 ${response.length}가지를 찾았어요.`;
    if (isUnfinished) return '크기는 맞아요. 더 약분할 수 있는지 살펴보세요.';
    if (problem.input === 'pick') return '빠진 것이나 잘못 고른 것이 있어요. 다시 살펴볼까요?';
    if (problem.input === 'near') return '점선이 꺾은선과 만나는 곳에서 조금 떨어져 있어요.';
    return '아직 아니에요. 다시 해 볼까요?';
};

// One picture problem with retry, a picture hint and the explanation.
// onMiss runs once, on the first wrong try or when the child gives up.
// onCorrect(isFirstTry) returns the coins earned; a hint makes isFirstTry false.
// Give it a new key per problem.
const PlayCard = ({ problem, onMiss, onCorrect, onNext, nextLabel }) => {
    const [response, setResponse] = useState(() => emptyResponse(problem));
    const [status, setStatus] = useState('asking'); // 'asking' | 'wrong' | 'correct' | 'close' | 'revealed'
    const [isHinted, setIsHinted] = useState(false);
    const [wrongAt, setWrongAt] = useState([]);
    const [isUnfinished, setIsUnfinished] = useState(false);
    const [testStep, setTestStep] = useState(1);
    const [earned, setEarned] = useState(0);
    const hasMissed = useRef(false);

    const { input, figure, unit = problem.figure.unit } = problem;
    const isScale = figure.kind === 'bar-scale';
    const isDone = ['correct', 'close', 'revealed'].includes(status);

    const change = (next) => {
        setResponse(next);
        setWrongAt([]);
        if (status === 'wrong') setStatus('asking');
    };

    const markMissed = () => {
        if (hasMissed.current) return;
        hasMissed.current = true;
        onMiss();
    };

    const check = () => {
        if (isDone || !isReady(problem, response)) return;
        const result = grade(problem, response);
        if (!result.isCorrect) {
            markMissed();
            setWrongAt(result.wrongAt ?? []);
            setIsUnfinished(Boolean(result.isUnfinished));
            setIsHinted(true);
            setStatus('wrong');
            return;
        }
        setEarned(onCorrect(!hasMissed.current && !isHinted));
        setStatus(result.isClose ? 'close' : 'correct');
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
    };

    const reveal = () => {
        markMissed();
        setWrongAt([]);
        setResponse(problem.solution);
        setStatus('revealed');
    };

    const aids = {
        wrongAt,
        isHinted,
        isDone,
        legs: isDone ? 9 : isHinted ? 1 : 0,
        step: isDone ? figure.step : isHinted ? testStep : null,
    };

    return (
        <article className={styles.card} aria-label={problem.name}>
            <p className={styles.kind}><span>{LEVELS[problem.level]}</span> {problem.name}</p>
            <h3 className={styles.question}><MathText>{problem.q}</MathText></h3>
            {problem.table && <DataTable table={problem.table} />}
            {!isDone && (HOW_TO[input] || isScale) && <p className={styles.howTo}>{isScale ? '하나를 고르면 그래프가 어떻게 되는지 보여요.' : HOW_TO[input]}</p>}

            {input === 'album'
                ? <Album problem={problem} items={response} onChange={change} isDone={isDone} />
                : <Figure problem={problem} response={response} onChange={isDone || ['choice', 'number', 'pick', 'order'].includes(input) ? undefined : change} aids={aids} />}

            {input === 'near' && response !== null && <p className={styles.readout}>{figure.betweenLabel}: 약 <strong>{response}</strong>{figure.unit}</p>}

            {['choice', 'pick', 'order'].includes(input) && !isScale && <Choices problem={problem} response={response} onChange={isDone ? undefined : change} solution={isDone && input !== 'order' ? problem.solution : undefined} />}
            {isScale && (
                <div className={styles.choices} role="group" aria-label="한 칸의 크기">
                    {problem.choices.map((choice) => (
                        <button key={choice} type="button" aria-pressed={response === choice} disabled={isDone} onClick={() => change(choice)}>{choice}{figure.unit}</button>
                    ))}
                </div>
            )}

            {figure.kind === 'bar-torn' && isHinted && !isDone && (
                <div className={styles.stepTest} role="group" aria-label="한 칸의 크기 바꿔 보기">
                    <span>한 칸의 크기: <strong>{testStep}</strong>{figure.unit}</span>
                    <button type="button" disabled={testStep === 1} onClick={() => setTestStep(testStep - 1)} aria-label="한 칸의 크기 줄이기">−</button>
                    <button type="button" disabled={testStep === 10} onClick={() => setTestStep(testStep + 1)} aria-label="한 칸의 크기 늘리기">+</button>
                </div>
            )}
            {input === 'number' && <NumberPad value={response} onChange={change} onEnter={check} kind={problem.pad} unit={unit} disabled={isDone} />}

            <div role="status">
                {status === 'wrong' && <p className={styles.wrong}>✗ {retryText(problem, response, isUnfinished)}</p>}
                {isHinted && !isDone && <p className={styles.hint}>💡 <MathText>{problem.hint}</MathText></p>}
            </div>
            {isHinted && !isDone && figure.kind === 'cells' && (figure.isReverse
                ? <Film size={figure.size} below={figure.cells} cells={response} move={figure.move} label="내가 칠한 모양(노란 필름)을 돌려서 아래 모양과 겹치는지 보세요." />
                : <Film size={figure.size} below={figure.cells} cells={figure.cells} move={figure.move} label="노란 필름이 움직이면 어느 칸으로 가는지 보세요." />)}

            {isDone ? (
                <div className={styles.done} role="status">
                    <p className={status === 'revealed' ? styles.revealed : styles.correct}>
                        {status === 'correct' && `✓ 맞았어요! +${earned} 코인`}
                        {status === 'close' && `✓ 가까워요! 가운데는 ${problem.solution}${figure.unit}예요. +${earned} 코인`}
                        {status === 'revealed' && (['cells', 'parts', 'heights'].includes(input) ? '위의 그림이 정답이에요.' : <>정답: <MathText>{problem.ans}</MathText></>)}
                    </p>
                    <p><MathText>{problem.exp}</MathText></p>
                    {figure.kind === 'cells' && <DoneFilm problem={problem} />}
                    {/* Focused so that Enter goes on to the next problem */}
                    <Button autoFocus onClick={onNext} fullWidth size="large">{nextLabel}</Button>
                </div>
            ) : (
                <div className={styles.actions}>
                    <Button onClick={check} disabled={!isReady(problem, response)} fullWidth size="large">확인하기</Button>
                    <div>
                        {!isHinted && <button type="button" onClick={() => setIsHinted(true)}>💡 힌트 보기</button>}
                        <button type="button" onClick={reveal}>정답 보기</button>
                    </div>
                </div>
            )}
        </article>
    );
};

// After the answer the film shows why it is right
const DoneFilm = ({ problem: { figure } }) => (
    <Film
        size={figure.size}
        below={figure.cells}
        cells={figure.cells}
        move={figure.isReverse ? undo(figure.move) : figure.move}
        label={figure.isReverse ? '거꾸로 되돌리면 처음 모양이 돼요.' : '필름을 움직여서 다시 확인해 보세요.'}
    />
);

export default PlayCard;
