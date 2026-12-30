import { card, circle, LABELS, part, pic, range, rect, sum, text, withParticle } from '../kit.js';
import { anyButton, boxedPic, button, buttonsPic, COLOURS, FEATURES, SHAPES, tablePic, valueName, YES_NO } from './pics1.js';

const KEYS = Object.keys(FEATURES);
const B = (colour, shape, holes) => ({ colour, shape, holes });
const SIX = [B('a', 'circle', 2), B('b', 'square', 4), B('a', 'triangle', 4), B('c', 'circle', 4), B('b', 'circle', 2), B('c', 'square', 2)];
const groupBy = (list, feature) => {
    const values = [...new Set(list.map((b) => b[feature]))];
    return boxedPic(values.map((v) => list.filter((b) => b[feature] === v)), values.map((v) => valueName(feature, v)));
};

// --- 1. 분명한 기준. [things, clear rules, rules that differ from person to person]
const KINDS = [
    ['동물', ['다리의 수', '날개가 있는 것과 없는 것'], ['귀여운 것과 무서운 것', '기르고 싶은 것과 아닌 것', '멋진 것과 아닌 것']],
    ['탈것', ['바퀴의 수', '하늘을 나는 것과 아닌 것'], ['멋있는 것과 아닌 것', '타고 싶은 것과 아닌 것', '재미있는 것과 아닌 것']],
    ['옷', ['윗옷과 아래옷', '단추가 있는 것과 없는 것'], ['예쁜 것과 아닌 것', '편한 것과 불편한 것', '입고 싶은 것과 아닌 것']],
    ['공', ['색깔', '구멍이 있는 것과 없는 것'], ['좋은 것과 나쁜 것', '재미있는 것과 아닌 것', '갖고 싶은 것과 아닌 것']],
    ['컵', ['손잡이가 있는 것과 없는 것', '색깔'], ['예쁜 것과 아닌 것', '마음에 드는 것과 아닌 것', '좋은 것과 나쁜 것']],
];
const clearRule = (r) => {
    const [thing, clear, vague] = r.pick(KINDS);
    const right = r.pick(clear);
    const wrong = r.shuffle(vague).slice(0, 2);
    return {
        q: `${withParticle(thing, '을')} 분류하려고 해요. 분명한 기준은 무엇일까요?`, choices: r.shuffle([right, ...wrong]), a: right,
        why: Object.fromEntries(wrong.map((one) => [one, `"${one}"은 사람마다 생각이 달라요. 친구와 내가 다르게 나눌 수 있어요.`])),
        steps: [
            { q: `"${wrong[0]}"으로 나누면 누가 해도 똑같을까요?`, choices: YES_NO, a: '아니요', why: { _: '친구도 나와 똑같이 생각할까요?' }, exp: '사람마다 생각이 달라서 분명하지 않아요.' },
            { q: `"${wrong[1]}"으로 나누면 누가 해도 똑같을까요?`, choices: YES_NO, a: '아니요', why: { _: '친구도 나와 똑같이 생각할까요?' }, exp: '사람마다 생각이 달라서 분명하지 않아요.' },
            { q: `그러면 "${right}"은 어떨까요? 누가 해도 똑같을까요?`.replace('수"은', '수"는'), choices: YES_NO, a: '네', why: { _: '눈으로 보고 바로 알 수 있는지 생각해 보세요.' }, exp: '보면 바로 알 수 있어서 누가 나누어도 같아요.' },
        ],
        exp: `누가 나누어도 결과가 같은 기준은 "${right}"이에요.`.replace('수"이에요', '수"예요'),
    };
};
const usableRule = (r) => {
    const varying = r.pick(KEYS);
    const base = anyButton(r);
    const pool = { colour: ['a', 'b', 'c'], shape: ['circle', 'square', 'triangle'], holes: [2, 4] }[varying];
    const list = r.until(() => range(5).map(() => ({ ...base, [varying]: r.pick(pool) })), (all) => new Set(all.map((b) => b[varying])).size === pool.length);
    const isSame = (f) => f !== varying;
    const topic = (f) => withParticle(FEATURES[f], '은');
    return {
        q: '이 단추들을 나눌 수 있는 기준은 무엇일까요?', pic: buttonsPic(list), choices: Object.values(FEATURES), a: FEATURES[varying],
        why: Object.fromEntries(KEYS.map((f) => [FEATURES[f], `단추의 ${topic(f)} 모두 똑같아요. 똑같으면 나눌 수 없어요.`])),
        steps: KEYS.map((f) => ({
            q: `단추의 ${topic(f)} 모두 똑같은가요?`, choices: YES_NO, a: isSame(f) ? '네' : '아니요', why: { _: `${FEATURES[f]}만 보며 하나씩 비교해 보세요.` },
            exp: isSame(f) ? `${topic(f)} 모두 같아서 나눌 수 없어요.` : `${withParticle(FEATURES[f], '이')} 서로 달라서 나눌 수 있어요.`,
        })),
        exp: `서로 다른 것은 ${FEATURES[varying]}뿐이에요. 그래서 ${withParticle(FEATURES[varying], '으로')} 나눌 수 있어요.`,
    };
};
const clothes = (split) => pic(320, 96, [
    ...split.flatMap(([title, list], g) => [rect(6 + g * 156, 24, 150, 66), text(81 + g * 156, 12, title, { size: 14, bold: true }), ...list.map((icon, i) => text(81 + g * 156 + (i - (list.length - 1) / 2) * 34, 58, icon, { size: 28 }))]),
]);

const lesson1 = {
    warm: [{ q: '구멍이 4개인 단추는 몇 개일까요?', pic: buttonsPic([SIX[1], SIX[0], SIX[2], SIX[3], SIX[4]]), a: 3, unit: '개', why: { 2: '구멍이 2개인 단추를 세었어요. 4개인 것을 찾아요.', 4: '4는 구멍의 수예요. 그런 단추가 몇 개인지 세어요.', _: '단추마다 구멍을 세어 4개인 것만 짚어 보세요.' }, exp: '구멍이 4개인 단추는 3개예요.' }],
    explore: {
        say: '옷을 두 상자에 나누어 담으려고 해요.', q: '누가 나누어도 똑같이 담기는 방법은 무엇일까요?', pic: pic(320, 50, ['👕', '👖', '👚', '👖', '👕', '👚'].map((icon, i) => text(35 + i * 50, 25, icon, { size: 32 }))),
        choices: ['예쁜 옷과 안 예쁜 옷', '윗옷과 아래옷', '좋은 옷과 싫은 옷'], a: '윗옷과 아래옷',
        why: { '예쁜 옷과 안 예쁜 옷': '친구가 예쁘다고 하는 옷은 나와 다를 수 있어요.', '좋은 옷과 싫은 옷': '좋아하는 옷은 사람마다 달라요.' }, exp: '윗옷인지 아래옷인지는 누가 보아도 같아요.',
    },
    show: [
        { say: '같은 것끼리 나누는 것을 분류라고 해요.', pic: clothes([['윗옷', ['👕', '👚', '👕', '👚']], ['아래옷', ['👖', '👖']]]), eq: '윗옷 / 아래옷' },
        { say: '예쁜 것으로 나누면 민지와 준호가 서로 달라요.', pic: clothes([['민지가 고른 예쁜 옷', ['👕', '👖']], ['준호가 고른 예쁜 옷', ['👚', '👚', '👕']]]), eq: '사람마다 달라요' },
        { say: '나누는 방법을 기준이라고 해요. 분명해야 해요.', pic: groupBy(SIX, 'colour'), eq: '기준: 색깔' },
        { say: '색깔, 모양, 개수처럼 보면 바로 아는 것이 좋아요.', pic: buttonsPic(SIX), eq: '색깔, 모양, 구멍 수' },
        { say: '모두 똑같은 것은 기준이 될 수 없어요. 나뉘지 않아요.', pic: buttonsPic([B('a', 'circle', 2), B('a', 'square', 4), B('a', 'triangle', 2), B('a', 'circle', 4)]), eq: '색깔이 모두 노랑' },
    ],
    make: [clearRule, usableRule],
    types: ['g2-basis:2'],
    remember: '분류하는 기준은 누가 나누어도 결과가 같아야 해요.',
};

// --- 2. 기준에 따라 나누기
const phrase = (feature, value) => ({ colour: `색깔이 ${COLOURS[value]}인`, shape: `모양이 ${SHAPES[value]}인`, holes: `구멍이 ${value}개인` }[feature]);
const pickBy = (r) => {
    const feature = r.pick(KEYS);
    const [list, value] = r.until(() => { const all = range(6).map(() => anyButton(r)); return [all, r.pick(all)[feature]]; }, ([all, v]) => {
        const fits = all.map((b) => b[feature] === v);
        const n = fits.filter(Boolean).length;
        return n >= 2 && n <= 4 && fits.slice(0, 3).some(Boolean) && new Set(all.map((b) => Object.values(b).join())).size === 6;
    });
    const mixed = list;
    const right = mixed.flatMap((b, i) => (b[feature] === value ? [LABELS[i]] : []));
    const half = (from) => mixed.slice(from, from + 3).filter((b) => b[feature] === value).length;
    return {
        q: `${phrase(feature, value)} 단추를 모두 고르세요.`, input: 'pick', choices: mixed.map((b, i) => card(LABELS[i], 90, 84, button(b, 45, 36))), a: right,
        why: (response) => {
            const bad = response.split(',').find((label) => LABELS.includes(label) && !right.includes(label));
            const b = mixed[LABELS.indexOf(bad)];
            return b ? `${bad} 단추의 ${withParticle(FEATURES[feature], '은')} ${valueName(feature, b[feature])}예요. 기준에 맞지 않아요.`.replace(/(노랑|초록|분홍|원|사각형|삼각형)예요/, '$1이에요') : `아직 더 있어요. 다른 것은 보지 말고 ${FEATURES[feature]}만 보세요.`;
        },
        steps: [
            { q: '지금은 단추의 무엇을 보아야 할까요?', choices: Object.values(FEATURES), a: FEATURES[feature], why: { _: `찾는 것은 "${phrase(feature, value)}" 단추예요.` }, exp: `${FEATURES[feature]}만 보면 돼요.` },
            ...[0, 3].map((from) => ({ q: `이 가운데 ${phrase(feature, value)} 단추는 몇 개일까요?`, pic: buttonsPic(mixed.slice(from, from + 3), LABELS.slice(from, from + 3)), a: half(from), unit: '개', why: { _: `${FEATURES[feature]}만 보고 하나씩 짚어 보세요. 없으면 0이에요.` }, exp: half(from) ? `${right.filter((label) => LABELS.slice(from, from + 3).includes(label)).join(', ')}예요.` : '여기에는 하나도 없어요.' })),
        ],
        exp: `${FEATURES[feature]}만 보고 찾으면 ${right.join(', ')}예요.`,
    };
};
const whichBox = (r) => {
    const feature = r.pick(['colour', 'shape']);
    const values = r.shuffle(feature === 'colour' ? ['a', 'b', 'c'] : ['circle', 'square', 'triangle']);
    const other = feature === 'colour' ? 'shape' : 'colour';
    const at = r.int(0, 2);
    // The new button looks like the ones of another box when the wrong thing is compared
    const boxes = r.until(() => values.map((v) => range(2).map(() => ({ ...anyButton(r), [feature]: v }))), (all) => all.every(([a, b]) => a[other] !== b[other]));
    const fresh = r.until(() => ({ ...anyButton(r), [feature]: values[at] }), (b) => boxes.some((box, i) => i !== at && box.some((one) => one[other] === b[other])));
    const names = ['가', '나', '다'];
    const boxed = boxedPic(boxes, names);
    const figure = pic(boxed.w, 186, [...boxed.items, text(boxed.w / 2 - 56, 142, '새 단추', { size: 14, bold: true }), ...button(fresh, boxed.w / 2 + 14, 138)]);
    return {
        q: `${withParticle(FEATURES[feature], '을')} 기준으로 나누었어요. 새 단추는 어느 상자에 넣을까요?`, pic: figure, choices: names, a: names[at],
        why: Object.fromEntries(names.map((name, i) => [name, `${name} 상자의 ${withParticle(FEATURES[feature], '은')} ${valueName(feature, values[i])}이에요. 새 단추와 같은지 보세요.`])),
        steps: [
            { q: `새 단추의 ${withParticle(FEATURES[feature], '은')} 무엇일까요?`, choices: values.map((v) => valueName(feature, v)), a: valueName(feature, values[at]), why: { _: `맨 아래 새 단추의 ${FEATURES[feature]}만 보세요.` }, exp: `새 단추의 ${withParticle(FEATURES[feature], '은')} ${valueName(feature, values[at])}이에요.` },
            { q: `${withParticle(FEATURES[feature], '이')} ${valueName(feature, values[at])}인 단추를 모은 상자는 어느 것일까요?`, choices: names, a: names[at], why: { _: `상자마다 두 단추의 ${withParticle(FEATURES[feature], '이')} 무엇인지 보세요.` }, exp: `${names[at]} 상자예요.` },
        ],
        exp: `${withParticle(FEATURES[feature], '이')} 같은 ${names[at]} 상자에 넣어요. 다른 것은 보지 않아요.`,
    };
};

const lesson2 = {
    warm: [clearRule],
    explore: {
        say: '단추를 색깔에 따라 나누려고 해요.', q: '노란 단추를 모두 고르세요.', input: 'pick', choices: SIX.map((b, i) => card(LABELS[i], 90, 84, button(b, 45, 36))), a: ['가', '다'],
        why: (response) => (response.split(',').some((label) => !['가', '다'].includes(label)) ? '노랑이 아닌 단추가 있어요. 단추 아래에 쓴 색깔을 보세요.' : '하나 더 있어요. 모양이 달라도 노랑이면 골라요.'), exp: '모양과 구멍 수가 달라도 색깔이 노랑이면 같은 묶음이에요.',
    },
    show: [
        { say: '단추 6개를 기준에 따라 나누어 볼까요?', pic: buttonsPic(SIX) },
        { say: '색깔을 기준으로 나누면 이렇게 돼요.', pic: groupBy(SIX, 'colour'), eq: '기준: 색깔' },
        { say: '모양을 기준으로 나누면 묶음이 달라져요.', pic: groupBy(SIX, 'shape'), eq: '기준: 모양' },
        { say: '구멍 수를 기준으로 나누면 두 묶음이 돼요.', pic: groupBy(SIX, 'holes'), eq: '기준: 구멍 수' },
        { say: '한 번 정한 기준은 끝까지 바꾸지 않아요.', pic: groupBy(SIX, 'shape'), eq: '모양만 보기' },
    ],
    make: [pickBy, whichBox],
    types: ['g2-basis:3', 'g2-sort-buttons:3'],
    remember: '정한 기준 한 가지만 보고 끝까지 나누어요.',
};

// --- 3. 세어서 표로
const SETS = [['과일', '개', [['사과', '🍎'], ['바나나', '🍌'], ['포도', '🍇']]], ['동물', '마리', [['토끼', '🐰'], ['곰', '🐻'], ['병아리', '🐥']]], ['탈것', '대', [['자동차', '🚗'], ['자전거', '🚲'], ['비행기', '✈️']]], ['공', '개', [['축구공', '⚽'], ['농구공', '🏀'], ['야구공', '⚾']]]];
const spot = (i) => [26 + (i % 7) * 40, 22 + Math.floor(i / 7) * 38];
const pilePic = (order, icons, { ring, upTo = 99 } = {}) => {
    let seen = 0;
    return pic(294, Math.ceil(order.length / 7) * 38 + 8, order.flatMap((k, i) => {
        const isMarked = k === ring && seen++ < upTo;
        return [...(isMarked ? [circle(...spot(i), 17, 'soft', 'help')] : []), text(...spot(i), icons[k], { size: 22 })];
    }));
};
const countTable = (r) => {
    const [title, unit, kinds] = r.pick(SETS);
    const counts = r.until(() => range(3).map(() => r.int(2, 6)), (c) => new Set(c).size > 1);
    const order = r.shuffle(counts.flatMap((n, k) => range(n).map(() => k)));
    const icons = kinds.map(([, icon]) => icon);
    const pileOnly = pilePic(order, icons);
    const y = pileOnly.h + 4;
    const total = sum(counts);
    const figure = { ...pic(300, y + 82, [...pileOnly.items, ...kinds.flatMap(([name], k) => [rect(9 + k * 94, y, 94, 30, 'soft'), text(56 + k * 94, y + 16, name, { size: 14 }), part(k, rect(9 + k * 94, y + 30, 94, 46, 'white'), name)])]), max: 9 };
    return {
        q: `${withParticle(title, '을')} 종류에 따라 분류했어요. 수를 세어 표를 채우세요.`, input: 'heights', pic: figure, a: counts,
        why: (response) => {
            const given = response.split(',').map(Number);
            const at = counts.findIndex((n, k) => given[k] !== n);
            return at < 0 || given.length < 3 ? '한 종류씩 표시하며 다시 세어 보세요.' : `${kinds[at][0]} 칸을 다시 보세요. ${given[at] < counts[at] ? '빠뜨린 것이 있어요.' : '두 번 센 것이 있어요.'}`;
        },
        steps: kinds.map(([name], k) => ({ q: `${withParticle(name, '은')} 몇 ${unit}일까요?`, pic: pilePic(order, icons, { ring: k }), a: counts[k], unit, why: { _: '동그라미로 표시한 것만 하나씩 세어 보세요.' }, exp: `${withParticle(name, '은')} ${counts[k]}${unit}예요.` })),
        exp: `모두 더하면 ${counts.join(' + ')} = ${total}이에요. 그림의 수와 같아요.`,
    };
};
const SURVEYS = [['좋아하는 간식', ['떡', '과자', '과일']], ['좋아하는 운동', ['축구', '수영', '줄넘기']], ['좋아하는 계절', ['봄', '여름', '가을', '겨울']], ['기르고 싶은 동물', ['강아지', '고양이', '토끼']]];
const readTable = (r) => {
    const [title, names] = r.pick(SURVEYS);
    const counts = r.until(() => names.map(() => r.int(2, 9)), (c) => new Set(c).size === c.length);
    const figure = tablePic([['종류', ...names], ['학생(명)', ...counts]]);
    const total = sum(counts);
    if (r.bool()) {
        return {
            q: `${withParticle(title, '을')} 조사한 표예요. 조사한 학생은 모두 몇 명일까요?`, pic: figure, a: total, unit: '명',
            why: {
                [names.length]: '종류의 수를 세었어요. 학생 수를 모두 더해요.',
                [Math.max(...counts)]: '가장 많은 것만 보았어요. 다른 칸도 모두 더해요.',
                [total - counts.at(-1)]: '마지막 칸을 빠뜨렸어요. 끝까지 더해 보세요.',
                _: '표의 아랫줄에 있는 수를 모두 더해 보세요.',
            },
            steps: [
                { q: '앞의 두 칸을 더하면 몇 명일까요?', eq: `${counts[0]} + ${counts[1]} = □`, a: counts[0] + counts[1], unit: '명', why: { _: '표의 앞 두 칸에 쓰인 수를 더해요.' }, exp: `${counts[0]} + ${counts[1]} = ${counts[0] + counts[1]}이에요.` },
                { q: '남은 칸도 모두 더하면 몇 명일까요?', eq: `${counts[0] + counts[1]} + ${counts.slice(2).join(' + ')} = □`, a: total, unit: '명', why: { _: '앞에서부터 차례로 더해 보세요.' }, exp: `모두 ${total}명이에요.` },
            ],
            exp: `${counts.join(' + ')} = ${total}이에요.`,
        };
    }
    const [x, y] = r.until(() => [r.int(0, names.length - 1), r.int(0, names.length - 1)], ([p, q]) => counts[p] > counts[q]);
    const gap = counts[x] - counts[y];
    const [one, two] = [names[x], names[y]];
    return {
        q: `${withParticle(title, '을')} 조사한 표예요. ${withParticle(one, '을')} 고른 학생은 ${withParticle(two, '을')} 고른 학생보다 몇 명 더 많을까요?`, pic: figure, a: gap, unit: '명',
        why: { [counts[x] + counts[y]]: '두 수를 더했어요. 얼마나 더 많은지는 빼서 구해요.', [counts[x]]: `${withParticle(one, '을')} 고른 학생 수예요. 두 수를 비교해요.`, [counts[y]]: `${withParticle(two, '을')} 고른 학생 수예요. 두 수를 비교해요.`, _: `표에서 ${withParticle(one, '과')} ${two} 칸을 찾아보세요.` },
        steps: [
            { q: `${withParticle(one, '을')} 고른 학생은 몇 명일까요?`, a: counts[x], unit: '명', why: { _: `표에서 ${one} 바로 아래 칸을 보세요.` }, exp: `${counts[x]}명이에요.` },
            { q: `${withParticle(two, '을')} 고른 학생은 몇 명일까요?`, a: counts[y], unit: '명', why: { _: `표에서 ${two} 바로 아래 칸을 보세요.` }, exp: `${counts[y]}명이에요.` },
            { q: '두 수의 차는 얼마일까요?', eq: `${counts[x]} - ${counts[y]} = □`, a: gap, unit: '명', why: { _: '큰 수에서 작은 수를 빼요.' }, exp: `${counts[x]} - ${counts[y]} = ${gap}이에요.` },
        ],
        exp: `${counts[x]} - ${counts[y]} = ${gap}이라서 ${gap}명 더 많아요.`,
    };
};
const FRUIT = ['🍎', '🍌', '🍇'];
const PILE = [0, 1, 0, 2, 1, 0, 2, 0, 1, 2];
const fruitTable = (...counts) => tablePic([['종류', '사과', '바나나', '포도'], ['수(개)', ...counts]]);

const lesson3 = {
    warm: [pickBy],
    explore: {
        say: '사과에 하나씩 표시하며 세어 보세요.', q: '사과는 모두 몇 개일까요?',
        tap: { label: '사과 하나 표시하기', n: 4, pic: (k) => pilePic(PILE, FRUIT, { ring: 0, upTo: k }) }, a: 4, unit: '개',
        why: { 10: '과일을 모두 세었어요. 표시한 사과만 세어요.', 3: '하나를 빠뜨렸어요. 표시한 것을 다시 세어 보세요.', _: '동그라미로 표시한 사과만 세어 보세요.' }, exp: '표시하며 세면 빠뜨리거나 두 번 세지 않아요.',
    },
    show: [
        { say: '섞여 있는 과일을 종류에 따라 세어 볼게요.', pic: pilePic(PILE, FRUIT) },
        { say: '사과부터 표시하며 세어요. 4개예요.', pic: pilePic(PILE, FRUIT, { ring: 0 }), eq: '사과 4개' },
        { say: '센 수를 표의 사과 칸에 써요.', pic: fruitTable(4, '', ''), eq: '사과 → 4' },
        { say: '바나나와 포도도 세어서 표를 채워요.', pic: fruitTable(4, 3, 3), eq: '바나나 → 3   포도 → 3' },
        { say: '표의 수를 모두 더해 전체 수와 같은지 확인해요.', pic: fruitTable(4, 3, 3), eq: '4 + 3 + 3 = 10' },
        { say: '표를 보면 사과가 가장 많다는 것을 바로 알아요.', pic: fruitTable(4, 3, 3), eq: '가장 많은 것: 사과' },
    ],
    make: [countTable, readTable],
    types: ['g2-tally:1', 'g2-tally:4'],
    remember: '하나씩 표시하며 세고, 더해서 전체 수와 맞는지 확인해요.',
};

export default [lesson1, lesson2, lesson3];
