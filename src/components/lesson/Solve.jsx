import React, { useEffect, useRef, useState } from 'react';
import { answerText, gradeItem, whyWrong } from '../../lessons/ask';
import { emptyResponse, isReady } from '../../problems/response';
import MathText from '../common/MathText';
import Choices from '../play/Choices';
import Figure, { DataTable } from '../play/Figure';
import NumberPad from '../play/NumberPad';
import { PRAISE, SHOWN_LINE } from './lines';
import styles from './Lesson.module.css';

const HOW_TO = {
    parts: '칸을 눌러 칠하세요. 다시 누르면 지워져요.',
    cells: '칸을 눌러 칠하세요. 다시 누르면 지워져요.',
    pick: '맞는 것을 모두 고르세요.',
    order: '차례대로 누르세요. 다시 누르면 취소돼요.',
    heights: '칸을 누를 때마다 수가 1씩 커져요.',
    bars: '막대를 끌거나 원하는 높이를 누르세요.',
    points: '세로선 위를 눌러 점을 찍으세요.',
    dot: '모눈의 점을 눌러 놓으세요.',
};
const ON_PICTURE = ['parts', 'heights', 'cells', 'bars', 'points', 'dot'];
// After a wrong answer the first key starts a new number instead of adding to the old one
const afterWrong = (item, old, next) => (item.problem.input === 'number' && item.problem.pad !== 'fraction' && typeof next === 'string' && next.length > old.length && next.startsWith(old) ? next.slice(old.length) : next);

const start = (item) => (item.slide ? item.slide.start ?? item.slide.min : emptyResponse(item.problem));

// The picture and the way to answer. Without onChange it is only looked at.
const Board = ({ item, response, onChange, onEnter, taps, onTap, isHinted, isDone, wrongAt, keysAt }) => {
    const { problem, slide, tap, eq } = item;
    const { input } = problem;
    const isTapping = tap && taps < tap.n && !isDone;
    const figure = tap ? tap.pic(isDone ? tap.n : taps) : slide ? slide.pic(response) : problem.figure;
    const shown = figure === problem.figure ? problem : { ...problem, figure };
    return (
        <>
            {eq && <p className={styles.equation}><MathText>{eq}</MathText></p>}
            {problem.table && <DataTable table={problem.table} />}
            {figure.kind !== 'none' && (
                <div className={styles.picture}>
                    <Figure problem={shown} response={response} onChange={onChange && ON_PICTURE.includes(input) ? onChange : undefined} aids={{ isHinted, isDone, wrongAt, legs: isDone ? 9 : isHinted ? 1 : 0, step: figure.step }} />
                </div>
            )}
            {isTapping && <button type="button" className={styles.tapButton} onClick={onTap}>👆 {tap.label} <small>({taps}/{tap.n})</small></button>}
            {!isTapping && onChange && HOW_TO[input] && <p className={styles.howTo}>{HOW_TO[input]}</p>}
            {slide && (
                <label className={styles.slider}>
                    <strong><MathText>{slide.label ? slide.label(response) : response}</MathText></strong>
                    <input type="range" min={slide.min} max={slide.max} step={slide.step ?? 1} value={response} disabled={!onChange} onChange={(event) => onChange(Number(event.target.value))} aria-label={slide.name ?? '밀어서 바꾸기'} />
                </label>
            )}
            {!isTapping && ['choice', 'pick', 'order'].includes(input) && <Choices problem={problem} response={response} onChange={onChange} solution={isDone && input !== 'order' ? problem.solution : undefined} />}
            {!isTapping && input === 'number' && <NumberPad value={response} onChange={onChange ?? (() => {})} onEnter={onEnter} kind={problem.pad} unit={problem.unit} disabled={!onChange} keysAt={keysAt} />}
        </>
    );
};

const useAnswer = (item) => {
    const [response, setResponse] = useState(() => start(item));
    const [taps, setTaps] = useState(0);
    const isTapped = !item.tap || taps >= item.tap.n;
    const canCheck = isTapped && (item.slide ? true : isReady(item.problem, response));
    return { response, setResponse, taps, tap: () => setTaps(taps + 1), canCheck };
};

const Footer = ({ onKeys, tone, children, label, onClick, disabled, isFocused }) => {
    const button = useRef(null);
    useEffect(() => { if (isFocused) button.current?.focus({ preventScroll: true }); }, [isFocused, label]);
    return (
        <div className={`${styles.footer} ${styles[tone] ?? ''}`}>
            <div className={styles.footerInner}>
                <div role="status" className={styles.message}>{children}</div>
                {onKeys && <div ref={onKeys} className={styles.keys} />}
                <button ref={button} type="button" className={styles.mainButton} disabled={disabled} onClick={onClick}>{label}</button>
            </div>
        </div>
    );
};

// One small question on the way to the answer
const Step = ({ item, onNext, onSay, nextLabel }) => {
    const { response, setResponse, taps, tap, canCheck } = useAnswer(item);
    const [state, setState] = useState({ kind: 'asking', tries: 0 });
    const isDone = state.kind === 'right' || state.kind === 'shown';
    const answer = answerText(item);
    const [keysAt, setKeysAt] = useState(null);
    const box = useRef(null);
    useEffect(() => { box.current?.scrollIntoView({ block: 'nearest' }); }, []);

    const check = () => {
        if (!canCheck || isDone) return;
        const result = gradeItem(item, response);
        if (result.isCorrect) {
            setState({ kind: 'right', tries: state.tries });
            return;
        }
        const tries = state.tries + 1;
        const isShown = tries >= 2;
        const text = isShown ? `${answer ? `답은 ${answer}. ` : ''}${item.exp ?? '그림을 보며 한 번 더 확인해요.'}` : whyWrong(item, response, result);
        if (isShown) setResponse(item.problem.solution);
        setState({ kind: isShown ? 'shown' : 'wrong', tries, text });
        onSay(text);
    };
    const change = (next) => {
        setResponse(state.kind === 'wrong' ? afterWrong(item, response, next) : next);
        if (state.kind === 'wrong') setState({ kind: 'asking', tries: state.tries });
    };

    return (
        <div ref={box} className={styles.step}>
            <p className={styles.stepQuestion}><MathText>{item.q}</MathText></p>
            <Board item={item} response={response} onChange={isDone ? undefined : change} onEnter={check} taps={taps} onTap={tap} isHinted={state.tries > 0} isDone={isDone} keysAt={keysAt} />
            <Footer
                onKeys={setKeysAt}
                tone={{ right: 'good', shown: 'info', wrong: 'bad' }[state.kind]}
                label={isDone ? nextLabel : '확인'}
                disabled={!isDone && !canCheck}
                isFocused={isDone}
                onClick={isDone ? onNext : check}
            >
                {state.kind === 'right' && <strong>✓ 좋아요!</strong>}
                {state.text && !['asking', 'right'].includes(state.kind) && <MathText>{state.text}</MathText>}
            </Footer>
        </div>
    );
};

const DoneSteps = ({ steps }) => (
    <ol className={styles.doneSteps}>
        {steps.map((step, i) => <li key={i}><span><MathText>{step.q}</MathText></span> <strong><MathText>{answerText(step) ?? '✓'}</MathText></strong></li>)}
    </ol>
);

// One question from start to finish. A mistake is first explained, then cut into small
// steps, and at last the whole solution is shown.
// guide: 'last' | 'all' starts with the steps, for solving together.
// onDone({ isSolved }): solved without the steps.
const Solve = ({ item, guide, onDone, onSay, doneLabel = '다음' }) => {
    const { response, setResponse, taps, tap, canCheck } = useAnswer(item);
    const { steps, problem } = item;
    const hasSteps = steps.length > 0;
    const [stepAt, setStepAt] = useState(guide && hasSteps ? (guide === 'last' ? steps.length - 1 : 0) : null);
    const [state, setState] = useState({ kind: 'asking', tries: 0, isHelped: Boolean(guide) });
    const [praise] = useState(() => PRAISE[Math.floor(Math.random() * PRAISE.length)]);
    const [wrongAt, setWrongAt] = useState([]);
    const isStepping = stepAt !== null && stepAt < steps.length;
    const isDone = state.kind === 'right' || state.kind === 'shown';
    const answer = answerText(item);
    const [keysAt, setKeysAt] = useState(null);

    const check = () => {
        if (!canCheck || isDone) return;
        const result = gradeItem(item, response);
        if (result.isCorrect) {
            setState({ ...state, kind: 'right' });
            onSay([praise, item.exp]);
            return;
        }
        const tries = state.tries + 1;
        setWrongAt(result.wrongAt ?? []);
        if (tries >= 3 || (tries === 2 && !hasSteps && !item.isType)) {
            setResponse(problem.solution);
            setState({ ...state, kind: 'shown', tries });
            onSay([SHOWN_LINE, item.exp]);
            return;
        }
        const text = whyWrong(item, response, result);
        setState({ ...state, kind: 'wrong', tries, text });
        onSay(text);
    };
    const split = () => {
        setStepAt(0);
        setResponse(start(item));
        setState({ ...state, kind: 'asking', isHelped: true });
        onSay(steps[0].q);
    };
    const nextStep = () => {
        setStepAt(stepAt + 1);
        onSay(steps[stepAt + 1]?.q ?? item.q);
    };
    const change = (next) => {
        setResponse(state.kind === 'wrong' ? afterWrong(item, response, next) : next);
        setWrongAt([]);
        if (state.kind === 'wrong' && !(state.tries === 2 && hasSteps)) setState({ ...state, kind: 'asking' });
    };

    const doneSteps = stepAt === null ? [] : steps.slice(0, stepAt);
    const mustSplit = state.kind === 'wrong' && state.tries === 2 && hasSteps && stepAt === null;

    return (
        <div className={styles.solve}>
            <p className={isStepping ? styles.smallQuestion : styles.question}><MathText>{item.q}</MathText></p>
            {isStepping && !steps[stepAt].problem.figure.w && !steps[stepAt].tap && <Board item={{ ...item, tap: undefined, problem: { ...problem, input: 'none' }, slide: undefined }} response={start(item)} isHinted />}
            {doneSteps.length > 0 && !isDone && <DoneSteps steps={doneSteps} />}
            {isStepping
                ? <Step key={stepAt} item={steps[stepAt]} onNext={nextStep} onSay={onSay} nextLabel={stepAt + 1 < steps.length ? '다음 질문' : '이제 처음 문제로'} />
                : (
                    <>
                        <Board item={item} response={response} onChange={isDone || mustSplit ? undefined : change} onEnter={check} taps={taps} onTap={tap} isHinted={state.tries > 0} isDone={isDone} wrongAt={wrongAt} keysAt={keysAt} />
                        <Footer
                            onKeys={setKeysAt}
                            tone={{ right: 'good', shown: 'info', wrong: 'bad' }[state.kind]}
                            label={isDone ? doneLabel : mustSplit ? '작은 질문으로 나눠 풀기' : '확인'}
                            disabled={!isDone && !mustSplit && !canCheck}
                            isFocused={isDone || mustSplit}
                            onClick={isDone ? () => onDone({ isSolved: state.kind === 'right' && !state.isHelped, isRight: state.kind === 'right' }) : mustSplit ? split : check}
                        >
                            {state.kind === 'right' && <><strong>✓ {praise}</strong> {item.exp && <MathText>{item.exp}</MathText>}</>}
                            {state.kind === 'shown' && <><strong>답은 {answer ? <MathText>{answer}</MathText> : '그림과 같아요'}</strong> {item.exp && <MathText>{item.exp}</MathText>}</>}
                            {state.kind === 'wrong' && <MathText>{state.text}</MathText>}
                        </Footer>
                    </>
                )}
        </div>
    );
};

export { Footer };
export default Solve;
