import { card, LABELS, pic, range, rect, text } from '../kit.js';
import { calendar, pieceTable, SHAPES, shapeRow, stacksPic, timesPic, turnRow, turnSquare } from './pics2.js';

const SHAPE_NAMES = ['동그라미', '세모', '네모'];
const AT = ['첫째', '둘째', '셋째'];
const shapeCard = (label, [shape, fill]) => card(label, 60, 60, [SHAPES[shape](30, 30, 20, fill)]);

// --- 1. 무늬
const nextShape = (r) => {
    const forms = r.shuffle([0, 1, 2]);
    const motif = r.pick([[0, 1, 1], [0, 1, 2], [0, 0, 1]]).map((i) => forms[i]);
    const gap = r.int(6, 8);
    const list = range(9).map((i) => (i === gap ? '?' : [motif[i % 3], 'a']));
    const before = motif[(gap - 1) % 3];
    const right = motif[gap % 3];
    return {
        q: '규칙에 따라 놓았어요. ?에 알맞은 모양은 무엇일까요?', pic: shapeRow(list), choices: SHAPE_NAMES, a: SHAPE_NAMES[right],
        why: (answer) => (answer === SHAPE_NAMES[before] ? '바로 앞의 모양을 그대로 썼어요. 처음부터 몇 개씩 되풀이되는지 보세요.' : '처음부터 소리 내어 읽어 보세요. 어디서 다시 시작하나요?'),
        steps: [
            { q: '처음 모양들이 다시 시작될 때까지, 몇 개가 한 묶음일까요?', a: 3, unit: '개', pic: shapeRow(list, { band: 3 }), why: { 2: '두 개씩 묶으면 묶음마다 모양이 달라져요.', _: '밑줄 하나에 모양이 몇 개 있는지 세어 보세요.' }, exp: `${motif.map((i) => SHAPE_NAMES[i]).join(', ')}가 되풀이돼요.` },
            { q: '?는 묶음에서 몇째일까요?', choices: AT, a: AT[gap % 3], pic: shapeRow(list, { band: 3 }), why: { _: '밑줄의 왼쪽부터 첫째, 둘째, 셋째로 세어요.' }, exp: `${AT[gap % 3]}예요. 첫 묶음의 ${AT[gap % 3]} 모양과 같아요.` },
        ],
        exp: `${motif.map((i) => SHAPE_NAMES[i]).join(', ')}가 되풀이되니까 ${SHAPE_NAMES[right]}예요.`,
    };
};
const twoRules = (r) => {
    const forms = r.shuffle([0, 1, 2]);
    const isTwoShapes = r.bool(); // shapes by two and colours by three, or the other way round
    const at = (i) => (isTwoShapes ? [forms[i % 2], i % 3 === 2 ? 'b' : 'white'] : [forms[i % 3], i % 2 ? 'b' : 'white']);
    const gap = r.int(7, 11);
    const list = range(12).map((i) => (i === gap ? '?' : at(i)));
    const [shape, fill] = at(gap);
    const other = forms[(forms.indexOf(shape) + 1) % (isTwoShapes ? 2 : 3)];
    const flip = fill === 'b' ? 'white' : 'b';
    const options = r.shuffle([[shape, fill], [shape, flip], [other, fill], [other, flip]]);
    const word = (f) => (f === 'b' ? '초록색' : '흰색');
    return {
        q: '모양과 색에 저마다 규칙이 있어요. ?에 알맞은 것은 무엇일까요?', pic: shapeRow(list, { perRow: 6 }), choices: options.map((one, i) => shapeCard(LABELS[i], one)), a: LABELS[options.findIndex(([s, f]) => s === shape && f === fill)],
        why: (answer) => {
            const chosen = options[LABELS.indexOf(answer)];
            if (!chosen) return '모양만 먼저 보고, 그다음 색만 보세요.';
            return chosen[0] === shape ? '모양은 맞아요. 이번에는 색만 차례로 읽어 보세요.' : chosen[1] === fill ? '색은 맞아요. 이번에는 모양만 차례로 읽어 보세요.' : '모양만 먼저 읽고, 그다음 색만 읽어 보세요.';
        },
        steps: [
            { q: '색은 보지 말고 모양만 읽어요. ?는 어떤 모양일까요?', choices: SHAPE_NAMES, a: SHAPE_NAMES[shape], pic: shapeRow(list, { perRow: 6 }), why: { _: `모양은 ${isTwoShapes ? 2 : 3}개씩 되풀이돼요. 처음부터 읽어 보세요.` }, exp: `모양은 ${isTwoShapes ? 2 : 3}개씩 되풀이돼서 ${SHAPE_NAMES[shape]}예요.` },
            { q: '모양은 보지 말고 색만 읽어요. ?는 무슨 색일까요?', choices: ['흰색', '초록색'], a: word(fill), pic: shapeRow(list, { perRow: 6 }), why: { _: `색은 ${isTwoShapes ? 3 : 2}개씩 되풀이돼요. 처음부터 읽어 보세요.` }, exp: `색은 ${isTwoShapes ? 3 : 2}개씩 되풀이돼서 ${word(fill)}이에요.` },
        ],
        exp: `모양은 ${SHAPE_NAMES[shape]}, 색은 ${word(fill)}이에요.`,
    };
};
const CORNERS = ['왼쪽 위', '오른쪽 위', '오른쪽 아래', '왼쪽 아래'];
const turning = (r) => {
    const step = r.pick([1, 3]);
    const from = r.int(0, 3);
    const list = range(6).map((i) => (from + i * step) % 4);
    const gap = r.int(4, 5);
    const right = list[gap];
    const options = r.shuffle(range(4));
    const way = step === 1 ? '시계 방향' : '시계 반대 방향';
    return {
        q: '색칠한 칸이 돌고 있어요. ?에 알맞은 모양은 무엇일까요?', pic: turnRow(list.map((on, i) => (i === gap ? '?' : on))), choices: options.map((on, i) => card(LABELS[i], 60, 60, [turnSquare(10, 10, 20, on)])), a: LABELS[options.indexOf(right)],
        why: (answer) => {
            const on = options[LABELS.indexOf(answer)];
            if (on === list[gap - 1]) return '바로 앞과 똑같아요. 한 칸 더 돌아야 해요.';
            return on === (right + 2) % 4 ? '반대쪽으로 돌았어요. 앞의 그림들이 어느 쪽으로 도는지 보세요.' : '두 칸 움직였어요. 한 번에 한 칸씩만 돌아요.';
        },
        steps: [
            { q: '색칠한 칸은 어느 쪽으로 돌까요?', choices: ['시계 방향', '시계 반대 방향'], a: way, pic: turnRow(list.slice(0, 4)), why: { _: '시곗바늘은 위에서 오른쪽으로 돌아요. 같은 쪽인가요?' }, exp: `${way}으로 한 칸씩 돌아요.` },
            { q: '? 바로 앞 그림에서 색칠한 칸은 어디일까요?', choices: CORNERS, a: CORNERS[list[gap - 1]], why: { _: '물음표 바로 왼쪽 그림을 보세요.' }, exp: `${CORNERS[list[gap - 1]]}예요. 거기서 한 칸 더 돌면 ${CORNERS[right]}예요.` },
        ],
        exp: `${way}으로 한 칸씩 돌아서 ${CORNERS[right]}가 색칠돼요.`,
    };
};
const showList = range(9).map((i) => [[0, 1, 1][i % 3], 'a']);
const lesson1 = {
    warm: [{ q: '10씩 뛰어 세고 있어요. 다음 수는 무엇일까요?', eq: '20, 30, 40, □', a: 50, why: { 41: '1씩이 아니라 10씩 커져요.', 40: '바로 앞의 수예요. 한 번 더 뛰어요.', _: '십의 자리 숫자가 1씩 커져요.' }, exp: '10씩 커지는 규칙이에요. 40 다음은 50이에요.' }],
    explore: {
        say: '한 묶음씩 놓아 보세요. 무엇이 되풀이되나요?', q: '모양 몇 개가 한 묶음으로 되풀이될까요?', tap: { label: '한 묶음 더 놓기', n: 3, pic: (k) => (k ? shapeRow(showList.slice(0, k * 3), { perRow: 9 }) : pic(340, 52, [])) }, a: 3, unit: '개',
        why: { 9: '모두 센 수예요. 한 번 누를 때 몇 개가 나왔나요?', 2: '세모만 세었어요. 앞의 동그라미도 같은 묶음이에요.', _: '동그라미가 다시 나오기 전까지 세어 보세요.' }, exp: '동그라미, 세모, 세모. 3개가 한 묶음이에요.',
    },
    show: [
        { say: '동그라미, 세모, 세모가 되풀이돼요. 이것이 규칙이에요.', pic: shapeRow(showList, { band: 3 }), eq: '3개씩 되풀이' },
        { say: '다음을 알려면 묶음의 처음부터 다시 읽어요.', pic: shapeRow([...showList.slice(0, 8), '?'], { band: 3 }), eq: '동그라미, 세모, □' },
        { say: '모양과 색이 따로 되풀이되기도 해요. 하나씩 따로 읽어요.', pic: shapeRow(range(12).map((i) => [i % 3, i % 2 ? 'b' : 'white']), { perRow: 6 }), eq: '모양은 3개씩, 색은 2개씩' },
        { say: '시곗바늘이 도는 쪽을 시계 방향이라고 해요.', pic: turnRow([0, 1, 2, 3, 0, 1]), eq: '시계 방향으로 한 칸씩' },
        { say: '거꾸로 도는 쪽은 시계 반대 방향이에요.', pic: turnRow([0, 3, 2, 1, 0, 3]), eq: '시계 반대 방향으로 한 칸씩' },
    ],
    make: [nextShape, twoRules, turning],
    types: ['g2-pattern:2'],
    remember: '되풀이되는 한 묶음을 찾고, 모양과 색은 따로 읽어요.',
};

// --- 2. 쌓은 모양
// Each grows from k to k + 1; same: always by the same number
const STACKS = [
    { by: 2, make: (k) => [...range(k + 1).map((h) => [0, h]), ...range(k, 1).map((c) => [c, 0])] },
    { by: 1, make: (k) => [...range(3).map((c) => [c, 0]), ...range(k - 1).map((h) => [1, h + 1])] },
    { by: 2, make: (k) => range(k).flatMap((c) => [[c, 0], [c, 1]]) },
    { by: 3, make: (k) => range(k).flatMap((c) => [[c, 0], [c, 1], [c, 2]]) },
    { by: 1, make: (k) => [[0, 0], [0, 1], ...range(k, 1).map((c) => [c, 0])] },
];
const stairs = (k) => range(k).flatMap((c) => range(k - c).map((h) => [c, h]));
const added = (list) => (one, i) => i > 0 && !list[i - 1].some(([c, h]) => c === one[0] && h === one[1]);
const growBy = (r) => {
    const { by, make } = r.pick(STACKS);
    const from = r.int(1, 2);
    const list = range(3, from).map(make);
    const [n1, n2, n3] = list.map((cells) => cells.length);
    return {
        q: '쌓기나무가 한 번에 몇 개씩 늘어날까요?', pic: stacksPic(list), a: by, unit: '개',
        why: { [n1]: '첫째 모양의 개수예요. 얼마나 늘었는지 구해요.', [n2]: '둘째 모양의 개수예요. 첫째보다 얼마나 늘었나요?', [n3 - n1]: '첫째와 셋째를 견주었어요. 바로 옆의 모양과 견주어요.', _: '앞의 모양을 가리고 새로 생긴 쌓기나무만 세어 보세요.' },
        steps: [
            { q: '첫째 모양의 쌓기나무는 몇 개일까요?', a: n1, unit: '개', why: { _: '첫째 모양만 하나씩 세어요.' }, exp: `${n1}개예요.` },
            { q: '둘째 모양의 쌓기나무는 몇 개일까요?', a: n2, unit: '개', pic: stacksPic(list, { isNew: added(list) }), why: { _: '노란 것과 초록 것을 모두 세어요.' }, exp: `${n2}개예요. 초록색이 새로 생긴 것이에요.` },
        ],
        exp: `${n1}개, ${n2}개, ${n3}개로 ${by}개씩 늘어나요.`,
    };
};
const fourth = (r) => {
    const isStairs = r.int(1, 3) === 1;
    const { by, make } = isStairs ? { make: stairs } : r.pick(STACKS);
    const from = isStairs ? 1 : r.int(1, 2);
    const list = range(3, from).map(make);
    const [n1, n2, n3] = list.map((cells) => cells.length);
    const a = make(from + 3).length;
    const [d1, d2, d3] = [n2 - n1, n3 - n2, a - n3];
    return {
        q: '규칙에 따라 쌓았어요. 넷째 모양에는 쌓기나무가 몇 개 필요할까요?', pic: stacksPic(list), a, unit: '개',
        why: {
            [n3]: '셋째 모양의 개수예요. 한 번 더 늘어나야 해요.', ...(isStairs ? { [n3 + d2]: `${d1}개, ${d2}개가 늘었어요. 그다음에는 더 많이 늘어나요.` } : { [a + by]: '두 번 늘렸어요. 셋째 다음은 넷째예요.' }),
            [d3]: '늘어나는 개수예요. 셋째 모양의 개수에 더해요.', [n3 + 1]: '1개만 더했어요. 앞에서 몇 개씩 늘어났는지 보세요.', _: '첫째에서 둘째, 둘째에서 셋째로 몇 개가 늘었는지 보세요.',
        },
        steps: [
            { q: '첫째에서 둘째로 몇 개가 늘었을까요?', a: d1, unit: '개', pic: stacksPic(list, { isNew: added(list) }), why: { _: '둘째 모양의 초록 쌓기나무를 세어 보세요.' }, exp: `${n2} - ${n1} = ${d1}이에요.` },
            { q: '둘째에서 셋째로 몇 개가 늘었을까요?', a: d2, unit: '개', pic: stacksPic(list, { isNew: added(list) }), why: { _: '셋째 모양의 초록 쌓기나무를 세어 보세요.' }, exp: `${n3} - ${n2} = ${d2}이에요.` },
            { q: isStairs ? `${d1}개, ${d2}개가 늘었어요. 다음에는 몇 개가 늘까요?` : '계속 똑같이 늘어요. 다음에는 몇 개가 늘까요?', a: d3, unit: '개', why: { _: isStairs ? '늘어나는 수도 1씩 커져요.' : '앞에서 늘어난 수와 같아요.' }, exp: `${d3}개가 늘어요. 셋째의 ${n3}개에 더해요.` },
        ],
        exp: `${n3} + ${d3} = ${a}이라서 ${a}개예요.`,
    };
};
const stairList = [1, 2, 3].map(stairs);
const cornerList = [1, 2, 3].map(STACKS[0].make);
const lesson2 = {
    warm: [nextShape],
    explore: {
        say: '다음 모양을 하나씩 쌓아 보세요.', q: '셋째 모양에는 쌓기나무가 몇 개 있을까요?', tap: { label: '다음 모양 쌓기', n: 3, pic: (k) => (k ? stacksPic(cornerList.slice(0, k)) : pic(340, 102, [])) }, a: 7, unit: '개',
        why: { 15: '세 모양을 모두 세었어요. 셋째 모양만 세어요.', 5: '둘째 모양이에요. 맨 오른쪽 모양을 세어요.', _: '셋째 모양을 위로 한 줄, 옆으로 한 줄 나누어 세어 보세요.' }, exp: '3개, 5개, 7개로 늘어났어요.',
    },
    show: [
        { say: '모양마다 쌓기나무를 세어 봐요. 3개, 5개, 7개예요.', pic: stacksPic(cornerList), eq: '3, 5, 7' },
        { say: '새로 생긴 것은 초록색이에요. 위에 1개, 옆에 1개 늘었어요.', pic: stacksPic(cornerList, { isNew: added(cornerList) }), eq: '2개씩 늘어나요' },
        { say: '넷째 모양은 셋째보다 2개 더 많아요. 9개예요.', pic: stacksPic([...cornerList, STACKS[0].make(4)], { isNew: added([...cornerList, STACKS[0].make(4)]), cell: 15 }), eq: '7 + 2 = 9' },
        { say: '늘어나는 수가 커지는 규칙도 있어요. 2개, 3개 늘었어요.', pic: stacksPic(stairList, { isNew: added(stairList) }), eq: '1, 3, 6' },
        { say: '다음에는 4개가 늘어요. 넷째 모양은 10개예요.', pic: stacksPic([...stairList, stairs(4)], { isNew: added([...stairList, stairs(4)]), cell: 17 }), eq: '6 + 4 = 10' },
    ],
    make: [growBy, fourth],
    types: ['g2-growing:1'],
    remember: '앞 모양보다 몇 개가 늘었는지 세면 다음을 알 수 있어요.',
};

// --- 3. 덧셈표
const heads = (from, n = 5) => range(n, from);
const sumCell = (r) => {
    const [top, side] = [r.int(1, 6), r.int(1, 6)];
    const [row, col] = [r.int(0, 3), r.int(0, 3)];
    const [a, b] = [side + row, top + col];
    return {
        q: '덧셈표예요. ?에 알맞은 수는 무엇일까요?', pic: pieceTable('+', heads(side, 4), heads(top, 4), (i, j) => (i === row && j === col ? '?' : i === row || j === col ? '' : side + i + top + j)), a: a + b,
        why: { [a * b]: '곱했어요. 왼쪽 위의 +를 보세요. 더하는 표예요.', [a]: '왼쪽 수만 썼어요. 위의 수도 더해요.', [b]: '위의 수만 썼어요. 왼쪽 수도 더해요.', [a + b + 1]: '옆 칸을 보았어요. 줄을 똑바로 따라가 보세요.', [a + b - 1]: '옆 칸을 보았어요. 줄을 똑바로 따라가 보세요.', _: '?에서 왼쪽 끝의 수와 맨 위의 수를 찾아 더해요.' },
        steps: [
            { q: '?에서 왼쪽 끝으로 가면 어떤 수가 있을까요?', a, why: { [b]: '맨 위의 수예요. 왼쪽 끝을 보세요.', _: '손가락으로 왼쪽을 따라가 보세요.' }, exp: `왼쪽 끝은 ${a}이에요.` },
            { q: '?에서 맨 위로 가면 어떤 수가 있을까요?', a: b, why: { [a]: '왼쪽 끝의 수예요. 맨 위를 보세요.', _: '손가락으로 위를 따라가 보세요.' }, exp: `맨 위는 ${b}이에요. 두 수를 더해요.` },
        ],
        exp: `${a} + ${b} = ${a + b}이에요.`,
    };
};
const WAYS = [
    { way: '오른쪽으로 갈수록', isOn: (k) => (i) => i === k, step: 1, cells: (k) => range(5).map((n) => [k, n]) },
    { way: '아래로 내려갈수록', isOn: (k) => (i, j) => j === k, step: 1, cells: (k) => range(5).map((n) => [n, k]) },
    { way: '↘ 쪽으로 갈수록', isOn: () => (i, j) => i === j, step: 2, cells: () => range(5).map((n) => [n, n]) },
    { way: '↙ 쪽으로 갈수록', isOn: () => (i, j) => i + j === 4, step: 0, cells: () => range(5).map((n) => [n, 4 - n]) },
];
const changeWord = (step) => (step ? `${step}씩 커져요` : '모두 같아요');
const sumRule = (r) => {
    const [top, side] = [r.int(1, 5), r.int(1, 5)];
    const { way, isOn, step, cells } = r.pick(WAYS);
    const k = r.int(0, 4);
    const list = cells(k).map(([i, j]) => side + i + top + j);
    const right = changeWord(step);
    return {
        q: `색칠한 수는 ${way} 어떻게 될까요?`, pic: pieceTable('+', heads(side), heads(top), (i, j) => side + i + top + j, { isOn: isOn(k), cell: 34 }), choices: [0, 1, 2, 5].map(changeWord), a: right,
        why: { [changeWord(0)]: '수가 달라지고 있어요. 색칠한 수를 차례로 읽어 보세요.', [changeWord(5)]: '색칠한 칸의 개수예요. 이웃한 두 수의 차를 구해요.', _: '색칠한 수를 차례로 읽고, 이웃한 두 수를 견주어 보세요.' },
        steps: [
            { q: way.startsWith('오른') ? '색칠한 줄의 맨 왼쪽 수는 무엇일까요?' : '색칠한 칸에서 맨 위의 수는 무엇일까요?', a: list[0], why: { _: way.startsWith('오른') ? '색칠한 줄의 맨 왼쪽을 보세요.' : '색칠한 칸 중에서 가장 위에 있는 것을 보세요.' }, exp: `${list[0]}에서 시작해요.` },
            { q: '그다음 색칠한 수는 무엇일까요?', a: list[1], why: { _: '한 칸만 더 가서 읽어 보세요.' }, exp: step ? `${list[1]} - ${list[0]} = ${step}이에요. ${step}만큼 커졌어요.` : `${list[0]}과 ${list[1]}은 같아요.` },
        ],
        exp: `${list.join(', ')}이에요. ${right}.`,
    };
};
const lesson3 = {
    warm: [growBy],
    explore: {
        say: '왼쪽 수와 위의 수를 더해서 칸을 채워요.', q: '물음표에 들어갈 수는 무엇일까요?', pic: pieceTable('+', heads(1, 4), heads(1, 4), (i, j) => (i === 2 && j === 3 ? '?' : i + j + 2)), a: 7,
        why: { 12: '곱했어요. 왼쪽 위에 +가 있으니 더해요.', 3: '왼쪽 수만 보았어요. 위의 수도 더해요.', 4: '위의 수만 보았어요. 왼쪽 수도 더해요.', _: '왼쪽 끝의 3과 맨 위의 4를 더해 보세요.' }, exp: '3 + 4 = 7이에요.',
    },
    show: [
        { say: '덧셈표예요. 왼쪽 수와 위의 수가 만나는 칸에 합을 써요.', pic: pieceTable('+', heads(1), heads(1), (i, j) => i + j + 2, { isOn: (i, j) => i === 2 && j === 3, cell: 36 }), eq: '3 + 4 = 7' },
        { say: '오른쪽으로 한 칸 가면 위의 수가 1 커져서 합도 1 커져요.', pic: pieceTable('+', heads(1), heads(1), (i, j) => i + j + 2, { isOn: (i) => i === 2, cell: 36 }), eq: '4, 5, 6, 7, 8' },
        { say: '아래로 내려가도 1씩 커져요.', pic: pieceTable('+', heads(1), heads(1), (i, j) => i + j + 2, { isOn: (i, j) => j === 1, cell: 36 }), eq: '3, 4, 5, 6, 7' },
        { say: '↘ 쪽은 두 수가 모두 1씩 커져서 합은 2씩 커져요.', pic: pieceTable('+', heads(1), heads(1), (i, j) => i + j + 2, { isOn: (i, j) => i === j, cell: 36 }), eq: '2, 4, 6, 8, 10' },
        { say: '↙ 쪽은 하나가 커지고 하나가 작아져서 합이 같아요.', pic: pieceTable('+', heads(1), heads(1), (i, j) => i + j + 2, { isOn: (i, j) => i + j === 4, cell: 36 }), eq: '6, 6, 6, 6, 6' },
    ],
    make: [sumCell, sumRule],
    types: ['g2-sum-table:3'],
    remember: '덧셈표는 오른쪽과 아래로 1씩, ↘ 쪽으로 2씩 커져요.',
};

// --- 4. 곱셈표와 생활 속 규칙
const timesLine = (r) => {
    const [top, side] = [r.int(1, 5), r.int(2, 5)];
    const isRow = r.bool();
    const k = r.int(0, 4);
    const at = r.int(2, 4);
    const n = isRow ? side + k : top + k;
    const list = range(5).map((i) => n * ((isRow ? top : side) + i));
    const a = list[at];
    const isOn = (i, j) => (isRow ? i === k : j === k);
    return {
        q: '곱셈표에서 색칠한 줄의 규칙을 찾아요. ?에 알맞은 수는 무엇일까요?', pic: pieceTable('×', heads(side), heads(top), (i, j) => (!isOn(i, j) ? '' : (isRow ? j : i) === at ? '?' : (side + i) * (top + j)), { isOn, cell: 36 }), a,
        why: { [list[at - 1] + 1]: '1씩 커지지 않아요. 앞의 두 수가 얼마나 다른지 보세요.', [list[at - 1]]: '바로 앞의 수예요. 한 번 더 커져야 해요.', [n + (isRow ? top : side) + at]: '더했어요. 왼쪽 위의 ×를 보세요. 곱하는 표예요.', _: '색칠한 줄에서 이웃한 두 수의 차를 구해 보세요.' },
        steps: [
            { q: `${list[0]} 다음은 ${list[1]}이에요. 몇씩 커질까요?`, eq: `${list[1]} - ${list[0]} = □`, a: n, why: { _: `${list[0]}에서 ${list[1]}까지 이어서 세어 보세요.` }, exp: `${n}씩 커져요. ${n}단이에요.` },
            { q: `${list[at - 1]}보다 ${n}만큼 더 큰 수는 무엇일까요?`, eq: `${list[at - 1]} + ${n} = □`, a, why: { _: '십의 자리와 일의 자리를 나누어 더해 보세요.' }, exp: `${a}이에요.` },
        ],
        exp: `${n}씩 커지는 줄이라서 ${list[at - 1]} 다음은 ${a}이에요.`,
    };
};
const dayWay = (r) => {
    const first = r.int(0, 6);
    const [way, step] = r.pick([['아래로 내려갈수록', 7], ['오른쪽으로 갈수록', 1], ['↘ 쪽으로 갈수록', 8], ['↙ 쪽으로 갈수록', 6]]);
    const start = r.until(() => r.int(1, 12), (d) => { const c = (first + d - 1) % 7; return step === 1 ? c <= 3 : step === 8 ? c <= 4 : step === 6 ? c >= 2 : true; });
    const days = range(step === 1 ? 4 : 3).map((i) => start + i * step);
    const right = `${step}씩 커져요`;
    return {
        q: `달력에서 색칠한 수는 ${way} 어떻게 될까요?`, pic: calendar(first, 30, (d) => days.includes(d)), choices: [1, 6, 7, 8].map((n) => `${n}씩 커져요`), a: right,
        why: (answer) => { const n = parseInt(answer, 10); return `${days[0]}에 ${n}을 더하면 ${days[0] + n}이에요. 다음 색칠한 수가 맞는지 확인해 보세요.`; },
        steps: [
            { q: '색칠한 수 가운데 가장 작은 수는 무엇일까요?', a: days[0], why: { _: '색칠한 칸 중에서 맨 위, 맨 왼쪽부터 보세요.' }, exp: `${days[0]}이에요.` },
            { q: '그다음 색칠한 수는 무엇일까요?', a: days[1], why: { _: '색칠한 칸만 보세요. 바로 이어지는 칸이에요.' }, exp: `${days[1]} - ${days[0]} = ${step}이에요.` },
        ],
        exp: `${days.join(', ')}이라서 ${right}.`,
    };
};
const seats = (each, isShown) => pic(each * 42 + 12, 150, [
    text(each * 21 + 6, 12, '무대', { size: 14 }), range(4).map((i) => range(each).map((c) => [rect(8 + c * 42, 24 + i * 31, 36, 27, isShown(i, c) === '?' ? 'mark' : 'white'), text(26 + c * 42, 38 + i * 31, isShown(i, c) === '?' ? '?' : isShown(i, c) ? i * each + c + 1 : '', { size: 14, bold: isShown(i, c) === '?' })])),
]);
const seat = (r) => {
    const each = r.int(5, 7);
    const [row, col] = [r.int(2, 3), r.int(0, each - 1)];
    const a = row * each + col + 1;
    const above = a - each;
    return {
        q: '공연장 의자 번호의 규칙을 찾아요. ?는 몇 번일까요?', pic: seats(each, (i, c) => (i === row && c === col ? '?' : i === 0 || (i === 1 && c === 0) || (i === row - 1 && c === col))), a, unit: '번',
        why: { [above + 1]: '아래로 내려갈 때는 1씩이 아니에요. 한 줄의 의자 수만큼 커져요.', [above]: '바로 앞줄 의자의 번호예요. 한 줄 뒤로 가야 해요.', [a - 1]: '1만큼 모자라요. 바로 앞줄 번호에 한 줄의 의자 수를 더해요.', [a + 1]: '1만큼 많아요. 바로 앞줄 번호에 한 줄의 의자 수를 더해요.', _: '앞줄 1번과 그 뒤의 의자 번호를 견주어 보세요.' },
        steps: [
            { q: '1번 바로 뒤의 의자는 몇 번일까요?', a: each + 1, unit: '번', why: { 2: '바로 옆의 의자예요. 아래로 한 칸 내려가요.', _: '1 바로 아래에 적힌 수를 읽어요.' }, exp: `${each + 1}번이에요. 1번보다 ${each}만큼 커요.` },
            { q: '한 줄 뒤로 가면 번호가 몇씩 커질까요?', a: each, why: { _: '한 줄에 의자가 몇 개 있는지 세어 보세요.' }, exp: `한 줄에 ${each}개씩이라서 ${each}씩 커져요.` },
            { q: `?의 바로 앞 의자는 ${above}번이에요. ${each}을 더하면 몇 번일까요?`, eq: `${above} + ${each} = □`, a, unit: '번', why: { _: `${above}부터 ${each}만큼 이어서 세어요.` }, exp: `${a}번이에요.` },
        ],
        exp: `뒤로 갈 때마다 ${each}씩 커져요. ${above} + ${each} = ${a}이에요.`,
    };
};
const lesson4 = {
    warm: [sumCell],
    explore: {
        say: '곱셈표에서 색칠한 줄을 옆으로 읽어 보세요.', q: '색칠한 수는 몇씩 커질까요?', pic: timesPic((i) => i === 4), a: 4,
        why: { 1: '위의 수는 1씩 커지지만 색칠한 수는 더 많이 커져요.', 36: '줄의 마지막 수예요. 이웃한 두 수를 견주어요.', _: '4 다음은 8이에요. 얼마나 커졌나요?' }, exp: '4, 8, 12, 16. 4단이라서 4씩 커져요.',
    },
    show: [
        { say: '곱셈표는 줄마다 커지는 수가 달라요. 3단은 3씩 커져요.', pic: timesPic((i) => i === 3), eq: '3, 6, 9, 12' },
        { say: '아래로 읽어도 똑같아요. 5단은 5씩 커져요.', pic: timesPic((i, j) => j === 5), eq: '5, 10, 15, 20' },
        { say: '색칠한 칸을 따라 접으면 만나는 두 수가 같아요.', pic: timesPic((i, j) => i === j), eq: '2 × 7 = 7 × 2' },
        { say: '달력에도 규칙이 있어요. 아래로 내려가면 7씩 커져요.', pic: calendar(1, 30, (d) => [4, 11, 18, 25].includes(d)), eq: '4, 11, 18, 25' },
        { say: '의자 번호는 뒤로 갈 때 한 줄의 의자 수만큼 커져요.', pic: seats(6, (i, c) => i < 2 || c === 0), eq: '1, 7, 13, 19 → 6씩' },
    ],
    make: [timesLine, dayWay, seat],
    remember: '이웃한 두 수의 차를 구하면 규칙이 보여요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
