import { circle, curve, decimal, line, pic, poly, range, rect, sector, text } from '../kit.js';
import { span } from './pics2.js';

// n × 3.14, exactly
const pi = (n) => decimal(n * 314, 2);
const CM2 = 'cm²';
const turn = (cx, cy, r, deg) => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];

// One circle with its length written. across: the line is the whole way across.
const ring = ({ across, label, around, fill = 'white' }) => pic(250, around ? 168 : 146, [
    circle(125, 72, 62, fill, around ? 'bold' : 'line'), circle(125, 72, 2.5, 'dark'), line(across ? 63 : 125, 72, 187, 72, 'help'),
    text(across ? 125 : 156, 58, label, { size: 15 }), ...(around ? [text(125, 154, around, { size: 15 })] : []),
]);

// --- 1. 원주와 원주율
const rollPic = (k) => {
    const [d, x0, base] = [62, 40, 92];
    const x = x0 + (k * Math.PI * d) / 4;
    const mark = turn(x, base - d / 2, d / 2, 180 + k * 90);
    return pic(330, 128, [
        line(8, base, 322, base, 'thin'), circle(x, base - d / 2, d / 2, 'white'), line(x, base - d / 2, ...mark, 'thin'), circle(...mark, 4.5, 'mark'),
        ...(k ? [line(x0, base, x, base, 'bold')] : []),
        ...range(5).map((i) => line(x0 + i * d, base, x0 + i * d, base + 9)), ...range(4).map((i) => text(x0 + (i + 0.5) * d, base + 18, `지름 ${i + 1}`, { size: 12 })),
    ]);
};
const boundPic = (kind) => pic(190, 144, [
    ...(kind === 'square' ? [rect(35, 12, 120, 120, 'soft', 'bold'), circle(95, 72, 60, 'white'), line(35, 72, 155, 72, 'help'), text(95, 58, '지름', { size: 14 })]
        : [circle(95, 72, 60, 'white'), poly(range(6).map((i) => turn(95, 72, 60, 30 + i * 60)), 'soft', 'bold'), line(...turn(95, 72, 60, 270), ...turn(95, 72, 60, 90), 'help'), text(95, 58, '지름', { size: 14 })]),
]);
const guess = (r) => {
    const d = r.int(4, 30);
    const right = `${pi(d)}cm`;
    const [two, three, four] = [`${2 * d}cm`, `${3 * d}cm`, `${4 * d}cm`];
    return {
        q: `지름이 ${d}cm인 원의 원주로 알맞은 것은 무엇일까요?`, pic: ring({ across: true, label: `${d}cm` }), choices: r.shuffle([right, two, three, four]), a: right,
        why: { [two]: '지름을 따라 갔다가 돌아오는 길이예요. 둥글게 돌아가면 더 길어요.', [three]: '원 안에 그린 정육각형의 둘레와 같아요. 원주는 그보다 조금 더 길어요.', [four]: '원 밖에 그린 정사각형의 둘레와 같아요. 원주는 그보다 짧아요.' },
        steps: [
            { q: '지름의 3배는 몇 cm일까요?', eq: `${d} × 3 = □`, a: 3 * d, unit: 'cm', pic: boundPic('hexagon'), why: { _: `${d}을 3번 더한 것과 같아요.` }, exp: `안에 그린 정육각형의 둘레예요. 원주는 ${3 * d}cm보다 길어요.` },
            { q: '지름의 4배는 몇 cm일까요?', eq: `${d} × 4 = □`, a: 4 * d, unit: 'cm', pic: boundPic('square'), why: { _: `${d}을 4번 더한 것과 같아요.` }, exp: `밖에 그린 정사각형의 둘레예요. 원주는 ${4 * d}cm보다 짧아요.` },
        ],
        exp: `원주는 지름의 3배보다 조금 길어요. ${d} × 3.14 = ${pi(d)}이에요.`,
    };
};
const TRUE = ['원의 둘레를 원주라고 해요.', '원주는 지름의 약 3.14배예요.', '원이 커져도 원주율은 그대로예요.', '지름이 2배가 되면 원주도 2배가 돼요.', '원주를 지름으로 나누면 원주율이에요.'];
const FALSE = [
    ['큰 원일수록 원주율이 커요.', '원주가 커지면 지름도 똑같은 배만큼 커져요. 그래서 원주율은 늘 같아요.'],
    ['원주는 반지름의 약 3.14배예요.', '반지름이 아니라 지름의 약 3.14배예요. 반지름과 지름을 구별해요.'],
    ['원주는 지름의 꼭 3배예요.', '꼭 3배는 안에 그린 정육각형의 둘레예요. 원주는 그보다 조금 길어요.'],
    ['지름을 원주로 나누면 원주율이에요.', '거꾸로예요. 원주가 지름의 몇 배인지 알아보려면 원주를 지름으로 나누어요.'],
];
const pickTrue = (r) => {
    const right = r.shuffle(TRUE).slice(0, 2);
    const wrong = r.shuffle(FALSE).slice(0, 2);
    const d = r.int(3, 20);
    return {
        q: '원주와 원주율에 대해 옳은 것을 모두 고르세요.', input: 'pick', choices: r.shuffle([...right, ...wrong.map(([one]) => one)]), a: right,
        why: (key) => wrong.find(([one]) => key.includes(one))?.[1] ?? '옳은 것이 하나 더 있어요. 나머지도 읽어 보세요.',
        steps: [
            { q: `지름이 ${d}cm, 원주가 ${pi(d)}cm인 원이 있어요. 원주는 지름의 몇 배일까요?`, eq: `${pi(d)} ÷ ${d} = □`, a: '3.14', unit: '배', pic: ring({ across: true, label: `${d}cm`, around: `원주 ${pi(d)}cm` }), why: { _: `${d} × □ = ${pi(d)}을 떠올려 보세요. 3보다 조금 커요.` }, exp: '3.14배예요.' },
            { q: `지름이 2배인 ${2 * d}cm이면 원주도 2배인 ${pi(2 * d)}cm예요. 원주는 지름의 몇 배일까요?`, eq: `${pi(2 * d)} ÷ ${2 * d} = □`, a: '3.14', unit: '배', pic: ring({ across: true, label: `${2 * d}cm`, around: `원주 ${pi(2 * d)}cm` }), why: { '6.28': '지름도 원주도 2배가 되었어요. 나눈 값은 그대로예요.', _: '원주와 지름이 똑같이 2배가 되었어요. 앞의 계산과 견주어 보세요.' }, exp: '이번에도 3.14배예요. 원의 크기가 달라도 같아요.' },
        ],
        exp: '원주는 지름의 약 3.14배이고, 이 값은 원의 크기와 관계없이 같아요.',
    };
};
const lesson1 = {
    warm: [{ q: '반지름이 4cm인 원의 지름은 몇 cm일까요?', pic: ring({ label: '4cm' }), a: 8, unit: 'cm', why: { 2: '거꾸로 반을 했어요. 지름이 반지름보다 길어요.', 4: '4cm는 가운데에서 끝까지예요. 지름은 끝에서 끝까지예요.', _: '지름은 반지름이 두 개 이어진 길이예요.' }, exp: '4 × 2 = 8이에요.' }],
    explore: {
        say: '파란 점을 찍은 바퀴를 한 바퀴 굴려 보세요. 점이 다시 바닥에 닿을 때까지예요.', q: '한 바퀴 굴러간 길이는 지름의 몇 배쯤일까요?',
        tap: { label: '4분의 1바퀴 굴리기', n: 4, pic: rollPic },
        choices: ['2배보다 짧아요.', '3배보다 조금 길어요.', '4배와 같아요.'], a: '3배보다 조금 길어요.', why: { '2배보다 짧아요.': '굵은 선이 어느 눈금까지 왔는지 보세요. 2를 훨씬 지났어요.', '4배와 같아요.': '굵은 선이 네 번째 눈금까지는 가지 못했어요.' }, exp: '굵은 선이 지름 세 개를 조금 지나서 끝나요.',
    },
    show: [
        { say: '원의 둘레를 원주라고 해요. 바퀴가 한 바퀴 굴러간 길이가 바로 원주예요.', pic: ring({ across: true, label: '지름', around: '굵은 선: 원주' }) },
        { say: '원 안에 그린 정육각형은 한 변이 반지름과 같아서 둘레가 지름의 3배예요. 원주는 조금 더 길어요.', pic: boundPic('hexagon'), eq: '지름의 3배 < 원주' },
        { say: '원 밖에 그린 정사각형은 한 변이 지름과 같아서 둘레가 지름의 4배예요. 원주는 이보다 짧아요.', pic: boundPic('square'), eq: '원주 < 지름의 4배' },
        { say: '원주를 지름으로 나눈 값이 원주율이에요. 끝없이 이어지는 수라서 보통 3.14로 써요.', eq: '(원주율) = (원주) ÷ (지름)' },
        { say: '작은 원도 큰 원도 원주율은 같아요. 지름이 2배가 되면 원주도 2배가 되니까요.', pic: pic(330, 138, [circle(72, 72, 28, 'white'), line(44, 72, 100, 72, 'help'), text(72, 60, '10cm', { size: 13 }), text(72, 126, '원주 31.4cm', { size: 14 }), circle(228, 58, 54, 'white'), line(174, 58, 282, 58, 'help'), text(228, 46, '20cm', { size: 13 }), text(228, 126, '원주 62.8cm', { size: 14 })]), eq: '31.4 ÷ 10 = 3.14\n62.8 ÷ 20 = 3.14' },
    ],
    make: [guess, pickTrue],
    remember: '원주율은 원주를 지름으로 나눈 값이에요. 어떤 원이든 약 3.14로 같아요.',
};

// --- 2. 원주와 지름 구하기
const windPic = (v) => {
    const unit = 10.6;
    const r = (v * unit) / 2;
    const [cx, top] = [100, 12];
    const cy = top + r;
    const share = Math.min(1, 10 / v);
    const end = turn(cx, cy, r, 360 * share);
    return pic(330, 158, [
        circle(cx, cy, r, 'white', 'thin'), circle(cx, cy, 2.5, 'dark'),
        ...(share === 1 ? [circle(cx, cy, r, 'none', 'bold')] : [curve(`M${cx},${top} A${r},${r} 0 1 1 ${end[0].toFixed(1)},${end[1].toFixed(1)}`, 'none', 'bold')]),
        ...(v < 10 ? [line(cx, top, cx + (10 - v) * 3.14 * unit, top, 'bold'), text(cx + (10 - v) * 3.14 * unit + 8, top, '남은 실', { size: 13, anchor: 'start' })] : []),
        ...(v > 10 ? [text(cx + 60, top + 2, '모자라요', { size: 13, anchor: 'start' })] : []),
    ]);
};
const findAround = (r) => {
    const isRadius = r.bool();
    const given = isRadius ? r.int(2, 15) : r.int(3, 30);
    const d = isRadius ? given * 2 : given;
    return {
        q: `${isRadius ? '반지름' : '지름'}이 ${given}cm인 원의 원주는 몇 cm일까요? (원주율: 3.14)`, pic: ring({ across: !isRadius, label: `${given}cm` }), a: pi(d), unit: 'cm',
        why: {
            ...(isRadius ? { [pi(given)]: '반지름에 바로 곱했어요. 원주율은 지름에 곱해요. 지름부터 구해요.', [d]: '지름이에요. 여기에 원주율을 곱해요.' } : { [pi(given * 2)]: '주어진 길이가 이미 지름이에요. 2배 하지 않아요.' }),
            [3 * d]: '3이 아니라 3.14를 곱해요.', _: '원주는 지름 × 3.14예요. 지름이 몇 cm인지 먼저 확인해요.',
        },
        steps: [
            { q: '이 원의 지름은 몇 cm일까요?', a: d, unit: 'cm', why: { _: isRadius ? '반지름의 2배가 지름이에요.' : '그림에서 끝에서 끝까지 그은 선의 길이를 보세요.' }, exp: `지름은 ${d}cm예요.` },
            { q: '지름에 원주율을 곱하면 얼마일까요?', eq: `${d} × 3.14 = □`, a: pi(d), unit: 'cm', why: { _: `${d} × 314를 계산한 다음 소수점을 찍어요.` }, exp: `원주는 ${pi(d)}cm예요.` },
        ],
        exp: isRadius ? `${given} × 2 × 3.14 = ${pi(d)}이에요.` : `${d} × 3.14 = ${pi(d)}이에요.`,
    };
};
const findAcross = (r) => {
    const isRadius = r.bool();
    const d = isRadius ? r.int(2, 15) * 2 : r.int(3, 30);
    const answer = isRadius ? d / 2 : d;
    return {
        q: `원주가 ${pi(d)}cm인 원의 ${isRadius ? '반지름' : '지름'}은 몇 cm일까요? (원주율: 3.14)`, pic: ring({ across: !isRadius, label: '□cm', around: `원주 ${pi(d)}cm` }), a: answer, unit: 'cm',
        why: isRadius ? { [d]: '지름을 구했어요. 반지름은 지름의 반이에요.', [d * 2]: '지름을 구한 다음에는 2로 나누어요.', _: '원주를 3.14로 나누면 지름이에요. 거기서 반을 해요.' } : { [decimal(d * 5, 1)]: '반지름을 구했어요. 지름을 묻고 있어요.', _: '원주를 3.14로 나누면 지름이에요.' },
        steps: [
            { q: '지름을 □라고 하면 원주를 구하는 식이 이렇게 돼요. 지름은 몇 cm일까요?', eq: `□ × 3.14 = ${pi(d)}`, a: d, unit: 'cm', why: { _: `${pi(d)} ÷ 3.14를 계산해요. 두 수에 똑같이 100을 곱해 나누면 쉬워요.` }, exp: `${pi(d)} ÷ 3.14 = ${d}이에요.` },
            isRadius ? { q: '반지름은 몇 cm일까요?', eq: `${d} ÷ 2 = □`, a: answer, unit: 'cm', why: { _: '지름의 반이 반지름이에요.' }, exp: `반지름은 ${answer}cm예요.` }
                : { q: '맞는지 확인해 보아요. 구한 지름에 3.14를 곱하면 얼마일까요?', eq: `${d} × 3.14 = □`, a: pi(d), unit: 'cm', why: { _: `처음에 주어진 원주가 나와야 해요. ${d} × 3.14를 계산해요.` }, exp: '처음 원주와 같으니까 맞아요.' },
        ],
        exp: `${pi(d)} ÷ 3.14 = ${d}이에요.${isRadius ? ` 그 반은 ${answer}이에요.` : ''}`,
    };
};
const wheel = (r) => {
    const [d, n] = [r.pick([50, 60, 70, 80, 90]), r.int(2, 6)];
    const thing = r.pick(['굴렁쇠', '자전거 바퀴', '훌라후프']);
    return {
        q: `지름이 ${d}cm인 ${thing}를 ${n}바퀴 굴렸어요. 굴러간 거리는 몇 cm일까요? (원주율: 3.14)`, pic: ring({ across: true, label: `${d}cm` }), a: pi(d * n), unit: 'cm',
        why: { [pi(d)]: `한 바퀴 굴러간 거리예요. ${n}바퀴를 굴렸어요.`, [d * n]: '한 바퀴에 지름만큼이 아니라 원주만큼 굴러가요.', [pi(2 * d * n)]: '주어진 길이가 이미 지름이에요. 2배 하지 않아요.', _: '한 바퀴 굴러간 거리가 원주예요. 원주부터 구해 보세요.' },
        steps: [
            { q: '한 바퀴 굴러간 거리는 몇 cm일까요?', eq: `${d} × 3.14 = □`, a: pi(d), unit: 'cm', why: { _: '지름에 3.14를 곱해요.' }, exp: `한 바퀴에 원주 ${pi(d)}cm만큼 가요.` },
            { q: `${n}바퀴면 몇 cm일까요?`, eq: `${pi(d)} × ${n} = □`, a: pi(d * n), unit: 'cm', why: { _: `한 바퀴 거리를 ${n}배 해요.` }, exp: `${pi(d * n)}cm예요.` },
        ],
        exp: `${pi(d)} × ${n} = ${pi(d * n)}이에요.`,
    };
};
const lesson2 = {
    warm: [guess],
    explore: {
        say: '길이가 31.4cm인 실(굵은 선)로 원을 감아요. 원의 크기를 바꾸어 보세요.', q: '실이 남지도 모자라지도 않게 딱 한 바퀴 감기는 원의 지름은 몇 cm일까요?',
        slide: { min: 6, max: 13, start: 6, name: '지름', pic: windPic, label: (v) => `지름 ${v}cm` },
        a: 10, why: { _: '남은 실이 있으면 원을 더 크게, 모자라면 더 작게 해 보세요.' }, exp: '10 × 3.14 = 31.4라서 지름 10cm인 원에 딱 맞아요.',
    },
    show: [
        { say: '원주율은 원주를 지름으로 나눈 값이에요. 그래서 지름에 원주율을 곱하면 원주예요.', pic: ring({ across: true, label: '10cm', around: '원주 31.4cm' }), eq: '(원주) = (지름) × (원주율)' },
        { say: '반지름만 알 때는 먼저 2배 해서 지름을 구해요. 이것을 자주 빠뜨려요.', pic: ring({ label: '4cm' }), eq: '4 × 2 × 3.14 = 25.12' },
        { say: '거꾸로 원주를 알면 3.14로 나누어 지름을 구해요.', pic: ring({ across: true, label: '□cm', around: '원주 18.84cm' }), eq: '18.84 ÷ 3.14 = 6' },
        { say: '반지름을 물으면 지름의 반까지 구해야 끝이에요.', eq: '6 ÷ 2 = 3' },
        { say: '바퀴는 한 바퀴에 원주만큼 가요. 두 바퀴면 원주의 2배예요.', pic: rollPic(4), eq: '(굴러간 거리) = (원주) × (바퀴 수)' },
    ],
    make: [findAround, findAcross, wheel],
    remember: '원주는 지름 × 3.14예요. 거꾸로 지름은 원주 ÷ 3.14예요.',
};

// --- 3. 원의 넓이
// The circle cut into n pieces, and the pieces laid side by side
const cutPic = (n, { labels } = {}) => {
    const R = 48;
    const half = R * Math.sin(Math.PI / n);
    const h = R * Math.cos(Math.PI / n);
    const [cx, cy, x0, y0] = [56, 74, 116, 50];
    const style = n > 16 ? 'thin' : 'line';
    const at = (v) => v.toFixed(1);
    const arc = `A${R},${R} 0 0 1`;
    return pic(330, 132, [
        ...range(n).map((i) => sector(cx, cy, R, (360 / n) * i, (360 / n) * (i + 1), i < n / 2 ? 'soft' : 'a', style)),
        ...range(n).map((i) => {
            const x = x0 + half * (i + 1);
            return i % 2 ? curve(`M${at(x)},${at(y0 + h)} L${at(x - half)},${y0} ${arc} ${at(x + half)},${y0} Z`, 'a', style) : curve(`M${at(x)},${y0} L${at(x + half)},${at(y0 + h)} ${arc} ${at(x - half)},${at(y0 + h)} Z`, 'soft', style);
        }),
        ...(labels ? [span(x0 + half, x0 + half * (n + 1), y0 - 8), text(x0 + half * (n / 2 + 1), y0 - 24, labels[0], { size: 14 }), text(x0 + half * (n + 1) + 6, y0 + h / 2, labels[1], { size: 14, anchor: 'start' })] : []),
    ]);
};
const areaPic = (top, side) => pic(290, 112, [rect(24, 30, 176, 58, 'soft'), text(112, 15, top, { size: 14 }), text(208, 59, side, { size: 14, anchor: 'start' })]);
const areaOf = (r) => {
    const isRadius = r.bool();
    const radius = isRadius ? r.int(3, 12) : r.int(2, 12);
    const d = radius * 2;
    const answer = pi(radius * radius);
    return {
        q: `${isRadius ? `반지름이 ${radius}` : `지름이 ${d}`}cm인 원의 넓이는 몇 ${CM2}일까요? (원주율: 3.14)`, pic: ring({ across: !isRadius, label: `${isRadius ? radius : d}cm`, fill: 'soft' }), a: answer, unit: CM2,
        why: {
            [pi(d)]: '원주를 구했어요. 넓이는 반지름을 두 번 곱하고 3.14를 곱해요.',
            [pi(d * d)]: isRadius ? '지름을 두 번 곱했어요. 반지름을 두 번 곱해요.' : '지름을 그대로 두 번 곱했어요. 먼저 반으로 나누어 반지름을 구해요.',
            [radius * radius]: '3.14를 곱하지 않았어요. 이것은 반지름으로 만든 정사각형의 넓이예요.',
            [pi(radius)]: '반지름을 두 번 곱해야 해요.',
            _: `반지름 × 반지름 × 3.14예요. 반지름이 몇 cm인지 먼저 확인해요.`,
        },
        steps: [
            { q: '이 원의 반지름은 몇 cm일까요?', a: radius, unit: 'cm', why: { [d]: isRadius ? '지름을 구했어요. 반지름을 써요.' : '지름이에요. 반으로 나누어요.', _: '가운데에서 끝까지의 길이예요.' }, exp: `반지름은 ${radius}cm예요.` },
            { q: '반지름을 두 번 곱하면 얼마일까요?', eq: `${radius} × ${radius} = □`, a: radius * radius, why: { [d]: '2배가 아니에요. 같은 수를 두 번 곱해요.', _: `${radius}과 ${radius}을 곱해요.` }, exp: `${radius * radius}이에요.` },
            { q: '여기에 원주율을 곱하면 얼마일까요?', eq: `${radius * radius} × 3.14 = □`, a: answer, unit: CM2, why: { _: `${radius * radius} × 314를 계산한 다음 소수점을 찍어요.` }, exp: `넓이는 ${answer}${CM2}예요.` },
        ],
        exp: `${radius} × ${radius} × 3.14 = ${answer}이에요.`,
    };
};
const rectangle = (r) => {
    const radius = r.int(3, 12);
    const isWidth = r.bool();
    const answer = isWidth ? pi(radius) : radius;
    return {
        q: `반지름이 ${radius}cm인 원을 한없이 잘게 잘라 직사각형을 만들었어요. □는 몇 cm일까요? (원주율: 3.14)`, pic: areaPic(isWidth ? '□cm' : '원주의 반', isWidth ? `${radius}cm` : '□cm'), a: answer, unit: 'cm',
        why: isWidth ? { [pi(2 * radius)]: '원주 전체예요. 위와 아래에 반씩 놓이니까 가로는 원주의 반이에요.', [2 * radius]: '지름이에요. 가로는 둥근 부분이 놓인 길이예요.', _: '원주를 구한 다음 반으로 나누어요.' }
            : { [2 * radius]: '지름이에요. 조각의 뾰족한 끝에서 둥근 끝까지는 어떤 길이일까요?', _: '세로는 조각의 곧은 변이에요. 원에서 어떤 길이였는지 보세요.' },
        steps: isWidth ? [
            { q: '이 원의 원주는 몇 cm일까요?', eq: `${radius} × 2 × 3.14 = □`, a: pi(2 * radius), unit: 'cm', pic: ring({ label: `${radius}cm` }), why: { _: '지름에 3.14를 곱해요.' }, exp: `원주는 ${pi(2 * radius)}cm예요.` },
            { q: '가로에는 원주의 반이 놓여요. 몇 cm일까요?', eq: `${pi(2 * radius)} ÷ 2 = □`, a: answer, unit: 'cm', pic: cutPic(16, { labels: ['원주의 반', '반지름'] }), why: { _: '2로 나누어요.' }, exp: `가로는 ${answer}cm예요. 반지름 × 3.14와 같아요.` },
        ] : [
            { q: '직사각형의 세로는 원의 어떤 길이와 같을까요?', choices: ['반지름', '지름', '원주'], a: '반지름', pic: cutPic(16), why: { _: '조각 하나의 뾰족한 끝에서 둥근 끝까지의 길이를 보세요.' }, exp: '조각의 곧은 변은 반지름이에요.' },
            { q: '그러면 세로는 몇 cm일까요?', a: radius, unit: 'cm', pic: ring({ label: `${radius}cm` }), why: { _: '그림에 쓰인 반지름을 보세요.' }, exp: `세로는 ${radius}cm예요.` },
        ],
        exp: isWidth ? `원주의 반이에요. ${pi(2 * radius)} ÷ 2 = ${answer}이에요.` : `세로는 반지름과 같은 ${radius}cm예요.`,
    };
};
const lesson3 = {
    warm: [findAround],
    explore: {
        say: '원을 똑같이 잘라 위아래로 엇갈리게 붙였어요. 더 잘게 잘라 보세요.', q: '아주 잘게 자르면 어떤 모양에 가까워질까요?',
        tap: { label: '더 잘게 자르기', n: 3, pic: (k) => cutPic(4 * 2 ** k) },
        choices: ['삼각형', '직사각형', '원'], a: '직사각형', why: { 삼각형: '붙인 모양의 위와 아래가 어떻게 되어 가는지 보세요. 점점 곧아져요.', 원: '원을 잘라 옆으로 길게 붙였어요. 위아래의 선이 어떻게 되나요?' }, exp: '구불구불하던 위아래가 점점 곧은 선이 되어 가요.',
    },
    show: [
        { say: '잘라 붙여도 넓이는 그대로예요. 그래서 이 직사각형의 넓이가 원의 넓이예요.', pic: cutPic(32) },
        { say: '둥근 부분이 위와 아래에 반씩 놓였어요. 가로는 원주의 반, 세로는 반지름이에요.', pic: cutPic(16, { labels: ['원주의 반', '반지름'] }) },
        { say: '원주는 반지름 × 2 × 3.14예요. 그 반인 가로는 반지름 × 3.14예요.', pic: areaPic('반지름 × 3.14', '반지름'), eq: '(원의 넓이) = 반지름 × 반지름 × 3.14' },
        { say: '반지름으로 만든 정사각형의 3배보다 조금 넓은 셈이에요.', pic: pic(200, 146, [circle(100, 73, 64, 'white'), rect(100, 9, 64, 64, 'a'), text(132, 42, '25cm²', { size: 14 }), text(132, 86, '5cm', { size: 14 })]), eq: '5 × 5 × 3.14 = 78.5' },
        { say: '지름이 주어지면 먼저 반으로 나누어요. 지름을 두 번 곱하면 4배나 커져요.', pic: ring({ across: true, label: '8cm', fill: 'soft' }), eq: '8 ÷ 2 = 4\n4 × 4 × 3.14 = 50.24' },
    ],
    make: [areaOf, rectangle],
    remember: '원의 넓이는 반지름 × 반지름 × 3.14예요. 지름이 주어지면 반으로 나눈 다음 곱해요.',
};

// --- 4. 여러 가지 원의 넓이
const twoPic = (k) => pic(330, 152, [
    circle(62, 76, 34, 'white'), rect(62, 42, 34, 34, 'a'), text(62, 126, '작은 원', { size: 14 }),
    ...(k ? [circle(212, 72, 68, 'white'), ...range(4).map((i) => rect(212 + (i % 2) * 34, 4 + Math.floor(i / 2) * 34, 34, 34, 'a')), text(300, 138, '큰 원', { size: 14 })] : [text(212, 76, '눌러 보세요', { size: 14 })]),
]);
const partPic = (share, label) => (share === 2
    ? pic(250, 124, [sector(125, 92, 78, -90, 90, 'soft'), line(125, 92, 203, 92, 'help'), circle(125, 92, 2.5, 'dark'), text(164, 108, label, { size: 15 })])
    : pic(210, 140, [sector(50, 112, 96, 0, 90, 'soft'), line(50, 112, 146, 112, 'help'), text(98, 127, label, { size: 15 })]));
const partOf = (r) => {
    const share = r.pick([2, 4]);
    const radius = share === 4 ? r.int(2, 8) * 2 : r.int(2, 14);
    const name = share === 2 ? '원의 반' : '원의 1/4';
    const whole = pi(radius * radius);
    const answer = decimal((radius * radius * 314) / share, 2);
    return {
        q: `${name}만큼 색칠했어요. 색칠한 부분의 넓이는 몇 ${CM2}일까요? (원주율: 3.14)`, pic: partPic(share, `${radius}cm`), a: answer, unit: CM2,
        why: { [pi(radius * 2)]: '원주를 구했어요. 넓이는 반지름을 두 번 곱해요.', [whole]: '원 전체의 넓이예요. 색칠한 부분은 그 일부예요.', [decimal((radius * 2 * 314) / share, 2)]: '둘레로 계산했어요. 넓이는 반지름을 두 번 곱해요.', _: '원 전체의 넓이를 구한 다음 몇 분의 몇인지 생각해요.' },
        steps: [
            { q: `원 전체의 넓이는 몇 ${CM2}일까요?`, eq: `${radius} × ${radius} × 3.14 = □`, a: whole, unit: CM2, why: { _: `${radius} × ${radius}부터 계산하고 3.14를 곱해요.` }, exp: `원 전체는 ${whole}${CM2}예요.` },
            { q: `색칠한 부분은 ${name}만큼이에요. 몇 ${CM2}일까요?`, eq: `${whole} ÷ ${share} = □`, a: answer, unit: CM2, why: { _: `원 전체를 ${share}로 나누어요.` }, exp: `${answer}${CM2}예요.` },
        ],
        exp: `${radius} × ${radius} × 3.14 ÷ ${share} = ${answer}이에요.`,
    };
};
const cutOut = (r) => {
    if (r.bool()) {
        const radius = r.int(2, 10);
        const d = radius * 2;
        const [box, hole] = [d * d, pi(radius * radius)];
        const answer = decimal(box * 100 - radius * radius * 314, 2);
        return {
            q: `한 변이 ${d}cm인 정사각형에서 가장 큰 원을 오려 냈어요. 색칠한 남은 부분의 넓이는 몇 ${CM2}일까요? (원주율: 3.14)`, pic: pic(210, 158, [rect(40, 8, 124, 124, 'soft'), circle(102, 70, 62, 'white'), text(102, 146, `${d}cm`, { size: 15 })]), a: answer, unit: CM2,
            why: { [hole]: '오려 낸 원의 넓이예요. 남은 부분을 구해요.', [box]: '정사각형 전체의 넓이예요. 원만큼 빼요.', _: '정사각형의 넓이에서 원의 넓이를 빼요. 원의 지름은 정사각형의 한 변과 같아요.' },
            steps: [
                { q: `정사각형의 넓이는 몇 ${CM2}일까요?`, eq: `${d} × ${d} = □`, a: box, unit: CM2, why: { _: '한 변을 두 번 곱해요.' }, exp: `${box}${CM2}예요.` },
                { q: `원의 반지름은 ${d} ÷ 2 = ${radius}(cm)예요. 원의 넓이는 몇 ${CM2}일까요?`, eq: `${radius} × ${radius} × 3.14 = □`, a: hole, unit: CM2, why: { [pi(d * d)]: '지름이 아니라 반지름을 두 번 곱해요.', _: `${radius} × ${radius}부터 계산해요.` }, exp: `${hole}${CM2}예요.` },
                { q: '정사각형에서 원을 빼면 얼마일까요?', eq: `${box} - ${hole} = □`, a: answer, unit: CM2, why: { _: '자연수를 소수 둘째 자리까지 있는 수로 생각하고 빼요.' }, exp: `남은 부분은 ${answer}${CM2}예요.` },
            ],
            exp: `${box} - ${hole} = ${answer}이에요.`,
        };
    }
    const [small, big] = r.until(() => [r.int(2, 7), r.int(4, 10)], ([a, b]) => b - a >= 2 && a / b >= 0.35);
    const [outer, inner] = [pi(big * big), pi(small * small)];
    const answer = pi(big * big - small * small);
    const R = 66;
    return {
        q: `큰 원에서 작은 원을 오려 냈어요. 색칠한 부분의 넓이는 몇 ${CM2}일까요? (원주율: 3.14)`, a: answer, unit: CM2,
        pic: pic(260, 144, [circle(82, 72, R, 'soft'), circle(82, 72, (R * small) / big, 'white'), line(82, 72, 82 + (R * small) / big, 72, 'help'), line(82, 72, ...turn(82, 72, R, 0), 'help'), circle(82, 72, 2.5, 'dark'), text(158, 56, '반지름', { size: 13, anchor: 'start', bold: true }), text(158, 78, `큰 원 ${big}cm`, { size: 13, anchor: 'start' }), text(158, 98, `작은 원 ${small}cm`, { size: 13, anchor: 'start' })]),
        why: { [pi(2 * (big - small))]: '원주로 계산했어요. 넓이는 반지름을 두 번 곱해요.', [pi((big - small) ** 2)]: '반지름끼리 뺀 다음 두 번 곱했어요. 두 원의 넓이를 따로 구해서 빼요.', [outer]: '큰 원의 넓이예요. 오려 낸 만큼 빼요.', [inner]: '오려 낸 작은 원의 넓이예요.', _: '큰 원의 넓이에서 작은 원의 넓이를 빼요.' },
        steps: [
            { q: `큰 원의 넓이는 몇 ${CM2}일까요?`, eq: `${big} × ${big} × 3.14 = □`, a: outer, unit: CM2, why: { _: `${big} × ${big}부터 계산해요.` }, exp: `${outer}${CM2}예요.` },
            { q: `작은 원의 넓이는 몇 ${CM2}일까요?`, eq: `${small} × ${small} × 3.14 = □`, a: inner, unit: CM2, why: { _: `${small} × ${small}부터 계산해요.` }, exp: `${inner}${CM2}예요.` },
            { q: '큰 원에서 작은 원을 빼면 얼마일까요?', eq: `${outer} - ${inner} = □`, a: answer, unit: CM2, why: { _: '소수점의 자리를 맞추어 빼요.' }, exp: `${answer}${CM2}예요.` },
        ],
        exp: `${outer} - ${inner} = ${answer}이에요.`,
    };
};
const grow = (r) => {
    const [a, k] = [r.int(2, 6), r.int(2, 5)];
    const b = a * k;
    return {
        q: `반지름이 ${a}cm인 원과 ${b}cm인 원이 있어요. 큰 원의 넓이는 작은 원의 넓이의 몇 배일까요?`, a: k * k, unit: '배',
        why: { [k]: `반지름이 ${k}배예요. 넓이는 반지름을 두 번 곱하니까 더 많이 커져요.`, [2 * k]: `${k}을 2배 하지 않아요. ${k}배가 두 번 곱해져요.`, _: '두 원의 반지름을 각각 두 번 곱해서 견주어 보세요.' },
        steps: [
            { q: '작은 원의 반지름을 두 번 곱하면 얼마일까요?', eq: `${a} × ${a} = □`, a: a * a, why: { _: '같은 수를 두 번 곱해요.' }, exp: `${a * a}이에요.` },
            { q: '큰 원의 반지름을 두 번 곱하면 얼마일까요?', eq: `${b} × ${b} = □`, a: b * b, why: { _: '같은 수를 두 번 곱해요.' }, exp: `${b * b}이에요.` },
            { q: `둘 다 3.14를 곱하면 넓이예요. ${b * b}은 ${a * a}의 몇 배일까요?`, eq: `${b * b} ÷ ${a * a} = □`, a: k * k, unit: '배', why: { _: `${a * a} × □ = ${b * b}을 떠올려 보세요.` }, exp: `${k * k}배예요. ${k}배가 두 번 곱해졌어요.` },
        ],
        exp: `반지름이 ${k}배이면 넓이는 ${k} × ${k} = ${k * k}(배)예요.`,
    };
};
const lesson4 = {
    warm: [areaOf],
    explore: {
        say: '반지름이 2배인 원을 옆에 그려 보세요. 색칠한 것은 반지름으로 만든 정사각형이에요.', q: '큰 원의 색칠한 정사각형은 작은 원의 정사각형 몇 개와 같을까요?',
        tap: { label: '반지름을 2배로', n: 1, pic: twoPic },
        a: 4, unit: '개', why: { 2: '옆으로도 2배, 위로도 2배예요. 큰 원의 칸을 모두 세어 보세요.', _: '큰 원 안의 색칠한 칸을 모두 세어 보세요.' }, exp: '가로도 세로도 2배라 4개예요. 원의 넓이도 4배예요.',
    },
    show: [
        { say: '반지름이 2배가 되면 원주는 2배, 넓이는 4배가 돼요. 반지름을 두 번 곱하니까요.', pic: twoPic(1), eq: '2 × 2 × 3.14 = 12.56\n4 × 4 × 3.14 = 50.24' },
        { say: '반원의 넓이는 원 전체의 넓이를 구한 다음 2로 나누어요.', pic: partPic(2, '10cm'), eq: '10 × 10 × 3.14 ÷ 2 = 157' },
        { say: '원을 똑같이 넷으로 나눈 하나는 4로 나누어요.', pic: partPic(4, '10cm'), eq: '10 × 10 × 3.14 ÷ 4 = 78.5' },
        { say: '오려 내고 남은 부분은 전체에서 빼요. 원의 지름이 정사각형의 한 변과 같아요.', pic: pic(210, 158, [rect(40, 8, 124, 124, 'soft'), circle(102, 70, 62, 'white'), text(102, 146, '10cm', { size: 15 })]), eq: '100 - 78.5 = 21.5' },
        { say: '모양이 달라도 아는 원의 넓이를 더하거나 빼거나 나누면 구할 수 있어요.', eq: '전체를 구하고 → 나누거나 빼기' },
    ],
    make: [partOf, cutOut, grow],
    remember: '원 전체의 넓이를 먼저 구해요. 일부는 나누고, 오려 낸 것은 빼요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
