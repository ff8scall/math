import { pic, range, rect, table, text, withParticle } from '../kit.js';
import { beside, chart } from './pics1.js';

const SURVEYS = [
    { title: '좋아하는 간식별 학생 수', unit: '명', thing: '간식', labels: ['떡', '과일', '빵', '과자'] },
    { title: '배우고 싶은 운동별 학생 수', unit: '명', thing: '운동', labels: ['축구', '수영', '농구', '배구'] },
    { title: '좋아하는 계절별 학생 수', unit: '명', thing: '계절', labels: ['봄', '여름', '가을', '겨울'] },
    { title: '반별로 읽은 책의 수', unit: '권', thing: '반', labels: ['1반', '2반', '3반', '4반'] },
    { title: '마을별로 심은 나무의 수', unit: '그루', thing: '마을', labels: ['별빛', '달빛', '햇살', '바람'] },
];
const amount = (unit) => ({ 명: '학생 수', 권: '책의 수', 그루: '나무의 수' }[unit]);
// Bars of different heights. rows counts the squares of each bar.
const survey = (r, steps = [2, 5, 10], high = 10) => {
    const base = r.pick(SURVEYS);
    const step = r.pick(steps);
    const rows = r.until(() => range(4).map(() => r.int(2, high)), (list) => new Set(list).size === 4);
    return { ...base, step, squares: rows, values: rows.map((n) => n * step) };
};
const listOf = ({ labels, unit }, values) => labels.map((label, i) => `${label} ${values[i]}${unit}`).join(', ');

// --- 1. 막대그래프 알기
const oneSquare = (r) => {
    const data = survey(r, [2, 3, 4, 5, 10, 20]);
    const { step, unit } = data;
    return {
        q: `세로 눈금 한 칸은 몇 ${withParticle(unit, '을')} 나타낼까요?`, pic: chart(data), a: step, unit,
        why: { 1: '한 칸이 언제나 1은 아니에요. 0부터 다음 수까지 몇 칸인지 세어 보세요.', 5: '5는 칸의 수예요. 다섯 칸이 얼마를 나타내는지 보고 나누어요.', [step * 5]: '그것은 다섯 칸이 나타내는 수예요. 한 칸은 더 작아요.', _: `0에서 ${step * 5}까지 몇 칸인지 세고, 그 수를 똑같이 나누어 보세요.` },
        steps: [
            { q: `0에서 ${step * 5}까지는 몇 칸일까요?`, a: 5, unit: '칸', why: { 6: '선의 수를 세었어요. 선과 선 사이의 칸을 세어요.', _: '0이 적힌 선부터 위로 한 칸씩 세어 보세요.' }, exp: `다섯 칸이 ${step * 5}${withParticle(unit, '을')} 나타내요.` },
            { q: '한 칸은 얼마일까요?', eq: `${step * 5} ÷ 5 = □`, a: step, unit, why: { _: `5에 얼마를 곱하면 ${step * 5}이 되는지 생각해 보세요.` }, exp: `한 칸은 ${step}${unit}이에요.` },
        ],
        exp: `다섯 칸이 ${step * 5}${unit}이니까 한 칸은 ${step * 5} ÷ 5 = ${step}, 곧 ${step}${unit}이에요.`,
    };
};
const readBar = (r) => {
    const data = survey(r);
    const at = r.int(0, 3);
    const { step, unit, labels, squares, values } = data;
    return {
        q: `${withParticle(labels[at], '은')} 몇 ${unit}일까요?`, pic: chart(data), a: values[at], unit,
        why: {
            [squares[at]]: `막대의 칸 수만 세었어요. 한 칸이 몇 ${withParticle(unit, '을')} 나타내는지 먼저 알아보세요.`,
            ...Object.fromEntries(values.map((v, i) => [v, `그것은 ${labels[i]}의 수예요. 아래에 적힌 이름을 다시 보세요.`]).filter((_, i) => i !== at)),
            [values[at] + step]: '한 칸 높게 읽었어요. 막대의 윗선이 닿은 눈금을 보세요.', [values[at] - step]: '한 칸 낮게 읽었어요. 막대의 윗선이 닿은 눈금을 보세요.',
            _: '한 칸의 크기를 알아보고, 막대가 몇 칸인지 세어 곱해 보세요.',
        },
        steps: [
            { q: `세로 눈금 한 칸은 몇 ${unit}일까요?`, a: step, unit, why: { 1: `다섯 칸이 ${step * 5}이에요. 다섯으로 나누어 보세요.`, _: `다섯 칸이 ${step * 5}${withParticle(unit, '을')} 나타내요. 똑같이 나누어 보세요.` }, exp: `한 칸은 ${step}${unit}이에요.` },
            { q: `${labels[at]} 막대는 몇 칸일까요?`, a: squares[at], unit: '칸', pic: chart({ ...data, mark: [at] }), why: { _: '색이 다른 막대를 맨 아래부터 한 칸씩 세어 보세요.' }, exp: `${squares[at]}칸이에요.` },
            { q: `${step}${unit}씩 ${squares[at]}칸이면 얼마일까요?`, eq: `${step} × ${squares[at]} = □`, a: values[at], unit, why: { _: '한 칸의 크기와 칸 수를 곱해 보세요.' }, exp: `${values[at]}${unit}이에요.` },
        ],
        exp: `한 칸이 ${step}${unit}이고 ${squares[at]}칸이니까 ${step} × ${squares[at]} = ${values[at]}, 곧 ${values[at]}${unit}이에요.`,
    };
};
const partsOf = (r) => {
    const data = survey(r);
    const ask = r.pick(['가로', '세로', '막대의 길이']);
    const [thing, count] = [data.thing, amount(data.unit)];
    const a = ask === '가로' ? thing : count;
    const others = [thing, count, '조사한 날짜'];
    return {
        q: ask === '막대의 길이' ? '막대의 길이는 무엇을 나타낼까요?' : `이 그래프에서 ${withParticle(ask, '은')} 무엇을 나타낼까요?`, pic: chart(data), choices: r.shuffle(others), a,
        why: { '조사한 날짜': '이 그래프에는 날짜가 없어요. 아래와 왼쪽에 적힌 것을 읽어 보세요.', [thing]: `${withParticle(thing, '은')} 아래쪽에 옆으로 적혀 있어요. 묻는 곳을 다시 보세요.`, [count]: `${withParticle(count, '은')} 왼쪽 눈금에 위로 적혀 있어요. 묻는 곳을 다시 보세요.` },
        steps: [
            { q: '아래쪽에 옆으로 적힌 이름들은 무엇일까요?', choices: r.shuffle([thing, count]), a: thing, why: { _: `${data.labels.slice(0, 2).join(', ')}, 이런 이름들이에요.` }, exp: `가로는 ${withParticle(thing, '을')} 나타내요.` },
            { q: '왼쪽에 위로 적힌 수는 무엇일까요?', choices: r.shuffle([thing, count]), a: count, why: { _: `맨 위에 (${data.unit})이라고 적혀 있어요.`.replace('(그루)이라고', '(그루)라고') }, exp: `세로와 막대의 길이는 ${withParticle(count, '을')} 나타내요.` },
        ],
        exp: `가로는 ${thing}, 세로와 막대의 길이는 ${withParticle(count, '을')} 나타내요.`,
    };
};
const PETS = { title: '키우고 싶은 동물별 학생 수', unit: '명', labels: ['개', '고양이', '토끼', '새'], step: 1 };
const PET = [7, 5, 4, 3];
const petTable = pic(330, 76, table(5, 6, [70, 62, 62, 62, 62], 32, [['동물', ...PETS.labels], ['학생 수', ...PET]]));
const lesson1 = {
    warm: [{ q: '표를 보고 답하세요. 토끼를 키우고 싶은 학생은 몇 명일까요?', pic: petTable, a: 4, unit: '명', why: { 5: '고양이의 수예요. “토끼” 바로 아래를 보세요.', 3: '새의 수예요. “토끼” 바로 아래를 보세요.', _: '“토끼”라고 적힌 칸의 바로 아래를 보세요.' }, exp: '토끼 아래에 4가 있으니까 4명이에요.' }],
    explore: {
        say: '개를 키우고 싶은 학생은 7명이에요. 막대를 7명만큼 올려 보세요.', q: '개의 막대를 7명에 맞추세요.',
        slide: { min: 0, max: 10, step: 1, start: 0, pic: (v) => chart({ ...PETS, values: [v, ...PET.slice(1)], every: 1 }), label: () => '밀어서 막대를 올려 보세요', name: '막대 높이' }, a: 7,
        why: (v) => (Number(v) < 7 ? '아직 7보다 낮아요. 왼쪽 눈금의 7까지 올려 보세요.' : '7보다 높아요. 왼쪽 눈금의 7까지 내려 보세요.'), exp: '막대의 윗선이 눈금 7에 닿았어요. 막대가 7명을 나타내요.',
    },
    show: [
        { say: '조사한 수를 막대로 나타낸 그래프를 막대그래프라고 해요.', pic: chart({ ...PETS, values: PET, every: 1 }) },
        { say: '가로에는 동물을, 세로에는 학생 수를 나타냈어요. 막대의 길이가 학생 수예요.', pic: chart({ ...PETS, values: PET, every: 1, mark: [0] }), eq: '개 → 7명' },
        { say: '눈금 한 칸이 언제나 1은 아니에요. 0부터 다음 수까지 칸을 세어요.', pic: chart({ ...PETS, step: 2, values: [14, 10, 8, 6] }), eq: '다섯 칸 = 10명' },
        { say: '다섯 칸이 10명이니까 한 칸은 2명이에요.', pic: chart({ ...PETS, step: 2, values: [14, 10, 8, 6] }), eq: '10 ÷ 5 = 2' },
        { say: '개는 7칸이에요. 2명씩 7칸이니까 14명이에요.', pic: chart({ ...PETS, step: 2, values: [14, 10, 8, 6], mark: [0] }), eq: '2 × 7 = 14' },
    ],
    make: [oneSquare, readBar, partsOf],
    remember: '눈금 한 칸이 얼마인지 먼저 알아보고, 막대의 칸 수를 세어요.',
};

// --- 2. 해석하기
const gapOf = (r) => {
    const data = survey(r);
    const [i, j] = r.until(() => [r.int(0, 3), r.int(0, 3)], ([x, y]) => data.values[x] > data.values[y]);
    const { step, unit, labels, squares, values } = data;
    const [a, rows] = [values[i] - values[j], squares[i] - squares[j]];
    return {
        q: `${withParticle(labels[i], '은')} ${labels[j]}보다 몇 ${unit} 더 많을까요?`, pic: chart(data), a, unit,
        why: { [rows]: `칸의 차이만 세었어요. 한 칸이 몇 ${withParticle(unit, '을')} 나타내는지 생각해 보세요.`, [values[i] + values[j]]: '두 수를 더했어요. 얼마나 더 많은지는 빼서 구해요.', [values[i]]: `${labels[i]}의 수예요. ${labels[j]}의 수를 빼야 해요.`, [values[j]]: `${labels[j]}의 수예요. 두 수의 차이를 구해요.`, _: '두 막대의 수를 각각 읽고 빼 보세요.' },
        steps: [
            { q: `세로 눈금 한 칸은 몇 ${unit}일까요?`, a: step, unit, why: { _: `다섯 칸이 ${step * 5}${withParticle(unit, '을')} 나타내요. 똑같이 나누어 보세요.` }, exp: `한 칸은 ${step}${unit}이에요.` },
            { q: `두 막대는 몇 칸 차이가 날까요?`, a: rows, unit: '칸', pic: chart({ ...data, mark: [i, j] }), why: { _: `낮은 막대의 윗선부터 높은 막대의 윗선까지 칸을 세어 보세요.` }, exp: `${rows}칸 차이예요.` },
            { q: '그 칸은 얼마를 나타낼까요?', eq: `${step} × ${rows} = □`, a, unit, why: { _: '한 칸의 크기와 칸 수를 곱해 보세요.' }, exp: `${a}${unit} 더 많아요.` },
        ],
        exp: `${values[i]} - ${values[j]} = ${a}이니까 ${a}${unit} 더 많아요.`,
    };
};
const placeOf = (r) => {
    const data = survey(r);
    const { labels, values } = data;
    const order = [...labels].sort((x, y) => values[labels.indexOf(y)] - values[labels.indexOf(x)]);
    const kind = r.pick([1, 1, 2, 3, 0]);
    const words = ['가장 많은', '두 번째로 많은', '두 번째로 적은', '가장 적은'];
    const a = order[kind];
    const said = ['막대가 가장 긴 것이에요.', '막대가 두 번째로 긴 것이에요.', '막대가 두 번째로 짧은 것이에요.', '막대가 가장 짧은 것이에요.'];
    const end = kind < 2 ? 0 : 3;
    return {
        q: `${words[kind]} ${withParticle(data.thing, '은')} 무엇일까요?`.replace('반은 무엇', '반은 몇 반').replace('마을은 무엇', '마을은 어디'), pic: chart(data), choices: labels, a,
        why: Object.fromEntries(labels.filter((l) => l !== a).map((l) => [l, `${withParticle(l, '은')} ${said[order.indexOf(l)]} 찾는 것은 ${words[kind]} 것이에요.`])),
        steps: [
            { q: '수가 많을수록 막대는 어떻게 될까요?', choices: ['길어져요', '짧아져요'], a: '길어져요', why: { _: '막대의 길이가 수를 나타내요.' }, exp: '그래서 막대의 길이를 견주면 돼요.' },
            { q: `막대가 가장 ${end ? '짧은' : '긴'} 것은 무엇일까요?`, choices: labels, a: order[end], why: { _: '막대의 윗선 높이를 견주어 보세요.' }, exp: `${withParticle(order[end], '이')} 가장 ${end ? '적어요' : '많아요'}.${kind % 3 ? ' 이제 그다음 막대를 찾아요.' : ''}` },
        ],
        exp: `막대를 긴 것부터 늘어놓으면 ${order.join(', ')}이에요.`.replace(/([가-힣]+)이에요\.$/, (_, w) => `${withParticle(w, '이에요')}.`),
    };
};
const rightOnes = (r) => {
    const data = survey(r);
    const { labels, values, unit } = data;
    const [i, j, k, m] = r.shuffle([0, 1, 2, 3]);
    const top = labels[values.indexOf(Math.max(...values))];
    const low = labels[values.indexOf(Math.min(...values))];
    const [big, small] = values[i] > values[j] ? [i, j] : [j, i];
    const truths = [`${withParticle(top, '이')} 가장 많아요.`, `${withParticle(labels[big], '은')} ${labels[small]}보다 많아요.`, `${withParticle(labels[k], '은')} ${values[k]}${unit}이에요.`.replace('그루이에요', '그루예요')];
    const lies = [`${withParticle(low, '이')} 가장 많아요.`, `${withParticle(labels[small], '은')} ${labels[big]}보다 많아요.`, `${withParticle(labels[m], '은')} ${data.squares[m]}${unit}이에요.`.replace('그루이에요', '그루예요')];
    const right = r.shuffle(truths).slice(0, 2);
    const wrong = r.shuffle(lies).slice(0, 2);
    const at = r.int(0, 1);
    return {
        q: '그래프를 보고 바르게 말한 것을 모두 고르세요.', input: 'pick', pic: chart(data), choices: r.shuffle([...right, ...wrong]), a: right,
        why: (said) => {
            if (said.includes(lies[2])) return '칸 수만 세어 말한 것이 있어요. 한 칸이 얼마인지 다시 살펴보세요.';
            return wrong.some((one) => said.includes(one)) ? '막대의 길이와 맞지 않는 말이 있어요. 두 막대의 높이를 다시 견주어 보세요.' : '맞는 말이 더 있어요. 하나씩 그래프와 견주어 보세요.';
        },
        steps: [
            { q: `세로 눈금 한 칸은 몇 ${unit}일까요?`, a: data.step, unit, why: { _: `다섯 칸이 ${data.step * 5}${withParticle(unit, '을')} 나타내요. 똑같이 나누어 보세요.` }, exp: `한 칸은 ${data.step}${unit}이에요.` },
            { q: '가장 긴 막대는 무엇일까요?', choices: labels, a: top, why: { _: '막대의 윗선이 가장 높은 것을 찾아보세요.' }, exp: `${withParticle(top, '이')} 가장 많아요.` },
            { q: `“${right[at]}” 이 말은 맞을까요?`, choices: ['맞아요', '틀려요'], a: '맞아요', why: { _: '말에 나온 막대를 그래프에서 찾아 읽어 보세요.' }, exp: '이렇게 말 하나하나를 그래프와 견주어 보면 돼요.' },
        ],
        exp: `그래프를 읽으면 ${listOf(data, values)}이에요.`.replace('그루이에요', '그루예요'),
    };
};
const SNACK = { ...SURVEYS[0], step: 2, values: [8, 18, 12, 14] };
const lesson2 = {
    warm: [readBar],
    explore: { say: '막대의 높이만 보고 빨리 찾아볼까요?', q: '가장 많은 학생이 좋아하는 간식은 무엇일까요?', pic: chart(SNACK), choices: SNACK.labels, a: '과일', why: { 떡: '떡은 막대가 가장 짧아요. 가장 긴 막대를 찾아보세요.', _: '이 막대보다 더 긴 막대가 있어요. 윗선의 높이를 견주어 보세요.' }, exp: '과일의 막대가 가장 길어요. 수를 읽지 않아도 알 수 있어요.' },
    show: [
        { say: '막대그래프는 길이만 견주어도 많고 적음을 한눈에 알 수 있어요.', pic: chart({ ...SNACK, mark: [1] }), eq: '가장 긴 막대 → 과일' },
        { say: '두 막대의 차이를 알아봐요. 과일과 빵은 3칸 차이예요.', pic: chart({ ...SNACK, mark: [1, 2] }), eq: '3칸 차이' },
        { say: '한 칸이 2명이니까 3칸은 6명이에요. 과일이 6명 더 많아요.', pic: chart({ ...SNACK, mark: [1, 2] }), eq: '2 × 3 = 6' },
        { say: '수를 읽어서 빼도 똑같아요.', pic: chart({ ...SNACK, mark: [1, 2] }), eq: '18 - 12 = 6' },
        { say: '내 생각이 아니라 그래프에 나온 것으로 답해요.', pic: chart(SNACK), eq: '내가 좋아하는 간식 ✕  막대의 길이 ○' },
    ],
    make: [gapOf, placeOf, rightOnes],
    remember: '차이를 구할 때는 칸 수에 한 칸의 크기를 곱해요.',
};

// --- 3. 그리기
const paint = (r) => {
    const data = survey(r, [2, 5, 10], 7);
    const open = r.pick([[0, 1], [1, 2], [2, 3], [0, 3], [1, 3]]);
    const { labels, unit, squares, values, step } = data;
    const rows = 8;
    const need = open.map((i) => squares[i]);
    const a = open.flatMap((_, k) => range(need[k]).map((n) => k * rows + n));
    const names = open.map((i) => labels[i]);
    const picture = chart({ ...data, rows, open });
    return {
        q: `칸을 칠해서 ${withParticle(names[0], '과')} ${names[1]}의 막대를 완성하세요.`, eq: open.map((i) => `${labels[i]} ${values[i]}${unit}`).join(', '), input: 'parts', places: 'exact', pic: picture, a,
        why: (said) => {
            const got = said.split(',').map(Number).filter((n) => n < rows * 2);
            const bars = open.map((_, k) => got.filter((n) => Math.floor(n / rows) === k).map((n) => n % rows));
            const floating = bars.findIndex((bar) => bar.some((n) => !bar.includes(n - 1) && n > 0));
            if (floating >= 0) return `${names[floating]} 막대에 빈칸이 있어요. 맨 아래 0부터 빈칸 없이 이어서 칠해요.`;
            const off = bars.findIndex((bar, k) => bar.length !== need[k]);
            return `${names[Math.max(0, off)]} 막대의 칸 수를 확인해 보세요. 한 칸이 ${step}${withParticle(unit, '을')} 나타내요.`;
        },
        steps: [
            { q: `한 칸은 ${step}${unit}이에요. ${values[open[0]]}${withParticle(unit, '은')} 몇 칸일까요?`.replace('그루이에요', '그루예요'), eq: `${values[open[0]]} ÷ ${step} = □`, a: need[0], unit: '칸', why: { _: `${step}을 몇 번 더하면 ${values[open[0]]}이 될까요?` }, exp: `${withParticle(names[0], '은')} ${need[0]}칸이에요.` },
            { q: `${values[open[1]]}${withParticle(unit, '은')} 몇 칸일까요?`, eq: `${values[open[1]]} ÷ ${step} = □`, a: need[1], unit: '칸', why: { _: `${step}을 몇 번 더하면 ${values[open[1]]}이 될까요?` }, exp: `${withParticle(names[1], '은')} ${need[1]}칸이에요.` },
            { q: '막대는 어디서부터 칠할까요?', choices: r.shuffle(['맨 아래 0부터', '맨 위부터', '가운데부터']), a: '맨 아래 0부터', why: { _: '막대의 길이는 0에서 시작해요.' }, exp: '맨 아래부터 빈칸 없이 이어서 칠해요.' },
        ],
        exp: `한 칸이 ${step}${unit}이니까 ${withParticle(names[0], '은')} ${need[0]}칸, ${withParticle(names[1], '은')} ${need[1]}칸이에요.`,
    };
};
const squaresFor = (r) => {
    const { title, unit, labels } = r.pick(SURVEYS);
    const [step, n] = r.until(() => [r.pick([2, 3, 4, 5, 10]), r.int(3, 9)], ([x, y]) => x !== y);
    const label = r.pick(labels);
    const v = step * n;
    return {
        q: `“${title}” 그래프를 그려요. 눈금 한 칸이 ${step}${unit}일 때, ${label} ${v}${withParticle(unit, '은')} 몇 칸으로 그려야 할까요?`, a: n, unit: '칸',
        pic: pic(200, 60, [...range(4).map((i) => rect(10 + i * 34, 14, 34, 32, 'soft')), text(27, 31, step, { size: 14 }), text(61, 31, step, { size: 14 }), text(95, 31, step, { size: 14 }), text(129, 31, '…', { size: 14 }), text(170, 31, `= ${v}`, { size: 16, bold: true })], { px: 260 }),
        why: { [v]: `한 칸이 1${withParticle(unit, '을')} 나타낼 때의 칸 수예요. 지금은 한 칸이 ${step}${unit}이에요.`.replace('그루이에요', '그루예요'), [v - step]: '빼지 말고 나누어요. 같은 크기의 칸이 몇 개 필요할까요?', [v * step]: '곱했어요. 칸 수는 수보다 작아져야 해요.', _: `${step}씩 몇 번 가면 ${v}이 되는지 세어 보세요.` },
        steps: [
            { q: '칸 수를 구하는 식은 무엇일까요?', choices: r.shuffle([`${v} ÷ ${step}`, `${v} - ${step}`, `${v} × ${step}`]), a: `${v} ÷ ${step}`, why: { _: `${v} 안에 ${step}이 몇 번 들어가는지 알아야 해요.` }, exp: '전체를 한 칸의 크기로 나누어요.' },
            { q: '몇 칸일까요?', eq: `${step} × □ = ${v}`, a: n, unit: '칸', why: { _: `${step}단을 떠올려 보세요.` }, exp: `${n}칸이에요.` },
        ],
        exp: `${v} ÷ ${step} = ${n}이라서 ${n}칸으로 그려요.`,
    };
};
const fits = (values, step) => values.every((v) => v % step === 0 && v / step <= 10);
const bestStep = (r) => {
    const { labels, unit, title } = r.pick(SURVEYS);
    const s = r.pick([2, 5, 10]);
    const values = r.until(() => range(4).map(() => r.int(2, 10) * s), (list) => new Set(list).size === 4 && [2, 5, 10].every((one) => fits(list, one) === (one === s)));
    const max = Math.max(...values);
    const name = (n) => `${n}${unit}`;
    return {
        q: '세로 눈금이 10칸이에요. 모든 막대가 눈금에 딱 맞게 끝나려면 한 칸을 얼마로 할까요?', choices: [2, 5, 10].map(name), a: name(s),
        pic: pic(334, 84, [text(167, 10, title, { size: 14, bold: true }), table(7, 22, [80, 80, 80, 80], 29, [labels, values], true)]),
        why: Object.fromEntries([2, 5, 10].filter((n) => n !== s).map((n) => [name(n), max / n > 10 ? `10칸이면 ${n * 10}${unit}까지만 나타낼 수 있어요. 가장 큰 수를 살펴보세요.` : `${values.find((v) => v % n)}${withParticle(unit, '을')} 그리면 칸의 중간에서 끝나요.`])),
        steps: [
            { q: '가장 큰 수는 얼마일까요?', a: max, unit, why: { _: '표의 네 수를 견주어 보세요.' }, exp: `10칸 안에 ${max}까지 들어가야 해요.` },
            { q: `한 칸이 ${s}${unit}이면 ${max}${withParticle(unit, '은')} 몇 칸일까요?`, eq: `${max} ÷ ${s} = □`, a: max / s, unit: '칸', why: { _: `${s}단을 떠올려 보세요.` }, exp: `${max / s}칸이라 10칸 안에 들어가고, 다른 수도 딱 맞아요.` },
        ],
        exp: `${s}${unit}으로 하면 가장 큰 ${withParticle(max + unit, '이')} ${max / s}칸이고, 모든 막대가 눈금에 딱 맞아요.`.replace('그루으로', '그루로'),
    };
};
const LEAF = { title: '모둠별로 모은 붙임딱지의 수', unit: '장', labels: ['가', '나', '다', '라'], step: 5, values: [25, 35, 20, 30] };
const leafTable = pic(330, 76, table(5, 6, [90, 57, 57, 57, 57], 32, [['모둠', ...LEAF.labels], ['붙임딱지 수', ...LEAF.values]]));
const lesson3 = {
    warm: [oneSquare],
    explore: {
        say: '조사한 수대로 막대를 그려요. 한 칸은 5장이에요. 나 모둠은 35장이에요.', q: '나 막대를 35장에 맞추세요.',
        slide: { min: 0, max: 10, step: 1, start: 0, pic: (v) => chart({ ...LEAF, values: [25, v * 5, 20, 30] }), label: (v) => `나 막대 ${v}칸`, name: '막대 높이' }, a: 7,
        why: (v) => (Number(v) < 7 ? '아직 35장이 안 돼요. 5장씩 몇 칸이면 35장일까요?' : '35장을 넘었어요. 5장씩 몇 칸이면 35장일까요?'), exp: '5 × 7 = 35니까 7칸이에요.',
    },
    show: [
        { say: '알고 싶은 것을 정해 조사하고, 모은 자료를 표로 정리해요.', pic: leafTable, eq: '조사하기 → 표 → 그래프' },
        { say: '가로와 세로에 무엇을 나타낼지 정해요. 세로는 붙임딱지의 수예요.', pic: chart({ ...LEAF, values: [0, 0, 0, 0], every: 0 }), eq: '가로: 모둠, 세로: 붙임딱지의 수' },
        { say: '가장 큰 수까지 나타낼 수 있게 눈금 한 칸의 크기를 정해요.', pic: chart({ ...LEAF, values: [0, 0, 0, 0] }), eq: '가장 큰 수 35장 → 한 칸 5장' },
        { say: '수를 한 칸의 크기로 나누어 칸 수를 구하고, 0부터 막대를 그려요.', pic: chart({ ...LEAF, values: [25, 0, 0, 0] }), eq: '25 ÷ 5 = 5 → 5칸' },
        { say: '나머지 막대도 그리고 제목을 붙여요. 수가 맞는지 다시 확인해요.', pic: chart(LEAF), eq: '7칸, 4칸, 6칸' },
    ],
    make: [squaresFor, paint, bestStep],
    remember: '수를 한 칸의 크기로 나누면 칸 수가 나와요. 막대는 0부터 그려요.',
};

// --- 4. 알 수 있는 것과 없는 것
const NOT_THERE = {
    명: (l) => [`${withParticle(l, '을')} 고른 까닭`, `${withParticle(l, '을')} 고른 남학생의 수`, `내년에 ${withParticle(l, '을')} 고를 학생의 수`],
    권: (l) => [`${withParticle(l, '이')} 가장 재미있게 읽은 책의 제목`, `${withParticle(l, '이')} 다음 달에 읽을 책의 수`, `${withParticle(l, '이')} 읽은 동화책의 수`],
    그루: (l) => [`${l} 마을에 심은 나무의 이름`, `${l} 마을에 내년에 심을 나무의 수`, `${l} 마을에 심은 나무의 키`],
};
const isThere = ({ labels, thing, unit }, i, j) => [`가장 많은 ${thing}`, `${withParticle(labels[i], '과')} ${labels[j]}의 차이`, `${labels[i]}의 ${amount(unit)}`, `${amount(unit)}를 모두 더한 수`];
const cannotTell = (r) => {
    const data = survey(r);
    const [i, j] = r.shuffle([0, 1, 2, 3]);
    const known = r.shuffle(isThere(data, i, j)).slice(0, 3);
    const a = r.pick(NOT_THERE[data.unit](data.labels[r.int(0, 3)]));
    return {
        q: '이 그래프만 보고 알 수 없는 것은 무엇일까요?', pic: chart(data), choices: r.shuffle([...known, a]), a,
        why: (said) => (said.startsWith('가장') ? '가장 긴 막대를 찾으면 알 수 있어요. 막대로 알 수 없는 것을 찾아요.' : said.includes('차이') ? '두 막대의 수를 읽어 빼면 알 수 있어요. 막대로 알 수 없는 것을 찾아요.' : said.includes('더한') ? '네 막대의 수를 읽어 더하면 알 수 있어요. 막대로 알 수 없는 것을 찾아요.' : '그 막대의 눈금을 읽으면 알 수 있어요. 막대로 알 수 없는 것을 찾아요.'),
        steps: [
            { q: '이 그래프의 막대가 알려 주는 것은 무엇일까요?', choices: r.shuffle([`${data.thing}별 ${amount(data.unit)}`, `${data.thing}별 까닭`, '조사한 사람의 이름']), a: `${data.thing}별 ${amount(data.unit)}`, why: { _: '그래프의 제목과 왼쪽 눈금을 읽어 보세요.' }, exp: '수에 대한 것만 알려 줘요.' },
            { q: `“${known[0]}” 이것은 막대를 읽어서 알 수 있나요?`, choices: ['알 수 있어요', '알 수 없어요'], a: '알 수 있어요', why: { _: '막대의 수를 읽거나 견주거나 더해 보세요.' }, exp: '읽고 견주고 계산하면 알 수 있어요. 그렇게 할 수 없는 것을 찾아요.' },
        ],
        exp: `“${a}” 이것은 막대에 나와 있지 않아요.`,
    };
};
const canTell = (r) => {
    const data = survey(r);
    const isKnown = r.bool();
    const [i, j] = r.shuffle([0, 1, 2, 3]);
    const one = isKnown ? r.pick(isThere(data, i, j)) : r.pick(NOT_THERE[data.unit](data.labels[i]));
    const [yes, no] = ['알 수 있어요', '알 수 없어요'];
    return {
        q: `“${one}” 이것을 그래프만 보고 알 수 있을까요?`, pic: chart(data), choices: [yes, no], a: isKnown ? yes : no,
        why: { [yes]: '내 생각이나 짐작이 아니라, 막대에 나와 있는지 다시 살펴보세요.', [no]: '바로 적혀 있지 않아도 막대를 읽고 견주거나 계산하면 알 수 있어요.' },
        steps: [
            { q: '막대의 길이는 무엇을 알려 주나요?', choices: r.shuffle([amount(data.unit), '고른 까닭', '앞으로 생길 일']), a: amount(data.unit), why: { _: '그래프의 제목을 읽어 보세요.' }, exp: `막대는 ${withParticle(amount(data.unit), '을')} 알려 줘요.` },
            { q: '묻는 것을 알려면 무엇이 필요할까요?', choices: ['막대를 읽고 견주거나 계산하기', '그래프에 없는 것을 더 조사하기'], a: isKnown ? '막대를 읽고 견주거나 계산하기' : '그래프에 없는 것을 더 조사하기', why: { _: `“${one}” 이것이 막대의 수로 나오는지 생각해 보세요.` }, exp: isKnown ? '그래서 알 수 있어요.' : '그래서 이 그래프만으로는 알 수 없어요.' },
        ],
        exp: isKnown ? '막대의 수를 읽고 견주거나 계산하면 알 수 있어요.' : '그래프에는 수만 나와 있어요. 이것은 더 조사해야 알 수 있어요.',
    };
};
const twoCharts = (r) => {
    const topics = [['좋아하는 운동', ['축구', '수영', '농구']], ['좋아하는 간식', ['떡', '과일', '빵']], ['좋아하는 계절', ['봄', '여름', '가을']]];
    const [, labels] = r.pick(topics);
    const [p, q] = r.shuffle([r.pick([1, 2]), r.pick([4, 5])]);
    const pair = r.until(() => [range(3).map(() => r.int(2, 10)), range(3).map(() => r.int(2, 10))], ([x, y]) => new Set(x).size === 3 && new Set(y).size === 3 && (x[0] - y[0]) * (x[0] * p - y[0] * q) < 0);
    const at = r.int(0, 2);
    const [rowsA, rowsB] = pair.map((list) => range(3).map((i) => list[(i - at + 3) % 3]));
    const [va, vb] = [rowsA[at] * p, rowsB[at] * q];
    const [ga, gb] = ['가 학년', '나 학년'];
    const draw = (rows, step, title) => chart({ title, unit: '명', labels, step, values: rows.map((n) => n * step) }, { w: 168, rowH: 17 });
    const a = va > vb ? ga : gb;
    return {
        q: `${withParticle(labels[at], '을')} 좋아하는 학생은 어느 학년이 더 많을까요?`, pic: beside(draw(rowsA, p, ga), draw(rowsB, q, gb)), choices: [ga, gb], a,
        why: { [a === ga ? gb : ga]: '막대는 더 길어 보이지만 눈금 한 칸의 크기가 달라요. 왼쪽의 수를 읽어 보세요.' },
        steps: [
            { q: `가 학년에서 ${withParticle(labels[at], '은')} 몇 명일까요?`, a: va, unit: '명', why: { [rowsA[at]]: '칸 수만 세었어요. 한 칸이 몇 명인지 먼저 알아보세요.', _: `가 학년은 다섯 칸이 ${p * 5}명이에요. 한 칸은 몇 명일까요?` }, exp: `한 칸이 ${p}명이라 ${va}명이에요.` },
            { q: `나 학년에서 ${withParticle(labels[at], '은')} 몇 명일까요?`, a: vb, unit: '명', why: { [rowsB[at]]: '칸 수만 세었어요. 한 칸이 몇 명인지 먼저 알아보세요.', _: `나 학년은 다섯 칸이 ${q * 5}명이에요. 한 칸은 몇 명일까요?` }, exp: `한 칸이 ${q}명이라 ${vb}명이에요. 이제 두 수를 견주어요.` },
        ],
        exp: `가 학년은 ${va}명, 나 학년은 ${vb}명이에요. 막대의 길이가 아니라 수로 견주어야 해요.`,
    };
};
const SPORT = { ...SURVEYS[1], step: 5, values: [40, 25, 15, 30] };
const lesson4 = {
    warm: [gapOf],
    explore: {
        say: '준호는 그래프를 보고 여러 가지를 말했어요. 막대로 알 수 있는 말은 무엇일까요?', q: '그래프로 알 수 있는 말을 고르세요.', pic: chart(SPORT),
        choices: ['축구를 고른 학생이 가장 많아요.', '축구가 가장 재미있어서 골랐어요.', '내년에는 수영이 가장 많을 거예요.'], a: '축구를 고른 학생이 가장 많아요.',
        why: { '축구가 가장 재미있어서 골랐어요.': '고른 까닭은 막대에 나와 있지 않아요. 수에 대한 말을 찾아보세요.', '내년에는 수영이 가장 많을 거예요.': '앞으로의 일은 막대에 나와 있지 않아요. 수에 대한 말을 찾아보세요.' }, exp: '축구의 막대가 가장 길어서 알 수 있어요.',
    },
    show: [
        { say: '그래프로는 막대가 나타내는 수를 알 수 있어요.', pic: chart({ ...SPORT, mark: [0] }), eq: '축구 40명' },
        { say: '바로 적혀 있지 않아도, 견주거나 계산해서 알 수 있는 것도 있어요.', pic: chart({ ...SPORT, mark: [0, 1] }), eq: '40 - 25 = 15' },
        { say: '고른 까닭이나 앞으로의 일은 막대에 없어요. 그래서 알 수 없어요.', pic: chart(SPORT), eq: '까닭, 내년의 일 → 알 수 없어요' },
        { say: '두 그래프를 견줄 때는 눈금 한 칸의 크기부터 확인해요.', pic: beside(chart({ title: '가 학년', unit: '명', labels: ['봄', '여름', '가을'], step: 1, values: [8, 5, 3] }, { w: 168, rowH: 17 }), chart({ title: '나 학년', unit: '명', labels: ['봄', '여름', '가을'], step: 5, values: [20, 35, 25] }, { w: 168, rowH: 17 })), eq: '봄: 8칸은 8명, 4칸은 20명' },
    ],
    make: [cannotTell, canTell, twoCharts],
    remember: '그래프에 나온 수로 알 수 있는 것만 말해요. 까닭은 막대에 나오지 않아요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
