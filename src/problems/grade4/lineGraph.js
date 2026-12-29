import { withParticle } from '../../utils/math/particles.js';

const ROWS = 10;
// Only quantities that change little by little
const RECORDS = [
    { title: '하루 중 가장 낮은 기온', unit: '℃', times: ['월', '화', '수', '목', '금'], steps: [1, 2] },
    { title: '콩나물의 키', unit: 'cm', times: ['월', '화', '수', '목', '금'], steps: [1, 2], trend: 1 },
    { title: '물통에 남은 물의 높이', unit: 'cm', times: ['1분', '2분', '3분', '4분', '5분'], steps: [1, 2, 5], trend: -1 },
    { title: '해바라기의 키', unit: 'cm', times: ['1주', '2주', '3주', '4주', '5주'], steps: [5], trend: 1 },
];
const GAPS = [
    { title: '교실의 온도', unit: '℃', times: ['8시', '10시', '12시', '2시'], between: ['9시', '11시', '1시'], trend: 1 },
    { title: '타고 있는 양초의 길이', unit: 'cm', times: ['0분', '20분', '40분', '60분'], between: ['10분', '30분', '50분'], trend: -1 },
    { title: '봉숭아의 키', unit: 'cm', times: ['1주', '3주', '5주', '7주'], between: ['2주', '4주', '6주'], trend: 1 },
];

const plot = {
    id: 'line-plot',
    name: '표를 보고 점 찍고 잇기',
    levels: [1, 2],
    generate: (rand, level) => {
        const record = rand.pick(RECORDS.filter(({ steps }) => (level === 1 ? steps.includes(1) : steps.some((s) => s > 1))));
        const step = level === 1 ? 1 : rand.pick(record.steps.filter((s) => s > 1));
        const rows = rand.until(() => {
            const list = Array.from({ length: 5 }, () => rand.int(1, ROWS));
            return record.trend ? list.sort((a, b) => (a - b) * record.trend) : list;
        }, (list) => list.every((row, i) => i === 0 || Math.abs(row - list[i - 1]) <= 5) && new Set(list).size >= (record.trend ? 5 : 4));
        const values = rows.map((row) => row * step);
        return {
            q: `${withParticle(record.title, '을')} 재어 나타낸 표예요. 세로 눈금 한 칸이 ${step}${record.unit}인 꺾은선그래프를 완성하세요.`,
            input: 'points',
            table: { head: ['때', `값 (${record.unit})`], columns: record.times.map((time, i) => [time, values[i]]) },
            figure: { kind: 'line', unit: record.unit, labels: record.times, rows: ROWS, step },
            solution: values,
            // Every point one place to the side
            traps: [[...values.slice(1), values[0]], values.map((value, i) => (i === 2 ? value + (value === ROWS * step ? -step : step) : value))],
            ans: record.times.map((time, i) => `${time} ${values[i]}${record.unit}`).join(', '),
            exp: `가로의 때와 세로의 값이 만나는 곳에 점을 찍고, 점을 차례로 선분으로 이어요.${step > 1 ? ` 한 칸이 ${step}${record.unit}인 것에 주의해요.` : ''}`,
            hint: '✗ 표시가 있는 곳의 점만 다시 찍어 보세요. 가로의 때부터 찾고 위로 올라가요.',
        };
    },
};

const between = {
    id: 'line-between',
    name: '재지 않은 때의 값 짐작하기',
    levels: [2],
    generate: (rand) => {
        const record = rand.pick(GAPS);
        const step = rand.pick([1, 2]);
        const at = rand.int(0, record.between.length - 1);
        const rows = rand.until(() => (
            Array.from({ length: 4 }, () => rand.int(1, ROWS)).sort((a, b) => (a - b) * record.trend)
        ), (list) => {
            const change = Math.abs(list[at] - list[at + 1]) * step;
            // Big enough that the value of a measured point never counts as close
            return change % 2 === 0 && change >= 4 && list.every((row, i) => i === 0 || (row !== list[i - 1] && Math.abs(row - list[i - 1]) <= 6));
        });
        const values = rows.map((row) => row * step);
        const [low, high] = [values[at], values[at + 1]];
        const answer = (low + high) / 2;
        return {
            q: `${withParticle(record.title, '을')} ${record.times.join(', ')}에 재어 꺾은선그래프로 나타냈어요. ${record.between[at]}의 값은 약 몇 ${record.unit}였을까요? 점선 위의 점을 움직여 짐작해 보세요. (세로 눈금 한 칸은 ${step}${record.unit})`,
            printQ: `${withParticle(record.title, '을')} ${record.times.join(', ')}에 재어 꺾은선그래프로 나타냈어요. ${record.between[at]}의 값은 약 몇 ${record.unit}였을까요? (세로 눈금 한 칸은 ${step}${record.unit})`,
            input: 'near',
            tolerance: 1,
            figure: { kind: 'line-between', unit: record.unit, labels: record.times, rows: ROWS, step, values, at, betweenLabel: record.between[at] },
            solution: answer,
            traps: [low, high],
            ans: `약 ${answer}${record.unit}`,
            exp: `${withParticle(record.between[at], '은')} ${withParticle(record.times[at], '과')} ${record.times[at + 1]}의 한가운데예요. ${low}와 ${high}의 가운데인 ${answer}${record.unit}쯤으로 짐작해요. 직접 잰 값이 아니어서 "약"을 붙여요.`,
            hint: '점선이 꺾은선과 만나는 곳에 점을 놓고, 왼쪽 눈금을 읽어 보세요.',
        };
    },
};

export const lineGraphTypes = [plot, between];
