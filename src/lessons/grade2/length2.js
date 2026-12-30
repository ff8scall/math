import { mixChoices, pic, range, rect, text, withParticle } from '../kit.js';
import { len, lengthBar, lenColumn, NAMES, twoBars } from './pics2.js';

const LONG = [['교실 문의 높이', 2], ['버스의 길이', 11], ['교실 칠판의 긴 쪽', 4], ['농구대의 높이', 3], ['긴 줄넘기 줄', 5], ['어른 침대의 긴 쪽', 2], ['4층 건물의 높이', 12]];
const SHORT = [['연필의 길이', 17], ['숟가락의 길이', 18], ['필통의 긴 쪽', 20], ['지우개의 긴 쪽', 4], ['수학책의 긴 쪽', 27], ['내 신발의 길이', 21], ['젓가락의 길이', 19]];

// --- 1. 1m
const unit = (r) => {
    const isLong = r.bool();
    const [name, n] = r.pick(isLong ? LONG : SHORT);
    const right = isLong ? 'm' : 'cm';
    return {
        q: `${withParticle(name, '은')} 약 ${n}□예요. □에 알맞은 단위는 무엇일까요?`, choices: ['cm', 'm'], a: right,
        why: { _: isLong ? `${n}cm는 아주 짧아요. 손가락 한 마디가 1cm쯤이에요. 실제 길이를 떠올려 보세요.` : `${n}m는 아주 길어요. 양팔을 벌린 길이가 1m쯤이에요. 실제 길이를 떠올려 보세요.` },
        steps: [
            { q: `양팔을 벌리면 1m쯤이에요. ${withParticle(name, '은')} 그보다 길까요, 짧을까요?`, choices: ['1m보다 길어요', '1m보다 짧아요'], a: isLong ? '1m보다 길어요' : '1m보다 짧아요', why: { _: '그 옆에서 양팔을 벌린다고 상상해 보세요.' }, exp: isLong ? '양팔을 벌린 길이보다 길어요.' : '양팔을 벌린 길이보다 짧아요.' },
            { q: `${n}cm와 ${n}m 중에서 1m보다 ${isLong ? '긴' : '짧은'} 것은 무엇일까요?`, choices: [`${n}cm`, `${n}m`], a: `${n}${right}`, why: { _: '1m는 100cm예요. 100cm와 견주어 보세요.' }, exp: `${n}${right}가 알맞아요.` },
        ],
        exp: isLong ? `1m보다 길어서 ${n}m가 알맞아요.` : `1m보다 짧아서 ${n}cm가 알맞아요.`,
    };
};
const change = (r) => {
    const m = r.int(2, 9);
    const isDown = r.bool();
    return {
        q: isDown ? `${m}m는 몇 cm일까요?` : `${m * 100}cm는 몇 m일까요?`, a: isDown ? m * 100 : m, unit: isDown ? 'cm' : 'm',
        why: isDown ? { [m * 10]: '1m를 10cm로 생각했어요. 1m는 100cm예요.', [m]: '단위가 바뀌면 수도 바뀌어요. 1m가 100cm예요.', [m * 1000]: '0을 하나 더 썼어요. 1m는 100cm예요.', _: '100cm씩 몇 번인지 세어 보세요.' }
            : { [m * 100]: '단위가 바뀌면 수도 바뀌어요. 100cm가 1m예요.', [m * 10]: '10cm씩 세었어요. 100cm가 모여야 1m예요.', _: '100이 몇 개 있는지 세어 보세요.' },
        steps: [
            { q: '1m는 몇 cm일까요?', a: 100, unit: 'cm', why: { 10: '10cm는 손바닥만 해요. 1m는 훨씬 길어요.', _: '10cm를 10번 이은 길이예요.' }, exp: '1m = 100cm예요.' },
            isDown ? { q: `100cm가 ${m}번이면 몇 cm일까요?`, a: m * 100, unit: 'cm', why: { _: '100, 200, 300. 100씩 뛰어 세어요.' }, exp: `100이 ${m}개이면 ${m * 100}이에요.` }
                : { q: `${m * 100}은 100이 몇 개일까요?`, a: m, unit: '개', why: { _: '백의 자리 숫자를 보세요.' }, exp: `100이 ${m}개라서 1m가 ${m}번이에요.` },
        ],
        exp: `1m = 100cm라서 ${m}m = ${m * 100}cm예요.`,
    };
};
const toMetre = (r) => {
    const have = r.int(2, 9) * 10;
    const rest = 100 - have;
    return {
        q: `${have}cm 막대에 다른 막대를 이어 1m를 만들어요. 몇 cm가 더 필요할까요?`, pic: lengthBar([[have, `${have}cm`], [rest, '?', 'white']], { hasMarks: true }), a: rest, unit: 'cm',
        why: { [have]: '지금 있는 막대의 길이예요. 남은 길이를 찾아요.', 100: '100cm는 전체 길이예요. 이미 있는 길이를 빼요.', _: `1m는 100cm예요. ${have}에서 10씩 세어 100까지 가 보세요.` },
        steps: [
            { q: '1m는 몇 cm일까요?', a: 100, unit: 'cm', why: { 10: '10cm를 10번 이어야 1m예요.', _: '10cm를 10번 이은 길이예요.' }, exp: '1m = 100cm예요.' },
            { q: `${have}cm에 얼마를 더하면 100cm일까요?`, eq: `${have} + □ = 100`, a: rest, unit: 'cm', why: { _: `${have}부터 100까지 10씩 세어 보세요.` }, exp: `${have} + ${rest} = 100이에요.` },
        ],
        exp: `${have} + ${rest} = 100이니까 ${rest}cm가 더 필요해요.`,
    };
};
// A long thing above, the arm spans (1m each) that measure it below
const armSpans = (name, n, more = 0) => {
    const k = 310 / (n * 100 + 10);
    return pic(340, 112, [
        text(170, 11, name, { size: 14 }), rect(12, 22, (n * 100 + more) * k, 26, 'soft'),
        ...range(n).flatMap((i) => [rect(12 + i * 100 * k, 56, 100 * k, 26, i % 2 ? 'b' : 'a'), text(12 + (i + 0.5) * 100 * k, 97, '양팔', { size: 14 })]),
    ]);
};
const WIDE = [['교실 칠판의 긴 쪽', 4], ['긴 줄넘기 줄', 5], ['어른 침대의 긴 쪽', 2], ['자동차의 길이', 4], ['긴 소파의 길이', 3], ['교실 문의 높이', 2], ['트럭의 길이', 6]];
const guess = (r) => {
    const [name, n] = r.pick(WIDE);
    const thing = armSpans(name, n, r.pick([-10, -5, 5, 10]));
    return {
        q: `양팔을 벌린 길이는 약 1m예요. ${withParticle(name, '은')} 약 몇 m일까요?`, pic: thing, a: n, unit: 'm',
        why: { [n * 100]: `${n * 100}cm쯤인 것은 맞아요. 몇 m인지 물었으니 m로 써요.`, [n - 1]: '한 번을 빠뜨렸어요. 양팔을 몇 번 놓았는지 다시 세어 보세요.', [n + 1]: '한 번을 더 세었어요. 양팔을 몇 번 놓았는지 다시 세어 보세요.', _: '양팔 한 번이 약 1m예요. 양팔을 몇 번 놓았는지 세어 보세요.' },
        steps: [
            { q: '양팔을 몇 번쯤 놓았을까요?', pic: thing, a: n, unit: '번', why: { _: '아래쪽 막대를 왼쪽부터 하나씩 세어 보세요.' }, exp: `양팔로 ${n}번쯤이에요.` },
            { q: `약 1m가 ${n}번이면 약 몇 m일까요?`, a: n, unit: 'm', why: { [n * 100]: 'cm가 아니라 m로 써요.', _: '1m, 2m, 3m. 1m씩 세어 보세요.' }, exp: `1m가 ${n}번쯤이라서 약 ${n}m예요.` },
        ],
        exp: `양팔로 ${n}번쯤이라서 약 ${n}m예요.`,
    };
};
const pieces = (n) => lengthBar(range(n).map((i) => [10, '', i % 2 ? 'b' : 'a']), { hasMarks: true, total: 130 });
const lesson1 = {
    warm: [{ q: '10cm 막대를 3개 이으면 몇 cm일까요?', pic: lengthBar([[10, '10cm'], [10, '10cm', 'b'], [10, '10cm']]), a: 30, unit: 'cm', why: { 13: '10과 3을 더했어요. 10cm가 3번이에요.', 3: '막대의 개수예요. 길이를 구해요.', _: '10, 20, 30. 10씩 뛰어 세어 보세요.' }, exp: '10cm가 3번이면 30cm예요.' }],
    explore: {
        say: '한 칸은 10cm예요. 1m 눈금까지 막대를 이어 보세요.', q: '1m가 되려면 10cm 막대가 몇 개 필요할까요?', a: 10,
        slide: { min: 1, max: 13, start: 2, pic: pieces, label: (v) => `10cm 막대 ${v}개` }, why: (answer) => (Number(answer) < 10 ? '아직 1m 눈금에 닿지 않아요. 더 이어 보세요.' : '1m 눈금을 지나갔어요. 조금 줄여 보세요.'), exp: '10cm 막대 10개를 이으면 딱 1m예요.',
    },
    show: [
        { say: '10cm를 10번 이으면 100cm예요.', pic: lengthBar(range(10).map((i) => [10, '', i % 2 ? 'b' : 'a'])), eq: '100cm' },
        { say: '100cm를 1m라고 써요. 1 미터라고 읽어요.', pic: lengthBar([[100, '100cm']], { hasMarks: true }), eq: '1m = 100cm' },
        { say: '양팔을 벌린 길이가 1m쯤이에요. 긴 것은 m로 재요.', pic: twoBars(200, 100, ['문 높이', '양팔']), eq: '문의 높이는 약 2m' },
        { say: '연필처럼 짧은 것은 cm로 재요.', pic: twoBars(100, 17, ['양팔', '연필']), eq: '연필의 길이는 약 17cm' },
        { say: '3m는 1m가 3번이에요. 그래서 300cm예요.', pic: lengthBar([[100, '100cm'], [100, '100cm', 'b'], [100, '100cm']], { hasMarks: true }), eq: '3m = 300cm' },
        { say: '긴 길이는 양팔로 어림해요. 양팔로 4번쯤이면 약 4m예요.', pic: armSpans('교실 칠판의 긴 쪽', 4, 8), eq: '1m가 4번쯤 → 약 4m' },
    ],
    make: [change, toMetre, unit, guess],
    remember: '1m는 100cm예요. 10cm가 10번이에요.',
};

// --- 2. 몇 m 몇 cm
const mixed = (r) => r.int(1, 9) * 100 + (r.int(1, 3) === 1 ? r.int(1, 9) : r.int(10, 95));
const toCm = (r) => {
    const n = mixed(r);
    const [m, cm] = [Math.floor(n / 100), n % 100];
    return {
        q: `${len(n)}는 몇 cm일까요?`, pic: lengthBar([...range(m).map((i) => [100, m < 6 ? '1m' : '', i % 2 ? 'b' : 'a']), [cm, m < 4 && cm > 15 ? `${cm}cm` : '', 'soft']], { hasMarks: true }), a: n, unit: 'cm',
        why: {
            [`${m}${cm}`]: `수를 그냥 이어 썼어요. ${m}m는 ${m * 100}cm이니 거기에 ${cm}cm를 더해요.`, [m * 10 + cm]: '1m를 10cm로 생각했어요. 1m는 100cm예요.', [m + cm]: '단위가 달라요. m를 먼저 cm로 바꿔요.',
            [m * 100]: `m만 바꾸었어요. 남은 ${cm}cm도 더해요.`, _: `먼저 ${m}m가 몇 cm인지 구해 보세요.`,
        },
        steps: [
            { q: `${m}m는 몇 cm일까요?`, a: m * 100, unit: 'cm', why: { [m * 10]: '1m는 100cm예요.', _: `100cm가 ${m}번이에요.` }, exp: `${m}m = ${m * 100}cm예요.` },
            { q: `${cm}cm를 더하면 모두 몇 cm일까요?`, eq: `${m * 100} + ${cm} = □`, a: n, unit: 'cm', why: { _: cm < 10 ? '십의 자리에는 0을 써야 해요.' : '백의 자리 뒤에 십의 자리와 일의 자리를 써요.' }, exp: `${m * 100} + ${cm} = ${n}이에요.` },
        ],
        exp: `${m}m는 ${m * 100}cm이고, ${cm}cm를 더하면 ${n}cm예요.`,
    };
};
const toBoth = (r) => {
    const n = mixed(r);
    const [m, cm] = [Math.floor(n / 100), n % 100];
    const right = len(n);
    const wrongZero = cm < 10 ? `${m}m ${cm * 10}cm` : `${Math.floor(n / 10)}m ${n % 10 || 5}cm`;
    const less = `${m * 10}m ${cm}cm`;
    const swapped = m !== cm && `${cm}m ${m}cm`;
    return {
        q: `${n}cm는 몇 m 몇 cm일까요?`, choices: mixChoices(r, right, [wrongZero, less, swapped].filter(Boolean)), a: right,
        why: { [less]: '1m를 10cm로 생각했어요. 100cm가 모여야 1m예요.', [swapped]: 'm와 cm가 바뀌었어요. 100cm씩 묶은 것이 m예요.', _: cm < 10 ? `${n}에서 ${m * 100}을 빼면 얼마가 남는지 보세요.` : '100cm씩 묶어 보세요. 백의 자리 숫자가 m의 수예요.' },
        steps: [
            { q: `${n}cm에는 100cm가 몇 번 있을까요?`, a: m, unit: '번', why: { _: '백의 자리 숫자를 보세요.' }, exp: `100cm가 ${m}번이라서 ${m}m예요.` },
            { q: `${m * 100}cm를 빼면 몇 cm가 남을까요?`, eq: `${n} - ${m * 100} = □`, a: cm, unit: 'cm', why: { _: '백의 자리를 떼고 남은 수를 보세요.' }, exp: `${cm}cm가 남아요.` },
        ],
        exp: `${n}cm = ${m * 100}cm + ${cm}cm = ${right}예요.`,
    };
};
const longer = (r) => {
    const m = r.int(1, 8);
    const d = r.int(2, 8);
    const [one, two] = r.pick([[m * 100 + d, m * 100 + d * 10], [m * 100 + d * 10, m * 100 + d], [m * 100 + d * 10 + 5, m * 100 + d * 10 - 5], [m * 100 + d, (m - 1 || 1) * 100 + 90 + (m === 1 ? 5 : 0)]]);
    const [first, second] = [len(one), `${two}cm`];
    const right = one > two ? first : second;
    return {
        q: '더 긴 것은 무엇일까요?', choices: r.shuffle([first, second]), a: right, why: { _: `단위를 같게 해요. ${first}를 몇 cm로 바꾸어 견주어 보세요.` },
        steps: [
            { q: `${first}는 몇 cm일까요?`, a: one, unit: 'cm', why: { [`${Math.floor(one / 100)}${one % 100}`]: '이어 쓰기만 하면 안 돼요. 1m는 100cm예요.', _: `${Math.floor(one / 100)}m는 ${Math.floor(one / 100) * 100}cm예요. 거기에 남은 cm를 더해요.` }, exp: `${one}cm예요.` },
            { q: '어느 쪽이 더 길까요?', choices: [`${one}cm`, second], a: `${Math.max(one, two)}cm`, why: { _: '백의 자리부터 차례로 견주어 보세요.' }, exp: `${Math.max(one, two)}cm가 더 길어요.` },
        ],
        exp: `${first} = ${one}cm예요. ${Math.max(one, two)}cm가 더 길어요.`,
    };
};
const lesson2 = {
    warm: [change],
    explore: {
        say: '리본의 끝이 1m 눈금을 지나갔어요.', q: '리본은 1m보다 얼마나 더 길까요?', pic: lengthBar([[100, '100cm'], [30, '30cm', 'b']], { hasMarks: true }), a: 30, unit: 'cm',
        why: { 130: '130cm는 전체 길이예요. 1m를 넘은 만큼만 보세요.', 100: '100cm는 1m까지의 길이예요. 넘은 만큼을 보세요.', _: '초록색 부분의 길이를 읽어 보세요.' }, exp: '1m를 지나 30cm를 더 갔어요.',
    },
    show: [
        { say: '1m보다 30cm 더 긴 것을 1m 30cm라고 써요.', pic: lengthBar([[100, '1m'], [30, '30cm', 'b']], { hasMarks: true }), eq: '1m 30cm' },
        { say: '1 미터 30 센티미터라고 읽어요. 130cm와 같아요.', pic: lengthBar([[100, '100cm'], [30, '30cm', 'b']], { hasMarks: true }), eq: '1m 30cm = 130cm' },
        { say: '2m 5cm는 200cm에 5cm를 더해요. 가운데 0을 꼭 써요.', pic: lengthBar([[100, '1m'], [100, '1m', 'b'], [5, '5cm', 'soft']], { hasMarks: true }), eq: '2m 5cm = 205cm' },
        { say: '거꾸로 바꿀 때는 100cm씩 묶어요. 340cm는 3m 40cm예요.', pic: lengthBar([[100, '1m'], [100, '1m', 'b'], [100, '1m'], [40, '40cm', 'b']], { hasMarks: true }), eq: '340cm = 3m 40cm' },
    ],
    make: [toCm, toBoth, longer],
    types: ['g2-metres:1', 'g2-metres:3'],
    remember: '100cm씩 묶은 것은 m, 남은 것은 cm로 써요.',
};

// --- 3. 길이의 합, 4. 길이의 차
const parts = (n) => [Math.floor(n / 100), n % 100];
const pairSum = (r) => r.until(() => [r.int(1, 5) * 100 + r.int(10, 80), r.int(1, 4) * 100 + r.int(5, 80)], ([a, b]) => (a % 100) + (b % 100) < 100 && a !== b);
const pairGap = (r) => r.until(() => [r.int(3, 9) * 100 + r.int(20, 95), r.int(1, 6) * 100 + r.int(5, 80)], ([a, b]) => a - b >= 100 && a % 100 > b % 100);
const work = (a, b, isPlus) => {
    const [[am, ac], [bm, bc]] = [parts(a), parts(b)];
    const [op, word, m, cm] = isPlus ? ['+', '더하면', am + bm, ac + bc] : ['-', '빼면', am - bm, ac - bc];
    return [
        { q: `cm끼리 ${word} 몇 cm일까요?`, eq: `${ac} ${op} ${bc} = □`, a: cm, unit: 'cm', pic: lenColumn([am, ac], [bm, bc], op), why: { _: isPlus ? '일의 자리끼리, 십의 자리끼리 더해요.' : '일의 자리끼리, 십의 자리끼리 빼요. 모자라면 십의 자리에서 받아내려요.' }, exp: `${ac} ${op} ${bc} = ${cm}이에요.` },
        { q: `m끼리 ${word} 몇 m일까요?`, eq: `${am} ${op} ${bm} = □`, a: m, unit: 'm', pic: lenColumn([am, ac], [bm, bc], op, ['□', cm]), why: { [ac]: 'cm가 아니라 m끼리 계산해요.', _: '왼쪽 줄에 있는 두 수만 보세요.' }, exp: `${am} ${op} ${bm} = ${m}이에요.` },
    ];
};
const calc = (isPlus) => (r) => {
    const [a, b] = isPlus ? pairSum(r) : pairGap(r);
    const [[am, ac], [bm, bc]] = [parts(a), parts(b)];
    const total = isPlus ? a + b : a - b;
    const right = len(total);
    const other = isPlus ? a - b : a + b;
    const mixedUp = `${am}m ${isPlus ? ac + bm : Math.abs(ac - bm)}cm`;
    const onlyM = `${isPlus ? am + bm : am - bm}m ${ac}cm`;
    const onlyCm = `${am}m ${total % 100}cm`;
    const wrong = [onlyM, onlyCm, mixedUp, ...(other > 0 ? [len(other)] : [])];
    return {
        q: isPlus ? '길이의 합은 얼마일까요?' : '길이의 차는 얼마일까요?', eq: `${len(a)} ${isPlus ? '+' : '-'} ${len(b)}`, choices: mixChoices(r, right, wrong), a: right,
        why: {
            [mixedUp]: `단위가 다른 ${ac}cm와 ${bm}m를 계산했어요. 단위가 같은 것끼리 해요.`, ...(other > 0 && { [len(other)]: isPlus ? '뺄셈을 했어요. 합은 더해서 구해요.' : '덧셈을 했어요. 차는 빼서 구해요.' }),
            [onlyM]: `m만 계산했어요. ${ac}cm와 ${bc}cm도 ${isPlus ? '더해요' : '빼요'}.`, [onlyCm]: `cm만 계산했어요. ${am}m와 ${bm}m도 ${isPlus ? '더해요' : '빼요'}.`, _: 'm는 m끼리, cm는 cm끼리 줄을 맞추어 계산해요.',
        },
        steps: work(a, b, isPlus),
        exp: `m끼리 ${am} ${isPlus ? '+' : '-'} ${bm}, cm끼리 ${ac} ${isPlus ? '+' : '-'} ${bc}를 계산하면 ${right}예요.`,
    };
};
const hole = (isPlus) => (r) => {
    const [a, b] = isPlus ? pairSum(r) : pairGap(r);
    const total = isPlus ? a + b : a - b;
    const [[am, ac], [bm, bc], [tm, tc]] = [parts(a), parts(b), parts(total)];
    const isCm = r.bool();
    const answer = isCm ? tc : tm;
    const [x, y, op] = isCm ? [ac, bc, isPlus ? '+' : '-'] : [am, bm, isPlus ? '+' : '-'];
    const steps = work(a, b, isPlus);
    return {
        q: `세로로 ${isPlus ? '더했어요' : '뺐어요'}. □에 알맞은 수는 무엇일까요?`, pic: lenColumn([am, ac], [bm, bc], isPlus ? '+' : '-', isCm ? [tm, '□'] : ['□', tc]), a: answer, unit: isCm ? 'cm' : 'm',
        why: { [isPlus ? Math.abs(x - y) : x + y]: isPlus ? '뺐어요. 여기서는 더해요.' : '더했어요. 여기서는 빼요.', [x]: '위의 수를 그대로 썼어요. 아래 수도 계산해요.', [y]: '아래 수를 그대로 썼어요. 위의 수도 계산해요.', _: `□ 바로 위에 있는 두 수만 ${isPlus ? '더해' : '빼'} 보세요.` },
        steps: [
            { q: '□에는 어떤 단위의 길이를 써야 할까요?', choices: ['m', 'cm'], a: isCm ? 'cm' : 'm', why: { _: '□ 바로 오른쪽에 적힌 단위를 보세요.' }, exp: `${isCm ? 'cm' : 'm'}끼리 계산해요.` },
            { ...steps[isCm ? 0 : 1], pic: undefined },
        ],
        exp: `${isCm ? 'cm' : 'm'}끼리 ${isPlus ? '더하면' : '빼면'} ${x} ${op} ${y} = ${answer}이에요.`,
    };
};
const sumStory = (r) => {
    const [a, b] = pairSum(r);
    const [n1, n2] = r.shuffle(NAMES).slice(0, 2);
    const total = a + b;
    const q = r.pick([
        `길이가 ${len(a)}인 끈과 ${len(b)}인 끈을 겹치지 않게 이었어요. 모두 몇 cm일까요?`,
        `공을 ${withParticle(n1, '은')} ${len(a)}, ${withParticle(n2, '은')} ${len(b)} 굴렸어요. 두 사람이 굴린 길이의 합은 몇 cm일까요?`,
    ]);
    return {
        q, pic: lengthBar([[a, len(a)], [b, len(b), 'b']]), a: total, unit: 'cm',
        why: {
            [a - b]: '뺐어요. 이어진 전체 길이는 더해서 구해요.', [b - a]: '뺐어요. 이어진 전체 길이는 더해서 구해요.', [Math.floor(total / 100)]: 'm만 썼어요. 몇 cm인지 물었어요.', [total % 100]: 'cm끼리만 더했어요. m끼리도 더해서 cm로 바꿔요.',
            [Math.floor(total / 100) * 10 + (total % 100)]: '1m를 10cm로 바꾸었어요. 1m는 100cm예요.', _: 'm끼리, cm끼리 더한 다음 모두 cm로 바꾸어요.',
        },
        steps: [...work(a, b, true), { q: `${len(total)}는 몇 cm일까요?`, a: total, unit: 'cm', why: { _: `${Math.floor(total / 100)}m는 ${Math.floor(total / 100) * 100}cm예요.` }, exp: `${total}cm예요.` }],
        exp: `${len(a)} + ${len(b)} = ${len(total)}이고, ${total}cm와 같아요.`,
    };
};
const gapStory = (r) => {
    const [a, b] = pairGap(r);
    const gap = a - b;
    const right = len(gap);
    const [n1, n2] = r.shuffle(NAMES).slice(0, 2);
    const isCut = r.bool();
    const wrong = [len(a + b), `${gap < 200 ? Math.floor(gap / 100) + 1 : Math.floor(gap / 100) - 1}m ${gap % 100}cm`, `${Math.floor(gap / 100)}m ${a % 100}cm`];
    return {
        q: isCut ? `${len(a)}인 리본에서 ${len(b)}를 잘라 썼어요. 남은 리본은 얼마일까요?` : `종이비행기를 ${withParticle(n1, '은')} ${len(a)}, ${withParticle(n2, '은')} ${len(b)} 날렸어요. ${n1}의 비행기가 얼마나 더 멀리 갔을까요?`,
        pic: twoBars(a, b, isCut ? ['처음', '쓴 것'] : [n1, n2]), choices: mixChoices(r, right, wrong), a: right,
        why: { [wrong[0]]: `더했어요. ${isCut ? '남은 길이' : '얼마나 더 긴지'}는 빼서 구해요.`, [wrong[1]]: 'cm는 맞아요. m끼리 뺀 것을 다시 계산해 보세요.', [wrong[2]]: 'm는 맞아요. cm끼리도 빼야 해요.', _: 'm는 m끼리, cm는 cm끼리 빼요.' },
        steps: [
            { q: '어떤 계산을 해야 할까요?', choices: ['두 길이를 더해요', '두 길이를 빼요'], a: '두 길이를 빼요', why: { _: isCut ? '잘라 쓰고 남은 길이를 물었어요.' : '두 길이가 얼마나 다른지 물었어요.' }, exp: '긴 길이에서 짧은 길이를 빼요.' },
            ...work(a, b, false),
        ],
        exp: `${len(a)} - ${len(b)} = ${right}예요.`,
    };
};
const lesson3 = {
    warm: [toBoth],
    explore: {
        say: '두 막대를 이었어요. m는 m끼리, cm는 cm끼리 모아 보세요.', q: '모두 몇 m 몇 cm일까요?', tap: { label: '같은 단위끼리 모으기', n: 1, pic: (k) => (k ? lengthBar([[100, '1m'], [100, '1m', 'b'], [40, '40cm'], [30, '30cm', 'b']]) : lengthBar([[100, '1m'], [40, '40cm'], [100, '1m', 'b'], [30, '30cm', 'b']])) },
        choices: ['2m 70cm', '2m 40cm', '1m 70cm'], a: '2m 70cm', why: { '2m 40cm': '30cm가 빠졌어요. cm끼리 더해 보세요.', '1m 70cm': '1m가 하나 빠졌어요. m끼리 더해 보세요.' }, exp: '1m와 1m를 더해 2m, 40cm와 30cm를 더해 70cm예요.',
    },
    show: [
        { say: '길이를 더할 때는 단위가 같은 것끼리 더해요.', pic: lengthBar([[130, '1m 30cm'], [220, '2m 20cm', 'b']]), eq: '1m 30cm + 2m 20cm' },
        { say: '세로로 줄을 맞추어 써요. m 아래에 m, cm 아래에 cm를 써요.', pic: lenColumn([1, 30], [2, 20], '+'), eq: '단위 줄 맞추기' },
        { say: 'cm끼리 더해요. 30과 20을 더하면 50이에요.', pic: lenColumn([1, 30], [2, 20], '+', ['□', 50]), eq: '30 + 20 = 50' },
        { say: 'm끼리 더해요. 1과 2를 더하면 3이에요.', pic: lenColumn([1, 30], [2, 20], '+', [3, 50]), eq: '1 + 2 = 3' },
        { say: '합은 3m 50cm예요. 1에 20을 더하지 않도록 조심해요.', pic: lengthBar([[130, '1m 30cm'], [220, '2m 20cm', 'b']], { hasMarks: true }), eq: '3m 50cm' },
    ],
    make: [hole(true), calc(true), sumStory],
    types: ['g2-length-sum:1', 'g2-length-sum:2'],
    remember: '길이의 합은 m는 m끼리, cm는 cm끼리 더해요.',
};
const lesson4 = {
    warm: [calc(true)],
    explore: {
        say: '두 끈의 왼쪽 끝을 맞추어 놓았어요.', q: '노란 끈은 초록 끈보다 얼마나 더 길까요?', pic: twoBars(250, 120, ['노랑', '초록']), choices: ['1m 30cm', '3m 70cm', '1m 50cm'], a: '1m 30cm',
        why: { '3m 70cm': '두 길이를 더했어요. 튀어나온 부분만 구해요.', '1m 50cm': 'm는 뺐지만 cm는 그대로예요. 50cm에서 20cm도 빼요.' }, exp: '2m에서 1m를 빼고, 50cm에서 20cm를 빼요.',
    },
    show: [
        { say: '얼마나 더 긴지는 긴 길이에서 짧은 길이를 빼서 구해요.', pic: twoBars(350, 120, ['긴 끈', '짧은 끈']), eq: '3m 50cm - 1m 20cm' },
        { say: '단위끼리 줄을 맞추어 써요.', pic: lenColumn([3, 50], [1, 20], '-'), eq: '긴 길이를 위에' },
        { say: 'cm끼리 빼요. 50에서 20을 빼면 30이에요.', pic: lenColumn([3, 50], [1, 20], '-', ['□', 30]), eq: '50 - 20 = 30' },
        { say: 'm끼리 빼요. 3에서 1을 빼면 2예요. 차는 2m 30cm예요.', pic: lenColumn([3, 50], [1, 20], '-', [2, 30]), eq: '2m 30cm' },
        { say: '짧은 길이에 차를 더하면 긴 길이가 돼요. 확인해 봐요.', pic: lengthBar([[120, '1m 20cm', 'b'], [230, '2m 30cm', 'soft']], { hasMarks: true }), eq: '1m 20cm + 2m 30cm = 3m 50cm' },
    ],
    make: [hole(false), calc(false), gapStory],
    types: ['g2-length-sum:3'],
    remember: '길이의 차는 m는 m끼리, cm는 cm끼리 빼요.',
};

export default [lesson1, lesson2, lesson3, lesson4];
