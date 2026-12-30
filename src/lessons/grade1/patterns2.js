import { boxes, LABELS, line, numberTable, part, pic, range, rect, text } from '../kit.js';
import { rowOf } from './pics2.js';

const SETS = [['🍎', '🍌', '🍇'], ['🐶', '🐱', '🐰'], ['⭐', '🌙', '🌈'], ['🚗', '🚌', '🚲'], ['🌷', '🌻', '🍀'], ['⚽', '🏀', '🎈']];
const read = (unit) => unit.join(' ');
const build = (shape, icons) => [...shape].map((letter) => icons['ABC'.indexOf(letter)]);
const repeat = (unit, n) => range(n).map((i) => unit[i % unit.length]);

// --- 1. 되풀이되는 규칙
const guess = (r, shapes, isLast) => {
    const icons = r.shuffle(r.pick(SETS));
    const shape = r.pick(shapes);
    const unit = build(shape, icons);
    const len = unit.length;
    const total = isLast ? len * 2 + r.int(1, len) + (len === 2 ? 2 : 0) : len === 2 ? 8 : 9;
    const list = repeat(unit, Math.min(9, total));
    const gap = isLast ? list.length - 1 : r.int(len, list.length - 2);
    const answer = list[gap];
    const choices = r.shuffle(icons);
    return {
        q: '? 자리에 올 것은 무엇일까요?', pic: rowOf(list, { gap }), choices, a: answer,
        why: Object.fromEntries(choices.map((icon) => [icon, !unit.includes(icon) ? '이 줄에 한 번도 나오지 않았어요. 줄에 있는 것을 살펴보세요.'
            : icon === list[gap - 1] ? '바로 앞의 것을 따라 했어요. 처음부터 소리 내어 읽어 보세요.' : '되풀이되는 묶음을 찾아 처음부터 다시 읽어 보세요.'])),
        steps: [
            { q: '몇 개씩 되풀이될까요?', pic: rowOf(list, { gap }), a: len, unit: '개', why: { [len * 2]: '더 작은 묶음이 있어요. 가장 작은 묶음을 찾아요.', [list.length]: '모두의 수예요. 똑같이 되풀이되는 묶음만 세어요.', _: '맨 앞과 똑같은 모습이 다시 시작되는 곳을 찾아요.' }, exp: `${read(unit)} 이렇게 ${len}개씩 되풀이돼요.` },
            { q: '묶음마다 칠했어요. ?는 무엇일까요?', pic: rowOf(list, { gap, groups: len }), choices, a: answer, why: { _: '첫째 묶음의 같은 자리를 보세요.' }, exp: `묶음은 ${read(unit)} 차례예요. ? 자리는 ${answer} 자리예요.` },
        ],
        exp: `${read(unit)} 묶음이 되풀이돼요.`,
    };
};
const nextOne = (r) => guess(r, ['AB', 'AB', 'ABC', 'ABB'], true);
const middleOne = (r) => guess(r, ['ABC', 'AAB', 'ABB'], false);
const ABB = ['🍎', '🍌', '🍌'];
const lesson1 = {
    warm: [{ q: '? 자리에 알맞은 수는 무엇일까요?', pic: pic(330, 54, boxes(9, 6, [5, 6, 7, '?', 9], { w: 54, gap: 10, size: 19 })), a: 8, why: { 7: '바로 앞의 수예요. 그다음 수를 찾아요.', _: '5부터 차례대로 세어 보세요.' }, exp: '7 다음은 8이에요.' }],
    explore: {
        say: '과일을 차례대로 놓아 보세요.', q: '다음에는 무엇을 놓을까요?', tap: { label: '하나 놓기', n: 6, pic: (k) => rowOf(repeat(['🍎', '🍌'], k)) }, choices: ['🍎', '🍌', '🍇'], a: '🍎',
        why: { '🍌': '바로 앞이 바나나예요. 바나나 다음에는 언제나 무엇이 왔나요?', '🍇': '포도는 한 번도 나오지 않았어요.' }, exp: '사과, 바나나가 되풀이되니까 사과가 와요.',
    },
    show: [
        { say: '사과, 바나나, 사과, 바나나. 똑같이 되풀이돼요.', pic: rowOf(repeat(['🍎', '🍌'], 8)) },
        { say: '되풀이되는 묶음을 찾아요. 두 개씩 묶여요.', pic: rowOf(repeat(['🍎', '🍌'], 8), { groups: 2 }), eq: '🍎 🍌' },
        { say: '이 줄은 어떤 묶음이 되풀이될까요?', pic: rowOf(repeat(ABB, 9)) },
        { say: '사과, 바나나, 바나나. 세 개씩 되풀이돼요.', pic: rowOf(repeat(ABB, 9), { groups: 3 }), eq: '🍎 🍌 🍌' },
        { say: '? 자리는 새 묶음의 첫째라서 사과예요.', pic: rowOf([...repeat(ABB, 6), '🍎'], { groups: 3, gap: 6 }), eq: '? → 🍎' },
    ],
    make: [nextOne, middleOne],
    types: ['g1-next-shape:1', 'g1-next-shape:2'],
    remember: '되풀이되는 묶음을 찾으면 다음에 올 것을 알아요.',
};

// --- 2. 규칙 만들기
const RULES = [[1, 0], [0, 1], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 1, 1], [1, 0, 1]];
const ruleWords = (rule) => rule.map((on) => (on ? '색칠' : '빈칸')).join(', ');
// Nine or eight cells; the first `known` are done, from there on up to `to` the child paints
const strip = (rule, count, known, to = count, groups = 0) => {
    const cell = 36;
    const left = (330 - count * cell) / 2;
    return pic(330, 54, [
        range(count).map((i) => {
            const isOn = rule[i % rule.length] === 1 && i < known;
            const one = rect(left + i * cell, 6, cell, 36, isOn ? 'b' : 'white', i < known ? 'line' : i < to ? 'bold' : 'dash');
            return i >= known && i < to ? part(i, one, `${i + 1}번째 칸`) : one;
        }),
        ...(groups ? range(count / groups).map((g) => rect(left + g * groups * cell + 2, 45, groups * cell - 4, 5, 'dark', 'thin')) : []),
    ]);
};
const cellsWhy = (rule, from) => (said) => {
    const chosen = said.split(',').map(Number);
    const count = 9;
    const bad = range(count - from, from).find((i) => chosen.includes(i) !== (rule[i % rule.length] === 1));
    return bad === undefined ? '처음부터 소리 내어 읽으며 다시 칠해 보세요.' : `왼쪽에서 ${bad + 1}번째 칸을 다시 보세요. 묶음의 ${(bad % rule.length) + 1}번째 자리예요.`;
};
const onCells = (rule, from, to) => range(to - from, from).filter((i) => rule[i % rule.length] === 1);
const paint = (r) => {
    const rule = r.pick(RULES);
    const len = rule.length;
    const count = len === 2 ? 8 : 9;
    return {
        q: `${withEnd(rule)} 되풀이되게 칠하세요.`, input: 'parts', places: 'exact', pic: strip(rule, count, len), a: onCells(rule, len, count),
        why: (said) => (len === 2 ? cellsWhy(rule, len)(`${said}${rule[0] ? ',8' : ''}`) : cellsWhy(rule, len)(said)),
        steps: [
            { q: '되풀이되는 묶음은 몇 칸일까요?', pic: strip(rule, len, len), a: len, unit: '칸', why: { _: '그림의 칸을 하나씩 세어 보세요.' }, exp: `${ruleWords(rule)}, ${len}칸이에요.` },
            { q: '둘째 묶음만 칠해 보세요. 첫째 묶음과 똑같아요.', input: 'parts', places: 'exact', pic: strip(rule, len * 2, len, len * 2, len), a: onCells(rule, len, len * 2), why: { _: '첫째 묶음을 보고 같은 자리를 칠해요.' }, exp: '둘째 묶음도 첫째 묶음과 똑같아요.' },
            { q: '셋째 묶음도 칠해 보세요.', input: 'parts', places: 'exact', pic: strip(rule, len * 3, len * 2, len * 3, len), a: onCells(rule, len * 2, len * 3), why: { _: '앞의 묶음을 보고 같은 자리를 칠해요.' }, exp: '이렇게 끝까지 되풀이해요.' },
        ],
        exp: `${withEnd(rule)} 되풀이돼요.`,
    };
};
const withEnd = (rule) => `${ruleWords(rule)}이`;
const threeRows = (lists, groups) => pic(330, lists.length * 42 + 4, lists.flatMap((list, i) => [
    text(14, 24 + i * 42, LABELS[i], { size: 15, bold: true }),
    ...(groups ? range(Math.ceil(list.length / groups)) : []).map((g) => rect(32 + g * groups * 32 + 1, 5 + i * 42, groups * 32 - 3, 36, 'soft', 'thin')),
    ...list.map((icon, k) => text(48 + k * 32, 24 + i * 42, icon, { size: 22 })),
]));
const whichRow = (r) => {
    const icons = r.shuffle(r.pick(SETS));
    const [shape, others] = r.pick([['ABB', ['AAB', 'ABA']], ['AAB', ['ABB', 'BAA']], ['ABC', ['ACB', 'ABB']]]);
    const unit = build(shape, icons);
    const right = repeat(unit, 9);
    // One of the others keeps the rule at first and breaks it later
    const broken = [...right];
    const at = r.pick([3, 6]);
    [broken[at], broken[at + 2]] = [broken[at + 2], broken[at]];
    const lists = r.shuffle([right, broken, repeat(build(r.pick(others), icons), 9)]);
    const label = LABELS[lists.indexOf(right)];
    const badAt = lists.map((list) => list.findIndex((icon, i) => icon !== right[i]));
    return {
        q: `${read(unit)} 규칙으로 놓은 줄은 무엇일까요?`, pic: threeRows(lists, 0), choices: LABELS.slice(0, 3), a: label,
        why: Object.fromEntries(lists.map((_, i) => [LABELS[i], `왼쪽에서 ${badAt[i] + 1}번째를 보세요. 규칙과 달라요.`])),
        steps: [
            { q: '되풀이될 묶음은 몇 개일까요?', eq: read(unit), a: 3, unit: '개', why: { _: '묶음에 있는 그림을 하나씩 세어 보세요.' }, exp: '3개씩 끊어서 살펴봐요.' },
            { q: '세 묶음이 모두 위와 똑같은 줄은 무엇일까요?', eq: read(unit), pic: threeRows(lists, 3), choices: LABELS.slice(0, 3), a: label, why: { _: `색칠한 묶음마다 ${read(unit)}인지 살펴보세요.` }, exp: `${label}는 세 묶음이 모두 위와 똑같아요.` },
        ],
        exp: `${label}는 ${read(unit)} 묶음이 끝까지 되풀이돼요.`,
    };
};
const lesson2 = {
    warm: [nextOne],
    explore: {
        say: '색칠, 빈칸, 빈칸이 되풀이되게 해요.', q: '굵은 칸을 규칙에 맞게 칠해 보세요.', input: 'parts', places: 'exact', pic: strip([1, 0, 0], 9, 3), a: [3, 6],
        why: cellsWhy([1, 0, 0], 3), exp: '세 칸마다 첫째 칸을 칠했어요.',
    },
    show: [
        { say: '먼저 되풀이할 묶음을 정해요.', pic: strip([1, 1, 0], 3, 3), eq: '색칠, 색칠, 빈칸' },
        { say: '똑같은 묶음을 옆에 이어 놓아요.', pic: strip([1, 1, 0], 6, 6, 6, 3) },
        { say: '한 번 더 이어 놓아요. 규칙이 만들어졌어요.', pic: strip([1, 1, 0], 9, 9, 9, 3) },
        { say: '그림으로도 할 수 있어요. 묶음이 모두 똑같아요.', pic: rowOf(repeat(['🐶', '🐱', '🐱'], 9), { groups: 3 }), eq: '🐶 🐱 🐱' },
        { say: '이 줄은 둘째 묶음이 달라요. 규칙이 깨졌어요.', pic: rowOf(['🐶', '🐱', '🐱', '🐱', '🐱', '🐶', '🐶', '🐱', '🐱'], { groups: 3 }) },
        { say: '나만의 묶음도 정해 보세요. 종이에 세 번 이어 그려요.', pic: strip([1, 0, 1], 9, 9, 9, 3), eq: '내가 정한 규칙' },
    ],
    make: [paint, whichRow],
    types: ['g1-paint-rule:2', 'g1-paint-rule:3'],
    remember: '똑같은 묶음을 이어 놓으면 규칙이 돼요.',
};

// --- 3. 수의 규칙
const numbersPic = (list, gap = -1) => pic(330, 54, boxes(9, 6, list.map((n, i) => (i === gap ? '?' : n)), { w: 54, gap: 10, size: 19 }));
const jump = (r, isUp) => {
    const step = r.pick(isUp ? [2, 2, 5, 10] : [1, 2, 5, 10]);
    const start = step === 10 ? r.int(1, 5) * 10 + (r.bool() ? 0 : r.int(1, 9)) : step === 5 ? r.int(1, 14) * 5 : r.int(1, 30) + (step === 2 ? 0 : 5);
    const up = range(5).map((i) => start + i * step);
    const list = isUp ? up : [...up].reverse();
    const gap = isUp ? 4 : r.int(2, 4);
    const [answer, prev] = [list[gap], list[gap - 1]];
    const word = isUp ? '커져요' : '작아져요';
    return {
        q: '? 자리에 알맞은 수는 무엇일까요?', pic: numbersPic(list, gap), a: answer,
        why: {
            [prev + 1]: isUp ? '1만큼만 커졌어요. 앞의 수들은 얼마씩 커지나요?' : '커졌어요. 앞의 수들은 점점 작아져요.',
            [prev - 1]: isUp ? '작아졌어요. 앞의 수들은 점점 커져요.' : '1만큼만 작아졌어요. 앞의 수들은 얼마씩 작아지나요?',
            [prev]: '바로 앞의 수와 같아요. 얼마씩 바뀌는지 보세요.',
            [isUp ? prev - step : prev + step]: `방향이 반대예요. 앞의 수들은 점점 ${word}.`,
            _: '옆의 수로 갈 때 얼마씩 바뀌는지 세어 보세요.',
        },
        steps: [
            { q: `${list[0]}에서 ${list[1]}으로 가면 얼마나 ${isUp ? '커질까요' : '작아질까요'}?`, a: step, why: { [list[1]]: '둘째 수예요. 얼마만큼 바뀌었는지 찾아요.', _: isUp ? `${list[0]} 다음부터 ${list[1]}까지 몇 번 세는지 보세요.` : `${list[1]} 다음부터 ${list[0]}까지 몇 번 세는지 보세요.` }, exp: `${step}씩 ${word}.` },
            { q: `${prev}에서 ${step}만큼 더 ${isUp ? '커지면' : '작아지면'} 얼마일까요?`, a: answer, why: { _: `${prev}에서 ${step}번 ${isUp ? '앞으로' : '거꾸로'} 세어 보세요.` }, exp: `${prev}보다 ${step}만큼 더 ${isUp ? '큰' : '작은'} 수는 ${answer}이에요.` },
        ],
        exp: `${step}씩 ${word}. ${prev} 다음은 ${answer}이에요.`,
    };
};
const jumpUp = (r) => jump(r, true);
const jumpDown = (r) => jump(r, false);
const stones = (k) => pic(330, 74, [
    ...range(11).flatMap((n) => [rect(3 + n * 29.5, 40, 27, 28, n % 2 === 0 && n / 2 <= k ? 'a' : 'white'), text(16.5 + n * 29.5, 55, n, { size: 15 })]),
    text(16.5 + k * 2 * 29.5, 20, '🐸', { size: 26 }),
]);
const lesson3 = {
    warm: [nextOne],
    explore: {
        say: '개구리가 두 칸씩 뛰어요.', q: '개구리는 다음에 어느 수로 갈까요?', tap: { label: '뛰기', n: 4, pic: stones }, a: 10,
        why: { 9: '한 칸만 뛰었어요. 개구리는 두 칸씩 뛰어요.', 8: '지금 있는 곳이에요. 두 칸을 더 가 보세요.', _: '8에서 두 칸을 더 세어 보세요.' }, exp: '0, 2, 4, 6, 8, 10. 2씩 커져요.',
    },
    show: [
        { say: '2, 4, 6, 8, 10. 2씩 커지는 규칙이에요.', pic: numbersPic([2, 4, 6, 8, 10]), eq: '2씩 커져요' },
        { say: '5씩 커지는 규칙도 있어요.', pic: numbersPic([5, 10, 15, 20, 25]), eq: '5씩 커져요' },
        { say: '13, 23, 33. 앞자리 수가 1씩 커져요.', pic: numbersPic([13, 23, 33, 43, 53]), eq: '10씩 커져요' },
        { say: '작아지는 규칙도 있어요. 2씩 작아져요.', pic: numbersPic([20, 18, 16, 14, 12]), eq: '2씩 작아져요' },
        { say: '얼마씩 바뀌는지 찾고, 앞의 수에 이어서 세요.', pic: numbersPic([20, 25, 30, 35, 40], 4), eq: '35 → 40' },
    ],
    make: [jumpUp, jumpDown],
    types: ['g1-number-rule:2', 'g1-number-rule:3'],
    remember: '옆의 수로 갈 때 얼마씩 바뀌는지 먼저 찾아요.',
};

// --- 4. 수 배열표의 규칙
// A part of the table of 1 to 100, ten numbers in a row
const chart = (from, rows, isOn) => pic(330, rows * 31 + 8, numberTable(10, 4, 31, rows, 10, (row, col) => from + row * 10 + col, { fill: (row, col) => (isOn(from + row * 10 + col) ? 'a' : 'white'), size: 14 }));
// Only the top row and the left column of the piece are filled in
const piece = (top, left, row, col, isShown = () => false) => pic(330, 142, numberTable(65, 4, 44, 3, 5, (y, c) => {
    if (y === row && c === col) return '?';
    return y === 0 || c === 0 || isShown(y, c) ? (top + y) * 10 + left + c : '';
}, { size: 17 }), { px: 380 });
const findPlace = (r) => {
    const [top, left, row, col] = [r.int(0, 7), r.int(1, 6), r.int(1, 2), r.int(1, 3)];
    const [first, answer] = [(top + row) * 10 + left, (top + row) * 10 + left + col];
    return {
        q: '수 배열표의 한 부분이에요. ?는 얼마일까요?', pic: piece(top, left, row, col), a: answer,
        why: {
            [answer - 10]: '한 줄 위의 수예요. 아래로 한 칸 가면 10이 커져요.', [answer + 10]: '한 줄 아래의 수예요. 같은 줄의 맨 왼쪽 수를 보세요.',
            [answer - 1]: '한 칸 왼쪽의 수예요. 칸을 다시 세어 보세요.', [answer + 1]: '한 칸 오른쪽의 수예요. 칸을 다시 세어 보세요.',
            [first]: '같은 줄의 맨 왼쪽 수예요. 오른쪽으로 더 가 보세요.',
            _: '같은 줄의 맨 왼쪽 수부터 오른쪽으로 세어 보세요.',
        },
        steps: [
            { q: '?와 같은 줄에서 맨 왼쪽 수는 무엇일까요?', a: first, why: { _: '?에서 왼쪽으로 끝까지 가 보세요.' }, exp: `맨 왼쪽 수는 ${first}이에요.` },
            { q: '거기서 ?까지 오른쪽으로 몇 칸 갈까요?', a: col, unit: '칸', why: { [col + 1]: '맨 왼쪽 칸은 세지 않아요. 옮겨 간 칸만 세어요.', _: '한 칸씩 짚으며 세어 보세요.' }, exp: `${col}칸 가면 ${col}만큼 커져요.` },
            { q: `${first}보다 ${col}만큼 더 큰 수는 얼마일까요?`, eq: `${first} + ${col} = □`, pic: piece(top, left, row, col, (a, b) => a === row && b < col), a: answer, why: { _: `${first} 다음부터 ${col}번 세어 보세요.` }, exp: `${first} + ${col} = ${answer}이에요.` },
        ],
        exp: `${first}에서 오른쪽으로 ${col}칸 가면 ${answer}이에요.`,
    };
};
const RULE_NAMES = { 1: '1씩 커져요', 2: '2씩 커져요', 5: '5씩 커져요', 10: '10씩 커져요' };
const nameRule = (r) => {
    const step = r.pick([1, 2, 10, 10, 5]);
    const from = r.int(0, 5) * 10 + 1;
    const start = from + (step === 10 ? r.int(0, 9) : step === 1 ? r.int(0, 5) + r.int(0, 3) * 10 : r.int(0, 3));
    const count = step === 10 ? 4 : step === 1 ? 5 : step === 2 ? 5 : 6;
    const on = range(count).map((i) => start + i * step);
    const others = r.shuffle([1, 2, 5, 10].filter((v) => v !== step)).slice(0, 2);
    const steps = r.shuffle([step, ...others]);
    return {
        q: '색칠한 수에는 어떤 규칙이 있을까요?', pic: chart(from, 4, (v) => on.includes(v)), choices: steps.map((v) => RULE_NAMES[v]), a: RULE_NAMES[step],
        why: Object.fromEntries(steps.map((v) => [RULE_NAMES[v], `${on[0]}보다 ${v}만큼 더 큰 수는 ${on[0] + v}이에요. 다음에 색칠한 수와 견주어 보세요.`])),
        steps: [
            { q: '색칠한 수 중에서 첫째 수는 무엇일까요?', a: on[0], why: { _: '윗줄의 왼쪽부터 살펴보세요.' }, exp: `첫째 수는 ${on[0]}이에요.` },
            { q: '그다음에 색칠한 수는 무엇일까요?', a: on[1], why: { _: '오른쪽을 먼저 보고, 없으면 아랫줄을 보세요.' }, exp: `그다음은 ${on[1]}이에요.` },
            { q: `${on[0]}에서 ${on[1]}으로 가면 얼마나 커질까요?`, a: step, why: { _: step === 10 ? '바로 아래 칸이에요. 앞의 수가 1 커졌어요.' : `${on[0]} 다음부터 ${on[1]}까지 몇 번 세는지 보세요.` }, exp: `${step}씩 커져요.` },
        ],
        exp: `${on.slice(0, 4).join(', ')}. ${step}씩 커져요.`,
    };
};
const lesson4 = {
    warm: [jumpUp],
    explore: {
        say: '표에 수가 차례대로 있어요. 하나씩 칠해 보세요.', q: '다음에 칠할 수는 무엇일까요?', tap: { label: '다음 수 칠하기', n: 3, pic: (k) => chart(1, 5, (v) => v % 10 === 3 && v <= k * 10) }, a: 33,
        why: { 24: '오른쪽이 아니라 바로 아래로 내려가요.', 23: '이미 칠한 수예요. 바로 아래의 수를 보세요.', 43: '한 줄을 건너뛰었어요.', _: '3, 13, 23. 바로 아래의 수를 읽어 보세요.' }, exp: '3, 13, 23, 33. 10씩 커져요.',
    },
    show: [
        { say: '오른쪽으로 한 칸 가면 1이 커져요.', pic: chart(1, 5, (v) => v >= 21 && v <= 25), eq: '21, 22, 23, 24, 25' },
        { say: '아래로 한 칸 가면 10이 커져요.', pic: chart(1, 5, (v) => v % 10 === 4), eq: '4, 14, 24, 34, 44' },
        { say: '한 칸씩 건너 칠하면 2씩 커져요.', pic: chart(1, 5, (v) => v <= 10 && v % 2 === 0), eq: '2, 4, 6, 8, 10' },
        { say: '빈칸은 같은 줄의 왼쪽 수부터 세면 돼요.', pic: piece(4, 2, 1, 2), eq: '52 → 53 → 54' },
    ],
    make: [findPlace, nameRule],
    types: ['g1-chart-100:3', 'g1-number-rule:4'],
    remember: '오른쪽으로 가면 1씩, 아래로 가면 10씩 커져요.',
};

// --- 5. 규칙을 다르게 나타내기
// The same rule written with numbers, shapes or sounds under the pictures
const NUMBERS = ['1', '2', '3'];
const SHAPES = ['○', '△'];
const twoRows = (icons, marks, gap = -1) => pic(330, 88, [
    ...icons.map((icon, i) => text(12 + (i + 0.5) * 34, 22, icon, { size: 24 })),
    ...marks.flatMap((mark, i) => {
        const x = 12 + (i + 0.5) * 34;
        return [rect(x - 15, 46, 30, 34, i === gap ? 'a' : 'white'), text(x, 64, i === gap ? '?' : mark, { size: 19, bold: true })];
    }),
]);
const pickRule = (r, shapes) => {
    const icons = r.shuffle(r.pick(SETS));
    const shape = r.pick(shapes);
    const isNumber = shape.includes('C') || r.bool();
    const marks = isNumber ? NUMBERS : SHAPES;
    const kinds = icons.slice(0, new Set(shape).size);
    return { shape, isNumber, marks: marks.slice(0, kinds.length), kinds, unit: build(shape, icons), key: kinds.map((icon, i) => `${icon} → ${marks[i]}`).join('   ') };
};
const swapOne = (r) => {
    const { shape, isNumber, marks, kinds, unit, key } = pickRule(r, ['AB', 'AAB', 'ABB', 'ABC']);
    const list = repeat(unit, unit.length === 2 ? 8 : 9);
    const gap = r.int(unit.length, list.length - 1);
    const answer = build(shape, marks)[gap % unit.length];
    const figure = twoRows(list, repeat(build(shape, marks), list.length), gap);
    return {
        q: `그림을 ${isNumber ? '수로' : '모양으로'} 바꾸었어요. ?는 무엇일까요?`, eq: key, pic: figure, choices: r.shuffle(marks), a: answer,
        why: Object.fromEntries(marks.map((mark, i) => [mark, `그것은 ${kinds[i]} 아래에 써요. ? 바로 위의 그림을 보세요.`])),
        steps: [
            { q: '? 바로 위의 그림은 무엇일까요?', pic: figure, choices: r.shuffle(kinds), a: list[gap], why: { _: '?에서 위로 한 칸 올라가 보세요.' }, exp: `? 위에는 ${list[gap]} 그림이 있어요.` },
            { q: '그 그림은 무엇으로 바꿀까요?', eq: key, choices: marks, a: answer, why: { _: '화살표를 따라가 보세요.' }, exp: `${list[gap]} → ${answer}` },
        ],
        exp: `${list[gap]} 자리라서 ${answer}${isNumber ? '이에요' : '예요'}.`,
    };
};
const sameRule = (r) => {
    const { shape, isNumber, marks, unit, key } = pickRule(r, ['AAB', 'ABB', 'ABA', 'ABC']);
    const others = r.shuffle(['AAB', 'ABB', 'ABA'].filter((one) => one !== shape)).slice(0, 2);
    const units = r.shuffle([shape, ...others]).map((one) => build(one, marks));
    const right = build(shape, marks);
    const label = LABELS[units.findIndex((one) => read(one) === read(right))];
    const icons = repeat(unit, 9);
    const word = isNumber ? '수로' : '모양으로';
    const figure = (groups) => {
        const rows = threeRows(units.map((one) => repeat(one, 9)), groups);
        return pic(330, rows.h + 48, [
            ...icons.map((icon, k) => text(48 + k * 32, 22, icon, { size: 22 })),
            line(32, 44, 320, 44, 'thin'),
            ...rows.items.map((item) => ({ ...item, y: item.y + 48 })),
        ]);
    };
    return {
        q: `맨 위의 규칙을 ${word} 나타낸 줄은 무엇일까요?`, eq: key, pic: figure(0), choices: LABELS.slice(0, 3), a: label,
        why: Object.fromEntries(units.map((one, i) => [LABELS[i], `왼쪽에서 ${one.findIndex((mark, k) => mark !== right[k]) + 1}번째를 보세요. 맨 위의 그림과 달라요.`])),
        steps: [
            { q: '그림은 몇 개씩 되풀이될까요?', pic: rowOf(icons), a: 3, unit: '개', why: { 9: '모두의 수예요. 똑같이 되풀이되는 묶음만 세어요.', _: '맨 앞과 똑같은 모습이 다시 시작되는 곳을 찾아요.' }, exp: `${read(unit)} 이렇게 3개씩 되풀이돼요.` },
            { q: `이 묶음을 ${word} 바꾸면 무엇일까요?`, eq: `${read(unit)}\n${key}`, choices: units.map(read), a: read(right), why: { _: '왼쪽 그림부터 하나씩 바꾸어 보세요.' }, exp: `${read(unit)} → ${read(right)}` },
            { q: '그 묶음이 되풀이되는 줄은 무엇일까요?', eq: read(right), pic: figure(3), choices: LABELS.slice(0, 3), a: label, why: { _: '색칠한 첫째 묶음을 견주어 보세요.' }, exp: `${label} 줄이에요.` },
        ],
        exp: `${read(unit)} 묶음을 바꾸면 ${read(right)}, ${label} 줄이에요.`,
    };
};
const FRUITS = repeat(ABB, 9);
const lesson5 = {
    warm: [nextOne],
    explore: {
        say: '사과는 1, 바나나는 2로 바꾸어 써요.', q: '? 자리에 알맞은 수는 무엇일까요?', tap: { label: '수로 하나 바꾸기', n: 5, pic: (k) => twoRows(FRUITS.slice(0, 6), [1, 2, 2, 1, 2, 2].map((n, i) => (i < k ? n : '')), k === 5 ? 5 : -1) }, a: 2,
        why: { 1: '1은 사과예요. ? 위에는 바나나가 있어요.', 3: '수를 차례대로 세는 것이 아니에요. ? 위의 그림을 보세요.', _: '? 바로 위의 그림을 보세요. 바나나는 몇으로 썼나요?' }, exp: '? 위에 바나나가 있어서 2예요.',
    },
    show: [
        { say: '사과, 바나나, 바나나가 되풀이돼요.', pic: rowOf(FRUITS, { groups: 3 }), eq: '🍎 🍌 🍌' },
        { say: '사과는 ○, 바나나는 △로 바꾸어 그려요.', pic: twoRows(FRUITS, repeat(['○', '△', '△'], 9)), eq: '○ △ △' },
        { say: '수로도 바꿀 수 있어요. 사과는 1, 바나나는 2예요.', pic: twoRows(FRUITS, repeat([1, 2, 2], 9)), eq: '1 2 2' },
        { say: '몸으로도 해 봐요. 사과는 손뼉 짝, 바나나는 발 쿵이에요.', pic: twoRows(FRUITS, repeat(['짝', '쿵', '쿵'], 9)), eq: '짝 쿵 쿵' },
        { say: '무엇으로 바꾸어도 세 개씩 되풀이되는 규칙은 같아요.', eq: '🍎 🍌 🍌\n○ △ △\n1 2 2' },
    ],
    make: [swapOne, sameRule],
    remember: '그림을 모양이나 수로 바꾸어도 규칙은 같아요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
