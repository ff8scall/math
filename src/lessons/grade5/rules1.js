import { circle, pic, poly, range, rect, table, text, line, withParticle } from '../kit.js';

const APPLY = { '+': (a, b) => a + b, '-': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
const BACK = { '+': '-', '-': '+', '×': '÷', '÷': '×' };

// Two rows of numbers under each other. The first column holds the names.
const pairTable = (names, xs, ys, { first = 96, above = [], top = 0 } = {}) => pic(330, 84 + top, [above, table(8, 6 + top, [first, ...xs.map(() => (314 - first) / xs.length)], 36, [[names[0], ...xs], [names[1], ...ys]])]);

// --- Things that change together
const wheel = (x, y) => circle(x, y, 6, 'dark');
const VEHICLES = [
    { x: '자전거', y: '바퀴', k: 2, count: '대', draw: (x, y) => [text(x + 20, y + 16, '🚲', { size: 30 })] },
    { x: '세발자전거', y: '바퀴', k: 3, count: '대', draw: (x, y) => [poly([[x + 6, y + 24], [x + 20, y + 6], [x + 34, y + 24]], 'a'), wheel(x + 6, y + 28), wheel(x + 20, y + 28), wheel(x + 34, y + 28)] },
    { x: '자동차', y: '바퀴', k: 4, count: '대', draw: (x, y) => [rect(x + 4, y + 6, 32, 20, 'b'), wheel(x + 4, y + 5), wheel(x + 36, y + 5), wheel(x + 4, y + 27), wheel(x + 36, y + 27)] },
    { x: '문어', y: '다리', k: 8, count: '마리', draw: (x, y) => [text(x + 20, y + 16, '🐙', { size: 30 })] },
    { x: '무당벌레', y: '다리', k: 6, count: '마리', draw: (x, y) => [text(x + 20, y + 16, '🐞', { size: 28 })] },
];
const rowOf = (thing, n) => pic(330, 46, range(n).map((i) => thing.draw(12 + i * 50, 6)));
// n pictures in a row on the wall, one pin at each side of every picture
const pins = (n) => [
    range(n).map((i) => [rect(20 + i * 56, 14, 56, 40, i % 2 ? 'b' : 'soft'), text(48 + i * 56, 35, i + 1, { size: 15 })]),
    range(n + 1).map((i) => circle(20 + i * 56, 14, 5, 'dark')),
];
const pinsPic = (n) => pic(330, 62, pins(n));

// A table of a rule "y = x op k" with the last y missing
const askLast = ({ q, names, op, k, xs, last, unit = '', pic: figure, above, how }) => {
    const ys = xs.map((x) => APPLY[op](x, k));
    const a = APPLY[op](last, k);
    const shown = pairTable(names, [...xs, last], [...ys, '?'], { first: 110, above, top: above ? 64 : 0 });
    const gap = ys.at(-1) - ys.at(-2);
    const isMany = '×÷'.includes(op);
    return {
        q, a, unit, pic: shown,
        why: {
            [ys.at(-1) + gap]: `위 칸은 ${xs.at(-1)}에서 ${last}으로 건너뛰었어요. 옆으로만 보지 말고 위아래 두 수를 짝지어 보세요.`,
            [isMany ? last + (ys[0] - xs[0]) : last * k]: isMany ? `첫째 칸만 보면 ${ys[0] - xs[0]}을 더한 것 같아요. 둘째 칸도 그런지 살펴보세요.` : '곱한 것이 아니에요. 위아래 두 수의 차를 칸마다 살펴보세요.',
            [last]: '위 칸의 수를 그대로 썼어요. 위의 수가 아래로 가며 어떻게 바뀌나요?',
            _: '위아래 두 수를 한 짝씩 보세요. 모든 짝에 똑같이 맞는 셈을 찾아요.',
        },
        steps: [
            { q: `위의 수 ${xs[0]}과 아래의 수 ${ys[0]}을 보세요. ${isMany ? '몇 배일까요?' : '얼마나 차이가 날까요?'}`, a: k, unit: isMany ? '배' : '', pic: figure ?? shown, why: { _: `${xs[0]} ${op} □ = ${ys[0]}이에요.` }, exp: `${xs[0]} ${op} ${k} = ${ys[0]}이에요.` },
            { q: `그다음 짝에도 맞는지 볼까요? ${xs[1]} ${op} ${k}은 얼마일까요?`, a: ys[1], pic: shown, why: { _: `${xs[1]}에서 시작해 계산해 보세요.` }, exp: `표의 ${ys[1]}과 같아요. ${how}` },
            { q: `같은 방법으로 ${last}의 짝을 구해 보세요.`, eq: `${last} ${op} ${k} = □`, a, unit, why: { _: `${last}과 ${k}을 써서 계산해요.` }, exp: `${last} ${op} ${k} = ${a}이에요.` },
        ],
        exp: `${how} ${last} ${op} ${k} = ${a}이에요.`,
    };
};
const countLegs = (r) => {
    const thing = r.pick(VEHICLES);
    const last = r.int(7, 15);
    return askLast({
        q: `${thing.x}의 수와 ${thing.y}의 수를 표로 나타냈어요. ${thing.x} ${last}${thing.count}이면 ${thing.y}는 몇 개일까요?`,
        names: [`${thing.x} 수`, `${thing.y} 수`], op: '×', k: thing.k, xs: [1, 2, 3, 4], last, unit: '개', pic: rowOf(thing, 1),
        how: `${thing.y}의 수는 ${thing.x} 수의 ${thing.k}배예요.`,
    });
};
const steady = (r) => {
    const k = r.int(2, 6);
    const last = r.int(9, 20);
    const start = r.int(1, 4);
    const isPin = r.bool();
    return isPin
        ? askLast({ q: `그림마다 위쪽 양 끝에 누름 못을 꽂아요. 맞닿은 곳은 못 하나로 함께 꽂아요. 그림 ${last}장을 한 줄로 이어 붙이려면 못은 몇 개 필요할까요?`, names: ['그림 수', '못 수'], op: '+', k: 1, xs: [1, 2, 3, 4], last, unit: '개', above: pins(4), how: '못은 그림보다 늘 1개 많아요.' })
        : askLast({ q: `누나는 동생보다 책을 늘 ${k}권 더 읽어요. 동생이 ${last}권을 읽으면 누나는 몇 권을 읽을까요?`, names: ['동생', '누나'], op: '+', k, xs: range(4, start), last, unit: '권', how: `누나의 수는 동생의 수보다 ${k}만큼 커요.` });
};
const TRIKE = VEHICLES[1];
const lesson1 = {
    warm: [{ q: '세발자전거 5대의 바퀴는 모두 몇 개일까요?', eq: '3 × 5 = □', a: 15, unit: '개', why: { 8: '더하지 않아요. 3개씩 5대예요.', _: '3씩 다섯 번 뛰어 세어 보세요.' }, exp: '3 × 5 = 15예요.' }],
    explore: {
        say: '세발자전거를 한 대씩 놓아 보세요. 바퀴의 수가 어떻게 바뀌나요?', q: '세발자전거가 1대 늘 때마다 바퀴는 몇 개씩 늘까요?',
        tap: { label: '세발자전거 1대 놓기', n: 4, pic: (k) => pic(330, 76, [range(k).map((i) => [TRIKE.draw(16 + i * 78, 6)]), k ? text(165, 60, `자전거 ${k}대, 바퀴는 모두 ${3 * k}개`, { size: 15 }) : []]) }, a: 3, unit: '개',
        why: { 12: '12개는 4대의 바퀴 수예요. 한 대 놓을 때 늘어난 수를 찾아요.', 1: '1은 자전거가 느는 수예요. 바퀴를 세어 보세요.', 4: '4는 자전거의 수예요. 바퀴를 세어 보세요.', _: '3개, 6개, 9개, 12개로 바뀌었어요. 얼마씩 커졌나요?' }, exp: '바퀴는 3개, 6개, 9개, 12개로 3개씩 늘어요.',
    },
    show: [
        { say: '세발자전거의 수가 변하면 바퀴의 수도 따라서 변해요. 표로 써 볼까요?', pic: pairTable(['자전거 수', '바퀴 수'], [1, 2, 3, 4], [3, 6, 9, 12]) },
        { say: '옆으로 보면 바퀴가 3씩 커져요. 하지만 100대의 바퀴 수를 알려면 100번 세어야 해요.', pic: pairTable(['바퀴 수', '늘어난 수'], [3, 6, 9, 12], ['', '+3', '+3', '+3']) },
        { say: '위아래로 짝을 지어 보세요. 바퀴의 수는 언제나 자전거 수의 3배예요.', pic: pairTable(['자전거 수', '바퀴 수'], [1, 2, 3, 4], [3, 6, 9, 12]), eq: '1 × 3 = 3   2 × 3 = 6   3 × 3 = 9' },
        { say: '이제 100대도 바로 알 수 있어요. 이렇게 짝을 이루어 변하는 것을 대응 관계라고 해요.', eq: '100 × 3 = 300' },
        { say: '늘 몇 배인 것은 아니에요. 그림이 1장 늘 때 못도 1개 늘지만, 못은 늘 1개 더 많아요.', pic: pinsPic(4), eq: '못의 수 = 그림의 수 + 1' },
        { say: '첫 짝만 보면 속기 쉬워요. 찾은 셈이 모든 짝에 맞는지 꼭 확인하세요.', pic: pairTable(['그림 수', '못 수'], [1, 2, 3, 4], [2, 3, 4, 5]), eq: '1 + 1 = 2   2 + 1 = 3   3 + 1 = 4' },
    ],
    make: [countLegs, steady],
    types: ['g5-growing:1'],
    remember: '표에서는 위아래 두 수를 짝지어 봐요. 모든 짝에 맞는 셈이 두 양의 관계예요.',
};

// --- 2. □와 △를 쓴 식
const ruleFrom = (r, ops) => {
    const op = r.pick(ops);
    const k = r.int(2, 9);
    const start = r.int(3, 6);
    const xs = range(4, start).map((v) => (op === '÷' ? v * k : op === '-' ? v + k : v));
    return { op, k, xs, ys: xs.map((x) => APPLY[op](x, k)) };
};
const pickFormula = (r) => {
    const { op, k, xs, ys } = ruleFrom(r, ['+', '-', '×', '÷']);
    const right = `△ = □ ${op} ${k}`;
    const swapped = `□ = △ ${op} ${k}`;
    const isMany = '×÷'.includes(op);
    const gap = Math.abs(ys[0] - xs[0]);
    const firstOnly = isMany ? `△ = □ ${ys[0] > xs[0] ? '+' : '-'} ${gap}` : `△ = □ ${op === '+' ? '×' : '÷'} ${k}`;
    const turned = `△ = □ ${BACK[op]} ${k}`;
    return {
        q: '표를 보고 □와 △의 관계를 바르게 나타낸 식을 고르세요.', pic: pairTable(['□', '△'], xs, ys, { first: 54 }), choices: r.shuffle([right, swapped, firstOnly, turned]), a: right,
        why: {
            [swapped]: `□와 △의 자리가 바뀌었어요. △에 ${ys[0]}을 넣으면 □가 ${xs[0]}이 되는지 보세요.`,
            [firstOnly]: isMany ? `첫째 짝에는 맞아요. 하지만 둘째 짝 ${xs[1]}과 ${ys[1]}에는 맞지 않아요.` : `□에 ${xs[0]}을 넣어 계산해 보세요. ${ys[0]}이 나오나요?`,
            [turned]: `□보다 △가 ${ys[0] > xs[0] ? '커요' : '작아요'}. 이 식은 □에 ${xs[0]}을 넣으면 반대가 돼요.`,
        },
        steps: [
            { q: '△는 □보다 클까요, 작을까요?', choices: ['△가 더 커요', '△가 더 작아요'], a: ys[0] > xs[0] ? '△가 더 커요' : '△가 더 작아요', why: { _: `첫째 짝 ${xs[0]}과 ${ys[0]}을 견주어 보세요.` }, exp: ys[0] > xs[0] ? '커졌으니 더하기나 곱하기예요.' : '작아졌으니 빼기나 나누기예요.' },
            { q: '두 짝의 ?에 모두 맞는 수는 무엇일까요?', eq: `${xs[0]} ${op} ? = ${ys[0]}   ${xs[1]} ${op} ? = ${ys[1]}`, a: k, why: { _: `${xs[0]}이 ${ys[0]}이 되려면 얼마가 필요할까요?` }, exp: `모든 짝에 ${op} ${k}이 맞아요.` },
            { q: `식에 수를 넣어 확인해요. □가 ${xs[3]}이면 □ ${op} ${k}은 얼마일까요?`, a: ys[3], why: { _: `${xs[3]} ${op} ${k}을 계산해 보세요.` }, exp: `표의 △와 같아요. △는 □ ${op} ${k}으로 구해요.` },
        ],
        exp: `${xs.slice(0, 3).map((x, i) => `${x} ${op} ${k} = ${ys[i]}`).join(', ')}처럼 모든 짝에 맞아요.`,
    };
};
const useFormula = (r) => {
    const { op, k } = ruleFrom(r, ['+', '-', '×']);
    const x = r.until(() => r.int(8, 30), (v) => v !== k && v > k + 1 && v * k <= 200);
    const y = APPLY[op](x, k);
    const isBack = r.bool();
    const [given, a, sign] = isBack ? [y, x, BACK[op]] : [x, y, op];
    const missed = APPLY[isBack ? op : BACK[op]](given, k);
    return {
        q: isBack ? `△가 ${y}일 때 □는 얼마일까요?` : `□가 ${x}일 때 △는 얼마일까요?`, eq: `△ = □ ${op} ${k}`, a,
        why: {
            ...(Number.isInteger(missed) && missed > 0 ? { [missed]: isBack ? `${given}은 △의 수예요. □ 자리에 넣지 않았는지 보세요. 거꾸로 구해야 해요.` : `기호를 다시 보세요. 식은 □에 ${op} ${k}을 해요.` } : {}),
            [given]: `주어진 수를 그대로 썼어요. 식에 ${given}을 넣어 계산해요.`,
            _: isBack ? `△ 자리에 ${y}을 써 보세요. □에 어떤 수가 들어가야 할까요?` : `□ 자리에 ${x}을 써 보세요.`,
        },
        steps: [
            { q: `${given}은 어느 자리에 들어갈까요?`, choices: ['□ 자리', '△ 자리'], a: isBack ? '△ 자리' : '□ 자리', why: { _: `질문에서 ${given}인 것이 □인지 △인지 다시 읽어 보세요.` }, exp: isBack ? `${y} = □ ${op} ${k}이 돼요.` : `△ = ${x} ${op} ${k}이 돼요.` },
            isBack
                ? { q: '□를 구하려면 어떤 계산을 할까요?', choices: r.shuffle([`${y} ${op} ${k}`, `${y} ${sign} ${k}`]), a: `${y} ${sign} ${k}`, why: { _: `□에 ${op} ${k}을 해서 ${y}이 되었어요. 거꾸로 돌아가야 해요.` }, exp: `거꾸로 가려면 ${sign} ${k}을 해요. ${y} ${sign} ${k} = ${x}이에요.` }
                : { q: `계산하면 얼마일까요?`, eq: `${x} ${op} ${k} = ?`, a: y, why: { _: `기호 ${op}를 잘 보고 계산해요.` }, exp: `△는 ${y}이에요.` },
        ],
        exp: `${given} ${sign} ${k} = ${a}이에요.`,
    };
};
const lesson2 = {
    warm: [countLegs],
    explore: {
        say: '긴 말을 짧은 식으로 바꾸고 싶어요. 자동차 수에 4를 곱하면 바퀴 수가 돼요.', q: '자동차 수를 □, 바퀴 수를 △라고 쓰면 어떤 식이 될까요?',
        pic: pairTable(['자동차 수 □', '바퀴 수 △'], [1, 2, 3, 4], [4, 8, 12, 16], { first: 110 }), choices: ['△ = □ × 4', '□ = △ × 4', '△ = □ + 4'], a: '△ = □ × 4',
        why: { '□ = △ × 4': '이 식은 자동차가 바퀴의 4배라는 뜻이에요. 어느 쪽이 더 많나요?', '△ = □ + 4': '□에 1을 넣으면 5가 돼요. 표에는 4라고 되어 있어요.' }, exp: '바퀴 수 △는 자동차 수 □의 4배예요.',
    },
    show: [
        { say: '말로 쓴 식은 길어요. 자동차 수를 □, 바퀴 수를 △로 약속하면 짧아져요.', pic: pairTable(['자동차 수 □', '바퀴 수 △'], [1, 2, 3, 4], [4, 8, 12, 16], { first: 110 }), eq: '바퀴 수 = 자동차 수 × 4' },
        { say: '□와 △는 변하는 수를 넣는 자리예요. □에 3을 넣으면 △는 12가 돼요.', eq: '△ = □ × 4   3 × 4 = 12' },
        { say: '거꾸로 바퀴 수로 자동차 수를 구할 수도 있어요. 곱하기의 반대인 나누기를 써요.', pic: pairTable(['바퀴 수 △', '자동차 수 □'], [4, 8, 12, 16], [1, 2, 3, 4], { first: 110 }), eq: '□ = △ ÷ 4' },
        { say: '두 식은 같은 관계를 다른 쪽에서 본 것이에요. □와 △의 자리를 잘 보세요.', pic: pic(330, 76, [
            rect(24, 20, 60, 36, 'soft'), text(54, 39, '□', { size: 20 }), rect(246, 20, 60, 36, 'a'), text(276, 39, '△', { size: 20 }),
            line(90, 30, 240, 30), line(240, 30, 232, 25), line(240, 30, 232, 35), text(165, 15, '× 4', { size: 15 }), line(90, 48, 240, 48), line(90, 48, 98, 43), line(90, 48, 98, 53), text(165, 63, '÷ 4', { size: 15 }),
        ]), eq: '△ = □ × 4   □ = △ ÷ 4' },
        { say: '식을 쓴 다음에는 표의 짝을 두 개 넘게 넣어 맞는지 확인해요.', eq: '1 × 4 = 4 (○)   2 × 4 = 8 (○)' },
    ],
    make: [pickFormula, useFormula],
    types: ['g5-rule-table:2'],
    remember: '두 양을 □와 △로 약속하면 관계를 짧은 식으로 쓸 수 있어요. 식을 쓰면 표의 수를 넣어 확인해요.',
};

// --- 3. 생활 속 대응
const STORIES = [
    (r) => { const k = r.int(2, 6); const age = r.int(9, 12); return { x: '지우의 나이', y: '언니의 나이', op: '+', k, xUnit: '살', unit: '살', tell: `지우가 ${age}살일 때 언니는 ${age + k}살이에요.`, first: age, name: ['지우', '언니'], ask: r.int(14, 30) }; },
    (r) => { const k = r.int(2, 9); return { x: '탄 횟수', y: '낸 이용권 수', op: '×', k, xUnit: '번', unit: '장', tell: `놀이기구를 한 번 탈 때마다 이용권을 ${k}장씩 내요.`, ask: r.int(6, 15) }; },
    (r) => { const k = r.int(3, 9); return { x: '물을 튼 시간', y: '받은 물의 양', op: '×', k, xUnit: '분', unit: 'L', tell: `물이 1분에 ${k}L씩 나오는 수도가 있어요.`, ask: r.int(6, 15) }; },
    (r) => { const k = r.int(4, 8); return { x: '색종이 수', y: '묶음 수', op: '÷', k, xUnit: '장', unit: '묶음', tell: `색종이를 ${k}장씩 한 묶음으로 묶어요.`, ask: k * r.int(5, 12) }; },
    (r) => { const k = r.pick([2, 3, 4]); return { x: '시작한 시각', y: '끝나는 시각', op: '+', k, unit: '시', tell: `만들기 교실은 시작하고 ${k}시간 뒤에 끝나요.`, ask: r.int(1, 8) }; },
    (r) => { const k = r.int(3, 7); return { x: '준호가 가진 구슬 수', y: '하준이가 가진 구슬 수', op: '-', k, xUnit: '개', unit: '개', tell: `하준이는 구슬을 준호보다 늘 ${k}개 적게 가져요.`, ask: r.int(12, 30) }; },
];
const storyFormula = (r) => {
    const { x, y, op, k, tell, unit } = r.pick(STORIES)(r);
    const right = `△ = □ ${op} ${k}`;
    const swapped = `□ = △ ${op} ${k}`;
    const other = { '+': '×', '-': '÷', '×': '+', '÷': '-' }[op];
    const wrongSign = `△ = □ ${other} ${k}`;
    const sample = op === '÷' ? k * 3 : op === '-' ? k + 10 : unit === '시' ? 5 : 10; // 5 + 4 stays on the clock
    const result = APPLY[op](sample, k);
    return {
        q: `${tell} ${withParticle(x, '을')} □, ${withParticle(y, '을')} △라고 할 때 맞는 식은 무엇일까요?`, choices: r.shuffle([right, swapped, wrongSign]), a: right,
        why: {
            [swapped]: `□와 △의 자리를 살펴보세요. △를 구할 때 □에 무엇을 하면 될까요?`,
            [wrongSign]: '+-'.includes(op) ? '몇 배라는 말은 없어요. 두 수의 차가 늘 같은 이야기예요.' : `□가 1씩 커질 때마다 차가 달라져요. 하나마다 ${k}씩 짝이 되는 이야기예요.`,
        },
        steps: [
            { q: `□가 ${sample}이면 △는 얼마일까요?`, a: result, why: { [APPLY[BACK[op]](sample, k)]: '거꾸로 계산했어요. 이야기를 다시 읽어 보세요.', _: `이야기를 다시 읽고 ${sample}과 ${k}으로 계산해 보세요.` }, exp: `${sample} ${op} ${k} = ${result}이에요.` },
            { q: `${sample}을 ${result}으로 바꾼 셈은 무엇일까요?`, choices: r.shuffle([`${op} ${k}`, `${BACK[op]} ${k}`]), a: `${op} ${k}`, why: { _: `${sample}보다 ${result}이 ${result > sample ? '커요' : '작아요'}.` }, exp: `□에 ${op} ${k}을 하면 △가 돼요.` },
        ],
        exp: `□에 ${op} ${k}을 하면 △예요. □가 ${sample}이면 △는 ${result}이에요.`,
    };
};
const storyNumber = (r) => {
    const { x, y, op, k, xUnit, unit, tell, ask, first } = r.until(() => r.pick(STORIES)(r), (one) => one.unit !== '시');
    const isAge = first !== undefined;
    const back = APPLY[op](ask, k);
    const isBack = !isAge && r.bool();
    const [given, a, sign] = isBack ? [back, ask, BACK[op]] : [ask, back, op];
    const [from, to] = isBack ? [y, x] : [x, y];
    const missed = APPLY[BACK[sign]](given, k);
    return {
        q: `${tell} ${withParticle(from, '이')} ${given}${isBack ? unit : xUnit}일 때 ${withParticle(to, '은')} 얼마일까요?`, a, unit: isBack ? xUnit : unit,
        why: {
            ...(isAge ? { [ask + first]: '나이의 차는 변하지 않아요. 두 나이의 차부터 구해 보세요.' } : {}),
            ...(Number.isInteger(missed) && missed > 0 ? { [missed]: '계산이 거꾸로예요. 답이 더 커야 할지 작아야 할지 먼저 생각해 보세요.' } : {}),
            [given]: '이미 나온 수예요. 짝이 되는 수를 구해요.',
            _: isAge ? '두 사람의 나이 차는 늘 같아요. 차를 먼저 구해 보세요.' : `작은 수로 먼저 해 보세요. ${x} □와 ${y} △의 짝을 써 보면 규칙이 보여요.`,
        },
        steps: [
            isAge
                ? { q: '두 사람의 나이 차는 몇 살일까요?', a: k, unit: '살', why: { _: '큰 나이에서 작은 나이를 빼 보세요.' }, exp: `언니가 늘 ${k}살 많아요. 해가 지나도 차는 그대로예요.` }
                : { q: `${withParticle(x, '을')} □, ${withParticle(y, '을')} △라고 하면 맞는 식은 무엇일까요?`, choices: r.shuffle([`△ = □ ${op} ${k}`, `△ = □ ${BACK[op]} ${k}`]), a: `△ = □ ${op} ${k}`, why: { _: '□와 △ 가운데 어느 쪽이 더 큰 수가 될지 생각해 보세요.' }, exp: `△ = □ ${op} ${k}이에요.` },
            { q: isBack ? `△가 ${given}이에요. □를 구해 보세요.` : isAge ? `지우가 ${given}살이면 언니는 몇 살일까요?` : `□가 ${given}이에요. △를 구해 보세요.`, eq: `${given} ${sign} ${k} = ?`, a, why: { _: `${given}에서 시작해 ${sign} ${k}을 해요.` }, exp: `${given} ${sign} ${k} = ${a}이에요.` },
        ],
        exp: `${given} ${sign} ${k} = ${a}이에요.`,
    };
};
const lesson3 = {
    warm: [useFormula],
    explore: {
        say: '동생이 10살일 때 형은 13살이에요. 단추를 눌러 해를 보내 보세요.', q: '동생이 15살이 되면 형은 몇 살일까요?',
        tap: { label: '한 해 보내기', n: 3, pic: (k) => pairTable(['동생', '형'], range(4, 10).map((v, i) => (i <= k ? v : '')), range(4, 13).map((v, i) => (i <= k ? v : ''))) }, a: 18, unit: '살',
        why: { 16: '동생이 13살일 때 형의 나이예요. 동생이 15살인 때를 찾아요.', 28: '두 나이를 더했어요. 두 사람의 나이 차를 보세요.', 12: '형이 동생보다 많아야 해요.', _: '형은 늘 몇 살 많은가요? 위아래 짝을 보세요.' }, exp: '형은 늘 3살 많아요. 15 + 3 = 18이에요.',
    },
    show: [
        { say: '해가 바뀌면 두 사람의 나이가 함께 변해요. 하지만 차는 늘 3살이에요.', pic: pairTable(['동생 □', '형 △'], [10, 11, 12, 13], [13, 14, 15, 16]), eq: '△ = □ + 3' },
        { say: '놀이기구를 한 번 탈 때 이용권을 5장씩 내요. 낸 이용권 수는 탄 횟수의 5배예요.', pic: pairTable(['탄 횟수 □', '이용권 △'], [1, 2, 3, 4], [5, 10, 15, 20]), eq: '△ = □ × 5' },
        { say: '색종이를 6장씩 묶으면 묶음의 수는 색종이의 수를 6으로 나눈 것이에요.', pic: pairTable(['색종이 □', '묶음 △'], [6, 12, 18, 24], [1, 2, 3, 4]), eq: '△ = □ ÷ 6' },
        { say: '이야기에서는 하나마다 몇씩 짝이 되는지, 늘 얼마나 차이가 나는지 먼저 살펴요.', eq: '하나마다 5씩 → ×\u00a05   늘 3 많음 → +\u00a03' },
        { say: '□와 △가 무엇인지 꼭 함께 써요. 약속이 바뀌면 식도 바뀌어요.', eq: '□: 동생, △: 형 → △ = □ + 3' },
    ],
    make: [storyFormula, storyNumber],
    types: ['g5-growing:3', 'g5-rule-formula:3'],
    remember: '무엇을 □, 무엇을 △로 할지 정하고, 늘 몇 배인지 늘 얼마 차이인지 찾아 식을 써요.',
};

export default [lesson1, lesson2, lesson3];
