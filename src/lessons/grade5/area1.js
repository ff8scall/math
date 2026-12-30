import { grid, line, pic, poly, range, rect, text } from '../kit.js';
import { board, corner, seg, shape, slide, tag, turn } from './pics1.js';

const isEven = (n) => n % 2 === 0;

// --- 1. 둘레
const rectLabelled = (w, h, { unit = 'cm', ask, tall = `${h}${unit}` } = {}) => {
    const scale = Math.min(200 / w, 110 / h);
    const [pw, ph] = [w * scale, h * scale];
    return pic(300, ph + 44, [
        rect(40, 10, pw, ph, 'soft'), text(40 + pw / 2, ph + 28, ask === 'w' ? '?' : `${w}${unit}`, { size: 16, bold: ask === 'w' }),
        text(50 + pw, 10 + ph / 2, ask === 'h' ? '?' : tall, { size: 16, anchor: 'start', bold: ask === 'h' }),
    ]);
};
const rectAround = (r) => {
    const [w, h] = r.until(() => [r.int(4, 15), r.int(3, 12)], ([a, b]) => a > b && a <= b * 3 && a * b !== 2 * (a + b));
    const total = 2 * (w + h);
    return {
        q: '직사각형의 둘레는 몇 cm일까요?', pic: rectLabelled(w, h), a: total, unit: 'cm',
        why: {
            [w + h]: '두 변만 더했어요. 마주 보는 두 변도 있어요. 한 바퀴를 돌아 보세요.',
            [w * h]: '가로와 세로를 곱했어요. 둘레는 가장자리 길이를 더한 거예요.',
            [2 * w + h]: '변 하나를 빠뜨렸어요. 변은 모두 4개예요.', [w + 2 * h]: '변 하나를 빠뜨렸어요. 변은 모두 4개예요.',
            _: '가로 2개와 세로 2개를 모두 더해 보세요.',
        },
        steps: [
            { q: '가로와 세로를 한 번씩 더하면 몇 cm일까요?', eq: `${w} + ${h} = □`, a: w + h, unit: 'cm', why: { _: '가로 하나와 세로 하나만 더해요.' }, exp: `${w} + ${h} = ${w + h}이에요. 둘레의 절반이에요.` },
            { q: '가로와 세로는 두 번씩 있어요. 둘레는 몇 cm일까요?', eq: `${w + h} × 2 = □`, a: total, unit: 'cm', why: { _: `${w + h}을 두 번 더해요.` }, exp: `(${w} + ${h}) × 2 = ${total}이에요.` },
        ],
        exp: `(${w} + ${h}) × 2 = ${total}이에요.`,
    };
};
const regular = (cx, cy, radius, n) => poly(range(n).map((i) => { const a = (2 * Math.PI * (i + (n % 2 ? 0 : 0.5))) / n; return [cx + radius * Math.sin(a), cy - radius * Math.cos(a)]; }), 'soft');
const rhombusAt = (cx, cy, p, q) => poly([[cx, cy - q], [cx + p, cy], [cx, cy + q], [cx - p, cy]], 'soft');
const POLYGONS = [[3, '정삼각형'], [4, '마름모'], [5, '정오각형'], [6, '정육각형'], [8, '정팔각형']];
const equalSides = (r) => {
    const [n, name] = r.pick(POLYGONS);
    const side = r.until(() => r.int(3, 15), (v) => v !== n);
    const drawn = name === '마름모' ? rhombusAt(130, 70, 80, 56) : regular(130, 76, 64, n);
    return {
        q: `${name}의 둘레는 몇 cm일까요?`, pic: pic(300, 170, [drawn, text(130, 156, `한 변 ${side}cm`, { size: 16 })]), a: side * n, unit: 'cm',
        why: {
            [side + n]: '더하지 않아요. 같은 길이의 변이 여러 개 있어요.',
            [side * (n - 1)]: '변을 하나 빠뜨렸어요. 변의 수를 다시 세어 보세요.', [side * (n + 1)]: '변을 하나 더 세었어요. 변의 수를 다시 세어 보세요.',
            [side]: '변 하나의 길이예요. 모든 변을 더해요.',
            _: '변이 몇 개인지 세고, 한 변의 길이를 그만큼 곱해 보세요.',
        },
        steps: [
            { q: `${name}의 변은 몇 개일까요?`, a: n, unit: '개', why: { _: '한 변에 표시를 하고 돌아가며 세어 보세요.' }, exp: `변 ${n}개의 길이가 모두 같아요.` },
            { q: `${side}cm가 ${n}개면 모두 몇 cm일까요?`, eq: `${side} × ${n} = □`, a: side * n, unit: 'cm', why: { _: `${side}을 ${n}번 더한 값이에요.` }, exp: `${side} × ${n} = ${side * n}이에요.` },
        ],
        exp: `길이가 같은 변이 ${n}개라서 ${side} × ${n} = ${side * n}이에요.`,
    };
};
const missingSide = (r) => {
    const [w, h] = r.until(() => [r.int(5, 14), r.int(3, 11)], ([a, b]) => a > b && a <= b * 3);
    const total = 2 * (w + h);
    return {
        q: `둘레가 ${total}cm인 직사각형이에요. 세로는 몇 cm일까요?`, pic: rectLabelled(w, h, { ask: 'h' }), a: h, unit: 'cm',
        why: {
            [total - w]: `가로를 한 번만 뺐어요. 둘레에는 가로도 세로도 두 번씩 들어 있어요.`,
            [total - 2 * w]: '세로 두 개를 합한 길이예요. 하나의 길이를 구해요.',
            [w + h]: '가로와 세로를 더한 길이예요. 여기에서 가로를 빼요.',
            _: '둘레의 절반은 가로와 세로를 한 번씩 더한 길이예요.',
        },
        steps: [
            { q: '가로와 세로를 한 번씩 더한 길이는 몇 cm일까요?', eq: `${total} ÷ 2 = □`, a: w + h, unit: 'cm', why: { _: '둘레를 반으로 나누어 보세요.' }, exp: `${total} ÷ 2 = ${w + h}이에요.` },
            { q: '거기에서 가로를 빼면 몇 cm일까요?', eq: `${w + h} - ${w} = □`, a: h, unit: 'cm', why: { _: `${w + h}에서 ${w}을 빼 보세요.` }, exp: `세로는 ${h}cm예요.` },
        ],
        exp: `${total} ÷ 2 = ${w + h}, ${w + h} - ${w} = ${h}이에요.`,
    };
};
const walkPic = (k) => {
    const points = [[1, 1], [6, 1], [6, 4], [1, 4], [1, 1]];
    const names = [[3.5, 1, 0, 14], [6, 2.5, 22, 0], [3.5, 4, 0, -13], [1, 2.5, -20, 0]];
    return board(8, 5, (at) => [
        shape(at, points.slice(0, 4), 'soft', 'line'), range(k).map((i) => [seg(at, points[i], points[i + 1], 'bold'), tag(at, names[i], isEven(i) ? '5cm' : '3cm', { dx: names[i][2], dy: names[i][3] })]),
        tag(at, points[k], '🐜', { size: 20 }),
    ], { lines: false, c: 30 });
};
const lesson1 = {
    warm: [{ q: '3cm, 5cm, 4cm 끈을 겹치지 않게 이으면 모두 몇 cm일까요?', eq: '3 + 5 + 4 = □', a: 12, unit: 'cm', why: { 60: '곱하지 않아요. 이어 붙이면 길이를 더해요.', _: '세 길이를 차례로 더해 보세요.' }, exp: '3 + 5 + 4 = 12예요.' }],
    explore: {
        say: '개미가 직사각형의 가장자리를 한 바퀴 돌아요. 단추를 눌러 걷게 해 보세요.', q: '개미가 한 바퀴를 돌면 모두 몇 cm를 걸을까요?',
        tap: { label: '한 변 걷기', n: 4, pic: walkPic }, a: 16, unit: 'cm',
        why: { 8: '두 변만 더했어요. 한 바퀴는 네 변이에요.', 15: '곱하지 않아요. 걸은 길이를 더해요.', 13: '변 하나를 빠뜨렸어요. 네 변을 모두 더해요.', _: '5cm, 3cm, 5cm, 3cm를 모두 더해 보세요.' }, exp: '5 + 3 + 5 + 3 = 16이에요.',
    },
    show: [
        { say: '도형의 가장자리를 한 바퀴 돈 길이를 둘레라고 해요.', pic: walkPic(4), eq: '5 + 3 + 5 + 3 = 16' },
        { say: '직사각형은 마주 보는 변의 길이가 같아요. 가로와 세로를 더해 2배 하면 빨라요.', pic: walkPic(2), eq: '(5 + 3) × 2 = 16' },
        { say: '정육각형처럼 변의 길이가 모두 같으면 한 변의 길이에 변의 수를 곱해요.', pic: pic(300, 156, [regular(150, 68, 60, 6), text(150, 144, '한 변 4cm', { size: 15 })]), eq: '4 × 6 = 24' },
        { say: '마름모도 네 변의 길이가 모두 같아요. 한 변의 길이에 4를 곱해요.', pic: pic(300, 144, [rhombusAt(150, 60, 80, 50), text(150, 130, '한 변 7cm', { size: 15 })]), eq: '7 × 4 = 28' },
        { say: '평행사변형은 직사각형처럼 마주 보는 두 변이 같아요. 다른 두 변을 더해 2배 해요.', pic: pic(300, 134, [poly([[80, 14], [260, 14], [210, 100], [30, 100]], 'soft'), text(120, 118, '9cm', { size: 15 }), text(246, 64, '5cm', { size: 15, anchor: 'start' })]), eq: '(9 + 5) × 2 = 28' },
    ],
    make: [rectAround, equalSides, missingSide],
    types: ['g5-perimeter:1'],
    remember: '둘레는 가장자리를 한 바퀴 돈 길이예요. 직사각형의 둘레는 (가로 + 세로) × 2예요.',
};

// --- 2. 1cm²와 직사각형의 넓이
const tiles = (w, h, made = h, { unit = 'cm', cell = 32 } = {}) => {
    const c = Math.min(cell, 240 / w, 170 / h);
    return pic(w * c + 90, h * c + 34, [
        grid(10, 6, c, made, w, { soft: () => true }), rect(10, 6, w * c, h * c, 'none'),
        text(10 + (w * c) / 2, h * c + 22, `${w}${unit}`, { size: 15 }), text(w * c + 18, 6 + (h * c) / 2, `${h}${unit}`, { size: 15, anchor: 'start' }),
    ]);
};
const rectArea = (r) => {
    const [w, h] = r.until(() => [r.int(3, 12), r.int(3, 9)], ([a, b]) => a !== b && a * b !== 2 * (a + b) && a <= b * 3);
    return {
        q: '직사각형의 넓이는 몇 cm²일까요?', pic: rectLabelled(w, h), a: w * h, unit: 'cm²',
        why: {
            [2 * (w + h)]: '둘레를 구했어요. 넓이는 안에 1cm² 조각이 몇 개 들어가는지예요.',
            [w + h]: '더하지 않아요. 한 줄에 몇 개씩 몇 줄인지 생각해요.',
            [w * h * 2]: '2를 곱할 필요가 없어요. 조각은 한 번만 세어요.',
            _: `1cm² 조각이 한 줄에 ${w}개씩 ${h}줄 들어가요.`,
        },
        steps: [
            { q: '1cm² 조각이 한 줄에 몇 개 들어갈까요?', a: w, unit: '개', pic: tiles(w, h, 1), why: { _: `가로가 ${w}cm예요. 한 변이 1cm인 조각을 놓아요.` }, exp: `한 줄에 ${w}개예요.` },
            { q: '그런 줄이 몇 줄 들어갈까요?', a: h, unit: '줄', pic: tiles(w, h), why: { _: `세로가 ${h}cm예요.` }, exp: `${h}줄이에요.` },
            { q: '조각은 모두 몇 개일까요?', eq: `${w} × ${h} = □`, a: w * h, unit: '개', why: { _: `${w}개씩 ${h}줄이에요.` }, exp: `${w * h}개니까 넓이는 ${w * h}cm²예요.` },
        ],
        exp: `${w} × ${h} = ${w * h}이에요. 그래서 넓이는 ${w * h}cm²예요.`,
    };
};
const areaBack = (r) => {
    const [w, h] = r.until(() => [r.int(4, 12), r.int(3, 9)], ([a, b]) => a !== b && a <= b * 3);
    const area = w * h;
    return {
        q: `넓이가 ${area}cm²인 직사각형이에요. 세로는 몇 cm일까요?`, pic: rectLabelled(w, h, { ask: 'h' }), a: h, unit: 'cm',
        why: { [area - w]: '빼지 않아요. 가로와 무엇을 곱하면 넓이가 될까요?', [w]: '이미 나온 가로예요. 세로를 구해요.', _: `${w} × 세로 = ${area}이에요. 거꾸로 나누어 보세요.` },
        steps: [
            { q: '직사각형의 넓이를 구하는 식은 무엇일까요?', choices: r.shuffle(['가로 × 세로', '가로 + 세로', '(가로 + 세로) × 2']), a: '가로 × 세로', why: { _: '한 줄의 조각 수에 줄의 수를 곱해요.' }, exp: `그래서 ${w} × 세로 = ${area}이에요.` },
            { q: '빈칸에 알맞은 수는 무엇일까요?', eq: `${w} × □ = ${area}`, a: h, why: { _: `${area} ÷ ${w}을 계산해 보세요.` }, exp: `${area} ÷ ${w} = ${h}이에요.` },
        ],
        exp: `${w} × ${h} = ${area}이니까 세로는 ${h}cm예요.`,
    };
};
// 4 is left out: its area and its perimeter are the same number
const squareArea = (r) => {
    const side = r.pick([3, 5, 6, 7, 8, 9, 10, 11, 12]);
    return {
        q: '정사각형의 넓이는 몇 cm²일까요?', pic: pic(300, 156, [rect(95, 10, 110, 110, 'soft'), text(150, 139, `${side}cm`, { size: 16 })]), a: side * side, unit: 'cm²',
        why: {
            [side * 2]: `2를 곱하지 않아요. ${side}개씩 ${side}줄이에요.`,
            [side * 4]: '둘레를 구했어요. 넓이는 안에 1cm² 조각이 몇 개 들어가는지예요.',
            [side]: '한 줄에 놓이는 조각의 수예요. 줄이 여러 개 있어요.',
            _: `정사각형은 가로와 세로가 같아요. 1cm² 조각이 한 줄에 ${side}개씩 ${side}줄 들어가요.`,
        },
        steps: [
            { q: `가로가 ${side}cm인 정사각형이에요. 세로는 몇 cm일까요?`, a: side, unit: 'cm', why: { _: '정사각형은 네 변의 길이가 모두 같아요.' }, exp: `가로와 세로가 모두 ${side}cm예요.` },
            { q: '가로와 세로를 곱하면 넓이는 얼마일까요?', eq: `${side} × ${side} = □`, a: side * side, unit: 'cm²', pic: tiles(side, side), why: { [side * 2]: '더하지 않고 곱해요.', _: `${side}개씩 ${side}줄이에요.` }, exp: `넓이는 ${side * side}cm²예요.` },
        ],
        exp: `한 변을 두 번 곱해요. ${side} × ${side} = ${side * side}이에요.`,
    };
};
const lesson2 = {
    warm: [rectAround],
    explore: {
        say: '한 변이 1cm인 정사각형 조각으로 직사각형을 채워요. 한 줄씩 놓아 보세요.', q: '조각은 모두 몇 개 들어갈까요?',
        tap: { label: '한 줄 놓기', n: 3, pic: (k) => tiles(5, 3, k, { cell: 36 }) }, a: 15, unit: '개',
        why: { 16: '둘레를 구했어요. 안에 놓인 조각을 세어 보세요.', 8: '더하지 않아요. 5개씩 3줄이에요.', _: '한 줄에 몇 개씩 몇 줄인지 세어 보세요.' }, exp: '5개씩 3줄이라 15개예요.',
    },
    show: [
        { say: '한 변이 1cm인 정사각형의 넓이를 1cm²라 쓰고, 1 제곱센티미터라고 읽어요.', pic: pic(300, 110, [rect(110, 10, 64, 64, 'soft'), text(142, 42, '1cm²', { size: 16 }), text(142, 90, '1cm', { size: 14 }), text(182, 42, '1cm', { size: 14, anchor: 'start' })]) },
        { say: '1cm² 조각이 15개 들어가니까 이 직사각형의 넓이는 15cm²예요.', pic: tiles(5, 3, 3, { cell: 36 }), eq: '넓이: 15cm²' },
        { say: '하나씩 세지 않아도 돼요. 한 줄의 수는 가로, 줄의 수는 세로와 같아요.', pic: tiles(5, 3, 3, { cell: 36 }), eq: '가로 × 세로 = 5 × 3 = 15' },
        { say: '정사각형은 가로와 세로가 같아요. 한 변의 길이를 두 번 곱해요.', pic: tiles(4, 4, 4, { cell: 30 }), eq: '4 × 4 = 16' },
        { say: '두 직사각형은 둘레가 모두 16cm예요. 하지만 넓이는 달라요. 둘레와 넓이는 다른 거예요.', pic: pic(330, 128, [grid(12, 10, 24, 3, 5, { soft: () => true }), grid(194, 10, 24, 4, 4, { soft: () => true }), text(72, 98, '15cm²', { size: 14 }), text(242, 120, '16cm²', { size: 14 })]) },
    ],
    make: [rectArea, squareArea, areaBack],
    types: ['g5-area-unit:1'],
    remember: '넓이는 1cm² 조각이 몇 개 들어가는지예요. 직사각형의 넓이는 가로 × 세로예요.',
};

// --- 3. 넓이의 단위
const bigSquare = (inside, side) => pic(300, 176, [rect(90, 10, 130, 130, 'soft'), range(9, 1).map((i) => [line(90 + 13 * i, 10, 90 + 13 * i, 140, 'thin'), line(90, 10 + 13 * i, 220, 10 + 13 * i, 'thin')]), rect(120, 60, 70, 30, 'white', 'none'), text(155, 76, inside, { size: 18, bold: true }), text(155, 158, side, { size: 14 })]);
const plainSquare = (inside, side) => pic(300, 150, [rect(95, 8, 112, 112, 'soft'), text(151, 64, inside, { size: 20, bold: true }), text(151, 137, side, { size: 15 }), text(216, 64, side, { size: 15, anchor: 'start' })]);
const convert = (r) => {
    const n = r.int(2, 9);
    const [isKm, isDown] = [r.bool(), r.bool()];
    const [big, small, side, times] = isKm ? ['km²', 'm²', 1000, 1000000] : ['m²', 'cm²', 100, 10000];
    const [len, short] = isKm ? ['km', 'm'] : ['m', 'cm'];
    const a = isDown ? n : n * times;
    return {
        q: '빈칸에 알맞은 수를 쓰세요.', eq: isDown ? `${n * times}${small} = □${big}` : `${n}${big} = □${small}`, a,
        why: {
            [isDown ? (n * times) / side : n * side]: `1${len}는 ${side}${short}지만 넓이는 가로와 세로가 모두 ${side}배예요. ${side}을 두 번 곱해요.`,
            [isDown ? n * 10 : (n * times) / 10]: '0의 수를 다시 세어 보세요.', [isDown ? n * 100 : n * times * 10]: '0의 수를 다시 세어 보세요.',
            _: `1${big}는 한 변이 ${side}${short}인 정사각형이에요. ${side} × ${side}부터 구해 보세요.`,
        },
        steps: [
            { q: `1${len}는 몇 ${short}일까요?`, eq: `1${len} = □${short}`, a: side, unit: short, why: { _: isKm ? '1km는 1000m예요.' : '1m는 100cm예요.' }, exp: `한 변이 ${side}${short}인 정사각형을 생각해요.` },
            { q: `1${big}는 몇 ${small}일까요?`, eq: `${side} × ${side} = □`, a: times, unit: small, why: { [side]: '가로 한 줄만 세었어요. 줄이 여러 개 있어요.', [side * 2]: '더하지 않고 곱해요.', _: `${side}개씩 ${side}줄이에요. 0을 모두 붙여 보세요.` }, exp: `1${big} = ${times}${small}예요.` },
            isDown
                ? { q: `${n * times}에는 ${times}이 몇 번 들어 있을까요?`, a: n, unit: '번', why: { _: '두 수의 0을 똑같이 지우고 견주어 보세요.' }, exp: `그래서 ${n}${big}예요.` }
                : { q: `${n}${big}는 1${big}의 ${n}배예요. 몇 ${small}일까요?`, eq: `${times} × ${n} = □`, a, unit: small, why: { _: `${times}에 ${n}을 곱해요.` }, exp: `${n}${big} = ${n * times}${small}예요.` },
        ],
        exp: `1${big} = ${times}${small}라서 ${n}${big} = ${n * times}${small}예요.`,
    };
};
const roomArea = (r) => {
    const [w, h] = r.until(() => [r.int(2, 9), r.int(2, 8)], ([a, b]) => a !== b && a <= b * 3 && b <= a * 2);
    const place = r.pick(['꽃밭', '텃밭', '마당']);
    return {
        q: `직사각형 모양 ${place}의 넓이는 몇 m²일까요?`, pic: rectLabelled(w, h, { tall: `${h * 100}cm`, unit: 'm' }), a: w * h, unit: 'm²',
        why: {
            [w * h * 100]: '두 길이의 단위가 달라요. cm를 m로 바꾼 다음 곱해 보세요.',
            [2 * (w + h)]: '둘레를 구했어요. 넓이는 가로와 세로를 곱해요.', [w + h]: '더하지 않아요. 넓이는 가로와 세로를 곱해요.',
            _: `${h * 100}cm가 몇 m인지 먼저 바꾸어 보세요.`,
        },
        steps: [
            { q: `${h * 100}cm는 몇 m일까요?`, eq: `${h * 100}cm = □m`, a: h, unit: 'm', why: { _: '100cm가 1m예요.' }, exp: `${h * 100}cm = ${h}m예요. 이제 단위가 같아요.` },
            { q: '가로와 세로를 곱하면 얼마일까요?', eq: `${w} × ${h} = □`, a: w * h, why: { _: `한 변이 1m인 정사각형이 ${w}개씩 ${h}줄이에요.` }, exp: `넓이는 ${w * h}m²예요.` },
        ],
        exp: `${h * 100}cm = ${h}m이고 ${w} × ${h} = ${w * h}이에요. 그래서 넓이는 ${w * h}m²예요.`,
    };
};
const lesson3 = {
    warm: [rectArea],
    explore: {
        say: '한 변이 1m인 돗자리로 방바닥을 덮어요. 한 줄씩 깔아 보세요.', q: '돗자리는 모두 몇 장 필요할까요?',
        tap: { label: '돗자리 한 줄 깔기', n: 3, pic: (k) => tiles(4, 3, k, { unit: 'm', cell: 42 }) }, a: 12, unit: '장',
        why: { 7: '더하지 않아요. 4장씩 3줄이에요.', 14: '둘레를 구했어요. 깔린 돗자리를 세어 보세요.', _: '한 줄에 몇 장씩 몇 줄인지 세어 보세요.' }, exp: '4장씩 3줄이라 12장이에요.',
    },
    show: [
        { say: '방처럼 넓은 곳은 한 변이 1m인 정사각형으로 재요. 1m²라 쓰고 1 제곱미터라고 읽어요.', pic: plainSquare('1m²', '1m') },
        { say: '1m는 100cm예요. 1m² 안에는 1cm² 조각이 100개씩 100줄 들어가요.', pic: bigSquare('1m²', '100cm (눈금 한 칸은 10cm)'), eq: '1m² = 10000cm²' },
        { say: '1m가 100cm라고 1m²도 100cm²인 것은 아니에요. 100cm²는 겨우 한 칸이에요.', pic: pic(300, 176, [bigSquare('1m²', '색칠한 한 칸이 100cm²').items, rect(90, 10, 13, 13, 'mark')]), eq: '10cm × 10cm = 100cm²' },
        { say: '도시처럼 아주 넓은 곳은 한 변이 1km인 정사각형으로 재요. 1 제곱킬로미터라고 읽어요.', pic: plainSquare('1km²', '1km'), eq: '1km² = 1000000m²' },
        { say: '공책은 cm², 교실은 m², 제주도는 km²로 나타내면 수가 알맞아요.', eq: '공책 cm²   교실 m²   제주도 km²' },
    ],
    make: [convert, roomArea],
    types: ['g5-area-unit:2'],
    remember: '1m²는 100 × 100 = 10000cm²예요. 넓이를 구할 때는 길이의 단위를 먼저 맞춰요.',
};

// --- 4. 평행사변형
// [shift, height, slanted side]: right-angled triangles with whole sides
const SLANTS = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13]];
const slanted = (b, h, s) => [[1, 1], [1 + b, 1], [1 + b + s, 1 + h], [1 + s, 1 + h]];
const heightLine = (at, x, h, value, { foot = 1, dx = 6 } = {}) => [seg(at, [x, 1], [x, 1 + h], 'dash'), corner(at, [x, 1], foot), ...(value ? [tag(at, [x, 1 + h / 2], value, { dx, anchor: dx > 0 ? 'start' : 'end' })] : [])];
const paraGrid = (r) => {
    const [b, h, s] = r.until(() => [r.int(3, 8), r.int(2, 6), r.int(1, 3)], ([x, y]) => x !== y && x * y !== 2 * (x + y));
    const [w, tall] = [b + s + 2, h + 2];
    const plain = (at) => shape(at, slanted(b, h, s));
    const moved = board(w, tall, (at) => [shape(at, [[1 + s, 1], [1 + b, 1], [1 + b + s, 1 + h], [1 + s, 1 + h]]), shape(at, [[1 + b, 1], [1 + b + s, 1], [1 + b + s, 1 + h]], 'a'), shape(at, [[1, 1], [1 + s, 1], [1 + s, 1 + h]], 'none', 'dash')]);
    return {
        q: '모눈 한 칸은 1cm예요. 평행사변형의 넓이는 몇 cm²일까요?', a: b * h, unit: 'cm²',
        pic: board(w, tall, plain, { help: (at) => heightLine(at, 1 + s, h) }),
        why: {
            [(b + s) * h]: '바깥의 빈 곳까지 세었어요. 밑변의 길이는 아래 변의 칸 수예요.',
            [2 * (b + h)]: '둘레처럼 더했어요. 넓이는 밑변과 높이를 곱해요.', [b + h]: '더하지 않아요. 밑변과 높이를 곱해요.',
            [(b * h) / 2]: '반으로 나누지 않아요. 잘라 옮기면 직사각형 하나가 그대로 돼요.',
            _: '아래 변의 칸 수와, 아래에서 위까지 곧게 센 칸 수를 찾아보세요.',
        },
        steps: [
            { q: '밑변은 몇 cm일까요?', a: b, unit: 'cm', pic: board(w, tall, (at) => [plain(at), seg(at, [1, 1], [1 + b, 1], 'help')]), why: { [b + s]: '비스듬히 나간 곳은 빼요. 아래 변만 세어요.', _: '표시한 아래 변의 칸을 세어 보세요.' }, exp: `밑변은 ${b}cm예요.` },
            { q: '높이는 몇 cm일까요?', a: h, unit: 'cm', pic: board(w, tall, (at) => [plain(at), heightLine(at, 1 + s, h)]), why: { _: '점선을 따라 아래에서 위까지 곧게 세어 보세요.' }, exp: `높이는 ${h}cm예요.` },
            { q: '왼쪽 삼각형을 오른쪽으로 옮겼어요. 직사각형의 넓이는 얼마일까요?', eq: `${b} × ${h} = □`, a: b * h, unit: 'cm²', pic: moved, why: { _: `한 줄에 ${b}칸씩 ${h}줄이에요.` }, exp: '모양만 바뀌고 넓이는 그대로예요.' },
        ],
        exp: `밑변 ${b}cm, 높이 ${h}cm라서 ${b} × ${h} = ${b * h}이에요.`,
    };
};
const paraLabelled = (r) => {
    const [s, h, side] = r.pick(SLANTS);
    const b = r.until(() => r.int(Math.max(5, s), 14), (v) => v !== h && v !== side);
    const figure = board(b + s + 4, h + 2, (at) => [shape(at, slanted(b, h, s)), heightLine(at, 1 + s, h, `${h}cm`), tag(at, [1 + b / 2, 1], `${b}cm`, { dy: 14 }), tag(at, [1 + b + s / 2, 1 + h / 2], `${side}cm`, { dx: 10, dy: 6, anchor: 'start' })], { lines: false, c: Math.min(24, 300 / (b + s + 4), 180 / (h + 2)), below: 8 });
    return {
        q: '평행사변형의 넓이는 몇 cm²일까요?', a: b * h, unit: 'cm²', pic: figure,
        why: {
            [b * side]: `${side}cm는 비스듬한 변이에요. 높이는 밑변과 직각으로 만나는 길이예요.`,
            [2 * (b + side)]: '둘레를 구했어요. 넓이는 밑변과 높이를 곱해요.',
            [(b * h) / 2]: '반으로 나누지 않아요. 잘라 옮기면 직사각형이 돼요.',
            [b * h * side]: '세 길이를 모두 곱하지 않아요. 밑변과 높이만 써요.',
            _: '직각 표시가 있는 점선이 높이예요. 밑변과 높이를 곱해 보세요.',
        },
        steps: [
            { q: '높이는 어느 것일까요?', choices: r.shuffle([`${h}cm`, `${side}cm`]), a: `${h}cm`, why: { _: '비스듬한 변은 높이가 아니에요. 직각 표시를 찾아보세요.' }, exp: `밑변과 직각으로 만나는 ${h}cm가 높이예요.` },
            { q: '밑변과 높이를 곱하면 얼마일까요?', eq: `${b} × ${h} = □`, a: b * h, unit: 'cm²', why: { _: `${b}을 ${h}번 더한 값이에요.` }, exp: `넓이는 ${b * h}cm²예요.` },
        ],
        exp: `밑변 × 높이 = ${b} × ${h} = ${b * h}이에요. ${side}cm는 쓰지 않아요.`,
    };
};
const cutPara = (k) => board(10, 6, (at) => {
    const left = [[1, 1], [3, 1], [3, 5]];
    return [
        shape(at, [[3, 1], [7, 1], [9, 5], [3, 5]]),
        k ? shape(at, left, 'none', 'dash') : [],
        shape(at, slide(left, [0, 0, 3, 6][k]), 'a', 'line'), k === 1 ? seg(at, [3, 1], [3, 5], 'help') : [],
    ];
});
const lesson4 = {
    warm: [rectArea],
    explore: {
        say: '기울어진 평행사변형이에요. 왼쪽 삼각형을 잘라 오른쪽으로 옮겨 보세요.', q: '옮겨서 만든 직사각형의 넓이는 몇 cm²일까요? 모눈 한 칸은 1cm예요.',
        tap: { label: '삼각형 잘라 옮기기', n: 3, pic: cutPara }, a: 24, unit: 'cm²',
        why: { 32: '점선으로 비어 있는 곳은 빼요. 직사각형의 가로를 다시 세어 보세요.', 20: '둘레예요. 안의 칸 수를 구해요.', 10: '더하지 않아요. 가로와 세로를 곱해요.', _: '한 줄에 몇 칸씩 몇 줄인지 세어 보세요.' }, exp: '가로 6cm, 세로 4cm인 직사각형이 되어 6 × 4 = 24예요.',
    },
    show: [
        { say: '평행사변형에서 평행한 두 변을 밑변이라고 해요. 두 밑변 사이의 거리가 높이예요.', pic: board(10, 6, (at) => [shape(at, slanted(6, 4, 2)), heightLine(at, 3, 4, '높이'), tag(at, [4, 1], '밑변', { dy: 13 }), tag(at, [6, 5], '밑변', { dy: -11 })], { lines: false }) },
        { say: '높이를 따라 잘라서 옮기면 직사각형이 돼요. 넓이는 그대로예요.', pic: cutPara(2) },
        { say: '직사각형의 가로는 밑변, 세로는 높이와 같아요. 그래서 밑변과 높이를 곱해요.', pic: cutPara(3), eq: '밑변 × 높이 = 6 × 4 = 24' },
        { say: '비스듬한 변은 높이가 아니에요. 높이는 밑변과 직각으로 만나야 해요.', pic: board(12, 6, (at) => [shape(at, slanted(5, 4, 3)), heightLine(at, 4, 4, '4cm'), tag(at, [3.5, 1], '5cm', { dy: 13 }), tag(at, [7.5, 3], '5cm (높이 아님)', { dx: 8, anchor: 'start', size: 13 })], { lines: false }), eq: '5 × 4 = 20 (○)   5 × 5 (×)' },
        { say: '밑변과 높이가 같으면 얼마나 기울었든 넓이가 같아요. 셋 다 12cm²예요.', pic: board(15, 6, (at) => [[1, 0], [5, 1], [9.5, 2.5]].map(([x, s]) => shape(at, [[x, 1], [x + 3, 1], [x + 3 + s, 5], [x + s, 5]]))), eq: '3 × 4 = 12' },
    ],
    make: [paraGrid, paraLabelled],
    types: ['g5-slant-area:1'],
    remember: '평행사변형을 잘라 옮기면 직사각형이 돼요. 넓이는 밑변 × 높이예요. 높이는 밑변과 직각인 길이예요.',
};

// --- 5. 삼각형
// The same shape turned half round and put against the side from p to q
const twin = (points, p, q, angle = 180) => points.map((point) => turn(point, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], angle));
const pairTriangle = (b, h, s) => { const t = [[1, 1], [1 + b, 1], [1 + s, 1 + h]]; return { t, copy: twin(t, t[1], t[2]) }; };
const triGrid = (r) => {
    const [b, h, s] = r.until(() => [r.int(3, 8), r.int(2, 6), r.int(0, 8)], ([x, y, z]) => isEven(x * y) && x !== y && z <= x && x * y !== 2 * (x + y));
    const { t, copy } = pairTriangle(b, h, s);
    const [w, tall] = [b + 2, h + 2];
    return {
        q: '모눈 한 칸은 1cm예요. 삼각형의 넓이는 몇 cm²일까요?', a: (b * h) / 2, unit: 'cm²',
        pic: board(w, tall, (at) => shape(at, t), { help: (at) => heightLine(at, 1 + s, h, null, { foot: s === b ? -1 : 1 }) }),
        why: {
            [b * h]: '똑같은 삼각형 두 개를 붙인 평행사변형의 넓이예요. 하나의 넓이를 구해요.',
            [(b * h) / 4]: '2로 두 번 나누었어요. 한 번만 나누어요.', [b + h]: '더하지 않아요. 밑변과 높이를 곱한 다음을 생각해요.',
            _: '밑변과 높이의 칸 수를 세어 곱하고, 반으로 나누어 보세요.',
        },
        steps: [
            { q: '밑변은 몇 cm일까요?', a: b, unit: 'cm', pic: board(w, tall, (at) => [shape(at, t), seg(at, t[0], t[1], 'help')]), why: { _: '표시한 아래 변의 칸을 세어 보세요.' }, exp: `밑변은 ${b}cm예요.` },
            { q: '높이는 몇 cm일까요?', a: h, unit: 'cm', pic: board(w, tall, (at) => [shape(at, t), heightLine(at, 1 + s, h, null, { foot: s === b ? -1 : 1 })]), why: { _: '꼭대기에서 밑변까지 곧게 내린 점선을 세어 보세요.' }, exp: `높이는 ${h}cm예요.` },
            { q: '똑같은 삼각형을 하나 더 붙였어요. 평행사변형의 넓이는 얼마일까요?', eq: `${b} × ${h} = □`, a: b * h, unit: 'cm²', pic: board(b + s + 2, tall, (at) => [shape(at, t), shape(at, copy, 'a')]), why: { _: '평행사변형의 넓이는 밑변 × 높이예요.' }, exp: '삼각형 두 개의 넓이예요.' },
            { q: '삼각형 하나의 넓이는 얼마일까요?', eq: `${b * h} ÷ 2 = □`, a: (b * h) / 2, unit: 'cm²', why: { _: `${b * h}을 똑같이 둘로 나누어요.` }, exp: `삼각형 하나는 ${(b * h) / 2}cm²예요.` },
        ],
        exp: `밑변 ${b}cm, 높이 ${h}cm라서 ${b} × ${h} ÷ 2 = ${(b * h) / 2}이에요.`,
    };
};
const triLabelled = (r) => {
    const [s, h, side] = r.pick(SLANTS);
    const b = r.until(() => r.int(Math.max(5, s + 2), 16), (v) => isEven(v * h) && v !== side && v !== h);
    return {
        q: '삼각형의 넓이는 몇 cm²일까요?', a: (b * h) / 2, unit: 'cm²',
        pic: board(b + 4, h + 2, (at) => [shape(at, slide([[1, 1], [1 + b, 1], [1 + s, 1 + h]], 2)), heightLine(at, 3 + s, h, `${h}cm`), tag(at, [3 + b / 2, 1], `${b}cm`, { dy: 14 }), tag(at, [3 + s / 2, 1 + h / 2], `${side}cm`, { dx: -10, dy: -6, anchor: 'end' })], { lines: false, c: Math.min(26, 300 / (b + 4), 180 / (h + 2)), below: 8 }),
        why: {
            [b * h]: '2로 나누는 것을 빠뜨렸어요. 삼각형은 평행사변형의 반이에요.',
            [(b * side) / 2]: `${side}cm는 비스듬한 변이에요. 밑변과 직각으로 만나는 길이를 찾아요.`,
            [b * side]: `비스듬한 변을 썼고, 2로 나누지도 않았어요. 직각 표시를 찾아보세요.`,
            _: '밑변과 높이를 찾아 곱하고 2로 나누어 보세요.',
        },
        steps: [
            { q: '높이는 어느 것일까요?', choices: r.shuffle([`${h}cm`, `${side}cm`]), a: `${h}cm`, why: { _: '비스듬한 변은 높이가 아니에요. 직각 표시를 찾아보세요.' }, exp: `꼭짓점에서 밑변에 직각으로 내린 ${h}cm가 높이예요.` },
            { q: '밑변과 높이를 곱하면 얼마일까요?', eq: `${b} × ${h} = □`, a: b * h, why: { _: `${b}과 ${h}을 곱해요.` }, exp: '삼각형 두 개로 만든 평행사변형의 넓이예요.' },
            { q: '삼각형은 그 반이에요. 넓이는 얼마일까요?', eq: `${b * h} ÷ 2 = □`, a: (b * h) / 2, unit: 'cm²', why: { _: `${b * h}을 둘로 똑같이 나누어요.` }, exp: `${b * h} ÷ 2 = ${(b * h) / 2}이에요.` },
        ],
        exp: `밑변 × 높이 ÷ 2 = ${b} × ${h} ÷ 2 = ${(b * h) / 2}이에요.`,
    };
};
const joinTriangles = (k) => board(12, 6, (at) => {
    const { t, copy } = pairTriangle(6, 4, 2);
    return [shape(at, t), k ? shape(at, slide(copy, [0, 3, 1.5, 0][k]), 'a') : []];
});
const lesson5 = {
    warm: [paraGrid],
    explore: {
        say: '똑같은 삼각형을 하나 더 만들어 거꾸로 돌려 붙여 보세요.', q: '붙인 평행사변형의 넓이는 24cm²예요. 삼각형 하나의 넓이는 몇 cm²일까요?',
        tap: { label: '돌린 삼각형 붙이기', n: 3, pic: joinTriangles }, a: 12, unit: 'cm²',
        why: { 24: '24cm²는 삼각형 두 개의 넓이예요.', 48: '2를 곱하지 않아요. 두 개로 나누어야 해요.', _: '똑같은 삼각형이 몇 개 모였는지 보세요.' }, exp: '똑같은 삼각형이 2개라서 24 ÷ 2 = 12예요.',
    },
    show: [
        { say: '삼각형의 한 변을 밑변으로 정하면, 마주 보는 꼭짓점에서 밑변에 직각으로 내린 길이가 높이예요.', pic: board(9, 6, (at) => [shape(at, pairTriangle(6, 4, 2).t), heightLine(at, 3, 4, '높이'), tag(at, [4, 1], '밑변', { dy: 13 })], { lines: false }) },
        { say: '똑같은 삼각형 두 개를 붙이면 평행사변형이 돼요. 밑변과 높이는 그대로예요.', pic: joinTriangles(3), eq: '6 × 4 = 24' },
        { say: '삼각형은 그 반이에요. 그래서 밑변과 높이를 곱하고 2로 나누어요.', pic: joinTriangles(0), eq: '6 × 4 ÷ 2 = 12' },
        { say: '높이의 반에서 잘라 돌려 붙여도 평행사변형이 돼요. 밑변은 그대로이고 높이만 반이에요.', pic: board(10, 6, (at) => [shape(at, [[1, 1], [7, 1], [5, 3], [2, 3]]), shape(at, [[2, 3], [5, 3], [3, 5]], 'none', 'dash'), shape(at, twin([[2, 3], [5, 3], [3, 5]], [7, 1], [3, 5]), 'a')]), eq: '6 × 2 = 12' },
        { say: '높이가 삼각형 밖에 있을 수도 있어요. 밑변을 길게 늘여서 직각으로 재요.', pic: board(9, 6, (at) => [shape(at, [[1, 1], [5, 1], [7, 5]]), seg(at, [5, 1], [8, 1], 'dash'), heightLine(at, 7, 4, '4cm'), tag(at, [3, 1], '4cm', { dy: 13 })], { lines: false }), eq: '4 × 4 ÷ 2 = 8' },
        { say: '밑변과 높이가 같으면 모양이 달라도 넓이가 같아요. 셋 다 8cm²예요.', pic: board(16, 6, (at) => [[1, 0], [6, 2], [11, 4]].map(([x, s]) => shape(at, [[x, 1], [x + 4, 1], [x + s, 5]]))), eq: '4 × 4 ÷ 2 = 8' },
    ],
    make: [triGrid, triLabelled],
    types: ['g5-slant-area:3'],
    remember: '똑같은 삼각형 두 개가 평행사변형이에요. 삼각형의 넓이는 밑변 × 높이 ÷ 2예요.',
};

// --- 6. 사다리꼴
const trapezoid = (a, b, h, s) => [[1, 1], [1 + b, 1], [1 + s + a, 1 + h], [1 + s, 1 + h]];
const trapGrid = (r) => {
    const [a, b, h, s] = r.until(() => [r.int(2, 5), r.int(3, 8), r.int(2, 6), r.int(0, 3)], ([x, y, z, m]) => x < y && isEven((x + y) * z) && x + m <= y);
    const t = trapezoid(a, b, h, s);
    const copy = twin(t, t[1], t[2]);
    const [w, tall] = [b + 2, h + 2];
    const plain = (at) => shape(at, t);
    const two = (a + b) * h;
    return {
        q: '모눈 한 칸은 1cm예요. 사다리꼴의 넓이는 몇 cm²일까요?', a: two / 2, unit: 'cm²', pic: board(w, tall, plain, { help: (at) => heightLine(at, 1 + s, h) }),
        why: {
            [two]: '똑같은 사다리꼴 두 개의 넓이예요. 하나의 넓이를 구해요.',
            [b * h]: '아랫변만 썼어요. 위쪽은 더 좁아요. 윗변도 필요해요.', [a * h]: '윗변만 썼어요. 아래쪽은 더 넓어요. 아랫변도 필요해요.',
            [(b * h) / 2]: '아랫변으로 만든 삼각형만 셌어요. 윗변도 더해요.', [a + b + h]: '모두 더하지 않아요. 윗변과 아랫변을 더한 것에 높이를 곱해요.',
            _: '윗변과 아랫변을 더하고, 높이를 곱한 다음 2로 나누어 보세요.',
        },
        steps: [
            { q: '윗변과 아랫변을 더하면 몇 cm일까요?', a: a + b, unit: 'cm', pic: board(w, tall, (at) => [plain(at), seg(at, t[0], t[1], 'help'), seg(at, t[2], t[3], 'help')]), why: { [a]: '윗변만 세었어요. 아랫변도 더해요.', [b]: '아랫변만 세었어요. 윗변도 더해요.', _: '표시한 위아래 두 변의 칸을 세어 더해요.' }, exp: `${a} + ${b} = ${a + b}이에요.` },
            { q: '높이는 몇 cm일까요?', a: h, unit: 'cm', pic: board(w, tall, (at) => [plain(at), heightLine(at, 1 + s, h)]), why: { _: '점선을 따라 곧게 세어 보세요.' }, exp: `높이는 ${h}cm예요.` },
            { q: '똑같은 사다리꼴을 돌려 붙였어요. 평행사변형의 넓이는 얼마일까요?', eq: `${a + b} × ${h} = □`, a: two, unit: 'cm²', pic: board(a + b + s + 2, tall, (at) => [plain(at), shape(at, copy, 'a')]), why: { _: `밑변이 ${a + b}cm, 높이가 ${h}cm인 평행사변형이에요.` }, exp: '사다리꼴 두 개의 넓이예요.' },
            { q: '사다리꼴 하나의 넓이는 얼마일까요?', eq: `${two} ÷ 2 = □`, a: two / 2, unit: 'cm²', why: { _: `${two}을 둘로 똑같이 나누어요.` }, exp: `사다리꼴 하나는 ${two / 2}cm²예요.` },
        ],
        exp: `(${a} + ${b}) × ${h} ÷ 2 = ${two / 2}이에요.`,
    };
};
const trapLabelled = (r) => {
    const [s, h, side] = r.pick(SLANTS);
    const [a, b] = r.until(() => [r.int(3, 9), r.int(s + 4, 16)], ([x, y]) => x + s <= y && isEven((x + y) * h) && x !== h && y !== h && x !== side && y !== side);
    const two = (a + b) * h;
    return {
        q: '사다리꼴의 넓이는 몇 cm²일까요?', a: two / 2, unit: 'cm²',
        pic: board(b + 5, h + 2, (at) => [shape(at, slide(trapezoid(a, b, h, s), 2)), heightLine(at, 3 + s, h, `${h}cm`), tag(at, [3 + b / 2, 1], `${b}cm`, { dy: 14 }), tag(at, [3 + s + a / 2, 1 + h], `${a}cm`, { dy: -11 }), tag(at, [3 + s / 2, 1 + h / 2], `${side}cm`, { dx: -10, dy: -6, anchor: 'end' })], { lines: false, c: Math.min(24, 300 / (b + 5), 176 / (h + 2)), below: 8 }),
        why: {
            [two]: '2로 나누는 것을 빠뜨렸어요. 두 개를 붙인 평행사변형의 반이에요.',
            [((a + b) * side) / 2]: `${side}cm는 비스듬한 변이에요. 직각 표시가 있는 높이를 찾아요.`,
            [b * h]: '아랫변만 썼어요. 윗변도 더해요.', [a * h]: '윗변만 썼어요. 아랫변도 더해요.', [(a * b * h) / 2]: '윗변과 아랫변은 곱하지 않고 더해요.',
            [a + (b * h) / 2]: '윗변과 아랫변을 먼저 더해야 해요. ( )로 묶어서 생각해요.',
            _: '(윗변 + 아랫변) × 높이 ÷ 2에 알맞은 수를 넣어 보세요.',
        },
        steps: [
            { q: '윗변과 아랫변을 더하면 몇 cm일까요?', eq: `${a} + ${b} = □`, a: a + b, unit: 'cm', why: { _: '평행한 위아래 두 변을 더해요.' }, exp: `${a} + ${b} = ${a + b}이에요.` },
            { q: '높이는 어느 것일까요?', choices: r.shuffle([`${h}cm`, `${side}cm`]), a: `${h}cm`, why: { _: '비스듬한 변은 높이가 아니에요. 직각 표시를 찾아보세요.' }, exp: `높이는 ${h}cm예요.` },
            { q: '더한 길이에 높이를 곱하고 2로 나누면 얼마일까요?', eq: `${a + b} × ${h} ÷ 2 = □`, a: two / 2, unit: 'cm²', why: { [two]: '2로 나누는 것이 남았어요.', _: `${a + b} × ${h}부터 계산해요.` }, exp: `${a + b} × ${h} ÷ 2 = ${two / 2}이에요.` },
        ],
        exp: `(${a} + ${b}) × ${h} ÷ 2 = ${two / 2}이에요.`,
    };
};
const T = trapezoid(3, 5, 4, 1);
const joinTrapezoids = (k) => board(13, 6, (at) => [shape(at, T), k ? shape(at, slide(twin(T, T[1], T[2]), [0, 2.5, 1.2, 0][k]), 'a') : []]);
const lesson6 = {
    warm: [triGrid],
    explore: {
        say: '이번에는 사다리꼴이에요. 똑같은 것을 하나 더 만들어 돌려 붙여 보세요.', q: '붙이면 넓이가 32cm²인 평행사변형이 돼요. 사다리꼴 하나의 넓이는 몇 cm²일까요?',
        tap: { label: '돌린 사다리꼴 붙이기', n: 3, pic: joinTrapezoids }, a: 16, unit: 'cm²',
        why: { 32: '32cm²는 사다리꼴 두 개의 넓이예요.', 64: '2를 곱하지 않아요. 두 개로 나누어야 해요.', _: '똑같은 사다리꼴이 몇 개 모였는지 보세요.' }, exp: '똑같은 사다리꼴이 2개라서 32 ÷ 2 = 16이에요.',
    },
    show: [
        { say: '사다리꼴의 평행한 두 변을 윗변, 아랫변이라고 해요. 그 사이의 거리가 높이예요.', pic: board(8, 6, (at) => [shape(at, T), heightLine(at, 2, 4, '높이'), tag(at, [3.5, 5], '윗변', { dy: -11 }), tag(at, [3.5, 1], '아랫변', { dy: 13 })], { lines: false, c: 30 }) },
        { say: '똑같은 사다리꼴 두 개를 붙이면 평행사변형이 돼요. 밑변은 아랫변과 윗변을 더한 길이예요.', pic: board(13, 6, (at) => [shape(at, T), shape(at, twin(T, T[1], T[2]), 'a'), tag(at, [3.5, 1], '5cm', { dy: 13 }), tag(at, [7.5, 1], '3cm', { dy: 13 })], { lines: false }), eq: '5 + 3 = 8' },
        { say: '평행사변형의 넓이는 8 × 4 = 32예요. 사다리꼴은 그 반이에요.', pic: joinTrapezoids(3), eq: '(3 + 5) × 4 ÷ 2 = 16' },
        { say: '대각선으로 잘라 삼각형 두 개로 보아도 돼요. 답이 같아요.', pic: board(8, 6, (at) => [shape(at, [[1, 1], [6, 1], [2, 5]]), shape(at, [[6, 1], [5, 5], [2, 5]], 'a')], { c: 30 }), eq: '5 × 4 ÷ 2 + 3 × 4 ÷ 2 = 16' },
        { say: '윗변과 아랫변을 먼저 더해야 하니 괄호로 묶어요.', eq: '(윗변 + 아랫변) × 높이 ÷ 2' },
    ],
    make: [trapGrid, trapLabelled],
    remember: '사다리꼴 두 개를 붙이면 평행사변형이에요. 넓이는 (윗변 + 아랫변) × 높이 ÷ 2예요.',
};

// --- 7. 마름모
const diamond = (p, q) => [[1 + p, 1], [1 + 2 * p, 1 + q], [1 + p, 1 + 2 * q], [1, 1 + q]];
const diagonals = (at, p, q, style = 'dash') => [seg(at, [1, 1 + q], [1 + 2 * p, 1 + q], style), seg(at, [1 + p, 1], [1 + p, 1 + 2 * q], style)];
const boxAround = (at, p, q) => shape(at, [[1, 1], [1 + 2 * p, 1], [1 + 2 * p, 1 + 2 * q], [1, 1 + 2 * q]], 'none', 'dash');
const rhombusGrid = (r) => {
    const [p, q] = r.until(() => [r.int(2, 5), r.int(1, 4)], ([x, y]) => x !== y);
    const [d, e] = [2 * p, 2 * q];
    const plain = (at) => shape(at, diamond(p, q));
    return {
        q: '모눈 한 칸은 1cm예요. 마름모의 넓이는 몇 cm²일까요?', a: (d * e) / 2, unit: 'cm²', pic: board(d + 2, e + 2, plain, { help: (at) => diagonals(at, p, q) }),
        why: {
            [d * e]: '마름모를 둘러싼 직사각형의 넓이예요. 마름모는 그 반이에요.',
            [p * q]: '대각선의 절반만 세었어요. 끝에서 끝까지 세어요.', [d + e]: '더하지 않아요. 두 대각선을 곱해요.',
            _: '가로 대각선과 세로 대각선의 칸을 끝에서 끝까지 세어 보세요.',
        },
        steps: [
            { q: '가로 대각선은 몇 cm일까요?', a: d, unit: 'cm', pic: board(d + 2, e + 2, (at) => [plain(at), seg(at, [1, 1 + q], [1 + d, 1 + q], 'help')]), why: { [p]: '가운데까지만 세었어요. 끝까지 세어요.', _: '표시한 선의 칸을 세어 보세요.' }, exp: `가로 대각선은 ${d}cm예요.` },
            { q: '세로 대각선은 몇 cm일까요?', a: e, unit: 'cm', pic: board(d + 2, e + 2, (at) => [plain(at), seg(at, [1 + p, 1], [1 + p, 1 + e], 'help')]), why: { [q]: '가운데까지만 세었어요. 끝까지 세어요.', _: '표시한 선의 칸을 세어 보세요.' }, exp: `세로 대각선은 ${e}cm예요.` },
            { q: '마름모를 둘러싼 직사각형의 넓이는 얼마일까요?', eq: `${d} × ${e} = □`, a: d * e, unit: 'cm²', pic: board(d + 2, e + 2, (at) => [plain(at), boxAround(at, p, q)]), why: { _: '직사각형의 가로와 세로는 두 대각선과 같아요.' }, exp: `${d} × ${e} = ${d * e}이에요.` },
            { q: '마름모는 그 반이에요. 넓이는 얼마일까요?', eq: `${d * e} ÷ 2 = □`, a: (d * e) / 2, unit: 'cm²', why: { _: `${d * e}을 둘로 똑같이 나누어요.` }, exp: `마름모의 넓이는 ${(d * e) / 2}cm²예요.` },
        ],
        exp: `두 대각선이 ${d}cm, ${e}cm라서 ${d} × ${e} ÷ 2 = ${(d * e) / 2}이에요.`,
    };
};
// Half diagonals and the side, all whole
const rhombusLabelled = (r) => {
    const [p, q, side] = r.pick([[3, 4, 5], [4, 3, 5], [8, 6, 10], [6, 8, 10], [12, 5, 13], [5, 12, 13], [12, 9, 15], [9, 12, 15], [15, 8, 17]]);
    const [d, e] = [2 * p, 2 * q];
    return {
        q: `한 변이 ${side}cm이고 대각선이 ${d}cm, ${e}cm인 마름모예요. 넓이는 몇 cm²일까요?`, a: (d * e) / 2, unit: 'cm²',
        pic: board(d + 2, e + 2, (at) => [shape(at, diamond(p, q)), diagonals(at, p, q), tag(at, [1 + p * 0.5, 1 + q], `${d}cm`, { dy: 12, size: 13 }), tag(at, [1 + p, 1 + q * 1.45], `${e}cm`, { dx: 6, anchor: 'start', size: 13 }), tag(at, [1 + p * 1.5, 1 + q * 1.5], `${side}cm`, { dx: 8, dy: -8, anchor: 'start', size: 13 })], { lines: false, c: Math.min(28, 270 / (d + 2), 200 / (e + 2)) }),
        why: {
            [d * e]: '2로 나누는 것을 빠뜨렸어요. 둘러싼 직사각형의 반이에요.',
            [side * side]: '한 변을 두 번 곱하는 것은 정사각형일 때만 맞아요. 이 마름모는 네 각이 직각이 아니에요. 대각선을 써요.',
            [side * 4]: '둘레를 구했어요. 넓이는 두 대각선으로 구해요.', [d * side]: '한 변은 쓰지 않아요. 두 대각선을 곱해요.', [e * side]: '한 변은 쓰지 않아요. 두 대각선을 곱해요.',
            _: '두 대각선을 곱하고 2로 나누어 보세요.',
        },
        steps: [
            { q: '넓이를 구할 때 필요한 두 길이는 무엇일까요?', choices: r.shuffle([`${d}cm와 ${e}cm`, `${side}cm와 ${d}cm`]), a: `${d}cm와 ${e}cm`, why: { _: '한 변은 둘레를 구할 때 써요. 두 대각선을 찾아보세요.' }, exp: '두 대각선의 길이가 필요해요.' },
            { q: '두 대각선을 곱하면 얼마일까요?', eq: `${d} × ${e} = □`, a: d * e, why: { _: `${d}과 ${e}을 곱해요.` }, exp: '마름모를 둘러싼 직사각형의 넓이예요.' },
            { q: '마름모는 그 반이에요. 넓이는 얼마일까요?', eq: `${d * e} ÷ 2 = □`, a: (d * e) / 2, unit: 'cm²', why: { _: `${d * e}을 둘로 똑같이 나누어요.` }, exp: `${d * e} ÷ 2 = ${(d * e) / 2}이에요.` },
        ],
        exp: `${d} × ${e} ÷ 2 = ${(d * e) / 2}이에요. 한 변의 길이는 쓰지 않아요.`,
    };
};
const eightPieces = (k) => board(10, 8, (at) => [shape(at, [[1, 1], [9, 1], [9, 7], [1, 7]], 'white', 'line'), shape(at, diamond(4, 3)), k ? diagonals(at, 4, 3, 'line') : []]);
const lesson7 = {
    warm: [trapGrid],
    explore: {
        say: '직사각형 안에 마름모가 꼭 맞게 들어 있어요. 대각선을 그어 보세요.', q: '마름모의 넓이는 직사각형 넓이의 얼마일까요?',
        tap: { label: '두 대각선 긋기', n: 1, pic: eightPieces }, choices: ['1/2', '1/3', '1/4'], a: '1/2',
        why: { '1/4': '삼각형이 모두 몇 개인지 세어 보세요. 색칠한 것은 그 가운데 몇 개인가요?', '1/3': '색칠한 삼각형과 색칠하지 않은 삼각형의 수를 견주어 보세요.' }, exp: '크기가 같은 삼각형 8개 가운데 4개가 마름모예요. 4/8 = 1/2이에요.',
    },
    show: [
        { say: '마름모에서 마주 보는 꼭짓점을 이은 선이 대각선이에요. 두 대각선은 직각으로 만나요.', pic: board(10, 8, (at) => [shape(at, diamond(4, 3)), diagonals(at, 4, 3), corner(at, [5, 4]), tag(at, [3.2, 4], '8cm', { dy: 13 }), tag(at, [5, 5.4], '6cm', { dx: 6, anchor: 'start' })], { lines: false }) },
        { say: '꼭 맞게 둘러싼 직사각형의 가로와 세로는 두 대각선의 길이와 같아요.', pic: eightPieces(1), eq: '8 × 6 = 48' },
        { say: '마름모는 직사각형의 반이에요. 그래서 두 대각선을 곱하고 2로 나누어요.', pic: eightPieces(1), eq: '8 × 6 ÷ 2 = 24' },
        { say: '삼각형 두 개로 보아도 같아요. 밑변 8cm, 높이 3cm인 삼각형이 두 개예요.', pic: board(10, 8, (at) => [shape(at, [[1, 4], [9, 4], [5, 7]]), shape(at, [[1, 4], [9, 4], [5, 1]], 'a')]), eq: '8 × 3 ÷ 2 = 12   12 × 2 = 24' },
        { say: '마름모의 한 변은 둘레를 구할 때 쓰고, 넓이를 구할 때는 두 대각선을 써요.', eq: '한 대각선 × 다른 대각선 ÷ 2' },
    ],
    make: [rhombusGrid, rhombusLabelled],
    types: ['g5-trapezoid-rhombus:2', 'g5-trapezoid-rhombus:3'],
    remember: '마름모는 둘러싼 직사각형의 반이에요. 넓이는 한 대각선 × 다른 대각선 ÷ 2예요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6, lesson7];
