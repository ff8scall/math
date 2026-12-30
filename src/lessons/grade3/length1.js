import { barPic, circle, line, pic, range, rect, ruler, text, withParticle } from '../kit.js';
import { barOnRuler, whyOf, wrongChoices } from './pics1.js';
import { addTwo, say, takeTwo } from './compound1.js';

// --- 1. mm
const readMm = (r) => {
    const [c, o] = r.until(() => [r.int(2, 6), r.int(1, 9)], ([x, y]) => x !== y);
    const n = c * 10 + o;
    const fill = r.pick(['a', 'b', 'c']);
    return {
        q: '막대의 길이는 몇 mm일까요?', pic: barOnRuler(n, { fill }), a: n, unit: 'mm',
        why: whyOf(n, [
            [o, `${c}cm를 넘은 부분만 세었어요. ${c}cm도 mm로 바꿔 더해요.`], [c * 10, `${c}cm까지만 세었어요. 작은 눈금을 더 세어요.`], [c + o, `${c}cm는 ${c}mm가 아니에요. 1cm는 10mm예요.`],
            [n + 1, '작은 눈금을 한 칸 더 세었어요. 큰 눈금 다음 칸부터 1이에요.'], [n - 1, '작은 눈금을 한 칸 덜 세었어요. 점선이 닿은 곳까지 세어요.'], [n + 10, '큰 눈금을 다시 보세요. 막대 끝의 왼쪽에 있는 수를 읽어요.'], [o * 10 + c, 'cm와 mm가 바뀌었어요. 큰 눈금이 cm예요.'],
        ], '막대 끝의 왼쪽에 있는 큰 눈금을 먼저 읽고, 작은 눈금을 더 세어요.'),
        steps: [
            { q: '막대는 큰 눈금 몇을 지났을까요?', a: c, unit: 'cm', pic: barOnRuler(n, { fill }), why: { [c + 1]: '아직 그 눈금까지 가지 않았어요. 바로 왼쪽의 수를 보세요.', _: '점선 바로 왼쪽에 있는 수를 읽어요.' }, exp: `${c}cm를 지났어요. ${c}cm는 ${c * 10}mm예요.` },
            { q: '거기서 작은 눈금으로 몇 칸 더 갔을까요?', a: o, unit: '칸', pic: barOnRuler(n, { fill, isMarked: true }), why: { _: '큰 눈금 바로 다음 칸부터 1, 2, 3 하고 세어요. 가운데 긴 눈금은 5예요.' }, exp: `${o}칸은 ${o}mm예요.` },
            { q: '모두 더하면 몇 mm일까요?', eq: `${c * 10} + ${o} = □`, a: n, unit: 'mm', pic: barOnRuler(n, { fill }), why: { _: `${c * 10}mm에서 ${o}mm를 더 가요.` }, exp: `${c * 10} + ${o} = ${n}이에요.` },
        ],
        exp: `${c}cm ${o}mm이고, ${c}cm는 ${c * 10}mm라서 ${n}mm예요.`,
    };
};
const changeMm = (r) => {
    const [c, o] = r.until(() => [r.int(2, 9), r.int(1, 9)], ([x, y]) => x !== y);
    const n = c * 10 + o;
    const long = barOnRuler(c * 10, { cm: 10, unit: 30 });
    if (r.bool()) {
        return {
            q: '같은 길이를 mm로만 나타내세요.', eq: `${c}cm ${o}mm = □mm`, a: n, unit: 'mm',
            why: whyOf(n, [[c + o, `${c}cm는 ${c}mm가 아니에요. 1cm는 10mm예요.`], [c * 100 + o, '1cm는 100mm가 아니라 10mm예요.'], [c * 10, `남은 ${o}mm도 더해요.`]], `${c}cm가 몇 mm인지 먼저 알아봐요. 1cm는 10mm예요.`),
            steps: [
                { q: `${c}cm는 몇 mm일까요?`, eq: '1cm = 10mm', a: c * 10, unit: 'mm', pic: long, why: { [c]: '1cm가 1mm는 아니에요. 큰 눈금 한 칸에 작은 눈금이 10칸 있어요.', [c * 100]: '1cm는 100mm가 아니라 10mm예요.', _: `10mm씩 ${c}번이에요.` }, exp: `10mm가 ${c}번이니까 ${c * 10}mm예요.` },
                { q: `거기에 ${o}mm를 더하면 몇 mm일까요?`, eq: `${c * 10} + ${o} = □`, a: n, unit: 'mm', why: { _: '두 수를 더해요.' }, exp: `${c * 10} + ${o} = ${n}이에요.` },
            ],
            exp: `${c}cm = ${c * 10}mm이고, ${o}mm를 더하면 ${n}mm예요.`,
        };
    }
    return {
        q: '빈칸에 알맞은 수를 쓰세요.', eq: `${n}mm = ${c}cm □mm`, a: o, unit: 'mm',
        why: whyOf(o, [[n, `${c}cm만큼을 빼고 남은 mm를 써요.`], [c, `${c}은 cm를 나타내요. 남은 mm를 찾아요.`], [n - c, `${c}cm는 ${c}mm가 아니라 ${c * 10}mm예요.`]], `${c}cm는 ${c * 10}mm예요. ${n}mm에서 얼마가 남을까요?`),
        steps: [
            { q: `${c}cm는 몇 mm일까요?`, eq: '1cm = 10mm', a: c * 10, unit: 'mm', pic: long, why: { [c]: '1cm는 1mm가 아니라 10mm예요.', _: `10mm씩 ${c}번이에요.` }, exp: `${c}cm = ${c * 10}mm예요.` },
            { q: `${n}mm에서 ${c * 10}mm를 빼면 몇 mm가 남을까요?`, eq: `${n} - ${c * 10} = □`, a: o, unit: 'mm', why: { _: '일의 자리만 남아요.' }, exp: `${o}mm가 남아요.` },
        ],
        exp: `${n}mm는 ${c * 10}mm와 ${o}mm, 곧 ${c}cm ${o}mm예요.`,
    };
};
const zoomRuler = (from, to, long = 1, name = '이만큼이 1mm') => {
    const at = (v) => 20 + ((v - from) / (to - from)) * 280;
    return pic(320, 96, [rect(6, 26, 308, 60, 'white'), range(to - from + 1, from).map((v) => line(at(v), 26, at(v), v % 10 ? (v % 5 ? 40 : 46) : 54)), range(to / 10 - from / 10 + 1, from / 10).map((c) => text(at(c * 10), 68, c, { size: 16 })), rect(at(from), 10, at(from + long) - at(from), 12, 'c'), text(at(from + long) + 8, 14, name, { size: 14, anchor: 'start' })]);
};

const lesson1 = {
    warm: [{ q: '막대의 길이는 몇 cm일까요?', pic: pic(332, 80, [rect(12, 6, 220, 20, 'b'), line(232, 6, 232, 40, 'dash'), ruler(12, 40, 7, { unit: 44 })]), a: 5, unit: 'cm', why: { 6: '점선이 닿은 눈금의 수를 읽어요.', 4: '점선이 닿은 눈금의 수를 읽어요.', _: '0에서 시작해 점선이 닿은 곳의 수를 읽어요.' }, exp: '0에서 5까지니까 5cm예요.' }],
    explore: {
        say: '막대 끝이 큰 눈금에 딱 맞지 않을 때가 있어요. 막대를 늘여 보세요.', q: '5cm보다 작은 눈금으로 3칸 더 길게 만드세요.',
        slide: { min: 40, max: 60, step: 1, start: 42, pic: (v) => barOnRuler(v), label: () => '막대 끝을 밀어 보세요' }, a: 53, unit: 'mm',
        why: { 43: '4cm에서 3칸 더 갔어요. 5cm부터 세어 보세요.', 50: '딱 5cm예요. 작은 눈금으로 3칸 더 가요.', 47: '5cm보다 3칸 짧아요. 더 길게 만들어요.', _: '큰 눈금 5를 찾고, 거기서 작은 눈금 3칸을 더 가 보세요.' }, exp: '5cm보다 작은 눈금 3칸만큼 더 길어요.',
    },
    show: [
        { say: '1cm를 똑같이 10칸으로 나눈 작은 눈금 한 칸이 1mm예요. 1밀리미터라고 읽어요.', pic: zoomRuler(0, 20), eq: '1cm = 10mm' },
        { say: '이 막대는 5cm보다 3mm 더 길어요. 5cm 3mm라고 써요.', pic: barOnRuler(53, { isMarked: true }), eq: '5cm 3mm' },
        { say: '5cm는 10mm가 다섯 번이라 50mm예요.', pic: barOnRuler(50), eq: '5cm = 50mm' },
        { say: '그래서 5cm 3mm는 53mm와 같아요.', pic: barOnRuler(53), eq: '5cm 3mm = 50mm + 3mm = 53mm' },
    ],
    make: [readMm, changeMm],
    types: ['g3-ruler-mm:1', 'g3-ruler-mm:3'],
    remember: '1cm는 10mm예요. 큰 눈금으로 cm를, 작은 눈금으로 mm를 읽어요.',
};

// --- 2. km
const road = (km, places = [], { gone } = {}) => {
    const at = (m) => 26 + (m / (km * 1000)) * 284;
    return pic(340, 92, [
        ...(gone ? [rect(at(0), 40, at(gone) - at(0), 12, 'a', 'none')] : []), line(20, 52, 320, 52, 'bold'),
        range(km * 10 + 1).map((i) => line(at(i * 100), i % 10 ? 48 : 43, at(i * 100), i % 10 ? 56 : 61)),
        range(km + 1).map((i) => text(at(i * 1000), 76, i ? `${i}km` : '0', { size: 14 })),
        places.map(([m, name]) => [circle(at(m), 52, 5, 'mark'), text(at(m), 24, name, { size: 14 })]),
    ]);
};
const changeKm = (r) => {
    const [k, m] = [r.int(1, 8), r.pick([r.int(1, 9) * 100, r.int(1, 9) * 100, r.int(1, 9) * 10, r.int(11, 98) * 10])];
    const n = k * 1000 + m;
    if (r.bool()) {
        return {
            q: '같은 거리를 m로만 나타내세요.', eq: `${k}km ${m}m = □m`, a: n, unit: 'm',
            why: whyOf(n, [[k * 100 + m, '1km는 100m가 아니라 1000m예요.'], [k + m, `${k}km는 ${k}m가 아니에요. 1km는 1000m예요.`], [Number(`${k}${m}`), `그대로 이어 쓰지 않아요. ${k * 1000}과 ${m}을 더해요.`], [k * 1000, `남은 ${m}m도 더해요.`], [k * 10000 + m, '1km는 10000m가 아니라 1000m예요.']], `${k}km가 몇 m인지 먼저 알아봐요. 1km는 1000m예요.`),
            steps: [
                { q: `${k}km는 몇 m일까요?`, eq: '1km = 1000m', a: k * 1000, unit: 'm', why: { [k * 100]: '1km는 100m가 아니라 1000m예요.', _: `1000m가 ${k}번이에요.` }, exp: `1000m가 ${k}번이니까 ${k * 1000}m예요.` },
                { q: `거기에 ${m}m를 더하면 몇 m일까요?`, eq: `${k * 1000} + ${m} = □`, a: n, unit: 'm', why: { _: '백의 자리, 십의 자리를 맞추어 더해요.' }, exp: `${k * 1000} + ${m} = ${n}이에요.` },
            ],
            exp: `${k}km = ${k * 1000}m이고, ${m}m를 더하면 ${n}m예요.`,
        };
    }
    return {
        q: '빈칸에 알맞은 수를 쓰세요.', eq: `${n}m = ${k}km □m`, a: m, unit: 'm',
        why: whyOf(m, [[n, `${k}km만큼을 빼고 남은 m를 써요.`], [k, `${k}은 km를 나타내요. 남은 m를 찾아요.`], [m / 10, '자리를 다시 보세요. 천의 자리만 떼고 남은 수를 모두 읽어요.'], [m * 10, '자리를 다시 보세요. 천의 자리만 떼고 남은 수를 읽어요.'], [n - k * 100, '1km는 100m가 아니라 1000m예요.']], `${k}km는 ${k * 1000}m예요. ${n}m에서 얼마가 남을까요?`),
        steps: [
            { q: `${k}km는 몇 m일까요?`, eq: '1km = 1000m', a: k * 1000, unit: 'm', why: { [k * 100]: '1km는 100m가 아니라 1000m예요.', _: `1000m가 ${k}번이에요.` }, exp: `${k}km = ${k * 1000}m예요.` },
            { q: `${n}m에서 ${k * 1000}m를 빼면 몇 m가 남을까요?`, eq: `${n} - ${k * 1000} = □`, a: m, unit: 'm', why: { _: '천의 자리를 빼고 남은 수를 읽어요.' }, exp: `${m}m가 남아요.` },
        ],
        exp: `${n}m는 ${k * 1000}m와 ${m}m, 곧 ${k}km ${m}m예요.`,
    };
};
const UNITS = ['mm', 'cm', 'm', 'km'];
const LIKE = ['자의 작은 눈금으로 재요', '손에 든 자로 재요', '줄자를 길게 펴서 재요', '차를 타고 갈 만큼 멀어요'];
const ONE = ['1mm는 자의 작은 눈금 한 칸이에요.', '1cm는 손톱 너비쯤이에요.', '1m는 양팔을 벌린 길이쯤이에요.', '1km는 걸어서 15분쯤 가는 거리예요.'];
const REAL = [['동전의 두께', 2, 0], ['개미의 몸길이', 5, 0], ['공책의 두께', 4, 0], ['쌀 한 톨의 길이', 5, 0], ['새 연필의 길이', 17, 1], ['젓가락의 길이', 20, 1], ['지우개의 길이', 5, 1], ['교실의 긴 쪽 길이', 9, 2], ['시내버스의 길이', 11, 2], ['운동장 한 바퀴의 길이', 200, 2], ['서울에서 부산까지의 거리', 400, 3], ['마라톤에서 달리는 거리', 42, 3], ['서울에서 대전까지의 거리', 150, 3]];
const pickUnit = (r) => {
    const [thing, n, u] = r.pick(REAL);
    const far = u < 2 ? u + 2 : u - 2;
    return {
        q: `${withParticle(thing, '은')} 약 ${n}□예요. 빈칸에 알맞은 단위는 무엇일까요?`, choices: UNITS, a: UNITS[u],
        why: Object.fromEntries(UNITS.map((unit, i) => [unit, `${n}${unit}는 너무 ${i > u ? '길어요' : '짧아요'}. ${ONE[i]}`])),
        steps: [
            { q: `${withParticle(thing, '을')} 떠올려 보세요. 알맞은 말은 무엇일까요?`, ...wrongChoices(r, LIKE[u], r.shuffle([0, 1, 2, 3].filter((i) => Math.abs(i - u) > (u === 1 || u === 0 ? 1 : 0))).map((i) => [LIKE[i], '실제 크기를 머릿속에 그려 보세요. 너무 크거나 작지 않나요?'])), exp: `${LIKE[u]}. ${ONE[u]}` },
            { q: '둘 가운데 알맞은 길이는 무엇일까요?', choices: r.shuffle([`${n}${UNITS[u]}`, `${n}${UNITS[far]}`]), a: `${n}${UNITS[u]}`, why: { _: `${ONE[far]} 그것이 ${n}개 있으면 얼마나 될까요?` }, exp: `${n}${UNITS[u]}가 알맞아요.` },
        ],
        exp: `${ONE[u]} 그래서 ${n}${UNITS[u]}가 알맞아요.`,
    };
};

const lesson2 = {
    warm: [changeMm],
    explore: {
        say: '집에서 도서관까지 걸어가요. 한 번 누르면 200m를 가요.', q: '도서관까지 모두 몇 m를 걸었나요?',
        tap: { label: '200m 걷기', n: 5, pic: (k) => { const at = (m) => 34 + (m / 1000) * 266; return pic(340, 92, [rect(at(0), 40, at(k * 200) - at(0), 12, 'a', 'none'), line(24, 52, 312, 52, 'bold'), range(6).map((i) => [line(at(i * 200), 45, at(i * 200), 59), text(at(i * 200), 74, i * 200, { size: 13 })]), text(at(0), 24, '집'), text(at(1000), 24, '도서관'), circle(at(k * 200), 52, 6, 'mark')]); } }, a: 1000, unit: 'm',
        why: { 5: '5는 누른 횟수예요. 한 번에 200m씩 갔어요.', 200: '한 번 간 거리예요. 다섯 번을 모두 더해요.', 800: '한 번을 빠뜨렸어요. 점이 있는 곳의 수를 읽어 보세요.', _: '점이 있는 곳의 수를 읽어 보세요.' }, exp: '200m씩 다섯 번 가서 1000m를 걸었어요.',
    },
    show: [
        { say: '1000m를 1km라고 써요. 1킬로미터라고 읽어요.', pic: road(1, [], { gone: 1000 }), eq: '1000m = 1km' },
        { say: '학교는 집에서 2km보다 300m 더 멀어요. 2km 300m라고 써요.', pic: road(3, [[0, '집'], [2300, '학교']], { gone: 2300 }), eq: '2km 300m' },
        { say: '2km는 2000m예요. 거기에 300m를 더해요.', pic: road(3, [[0, '집'], [2300, '학교']], { gone: 2300 }), eq: '2km 300m = 2000m + 300m = 2300m' },
        { say: '2km 50m는 250m가 아니에요. 2000에 50을 더해 2050m예요.', pic: road(3, [[0, '집'], [2050, '우체국']], { gone: 2050 }), eq: '2km 50m = 2050m' },
        { say: '짧은 것은 mm나 cm로, 아주 먼 거리는 km로 나타내면 편해요.', eq: 'mm → cm → m → km' },
    ],
    make: [changeKm, pickUnit],
    types: ['g3-length-order:3'],
    remember: '1km는 1000m예요. km를 m로 바꾼 다음 남은 m를 더해요.',
};

// --- 3. 길이의 합과 차, 어림
const lengths = (r, isPlus) => {
    const isShort = r.bool();
    const [base, units, step] = isShort ? [10, ['cm', 'mm'], 1] : [1000, ['km', 'm'], 100];
    const low = () => r.int(1, 9) * step;
    const [x, y] = r.until(() => [[r.int(2, 8), low()], [r.int(1, 5), low()]], ([a, b]) => (isPlus ? a[1] + b[1] > base && a[0] + b[0] < 12 && a[0] <= 3 * b[0] : a[1] < b[1] && a[0] - b[0] >= 2 && a[0] <= 4 * b[0]));
    return { x, y, base, units };
};
const amount = ([a, b], base) => a + b / base;
const WHERE = { mm: ['빨간 끈', '파란 끈'], m: ['집에서 공원', '공원에서 학교'] };
const addLength = (r) => {
    const { x, y, base, units } = lengths(r, true);
    const isShort = base === 10;
    return addTwo(r, {
        x, y, base, units, eq: `${say(x, units)} + ${say(y, units)}`,
        q: isShort ? '두 끈을 겹치지 않게 이으면 모두 얼마나 길까요?' : `${WHERE.m[0]}까지, ${WHERE.m[1]}까지의 거리예요. 모두 얼마나 걸을까요?`,
        pic: barPic([[amount(x, base), say(x, units)], [amount(y, base), say(y, units), 'a']], { whole: '?' }),
    });
};
const takeLength = (r) => {
    const { x, y, base, units } = lengths(r, false);
    const isShort = base === 10;
    return takeTwo(r, {
        x, y, base, units, eq: `${say(x, units)} - ${say(y, units)}`,
        q: isShort ? '끈에서 앞부분을 잘라 냈어요. 남은 끈은 얼마나 길까요?' : '전체 거리에서 앞부분을 걸었어요. 남은 거리는 얼마일까요?',
        pic: barPic([[amount(y, base), say(y, units), 'a'], [amount(x, base) - amount(y, base), '?']], { whole: `   ${say(x, units)}   ` }),
    });
};
// A bar of a known length over a longer one. marks: where the known bar ends each time it is laid down
const guessPic = (name, k, real, marks) => {
    const w = 300 / k;
    return pic(330, 96, [rect(12, 6, w, 24, 'a'), text(12 + w + 8, 18, name, { anchor: 'start' }), rect(12, 52, real, 24, 'b'), marks ? range(k - 1, 1).map((i) => line(12 + i * w, 46, 12 + i * w, 82, 'help')) : []]);
};
const guess = (r) => {
    const [one, k] = r.until(() => [r.int(2, 5), r.int(3, 6)], ([a, b]) => a * b <= 24);
    const unit = r.pick(['cm', 'm']);
    const real = 300 + r.pick([-7, -4, 3, 6]);
    const draw = (marks) => guessPic(`${one}${unit}`, k, real, marks);
    const right = `약 ${one * k}${unit}`;
    return {
        q: `노란 막대는 ${one}${unit}예요. 초록 막대는 약 몇 ${unit}일까요?`, pic: draw(false),
        ...wrongChoices(r, right, r.shuffle([[`약 ${one * (k - 2)}${unit}`, `노란 막대를 ${k - 2}번 놓은 길이예요. 초록 막대는 그보다 더 길어요.`], [`약 ${one * (k + 2)}${unit}`, `노란 막대를 ${k + 2}번 놓은 길이예요. 초록 막대는 그보다 짧아요.`], [`약 ${one * (k + 4)}${unit}`, '너무 길어요. 노란 막대가 몇 번쯤 들어가는지 세어 보세요.']])),
        steps: [
            { q: '초록 막대에는 노란 막대가 몇 번쯤 들어갈까요?', a: k, unit: '번', pic: draw(true), why: { [k - 1]: '점선의 수가 아니라, 나누어진 칸의 수를 세어요.', _: '점선으로 나누어진 칸을 하나씩 세어 보세요.' }, exp: `${k}번쯤 들어가요.` },
            { q: `${one}${unit}가 ${k}번이면 몇 ${unit}일까요?`, eq: `${one} × ${k} = □`, a: one * k, unit, why: { _: `${one}단을 떠올려 보세요.` }, exp: `${one} × ${k} = ${one * k}이에요. 그래서 약 ${one * k}${unit}예요.` },
        ],
        exp: `노란 막대가 ${k}번쯤 들어가니까 약 ${one * k}${unit}예요.`,
    };
};

const lesson3 = {
    warm: [changeKm],
    explore: {
        say: '3cm 8mm인 끈과 2cm 5mm인 끈을 이었어요.', q: 'mm끼리 더하면 몇 mm인가요?', pic: barPic([[3.8, '3cm 8mm'], [2.5, '2cm 5mm', 'a']], { whole: '?' }), a: 13, unit: 'mm',
        why: { 5: 'cm끼리 더했어요. 이번에는 mm 앞의 수를 더해요.', 3: '빼지 말고 더해요.', _: '8mm와 5mm를 더해 보세요.' }, exp: '13mm예요. 10mm가 넘으니 1cm로 바꿀 수 있어요.',
    },
    show: [
        { say: '같은 단위끼리 더해요. mm끼리 더하면 13mm예요.', pic: barPic([[3.8, '3cm 8mm'], [2.5, '2cm 5mm', 'a']], { whole: '?' }), eq: '8mm + 5mm = 13mm' },
        { say: '10mm는 1cm니까 13mm는 1cm 3mm예요.', pic: zoomRuler(0, 20, 13, '13mm'), eq: '13mm = 1cm 3mm' },
        { say: 'cm는 올라온 1까지 더해서 6cm예요. 모두 6cm 3mm예요.', pic: barPic([[3.8, '3cm 8mm'], [2.5, '2cm 5mm', 'a']], { whole: '6cm 3mm' }), eq: '1 + 3 + 2 = 6' },
        { say: '뺄 때도 같은 단위끼리 빼요. 2에서 6을 뺄 수 없으면 1cm를 10mm로 바꿔요.', pic: barPic([[1.6, '1cm 6mm', 'a'], [3.6, '?']], { whole: '  5cm 2mm  ' }), eq: '12mm - 6mm = 6mm' },
        { say: 'cm에서는 바꾼 1도 빼서 3cm예요. 남은 길이는 3cm 6mm예요.', pic: barPic([[1.6, '1cm 6mm', 'a'], [3.6, '3cm 6mm']], { whole: '  5cm 2mm  ' }), eq: '5 - 1 - 1 = 3' },
        { say: 'km와 m도 같아요. 다만 1000m가 되어야 1km로 바꿔요.', eq: '700m + 600m = 1300m = 1km 300m' },
        { say: '자가 없으면 아는 길이로 어림해요. 3cm가 4번쯤 들어가면 약 12cm예요.', pic: guessPic('3cm', 4, 304, true), eq: '3 × 4 = 12 → 약 12cm' },
    ],
    make: [addLength, takeLength, guess],
    types: ['g3-map-roads:2'],
    remember: '같은 단위끼리 더하고 빼요. 10mm는 1cm, 1000m는 1km로 바꿔요.',
};

export default [lesson1, lesson2, lesson3];
