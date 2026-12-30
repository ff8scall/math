import { arrow, card, LABELS, line, mixChoices, part, path, poly, range, rect, solid, sum, table, text } from '../kit.js';
import { because, draw, lying, netFaces, SIDES, standing } from './pics1.js';

const figureOf = (s, x, y, w, h, look) => {
    if (s.kind === 'prism') return standing({ n: s.n }, x, y, w, h, look).items;
    if (s.kind === 'pyramid') return standing({ shape: 'pyramid', n: s.n }, x, y, w, h, look).items;
    if (s.kind === 'cut') return standing({ n: s.n, top: 0.5 }, x, y, w, h, look).items;
    if (s.kind === 'lying') return lying(s.n, x + w * 0.38, y + h * 0.6, w * 0.36, { ...look, dx: w * 0.36, dy: -h * 0.15 });
    return solid({ shape: s.kind }, x, y, w, h);
};
const solidCard = (label, s) => card(label, 120, 120, figureOf(s, 18, 10, 84, 100));
const onePic = (s, look) => draw(200, 176, figureOf(s, 30, 10, 140, 156, look), { px: 230 });
const PRISM_NOT = {
    pyramid: '위가 뾰족해요. 서로 평행하고 합동인 두 면이 없어요.',
    cut: '위와 아래의 면이 크기가 달라요. 합동이 아니에요.',
    cylinder: '위와 아래의 면이 원이에요. 원은 다각형이 아니에요.',
    cone: '둥글고 위가 뾰족해요. 다각형인 두 면이 없어요.',
};

// --- 1. Prisms
const pickPrisms = (r) => {
    const count = r.int(1, 3);
    const mine = r.pickN([3, 4, 5, 6], count).map((n) => ({ kind: r.bool() ? 'prism' : 'lying', n }));
    const others = r.shuffle([{ kind: 'pyramid', n: r.int(3, 6) }, { kind: 'cut', n: r.int(3, 5) }, { kind: 'cylinder' }, { kind: 'cone' }]).slice(0, 4 - count);
    const all = r.shuffle([...mine, ...others]);
    const right = all.flatMap((s, i) => (PRISM_NOT[s.kind] ? [] : [LABELS[i]]));
    const odd = others[0];
    const reasons = { pyramid: '평행하고 합동인 두 면이 없어요', cut: '두 면의 크기가 달라요', cylinder: '두 면이 다각형이 아니에요', cone: '평행하고 합동인 두 면이 없어요' };
    return {
        q: '각기둥을 모두 고르세요.', input: 'pick', choices: all.map((s, i) => solidCard(LABELS[i], s)), a: right,
        why: (response) => {
            const at = response.split(',').map((label) => LABELS.indexOf(label)).find((i) => PRISM_NOT[all[i]?.kind]);
            return at === undefined ? '더 있어요. 누워 있는 도형도 돌려서 생각해 보세요.' : `${LABELS[at]}를 다시 보세요. ${PRISM_NOT[all[at].kind]}`;
        },
        steps: [
            { q: '각기둥의 두 밑면은 서로 어떤 사이인가요?', choices: ['평행하고 합동이에요', '평행하지만 크기가 달라요', '서로 만나요'], a: '평행하고 합동이에요', why: { '서로 만나요': '위와 아래의 면은 아무리 늘여도 만나지 않아요.', _: '두 밑면은 모양과 크기가 똑같아요.' }, exp: '두 밑면은 서로 평행하고 합동인 다각형이에요.' },
            { q: '이 도형이 각기둥이 아닌 까닭은 무엇일까요?', pic: onePic(odd), choices: { cut: ['두 면이 다각형이 아니에요', '두 면의 크기가 달라요', '위가 뾰족해요'], cylinder: ['위가 뾰족해요', '두 면의 크기가 달라요', '두 면이 다각형이 아니에요'] }[odd.kind] ?? ['옆면이 너무 많아요', '평행하고 합동인 두 면이 없어요', '바닥에 서 있어요'], a: reasons[odd.kind], why: { _: '맨 위와 맨 아래의 모양을 하나씩 살펴보세요.' }, exp: PRISM_NOT[odd.kind] },
        ],
        exp: '각기둥은 두 면이 서로 평행하고 합동인 다각형이에요.',
    };
};
const sideCount = (r) => {
    const n = r.int(3, 6);
    const s = { kind: r.bool() ? 'prism' : 'lying', n };
    return {
        q: '이 각기둥의 옆면은 몇 개일까요?', pic: onePic(s), a: n, unit: '개',
        why: because(n, [
            [2, '2는 밑면의 수예요. 두 밑면과 만나는 면을 세어 보세요.'],
            [n + 2, '밑면 2개까지 세었어요. 옆면만 세어 보세요.'],
            [range(n).filter((i) => i < n / 2 + 0.6).length, '보이는 면만 세었나요? 뒤에 가려진 면도 있어요.'],
        ], '밑면의 변마다 옆면이 하나씩 붙어 있어요.'),
        steps: [
            { q: '서로 평행하고 합동인 두 면은 어떤 다각형일까요?', pic: onePic(s, { base: 'a' }), choices: mixChoices(r, `${SIDES[n]}형`, [`${SIDES[n + 1]}형`, `${SIDES[n === 3 ? 6 : n - 1]}형`], 3), a: `${SIDES[n]}형`, why: { _: '색칠한 면의 변을 세어 보세요.' }, exp: `밑면은 ${SIDES[n]}형이에요.` },
            { q: '한 밑면의 변은 몇 개일까요?', pic: onePic(s, { base: 'a' }), a: n, unit: '개', why: { _: '색칠한 면 하나의 둘레를 따라가며 변을 세어 보세요.' }, exp: `변이 ${n}개이고, 변마다 옆면이 하나씩 있어요.` },
        ],
        exp: `밑면의 변이 ${n}개라서 옆면도 ${n}개예요.`,
    };
};
const sideBySide = (list, h = 150) => draw(340, h, list.flatMap(({ s, look, name }, i) => {
    const w = 340 / list.length;
    return [...figureOf(s, w * i + (w - 96) / 2, 8, 96, h - (name ? 38 : 16), look), ...(name ? [text(w * (i + 0.5), h - 12, name, { size: 14, bold: true })] : [])];
}));

const lesson1 = {
    warm: [{ q: '직육면체에서 서로 마주 보는 두 면은 어떤 사이일까요?', pic: onePic({ kind: 'prism', n: 4 }), choices: ['평행하고 합동이에요', '수직으로 만나요', '크기가 서로 달라요'], a: '평행하고 합동이에요', why: { '수직으로 만나요': '옆에 붙어 있는 두 면이 수직으로 만나요. 마주 보는 면을 보세요.', _: '마주 보는 두 면을 겹치면 어떻게 될까요?' }, exp: '마주 보는 두 면은 평행하고 모양과 크기가 같아요.' }],
    explore: {
        say: '여러 가지 모양을 위와 아래로 나누어 살펴보세요.', q: '맨 위와 맨 아래의 면이 모양도 크기도 똑같은 것을 모두 고르세요.', input: 'pick',
        choices: [solidCard('가', { kind: 'prism', n: 3 }), solidCard('나', { kind: 'pyramid', n: 4 }), solidCard('다', { kind: 'cut', n: 4 }), solidCard('라', { kind: 'prism', n: 5 })], a: ['가', '라'],
        why: (response) => (response.includes('나') ? '나는 위가 뾰족해서 맨 위에 면이 없어요.' : response.includes('다') ? '다는 위의 면이 아래의 면보다 작아요.' : '하나 더 있어요. 위와 아래의 모양을 견주어 보세요.'),
        exp: '가와 라는 위와 아래의 면이 똑같아요.',
    },
    show: [
        { say: '위와 아래의 면이 서로 평행하고 합동인 다각형인 입체도형을 각기둥이라고 해요.', pic: sideBySide([3, 5, 6].map((n) => ({ s: { kind: 'prism', n } }))) },
        { say: '서로 평행하고 합동인 두 면을 밑면이라고 해요. 밑면은 늘 2개예요.', pic: sideBySide([3, 5].map((n) => ({ s: { kind: 'prism', n }, look: { base: 'a' } }))), eq: '밑면 → 2개' },
        { say: '두 밑면과 만나는 면을 옆면이라고 해요. 각기둥의 옆면은 모두 직사각형이에요.', pic: sideBySide([3, 5].map((n) => ({ s: { kind: 'prism', n }, look: { side: 'soft' } }))), eq: '옆면 → 직사각형' },
        { say: '누워 있어도 각기둥이에요. 바닥에 닿은 면이 아니라 평행하고 합동인 두 면이 밑면이에요.', pic: draw(220, 150, lying(3, 88, 92, 54, { base: 'a', dx: 74, dy: -36 })) },
        { say: '원은 다각형이 아니고, 크기가 다른 두 면은 합동이 아니에요. 그래서 이 둘은 각기둥이 아니에요.', pic: sideBySide([{ s: { kind: 'cylinder' }, name: '두 면이 원' }, { s: { kind: 'cut', n: 4 }, name: '크기가 달라요' }], 164) },
    ],
    make: [pickPrisms, sideCount],
    remember: '각기둥의 두 밑면은 서로 평행하고 합동인 다각형이고, 옆면은 모두 직사각형이에요.',
};

// --- 2. Names and numbers of faces, edges, corners
const PARTS = ['면', '모서리', '꼭짓점'];
const prismCount = (n) => ({ 면: n + 2, 모서리: 3 * n, 꼭짓점: 2 * n });
const pyramidCount = (n) => ({ 면: n + 1, 모서리: 2 * n, 꼭짓점: n + 1 });
const eun = (what) => (what === '모서리' ? '모서리는' : `${what}은`);
const confused = (counts, what) => PARTS.filter((other) => other !== what).map((other) => [counts[other], `${counts[other]}은 ${other}의 수와 같아요. ${what}의 수를 세어 보세요.`]);
const look = { 면: { base: 'a' }, 모서리: { edges: ['low', 'high', 'up'] }, 꼭짓점: { dots: ['low', 'high'] } };
const prismSteps = (n, what) => {
    const s = { kind: 'prism', n };
    const first = { q: '한 밑면의 변은 몇 개일까요?', pic: onePic(s, { base: 'a' }), a: n, unit: '개', why: { _: '색칠한 면의 둘레를 따라 변을 세어 보세요.' }, exp: `밑면은 ${SIDES[n]}형이라 변이 ${n}개예요.` };
    if (what === '면') return [first, { q: '밑면의 변마다 옆면이 하나씩 있어요. 옆면은 몇 개일까요?', pic: onePic(s, { side: 'soft' }), a: n, unit: '개', why: { _: '뒤에 가려진 옆면도 있어요. 밑면의 변의 수를 떠올려 보세요.' }, exp: `옆면은 ${n}개예요.` }, { q: '밑면의 수까지 더하면 모두 몇 개일까요?', eq: `${n} + □`, a: n + 2, unit: '개', why: { [n + 1]: '밑면은 위에도 있고 아래에도 있어요.', [n]: '밑면의 수를 아직 더하지 않았어요.', _: '밑면은 2개예요.' }, exp: `${n} + 2 = ${n + 2}이에요.` }];
    if (what === '모서리') return [first, { q: '두 밑면에 있는 모서리는 모두 몇 개일까요?', pic: onePic(s, { edges: ['low', 'high'] }), a: 2 * n, unit: '개', why: { [n]: '한 밑면만 세었어요. 위와 아래를 모두 세어요.', _: `한 밑면에 ${n}개씩, 밑면이 2개예요.` }, exp: `${n} × 2 = ${2 * n}이에요.` }, { q: '두 밑면을 잇는 모서리는 몇 개일까요?', pic: onePic(s, { edges: ['up'] }), a: n, unit: '개', why: { _: '밑면의 꼭짓점마다 하나씩 있어요. 가려진 것도 세어요.' }, exp: `${n}개예요. 이제 ${2 * n}과 ${n}을 더해요.` }];
    return [first, { q: '한 밑면의 꼭짓점은 몇 개일까요?', pic: onePic(s, { dots: ['low'] }), a: n, unit: '개', why: { _: '점을 찍은 곳을 세어 보세요. 다각형은 변과 꼭짓점의 수가 같아요.' }, exp: `${n}개예요. 밑면은 위와 아래에 2개 있어요.` }];
};
const countPrism = (r) => {
    const n = r.int(3, 6);
    const what = r.pick(PARTS);
    const counts = prismCount(n);
    const right = counts[what];
    return {
        q: `${SIDES[n]}기둥의 ${eun(what)} 모두 몇 개일까요?`, pic: onePic({ kind: 'prism', n }), a: right, unit: '개',
        why: because(right, [
            [n, `${n}은 한 밑면의 변의 수예요. 여기에서 더 생각해 보세요.`],
            ...(what === '모서리' ? [[2 * n, '두 밑면의 모서리만 세었어요. 두 밑면을 잇는 모서리도 있어요.']] : []),
            ...(what === '면' ? [[n + 1, '밑면은 2개예요. 하나를 빠뜨리지 않았나요?']] : []),
            ...confused(counts, what),
            [right - 1, '하나가 모자라요. 점선 쪽에 가려진 것도 세어 보세요.'], [right - 2, '둘이 모자라요. 점선 쪽에 가려진 것도 세어 보세요.'],
        ], { 면: '옆면의 수에 밑면 2개를 더해요.', 모서리: '위, 아래, 두 밑면을 잇는 것으로 나누어 세어 보세요.', 꼭짓점: '위의 밑면과 아래의 밑면에 있는 꼭짓점을 따로 세어요.' }[what]),
        steps: prismSteps(n, what),
        exp: { 면: `옆면 ${n}개와 밑면 2개이므로 ${n} + 2 = ${n + 2}이에요.`, 모서리: `밑면마다 ${n}개씩, 두 밑면을 잇는 것이 ${n}개예요. ${n} × 3 = ${3 * n}이에요.`, 꼭짓점: `밑면마다 ${n}개씩이므로 ${n} × 2 = ${2 * n}이에요.` }[what],
    };
};
const near = (n, right, count) => [...new Set([count / 2, count / 3, count - 2, n + 1, n - 1, n + 2])].filter((k) => SIDES[k] && k !== right);
const namePrism = (r) => {
    const what = r.pick(PARTS);
    const n = r.int(3, 8);
    const count = prismCount(n)[what];
    const rule = { 면: '□ + 2', 모서리: '□ × 3', 꼭짓점: '□ × 2' }[what];
    const others = near(n, n, count);
    return {
        q: `${what === '모서리' ? '모서리가' : `${what}이`} ${count}개인 각기둥의 이름은 무엇일까요?`, choices: mixChoices(r, `${SIDES[n]}기둥`, others.map((k) => `${SIDES[k]}기둥`)), a: `${SIDES[n]}기둥`,
        why: Object.fromEntries([...others.map((k) => [`${SIDES[k]}기둥`, `${SIDES[k]}기둥은 ${what}의 수가 ${prismCount(k)[what]}개예요. 밑면의 변의 수를 다시 구해 보세요.`]), ['_', '밑면의 변의 수를 먼저 구해 보세요.']]),
        steps: [
            { q: `밑면의 변의 수를 □라고 하면, 각기둥의 ${what} 수는 어떻게 구할까요?`, choices: ['□ + 2', '□ × 2', '□ × 3'], a: rule, why: { _: `삼각기둥은 ${what}의 수가 ${prismCount(3)[what]}개예요. □에 3을 넣어 보세요.` }, exp: `${rule}예요.` },
            { q: '밑면의 변은 몇 개일까요?', eq: `${rule} = ${count}`, a: n, unit: '개', why: { [count]: `${count}은 ${what}의 수예요. □에 들어갈 수를 찾아요.`, _: '거꾸로 계산하면 □를 구할 수 있어요.' }, exp: `변이 ${n}개이니 밑면은 ${SIDES[n]}형이에요.` },
        ],
        exp: `밑면의 변이 ${n}개인 각기둥이므로 ${SIDES[n]}기둥이에요.`,
    };
};
const named = (() => {
    const { items, floor, lid } = standing({ n: 3 }, 70, 16, 150, 150, { dots: [] });
    const [right, left] = [Math.max(...floor.map(([x]) => x)), Math.min(...floor.map(([x]) => x))];
    const low = floor.reduce((a, b) => (b[1] > a[1] ? b : a));
    const edge = [lid, floor].map((list) => list.find(([x]) => x === right));
    return draw(330, 190, [
        ...items, text(38, 60, '모서리', { size: 14 }), arrow(62, 66, left - 1, 84), text(206, 178, '꼭짓점', { size: 14 }), arrow(182, 176, low[0] + 6, low[1] + 3),
        line(right + 22, edge[0][1], right + 22, edge[1][1]), line(right + 16, edge[0][1], right + 28, edge[0][1]), line(right + 16, edge[1][1], right + 28, edge[1][1]), text(right + 34, (edge[0][1] + edge[1][1]) / 2, '높이', { size: 14, anchor: 'start' }),
    ]);
})();
const ruleTable = (rows, widths = [86, 70, 80, 80]) => draw(sum(widths) + 16, rows.length * 32 + 12, table(8, 6, widths, 32, rows, true));

const lesson2 = {
    warm: [sideCount],
    explore: {
        say: '삼각기둥의 꼭짓점을 세어 볼까요? 버튼을 눌러 점을 찍어 보세요.', q: '점은 모두 몇 개인가요?',
        tap: { label: '밑면의 꼭짓점에 점 찍기', n: 2, pic: (k) => onePic({ kind: 'prism', n: 3 }, { dots: ['high', 'low'].slice(0, k) }) }, a: 6, unit: '개',
        why: { 3: '한 밑면만 세었어요. 위와 아래를 모두 세어 보세요.', 5: '뒤쪽에 있는 꼭짓점도 세었나요?', _: '위에 있는 점과 아래에 있는 점을 따로 세어 더해 보세요.' }, exp: '위에 3개, 아래에 3개라서 6개예요.',
    },
    show: [
        { say: '각기둥의 이름은 밑면의 모양에 따라 지어요.', pic: sideBySide([3, 4, 5].map((n) => ({ s: { kind: 'prism', n }, look: { base: 'a' }, name: `${SIDES[n]}기둥` })), 164) },
        { say: '면과 면이 만나는 선분은 모서리, 모서리와 모서리가 만나는 점은 꼭짓점, 두 밑면 사이의 거리는 높이예요.', pic: named },
        { say: '삼각기둥의 꼭짓점은 밑면마다 3개씩 있어요. 밑면이 2개이니 모두 6개예요.', pic: onePic({ kind: 'prism', n: 3 }, look.꼭짓점), eq: '3 × 2 = 6' },
        { say: '모서리는 위에 3개, 아래에 3개, 두 밑면을 잇는 것이 3개예요.', pic: onePic({ kind: 'prism', n: 3 }, look.모서리), eq: '3 × 3 = 9' },
        { say: '면은 옆면 3개와 밑면 2개예요.', pic: onePic({ kind: 'prism', n: 3 }, look.면), eq: '3 + 2 = 5' },
        { say: '모든 각기둥에 이 규칙이 통해요. 밑면의 변의 수만 알면 다 구할 수 있어요.', pic: ruleTable([['밑면의 변', '면', '모서리', '꼭짓점'], ['3', '5', '9', '6'], ['4', '6', '12', '8'], ['5', '7', '15', '10'], ['□', '□ + 2', '□ × 3', '□ × 2']]) },
    ],
    make: [countPrism, namePrism],
    remember: '밑면의 변이 □개인 각기둥은 면이 □ + 2개, 모서리가 □ × 3개, 꼭짓점이 □ × 2개예요.',
};

// --- 3. Nets of prisms
const netCard = (label, n, { up, down, count = n }) => {
    const s = Math.min(26, 116 / (count + 0.6));
    const w = count * s;
    const faces = netFaces(n, { x: (150 - w) / 2, y: 50, s, h: 44, up, down, count });
    return card(label, 150, 146, faces.map((points, i) => poly(points, i < count ? 'soft' : 'a')));
};
const pickNet = (r) => {
    const n = r.int(3, 6);
    const spot = () => r.int(0, n - 1);
    const other = n === 3 || r.bool() ? n + 1 : n - 1;
    const kinds = r.shuffle(['good', 'same', 'count']);
    const looks = { good: { up: [spot()], down: [spot()] }, same: { up: [0, n === 6 ? 3 : 2], down: [] }, count: { up: [r.int(0, 1)], down: [r.int(1, 2)], count: other } };
    const right = LABELS[kinds.indexOf('good')];
    const says = { same: '두 밑면이 같은 쪽에 있어요. 접으면 한쪽은 겹치고 다른 쪽은 뚫려 있어요.', count: `옆면이 ${other}개예요. ${SIDES[n]}기둥의 옆면은 몇 개여야 할까요?` };
    return {
        q: `${SIDES[n]}기둥의 전개도를 고르세요.`, choices: kinds.map((kind, i) => netCard(LABELS[i], n, looks[kind])), a: right,
        why: Object.fromEntries([...kinds.flatMap((kind, i) => (says[kind] ? [[LABELS[i], says[kind]]] : [])), ['_', '옆면의 수와 밑면의 자리를 살펴보세요.']]),
        steps: [
            { q: `${SIDES[n]}기둥의 전개도에는 옆면이 몇 개 있어야 할까요?`, a: n, unit: '개', pic: onePic({ kind: 'prism', n }, { side: 'soft' }), why: because(n, [[n + 2, '밑면 2개까지 세었어요. 옆면만 세어요.'], [2, '2는 밑면의 수예요.']], '옆면의 수는 밑면의 변의 수와 같아요.'), exp: `옆면은 ${n}개예요.` },
            { q: '밑면 2개는 어디에 있어야 할까요?', choices: ['옆면의 위쪽과 아래쪽에 하나씩', '옆면의 위쪽에 두 개'], a: '옆면의 위쪽과 아래쪽에 하나씩', why: { _: '두 개가 같은 쪽에 있으면 접었을 때 겹쳐요.' }, exp: '위쪽에 하나, 아래쪽에 하나 있어야 두 끝을 막을 수 있어요.' },
        ],
        exp: `옆면이 ${n}개이고 밑면이 위아래에 하나씩 있으면 접었을 때 꼭 맞아요.`,
    };
};
const TRIANGLES = [[3, 4, 5], [4, 5, 6], [5, 6, 5], [4, 6, 5], [6, 6, 6], [5, 7, 6], [5, 8, 5], [4, 7, 5]];
const lengthNet = ([a, b, c], h, { ask = true, mark } = {}) => {
    const all = a + b + c;
    const left = (a * a + b * b - c * c) / (2 * b);
    const high = Math.sqrt(a * a - left * left);
    const s = Math.min(270 / all, 176 / (2 * high + h));
    const [x, y] = [(330 - all * s) / 2 - 8, 14 + high * s];
    const [x1, x2, floor] = [x + a * s, x + (a + b) * s, y + h * s];
    const end = floor + high * s + 14;
    const colour = (i) => (mark === i ? 'b' : 'soft');
    return draw(330, end + (ask ? 26 : 4), [
        rect(x, y, a * s, h * s, colour(0)), rect(x1, y, b * s, h * s, colour(1)), rect(x2, y, c * s, h * s, colour(2)),
        poly([[x1, y], [x2, y], [x1 + left * s, y - high * s]], 'a'), poly([[x1, floor], [x2, floor], [x1 + left * s, floor + high * s]], 'a'),
        text(x1 + (left * s) / 2 - 8, y - (high * s) / 2 - 2, `${a}cm`, { size: 13, anchor: 'end' }), text(x1 + ((left + b) * s) / 2 + 8, y - (high * s) / 2 - 2, `${c}cm`, { size: 13, anchor: 'start' }), text((x1 + x2) / 2, y + 12, `${b}cm`, { size: 13 }),
        text(x + all * s + 6, y + (h * s) / 2, `${h}cm`, { size: 13, anchor: 'start' }),
        ...(ask ? [path([[x, end - 4], [x, end + 4], [x + all * s, end + 4], [x + all * s, end - 4]]), text(x + (all * s) / 2, end + 16, '㉠', { size: 15, bold: true })] : []),
    ]);
};
const netLength = (r) => {
    const sides = r.pick(TRIANGLES);
    const h = r.until(() => r.int(4, 9), (v) => !sides.includes(v));
    const all = sum(sides);
    return {
        q: '삼각기둥의 전개도예요. 옆면을 이어 붙인 직사각형의 가로 ㉠은 몇 cm일까요?', pic: lengthNet(sides, h), a: all, unit: 'cm',
        why: because(all, [
            [h, `${h}cm는 각기둥의 높이예요. ㉠은 가로로 잰 길이예요.`],
            [sides[1], '가운데 옆면의 가로만 구했어요. 옆면 3개의 가로를 모두 더해요.'],
            [all + h, '높이까지 더했어요. 가로로 놓인 길이만 더해요.'],
            [all * 2, '밑면 하나의 둘레만큼이에요. 두 번 더하지 않아요.'],
            [all * h, '넓이를 구했어요. ㉠은 길이예요.'],
        ], '접으면 옆면의 가로는 밑면의 변과 맞닿아요. 밑면의 변의 길이를 보세요.'),
        steps: [
            { q: '맨 왼쪽 초록색 옆면의 가로는 몇 cm일까요?', pic: lengthNet(sides, h, { mark: 0 }), a: sides[0], unit: 'cm', why: because(sides[0], [[h, `${h}cm는 높이예요. 옆면의 세로에 해당해요.`]], '접었을 때 초록색 옆면은 밑면의 왼쪽 변과 맞닿아요.'), exp: `밑면의 왼쪽 변과 맞닿으므로 ${sides[0]}cm예요.` },
            { q: '㉠과 같은 길이는 무엇일까요?', choices: ['한 밑면의 둘레', '각기둥의 높이', '한 밑면의 넓이'], a: '한 밑면의 둘레', why: { '각기둥의 높이': '높이는 옆면의 세로예요.', _: '㉠은 길이예요. 옆면마다 밑면의 어느 변과 맞닿는지 보세요.' }, exp: '세 옆면의 가로는 밑면의 세 변과 길이가 같아요.' },
            { q: '밑면의 세 변의 길이를 더하세요.', eq: `${sides.join(' + ')} = □`, a: all, unit: 'cm', why: { _: '세 수를 차례로 더해 보세요.' }, exp: `${sides.join(' + ')} = ${all}이에요.` },
        ],
        exp: `㉠은 한 밑면의 둘레와 같아요. ${sides.join(' + ')} = ${all}이에요.`,
    };
};
// A net of a box on squared paper: the side faces in a row, one base above. Fold lines are dashed.
const GRID = 26;
const gridNet = (w, d, h, { up, at, isPart = false, isDone = false }) => {
    const wide = [w, d, w, d];
    const left = (i) => sum(wide.slice(0, i));
    const [cols, deep] = [2 * (w + d), Math.max(w, d)];
    const X = (c) => (330 - cols * GRID) / 2 + c * GRID;
    const Y = (row) => 8 + row * GRID;
    const [top, floor] = [deep, deep + h];
    const tall = (i) => w + d - wide[i];
    const box = (c, row, a, b, fill) => rect(X(c), Y(row), a * GRID, b * GRID, fill, 'none');
    const edges = (i, row) => [line(X(left(i)), Y(row), X(left(i)), Y(row + tall(i))), line(X(left(i + 1)), Y(row), X(left(i + 1)), Y(row + tall(i)))];
    const ends = (row, joined) => range(4).map((i) => line(X(left(i)), Y(row), X(left(i + 1)), Y(row), i === joined ? 'dash' : 'line'));
    return draw(330, Y(floor + deep) + 8, [
        ...range(4).map((i) => box(left(i), top, wide[i], h, 'soft')), box(left(up), top - tall(up), wide[up], tall(up), 'a'),
        ...(isDone ? [box(left(at), floor, wide[at], tall(at), 'a')] : []),
        ...range(deep).flatMap((row) => range(cols).map((c) => { const cell = rect(X(c), Y(floor + row), GRID, GRID, isDone ? 'none' : 'white', 'thin'); return isPart ? part(row * cols + c, cell, `${row + 1}번째 줄 ${c + 1}번째 칸`) : cell; })),
        ...range(floor + 1).map((row) => line(X(0), Y(row), X(cols), Y(row), 'thin')), ...range(cols + 1).map((c) => line(X(c), Y(0), X(c), Y(floor), 'thin')),
        ...range(5).map((i) => line(X(left(i)), Y(top), X(left(i)), Y(floor), i % 4 ? 'dash' : 'line')),
        ...ends(top, up), line(X(left(up)), Y(top - tall(up)), X(left(up + 1)), Y(top - tall(up))), ...edges(up, top - tall(up)),
        ...ends(floor, isDone ? at : -1),
        ...(isDone ? [...edges(at, floor), line(X(left(at)), Y(floor + tall(at)), X(left(at + 1)), Y(floor + tall(at)))] : [line(X(left(at)), Y(floor), X(left(at + 1)), Y(floor), 'bold'), text(X(left(at) + wide[at] / 2), Y(floor - 0.5), '㉠', { size: 15, bold: true })]),
    ]);
};
const drawBase = (r) => {
    const [w, d] = r.pick([[3, 2], [2, 3], [3, 1], [1, 3], [2, 1], [1, 2]]);
    const h = r.int(2, 3);
    const [up, at] = [r.int(0, 3), r.int(0, 3)];
    const [a, b] = at % 2 ? [d, w] : [w, d];
    const start = sum([w, d, w, d].slice(0, at));
    const cols = 2 * (w + d);
    const plain = gridNet(w, d, h, { up, at });
    return {
        q: '사각기둥의 전개도를 그리고 있어요. ㉠ 아래의 굵은 선에 맞추어 빠진 밑면을 칠하세요.', input: 'parts', places: 'exact', pic: gridNet(w, d, h, { up, at, isPart: true }), a: range(b).flatMap((row) => range(a).map((c) => row * cols + start + c)),
        why: (response) => ([].concat(response).length === a * b ? '칸의 수는 맞아요. 굵은 선에 꼭 맞게 붙었는지, 위쪽 밑면과 모양이 같은지 보세요.' : `두 밑면은 합동이에요. 위쪽 밑면은 모눈 몇 칸인지 세어 보세요.`),
        steps: [
            { q: '모눈 한 칸은 1cm예요. 굵은 선의 길이는 몇 cm일까요?', pic: plain, a, unit: 'cm', why: { _: '굵은 선이 모눈 몇 칸만큼 이어지는지 세어 보세요.' }, exp: `${a}cm예요. 밑면의 한 변이 여기에 꼭 맞아요.` },
            { q: '밑면의 다른 한 변은 몇 cm일까요?', pic: plain, a: b, unit: 'cm', why: { _: `위쪽 밑면은 ${Math.max(w, d)}cm와 ${Math.min(w, d)}cm인 직사각형이에요. 굵은 선은 그 가운데 ${a}cm예요.` }, exp: `${b}cm예요. 굵은 선 아래로 ${b}줄을 칠해요.` },
        ],
        exp: `두 밑면은 합동이에요. 굵은 선에 맞추어 가로 ${a}칸, 세로 ${b}칸을 칠해요.`,
    };
};
const twoNets = draw(330, 150, [[8, 0, 2], [176, 2, 1]].flatMap(([x, up, down]) => netFaces(3, { x, y: 46, s: 48, h: 58, up: [up], down: [down] }).map((points, i) => poly(points, i < 3 ? 'soft' : 'a'))));
const triFaces = netFaces(3, { x: 74, y: 60, s: 56, h: 74, up: [1], down: [1] });
const triNet = (fill, isPart) => draw(320, 196, triFaces.map((points, i) => (isPart ? part(i, poly(points, 'white'), i < 3 ? `${i + 1}번째 직사각형` : `${i === 3 ? '위' : '아래'} 삼각형`) : poly(points, fill(i)))));
const foldPic = draw(340, 176, [
    ...standing({ n: 3 }, 8, 22, 96, 126, { base: 'a', side: 'soft' }).items, arrow(116, 88, 146, 88),
    ...netFaces(3, { x: 162, y: 54, s: 54, h: 68, up: [1], down: [1] }).map((points, i) => poly(points, i < 3 ? 'soft' : 'a')),
]);

const lesson3 = {
    warm: [countPrism],
    explore: {
        say: '삼각기둥의 모서리를 잘라 납작하게 펼쳤어요. 다시 접는 모습을 떠올려 보세요.', q: '밑면이 되는 면을 모두 칠하세요.', input: 'parts', places: 'exact', pic: triNet(null, true), a: [3, 4],
        why: (response) => (/[012]/.test(response) ? '직사각형은 옆면이에요. 서로 평행하고 합동인 두 면을 찾아요.' : '밑면은 2개예요. 위쪽과 아래쪽을 살펴보세요.'), exp: '삼각형 2개가 밑면이에요.',
    },
    show: [
        { say: '각기둥의 모서리를 잘라 평면 위에 펼친 그림을 각기둥의 전개도라고 해요.', pic: foldPic },
        { say: '삼각기둥의 전개도에는 밑면이 2개, 옆면이 3개 있어요.', pic: triNet((i) => (i < 3 ? 'soft' : 'a')), eq: '밑면 2개, 옆면 3개' },
        { say: '옆면을 이어 붙이면 큰 직사각형이 돼요. 세로 7cm는 각기둥의 높이예요.', pic: lengthNet([3, 4, 5], 7, { ask: false }), eq: '옆면의 세로 = 높이' },
        { say: '접으면 옆면의 가로가 밑면의 변과 맞닿아요. 그래서 큰 직사각형의 가로는 밑면의 둘레와 같아요.', pic: lengthNet([3, 4, 5], 7), eq: '㉠ = 3 + 4 + 5 = 12' },
        { say: '두 밑면이 같은 쪽에 있으면 접었을 때 겹쳐요. 이것은 전개도가 아니에요.', pic: draw(320, 146, netFaces(3, { x: 74, y: 58, s: 56, h: 74, up: [0, 2], down: [] }).map((points, i) => poly(points, i < 3 ? 'soft' : 'a'))) },
        { say: '전개도는 옆면을 이어 그리고 위아래에 밑면을 그려요. 잘린 모서리는 실선, 접는 모서리는 점선이에요.', pic: gridNet(3, 2, 3, { up: 0, at: 0, isDone: true }) },
        { say: '밑면을 붙이는 자리는 달라도 돼요. 그래서 한 각기둥의 전개도는 여러 가지예요.', pic: twoNets },
    ],
    make: [pickNet, drawBase, netLength],
    remember: '각기둥의 전개도에서 옆면의 세로는 높이, 옆면 전체의 가로는 밑면의 둘레와 같아요.',
};

// --- 4. Pyramids
const pyramidSteps = (n, what) => {
    const s = { kind: 'pyramid', n };
    const first = { q: '밑면의 변은 몇 개일까요?', pic: onePic(s, { base: 'a' }), a: n, unit: '개', why: { _: '색칠한 면의 둘레를 따라 변을 세어 보세요.' }, exp: `밑면은 ${SIDES[n]}형이라 변이 ${n}개예요.` };
    if (what === '면') return [first, { q: '옆면은 몇 개일까요?', pic: onePic(s, { side: 'soft' }), a: n, unit: '개', why: { _: '밑면의 변마다 옆면이 하나씩 있어요. 뒤에 가려진 것도 세어요.' }, exp: `옆면은 ${n}개예요. 여기에 밑면을 더해요.` }, { q: '각뿔의 밑면은 몇 개일까요?', a: 1, unit: '개', why: { 2: '각기둥은 2개예요. 각뿔은 위가 뾰족해서 위쪽에 밑면이 없어요.', _: '바닥 쪽에만 있어요.' }, exp: `밑면은 1개예요. ${n}과 1을 더해요.` }];
    if (what === '모서리') return [first, { q: '밑면에 있는 모서리는 몇 개일까요?', pic: onePic(s, { edges: ['low'] }), a: n, unit: '개', why: { _: '밑면의 변의 수와 같아요.' }, exp: `${n}개예요.` }, { q: '뾰족한 꼭짓점으로 모이는 모서리는 몇 개일까요?', pic: onePic(s, { edges: ['up'] }), a: n, unit: '개', why: { _: '밑면의 꼭짓점마다 하나씩 올라가요. 가려진 것도 세어요.' }, exp: `${n}개예요. 이제 ${n}과 ${n}을 더해요.` }];
    return [first, { q: '밑면에 있는 꼭짓점은 몇 개일까요?', pic: onePic(s, { dots: ['low'] }), a: n, unit: '개', why: { _: '점을 찍은 곳을 세어 보세요. 가려진 것도 있어요.' }, exp: `${n}개예요. 여기에 뾰족한 꼭짓점을 더해요.` }];
};
const countPyramid = (r) => {
    const n = r.int(3, 6);
    const what = r.pick(PARTS);
    const counts = pyramidCount(n);
    const right = counts[what];
    return {
        q: `${SIDES[n]}뿔의 ${eun(what)} 모두 몇 개일까요?`, pic: onePic({ kind: 'pyramid', n }), a: right, unit: '개',
        why: because(right, [
            [prismCount(n)[what], `${prismCount(n)[what]}개는 ${SIDES[n]}기둥일 때예요. 각뿔은 위가 한 점으로 모여요.`],
            [n, { 면: '밑면을 빠뜨렸어요. 옆면과 밑면을 모두 세어요.', 모서리: '밑면의 모서리만 세었어요. 위로 모이는 모서리도 있어요.', 꼭짓점: '밑면의 꼭짓점만 세었어요. 위에도 하나 있어요.' }[what]],
            ...confused(counts, what).filter(([value]) => value !== right),
            [right - 1, '하나가 모자라요. 점선 쪽에 가려진 것도 세어 보세요.'],
        ], { 면: '옆면의 수에 밑면 1개를 더해요.', 모서리: '밑면의 모서리와 위로 모이는 모서리를 따로 세어요.', 꼭짓점: '밑면의 꼭짓점 수에 뾰족한 꼭짓점 1개를 더해요.' }[what]),
        steps: pyramidSteps(n, what),
        exp: { 면: `옆면 ${n}개와 밑면 1개이므로 ${n} + 1 = ${n + 1}이에요.`, 모서리: `밑면에 ${n}개, 위로 모이는 것이 ${n}개예요. ${n} × 2 = ${2 * n}이에요.`, 꼭짓점: `밑면에 ${n}개, 뾰족한 곳에 1개예요. ${n} + 1 = ${n + 1}이에요.` }[what],
    };
};
const nameSolid = (r) => {
    const n = r.int(3, 8);
    const isPrism = r.bool();
    const [right, twin] = isPrism ? [`${SIDES[n]}기둥`, `${SIDES[n]}뿔`] : [`${SIDES[n]}뿔`, `${SIDES[n]}기둥`];
    const next = n === 8 ? 7 : n + 1;
    const others = [twin, `${SIDES[next]}기둥`, `${SIDES[next]}뿔`];
    return {
        q: `밑면은 ${SIDES[n]}형 ${isPrism ? 2 : 1}개이고, 옆면은 모두 ${isPrism ? '직사각형' : '삼각형'}인 입체도형이 있어요. 이 도형의 이름은 무엇일까요?`, choices: mixChoices(r, right, others), a: right,
        why: { [twin]: isPrism ? '각뿔은 밑면이 1개이고 옆면이 삼각형이에요. 옆면의 모양을 다시 보세요.' : '각기둥은 밑면이 2개이고 옆면이 직사각형이에요. 옆면의 모양을 다시 보세요.', _: `밑면이 ${SIDES[next]}형일 때의 이름이에요. 밑면의 모양을 다시 보세요.` },
        steps: [
            { q: `옆면이 모두 ${isPrism ? '직사각형' : '삼각형'}이면 각기둥일까요, 각뿔일까요?`, choices: ['각기둥', '각뿔'], a: isPrism ? '각기둥' : '각뿔', pic: sideBySide([{ s: { kind: 'prism', n: 4 }, look: { side: 'soft' }, name: '각기둥' }, { s: { kind: 'pyramid', n: 4 }, look: { side: 'soft' }, name: '각뿔' }], 164), why: { _: '그림에서 색칠한 옆면의 모양을 살펴보세요.' }, exp: isPrism ? '각기둥의 옆면이 직사각형이에요.' : '각뿔의 옆면이 삼각형이에요.' },
            { q: '이름의 앞부분은 무엇을 보고 정할까요?', choices: ['밑면의 모양', '옆면의 모양', '높이'], a: '밑면의 모양', why: { '옆면의 모양': '옆면은 각기둥이면 모두 직사각형, 각뿔이면 모두 삼각형이라 구별이 안 돼요.', _: '높이가 달라도 이름은 바뀌지 않아요.' }, exp: `밑면이 ${SIDES[n]}형이니 '${SIDES[n]}'으로 시작해요.` },
        ],
        exp: `밑면이 ${SIDES[n]}형이고 옆면이 ${isPrism ? '직사각형' : '삼각형'}이므로 ${right}이에요.`,
    };
};
const apex = (() => {
    const { items, cx, low, floor } = standing({ shape: 'pyramid', n: 4 }, 78, 22, 150, 150, { dots: ['high'] });
    const left = floor.reduce((a, b) => (b[0] < a[0] ? b : a));
    return draw(330, 186, [...items, line(cx, 22, cx, low, 'help'), path([[cx, low - 9], [cx + 9, low - 9], [cx + 9, low]], 'thin'), text(cx + 100, 74, '높이', { size: 14, anchor: 'start', tone: 'help' }), arrow(cx + 96, 76, cx + 4, 92), text(cx + 14, 14, '각뿔의 꼭짓점', { size: 14, anchor: 'start' }), text(36, 92, '모서리', { size: 14 }), arrow(60, 96, (cx + left[0]) / 2 - 3, (22 + left[1]) / 2 + 4)]);
})();

const lesson4 = {
    warm: [namePrism],
    explore: {
        say: '이번에는 옆을 둘러싼 면의 모양을 살펴보세요.', q: '옆면이 모두 삼각형인 것을 모두 고르세요.', input: 'pick',
        choices: [solidCard('가', { kind: 'prism', n: 3 }), solidCard('나', { kind: 'pyramid', n: 4 }), solidCard('다', { kind: 'pyramid', n: 5 }), solidCard('라', { kind: 'prism', n: 6 })], a: ['나', '다'],
        why: (response) => (response.includes('가') ? '가는 밑면이 삼각형이고 옆면은 직사각형이에요.' : response.includes('라') ? '라의 옆면은 직사각형이에요.' : '하나 더 있어요. 위가 한 점으로 모이는 도형을 찾아보세요.'),
        exp: '나와 다는 옆면이 모두 삼각형이고 위가 한 점으로 모여요.',
    },
    show: [
        { say: '밑면이 다각형 1개이고 옆면이 모두 삼각형인 입체도형을 각뿔이라고 해요.', pic: sideBySide([3, 4, 5].map((n) => ({ s: { kind: 'pyramid', n }, look: { base: 'a' }, name: `${SIDES[n]}뿔` })), 164) },
        { say: '옆면이 모두 만나는 점이 각뿔의 꼭짓점이에요. 여기서 밑면에 수직으로 내린 선분의 길이가 높이예요.', pic: apex },
        { say: '사각뿔의 꼭짓점은 밑면에 4개, 위에 1개예요.', pic: onePic({ kind: 'pyramid', n: 4 }, look.꼭짓점), eq: '4 + 1 = 5' },
        { say: '모서리는 밑면에 4개, 위로 모이는 것이 4개예요.', pic: onePic({ kind: 'pyramid', n: 4 }, look.모서리), eq: '4 × 2 = 8' },
        { say: '면은 옆면 4개와 밑면 1개예요. 각뿔은 면과 꼭짓점의 수가 같아요.', pic: onePic({ kind: 'pyramid', n: 4 }, look.면), eq: '4 + 1 = 5' },
        { say: '밑면의 변이 □개일 때 각기둥과 각뿔을 견주어 보세요.', pic: ruleTable([['', '각기둥', '각뿔'], ['밑면의 수', '2', '1'], ['옆면', '직사각형', '삼각형'], ['면', '□ + 2', '□ + 1'], ['모서리', '□ × 3', '□ × 2'], ['꼭짓점', '□ × 2', '□ + 1']], [100, 100, 100]) },
    ],
    make: [countPyramid, nameSolid],
    types: ['g6-pick-solids:1', 'g6-count-parts:3'],
    remember: '각뿔은 밑면이 1개이고 옆면이 모두 삼각형이에요. 이름은 밑면의 모양으로 지어요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
