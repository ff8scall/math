import { card, circle, line, part, pic, poly, range, rect, sum, text } from '../kit.js';
import { whys } from './pics2.js';

// --- Points and shapes
const RAD = Math.PI / 180;
const middle = (points) => [0, 1].map((axis) => sum(points.map((p) => p[axis])) / points.length);
const turn = (points, deg, [cx, cy] = middle(points)) => points.map(([x, y]) => [cx + (x - cx) * Math.cos(deg * RAD) - (y - cy) * Math.sin(deg * RAD), cy + (x - cx) * Math.sin(deg * RAD) + (y - cy) * Math.cos(deg * RAD)]);
const flip = (points) => points.map(([x, y]) => [-x, y]);
const box = (points) => { const [xs, ys] = [0, 1].map((axis) => points.map((p) => p[axis])); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const placeAt = (points, cx, cy, scale) => { const [x1, y1, x2, y2] = box(points); return points.map(([x, y]) => [cx + (x - (x1 + x2) / 2) * scale, cy + (y - (y1 + y2) / 2) * scale]); };
const away = ([x, y], [cx, cy], far) => { const long = Math.hypot(x - cx, y - cy) || 1; return [x + ((x - cx) / long) * far, y + ((y - cy) / long) * far]; };
const shift = (points, dx, dy) => points.map(([x, y]) => [x + dx, y + dy]);
const nextOf = (points, i) => points[(i + 1) % points.length];
// A triangle from its three sides: ab, bc, ca
const triangle = ([ab, bc, ca]) => { const x = (ab * ab + bc * bc - ca * ca) / (2 * bc); return [[x, -Math.sqrt(ab * ab - x * x)], [0, 0], [bc, 0]]; };
// The place just outside the middle of side i
const besideSide = (points, i, far = 13) => {
    const [[x1, y1], [x2, y2]] = [points[i], nextOf(points, i)];
    const [mx, my, long] = [(x1 + x2) / 2, (y1 + y2) / 2, Math.hypot(x2 - x1, y2 - y1)];
    const [nx, ny] = [(y2 - y1) / long, (x1 - x2) / long];
    const [cx, cy] = middle(points);
    const way = (mx - cx) * nx + (my - cy) * ny > 0 ? 1 : -1;
    return [mx + nx * far * way, my + ny * far * way];
};
const named = (points, names, { sides = [], angles = [] } = {}) => {
    const center = middle(points);
    return [
        poly(points, 'soft'), ...points.map((p, i) => text(...away(p, center, 12), names[i], { size: 14, bold: true })),
        ...sides.flatMap((label, i) => (label ? [text(...besideSide(points, i, 20), label, { size: 13 })] : [])),
        ...angles.flatMap((label, i) => (label ? [text(...away(points[i], center, { 35: -44, 40: -40, 45: -36, 50: -34, 55: -34, 60: -34, 65: -34, 70: -32 }[parseInt(label, 10)] ?? -28), label, { size: 13 })] : [])),
    ];
};
const inOrder = (...names) => [...names].sort().join('');

// --- 1. 합동
const TURNS = [(p) => flip(p), (p) => turn(p, 180), (p) => flip(turn(p, 180)), (p) => turn(p, 90), (p) => flip(turn(p, 90))];
const twins = (r, shape) => {
    const [a, b] = [shape, r.pick(TURNS)(shape)];
    const scale = Math.min(...[a, b].map((p) => { const [x1, y1, x2, y2] = box(p); return Math.min(104 / (x2 - x1), 112 / (y2 - y1)); }));
    return [placeAt(a, 84, 84, scale), placeAt(b, 254, 84, scale)];
};
const SIDES = [[5, 8, 10], [6, 9, 11], [7, 10, 13], [6, 10, 8], [9, 12, 7], [8, 13, 10], [5, 7, 9], [12, 9, 15]];
const ANGLES = [[80, 60, 40], [60, 85, 35], [85, 40, 55], [90, 50, 40], [65, 80, 35], [75, 45, 60]];
const pairOf = (r, kind) => {
    const values = r.shuffle(r.pick(kind === 'side' ? SIDES : ANGLES)); // sides 0-1, 1-2, 2-0 or angles at 0, 1, 2
    const [first, second] = twins(r, triangle(kind === 'side' ? values : [2, 0, 1].map((i) => Math.sin(values[i] * RAD))));
    return { values, first, second, names: ['ㄱ', 'ㄴ', 'ㄷ'], others: r.shuffle(['ㄹ', 'ㅁ', 'ㅂ']) };
};
const cornerStep = ({ names, others, i, picture }) => ({
    q: `두 삼각형을 포개면 점 ${others[i]}과 겹치는 점은 어느 것일까요?`, choices: names.map((n) => `점 ${n}`), a: `점 ${names[i]}`, pic: picture,
    why: { _: `점 ${others[i]}에 있는 각이 뾰족한지 넓은지 보고, 똑같이 생긴 각을 찾아보세요.` }, exp: `점 ${others[i]}의 대응점은 점 ${names[i]}이에요.`,
});
const corresponding = (r) => {
    const kind = r.pick(['side', 'side', 'angle']);
    const isSide = kind === 'side';
    const { values, first, second, names, others } = pairOf(r, kind);
    const unit = isSide ? 'cm' : '°';
    const labels = values.map((v) => `${v}${unit}`);
    const picture = pic(338, 168, [...named(first, names, isSide ? { sides: labels } : { angles: labels }), ...named(second, others)]);
    const i = r.int(0, 2);
    const [j, before] = [(i + 1) % 3, (i + 2) % 3];
    const nameOf = (list, k) => (isSide ? `변 ${inOrder(list[k], list[(k + 1) % 3])}` : `각 ${[list[(k + 1) % 3], list[(k + 2) % 3]].sort().join(list[k])}`);
    const [asked, partner] = [nameOf(others, i), nameOf(names, i)];
    return {
        q: `두 삼각형은 서로 합동이에요. ${asked}은 ${isSide ? '몇 cm' : '몇 도'}일까요?`, a: values[i], unit, pic: picture,
        why: whys(values[i], [j, before].map((k) => [values[k], `${labels[k]}는 ${nameOf(names, k)}의 ${isSide ? '길이' : '크기'}예요. ${asked}과 겹치는 ${isSide ? '변' : '각'}은 어느 것일까요?`]), '두 도형을 돌리거나 뒤집어 포갠다고 생각해 보세요. 모양이 같은 자리를 찾아요.'),
        steps: [
            cornerStep({ names, others, i, picture }), ...(isSide ? [cornerStep({ names, others, i: j, picture })] : []),
            { q: `${asked}과 겹치는 ${isSide ? '변' : '각'}은 어느 것일까요?`, choices: range(3).map((k) => nameOf(names, k)), a: partner, pic: picture, why: { _: isSide ? '앞에서 찾은 두 대응점을 이은 변이에요.' : '가운데 글자가 각의 꼭짓점이에요. 대응점을 가운데에 놓아요.' }, exp: `${asked}의 짝은 ${partner}이에요. 그림에서 값을 읽어요.` },
        ],
        exp: `${asked}은 ${partner}과 겹쳐요. 그래서 ${labels[i]}예요.`,
    };
};
const around = (r) => {
    const { values, first, second, names, others } = pairOf(r, 'side');
    const hidden = r.int(0, 2);
    const labels = values.map((v) => `${v}cm`);
    const picture = pic(338, 168, [...named(first, names, { sides: labels.map((l, i) => (i === hidden ? '' : l)) }), ...named(second, others, { sides: labels.map((l, i) => (i === hidden ? l : '')) })]);
    const total = sum(values);
    const [gap, partner] = [names, others].map((list) => `변 ${inOrder(list[hidden], list[(hidden + 1) % 3])}`);
    return {
        q: '두 삼각형은 서로 합동이에요. 삼각형 ㄱㄴㄷ의 둘레는 몇 cm일까요?', a: total, unit: 'cm', pic: picture,
        why: whys(total, [[total - values[hidden], `적힌 두 변만 더했어요. ${gap}의 길이도 필요해요.`], [values[hidden], '한 변의 길이예요. 둘레는 세 변을 모두 더해요.'], [total * 2, '두 삼각형의 둘레를 모두 더했어요. 한 삼각형만 구해요.']], `길이가 안 적힌 ${gap}의 대응변을 찾아보세요. 대응변은 길이가 같아요.`),
        steps: [
            { q: `길이가 적히지 않은 ${gap}과 겹치는 변은 어느 것일까요?`, choices: range(3).map((k) => `변 ${inOrder(others[k], others[(k + 1) % 3])}`), a: partner, pic: picture, why: { _: '두 삼각형을 포갰을 때 겹치는 변이에요. 나머지 두 변의 자리도 견주어 보세요.' }, exp: `${gap}의 대응변은 ${partner}이에요.` },
            { q: `그러면 ${gap}은 몇 cm일까요?`, a: values[hidden], unit: 'cm', pic: picture, why: { _: '대응변의 길이는 서로 같아요.' }, exp: `${labels[hidden]}예요. 이제 세 변을 더하면 돼요.` },
        ],
        exp: `${values.join(' + ')} = ${total}이라서 ${total}cm예요.`,
    };
};
const FLAG = [[0, 0], [70, 0], [70, 40], [30, 40], [30, 90], [0, 90]];
const L1 = triangle([6, 9, 11]);
const pairPic = (options = {}, more = {}) => pic(338, 150, [...named(placeAt(L1, 84, 74, 10), ['ㄱ', 'ㄴ', 'ㄷ'], options), ...named(placeAt(flip(L1), 254, 74, 10), ['ㄹ', 'ㅁ', 'ㅂ'], more)]);
const lesson1 = {
    warm: [{
        q: '이 도형을 오른쪽으로 뒤집은 모양을 고르세요.', pic: pic(300, 100, [poly(shift(FLAG, 115, 5), 'soft')]),
        choices: [card('가', 90, 100, [poly(shift(FLAG, 10, 5), 'soft')]), card('나', 90, 100, [poly(shift(flip(FLAG), 80, 5), 'soft')]), card('다', 90, 100, [poly(shift(turn(FLAG, 180, [35, 45]), 10, 5), 'soft')])], a: '나',
        why: { 가: '처음과 똑같아요. 뒤집으면 왼쪽과 오른쪽이 바뀌어요.', 다: '위와 아래도 바뀌었어요. 왼쪽과 오른쪽만 바뀌어야 해요.' }, exp: '오른쪽으로 뒤집으면 왼쪽과 오른쪽이 바뀌어요.',
    }],
    explore: {
        say: '종이에서 오린 두 도형이에요. 하나를 옮겨서 포개 볼까요?', q: '두 도형을 포개면 어떻게 되나요?',
        tap: { label: '오른쪽 도형 옮기기', n: 3, pic: (k) => pic(330, 130, [poly(shift(FLAG, 40, 20), 'soft', 'bold'), poly(shift(FLAG, 220 - 60 * k, 20), k === 3 ? 'b' : 'a')]) },
        choices: ['완전히 겹쳐요', '한쪽이 남아요'], a: '완전히 겹쳐요', why: { _: '아래에 있던 도형이 밖으로 나온 곳이 있는지 살펴보세요.' }, exp: '남는 곳 없이 완전히 겹쳐요.',
    },
    show: [
        { say: '모양과 크기가 같아서 포개면 완전히 겹치는 두 도형을 서로 합동이라고 해요.', pic: pic(330, 110, [poly(shift(FLAG, 60, 10), 'soft'), poly(shift(FLAG, 200, 10), 'soft')]) },
        { say: '돌리거나 뒤집어서 겹쳐도 합동이에요. 세 도형은 모두 합동이에요.', pic: pic(330, 130, [poly(shift(FLAG, 15, 10), 'soft'), poly(placeAt(turn(FLAG, 90), 165, 55, 1), 'soft'), poly(shift(flip(FLAG), 315, 10), 'soft'), text(50, 118, '처음', { size: 13 }), text(165, 118, '돌리기', { size: 13 }), text(280, 118, '뒤집기', { size: 13 })]) },
        { say: '모양이 같아도 크기가 다르면 합동이 아니에요.', pic: pic(330, 110, [poly(shift(FLAG, 60, 10), 'soft'), poly(placeAt(FLAG, 235, 55, 0.6), 'white')]) },
        { say: '합동인 두 도형을 포갤 때 겹치는 점은 대응점, 겹치는 변은 대응변, 겹치는 각은 대응각이에요.', pic: pairPic(), eq: '점 ㄱ ↔ 점 ㄹ, 변 ㄴㄷ ↔ 변 ㅁㅂ' },
        { say: '완전히 겹치니까 대응변의 길이가 서로 같아요. 대응각의 크기도 서로 같아요.', pic: pairPic({ sides: ['6cm', '9cm', '11cm'] }, { sides: ['6cm', '9cm', '11cm'] }) },
    ],
    make: [corresponding, around],
    types: ['g5-congruent:1', 'g5-congruent:2'],
    remember: '포개어 완전히 겹치면 합동이에요. 대응변의 길이와 대응각의 크기가 같아요.',
};

// --- Shapes to fold or to turn
const ring = (n) => range(n).map((i) => [Math.sin((360 / n) * i * RAD) * 36, -Math.cos((360 / n) * i * RAD) * 36]);
const SHAPES = {
    이등변삼각형: { p: [[0, -34], [26, 32], [-26, 32]], isLine: true, isPoint: false },
    마름모: { p: [[0, -36], [24, 0], [0, 36], [-24, 0]], isLine: true, isPoint: true },
    직사각형: { p: [[-38, -22], [38, -22], [38, 22], [-38, 22]], isLine: true, isPoint: true },
    정오각형: { p: ring(5), isLine: true, isPoint: false },
    정육각형: { p: ring(6), isLine: true, isPoint: true },
    사다리꼴: { p: [[-20, -26], [20, -26], [38, 26], [-38, 26]], isLine: true, isPoint: false },
    화살표: { p: [[0, -36], [30, -4], [12, -4], [12, 34], [-12, 34], [-12, -4], [-30, -4]], isLine: true, isPoint: false },
    평행사변형: { p: [[-20, -24], [42, -24], [20, 24], [-42, 24]], isLine: false, isPoint: true },
    지그재그: { p: [[-38, -30], [12, -30], [12, 6], [38, 6], [38, 30], [-12, 30], [-12, -6], [-38, -6]], isLine: false, isPoint: true },
    직각삼각형: { p: [[-40, -26], [-40, 26], [40, 26]], isLine: false, isPoint: false },
    기운사각형: { p: [[-30, -30], [16, -22], [38, 30], [-36, 18]], isLine: false, isPoint: false },
};
const shapeCard = (label, key) => card(label, 100, 90, [poly(shift(SHAPES[key].p, 50, 45), 'soft')]);
const mirrorAt = (points, x) => points.map(([px, py]) => [2 * x - px, py]);
const foldPic = (key) => {
    const points = placeAt(SHAPES[key].p, 165, 75, 1.6);
    return pic(330, 150, [poly(points, 'soft'), poly(mirrorAt(points, 165), 'none', 'help'), line(165, 4, 165, 146, 'bold')]);
};
// Balance point of the area, so that a turn goes around the true middle
const heart = (points) => {
    let [area, cx, cy] = [0, 0, 0];
    points.forEach(([x1, y1], i) => { const [x2, y2] = nextOf(points, i); const c = x1 * y2 - x2 * y1; area += c; cx += (x1 + x2) * c; cy += (y1 + y2) * c; });
    return [cx / (3 * area), cy / (3 * area)];
};
const turnPic = (key) => {
    const points = placeAt(SHAPES[key].p, 165, 85, 1.4);
    const center = heart(points);
    return pic(330, 170, [poly(points, 'soft'), poly(turn(points, 180, center), 'none', 'help'), circle(...center, 4, 'dark')]);
};
const pickShapes = (kind) => (r) => {
    const isLine = kind === 'line';
    const right = Object.keys(SHAPES).filter((key) => SHAPES[key][isLine ? 'isLine' : 'isPoint']);
    const tricky = isLine ? ['평행사변형', '지그재그'] : ['이등변삼각형', '정오각형', '사다리꼴', '화살표'];
    const other = Object.keys(SHAPES).filter((key) => !right.includes(key));
    const wrong = r.until(() => r.pickN(other, 2), (list) => list.some((key) => tricky.includes(key)));
    const keys = r.shuffle([...r.pickN(right, 2), ...wrong]);
    const labels = ['가', '나', '다', '라'];
    const a = labels.filter((_, i) => right.includes(keys[i]));
    const what = isLine ? '선대칭도형' : '점대칭도형';
    return {
        q: `${what}을 모두 고르세요.`, input: 'pick', choices: keys.map((key, i) => shapeCard(labels[i], key)), a,
        why: (response) => {
            const bad = response.split(',').map((label) => labels.indexOf(label)).find((i) => i >= 0 && !right.includes(keys[i]));
            if (bad !== undefined && keys[bad] === '평행사변형') return `${labels[bad]} 도형은 반으로 나뉘지만, 접으면 끝이 삐져나와요. 접는 모습을 떠올려 보세요.`;
            if (bad !== undefined) return isLine ? `${labels[bad]} 도형을 접으면 완전히 겹칠까요? 접는 선을 여러 곳에 그어 보세요.` : `${labels[bad]} 도형을 거꾸로 돌려 보세요. 뾰족한 곳이 처음과 같은 자리에 올까요?`;
            return isLine ? '하나 더 있어요. 접으면 겹치는 도형을 더 찾아보세요.' : '하나 더 있어요. 거꾸로 돌려도 처음과 똑같은 모양을 찾아보세요.';
        },
        steps: keys.map((key, i) => ({
            q: isLine ? `${labels[i]} 도형을 굵은 선을 따라 접었어요. 점선은 접어서 넘어간 모양이에요. 완전히 겹치나요?` : `${labels[i]} 도형을 점을 중심으로 180° 돌렸어요. 점선은 돌린 모양이에요. 완전히 겹치나요?`,
            choices: ['완전히 겹쳐요', '겹치지 않아요'], a: right.includes(key) ? '완전히 겹쳐요' : '겹치지 않아요', pic: isLine ? foldPic(key) : turnPic(key),
            why: { _: '점선이 도형의 둘레와 꼭 맞는지, 삐져나온 곳이 있는지 보세요.' }, exp: right.includes(key) ? `꼭 맞게 겹쳐서 ${what}이에요.` : isLine ? '점선이 삐져나왔어요. 다른 선으로 접어도 겹치지 않아요.' : '점선이 삐져나왔어요. 점대칭도형이 아니에요.',
        })),
        exp: `${a.join(', ')} 도형은 ${isLine ? '접으면' : '180° 돌리면'} 완전히 겹쳐요.`,
    };
};

// --- 2. 선대칭도형
const HOUSE = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ'];
// ㄱ on the axis, ㄴ and ㅁ, ㄷ and ㄹ are partners
const housePic = ({ wide = 6, low = 4, top = 4, high = 9, half, other, left, right, angle, isPlain = false } = {}) => {
    const u = Math.min(100 / wide, 130 / high);
    const at = (x, y) => [165 + x * u, 24 + y * u];
    const points = [at(0, 0), at(-wide, top), at(-low, high), at(low, high), at(wide, top)];
    const [, b, , , e] = points;
    return pic(330, 24 + high * u + 26, [
        poly(points, 'soft'), line(165, 2, 165, 24 + high * u + 22, 'help'),
        text(151, 12, 'ㄱ', { size: 14, bold: true }), ...points.slice(1).map((p, i) => text(...away(p, middle(points), 13), HOUSE[i + 1], { size: 14, bold: true })),
        ...(isPlain ? [] : [line(...b, ...e, 'dash'), text(176, b[1] - 11, 'ㅂ', { size: 14, bold: true })]),
        ...(half ? [text((b[0] + 165) / 2, b[1] + 14, half, { size: 13 })] : []), ...(other ? [text((165 + e[0]) / 2, b[1] + 14, other, { size: 13 })] : []),
        ...[[left, 0], [right, 4]].flatMap(([label, i]) => (label ? [text(...besideSide(points, i, 20), label, { size: 13 })] : [])),
        ...(angle ? [text(b[0] + 28, b[1] + 4, angle, { size: 13 })] : []),
    ]);
};
const cornerOf = (points, i) => { const n = points.length; const [p, q, s] = [points[(i + n - 1) % n], points[i], points[(i + 1) % n]]; const t = Math.abs(Math.atan2(p[1] - q[1], p[0] - q[0]) - Math.atan2(s[1] - q[1], s[0] - q[0])) / RAD; return Math.round(Math.min(t, 360 - t) / 5) * 5; };
const lengthLine = (r) => {
    const kind = r.pick(['whole', 'half', 'side', 'angle']);
    const [wide, top] = [r.int(5, 9), r.int(3, 5)];
    const [low, high] = [wide - r.int(1, 3), top + r.int(4, 6)];
    const shape = { wide, low, top, high };
    if (kind === 'side' || kind === 'angle') {
        const isSide = kind === 'side';
        const v = isSide ? Math.round(Math.hypot(wide, top)) : cornerOf([[0, 0], [-wide, top], [-low, high]], 1);
        const picture = housePic({ ...shape, isPlain: true, ...(isSide ? { left: `${v}cm` } : { angle: `${v}°` }) });
        const [given, asked] = isSide ? ['변 ㄱㄴ', '변 ㄱㅁ'] : ['각 ㄱㄴㄷ', '각 ㄱㅁㄹ'];
        return {
            q: `빨간 점선이 대칭축인 선대칭도형이에요. ${asked}은 ${isSide ? '몇 cm' : '몇 도'}일까요?`, a: v, unit: isSide ? 'cm' : '°', pic: picture,
            why: whys(v, [[v * 2, '두 배가 아니에요. 접으면 겹치는 짝은 서로 같아요.'], [isSide ? v / 2 : 180 - v, isSide ? '반으로 나누지 않아요. 접으면 겹치는 짝은 서로 같아요.' : '빼지 않아요. 접으면 겹치는 짝은 서로 같아요.']], `점선을 따라 접으면 ${asked}은 어디와 겹칠까요?`),
            steps: [
                { q: '접으면 점 ㅁ과 겹치는 점은 어느 것일까요?', choices: ['점 ㄱ', '점 ㄴ', '점 ㄷ'], a: '점 ㄴ', pic: picture, why: { _: '점선에서 같은 만큼 떨어진 반대쪽 점이에요. 높이도 같아요.' }, exp: '점 ㅁ의 대응점은 점 ㄴ이에요.' },
                { q: `${asked}과 겹치는 것은 어느 것일까요?`, choices: isSide ? ['변 ㄱㄴ', '변 ㄴㄷ', '변 ㄷㄹ'] : ['각 ㄱㄴㄷ', '각 ㄴㄷㄹ', '각 ㄴㄱㅁ'], a: given, pic: picture, why: { _: isSide ? '점 ㅁ이 점 ㄴ으로 바뀐 이름을 찾아보세요. 점 ㄱ은 그대로예요.' : '가운데 글자가 점 ㄴ인 각을 찾아보세요.' }, exp: `${asked}은 ${given}과 겹쳐요. 그래서 ${isSide ? '길이' : '크기'}가 같아요.` },
            ],
            exp: `접으면 겹치는 ${given}과 같아서 ${v}${isSide ? 'cm' : '°'}예요.`,
        };
    }
    const isBig = kind === 'whole';
    const [given, a] = isBig ? [wide, wide * 2] : [wide * 2, wide];
    const picture = housePic({ ...shape, ...(isBig ? { half: `${wide}cm` } : {}) });
    return {
        q: `빨간 점선이 대칭축인 선대칭도형이에요. ${isBig ? '선분 ㄴㅂ' : '선분 ㄴㅁ'}이 ${given}cm이면 ${isBig ? '선분 ㄴㅁ' : '선분 ㄴㅂ'}은 몇 cm일까요?`, a, unit: 'cm', pic: picture,
        why: whys(a, isBig ? [[wide, '그것은 대칭축까지의 길이예요. 반대쪽에도 똑같은 길이가 있어요.'], [wide + 2, '같은 길이가 두 번 있어요. 2를 더하는 것과 달라요.']] : [[given, '그것은 점 ㄴ부터 점 ㅁ까지 전체예요. 대칭축까지만 구해요.'], [given * 2, '두 배로 하면 더 길어져요. 대칭축은 한가운데를 지나요.']], '점 ㄴ과 점 ㅁ은 대칭축에서 같은 거리에 있어요.'),
        steps: [
            { q: '점 ㄴ의 대응점은 어느 것일까요?', choices: ['점 ㄷ', '점 ㄹ', '점 ㅁ'], a: '점 ㅁ', pic: picture, why: { _: '점선을 따라 접으면 점 ㄴ이 어디로 갈까요?' }, exp: '점 ㄴ과 점 ㅁ이 대응점이에요.' },
            { q: '선분 ㄴㅂ과 길이가 같은 선분은 어느 것일까요?', choices: ['선분 ㅁㅂ', '선분 ㄴㅁ', '변 ㄱㄴ'], a: '선분 ㅁㅂ', pic: picture, why: { _: '대응점은 대칭축에서 같은 거리에 있어요.' }, exp: `두 길이가 같아요. 그래서 ${isBig ? `${wide}cm가 두 번이에요` : `${given}cm를 둘로 똑같이 나눠요`}.` },
        ],
        exp: isBig ? `${wide} × 2 = ${a}이라서 ${a}cm예요.` : `${given} ÷ 2 = ${a}이라서 ${a}cm예요.`,
    };
};
const WING = [[60, 20], [130, 45], [200, 20], [185, 75], [200, 130], [130, 105], [60, 130], [75, 75]];
const lesson2 = {
    warm: [corresponding],
    explore: {
        say: '굵은 선을 따라 종이를 접을 거예요. 점선은 접었을 때 넘어가는 모양이에요.', q: '완전히 겹치도록 접는 선을 옮겨 보세요.',
        slide: { min: 1, max: 9, start: 3, pic: (v) => pic(330, 150, [poly(shift(WING, 35, 0), 'soft'), poly(shift(mirrorAt(WING, 130 + (v - 5) * 10), 35, 0), 'none', 'help'), line(165 + (v - 5) * 10, 4, 165 + (v - 5) * 10, 146, 'bold')]), label: (v) => `접는 선 자리 ${v}` }, a: 5,
        why: { _: '점선 모양이 도형과 꼭 맞을 때까지 접는 선을 움직여 보세요.' }, exp: '접는 선이 한가운데에 오면 양쪽이 완전히 겹쳐요.',
    },
    show: [
        { say: '한 직선을 따라 접어서 완전히 겹치는 도형을 선대칭도형이라고 해요. 그 직선이 대칭축이에요.', pic: pic(330, 150, [poly(shift(WING, 35, 0), 'soft'), line(165, 2, 165, 148, 'help'), text(192, 12, '대칭축', { size: 13 })]) },
        { say: '대칭축은 여러 개일 수도 있어요. 정사각형은 4개예요.', pic: pic(330, 150, [rect(115, 25, 100, 100, 'soft'), line(165, 8, 165, 142, 'help'), line(98, 75, 232, 75, 'help'), line(103, 13, 227, 137, 'help'), line(103, 137, 227, 13, 'help')]) },
        { say: '접었을 때 겹치는 점, 변, 각이 서로 짝이에요. 짝끼리는 길이와 크기가 같아요.', pic: housePic({ isPlain: true, left: '7cm', right: '7cm' }), eq: '변 ㄱㄴ = 변 ㄱㅁ' },
        { say: '대응점을 이은 선분은 대칭축과 수직으로 만나요. 대칭축까지의 거리는 양쪽이 같아요.', pic: housePic({ half: '6cm', other: '6cm' }), eq: '선분 ㄴㅂ = 선분 ㅁㅂ' },
        { say: '평행사변형은 접으면 끝이 삐져나와요. 그래서 이 도형은 선대칭도형이 아니에요.', pic: foldPic('평행사변형') },
    ],
    make: [lengthLine, pickShapes('line')],
    remember: '접어서 완전히 겹치면 선대칭도형, 접는 선은 대칭축이에요.',
};

// --- 3. 점대칭도형
const LETTERS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ'];
const centered = (half) => [...half, ...half.map(([x, y]) => [-x, -y])];
const HALVES = [[[-50, -50], [-100, 50]], [[-90, -45], [-60, 45]], [[-40, -55], [-100, -10], [-50, 50]], [[-70, -50], [-95, 25], [-20, 55]]];
// Beside the middle of the line from a corner to the centre, away from its name
const besideRay = ([x, y]) => { const long = Math.hypot(x - 165, y - 80); const [nx, ny] = [(80 - y) / long, (x - 165) / long]; const way = ny < 0 ? 1 : -1; return [(x + 165) / 2 + nx * way * 27, (y + 80) / 2 + ny * way * 18]; };
const centerPic = (half, { ray, label, side, angle } = {}) => {
    const points = shift(centered(half), 165, 80);
    const n = points.length;
    return pic(330, 162, [
        poly(points, 'soft'), ...points.map((p, i) => text(...away(p, [165, 80], 13), LETTERS[i], { size: 14, bold: true })),
        ...(ray === undefined ? [] : [line(...points[ray], ...points[ray + n / 2], 'dash')]), circle(165, 80, 4, 'dark'), text(165, 97, 'ㅇ', { size: 14, bold: true }),
        ...(label ? [text(...besideRay(points[ray]), label, { size: 13 })] : []),
        ...(side ? [text(...besideSide(points, side[0], 20), side[1], { size: 13 })] : []),
        ...(angle ? [text(...away(points[angle[0]], [165, 80], -32), angle[1], { size: 13 })] : []),
    ]);
};
const lengthPoint = (r) => {
    const half = r.pick(HALVES);
    const n = half.length * 2;
    const kind = r.pick(['whole', 'half', 'side', 'angle']);
    const i = r.int(0, n / 2 - 1);
    const j = i + n / 2;
    const [me, mate] = [LETTERS[i], LETTERS[j]];
    const v = r.int(4, 12);
    const others = range(n).filter((k) => k !== i && k !== j);
    const mateStep = (picture) => ({ q: `점 ㅇ을 중심으로 180° 돌리면 점 ${me}은 어느 점과 겹칠까요?`, choices: r.shuffle([mate, LETTERS[others[0]], LETTERS[others.at(-1)]]).map((c) => `점 ${c}`), a: `점 ${mate}`, pic: picture, why: { _: `점 ${me}에서 점 ㅇ을 지나 똑바로 나아가 보세요.` }, exp: `점 ${me}의 대응점은 점 ${mate}이에요.` });
    if (kind === 'side' || kind === 'angle') {
        const isSide = kind === 'side';
        const points = centered(half);
        const nameOf = (k) => (isSide ? `변 ${inOrder(LETTERS[k], LETTERS[(k + 1) % n])}` : `각 ${[LETTERS[(k + n - 1) % n], LETTERS[(k + 1) % n]].sort().join(LETTERS[k])}`);
        const value = isSide ? Math.round(Math.hypot(points[i][0] - points[i + 1][0], points[i][1] - points[i + 1][1]) / 12) : cornerOf(points, i);
        const picture = centerPic(half, isSide ? { side: [i, `${value}cm`] } : { angle: [i, `${value}°`] });
        return {
            q: `점 ㅇ이 대칭의 중심인 점대칭도형이에요. ${nameOf(j)}은 ${isSide ? '몇 cm' : '몇 도'}일까요?`, a: value, unit: isSide ? 'cm' : '°', pic: picture,
            why: whys(value, [[value * 2, '두 배가 아니에요. 돌리면 겹치는 짝은 서로 같아요.'], [180 - value, '빼지 않아요. 돌리면 겹치는 짝은 서로 같아요.']], `180° 돌리면 ${nameOf(j)}은 어디와 겹칠까요?`),
            steps: [
                mateStep(picture),
                { q: `${nameOf(j)}과 겹치는 것은 어느 것일까요?`, choices: r.shuffle([nameOf(i), nameOf((i + 1) % n), ...(n > 4 ? [nameOf((i + 2) % n)] : [])]), a: nameOf(i), pic: picture, why: { _: '글자마다 대응점으로 바꾸어 이름을 만들어 보세요.' }, exp: `${nameOf(i)}과 겹쳐요. 그래서 ${isSide ? '길이' : '크기'}가 같아요.` },
            ],
            exp: `180° 돌리면 겹치는 ${nameOf(i)}과 같아서 ${value}${isSide ? 'cm' : '°'}예요.`,
        };
    }
    const isBig = kind === 'whole';
    const [given, a] = isBig ? [v, v * 2] : [v * 2, v];
    const picture = centerPic(half, { ray: i, ...(isBig ? { label: `${v}cm` } : {}) });
    const [whole, short] = [`선분 ${me}${mate}`, `선분 ${me}ㅇ`];
    return {
        q: `점 ㅇ이 대칭의 중심인 점대칭도형이에요. ${isBig ? short : whole}이 ${given}cm이면 ${isBig ? whole : short}은 몇 cm일까요?`, a, unit: 'cm', pic: picture,
        why: whys(a, isBig ? [[v, '중심까지의 길이예요. 중심을 지나 반대쪽까지 가야 해요.'], [v + 2, '같은 길이가 두 번 있어요. 2를 더하는 것과 달라요.']] : [[given, '점과 점 사이 전체예요. 중심까지만 구해요.'], [given * 2, '두 배로 하면 더 길어져요. 중심은 한가운데에 있어요.']], '대칭의 중심에서 두 대응점까지의 거리는 서로 같아요.'),
        steps: [
            mateStep(picture),
            { q: `${short}과 길이가 같은 선분은 어느 것일까요?`, choices: r.shuffle([`선분 ${mate}ㅇ`, whole]), a: `선분 ${mate}ㅇ`, pic: picture, why: { _: '중심에서 두 대응점까지의 거리는 같아요.' }, exp: `두 길이가 같아요. 그래서 ${isBig ? `${v}cm가 두 번이에요` : `${given}cm를 둘로 똑같이 나눠요`}.` },
        ],
        exp: isBig ? `${v} × 2 = ${a}이라서 ${a}cm예요.` : `${given} ÷ 2 = ${a}이라서 ${a}cm예요.`,
    };
};
const SLANT = [[-40, -40], [85, -40], [40, 40], [-85, 40]];
const spinPic = (deg) => { const points = shift(SLANT, 165, 100); return pic(330, 200, [poly(turn(points, deg, [165, 100]), 'soft'), poly(points, 'none', 'help'), circle(165, 100, 4, 'dark')]); };
const upsideDown = () => { const p = ring(3).map(([x, y]) => [165 + x * 1.7, 82 + y * 1.7]); return pic(330, 164, [poly(p, 'soft'), poly(turn(p, 180, [165, 82]), 'none', 'help'), circle(165, 82, 4, 'dark')]); };
const lesson3 = {
    warm: [lengthLine],
    explore: {
        say: '평행사변형의 가운데 점에 핀을 꽂고 돌려요. 점선은 처음 자리예요.', q: '한 바퀴를 다 돌기 전에 처음 자리와 완전히 겹치게 돌려 보세요.',
        slide: { min: 0, max: 330, step: 30, start: 30, pic: spinPic, label: (v) => `${v}° 돌렸어요` }, a: 180,
        why: { 0: '아직 돌리지 않았어요. 조금씩 돌려 보세요.', 90: '아직 점선과 어긋나 있어요. 더 돌려 보세요.', _: '색칠한 도형이 점선과 꼭 맞는 때를 찾아보세요.' }, exp: '반 바퀴인 180°를 돌리면 처음 자리와 완전히 겹쳐요.',
    },
    show: [
        { say: '한 점을 중심으로 180° 돌려서 처음과 완전히 겹치는 도형을 점대칭도형이라고 해요.', pic: spinPic(180), eq: '반 바퀴 = 180°' },
        { say: '그 점이 대칭의 중심이에요. 돌리면 점 ㄱ은 점 ㄷ 자리로 가요. 두 점이 대응점이에요.', pic: centerPic(HALVES[0], { ray: 0 }), eq: '점 ㄱ ↔ 점 ㄷ' },
        { say: '대응점을 이은 선분은 대칭의 중심을 지나요. 중심에서 두 점까지의 거리는 같아요.', pic: centerPic(HALVES[0], { ray: 0 }), eq: '선분 ㄱㅇ = 선분 ㄷㅇ' },
        { say: '정삼각형은 180° 돌리면 거꾸로 서요. 그래서 점대칭도형이 아니에요.', pic: upsideDown() },
        { say: '접어서 겹치면 선대칭, 돌려서 겹치면 점대칭이에요. 이 평행사변형은 점대칭이지만 선대칭은 아니에요.', pic: pic(330, 120, [poly(placeAt(SLANT, 85, 50, 0.75), 'soft'), poly(mirrorAt(placeAt(SLANT, 85, 50, 0.75), 85), 'none', 'help'), line(85, 6, 85, 94, 'bold'), poly(placeAt(SLANT, 245, 50, 0.75), 'soft'), circle(245, 50, 4, 'dark'), text(85, 108, '접으면 어긋나요', { size: 13 }), text(245, 108, '돌리면 겹쳐요', { size: 13 })]) },
    ],
    make: [lengthPoint, pickShapes('point')],
    remember: '180° 돌려서 완전히 겹치면 점대칭도형이에요. 중심까지의 거리는 양쪽이 같아요.',
};

// --- 4. 완성하기. A board of 6 x 6 squares
const N = 6;
const ORDER = ['', '첫', '두', '세'];
const at = (row, col) => row * N + col;
const MOVES = {
    x: (cell) => at(Math.floor(cell / N), N - 1 - (cell % N)),
    y: (cell) => at(N - 1 - Math.floor(cell / N), cell % N),
    point: (cell) => N * N - 1 - cell,
};
const board = (given, { axis, done = [], star, marks = {}, paint = false } = {}) => {
    const c = 32;
    const [left, top] = [165 - (N * c) / 2, 8];
    const mid = top + (N * c) / 2;
    return pic(330, N * c + 16, [
        ...range(N * N).map((i) => {
            const square = rect(left + (i % N) * c, top + Math.floor(i / N) * c, c, c, given.includes(i) ? 'soft' : done.includes(i) ? 'a' : 'white', 'thin');
            return paint && !given.includes(i) ? part(i, square, `${Math.floor(i / N) + 1}째 줄 ${(i % N) + 1}째 칸`) : square;
        }),
        ...(axis === 'x' ? [line(165, 1, 165, top + N * c + 7, 'help')] : axis === 'y' ? [line(left - 8, mid, left + N * c + 8, mid, 'help')] : [circle(165, mid, 5, 'dark')]),
        ...Object.entries({ ...marks, ...(star === undefined ? {} : { '★': star }) }).map(([label, i]) => text(left + ((i % N) + 0.5) * c, top + (Math.floor(i / N) + 0.5) * c, label, { size: 15, bold: true })),
    ]);
};
const near = (cell) => { const [row, col] = [Math.floor(cell / N), cell % N]; return [[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N).map(([a, b]) => at(a, b)); };
const grow = (r, side, start, count) => { const shape = [start]; while (shape.length < count) shape.push(r.pick([...new Set(shape.flatMap(near))].filter((c) => side.includes(c) && !shape.includes(c)))); return shape; };
const keyOf = (cells) => [...cells].sort((a, b) => a - b).join();
const fill = (kinds) => (r) => {
    const axis = r.pick(kinds);
    const isPoint = axis === 'point';
    const isAcross = axis === 'x';
    const move = MOVES[axis];
    const side = range(N * N).filter((i) => (isAcross ? i % N < N / 2 : i < (N * N) / 2));
    const slide = (cell) => cell + (isAcross ? N / 2 : (N * N) / 2);
    // Partners that a child may mix up with the right one
    const lures = isPoint ? [MOVES.x, MOVES.y] : [slide, MOVES.point];
    const { given, star } = r.until(() => {
        const cells = grow(r, side, isAcross ? at(r.int(1, 4), 2) : at(2, r.int(1, 4)), r.int(3, 5));
        return { given: cells, star: r.pick(cells) };
    }, ({ given: cells, star: one }) => {
        const spots = [move, ...lures].map((go) => go(one));
        // Turned halves must touch the given ones, or the figure falls apart into two pieces
        if (isPoint && !cells.some((cell) => cells.includes(move(cell) - N))) return false;
        return new Set(spots).size === 3 && !spots.some((spot) => cells.includes(spot)) && [slide, ...lures].every((go) => keyOf(cells.map(go)) !== keyOf(cells.map(move)));
    });
    const a = given.map(move).sort((x, y) => x - y);
    const names = r.shuffle(['㉮', '㉯', '㉰']);
    const spots = [move, ...lures].map((go) => go(star));
    const marks = Object.fromEntries(names.map((name, i) => [name, spots[i]]));
    const far = isAcross ? N / 2 - (star % N) : N / 2 - Math.floor(star / N);
    return {
        q: isPoint ? '가운데 점이 대칭의 중심인 점대칭도형이 되도록 빈칸을 칠하세요.' : '빨간 점선이 대칭축인 선대칭도형이 되도록 빈칸을 칠하세요.', input: 'parts', places: 'exact', a, pic: board(given, { axis, paint: true }),
        why: (response) => {
            const cells = response.split(',').filter(Boolean).map(Number);
            const extra = cells.filter((cell) => !a.includes(cell));
            if (keyOf(cells) === keyOf(given.map(slide))) return `그대로 밀어서 옮긴 모양이에요. ${isPoint ? '반 바퀴 돌린' : '거울에 비친'} 모양이 되어야 해요.`;
            if (isPoint && lures.some((go) => keyOf(cells) === keyOf(given.map(go)))) return '거울에 비친 모양이에요. 점대칭은 위아래와 왼쪽 오른쪽이 모두 바뀌어요.';
            if (extra.length) return isPoint ? '자리가 다른 칸이 있어요. 칸마다 가운데 점을 지나 똑같이 더 가 보세요.' : '자리가 다른 칸이 있어요. 점선에서 몇 번째 칸인지 하나씩 세어 보세요.';
            return `아직 덜 칠했어요. 처음에 칠해진 칸은 ${given.length}개예요.`;
        },
        steps: [
            ...(isPoint
                ? [{ q: '★ 칸에서 가운데 점까지 간 다음, 똑같이 더 가면 어느 칸일까요?', choices: ['㉮', '㉯', '㉰'], a: names[0], pic: board(given, { axis, star, marks }), why: { _: '★ 칸과 가운데 점을 잇는 곧은 선을 그어 보세요. 그 선 위에 있어야 해요.' }, exp: '위아래도 바뀌고 왼쪽과 오른쪽도 바뀌어요.' }]
                : [
                    { q: '★ 칸은 점선에서 몇 번째 칸일까요?', a: far, unit: '번째', pic: board(given, { axis, star }), why: { _: '점선에 붙은 칸이 첫 번째 칸이에요.' }, exp: `점선에서 ${ORDER[far]} 번째 칸이에요.` },
                    { q: '접으면 ★ 칸과 겹치는 칸은 어느 것일까요?', choices: ['㉮', '㉯', '㉰'], a: names[0], pic: board(given, { axis, star, marks }), why: { _: `점선에서 곧게 반대쪽으로 가요. 반대쪽에서도 ${ORDER[far]} 번째 칸이에요.` }, exp: `반대쪽 ${ORDER[far]} 번째 칸이에요.` },
                ]),
            { q: '새로 칠할 칸은 모두 몇 개일까요?', a: given.length, unit: '개', pic: board(given, { axis }), why: { _: '칠해진 칸마다 짝이 하나씩 있어요.' }, exp: `칸마다 짝이 하나씩이라 ${given.length}개예요.` },
        ],
        exp: isPoint ? '가운데 점을 지나 반대쪽 같은 거리에 있는 칸을 칠해요.' : '점선에서 같은 거리에 있는 반대쪽 칸을 칠해요.',
    };
};
const HALF = [at(1, 2), at(2, 1), at(2, 2), at(3, 0), at(3, 1), at(3, 2)];
const TOP = [at(1, 1), at(2, 1), at(2, 2), at(2, 3)];
const SMALL = [at(2, 2), at(3, 2), at(3, 1)];
const lesson4 = {
    warm: [lengthPoint],
    explore: {
        say: '빨간 점선을 따라 접을 거예요. 물감을 칠하고 접으면 반대쪽에도 찍혀요.', q: '반대쪽에 찍힐 칸을 모두 칠해 보세요.', input: 'parts', places: 'exact', a: SMALL.map(MOVES.x), pic: board(SMALL, { axis: 'x', paint: true }),
        why: (response) => (response.split(',').length < 3 ? '칠해진 칸은 3개예요. 칸마다 짝을 하나씩 찾아보세요.' : '점선에서 몇 번째 칸인지 세고, 반대쪽으로 똑같이 세어 보세요.'), exp: '점선에서 같은 거리에 있는 칸에 찍혀요.',
    },
    show: [
        { say: '선대칭도형을 완성해요. ★ 칸은 대칭축에서 왼쪽으로 두 번째 칸이에요.', pic: board(HALF, { axis: 'x', star: at(2, 1) }) },
        { say: '짝이 되는 칸은 같은 줄에서 오른쪽으로 두 번째 칸이에요.', pic: board(HALF, { axis: 'x', star: at(2, 1), done: [at(2, 4)], marks: { '☆': at(2, 4) } }) },
        { say: '칸마다 똑같이 하면 선대칭도형이 완성돼요.', pic: board(HALF, { axis: 'x', done: HALF.map(MOVES.x) }) },
        { say: '점대칭도형은 점을 지나 반대쪽으로 가요. 왼쪽 위에 있던 칸은 오른쪽 아래로 가요.', pic: board(TOP, { star: at(1, 1), done: [at(4, 4)], marks: { '☆': at(4, 4) } }) },
        { say: '칸마다 똑같이 하면 점대칭도형이 완성돼요. 거꾸로 돌려 봐도 같은 모양이에요.', pic: board(TOP, { done: TOP.map(MOVES.point) }) },
    ],
    make: [fill(['x', 'y']), fill(['point'])],
    types: ['g5-line-symmetry:2', 'g5-point-symmetry:2'],
    remember: '선대칭은 대칭축 반대쪽 같은 거리, 점대칭은 중심을 지나 같은 거리에 그려요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
