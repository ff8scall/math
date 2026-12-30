import React from 'react';
import { answerText } from '../../lessons/ask';
import { getExamples } from '../../lessons/examples';
import { emptyResponse } from '../../problems/response';
import MathText from '../common/MathText';
import { PrintedChoices } from '../play/Choices';
import Figure, { DataTable } from '../play/Figure';
import styles from './Examples.module.css';

const ON_PICTURE = ['parts', 'heights', 'cells', 'bars', 'points', 'dot'];

const Question = ({ item }) => {
    const { problem, tap, slide, eq } = item;
    const figure = tap ? tap.pic(tap.n) : slide ? slide.pic(slide.start ?? slide.min) : problem.figure;
    return (
        <>
            {eq && <p className={styles.equation}><MathText>{eq}</MathText></p>}
            {problem.table && <DataTable table={problem.table} />}
            {figure.kind !== 'none' && <div className={styles.picture}><Figure problem={{ ...problem, figure }} response={slide ? undefined : emptyResponse(problem)} /></div>}
            {problem.choices && <div className={styles.choices}><PrintedChoices problem={problem} /></div>}
        </>
    );
};

const Answer = ({ item, answer }) => (
    <>
        <p><strong>답: <MathText>{answer ?? '아래 그림과 같아요'}</MathText></strong></p>
        {ON_PICTURE.includes(item.problem.input) && <div className={styles.picture}><Figure problem={item.problem} response={item.problem.solution} aids={{ isDone: true }} /></div>}
        {item.exp && <p><MathText>{item.exp}</MathText></p>}
    </>
);

const Example = ({ example: { item, answer, mistakes }, n }) => (
    <article className={styles.example}>
        <h3>예제 {n}</h3>
        <p className={styles.question}><MathText>{item.q}</MathText></p>
        <Question item={item} />
        <details>
            <summary>풀이 보기</summary>
            {item.steps.length > 0 && (
                <ol className={styles.steps}>
                    {item.steps.map((step, i) => (
                        <li key={i}>
                            <p><MathText>{step.q}</MathText></p>
                            <Question item={step} />
                            <p><strong><MathText>{answerText(step) ?? ''}</MathText></strong> {step.exp && <MathText>{step.exp}</MathText>}</p>
                        </li>
                    ))}
                </ol>
            )}
            <Answer item={item} answer={answer} />
            {mistakes.length > 0 && (
                <>
                    <h4>이렇게 틀리기 쉬워요</h4>
                    <ul className={styles.mistakes}>
                        {mistakes.map(({ key, text }) => <li key={key}><strong><MathText>{key}</MathText></strong> <span><MathText>{text}</MathText></span></li>)}
                    </ul>
                </>
            )}
        </details>
    </article>
);

const Examples = ({ lessonKey, content }) => (
    <section className={styles.examples}>
        <h2>예제와 풀이</h2>
        <p>수업에서는 수가 바뀐 문제가 나와요. 먼저 스스로 풀어 보고 풀이를 열어 보세요.</p>
        {getExamples(lessonKey, content).map((example, i) => <Example key={i} example={example} n={i + 1} />)}
    </section>
);

export default Examples;
