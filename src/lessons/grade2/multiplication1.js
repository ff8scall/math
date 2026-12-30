import { bundlePic, circle, line, mixChoices, pic, range, rect, strip, text, withParticle } from '../kit.js';
import { hopsPic } from './pics1.js';

const FOOD = [['사탕', '🍬', '봉지'], ['딸기', '🍓', '접시'], ['쿠키', '🍪', '봉지'], ['귤', '🍊', '바구니'], ['밤', '🌰', '바구니']];
const repeat = (n, times) => range(times).map(() => n).join(' + ');
const multiples = (each, count) => range(count, 1).map((i) => i * each);
const pair = (r, [low, high], [few, many], most = 40) => r.until(() => [r.int(low, high), r.int(few, many)], ([a, b]) => a !== b && a * b <= most && a * b !== a + b);
const lastHops = (each, count) => hopsPic([...multiples(each, count).slice(Math.max(0, count - 5), -1), '?']);

// --- 1. 묶어 세기
const countGroups = (r) => {
    const [name, icon] = r.pick(FOOD);
    const [each, count] = pair(r, [2, 6], [3, 6], 30);
    const total = each * count;
    return {
        q: `묶어 세어 보세요. ${withParticle(name, '은')} 모두 몇 개일까요?`, pic: bundlePic({ total, each, made: count, icon }), a: total, unit: '개',
        why: {
            [each + count]: `${each}과 ${count}을 더했어요. ${each}개씩 ${count}묶음이니 ${each}을 ${count}번 세어요.`,
            [count]: `${count}은 묶음의 수예요. ${withParticle(name, '이')} 모두 몇 개인지 세어요.`,
            [each]: '한 묶음만 세었어요. 다른 묶음도 이어서 세어요.',
            [total - each]: '한 묶음을 빠뜨렸어요. 묶음을 짚으며 다시 세어 보세요.',
            [total + each]: '한 묶음을 더 세었어요. 묶음을 짚으며 다시 세어 보세요.',
            _: `${each}씩 뛰어 세어 보세요. ${multiples(each, 2).join(', ')}, 그다음은?`,
        },
        steps: [
            { q: '한 묶음에 몇 개씩 있나요?', a: each, unit: '개', why: { [count]: '그것은 묶음의 수예요. 한 묶음 안을 세어요.', _: '색칠한 묶음 하나만 보고 세어 보세요.' }, exp: `한 묶음에 ${each}개예요.` },
            { q: '몇 묶음인가요?', a: count, unit: '묶음', why: { [each]: '그것은 한 묶음 안의 개수예요. 묶음을 세어요.', _: '색칠한 묶음을 하나씩 짚어 보세요.' }, exp: `${each}개씩 ${count}묶음이에요.` },
            { q: `${each}씩 뛰어 세고 있어요. ?는 얼마일까요?`, pic: lastHops(each, count), a: total, why: { _: `바로 앞의 수에 ${each}을 더해 보세요.` }, exp: `${multiples(each, count).join(', ')}이에요.` },
        ],
        exp: `${each}씩 ${count}번 세면 ${multiples(each, count).join(', ')}. 모두 ${total}개예요.`,
    };
};
const howManyGroups = (r) => {
    const [name, icon] = r.pick(FOOD);
    const [each, count] = pair(r, [2, 5], [3, 7], 28);
    const total = each * count;
    return {
        q: `${name} ${total}개를 ${each}개씩 묶으면 몇 묶음이 될까요?`, pic: bundlePic({ total, each, icon }), a: count, unit: '묶음',
        why: {
            [each]: `${each}은 한 묶음 안의 개수예요. 묶음이 몇 개인지 세어요.`,
            [total]: `${total}은 전체 개수예요. 묶음의 수를 찾아요.`,
            [total - each]: '한 묶음을 빼고 남은 개수예요. 몇 묶음인지 세어요.',
            [count - 1]: '한 묶음이 더 있어요. 남은 것이 없는지 보세요.',
            [count + 1]: '한 묶음을 더 세었어요. 다시 짚어 보세요.',
            _: `${each}개씩 손가락으로 묶으며 세어 보세요.`,
        },
        steps: [
            { q: '두 묶음을 만들었어요. 지금까지 몇 개를 묶었나요?', pic: bundlePic({ total, each, icon, made: 2 }), a: each * 2, unit: '개', why: { 2: '묶음이 아니라 개수를 세어요.', _: '색칠한 두 묶음 안의 것을 모두 세어요.' }, exp: `${each}개씩 2묶음이면 ${each * 2}개예요.` },
            { q: '모두 묶었어요. 몇 묶음인가요?', pic: bundlePic({ total, each, icon, made: count }), a: count, unit: '묶음', why: { [each]: '그것은 한 묶음 안의 개수예요.', _: '색칠한 묶음을 하나씩 짚으며 세어 보세요.' }, exp: `${each}개씩 ${count}묶음이에요.` },
        ],
        exp: `${multiples(each, count).join(', ')}. ${each}씩 ${count}번 세었으니 ${count}묶음이에요.`,
    };
};

const lesson1 = {
    warm: [{ q: '2씩 뛰어 세고 있어요. ?는 얼마일까요?', pic: hopsPic([2, 4, 6, 8, '?']), a: 10, why: { 9: '1만큼 뛰었어요. 2씩 뛰어요.', 12: '두 번 뛰었어요. 8에서 한 번만 뛰어요.', _: '8보다 2만큼 더 큰 수를 찾아요.' }, exp: '8보다 2만큼 더 큰 수는 10이에요.' }],
    explore: {
        say: '딸기 12개를 3개씩 묶어 보세요.', q: '3개씩 몇 묶음이 되었나요?',
        tap: { label: '3개씩 묶기', n: 4, pic: (k) => bundlePic({ total: 12, each: 3, made: k, icon: '🍓', perLine: 2 }) }, a: 4, unit: '묶음',
        why: { 3: '3은 한 묶음 안의 개수예요. 묶음을 세어요.', 12: '12는 딸기 전체의 수예요. 묶음을 세어요.', _: '색칠한 묶음을 하나씩 짚어 보세요.' }, exp: '3개씩 4묶음이 되었어요.',
    },
    show: [
        { say: '딸기가 있어요. 하나씩 세면 시간이 오래 걸려요.', pic: bundlePic({ total: 12, each: 6, icon: '🍓' }), eq: '1, 2, 3, 4, 5…' },
        { say: '3개씩 묶으면 4묶음이에요.', pic: bundlePic({ total: 12, each: 3, made: 4, icon: '🍓', perLine: 2 }), eq: '3개씩 4묶음' },
        { say: '3씩 네 번 뛰어 세면 12예요.', pic: hopsPic([3, 6, 9, 12]), eq: '3, 6, 9, 12' },
        { say: '4개씩 묶으면 3묶음이에요. 그래도 모두 12개예요.', pic: bundlePic({ total: 12, each: 4, made: 3, icon: '🍓', perLine: 2 }), eq: '4, 8, 12' },
    ],
    make: [countGroups, howManyGroups],
    types: ['g2-grouping:1'],
    remember: '똑같은 개수씩 묶으면 뛰어 세어 빠르게 셀 수 있어요.',
};

// --- 2. 몇의 몇 배. The short strip above, the long one below made of the same pieces.
const stripsPic = (base, laid, { hasMarks = true, whole = laid } = {}) => {
    const u = Math.min(26, 300 / (base * Math.max(whole, 1)));
    return pic(320, laid ? 84 : 44, [
        ...strip(10, 8, base * u, 28, base, { filled: base, fill: 'c' }),
        ...(laid ? strip(10, 46, base * laid * u, 28, base * laid, { filled: base * laid, fill: 'b' }) : []),
        ...(laid && hasMarks ? range(laid + 1).map((i) => line(10 + i * base * u, 41, 10 + i * base * u, 79, 'bold')) : []),
    ]);
};
const timesOf = (r) => {
    const [base, k] = pair(r, [2, 7], [2, 6], 30);
    const total = base * k;
    return {
        q: `${base}의 ${k}배는 얼마일까요?`, pic: stripsPic(base, 0, { whole: k }), a: total,
        why: {
            [base + k]: `${base}과 ${k}을 더했어요. ${k}배는 ${base}을 ${k}번 더하는 거예요.`,
            [total - base]: `한 번 덜 더했어요. ${base}을 ${k}번 더해요.`,
            [total + base]: `한 번 더 더했어요. ${base}을 ${k}번만 더해요.`,
            [base]: `${base}은 1배예요. ${k}배는 더 커요.`,
            _: `${base}칸 띠를 ${k}번 이어 붙이면 몇 칸일까요?`,
        },
        steps: [
            { q: `${base}의 ${k}배는 ${base}을 몇 번 더한 수일까요?`, a: k, unit: '번', why: { [base]: `${base}은 더하는 수예요. 몇 번 더하는지 찾아요.`, _: '"배" 바로 앞의 수를 보세요.' }, exp: `${k}배니까 ${k}번 더해요.` },
            { q: `띠를 ${k}번 이었어요. 모두 몇 칸일까요?`, eq: `${repeat(base, k)} = □`, pic: stripsPic(base, k), a: total, unit: '칸', why: { _: `${base}씩 뛰어 세어 보세요. ${multiples(base, 2).join(', ')}, 그다음은?` }, exp: `${repeat(base, k)} = ${total}이에요.` },
        ],
        exp: `${base}을 ${k}번 더하면 ${repeat(base, k)} = ${total}이에요.`,
    };
};
const howManyTimes = (r) => {
    const [base, k] = pair(r, [2, 5], [2, 6], 20);
    const total = base * k;
    return {
        q: '초록 띠의 길이는 분홍 띠의 길이의 몇 배일까요?', pic: stripsPic(base, k, { hasMarks: false }), a: k, unit: '배',
        why: {
            [total]: `${total}은 초록 띠의 칸 수예요. 분홍 띠가 몇 번 들어가는지 세어요.`,
            [total - base]: '몇 칸 더 긴지 구했어요. 몇 배인지는 몇 번 들어가는지 세어요.',
            [base]: `${base}은 분홍 띠의 칸 수예요. 이것이 몇 번 들어갈까요?`,
            [k - 1]: '맨 처음 한 번도 함께 세어요.',
            _: `초록 띠를 ${base}칸씩 끊어 보세요.`,
        },
        steps: [
            { q: '분홍 띠는 몇 칸일까요?', a: base, unit: '칸', why: { _: '위에 있는 띠의 칸을 세어 보세요.' }, exp: `분홍 띠는 ${base}칸이에요.` },
            { q: `초록 띠를 ${base}칸씩 끊었어요. 몇 도막일까요?`, pic: stripsPic(base, k), a: k, unit: '도막', why: { [total]: '칸이 아니라 도막을 세어요.', _: '굵은 선과 굵은 선 사이를 한 도막으로 세어요.' }, exp: `분홍 띠가 ${k}번 들어가요.` },
        ],
        exp: `${base}칸을 ${k}번 이으면 초록 띠와 같아서 ${k}배예요.`,
    };
};

const lesson2 = {
    warm: [countGroups],
    explore: {
        say: '분홍 띠와 길이가 같은 조각을 이어 붙여요.', q: '초록 띠에는 조각이 몇 번 들어갔나요?',
        tap: { label: '조각 이어 붙이기', n: 4, pic: (k) => stripsPic(3, k, { whole: 4 }) }, a: 4, unit: '번',
        why: { 12: '12는 칸의 수예요. 조각을 몇 번 붙였는지 세어요.', 3: '3은 한 조각의 칸 수예요. 조각의 수를 세어요.', _: '굵은 선 사이를 한 조각으로 세어 보세요.' }, exp: '3칸 조각을 4번 이어 붙였어요.',
    },
    show: [
        { say: '3개씩 4묶음이에요. 3이 네 번 있어요.', pic: bundlePic({ total: 12, each: 3, made: 4, icon: '🍓', perLine: 2 }), eq: '3개씩 4묶음' },
        { say: '이것을 3의 4배라고 해요.', pic: stripsPic(3, 4), eq: '3씩 4묶음 → 3의 4배' },
        { say: '3의 4배는 3을 네 번 더한 수예요.', pic: stripsPic(3, 4), eq: '3 + 3 + 3 + 3 = 12' },
        { say: '한 번이면 1배, 두 번이면 2배예요.', pic: stripsPic(3, 2, { whole: 4 }), eq: '3의 2배 → 6' },
        { say: '긴 띠가 몇 배인지 알려면 짧은 띠로 끊어 세어요.', pic: stripsPic(4, 3), eq: '12는 4의 3배' },
    ],
    make: [timesOf, howManyTimes],
    remember: '3의 4배는 3을 네 번 더한 수예요.',
};

// --- 3. 곱셈식
const writeProduct = (r) => {
    const [name, icon] = r.pick(FOOD);
    const [each, count] = pair(r, [2, 6], [2, 6], 30);
    const total = each * count;
    const right = `${each} × ${count}`;
    const more = count === each - 1 ? count + 2 : count + 1;
    const wrong = r.shuffle([`${each} + ${count}`, `${each} × ${more}`, `${each} × ${each}`]);
    return {
        q: `${withParticle(name, '이')} 모두 몇 개인지 나타내는 곱셈식을 고르세요.`, pic: bundlePic({ total, each, made: count, icon }), choices: mixChoices(r, right, wrong), a: right,
        why: {
            [`${each} + ${count}`]: `${each}개와 ${count}개를 더한 식이에요. 같은 수를 여러 번 더할 때는 ×를 써요.`,
            [`${each} × ${more}`]: `${each}개씩 ${more}묶음이라는 뜻이에요. 묶음을 다시 세어 보세요.`,
            [`${each} × ${each}`]: `뒤에는 묶음의 수를 써요. 묶음은 몇 개인가요?`,
        },
        steps: [
            { q: '한 묶음에 몇 개씩 있나요? × 앞에 쓸 수예요.', a: each, unit: '개', why: { [count]: '그것은 묶음의 수예요. 한 묶음 안을 세어요.', _: '색칠한 묶음 하나만 세어 보세요.' }, exp: `× 앞에 ${each}을 써요.` },
            { q: '몇 묶음인가요? × 뒤에 쓸 수예요.', a: count, unit: '묶음', why: { [each]: '그것은 한 묶음 안의 개수예요. 묶음을 세어요.', _: '색칠한 묶음을 하나씩 짚어 보세요.' }, exp: `× 뒤에 ${count}을 써요.` },
        ],
        exp: `${each}개씩 ${count}묶음은 ${right}이에요.`,
    };
};
const product = (r) => {
    const [, icon] = r.pick(FOOD);
    const [each, count] = pair(r, [2, 7], [2, 6], 36);
    const total = each * count;
    return {
        q: '곱셈식의 답을 구하세요.', eq: `${each} × ${count} = □`, pic: bundlePic({ total, each, made: count, icon }), a: total,
        why: {
            [each + count]: `더했어요. ${each} × ${count}은 ${each}을 ${count}번 더하는 거예요.`,
            [total - each]: `한 번 덜 더했어요. ${each}을 ${count}번 더해요.`,
            [total + each]: `한 번 더 더했어요. ${each}을 ${count}번만 더해요.`,
            _: `${each}씩 ${count}번 뛰어 세어 보세요.`,
        },
        steps: [
            { q: `${each} × ${count}은 ${each}을 몇 번 더한 것과 같을까요?`, a: count, unit: '번', why: { [each]: '그것은 더하는 수예요. × 뒤의 수를 보세요.', _: '× 뒤의 수가 몇 번인지 알려 줘요.' }, exp: `${each}을 ${count}번 더해요.` },
            { q: '덧셈으로 구하면 얼마일까요?', eq: `${repeat(each, count)} = □`, a: total, why: { _: `${multiples(each, 2).join(', ')}처럼 ${each}씩 뛰어 세어 보세요.` }, exp: `${repeat(each, count)} = ${total}이에요.` },
        ],
        exp: `${repeat(each, count)} = ${total}이라서 ${each} × ${count} = ${total}이에요.`,
    };
};

const lesson3 = {
    warm: [timesOf],
    explore: {
        say: '쿠키가 3개씩 5봉지 있어요.', q: '쿠키가 모두 몇 개인지 구하는 덧셈식은 무엇일까요?', pic: bundlePic({ total: 15, each: 3, made: 5, icon: '🍪' }),
        choices: ['3 + 5', '3 + 3 + 3', '3 + 3 + 3 + 3 + 3'], a: '3 + 3 + 3 + 3 + 3', why: { '3 + 5': '3개와 5개만 더한 식이에요. 봉지마다 3개씩 있어요.', '3 + 3 + 3': '세 봉지만 더했어요. 봉지는 모두 몇 개인가요?' }, exp: '3을 5번 더해요. 이제 더 짧게 쓰는 방법을 배워요.',
    },
    show: [
        { say: '3개씩 5묶음은 3의 5배예요.', pic: bundlePic({ total: 15, each: 3, made: 5, icon: '🍪' }), eq: '3 + 3 + 3 + 3 + 3' },
        { say: '짧게 3 × 5라고 써요. 3 곱하기 5라고 읽어요.', pic: bundlePic({ total: 15, each: 3, made: 5, icon: '🍪' }), eq: '3 × 5' },
        { say: '앞에는 한 묶음의 수, 뒤에는 묶음의 수를 써요.', pic: pic(300, 90, [text(100, 28, '3', { size: 32, bold: true }), text(150, 28, '×', { size: 28 }), text(200, 28, '5', { size: 32, bold: true }), line(100, 48, 78, 62), line(200, 48, 222, 62), text(70, 76, '한 묶음에 3개', { size: 15 }), text(230, 76, '5묶음', { size: 15 })]) },
        { say: '모두 15개예요. 이런 식을 곱셈식이라고 해요.', pic: bundlePic({ total: 15, each: 3, made: 5, icon: '🍪' }), eq: '3 × 5 = 15' },
        { say: '"3 곱하기 5는 15와 같습니다"라고 읽어요. 15는 3과 5의 곱이에요.', eq: '3 × 5 = 15' },
    ],
    make: [writeProduct, product],
    types: ['g2-grouping:2', 'g2-sums-products:2'],
    remember: '3개씩 5묶음은 3 × 5라고 써요.',
};

// --- 4. 여러 가지 곱셈식
const rowsPic = (total, each, hasBands = true) => {
    const rows = Math.ceil(total / each);
    const gap = Math.min(28, Math.floor(200 / rows));
    const w = each * gap + 12;
    const x = (Math.max(w, 200) - w) / 2;
    return pic(Math.max(w, 200), rows * gap + 10, [
        ...(hasBands ? range(rows).map((i) => rect(x + 3, 6 + i * gap, w - 6, gap - 3, 'soft', 'thin')) : []),
        ...range(total).map((i) => circle(x + 6 + ((i % each) + 0.5) * gap, 4.5 + (Math.floor(i / each) + 0.5) * gap, gap * 0.32, 'a')),
    ]);
};
const WAYS = { 8: [2, 4], 10: [2, 5], 12: [2, 3, 4, 6], 14: [2, 7], 15: [3, 5], 16: [2, 4, 8], 18: [2, 3, 6, 9], 20: [4, 5], 24: [3, 4, 6, 8] };
const blankFactor = (r) => {
    const total = Number(r.pick(Object.keys(WAYS)));
    const each = r.pick(WAYS[total]);
    const count = total / each;
    return {
        q: `구슬 ${total}개를 ${each}개씩 묶었어요. 곱셈식의 빈칸을 채우세요.`, eq: `${each} × □ = ${total}`, pic: rowsPic(total, each), a: count,
        why: {
            [total - each]: `빼지 않아요. ${each}씩 몇 번이면 ${total}이 되는지 찾아요.`,
            [total]: `${total}은 전체 수예요. 빈칸에는 묶음의 수를 써요.`,
            ...(each === count ? {} : { [each]: `${each}은 한 묶음의 수예요. 묶음이 몇 개인지 세어요.` }),
            [count - 1]: '한 묶음이 더 있어요. 다시 세어 보세요.',
            [count + 1]: '한 묶음을 더 세었어요. 다시 세어 보세요.',
            _: '색칠한 줄이 몇 줄인지 세어 보세요.',
        },
        steps: [
            { q: '한 줄에 구슬이 몇 개씩 있나요?', a: each, unit: '개', why: { _: '맨 윗줄만 세어 보세요.' }, exp: `한 줄에 ${each}개예요. × 앞의 수와 같아요.` },
            { q: '몇 줄인가요?', a: count, unit: '줄', why: { _: '위에서부터 한 줄씩 짚어 보세요.' }, exp: `${each}개씩 ${count}줄이라서 × 뒤에 ${count}을 써요.` },
        ],
        exp: `${each}개씩 ${count}묶음이라서 ${each} × ${count} = ${total}이에요.`,
    };
};
const pickWays = (r) => {
    const total = r.pick([12, 16, 18, 20, 24]);
    const right = r.shuffle(WAYS[total]).slice(0, 2).map((a) => [a, total / a]);
    const wrong = r.shuffle(range(6, 2).flatMap((a) => range(8, 2).map((b) => [a, b])).filter(([a, b]) => a * b !== total && Math.abs(a * b - total) <= 4)).slice(0, 2);
    const name = ([a, b]) => `${a} × ${b}`;
    const all = r.shuffle([...right, ...wrong]);
    return {
        q: `${total}을 나타내는 곱셈식을 모두 고르세요.`, input: 'pick', choices: all.map(name), a: right.map(name), pic: rowsPic(total, 10, false),
        why: (response) => {
            const bad = wrong.find((one) => response.split(',').includes(name(one)));
            return bad ? `${name(bad)}을 다시 보세요. ${bad[0]}씩 ${bad[1]}번 세면 ${total}이 되나요?` : '하나 더 있어요. 한 묶음의 수가 다른 식도 찾아보세요.';
        },
        steps: all.map(([a, b]) => ({ q: `${a}을 ${b}번 더하면 얼마일까요?`, eq: `${a} × ${b} = □`, a: a * b, pic: rowsPic(a * b, a), why: { [a + b]: `${a}과 ${b}을 더했어요. ${a}을 ${b}번 더해요.`, _: `한 줄에 ${a}개씩 ${b}줄이에요. ${a}씩 뛰어 세어 보세요.` }, exp: `${a} × ${b} = ${a * b}이에요.` })),
        exp: `${right.map((one) => `${name(one)} = ${total}`).join(', ')}이에요.`,
    };
};

const lesson4 = {
    warm: [product],
    explore: {
        say: '구슬 12개를 줄 맞추어 놓아 보세요.', q: '한 줄에 몇 개씩 놓아야 꼭 2줄이 될까요?',
        slide: { min: 2, max: 7, start: 3, pic: (v) => rowsPic(12, v), label: (v) => `한 줄에 ${v}개씩` }, a: 6,
        why: (value) => (Number(value) < 6 ? '2줄보다 많아요. 한 줄에 더 많이 놓아 보세요.' : '두 줄의 개수가 달라요. 똑같이 놓아야 해요.'), exp: '6개씩 2줄이면 12개예요.',
    },
    show: [
        { say: '구슬 12개를 2개씩 묶으면 6묶음이에요.', pic: rowsPic(12, 2), eq: '2 × 6 = 12' },
        { say: '3개씩 묶으면 4묶음이에요.', pic: rowsPic(12, 3), eq: '3 × 4 = 12' },
        { say: '4개씩 묶으면 3묶음이에요.', pic: rowsPic(12, 4), eq: '4 × 3 = 12' },
        { say: '6개씩 묶으면 2묶음이에요.', pic: rowsPic(12, 6), eq: '6 × 2 = 12' },
        { say: '묶는 방법이 달라도 전체는 똑같이 12예요.', eq: '2 × 6    3 × 4\n4 × 3    6 × 2' },
    ],
    make: [blankFactor, pickWays],
    types: ['g2-grouping:3', 'g2-sums-products:3'],
    remember: '묶는 방법을 바꾸면 같은 수도 여러 곱셈식이 돼요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
