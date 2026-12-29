import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { calculateFractions } from '../../utils/math/calculators';
import { fixNumberParticles } from '../../utils/math/particles';
import MathText from '../common/MathText';
import ToolFrame from './ToolFrame';
import styles from './Calculator.module.css';

const OPS = [['+', '더하기'], ['-', '빼기'], ['×', '곱하기'], ['÷', '나누기']];
const CODES = { '+': 'a', '-': 's', '×': 'm', '÷': 'd' };
const PARTS = ['자연수', '분자', '분모'];
const START = { a: ['', '1', '2'], op: '+', b: ['', '2', '3'] };
const EXAMPLES = [
    { a: ['', '1', '2'], op: '+', b: ['', '1', '3'] },
    { a: ['3', '1', '4'], op: '-', b: ['1', '2', '3'] },
    { a: ['', '5', '6'], op: '×', b: ['', '3', '10'] },
    { a: ['2', '1', '2'], op: '÷', b: ['', '3', '4'] },
    { a: ['4', '', ''], op: '÷', b: ['', '2', '5'] },
];

// Empty boxes: no whole part, or a whole number without a fraction
const toNumbers = ([w, n, d]) => {
    if (w === '' && n === '' && d === '') return null;
    if (n !== '' && d === '') return null;
    return [Number(w), Number(n), d === '' ? 1 : Number(d)];
};
const write = ([w, n, d]) => [w, n && d ? `${n}/${d}` : ''].filter(Boolean).join(' ');

const FractionBox = ({ name, value, onChange }) => (
    <div className={styles.fraction} role="group" aria-label={name}>
        {PARTS.map((part, i) => (
            <input
                key={part}
                inputMode="numeric"
                aria-label={`${name}의 ${part}`}
                value={value[i]}
                placeholder={part}
                onChange={(event) => onChange(value.map((old, k) => (k === i ? event.target.value.replace(/\D/g, '').slice(0, 4) : old)))}
            />
        ))}
    </div>
);

const Result = ({ task }) => {
    const [a, b] = [toNumbers(task.a), toNumbers(task.b)];
    if (!a || !b) return <p className={styles.note}>두 수를 써넣으세요. 자연수만 쓰거나 분수만 써도 됩니다.</p>;
    if (a[2] === 0 || b[2] === 0) return <p className={styles.note}>분모는 0이 될 수 없습니다.</p>;
    const result = calculateFractions(a, task.op, b);
    if (!result) return <p className={styles.note}>0으로는 나눌 수 없습니다.</p>;
    // Shown with 4 decimal places; the difference is only the error of the computer's own decimals
    const isExact = Math.abs(result.decimal - Number(result.decimal.toFixed(4))) < 1e-9;
    return (
        <>
            <p className={styles.bigAnswer}><MathText>{`${write(task.a)} ${task.op} ${write(task.b)} = ${result.answer}`}</MathText></p>
            {!Number.isInteger(result.decimal) && <p className={styles.note}>소수로 나타내면 {isExact ? '' : '약 '}{Number(result.decimal.toFixed(4))}입니다.</p>}
            {result.isNegative && <p className={styles.note}>빼는 수가 더 커서 0보다 작은 수가 나왔습니다. 이런 수는 중학교에서 배웁니다.</p>}
            <section className={styles.step}>
                <h2>계산 과정</h2>
                <ol>
                    {result.steps.map(([name, text]) => <li key={name}><strong>{name}</strong><span><MathText>{fixNumberParticles(text)}</MathText></span></li>)}
                </ol>
            </section>
        </>
    );
};

const Calculator = ({ start }) => {
    const [task, setTask] = useState(start);
    return (
        <ToolFrame
            lead="분수의 덧셈, 뺄셈, 곱셈, 나눗셈을 계산하고 통분과 약분 과정을 차례대로 보여 줍니다. 대분수와 자연수도 넣을 수 있습니다."
            shareLabel="이 계산 링크 복사"
            getShareCode={() => `${task.a.join('.')}_${CODES[task.op]}_${task.b.join('.')}`}
        >
            <div className={styles.expression}>
                <FractionBox name="앞의 수" value={task.a} onChange={(a) => setTask({ ...task, a })} />
                <div className={styles.ops} role="group" aria-label="계산 고르기">
                    {OPS.map(([op, name]) => <button key={op} type="button" aria-label={name} aria-pressed={task.op === op} onClick={() => setTask({ ...task, op })}>{op === '-' ? '−' : op}</button>)}
                </div>
                <FractionBox name="뒤의 수" value={task.b} onChange={(b) => setTask({ ...task, b })} />
            </div>
            <div className={styles.examples}>
                {EXAMPLES.map((example) => {
                    const text = `${write(example.a)} ${example.op} ${write(example.b)}`;
                    return <button key={text} type="button" onClick={() => setTask(example)}><MathText>{text}</MathText></button>;
                })}
                <button type="button" onClick={() => setTask({ a: ['', '', ''], op: '+', b: ['', '', ''] })}>지우기</button>
            </div>
            <div aria-live="polite"><Result task={task} /></div>
        </ToolFrame>
    );
};

const readCode = (code) => {
    const found = code.match(/^(\d{0,4})\.(\d{0,4})\.(\d{0,4})_([asmd])_(\d{0,4})\.(\d{0,4})\.(\d{0,4})$/);
    if (!found) return null;
    const op = Object.keys(CODES).find((key) => CODES[key] === found[4]);
    return { a: found.slice(1, 4), op, b: found.slice(5, 8) };
};

const FractionCalculator = () => {
    const code = useLocation().hash.slice(1);
    return <Calculator key={code} start={readCode(code) ?? START} />;
};

export default FractionCalculator;
