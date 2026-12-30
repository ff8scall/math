import { arrow, circle, line, numberLine, pic, range, rect, table, text, things, withParticle } from '../kit.js';
import { whys } from './pics2.js';

const MEANS = { 이상: (n) => `${n}과 같거나 큰 수`, 이하: (n) => `${n}과 같거나 작은 수`, 초과: (n) => `${n}보다 큰 수`, 미만: (n) => `${n}보다 작은 수` };
const isBig = (word) => word === '이상' || word === '초과';
const hasEdge = (word) => word === '이상' || word === '이하';
const isIn = (v, n, word) => ({ 이상: v >= n, 이하: v <= n, 초과: v > n, 미만: v < n })[word];

// from [n, word] to [n, word] over a number line
const rangeItems = (axis, y, low, high) => {
    const [a, b] = [low ? axis.at(low[0]) : 14, high ? axis.at(high[0]) : 326];
    return [
        line(a, y - 24, b, y - 24, 'bold'),
        ...(low ? [line(a, y - 24, a, y), circle(a, y - 24, 6, hasEdge(low[1]) ? 'dark' : 'white')] : [line(a, y - 24, a + 9, y - 30, 'bold'), line(a, y - 24, a + 9, y - 18, 'bold')]),
        ...(high ? [line(b, y - 24, b, y), circle(b, y - 24, 6, hasEdge(high[1]) ? 'dark' : 'white')] : [line(b, y - 24, b - 9, y - 30, 'bold'), line(b, y - 24, b - 9, y - 18, 'bold')]),
    ];
};
const rangePic = (from, to, low, high) => {
    const axis = numberLine(32, 44, 276, from, to, range(to - from + 1, from).map((v) => [v, v]), 13);
    return pic(340, 78, [...axis.items, ...rangeItems(axis, 44, low, high)]);
};
const wordRange = (n, word) => (isBig(word) ? [[n, word], undefined] : [undefined, [n, word]]);

// --- Choosing the numbers that belong
const STORIES = {
    이상: (n) => [`키가 ${n}cm 이상이면 놀이 기구를 탈 수 있어요. 탈 수 있는 키를 모두 고르세요.`, 'cm'],
    이하: (n) => [`무게가 ${n}kg 이하인 가방만 실을 수 있어요. 실을 수 있는 가방의 무게를 모두 고르세요.`, 'kg'],
    초과: (n) => [`놀이터에 ${n}명 초과로 들어가면 복잡해요. 복잡해지는 사람 수를 모두 고르세요.`, '명'],
    미만: (n) => [`나이가 ${n}살 미만이면 표가 공짜예요. 공짜로 들어가는 나이를 모두 고르세요.`, '살'],
};
const pickIn = (words) => (r) => {
    const word = r.pick(words);
    const n = { 이상: r.int(115, 145), 이하: r.int(10, 25), 초과: r.int(20, 60), 미만: r.int(5, 9) }[word];
    const list = r.shuffle([n - r.int(2, 3), n - 1, n, n + 1, n + r.int(2, 4)]);
    const isStory = r.bool();
    const [q, unit] = isStory ? STORIES[word](n) : [`${n} ${word}인 수를 모두 고르세요.`, ''];
    const right = list.filter((v) => isIn(v, n, word));
    const name = withParticle(word, '은');
    return {
        q, input: 'pick', choices: list.map((v) => `${v}${unit}`), a: right.map((v) => `${v}${unit}`),
        why: (key) => {
            const got = key.split(',').map((s) => parseInt(s, 10));
            if (got.some((v) => v !== n && !isIn(v, n, word))) return `${name} ${n}보다 ${isBig(word) ? '큰' : '작은'} 쪽이에요. 반대쪽 수가 섞였는지 보세요.`;
            if (hasEdge(word) && !got.includes(n)) return `경계에 있는 ${n}을 다시 보세요. ${name} 같은 수도 넣을까요, 뺄까요?`;
            if (!hasEdge(word) && got.includes(n)) return `경계에 있는 ${n}을 다시 보세요. ${name} 같은 수도 넣을까요, 뺄까요?`;
            return `맞는 수가 더 있어요. 남은 수를 ${n}과 하나씩 견주어 보세요.`;
        },
        steps: [
            { q: `‘${n} ${word}’의 뜻은 무엇일까요?`, choices: r.shuffle(['이상', '이하', '초과', '미만'].map((w) => MEANS[w](n))), a: MEANS[word](n), why: { _: '큰 쪽인지 작은 쪽인지, 같은 수도 넣는지 두 가지를 보세요.' }, exp: `${n} ${withParticle(word, '은')} ${MEANS[word](n)}예요.` },
            { q: `${n}은 ‘${n} ${word}’에 들어갈까요?`, choices: ['들어가요', '들어가지 않아요'], a: hasEdge(word) ? '들어가요' : '들어가지 않아요', pic: rangePic(n - 3, n + 4, ...wordRange(n, word)), why: { _: '점이 까맣게 차 있으면 들어가고, 비어 있으면 들어가지 않아요.' }, exp: hasEdge(word) ? '까만 점이니까 그 수도 들어가요.' : '빈 점이니까 그 수는 들어가지 않아요.' },
            { q: `${[...list].sort((a, b) => a - b).join(', ')} 가운데 ‘${n} ${word}’에 드는 수는 몇 개일까요?`, a: right.length, unit: '개', pic: rangePic(n - 3, n + 4, ...wordRange(n, word)), why: { _: '굵은 선이 지나는 쪽의 수를 세어요. 끝의 점도 살펴보세요.' }, exp: `${[...right].sort((a, b) => a - b).join(', ')}이에요.` },
        ],
        exp: `${n} ${withParticle(word, '은')} ${MEANS[word](n)}예요. ${n}은 ${hasEdge(word) ? '들어가요' : '들어가지 않아요'}.`,
    };
};

// --- How many whole numbers lie between
const countIn = (pairs) => (r) => {
    const [from, to] = r.pick(pairs);
    const low = r.int(3, 60);
    const high = low + r.int(4, 7);
    const [first, last] = [from === '이상' ? low : low + 1, to === '이하' ? high : high - 1];
    const count = last - first + 1;
    return {
        q: `${low} ${from} ${high} ${to}인 자연수는 모두 몇 개일까요?`, a: count, unit: '개',
        why: whys(count, [
            [count + 1, from === '이상' && to === '이하' ? '하나 더 세었어요. 끝의 두 수 바깥은 세지 않아요.' : '들어가지 않는 끝의 수를 세었나요? 초과와 미만은 그 수를 빼요.'],
            [count - 1, from === '초과' && to === '미만' ? '하나를 빠뜨렸어요. 두 수 사이의 수를 모두 써 보세요.' : '빠뜨린 끝의 수가 있어요. 이상과 이하는 그 수도 넣어요.'],
            [count - 2, '끝의 두 수를 다시 보세요. 들어가는 수를 뺐어요.'],
            [count + 2, '끝의 두 수를 다시 보세요. 초과와 미만은 그 수를 빼요.'],
            [low + high, '더하는 문제가 아니에요. 두 수 사이에 있는 수를 세어요.'],
        ], '들어가는 수를 작은 수부터 차례로 써 보세요.'),
        steps: [
            { q: `${low} ${from}인 자연수 가운데 가장 작은 수는 무엇일까요?`, a: first, why: { _: from === '이상' ? `이상은 ${low}과 같은 수도 넣어요.` : `초과는 ${low}을 빼요. 그 바로 다음 수예요.` }, exp: `${first}부터 시작해요.` },
            { q: `${high} ${to}인 자연수 가운데 가장 큰 수는 무엇일까요?`, a: last, why: { _: to === '이하' ? `이하는 ${high}과 같은 수도 넣어요.` : `미만은 ${high}을 빼요. 그 바로 앞의 수예요.` }, exp: `${last}에서 끝나요.` },
            { q: `${first}은 빼고 ${first + 1}부터 ${last}까지 세면 몇 개일까요?`, a: count - 1, unit: '개', pic: rangePic(low - 1, high + 1, [low, from], [high, to]), why: { [count]: `${first}은 아직 세지 않아요.`, _: `${first + 1}부터 손가락으로 하나씩 세어 보세요.` }, exp: `${count - 1}개예요. 여기에 ${first}도 넣으면 하나 더 많아져요.` },
        ],
        exp: `${range(count, first).join(', ')}이니까 ${count}개예요.`,
    };
};

// --- 1. 이상과 이하
const heightPic = (v) => {
    const y = (cm) => 145 - (cm - 100) * 5;
    return pic(320, 155, [
        line(20, 145, 300, 145, 'bold'), rect(70, y(120), 10, 100, 'soft'), line(70, y(120), 250, y(120), 'help'), text(40, y(120), '120cm', { size: 14 }),
        circle(180, y(v) + 14, 14, 'a'), rect(166, y(v) + 28, 28, 145 - y(v) - 28, 'a'), text(270, y(v) + 14 + (v === 120 ? 10 : 0), `${v}cm`, { size: 15, bold: true }),
    ]);
};
const pickFrom = pickIn(['이상', '이하']);
const countClosed = countIn([['이상', '이하']]);
const lesson1 = {
    warm: [{ q: '7보다 큰 수를 모두 고르세요.', input: 'pick', choices: ['5', '7', '8', '10'], a: ['8', '10'], why: (key) => (key.split(',').includes('7') ? '7은 7과 같아요. 7보다 커야 해요.' : key.split(',').includes('5') ? '5는 7보다 작아요.' : '하나 더 있어요. 7과 견주어 보세요.'), exp: '8과 10은 7보다 커요. 7은 7과 같아서 아니에요.' }],
    explore: {
        say: '키가 120cm이거나 120cm보다 크면 놀이 기구를 탈 수 있어요.', q: '탈 수 있는 사람 가운데 키가 가장 작은 사람은 몇 cm일까요? 밀어서 맞춰 보세요.',
        slide: { min: 112, max: 126, start: 114, pic: heightPic, label: (v) => `키 ${v}cm` }, a: 120,
        why: { 121: '더 작은 사람도 탈 수 있어요. 120cm인 사람은 어떨까요?', 119: '119cm는 120cm보다 작아서 탈 수 없어요.', _: '빨간 점선에 머리가 꼭 닿는 키를 찾아보세요.' },
        exp: '120cm와 같은 키도 탈 수 있어요.',
    },
    show: [
        { say: '120과 같거나 큰 수를 120 이상인 수라고 해요.', pic: rangePic(116, 124, [120, '이상']), eq: '120 이상 → 120, 121, 122, …' },
        { say: '점을 까맣게 칠하면 그 수도 들어간다는 뜻이에요. 그래서 120도 들어가요.', pic: rangePic(116, 124, [120, '이상']) },
        { say: '8과 같거나 작은 수는 8 이하인 수라고 해요. 8도 들어가요.', pic: rangePic(2, 11, undefined, [8, '이하']), eq: '8 이하 → 8, 7, 6, …' },
        { say: '두 말을 함께 쓰면 두 수 사이를 나타내요. 끝의 5와 8도 모두 들어가요.', pic: rangePic(3, 10, [5, '이상'], [8, '이하']), eq: '5 이상 8 이하 → 5, 6, 7, 8' },
        { say: '자연수가 아닌 수도 있어요. 5.5나 7.9도 5 이상 8 이하인 수예요.', pic: rangePic(3, 10, [5, '이상'], [8, '이하']) },
    ],
    make: [pickFrom, countClosed],
    remember: '이상은 같거나 큰 수, 이하는 같거나 작은 수예요. 그 수도 들어가요.',
};

// --- 2. 초과와 미만
const liftPic = (n) => pic(320, 150, [
    rect(40, 6, 180, 138, n > 10 ? 'c' : 'white', 'bold'), things(50, 12, n, { perRow: 5, gap: 32, icon: '🧍', size: 24 }),
    rect(232, 12, 78, 30, 'soft'), text(271, 27, '10명까지', { size: 14 }), text(271, 80, n > 10 ? '삐!' : '조용', { size: n > 10 ? 26 : 16, bold: n > 10 }),
]);
const pickOver = pickIn(['초과', '미만']);
const countOpen = countIn([['초과', '미만'], ['이상', '미만'], ['초과', '이하']]);
const lesson2 = {
    warm: [pickFrom],
    explore: {
        say: '승강기에 10명까지 탈 수 있어요. 10명보다 많으면 삐 소리가 나요.', q: '삐 소리가 나는 가장 적은 사람 수는 몇 명일까요? 밀어서 찾아보세요.',
        slide: { min: 6, max: 14, start: 7, pic: liftPic, label: (v) => `${v}명이 탔어요` }, a: 11,
        why: { 10: '10명은 꼭 맞게 탄 거예요. 10명보다 많아야 소리가 나요.', 12: '소리는 나지만 더 적은 사람으로도 나요. 하나 줄여 보세요.', _: '소리가 나기 시작하는 때를 찾아 한 명씩 바꿔 보세요.' },
        exp: '10은 들어가지 않고, 10보다 큰 11부터 소리가 나요.',
    },
    show: [
        { say: '10보다 큰 수를 10 초과인 수라고 해요. 10은 들어가지 않아요.', pic: rangePic(6, 14, [10, '초과']), eq: '10 초과 → 11, 12, 13, …' },
        { say: '점 안이 비어 있으면 그 수는 빼라는 뜻이에요.', pic: rangePic(6, 14, [10, '초과']) },
        { say: '10보다 작은 수는 10 미만인 수예요. 이때도 10은 들어가지 않아요.', pic: rangePic(6, 14, undefined, [10, '미만']), eq: '10 미만 → 9, 8, 7, …' },
        { say: '네 낱말을 견주어 봐요. 이상과 이하만 그 수를 넣어요.', pic: pic(330, 92, table(5, 5, [80, 120, 120], 27, [['', '큰 쪽', '작은 쪽'], ['그 수도 넣기', '이상 ●', '이하 ●'], ['그 수는 빼기', '초과 ○', '미만 ○']], true).map((item) => (item.t === 'text' ? { ...item, size: 13 } : item))) },
        { say: '섞어 쓸 때는 양 끝을 하나씩 살펴요. 5는 빼고 8은 넣어요.', pic: rangePic(3, 10, [5, '초과'], [8, '이하']), eq: '5 초과 8 이하 → 6, 7, 8' },
    ],
    make: [pickOver, countOpen],
    types: ['g5-range-line:2', 'g5-range-pick:2'],
    remember: '초과는 더 큰 수, 미만은 더 작은 수예요. 그 수는 들어가지 않아요.',
};

// --- 3. 올림과 버림
const PLACE = { 10: '십', 100: '백' };
const roundTo = (value, unit, way) => ({ 올림: Math.ceil(value / unit), 버림: Math.floor(value / unit), 반올림: Math.floor(value / unit + 0.5) })[way] * unit;
const jumpPic = (value, unit, to, { hasMiddle = false } = {}) => {
    const low = Math.floor(value / unit) * unit;
    const axis = numberLine(34, 56, 270, low, low + unit, [[low, low], ...range(9, 1).map((i) => [low + (unit / 10) * i, hasMiddle && i === 5 ? low + unit / 2 : undefined]), [low + unit, low + unit]], 14);
    const x = axis.at(value);
    return pic(340, 88, [
        ...axis.items, circle(x, 56, 6, 'mark'), text(x, 14, value, { size: 16, bold: true }),
        ...(to === undefined || Math.abs(axis.at(to) - x) < 12 ? [line(x, 26, x, 48, 'thin')] : [line(x, 24, x, 48, 'thin'), ...arrow(x, 36, axis.at(to), 36)]),
    ]);
};
const upDown = (r) => {
    const unit = r.pick([10, 100]);
    const way = r.pick(['올림', '버림']);
    const value = r.until(() => r.int(111, 989), (v) => v % 10 !== 0 && v % 100 > 4);
    const low = Math.floor(value / unit) * unit;
    const a = roundTo(value, unit, way);
    const other = roundTo(value, unit, way === '올림' ? '버림' : '올림');
    const wrongUnit = unit === 10 ? 100 : 10;
    return {
        q: `${value}을 ${way}하여 ${PLACE[unit]}의 자리까지 나타내세요.`, a, pic: undefined,
        why: whys(a, [
            [other, way === '올림' ? `${other}은 ${value}보다 작아요. 올림은 더 큰 쪽으로 가요.` : `${other}은 ${value}보다 커요. 버림은 더 작은 쪽으로 가요.`],
            [roundTo(value, wrongUnit, way), `${PLACE[wrongUnit]}의 자리까지 나타냈어요. ${PLACE[unit]}의 자리 아래가 모두 0이 되어야 해요.`],
            [value, `그대로 썼어요. ${PLACE[unit]}의 자리 아래를 0으로 만들어야 해요.`],
            [a / unit, `뒤의 0을 빠뜨렸어요. 자리를 채우는 0도 써야 해요.`],
        ], `${unit}씩 뛰어 세면서 ${value}의 바로 앞과 바로 뒤에 오는 수를 찾아보세요.`),
        steps: [
            { q: `${unit}씩 뛰어 세면 ${value}은 ${low}과 어느 수 사이에 있을까요?`, a: low + unit, why: { [low]: `${low}은 앞의 수예요. 바로 뒤에 오는 수를 찾아요.`, _: `${low}에서 ${unit}을 더 뛰어 보세요.` }, exp: `${low}과 ${low + unit} 사이에 있어요.` },
            { q: `${way}은 두 수 가운데 어느 쪽으로 갈까요?`, choices: ['더 작은 쪽', '더 큰 쪽'], a: way === '올림' ? '더 큰 쪽' : '더 작은 쪽', pic: jumpPic(value, unit), why: { _: way === '올림' ? '위로 올린다는 뜻이에요.' : '남는 것을 버린다는 뜻이에요.' }, exp: way === '올림' ? '올림은 언제나 더 큰 쪽이에요.' : '버림은 언제나 더 작은 쪽이에요.' },
        ],
        exp: way === '올림' ? `${PLACE[unit]}의 자리 아래에 남은 수가 있으니 올려서 ${a}이에요.` : `${PLACE[unit]}의 자리 아래를 모두 버려서 ${a}이에요.`,
    };
};
const packs = (r) => {
    const isBuy = r.bool();
    const u = r.pick([10, 10, 100]);
    const v = r.until(() => (u === 10 ? r.int(21, 98) : r.int(120, 580)), (n) => n % 10 !== 0);
    const k = Math.floor(v / u);
    const [low, high] = [k * u, k * u + u];
    if (isBuy) {
        const [thing, one, pack] = r.pick([['공책', '권', '묶음'], ['연필', '자루', '묶음'], ['사탕', '개', '봉지']]);
        return {
            q: `학생 ${v}명에게 ${withParticle(thing, '을')} 하나씩 주려고 해요. ${withParticle(thing, '은')} ${u}${one}씩 ${withParticle(pack, '으로')}만 팔아요. 적어도 몇 ${withParticle(one, '을')} 사야 할까요?`, a: high, unit: one,
            why: whys(high, [[low, `${low}${one}만 사면 ${v - low}명이 못 받아요. 모자라면 안 돼요.`], [v, `낱개로는 팔지 않아요. ${u}${one}씩 묶어서 사야 해요.`], [k + 1, `그것은 ${pack}의 수예요. 모두 몇 ${one}인지 구해요.`], [k, `모두 몇 ${one}인지 구해요. 그리고 모자라지 않는지 보세요.`]], `${v}명이 모두 받으려면 얼마나 필요한지 ${u}씩 뛰어 세어 보세요.`),
            steps: [
                { q: `${k}${withParticle(pack, '을')} 사면 모두 몇 ${one}일까요?`, a: low, unit: one, why: { _: `${u}${one}씩 ${k}${withParticle(pack, '이에요')}.` }, exp: `${u} × ${k} = ${low}이에요.` },
                { q: `${low}${withParticle(one, '으로')} ${v}명에게 모두 줄 수 있을까요?`, choices: ['줄 수 있어요', '모자라요'], a: '모자라요', why: { _: `${low}과 ${v} 가운데 어느 쪽이 클까요?` }, exp: `${v - low}명이 못 받아요.` },
                { q: `한 ${withParticle(pack, '을')} 더 사면 모두 몇 ${one}일까요?`, eq: `${low} + ${u} = □`, a: high, unit: one, why: { _: `${low}에 ${u}을 더해요.` }, exp: `${high}${one}이면 모자라지 않아요.` },
            ],
            exp: `모자라면 안 되니까 올림해서 ${high}${withParticle(one, '을')} 사야 해요.`,
        };
    }
    const [q, one, box] = r.pick([[`귤 ${v}개를 한 상자에 ${u}개씩 담아 팔아요. 팔 수 있는 귤은 모두 몇 개일까요?`, '개', '상자'], [`색종이 ${v}장을 ${u}장씩 묶어요. 묶음으로 묶은 색종이는 모두 몇 장일까요?`, '장', '묶음']]);
    return {
        q, a: low, unit: one,
        why: whys(low, [[high, `${high}${withParticle(one, '이')} 되려면 ${high - v}${withParticle(one, '이')} 더 있어야 해요.`], [v, `${u}${withParticle(one, '이')} 안 되는 것은 ${box}에 넣을 수 없어요.`], [k, `그것은 ${box}의 수예요. 모두 몇 ${one}인지 구해요.`], [v - low, `그것은 남는 수예요. ${box}에 들어간 수를 구해요.`]], `${u}${one}씩 몇 번 담을 수 있는지 뛰어 세어 보세요.`),
        steps: [
            { q: `${u}${one}씩 ${k}${withParticle(box, '이')} 되면 모두 몇 ${one}일까요?`, a: low, unit: one, why: { _: `${u} × ${k}을 계산해요.` }, exp: `${u} × ${k} = ${low}이에요.` },
            { q: `${low}${withParticle(one, '을')} 빼면 몇 ${withParticle(one, '이')} 남을까요?`, a: v - low, unit: one, why: { _: `${v}에서 ${low}을 빼요.` }, exp: `${v} - ${low} = ${v - low}이에요.` },
            { q: `남은 ${v - low}${withParticle(one, '으로')} 한 ${withParticle(box, '을')} 더 채울 수 있을까요?`, choices: ['채울 수 있어요', '채울 수 없어요'], a: '채울 수 없어요', why: { _: `한 ${box}에는 ${u}${withParticle(one, '이')} 필요해요.` }, exp: '그래서 남은 것은 버리고 생각해요.' },
        ],
        exp: `꽉 찬 것만 세니까 버림해서 ${low}${withParticle(one, '이에요')}.`,
    };
};
const tens = (n, made = 0) => pic(320, 100, [
    ...range(3).filter((i) => i < made).map((i) => rect(16, 6 + i * 30, 288, 28, 'soft')),
    things(20, 6, n, { perRow: 10, gap: 28, icon: '🍊', size: 20 }).map((item) => ({ ...item, y: item.y + Math.round((item.y - 20) / 28) * 2 })),
]);
const lesson3 = {
    warm: [countOpen, { q: '347에서 백의 자리 아래에 있는 수는 얼마일까요?', eq: '347 = 300 + □', a: 47, why: { 7: '7은 일의 자리 숫자예요. 십의 자리도 백의 자리 아래예요.', 4: '4는 십의 자리 숫자예요. 일의 자리도 함께 보세요.', _: '347에서 300을 빼 보세요.' }, exp: '백의 자리 아래는 47이에요.' }],
    explore: {
        say: '귤이 24개 필요해요. 귤은 10개씩 한 줄로만 팔아요.', q: '24개보다 모자라지 않게 샀어요. 산 귤은 모두 몇 개일까요?',
        tap: { label: '한 줄(10개) 사기', n: 3, pic: (k) => pic(320, 130, [text(160, 14, `산 귤 ${k}줄`, { size: 16, bold: true }), ...range(3).map((i) => rect(16, 30 + i * 32, 288, 28, i < k ? 'soft' : 'white', i < k ? 'line' : 'dash')), things(20, 30, k * 10, { perRow: 10, gap: 28, icon: '🍊', size: 20 }).map((item) => ({ ...item, y: item.y + Math.round((item.y - 44) / 28) * 4 }))]) },
        a: 30, unit: '개', why: { 24: '낱개로는 살 수 없어요. 산 줄에 있는 귤을 모두 세어요.', 20: '20개로는 4개가 모자라요. 세 줄을 샀어요.', 3: '3은 줄의 수예요. 한 줄에 10개씩 있어요.', _: '10개씩 3줄이에요. 10씩 뛰어 세어 보세요.' },
        exp: '20개는 모자라니까 30개를 샀어요.',
    },
    show: [
        { say: '구하려는 자리 아래에 남은 수가 있으면 윗자리로 올려요. 이것을 올림이라고 해요.', pic: jumpPic(24, 10, 30), eq: '24 → 30' },
        { say: '이번에는 귤 24개를 10개씩 묶어 팔아요. 남은 4개는 팔 수 없어요.', pic: tens(24, 2), eq: '20개' },
        { say: '구하려는 자리 아래 수를 버려서 나타내는 것은 버림이라고 해요.', pic: jumpPic(24, 10, 20), eq: '24 → 20' },
        { say: '백의 자리까지 나타낼 때는 아래 두 자리를 함께 봐요. 13이 남아서 올림하면 400이에요.', pic: jumpPic(313, 100, 400), eq: '313 → 400' },
        { say: '같은 313을 버림하여 백의 자리까지 나타내면 300이에요.', pic: jumpPic(313, 100, 300), eq: '313 → 300' },
        { say: '아래 자리가 모두 0이면 올리거나 버릴 것이 없어요. 그대로 둬요.', eq: '300 → 올림 300, 버림 300' },
    ],
    make: [upDown, packs],
    remember: '올림은 남은 수를 올려 더 큰 쪽, 버림은 남은 수를 버려 더 작은 쪽이에요.',
};

// --- 4. 반올림
const nearPic = (v) => {
    const axis = numberLine(34, 60, 270, 30, 40, [[30, 30], ...range(9, 31).map((n) => [n]), [40, 40]], 15);
    return pic(340, 96, [
        ...axis.items, circle(axis.at(v), 60, 7, 'mark'),
        ...(v > 30 ? [line(axis.at(30), 36, axis.at(v), 36, 'bold'), text((axis.at(30) + axis.at(v)) / 2, 20, `${v - 30}칸`, { size: 14 })] : []),
        ...(v < 40 ? [line(axis.at(v), 44, axis.at(40), 44, 'thin'), text((axis.at(40) + axis.at(v)) / 2, 30, `${40 - v}칸`, { size: 14 })] : []),
    ]);
};
const digitPic = (value, at, word) => {
    const digits = [...String(value)];
    const left = 170 - digits.length * 26;
    return pic(340, 90, [
        ...digits.flatMap((d, i) => [rect(left + i * 52, 6, 46, 44, i === at ? 'a' : 'white', i === at ? 'bold' : 'line'), text(left + i * 52 + 23, 29, d, { size: 24, bold: i === at })]),
        text(left + at * 52 + 23, 70, word, { size: 14, bold: true }),
    ]);
};
const nearest = (r) => {
    const unit = r.pick([10, 100, 100]);
    const isTrap = unit === 100 && r.bool();
    const value = r.until(() => (isTrap ? r.int(1, 9) * 100 + 40 + r.int(5, 9) : r.int(111, 989)), (v) => v % 10 !== 0 && v < 950);
    const a = roundTo(value, unit, '반올림');
    const low = roundTo(value, unit, '버림');
    const digit = Math.floor((value % unit) / (unit / 10));
    const below = unit === 10 ? '일' : '십';
    const twice = roundTo(roundTo(value, 10, '반올림'), unit, '반올림');
    return {
        q: `${value}을 반올림하여 ${PLACE[unit]}의 자리까지 나타내세요.`, a,
        why: whys(a, [
            ...(unit === 100 ? [[twice, '일의 자리부터 차례로 올렸나요? 백의 자리 바로 아래인 십의 자리만 봐요.']] : []),
            [a === low ? low + unit : low, `${below}의 자리 숫자 ${digit}을 다시 보세요. 5보다 작은가요, 아닌가요?`],
            [roundTo(value, unit === 10 ? 100 : 10, '반올림'), `${PLACE[unit === 10 ? 100 : 10]}의 자리까지 나타냈어요. 어느 자리까지인지 다시 읽어 보세요.`],
            [value, `그대로 썼어요. ${PLACE[unit]}의 자리 아래를 0으로 만들어야 해요.`],
        ], `${PLACE[unit]}의 자리 바로 아래 숫자 하나만 보세요.`),
        steps: [
            { q: `${value}에서 ${PLACE[unit]}의 자리 바로 아래 자리 숫자는 무엇일까요?`, a: digit, why: { _: `${below}의 자리 숫자를 찾아요.` }, exp: `${below}의 자리 숫자는 ${digit}이에요.` },
            { q: `숫자가 ${digit}이면 올릴까요, 버릴까요?`, choices: ['올려요', '버려요'], a: digit >= 5 ? '올려요' : '버려요', pic: digitPic(value, unit === 10 ? 2 : 1, '여기만 봐요'), why: { _: '0, 1, 2, 3, 4는 버리고 5, 6, 7, 8, 9는 올려요.' }, exp: digit >= 5 ? `${digit}은 5와 같거나 커서 올려요.` : `${digit}은 5보다 작아서 버려요.` },
        ],
        exp: `${below}의 자리 숫자가 ${digit}이니까 ${digit >= 5 ? '올려서' : '버려서'} ${a}이에요.`,
    };
};
const WAYS = {
    올림: { stories: [(v) => `${v}명이 10명씩 타는 배로 섬에 가요. 모두 타려면 자리를 몇 명 몫 마련해야 하는지 알아봐요.`, (v) => `사탕 ${v}개가 필요해요. 사탕은 10개씩 봉지로만 팔아요. 사야 할 사탕의 수를 알아봐요.`], point: '모자라면 안 돼요' },
    버림: { stories: [(v) => `끈 ${v}cm를 10cm씩 잘라 고리를 만들어요. 고리를 만드는 데 쓰는 끈의 길이를 알아봐요.`, (v) => `달걀 ${v}개를 10개씩 판에 담아 팔아요. 팔 수 있는 달걀의 수를 알아봐요.`], point: '10이 꽉 찬 것만 세요' },
    반올림: { stories: [(v) => `도서관에 온 사람 ${v}명을 가장 가까운 몇십 명으로 말하려고 해요.`, (v) => `교실의 긴 쪽 길이 ${v}뼘을 가장 가까운 몇십 뼘으로 말하려고 해요.`], point: '가장 가까운 수면 돼요' },
};
const chooseWay = (r) => {
    const way = r.pick(Object.keys(WAYS));
    const v = r.until(() => r.int(21, 98), (n) => n % 10 !== 0);
    const story = r.pick(WAYS[way].stories)(v);
    const a = roundTo(v, 10, way);
    return {
        q: `${story} 어떤 방법으로 어림해야 할까요?`, choices: ['올림', '버림', '반올림'], a: way,
        why: Object.fromEntries(Object.keys(WAYS).filter((w) => w !== way).map((w) => [w, {
            올림: `올림하면 ${roundTo(v, 10, '올림')}이 돼요. ${way === '버림' ? '그만큼 채울 수 있나요?' : '늘 큰 쪽으로만 가는 것이 맞을까요?'}`,
            버림: `버림하면 ${roundTo(v, 10, '버림')}이 돼요. ${way === '올림' ? '그러면 모자라지 않나요?' : '늘 작은 쪽으로만 가는 것이 맞을까요?'}`,
            반올림: `반올림하면 ${roundTo(v, 10, '반올림')}이 돼요. 가까운 수를 찾는 이야기인지 다시 읽어 보세요.`,
        }[w]])),
        steps: [
            { q: '이 이야기에서 중요한 것은 무엇일까요?', choices: r.shuffle(Object.values(WAYS).map(({ point }) => point)), a: WAYS[way].point, why: { _: '이야기를 다시 읽고 남은 수를 어떻게 할지 생각해 보세요.' }, exp: `${WAYS[way].point}.` },
            { q: `그렇게 하면 ${v}은 십의 자리까지 얼마로 나타낼까요?`, a, why: { _: `${v}의 앞과 뒤에 있는 ${roundTo(v, 10, '버림')}과 ${roundTo(v, 10, '올림')} 가운데 골라요.` }, exp: `${a}으로 나타내요.` },
        ],
        exp: `${WAYS[way].point}. 그래서 ${withParticle(way, '으로')} ${a}이라고 해요.`,
    };
};
const lesson4 = {
    warm: [upDown],
    explore: {
        say: '30과 40 사이에서 점을 움직여 보세요.', q: '30까지의 거리와 40까지의 거리가 똑같은 곳에 점을 놓으세요.',
        slide: { min: 30, max: 40, start: 32, pic: nearPic, label: (v) => `점은 ${v}` }, a: 35,
        why: { 34: '30에 더 가까워요. 조금만 더 밀어요.', 36: '40에 더 가까워요. 조금만 돌아와요.', _: '양쪽의 칸 수가 똑같아지는 곳을 찾아보세요.' }, exp: '35가 한가운데예요. 양쪽으로 5칸씩이에요.',
    },
    show: [
        { say: '37은 30보다 40에 더 가까워요. 그래서 40으로 나타내요.', pic: jumpPic(37, 10, 40, { hasMiddle: true }), eq: '37 → 40' },
        { say: '32는 30에 더 가까워요. 그래서 30으로 나타내요.', pic: jumpPic(32, 10, 30, { hasMiddle: true }), eq: '32 → 30' },
        { say: '35는 한가운데예요. 이때는 올리기로 약속했어요. 이런 방법을 반올림이라고 해요.', pic: jumpPic(35, 10, 40), eq: '35 → 40' },
        { say: '쉽게 하려면 바로 아래 자리 숫자만 봐요. 0부터 4는 버리고, 5부터 9는 올려요.', pic: digitPic(37, 1, '7이니까 올려요'), eq: '37 → 40' },
        { say: '백의 자리까지면 십의 자리만 봐요. 4니까 버려요. 일의 자리 8은 보지 않아요.', pic: digitPic(348, 1, '4니까 버려요'), eq: '348 → 300' },
        { say: '어떤 방법을 쓸지는 이야기를 보고 골라요.', pic: pic(330, 116, table(5, 6, [230, 90], 34, [['모자라면 안 될 때', '올림'], ['꽉 찬 것만 셀 때', '버림'], ['가까운 수를 말할 때', '반올림']])) },
    ],
    make: [nearest, chooseWay],
    types: ['g5-rounding:1', 'g5-rounding:2'],
    remember: '반올림은 바로 아래 자리 숫자만 봐요. 0~4는 버리고 5~9는 올려요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
