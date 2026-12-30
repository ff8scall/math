import { decimal, gcd, range, rect, show, sum, table, text, withParticle } from '../kit.js';
import { because, draw, formula, hundred, NAMES, percentBar } from './pics1.js';

const grid = (rows, widths, isTop = true) => draw(sum(widths) + 16, rows.length * 32 + 12, table(8, 6, widths, 32, rows, isTop));
// Two rows of things with their names: [name, icon, count]
const twoRows = (list) => draw(330, list.length * 34 + 8, list.flatMap(([name, icon, n], i) => [text(10, 21 + i * 34, name, { size: 13, anchor: 'start' }), ...range(n).map((k) => text(104 + k * 24, 21 + i * 34, icon, { size: 19 }))]));
// The same length cut into n pieces for each person: [name, all, hit]
const strips = (list, note = (all, hit) => `${all}번 중 ${hit}번`) => draw(330, list.length * 58 + 4, list.flatMap(([name, all, hit], i) => [
    text(14, 14 + i * 58, `${name}: ${note(all, hit)}`, { size: 13, anchor: 'start' }), ...range(all).map((k) => rect(14 + (300 / all) * k, 24 + i * 58, 300 / all, 24, k < hit ? 'soft' : 'white', 'thin')), rect(14, 24 + i * 58, 300, 24),
]));

// --- 1. Comparing and writing a ratio
const PAIRS = [['빨간 구슬', '🔴', '파란 구슬', '🔵'], ['사과', '🍎', '귤', '🍊'], ['강아지', '🐶', '고양이', '🐱'], ['연필', '✏️', '지우개', '🧽']];
const pickRatio = (r) => {
    const [first, icon1, second, icon2] = r.pick(PAIRS);
    const [a, b] = r.until(() => [r.int(2, 8), r.int(2, 8)], ([x, y]) => x !== y);
    const kind = r.int(0, 3);
    const [q, x, y, base] = [
        [`${first} 수와 ${second} 수의 비를 고르세요.`, a, b, `${second} 수`],
        [`${second} 수에 대한 ${first} 수의 비를 고르세요.`, a, b, `${second} 수`],
        [`${second} 수의 ${first} 수에 대한 비를 고르세요.`, b, a, `${first} 수`],
        [`전체 수에 대한 ${first} 수의 비를 고르세요.`, a, a + b, '전체 수'],
    ][kind];
    const right = `${x} : ${y}`;
    const flipped = `${y} : ${x}`;
    const wrong = [flipped, ...(kind === 3 ? [`${a} : ${b}`] : [`${x} : ${a + b}`]), `${b} : ${a + b}`].filter((one, i, all) => one !== right && all.indexOf(one) === i).slice(0, 3);
    return {
        q, choices: r.shuffle([right, ...wrong]), a: right, pic: twoRows([[first, icon1, a], [second, icon2, b]]),
        why: { [flipped]: '두 수의 자리가 바뀌었어요. 기준이 되는 수를 : 의 오른쪽에 써요.', _: kind === 3 ? `전체 수는 ${withParticle(first, '과')} ${withParticle(second, '을')} 모두 더한 수예요.` : `전체 수를 묻지 않았어요. ${first} 수와 ${second} 수만 견주어요.` },
        steps: [
            { q: '기준이 되는 것은 무엇일까요?', choices: r.shuffle([...new Set([`${first} 수`, `${second} 수`, '전체 수'])]), a: base, why: { _: kind ? "'~에 대한'이라는 말이 붙은 쪽이 기준이에요." : "'가와 나의 비'에서는 뒤에 나온 나가 기준이에요." }, exp: `기준은 ${base}예요.` },
            { q: `기준이 되는 ${base}는 얼마일까요?`, a: y, pic: twoRows([[first, icon1, a], [second, icon2, b]]), why: because(y, [[x, '비교하는 쪽의 수예요. 기준이 되는 쪽을 세어요.']], base === '전체 수' ? '두 줄을 모두 세어 더해요.' : '이름을 보고 알맞은 줄을 세어 보세요.'), exp: `${y}을 : 의 오른쪽에 써요.` },
        ],
        exp: `기준이 되는 ${base}가 ${y}이므로 오른쪽에 써서 ${right}이에요.`,
    };
};
const STORIES = [['전체 학생', '안경을 쓴 학생', '안경을 쓰지 않은 학생', '명'], ['전체 책', '동화책', '동화책이 아닌 책', '권'], ['전체 우산', '노란 우산', '노란색이 아닌 우산', '개']];
const partRatio = (r) => {
    const [all, some, rest, unit] = r.pick(STORIES);
    const [n, k] = r.until(() => [r.int(9, 25), r.int(3, 16)], ([x, y]) => y < x - 2 && x !== 2 * y);
    const right = `${n - k} : ${n}`;
    return {
        q: `${all} ${n}${unit} 가운데 ${withParticle(some, '이')} ${k}${unit}이에요. ${all} 수에 대한 ${rest} 수의 비를 고르세요.`,
        choices: r.shuffle([right, `${n} : ${n - k}`, `${k} : ${n}`, `${n - k} : ${k}`]), a: right,
        why: { [`${n} : ${n - k}`]: "'~에 대한'이 붙은 전체 수가 기준이에요. 기준은 : 의 오른쪽에 써요.", [`${k} : ${n}`]: `${k}은 ${some}의 수예요. 묻는 것은 ${rest}의 수예요.`, _: `기준은 ${all} 수예요. ${k}은 기준이 아니에요.` },
        steps: [
            { q: `${withParticle(rest, '은')} 몇 ${unit}일까요?`, eq: `${n} - ${k} = □`, a: n - k, unit, why: { _: `전체에서 ${withParticle(some, '을')} 빼요.` }, exp: `${n} - ${k} = ${n - k}이에요.` },
            { q: ': 의 오른쪽에 쓸 기준은 무엇일까요?', choices: [`${all} 수`, `${some} 수`, `${rest} 수`], a: `${all} 수`, why: { _: "문장에서 '~에 대한'이 붙은 말을 찾아보세요." }, exp: `기준은 ${all} 수, ${n}이에요.` },
        ],
        exp: `${withParticle(rest, '은')} ${n - k}${unit}이고 전체 수 ${n}이 기준이라 ${right}이에요.`,
    };
};
const groups = (k) => draw(330, 176, range(3).flatMap((i) => (i < k ? [rect(8, 6 + i * 56, 314, 48, 'white'), text(44, 30 + i * 56, `모둠 ${i + 1}`, { size: 14 }), ...range(2).map((j) => text(104 + j * 30, 30 + i * 56, '🍙', { size: 22 })), ...range(4).map((j) => text(190 + j * 32, 30 + i * 56, '🙂', { size: 22 }))] : [])));

const lesson1 = {
    warm: [{ q: '학생 12명과 김밥 6줄이 있어요. 학생 수는 김밥 수의 몇 배일까요?', eq: '12 ÷ 6 = □', a: 2, unit: '배', why: { 6: '12에서 6을 뺐어요. 몇 배인지는 나눗셈으로 구해요.', 72: '두 수를 곱했어요. 몇 배인지는 나눗셈으로 구해요.', _: '6에 몇을 곱하면 12가 될까요?' }, exp: '12 ÷ 6 = 2이니 2배예요.' }],
    explore: {
        say: '한 모둠은 4명이고 주먹밥을 2개씩 받아요. 버튼을 눌러 모둠을 늘려 보세요.', q: '모둠이 3개일 때 주먹밥은 모두 몇 개인가요?',
        tap: { label: '모둠 하나 더하기', n: 3, pic: groups }, a: 6, unit: '개',
        why: { 12: '12는 학생 수예요. 주먹밥을 세어 보세요.', 2: '한 모둠의 주먹밥 수예요. 세 모둠을 모두 세어요.', _: '주먹밥이 2개씩 3모둠이에요.' }, exp: '2 × 3 = 6이에요. 학생은 12명이 되었어요.',
    },
    show: [
        { say: '뺄셈으로 비교하면 학생이 2명, 4명, 6명 더 많아요. 모둠 수에 따라 달라져요.', pic: grid([['모둠 수', '1', '2', '3'], ['주먹밥 수', '2', '4', '6'], ['학생 수', '4', '8', '12'], ['차', '2', '4', '6']], [96, 66, 66, 66], false) },
        { say: '나눗셈으로 비교하면 학생 수가 늘 주먹밥 수의 2배예요. 모둠 수가 달라도 변하지 않아요.', pic: grid([['주먹밥 수', '2', '4', '6'], ['학생 수', '4', '8', '12'], ['몇 배', '2배', '2배', '2배']], [96, 66, 66, 66], false) },
        { say: '두 수를 나눗셈으로 비교하려고 기호 : 를 써서 나타낸 것을 비라고 해요. 2 대 4라고 읽어요.', pic: twoRows([['주먹밥', '🍙', 2], ['학생', '🙂', 4]]), eq: '2 : 4' },
        { say: ': 의 오른쪽에 있는 수가 기준이에요. 2 : 4는 4를 기준으로 2를 비교한 거예요.', pic: draw(330, 96, [text(120, 34, '2', { size: 30 }), text(165, 32, ':', { size: 30 }), text(210, 34, '4', { size: 30, bold: true }), rect(188, 12, 44, 44, 'none'), text(110, 78, '비교하는 수', { size: 14 }), text(212, 78, '기준', { size: 14, bold: true })]) },
        { say: '2 : 4는 여러 가지로 읽어요. 어떻게 읽어도 기준은 4예요.', pic: grid([['2 : 4를 읽는 방법'], ['2 대 4'], ['2와 4의 비'], ['4에 대한 2의 비'], ['2의 4에 대한 비']], [220]) },
        { say: '두 수의 자리를 바꾸면 기준이 바뀌어요. 그래서 2 : 4와 4 : 2는 다른 비예요.', eq: '2 : 4  ≠  4 : 2' },
    ],
    make: [pickRatio, partRatio],
    types: ['g6-ratio-pick:1', 'g6-ratio-pick:2'],
    remember: "비에서 기준은 : 의 오른쪽에 있는 수예요. '~에 대한'이 붙은 쪽이 기준이에요.",
};

// --- 2. The rate
const ratioPic = (a, b, { hasNames = true } = {}) => draw(330, hasNames ? 96 : 60, [text(115, 32, a, { size: 28 }), text(165, 30, ':', { size: 28 }), text(215, 32, b, { size: 28 }), ...(hasNames ? [text(105, 76, '비교하는 양', { size: 14 }), text(222, 76, '기준량', { size: 14, bold: true })] : [])]);
const toRate = (r) => {
    const isDecimal = r.bool();
    const [a, b] = r.until(() => [r.int(1, 24), isDecimal ? r.pick([2, 4, 5, 10, 20, 25]) : r.int(3, 15)], ([x, y]) => x !== y && x < y * 2 && gcd(x, y) === 1);
    const right = isDecimal ? decimal((a * 100) / b, 2) : `${a}/${b}`;
    const flipped = Number.isInteger((b * 1000) / a) ? decimal((b * 1000) / a, 3) : null;
    return {
        q: `${a} : ${b}의 비율을 ${isDecimal ? '소수' : '분수'}로 나타내세요.`, pic: ratioPic(a, b, { hasNames: false }), a: right, pad: isDecimal ? 'decimal' : 'fraction',
        why: because(isDecimal ? [a, b] : [a, b], [
            ...(isDecimal ? (flipped ? [[flipped, '기준량을 비교하는 양으로 나누었어요. 기준량이 분모예요.']] : []) : [[[b, a], '분자와 분모가 바뀌었어요. 기준량이 분모예요.']]),
            [[a, a + b], '분모에 두 수를 더해 썼어요. 분모는 : 의 오른쪽 수예요.'],
            [Math.abs(a - b), '두 수의 차를 구했어요. 비율은 나눗셈으로 구해요.'],
            ...(isDecimal ? [[`${a}.${b}`, ': 자리에 소수점을 찍으면 안 돼요. 왼쪽 수를 오른쪽 수로 나누어요.'], [decimal(a, 1), `분모가 10일 때의 값이에요. 기준량은 ${b}예요.`]] : []),
        ], ': 의 오른쪽 수가 기준량이에요. 비교하는 양을 기준량으로 나누어요.'),
        steps: [
            { q: '기준량은 얼마일까요?', a: b, pic: ratioPic(a, b), why: { [a]: ': 의 왼쪽 수는 비교하는 양이에요.', _: ': 의 오른쪽 수를 보세요.' }, exp: `기준량은 ${b}이에요.` },
            { q: '비교하는 양을 기준량으로 나누면 얼마일까요? 분수로 쓰세요.', eq: `${a} ÷ ${b} = □`, a: `${a}/${b}`, why: because([a, b], [[[b, a], '나누는 수인 기준량이 분모예요.']], '나누어지는 수가 분자, 나누는 수가 분모예요.'), exp: `${a} ÷ ${b} = ${a}/${b}이에요.` },
            ...(isDecimal && b !== 10 ? [{ q: `분모를 100으로 바꾸면 분자는 얼마일까요?`, eq: `${a}/${b} = □/100`, a: (a * 100) / b, why: { [a]: '분모만 바꾸면 크기가 달라져요. 분자에도 같은 수를 곱해요.', _: `${b}에 ${100 / b}을 곱하면 100이에요. 분자에도 같은 수를 곱해요.` }, exp: `${(a * 100) / b}/100은 ${right}이에요.` }] : []),
        ],
        exp: `비율은 비교하는 양 ÷ 기준량이에요. ${a} ÷ ${b} = ${isDecimal ? right : `${a}/${b}`}이에요.`,
    };
};
const rateStory = (r) => {
    const name = r.pick(NAMES);
    const [q, a, b, base] = r.pick([
        () => { const [x, y] = r.until(() => [r.int(3, 17), r.int(8, 20)], ([p, s]) => p < s); return [`${withParticle(name, '이')} 공을 ${y}번 던져 ${x}번 넣었어요. 던진 횟수에 대한 넣은 횟수의 비율을 분수로 나타내세요.`, x, y, '던진 횟수']; },
        () => { const [x, y] = [r.int(2, 9) * 10, r.int(10, 30) * 10]; return [`물 ${y}mL에 매실 원액 ${x}mL를 섞었어요. 물의 양에 대한 원액 양의 비율을 분수로 나타내세요.`, x, y, '물의 양']; },
        () => { const [x, y] = r.until(() => [r.int(4, 20), r.int(4, 20)], ([p, s]) => p !== s); return [`가로 ${x}cm, 세로 ${y}cm인 그림이 있어요. 세로에 대한 가로의 비율을 분수로 나타내세요.`, x, y, '세로']; },
        () => { const y = r.pick([2, 3, 4]); const x = r.int(8 * y, 15 * y); return [`${withParticle(name, '은')} 자전거로 ${x}km를 가는 데 ${y}시간이 걸렸어요. 걸린 시간에 대한 간 거리의 비율을 분수로 나타내세요.`, x, y, '걸린 시간']; },
    ])();
    return {
        q, a: `${a}/${b}`, pad: 'fraction',
        why: because([a, b], [[[b, a], `분자와 분모가 바뀌었어요. '~에 대한'이 붙은 것이 기준량이에요.`], [[a, a + b], '두 수를 더하지 않아요. 기준량만 분모에 써요.'], [Math.abs(a - b), '두 수의 차를 구했어요. 비율은 나눗셈으로 구해요.']], `'~에 대한'이 붙은 것을 분모에 써요.`),
        steps: [
            { q: '무엇이 기준량일까요?', choices: r.shuffle([base, { '던진 횟수': '넣은 횟수', '물의 양': '원액 양', 세로: '가로', '걸린 시간': '간 거리' }[base]]), a: base, why: { _: `'~에 대한'이 붙은 말을 찾아보세요.` }, exp: `기준량은 ${withParticle(base, '이에요')}.` },
            { q: '기준량은 얼마일까요?', a: b, why: { [a]: '비교하는 양이에요. 기준량을 찾아요.', _: `이야기에서 ${base}에 해당하는 수를 찾아보세요.` }, exp: `기준량은 ${b}, 비교하는 양은 ${a}이에요.` },
        ],
        exp: `비교하는 양 ${a}을 기준량 ${b}으로 나누면 ${a}/${b}${show([a, b]) === `${a}/${b}` ? '' : ` = ${show([a, b])}`}이에요.`,
    };
};

const lesson2 = {
    warm: [pickRatio],
    explore: {
        say: '민지가 공을 10번 던져서 4번 넣었어요. 색칠한 칸이 넣은 횟수예요.', q: '넣은 횟수는 던진 횟수의 몇 분의 몇인가요?', pic: strips([['민지', 10, 4]]), a: '4/10', pad: 'fraction',
        why: because([4, 10], [[[10, 4], '분자와 분모가 바뀌었어요. 전체 칸의 수가 분모예요.'], [[4, 6], '6은 넣지 못한 횟수예요. 던진 횟수 전체를 분모에 써요.'], [[6, 10], '하얀 칸을 세었어요. 색칠한 칸을 분자에 써요.']], '전체 10칸 가운데 색칠한 칸이 몇 칸인지 보세요.'), exp: '10칸 가운데 4칸이라 4/10이에요.',
    },
    show: [
        { say: '비 4 : 10에서 오른쪽의 10은 기준량, 왼쪽의 4는 비교하는 양이에요.', pic: ratioPic(4, 10) },
        { say: '기준량에 대한 비교하는 양의 크기를 비율이라고 해요. 비교하는 양을 기준량으로 나누어요.', pic: formula([['비율 =', ['비교하는 양', '기준량']]]), eq: '(비율) = (비교하는 양) ÷ (기준량)' },
        { say: '4 : 10의 비율을 분수로 쓰면 4/10, 소수로 쓰면 0.4예요.', pic: strips([['민지', 10, 4]]), eq: '4 ÷ 10 = 4/10 = 0.4' },
        { say: '수가 달라도 비율은 같을 수 있어요. 5번 중 2번과 10번 중 4번은 비율이 똑같아요.', pic: strips([['민지', 10, 4], ['준호', 5, 2]]), eq: '4/10 = 2/5 = 0.4' },
        { say: '비교하는 양이 기준량보다 크면 비율은 1보다 커요.', pic: ratioPic(10, 4), eq: '10 : 4 → 10/4 = 2.5' },
    ],
    make: [toRate, rateStory],
    remember: '비율은 비교하는 양을 기준량으로 나눈 값이에요. 기준량이 분모예요.',
};

// --- 3. Percent
const toPercent = (r) => {
    const b = r.pick([2, 4, 5, 10, 20, 25, 50]);
    const a = r.int(1, b - 1);
    const right = (a * 100) / b;
    return {
        q: `비율 ${a}/${b}을 백분율로 나타내세요.`, pic: percentBar(0, { cells: b > 25 ? 10 : b }), a: right, unit: '%',
        why: because(right, [
            [a, `분자 ${a}을 그대로 썼어요. 분모가 100일 때의 분자를 구해요.`],
            [a * 10, '10을 곱했어요. 백분율은 기준량을 100으로 볼 때의 비율이에요.'],
            [100 / b, `${100 / b}%는 1/${b}이에요. ${a}/${b}은 그것의 ${a}배예요.`],
            [100 - right, '전체에서 남은 부분을 구했어요. 묻는 비율을 다시 보세요.'],
            [decimal(right, 2), '비율을 소수로 썼어요. 여기에 100을 곱하면 백분율이에요.'],
        ], `분모 ${b}에 몇을 곱하면 100이 될까요? 분자에도 같은 수를 곱해요.`),
        steps: [
            { q: '분모를 100으로 만들려면 몇을 곱해야 할까요?', eq: `${b} × □ = 100`, a: 100 / b, why: { _: `100을 ${b}으로 나누어 보세요.` }, exp: `${b} × ${100 / b} = 100이에요.` },
            { q: '분자에도 같은 수를 곱하면 얼마일까요?', eq: `${a}/${b} = □/100`, a: right, why: { [a]: '분자에도 곱해야 크기가 같아요.', _: `${a}에 ${100 / b}을 곱해요.` }, exp: `${right}/100이니 ${right}%예요.` },
        ],
        exp: `${a}/${b} = ${right}/100이므로 ${right}%예요.`,
    };
};
const swap = (r) => {
    const p = r.until(() => r.pick([r.int(1, 9), r.int(11, 99), r.int(101, 160)]), (v) => v % 10 !== 0);
    const isBack = r.bool();
    const d = decimal(p, 2);
    return isBack ? {
        q: `${p}%를 소수로 나타내세요.`, eq: `${p}% → □`, a: d, pad: 'decimal',
        why: because(d, [[decimal(p, 1), '10으로 나누었어요. %는 100으로 나누어야 해요.'], [p, '%를 뗀 것뿐이에요. 1%는 0.01이에요.'], [decimal(p, 3), '너무 작아졌어요. 1%는 0.01이에요.']], `1%는 0.01이에요. ${p}%는 0.01이 몇 개일까요?`),
        steps: [
            { q: `${p}%를 분모가 100인 분수로 쓰면 분자는 얼마일까요?`, eq: `${p}% = □/100`, a: p, why: { _: '%는 기준량이 100일 때의 비율이에요. % 앞의 수를 보세요.' }, exp: `${p}/100이에요.` },
            { q: '0.01이 몇 개인 수일까요?', a: p, unit: '개', why: { _: '1/100은 0.01과 같아요.' }, exp: `0.01이 ${p}개이면 ${d}이에요.` },
        ],
        exp: `${p}% = ${p}/100 = ${d}이에요.`,
    } : {
        q: `비율 ${d}을 백분율로 나타내세요.`, eq: `${d} → □%`, a: p, unit: '%', pad: 'decimal',
        why: because(p, [[decimal(p, 1), '10을 곱했어요. 백분율로 바꿀 때는 100을 곱해요.'], [d, '소수에 %만 붙이면 안 돼요. 100을 곱해요.'], [p * 10, '1000을 곱했어요. 100만 곱해요.']], `${d}은 0.01이 몇 개인지 생각해 보세요. 0.01이 1%예요.`),
        steps: [
            { q: '백분율로 바꾸려면 비율에 얼마를 곱할까요?', choices: ['10', '100', '1000'], a: '100', why: { _: '백분율은 기준량을 100으로 볼 때의 비율이에요.' }, exp: '100을 곱해요.' },
            { q: '100을 곱하면 얼마일까요?', eq: `${d} × 100 = □`, a: p, why: because(p, [[decimal(p, 1), '소수점을 한 자리만 옮겼어요. 두 자리를 옮겨요.']], '소수점을 오른쪽으로 두 자리 옮겨요.'), exp: `${p}이니 ${p}%예요.` },
        ],
        exp: `${d} × 100 = ${p}이므로 ${p}%예요.`,
    };
};

const lesson3 = {
    warm: [toRate],
    explore: {
        say: '전체가 100칸인 그림이에요. 손잡이를 밀면 칸이 칠해져요.', q: '전체의 1/4만큼 칠해 보세요.',
        slide: { min: 0, max: 50, step: 5, start: 0, pic: (v) => hundred(v), label: (v) => `${v}칸` }, a: 25, unit: '칸',
        why: (response) => (Number(response) < 25 ? '아직 모자라요. 100칸을 똑같이 4로 나누면 하나는 몇 칸일까요?' : '너무 많이 칠했어요. 100칸을 똑같이 4로 나누어 보세요.'), exp: '1/4 = 25/100이라 100칸 가운데 25칸이에요.',
    },
    show: [
        { say: '기준량을 100으로 할 때의 비율을 백분율이라고 해요. 기호 %를 쓰고 퍼센트라고 읽어요.', pic: hundred(25), eq: '25/100 = 25%' },
        { say: '3/5을 백분율로 바꾸어 볼까요? 분모를 100으로 만들면 분자가 60이에요.', pic: percentBar(60, { cells: 5, under: [[60, '60%']] }), eq: '3/5 = 60/100 = 60%' },
        { say: '비율에 100을 곱해도 돼요. 소수일 때 편리해요.', pic: percentBar(45, { under: [[45, '45%']] }), eq: '0.45 × 100 = 45  →  45%' },
        { say: '거꾸로 백분율을 100으로 나누면 비율이 돼요. 7%는 0.7이 아니라 0.07이에요.', pic: hundred(7), eq: '7% = 7/100 = 0.07' },
        { say: '전체는 늘 100%예요. 비교하는 양이 기준량보다 크면 100%를 넘어요.', pic: percentBar(100, { inside: '전체 = 100%' }), eq: '1.2 → 120%' },
    ],
    make: [toPercent, swap],
    types: ['g6-percent-paint:1', 'g6-percent-paint:2'],
    remember: '백분율은 기준량을 100으로 볼 때의 비율이에요. 비율에 100을 곱하고 %를 붙여요.',
};

// --- 4. Discounts and interest
const priceBar = (percent, price, { asks } = {}) => percentBar(100 - percent, { under: [[4, '0원'], [94, `${price}원`]], inside: 100 - percent >= 40 ? '내는 돈' : '', over: asks ? [] : [[100 - percent, 100 - percent >= 12 && 100 - percent <= 88 ? `${100 - percent}%` : '']] });
const payFor = (r) => {
    const percent = r.pick([10, 20, 30, 40, 50]);
    const price = r.int(3, 30) * 1000;
    const cut = (price * percent) / 100;
    const ten = price / 10;
    const thing = r.pick(['물통', '필통', '모자', '줄넘기', '동화책']);
    return {
        q: `${price}원짜리 ${withParticle(thing, '을')} ${percent}% 할인하여 팔아요. 내야 할 돈은 얼마일까요?`, pic: priceBar(percent, price), a: price - cut, unit: '원',
        why: because(price - cut, [
            [cut, '할인되는 금액이에요. 처음 가격에서 이만큼을 빼야 해요.'],
            [price - percent, `${percent}원을 뺐어요. ${percent}%는 ${price}원의 ${percent}/100만큼이에요.`],
            [price + cut, '할인은 깎아 주는 거예요. 더하지 말고 빼요.'],
            [price - ten, `10%만 깎았어요. ${percent}%는 10%의 몇 배일까요?`],
            [ten, `${ten}원은 처음 가격의 10%예요. 여기서부터 할인 금액을 구해요.`],
        ], '처음 가격의 10%가 얼마인지부터 구해 보세요.'),
        steps: [
            { q: `${price}원의 10%는 얼마일까요?`, eq: `${price} × 10/100 = □`, a: ten, unit: '원', why: because(ten, [[price / 100, '1%를 구했어요. 10%는 그것의 10배예요.']], '100%를 똑같이 10으로 나눈 것 가운데 하나예요.'), exp: `${price} ÷ 10 = ${ten}이에요.` },
            { q: `할인되는 금액, 곧 ${percent}%는 얼마일까요?`, a: cut, unit: '원', why: because(cut, [[ten, `10%의 금액이에요. ${percent}%는 10%가 몇 번인가요?`]], `10%인 ${ten}원이 ${percent / 10}번이에요.`), exp: `${ten} × ${percent / 10} = ${cut}이에요.` },
            { q: '처음 가격에서 할인 금액을 빼면 얼마일까요?', eq: `${price} - ${cut} = □`, a: price - cut, unit: '원', why: { _: '자리를 맞추어 다시 빼 보세요.' }, exp: `${price - cut}원이에요.` },
        ],
        exp: `할인 금액은 ${price} × ${percent}/100 = ${cut}이에요. ${price} - ${cut} = ${price - cut}이에요.`,
    };
};
const rateOf = (r) => {
    const isSale = r.bool();
    const percent = isSale ? r.pick([10, 15, 20, 25, 30, 35, 40, 60]) : r.int(1, 6);
    const base = isSale ? r.int(2, 20) * 1000 : r.int(2, 20) * 10000;
    const part = (base * percent) / 100;
    const other = isSale ? base - part : base + part;
    const what = isSale ? '할인율' : '이자율';
    return {
        q: isSale ? `${base}원짜리 장난감을 ${other}원에 샀어요. 할인율은 몇 %일까요?` : `은행에 ${base}원을 맡겼더니 일 년 뒤에 이자까지 ${other}원이 되었어요. 이자율은 몇 %일까요?`,
        a: percent, unit: '%', pad: 'decimal',
        why: because(percent, [
            ...(isSale ? [[100 - percent, '낸 돈의 비율이에요. 깎아 준 금액의 비율을 구해요.']] : [[100 + percent, '이자까지 더한 돈의 비율이에요. 이자만의 비율을 구해요.']]),
            [part, `${isSale ? '할인 금액이에요' : '이자예요'}. 이것이 ${isSale ? '처음 가격' : '맡긴 돈'}의 몇 %인지 구해요.`],
            [decimal(percent, 2), '비율을 소수로 구했어요. 100을 곱하면 백분율이에요.'],
        ], isSale ? '할인 금액을 먼저 구하고, 처음 가격으로 나누어 보세요.' : '이자를 먼저 구하고, 맡긴 돈으로 나누어 보세요.'),
        steps: [
            { q: isSale ? '할인된 금액은 얼마일까요?' : '이자는 얼마일까요?', eq: isSale ? `${base} - ${other} = □` : `${other} - ${base} = □`, a: part, unit: '원', why: { _: '두 금액의 차를 구해요.' }, exp: `${part}원이에요.` },
            { q: '기준량은 무엇일까요?', choices: isSale ? ['처음 가격', '산 가격', '할인된 금액'] : ['맡긴 돈', '이자', '일 년 뒤의 돈'], a: isSale ? '처음 가격' : '맡긴 돈', why: { _: `${what}은 처음 금액에 대한 비율이에요.` }, exp: `${isSale ? '처음 가격' : '맡긴 돈'} ${base}원이 기준량이에요.` },
            { q: '비율에 100을 곱해 백분율로 나타내세요.', eq: `${part}/${base} × 100 = □`, a: percent, unit: '%', why: because(percent, [[decimal(percent, 2), '100을 곱하지 않았어요.']], `${base}원의 1%는 ${base / 100}원이에요. ${part}원에는 몇 번 들어갈까요?`), exp: `${percent}%예요.` },
        ],
        exp: `${part}/${base} = ${percent}/100이므로 ${percent}%예요.`,
    };
};

const lesson4 = {
    warm: [toPercent],
    explore: {
        say: '10000원짜리 인형이 있어요. 한 칸은 가격의 10%예요. 버튼을 눌러 30%를 할인해 보세요.', q: '깎은 금액은 모두 얼마인가요?',
        tap: { label: '10% 할인하기', n: 3, pic: (k) => percentBar(100 - 10 * k, { under: [[4, '0원'], [93, '10000원']] }) }, a: 3000, unit: '원',
        why: { 7000: '7000원은 남은 금액이에요. 하얗게 된 칸의 금액을 구해요.', 1000: '1000원은 한 칸의 금액이에요. 세 칸이 사라졌어요.', 30: '30은 %예요. 한 칸이 1000원이라는 것을 이용해 보세요.', _: '한 칸은 10000원의 10%인 1000원이에요.' }, exp: '1000원씩 3칸이라 3000원이에요.',
    },
    show: [
        { say: '할인은 값을 깎아 주는 거예요. 8000원짜리를 20% 할인하면 얼마를 깎을까요?', pic: percentBar(80, { under: [[4, '0원'], [94, '8000원']], over: [[80, '80%']] }), eq: '8000 × 20/100 = 1600' },
        { say: '처음 가격에서 할인 금액을 빼면 내야 할 돈이에요. 처음 가격의 80%와 같아요.', pic: percentBar(80, { under: [[4, '0원'], [94, '8000원']], over: [[80, '80%']], inside: '6400원' }), eq: '8000 - 1600 = 6400' },
        { say: '처음 가격에 대한 할인 금액의 비율을 할인율이라고 해요. 기준량은 늘 처음 가격이에요.', pic: formula([['할인율 =', ['할인 금액', '처음 가격']]]) },
        { say: '10000원짜리를 7500원에 샀다면 2500원을 깎은 거예요. 할인율은 25%예요.', pic: percentBar(75, { cells: 4, under: [[4, '0원'], [75, '7500원'], [95, '10000원']] }), eq: '2500/10000 = 25/100 = 25%' },
        { say: '은행에 돈을 맡기면 더 붙여 주는 돈이 이자예요. 맡긴 돈에 대한 이자의 비율이 이자율이에요.', pic: formula([['이자율 =', ['이자', '맡긴 돈']]]), eq: '1500/50000 = 3/100 = 3%' },
    ],
    make: [payFor, rateOf],
    types: ['g6-discount:2', 'g6-discount:3'],
    remember: '할인율은 처음 가격, 이자율은 맡긴 돈이 기준량이에요.',
};

// --- 5. Comparing with rates
const throwers = (r) => {
    const rows = r.until(() => r.pickN([10, 20, 25, 50], 2).map((all) => ({ all, hit: r.int(3, all - 1) })), ([x, y]) => x.hit / x.all !== y.hit / y.all && (x.hit - y.hit) * (x.hit / x.all - y.hit / y.all) < 0);
    const names = r.pickN(NAMES, 2);
    const rates = rows.map(({ all, hit }) => (hit * 100) / all);
    const best = rates[0] > rates[1] ? 0 : 1;
    const other = 1 - best;
    return {
        q: `${withParticle(names[0], '은')} 화살을 ${rows[0].all}번 쏘아 ${rows[0].hit}번 맞혔고, ${withParticle(names[1], '은')} ${rows[1].all}번 쏘아 ${rows[1].hit}번 맞혔어요. 맞힌 비율이 더 높은 사람은 누구일까요?`,
        choices: [...names, '두 사람이 같아요'], a: names[best], pic: strips(rows.map(({ all, hit }, i) => [names[i], all, hit])),
        why: { [names[other]]: `맞힌 횟수만 보면 ${rows[other].hit}번이 더 많아요. 그런데 쏜 횟수가 서로 달라요.`, _: '두 사람의 비율을 백분율로 바꾸어 보세요. 크기가 달라요.' },
        steps: [0, 1].map((i) => ({
            q: `${names[i]}의 맞힌 비율은 몇 %일까요?`, eq: `${rows[i].hit}/${rows[i].all} = □/100`, a: rates[i], unit: '%', why: because(rates[i], [[rows[i].hit, `기준량이 ${rows[i].all}이에요. 100으로 바꾸면 분자도 달라져요.`], [100 - rates[i], '맞히지 못한 비율이에요.']], `분모와 분자에 ${100 / rows[i].all}을 곱해요.`), exp: `${rates[i]}%예요.${i ? ' 이제 두 백분율을 견주어요.' : ''}`,
        })),
        exp: `${names[0]} ${rates[0]}%, ${names[1]} ${rates[1]}%예요. 비율이 더 높은 사람은 ${withParticle(names[best], '이에요')}.`,
    };
};
const cup = (x, name, all, syrup, max) => { const h = 34 + (76 * all) / max; const s = (h * syrup) / all; return [rect(x, 122 - h, 84, h - s, 'white'), rect(x, 122 - s, 84, s, 'b'), text(x + 42, 138, name, { size: 14, bold: true })]; };
const drinks = (r) => {
    const isSame = r.int(0, 3) === 0;
    const cups = r.until(() => r.pickN([100, 200, 250, 300, 400, 500], 2).map((all) => ({ all, syrup: (all * r.pick([10, 15, 20, 25, 30, 35, 40])) / 100 })), ([x, y]) => [x, y].every(({ syrup }) => Number.isInteger(syrup)) && (x.syrup / x.all === y.syrup / y.all) === isSame && (isSame || (x.syrup - y.syrup) * (x.syrup / x.all - y.syrup / y.all) < 0));
    const rates = cups.map(({ all, syrup }) => Math.round((syrup * 100) / all));
    const names = ['가', '나'];
    const right = isSame ? '진하기가 같아요' : names[rates[0] > rates[1] ? 0 : 1];
    const more = names[cups[0].syrup > cups[1].syrup ? 0 : 1];
    return {
        q: `포도 음료가 두 컵 있어요. 가 컵은 음료 ${cups[0].all}mL에 원액이 ${cups[0].syrup}mL, 나 컵은 음료 ${cups[1].all}mL에 원액이 ${cups[1].syrup}mL 들어 있어요. 어느 컵이 더 진할까요?`,
        choices: ['가', '나', '진하기가 같아요'], a: right, pic: draw(300, 150, [...cup(40, '가', cups[0].all, cups[0].syrup, Math.max(cups[0].all, cups[1].all)), ...cup(176, '나', cups[1].all, cups[1].syrup, Math.max(cups[0].all, cups[1].all))]),
        why: { ...(right === more ? {} : { [more]: '원액의 양만 견주었어요. 음료의 양도 서로 다르니 비율로 견주어요.' }), _: '음료 전체에 대한 원액의 비율을 두 컵 모두 백분율로 구해 보세요.' },
        steps: [0, 1].map((i) => ({ q: `${names[i]} 컵은 원액이 음료의 몇 %일까요?`, eq: `${cups[i].syrup}/${cups[i].all} × 100 = □`, a: rates[i], unit: '%', why: because(rates[i], [[cups[i].syrup, `원액의 양이에요. 음료 ${cups[i].all}mL가 기준량이에요.`]], `음료 ${cups[i].all}mL의 1%는 ${cups[i].all / 100}mL예요.`), exp: `${rates[i]}%예요.${i ? ' 이제 두 백분율을 견주어요.' : ''}` })),
        exp: `가 컵은 ${rates[0]}%, 나 컵은 ${rates[1]}%예요. ${isSame ? '비율이 같으니 진하기도 같아요.' : `비율이 높은 ${right} 컵이 더 진해요.`}`,
    };
};

const lesson5 = {
    warm: [toPercent],
    explore: {
        say: '민지는 20번 던져 12번, 준호는 10번 던져 7번 넣었어요. 누가 더 잘 넣었을까요?', q: '민지가 같은 솜씨로 10번만 던졌다면 몇 번 넣은 셈일까요?', pic: strips([['민지', 20, 12], ['준호', 10, 7]]), a: 6, unit: '번',
        why: { 2: '10을 빼면 안 돼요. 던진 횟수가 반이면 넣은 횟수도 반이에요.', 12: '12번은 20번 던졌을 때예요. 던진 횟수가 반이에요.', 7: '7번은 준호의 기록이에요.', _: '던진 횟수가 20번의 반이에요. 넣은 횟수도 반으로 나누어요.' }, exp: '10번이라면 민지는 6번, 준호는 7번이에요.',
    },
    show: [
        { say: '넣은 횟수만 보면 민지가 많아요. 하지만 던진 횟수가 달라서 그대로 견줄 수 없어요.', pic: grid([['이름', '던진 횟수', '넣은 횟수'], ['민지', '20', '12'], ['준호', '10', '7']], [80, 100, 100]) },
        { say: '기준량이 다를 때는 비율을 구해요. 백분율로 바꾸면 기준량이 모두 100이 되어 견주기 쉬워요.', pic: strips([['민지', 20, 12], ['준호', 10, 7]]), eq: '12/20 = 60%   7/10 = 70%' },
        { say: '70%가 60%보다 크니 준호의 비율이 더 높아요.', pic: percentBar(70, { over: [[60, '민지 60%']], under: [[70, '준호 70%']] }), eq: '60% < 70%' },
        { say: '백분율이 크다고 실제 양이 늘 많은 것은 아니에요. 20명의 50%는 10명, 40명의 30%는 12명이에요.', pic: strips([['1반', 20, 10], ['2반', 40, 12]], (all, hit) => `${all}명 중 ${hit}명`), eq: '50% → 10명   30% → 12명' },
    ],
    make: [throwers, drinks],
    types: ['g6-better-ratio:2', 'g6-better-ratio:3'],
    remember: '기준량이 다르면 비율을 구해서 견주어요. 백분율로 바꾸면 쉬워요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
