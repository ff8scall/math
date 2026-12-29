import React from 'react';
import CellBoard from './CellBoard';
import Chart from './Chart';
import DotBoard from './DotBoard';
import Scene from './Scene';
import styles from './Figures.module.css';

export const DataTable = ({ table }) => (
    <table className={styles.table}>
        <tbody>
            <tr>
                <th scope="row">{table.head[0]}</th>
                {table.columns.map(([label]) => <th key={label} scope="col">{label}</th>)}
            </tr>
            <tr>
                <th scope="row">{table.head[1]}</th>
                {table.columns.map(([label, value]) => <td key={label}>{value}</td>)}
            </tr>
        </tbody>
    </table>
);

// One picture for play, print and answers. Without onChange it is only looked at.
// aids: { legs, wrongAt, step } are the hints and marks to show on it.
const Figure = ({ problem, response, onChange, aids = {} }) => {
    const { figure } = problem;
    const chart = { labels: figure.labels, unit: figure.unit, rows: figure.rows, step: figure.step, wrongAt: aids.wrongAt };
    const changeOne = onChange && ((index, value) => onChange((current) => current.map((old, i) => (i === index ? value : old))));

    switch (figure.kind) {
        case 'scene':
            return <Scene problem={problem} response={response} onChange={onChange} aids={aids} />;
        case 'dots':
            return <DotBoard figure={figure} dot={response} onChange={onChange} legs={aids.legs} />;
        case 'cells': {
            const boards = [
                <div key="given" className={styles.givenBoard}>
                    <CellBoard size={figure.size} cells={figure.cells} label={figure.isReverse ? '움직인 뒤의 모양' : '처음 모양'} />
                </div>,
                <span key="arrow" className={styles.arrow} aria-hidden="true">➔</span>,
                <div key="mine" className={styles.myBoard}>
                    <CellBoard size={figure.size} cells={response} onChange={onChange} label={figure.isReverse ? '처음 모양을 칠하는 모눈' : '움직인 모양을 칠하는 모눈'} />
                </div>,
            ];
            return <div className={styles.boardPair}>{figure.isReverse ? boards.reverse() : boards}</div>;
        }
        case 'cells-album':
            return <div className={styles.soloBoard}><CellBoard size={figure.size} cells={response} onChange={onChange} label="무늬를 만드는 모눈" /></div>;
        case 'bars':
            return <Chart {...chart} values={response} onChange={changeOne} locked={figure.locked} showEveryNumber={figure.step === 1} />;
        case 'bar-album':
            return <Chart {...chart} values={response} onChange={changeOne} locked={[0, 1]} showEveryNumber />;
        case 'bar-scale':
            return <Chart {...chart} step={response} values={response === null ? figure.values.map(() => 0) : figure.values} />;
        case 'bar-torn':
            // Bars are drawn in rows, so they keep their height whatever one row is worth
            return <Chart {...chart} isTorn step={aids.step ?? null} values={figure.heights.map((height) => height * (aids.step ?? 1))} />;
        case 'line':
            return <Chart {...chart} kind="line" values={response} onChange={changeOne} showEveryNumber={figure.step === 1} />;
        case 'line-between':
            return (
                <Chart
                    {...chart}
                    kind="line"
                    values={figure.values}
                    between={figure.at}
                    betweenLabel={figure.betweenLabel}
                    betweenValue={response}
                    onBetween={onChange}
                />
            );
        default:
            return null;
    }
};

export default Figure;
