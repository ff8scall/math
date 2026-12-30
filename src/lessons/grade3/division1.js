import { bundlePic, mixChoices, pic, plates, range, rect, sharePic, text, things, withParticle } from '../kit.js';

const SWEETS = [['사탕', '🍬', '개'], ['딸기', '🍓', '개'], ['쿠키', '🍪', '개'], ['구슬', '🔵', '개'], ['귤', '🍊', '개']];
const pickPair = (r) => r.until(() => [r.int(2, 9), r.int(2, 9)], ([k, each]) => k !== each);

// --- 1. 똑같이 나누기
const share = (r) => {
    const [name, icon] = r.pick(SWEETS);
    const [k, each] = r.until(() => [r.int(2, 6), r.int(2, 6)], ([a, b]) => a !== b && a * b <= 24);
    const total = k * each;
    return {
        q: `${name} ${total}개를 ${k}명이 똑같이 나누면 한 명이 몇 개씩 받을까요?`,
        eq: `${total} ÷ ${k} = □`, pic: sharePic({ total, k, icon }), a: each, unit: '개',
        why: {
            [total - k]: `${total}에서 ${k}을 뺐어요. 빼지 말고 ${k}명에게 똑같이 나눠 주세요.`,
            [k]: `${k}은 나누어 갖는 사람 수예요. 한 명이 받는 개수를 찾아요.`,
            [total]: `${total}개는 전체예요. ${k}명이 나누어 가지면 더 적어져요.`,
            [total + k]: '더하면 안 돼요. 나누어 가지면 수가 작아져요.',
            _: `한 명에 1개씩 돌아가며 줘 보세요. 한 바퀴에 ${k}개씩 없어져요.`,
        },
        steps: [
            { q: `한 명에 1개씩 주면 모두 몇 개가 없어질까요?`, a: k, unit: '개', pic: sharePic({ total, k, given: 1, icon }), why: { 1: `${k}명 모두에게 1개씩 줘요.`, _: '접시에 놓인 것을 세어 보세요.' }, exp: `${k}명이니까 ${k}개예요.` },
            { q: `한 명에 2개씩 주면 모두 몇 개가 없어질까요?`, a: 2 * k, unit: '개', pic: sharePic({ total, k, given: 2, icon }), why: { _: `${k}개씩 두 번이에요.` }, exp: `${k} × 2 = ${2 * k}이에요.` },
            { q: `${total}개가 모두 없어지려면 한 명에 몇 개씩 줘야 할까요?`, eq: `${k} × □ = ${total}`, a: each, unit: '개', pic: sharePic({ total, k, given: each, icon }), why: { _: '접시 하나에 놓인 것을 세어 보세요.' }, exp: `${k} × ${each} = ${total}이에요.` },
        ],
        exp: `${each}개씩 ${k}명이면 ${each} × ${k} = ${total}이라서 ${total} ÷ ${k} = ${each}이에요.`,
    };
};

const lesson1 = {
    warm: [{ q: '접시 3개에 딸기가 2개씩 있어요. 모두 몇 개일까요?', pic: pic(330, 90, plates(5, 10, 320, 3, 2, { icon: '🍓', size: 26 })), eq: '2 × 3 = □', a: 6, unit: '개', why: { 5: '2와 3을 더했어요. 2개씩 3접시니까 2를 3번 더해요.', _: '2, 4, 6. 2씩 세 번 뛰어 세어 보세요.' }, exp: '2 × 3 = 6이에요.' }],
    explore: {
        say: '사탕 12개를 친구 3명에게 똑같이 나눠 주세요.', q: '한 명이 사탕을 몇 개씩 받았나요?',
        tap: { label: '한 명에 1개씩 주기', n: 4, pic: (n) => sharePic({ total: 12, k: 3, given: n, plateLabel: (i) => ['민지', '준호', '서아'][i] }) },
        a: 4, unit: '개', why: { 12: '12개는 전체 사탕이에요. 접시 하나만 세어 보세요.', 3: '3은 친구 수예요. 접시 하나에 있는 사탕을 세어 보세요.', _: '접시 하나에 놓인 사탕을 세어 보세요.' },
        exp: '세 명이 모두 4개씩 받았어요.',
    },
    show: [
        { say: '사탕이 12개 있어요. 3명이 똑같이 나눠 가져요.', pic: sharePic({ total: 12, k: 3 }) },
        { say: '한 명에 1개씩 돌아가며 줘요. 한 바퀴에 3개가 없어져요.', pic: sharePic({ total: 12, k: 3, given: 1 }), eq: '3개' },
        { say: '네 바퀴를 돌면 12개가 모두 없어져요.', pic: sharePic({ total: 12, k: 3, given: 4 }), eq: '3 × 4 = 12' },
        { say: '한 명이 4개씩 받았어요. 이것을 나눗셈식으로 써요.', pic: sharePic({ total: 12, k: 3, given: 4 }), eq: '12 ÷ 3 = 4' },
        { say: '12 나누기 3은 4와 같습니다, 라고 읽어요. 4를 몫이라고 해요.', eq: '전체 ÷ 사람 수 = 한 명의 몫' },
    ],
    make: [share],
    types: ['g3-share:1', 'g3-share:2'],
    remember: '똑같이 나누면 전체 ÷ 사람 수 = 한 명이 받는 개수예요.',
};

// --- 2. 묶어서 덜어 내기
const bundle = (r) => {
    const [name, icon] = r.pick(SWEETS);
    const [n, each] = r.until(() => [r.int(2, 7), r.int(2, 6)], ([a, b]) => a !== b && a * b <= 30);
    const total = n * each;
    const chain = `${total}${range(n).map(() => ` - ${each}`).join('')} = 0`;
    return {
        q: `${name} ${total}개를 한 봉지에 ${each}개씩 담으면 봉지는 몇 개 필요할까요?`,
        eq: `${total} ÷ ${each} = □`, pic: bundlePic({ total, each, icon }), a: n, unit: '개',
        why: {
            [total - each]: `한 봉지만 덜어 냈어요. 0개가 될 때까지 ${each}개씩 덜어 내요.`,
            [n - 1]: '마지막 봉지까지 세었나요? 하나도 남지 않아야 해요.',
            [n + 1]: '한 번 더 세었어요. 묶음을 하나씩 짚으며 세어 보세요.',
            // Last, so that it wins when it is also one more or one less than the answer
            [each]: `${each}은 한 봉지에 담는 개수예요. 봉지가 몇 개인지 세어요.`,
            _: `${each}개씩 묶으며 몇 묶음인지 세어 보세요.`,
        },
        steps: [
            { q: `한 봉지를 담으면 몇 개가 남을까요?`, eq: `${total} - ${each} = □`, a: total - each, unit: '개', pic: bundlePic({ total, each, icon, made: 1 }), why: { _: '색칠한 한 묶음을 빼고 세어 보세요.' }, exp: `${total} - ${each} = ${total - each}이에요.` },
            { q: '하나도 남지 않을 때까지 묶었어요. 모두 몇 묶음일까요?', a: n, unit: '묶음', pic: bundlePic({ total, each, icon, made: n }), why: { [each]: '한 묶음 안의 개수예요. 묶음의 수를 세어요.', _: '색칠한 묶음을 하나씩 짚으며 세어 보세요.' }, exp: `${each}개씩 ${n}묶음이에요.` },
        ],
        exp: `${chain}. ${n}번 덜어 냈으니 ${total} ÷ ${each} = ${n}이에요.`,
    };
};

const lesson2 = {
    warm: [share],
    explore: {
        say: '이번에는 사탕을 3개씩 봉지에 담아 보세요.', q: '봉지는 모두 몇 개가 되었나요?',
        tap: { label: '3개씩 봉지에 담기', n: 4, pic: (n) => bundlePic({ total: 12, each: 3, made: n, perLine: 2 }) },
        a: 4, unit: '개', why: { 3: '3은 한 봉지에 든 개수예요. 봉지의 수를 세어요.', 12: '12개는 사탕의 수예요. 봉지의 수를 세어요.', _: '색칠한 묶음의 수를 세어 보세요.' },
        exp: '3개씩 4봉지가 되었어요.',
    },
    show: [
        { say: '사탕 12개를 3개씩 덜어 내요.', pic: bundlePic({ total: 12, each: 3, perLine: 2 }) },
        { say: '한 번 덜어 내면 9개가 남아요.', pic: bundlePic({ total: 12, each: 3, made: 1, perLine: 2 }), eq: '12 - 3 = 9' },
        { say: '네 번 덜어 내면 하나도 남지 않아요.', pic: bundlePic({ total: 12, each: 3, made: 4, perLine: 2 }), eq: '12 - 3 - 3 - 3 - 3 = 0' },
        { say: '3씩 4번 덜어 낼 수 있어요. 이것도 나눗셈이에요.', pic: bundlePic({ total: 12, each: 3, made: 4, perLine: 2 }), eq: '12 ÷ 3 = 4' },
        { say: '똑같이 나누기의 4는 한 명이 받는 개수예요. 묶어 덜어 내기의 4는 묶음의 수예요.', eq: '전체 ÷ 한 묶음 = 묶음의 수' },
    ],
    make: [bundle],
    types: ['g3-take-away:1', 'g3-take-away:2'],
    remember: '같은 개수씩 덜어 내면 전체 ÷ 한 묶음의 개수 = 묶음의 수예요.',
};

// --- 3. 곱셈과 나눗셈은 짝
const grid = (rows, cols, icon = '🍓') => pic(cols * 28 + 10, rows * 28 + 8, things(5, 4, rows * cols, { perRow: cols, icon }), { px: Math.min(cols * 34, Math.round((250 * (cols * 28 + 10)) / (rows * 28 + 8))) });
// The same rows with a band around each row 
const banded = (rows, cols) => {
    const plain = grid(rows, cols);
    const bands = range(rows).map((i) => rect(4, 5 + i * 28, cols * 28 + 2, 25, 'soft', 'thin'));
    return { ...plain, items: [...bands, ...plain.items] };
};
const pairOne = (r) => {
    const [a, b] = r.until(() => [r.int(2, 6), r.int(3, 9)], ([x, y]) => x !== y);
    const total = a * b;
    const [by, answer] = r.bool() ? [a, b] : [b, a];
    return {
        q: `곱셈식을 보고 나눗셈식의 빈칸을 채우세요. ${a} × ${b} = ${total}`, eq: `${total} ÷ ${by} = □`, pic: grid(b, a, r.pick(['🍓', '🍪', '🔵'])), a: answer,
        why: {
            [by]: `${by}은 나누는 수예요. 곱셈식에 남은 다른 수를 찾아요.`,
            [total]: `${total}은 전체예요. 곱셈식에서 전체를 만든 두 수를 보세요.`,
            [total - by]: '빼지 않아요. 곱셈식을 거꾸로 읽어 보세요.',
            _: `${by}과 곱해서 ${total}이 되는 수를 곱셈식에서 찾아요.`,
        },
        steps: [
            { q: '그림에서 전체는 몇 개일까요?', a: total, unit: '개', why: { _: `${a}개씩 ${b}줄이에요.` }, exp: `${a} × ${b} = ${total}이에요.` },
            { q: `${by}과 곱해서 ${total}이 되는 수는 무엇일까요?`, eq: `${by} × □ = ${total}`, a: answer, why: { [by]: '같은 수가 아니에요. 곱셈식의 다른 수를 보세요.', _: '위의 곱셈식에 그 수가 있어요.' }, exp: `${by} × ${answer} = ${total}이에요.` },
        ],
        exp: `${by} × ${answer} = ${total}이니까 ${total} ÷ ${by} = ${answer}이에요.`,
    };
};
const pairPick = (r) => {
    const [a, b] = r.until(() => [r.int(2, 6), r.int(3, 9)], ([x, y]) => x !== y);
    const total = a * b;
    const right = [`${total} ÷ ${a} = ${b}`, `${total} ÷ ${b} = ${a}`];
    const wrong = [`${a} ÷ ${total} = ${b}`, `${b} ÷ ${a} = ${total}`];
    return {
        q: `${a} × ${b} = ${total}과 짝이 되는 나눗셈식을 모두 고르세요.`, input: 'pick', choices: r.shuffle([...right, ...wrong]), a: right,
        why: (response) => (wrong.some((one) => response.includes(one)) ? `나눗셈은 전체에서 시작해요. 가장 큰 수 ${total}이 맨 앞에 와야 해요.` : '하나 더 있어요. 나누는 수를 바꿔 보세요.'),
        steps: [
            { q: '전체를 나타내는 수는 무엇일까요?', choices: r.shuffle([a, b, total]), a: total, why: { _: '곱셈의 답이 전체예요.' }, exp: `${total}이 전체예요.` },
            { q: `전체를 ${a}으로 나누면 얼마일까요?`, eq: `${total} ÷ ${a} = □`, a: b, why: { _: `${a} × □ = ${total}을 떠올려 보세요.` }, exp: `${total} ÷ ${a} = ${b}이에요.` },
            { q: `전체를 ${b}으로 나누면 얼마일까요?`, eq: `${total} ÷ ${b} = □`, a, why: { _: `${b} × □ = ${total}을 떠올려 보세요.` }, exp: `${total} ÷ ${b} = ${a}이에요.` },
        ],
        exp: `전체 ${total}을 ${a}으로 나누면 ${b}, ${b}으로 나누면 ${a}이에요.`,
    };
};

const lesson3 = {
    warm: [bundle],
    explore: {
        say: '딸기 12개를 줄 맞춰 놓았어요.', q: '3줄로 똑같이 놓으면 한 줄에 몇 개일까요?', pic: grid(3, 4), a: 4, unit: '개',
        why: { 3: '3은 줄의 수예요. 한 줄에 놓인 딸기를 세어요.', 12: '12개는 전체예요. 맨 윗줄만 세어 보세요.', _: '맨 윗줄에 있는 딸기를 세어 보세요.' }, exp: '한 줄에 4개씩 3줄이에요.',
    },
    show: [
        { say: '4개씩 3줄이면 모두 12개예요.', pic: grid(3, 4), eq: '4 × 3 = 12' },
        { say: '거꾸로, 12개를 3줄로 나누면 한 줄에 4개예요.', pic: banded(3, 4), eq: '12 ÷ 3 = 4' },
        { say: '12개를 4개씩 묶으면 3묶음이 돼요.', pic: bundlePic({ total: 12, each: 4, made: 3, icon: '🍓', perLine: 1 }), eq: '12 ÷ 4 = 3' },
        { say: '곱셈식 하나에서 나눗셈식 두 개가 나와요. 전체인 12가 맨 앞에 와요.', eq: '12 ÷ 3 = 4   12 ÷ 4 = 3' },
    ],
    make: [pairOne, pairPick],
    types: ['g3-inverse:2'],
    remember: '곱셈식의 답은 나눗셈식의 맨 앞에 와요. 4 × 3 = 12이면 12 ÷ 3 = 4예요.',
};

// --- 4. 구구단으로 몫 찾기
const byTable = (r) => {
    const [by, answer] = pickPair(r);
    const total = by * answer;
    return {
        q: `구구단을 떠올려 몫을 구하세요.`, eq: `${total} ÷ ${by} = □`, a: answer,
        why: {
            [answer - 1]: `${by} × ${answer - 1} = ${by * (answer - 1)}이라 ${total}보다 작아요. 한 번 더 가 보세요.`,
            [answer + 1]: `${by} × ${answer + 1} = ${by * (answer + 1)}이라 ${total}보다 커요. 하나 줄여 보세요.`,
            [total - by]: '뺄셈을 했어요. 나눗셈은 구구단에서 찾아요.',
            [by]: `${by}은 나누는 수예요. ${by}에 무엇을 곱하면 ${total}일까요?`,
            _: `${by}단을 외우다가 ${total}이 나오면 멈추세요.`,
        },
        steps: [
            { q: `몇 단을 떠올리면 될까요?`, choices: mixChoices(r, `${by}단`, [`${by === 9 ? 7 : by + 1}단`, `${by === 2 ? 4 : by - 1}단`], 3), a: `${by}단`, why: { _: `나누는 수를 보세요. ÷ 뒤에 ${by}이 있어요.` }, exp: `나누는 수가 ${by}이니까 ${by}단이에요.` },
            { q: `빈칸에 알맞은 수는 무엇일까요?`, eq: `${by} × □ = ${total}`, a: answer, why: { _: range(3, Math.max(1, answer - 2)).map((n) => `${by} × ${n} = ${by * n}`).join(', ') }, exp: `${by} × ${answer} = ${total}이에요.` },
        ],
        exp: `${by} × ${answer} = ${total}이니까 ${total} ÷ ${by} = ${answer}이에요.`,
    };
};
const missing = (r) => {
    const [by, answer] = pickPair(r);
    const total = by * answer;
    return {
        q: '나누는 수를 찾아보세요.', eq: `${total} ÷ □ = ${answer}`, a: by,
        why: { [answer]: `${answer}은 몫이에요. ${answer}에 무엇을 곱하면 ${total}일까요?`, [total - answer]: '빼지 않아요. 곱해서 전체가 되는 수를 찾아요.', _: `${answer}단에서 ${total}을 찾아보세요.` },
        steps: [
            { q: '전체는 얼마일까요?', choices: r.shuffle([total, answer]), a: total, why: { _: '맨 앞의 수가 전체예요.' }, exp: `전체는 ${total}이에요.` },
            { q: '곱셈식으로 바꾸면 빈칸은 얼마일까요?', eq: `${answer} × □ = ${total}`, a: by, why: { _: `${answer}단을 외워 보세요.` }, exp: `${answer} × ${by} = ${total}이에요.` },
        ],
        exp: `${answer} × ${by} = ${total}이니까 ${total} ÷ ${by} = ${answer}이에요.`,
    };
};
const table3 = (mark) => pic(330, 104, range(9, 1).flatMap((n) => {
    const [x, y] = [30 + ((n - 1) % 3) * 110, 18 + Math.floor((n - 1) / 3) * 34];
    return [text(x + 25, y, `3 × ${n} = ${3 * n}`, { size: 17, bold: n === mark, tone: n === mark ? 'help' : undefined })];
}));

const lesson4 = {
    warm: [pairOne],
    explore: {
        say: '15 ÷ 3을 그림 없이 알아볼까요?', q: '3단에서 답이 15인 것은 3 곱하기 몇일까요?', pic: table3(), a: 5,
        why: { 15: '15는 답이에요. 3에 곱한 수를 찾아요.', _: '3단에서 15를 찾아 바로 앞의 곱한 수를 보세요.' }, exp: '3 × 5 = 15예요.',
    },
    show: [
        { say: '15 나누기 3은 얼마일까요? 나누는 수 3을 보세요.', eq: '15 ÷ 3 = □' },
        { say: '3단에서 15를 찾아요.', pic: table3(5), eq: '3 × 5 = 15' },
        { say: '3에 5를 곱하면 15예요. 그래서 몫은 5예요.', pic: table3(5), eq: '15 ÷ 3 = 5' },
        { say: '나누는 수의 단을 외우다가 전체가 나오면 멈추세요.', eq: '24 ÷ 6 → 6단 → 6 × 4 = 24' },
    ],
    make: [byTable, missing],
    types: ['g3-inverse:3'],
    remember: '나누는 수의 단에서 전체를 찾으면 몫이 나와요.',
};

// --- 5. 이야기 문제
const NAMES = ['민지', '준호', '서아', '하준', '지우'];
const story = (r) => {
    const isShare = r.bool();
    const [by, answer] = r.until(() => pickPair(r), ([a, b]) => a < 9 && a * b >= 12 && a * b <= 40);
    const total = by * answer;
    const name = r.pick(NAMES);
    const [q, unit, asks] = isShare
        ? r.pick([
            [`색종이 ${total}장을 ${by}명이 똑같이 나누어 가져요. 한 명이 몇 장씩 가질까요?`, '장', '한 명이 갖는 색종이의 수'],
            [`${name}의 반 학생 ${total}명이 ${by}줄로 똑같이 섰어요. 한 줄에 몇 명일까요?`, '명', '한 줄에 선 학생의 수'],
        ])
        : r.pick([
            [`연필 ${total}자루를 한 통에 ${by}자루씩 꽂아요. 통은 몇 개 필요할까요?`, '개', '필요한 통의 수'],
            [`${withParticle(name, '은')} ${total}쪽짜리 책을 하루에 ${by}쪽씩 읽어요. 며칠 만에 다 읽을까요?`, '일', '책을 읽는 날의 수'],
        ]);
    return {
        q, a: answer, unit,
        why: {
            [total - by]: '빼기로 풀었어요. 똑같이 나누는 이야기인지 살펴보세요.',
            [total + by]: '더하기로 풀었어요. 나누면 전체보다 작아져요.',
            [total * by]: '곱하기로 풀었어요. 전체는 이미 나와 있어요.',
            [by]: `${by}은 이야기에 나온 수예요. 묻는 것은 ${asks}예요.`,
            _: `전체 ${total}을 ${by}으로 나누는 식을 세워 보세요.`,
        },
        steps: [
            { q: '묻는 것은 무엇일까요?', choices: r.shuffle([asks, '전체의 수', '남은 것의 수']), a: asks, why: { _: '이야기의 마지막 문장을 다시 읽어 보세요.' }, exp: `묻는 것은 ${asks}예요.` },
            { q: '알맞은 식은 무엇일까요?', choices: r.shuffle([`${total} ÷ ${by}`, `${total} - ${by}`, `${total} × ${by}`]), a: `${total} ÷ ${by}`, why: { _: isShare ? '똑같이 나누는 이야기예요.' : '같은 수씩 덜어 내는 이야기예요.' }, exp: `${total} ÷ ${by}이에요.` },
            { q: '몫을 구해 보세요.', eq: `${total} ÷ ${by} = □`, a: answer, why: { _: `${by}단에서 ${total}을 찾아보세요.` }, exp: `${by} × ${answer} = ${total}이에요.` },
        ],
        exp: `${total} ÷ ${by} = ${answer}. 답은 ${answer}${unit}이에요.`,
    };
};
const lesson5 = {
    warm: [byTable],
    explore: {
        say: '이야기 속에서 나눗셈을 찾아보세요.', q: '나눗셈으로 풀어야 하는 이야기는 무엇일까요?',
        choices: ['사탕 10개를 5명이 똑같이 나눠요.', '사탕 10개 중에 5개를 먹었어요.', '사탕을 10개씩 5봉지 샀어요.'], a: '사탕 10개를 5명이 똑같이 나눠요.',
        why: { '사탕 10개 중에 5개를 먹었어요.': '먹고 남은 것은 뺄셈으로 구해요.', '사탕을 10개씩 5봉지 샀어요.': '같은 수가 여러 번이면 곱셈이에요.' }, exp: '전체 10개를 5명이 똑같이 나누니까 나눗셈이에요.',
    },
    show: [
        { say: '이야기를 읽어요. 색종이 18장을 6명이 똑같이 나누어 가져요.', pic: sharePic({ total: 18, k: 6, icon: '🟧' }) },
        { say: '먼저 묻는 것을 찾아요. 한 명이 갖는 색종이의 수예요.', eq: '묻는 것: 한 명의 몫' },
        { say: '전체 18을 6으로 나누는 식을 세워요.', eq: '18 ÷ 6 = □' },
        { say: '6단에서 18을 찾아요. 답은 3장이에요.', pic: sharePic({ total: 18, k: 6, given: 3, icon: '🟧' }), eq: '18 ÷ 6 = 3' },
    ],
    make: [story],
    types: ['g3-division-story:2', 'g3-division-two-step:3'],
    remember: '묻는 것을 먼저 찾고, 전체를 맨 앞에 두고 식을 세워요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
