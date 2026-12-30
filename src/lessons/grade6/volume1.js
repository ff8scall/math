import { cuboid, decimal, part, rect, text } from '../kit.js';
import { because, boxNet, boxPic, draw, netPic, twoBoxes } from './pics1.js';

const cm = (...list) => list.map((v) => `${v}cm`);

// --- 1. Comparing and 1cm³
const countCubes = (r) => {
    const [w, d, h] = r.until(() => [r.int(2, 5), r.int(2, 4), r.int(2, 5)], (v) => new Set(v).size > 1);
    const volume = w * d * h;
    const seen = w * h + d * h + w * d;
    const pic = boxPic(w, d, h, { unit: true });
    return {
        q: '한 모서리가 1cm인 쌓기나무를 빈틈없이 쌓은 직육면체예요. 부피는 몇 cm³일까요?', pic, a: volume, unit: 'cm³',
        why: because(volume, [
            [seen, '보이는 면의 칸을 모두 세었어요. 가려진 쌓기나무까지 생각해야 해요.'],
            [w * h, '앞에서 보이는 쌓기나무만 세었어요. 뒤로도 여러 줄이 있어요.'],
            [w * d, '한 층의 개수예요. 몇 층인지 세어 곱해요.'],
            [w + d + h, '세 모서리의 칸 수를 더했어요. 한 층의 개수에 층수를 곱해요.'],
        ], '한 층에 몇 개가 있는지 먼저 구하고, 몇 층인지 세어 보세요.'),
        steps: [
            { q: `한 층에는 ${w}개씩 ${d}줄이 있어요. 한 층은 몇 개일까요?`, eq: `${w} × ${d} = □`, a: w * d, unit: '개', pic: boxPic(w, d, 1, { unit: true }), why: { [w + d]: '더하지 말고 곱해요. 한 줄의 개수에 줄 수를 곱해요.', _: `${w}개씩 ${d}줄이에요.` }, exp: `${w} × ${d} = ${w * d}이에요.` },
            { q: '쌓기나무는 몇 층일까요?', a: h, unit: '층', pic, why: { _: '앞쪽 모서리에서 아래부터 위로 세어 보세요.' }, exp: `${h}층이에요.` },
            { q: '쌓기나무는 모두 몇 개일까요?', eq: `${w * d} × ${h} = □`, a: volume, unit: '개', pic, why: { _: `한 층의 개수 ${w * d}에 층수 ${h}를 곱해요.` }, exp: `${volume}개이므로 ${volume}cm³예요.` },
        ],
        exp: `한 층에 ${w * d}개씩 ${h}층이라 ${w * d} × ${h} = ${volume}이에요. 부피는 ${volume}cm³예요.`,
    };
};
const compareCubes = (r) => {
    const isSame = r.int(0, 3) === 0;
    const box = () => [r.int(1, 4), r.int(1, 3), r.int(1, 5)];
    const [a, b] = r.until(() => [box(), box()], ([x, y]) => { const [v, u] = [x, y].map((o) => o[0] * o[1] * o[2]); return Math.min(v, u) >= 6 && x[2] !== y[2] && x.join() !== y.join() && (v === u) === isSame && Math.abs(v - u) <= 12; });
    const [va, vb] = [a, b].map((o) => o[0] * o[1] * o[2]);
    const right = isSame ? '부피가 같아요' : va > vb ? '가' : '나';
    const tall = a[2] > b[2] ? '가' : '나';
    const count = (o, name, v) => ({ q: `${name} 상자에는 쌓기나무가 몇 개 들어 있을까요?`, eq: `${o[0]} × ${o[1]} × ${o[2]} = □`, a: v, unit: '개', pic: boxPic(...o, { unit: true }), why: because(v, [[o[0] * o[2], '앞에서 보이는 것만 세었어요. 뒤쪽 줄도 세어요.']], '한 층의 개수에 층수를 곱해요.'), exp: `${v}개예요.` });
    return {
        q: '크기가 같은 쌓기나무로 쌓은 두 상자예요. 어느 쪽의 부피가 더 클까요?', choices: ['가', '나', '부피가 같아요'], a: right, pic: twoBoxes([[...a, '가'], [...b, '나']], { s: 20 }),
        why: { ...(tall === right ? {} : { [tall]: '높이만 보고 골랐어요. 가로와 세로도 함께 보아야 해요.' }), _: '두 상자의 쌓기나무 수를 각각 구해 견주어 보세요.' },
        steps: [count(a, '가', va), count(b, '나', vb)],
        exp: `가는 ${va}개, 나는 ${vb}개예요. ${isSame ? '개수가 같으니 부피도 같아요.' : `개수가 많은 ${right}의 부피가 더 커요.`}`,
    };
};
const lesson1 = {
    warm: [{ q: '한 변이 1cm인 정사각형 12개로 만든 직사각형의 넓이는 몇 cm²일까요?', a: 12, unit: 'cm²', why: { 1: '작은 정사각형 한 개의 넓이예요. 12개가 있어요.', 48: '둘레를 더하지 않아요. 1cm²가 몇 개인지 세어요.', _: '작은 정사각형 하나의 넓이는 1cm²예요.' }, exp: '1cm²가 12개라서 12cm²예요.' }],
    explore: {
        say: '한 층에 쌓기나무를 3개씩 2줄 놓았어요. 버튼을 눌러 한 층씩 쌓아 보세요.', q: '3층까지 쌓으면 쌓기나무는 모두 몇 개인가요?',
        tap: { label: '한 층 쌓기', n: 3, pic: (k) => draw(170, 160, k === 0 ? [rect(20, 140, 96, 4, 'soft'), text(68, 120, '빈 바닥', { size: 13 })] : cuboid(20, 144, 96, 32 * k, 64, { unit: 32, hidden: false })) }, a: 18, unit: '개',
        why: { 6: '6개는 한 층의 개수예요. 3층이 있어요.', 9: '앞에서 보이는 것만 세었어요. 뒤에도 한 줄이 더 있어요.', 21: '보이는 면을 모두 세었어요. 한 층이 6개라는 것을 이용해요.', _: '한 층에 6개씩 3층이에요.' }, exp: '6 × 3 = 18이에요.',
    },
    show: [
        { say: '어떤 물건이 공간에서 차지하는 크기를 부피라고 해요. 큰 상자는 작은 상자보다 부피가 커요.', pic: twoBoxes([[2, 2, 2, '작은 상자'], [4, 3, 4, '큰 상자']], { s: 22, unit: false }) },
        { say: '높이는 가가 높고, 가로는 나가 길어요. 이럴 때는 겉모습만 보고 견주기 어려워요.', pic: twoBoxes([[2, 2, 4, '가'], [5, 2, 2, '나']], { s: 22, unit: false }) },
        { say: '같은 크기의 쌓기나무로 채우고 수를 세면 돼요. 가는 16개, 나는 20개라 나의 부피가 더 커요.', pic: twoBoxes([[2, 2, 4, '가'], [5, 2, 2, '나']], { s: 22 }), eq: '16개 < 20개' },
        { say: '한 모서리가 1cm인 정육면체의 부피를 1cm³라 쓰고, 1 세제곱센티미터라고 읽어요.', pic: boxPic(1, 1, 1, { s: 70, labels: cm(1, 1, 1) }), eq: '1cm³' },
        { say: '1cm³가 12개이면 부피는 12cm³예요. 뒤에 가려진 쌓기나무도 빠뜨리지 않아요.', pic: boxPic(3, 2, 2, { unit: true, s: 34 }), eq: '3 × 2 × 2 = 12' },
    ],
    make: [countCubes, compareCubes],
    types: ['g6-box-volume:1'],
    remember: '부피는 1cm³가 몇 개 들어가는지로 나타내요. 가려진 것도 세어요.',
};

// --- 2. The volume of a box
const boxSides = (r, top) => r.until(() => [r.int(2, top), r.int(2, top), r.int(2, top)], (v) => new Set(v).size === 3 && v[1] !== 2 * v[0] && Math.max(...v) >= 4 && Math.max(...v) <= 4 * Math.min(...v));
const boxVolume = (r) => {
    const [w, d, h] = boxSides(r, 12);
    const volume = w * d * h;
    const pic = boxPic(w, d, h, { labels: cm(w, d, h) });
    return {
        q: '직육면체의 부피는 몇 cm³일까요?', pic, a: volume, unit: 'cm³',
        why: because(volume, [
            [w * d, '밑면의 넓이만 구했어요. 여기에 높이를 곱해야 해요.'],
            [w * h, '앞면의 넓이예요. 여기에 세로를 곱해야 해요.'],
            [d * h, '옆면의 넓이예요. 여기에 가로를 곱해야 해요.'],
            [w + d + h, '세 길이를 더했어요. 부피는 세 길이를 모두 곱해요.'],
            [(w + d) * h, '가로와 세로를 더했어요. 가로와 세로도 곱해요.'],
            [2 * (w * d + d * h + w * h), '여섯 면의 넓이를 더했어요. 부피는 가로, 세로, 높이를 곱해요.'],
        ], '밑면의 넓이를 먼저 구하고 높이를 곱해 보세요.'),
        steps: [
            { q: '밑면의 넓이는 몇 cm²일까요?', eq: `${w} × ${d} = □`, a: w * d, unit: 'cm²', pic, why: { [w + d]: '더하지 말고 가로와 세로를 곱해요.', _: '가로와 세로를 곱해요.' }, exp: `${w} × ${d} = ${w * d}이에요. 1cm 높이에 1cm³가 ${w * d}개 놓여요.` },
            { q: `높이가 ${h}cm이면 부피는 몇 cm³일까요?`, eq: `${w * d} × ${h} = □`, a: volume, unit: 'cm³', pic, why: { _: `1cm 높이의 층이 ${h}개 있어요. ${w * d}에 ${h}를 곱해요.` }, exp: `${w * d} × ${h} = ${volume}이에요.` },
        ],
        exp: `(가로) × (세로) × (높이) = ${w} × ${d} × ${h} = ${volume}이에요. 부피는 ${volume}cm³예요.`,
    };
};
const missingSide = (r) => {
    const sides = boxSides(r, 10);
    const at = r.int(0, 2);
    const names = ['가로', '세로', '높이'];
    const [x, y] = [0, 1, 2].filter((i) => i !== at);
    const [p, q] = [sides[x], sides[y]];
    const a = sides[at];
    const volume = p * q * a;
    const pic = boxPic(...sides, { labels: sides.map((v, i) => (i === at ? '□cm' : `${v}cm`)) });
    return {
        q: `부피가 ${volume}cm³인 직육면체예요. □에 알맞은 수를 구하세요.`, pic, a, unit: 'cm',
        why: because(a, [
            [p * q, `${names[x]}와 ${names[y]}의 곱이에요. 부피를 이 수로 나누어요.`],
            [volume / p, `${p}으로 나누기만 했어요. ${q}으로 한 번 더 나누어야 해요.`],
            [volume / q, `${q}으로 나누기만 했어요. ${p}으로 한 번 더 나누어야 해요.`],
            [volume - p * q, '부피에서 뺐어요. 곱셈을 거꾸로 하면 나눗셈이에요.'],
        ], '알고 있는 두 길이를 곱하고, 부피를 그 수로 나누어 보세요.'),
        steps: [
            { q: '알고 있는 두 길이를 곱하면 얼마일까요?', eq: `${p} × ${q} = □`, a: p * q, pic, why: { [p + q]: '더하지 말고 곱해요.', _: `${p}을 ${q}번 더한 수예요.` }, exp: `${p} × ${q} = ${p * q}이에요.` },
            { q: `${p * q}에 몇을 곱하면 ${volume}이 될까요?`, eq: `${p * q} × □ = ${volume}`, a, pic, why: { _: `${volume}을 ${p * q}으로 나누어 보세요.` }, exp: `${volume} ÷ ${p * q} = ${a}이에요.` },
        ],
        exp: `${volume} ÷ (${p} × ${q}) = ${volume} ÷ ${p * q} = ${a}이므로 ${names[at]}는 ${a}cm예요.`,
    };
};
const lesson2 = {
    warm: [countCubes],
    explore: {
        say: '밑면에 1cm³가 한 층에 4개씩 3줄 놓여요. 손잡이를 밀어 높이를 바꾸어 보세요.', q: '부피가 36cm³가 되게 하세요.',
        slide: { min: 1, max: 5, step: 1, start: 1, pic: (v) => draw(200, 200, cuboid(20, 188, 112, 28 * v, 84, { unit: 28, hidden: false })), label: (v) => `높이 ${v}cm` }, a: 3, unit: 'cm',
        why: (response) => (Number(response) < 3 ? '아직 모자라요. 한 층은 12cm³예요. 몇 층이면 36cm³일까요?' : '너무 높아요. 한 층은 12cm³예요. 몇 층이면 36cm³일까요?'), exp: '한 층이 12cm³라서 3층이면 36cm³예요.',
    },
    show: [
        { say: '쌓기나무로 만든 직육면체예요. 한 층에 4 × 3 = 12개, 모두 2층이에요.', pic: boxPic(4, 3, 2, { unit: true, s: 32 }), eq: '4 × 3 × 2 = 24' },
        { say: '한 줄의 수는 가로, 줄의 수는 세로, 층의 수는 높이와 같아요. 그래서 길이만 알면 돼요.', pic: boxPic(4, 3, 2, { s: 32, labels: ['가로 4cm', '세로 3cm', '높이 2cm'] }) },
        { say: '직육면체의 부피는 가로와 세로와 높이를 모두 곱해요.', eq: '(직육면체의 부피)\n= (가로) × (세로) × (높이)' },
        { say: '가로와 세로의 곱은 밑면의 넓이예요. 밑면의 넓이에 높이를 곱해도 같아요.', pic: boxPic(4, 3, 2, { s: 32, labels: cm(4, 3, 2) }), eq: '(밑면의 넓이) × (높이)\n= 12 × 2 = 24' },
        { say: '부피와 두 길이를 알면 나머지 길이도 구해요. 부피를 두 길이의 곱으로 나누어요.', pic: boxPic(5, 2, 4, { labels: ['5cm', '2cm', '□cm'] }), eq: '40 ÷ (5 × 2) = 4' },
    ],
    make: [boxVolume, missingSide],
    types: ['g6-box-volume:2', 'g6-box-volume:3'],
    remember: '직육면체의 부피는 (가로) × (세로) × (높이)예요.',
};

// --- 3. The cube and 1m³
const cubeVolume = (r) => {
    const a = r.int(2, 12);
    const pic = boxPic(a, a, a, { s: 110 / a, labels: cm(a, a, a) });
    return {
        q: `한 모서리가 ${a}cm인 정육면체의 부피는 몇 cm³일까요?`, pic, a: a ** 3, unit: 'cm³',
        why: because(a ** 3, [[a * a, '한 면의 넓이예요. 한 번 더 곱해야 해요.'], [a * 3, '3을 곱했어요. 같은 수를 세 번 곱하는 것과 달라요.'], [6 * a * a, '여섯 면의 넓이를 더했어요. 부피는 모서리를 세 번 곱해요.'], [12 * a, '모서리의 길이를 모두 더했어요. 부피는 세 길이를 곱해요.']], '가로, 세로, 높이가 모두 같아요. 같은 수를 세 번 곱해요.'),
        steps: [
            { q: '밑면의 넓이는 몇 cm²일까요?', eq: `${a} × ${a} = □`, a: a * a, unit: 'cm²', pic, why: { _: '정사각형의 넓이는 한 변을 두 번 곱해요.' }, exp: `${a} × ${a} = ${a * a}이에요.` },
            { q: '여기에 높이를 곱하면 얼마일까요?', eq: `${a * a} × ${a} = □`, a: a ** 3, unit: 'cm³', pic, why: { _: `높이도 ${a}cm예요. ${a * a}에 ${a}를 곱해요.` }, exp: `${a * a} × ${a} = ${a ** 3}이에요.` },
        ],
        exp: `${a} × ${a} × ${a} = ${a ** 3}이므로 ${a ** 3}cm³예요.`,
    };
};
const meterBox = (r) => {
    const [w, d, h] = r.until(() => [r.int(2, 9), r.int(2, 6), r.int(2, 5)], (v) => new Set(v).size === 3 && v[1] !== 2 * v[0]);
    const at = r.int(0, 2);
    const labels = [w, d, h].map((v, i) => (i === at ? `${v * 100}cm` : `${v}m`));
    const long = [w, d, h][at];
    const volume = w * d * h;
    const thing = r.pick(['창고', '컨테이너', '물탱크']);
    const pic = boxPic(w, d, h, { labels });
    return {
        q: `직육면체 모양의 ${thing}예요. 부피는 몇 m³일까요?`, pic, a: volume, unit: 'm³',
        why: because(volume, [[volume * 100, `단위를 맞추지 않았어요. ${long * 100}cm를 m로 바꾸어요.`], [w * d + h, '마지막에 더했어요. 세 길이를 모두 곱해요.'], [w + d + h, '세 길이를 더했어요. 부피는 모두 곱해요.']], `단위를 m로 맞춘 다음 세 길이를 모두 곱해요.`),
        steps: [
            { q: `${long * 100}cm는 몇 m일까요?`, a: long, unit: 'm', why: { [long * 10]: '10으로 나누었어요. 100cm가 1m예요.', _: '100cm가 1m예요.' }, exp: `${long * 100}cm = ${long}m예요.` },
            { q: '세 길이를 모두 곱하면 얼마일까요?', eq: `${w} × ${d} × ${h} = □`, a: volume, unit: 'm³', pic: boxPic(w, d, h, { labels: [w, d, h].map((v) => `${v}m`) }), why: { [w * d]: '밑면의 넓이예요. 높이도 곱해요.', _: '앞에서부터 차례로 곱해요.' }, exp: `${volume}m³예요.` },
        ],
        exp: `${long * 100}cm = ${long}m이므로 ${w} × ${d} × ${h} = ${volume}, ${volume}m³예요.`,
    };
};
const changeUnit = (r) => {
    const tenths = r.pick([r.int(1, 9) * 10, r.int(1, 9), r.int(11, 89)]);
    const m = decimal(tenths, 1);
    const c = tenths * 100000;
    const isDown = r.bool();
    return isDown ? {
        q: `${m}m³는 몇 cm³일까요?`, eq: `${m}m³ = □cm³`, a: c, unit: 'cm³',
        why: because(c, [[tenths * 10, '100을 곱했어요. 1m는 100cm이지만 1m³는 100cm³가 아니에요.'], [tenths * 1000, '10000을 곱했어요. 그것은 m²를 cm²로 바꿀 때예요.'], [tenths * 100, '1000을 곱했어요. 100을 세 번 곱해야 해요.']], '1m³는 1000000cm³예요. 0의 개수를 세어 보세요.'),
        steps: [
            { q: '1m³는 몇 cm³일까요?', eq: '100 × 100 × 100 = □', a: 1000000, unit: 'cm³', why: { 100: '한 모서리만 바꾸었어요. 세 모서리가 모두 100cm예요.', 10000: '한 면의 넓이예요. 100을 한 번 더 곱해요.', _: '100을 세 번 곱하면 0이 6개예요.' }, exp: '1m³ = 1000000cm³예요.' },
            { q: `1000000의 ${m}배는 얼마일까요?`, eq: `1000000 × ${m} = □`, a: c, why: { _: '0의 개수를 확인해 보세요.' }, exp: `${c}이에요.` },
        ],
        exp: `1000000 × ${m} = ${c}이므로 ${c}cm³예요.`,
    } : {
        q: `${c}cm³는 몇 m³일까요?`, eq: `${c}cm³ = □m³`, a: m, unit: 'm³', pad: 'decimal',
        why: because(m, [[tenths * 1000, '100으로 나누었어요. 1m³는 100cm³가 아니에요.'], [tenths * 10, '10000으로 나누었어요. 그것은 cm²를 m²로 바꿀 때예요.'], [tenths, '1m³는 1000000cm³예요. 0이 6개인지 확인해요.']], '1000000cm³가 1m³예요. 1000000이 몇 번 들어갈까요?'),
        steps: [
            { q: '1m³는 몇 cm³일까요?', eq: '100 × 100 × 100 = □', a: 1000000, unit: 'cm³', why: { 100: '한 모서리만 바꾸었어요. 세 모서리가 모두 100cm예요.', 10000: '한 면의 넓이예요. 100을 한 번 더 곱해요.', _: '100을 세 번 곱하면 0이 6개예요.' }, exp: '1000000cm³가 1m³예요.' },
            { q: `${c}을 1000000으로 나누면 얼마일까요?`, eq: `${c} ÷ 1000000 = □`, a: m, pad: 'decimal', why: { _: '100000은 1000000의 0.1배예요.' }, exp: `${m}이에요.` },
        ],
        exp: `${c} ÷ 1000000 = ${m}이므로 ${m}m³예요.`,
    };
};
const lesson3 = {
    warm: [boxVolume],
    explore: {
        say: '한 모서리가 1m인 커다란 상자가 있어요. 그 안에 1cm³짜리 쌓기나무를 놓으려고 해요.', q: '한 모서리를 따라 한 줄로 놓으면 몇 개가 필요할까요?', pic: boxPic(1, 1, 1, { s: 120, labels: ['1m', '1m', '1m'] }), a: 100, unit: '개',
        why: { 10: '10개는 10cm예요. 1m는 100cm예요.', 1: '쌓기나무 한 개는 1cm예요. 1m는 몇 cm일까요?', 1000: '1000개는 10m예요. 1m는 100cm예요.', _: '1m는 몇 cm인지 생각해 보세요.' }, exp: '1m는 100cm이니 100개예요.',
    },
    show: [
        { say: '정육면체는 가로, 세로, 높이가 모두 같아요. 한 모서리의 길이를 세 번 곱해요.', pic: boxPic(3, 3, 3, { s: 34, labels: cm(3, 3, 3) }), eq: '3 × 3 × 3 = 27' },
        { say: '교실처럼 큰 것은 cm³로 나타내면 수가 너무 커요. 그래서 m³를 써요.', pic: boxPic(8, 7, 3, { labels: ['8m', '7m', '3m'] }), eq: '8 × 7 × 3 = 168' },
        { say: '한 모서리가 1m인 정육면체의 부피를 1m³라 쓰고, 1 세제곱미터라고 읽어요.', pic: boxPic(1, 1, 1, { s: 110, labels: ['1m', '1m', '1m'] }), eq: '1m³' },
        { say: '1m는 100cm예요. 그래서 1m³에는 1cm³가 백만 개 들어가요.', pic: boxPic(1, 1, 1, { s: 110, labels: cm(100, 100, 100) }), eq: '100 × 100 × 100 = 1000000\n1m³ = 1000000cm³' },
        { say: '길이의 단위가 섞여 있으면 먼저 맞추어요. 200cm는 2m예요.', pic: boxPic(4, 3, 2, { labels: ['4m', '3m', '200cm'] }), eq: '4 × 3 × 2 = 24' },
    ],
    make: [cubeVolume, meterBox, changeUnit],
    remember: '정육면체의 부피는 한 모서리를 세 번 곱해요. 1m³ = 1000000cm³예요.',
};

// --- 4. The surface area
const FACE_NAMES = { left: '왼쪽 옆면', front: '앞면', right: '오른쪽 옆면', back: '뒷면', up: '윗면', down: '아랫면' };
const ORDER = ['up', 'left', 'front', 'right', 'back', 'down'];
const paintNet = (w, d, h, known) => {
    const net = boxNet(w, d, h);
    const lengths = net.items.filter((item) => item.t === 'text');
    return draw(net.w, net.h, [
        ...ORDER.map((name, i) => part(i, rect(...net.faces[name], 'white'), FACE_NAMES[name])),
        ...lengths,
        ...(known ? [text(net.faces[known][0] + net.faces[known][2] / 2, net.faces[known][1] + net.faces[known][3] / 2, '가', { size: 15, bold: true })] : []),
    ]);
};
const areaSteps = (w, d, h, pic) => {
    const [x, y, z] = [w * d, w * h, d * h];
    return [
        { q: `윗면의 넓이는 몇 cm²일까요?`, eq: `${w} × ${d} = □`, a: x, unit: 'cm²', pic, why: { _: '윗면은 가로와 세로를 곱해요.' }, exp: `윗면과 아랫면이 ${x}cm²씩이에요.` },
        { q: `앞면의 넓이는 몇 cm²일까요?`, eq: `${w} × ${h} = □`, a: y, unit: 'cm²', pic, why: { _: '앞면은 가로와 높이를 곱해요.' }, exp: `앞면과 뒷면이 ${y}cm²씩이에요.` },
        { q: `옆면의 넓이는 몇 cm²일까요?`, eq: `${d} × ${h} = □`, a: z, unit: 'cm²', pic, why: { _: '옆면은 세로와 높이를 곱해요.' }, exp: `왼쪽과 오른쪽 옆면이 ${z}cm²씩이에요.` },
        { q: '세 면의 합을 2배 하면 얼마일까요?', eq: `(${x} + ${y} + ${z}) × 2 = □`, a: 2 * (x + y + z), unit: 'cm²', pic, why: { [x + y + z]: '아직 2를 곱하지 않았어요. 똑같은 면이 하나씩 더 있어요.', _: '괄호 안을 먼저 더하고 2를 곱해요.' }, exp: `${x + y + z} × 2 = ${2 * (x + y + z)}이에요.` },
    ];
};
const boxArea = (r) => {
    const [w, d, h] = r.until(() => [r.int(3, 10), r.int(2, 7), r.int(2, 9)], (v) => new Set(v).size === 3 && v[1] !== 2 * v[0]);
    const three = w * d + w * h + d * h;
    const pic = r.bool() ? boxPic(w, d, h, { labels: cm(w, d, h) }) : netPic(w, d, h);
    return {
        q: '이 직육면체의 겉넓이는 몇 cm²일까요?', pic, a: 2 * three, unit: 'cm²',
        why: because(2 * three, [
            [three, '세 면만 더했어요. 마주 보는 면이 하나씩 더 있어요.'],
            [w * d * h, '가로, 세로, 높이를 곱하면 부피예요. 겉넓이는 면의 넓이를 더해요.'],
            [2 * w * d + w * h + d * h, '옆을 두른 면은 모두 4개예요. 빠뜨린 면이 있어요.'],
            [2 * (w * h + d * h), '윗면과 아랫면을 빠뜨렸어요.'],
            [4 * (w + d + h), '모서리의 길이를 더했어요. 면의 넓이를 구해요.'],
        ], '크기가 다른 세 면의 넓이를 구해 더하고 2배 해 보세요.'),
        steps: areaSteps(w, d, h, pic),
        exp: `(${w * d} + ${w * h} + ${d * h}) × 2 = ${2 * three}이므로 ${2 * three}cm²예요.`,
    };
};
const cubeArea = (r) => {
    const a = r.int(2, 12);
    const pic = boxPic(a, a, a, { s: 110 / a, labels: cm(a, a, a) });
    return {
        q: `한 모서리가 ${a}cm인 정육면체의 겉넓이는 몇 cm²일까요?`, pic, a: 6 * a * a, unit: 'cm²',
        why: because(6 * a * a, [[a * a, '한 면의 넓이예요. 면이 모두 몇 개인가요?'], [3 * a * a, '보이는 세 면만 더했어요. 가려진 세 면도 있어요.'], [4 * a * a, '네 면만 더했어요. 정육면체의 면은 6개예요.'], [a ** 3, '세 번 곱하면 부피예요. 겉넓이는 면의 넓이를 더해요.'], [12 * a, '모서리의 길이를 더했어요. 면의 넓이를 구해요.']], '한 면의 넓이를 구하고 면의 수를 곱해요.'),
        steps: [
            { q: '한 면의 넓이는 몇 cm²일까요?', eq: `${a} × ${a} = □`, a: a * a, unit: 'cm²', pic, why: { _: '정사각형의 넓이는 한 변을 두 번 곱해요.' }, exp: `${a} × ${a} = ${a * a}이에요.` },
            { q: '정육면체의 면은 모두 몇 개일까요?', a: 6, unit: '개', pic, why: { 3: '보이는 면만 세었어요. 가려진 면도 세어요.', 4: '윗면과 아랫면도 세어요.', 12: '12는 모서리의 수예요.', 8: '8은 꼭짓점의 수예요.', _: '앞, 뒤, 왼쪽, 오른쪽, 위, 아래를 세어요.' }, exp: `6개이므로 ${a * a}에 6을 곱해요.` },
        ],
        exp: `${a} × ${a} × 6 = ${6 * a * a}이므로 ${6 * a * a}cm²예요.`,
    };
};
const lesson4 = {
    warm: [{ q: '직육면체의 면은 모두 몇 개일까요?', a: 6, unit: '개', pic: boxPic(4, 3, 2, { s: 32 }), why: { 3: '앞에서 보이는 면만 세었어요. 가려진 면도 세어요.', 4: '윗면과 아랫면도 세어요.', 12: '12는 모서리의 수예요.', 8: '8은 꼭짓점의 수예요.', _: '앞, 뒤, 왼쪽, 오른쪽, 위, 아래를 세어 보세요.' }, exp: '마주 보는 면이 2개씩 3쌍이라 6개예요.' }],
    explore: {
        say: '상자를 펼친 전개도예요. 서로 마주 보는 면은 모양과 크기가 똑같아요.', q: '가와 모양과 크기가 똑같은 면을 하나 찾아 칠하세요.', input: 'parts', places: 'exact', pic: paintNet(4, 3, 2, 'up'), a: [5],
        why: { _: '접었을 때 가와 마주 보는 면을 찾아요. 가로 4cm, 세로 3cm인 면이에요.' }, exp: '윗면과 아랫면은 마주 보는 면이라 똑같아요.',
    },
    show: [
        { say: '물건의 겉면의 넓이를 모두 더한 것을 겉넓이라고 해요. 직육면체는 여섯 면을 더해요.', pic: netPic(4, 3, 2) },
        { say: '윗면은 4 × 3, 앞면은 4 × 2, 옆면은 3 × 2로 구해요.', pic: netPic(4, 3, 2, { inside: { up: '12', front: '8', right: '6' } }), eq: '4 × 3 = 12\n4 × 2 = 8\n3 × 2 = 6' },
        { say: '마주 보는 면은 넓이가 같아요. 그래서 12, 8, 6이 2개씩 있어요.', pic: netPic(4, 3, 2, { inside: { up: '12', down: '12', front: '8', back: '8', left: '6', right: '6' } }) },
        { say: '세 면의 넓이를 더해 2배 하면 여섯 면을 하나씩 더하지 않아도 돼요.', pic: boxPic(4, 3, 2, { s: 32, labels: cm(4, 3, 2) }), eq: '(12 + 8 + 6) × 2 = 52' },
        { say: '정육면체는 여섯 면이 모두 같아요. 한 면의 넓이에 6을 곱해요.', pic: netPic(3, 3, 3, { inside: { up: '9', down: '9', front: '9', back: '9', left: '9', right: '9' } }), eq: '3 × 3 × 6 = 54' },
    ],
    make: [boxArea, cubeArea],
    types: ['g6-surface:2', 'g6-surface:3'],
    remember: '겉넓이는 여섯 면의 넓이의 합이에요. 다른 세 면을 더해 2배 해요.',
};

// --- 5. Which one is asked
// [asks the surface, story, aim]
const USES = [
    [true, '상자의 겉면 전체에 빈틈없이 색종이를 붙이려고 해요. 필요한 색종이의 넓이는 얼마일까요?', '겉을 덮는 넓이'],
    [true, '나무 상자의 여섯 면에 모두 물감을 칠하려고 해요. 칠할 부분의 넓이는 얼마일까요?', '겉을 덮는 넓이'],
    [true, '상자를 겹치는 곳 없이 포장지로 싸려고 해요. 필요한 포장지의 넓이는 얼마일까요?', '겉을 덮는 넓이'],
    [false, '이 모양의 틀에 찰흙을 가득 채우려고 해요. 필요한 찰흙의 양은 얼마일까요?', '공간을 차지하는 크기'],
    [false, '이 모양의 두부가 있어요. 두부가 공간에서 차지하는 크기는 얼마일까요?', '공간을 차지하는 크기'],
    [false, '1cm³짜리 쌓기나무로 이 모양을 만들었어요. 쌓기나무 전체의 부피는 얼마일까요?', '공간을 차지하는 크기'],
];
const whichOne = (r) => {
    const [isArea, story, aim] = r.pick(USES);
    const [w, d, h] = r.until(() => [r.int(3, 9), r.int(2, 6), r.int(2, 8)], (v) => new Set(v).size === 3 && v[1] !== 2 * v[0] && v[0] * v[1] * v[2] !== 2 * (v[0] * v[1] + v[1] * v[2] + v[0] * v[2]));
    const [volume, area] = [w * d * h, 2 * (w * d + d * h + w * h)];
    const pic = boxPic(w, d, h, { labels: cm(w, d, h) });
    const [V, A, badV, badA] = [`${volume}cm³`, `${area}cm²`, `${volume}cm²`, `${area}cm³`];
    const right = isArea ? A : V;
    return {
        q: story, pic, choices: r.shuffle([V, A, badV, badA]), a: right,
        why: isArea
            ? { [V]: '이것은 부피예요. 겉을 덮는 넓이를 구해야 해요.', [badA]: '수는 맞지만 단위가 달라요. 넓이의 단위는 cm²예요.', _: '가로, 세로, 높이를 곱한 부피의 값이에요. 여섯 면의 넓이를 더해요.' }
            : { [A]: '이것은 겉넓이예요. 공간을 차지하는 크기를 구해야 해요.', [badV]: '수는 맞지만 단위가 달라요. 부피의 단위는 cm³예요.', _: '여섯 면을 더한 겉넓이의 값이에요. 세 길이를 곱해요.' },
        steps: [
            { q: '무엇을 구해야 할까요?', choices: ['겉을 덮는 넓이', '공간을 차지하는 크기'], a: aim, why: { _: '겉만 덮는 일인지, 속까지 채우는 일인지 떠올려 보세요.' }, exp: isArea ? '겉을 덮으니 겉넓이를 구해요. 단위는 cm²예요.' : '공간을 차지하는 크기는 부피예요. 단위는 cm³예요.' },
            isArea
                ? { q: '여섯 면의 넓이의 합은 얼마일까요?', eq: `(${w * d} + ${w * h} + ${d * h}) × 2 = □`, a: area, unit: 'cm²', pic, why: { [area / 2]: '2를 곱하지 않았어요. 마주 보는 면도 있어요.', _: '괄호 안을 먼저 더하고 2를 곱해요.' }, exp: `${area}cm²예요.` }
                : { q: '가로, 세로, 높이를 곱하면 얼마일까요?', eq: `${w} × ${d} × ${h} = □`, a: volume, unit: 'cm³', pic, why: { [w * d]: '밑면의 넓이예요. 높이도 곱해요.', _: '앞에서부터 차례로 곱해요.' }, exp: `${volume}cm³예요.` },
        ],
        exp: isArea ? `겉을 덮는 넓이는 겉넓이예요. (${w * d} + ${w * h} + ${d * h}) × 2 = ${area}, ${area}cm²예요.` : `공간을 차지하는 크기는 부피예요. ${w} × ${d} × ${h} = ${volume}, ${volume}cm³예요.`,
    };
};
const growing = (r) => {
    const [a, k] = r.until(() => [r.int(1, 5), r.int(2, 4)], ([x, y]) => x * y <= 12);
    const isVolume = r.bool();
    const b = a * k;
    const [before, after] = isVolume ? [a ** 3, b ** 3] : [6 * a * a, 6 * b * b];
    const name = isVolume ? '부피' : '겉넓이';
    const unit = isVolume ? 'cm³' : 'cm²';
    const sums = isVolume ? [`${a} × ${a} × ${a} = □`, `${b} × ${b} × ${b} = □`] : [`${a} × ${a} × 6 = □`, `${b} × ${b} × 6 = □`];
    const times = after / before;
    const other = isVolume ? k * k : k ** 3;
    return {
        q: `한 모서리가 ${a}cm인 정육면체의 모든 모서리를 ${k}배로 늘였어요. ${name}는 처음의 몇 배가 될까요?`, pic: twoBoxes([[1, 1, 1, `${a}cm`], [k, k, k, `${b}cm`]], { s: 100 / k, unit: false }), a: times, unit: '배',
        why: because(times, [
            [k, `모서리만 ${k}배예요. ${name}는 ${isVolume ? '세 방향' : '두 방향'}이 모두 ${k}배씩 커져요.`],
            [other, isVolume ? '겉넓이가 커지는 배수예요. 부피는 높이도 함께 커져요.' : '부피가 커지는 배수예요. 넓이는 두 길이만 곱해요.'],
            [after, `늘인 정육면체의 ${name}예요. 처음의 몇 배인지 나누어 보세요.`],
            [k * 3, `${k}를 세 번 더했어요. 더하지 말고 곱해요.`],
        ], `처음과 나중의 ${name}를 각각 구해 나누어 보세요.`),
        steps: [
            { q: `처음 정육면체의 ${name}는 얼마일까요?`, eq: sums[0], a: before, unit, why: { _: '앞에서부터 차례로 곱해요.' }, exp: `${before}${unit}예요.` },
            { q: `늘인 정육면체의 한 모서리는 ${b}cm예요. ${name}는 얼마일까요?`, eq: sums[1], a: after, unit, why: { _: '앞에서부터 차례로 곱해요.' }, exp: `${after}${unit}예요.` },
            { q: '나중은 처음의 몇 배일까요?', eq: `${after} ÷ ${before} = □`, a: times, unit: '배', why: { [after - before]: '차를 구했어요. 몇 배인지는 나누어요.', _: `${before}에 몇을 곱하면 ${after}가 될까요?` }, exp: `${times}배예요.` },
        ],
        exp: `${isVolume ? `${k} × ${k} × ${k}` : `${k} × ${k}`} = ${times}이므로 ${times}배예요.`,
    };
};
const lesson5 = {
    warm: [cubeVolume],
    explore: {
        say: '선물 상자를 포장지로 싸려고 해요. 상자는 한 모서리가 2cm인 정육면체예요.', q: '겹치는 곳이 없다면 필요한 포장지의 넓이는 몇 cm²일까요?', pic: netPic(2, 2, 2), a: 24, unit: 'cm²',
        why: { 8: '8은 부피예요. 포장지는 겉을 덮으니 면의 넓이를 더해요.', 4: '한 면의 넓이예요. 면이 6개 있어요.', 12: '세 면만 더했어요. 가려진 세 면도 덮어야 해요.', 16: '네 면만 더했어요. 윗면과 아랫면도 덮어요.', _: '한 면의 넓이에 면의 수 6을 곱해 보세요.' }, exp: '2 × 2 × 6 = 24라서 24cm²예요.',
    },
    show: [
        { say: '겉을 덮거나 칠할 때는 겉넓이, 속까지 채우거나 차지하는 크기를 볼 때는 부피를 구해요.', pic: draw(320, 130, [...cuboid(24, 96, 70, 50, 50, { fill: 'a' }), text(70, 118, '겉을 덮기', { size: 14 }), ...cuboid(184, 96, 75, 50, 50, { unit: 25, hidden: false }), text(232, 118, '속을 채우기', { size: 14 })]) },
        { say: '넓이는 두 길이를 곱해서 cm², 부피는 세 길이를 곱해서 cm³를 써요.', eq: '겉넓이 → cm²\n부피 → cm³' },
        { say: '부피가 같아도 겉넓이는 다를 수 있어요. 가와 나는 둘 다 쌓기나무 8개예요.', pic: twoBoxes([[2, 2, 2, '가'], [8, 1, 1, '나']], { s: 24 }), eq: '가의 겉넓이 24cm²\n나의 겉넓이 34cm²' },
        { say: '모서리를 2배로 늘이면 가로, 세로, 높이가 모두 2배예요. 부피는 2배가 아니라 8배예요.', pic: twoBoxes([[1, 1, 1, '1cm'], [2, 2, 2, '2cm']], { s: 46 }), eq: '2 × 2 × 2 = 8' },
        { say: '이때 겉넓이는 4배예요. 면마다 가로와 세로가 2배씩 커지기 때문이에요.', pic: twoBoxes([[1, 1, 1, '1cm'], [2, 2, 2, '2cm']], { s: 46 }), eq: '6cm² → 24cm²\n24 ÷ 6 = 4' },
    ],
    make: [whichOne, growing],
    types: ['g6-surface:3'],
    remember: '겉을 덮으면 겉넓이(cm²), 공간을 차지하는 크기는 부피(cm³)예요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
