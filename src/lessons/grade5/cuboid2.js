import { card, circle, line, pic, poly, range, rect, solid, table, text, withParticle } from '../kit.js';
import { whys } from './pics2.js';

// --- A cuboid seen from the front, above and right. Corners: [right, up, back]
const CORNERS = { ㄱ: [0, 1, 0], ㄴ: [0, 0, 0], ㄷ: [1, 0, 0], ㄹ: [1, 1, 0], ㅁ: [0, 1, 1], ㅂ: [0, 0, 1], ㅅ: [1, 0, 1], ㅇ: [1, 1, 1] };
const NAMES = Object.keys(CORNERS);
const HIDDEN = 'ㅂ';
const FACES = { 앞: 'ㄱㄴㄷㄹ', 뒤: 'ㅁㅂㅅㅇ', 왼쪽: 'ㄱㄴㅂㅁ', 오른쪽: 'ㄹㄷㅅㅇ', 위: 'ㄱㅁㅇㄹ', 아래: 'ㄴㅂㅅㄷ' };
const PARTNER = { 앞: '뒤', 뒤: '앞', 왼쪽: '오른쪽', 오른쪽: '왼쪽', 위: '아래', 아래: '위' };
const EDGES = NAMES.flatMap((a, i) => NAMES.slice(i + 1).filter((b) => CORNERS[a].filter((v, k) => v !== CORNERS[b][k]).length === 1).map((b) => a + b));
const wayOf = (edge) => [0, 1, 2].find((k) => CORNERS[edge[0]][k] !== CORNERS[edge[1]][k]); // 0 across, 1 up, 2 back
const spot = ({ x, y, w, h, d }) => (name) => { const [a, b, c] = CORNERS[name]; return [x + a * w + c * d * 0.5, y - b * h - c * d * 0.4]; };
// paint: { face: fill }, bold: edges to stress, style(edge) can change a line
const boxItems = (box, { paint = {}, bold = [], dots = [], names = false, style = (edge) => (edge.includes(HIDDEN) ? 'dash' : 'line'), skip = [] } = {}) => {
    const at = spot(box);
    return [
        ...Object.entries(paint).map(([face, fill]) => poly([...FACES[face]].map(at), fill, 'thin')),
        ...EDGES.filter((edge) => !skip.includes(edge) && !bold.includes(edge)).map((edge) => line(...at(edge[0]), ...at(edge[1]), style(edge))),
        ...bold.map((edge) => line(...at(edge[0]), ...at(edge[1]), 'help')),
        ...dots.map((name) => circle(...at(name), 5, 'dark')),
        ...(names ? NAMES.map((name) => { const [cx, cy] = at(name); const [r, u] = CORNERS[name]; const inner = name === 'ㄹ' || name === HIDDEN; return text(cx + ((r === 1) !== inner ? 12 : -12), cy + ((u === 1) !== inner ? -11 : 12), name, { size: 14, bold: true }); }) : []),
    ];
};
const boxPic = (w, h, d, options = {}, more = () => []) => {
    const box = { x: 165 - (w + d * 0.5) / 2, y: h + d * 0.4 + 24, w, h, d };
    return pic(330, h + d * 0.4 + 48, [...boxItems(box, options), ...more(spot(box))]);
};
const between = ([x1, y1], [x2, y2]) => [(x1 + x2) / 2, (y1 + y2) / 2];
// The middle of a face, moved off the lines that cross the front and back faces
const center = (at, face) => {
    const [a, , c] = [...FACES[face]].map(at);
    const [x, y] = between(a, c);
    const high = at('ㄴ')[1] - at('ㄱ')[1];
    return [x, y + ({ 앞: 0.28, 뒤: -0.28 }[face] ?? 0) * high];
};
// Lengths written beside three edges that meet at the front right
const sizeLabels = (w, d, h) => (at) => {
    const [[x1, y1], [x2, y2], [x3, y3]] = [between(at('ㄴ'), at('ㄷ')), between(at('ㄷ'), at('ㅅ')), between(at('ㅅ'), at('ㅇ'))];
    return [text(x1, y1 + 15, w, { size: 14 }), text(x2 + 8, y2 + 9, d, { size: 14, anchor: 'start' }), text(x3 + 8, y3, h, { size: 14, anchor: 'start' })];
};
const randomBox = (r) => [r.int(90, 150), r.int(60, 100), r.int(60, 110)];

// --- 1. 면, 모서리, 꼭짓점
const COUNTS = { 면: 6, 모서리: 12, 꼭짓점: 8 };
const countParts = (r) => {
    const size = randomBox(r);
    const what = r.pick(Object.keys(COUNTS));
    const a = COUNTS[what];
    const plain = boxPic(...size);
    const seen = { 면: 3, 모서리: 9, 꼭짓점: 7 }[what];
    const other = Object.keys(COUNTS).filter((key) => key !== what);
    const steps = {
        면: [
            ['위', '아래', '위와 아래에 있는 면은 몇 개일까요?'], ['앞', '뒤', '앞과 뒤에 있는 면은 몇 개일까요?'], ['왼쪽', '오른쪽', '왼쪽과 오른쪽에 있는 면은 몇 개일까요?'],
        ].map(([one, two, q], i) => ({ q, a: 2, unit: '개', pic: boxPic(...size, { paint: { [two]: 'soft', [one]: 'soft' } }), why: { _: '색칠한 두 면이 서로 마주 보고 있어요.' }, exp: i === 2 ? '2개씩 세 번이에요.' : '마주 보는 면은 2개씩 있어요.' })),
        모서리: [
            { q: '빨간 점선처럼 옆으로 놓인 모서리는 몇 개일까요?', a: 4, unit: '개', pic: boxPic(...size, { bold: EDGES.filter((e) => wayOf(e) === 0) }), why: { _: '앞에 2개, 뒤에 2개가 있어요. 빨간 점선을 세어 보세요.' }, exp: '같은 방향으로 놓인 모서리는 4개예요.' },
            { q: '모서리가 놓인 방향은 모두 몇 가지일까요?', a: 3, unit: '가지', pic: boxPic(...size, { bold: ['ㄴㄷ', 'ㄷㄹ', 'ㄷㅅ'] }), why: { _: '한 꼭짓점에서 모서리가 몇 개 뻗어 나가는지 보세요.' }, exp: '방향은 3가지예요. 방향마다 4개씩 있어요.' },
        ],
        꼭짓점: [
            { q: '윗면에 있는 꼭짓점은 몇 개일까요?', a: 4, unit: '개', pic: boxPic(...size, { dots: ['ㄱ', 'ㄹ', 'ㅁ', 'ㅇ'] }), why: { _: '점을 찍은 곳을 세어 보세요.' }, exp: '윗면에 4개예요.' },
            { q: '아랫면에 있는 꼭짓점은 몇 개일까요?', a: 4, unit: '개', pic: boxPic(...size, { dots: ['ㄴ', 'ㄷ', 'ㅂ', 'ㅅ'] }), why: { 3: '뒤에 가려진 꼭짓점도 하나 있어요. 점선이 만나는 곳이에요.', _: '점을 찍은 곳을 세어 보세요. 점선이 만나는 곳도 있어요.' }, exp: '아랫면에도 4개예요. 위와 아래를 더해요.' },
        ],
    }[what];
    return {
        q: `직육면체의 ${withParticle(what, '은')} 모두 몇 개일까요?`, a, unit: '개', pic: plain,
        why: whys(a, [[seen, '보이는 것만 세었어요. 점선으로 그린 뒤쪽에도 있어요.'], ...other.map((key) => [COUNTS[key], `그것은 ${key}의 수예요. ${withParticle(what, '이')} 무엇인지 떠올려 보세요.`]), [a - 1, '하나를 빠뜨렸어요. 뒤쪽의 점선도 살펴보세요.']], { 면: '마주 보는 면끼리 짝을 지어 세어 보세요.', 모서리: '같은 방향으로 놓인 모서리끼리 세어 보세요.', 꼭짓점: '윗면과 아랫면으로 나누어 세어 보세요.' }[what]),
        steps, exp: { 면: '마주 보는 면이 2개씩 3쌍이라 6개예요.', 모서리: '같은 방향의 모서리가 4개씩 3방향이라 12개예요.', 꼭짓점: '윗면에 4개, 아랫면에 4개라서 8개예요.' }[what],
    };
};
const small = (w, h, d) => boxItems({ x: 60 - (w + d * 0.5) / 2, y: 50 + (h + d * 0.4) / 2, w, h, d });
const THINGS = {
    납작한상자: { draw: () => small(70, 22, 50), isBox: true, exp: '직사각형 6개로 둘러싸여 있어요.' },
    긴상자: { draw: () => small(26, 66, 26), isBox: true, exp: '직사각형 6개로 둘러싸여 있어요.' },
    네모상자: { draw: () => small(48, 48, 48), isBox: true, exp: '정사각형도 직사각형이에요. 직사각형 6개로 둘러싸여 있어요.' },
    넓은상자: { draw: () => small(58, 40, 40), isBox: true, exp: '직사각형 6개로 둘러싸여 있어요.' },
    깡통: { draw: () => solid({ shape: 'cylinder' }, 30, 12, 60, 76), isBox: false, exp: '위와 아래가 둥글어요. 직사각형이 아니에요.' },
    세모기둥: { draw: () => solid({ shape: 'prism', n: 3 }, 24, 10, 72, 80), isBox: false, exp: '위와 아래가 삼각형이에요.' },
    뿔: { draw: () => solid({ shape: 'pyramid', n: 4 }, 22, 10, 76, 80), isBox: false, exp: '옆이 삼각형이에요.' },
    기운상자: { draw: () => solid({ shape: 'prism', n: 4, top: 0.55 }, 16, 10, 88, 80), isBox: false, exp: '옆면이 기울어서 직사각형이 아니에요.' },
};
const LABELS = ['가', '나', '다', '라'];
const pickBoxes = (r) => {
    const right = Object.keys(THINGS).filter((key) => THINGS[key].isBox);
    const keys = r.shuffle([...r.pickN(right, 2), ...r.pickN(Object.keys(THINGS).filter((key) => !THINGS[key].isBox), 2)]);
    const a = LABELS.filter((_, i) => THINGS[keys[i]].isBox);
    return {
        q: '직육면체를 모두 고르세요.', input: 'pick', choices: keys.map((key, i) => card(LABELS[i], 120, 100, THINGS[key].draw())), a,
        why: (response) => { const bad = response.split(',').map((label) => LABELS.indexOf(label)).find((i) => i >= 0 && !THINGS[keys[i]].isBox); return bad === undefined ? '하나 더 있어요. 크기나 모양이 달라도 면이 모두 직사각형이면 돼요.' : `${LABELS[bad]} 도형의 면을 하나씩 보세요. 모두 직사각형인가요?`; },
        steps: keys.map((key, i) => ({ q: `${LABELS[i]} 도형은 직사각형 6개로 둘러싸여 있나요?`, choices: ['네', '아니요'], a: THINGS[key].isBox ? '네' : '아니요', pic: pic(200, 100, THINGS[key].draw().map((item) => move(item, 40)), { px: 260 }), why: { _: '위, 아래, 옆의 면을 하나씩 살펴보세요. 둥글거나 세모난 면이 있나요?' }, exp: THINGS[key].exp })),
        exp: `${a.join(', ')} 도형은 직사각형 6개로 둘러싸여 있어요.`,
    };
};
// The same item further to the right
const move = (item, dx) => {
    if (item.t === 'line') return { ...item, x1: item.x1 + dx, x2: item.x2 + dx };
    if (item.t === 'poly') return { ...item, p: item.p.map(([x, y]) => [x + dx, y]) };
    if (item.t === 'path') return { ...item, d: item.d.replace(/([ML]|1 |0 )(-?[\d.]+),(-?[\d.]+)/g, (_, head, x, y) => `${head}${Number(x) + dx},${y}`) };
    return { ...item, x: item.x + dx };
};
const ROUND = ['앞', '오른쪽', '위', '뒤', '왼쪽', '아래'];
const lesson1 = {
    warm: [{ q: '직사각형에서 변은 몇 개일까요?', pic: pic(200, 90, [rect(35, 12, 130, 66, 'soft')], { px: 240 }), a: 4, unit: '개', why: { _: '곧은 선을 하나씩 짚으며 세어 보세요.' }, exp: '직사각형에는 변이 4개, 꼭짓점이 4개 있어요.' }],
    explore: {
        say: '속이 비치는 상자예요. 단추를 누르면 한 군데씩 색종이를 붙여요.', q: '상자를 모두 덮으려면 색종이가 몇 장 필요할까요?',
        tap: { label: '한 군데 붙이기', n: 6, pic: (k) => boxPic(130, 80, 90, k ? { paint: { [ROUND[k - 1]]: 'a' } } : {}, (at) => (k ? [text(...center(at, ROUND[k - 1]), k, { size: 22, bold: true })] : [])) },
        a: 6, unit: '장', why: { 3: '보이는 곳만 세었어요. 뒤와 아래에도 붙였어요.', _: '마지막으로 붙인 색종이의 번호를 보세요.' }, exp: '앞과 뒤, 왼쪽과 오른쪽, 위와 아래에 한 장씩 6장이에요.',
    },
    show: [
        { say: '직사각형 6개로 둘러싸인 도형을 직육면체라고 해요.', pic: boxPic(130, 80, 90, { paint: { 앞: 'soft', 위: 'soft', 오른쪽: 'soft' } }) },
        { say: '둘러싼 직사각형 하나하나를 면이라고 해요. 면은 6개예요.', pic: boxPic(130, 80, 90, { paint: { 앞: 'a' } }, (at) => [text(...center(at, '앞'), '면', { size: 18, bold: true })]) },
        { say: '면과 면이 만나는 선분을 모서리라고 해요. 같은 방향으로 4개씩 있어서 모두 12개예요.', pic: boxPic(130, 80, 90, { bold: EDGES.filter((e) => wayOf(e) === 0) }), eq: '4 × 3 = 12' },
        { say: '모서리와 모서리가 만나는 점을 꼭짓점이라고 해요. 위에 4개, 아래에 4개예요.', pic: boxPic(130, 80, 90, { dots: NAMES }), eq: '4 + 4 = 8' },
        { say: '크기가 달라도 직육면체이면 수가 모두 같아요.', pic: pic(330, 84, table(15, 6, [100, 100, 100], 34, [['면', '모서리', '꼭짓점'], ['6개', '12개', '8개']], true)) },
    ],
    make: [countParts, pickBoxes],
    remember: '직육면체는 면이 6개, 모서리가 12개, 꼭짓점이 8개예요.',
};

// --- 2. 정육면체
const cubePic = (label) => boxPic(90, 90, 90, { paint: { 앞: 'soft', 위: 'soft', 오른쪽: 'soft' } }, (at) => (label ? sizeLabels(label, '', '')(at) : []));
const cubeSum = (r) => {
    const n = r.int(3, 15);
    const isBack = r.bool();
    const total = n * 12;
    return isBack ? {
        q: `모든 모서리의 길이의 합이 ${total}cm인 정육면체예요. 한 모서리는 몇 cm일까요?`, a: n, unit: 'cm', pic: cubePic('?'),
        why: whys(n, [[total / 4, '4로 나누었어요. 정육면체의 모서리는 모두 몇 개인가요?'], [total / 6, '6은 면의 수예요. 모서리의 수로 나누어야 해요.'], [total * 12, '곱하면 더 길어져요. 합을 똑같이 나누어요.'], [total - 12, '빼지 않아요. 길이가 같은 모서리로 똑같이 나누어요.']], '길이가 같은 모서리가 몇 개인지 생각하고, 합을 그 수로 나누어 보세요.'),
        steps: [
            { q: '정육면체의 모서리는 모두 몇 개일까요?', a: 12, unit: '개', pic: cubePic('?'), why: { 6: '6은 면의 수예요.', 8: '8은 꼭짓점의 수예요.', _: '같은 방향으로 4개씩, 방향은 3가지예요.' }, exp: '4개씩 3방향이라 12개예요.' },
            { q: '모서리의 길이는 서로 어떤가요?', choices: ['모두 같아요', '서로 달라요'], a: '모두 같아요', pic: cubePic('?'), why: { _: '정사각형은 네 변의 길이가 같아요.' }, exp: `모두 같아요. 그래서 ${total}cm를 12로 똑같이 나눠요.` },
        ],
        exp: `${total} ÷ 12 = ${n}이라서 ${n}cm예요.`,
    } : {
        q: `한 모서리가 ${n}cm인 정육면체예요. 모든 모서리의 길이의 합은 몇 cm일까요?`, a: total, unit: 'cm', pic: cubePic(`${n}cm`),
        why: whys(total, [[n * 4, '모서리 4개의 길이만 더했어요. 다른 방향의 모서리도 있어요.'], [n * 6, '6은 면의 수예요. 모서리는 몇 개인지 떠올려 보세요.'], [n * 8, '8은 꼭짓점의 수예요. 모서리는 몇 개인지 떠올려 보세요.'], [n * 9, '보이는 모서리만 더했어요. 가려진 모서리도 3개 있어요.'], [n * 3, '세 방향에서 하나씩만 더했어요. 방향마다 4개씩 있어요.'], [n * n * 6, '면의 넓이를 구했어요. 길이의 합을 구해요.']], '길이가 같은 모서리가 모두 몇 개인지 세어 보세요.'),
        steps: [
            { q: '정육면체의 모서리는 모두 몇 개일까요?', a: 12, unit: '개', pic: cubePic(`${n}cm`), why: { 9: '가려진 모서리도 3개 있어요.', _: '같은 방향으로 4개씩, 방향은 3가지예요.' }, exp: '4개씩 3방향이라 12개예요.' },
            { q: '그럼 알맞은 식은 무엇일까요?', choices: r.shuffle([`${n} × 12`, `${n} × 6`, `${n} + 12`]), a: `${n} × 12`, pic: cubePic(`${n}cm`), why: { _: `${n}cm가 모서리의 수만큼 있어요.` }, exp: `${n}cm가 12번이에요. ${n} × 12를 계산해요.` },
        ],
        exp: `${n} × 12 = ${total}이라서 ${total}cm예요.`,
    };
};
const boxSum = (r) => {
    const [w, d, h] = r.until(() => [r.int(5, 12), r.int(4, 10), r.int(3, 9)], (v) => new Set(v).size === 3);
    const three = w + d + h;
    const picture = boxPic(w * 11, h * 11, d * 11, {}, sizeLabels(`${w}cm`, `${d}cm`, `${h}cm`));
    return {
        q: '직육면체의 모든 모서리의 길이의 합은 몇 cm일까요?', a: three * 4, unit: 'cm', pic: picture,
        why: whys(three * 4, [[three, '적힌 세 모서리만 더했어요. 같은 길이의 모서리가 몇 개씩 있나요?'], [three * 2, '같은 길이의 모서리는 2개보다 많아요. 뒤쪽도 세어 보세요.'], [three * 3, '같은 길이의 모서리를 3개씩만 더했어요. 점선도 세어 보세요.'], [w * d * h, '길이를 모두 곱했어요. 길이의 합은 더해서 구해요.'], [three * 12, '세 길이의 합은 4번 있어요. 12번이 아니에요.']], '길이가 같은 모서리가 몇 개씩 있는지 세어 보세요.'),
        steps: [
            { q: `길이가 ${w}cm인 모서리는 모두 몇 개일까요?`, a: 4, unit: '개', pic: boxPic(w * 11, h * 11, d * 11, { bold: EDGES.filter((e) => wayOf(e) === 0) }, sizeLabels(`${w}cm`, `${d}cm`, `${h}cm`)), why: { _: '같은 방향으로 놓인 모서리를 세어 보세요. 빨간 점선이에요.' }, exp: '4개예요. 다른 두 길이도 4개씩 있어요.' },
            { q: '길이가 다른 세 모서리를 더하면 몇 cm일까요?', eq: `${w} + ${d} + ${h} = □`, a: three, unit: 'cm', pic: picture, why: { _: '그림에 적힌 세 길이를 더해요.' }, exp: `${three}cm예요. 이것이 4번 있어요.` },
        ],
        exp: `${three} × 4 = ${three * 4}이라서 ${three * 4}cm예요.`,
    };
};
const growPic = (v) => boxPic(90, v * 18, 90, {}, sizeLabels('5cm', '5cm', `${v}cm`));
const lesson2 = {
    warm: [countParts],
    explore: {
        say: '높이만 바꿀 수 있는 상자예요. 밑에 있는 면은 한 변이 5cm인 정사각형이에요.', q: '모든 면이 정사각형이 되도록 높이를 맞춰 보세요.',
        slide: { min: 2, max: 8, start: 3, pic: growPic, label: (v) => `높이 ${v}cm` }, a: 5,
        why: { 4: '앞면이 아직 옆으로 길어요. 조금 더 높여 보세요.', 6: '앞면이 위로 길어요. 조금 낮춰 보세요.', _: '앞면의 가로와 세로가 같아지는 높이를 찾아보세요.' }, exp: '모든 모서리가 5cm이면 모든 면이 정사각형이에요.',
    },
    show: [
        { say: '정사각형 6개로 둘러싸인 도형을 정육면체라고 해요.', pic: cubePic() },
        { say: '정사각형은 네 변이 같아요. 그래서 정육면체는 모서리 12개의 길이가 모두 같아요.', pic: cubePic('5cm'), eq: '5 × 12 = 60' },
        { say: '정사각형도 직사각형이에요. 그래서 정육면체를 직육면체라고 할 수 있어요.', pic: pic(330, 118, table(15, 6, [90, 105, 105], 34, [['', '직육면체', '정육면체'], ['면의 모양', '직사각형', '정사각형'], ['모서리', '12개', '12개']], true)) },
        { say: '거꾸로는 안 돼요. 직사각형 면이 있는 이 상자는 정육면체가 아니에요.', pic: boxPic(140, 60, 80, { paint: { 앞: 'soft' } }) },
        { say: '직육면체는 길이가 같은 모서리가 4개씩 있어요. 세 길이를 더하고 4를 곱하면 돼요.', pic: boxPic(140, 70, 90, {}, sizeLabels('7cm', '5cm', '4cm')), eq: '(7 + 5 + 4) × 4 = 64' },
    ],
    make: [cubeSum, boxSum],
    types: ['g5-box-edges:2'],
    remember: '정육면체는 면이 모두 정사각형이고 모서리의 길이가 모두 같아요.',
};

// --- 3. 평행한 면과 수직인 면
const faceName = (face) => `면 ${FACES[face]}`;
const facePair = (kinds) => (r) => {
    const size = randomBox(r);
    const base = r.pick(Object.keys(FACES));
    const kind = r.pick(kinds);
    const isParallel = kind === '평행';
    const others = Object.keys(FACES).filter((face) => face !== base);
    const touching = others.filter((face) => face !== PARTNER[base]);
    const picture = boxPic(...size, { paint: { [base]: 'soft' }, names: true });
    const outside = NAMES.filter((name) => !FACES[base].includes(name));
    const first = { q: `꼭짓점 8개 가운데 색칠한 면에 없는 꼭짓점은 몇 개일까요?`, a: 4, unit: '개', pic: picture, why: { _: `색칠한 면의 꼭짓점은 ${[...FACES[base]].join(', ')}이에요. 나머지를 세어요.` }, exp: `${outside.join(', ')} 4개예요.` };
    if (isParallel) {
        return {
            q: `색칠한 ${faceName(base)}과 평행한 면은 어느 것일까요?`, choices: others.map(faceName), a: faceName(PARTNER[base]), pic: picture,
            why: Object.fromEntries(touching.map((face) => [faceName(face), `${faceName(face)}은 색칠한 면과 모서리 ${[...FACES[face]].filter((c) => FACES[base].includes(c)).join('')}에서 만나요. 평행한 면은 만나지 않아요.`])),
            steps: [first, { q: '색칠한 면과 만나지 않는 면은 몇 개일까요?', a: 1, unit: '개', pic: boxPic(...size, { paint: { [PARTNER[base]]: 'a', [base]: 'soft' }, names: true }), why: { _: '마주 보는 면만 만나지 않아요.' }, exp: `마주 보는 면 1개예요. 앞에서 찾은 꼭짓점 4개로 이루어진 면이에요.` }],
            exp: `마주 보는 ${faceName(PARTNER[base])}과는 만나지 않아서 평행해요.`,
        };
    }
    const right = touching.map(faceName);
    return {
        q: `색칠한 ${faceName(base)}과 수직인 면을 모두 고르세요.`, input: 'pick', choices: others.map(faceName), a: right, pic: picture,
        why: (response) => (response.split(',').includes(faceName(PARTNER[base])) ? `${faceName(PARTNER[base])}은 색칠한 면과 만나나요? 수직인 면은 모서리에서 만나요.` : '수직인 면이 더 있어요. 색칠한 면의 네 모서리마다 만나는 면을 찾아보세요.'),
        steps: [
            { q: '색칠한 면에는 모서리가 몇 개 있을까요?', a: 4, unit: '개', pic: picture, why: { _: '색칠한 면은 직사각형이에요. 둘레를 따라 세어 보세요.' }, exp: '4개예요. 모서리마다 다른 면과 만나요.' },
            { q: '색칠한 면과 만나지 않는 면은 어느 것일까요?', choices: others.map(faceName), a: faceName(PARTNER[base]), pic: picture, why: { _: '색칠한 면과 같은 꼭짓점이 하나도 없는 면을 찾아보세요.' }, exp: `${faceName(PARTNER[base])}이에요. 이 면만 빼고 나머지는 모두 수직이에요.` },
        ],
        exp: '색칠한 면과 만나는 네 면이 모두 수직이에요. 마주 보는 면만 빼면 돼요.',
    };
};
const oppositeSize = (r) => {
    const [w, d, h] = r.until(() => [r.int(6, 12), r.int(4, 10), r.int(3, 9)], (v) => new Set(v).size === 3);
    const base = r.pick(['앞', '오른쪽', '위']);
    const [a1, a2] = { 앞: [w, h], 오른쪽: [d, h], 위: [w, d] }[base];
    const isArea = r.bool();
    const a = isArea ? a1 * a2 : (a1 + a2) * 2;
    const third = w + d + h - a1 - a2;
    const picture = boxPic(w * 11, h * 11, d * 11, { paint: { [base]: 'soft' } }, sizeLabels(`${w}cm`, `${d}cm`, `${h}cm`));
    const [what, unit] = isArea ? ['넓이', 'cm²'] : ['둘레', 'cm'];
    return {
        q: `색칠한 면과 평행한 면의 ${withParticle(what, '은')} 몇 ${unit}일까요?`, a, unit, pic: picture,
        why: whys(a, [
            [isArea ? (a1 + a2) * 2 : a1 * a2, isArea ? '둘레를 구했어요. 넓이는 가로와 세로를 곱해요.' : '넓이를 구했어요. 둘레는 네 변의 길이를 더해요.'],
            [a1 + a2, isArea ? '두 변을 더했어요. 넓이는 곱해서 구해요.' : '두 변만 더했어요. 둘레는 네 변을 모두 더해요.'],
            [isArea ? a1 * third : (a1 + third) * 2, '다른 면의 변을 썼어요. 색칠한 면의 두 변을 다시 보세요.'], [isArea ? a2 * third : (a2 + third) * 2, '다른 면의 변을 썼어요. 색칠한 면의 두 변을 다시 보세요.'],
        ], '평행한 면은 색칠한 면과 모양과 크기가 같아요.'),
        steps: [
            { q: '평행한 두 면은 모양과 크기가 어떤가요?', choices: ['서로 같아요', '서로 달라요'], a: '서로 같아요', pic: boxPic(w * 11, h * 11, d * 11, { paint: { [PARTNER[base]]: 'a', [base]: 'soft' } }), why: { _: '마주 보는 두 면을 포갠다고 생각해 보세요.' }, exp: '서로 합동이에요. 그래서 색칠한 면만 보면 돼요.' },
            { q: '색칠한 면의 두 변은 몇 cm와 몇 cm일까요?', choices: r.shuffle([[a1, a2], [a1, third], [a2, third]].map(([m, n]) => `${m}cm, ${n}cm`)), a: `${a1}cm, ${a2}cm`, pic: picture, why: { _: '색칠한 면의 둘레를 따라가며 적힌 길이를 찾아보세요. 마주 보는 변은 길이가 같아요.' }, exp: isArea ? '두 길이를 곱하면 넓이예요.' : '두 길이를 더하고 2를 곱하면 둘레예요.' },
        ],
        exp: isArea ? `${a1} × ${a2} = ${a}이에요. 평행한 면은 넓이가 같아요.` : `(${a1} + ${a2}) × 2 = ${a}이에요. 평행한 면은 둘레가 같아요.`,
    };
};
const lesson3 = {
    warm: [boxSum],
    explore: {
        say: '교실을 커다란 상자라고 생각해 봐요. 색칠한 바닥을 보세요.', q: '아무리 넓혀도 바닥과 만나지 않는 면은 어느 것일까요?', pic: boxPic(150, 80, 100, { paint: { 아래: 'soft' } }, (at) => [text(...center(at, '아래'), '바닥', { size: 14, bold: true })]),
        choices: ['천장', '앞쪽 벽', '오른쪽 벽'], a: '천장', why: { _: '벽은 바닥과 모서리에서 만나요. 바닥과 마주 보는 면을 찾아보세요.' }, exp: '천장은 바닥과 마주 보고 있어서 만나지 않아요.',
    },
    show: [
        { say: '마주 보는 두 면은 아무리 넓혀도 만나지 않아요. 이런 두 면을 서로 평행하다고 해요.', pic: boxPic(140, 80, 100, { paint: { 아래: 'soft', 위: 'a' } }) },
        { say: '직육면체에는 평행한 면이 3쌍 있어요. 평행한 두 면을 밑면이라고 해요.', pic: pic(330, 100, [['위', '아래'], ['앞', '뒤'], ['왼쪽', '오른쪽']].flatMap(([a, b], i) => boxItems({ x: 14 + i * 108, y: 86, w: 60, h: 46, d: 58 }, { paint: { [b]: 'a', [a]: 'soft' } }))) },
        { say: '만나는 두 면은 직각으로 만나요. 이런 두 면은 서로 수직이에요.', pic: boxPic(140, 80, 100, { paint: { 아래: 'soft', 오른쪽: 'a' } }) },
        { say: '한 면과 수직인 면은 4개예요. 밑면과 수직인 면을 옆면이라고 해요.', pic: boxPic(140, 80, 100, { paint: { 위: 'soft', 앞: 'a', 오른쪽: 'a' } }, (at) => [text(...center(at, '위'), '밑면', { size: 14, bold: true }), text(...center(at, '오른쪽'), '옆면', { size: 14, bold: true })]) },
        { say: '면의 이름은 꼭짓점을 차례로 읽어요. 색칠한 면은 면 ㄱㄴㄷㄹ이에요.', pic: boxPic(140, 80, 100, { paint: { 앞: 'soft' }, names: true }) },
    ],
    make: [facePair(['평행', '수직']), oppositeSize],
    types: ['g5-box-face:1', 'g5-box-face:2'],
    remember: '마주 보는 면은 평행하고, 만나는 면은 수직이에요.',
};

// --- 4. 겨냥도
const HIDDEN_EDGES = EDGES.filter((edge) => edge.includes(HIDDEN));
const SEEN = { 면: [3, 3], 모서리: [9, 3], 꼭짓점: [7, 1] };
const seenCount = (r) => {
    const size = randomBox(r);
    const what = r.pick(Object.keys(SEEN));
    const isSeen = r.bool();
    const [yes, no] = SEEN[what];
    const [a, other, total] = [isSeen ? yes : no, isSeen ? no : yes, yes + no];
    const picture = boxPic(...size);
    return {
        q: `이 방향에서 ${isSeen ? '보이는' : '보이지 않는'} ${withParticle(what, '은')} 몇 개일까요?`, a, unit: '개', pic: picture,
        why: whys(a, [[total, `보이는 것과 보이지 않는 것을 모두 세었어요. ${isSeen ? '보이는' : '보이지 않는'} 것만 세어요.`], [other, `${isSeen ? '보이지 않는' : '보이는'} 것을 세었어요. 문제를 다시 읽어 보세요.`]], what === '모서리' ? '실선은 보이는 모서리, 점선은 보이지 않는 모서리예요.' : '점선이 만나는 곳은 뒤에 가려져 있어요.'),
        steps: isSeen ? [
            { q: `직육면체의 ${withParticle(what, '은')} 모두 몇 개일까요?`, a: total, unit: '개', pic: picture, why: { _: '면은 6개, 모서리는 12개, 꼭짓점은 8개예요.' }, exp: `모두 ${total}개예요.` },
            { q: `뒤에 가려져 보이지 않는 ${withParticle(what, '은')} 몇 개일까요?`, a: no, unit: '개', pic: seenPic(size, what), why: { _: '색이나 점, 빨간 점선으로 나타낸 것을 세어 보세요.' }, exp: `${no}개예요. 전체에서 빼면 보이는 것이 나와요.` },
        ] : [
            { q: `직육면체의 ${withParticle(what, '은')} 모두 몇 개일까요?`, a: total, unit: '개', pic: picture, why: { _: '면은 6개, 모서리는 12개, 꼭짓점은 8개예요.' }, exp: `모두 ${total}개예요.` },
            { q: `이 방향에서 보이는 ${withParticle(what, '은')} 몇 개일까요?`, a: yes, unit: '개', pic: seenPic(size, what, true), why: { _: what === '면' ? '앞, 위, 오른쪽을 보세요.' : what === '모서리' ? '굵은 선으로 나타낸 모서리를 세어 보세요.' : '점을 찍은 곳을 세어 보세요.' }, exp: `${yes}개예요. 전체에서 빼면 보이지 않는 것이 나와요.` },
        ],
        exp: `전체 ${total}개 가운데 보이는 것은 ${yes}개, 보이지 않는 것은 ${no}개예요.`,
    };
};
const seenPic = (size, what, isSeen = false) => {
    if (what === '면') return isSeen ? boxPic(...size, { paint: { 앞: 'soft', 위: 'a', 오른쪽: 'b' } }) : pic(330, 106, ['뒤', '왼쪽', '아래'].flatMap((face, i) => [...boxItems({ x: 14 + i * 108, y: 74, w: 60, h: 42, d: 54 }, { paint: { [face]: 'a' } }), text(58 + i * 108, 94, face, { size: 13 })]));
    if (what === '모서리') return isSeen ? boxPic(...size, { style: (edge) => (edge.includes(HIDDEN) ? 'dash' : 'bold') }) : boxPic(...size, { bold: HIDDEN_EDGES });
    return boxPic(...size, { dots: NAMES.filter((name) => (name === HIDDEN) !== isSeen) });
};
const SKETCHES = {
    right: {},
    solid: { style: () => 'line' },
    empty: { skip: HIDDEN_EDGES },
    swapped: { style: (edge) => (edge.includes('ㄹ') ? 'dash' : 'line') },
};
const pickSketch = (r) => {
    const [w, h, d] = [r.int(50, 72), r.int(36, 54), r.int(36, 56)];
    const keys = r.shuffle(Object.keys(SKETCHES));
    const say = {
        solid: '모두 실선이에요. 뒤에 가려진 모서리는 어떤 선으로 그려야 할까요?', empty: '가려진 모서리가 빠졌어요. 겨냥도에는 보이지 않는 모서리도 그려요.', swapped: '앞에 보이는 모서리가 점선이에요. 점선은 가려진 모서리에 써요.',
    };
    const label = LABELS[keys.indexOf('right')];
    return {
        q: '직육면체의 겨냥도를 바르게 그린 것은 어느 것일까요?', a: label,
        choices: keys.map((key, i) => card(LABELS[i], 120, 100, boxItems({ x: 60 - (w + d * 0.5) / 2, y: 54 + (h + d * 0.4) / 2, w, h, d }, SKETCHES[key]))),
        why: Object.fromEntries(keys.map((key, i) => [LABELS[i], say[key]]).filter(([, words]) => words)),
        steps: [
            { q: '보이는 모서리는 어떤 선으로 그릴까요?', choices: ['실선', '점선'], a: '실선', pic: boxPic(w * 1.8, h * 1.8, d * 1.8, { skip: HIDDEN_EDGES }), why: { _: '눈에 보이는 것은 끊어지지 않은 선으로 그려요.' }, exp: '보이는 모서리 9개는 실선이에요.' },
            { q: '가려진 모서리는 몇 개이고 어떤 선으로 그릴까요?', choices: ['점선 3개', '점선 9개', '실선 3개'], a: '점선 3개', pic: boxPic(w * 1.8, h * 1.8, d * 1.8, { skip: HIDDEN_EDGES }), why: { _: '뒤쪽 아래 왼쪽 꼭짓점에서 뻗어 나가는 모서리를 떠올려 보세요.' }, exp: '한 꼭짓점에서 만나는 점선 3개예요. 뒤쪽 아래에 있어야 해요.' },
        ],
        exp: `보이는 모서리는 실선, 가려진 모서리 3개는 점선으로 그린 ${withParticle(label, '이')} 맞아요.`,
    };
};
const lesson4 = {
    warm: [facePair(['평행'])],
    explore: {
        say: '상자를 비스듬히 본 그림이에요. 뒤에 가려진 모서리를 점선으로 그려 볼까요?', q: '점선으로 그린 모서리는 모두 몇 개인가요?',
        tap: { label: '가려진 모서리 긋기', n: 3, pic: (k) => boxPic(140, 80, 100, { skip: HIDDEN_EDGES.slice(k) }) }, a: 3, unit: '개',
        why: { 9: '9개는 실선이에요. 점선만 세어 보세요.', 12: '12개는 모서리 전체예요. 점선만 세어 보세요.', _: '점선이 한 점에서 만나요. 그 점에서 뻗은 선을 세어 보세요.' }, exp: '가려진 모서리는 3개이고 한 꼭짓점에서 만나요.',
    },
    show: [
        { say: '직육면체의 모양을 잘 알 수 있게 그린 그림을 겨냥도라고 해요.', pic: boxPic(140, 80, 100) },
        { say: '보이는 모서리 9개는 실선으로 그려요.', pic: boxPic(140, 80, 100, { skip: HIDDEN_EDGES }) },
        { say: '보이지 않는 모서리 3개는 점선으로 그려요. 세 점선은 가려진 꼭짓점에서 만나요.', pic: boxPic(140, 80, 100, { dots: [HIDDEN] }) },
        { say: '보이는 면은 앞, 위, 오른쪽으로 3개예요. 나머지 3개는 가려져 있어요.', pic: boxPic(140, 80, 100, { paint: { 앞: 'soft', 위: 'a', 오른쪽: 'b' } }, (at) => ['앞', '위', '오른쪽'].map((face) => text(...center(at, face), face, { size: 13, bold: true }))) },
        { say: '실제로 평행한 모서리는 겨냥도에서도 평행하고 길이가 같게 그려요. 굵은 선을 견주어 보세요.', pic: boxPic(140, 80, 100, { style: (edge) => (edge.includes(HIDDEN) ? 'dash' : wayOf(edge) === 2 ? 'bold' : 'line') }) },
    ],
    make: [seenCount, pickSketch],
    types: ['g5-box-count:1'],
    remember: '겨냥도에서 보이는 모서리는 실선, 보이지 않는 모서리는 점선으로 그려요.',
};

// --- 5. 전개도
// A flat box whose sides stand up by `deg` degrees
const foldPic = (deg) => {
    const [w, d, h] = [84, 64, 50];
    const [c, s] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
    const [c2, s2] = [Math.cos((deg * Math.PI) / 90), Math.sin((deg * Math.PI) / 90)];
    const p = ([x, y, z]) => [86 + x + y * 0.5, 146 - y * 0.4 - z];
    const back = d + h * c;
    const faces = [
        [[[0, 0, 0], [w, 0, 0], [w, d, 0], [0, d, 0]], 'white'], [[[0, d, 0], [w, d, 0], [w, back, h * s], [0, back, h * s]], 'a'],
        [[[0, 0, 0], [0, d, 0], [-h * c, d, h * s], [-h * c, 0, h * s]], 'b'], [[[w, 0, 0], [w, d, 0], [w + h * c, d, h * s], [w + h * c, 0, h * s]], 'b'],
        [[[0, back, h * s], [w, back, h * s], [w, back + d * c2, h * s + d * s2], [0, back + d * c2, h * s + d * s2]], 'white'],
        [[[0, 0, 0], [w, 0, 0], [w, -h * c, h * s], [0, -h * c, h * s]], 'a'],
    ];
    return pic(330, 176, faces.map(([points, fill]) => poly(points.map(p), fill)));
};
// The flat net: four sides in a row, the top above and the bottom below one of them
const NET = ['가', '나', '다', '라', '마', '바'];
const OPPOSITE = { 가: '다', 다: '가', 나: '라', 라: '나', 마: '바', 바: '마' };
const netFaces = (w, d, h, { over = 0, under = 0 } = {}) => {
    const wide = [w, d, w, d];
    const left = (i) => wide.slice(0, i).reduce((a, b) => a + b, 0);
    const lid = (i, name, isTop) => ({ name, x: left(i), y: isTop ? 0 : (i % 2 ? w : d), w: wide[i], h: i % 2 ? w : d, isTop, i });
    const top = lid(over, '마', true);
    const row = range(4).map((i) => ({ name: NET[i], x: left(i), y: top.h, w: wide[i], h }));
    const bottom = lid(under, '바', false);
    return [...row, top, { ...bottom, y: top.h + h }];
};
const netPic = (w, d, h, { paint = {}, names = true, labels = [], at = {} } = {}) => {
    const faces = netFaces(w, d, h, at);
    const [W, H] = [2 * (w + d), Math.max(...faces.map((f) => f.y + f.h))];
    const u = Math.min(300 / W, 190 / H);
    const [x0, y0] = [165 - (W * u) / 2, 16];
    const seen = {};
    faces.forEach((f) => [[f.x, f.y, f.x + f.w, f.y], [f.x, f.y + f.h, f.x + f.w, f.y + f.h], [f.x, f.y, f.x, f.y + f.h], [f.x + f.w, f.y, f.x + f.w, f.y + f.h]].forEach((side) => { seen[side.join()] = (seen[side.join()] ?? 0) + 1; }));
    return pic(330, H * u + 34, [
        ...faces.map((f) => rect(x0 + f.x * u, y0 + f.y * u, f.w * u, f.h * u, paint[f.name] ?? 'white', 'none')),
        ...Object.entries(seen).map(([side, n]) => { const [a, b, c, e] = side.split(',').map(Number); return line(x0 + a * u, y0 + b * u, x0 + c * u, y0 + e * u, n > 1 ? 'dash' : 'line'); }),
        ...(names ? faces.map((f) => text(x0 + (f.x + f.w / 2) * u, y0 + (f.y + f.h / 2) * u, f.name, { size: 16, bold: true })) : []),
        ...labels.map(([x, y, word, dx = 0, dy = 0]) => text(x0 + x * u + dx, y0 + y * u + dy, word, { size: 14, bold: word === '?' })),
    ]);
};
const oppositeOnNet = (r) => {
    const [w, d, h] = [r.int(6, 9), r.int(4, 6), r.int(4, 7)];
    const at = { over: r.int(0, 3), under: r.int(0, 3) };
    const base = r.pick(NET);
    const picture = netPic(w, d, h, { paint: { [base]: 'soft' }, at });
    const a = OPPOSITE[base];
    const isLid = base === '마' || base === '바';
    return {
        q: `전개도를 접었을 때 색칠한 면 ${withParticle(base, '과')} 평행한 면은 어느 것일까요?`, choices: NET.filter((n) => n !== base).map((n) => `면 ${n}`), a: `면 ${a}`, pic: picture,
        why: Object.fromEntries(NET.filter((n) => n !== base && n !== a).map((n) => [`면 ${n}`, isLid ? `네 면이 상자의 옆을 둘러싸요. 면 ${withParticle(n, '은')} 그 옆면이라 면 ${withParticle(base, '과')} 만나요.` : n === '마' || n === '바' ? `면 ${withParticle(n, '은')} 뚜껑이나 바닥이 돼요. 옆을 두른 네 면과는 모두 만나요.` : `면 ${withParticle(n, '은')} 접으면 면 ${withParticle(base, '과')} 모서리에서 만나요. 한 칸 건너뛴 면을 보세요.`])),
        steps: [
            { q: '가, 나, 다, 라를 접으면 상자의 옆을 한 바퀴 둘러싸요. 가와 마주 보는 면은 어느 것일까요?', choices: ['면 나', '면 다', '면 라'], a: '면 다', pic: netPic(w, d, h, { paint: { 가: 'a' }, at }), why: { _: '바로 옆에 이어진 면은 만나요. 라도 접으면 가와 만나요.' }, exp: '한 칸 건너뛴 다가 마주 봐요. 나와 라도 서로 마주 봐요.' },
            { q: '그러면 마와 마주 보는 면은 어느 것일까요?', choices: ['면 가', '면 나', '면 바'], a: '면 바', pic: netPic(w, d, h, { paint: { 마: 'a' }, at }), why: { _: '하나는 뚜껑, 하나는 바닥이 돼요.' }, exp: '위에 붙은 마와 아래에 붙은 바가 마주 봐요.' },
        ],
        exp: isLid ? '마와 바는 뚜껑과 바닥이 되어 서로 마주 봐요.' : '한 줄로 이어진 네 면에서는 한 칸 건너뛴 면끼리 마주 봐요.',
    };
};
const netLength = (r) => {
    const [w, d, h] = r.until(() => [r.int(7, 11), r.int(4, 7), r.int(3, 8)], (v) => new Set(v).size === 3);
    const ask = r.pick(['w', 'd', 'h']);
    const a = { w, d, h }[ask];
    // Where to write '?': on the third side, on the lid or at the far end
    const place = { w: [w + d + w / 2, d + h, 0, 13], d: [w, d / 2, 13, 0], h: [2 * (w + d), d + h / 2, 11, 0] }[ask];
    const flat = netPic(w, d, h, { names: false, labels: [[...place.slice(0, 2), '?', ...place.slice(2)]] });
    const box = boxPic(w * 9, h * 9, d * 9, {}, sizeLabels(`${w}cm`, `${d}cm`, `${h}cm`));
    // The box above the net, in one picture
    const s = Math.min(1, 100 / box.h);
    const scaled = box.items.map((item) => ({ ...item, ...Object.fromEntries(['x', 'x1', 'x2'].filter((k) => item[k] !== undefined).map((k) => [k, 165 + (item[k] - 165) * s])), ...Object.fromEntries(['y', 'y1', 'y2'].filter((k) => item[k] !== undefined).map((k) => [k, (item[k] - 14) * s])) }));
    const t = Math.min(0.8, 130 / flat.h);
    const lower = flat.items.map((item) => ({ ...item, ...Object.fromEntries(['x', 'x1', 'x2'].filter((k) => item[k] !== undefined).map((k) => [k, 165 + (item[k] - 165) * t])), ...Object.fromEntries(['y', 'y1', 'y2'].filter((k) => item[k] !== undefined).map((k) => [k, box.h * s + item[k] * t])), ...(item.w ? { w: item.w * t, h: item.h * t } : {}) }));
    const picture = pic(330, box.h * s + flat.h * t, [...scaled, ...lower]);
    const words = { w: '옆으로 놓인 모서리', d: '앞뒤로 놓인 모서리', h: '위아래로 선 모서리' };
    const lengths = { w, d, h };
    return {
        q: '위의 직육면체를 펼친 전개도예요. 가로로 이어진 네 면 가운데 맨 왼쪽이 앞면이에요. ? 에 알맞은 길이는 몇 cm일까요?', a, unit: 'cm', pic: picture,
        why: whys(a, ['w', 'd', 'h'].map((key) => [lengths[key], `${lengths[key]}cm는 상자에서 ${words[key]}예요. ? 가 어느 면의 변인지 다시 보세요.`]), '? 가 있는 면이 상자의 어느 면인지 찾아보세요. 앞면은 가로로 이어진 네 면 가운데 맨 왼쪽이에요.'),
        steps: [
            { q: '전개도의 앞면에서 가로는 몇 cm일까요?', a: w, unit: 'cm', pic: picture, why: { _: '상자의 앞면에서 아래쪽 모서리의 길이를 읽어요.' }, exp: `앞면은 가로 ${w}cm, 세로 ${h}cm예요.` },
            { q: '? 가 적힌 변은 상자의 어느 모서리와 길이가 같을까요?', choices: Object.values(words), a: words[ask], pic: picture, why: { _: '앞면 옆은 오른쪽 면, 앞면 위는 윗면이에요. 접은 모습을 떠올려 보세요.' }, exp: `${words[ask]}예요. 상자에서 그 길이를 읽어요.` },
        ],
        exp: `접으면 ${words[ask]}가 되니까 ${a}cm예요.`,
    };
};
const badNet = () => {
    const c = 40;
    const cells = [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 0]];
    return pic(330, 110, [...cells.map(([x, y]) => rect(85 + x * c, 12 + y * c, c, c, y === 0 ? 'c' : 'white')), text(85 + 1.5 * c, 12 + 0.5 * c, '겹침', { size: 13 }), text(85 + 2.5 * c, 12 + 0.5 * c, '겹침', { size: 13 })]);
};
const lesson5 = {
    warm: [seenCount],
    explore: {
        say: '상자를 모서리를 따라 잘라 펼쳤어요. 다시 접어 볼까요?', q: '옆면이 똑바로 서서 상자가 꼭 닫히게 밀어 보세요.',
        slide: { min: 0, max: 90, step: 15, start: 0, pic: foldPic, label: (v) => `${v}° 접었어요` }, a: 90,
        why: { 0: '아직 펼쳐져 있어요. 밀어서 접어 보세요.', _: '뚜껑이 아직 덜 닫혔어요. 끝까지 접어 보세요.' }, exp: '옆면이 바닥과 직각이 되면 상자가 닫혀요.',
    },
    show: [
        { say: '모서리를 잘라서 펼친 그림을 전개도라고 해요. 접으면 다시 상자가 돼요.', pic: foldPic(45) },
        { say: '잘린 모서리는 실선으로, 접는 모서리는 점선으로 그려요. 면은 6개예요.', pic: netPic(8, 5, 5) },
        { say: '같은 색끼리 마주 보는 면이에요. 한 줄로 이어진 네 면은 한 칸 건너뛴 면끼리 짝이에요.', pic: netPic(8, 5, 5, { paint: { 가: 'soft', 다: 'soft', 나: 'a', 라: 'a', 마: 'b', 바: 'b' } }) },
        { say: '접었을 때 만나는 두 모서리는 길이가 같아야 해요. 양 끝의 두 변도 접으면 만나요.', pic: netPic(8, 5, 5, { labels: [[0, 7.5, '5cm', 18, 0], [26, 7.5, '5cm', -18, 0]], names: false }) },
        { say: '접었을 때 겹치는 면이 있으면 전개도가 아니에요. 이 그림은 뚜껑이 두 개라 바닥이 비어요.', pic: badNet() },
    ],
    make: [oppositeOnNet, netLength],
    types: ['g5-cube-nets:2', 'g5-cube-nets:3'],
    remember: '전개도를 접으면 마주 보는 면이 3쌍이고, 만나는 모서리의 길이가 같아요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
