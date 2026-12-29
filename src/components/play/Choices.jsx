import React from 'react';
import MathText from '../common/MathText';
import { Picture } from './Scene';
import styles from './Choices.module.css';

export const valueOf = (choice) => (typeof choice === 'object' ? choice.label : choice);

const CIRCLED = '①②③④⑤⑥⑦⑧';

// Texts or pictures to choose from. input 'choice': one. 'pick': all that fit. 'order': one after another.
const Choices = ({ problem, response, onChange, solution }) => {
    const { choices, input, choiceUnit = '' } = problem;
    const hasPictures = typeof choices[0] === 'object';
    const chosen = Array.isArray(response) ? response : [response];

    const tap = (value) => {
        if (input === 'choice') onChange(value);
        else onChange(chosen.includes(value) ? chosen.filter((other) => other !== value) : [...chosen, value]);
    };
    const isLong = !hasPictures && choices.some((choice) => String(choice).length > 14);

    return (
        <div className={`${styles.choices} ${hasPictures ? styles.pictures : ''} ${isLong ? styles.long : ''}`} role="group" aria-label={{ choice: '하나 고르기', pick: '맞는 것 모두 고르기', order: '차례대로 누르기' }[input]}>
            {choices.map((choice) => {
                const value = valueOf(choice);
                const at = chosen.indexOf(value);
                const isRight = solution && [solution].flat().includes(value);
                return (
                    <button
                        key={value}
                        type="button"
                        aria-pressed={at !== -1}
                        className={isRight ? styles.right : ''}
                        disabled={!onChange}
                        onClick={() => tap(value)}
                    >
                        {input === 'order' && at !== -1 && <span className={styles.badge}>{at + 1}</span>}
                        {input === 'pick' && <span className={styles.check} aria-hidden="true">{at === -1 ? '☐' : '☑'}</span>}
                        {hasPictures && <><span>{value}</span><Picture {...choice} label={`${value} 그림`} /></>}
                        {!hasPictures && <span><MathText>{value}</MathText>{choiceUnit}</span>}
                    </button>
                );
            })}
        </div>
    );
};

// On paper: numbered texts, or labelled pictures
export const PrintedChoices = ({ problem, isAnswer }) => {
    const { choices, choiceUnit = '', solution } = problem;
    const marks = [solution].flat();
    if (typeof choices[0] !== 'object') {
        if (isAnswer) return null;
        return <ul className={styles.printed}>{choices.map((choice, i) => <li key={choice}>{CIRCLED[i]} <MathText>{choice}</MathText>{choiceUnit}</li>)}</ul>;
    }
    return (
        <div className={isAnswer ? styles.printedSmall : styles.printedPictures}>
            {choices.map((choice) => (
                <div key={choice.label} className={isAnswer && marks.includes(choice.label) ? styles.circled : ''}>
                    <span>{choice.label}</span>
                    <Picture {...choice} />
                </div>
            ))}
        </div>
    );
};

export default Choices;
