import { circle, line, pic, text } from '../kit.js';
import { arc, outline, shapeCard, shapePic, triByAngles, triBySides } from './pics2.js';

const NAMES = ['ㄱ', 'ㄴ', 'ㄷ'];
const LABELS = ['가', '나', '다', '라'];
const cm = (n) => `${n}cm`;
const kindOf = (angles) => { const big = Math.max(...angles); return big > 90 ? '둔각삼각형' : big === 90 ? '직각삼각형' : '예각삼각형'; };
// Turns that never leave the triangle standing on its base
const TURNS = [0, 35, 80, 140, 180, 215, 260, 320];

// --- 1. 이등변삼각형
const twoSame = (r) => r.until(() => [r.int(4, 12), r.int(3, 14)], ([a, b]) => a !== b && b < a * 1.7 && b > a * 0.45);
const isoSide = (r) => {
    const [a, b] = twoSame(r);
    const turn = r.pick(TURNS);
    const p = triBySides(a, b, a);
    return {
        q: `변 ㄱㄴ과 변 ㄱㄷ의 길이가 같은 이등변삼각형이에요. 변 ㄱㄷ은 몇 cm일까요?`, a, unit: 'cm',
        pic: shapePic(p, { names: NAMES, sides: [cm(a), cm(b), '?'], size: 15 }, { turn }),
        why: {
            [b]: '변 ㄴㄷ의 길이예요. 변 ㄱㄷ과 길이가 같은 변을 문제에서 다시 찾아요.',
            [a + b]: '더하지 않아요. 길이가 같다고 한 두 변을 찾아요.',
            [Math.abs(a - b)]: '빼지 않아요. 길이가 같다고 한 두 변을 찾아요.',
            _: '변 ㄱㄷ은 점 ㄱ과 점 ㄷ을 이은 변이에요. 어느 변과 길이가 같다고 했나요?',
        },
        steps: [
            { q: '변 ㄱㄷ과 길이가 같은 변은 무엇일까요?', choices: r.shuffle(['변 ㄱㄴ', '변 ㄴㄷ']), a: '변 ㄱㄴ', why: { _: '문제의 첫 문장을 다시 읽어 보세요.' }, exp: '변 ㄱㄴ과 변 ㄱㄷ의 길이가 같아요.' },
            { q: '그림에서 변 ㄱㄴ은 몇 cm일까요?', a, unit: 'cm', why: { [b]: '변 ㄴㄷ의 길이예요. 점 ㄱ과 점 ㄴ을 이은 변을 보세요.', _: '점 ㄱ과 점 ㄴ을 이은 변 옆의 수를 읽어요.' }, exp: `변 ㄱㄴ이 ${a}cm니까 변 ㄱㄷ도 ${a}cm예요.` },
        ],
        exp: `이등변삼각형은 두 변의 길이가 같아요. 변 ㄱㄴ과 같은 ${a}cm예요.`,
    };
};
const isoAngle = (r) => {
    const isApex = r.bool(); // the angle between the equal sides is given
    const base = r.until(() => r.int(5, 15) * 5, (n) => n !== 60);
    const top = 180 - 2 * base;
    const p = triByAngles(base, base);
    const turn = r.pick([0, 180, 25, 330]);
    const look = { ticks: [1, 0, 1], names: NAMES };
    return isApex ? {
        q: `변 ㄱㄴ과 변 ㄱㄷ의 길이가 같아요. 각 ㄱ이 ${top}°일 때, 각 ㄴ은 몇 도일까요?`, a: base, unit: '°', pic: shapePic(p, { ...look, arcs: [true, true, true] }, { turn }),
        why: {
            [180 - top]: '각 ㄴ과 각 ㄷ을 합친 크기예요. 두 각은 크기가 같으니 반으로 나눠요.',
            [top]: '각 ㄱ의 크기예요. 크기가 같은 두 각은 각 ㄴ과 각 ㄷ이에요.',
            [top / 2]: `먼저 180°에서 ${top}°를 빼고, 남은 것을 반으로 나눠요.`,
            _: `삼각형의 세 각을 더하면 180°예요. ${top}°를 뺀 나머지를 두 각이 똑같이 나눠 가져요.`,
        },
        steps: [
            { q: '각 ㄴ과 크기가 같은 각은 무엇일까요?', choices: r.shuffle(['각 ㄱ', '각 ㄷ']), a: '각 ㄷ', why: { _: '길이가 같은 두 변이 만나는 각은 빼고 찾아요.' }, exp: '각 ㄴ과 각 ㄷ의 크기가 같아요.' },
            { q: '각 ㄴ과 각 ㄷ을 더하면 몇 도일까요?', eq: `180 - ${top} = □`, a: 180 - top, unit: '°', why: { _: `세 각의 합 180°에서 각 ㄱ의 크기 ${top}°를 빼요.` }, exp: `180 - ${top} = ${180 - top}이에요.` },
            { q: '두 각의 크기가 같으니 각 ㄴ은 몇 도일까요?', eq: `${180 - top} ÷ 2 = □`, a: base, unit: '°', why: { _: `${180 - top}°를 똑같이 둘로 나눠요.` }, exp: `${base}°예요.` },
        ],
        exp: `180 - ${top} = ${180 - top}이고, 반으로 나누면 ${base}°예요.`,
    } : {
        q: `변 ㄱㄴ과 변 ㄱㄷ의 길이가 같아요. 각 ㄴ이 ${base}°일 때, 각 ㄷ은 몇 도일까요?`, a: base, unit: '°', pic: shapePic(p, { ...look, arcs: [false, true, true] }, { turn }),
        why: {
            [top]: '각 ㄱ의 크기예요. 물어본 것은 각 ㄷ이에요.',
            [180 - base]: `180°에서 ${base}°를 빼면 남은 두 각의 합이에요. 크기가 같은 두 각을 찾아보세요.`,
            [90 - base]: '직각삼각형이 아니에요. 길이가 같은 두 변을 보세요.',
            _: '길이가 같은 두 변이 만나는 각을 빼면, 나머지 두 각은 크기가 같아요.',
        },
        steps: [
            { q: '길이가 같은 두 변이 만나는 점은 무엇일까요?', choices: r.shuffle(['점 ㄱ', '점 ㄴ', '점 ㄷ']), a: '점 ㄱ', why: { _: '변 ㄱㄴ과 변 ㄱㄷ에 모두 들어 있는 점을 찾아요.' }, exp: '두 변은 점 ㄱ에서 만나요.' },
            { q: '점 ㄱ이 아닌 나머지 두 각은 크기가 어떨까요?', choices: r.shuffle(['서로 같아요', '서로 달라요']), a: '서로 같아요', why: { _: '삼각형을 반으로 접으면 두 각이 꼭 맞게 겹쳐요.' }, exp: `각 ㄴ과 각 ㄷ은 크기가 같아요. 각 ㄴ이 ${base}°예요.` },
        ],
        exp: `이등변삼각형은 두 각의 크기가 같아요. 각 ㄷ도 ${base}°예요.`,
    };
};
const PLAIN = [[5, 7, 8], [6, 9, 7], [4, 6, 7], [7, 10, 8], [5, 8, 6]];
const pickIso = (r) => {
    const labels = r.shuffle(LABELS);
    const good = r.pickN([[6, 4, 6], [5, 8, 5], [8, 5, 8], [6, 9, 6], [7, 4, 7]], 2).map(([a, b, c]) => (r.bool() ? [a, b, c] : [b, a, c]));
    const bad = r.pickN(PLAIN, 2);
    const all = [...good, ...bad].map((s, i) => ({ s, label: labels[i], turn: r.pick(TURNS) }));
    const right = labels.slice(0, 2).sort();
    const show = [...all].sort((x, y) => LABELS.indexOf(x.label) - LABELS.indexOf(y.label));
    return {
        q: '이등변삼각형을 모두 고르세요. (단위: cm)', input: 'pick', a: right,
        choices: show.map(({ s, label, turn }) => shapeCard(label, triBySides(...s), { sides: s.map(String), size: 14 }, { turn, padX: 28, padY: 24, h: 124 })),
        why: (answer) => (answer.split(',').some((one) => !right.includes(one)) ? '세 변의 길이가 모두 다른 삼각형이 들어 있어요. 수가 같은 두 변이 있는지 보세요.' : '더 있어요. 옆으로 누운 삼각형도 변의 길이를 읽어 보세요.'),
        steps: [
            { q: '이등변삼각형은 어떤 삼각형일까요?', choices: r.shuffle(['두 변의 길이가 같은 삼각형', '똑바로 서 있는 삼각형']), a: '두 변의 길이가 같은 삼각형', why: { _: '돌려 놓아도 이름은 바뀌지 않아요. 변의 길이를 보고 정해요.' }, exp: '두 변의 길이가 같으면 이등변삼각형이에요.' },
            { q: `${right[0]}에서 길이가 같은 변은 몇 cm일까요?`, a: (() => { const { s } = all.find((one) => one.label === right[0]); return s.find((n, i) => s.indexOf(n) !== i); })(), unit: 'cm', pic: (() => { const { s, turn } = all.find((one) => one.label === right[0]); return shapePic(triBySides(...s), { sides: s.map(String), size: 15 }, { turn }); })(), why: { _: '세 수 가운데 두 번 나온 수를 찾아요.' }, exp: `${right[0]}는 이등변삼각형이에요. 나머지도 이렇게 살펴보세요.` },
        ],
        exp: `길이가 같은 두 변이 있는 것은 ${right.join(', ')}예요.`,
    };
};
const folded = (k) => {
    // A folded sheet, cut, then opened
    const [cx, top, low] = [160, 16, 156];
    if (k === 0) return pic(320, 176, [{ ...outline([[cx, top], [cx, low], [cx + 80, low], [cx + 80, top]], { fill: 'white' })[0] }, line(cx, top, cx, low, 'dash'), line(cx, top, cx + 60, low, 'help'), text(cx - 34, 86, '접은 선', { size: 13 })]);
    if (k === 1) return pic(320, 176, [...outline([[cx, top], [cx, low], [cx + 60, low]]), line(cx, top, cx, low, 'dash'), text(cx - 34, 86, '접은 선', { size: 13 })]);
    return pic(320, 176, [...outline([[cx, top], [cx - 60, low], [cx + 60, low]]), line(cx, top, cx, low, 'dash')]);
};
const lesson1 = {
    warm: [{ q: '삼각형의 세 각의 크기를 모두 더하면 몇 도일까요?', a: 180, unit: '°', pic: shapePic(triByAngles(50, 60), { arcs: [1, 1, 1] }, { h: 140 }), why: { 360: '360°는 사각형의 네 각을 더한 크기예요.', 90: '90°는 직각 하나의 크기예요.', _: '세 각을 오려 한 점에 모으면 반듯한 선이 되었어요.' }, exp: '삼각형의 세 각의 크기의 합은 180°예요.' }],
    explore: {
        say: '종이를 반으로 접고 비스듬히 잘라 펼쳐 보세요.', q: '펼친 삼각형에서 길이가 같은 변은 몇 개일까요?',
        tap: { label: '자르고 펼치기', n: 2, pic: folded },
        a: 2, unit: '개', why: { 3: '아래쪽 변은 자른 변이 아니에요. 한 번에 같이 잘린 변을 세어 보세요.', 1: '두 겹을 한꺼번에 잘랐어요. 펼치면 양쪽에 생겨요.', _: '접은 채로 함께 잘린 변은 길이가 같아요. 몇 개인가요?' }, exp: '함께 잘린 두 변은 길이가 같아요.',
    },
    show: [
        { say: '두 변의 길이가 같은 삼각형을 이등변삼각형이라고 해요. 작은 줄은 길이가 같다는 표시예요.', pic: shapePic(triBySides(8, 6, 8), { ticks: [1, 0, 1] }) },
        { say: '돌려 놓아도 두 변의 길이가 같으면 이등변삼각형이에요.', pic: shapePic(triBySides(8, 6, 8), { ticks: [1, 0, 1] }, { turn: 105 }) },
        { say: '반으로 접으면 꼭 맞게 겹쳐요. 그래서 두 각의 크기도 같아요.', pic: shapePic(triByAngles(65, 65), { ticks: [1, 0, 1], arcs: [0, 1, 1] }, { extra: ([a, b, c]) => [line(a[0], a[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2, 'dash')] }) },
        { say: '길이가 같은 두 변이 만나는 각을 빼면, 나머지 두 각의 크기가 같아요.', pic: shapePic(triByAngles(65, 65), { ticks: [1, 0, 1], arcs: [0, 1, 1], angles: ['', '65°', '65°'] }) },
        { say: '두 각이 65°씩이면, 나머지 각은 180°에서 130°를 뺀 50°예요.', pic: shapePic(triByAngles(65, 65), { ticks: [1, 0, 1], arcs: [1, 1, 1], angles: ['50°', '65°', '65°'] }), eq: '180 - 65 - 65 = 50' },
    ],
    make: [isoSide, isoAngle, pickIso],
    remember: '이등변삼각형은 두 변의 길이가 같고, 두 각의 크기도 같아요.',
};

// --- 2. 정삼각형
const equiSum = (r) => {
    const s = r.int(4, 15);
    return {
        q: `한 변이 ${s}cm인 정삼각형이에요. 세 변의 길이를 모두 더하면 몇 cm일까요?`, a: 3 * s, unit: 'cm', pic: shapePic(triByAngles(60, 60), { sides: ['', cm(s), ''] }, { turn: r.pick([0, 180, 20, 340]) }),
        why: {
            [s]: '한 변의 길이예요. 세 변을 모두 더해요.',
            [2 * s]: '두 변만 더했어요. 변은 3개예요.',
            [4 * s]: '변을 4개로 세었어요. 삼각형의 변은 3개예요.',
            _: '정삼각형은 나머지 두 변도 길이가 같아요. 같은 수를 세 번 더해요.',
        },
        steps: [
            { q: '수가 쓰여 있지 않은 변 하나는 몇 cm일까요?', a: s, unit: 'cm', why: { _: '정삼각형은 세 변의 길이가 모두 같아요.' }, exp: `모두 ${s}cm예요.` },
            { q: '같은 길이의 변이 모두 몇 개일까요?', a: 3, unit: '개', why: { _: '삼각형의 변을 하나씩 짚으며 세어 보세요.' }, exp: `3개니까 ${s} × 3을 계산해요.` },
        ],
        exp: `${s} × 3 = ${3 * s}이에요.`,
    };
};
const equiWire = (r) => {
    const s = r.int(4, 16);
    const thing = r.pick(['철사를 구부려', '끈을 모두 써서', '리본을 모두 써서']);
    return {
        q: `길이가 ${3 * s}cm인 ${thing} 정삼각형을 한 개 만들었어요. 한 변은 몇 cm일까요?`, a: s, unit: 'cm', pic: shapePic(triByAngles(60, 60), { fill: 'white', sides: ['?', '?', '?'] }, { h: 160 }),
        why: {
            [9 * s]: '3을 곱했어요. 전체를 세 변이 똑같이 나눠 가져요.',
            [3 * s - 3]: '3을 뺐어요. 똑같이 나누는 문제예요.',
            [3 * s]: '전체 길이예요. 세 변으로 나누어 보세요.',
            _: '세 변의 길이가 모두 같아요. 전체를 3으로 나눠 보세요.',
        },
        steps: [
            { q: '정삼각형에서 길이가 같은 변은 몇 개일까요?', a: 3, unit: '개', why: { _: '정삼각형은 변의 길이가 모두 같아요.' }, exp: '세 변의 길이가 모두 같아요.' },
            { q: `${3 * s}cm를 세 변이 똑같이 나누면 한 변은 몇 cm일까요?`, eq: `${3 * s} ÷ 3 = □`, a: s, unit: 'cm', why: { _: `3에 무엇을 곱하면 ${3 * s}이 될까요?` }, exp: `${3 * s} ÷ 3 = ${s}이에요.` },
        ],
        exp: `${3 * s} ÷ 3 = ${s}이에요.`,
    };
};
// A 60 degree corner next to another angle
const equiAngle = (r) => {
    const isStraight = r.bool();
    if (isStraight) {
        const turn = r.bool();
        return {
            q: `정삼각형의 한 변을 길게 늘였어요. ${turn ? '왼쪽' : '오른쪽'}에 생긴 각 ㉠은 몇 도일까요?`, a: 120, unit: '°', pic: besidePic(turn),
            why: { 60: '60°는 정삼각형 안쪽의 각이에요. ㉠은 바깥쪽에 있어요.', 180: '반듯한 선 전체가 180°예요. 안쪽 각을 빼요.', 300: '한 바퀴에서 뺐어요. 반듯한 선은 180°예요.', _: '반듯한 선은 180°예요. 정삼각형의 한 각을 빼 보세요.' },
            steps: [
                { q: '정삼각형의 한 각은 몇 도일까요?', eq: '180 ÷ 3 = □', a: 60, unit: '°', why: { _: '세 각의 합 180°를 세 각이 똑같이 나눠 가져요.' }, exp: '60°예요.' },
                { q: '반듯한 선에서 안쪽 각을 빼면 몇 도일까요?', eq: '180 - 60 = □', a: 120, unit: '°', why: { _: '180에서 60을 빼요.' }, exp: '120°예요.' },
            ],
            exp: '180 - 60 = 120이에요.',
        };
    }
    const more = r.pick([20, 30, 35, 40, 45, 50, 70, 80, 90]);
    return {
        q: `정삼각형 옆에 ${more}°인 각을 이어 붙였어요. 표시한 각 전체는 몇 도일까요?`, a: 60 + more, unit: '°', pic: joinedPic(more),
        why: { [more]: '이어 붙인 각만 썼어요. 정삼각형의 한 각도 더해요.', 60: '정삼각형의 한 각만 썼어요. 이어 붙인 각도 더해요.', [180 + more]: '정삼각형의 한 각은 180°가 아니에요. 180°는 세 각의 합이에요.', [90 + more]: '정삼각형의 한 각은 90°가 아니에요. 180°를 3으로 나눠 보세요.', _: `정삼각형의 한 각의 크기를 먼저 구하고 ${more}°를 더해요.` },
        steps: [
            { q: '정삼각형의 한 각은 몇 도일까요?', eq: '180 ÷ 3 = □', a: 60, unit: '°', why: { _: '세 각의 합 180°를 세 각이 똑같이 나눠 가져요.' }, exp: '60°예요.' },
            { q: '두 각을 더하면 몇 도일까요?', eq: `60 + ${more} = □`, a: 60 + more, unit: '°', why: { _: `60에 ${more}을 더해요.` }, exp: `${60 + more}°예요.` },
        ],
        exp: `60 + ${more} = ${60 + more}이에요.`,
    };
};
const besidePic = (isLeft) => {
    const p = [[160, 20], [100, 124], [220, 124]];
    const v = isLeft ? p[1] : p[2];
    const end = isLeft ? [20, 124] : [300, 124];
    return pic(320, 144, [...outline(p, { ticks: [1, 1, 1] }), line(v[0], v[1], ...end), arc(v, end, p[0], 18), text(v[0] + (isLeft ? -22 : 22), 98, '㉠', { size: 15 })]);
};
const joinedPic = (more) => {
    const v = [150, 150];
    const ray = (deg, len) => [v[0] + len * Math.cos((deg * Math.PI) / 180), v[1] - len * Math.sin((deg * Math.PI) / 180)];
    const label = ray(60 + more / 2, 52);
    return pic(320, 172, [...outline([ray(60, 120), v, ray(0, 120)]), line(...v, ...ray(60 + more, 110)), arc(v, ray(0, 9), ray(60, 9), 22), arc(v, ray(60, 9), ray(60 + more, 9), 26), text(label[0], label[1], `${more}°`, { size: 14 })]);
};
const lesson2 = {
    warm: [isoAngle],
    explore: {
        say: '길이가 똑같은 막대로 삼각형을 만들어 보세요.', q: '막대 3개로 만든 삼각형에서 길이가 같은 변은 몇 개일까요?',
        tap: { label: '막대 놓기', n: 3, pic: (k) => { const p = [[160, 18], [90, 140], [230, 140]]; return pic(320, 160, [[1, 2], [0, 1], [2, 0]].flatMap(([a, b], i) => (i < k ? [line(...p[a], ...p[b], 'bold'), circle(...p[a], 4, 'a'), circle(...p[b], 4, 'a')] : [line(24 + i * 14, 20, 24 + i * 14, 140, 'bold')]))); } },
        a: 3, unit: '개', why: { 2: '막대 3개의 길이가 모두 똑같아요. 다시 세어 보세요.', _: '막대가 변 하나씩 되었어요. 길이가 같은 변을 세어 보세요.' }, exp: '세 변의 길이가 모두 같아요.',
    },
    show: [
        { say: '세 변의 길이가 같은 삼각형을 정삼각형이라고 해요.', pic: shapePic(triByAngles(60, 60), { ticks: [1, 1, 1] }) },
        { say: '정삼각형은 세 각의 크기도 모두 같아요.', pic: shapePic(triByAngles(60, 60), { ticks: [1, 1, 1], arcs: [1, 1, 1] }) },
        { say: '세 각을 더하면 180°니까 한 각은 180°를 3으로 나눈 60°예요.', pic: shapePic(triByAngles(60, 60), { arcs: [1, 1, 1], angles: ['60°', '60°', '60°'] }), eq: '180 ÷ 3 = 60' },
        { say: '커져도 작아져도 정삼각형의 한 각은 언제나 60°예요.', pic: pic(320, 160, [...outline([[70, 80], [38, 136], [102, 136]], { arcs: [1, 1, 1] }), ...outline([[210, 16], [140, 137], [280, 137]], { arcs: [1, 1, 1], angles: ['60°', '60°', '60°'] })]) },
        { say: '정삼각형은 두 변의 길이가 같다는 말에도 맞아요. 그래서 이등변삼각형이라고도 할 수 있어요.', pic: shapePic(triByAngles(60, 60), { ticks: [1, 1, 1] }) },
    ],
    make: [equiSum, equiAngle, equiWire],
    remember: '정삼각형은 세 변의 길이가 같고, 세 각이 모두 60°예요.',
};

// --- 3. 예각, 둔각, 직각삼각형
const KINDS = ['예각삼각형', '직각삼각형', '둔각삼각형'];
const anyAngles = (r, kind) => r.until(() => [r.int(4, 24) * 5, r.int(4, 24) * 5], ([a, b]) => 180 - a - b >= 20 && a !== b && kindOf([a, b, 180 - a - b]) === kind && (kind !== '예각삼각형' || Math.max(a, b, 180 - a - b) <= 80));
const nameByAngle = (r) => {
    const kind = r.pick(KINDS);
    const [a, b] = anyAngles(r, kind);
    const c = 180 - a - b;
    const big = Math.max(a, b, c);
    return {
        q: '각의 크기를 보고 삼각형의 이름을 고르세요.', choices: KINDS, a: kind, pic: shapePic(triByAngles(a, b), { right: [c === 90, a === 90, b === 90], arcs: [1, 1, 1], angles: [`${c}°`, `${a}°`, `${b}°`] }, { turn: r.pick([0, 180, 20, 335]), h: 200 }),
        why: {
            예각삼각형: '예각이 하나 있다고 예각삼각형은 아니에요. 세 각이 모두 90°보다 작아야 해요.',
            직각삼각형: '꼭 90°인 각이 있는지 다시 살펴보세요.',
            둔각삼각형: '90°보다 큰 각이 있는지 다시 살펴보세요.',
        },
        steps: [
            { q: '가장 큰 각은 몇 도일까요?', a: big, unit: '°', why: { _: '세 각의 크기를 견주어 보세요.' }, exp: `가장 큰 각은 ${big}°예요.` },
            { q: '가장 큰 각을 90°와 견주면 어떨까요?', choices: ['90°보다 작아요', '90°와 같아요', '90°보다 커요'], a: big < 90 ? '90°보다 작아요' : big === 90 ? '90°와 같아요' : '90°보다 커요', why: { _: `${big}과 90을 견주어 보세요.` }, exp: big < 90 ? '가장 큰 각도 예각이니 세 각이 모두 예각이에요.' : big === 90 ? '직각이 있어요.' : '둔각이 있어요.' },
        ],
        exp: `가장 큰 각이 ${big}°라서 ${kind}이에요.`,
    };
};
const twoAngles = (r) => {
    const kind = r.pick(KINDS);
    const [a, b] = r.until(() => anyAngles(r, kind), ([x, y]) => x < 90 && y < 90);
    const c = 180 - a - b;
    return {
        q: `두 각이 ${a}°, ${b}°인 삼각형은 어떤 삼각형일까요?`, choices: KINDS, a: kind,
        why: {
            예각삼각형: '보이는 두 각만 보면 안 돼요. 나머지 한 각도 구해 보세요.',
            직각삼각형: '나머지 한 각이 꼭 90°인지 계산해 보세요.',
            둔각삼각형: '나머지 한 각이 90°보다 큰지 계산해 보세요.',
        },
        steps: [
            { q: '두 각을 더하면 몇 도일까요?', eq: `${a} + ${b} = □`, a: a + b, unit: '°', why: { _: '두 수를 더해 보세요.' }, exp: `${a + b}°예요.` },
            { q: '나머지 한 각은 몇 도일까요?', eq: `180 - ${a + b} = □`, a: c, unit: '°', why: { _: `세 각의 합 180°에서 ${a + b}°를 빼요.` }, exp: `나머지 한 각은 ${c}°예요.` },
            { q: '세 각 가운데 가장 큰 각은 무엇일까요?', choices: r.shuffle(['예각', '직각', '둔각']), a: Math.max(a, b, c) > 90 ? '둔각' : Math.max(a, b, c) === 90 ? '직각' : '예각', why: { _: `${a}°, ${b}°, ${c}° 가운데 가장 큰 각을 90°와 견주어요.` }, exp: `가장 큰 각은 ${Math.max(a, b, c)}°예요.` },
        ],
        exp: `나머지 한 각이 ${c}°예요. 그래서 ${kind}이에요.`,
    };
};
const pickKind = (r) => {
    const kind = r.pick(KINDS);
    const others = KINDS.filter((one) => one !== kind);
    const labels = r.shuffle(LABELS);
    // Clear enough to see without a protractor
    const SETS = { 예각삼각형: [[60, 65], [75, 50], [50, 70], [70, 68]], 직각삼각형: [[90, 35], [55, 35], [90, 55], [40, 50]], 둔각삼각형: [[120, 30], [30, 35], [25, 115], [40, 25]] };
    const list = [...r.pickN(SETS[kind], 2), r.pick(SETS[others[0]]), r.pick(SETS[others[1]])];
    const all = list.map(([a, b], i) => ({ a, b, label: labels[i], turn: r.pick(TURNS) })).sort((x, y) => LABELS.indexOf(x.label) - LABELS.indexOf(y.label));
    const right = labels.slice(0, 2).sort();
    const mark = (a, b) => ({ right: [a + b === 90, a === 90, b === 90] });
    const choices = all.map(({ a, b, label, turn }) => shapeCard(label, triByAngles(a, b), mark(a, b), { turn }));
    const rule = { 예각삼각형: '세 각이 모두 예각', 직각삼각형: '한 각이 직각', 둔각삼각형: '한 각이 둔각' };
    return {
        q: `${kind}을 모두 고르세요. (직각에는 표시가 있어요.)`, input: 'pick', a: right,
        choices,
        why: (answer) => (answer.split(',').some((one) => !right.includes(one)) ? `${kind}이 아닌 것이 들어 있어요. ${rule[kind]}인지 가장 큰 각을 보세요.` : '더 있어요. 돌려 놓은 삼각형도 가장 큰 각을 찾아보세요.'),
        steps: [
            { q: `${kind}은 어떤 삼각형일까요?`, choices: r.shuffle(Object.values(rule)), a: rule[kind], why: { _: '이름의 앞 두 글자를 보세요.' }, exp: `${rule[kind]}인 삼각형이에요.` },
            { q: '어느 각을 먼저 보면 좋을까요?', choices: r.shuffle(['가장 큰 각', '가장 작은 각']), a: '가장 큰 각', why: { _: '가장 작은 각은 어느 삼각형에서나 예각이에요.' }, exp: '가장 큰 각을 90°와 견주어요.' },
            { q: `둘 가운데 가장 큰 각이 ${kind.slice(0, 2)}인 것은 무엇일까요?`, choices: choices.filter(({ label }) => [right[0], labels[2]].includes(label)), a: right[0], why: { _: `이 삼각형의 가장 큰 각은 ${kind.slice(0, 2)}이 아니에요. 다른 쪽을 보세요.` }, exp: `${right[0]}예요. 나머지도 가장 큰 각을 보며 골라 보세요.` },
        ],
        exp: `${rule[kind]}인 것은 ${right.join(', ')}예요.`,
    };
};
const swing = (v) => {
    const [b, c] = [[130, 160], [250, 160]];
    const a = [b[0] + 118 * Math.cos((v * Math.PI) / 180), b[1] - 118 * Math.sin((v * Math.PI) / 180)];
    return pic(320, 180, outline([a, b, c], { names: NAMES, ...(v === 90 ? { right: [0, 1, 0] } : { arcs: [0, 1, 0] }) }));
};
const lesson3 = {
    warm: [{ q: '둔각은 어떤 각일까요?', choices: ['90°보다 작은 각', '꼭 90°인 각', '90°보다 크고 180°보다 작은 각'], a: '90°보다 크고 180°보다 작은 각', why: { '90°보다 작은 각': '그런 각은 예각이에요.', '꼭 90°인 각': '그런 각은 직각이에요.' }, exp: '둔각은 직각보다 크고 180°보다 작은 각이에요.' }],
    explore: {
        say: '변 ㄱㄴ을 돌리면 삼각형의 모양이 바뀌어요.', q: '각 ㄴ이 직각이 되도록 밀어 보세요.', a: 90,
        slide: { min: 50, max: 130, step: 10, start: 50, pic: swing, label: (v) => `각 ㄴ: ${v}°` },
        why: (v) => (Number(v) < 90 ? '아직 직각보다 작아요. 각을 더 벌려 보세요.' : '직각보다 커요. 각을 조금 좁혀 보세요.'), exp: '각 ㄴ이 90°면 직각삼각형이에요.',
    },
    show: [
        { say: '한 각이 직각인 삼각형은 직각삼각형이에요.', pic: shapePic(triByAngles(90, 40), { right: [0, 1, 0] }) },
        { say: '세 각이 모두 예각인 삼각형을 예각삼각형이라고 해요.', pic: shapePic(triByAngles(60, 70), { arcs: [1, 1, 1], angles: ['50°', '60°', '70°'] }) },
        { say: '한 각이 둔각인 삼각형을 둔각삼각형이라고 해요.', pic: shapePic(triByAngles(110, 40), { arcs: [1, 1, 1], angles: ['30°', '110°', '40°'] }, { h: 200 }) },
        { say: '둔각삼각형에도 예각이 2개 있어요. 그래서 예각만 보고 정하면 안 돼요.', pic: shapePic(triByAngles(35, 30), { arcs: [1, 1, 1], angles: ['115°', '', ''] }, { h: 150 }) },
        { say: '가장 큰 각을 찾아 90°와 견주면 이름을 바로 알 수 있어요.', eq: '가장 큰 각 → 예각, 직각, 둔각' },
    ],
    make: [nameByAngle, pickKind, twoAngles],
    remember: '가장 큰 각이 예각이면 예각삼각형, 직각이면 직각삼각형, 둔각이면 둔각삼각형이에요.',
};

// --- 4. 두 기준으로 나누기
const SIDES = ['이등변삼각형', '세 변의 길이가 모두 다른 삼각형'];
const both = (r) => {
    const isIso = r.bool();
    const kind = r.pick(KINDS);
    const [a, b] = isIso
        ? { 예각삼각형: r.pick([[70, 70], [65, 65], [55, 55], [75, 75]]), 직각삼각형: [45, 45], 둔각삼각형: r.pick([[35, 35], [30, 30], [40, 40], [25, 25]]) }[kind]
        : { 예각삼각형: r.pick([[50, 70], [75, 60], [55, 75]]), 직각삼각형: r.pick([[90, 35], [90, 55], [35, 55]]), 둔각삼각형: r.pick([[110, 30], [30, 45], [115, 40]]) }[kind];
    const c = 180 - a - b;
    const side = SIDES[isIso ? 0 : 1];
    return { isIso, kind, a, b, c, side };
};
const nameBoth = (r) => {
    const { isIso, kind, a, b, c, side } = both(r);
    const right = [side, kind];
    return {
        q: '알맞은 이름을 모두 고르세요. 작은 줄 표시가 있는 변은 길이가 같아요.', input: 'pick', choices: [...SIDES, ...KINDS], a: right,
        pic: shapePic(triByAngles(a, b), { ticks: isIso ? [1, 0, 1] : [1, 2, 3], right: [c === 90, a === 90, b === 90], arcs: [1, 1, 1], angles: [`${c}°`, `${a}°`, `${b}°`] }, { turn: r.pick([0, 180, 15, 340]), h: 200 }),
        why: (answer) => {
            const list = answer.split(',');
            const wrong = list.filter((one) => !right.includes(one));
            if (wrong.some((one) => SIDES.includes(one))) return '변의 표시를 다시 보세요. 줄의 수가 같은 변끼리 길이가 같아요.';
            if (wrong.length) return '각을 다시 보세요. 가장 큰 각을 90°와 견주어 정해요.';
            return SIDES.includes(list[0]) ? '변으로 지은 이름은 맞아요. 각으로 지은 이름도 하나 골라요.' : '각으로 지은 이름은 맞아요. 변으로 지은 이름도 하나 골라요.';
        },
        steps: [
            { q: '길이가 같은 변이 있나요?', choices: ['두 변이 같아요', '모두 달라요'], a: isIso ? '두 변이 같아요' : '모두 달라요', why: { _: '변에 있는 작은 줄의 수를 견주어 보세요.' }, exp: `변을 보면 ${side}이에요.` },
            { q: '가장 큰 각은 무엇일까요?', choices: ['예각', '직각', '둔각'], a: kind.slice(0, 2), why: { _: `가장 큰 각은 ${Math.max(a, b, c)}°예요. 90°와 견주어 보세요.` }, exp: `각을 보면 ${kind}이에요.` },
        ],
        exp: `변을 보면 ${side}, 각을 보면 ${kind}이에요.`,
    };
};
const findBoth = (r) => {
    const kind = r.pick(KINDS);
    const ISO = { 예각삼각형: [70, 70], 직각삼각형: [45, 45], 둔각삼각형: [30, 30] };
    const NOT = { 예각삼각형: [42, 80], 직각삼각형: [90, 35], 둔각삼각형: [112, 28] };
    const others = KINDS.filter((one) => one !== kind);
    const list = [[ISO[kind], 1], [NOT[kind], 0], ...others.map((one) => [ISO[one], 1])];
    const labels = r.shuffle(LABELS);
    const all = list.map(([[a, b], isIso], i) => ({ a, b, isIso, label: labels[i], turn: r.pick(TURNS) })).sort((x, y) => LABELS.indexOf(x.label) - LABELS.indexOf(y.label));
    const choices = all.map(({ a, b, isIso, label, turn }) => shapeCard(label, triByAngles(a, b), { ticks: isIso ? [1, 0, 1] : [], right: [a + b === 90, a === 90, b === 90] }, { turn }));
    return {
        q: `이등변삼각형이면서 ${kind}인 것을 고르세요. 작은 줄 표시가 있는 두 변은 길이가 같아요.`, a: labels[0], choices,
        why: {
            [labels[1]]: `${kind}은 맞지만 길이가 같은 두 변이 없어요.`,
            [labels[2]]: `두 변의 길이는 같아요. 이번에는 가장 큰 각을 보세요. ${kind}인가요?`,
            [labels[3]]: `두 변의 길이는 같아요. 이번에는 가장 큰 각을 보세요. ${kind}인가요?`,
        },
        steps: [
            { q: '길이가 같은 두 변이 없어서 먼저 빼야 할 것은 무엇일까요?', choices, a: labels[1], why: { _: '그 삼각형에는 작은 줄 표시가 있어요. 표시가 없는 것을 찾아요.' }, exp: `${labels[1]}에는 길이가 같은 두 변이 없어요.` },
            { q: `남은 것 가운데 가장 큰 각이 ${kind.slice(0, 2)}인 것은 무엇일까요?`, choices: choices.filter(({ label }) => label !== labels[1]), a: labels[0], why: { _: `가장 큰 각을 찾아 직각과 견주어 보세요.` }, exp: `${labels[0]}예요.` },
        ],
        exp: `${labels[0]}는 두 변의 길이가 같고, 가장 큰 각이 ${kind.slice(0, 2)}이에요.`,
    };
};
const fromAngles = (r) => {
    const { isIso, kind, a, b, c, side } = both(r);
    const [x, y] = r.shuffle([a, b, c]).slice(0, 2);
    const z = 180 - x - y;
    const right = [side, kind];
    return {
        q: `두 각이 ${x}°, ${y}°인 삼각형이에요. 알맞은 이름을 모두 고르세요.`, input: 'pick', choices: [...SIDES, ...KINDS], a: right,
        why: (answer) => {
            const list = answer.split(',');
            const wrong = list.filter((one) => !right.includes(one));
            if (wrong.length) return '보이는 두 각만으로 정하지 않았나요? 나머지 한 각을 구해 세 각을 모두 보세요.';
            return SIDES.includes(list[0]) ? '변으로 지은 이름은 맞아요. 가장 큰 각을 보고 이름을 하나 더 골라요.' : '각으로 지은 이름은 맞아요. 크기가 같은 두 각이 있는지도 보세요.';
        },
        steps: [
            { q: '나머지 한 각은 몇 도일까요?', eq: `180 - ${x} - ${y} = □`, a: z, unit: '°', why: { [180 - x]: `${y}°도 빼요.`, _: '세 각의 합 180°에서 두 각을 모두 빼요.' }, exp: `${z}°예요.` },
            { q: `세 각은 ${x}°, ${y}°, ${z}°예요. 크기가 같은 두 각이 있나요?`, choices: ['있어요', '없어요'], a: isIso ? '있어요' : '없어요', why: { _: '세 수 가운데 같은 수가 있는지 보세요.' }, exp: isIso ? '두 각의 크기가 같으면 두 변의 길이도 같아요. 이등변삼각형이에요.' : '세 각이 모두 다르니 세 변의 길이도 모두 달라요.' },
            { q: '가장 큰 각은 무엇일까요?', choices: ['예각', '직각', '둔각'], a: kind.slice(0, 2), why: { _: `가장 큰 각은 ${Math.max(x, y, z)}°예요.` }, exp: `그래서 ${kind}이에요.` },
        ],
        exp: `나머지 한 각은 ${z}°예요. ${side}이면서 ${kind}이에요.`,
    };
};
const lesson4 = {
    warm: [nameByAngle],
    explore: {
        say: '이름표가 두 장 있어요. 하나는 변을 보고, 하나는 각을 보고 붙여요.', q: '이 삼각형에 붙일 이름표를 모두 고르세요.', input: 'pick',
        pic: shapePic(triByAngles(35, 35), { ticks: [1, 0, 1], arcs: [1, 1, 1], angles: ['110°', '35°', '35°'] }, { h: 150 }),
        choices: ['이등변삼각형', '예각삼각형', '둔각삼각형'], a: ['이등변삼각형', '둔각삼각형'],
        why: (answer) => (answer.includes('예각') ? '가장 큰 각은 110°예요. 예각인가요?' : '하나 더 있어요. 변도 보고 각도 보세요.'), exp: '변을 보면 이등변삼각형, 각을 보면 둔각삼각형이에요.',
    },
    show: [
        { say: '삼각형은 변의 길이를 보고 이름을 지을 수 있어요. 두 변이 같으니 이등변삼각형이에요.', pic: shapePic(triByAngles(35, 35), { ticks: [1, 0, 1] }, { h: 150 }), eq: '변 → 이등변삼각형' },
        { say: '각의 크기를 보고도 이름을 지어요. 둔각이 있으니 둔각삼각형이에요.', pic: shapePic(triByAngles(35, 35), { arcs: [1, 1, 1], angles: ['110°', '', ''] }, { h: 150 }), eq: '각 → 둔각삼각형' },
        { say: '같은 삼각형이 두 이름을 모두 가져요.', pic: shapePic(triByAngles(35, 35), { ticks: [1, 0, 1], arcs: [1, 1, 1], angles: ['110°', '', ''] }, { h: 150 }), eq: '이등변삼각형, 둔각삼각형' },
        { say: '이 삼각형은 두 변이 같고 직각이 있어요. 이등변삼각형이면서 직각삼각형이에요.', pic: shapePic(triByAngles(45, 45), { ticks: [1, 0, 1], right: [1, 0, 0] }, { h: 160 }), eq: '이등변삼각형, 직각삼각형' },
        { say: '이 삼각형은 세 변의 길이가 다르고 세 각이 모두 예각이에요.', pic: shapePic(triByAngles(50, 70), { ticks: [1, 2, 3], arcs: [1, 1, 1], angles: ['60°', '50°', '70°'] }), eq: '예각삼각형' },
        { say: '두 각의 크기가 같으면 접었을 때 꼭 겹쳐요. 그래서 각만 보고도 이등변삼각형인지 알아요.', pic: shapePic(triByAngles(50, 50), { ticks: [1, 0, 1], arcs: [0, 1, 1], angles: ['', '50°', '50°'] }, { extra: ([a, b, c]) => [line(a[0], a[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2, 'dash')] }) },
    ],
    make: [findBoth, nameBoth, fromAngles],
    remember: '삼각형은 변을 보고 한 번, 각을 보고 한 번, 이름을 두 가지로 지을 수 있어요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
