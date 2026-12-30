import { card, circle, line, pic, pie, range, rect, table, text, withParticle } from '../kit.js';
import { whys } from './pics2.js';

const total = (list) => list.reduce((a, b) => a + b, 0);
const LABELS = ['가', '나', '다', '라', '마'];
const COLOURS = ['soft', 'a', 'b', 'd', 'c'];

// Towers of blocks; level draws the dashed line of the mean, move colours the blocks above it
const towers = (heights, { level, names = LABELS, rows = Math.max(...heights), moved = false } = {}) => {
    const [size, gap] = [22, 44];
    const left = 165 - (heights.length * (size + gap) - gap) / 2;
    const floor = rows * size + 14;
    return pic(330, floor + 28, [
        ...heights.flatMap((h, i) => range(h).map((k) => rect(left + i * (size + gap), floor - (k + 1) * size, size, size, moved && k >= level ? 'a' : 'soft'))),
        line(left - 20, floor, 330 - left + 20, floor),
        ...heights.map((_, i) => text(left + i * (size + gap) + size / 2, floor + 15, names[i], { size: 14 })),
        ...(level ? [line(left - 20, floor - level * size, 330 - left + 20, floor - level * size, 'help')] : []),
    ]);
};
// Values around a mean that is a whole number
const around = (r, n, low, high, spread) => r.until(() => range(n).map(() => r.int(low, high)), (v) => total(v) % n === 0 && new Set(v).size > 1 && Math.max(...v) - Math.min(...v) <= spread);

// --- 1. 고르게 하면 평균
const levelOut = (r) => {
    const n = r.int(3, 4);
    const v = r.until(() => around(r, n, 1, 8, 6), (list) => { const m = total(list) / n; return m >= 2 && total(list.map((h) => Math.max(h - m, 0))) >= 2; });
    const mean = total(v) / n;
    const over = total(v.map((h) => Math.max(h - mean, 0)));
    return {
        q: '블록을 옮겨 높이를 모두 같게 하면 한 줄은 몇 개가 될까요?', a: mean, unit: '개', pic: towers(v),
        why: whys(mean, [[Math.max(...v), '가장 높은 줄의 수예요. 높은 줄에서 낮은 줄로 옮기면 높은 줄은 낮아져요.'], [Math.min(...v), '가장 낮은 줄의 수예요. 블록을 받으면 더 높아져요.'], [total(v), '블록 전체의 수예요. 줄마다 똑같이 나누어야 해요.']], '높은 줄에서 하나 빼어 가장 낮은 줄에 올려 보세요. 모두 같아질 때까지 되풀이해요.'),
        steps: [
            { q: '블록은 모두 몇 개일까요?', eq: `${v.join(' + ')} = □`, a: total(v), unit: '개', pic: towers(v), why: { _: '줄마다 블록의 수를 세어 더해요.' }, exp: `모두 ${total(v)}개예요. 옮겨도 이 수는 그대로예요.` },
            { q: `이 블록을 ${n}줄에 똑같이 나누면 한 줄에 몇 개일까요?`, eq: `${total(v)} ÷ ${n} = □`, a: mean, unit: '개', pic: towers(range(n).map(() => mean)), why: { _: '높이가 같아진 줄에서 한 줄의 블록을 세어 보세요.' }, exp: `한 줄에 ${mean}개예요.` },
        ],
        exp: `높은 줄의 블록 ${over}개를 옮기면 모두 ${mean}개가 돼요. 이 수가 평균이에요.`,
    };
};
const howMany = (r) => {
    const n = r.int(3, 4);
    const v = r.until(() => around(r, n, 1, 8, 6), (list) => { const m = total(list) / n; return m >= 2 && total(list.map((h) => Math.max(h - m, 0))) >= 2; });
    const mean = total(v) / n;
    const over = total(v.map((h) => Math.max(h - mean, 0)));
    const ups = v.map((h) => h - mean).filter((h) => h > 0);
    const picture = towers(v, { level: mean });
    return {
        q: `평균인 ${mean}개로 고르게 하려면 블록을 적어도 몇 개 옮겨야 할까요?`, a: over, unit: '개', pic: picture,
        why: whys(over, [[over * 2, '넘치는 블록과 모자란 자리를 모두 세었어요. 넘치는 블록만 옮기면 돼요.'], [mean, '그 수는 평균이에요. 점선 위로 넘친 블록을 세어 보세요.'], [Math.max(...v), '가장 높은 줄 전체를 세었어요. 점선 위의 블록만 세어 보세요.']], '점선 위로 넘친 블록이 모두 몇 개인지 세어 보세요.'),
        steps: [
            { q: `${mean}개보다 높은 줄은 몇 줄일까요?`, a: ups.length, unit: '줄', pic: towers(v, { level: mean, moved: true }), why: { _: '점선보다 위로 올라간 줄을 찾아보세요.' }, exp: `${ups.length}줄이에요. 이 줄의 넘친 블록을 옮겨요.` },
            { q: '점선 아래의 빈 자리는 모두 몇 칸일까요?', a: over, unit: '칸', pic: towers(v, { level: mean, moved: true }), why: { _: '점선보다 낮은 줄마다 몇 칸이 모자란지 세어 더해요.' }, exp: `${over}칸이에요. 넘친 블록의 수와 꼭 같아요.` },
        ],
        exp: `넘친 블록 ${over}개가 모자란 ${over}칸을 꼭 채워요.`,
    };
};
const LEVELS = [[5, 1, 3], [4, 2, 3], [3, 3, 3]];
const lesson1 = {
    warm: [{ q: '사탕 12개를 3명이 똑같이 나누면 한 명이 몇 개를 가질까요?', eq: '12 ÷ 3 = □', a: 4, unit: '개', why: { 9: '빼지 않아요. 똑같이 나누는 나눗셈이에요.', 36: '곱하지 않아요. 똑같이 나누는 나눗셈이에요.', _: '3에 몇을 곱하면 12가 되는지 떠올려 보세요.' }, exp: '3 × 4 = 12니까 4개예요.' }],
    explore: {
        say: '블록 5개, 1개, 3개를 쌓았어요. 높은 줄에서 낮은 줄로 하나씩 옮겨 볼까요?', q: '높이가 모두 같아지면 한 줄은 몇 개인가요?',
        tap: { label: '블록 하나 옮기기', n: 2, pic: (k) => towers(LEVELS[k], { rows: 5 }) }, a: 3, unit: '개',
        why: { 9: '블록 전체의 수예요. 한 줄만 세어 보세요.', 5: '가장 높았던 줄이에요. 블록을 옮긴 뒤에 다시 세어 보세요.', _: '단추를 두 번 누르고 한 줄의 블록을 세어 보세요.' }, exp: '2개를 옮기면 세 줄이 모두 3개가 돼요.',
    },
    show: [
        { say: '여러 수를 고르게 만든 수를 평균이라고 해요. 5, 1, 3의 평균은 3이에요.', pic: towers([3, 3, 3], { rows: 5, level: 3 }) },
        { say: '점선 위로 넘친 블록이 모자란 자리를 꼭 채워요. 그래서 고르게 돼요.', pic: towers([5, 1, 3], { level: 3, moved: true }) },
        { say: '옮겨도 전체의 수는 그대로예요. 전체를 줄의 수로 나누어도 평균이 나와요.', pic: towers([5, 1, 3]), eq: '(5 + 1 + 3) ÷ 3 = 3' },
        { say: '평균과 똑같은 줄이 처음부터 없을 때도 있어요. 2와 6의 평균은 4예요.', pic: towers([2, 6], { level: 4, moved: true }) },
        { say: '평균은 가장 작은 수와 가장 큰 수 사이에 있어요. 답을 확인할 때 써 보세요.', eq: '2 < 4 < 6' },
    ],
    make: [levelOut, howMany],
    types: ['g5-level-bars:1', 'g5-level-bars:2'],
    remember: '평균은 여러 수를 고르게 만들었을 때의 수예요.',
};

// --- 2. 평균 구하기
const THEMES = [
    ['요일별로 읽은 책의 쪽수', '쪽', ['월', '화', '수', '목', '금'], 12, 40], ['모둠별로 모은 병의 수', '개', LABELS, 10, 45], ['요일별로 넘은 줄넘기 수', '번', ['월', '화', '수', '목', '금'], 40, 90], ['과녁 맞히기 점수', '점', ['1회', '2회', '3회', '4회', '5회'], 6, 30],
];
const row = (names, values) => pic(330, 84, table(330 / 2 - names.length * 31, 6, names.map(() => 62), 34, [names, values.map(String)], true));
const setOf = (r, n = r.int(3, 5), zero = false) => {
    const [title, unit, names, low, high] = r.pick(THEMES);
    const v = r.until(() => { const list = range(n).map(() => r.int(low, high)); if (zero) list[r.int(0, n - 1)] = 0; return list; }, (list) => total(list) % n === 0 && new Set(list).size === n && (!zero || total(list) / n > 3));
    return { title, unit, names: names.slice(0, n), v, n, sum: total(v), mean: total(v) / n };
};
const meanCalc = (r) => {
    const { title, unit, names, v, n, sum, mean } = setOf(r);
    const middle = (Math.max(...v) + Math.min(...v)) / 2;
    return {
        q: `${title}예요. 평균은 몇 ${unit}일까요?`, a: mean, unit, pic: row(names, v),
        why: whys(mean, [[sum, '모두 더하기만 했어요. 자료의 수로 나누어야 해요.'], [middle, '가장 큰 수와 가장 작은 수만 썼어요. 모든 수를 더해야 해요.'], [sum / (n - 1), '나누는 수를 잘못 세었어요. 표에 자료가 몇 개인지 다시 세어요.'], [sum / (n + 1), '나누는 수를 잘못 세었어요. 표에 자료가 몇 개인지 다시 세어요.']], `모두 더하고 자료의 수로 나누어요. 평균은 ${Math.min(...v)}보다 크고 ${Math.max(...v)}보다 작아요.`),
        steps: [
            { q: `모두 더하면 몇 ${unit}일까요?`, eq: `${v.join(' + ')} = □`, a: sum, unit, pic: row(names, v), why: { _: '두 수씩 차례로 더해 보세요.' }, exp: `모두 ${sum}${unit}이에요.` },
            { q: '자료의 수는 몇 개일까요?', a: n, unit: '개', pic: row(names, v), why: { _: '표의 아랫줄에 있는 수가 몇 개인지 세어 보세요.' }, exp: `${n}개예요. ${sum} ÷ ${n}을 계산해요.` },
        ],
        exp: `${sum} ÷ ${n} = ${mean}이라서 평균은 ${mean}${unit}이에요.`,
    };
};
const withZero = (r) => {
    const { title, unit, names, v, n, sum, mean } = setOf(r, r.int(3, 5), true);
    return {
        q: `${title}예요. 평균은 몇 ${unit}일까요?`, a: mean, unit, pic: row(names, v),
        why: whys(mean, [[sum / (n - 1), '0을 빼고 세었어요. 0도 자료예요. 0까지 세어서 나누어요.'], [sum, '모두 더하기만 했어요. 자료의 수로 나누어야 해요.']], '0도 자료 하나로 세어요. 모두 더하고 자료의 수로 나누어 보세요.'),
        steps: [
            { q: '0까지 세면 자료의 수는 몇 개일까요?', a: n, unit: '개', pic: row(names, v), why: { [n - 1]: '0이 적힌 칸도 세어야 해요.', _: '표의 아랫줄에 있는 수가 몇 개인지 세어 보세요.' }, exp: `0도 넣어서 ${n}개예요.` },
            { q: `모두 더하면 몇 ${unit}일까요?`, eq: `${v.join(' + ')} = □`, a: sum, unit, pic: row(names, v), why: { _: '0은 더해도 그대로예요. 나머지를 더해요.' }, exp: `${sum}${unit}이에요. ${sum} ÷ ${n}을 계산해요.` },
        ],
        exp: `0도 세어서 ${sum} ÷ ${n} = ${mean}이에요. 평균은 ${mean}${unit}이에요.`,
    };
};
const lesson2 = {
    warm: [levelOut],
    explore: {
        say: '고리 던지기 점수예요. 가 모둠은 3명, 나 모둠은 2명이에요.', q: '사람 수가 달라요. 한 명이 고르게 몇 점씩 얻은 셈인지 견주면 어느 모둠이 더 잘했을까요?', pic: pic(330, 84, [...table(25, 6, [80, 60, 60, 60], 34, [['가 모둠', '4', '6', '5']]), ...table(25, 40, [80, 60, 60], 34, [['나 모둠', '8', '6']])]),
        choices: ['가 모둠', '나 모둠'], a: '나 모둠', why: { '가 모둠': '전체 점수는 가 모둠이 많지만 사람도 더 많아요. 한 명이 얻은 점수로 견주어 보세요.' }, exp: '고르게 하면 가 모둠은 5점씩, 나 모둠은 7점씩이에요.',
    },
    show: [
        { say: '평균은 자료 전체를 대표하는 값이에요. 값을 모두 더하고 자료의 수로 나누어 구해요.', eq: '평균 = 합 ÷ 자료의 수' },
        { say: '네 번 던진 점수를 모두 더하면 28이에요.', pic: row(['1회', '2회', '3회', '4회'], [7, 9, 4, 8]), eq: '7 + 9 + 4 + 8 = 28' },
        { say: '자료가 4개니까 4로 나누어요. 평균은 7점이에요.', pic: row(['1회', '2회', '3회', '4회'], [7, 9, 4, 8]), eq: '28 ÷ 4 = 7' },
        { say: '0도 자료예요. 한 번 못 맞혀서 0점이어도 세 번 던졌으면 3으로 나누어요.', pic: row(['1회', '2회', '3회'], [6, 0, 9]), eq: '(6 + 0 + 9) ÷ 3 = 5' },
        { say: '사람 수가 다른 모둠은 합으로 견주면 공평하지 않아요. 평균으로 견주어요.', eq: '15 ÷ 3 = 5,  14 ÷ 2 = 7' },
    ],
    make: [meanCalc, withZero],
    remember: '모두 더한 다음 자료의 수로 나누어요. 0도 자료의 수에 넣어요.',
};

// --- 3. 평균으로 모르는 값 찾기
const sumBack = (r) => {
    const [mean, n] = [r.int(6, 45), r.int(3, 9)];
    const [what, unit, count] = r.pick([['하루에 읽은 쪽수의 평균', '쪽', '일'], ['한 명이 딴 딸기 수의 평균', '개', '명'], ['한 상자에 든 귤 수의 평균', '개', '상자']]);
    const tail = { 일: `${n}일 동안 읽은 책은 모두 몇 쪽일까요?`, 명: `${n}명이 딴 딸기는 모두 몇 개일까요?`, 상자: `${n}상자에 든 귤은 모두 몇 개일까요?` }[count];
    return {
        q: `${withParticle(what, '이')} ${mean}${unit}이에요. ${tail}`, a: mean * n, unit,
        why: whys(mean * n, [[mean + n, '더했어요. 고르게 한 수가 여러 번 있으니 곱해요.'], [mean, '그 수는 평균이에요. 전체를 구해야 해요.'], [mean * (n - 1), '한 번을 덜 곱했어요. 자료의 수를 다시 보세요.']], `${mean}${unit}씩 고르게 있다고 생각하고 전체를 구해 보세요.`),
        steps: [
            { q: `고르게 하면 ${mean}${unit}씩 몇 번 있는 셈일까요?`, a: n, unit: '번', why: { _: '문제에서 자료의 수를 찾아보세요.' }, exp: `${mean}${unit}씩 ${n}번이에요.` },
            { q: '전체를 구하는 식은 무엇일까요?', choices: r.shuffle([`${mean} × ${n}`, `${mean} + ${n}`, `${mean} - ${n}`]), a: `${mean} × ${n}`, why: { _: '같은 수가 여러 번 있을 때 쓰는 셈을 떠올려 보세요.' }, exp: `${mean} × ${n}을 계산해요.` },
        ],
        exp: `${mean} × ${n} = ${mean * n}이라서 모두 ${mean * n}${unit}이에요.`,
    };
};
const missing = (r) => {
    const { title, unit, names, v, n, sum, mean } = setOf(r, r.int(3, 4));
    const at = r.int(0, n - 1);
    const known = v.filter((_, i) => i !== at);
    const rest = total(known);
    const picture = row(names, v.map((x, i) => (i === at ? '□' : x)));
    return {
        q: `${title}예요. 평균이 ${mean}${unit}일 때 □는 몇 ${unit}일까요?`, a: v[at], unit, pic: picture,
        why: whys(v[at], [[mean, '평균을 그대로 썼어요. 모르는 값이 꼭 평균과 같지는 않아요.'], [sum, '전체의 합이에요. 아는 값을 빼야 해요.'], [rest, '아는 값의 합이에요. 전체에서 이 수를 빼 보세요.'], [Math.abs(mean * (n - 1) - rest), `자료는 □까지 넣어서 세어요. 전체를 다시 구해 보세요.`]], '먼저 평균과 자료의 수로 전체 합을 구하고, 아는 값을 빼요.'),
        steps: [
            { q: '전체의 합은 얼마일까요?', eq: `${mean} × ${n} = □`, a: sum, unit, pic: picture, why: { _: '평균에 자료의 수를 곱해요. □도 자료로 세어요.' }, exp: `전체는 ${sum}${unit}이에요.` },
            { q: '아는 값을 모두 더하면 얼마일까요?', eq: `${known.join(' + ')} = □`, a: rest, unit, pic: picture, why: { _: '□를 뺀 나머지 수를 더해요.' }, exp: `${rest}${unit}이에요. 전체에서 이 수를 빼요.` },
        ],
        exp: `${sum} - ${rest} = ${v[at]}이라서 ${v[at]}${unit}이에요.`,
    };
};
const unknownTower = (h) => towers([5, 3, h], { level: 4, rows: 8 });
const lesson3 = {
    warm: [meanCalc],
    explore: {
        say: '세 줄의 평균이 4개가 되어야 해요. 가는 5개, 나는 3개예요.', q: '다 줄에 블록을 몇 개 쌓으면 될까요? 밀어서 맞춰 보세요.',
        slide: { min: 0, max: 8, start: 1, pic: unknownTower, label: (v) => `다 줄 ${v}개` }, a: 4,
        why: (key) => (Number(key) < 4 ? '점선 아래에 빈 자리가 남아요. 더 쌓아 보세요.' : '점선 위로 넘쳐요. 넘친 블록과 빈 자리의 수를 견주어 보세요.'), exp: '전체가 12개가 되어야 하니까 다 줄은 4개예요.',
    },
    show: [
        { say: '평균이 4이고 3줄이면 고르게 4개씩 3줄이에요. 전체는 12개예요.', pic: towers([4, 4, 4], { level: 4, rows: 5 }), eq: '4 × 3 = 12' },
        { say: '평균에 자료의 수를 곱하면 전체 합이 나와요.', eq: '합 = 평균 × 자료의 수' },
        { say: '평균이 20쪽이고 3일 읽었으면 모두 60쪽이에요. 화요일만 몰라요.', pic: row(['월', '화', '수'], [18, '□', 17]), eq: '20 × 3 = 60' },
        { say: '전체에서 아는 값을 빼면 모르는 값이 나와요. 화요일은 25쪽이에요.', pic: row(['월', '화', '수'], [18, 25, 17]), eq: '60 - (18 + 17) = 25' },
        { say: '다시 평균을 구해서 확인해요. 20이 나오면 맞아요.', eq: '(18 + 25 + 17) ÷ 3 = 20' },
    ],
    make: [sumBack, missing],
    types: ['g5-missing-value:2', 'g5-missing-value:3'],
    remember: '평균 × 자료의 수 = 전체 합이에요. 전체에서 아는 값을 빼요.',
};

// --- 4. 가능성을 말로
const WORDS = ['불가능하다', '~아닐 것 같다', '반반이다', '~일 것 같다', '확실하다'];
const wordOf = (yes, all) => WORDS[yes === 0 ? 0 : yes === all ? 4 : yes * 2 === all ? 2 : yes * 2 < all ? 1 : 3];
const NAMES = { 빨간: ['c', '빨'], 파란: ['soft', '파'] };
// Balls lie in rows of five
const ballItems = (list, x, y, step = 34) => list.flatMap((name, i) => { const [cx, cy] = [x + (i % 5) * step, y + Math.floor(i / 5) * step]; return [circle(cx, cy, 14, NAMES[name][0]), text(cx, cy, NAMES[name][1], { size: 13 })]; });
const bagPic = (list) => { const rows = Math.ceil(list.length / 5); return pic(330, rows * 34 + 24, [rect(75, 8, 180, rows * 34 + 8, 'white'), ...ballItems(list, 97, 29)]); };
const bagOf = (r, red, blue) => r.shuffle([...range(red).map(() => '빨간'), ...range(blue).map(() => '파란')]);
const sayChance = (r) => {
    const word = r.pick(WORDS);
    const [red, blue] = { 불가능하다: () => [0, r.int(4, 8)], '~아닐 것 같다': () => [r.int(1, 2), r.int(6, 8)], 반반이다: () => { const k = r.int(2, 5); return [k, k]; }, '~일 것 같다': () => [r.int(6, 8), r.int(1, 2)], 확실하다: () => [r.int(4, 8), 0] }[word]();
    const want = r.pick(['빨간', '파란']);
    const [yes, no] = want === '빨간' ? [red, blue] : [blue, red];
    const said = want === '빨간' ? '이라고' : '라고';
    const a = wordOf(yes, red + blue);
    const picture = bagPic(bagOf(r, red, blue));
    return {
        q: `주머니에서 구슬 하나를 꺼낼 때 ${want} 구슬이 나올 가능성을 말로 나타내세요.`, choices: WORDS, a, pic: picture,
        why: (response) => {
            if (response === '반반이다') return `${want} 구슬과 다른 구슬의 수가 같은가요? 수를 세어 견주어 보세요.`;
            if (response === '확실하다') return `${want} 구슬이 아닌 구슬은 정말 없나요? 다시 살펴보세요.`;
            if (response === '불가능하다') return `${want} 구슬이 하나도 없나요? 다시 살펴보세요.`;
            if (yes === 0) return `${want} 구슬을 찾아보세요. 하나라도 있나요?`;
            if (no === 0) return `${want} 구슬이 아닌 것을 찾아보세요. 하나라도 있나요?`;
            return `${want} 구슬이 절반보다 많은지, 적은지, 절반인지 세어 보세요.`;
        },
        steps: [
            { q: `${want} 구슬은 몇 개일까요?`, a: yes, unit: '개', pic: picture, why: { _: `'${want[0]}'${said} 적힌 구슬을 세어 보세요.` }, exp: `${yes}개예요.` },
            { q: `${want} 구슬이 아닌 구슬은 몇 개일까요?`, a: no, unit: '개', pic: picture, why: { _: `'${want[0]}'${said} 적히지 않은 구슬을 세어 보세요.` }, exp: yes === 0 ? `${no}개예요. 모두 다른 색이에요.` : no === 0 ? '하나도 없어요. 모두 같은 색이에요.' : `${no}개예요. ${yes === no ? '두 수가 같아요.' : `${want} 구슬이 더 ${yes > no ? '많아요' : '적어요'}.`}` },
        ],
        exp: yes === 0 ? `${want} 구슬이 하나도 없어서 '불가능하다'예요.` : no === 0 ? `모두 ${want} 구슬이라서 '확실하다'예요.` : `${want} 구슬 ${yes}개, 다른 구슬 ${no}개라서 '${a}'예요.`,
    };
};
const orderBags = (r) => {
    const all = r.pick([5, 6, 8, 9]);
    const reds = r.pickN(range(all + 1), 3).sort((a, b) => b - a);
    const mixed = r.shuffle(reds);
    const marks = LABELS.slice(0, 3);
    const a = reds.map((red) => marks[mixed.indexOf(red)]);
    return {
        q: `구슬이 ${all}개씩 든 주머니예요. 빨간 구슬이 나올 가능성이 큰 것부터 차례로 고르세요.`, input: 'order', a,
        choices: mixed.map((red, i) => card(marks[i], 170, 104, ballItems([...range(red).map(() => '빨간'), ...range(all - red).map(() => '파란')], 17, 44))),
        why: (response) => (response === [...a].reverse().join(',') ? '작은 것부터 골랐어요. 큰 것부터 차례로 골라요.' : '세 주머니의 구슬 수는 같아요. 빨간 구슬의 수를 세어 견주어 보세요.'),
        steps: mixed.map((red, i) => ({ q: `${marks[i]} 주머니에 빨간 구슬은 몇 개 있을까요?`, a: red, unit: '개', pic: bagPic([...range(red).map(() => '빨간'), ...range(all - red).map(() => '파란')]), why: { _: "'빨'이라고 적힌 구슬만 세어 보세요." }, exp: `${red}개예요.` })),
        exp: `구슬 수가 같으니 빨간 구슬이 많을수록 가능성이 커요. ${reds.join('개, ')}개 순서예요.`,
    };
};
const scaleLine = (shown) => pic(330, 96, [line(30, 40, 300, 40), ...WORDS.flatMap((word, i) => [circle(30 + i * 67.5, 40, 5, 'dark'), ...(shown ? [text(30 + i * 67.5 + (i === 0 ? 8 : i === 4 ? -8 : 0), i % 2 ? 18 : 62, word, { size: 13 })] : [])]), text(38, 86, '가능성이 작다', { size: 12, anchor: 'start' }), text(300, 86, '가능성이 크다', { size: 12, anchor: 'end' })]);
const lesson4 = {
    warm: [{ q: '구슬은 모두 몇 개이고, 그 절반은 몇 개일까요? 절반의 수를 쓰세요.', a: 4, unit: '개', pic: bagPic(['빨간', '파란', '파란', '빨간', '파란', '빨간', '빨간', '파란']), why: { 8: '8은 전체의 수예요. 절반은 둘로 똑같이 나눈 수예요.', _: '전체를 세고 둘로 똑같이 나누어요.' }, exp: '8개의 절반은 4개예요.' }],
    explore: {
        say: '주머니를 보지 않고 구슬 하나를 꺼내요.', q: '어느 색 구슬이 나올 것 같나요?', pic: bagPic(['빨간', '빨간', '파란', '빨간', '빨간', '빨간', '빨간']),
        choices: ['빨간 구슬', '파란 구슬', '두 색이 똑같아요'], a: '빨간 구슬', why: { '두 색이 똑같아요': '색이 두 가지라고 해서 똑같지는 않아요. 구슬의 수를 세어 보세요.', _: '빨간 구슬과 파란 구슬의 수를 세어 견주어 보세요.' }, exp: '빨간 구슬이 훨씬 많아서 빨간 구슬이 나올 것 같아요.',
    },
    show: [
        { say: '어떤 일이 일어나길 기대할 수 있는 정도를 가능성이라고 해요. 다섯 가지 말로 나타내요.', pic: scaleLine(true) },
        { say: '절대로 일어나지 않으면 불가능하다고 해요. 여기서 빨간 구슬은 나올 수 없어요.', pic: bagPic(['파란', '파란', '파란', '파란', '파란']) },
        { say: '반드시 일어나면 확실하다고 해요. 여기서는 언제나 빨간 구슬이 나와요.', pic: bagPic(['빨간', '빨간', '빨간', '빨간', '빨간']) },
        { say: '일어날 때와 아닐 때가 똑같으면 반반이에요. 빨간 구슬과 파란 구슬의 수가 같아요.', pic: bagPic(['빨간', '파란', '파란', '빨간', '빨간', '파란']) },
        { say: '절반보다 많으면 ~일 것 같다, 절반보다 적으면 ~아닐 것 같다고 해요.', pic: pic(330, 90, [rect(5, 6, 155, 78, 'white'), rect(170, 6, 155, 78, 'white'), ...ballItems(['빨간', '빨간', '빨간', '빨간', '파란'], 23, 28, 30), ...ballItems(['빨간', '파란', '파란', '파란', '파란'], 188, 28, 30), text(82, 66, '빨간 구슬일 것 같다', { size: 13 }), text(248, 66, '빨간 구슬은 아닐 것 같다', { size: 12 })]) },
        { say: '두 가지 일이 있어도 늘 반반은 아니에요. 내일 눈이 올지 안 올지는 계절에 따라 달라요.' },
    ],
    make: [sayChance, orderBags],
    types: ['g5-chance:1'],
    remember: '가능성은 불가능하다, ~아닐 것 같다, 반반이다, ~일 것 같다, 확실하다로 말해요.',
};

// --- 5. 가능성을 수로
const NUMBERS = ['0', '1/2', '1'];
const EVENTS = [
    ['동전을 던질 때 그림 면이 나올 가능성', 1, '그림 면과 숫자 면이 하나씩 있어요.'], ['주사위를 굴릴 때 홀수가 나올 가능성', 1, '홀수는 1, 3, 5로 3개, 짝수도 3개예요.'], ['주사위를 굴릴 때 3 이하의 수가 나올 가능성', 1, '3 이하는 1, 2, 3으로 6개 가운데 3개예요.'],
    ['주사위를 굴릴 때 0이 나올 가능성', 0, '주사위에는 1부터 6까지만 있어요.'], ['주사위를 굴릴 때 9가 나올 가능성', 0, '주사위에는 1부터 6까지만 있어요.'], ['주사위를 굴릴 때 1 이상의 수가 나올 가능성', 2, '주사위의 모든 수는 1 이상이에요.'], ['주사위를 굴릴 때 10보다 작은 수가 나올 가능성', 2, '주사위의 모든 수는 10보다 작아요.'],
    ['월요일 다음 날이 화요일일 가능성', 2, '월요일 다음 날은 언제나 화요일이에요.'], ['3월이 40일까지 있을 가능성', 0, '3월은 언제나 31일까지 있어요.'], ['수 카드 1, 2, 3, 4에서 한 장을 뽑을 때 짝수일 가능성', 1, '짝수는 2, 4로 4장 가운데 2장이에요.'],
];
const TALK = ['불가능하다', '반반이다', '확실하다'];
const eventNumber = (r) => {
    const [event, v, because] = r.pick(EVENTS);
    return {
        q: `${withParticle(event, '을')} 수로 나타내세요.`, choices: NUMBERS, a: NUMBERS[v],
        why: { 0: '0은 절대로 일어나지 않는 일이에요. 이 일이 일어나는 때가 정말 없나요?', '1/2': '1/2은 일어날 때와 아닐 때가 똑같은 일이에요. 하나씩 세어 보세요.', 1: '1은 반드시 일어나는 일이에요. 일어나지 않을 때도 있는지 생각해 보세요.' },
        steps: [
            { q: '이 일은 어떤 말로 나타낼 수 있을까요?', choices: TALK, a: TALK[v], why: { _: '일어나는 때와 일어나지 않는 때를 모두 적어 보세요.' }, exp: `${because} 그래서 '${TALK[v]}'예요.` },
            { q: "'불가능하다'는 0, '확실하다'는 1이에요. '반반이다'는 얼마일까요?", choices: ['1/2', '2', '1/4'], a: '1/2', why: { _: '0과 1의 한가운데 있는 수예요.' }, exp: '0과 1의 가운데인 1/2이에요.' },
        ],
        exp: `${because} '${TALK[v]}'를 수로 나타내면 ${NUMBERS[v]}이에요.`,
    };
};
const wheel = (n, count, paint = false) => pic(330, 170, [...pie(165, 85, 76, n, paint ? { paint: true } : { filled: count }), circle(165, 85, 5, 'dark')]);
const wheelNumber = (r) => {
    const n = r.pick([4, 6, 8, 10]);
    const v = r.int(0, 2);
    const count = (n * v) / 2;
    const isWhite = r.bool();
    const at = isWhite ? 2 - v : v;
    const place = isWhite ? '흰 곳' : '색칠한 곳';
    return {
        q: `화살을 돌릴 때 ${place}에 멈출 가능성을 수로 나타내세요.`, choices: NUMBERS, a: NUMBERS[at], pic: wheel(n, count),
        why: { 0: `0은 멈출 ${place}이 하나도 없을 때예요. 회전판을 다시 보세요.`, '1/2': '1/2은 색칠한 칸과 흰 칸의 수가 같을 때예요. 칸을 세어 보세요.', 1: `1은 모든 칸이 ${place}일 때예요. 회전판을 다시 보세요.` },
        steps: [
            { q: `${n}칸 가운데 ${place}은 몇 칸일까요?`, a: (n * at) / 2, unit: '칸', pic: wheel(n, count), why: { _: isWhite ? '색을 칠하지 않은 칸을 세어 보세요.' : '색을 칠한 칸을 세어 보세요.' }, exp: `${(n * at) / 2}칸이에요.` },
            { q: '이 가능성을 말로 나타내면 무엇일까요?', choices: TALK, a: TALK[at], pic: wheel(n, count), why: { _: `${place}이 하나도 없는지, 절반인지, 전부인지 보세요.` }, exp: `'${TALK[at]}'예요.` },
        ],
        exp: `${place}이 ${n}칸 가운데 ${(n * at) / 2}칸이라 '${TALK[at]}'예요. 수로는 ${NUMBERS[at]}이에요.`,
    };
};
const numberScale = pic(330, 84, [line(40, 40, 290, 40), ...TALK.flatMap((word, i) => [line(40 + i * 125, 33, 40 + i * 125, 47), text(40 + i * 125, 17, NUMBERS[i], { size: 17, bold: true }), text(40 + i * 125, 66, word, { size: 14 })])]);
const lesson5 = {
    warm: [sayChance],
    explore: {
        say: '회전판이 8칸이에요. 칠한 곳에 멈출 가능성과 흰 곳에 멈출 가능성을 똑같게 만들어요.', q: '몇 칸을 칠하면 될까요? 회전판을 칠해 보세요.', input: 'parts', a: range(4), pic: wheel(8, 0, true),
        why: (key) => { const k = key.split(',').filter(Boolean).length; return k < 4 ? '흰 곳이 더 많아요. 더 칠해 보세요.' : k > 4 ? '칠한 곳이 더 많아요. 조금 지워 보세요.' : '칠한 칸과 흰 칸의 수를 견주어 보세요.'; }, exp: '4칸을 칠하면 칠한 곳과 흰 곳이 똑같아요. 가능성은 반반이에요.',
    },
    show: [
        { say: '가능성을 0부터 1까지의 수로 나타낼 수 있어요.', pic: numberScale },
        { say: '칠한 곳이 하나도 없어요. 칠한 곳에 멈추는 것은 불가능하니까 0이에요.', pic: wheel(6, 0), eq: '불가능하다 → 0' },
        { say: '6칸 가운데 3칸이 칠해져 있어요. 반반이니까 1/2이에요.', pic: wheel(6, 3), eq: '반반이다 → 1/2' },
        { say: '모두 칠해져 있어요. 반드시 칠한 곳에 멈추니까 1이에요.', pic: wheel(6, 6), eq: '확실하다 → 1' },
        { say: '주사위에서 짝수는 2, 4, 6이에요. 여섯 수 가운데 세 수니까 짝수가 나올 가능성은 1/2이에요.' },
    ],
    make: [wheelNumber, eventNumber],
    types: ['g5-chance:2', 'g5-spinner:2'],
    remember: '불가능하면 0, 반반이면 1/2, 확실하면 1로 나타내요.',
};

// --- 6. 자료로 가능성 예상하기
// Results of an experiment as bars: [name, count, fill]. half draws the dashed line of half the tries.
const resultBars = (list, max, { half } = {}) => pic(330, list.length * 34 + (half ? 34 : 12), [
    ...list.flatMap(([name, count, fill], i) => [text(84, 23 + i * 34, name, { size: 14, anchor: 'end' }), rect(92, 10 + i * 34, (count * 200) / max, 26, fill), text(98 + (count * 200) / max, 23 + i * 34, `${count}번`, { size: 14, anchor: 'start' })]),
    line(92, 4, 92, list.length * 34 + 8),
    ...(half ? [line(92 + (half * 200) / max, 4, 92 + (half * 200) / max, list.length * 34 + 8, 'help'), text(92 + (half * 200) / max, list.length * 34 + 21, `절반 ${half}번`, { size: 13 })] : []),
]);
const DRAWS = [[5, 5], [13, 7], [22, 8], [31, 9]];
const drawBars = (k) => { const [red, blue] = k ? DRAWS[k - 1] : [0, 0]; return resultBars([['빨간 구슬', red, 'c'], ['파란 구슬', blue, 'soft']], 40); };
const TRIALS = [
    { told: (n) => `회전판을 ${n}번 돌린 결과예요. 한 번 더 돌릴 때 멈출`, what: '색', names: ['주황', '초록', '보라'], fills: ['a', 'b', 'd'] },
    { told: (n) => `주머니에서 구슬을 하나 꺼내 색을 보고 다시 넣기를 ${n}번 했어요. 한 번 더 꺼낼 때 나올`, what: '색', names: ['빨강', '파랑', '초록'], fills: ['c', 'soft', 'b'] },
    { told: (n) => `상자에서 제비를 뽑고 다시 넣기를 ${n}번 했어요. 한 번 더 뽑을 때 나올`, what: '것', names: ['사탕', '젤리', '과자'], fills: ['a', 'b', 'd'] },
];
const predict = (r) => {
    const { told, what, names, fills } = r.pick(TRIALS);
    const counts = r.until(() => { const [x, y] = [r.int(4, 28), r.int(4, 28)]; return [x, y, 40 - x - y]; }, (v) => { const [x, y, z] = [...v].sort((a, b) => a - b); return x >= 3 && y - x >= 6 && z - y >= 6; });
    const isMost = r.bool();
    const best = isMost ? Math.max(...counts) : Math.min(...counts);
    const a = names[counts.indexOf(best)];
    const picture = resultBars(names.map((name, i) => [name, counts[i], fills[i]]), 40);
    const [size, often] = isMost ? ['큰', '많이'] : ['작은', '적게'];
    return {
        q: `${told(40)} 가능성이 가장 ${size} ${what}은 무엇일까요?`, choices: names, a, pic: picture,
        why: Object.fromEntries(names.filter((name) => name !== a).map((name) => [name, `${name}: ${counts[names.indexOf(name)]}번 나왔어요. 더 ${often} 나온 것이 있는지 막대를 견주어 보세요.`])),
        steps: [
            { q: `가장 ${often} 나온 것은 몇 번 나왔을까요?`, a: best, unit: '번', pic: picture, why: { _: `가장 ${isMost ? '긴' : '짧은'} 막대 옆의 수를 읽어요.` }, exp: `${withParticle(a, '이')} ${best}번으로 가장 ${often} 나왔어요.` },
            { q: `${often} 나온 것은 다음에 나올 가능성이 어떨까요?`, choices: r.shuffle(['큰 편이에요', '작은 편이에요']), a: `${size} 편이에요`, why: { _: '자주 나온 일일수록 다음에도 일어날 가능성이 크다고 예상해요.' }, exp: `그래서 ${withParticle(a, '을')} 골라요.` },
        ],
        exp: `${withParticle(a, '이')} ${best}번으로 가장 ${often} 나와서 가능성이 가장 ${isMost ? '크다' : '작다'}고 예상해요.`,
    };
};
const judge = (r) => {
    const isBox = r.bool();
    const all = isBox ? 30 : 40;
    const kind = r.int(0, 2);
    const [low, high] = isBox ? r.pick([[4, 14], [5, 17], [6, 18], [7, 19], [3, 15]]) : r.pick([[10, 30], [12, 28], [8, 32], [13, 27], [11, 29]]);
    const near = isBox ? r.pick([[14, 15], [10, 11], [12, 12], [16, 15]]) : r.pick([[20, 20], [21, 19], [19, 21]]);
    const [x, y] = [[high, low], [low, high], near][kind];
    const choices = isBox ? ['가 상자', '나 상자', '두 상자가 비슷해요'] : ['민지', '준호', '두 사람에게 비슷해요'];
    const picture = isBox ? resultBars([['가 상자', x, 'a'], ['나 상자', y, 'b']], all) : resultBars([['주황', x, 'a'], ['초록', y, 'b']], all);
    const alike = kind === 2;
    const [big, small] = [Math.max(x, y), Math.min(x, y)];
    const more = choices[kind];
    return {
        q: isBox ? '두 상자에서 제비를 뽑고 다시 넣기를 30번씩 했어요. 그래프는 당첨이 나온 수예요. 당첨되려면 어느 상자를 고르는 것이 좋을까요?' : '회전판이 주황에 멈추면 민지가, 초록에 멈추면 준호가 1점을 얻어요. 40번 돌린 결과를 보면 누구에게 유리할까요?',
        choices, a: more, pic: picture,
        why: Object.fromEntries(choices.map((name, i) => [name, i === 2 ? `${big}번과 ${small}번은 차이가 커요. 비슷하다고 보기 어려워요.` : alike ? `${x}번과 ${y}번은 거의 같아요. 한쪽이 좋다고 말하기 어려워요.` : '더 적게 나온 쪽이에요. 막대의 길이를 견주어 보세요.']).filter(([name]) => name !== more)),
        steps: [
            { q: '두 막대의 수는 몇 번 차이가 날까요?', eq: `${big} - ${small} = □`, a: big - small, unit: '번', pic: picture, why: { _: '큰 수에서 작은 수를 빼요.' }, exp: `${big - small}번 차이가 나요.` },
            { q: `${all}번 해서 ${big - small}번 차이가 났어요. 두 가능성은 어떻다고 예상할까요?`, choices: r.shuffle(['비슷해요', '한쪽이 더 커요']), a: alike ? '비슷해요' : '한쪽이 더 커요', pic: picture, why: { _: '두 막대의 길이가 거의 같은지, 눈에 띄게 다른지 보세요.' }, exp: alike ? '거의 같으니 가능성도 비슷하다고 예상해요.' : '차이가 크니 자주 나온 쪽의 가능성이 더 크다고 예상해요.' },
        ],
        exp: alike ? `${x}번과 ${y}번으로 거의 같아서 ${isBox ? '어느 상자를 골라도' : '두 사람에게'} 비슷하다고 판단해요.` : isBox ? `당첨이 더 자주 나온 ${withParticle(more, '을')} 고르는 것이 좋아요. 그래도 꼭 당첨되는 것은 아니에요.` : `${big}번 나온 색의 가능성이 더 커서 ${more}에게 유리하다고 판단해요.`,
    };
};
const whichWheel = (r) => {
    const cells = r.pick([2, 4, 6]);
    const hit = cells * 5 + r.int(-2, 2);
    const marks = LABELS.slice(0, 3);
    const order = r.shuffle([2, 4, 6]);
    const a = marks[order.indexOf(cells)];
    const picture = resultBars([['색칠한 곳', hit, 'soft'], ['흰 곳', 40 - hit, 'white']], 40, { half: 20 });
    const [often, part2] = { 2: ['훨씬 적어요', '절반보다 적어요'], 4: ['비슷해요', '절반이에요'], 6: ['훨씬 많아요', '절반보다 많아요'] }[cells];
    return {
        q: '세 회전판 가운데 하나를 40번 돌린 결과예요. 어느 회전판을 돌렸을 가능성이 가장 클까요?', a, pic: picture,
        choices: order.map((n, i) => card(marks[i], 130, 130, [...pie(65, 70, 52, 8, { filled: n }), circle(65, 70, 4, 'dark')])),
        why: Object.fromEntries(marks.filter((mark) => mark !== a).map((mark) => [mark, `${mark} 회전판은 8칸 가운데 ${order[marks.indexOf(mark)]}칸이 색칠되어 있어요. 색칠한 곳에 ${hit}번 멈춘 결과와 어울릴까요?`])),
        steps: [
            { q: `색칠한 곳에 멈춘 ${hit}번은 40번의 절반과 견주면 어떨까요?`, choices: ['훨씬 적어요', '비슷해요', '훨씬 많아요'], a: often, pic: picture, why: { _: '40번의 절반은 20번이에요. 빨간 점선과 막대의 끝을 견주어 보세요.' }, exp: `절반인 20번과 견주면 ${often}.` },
            { q: '그러면 색칠한 칸은 전체 칸의 얼마쯤일까요?', choices: ['절반보다 적어요', '절반이에요', '절반보다 많아요'], a: part2, why: { _: '색칠한 칸이 많을수록 색칠한 곳에 자주 멈춰요.' }, exp: `색칠한 칸이 ${part2.replace('적어요', '적은').replace('많아요', '많은').replace('이에요', '인')} 회전판을 찾아요.` },
        ],
        exp: `색칠한 곳에 ${hit}번 멈춰서, 8칸 가운데 ${cells}칸이 색칠된 ${a} 회전판일 가능성이 가장 커요.`,
    };
};
const lesson6 = {
    warm: [wheelNumber],
    explore: {
        say: '속이 보이지 않는 주머니에 구슬이 10개 있어요. 하나를 꺼내 색을 적고 다시 넣어요.', q: '40번까지 꺼내 보세요. 주머니에 어느 색 구슬이 더 많을 것 같나요?',
        tap: { label: '10번 더 꺼내기', n: 4, pic: drawBars }, choices: ['빨간 구슬', '파란 구슬', '두 색이 비슷해요'], a: '빨간 구슬',
        why: { '파란 구슬': '파란 구슬은 40번 가운데 9번만 나왔어요. 막대를 다시 견주어 보세요.', '두 색이 비슷해요': '처음 10번은 같았어요. 40번까지 꺼낸 결과도 비슷한가요?' }, exp: '빨간 구슬이 훨씬 자주 나와서 더 많을 것 같아요. 꺼내 본 결과로 예상한 거예요.',
    },
    show: [
        { say: '주머니 속을 볼 수 없어도 여러 번 꺼낸 결과를 적으면 가능성을 예상할 수 있어요.', pic: pic(330, 84, table(35, 8, [80, 90, 90], 34, [['색', '빨강', '파랑'], ['나온 수', '31번', '9번']])) },
        { say: '빨간 구슬이 40번의 절반보다 훨씬 많이 나왔어요. 다음에도 빨간 구슬일 것 같다고 예상해요.', pic: resultBars([['빨간 구슬', 31, 'c'], ['파란 구슬', 9, 'soft']], 40, { half: 20 }) },
        { say: '예상이 언제나 맞지는 않아요. 파란 구슬도 9번 나왔으니 다음에 파란 구슬이 나올 수도 있어요.', pic: resultBars([['빨간 구슬', 31, 'c'], ['파란 구슬', 9, 'soft']], 40) },
        { say: '동전을 몇 번만 던지면 우연히 한쪽이 많을 수 있어요. 많이 해 볼수록 더 믿을 만해요.', pic: pic(330, 118, table(35, 8, [90, 85, 85], 34, [['던진 수', '그림 면', '숫자 면'], ['4번', '3번', '1번'], ['100번', '52번', '48번']], true)) },
        { say: '예상은 고를 때 도움이 돼요. 30번씩 뽑아 당첨이 더 자주 나온 나 상자가 좋아요.', pic: resultBars([['가 상자', 5, 'a'], ['나 상자', 18, 'b']], 30) },
    ],
    make: [predict, judge, whichWheel],
    remember: '여러 번 해서 자주 나온 일은 다음에도 일어날 가능성이 커요. 그래도 꼭 일어나는 것은 아니에요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6];
