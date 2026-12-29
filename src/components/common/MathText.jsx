import React from 'react';
import styles from './MathText.module.css';

// Shows fractions inside a sentence the way textbooks print them.
// The slash stays in the text for screen readers, search engines and copying.
const MathText = ({ children }) => String(children)
    .split(/((?:\d+|□)\/\d+)/)
    .map((part, i) => {
        if (i % 2 === 0) return part;
        const [numerator, denominator] = part.split('/');
        return (
            <span key={i} className={styles.fraction}>
                <span>{numerator}</span>
                <span className={styles.slash}>/</span>
                <span className={styles.denominator}>{denominator}</span>
            </span>
        );
    });

export default MathText;
