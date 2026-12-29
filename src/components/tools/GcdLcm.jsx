import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { divisors, range } from '../../problems/numbers';
import { divisionLadder, gcdOf, lcmOf } from '../../utils/math/calculators';
import { fixNumberParticles } from '../../utils/math/particles';
import ToolFrame from './ToolFrame';
import styles from './Calculator.module.css';

const LIMIT = 9999;
const EXAMPLES = [[12, 18], [8, 12], [15, 20], [24, 36], [12, 18, 30]];
const NAMES = ['첫째 수', '둘째 수', '셋째 수'];

const Numbers = ({ values, common = [] }) => (
    <span className={styles.numbers}>
        {values.map((n) => (common.includes(n) ? <strong key={n}>{n}</strong> : <span key={n}>{n}</span>))}
    </span>
);

const Ladder = ({ numbers }) => {
    const { rows, last } = divisionLadder(numbers);
    if (rows.length === 0) return <p>1 말고는 함께 나눌 수 있는 수가 없습니다.</p>;
    return (
        <table className={styles.ladder}>
            <tbody>
                {rows.map(({ divisor, numbers: row, isCommon }, i) => (
                    <tr key={i}>
                        <th scope="row" className={isCommon ? styles.common : undefined}>{divisor}</th>
                        {row.map((n, k) => <td key={k}>{n}</td>)}
                    </tr>
                ))}
                <tr className={styles.last}><th aria-label="몫" />{last.map((n, k) => <td key={k}>{n}</td>)}</tr>
            </tbody>
        </table>
    );
};

const Result = ({ numbers }) => {
    if (numbers.length === 0) return <p className={styles.note}>1부터 {LIMIT}까지의 자연수를 써넣으세요.</p>;
    const lists = numbers.map(divisors);
    if (numbers.length === 1) {
        return (
            <section className={styles.step}>
                <h2>{numbers[0]}의 약수 {lists[0].length}개</h2>
                <Numbers values={lists[0]} />
                <p className={styles.note}>수를 하나 더 쓰면 최대공약수와 최소공배수를 구합니다.</p>
            </section>
        );
    }
    const greatest = gcdOf(numbers);
    const least = lcmOf(numbers);
    const common = divisors(greatest);
    const { rows, last } = divisionLadder(numbers);
    const shared = rows.filter((row) => row.isCommon).map((row) => row.divisor);
    const all = [...rows.map((row) => row.divisor), ...last];
    const canList = numbers.every((n) => least / n <= 12);
    return (
        <>
            <dl className={styles.answers}>
                <div><dt>최대공약수</dt><dd>{greatest.toLocaleString()}</dd></div>
                <div><dt>최소공배수</dt><dd>{least.toLocaleString()}</dd></div>
            </dl>
            <section className={styles.step}>
                <h2>방법 1. 약수를 모두 써서 찾기</h2>
                {numbers.map((n, i) => <p key={i}>{n}의 약수: <Numbers values={lists[i]} common={common} /></p>)}
                <p>{fixNumberParticles(`공약수는 ${common.join(', ')}입니다. 이 가운데 가장 큰 ${greatest}이 최대공약수입니다.`)}</p>
            </section>
            {canList && (
                <section className={styles.step}>
                    <h2>배수를 써서 최소공배수 찾기</h2>
                    {numbers.map((n, i) => <p key={i}>{n}의 배수: <Numbers values={range(least / n, 1).map((k) => k * n)} common={[least]} /> …</p>)}
                    <p>{fixNumberParticles(`처음으로 함께 나오는 ${least}이 최소공배수입니다.`)}</p>
                </section>
            )}
            <section className={styles.step}>
                <h2>방법 2. 함께 나누어 찾기</h2>
                <Ladder numbers={numbers} />
                <p>최대공약수: 모든 수를 함께 나눈 수를 곱합니다. {shared.length ? `${shared.join(' × ')}${shared.length > 1 ? ` = ${greatest}` : ''}` : '없으므로 1입니다.'}</p>
                <p>최소공배수: 나눈 수와 마지막 몫을 모두 곱합니다. {all.join(' × ')} = {least.toLocaleString()}</p>
            </section>
        </>
    );
};

const Calculator = ({ start }) => {
    const [texts, setTexts] = useState([0, 1, 2].map((i) => String(start[i] ?? '')));
    const numbers = texts.map(Number).filter((n) => n > 0);
    const change = (index, value) => setTexts(texts.map((old, i) => (i === index ? value.replace(/\D/g, '').slice(0, 4) : old)));
    return (
        <ToolFrame
            lead="수를 두 개나 세 개 써넣으면 최대공약수와 최소공배수를 구하고, 푸는 과정까지 보여 줍니다. 하나만 쓰면 그 수의 약수를 모두 찾아 줍니다."
            shareLabel="이 계산 링크 복사"
            getShareCode={() => numbers.join('-')}
        >
            <div className={styles.inputs}>
                {NAMES.map((name, i) => (
                    <label key={name}>
                        {name}
                        <input inputMode="numeric" value={texts[i]} placeholder={i === 2 ? '없어도 돼요' : ''} onChange={(event) => change(i, event.target.value)} />
                    </label>
                ))}
            </div>
            <div className={styles.examples}>
                {EXAMPLES.map((example) => <button key={example.join()} type="button" onClick={() => setTexts([0, 1, 2].map((i) => String(example[i] ?? '')))}>{example.join(', ')}</button>)}
            </div>
            <div aria-live="polite"><Result numbers={numbers} /></div>
        </ToolFrame>
    );
};

const GcdLcm = () => {
    const code = useLocation().hash.slice(1);
    const shared = /^\d{1,4}(-\d{1,4}){0,2}$/.test(code) ? code.split('-').map(Number) : null;
    return <Calculator key={code} start={shared ?? EXAMPLES[0]} />;
};

export default GcdLcm;
