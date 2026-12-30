import { line, part, path, pie, range, rect, sum, table, text, withParticle } from '../kit.js';
import { because, draw, piePic, stripItems, stripPic } from './pics1.js';

const TOPICS = [['좋아하는 운동', ['축구', '수영', '야구', '기타']], ['좋아하는 간식', ['과일', '빵', '떡', '기타']], ['좋아하는 계절', ['봄', '여름', '가을', '겨울']], ['가고 싶은 곳', ['바다', '산', '강', '기타']], ['좋아하는 색', ['빨강', '파랑', '노랑', '기타']]];
// Four shares of 100% in steps, the last one is never the largest
const shares = (r, step) => r.until(() => { const cuts = r.pickN(range(100 / step - 1, 1), 3).sort((a, b) => a - b); return [...cuts, 100 / step].map((c, i) => (c - (cuts[i - 1] ?? 0)) * step); }, (list) => list.every((v) => v >= 10 && v <= 50) && new Set(list.slice(0, 3)).size === 3 && list[3] <= Math.max(...list.slice(0, 3)));
const onlyNames = (name) => [name];
const countRows = (names, counts, total, head = '학생 수(명)') => table(8, 6, [90, ...names.map(() => 44), 54], 32, [['', ...names, '합계'], [head, ...counts, total]]);
const countPic = (names, counts, total, more = []) => draw(338, 76 + more.length * 32, [...table(8, 6, [90, ...names.map(() => 44), 54], 32, [['', ...names, '합계'], ['학생 수(명)', ...counts, total], ...more])]);
const SPORTS = ['축구', '수영', '야구', '기타'];

// --- 1. Strip graphs
const readStrip = (r) => {
    const [title, names] = r.pick(TOPICS);
    const parts = shares(r, 10);
    const i = r.int(1, 3);
    const from = sum(parts.slice(0, i));
    const to = from + parts[i];
    return {
        q: `${withParticle(title, '을')} 조사한 띠그래프예요. ${withParticle(names[i], '은')} 전체의 몇 %일까요?`, pic: stripPic(names, parts, { labels: onlyNames }), a: parts[i], unit: '%',
        why: because(parts[i], [
            [to, `${to}은 끝나는 눈금이에요. 0이 아닌 ${from}에서 시작했어요.`],
            [from, `${from}은 시작하는 눈금이에요. 끝나는 눈금까지 몇 칸인지 세어요.`],
            [parts[i] / 10, '칸의 수를 세었어요. 작은 눈금 한 칸은 10%예요.'],
            [100 - parts[i], '나머지 부분의 비율이에요. 묻는 항목만 읽어요.'],
        ], '시작하는 눈금과 끝나는 눈금을 읽고 그 차를 구해요.'),
        steps: [
            { q: `${withParticle(names[i], '이')} 시작하는 눈금은 얼마일까요?`, a: from, unit: '%', pic: stripPic(names, parts, { labels: onlyNames }), why: { _: `${names[i]} 칸의 왼쪽 끝에서 위로 올라가 눈금을 읽어요.` }, exp: `${from}%에서 시작해요.` },
            { q: `${withParticle(names[i], '이')} 끝나는 눈금은 얼마일까요?`, a: to, unit: '%', pic: stripPic(names, parts, { labels: onlyNames }), why: { _: `${names[i]} 칸의 오른쪽 끝에서 위로 올라가 눈금을 읽어요.` }, exp: `${to}%에서 끝나요.` },
            { q: '시작과 끝의 차는 얼마일까요?', eq: `${to} - ${from} = □`, a: parts[i], unit: '%', why: { _: '끝 눈금에서 시작 눈금을 빼요.' }, exp: `${to} - ${from} = ${parts[i]}이에요.` },
        ],
        exp: `${from}%에서 ${to}%까지이므로 ${to} - ${from} = ${parts[i]}, ${parts[i]}%예요.`,
    };
};
const timesStrip = (r) => {
    const [title, names] = r.pick(TOPICS);
    const { parts, i, j } = r.until(() => { const list = shares(r, 10); const [p, q] = r.pickN(range(4), 2); return { parts: list, i: p, j: q }; }, (v) => v.parts[v.i] % v.parts[v.j] === 0 && v.parts[v.i] > v.parts[v.j]);
    const [big, small] = [parts[i], parts[j]];
    return {
        q: `${withParticle(title, '을')} 조사한 띠그래프예요. ${withParticle(names[i], '을')} 고른 학생 수는 ${withParticle(names[j], '을')} 고른 학생 수의 몇 배일까요?`, pic: stripPic(names, parts), a: big / small, unit: '배',
        why: because(big / small, [[big - small, '두 백분율의 차를 구했어요. 몇 배인지는 나눗셈으로 구해요.'], [big + small, '두 백분율을 더했어요. 몇 배인지는 나눗셈으로 구해요.'], [big, `${big}%는 ${names[i]}의 비율이에요. ${names[j]}의 비율로 나누어요.`]], '두 항목의 백분율을 찾아 큰 수를 작은 수로 나누어 보세요.'),
        steps: [
            { q: `${withParticle(names[i], '은')} 몇 %일까요?`, a: big, unit: '%', pic: stripPic(names, parts), why: { _: '이름 아래에 적힌 백분율을 읽어요.' }, exp: `${big}%예요.` },
            { q: `${withParticle(names[j], '은')} 몇 %일까요?`, a: small, unit: '%', pic: stripPic(names, parts), why: { _: '이름 아래에 적힌 백분율을 읽어요.' }, exp: `${small}%예요. 이제 ${big}을 ${small}으로 나누어요.` },
        ],
        exp: `전체가 같으니 비율로 견줄 수 있어요. ${big} ÷ ${small} = ${big / small}이에요.`,
    };
};
const slideStrip = (v) => draw(346, 82, stripItems(['축구', ''], [v, 100 - v], { labels: (name, p, i) => (i === 0 && p >= 10 ? [name] : []) }).filter((item) => !(item.t === 'rect' && item.w === 0)), { px: 440 });

const lesson1 = {
    warm: [{ q: '학생 40명 가운데 10명이 안경을 썼어요. 안경을 쓴 학생은 전체의 몇 %일까요?', a: 25, unit: '%', why: { 10: '10은 사람 수예요. 전체를 100으로 볼 때 얼마인지 구해요.', 4: '40을 10으로 나누었어요. 비율은 10을 40으로 나누어요.', 30: '안경을 쓰지 않은 사람 수예요.', 75: '안경을 쓰지 않은 학생의 비율이에요.', _: '10/40을 분모가 100인 분수로 바꾸어 보세요.' }, exp: '10/40 = 25/100이라 25%예요.' }],
    explore: {
        say: '학생 20명에게 좋아하는 운동을 물었더니 8명이 축구를 골랐어요. 띠 전체가 20명이에요.', q: '축구가 차지하는 만큼 띠를 칠해 보세요.',
        slide: { min: 10, max: 90, step: 10, start: 10, pic: slideStrip, label: () => '축구가 차지하는 부분' }, a: 40, unit: '%',
        why: (response) => (response === '80' ? '8명은 80%가 아니에요. 전체가 20명이라는 것을 생각해 보세요.' : Number(response) < 40 ? '조금 더 칠해야 해요. 20명의 반인 10명이 50%예요.' : '너무 많이 칠했어요. 20명의 반인 10명이 50%예요.'), exp: '8/20 = 40/100이라 띠의 40%를 차지해요.',
    },
    show: [
        { say: '학생 20명이 좋아하는 운동을 표로 나타냈어요. 그리고 백분율을 구했어요.', pic: countPic(SPORTS, [8, 6, 4, 2], 20, [['백분율(%)', '40', '30', '20', '10', '100']]), eq: '8/20 × 100 = 40' },
        { say: '전체에 대한 각 부분의 비율을 띠 모양에 나타낸 그래프를 띠그래프라고 해요.', pic: stripPic(SPORTS, [40, 30, 20, 10]) },
        { say: '작은 눈금 한 칸은 10%예요. 수영은 40에서 70까지이니 30%예요.', pic: draw(346, 100, [...stripItems(SPORTS, [40, 30, 20, 10], { labels: onlyNames }), path([[142, 79], [142, 86], [228, 86], [228, 79]], 'help'), text(185, 94, '')].filter((item) => item.s !== ''), { px: 440 }), eq: '70 - 40 = 30' },
        { say: '길이가 길수록 비율이 높아요. 가장 많은 학생이 고른 운동은 축구예요.', pic: stripPic(SPORTS, [40, 30, 20, 10]), eq: '축구 > 수영 > 야구 > 기타' },
        { say: '축구는 야구의 2배예요. 모두 더하면 언제나 100%가 돼요.', pic: stripPic(SPORTS, [40, 30, 20, 10]), eq: '40 ÷ 20 = 2' },
    ],
    make: [readStrip, timesStrip],
    remember: '띠그래프는 전체를 100%로 보고 각 부분의 비율을 띠의 길이로 나타내요.',
};

// --- 2. Circle graphs
const readPie = (r) => {
    const [title, names] = r.pick(TOPICS);
    const parts = shares(r, 5);
    const i = r.int(0, 3);
    const cells = parts[i] / 5;
    const plain = piePic(names, parts, { labels: onlyNames });
    return {
        q: `${withParticle(title, '을')} 조사한 원그래프예요. ${withParticle(names[i], '은')} 전체의 몇 %일까요?`, pic: plain, a: parts[i], unit: '%',
        why: because(parts[i], [
            [cells, '눈금의 칸 수를 세었어요. 한 칸은 몇 %일까요?'],
            [cells * 10, '한 칸을 10%로 보았어요. 한 바퀴가 20칸이에요.'],
            [sum(parts.slice(0, i + 1)), '끝나는 눈금을 읽었어요. 시작하는 눈금도 확인해요.'],
        ], '눈금 한 칸이 몇 %인지 알아보고, 몇 칸인지 세어 보세요.'),
        steps: [
            { q: '한 바퀴는 100%이고 모두 20칸이에요. 한 칸은 몇 %일까요?', eq: '100 ÷ 20 = □', a: 5, unit: '%', pic: plain, why: { 20: '20은 칸의 수예요. 100%를 20칸으로 나누어요.', _: '100을 20으로 나누어 보세요.' }, exp: '한 칸은 5%예요.' },
            { q: `${withParticle(names[i], '은')} 몇 칸일까요?`, a: cells, unit: '칸', pic: plain, why: { [parts[i]]: '백분율이 아니라 칸의 수를 세어요.', _: '시작하는 선부터 끝나는 선까지 테두리의 눈금 사이를 세어요.' }, exp: `${cells}칸이에요.` },
            { q: '모두 몇 %일까요?', eq: `5 × ${cells} = □`, a: parts[i], unit: '%', why: { _: `5를 ${cells}번 더해요.` }, exp: `5 × ${cells} = ${parts[i]}이에요.` },
        ],
        exp: `한 칸이 5%이고 ${cells}칸이므로 5 × ${cells} = ${parts[i]}, ${parts[i]}%예요.`,
    };
};
const hiddenPie = (r) => {
    const [title, names] = r.pick(TOPICS);
    const parts = shares(r, 5);
    const i = r.int(0, 3);
    const rest = parts.filter((_, k) => k !== i);
    const asked = piePic(names, parts, { isTicked: false, labels: (name, p, k) => [name, k === i ? '□%' : `${p}%`] });
    return {
        q: `${withParticle(title, '을')} 조사한 원그래프예요. □에 알맞은 수를 구하세요.`, pic: asked, a: parts[i], unit: '%',
        why: because(parts[i], [[100 - parts[i], '나머지 세 항목을 더한 값이에요. 100에서 빼야 해요.'], [100, '100%는 원 전체예요.'], ...rest.map((v) => [100 - v, '100에서 한 항목만 뺐어요. 나머지 항목도 모두 빼요.'])], '원 전체는 100%예요. 알고 있는 세 항목을 모두 빼 보세요.'),
        steps: [
            { q: '알고 있는 세 항목을 더하면 몇 %일까요?', eq: `${rest.join(' + ')} = □`, a: 100 - parts[i], unit: '%', pic: asked, why: { _: '세 수를 차례로 더해 보세요.' }, exp: `${rest.join(' + ')} = ${100 - parts[i]}이에요.` },
            { q: '원 전체는 몇 %일까요?', a: 100, unit: '%', why: { 360: '360은 각도예요. 여기서는 비율을 생각해요.', _: '전체는 늘 같은 백분율이에요.' }, exp: `전체 100%에서 ${100 - parts[i]}%를 빼면 돼요.` },
        ],
        exp: `100 - ${100 - parts[i]} = ${parts[i]}이므로 ${parts[i]}%예요.`,
    };
};

const lesson2 = {
    warm: [readStrip],
    explore: {
        say: '이번에는 전체를 원으로 나타냈어요. 원의 둘레에 눈금이 20칸 있어요.', q: '원 전체가 100%일 때 눈금 한 칸은 몇 %일까요?', pic: piePic([''], [99.999], { labels: () => [] }), a: 5, unit: '%',
        why: { 20: '20은 칸의 수예요. 100%를 20칸으로 똑같이 나누어요.', 10: '10%씩이면 10칸이 되어야 해요. 눈금은 20칸이에요.', 1: '1%씩이면 100칸이 있어야 해요.', _: '100을 20으로 나누어 보세요.' }, exp: '100 ÷ 20 = 5라서 한 칸은 5%예요.',
    },
    show: [
        { say: '전체에 대한 각 부분의 비율을 원 모양에 나타낸 그래프를 원그래프라고 해요.', pic: piePic(SPORTS, [40, 30, 20, 10]) },
        { say: '작은 눈금 한 칸은 5%예요. 축구는 0에서 시작해 8칸을 차지하니 40%예요.', pic: piePic(SPORTS, [40, 30, 20, 10], { labels: onlyNames }), eq: '5 × 8 = 40' },
        { say: '반원은 50%, 원의 4분의 1은 25%예요. 눈으로도 비율을 어림할 수 있어요.', pic: piePic(['가', '나', '다'], [50, 25, 25]), eq: '1/2 → 50%   1/4 → 25%' },
        { say: '모두 더하면 100%예요. 한 항목의 백분율을 모르면 100에서 나머지를 빼요.', pic: piePic(SPORTS, [40, 30, 20, 10], { isTicked: false, labels: (name, p, i) => [name, i === 1 ? '□%' : `${p}%`] }), eq: '100 - 40 - 20 - 10 = 30' },
        { say: '띠그래프와 원그래프는 모양만 달라요. 둘 다 전체에 대한 비율을 보여 줘요.', pic: draw(346, 82, stripItems(SPORTS, [40, 30, 20, 10]), { px: 440 }), eq: '띠의 길이 = 비율,  조각의 크기 = 비율' },
    ],
    make: [readPie, hiddenPie],
    types: ['g6-read-graph:1'],
    remember: '원그래프는 원 전체를 100%로 보고 각 부분의 비율을 조각의 크기로 나타내요.',
};

// --- 3. Drawing them
const survey = (r, step) => {
    const [title, names] = r.pick(TOPICS);
    const parts = shares(r, step);
    const total = r.pick(step === 10 ? [20, 30, 40, 50, 60] : [20, 40, 60, 80]);
    return { title, names, parts, total, counts: parts.map((p) => (p * total) / 100) };
};
const totalStep = ({ names, counts, total }) => ({
    q: '표에서 합계는 몇 명일까요?', eq: `${counts.join(' + ')} = □`, a: total, unit: '명', pic: countPic(names, counts, '□'), why: { 100: '100%가 아니라 사람 수의 합을 구해요.', _: '네 수를 차례로 더해 보세요.' }, exp: `모두 ${total}명이에요.`,
});
const percentStep = ({ names, counts, parts, total }, i) => ({
    q: `${withParticle(names[i], '은')} 전체의 몇 %일까요?`, eq: `${counts[i]}/${total} × 100 = □`, a: parts[i], unit: '%', why: because(parts[i], [[counts[i], '사람 수예요. 백분율로 바꾸어요.'], [100 - parts[i], '나머지 항목의 비율이에요.']], `${total}명이 100%예요. 10%는 ${total / 10}명이에요.`), exp: `${counts[i]}/${total} = ${parts[i]}/100이라 ${parts[i]}%예요.`,
});
const percentOf = (r) => {
    const v = survey(r, r.pick([5, 10]));
    const i = r.int(0, 3);
    const other = v.total - v.counts[i];
    return {
        q: `${withParticle(v.title, '을')} 조사한 표예요. 그래프로 나타내려면 ${withParticle(v.names[i], '은')} 몇 %로 나타내야 할까요?`, pic: countPic(v.names, v.counts, '□'), a: v.parts[i], unit: '%', pad: 'decimal',
        why: because(v.parts[i], [
            [v.counts[i], '표에 있는 사람 수예요. 전체에 대한 비율로 바꾸어야 해요.'],
            [v.total, '전체 사람 수예요. 이 수로 나누어 비율을 구해요.'],
            [100 - v.parts[i], '나머지 항목을 모두 더한 비율이에요.'],
            [Math.round((v.counts[i] * 1000) / other) / 10, `나머지 사람 수로 나누었어요. ${withParticle(v.names[i], '을')} 고른 사람도 전체에 들어가요.`],
        ], '먼저 네 수를 더해 전체가 몇 명인지 구해 보세요.'),
        steps: [totalStep(v), percentStep(v, i)],
        exp: `전체는 ${v.total}명이에요. ${v.counts[i]}/${v.total} × 100 = ${v.parts[i]}이므로 ${v.parts[i]}%예요.`,
    };
};
const paint = (r) => {
    const step = r.pick([5, 10]);
    const isPie = r.bool();
    const v = survey(r, step);
    const i = r.int(0, 3);
    const n = 100 / step;
    const cells = v.parts[i] / step;
    const strip = [...range(n).map((k) => part(k, rect(14 + (310 / n) * k, 104, 310 / n, 42, 'white'), `${k + 1}번째 칸`)), text(18, 92, '0%', { size: 12 }), text(169, 92, '50%', { size: 12 }), text(318, 92, '100%', { size: 12 })];
    return {
        q: `${withParticle(v.names[i], '이')} 차지하는 비율만큼 ${isPie ? '원그래프' : '띠그래프'}를 칠하세요. 한 칸은 ${step}%예요.`, input: 'parts',
        pic: draw(338, isPie ? 248 : 158, [...countRows(v.names, v.counts, v.total), ...(isPie ? pie(169, 161, 78, n, { paint: true }) : strip)]), a: range(cells),
        why: (response) => {
            const count = response === '' ? 0 : response.split(',').length;
            if (count === v.counts[i] && count !== cells) return `사람 수만큼 칠했어요. 한 칸은 1명이 아니라 ${step}%예요.`;
            return count < cells ? '더 칠해야 해요. 전체 가운데 몇 %인지 구하고 칸 수로 바꾸어 보세요.' : '너무 많이 칠했어요. 전체 가운데 몇 %인지 구하고 칸 수로 바꾸어 보세요.';
        },
        steps: [
            percentStep(v, i),
            { q: `한 칸이 ${step}%이면 ${v.parts[i]}%는 몇 칸일까요?`, eq: `${v.parts[i]} ÷ ${step} = □`, a: cells, unit: '칸', why: { [v.parts[i]]: '백분율을 그대로 쓰지 말고 칸의 수로 바꾸어요.', _: `${v.parts[i]}에는 ${step}이 몇 번 들어갈까요?` }, exp: `${cells}칸을 칠해요.` },
        ],
        exp: `${v.counts[i]}/${v.total}은 ${v.parts[i]}%예요. 한 칸이 ${step}%이므로 ${cells}칸이에요.`,
    };
};
const FRUIT = ['사과', '포도', '귤', '기타'];

const lesson3 = {
    warm: [hiddenPie],
    explore: {
        say: '띠를 10칸으로 똑같이 나누었어요. 전체는 100%예요.', q: '전체의 30%만큼 칠해 보세요.', input: 'parts', a: [0, 1, 2],
        pic: draw(338, 84, [...range(10).map((k) => part(k, rect(14 + 31 * k, 28, 31, 42, 'white'), `${k + 1}번째 칸`)), text(18, 15, '0%', { size: 12 }), text(169, 15, '50%', { size: 12 }), text(318, 15, '100%', { size: 12 })]),
        why: { _: '100%를 10칸으로 나누었으니 한 칸은 10%예요. 30%는 몇 칸일까요?' }, exp: '한 칸이 10%라서 30%는 3칸이에요.',
    },
    show: [
        { say: '좋아하는 과일을 조사한 표를 띠그래프로 나타내 볼까요? 먼저 합계를 구해요.', pic: countPic(FRUIT, [14, 12, 8, 6], 40), eq: '14 + 12 + 8 + 6 = 40' },
        { say: '항목마다 백분율을 구해요. 합계가 100%인지 꼭 확인해요.', pic: countPic(FRUIT, [14, 12, 8, 6], 40, [['백분율(%)', '35', '30', '20', '15', '100']]), eq: '14/40 × 100 = 35' },
        { say: '백분율만큼 띠를 나누어요. 사과는 0에서 35까지, 포도는 거기서 30만큼 더 가서 65까지예요.', pic: stripPic(FRUIT, [35, 30, 20, 15], { labels: () => [] }), eq: '35 + 30 = 65' },
        { say: '칸마다 이름과 백분율을 쓰고, 그래프에 제목을 붙이면 완성이에요.', pic: draw(346, 106, [text(173, 12, '좋아하는 과일', { size: 14, bold: true }), ...stripItems(FRUIT, [35, 30, 20, 15], { y: 54 })], { px: 440 }) },
        { say: '원그래프도 방법이 같아요. 눈금 한 칸이 5%이니 사과는 7칸이에요.', pic: piePic(FRUIT, [35, 30, 20, 15]), eq: '35 ÷ 5 = 7' },
    ],
    make: [percentOf, paint],
    remember: '합계를 구하고, 항목마다 백분율을 구한 다음, 그만큼 띠나 원을 나누어요.',
};

// --- 4. Reading more, and the right graph
const peopleOf = (r) => {
    const [title, names] = r.pick(TOPICS);
    const parts = shares(r, 5);
    const total = r.pick([40, 60, 80, 120, 200, 300, 400]);
    const i = r.int(0, 3);
    const p = parts[i];
    const people = (total * p) / 100;
    const ten = total / 10;
    return {
        q: `학생 ${total}명이 ${withParticle(title, '을')} 조사한 그래프예요. ${withParticle(names[i], '을')} 고른 학생은 몇 명일까요?`, pic: r.bool() ? stripPic(names, parts) : piePic(names, parts), a: people, unit: '명',
        why: because(people, [
            [p, `${p}%는 ${p}명이 아니에요. 전체가 100명일 때만 같아요.`],
            [total - people, `${withParticle(names[i], '을')} 고르지 않은 학생의 수예요.`],
            [total - p, `${total}에서 ${p}을 뺐어요. ${total}명의 ${p}%를 구해요.`],
            [ten, `10%의 사람 수예요. ${p}%를 구해요.`],
        ], `전체 ${total}명이 100%예요. 10%는 몇 명인지부터 구해 보세요.`),
        steps: [
            { q: `${withParticle(names[i], '은')} 전체의 몇 %일까요?`, a: p, unit: '%', pic: stripPic(names, parts), why: { _: '이름 아래에 적힌 백분율을 읽어요.' }, exp: `${p}%예요.` },
            { q: `전체 ${total}명의 10%는 몇 명일까요?`, eq: `${total} ÷ 10 = □`, a: ten, unit: '명', why: { 10: '10%와 10명은 달라요.', _: '100%를 10으로 나누면 10%예요.' }, exp: `${ten}명이에요.${p % 10 ? ` 5%는 그 반인 ${ten / 2}명이에요.` : ''}` },
            { q: `${total}명의 ${p}%는 몇 명일까요?`, eq: `${total} × ${p}/100 = □`, a: people, unit: '명', why: { _: p % 10 ? `10%가 ${ten}명, 5%가 ${ten / 2}명이에요. ${p}%를 만들어 보세요.` : `10%인 ${ten}명이 ${p / 10}번이에요.` }, exp: `${people}명이에요.` },
        ],
        exp: `${total} × ${p}/100 = ${people}이므로 ${people}명이에요.`,
    };
};
const KINDS = [
    ['꺾은선그래프', '시간에 따라 변하는 모습', ['하루 동안 교실의 기온이 어떻게 변했는지', '강낭콩의 키가 날마다 어떻게 자랐는지', '한 달마다 잰 몸무게가 어떻게 변했는지', '연도별로 학생 수가 늘었는지 줄었는지']],
    ['막대그래프', '항목별 수의 크기', ['반별로 모은 빈 병이 몇 개인지', '마을별로 심은 나무가 몇 그루인지', '친구들의 줄넘기 기록이 몇 번인지', '도서관별로 가진 책이 몇 권인지']],
    ['띠그래프', '전체에서 차지하는 비율', ['한 달 용돈 전체에서 간식비가 차지하는 비율이 얼마인지', '하루 24시간에서 잠자는 시간의 비율이 얼마인지', '우리 반 전체에서 축구를 좋아하는 학생의 비율이 얼마인지', '밭 전체 넓이에서 고추밭이 차지하는 비율이 얼마인지']],
];
const chooseGraph = (r) => {
    const at = r.int(0, 2);
    const [graph, aim, list] = KINDS[at];
    const whys = { 꺾은선그래프: '꺾은선그래프는 시간에 따라 변하는 모습을 볼 때 좋아요. 무엇을 알고 싶은지 다시 보세요.', 막대그래프: '막대그래프는 항목별 수의 크기를 견줄 때 좋아요. 무엇을 알고 싶은지 다시 보세요.', 띠그래프: '띠그래프는 전체에 대한 비율을 볼 때 좋아요. 무엇을 알고 싶은지 다시 보세요.' };
    const looks = { 꺾은선그래프: '점을 이은 선', 막대그래프: '높이가 다른 막대', 띠그래프: '전체를 나눈 띠' };
    return {
        q: `${r.pick(list)} 한눈에 보려고 해요. 가장 알맞은 그래프는 무엇일까요?`, choices: r.shuffle(KINDS.map(([name]) => name)), a: graph, why: whys,
        steps: [
            { q: '알고 싶은 것은 무엇일까요?', choices: KINDS.map(([, one]) => one), a: aim, why: { _: '문장의 끝부분을 다시 읽어 보세요. 변화, 수, 비율 가운데 무엇을 묻나요?' }, exp: `${withParticle(aim, '을')} 알고 싶어요.` },
            { q: '그것이 가장 잘 보이는 모양은 무엇일까요?', choices: Object.values(looks), a: looks[graph], pic: kindsPic, why: { _: '선은 변화, 막대는 수의 크기, 띠는 전체를 나눈 비율을 잘 보여 줘요.' }, exp: `${withParticle(looks[graph], '이')} 잘 보여 줘요.` },
        ],
        exp: `${withParticle(aim, '은')} ${withParticle(graph, '으로')} 보면 잘 보여요.`,
    };
};
const kindsPic = draw(340, 128, [
    ...[0, 1, 2].flatMap((i) => [text(58 + i * 112, 114, ['꺾은선그래프', '막대그래프', '띠그래프'][i], { size: 13 })]),
    path([[12, 10], [12, 92], [106, 92]]), path([[22, 76], [42, 60], [62, 66], [82, 34], [98, 22]], 'bold'),
    path([[124, 10], [124, 92], [218, 92]]), rect(134, 50, 16, 42, 'soft'), rect(162, 26, 16, 66, 'soft'), rect(190, 64, 16, 28, 'soft'),
    rect(236, 40, 42, 34, 'soft'), rect(278, 40, 30, 34, 'a'), rect(308, 40, 20, 34, 'b'),
]);
const twoYears = draw(346, 142, [
    text(20, 14, '작년: 학생 100명', { size: 13, anchor: 'start' }), ...stripItems(['축구', '그 밖'], [40, 60], { y: 26, h: 36, isTicked: false }),
    text(20, 82, '올해: 학생 200명', { size: 13, anchor: 'start' }), ...stripItems(['축구', '그 밖'], [30, 70], { y: 94, h: 36, isTicked: false }),
], { px: 440 });
const bars = (x, from) => { const at = (v) => 112 - ((v - from) / (100 - from)) * 88; return [path([[x + 34, 14], [x + 34, 112], [x + 140, 112]]), ...[from, (from + 100) / 2, 100].flatMap((v) => [text(x + 18, at(v), v, { size: 12 }), line(x + 30, at(v), x + 38, at(v))]), rect(x + 54, at(90), 26, 112 - at(90), 'soft'), rect(x + 98, at(96), 26, 112 - at(96), 'a'), text(x + 67, 126, '1반', { size: 12 }), text(x + 111, 126, '2반', { size: 12 })]; };

const lesson4 = {
    warm: [percentOf],
    explore: {
        say: '학생 200명을 조사했더니 축구가 30%였어요. 10%는 20명이에요.', q: '축구를 좋아하는 학생은 몇 명일까요?', pic: stripPic(['축구', '그 밖의 운동'], [30, 70]), a: 60, unit: '명',
        why: { 30: '30%는 30명이 아니에요. 전체가 200명이에요.', 20: '20명은 10%예요. 30%는 10%가 세 번이에요.', 170: '200에서 30을 뺐어요. 200명의 30%를 구해요.', _: '10%가 20명이니 30%는 20명의 3배예요.' }, exp: '20 × 3 = 60이에요.',
    },
    show: [
        { say: '그래프의 %는 비율이에요. 실제 사람 수를 알려면 전체 사람 수에 비율을 곱해요.', pic: stripPic(['축구', '그 밖의 운동'], [30, 70]), eq: '200 × 30/100 = 60' },
        { say: '전체가 다르면 %만 보고 사람 수를 견줄 수 없어요. 축구는 작년에 40명, 올해는 60명이에요.', pic: twoYears, eq: '100명의 40% → 40명\n200명의 30% → 60명' },
        { say: '변하는 모습은 꺾은선그래프, 수의 크기는 막대그래프, 전체에 대한 비율은 띠그래프나 원그래프가 좋아요.', pic: kindsPic },
        { say: '같은 자료인데 왼쪽은 차이가 커 보여요. 눈금이 0에서 시작하는지 꼭 살펴보세요.', pic: draw(330, 138, [...bars(8, 80), ...bars(176, 0)]), eq: '1반 90점, 2반 96점' },
    ],
    make: [peopleOf, chooseGraph],
    types: ['g6-read-graph:2'],
    remember: '그래프의 %는 비율이에요. 실제 수를 알려면 전체의 수에 비율을 곱해요.',
};

// --- 5. From a question to a graph
// [question, way to collect, the steps of that study in order]
const WAYS = ['친구들에게 물어보기', '도구로 직접 재기', '통계 자료 찾아보기'];
const STUDIES = [
    ['우리 반 친구들은 어떤 과일을 가장 좋아할까?', 0, '원그래프'], ['우리 반 친구들은 쉬는 시간에 무엇을 하며 지낼까?', 0, '띠그래프'], ['우리 반 친구들은 어떤 책을 즐겨 읽을까?', 0, '원그래프'],
    ['하루 동안 운동장의 기온은 어떻게 변할까?', 1, '꺾은선그래프'], ['강낭콩의 키는 날마다 얼마나 자랄까?', 1, '꺾은선그래프'], ['우리 모둠 친구들의 멀리뛰기 기록은 얼마일까?', 1, '막대그래프'],
    ['우리나라 인구는 10년 동안 어떻게 변했을까?', 2, '꺾은선그래프'], ['우리나라에서 나는 쓰레기는 종류별로 비율이 얼마일까?', 2, '띠그래프'], ['우리나라 사람들은 나이대별로 비율이 얼마일까?', 2, '원그래프'],
];
const WAY_SAYS = ['친구들의 생각이나 생활은 친구들에게 물어보면 알 수 있어요.', '기온이나 길이는 도구로 직접 재면 알 수 있어요.', '나라 전체의 자료는 직접 모으기 어려워요. 이미 조사한 통계 자료를 찾아요.'];
const collect = (r) => {
    const [question, way] = r.pick(STUDIES);
    const kinds = ['친구들의 생각이나 생활', '재어서 알 수 있는 양', '나라 전체의 수나 비율'];
    return {
        q: `탐구 문제는 '${question}'예요. 자료를 모으는 방법으로 가장 알맞은 것은 무엇일까요?`, choices: r.shuffle(WAYS), a: WAYS[way],
        why: { [WAYS[0]]: '친구들에게 물어서 정확히 알 수 있는 것인지 생각해 보세요.', [WAYS[1]]: '온도계나 자로 직접 잴 수 있는 것인지 생각해 보세요.', [WAYS[2]]: '우리가 직접 알아볼 수 있는 자료예요. 더 가까운 방법을 찾아보세요.', _: '누구에게서, 어떻게 알 수 있는지 생각해 보세요.' },
        steps: [
            { q: '알고 싶은 것은 무엇일까요?', choices: kinds, a: kinds[way], why: { _: '탐구 문제를 다시 읽고, 무엇에 대해 묻는지 찾아보세요.' }, exp: `${withParticle(kinds[way], '을')} 알고 싶어요.` },
            { q: '그것은 어떻게 알 수 있을까요?', choices: ['생각을 물어서', '도구로 재어서', '이미 조사한 자료를 찾아서'], a: ['생각을 물어서', '도구로 재어서', '이미 조사한 자료를 찾아서'][way], why: { _: '우리가 묻거나 잴 수 있는지, 너무 많아 직접 할 수 없는지 생각해 보세요.' }, exp: WAY_SAYS[way] },
        ],
        exp: WAY_SAYS[way],
    };
};
const orderStudy = (r) => {
    const [question, way, graph] = r.pick(STUDIES);
    const right = ['탐구 문제 정하기', WAYS[way], '모은 자료를 표로 정리하기', `${withParticle(graph, '으로')} 나타내기`, '그래프를 보고 알게 된 점 쓰기'];
    return {
        q: `'${question}'를 탐구하려고 해요. 순서대로 누르세요.`, input: 'order', choices: r.until(() => r.shuffle(right), (list) => list.join() !== right.join()), a: right,
        why: { _: '무엇을 알고 싶은지 먼저 정해요. 표가 있어야 그래프를 그릴 수 있어요.' },
        steps: [
            { q: '가장 먼저 할 일은 무엇일까요?', choices: ['그래프 그리기', '탐구 문제 정하기', '자료 모으기'], a: '탐구 문제 정하기', why: { _: '무엇을 알고 싶은지 모르면 어떤 자료를 모을지 정할 수 없어요.' }, exp: '알고 싶은 것을 먼저 정해요.' },
            { q: '그래프를 그리기 바로 전에 할 일은 무엇일까요?', choices: ['자료를 표로 정리하기', '알게 된 점 쓰기', '탐구 문제 정하기'], a: '자료를 표로 정리하기', why: { _: '항목마다 수가 얼마인지 알아야 그래프를 그릴 수 있어요.' }, exp: '표로 정리한 수를 보고 그래프를 그려요.' },
        ],
        exp: '문제 정하기, 자료 모으기, 표로 정리하기, 그래프로 나타내기, 해석하기의 순서예요.',
    };
};
const tellFrom = (r) => {
    const { title, names, parts } = r.until(() => { const [topic, list] = r.pick(TOPICS); return { title: topic, names: list, parts: shares(r, 10) }; }, (v) => v.parts.filter((one) => one === Math.max(...v.parts)).length === 1);
    const top = parts.indexOf(Math.max(...parts));
    const low = r.pick(range(4).filter((i) => i !== top));
    const pic = r.bool() ? stripPic(names, parts) : piePic(names, parts);
    const right = `${withParticle(names[top], '을')} 고른 학생이 가장 많아요`;
    const wrong = `${withParticle(names[low], '을')} 고른 학생이 전체의 절반이에요`;
    const unknown = r.pick([`${withParticle(names[top], '을')} 고른 학생이 작년보다 늘었어요`, `다른 학교 학생들도 ${withParticle(names[top], '을')} 가장 많이 골라요`]);
    return {
        q: `우리 학교 학생들이 ${withParticle(title, '을')} 조사한 그래프예요. 그래프를 보고 알 수 있는 것은 무엇일까요?`, pic, choices: r.shuffle([right, wrong, unknown]), a: right,
        why: { [wrong]: `${withParticle(names[low], '은')} ${parts[low]}%예요. 절반은 50%예요.`, [unknown]: '이 그래프에는 우리 학교의 이번 조사만 있어요. 없는 내용은 알 수 없어요.', _: '그래프에 적힌 백분율로 확인할 수 있는 것을 고르세요.' },
        steps: [
            { q: '비율이 가장 높은 항목은 무엇일까요?', choices: names, a: names[top], pic, why: { _: '백분율이 가장 큰 항목을 찾아보세요.' }, exp: `${withParticle(names[top], '이')} ${parts[top]}%로 가장 높아요.` },
            { q: '이 그래프만 보고 알 수 없는 것은 무엇일까요?', choices: ['가장 많이 고른 항목', '항목별 비율', '작년의 조사 결과'], a: '작년의 조사 결과', pic, why: { _: '그것은 그래프에 적힌 백분율로 알 수 있어요.' }, exp: '작년에 조사한 자료는 이 그래프에 없어요.' },
        ],
        exp: `${withParticle(names[top], '이')} ${parts[top]}%로 비율이 가장 높으니 고른 학생도 가장 많아요.`,
    };
};
const waysPic = draw(330, 112, table(8, 6, [150, 164], 32, [['알고 싶은 것', '자료를 모으는 방법'], ['좋아하는 운동', '친구들에게 물어보기'], ['하루 동안의 기온', '온도계로 재기']], true));

const lesson5 = {
    warm: [chooseGraph],
    explore: {
        say: '우리 반 친구들에 대해 궁금한 것을 조사해 그래프로 나타내려고 해요.', q: '자료를 모아 답을 찾을 수 있는 질문은 무엇일까요?', choices: ['축구는 한 팀이 몇 명일까?', '친구들은 어떤 운동을 가장 좋아할까?', '나는 오늘 무엇을 먹었을까?'], a: '친구들은 어떤 운동을 가장 좋아할까?',
        why: { '축구는 한 팀이 몇 명일까?': '정해진 규칙이라 조사하지 않아도 답이 하나로 나와요.', _: '한 사람의 일이라 자료를 모을 필요가 없어요.' }, exp: '여러 친구의 답을 모아야 알 수 있는 질문이에요.',
    },
    show: [
        { say: '자료를 모아 답을 찾으려는 질문을 탐구 문제라고 해요. 먼저 탐구 문제를 정해요.', eq: '우리 반은 어떤 운동을 가장 좋아할까?' },
        { say: '알고 싶은 것에 따라 물어보거나 직접 재요. 나라 전체의 자료는 통계 자료에서 찾아요.', pic: waysPic },
        { say: '모은 자료를 표로 정리해요. 비율이 궁금하면 백분율도 구해요.', pic: countPic(SPORTS, [8, 6, 4, 2], 20, [['백분율(%)', 40, 30, 20, 10, 100]]), eq: '8/20 × 100 = 40' },
        { say: '알맞은 그래프를 골라 나타내요. 전체에 대한 비율을 보려고 띠그래프로 그렸어요.', pic: stripPic(SPORTS, [40, 30, 20, 10]) },
        { say: '그래프에서 알게 된 점을 써요. 축구가 40%로 가장 많아요. 좋아하는 까닭은 이 그래프로 알 수 없어요.', pic: stripPic(SPORTS, [40, 30, 20, 10]) },
    ],
    make: [collect, orderStudy, tellFrom],
    remember: '탐구 문제를 정하고, 자료를 모아 정리하고, 알맞은 그래프로 나타내 해석해요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
