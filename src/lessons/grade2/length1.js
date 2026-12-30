import { line, pic, range, rect, text, withParticle } from '../kit.js';
import { clip, eraser, NAMES, rulerPic, tablePic } from './pics1.js';

const TOOLS = [['클립', clip], ['지우개', eraser]];
const FILLS = ['a', 'b', 'c'];
// Bars with a row of small things below each: [[name, how many, fill]]
const rowsPic = (rows, tool, w = 30) => pic(330, rows.length * 58 + 4, rows.flatMap(([name, n, fill], k) => [
    text(24, 18 + k * 58, name, { size: 14, bold: true }), rect(50, 6 + k * 58, n * w, 22, fill), ...range(n).flatMap((i) => tool(50 + i * w, 36 + k * 58, w)),
]));

// --- 1. 여러 가지 단위
const spanDifference = (r) => {
    const [toolName, tool] = r.pick(TOOLS);
    const [a, b] = r.until(() => [r.int(3, 9), r.int(3, 9)], ([x, y]) => x - y >= 2 && x - y !== y);
    const fills = r.shuffle(FILLS);
    const isLongFirst = r.bool();
    const rows = isLongFirst ? [['리본', a, fills[0]], ['막대', b, fills[1]]] : [['막대', b, fills[1]], ['리본', a, fills[0]]];
    return {
        q: `리본은 막대보다 ${toolName}으로 몇 번만큼 더 길까요?`.replace('지우개으로', '지우개로'), pic: rowsPic(rows, tool), a: a - b, unit: '번',
        why: {
            [a]: `리본의 길이만 재었어요. 막대보다 얼마나 더 긴지 찾아요.`,
            [b]: `막대의 길이만 재었어요. 리본이 얼마나 더 긴지 찾아요.`,
            [a + b]: '두 길이를 더했어요. 얼마나 더 긴지는 빼서 구해요.',
            _: `리본과 막대 아래에 놓인 ${toolName}의 수를 따로 세어 보세요.`,
        },
        steps: [
            { q: `리본은 ${toolName}으로 몇 번일까요?`.replace('지우개으로', '지우개로'), a, unit: '번', why: { _: `리본 아래에 놓인 것을 하나씩 짚으며 세어요.` }, exp: `리본은 ${a}번이에요.` },
            { q: `막대는 ${toolName}으로 몇 번일까요?`.replace('지우개으로', '지우개로'), a: b, unit: '번', why: { _: `막대 아래에 놓인 것을 하나씩 짚으며 세어요.` }, exp: `막대는 ${b}번이에요.` },
            { q: '리본의 횟수에서 막대의 횟수를 빼면 얼마일까요?', eq: `${a} - ${b} = □`, a: a - b, unit: '번', why: { _: '막대보다 더 놓인 만큼 세어 보세요.' }, exp: `${a} - ${b} = ${a - b}이에요.` },
        ],
        exp: `리본은 ${a}번, 막대는 ${b}번이라서 ${a} - ${b} = ${a - b}번만큼 더 길어요.`,
    };
};
const longerUnit = (r) => {
    const [first, second] = r.shuffle(NAMES).slice(0, 2);
    const thing = r.pick(['책상', '식탁', '창문']);
    const [x, y] = r.until(() => [r.int(7, 13), r.int(7, 13)], ([p, q]) => Math.abs(p - q) >= 2 && Math.abs(p - q) <= 3); // Hands differ only a little
    const isLong = r.bool();
    const answer = (x < y) === isLong ? first : second;
    const other = answer === first ? second : first;
    return {
        q: `같은 ${thing}의 길이를 뼘으로 재었어요. ${first}의 뼘으로 ${x}번, ${second}의 뼘으로 ${y}번이에요. 누구의 뼘이 더 ${isLong ? '길까요' : '짧을까요'}?`,
        choices: [first, second], a: answer,
        why: { [other]: isLong ? '여러 번 재었다는 것은 한 뼘이 짧다는 뜻이에요.' : '몇 번 안 재었다는 것은 한 뼘이 길다는 뜻이에요.' },
        steps: [
            { q: '더 적은 횟수로 잰 사람은 누구일까요?', choices: [first, second], a: x < y ? first : second, why: { _: `${x}번과 ${y}번을 비교해 보세요.` }, exp: `${Math.min(x, y)}번이 더 적어요.` },
            { q: '같은 길이를 적은 횟수로 재려면 한 뼘이 어때야 할까요?', pic: twoUnits, choices: ['길어야 해요', '짧아야 해요'], a: '길어야 해요', why: { _: '그림을 보세요. 큰 조각으로 재면 몇 번 안 놓아도 끝까지 가요.' }, exp: '한 뼘이 길면 적은 횟수로 끝까지 재요.' },
        ],
        exp: `한 뼘이 길수록 적은 횟수로 재요. 뼘이 더 ${isLong ? '긴' : '짧은'} 사람은 ${answer}예요.`.replace('하준예요', '하준이에요'),
    };
};
const pencil = (x, y, w) => [rect(x, y, w - 20, 20, 'a'), line(x + w - 20, y, x + w, y + 10), line(x + w - 20, y + 20, x + w, y + 10), rect(x, y, 12, 20, 'c')];
const pencilPic = (tools) => pic(330, 36 + tools.length * 32, [...pencil(15, 6, 300), ...tools.flatMap(([tool, n, of], k) => range(n).flatMap((i) => tool(15 + (i * 300) / of, 40 + k * 32, 300 / of)))]);
const twoUnits = pic(330, 100, [rect(15, 6, 300, 22, 'a'), ...range(3).map((i) => rect(15 + i * 100, 38, 100, 22, 'soft')), ...range(6).map((i) => rect(15 + i * 50, 70, 50, 22, 'd'))]);

const lesson1 = {
    warm: [{
        q: '어느 막대가 더 길까요?', choices: ['위 막대', '아래 막대'], a: '아래 막대', pic: pic(300, 74, [rect(10, 8, 190, 22, 'a'), rect(10, 42, 230, 22, 'b')]),
        why: { '위 막대': '왼쪽 끝이 똑같이 맞추어져 있어요. 오른쪽 끝을 비교해 보세요.' }, exp: '왼쪽 끝을 맞추고 오른쪽 끝을 비교하면 아래 막대가 더 길어요.',
    }],
    explore: {
        say: '클립을 이어 놓아 연필의 길이를 재 보세요.', q: '연필의 길이는 클립으로 몇 번일까요?',
        tap: { label: '클립 1개 놓기', n: 6, pic: (k) => pencilPic([[clip, k, 6]]) }, a: 6, unit: '번',
        why: { 5: '끝에 놓은 클립까지 세었나요?', 7: '한 번 더 세었어요. 하나씩 짚어 보세요.', _: '이어 놓은 클립을 하나씩 세어 보세요.' }, exp: '클립을 6번 놓으니 연필 끝까지 왔어요.',
    },
    show: [
        { say: '한쪽 끝을 맞추고, 빈틈없이 이어 놓아요.', pic: pencilPic([[clip, 3, 6]]), eq: '3번, 아직 모자라요' },
        { say: '끝까지 6번 놓았어요. 연필은 클립으로 6번이에요.', pic: pencilPic([[clip, 6, 6]]), eq: '클립으로 6번' },
        { say: '같은 연필을 지우개로 재면 4번이에요.', pic: pencilPic([[eraser, 4, 4]]), eq: '지우개로 4번' },
        { say: '재는 데 쓰는 길이를 단위라고 해요.', pic: pencilPic([[clip, 6, 6], [eraser, 4, 4]]), eq: '단위: 클립, 지우개' },
        { say: '긴 단위로 재면 횟수가 적고, 짧은 단위로 재면 많아요.', pic: twoUnits, eq: '3번과 6번' },
    ],
    make: [spanDifference, longerUnit],
    types: ['g2-other-units:1'],
    remember: '같은 길이라도 짧은 단위로 재면 횟수가 더 많아요.',
};

// --- 2. 1cm와 자
const readRuler = (r) => {
    const length = r.int(3, 10);
    const fill = r.pick(FILLS);
    return {
        q: `${r.pick(['막대', '리본', '색 테이프'])}의 길이는 몇 cm일까요?`, pic: rulerPic({ length, fill }), a: length, unit: 'cm',
        why: {
            [length + 1]: '눈금 0부터 숫자를 세면 하나 더 많아져요. 끝에 닿은 숫자를 읽어요.',
            [length - 1]: '오른쪽 끝에서 아래로 내려가 보세요. 점선이 닿은 숫자를 읽어요.',
            11: '11은 자의 끝이에요. 재는 물건의 끝을 보세요.',
            _: '왼쪽 끝이 0에 있어요. 오른쪽 끝이 닿은 숫자를 읽어요.',
        },
        steps: [
            { q: '왼쪽 끝은 자의 어떤 숫자에 맞추어져 있나요?', a: 0, why: { _: '왼쪽 점선을 따라 내려가 숫자를 읽어요.' }, exp: '눈금 0에 맞추어져 있어요.' },
            { q: '1cm가 몇 번 들어갈까요?', pic: rulerPic({ length, fill, steps: length }), a: length, unit: '번', why: { _: '한 칸이 1cm예요. 마지막 칸에 쓴 수를 보세요.' }, exp: `1cm가 ${length}번이면 ${length}cm예요.` },
        ],
        exp: `눈금 0에서 시작해 ${length}에서 끝나니까 ${length}cm예요.`,
    };
};
const longerBy = (r) => {
    const [a, b] = r.until(() => [r.int(3, 10), r.int(3, 10)], ([x, y]) => x - y >= 2 && x - y !== y);
    const isUp = r.bool();
    const [first, second] = isUp ? [a, b] : [b, a];
    const [top, low] = [rulerPic({ length: first, fill: 'a' }), rulerPic({ length: second, fill: 'b' })];
    const down = low.items.map((item) => ('y1' in item ? { ...item, y1: item.y1 + 92, y2: item.y2 + 92 } : { ...item, y: item.y + 92 }));
    const [long, short] = isUp ? ['위', '아래'] : ['아래', '위'];
    return {
        q: `${long} 막대는 ${short} 막대보다 몇 cm 더 길까요?`, pic: pic(330, 182, [...top.items, ...down]), a: a - b, unit: 'cm',
        why: {
            [a]: `${long} 막대의 길이예요. ${short} 막대의 길이를 빼야 해요.`,
            [b]: `${short} 막대의 길이예요. 두 길이가 얼마나 다른지 찾아요.`,
            [a + b]: '두 길이를 더했어요. 얼마나 더 긴지는 빼서 구해요.',
            _: '두 막대의 길이를 따로 읽어 보세요.',
        },
        steps: [
            { q: `${long} 막대의 길이는 몇 cm일까요?`, a, unit: 'cm', why: { _: '오른쪽 끝이 닿은 숫자를 읽어요.' }, exp: `${long} 막대는 ${a}cm예요.` },
            { q: `${short} 막대의 길이는 몇 cm일까요?`, a: b, unit: 'cm', why: { _: '오른쪽 끝이 닿은 숫자를 읽어요.' }, exp: `${short} 막대는 ${b}cm예요.` },
            { q: '긴 길이에서 짧은 길이를 빼면 얼마일까요?', eq: `${a} - ${b} = □`, a: a - b, unit: 'cm', why: { _: `${b}에서 ${a}까지 몇 칸인지 세어 보세요.` }, exp: `${a} - ${b} = ${a - b}이에요.` },
        ],
        exp: `${a}cm와 ${b}cm를 비교하면 ${a} - ${b} = ${a - b}cm 더 길어요.`,
    };
};

const lesson2 = {
    warm: [longerUnit],
    explore: {
        say: '작은 막대를 자 위에 하나씩 이어 놓아 보세요.', q: '막대 4개의 끝은 자의 어떤 숫자에 닿았나요?',
        tap: { label: '작은 막대 1개 놓기', n: 4, pic: (k) => rulerPic({ length: k, steps: k }) }, a: 4,
        why: { 5: '0부터 숫자의 개수를 세면 5예요. 끝에 닿은 숫자를 읽어요.', 11: '11은 자의 끝이에요. 막대의 끝을 보세요.', _: '오른쪽 점선이 닿은 숫자를 읽어 보세요.' }, exp: '작은 막대 하나는 자의 큰 눈금 한 칸과 길이가 같아요.',
    },
    show: [
        { say: '자의 큰 눈금 한 칸은 1cm예요. 1센티미터라고 읽어요.', pic: rulerPic({ length: 1, fill: 'c' }), eq: '1cm' },
        { say: '1cm가 3번이면 3cm예요.', pic: rulerPic({ length: 3, steps: 3, fill: 'c' }), eq: '1cm가 3번 → 3cm' },
        { say: '길이를 잴 때는 한쪽 끝을 눈금 0에 맞춰요.', pic: rulerPic({ length: 6 }), eq: '시작은 0' },
        { say: '다른 쪽 끝이 닿은 숫자를 읽어요. 6cm예요.', pic: rulerPic({ length: 6, steps: 6 }), eq: '6cm' },
        { say: '모두 같은 자로 재면 누가 재어도 길이가 같아요.', pic: rulerPic({ length: 9, fill: 'b' }), eq: '9cm' },
    ],
    make: [readRuler, longerBy],
    types: ['g2-ruler:1'],
    remember: '한쪽 끝을 0에 맞추고, 다른 쪽 끝의 숫자를 읽어요.',
};

// --- 3. 0이 아닌 곳에서 시작
const fromMiddle = (r) => {
    const [from, length] = r.until(() => [r.int(1, 5), r.int(3, 8)], ([f, n]) => f + n <= 11 && f !== n);
    const end = from + length;
    const fill = r.pick(FILLS);
    return {
        q: '막대의 길이는 몇 cm일까요?', pic: rulerPic({ from, length, fill }), a: length, unit: 'cm',
        why: {
            [end]: `끝 눈금만 읽었어요. 막대가 0이 아니라 ${from}에서 시작해요.`,
            [length + 1]: '눈금의 개수를 세었어요. 눈금과 눈금 사이의 칸을 세어요.',
            [length - 1]: '한 칸을 빠뜨렸어요. 막대 아래의 칸을 다시 세어 보세요.',
            [from]: `${from}은 막대가 시작하는 눈금이에요. 거기서부터 칸을 세어요.`,
            [end + from]: '두 눈금을 더했어요. 막대가 없는 칸은 빼야 해요.',
            _: '막대가 시작하는 눈금부터 1cm씩 세어 보세요.',
        },
        steps: [
            { q: '막대는 어느 눈금에서 시작하나요?', a: from, why: { 0: '자는 0에서 시작하지만 막대는 달라요. 왼쪽 점선을 보세요.', _: '왼쪽 점선이 닿은 숫자를 읽어요.' }, exp: `눈금 ${from}에서 시작해요.` },
            { q: '막대는 어느 눈금에서 끝나나요?', a: end, why: { _: '오른쪽 점선이 닿은 숫자를 읽어요.' }, exp: `눈금 ${end}에서 끝나요.` },
            { q: '그 사이에 1cm가 몇 번 들어갈까요?', eq: `${end} - ${from} = □`, pic: rulerPic({ from, length, fill, steps: length }), a: length, unit: '번', why: { _: '막대에 적힌 칸의 번호를 끝까지 세어 보세요.' }, exp: `1cm가 ${length}번이에요.` },
        ],
        exp: `눈금 ${from}에서 ${end}까지 1cm가 ${length}번이라서 ${length}cm예요.`,
    };
};
const makeLength = (r) => {
    const [from, length] = r.until(() => [r.int(1, 5), r.int(3, 8)], ([f, n]) => f + n <= 11 && f !== n);
    const end = from + length;
    return {
        q: `눈금 ${from}에서 시작하는 ${length}cm 막대를 만들어요. 오른쪽 끝을 밀어 보세요.`,
        slide: { min: from + 1, max: 11, start: from + 1, pic: (v) => rulerPic({ from, length: v - from, fill: 'b' }), label: (v) => `끝 눈금 ${v}` }, a: end,
        why: (value) => (Number(value) === length ? `끝이 ${length}이면 앞의 ${from}칸만큼 모자라요. 칸을 세어 보세요.` : Number(value) < end ? `아직 ${length}cm보다 짧아요. 1cm 칸을 세어 보세요.` : `${length}cm보다 길어요. 1cm 칸을 세어 보세요.`),
        steps: [
            { q: `${length}cm가 되려면 1cm를 몇 번 놓아야 할까요?`, a: length, unit: '번', why: { _: '1cm가 몇 번이면 몇 cm인지 떠올려 보세요.' }, exp: `1cm를 ${length}번 놓아요.` },
            { q: `눈금 ${from}에서 1칸 가면 어느 눈금일까요?`, a: from + 1, pic: rulerPic({ from, length: 1, fill: 'b' }), why: { _: '막대의 오른쪽 끝에 있는 점선을 보세요.' }, exp: `1칸 가면 눈금 ${from + 1}이에요.` },
            { q: `눈금 ${from}에서 ${length}칸 가면 어느 눈금일까요?`, eq: `${from} + ${length} = □`, a: end, why: { [length]: `0이 아니라 ${from}에서 출발해요.`, _: `${from}에서 한 칸씩 ${length}번 가 보세요.` }, exp: `${from} + ${length} = ${end}이에요.` },
        ],
        exp: `눈금 ${from}에서 ${length}칸을 가면 눈금 ${end}이에요.`,
    };
};

const lesson3 = {
    warm: [readRuler],
    explore: {
        say: '막대가 눈금 2에서 시작해요. 1cm씩 표시해 보세요.', q: '막대에 1cm가 몇 번 들어갔나요?',
        tap: { label: '1cm 표시하기', n: 4, pic: (k) => rulerPic({ from: 2, length: 4, steps: k }) }, a: 4, unit: '번',
        why: { 6: '6은 막대가 끝나는 눈금이에요. 막대 안의 칸을 세어요.', 5: '눈금의 개수를 세었어요. 사이의 칸을 세어요.', _: '막대 안에 표시한 칸을 세어 보세요.' }, exp: '1cm가 4번이니 막대는 4cm예요.',
    },
    show: [
        { say: '막대가 눈금 2에서 시작해서 눈금 6에서 끝나요.', pic: rulerPic({ from: 2, length: 4 }), eq: '2부터 6까지' },
        { say: '6cm가 아니에요. 0부터 2까지는 막대가 없어요.', pic: rulerPic({ from: 2, length: 4 }), eq: '6cm (×)' },
        { say: '막대가 있는 칸만 세면 1cm가 4번이에요.', pic: rulerPic({ from: 2, length: 4, steps: 4 }), eq: '4cm' },
        { say: '끝 눈금에서 시작 눈금을 빼도 길이가 나와요.', pic: rulerPic({ from: 2, length: 4, steps: 4 }), eq: '6 - 2 = 4' },
    ],
    make: [fromMiddle, makeLength],
    types: ['g2-ruler:2'],
    remember: '0에서 시작하지 않으면 막대가 있는 칸만 세어요.',
};

// --- 4. 약 몇 cm
const about = (r) => {
    const length = r.int(3, 10);
    const extra = r.pick([-0.3, -0.2, 0.2, 0.3]);
    const low = extra > 0 ? length : length - 1;
    const fill = r.pick(FILLS);
    return {
        q: '막대의 길이는 약 몇 cm일까요?', pic: rulerPic({ length: length + extra, fill }), a: length, unit: 'cm',
        why: {
            [extra > 0 ? length + 1 : length - 1]: `끝이 ${low}과 ${low + 1} 사이에 있어요. 어느 쪽에 더 가까운지 보세요.`,
            _: '오른쪽 끝에서 내려온 점선이 어느 숫자에 가장 가까운가요?',
        },
        steps: [
            { q: '막대의 끝이 지나간 마지막 숫자는 무엇일까요?', a: low, why: { [low + 1]: `${low + 1}까지는 아직 닿지 않았어요.`, _: '점선 바로 왼쪽에 있는 숫자를 찾아요.' }, exp: `${low}을 지났어요.` },
            { q: '아직 닿지 않은 바로 다음 숫자는 무엇일까요?', a: low + 1, why: { _: '점선 바로 오른쪽에 있는 숫자를 찾아요.' }, exp: `${low}과 ${low + 1} 사이에 끝이 있어요.` },
            { q: '막대의 끝은 어느 숫자에 더 가까울까요?', choices: [low, low + 1], a: length, why: { _: '두 숫자 사이의 가운데에 짧은 눈금이 있어요. 끝이 어느 쪽에 있나요?' }, exp: `${length}에 더 가까워요.` },
        ],
        exp: `끝이 ${length}에 가장 가까우니까 약 ${length}cm예요.`,
    };
};
const unitPic = (cm, laid) => pic(330, 84, [
    rect(15, 8, cm * 27, 22, 'a'), ...range(laid).map((i) => rect(15 + i * 27, 38, 27, 16, 'c')), text(15 + 13.5, 68, '1cm', { size: 13, bold: true }),
]);
const guess = (r) => {
    const half = r.int(2, 5);
    const cm = half * 2 + r.pick([-0.2, 0, 0.2]);
    const near = half * 2;
    const [small, big] = [Math.max(1, near - r.int(3, 5)), near + r.int(4, 6)];
    return {
        q: '1cm 조각을 보고 노란 막대의 길이를 어림해 보세요. 가장 알맞은 것은 무엇일까요?', pic: unitPic(cm, 1), choices: r.shuffle([small, near, big]).map((n) => `약 ${n}cm`), a: `약 ${near}cm`,
        why: { [`약 ${small}cm`]: '너무 짧아요. 1cm 조각을 머릿속으로 끝까지 이어 놓아 보세요.', [`약 ${big}cm`]: '너무 길어요. 1cm 조각을 머릿속으로 끝까지 이어 놓아 보세요.' },
        steps: [
            { q: '막대의 절반쯤까지 1cm 조각을 놓았어요. 몇 개를 놓았나요?', pic: unitPic(cm, half), a: half, unit: '개', why: { _: '분홍색 조각을 하나씩 세어 보세요.' }, exp: `절반쯤까지 ${half}개예요.` },
            { q: '남은 절반에도 똑같이 놓으면 모두 몇 개쯤 될까요?', eq: `${half} + ${half} = □`, pic: unitPic(cm, half), a: near, unit: '개', why: { [half]: '앞의 절반과 뒤의 절반을 더해요.', _: `${half}개를 두 번 더해 보세요.` }, exp: `모두 ${near}개쯤이니 약 ${near}cm예요.` },
        ],
        exp: `1cm 조각이 ${near}번쯤 들어가니까 약 ${near}cm예요.`,
    };
};
// Whose guess was nearest to what the ruler says
const nearest = (r) => {
    const names = r.shuffle(NAMES).slice(0, 3);
    const real = r.int(9, 19);
    const gaps = r.shuffle([1, 2, 3, 4, 5]).slice(0, 3);
    const guesses = gaps.map((gap) => real + (r.bool() ? gap : -gap));
    const best = gaps.indexOf(Math.min(...gaps));
    const minus = (i) => `${Math.max(real, guesses[i])} - ${Math.min(real, guesses[i])}`;
    return {
        q: `색 테이프의 길이를 어림한 표예요. 자로 재었더니 ${real}cm였어요. 누가 가장 가깝게 어림했을까요?`,
        pic: tablePic([['이름', ...names], ['어림', ...guesses.map((n) => `약 ${n}cm`)]]), choices: names, a: names[best],
        why: Object.fromEntries(names.map((name, i) => [name, `${withParticle(name, '은')} ${gaps[i]}cm만큼 차이가 나요. 차이가 더 작은 사람을 찾아요.`])),
        steps: names.map((name, i) => ({ q: `${name}의 어림은 ${real}cm와 몇 cm 차이가 날까요?`, eq: `${minus(i)} = □`, a: gaps[i], unit: 'cm', why: { _: '긴 길이에서 짧은 길이를 빼요.' }, exp: `${minus(i)} = ${gaps[i]}이에요.` })),
        exp: `차이가 ${gaps[best]}cm로 가장 작은 ${withParticle(names[best], '이')} 가장 가깝게 어림했어요.`,
    };
};

const lesson4 = {
    warm: [fromMiddle],
    explore: {
        say: '막대의 끝이 숫자에 딱 맞지 않아요.', q: '막대의 끝은 어느 숫자에 가장 가까울까요?', pic: rulerPic({ length: 5.8 }), a: 6,
        why: { 5: '5는 이미 지났어요. 점선에 더 가까운 숫자가 있어요.', _: '점선 바로 옆의 두 숫자를 비교해 보세요.' }, exp: '6에 거의 닿았으니 6에 가장 가까워요.',
    },
    show: [
        { say: '막대의 끝이 6보다 조금 모자라요. 6에 가장 가까워요.', pic: rulerPic({ length: 5.8 }), eq: '5와 6 사이' },
        { say: '가까운 숫자 앞에 약을 붙여 말해요.', pic: rulerPic({ length: 5.8 }), eq: '약 6cm' },
        { say: '6보다 조금 길어도 6에 가장 가까우면 약 6cm예요.', pic: rulerPic({ length: 6.2, fill: 'b' }), eq: '약 6cm' },
        { say: '자 없이 길이가 얼마쯤인지 생각하는 것이 어림이에요.', pic: unitPic(8, 1), eq: '1cm가 몇 번쯤?' },
        { say: '절반까지 4번이면 전체는 8번쯤이에요.', pic: unitPic(8, 4), eq: '어림하면 약 8cm' },
    ],
    make: [about, guess, nearest],
    types: ['g2-ruler:3'],
    remember: '딱 맞지 않으면 가장 가까운 숫자에 약을 붙여요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
