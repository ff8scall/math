import { withParticle } from '../../utils/math/particles.js';

const ROWS = 10;
const SURVEYS = [
    { title: '좋아하는 간식별 학생 수', head: '간식', unit: '명', labels: ['떡', '과일', '빵', '과자', '김밥'] },
    { title: '배우고 싶은 운동별 학생 수', head: '운동', unit: '명', labels: ['축구', '수영', '농구', '배구', '야구'] },
    { title: '키우고 싶은 동물별 학생 수', head: '동물', unit: '명', labels: ['개', '토끼', '새', '고양이', '거북'] },
    { title: '반별로 읽은 책의 수', head: '반', unit: '권', labels: ['1반', '2반', '3반', '4반', '5반'] },
    { title: '마을별로 모은 빈 병의 수', head: '마을', unit: '개', labels: ['가', '나', '다', '라', '마'] },
];

const pickSurvey = (rand, count = 4) => {
    const survey = rand.pick(SURVEYS);
    return { ...survey, labels: survey.labels.slice(0, count) };
};
const heights = (rand, count, low, high) => rand.until(
    () => Array.from({ length: count }, () => rand.int(low, high)),
    (list) => new Set(list).size >= 3,
);
const listValues = ({ labels, unit }, values) => labels.map((label, i) => `${label} ${values[i]}${unit}`).join(', ');
const toTable = ({ head, labels, unit }, values) => ({ head: [head, `수 (${unit})`], columns: labels.map((label, i) => [label, values[i]]) });

const build = {
    id: 'bar-build',
    name: '표를 보고 막대 올리기',
    levels: [1, 2],
    generate: (rand, level) => {
        const survey = pickSurvey(rand);
        const step = level === 1 ? 1 : rand.pick([2, 5]);
        const rows = heights(rand, 4, 2, ROWS);
        const values = rows.map((row) => row * step);
        return {
            q: `${survey.title}를 조사한 표예요. 세로 눈금 한 칸이 ${step}${survey.unit}인 막대그래프를 완성하세요.`,
            input: 'bars',
            table: toTable(survey, values),
            figure: { kind: 'bars', ...survey, rows: ROWS, step, start: values.map(() => 0) },
            solution: values,
            traps: [
                values.map((value, i) => (i === 1 ? value - step : value)),
                ...(values[0] === values[1] ? [] : [[values[1], values[0], ...values.slice(2)]]),
            ],
            ans: listValues(survey, values),
            exp: step === 1
                ? '0이 적힌 선에서 시작해 수만큼 칸을 올려요.'
                : `한 칸이 ${step}${survey.unit}이므로 수를 ${step}로 나눈 만큼 칸을 올려요. ${withParticle(survey.labels[0], '은')} ${values[0]} ÷ ${step} = ${rows[0]}칸이에요.`,
            hint: '✗ 표시가 있는 막대만 다시 맞춰 보세요. 맨 아래 선이 0이에요.',
        };
    },
};

const fix = {
    id: 'bar-fix',
    name: '표와 다른 막대 고치기',
    levels: [2, 3],
    generate: (rand, level) => {
        const wrongCount = level === 2 ? 1 : 2;
        const survey = pickSurvey(rand, level === 2 ? 4 : 5);
        const step = rand.pick([2, 5, 10]);
        const rows = heights(rand, survey.labels.length, 2, ROWS - 1);
        const values = rows.map((row) => row * step);
        const wrong = rand.pickN(rows.map((_, i) => i), wrongCount);
        const start = values.map((value, i) => (wrong.includes(i) ? value + (rand.bool() ? step : -step) : value));
        const names = [...wrong].sort((a, b) => a - b).map((i) => `${survey.labels[i]} ${start[i] / step}칸 → ${rows[i]}칸`);
        return {
            q: `표를 보고 그린 막대그래프인데 막대 ${wrongCount}개가 틀렸어요. 눈금 한 칸은 ${step}${survey.unit}이에요. 틀린 막대를 찾아 바르게 고치세요.`,
            input: 'bars',
            table: toTable(survey, values),
            figure: { kind: 'bars', ...survey, rows: ROWS, step, start },
            solution: values,
            traps: [start],
            ans: names.join(', '),
            exp: `한 칸이 ${step}${survey.unit}이므로 (막대의 칸 수) × ${step}가 표의 수와 같아야 해요.`,
            hint: '막대마다 칸 수를 세고 한 칸의 크기를 곱해서 표와 견주어 보세요.',
        };
    },
};

const SCALES = [2, 5, 10];
const fits = (values, step) => values.every((value) => value % step === 0 && value / step <= ROWS);

const scale = {
    id: 'bar-scale',
    name: '알맞은 눈금 고르기',
    levels: [2],
    generate: (rand) => {
        const survey = pickSurvey(rand);
        const answer = rand.pick(SCALES);
        const values = rand.until(
            () => heights(rand, 4, 2, ROWS).map((row) => row * answer),
            (list) => SCALES.every((step) => fits(list, step) === (step === answer)),
        );
        const others = SCALES.filter((step) => step !== answer).map((step) => (
            Math.max(...values) / step > ROWS
                ? `${step}${survey.unit}이면 ${ROWS}칸을 넘는 막대가 있어요.`
                : `${step}${survey.unit}이면 눈금에 딱 맞지 않는 막대가 있어요.`
        ));
        return {
            q: `${survey.title}를 막대그래프로 나타내려고 해요. 세로가 ${ROWS}칸일 때 모든 막대가 눈금에 딱 맞으려면 한 칸을 몇 ${survey.unit}으로 해야 할까요?`,
            input: 'choice',
            choices: SCALES,
            table: toTable(survey, values),
            figure: { kind: 'bar-scale', ...survey, rows: ROWS, values },
            solution: answer,
            traps: SCALES.filter((step) => step !== answer),
            ans: `${answer}${survey.unit}`,
            exp: others.join(' '),
            hint: '한 칸의 크기를 바꾸면서 모든 막대가 그래프 안에 들어가고 눈금에 딱 맞는지 살펴보세요.',
        };
    },
};

const torn = {
    id: 'bar-torn',
    name: '찢어진 그래프 되살리기',
    levels: [3],
    generate: (rand) => {
        const survey = pickSurvey(rand);
        const step = rand.pick([2, 3, 4, 5, 10]);
        const [known, asked] = rand.pickN([0, 1, 2, 3], 2);
        // The difference in rows must not give the same answer as the right way
        const rows = rand.until(() => heights(rand, 4, 3, ROWS), (list) => list[known] !== list[asked]);
        const [knownValue, answer] = [rows[known] * step, rows[asked] * step];
        return {
            q: `세로 눈금의 수가 찢어져 보이지 않아요. ${survey.labels[known]}의 막대가 ${knownValue}${survey.unit}을 나타낼 때, ${survey.labels[asked]}의 막대는 몇 ${survey.unit}을 나타낼까요?`,
            input: 'number',
            figure: { kind: 'bar-torn', ...survey, rows: ROWS, heights: rows, known, asked, knownValue, step },
            solution: String(answer),
            traps: [String(knownValue + rows[asked] - rows[known]), String(rows[asked])],
            ans: `${answer}${survey.unit}`,
            exp: `${survey.labels[known]}의 막대는 ${rows[known]}칸이므로 한 칸은 ${knownValue} ÷ ${rows[known]} = ${step}${survey.unit}이에요. ${survey.labels[asked]}의 막대는 ${rows[asked]}칸이므로 ${step} × ${rows[asked]} = ${answer}${survey.unit}이에요.`,
            hint: `${survey.labels[known]}의 막대가 몇 칸인지 세어서 한 칸의 크기부터 알아내세요. 아래에서 한 칸의 크기를 바꿔 볼 수 있어요.`,
        };
    },
};

const findPairs = ({ total, longest, other }) => {
    const rest = total - longest - other;
    const pairs = [];
    for (let a = 1; a < rest - a; a++) {
        const b = rest - a;
        if (b < longest && a !== other && b !== other) pairs.push([a, b]);
    }
    return pairs;
};

const all = {
    id: 'bar-all',
    name: '조건에 맞는 그래프 모두 만들기',
    levels: [4],
    generate: (rand) => {
        const survey = pickSurvey(rand);
        const rule = rand.until(() => {
            const longest = rand.int(7, ROWS);
            const other = rand.int(1, longest - 1);
            return { longest, other, total: longest + other + rand.int(5, longest * 2 - 3) };
        }, (conditions) => {
            const { length } = findPairs(conditions);
            return length >= 2 && length <= 4;
        });
        const { longest, other, total } = rule;
        const rest = total - longest - other;
        const solution = findPairs(rule);
        const { labels, unit } = survey;
        return {
            q: `막대 4개의 합은 ${total}${unit}이고, 길이는 모두 달라요. 가장 긴 막대는 ${labels[0]} ${longest}${unit}, ${withParticle(labels[1], '은')} ${other}${unit}이에요. 나머지 두 막대가 될 수 있는 수를 모두 찾으세요. (한 칸은 1${unit}, 두 막대의 순서는 따지지 않아요.)`,
            input: 'album',
            figure: { kind: 'bar-album', ...survey, rows: ROWS, step: 1, rule, start: [longest, other, 0, 0] },
            solution,
            traps: [solution.slice(1), [...solution.slice(1), [rest - longest, longest]]],
            ans: solution.map((pair) => pair.join('와 ')).join(' / '),
            exp: `나머지 두 막대의 합은 ${total} - ${longest} - ${other} = ${rest}이에요. 합이 ${rest}인 두 수 중에서 서로 다르고, ${longest}보다 작고, ${other}가 아닌 것만 골라요.`,
            hint: '나머지 두 막대의 합부터 구하고, 작은 수부터 차례로 넣어 보세요.',
        };
    },
};

export const barGraphTypes = [build, fix, scale, torn, all];
