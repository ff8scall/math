import { pic, range, rect, text, withParticle } from '../kit.js';
import { barGraphPic, linePic } from './pics2.js';

const told = (word, particle) => withParticle(String(word), particle);
// Units with the right word after them: 명이에요, kg이에요, cm예요
const isClosed = (unit) => ['명', '번', 'kg'].includes(unit);
const is = (unit) => unit + (isClosed(unit) ? '이에요' : '예요');
const by = (unit) => unit + (isClosed(unit) ? '으로' : '로');
const HOURS = ['9시', '10시', '11시', '12시', '1시'];
const DAYS = ['월', '화', '수', '목', '금'];
const MONTHS = ['3월', '4월', '5월', '6월', '7월'];
// mids: names of the moments between two labels, only where a value in between makes sense
const HALVES = ['9시 30분', '10시 30분', '11시 30분', '12시 30분'];
const THEMES = [
    { name: '꽃밭의 온도', unit: '℃', labels: HOURS, steps: [1], mids: HALVES, up: '올랐', down: '내렸', calm: 3 },
    { name: '운동장의 온도', unit: '℃', labels: HOURS, steps: [1, 2], mids: HALVES, up: '올랐', down: '내렸', calm: 3 },
    { name: '물통에 담긴 물의 양', unit: 'L', labels: HOURS, steps: [2, 5, 10], mids: HALVES, up: '늘었', down: '줄었' },
    { name: '도서관에 온 사람 수', unit: '명', labels: DAYS, steps: [2, 5, 10], up: '늘었', down: '줄었' },
    { name: '줄넘기를 한 횟수', unit: '번', labels: DAYS, steps: [5, 10], up: '늘었', down: '줄었' },
    { name: '팔린 우산의 수', unit: '개', labels: MONTHS, steps: [2, 5, 10], up: '늘었', down: '줄었' },
];
const GROWING = [
    { name: '강낭콩의 키', unit: 'cm', labels: DAYS, steps: [1, 2] },
    { name: '강아지의 무게', unit: 'kg', labels: MONTHS, steps: [1, 2] },
];
const day = (label) => (DAYS.includes(label) ? `${label}요일` : label);
const span = (labels, i) => `${told(day(labels[i]), '과')} ${day(labels[i + 1])} 사이`;
const gaps = (cells) => cells.slice(1).map((v, i) => v - cells[i]);
const isAlone = (list, v) => list.filter((one) => one === v).length === 1;
// Heights counted in cells; neighbours always differ
const walk = (r, { rows = 10, ok = () => true, isGrowing, calm = 9 } = {}) => r.until(() => {
    if (isGrowing) return r.pickN(range(rows - 1).map((i) => i + 1), 5).sort((a, b) => a - b);
    return range(5).map(() => r.int(1, rows));
}, (cells) => gaps(cells).every((gap) => gap !== 0 && Math.abs(gap) <= calm) && ok(cells));
const anyTheme = (r) => { const isGrowing = r.int(1, 4) === 1; const theme = r.pick(isGrowing ? GROWING : THEMES); return { ...theme, isGrowing, step: r.pick(theme.steps) }; };
const title = (theme) => `${told(theme.name, '을')} 나타낸 꺾은선그래프예요.`;

// --- 1. 알기
const readValue = (r) => {
    const theme = anyTheme(r);
    const { labels, unit, step } = theme;
    const i = r.int(0, 4);
    const cells = walk(r, { isGrowing: theme.isGrowing, calm: theme.calm, ok: (list) => list[i] % 5 !== 0 });
    const values = cells.map((c) => c * step);
    const a = values[i];
    const figure = linePic({ labels, values, unit, step });
    return {
        q: `${title(theme)} ${day(labels[i])}에는 몇 ${unit}인가요?`, a, unit, pic: figure,
        why: {
            ...(step > 1 ? { [cells[i]]: `눈금의 칸 수를 세었어요. 한 칸이 1${unit}${isClosed(unit) ? '이' : '가'} 아니에요. 한 칸의 크기부터 알아보세요.` } : {}),
            ...(i ? { [values[i - 1]]: `${day(labels[i - 1])}의 값이에요. 아래에서 ${told(day(labels[i]), '을')} 찾아 위로 올라가요.` } : {}),
            _: `아래에서 ${told(day(labels[i]), '을')} 찾고, 위로 올라가 점을 만나면 왼쪽 눈금을 읽어요.`,
        },
        steps: [
            { q: `세로 눈금 5칸이 ${5 * step}${is(unit)}. 한 칸은 몇 ${unit}일까요?`, eq: `${5 * step} ÷ 5 = □`, a: step, unit, why: { 5: '5는 칸의 수예요. 한 칸의 크기를 구해요.', _: `${told(5 * step, '을')} 5칸이 똑같이 나눠 가져요.` }, exp: `한 칸은 ${step}${is(unit)}.` },
            cells[i] > 5
                ? { q: `${day(labels[i])}의 점은 ${5 * step} 눈금보다 몇 칸 위에 있나요?`, a: cells[i] - 5, unit: '칸', why: { _: `굵은 선이 ${5 * step} 눈금이에요. 거기에서 점까지 칸을 세어요.` }, exp: `${cells[i] - 5}칸 위니까 ${5 * step}에 ${(cells[i] - 5) * step}을 더해요.` }
                : { q: `${day(labels[i])}의 점은 0에서 몇 칸 위에 있나요?`, a: cells[i], unit: '칸', why: { _: '맨 아래 선이 0이에요. 거기에서 점까지 칸을 세어요.' }, exp: `한 칸이 ${step}${unit}이고 ${cells[i]}칸이니까 ${a}${is(unit)}.` },
        ],
        exp: `${day(labels[i])}의 점은 눈금 ${a}에 있어요. ${a}${is(unit)}.`,
    };
};
const readWhen = (r) => {
    const theme = anyTheme(r);
    const { labels, unit, step } = theme;
    const cells = walk(r, { isGrowing: theme.isGrowing, calm: theme.calm, ok: (list) => new Set(list).size === 5 });
    const values = cells.map((c) => c * step);
    const kind = theme.isGrowing ? 0 : r.int(0, 2);
    const at = kind === 1 ? cells.indexOf(Math.max(...cells)) : kind === 2 ? cells.indexOf(Math.min(...cells)) : r.int(0, 4);
    const names = labels.map(day);
    const ask = kind === 1 ? `값이 가장 큰 때는 언제인가요?` : kind === 2 ? `값이 가장 작은 때는 언제인가요?` : `${values[at]}${unit}인 때는 언제인가요?`;
    return {
        q: `${title(theme)} ${ask}`, choices: names, a: names[at], pic: linePic({ labels, values, unit, step }),
        why: (answer) => { const v = values[names.indexOf(answer)]; return `${answer}의 점은 눈금 ${v}에 있어요. ${kind === 1 ? '더 높은 점을 찾아보세요.' : kind === 2 ? '더 낮은 점을 찾아보세요.' : `눈금 ${told(values[at], '과')} 만나는 점을 찾아요.`}`; },
        steps: [
            { q: '그래프에서 점의 높이는 무엇을 나타낼까요?', choices: r.shuffle([theme.name, '시간의 흐름']), a: theme.name, why: { _: '시간의 흐름은 아래쪽에 왼쪽에서 오른쪽으로 쓰여 있어요.' }, exp: '점이 높을수록 값이 커요.' },
            { q: kind === 1 ? '가장 높은 점의 값은 얼마일까요?' : kind === 2 ? '가장 낮은 점의 값은 얼마일까요?' : `${values[at]} 눈금은 0에서 몇 칸 위일까요?`, a: kind ? values[at] : cells[at], unit: kind ? unit : '칸', why: { _: `한 칸은 ${step}${is(unit)}. 칸을 차례로 세어 보세요.` }, exp: `그 높이의 점에서 아래로 내려가면 ${told(names[at], '이에요')}.` },
        ],
        exp: `${told(names[at], '이에요')}. 값은 ${values[at]}${is(unit)}.`,
    };
};
const cellSize = (r) => {
    const theme = anyTheme(r);
    const { labels, unit } = theme;
    const step = r.pick([1, 2, 5, 10, 20, 100].filter((n) => n <= 2 || !['℃', 'kg', 'cm'].includes(unit)));
    const every = step === 5 || step === 20 || step === 100 ? r.pick([2, 5]) : 5;
    const cells = walk(r, { isGrowing: theme.isGrowing, calm: theme.calm });
    const big = every * step;
    return {
        q: `${title(theme)} 세로 눈금 한 칸은 몇 ${unit}일까요?`, a: step, unit, pic: linePic({ labels, values: cells.map((c) => c * step), unit, step, every }),
        why: { [big]: `0에서 ${big}까지는 여러 칸이에요. 한 칸만 구해요.`, [every]: '칸의 수예요. 한 칸이 얼마인지 구해요.', _: `0에서 ${big}까지 몇 칸인지 세고, ${told(big, '을')} 칸의 수로 나눠요.` },
        steps: [
            { q: `0에서 ${big}까지 몇 칸일까요?`, a: every, unit: '칸', why: { _: `맨 아래 0에서 ${big}이 쓰인 선까지 올라가며 세어요.` }, exp: `${every}칸이에요.` },
            { q: '한 칸의 크기를 계산해 보세요.', eq: `${big} ÷ ${every} = □`, a: step, unit, why: { _: `${every}칸이 ${big}${is(unit)}. 똑같이 나눠 보세요.` }, exp: `한 칸은 ${step}${is(unit)}.` },
        ],
        exp: `${big} ÷ ${every} = ${step}이에요. 한 칸은 ${step}${is(unit)}.`,
    };
};
const WARM = [12, 16, 20, 18];
const lesson1 = {
    warm: [{
        q: '요일마다 읽은 책의 쪽수예요. 수요일에는 몇 쪽 읽었나요?', a: 20, unit: '쪽', pic: barGraphPic({ labels: ['월', '화', '수', '목'], values: WARM, unit: '쪽', step: 4 }),
        why: { 5: '칸의 수를 세었어요. 한 칸은 4쪽이에요.', 16: '화요일의 값이에요.', 18: '목요일의 값이에요.', _: '수요일 막대의 끝이 어느 눈금에 있는지 보세요.' }, exp: '막대 끝이 눈금 20에 있어요. 20쪽이에요.',
    }],
    explore: {
        say: '시간마다 잰 온도를 점으로 찍고, 차례로 선으로 이어 보세요.', q: '11시부터 1시까지 온도는 어떻게 되었나요?',
        tap: { label: '점 찍고 잇기', n: 5, pic: (k) => linePic({ labels: HOURS, values: [6, 8, 9, 7, 4], unit: '℃', hide: range(5).filter((i) => i >= k) }) },
        choices: ['계속 올랐어요', '계속 내렸어요'], a: '계속 내렸어요', why: { _: '선이 어느 쪽으로 기울었는지 보세요. 오른쪽으로 갈수록 점이 높아지나요?' }, exp: '선이 오른쪽 아래로 내려가면 값이 줄어든 거예요.',
    },
    show: [
        { say: '값을 점으로 찍고, 점과 점을 선분으로 이은 그래프를 꺾은선그래프라고 해요.', pic: linePic({ labels: HOURS, values: [6, 8, 9, 7, 4], unit: '℃' }) },
        { say: '아래쪽에는 시간, 왼쪽에는 온도의 눈금이 있어요.', pic: linePic({ labels: HOURS, values: [6, 8, 9, 7, 4], unit: '℃' }) },
        { say: '10시에서 위로 올라가 점을 만나요. 왼쪽 눈금을 읽으면 8℃예요.', pic: linePic({ labels: HOURS, values: [6, 8, 9, 7, 4], unit: '℃', hide: [0, 2, 3, 4] }) },
        { say: '이 그래프는 5칸이 10명이에요. 그래서 한 칸은 2명이에요.', eq: '10 ÷ 5 = 2', pic: linePic({ labels: DAYS, values: [8, 12, 16, 10, 18], unit: '명', step: 2 }) },
        { say: '점은 잰 값을, 선은 값이 어떻게 변했는지를 보여 줘요.', pic: linePic({ labels: DAYS, values: [8, 12, 16, 10, 18], unit: '명', step: 2 }) },
    ],
    make: [cellSize, readValue, readWhen],
    remember: '꺾은선그래프는 점으로 값을, 선으로 변화를 보여 줘요.',
};

// --- 2. 변화 읽기
const mostChanged = (r) => {
    const theme = r.pick(THEMES);
    const step = r.pick(theme.steps);
    const { labels, unit } = theme;
    const isUp = r.bool();
    const sign = isUp ? 1 : -1;
    const best = (cells) => Math.max(...gaps(cells).map((gap) => gap * sign));
    // The tallest point is not simply the end of the steepest climb
    const cells = walk(r, { calm: theme.calm, ok: (list) => { const g = gaps(list).map((gap) => gap * sign); const top = best(list); return top >= 3 && isAlone(g, top) && g.filter((v) => v > 0).length >= 2 && !g.includes(-top) && isAlone(list, Math.max(...list)) && (!isUp || g.indexOf(top) + 1 !== list.indexOf(Math.max(...list))); } });
    const at = gaps(cells).findIndex((gap) => gap * sign === best(cells));
    const values = cells.map((c) => c * step);
    const names = range(4).map((i) => span(labels, i));
    const word = isUp ? theme.up : theme.down;
    const other = gaps(cells).findIndex((gap, i) => i !== at && gap * sign > 0);
    return {
        q: `${title(theme)} 가장 많이 ${isUp ? (word === '올랐' ? '오른' : '늘어난') : (word === '내렸' ? '내린' : '줄어든')} 때는 언제인가요?`, choices: names, a: names[at], pic: linePic({ labels, values, unit, step }),
        why: (answer) => {
            const gap = gaps(cells)[names.indexOf(answer)];
            if (gap * sign < 0) return `이때는 선이 ${isUp ? '아래로 내려가요' : '위로 올라가요'}. 선이 ${isUp ? '올라가는' : '내려가는'} 곳을 찾아요.`;
            return `이때는 ${Math.abs(gap)}칸 변했어요. 선이 더 많이 기울어진 곳이 있어요.`;
        },
        steps: [
            { q: `값이 ${isUp ? '커지면' : '작아지면'} 선은 어느 쪽으로 갈까요?`, choices: ['오른쪽 위로', '오른쪽 아래로'], a: isUp ? '오른쪽 위로' : '오른쪽 아래로', why: { _: '점은 값이 클수록 높은 곳에 있어요.' }, exp: `선이 ${isUp ? '올라가는' : '내려가는'} 곳만 살펴보면 돼요.` },
            { q: `두 곳을 견주어 보세요. 더 많이 변한 때는 언제인가요?`, choices: r.shuffle([names[at], names[other]]), a: names[at], why: { _: '두 점의 높이가 몇 칸 차이 나는지 세어 보세요.' }, exp: `${names[at]}에 ${best(cells)}칸이나 변했어요.` },
        ],
        exp: `선이 ${isUp ? '올라간' : '내려간'} 곳 가운데 ${names[at]}에 가장 많이 기울었어요. ${best(cells) * step}${unit} ${word}어요.`,
    };
};
const between = (r) => {
    const theme = r.pick(THEMES.filter((one) => one.mids));
    const { labels, unit, mids } = theme;
    const step = r.pick(theme.steps);
    const i = r.int(0, 3);
    const cells = walk(r, { calm: theme.calm, ok: (list) => { const gap = Math.abs(gaps(list)[i]); return gap >= 2 && gap <= 6 && gap % 2 === 0; } });
    const values = cells.map((c) => c * step);
    const [low, high] = [Math.min(values[i], values[i + 1]), Math.max(values[i], values[i + 1])];
    const a = (low + high) / 2;
    const under = low - step;
    const over = high + 2 * step;
    const say = (v) => `약 ${v}${unit}`;
    return {
        q: `${title(theme)} ${mids[i]}에는 약 몇 ${unit}였을까요?`, choices: r.shuffle([say(a), say(under), say(over)]), a: say(a), pic: linePic({ labels, values, unit, step }),
        why: { [say(under)]: `${told(labels[i], '과')} ${labels[i + 1]}의 값보다 모두 작아요. 두 점을 이은 선 위에서 찾아보세요.`, [say(over)]: `${told(labels[i], '과')} ${labels[i + 1]}의 값보다 모두 커요. 두 점을 이은 선 위에서 찾아보세요.` },
        steps: [
            { q: `${labels[i]}와 ${labels[i + 1]}에는 각각 얼마였나요? 둘 가운데 큰 값을 쓰세요.`, a: high, unit, why: { [low]: '작은 값이에요. 더 높은 점을 읽어요.', _: '두 점 가운데 높은 점에서 왼쪽 눈금을 읽어요.' }, exp: `${values[i]}${unit}와 ${values[i + 1]}${is(unit)}.` },
            { q: `${mids[i]}은 어디쯤일까요?`, choices: [`${labels[i]}와 ${labels[i + 1]}의 한가운데`, `${labels[i + 1]}가 지난 뒤`], a: `${labels[i]}와 ${labels[i + 1]}의 한가운데`, pic: linePic({ labels, values, unit, step, between: [i, '여기'] }), why: { _: `30분은 1시간의 절반이에요.` }, exp: `두 값의 한가운데쯤인 ${a}${by(unit)} 짐작할 수 있어요.` },
        ],
        exp: `${told(low, '과')} ${high}의 한가운데인 약 ${a}${unit}였다고 짐작해요.`,
    };
};
const howMuch = (r) => {
    const theme = anyTheme(r);
    const { labels, unit, step } = theme;
    const [i, j] = r.pickN(range(5), 2).sort((a, b) => a - b);
    const cells = walk(r, { isGrowing: theme.isGrowing, calm: theme.calm, ok: (list) => list[i] !== list[j] });
    const values = cells.map((c) => c * step);
    const [low, high] = [Math.min(values[i], values[j]), Math.max(values[i], values[j])];
    const a = high - low;
    return {
        q: `${title(theme)} ${told(day(labels[i]), '과')} ${day(labels[j])}의 값은 몇 ${unit} 차이 나나요?`, a, unit, pic: linePic({ labels, values, unit, step }),
        why: {
            ...(step > 1 ? { [a / step]: `칸의 수예요. 한 칸이 ${step}${is(unit)}.` } : {}),
            [high]: '큰 값만 읽었어요. 두 값의 차를 구해요.', [low]: '작은 값만 읽었어요. 두 값의 차를 구해요.', [low + high]: '두 값을 더했어요. 차를 구하려면 빼요.', _: '두 점의 눈금을 하나씩 읽고 큰 값에서 작은 값을 빼요.',
        },
        steps: [
            { q: `${day(labels[i])}에는 몇 ${unit}인가요?`, a: values[i], unit, why: { _: `한 칸은 ${step}${is(unit)}. 점의 높이를 다시 읽어 보세요.` }, exp: `${values[i]}${is(unit)}.` },
            { q: `${day(labels[j])}에는 몇 ${unit}인가요?`, a: values[j], unit, why: { _: `한 칸은 ${step}${is(unit)}. 점의 높이를 다시 읽어 보세요.` }, exp: `${values[j]}${is(unit)}. 이제 큰 값에서 작은 값을 빼요.` },
        ],
        exp: `${high} - ${low} = ${a}이에요.`,
    };
};
const TEMPS = [6, 8, 14, 18, 16];
const lesson2 = {
    warm: [readValue],
    explore: {
        say: '화분에 심은 강낭콩의 키를 날마다 재었어요. 하루씩 살펴보세요.', q: '키가 가장 많이 자란 때는 언제인가요?',
        tap: { label: '다음 날', n: 5, pic: (k) => linePic({ labels: DAYS, values: [1, 2, 6, 8, 9], unit: 'cm', hide: range(5).filter((i) => i >= k) }) },
        choices: ['월요일과 화요일 사이', '화요일과 수요일 사이', '목요일과 금요일 사이'], a: '화요일과 수요일 사이',
        why: { '목요일과 금요일 사이': '금요일에 키가 가장 크지만, 많이 자란 것은 아니에요. 선이 가장 많이 기울어진 곳을 보세요.', _: '1칸만 올라갔어요. 선이 더 많이 기울어진 곳을 찾아요.' }, exp: '화요일과 수요일 사이에 4칸이나 올라갔어요.',
    },
    show: [
        { say: '선이 많이 기울어질수록 값이 많이 변한 거예요.', pic: linePic({ labels: HOURS, values: TEMPS, unit: '℃', step: 2 }) },
        { say: '10시와 11시 사이에 가장 많이 올랐어요. 6℃나 올랐어요.', eq: '14 - 8 = 6', pic: linePic({ labels: HOURS, values: TEMPS, unit: '℃', step: 2 }) },
        { say: '가장 높은 때는 12시예요. 가장 많이 오른 때와 다를 수 있어요.', pic: linePic({ labels: HOURS, values: TEMPS, unit: '℃', step: 2 }) },
        { say: '재지 않은 때의 값도 짐작할 수 있어요. 11시 30분은 11시와 12시의 한가운데예요.', pic: linePic({ labels: HOURS, values: TEMPS, unit: '℃', step: 2, between: [2, '여기'] }) },
        { say: '14℃와 18℃의 한가운데니까 약 16℃라고 짐작해요. 꼭 맞는 값은 아니에요.', pic: linePic({ labels: HOURS, values: TEMPS, unit: '℃', step: 2, between: [2, '여기'] }) },
    ],
    make: [mostChanged, howMuch, between],
    remember: '선이 많이 기울어질수록 많이 변한 거예요. 사이의 값은 선을 보고 짐작해요.',
};

// --- 3. 물결선
const HIGH = [
    { name: '해바라기의 키', unit: 'cm', labels: DAYS, steps: [1], from: [90, 95, 100, 110, 120], isGrowing: true },
    { name: '형의 몸무게', unit: 'kg', labels: MONTHS, steps: [1], from: [40, 45, 50], calm: 2 },
    { name: '공장에서 만든 인형의 수', unit: '개', labels: MONTHS, steps: [2, 10], from: [200, 300, 500] },
    { name: '공원에 온 사람 수', unit: '명', labels: DAYS, steps: [2, 10], from: [100, 200, 400] },
    { name: '학교 앞을 지나간 차의 수', unit: '대', labels: DAYS, steps: [2, 5], from: [150, 200, 250] },
];
const highGraph = (r, ok) => { const theme = r.pick(HIGH); const [step, from] = [r.pick(theme.steps), r.pick(theme.from)]; const cells = walk(r, { isGrowing: theme.isGrowing, calm: theme.calm, ok }); return { ...theme, step, from, cells, values: cells.map((c) => from + c * step) }; };
const wavyRead = (r) => {
    const i = r.int(0, 4);
    const g = highGraph(r, (cells) => cells[i] % 5 !== 0);
    const { labels, unit, step, from, cells, values } = g;
    const a = values[i];
    const isLow = cells[i] < 5;
    const mark = isLow ? from : from + 5 * step;
    const more = isLow ? cells[i] : cells[i] - 5;
    return {
        q: `${title(g)} ${day(labels[i])}에는 몇 ${unit}인가요?`, a, unit, pic: linePic({ labels, values, unit, step, from }),
        why: {
            [cells[i] * step]: `물결선 아래에 ${told(from, '이')} 줄어 있어요. 0이 아니라 ${from}부터 읽어요.`,
            ...(step > 1 ? { [from + cells[i]]: `한 칸은 1${unit}${isClosed(unit) ? '이' : '가'} 아니에요. 5칸이 얼마인지 먼저 보세요.` } : {}),
            _: `물결선 바로 위의 눈금은 ${from}이에요. 거기에서부터 칸을 세어 보세요.`,
        },
        steps: [
            { q: '물결선 바로 위의 눈금은 얼마일까요?', a: from, unit, why: { 0: '0은 물결선 아래에 있어요. 물결선 위에 쓰인 첫 수를 읽어요.', _: '물결선 위에서 가장 아래에 쓰인 수를 읽어요.' }, exp: `${from}부터 시작해요.` },
            { q: '세로 눈금 한 칸은 얼마일까요?', a: step, unit, why: { [5 * step]: `${from}에서 ${from + 5 * step}까지는 5칸이에요. 한 칸을 구해요.`, _: `${from}에서 ${from + 5 * step}까지 5칸이에요. 늘어난 수를 5로 나눠요.` }, exp: `한 칸은 ${step}${is(unit)}.` },
            { q: `점은 ${mark} 눈금보다 ${more}칸 위에 있어요. 값은 얼마일까요?`, eq: `${mark} + ${more * step} = □`, a, unit, why: { _: '두 수를 더해 보세요.' }, exp: `${a}${is(unit)}.` },
        ],
        exp: `${mark} + ${more * step} = ${a}이에요.`,
    };
};
const wavyDiff = (r) => {
    const [i, j] = r.pickN(range(5), 2).sort((a, b) => a - b);
    const g = highGraph(r, (cells) => Math.abs(cells[i] - cells[j]) > 1);
    const { labels, unit, step, from, cells, values } = g;
    const [low, high] = [Math.min(values[i], values[j]), Math.max(values[i], values[j])];
    const a = high - low;
    return {
        q: `${title(g)} ${told(day(labels[i]), '과')} ${day(labels[j])}의 값은 몇 ${unit} 차이 나나요?`, a, unit, pic: linePic({ labels, values, unit, step, from }),
        why: {
            ...(step > 1 ? { [a / step]: `칸의 수예요. 한 칸은 ${step}${is(unit)}.` } : {}), [high]: '큰 값이에요. 두 값의 차를 구해요.', [low]: '작은 값이에요. 두 값의 차를 구해요.',
            _: '두 점의 눈금을 읽고 큰 값에서 작은 값을 빼요. 두 점이 몇 칸 차이 나는지 세어도 돼요.',
        },
        steps: [
            { q: '두 점의 높이는 몇 칸 차이 날까요?', a: Math.abs(cells[i] - cells[j]), unit: '칸', why: { _: '낮은 점의 높이에서 높은 점의 높이까지 칸을 세어요.' }, exp: `${Math.abs(cells[i] - cells[j])}칸 차이예요.` },
            { q: '한 칸은 얼마일까요?', a: step, unit, why: { [5 * step]: '5칸의 크기예요. 한 칸을 구해요.', _: `${from}에서 ${from + 5 * step}까지 5칸이에요.` }, exp: `한 칸이 ${step}${unit}${isClosed(unit) ? '이니까' : '니까'} 칸의 수와 곱해요.` },
        ],
        exp: `${high} - ${low} = ${a}이에요.`,
    };
};
const cutWhere = (r) => {
    const unit = r.pick(['명', '개', '번', 'cm']);
    const base = r.pick([50, 100, 150, 200, 300]);
    const size = base === 50 ? 10 : base === 300 ? 50 : 20;
    const list = r.shuffle([r.int(1, 4), ...range(3).map(() => r.int(6, 28))]).map((n) => base + n);
    const min = Math.min(...list);
    const [far, near] = [base + size, base];
    const say = (n) => `0부터 ${n}까지`;
    const over = base + size * 2;
    return {
        q: '이 자료로 꺾은선그래프를 그려요. 물결선으로 줄여도 되는 부분은 어디일까요?', eq: list.map((n) => `${n}${unit}`).join(', '),
        choices: r.shuffle([say(near), say(far), say(over)]), a: say(near),
        why: { _: `가장 작은 값이 ${min}${is(unit)}. 이만큼 줄이면 ${min}을 나타낼 수 없어요.` },
        steps: [
            { q: '자료에서 가장 작은 값은 얼마일까요?', a: min, unit, why: { [Math.max(...list)]: '가장 큰 값이에요. 가장 작은 값을 찾아요.', _: '네 수를 하나씩 견주어 보세요.' }, exp: `${min}${is(unit)}.` },
            { q: '줄여도 되는 곳은 어떤 곳일까요?', choices: ['값이 하나도 없는 곳', '값이 가장 많은 곳'], a: '값이 하나도 없는 곳', why: { _: '줄인 곳에는 점을 찍을 수 없어요.' }, exp: `가장 작은 값인 ${min}보다 아래쪽만 줄여요.` },
        ],
        exp: `가장 작은 값이 ${min}${unit}${isClosed(unit) ? '이라서' : '라서'} ${base}까지는 비어 있어요.`,
    };
};
const TALL = [101, 103, 104, 107, 109];
const lesson3 = {
    warm: [howMuch],
    explore: {
        say: '해바라기의 키를 날마다 재었어요. 필요 없는 부분을 줄여 보세요.', q: '어느 그래프에서 키의 변화가 더 잘 보이나요?',
        tap: { label: '빈 곳 줄이기', n: 1, pic: (k) => (k ? linePic({ labels: DAYS, values: TALL, unit: 'cm', from: 100 }) : linePic({ labels: DAYS, values: TALL, unit: 'cm', step: 20, rows: 6, every: 1 })) },
        choices: ['줄이기 전', '줄인 뒤'], a: '줄인 뒤', why: { '줄이기 전': '줄이기 전에는 선이 거의 반듯해서 얼마나 자랐는지 읽기 어려워요.' }, exp: '빈 곳을 줄이면 한 칸이 커져서 변화가 잘 보여요.',
    },
    show: [
        { say: '값이 없는 부분을 줄일 때 물결선을 써요.', pic: linePic({ labels: DAYS, values: TALL, unit: 'cm', from: 100 }) },
        { say: '물결선 바로 위는 0이 아니에요. 이 그래프는 100부터 시작해요.', pic: linePic({ labels: DAYS, values: TALL, unit: 'cm', from: 100 }) },
        { say: '화요일의 점은 100에서 3칸 위예요. 한 칸이 1cm니까 103cm예요.', eq: '100 + 3 = 103', pic: linePic({ labels: DAYS, values: TALL, unit: 'cm', from: 100, hide: [0, 2, 3, 4] }) },
        { say: '물결선은 가장 작은 값보다 아래쪽에 넣어요. 여기서는 0부터 100까지 줄였어요.', pic: linePic({ labels: DAYS, values: TALL, unit: 'cm', from: 100 }) },
    ],
    make: [wavyRead, wavyDiff, cutWhere],
    remember: '물결선은 값이 없는 부분을 줄인 표시예요. 물결선 위의 첫 눈금부터 읽어요.',
};

// --- 4. 그리기와 그래프 고르기
const drawPoints = (r) => {
    const theme = r.pick([...THEMES, ...GROWING]);
    const { labels, unit } = theme;
    const step = r.pick(theme.steps);
    const isGrowing = GROWING.includes(theme);
    const cells = walk(r, { isGrowing, calm: theme.calm, ok: (list) => list.some((c) => c % 5) });
    const values = cells.map((c) => c * step);
    const i = r.until(() => r.int(0, 4), (n) => cells[n] % 5 !== 0);
    const hide = range(5).filter((k) => k >= i);
    return {
        q: `${told(theme.name, '을')} 꺾은선그래프로 그려요. 자료에 맞게 점을 찍어 보세요.`, eq: labels.map((label, k) => `${label}\u00a0${values[k]}`).join(', '),
        input: 'points', a: values, pic: { kind: 'line', unit, labels, rows: 10, step },
        why: { _: `높이가 다른 점이 있어요. 한 칸이 ${step}${unit}인 것을 생각하며 하나씩 다시 살펴보세요.` },
        steps: [
            { q: `세로 눈금 5칸이 ${5 * step}${is(unit)}. 한 칸은 몇 ${unit}일까요?`, a: step, unit, pic: linePic({ labels, values, unit, step, hide: range(5) }), why: { _: `${told(5 * step, '을')} 5로 나눠요.` }, exp: `한 칸은 ${step}${is(unit)}.` },
            { q: `${day(labels[i])}의 값은 ${values[i]}${is(unit)}. 0에서 몇 칸 위에 점을 찍을까요?`, a: cells[i], unit: '칸', pic: linePic({ labels, values, unit, step, hide }), why: { ...(step > 1 ? { [values[i]]: `한 칸이 ${step}${is(unit)}. ${values[i]}칸이 아니에요.` } : {}), _: `한 칸은 ${step}${is(unit)}. ${values[i]}이 되려면 몇 칸 올라가야 할까요?` }, exp: `${cells[i]}칸 위예요. 다른 점도 이렇게 찍어요.` },
        ],
        exp: `점의 높이는 차례로 ${values.join(', ')}이에요. 점을 선분으로 이으면 완성돼요.`,
    };
};
const CHANGING = ['하루 동안 시간마다 잰 기온', '날마다 잰 해바라기의 키', '달마다 잰 내 몸무게', '해마다 바뀐 우리 학교 학생 수', '시간마다 잰 물의 온도', '날마다 한 줄넘기 횟수의 변화', '달마다 잰 강아지의 무게'];
const COMPARING = ['우리 반 친구들이 좋아하는 과일', '반별 학생 수', '마을별 나무 수', '우리 반 친구들의 혈액형', '가게별 하루에 판 빵의 수', '모둠별 모은 병뚜껑 수', '동물별 다리의 수'];
const whichGraph = (r) => {
    const isLine = r.bool();
    const [good, bad] = isLine ? [CHANGING, COMPARING] : [COMPARING, CHANGING];
    const a = r.pick(good);
    const others = r.pickN(bad, 2);
    const [name, other] = isLine ? ['꺾은선그래프', '막대그래프'] : ['막대그래프', '꺾은선그래프'];
    return {
        q: `${told(name, '으로')} 나타내기에 더 알맞은 자료는 무엇일까요?`, choices: r.shuffle([a, ...others]), a,
        why: { _: isLine ? '여러 가지의 크기를 견주는 자료예요. 시간이 지나며 변하는 자료를 찾아요.' : '시간이 지나며 변하는 자료예요. 여러 가지의 크기를 견주는 자료를 찾아요.' },
        steps: [
            { q: `${told(name, '은')} 무엇을 보기에 좋을까요?`, choices: ['시간에 따른 변화', '여러 항목의 크기 비교'], a: isLine ? '시간에 따른 변화' : '여러 항목의 크기 비교', why: { _: isLine ? '크기 비교는 막대의 길이로 보는 것이 편해요.' : '변화는 이어진 선으로 보는 것이 편해요.' }, exp: isLine ? '선이 오르내리는 모습으로 변화를 보여 줘요.' : '막대의 길이로 크기를 견주기 쉬워요.' },
            { q: `'${others[0]}'에는 어떤 그래프가 더 알맞을까요?`, choices: ['막대그래프', '꺾은선그래프'], a: other, why: { _: isLine ? '시간이 흐르면서 변하는 것이 아니라 서로 견주는 자료예요.' : '시간이 흐르면서 어떻게 변하는지 보는 자료예요.' }, exp: `${told(other, '이')} 더 알맞아요. 이 자료는 답이 아니에요.` },
        ],
        exp: isLine ? '시간에 따라 변하는 자료라서 꺾은선그래프가 알맞아요.' : '여러 항목의 크기를 견주는 자료라서 막대그래프가 알맞아요.',
    };
};
const pickStep = (r) => {
    const unit = r.pick(['명', '개', '번', 'L']);
    const step = r.pick([2, 5, 10]);
    const cells = walk(r, { ok: (list) => Math.max(...list) >= 9 && list.filter((c) => c % 2 && c % 5).length >= 2 });
    const values = cells.map((c) => c * step);
    const max = Math.max(...values);
    const [tiny, small, big, huge] = { 2: [0, 1, 5, 10], 5: [1, 2, 20, 50], 10: [2, 5, 50, 100] }[step];
    const say = (n) => `${n}${unit}`;
    const off = values.find((v) => v % big && v % huge);
    return {
        q: '세로 눈금이 10칸인 종이에 꺾은선그래프를 그려요. 눈금 한 칸을 얼마로 하면 좋을까요?', eq: values.join(', '),
        choices: r.pick([[small, step, big], [step, big, huge], ...(step > 2 ? [[tiny, small, step]] : [])]).map(say), a: say(step),
        why: {
            [say(small)]: `10칸이면 ${small * 10}${unit}까지만 나타낼 수 있어요. 가장 큰 값이 들어가나요?`, [say(tiny)]: `10칸이면 ${tiny * 10}${unit}까지만 나타낼 수 있어요. 가장 큰 값이 들어가나요?`,
            [say(big)]: `점이 눈금 선에 딱 맞지 않아요. ${off}${unit}${isClosed(unit) ? '을' : '를'} 어디에 찍을지 생각해 보세요.`, [say(huge)]: `점이 눈금 선에 딱 맞지 않아요. ${off}${unit}${isClosed(unit) ? '을' : '를'} 어디에 찍을지 생각해 보세요.`,
        },
        steps: [
            { q: '자료에서 가장 큰 값은 얼마일까요?', a: max, unit, why: { _: '수를 하나씩 견주어 보세요.' }, exp: `10칸 안에 ${max}${unit}까지 들어가야 해요.` },
            { q: `한 칸을 ${step}${by(unit)} 하면 10칸은 얼마까지 나타낼 수 있을까요?`, eq: `${step} × 10 = □`, a: step * 10, unit, why: { _: '한 칸의 크기에 10을 곱해요.' }, exp: `${step * 10}${unit}까지 되니까 모두 들어가요.` },
        ],
        exp: `한 칸을 ${step}${by(unit)} 하면 값이 모두 들어가고, 점이 눈금 선에 딱 맞아요.`,
    };
};
const GROW = [2, 3, 6, 7, 9];
// [what we wonder, the data to collect, two that do not answer it, the graph]
const STUDIES = [
    ['강낭콩은 언제 가장 많이 자랄까?', '날마다 잰 강낭콩의 키', ['화분의 색깔', '친구들이 좋아하는 꽃'], 1],
    ['운동장은 하루 중 언제 가장 더울까?', '시간마다 잰 운동장의 온도', ['운동장에서 하는 놀이', '운동장의 나무 수'], 1],
    ['내 줄넘기 실력은 점점 늘고 있을까?', '날마다 센 내 줄넘기 횟수', ['반별 줄넘기의 수', '친구들이 좋아하는 운동'], 1],
    ['강아지는 달마다 얼마나 무거워질까?', '달마다 잰 강아지의 무게', ['강아지가 좋아하는 장난감', '친구들이 키우는 동물'], 1],
    ['우리 반 친구들은 어떤 과일을 가장 좋아할까?', '좋아하는 과일별 친구 수', ['가게별 사과의 값', '날마다 잰 사과의 무게'], 0],
    ['어느 반이 책을 가장 많이 빌렸을까?', '반별로 빌린 책의 수', ['반별 학생 수', '도서관이 문을 여는 시각'], 0],
    ['우리 학교 화단에는 어떤 꽃이 가장 많을까?', '종류별 꽃의 수', ['날마다 잰 해바라기의 키', '친구들이 좋아하는 색깔'], 0],
];
const planStudy = (r) => {
    const [ask, a, others, isLine] = r.pick(STUDIES);
    const graph = isLine ? '꺾은선그래프' : '막대그래프';
    return {
        q: `'${ask}' 이것을 알아보려면 어떤 자료를 모아야 할까요?`, choices: r.shuffle([a, ...others]), a,
        why: { _: '이 자료로는 궁금한 것에 답할 수 없어요. 무엇이 궁금한지 다시 읽어 보세요.' },
        steps: [
            { q: '무엇을 알고 싶은 걸까요?', choices: ['시간에 따른 변화', '여러 항목의 크기 비교'], a: isLine ? '시간에 따른 변화' : '여러 항목의 크기 비교', why: { _: isLine ? '시간이 지나면서 어떻게 달라지는지 궁금해해요.' : '여럿 가운데 어느 것이 가장 많은지 궁금해해요.' }, exp: isLine ? '시간이 지날 때마다 재거나 세어야 해요.' : '항목마다 수를 세어야 해요.' },
            { q: '모은 자료는 어떤 그래프로 나타내면 좋을까요?', choices: ['막대그래프', '꺾은선그래프'], a: graph, why: { _: isLine ? '변화는 이어진 선으로 보는 것이 편해요.' : '크기 비교는 막대의 길이로 보는 것이 편해요.' }, exp: `${told(graph, '으로')} 나타내면 답을 쉽게 찾을 수 있어요.` },
        ],
        exp: `${told(a, '을')} 모아 표로 정리하고 ${told(graph, '으로')} 나타내면 알 수 있어요.`,
    };
};
const growTable = pic(330, 84, [['요일', ...DAYS], ['키(cm)', ...GROW]].flatMap((row, y) => row.flatMap((s, x) => {
    const [left, w] = x ? [75 + (x - 1) * 50, 50] : [5, 70];
    return [rect(left, 4 + y * 38, w, 38, y && x ? 'white' : 'soft'), text(left + w / 2, 23 + y * 38, s, { size: 15 })];
})));
const lesson4 = {
    warm: [cellSize],
    explore: {
        say: '잰 값을 보고 점을 하나씩 찍어요. 월 2, 화 3, 수 6, 목 7, 금 9예요.', q: '모두 찍고 나서 점은 몇 개 있나요?',
        tap: { label: '점 찍기', n: 5, pic: (k) => linePic({ labels: DAYS, values: GROW, unit: 'cm', hide: range(5).filter((i) => i >= k) }) },
        a: 5, unit: '개', why: { 4: '점 사이를 이은 선분의 수예요. 점을 세어 보세요.', _: '요일마다 점을 하나씩 찍었어요.' }, exp: '요일이 5개니까 점도 5개예요. 점을 차례로 선분으로 이어요.',
    },
    show: [
        { say: '강낭콩이 언제 가장 많이 자라는지 궁금해요. 날마다 키를 재어 표로 정리해요.', pic: growTable },
        { say: '그래프로 나타낼 때는 눈금 한 칸의 크기를 정해요. 가장 큰 값까지 들어가야 해요.', pic: linePic({ labels: DAYS, values: GROW, unit: 'cm', hide: range(5) }) },
        { say: '다음은 요일마다 값에 맞는 높이에 점을 찍어요. 수요일은 6cm예요.', pic: linePic({ labels: DAYS, values: GROW, unit: 'cm', hide: [0, 1, 3, 4] }) },
        { say: '점을 선분으로 이으면 완성이에요. 화요일과 수요일 사이에 가장 많이 자랐어요.', pic: linePic({ labels: DAYS, values: GROW, unit: 'cm', seg: 1 }) },
        { say: '날마다 자란 키처럼 시간에 따라 변하는 자료는 꺾은선그래프가 좋아요.', pic: linePic({ labels: DAYS, values: GROW, unit: 'cm' }) },
        { say: '좋아하는 과일처럼 서로 견주는 자료는 막대그래프가 좋아요.', pic: barGraphPic({ labels: ['사과', '귤', '포도', '배'], values: [8, 10, 6, 4], unit: '명', step: 2 }) },
    ],
    make: [planStudy, pickStep, drawPoints, whichGraph],
    remember: '시간에 따른 변화는 꺾은선그래프로, 크기 비교는 막대그래프로 나타내요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
