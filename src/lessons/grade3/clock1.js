import { clock, line, pic, table, text } from '../kit.js';
import { timeLine, whyOf, wrongChoices } from './pics1.js';
import { addTwo, takeTwo } from './compound1.js';

// The second hand in the help colour: the kit draws it too faint to read. Two dashed lines fill each other's gaps.
const secondHand = (s) => {
    const at = (k) => [105 + k * Math.sin(s * Math.PI / 30), 100 - k * Math.cos(s * Math.PI / 30)];
    return [line(...at(-14), ...at(81), 'help'), line(...at(-9), ...at(81), 'help')];
};
const face = (h, m, s) => pic(210, 200, [clock(105, 100, 94, h, m, s), s === undefined ? [] : secondHand(s)], { px: 230 });
const CLOCK_TIME = ['시', '분'];
const SPAN = ['시간', '분'];
const SHORT = ['분', '초'];

// --- 1. 초
const isFar = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d) > 18; };
const timeOf = (r) => r.until(() => [r.int(1, 12), r.int(1, 58), r.int(3, 58)], ([h, m, s]) => {
    const [a, b, c] = [(h % 12) * 30 + m / 2, m * 6 + s / 10, s * 6];
    return isFar(a, b) && isFar(b, c) && isFar(a, c) && s % 5 !== 4 && Math.floor(s / 5) !== m && s !== m;
});
const readSeconds = (r) => {
    const [h, m, s] = timeOf(r);
    const [big, rest] = [Math.floor(s / 5), s % 5];
    return {
        q: `지금은 ${h}시 ${m}분 몇 초일까요? 가장 긴 빨간 바늘이 초바늘이에요.`, pic: face(h, m, s), a: s, unit: '초',
        why: whyOf(s, [
            ...(big ? [[big, `초바늘이 숫자 ${big}을 가리킬 때 ${big}초가 아니에요. 숫자 한 칸은 5초예요.`]] : []), [m, '그건 긴바늘이 가리키는 분이에요. 가장 긴 빨간 바늘을 보세요.'],
            [big * 5, '숫자를 지나 작은 눈금으로 몇 칸 더 갔는지 보세요.'], [big + rest, '숫자 한 칸은 5초예요. 5씩 뛰어 센 다음 작은 눈금을 더해요.'], [s + 5, '초바늘이 바로 앞에 지난 숫자부터 세어 보세요.'], [s - 5, '초바늘이 바로 앞에 지난 숫자부터 세어 보세요.'],
        ], '초바늘이 지난 숫자까지 5씩 뛰어 세고, 작은 눈금을 더 세어 보세요.'),
        steps: [
            { q: big ? `초바늘이 숫자 ${big}까지 가면 몇 초일까요?` : '초바늘이 맨 위 12에 있으면 몇 초일까요?', a: big * 5, unit: '초', why: { [big]: '숫자 한 칸은 5초예요. 5씩 뛰어 세어요.', _: big ? `5초씩 ${big}번이에요.` : '맨 위에서 다시 시작해요. 그래서 0이에요.' }, exp: big ? `5 × ${big} = ${big * 5}이에요.` : '12에서 0초로 시작해요.' },
            { q: rest ? `거기서 작은 눈금 ${rest}칸을 더 가면 몇 초일까요?` : '초바늘이 숫자에 딱 맞았어요. 더 셀 작은 눈금은 몇 칸일까요?', a: rest ? s : 0, unit: rest ? '초' : '칸', why: { _: rest ? '작은 눈금 한 칸은 1초예요. 이어서 세어 보세요.' : '숫자에 딱 맞으면 더 셀 눈금이 없어요.' }, exp: rest ? `${big * 5} + ${rest} = ${s}이에요.` : `그래서 ${s}초예요.` },
        ],
        exp: `숫자 한 칸은 5초, 작은 눈금 한 칸은 1초라서 ${s}초예요.`,
    };
};
const changeSeconds = (r) => {
    const [m, s] = [r.int(1, 4), r.int(2, 11) * 5];
    const n = m * 60 + s;
    if (r.bool()) {
        return {
            q: '같은 시간을 초로만 나타내세요.', eq: `${m}분 ${s}초 = □초`, a: n, unit: '초',
            why: whyOf(n, [[m * 100 + s, '1분은 100초가 아니라 60초예요.'], [m + s, `${m}분은 ${m}초가 아니에요. 1분은 60초예요.`], [m * 60, `남은 ${s}초도 더해요.`], [60 + s, `1분만 바꿨어요. ${m}분을 모두 초로 바꿔요.`]], `${m}분이 몇 초인지 먼저 알아봐요. 1분은 60초예요.`),
            steps: [
                { q: `${m}분은 몇 초일까요?`, eq: '1분 = 60초', a: m * 60, unit: '초', why: { [m * 100]: '1분은 100초가 아니라 60초예요.', _: `60초가 ${m}번이에요.` }, exp: `60 × ${m} = ${m * 60}이에요.` },
                { q: `거기에 ${s}초를 더하면 몇 초일까요?`, eq: `${m * 60} + ${s} = □`, a: n, unit: '초', why: { _: '자리를 맞추어 더해요.' }, exp: `${m * 60} + ${s} = ${n}이에요.` },
            ],
            exp: `${m}분은 ${m * 60}초이고, ${s}초를 더하면 ${n}초예요.`,
        };
    }
    return {
        q: '빈칸에 알맞은 수를 쓰세요.', eq: `${n}초 = ${m}분 □초`, a: s, unit: '초',
        why: whyOf(s, [[n - m * 100, '1분은 100초가 아니라 60초예요.'], [n, `${m}분만큼을 빼고 남은 초를 써요.`], [n - 60, `1분만 뺐어요. ${m}분만큼을 모두 빼요.`]], `${m}분은 ${m * 60}초예요. ${n}초에서 얼마가 남을까요?`),
        steps: [
            { q: `${m}분은 몇 초일까요?`, eq: '1분 = 60초', a: m * 60, unit: '초', why: { [m * 100]: '1분은 100초가 아니라 60초예요.', _: `60초가 ${m}번이에요.` }, exp: `60 × ${m} = ${m * 60}이에요.` },
            { q: `${n}초에서 ${m * 60}초를 빼면 몇 초가 남을까요?`, eq: `${n} - ${m * 60} = □`, a: s, unit: '초', why: { _: '일의 자리부터 차례로 빼요.' }, exp: `${n} - ${m * 60} = ${s}이에요.` },
        ],
        exp: `${n}초는 ${m * 60}초와 ${s}초, 곧 ${m}분 ${s}초예요.`,
    };
};

const lesson1 = {
    warm: [{ q: '시계는 7시 몇 분을 나타낼까요?', pic: face(7, 20), a: 20, unit: '분', why: { 4: '긴바늘이 숫자 4를 가리키면 4분이 아니에요. 숫자 한 칸은 5분이에요.', 7: '7은 짧은바늘이 나타내는 시예요. 긴바늘을 보세요.', _: '긴바늘이 가리키는 숫자까지 5씩 뛰어 세어 보세요.' }, exp: '5분씩 네 칸이라 20분이에요.' }],
    explore: {
        say: '아주 빨리 도는 빨간 바늘이 초바늘이에요. 초바늘을 움직여 보세요.', q: '초바늘이 숫자 4를 가리키게 하세요. 몇 초인지도 살펴보세요.',
        slide: { min: 0, max: 55, step: 5, start: 0, pic: (v) => face(10, 9, v), label: (v) => `${v}초` }, a: 20, unit: '초',
        why: { 40: '숫자 8을 가리키고 있어요. 숫자 4를 찾아요.', _: '빨간 바늘의 끝이 숫자 4에 오게 해 보세요.' }, exp: '숫자 한 칸마다 5초씩 늘어나서 숫자 4는 20초예요.',
    },
    show: [
        { say: '초바늘이 작은 눈금 한 칸을 가는 시간이 1초예요.', pic: face(10, 9, 1), eq: '작은 눈금 한 칸 = 1초' },
        { say: '숫자 한 칸은 작은 눈금 5칸이라 5초예요. 숫자 4를 가리키면 20초예요.', pic: face(10, 9, 20), eq: '5 × 4 = 20' },
        { say: '숫자 4를 지나 작은 눈금 2칸을 더 가면 22초예요.', pic: face(10, 9, 22), eq: '10시 9분 22초' },
        { say: '초바늘이 한 바퀴를 돌면 60초예요. 60초는 1분이에요.', pic: face(10, 10, 0), eq: '60초 = 1분' },
        { say: '1분 20초는 60초에 20초를 더한 80초예요. 120초가 아니에요.', eq: '1분 20초 = 60초 + 20초 = 80초' },
    ],
    make: [readSeconds, changeSeconds],
    types: ['g3-read-seconds:2'],
    remember: '초바늘은 숫자 한 칸에 5초, 한 바퀴에 60초예요. 60초는 1분이에요.',
};

// --- Two rows of times under their units
const rowsOf = (units, x, y, op) => pic(300, 112, [text(28, 86, op, { size: 20 }), table(48, 8, [110, 110], 32, [units, x.map(String), y.map(String)], true)]);

// --- 2. 시간의 덧셈
const addSpan = (r) => {
    const units = r.bool() ? SHORT : SPAN;
    const [x, y] = r.until(() => [units === SHORT ? [r.int(2, 5), r.int(3, 11) * 5] : [r.int(1, 4), r.int(3, 11) * 5], [units === SHORT ? r.int(2, 4) : r.int(1, 3), r.int(3, 11) * 5]], ([a, b]) => a[1] + b[1] > 60 && a[1] !== b[1]);
    const say = ([a, b]) => `${a}${units[0]} ${b}${units[1]}`;
    return addTwo(r, {
        x, y, base: 60, units, pic: rowsOf(units, x, y, '+'),
        q: units === SHORT ? `노래 한 곡은 ${say(x)}, 다른 곡은 ${say(y)}예요. 두 곡을 이어 들으면 얼마나 걸릴까요?` : `산을 ${say(x)} 동안 올라가고 ${say(y)} 동안 내려왔어요. 모두 얼마나 걸렸을까요?`,
    });
};
const laterTime = (r) => {
    const [h, m, d] = r.until(() => [r.int(1, 10), r.int(4, 11) * 5, r.int(3, 11) * 5], ([, a, b]) => a + b > 60 && a !== b);
    const [first, over] = [60 - m, m + d - 60];
    const [end, name] = [`${h + 1}시 ${over}분`, r.pick(['책 읽기', '그림 그리기', '축구', '숙제'])];
    // Kept off both ends so that the names have room
    const middle = Math.min(0.8, Math.max(0.28, first / d));
    const hops = (a, b) => timeLine([[0, `${h}시 ${m}분`], [middle, `${h + 1}시`], [1, '?']], [[0, middle, a], [middle, 1, b]]);
    return {
        q: `${h}시 ${m}분에 ${name}를 시작해서 ${d}분 동안 했어요. 끝난 시각은 언제일까요?`, pic: face(h, m),
        ...wrongChoices(r, end, [
            [`${h}시 ${m + d}분`, `${m + d}분이라는 시각은 없어요. 60분이 되면 다음 시로 넘어가요.`], [`${h}시 ${over}분`, '60분을 1시간으로 바꿨어요. 시에도 1을 더해요.'],
            [`${h + 1}시 ${m}분`, `1시간이 아니라 ${d}분이 지났어요.`], [`${h + 1}시 ${over + 5}분`, `${h + 1}시까지 몇 분인지 먼저 구해 보세요.`],
        ]),
        steps: [
            { q: `${h + 1}시가 되려면 몇 분이 더 지나야 할까요?`, eq: `60 - ${m} = □`, a: first, unit: '분', pic: hops('?', ''), why: { [100 - m]: '1시간은 100분이 아니라 60분이에요.', _: `${m}분에서 60분까지 얼마나 남았는지 세어 보세요.` }, exp: `60 - ${m} = ${first}이에요.` },
            { q: `${d}분 가운데 ${first}분을 썼어요. 몇 분이 남았을까요?`, eq: `${d} - ${first} = □`, a: over, unit: '분', pic: hops(`${first}분`, '?'), why: { _: `${d}에서 ${first}을 빼 보세요.` }, exp: `${h + 1}시에서 ${over}분이 더 지나 ${end}이에요.` },
        ],
        exp: `${h + 1}시까지 ${first}분, 그 뒤로 ${over}분이라 ${end}이에요.`,
    };
};

const lesson2 = {
    warm: [changeSeconds],
    explore: {
        say: '3시 40분에 놀이를 시작했어요. 10분씩 시간이 지나요.', q: '40분이 지났어요. 지금은 4시 몇 분인가요?',
        tap: { label: '10분 지나기', n: 4, pic: (k) => face(k < 2 ? 3 : 4, (40 + k * 10) % 60) }, a: 20, unit: '분',
        why: { 80: '60분이 되면 다음 시가 돼요. 80분이라는 시각은 없어요.', 40: '40분은 지난 시간이에요. 지금 긴바늘을 읽어 보세요.', 4: '숫자 한 칸은 5분이에요. 5씩 뛰어 세어요.', _: '긴바늘이 가리키는 숫자까지 5씩 뛰어 세어 보세요.' }, exp: '4시까지 20분, 그 뒤로 20분이 지나 4시 20분이에요.',
    },
    show: [
        { say: '3시 40분처럼 한때를 가리키는 것은 시각, 40분 동안처럼 걸린 길이는 시간이에요.', pic: timeLine([[0, '3시 40분'], [1, '4시 20분']], [[0, 1, '40분 동안']]), eq: '시각 + 시간 = 시각' },
        { say: '분끼리 더하면 80분이에요. 60분은 1시간으로 바꿔요.', pic: rowsOf(CLOCK_TIME, [3, 40], ['', 40], '+'), eq: '40 + 40 = 80 → 1시간 20분' },
        { say: '시에 1을 더해 4시 20분이에요. 4시까지 먼저 가도 답이 같아요.', pic: timeLine([[0, '3시 40분'], [0.5, '4시'], [1, '4시 20분']], [[0, 0.5, '20분'], [0.5, 1, '20분']]), eq: '3시 40분 + 40분 = 4시 20분' },
        { say: '분과 초도 같아요. 같은 단위끼리 더하고, 60초를 1분으로 바꿔요.', pic: rowsOf(SHORT, [3, 40], [2, 35], '+'), eq: '40 + 35 = 75 → 1분 15초' },
        { say: '분은 올라온 1까지 더해서 6분이에요. 모두 6분 15초예요.', pic: rowsOf(SHORT, [3, 40], [2, 35], '+'), eq: '1 + 3 + 2 = 6' },
    ],
    make: [laterTime, addSpan],
    types: ['g3-time-sum:3'],
    remember: '같은 단위끼리 더하고, 60이 되면 윗단위 1로 바꿔요. 100이 아니에요.',
};

// --- 3. 시간의 뺄셈
const takeSpan = (r) => {
    const units = r.bool() ? SHORT : SPAN;
    const [x, y] = r.until(() => [[r.int(4, 9), r.int(1, 8) * 5], [r.int(1, 6), r.int(3, 11) * 5]], ([a, b]) => a[1] < b[1] && a[0] - b[0] >= 2);
    const say = ([a, b]) => `${a}${units[0]} ${b}${units[1]}`;
    return takeTwo(r, {
        x, y, base: 60, units, pic: rowsOf(units, x, y, '-'),
        q: units === SHORT ? `달리기를 민지는 ${say(x)}, 준호는 ${say(y)} 했어요. 민지는 얼마나 더 오래 했을까요?` : `${say(x)}짜리 행사에서 ${say(y)}이 지났어요. 남은 시간은 얼마일까요?`,
    });
};
const lasted = (r) => {
    const [x, y] = r.until(() => [[r.int(4, 11), r.int(1, 8) * 5], [r.int(1, 9), r.int(3, 11) * 5]], ([a, b]) => a[1] < b[1] && a[0] - b[0] >= 2 && a[0] - b[0] <= 5);
    const what = r.pick(['미술관을 구경했어요', '기차를 탔어요', '친구와 놀았어요', '동물원을 구경했어요']);
    const built = takeTwo(r, {
        x, y, base: 60, units: ['시', '분'], names: SPAN, pic: rowsOf(CLOCK_TIME, x, y, '-'),
        q: `${y[0]}시 ${y[1]}분부터 ${x[0]}시 ${x[1]}분까지 ${what}. 걸린 시간은 얼마일까요?`,
    });
    // A clock time is not a length: 1시간, not 1시, becomes 60분
    const fixText = (text) => text.replace(/1시를/g, '1시간을').replace(/1시는/g, '1시간은');
    const fixWhy = (why) => Object.fromEntries(Object.entries(why).map(([key, text]) => [key, fixText(text)]));
    return { ...built, exp: fixText(built.exp), why: fixWhy(built.why), steps: built.steps.map((step) => ({ ...step, q: fixText(step.q), exp: fixText(step.exp), why: fixWhy(step.why) })) };
};

const lesson3 = {
    warm: [laterTime],
    explore: {
        say: '지금은 4시 20분이에요. 40분 전으로 시계를 거꾸로 돌려 보세요.', q: '40분 전은 3시 몇 분인가요?',
        tap: { label: '10분 거꾸로', n: 4, pic: (k) => face(k < 3 ? 4 : 3, (80 - k * 10) % 60) }, a: 40, unit: '분',
        why: { 20: '20분은 처음 시각이에요. 지금 긴바늘을 읽어 보세요.', 80: '한 시간은 60분이에요. 긴바늘을 읽어 보세요.', 8: '숫자 한 칸은 5분이에요. 5씩 뛰어 세어요.', _: '긴바늘이 가리키는 숫자까지 5씩 뛰어 세어 보세요.' }, exp: '4시까지 20분, 또 20분을 거꾸로 가서 3시 40분이에요.',
    },
    show: [
        { say: '2시 50분부터 5시 10분까지 걸린 시간을 구해요. 끝난 시각에서 시작한 시각을 빼요.', pic: timeLine([[0, '2시 50분'], [1, '5시 10분']], [[0, 1, '?']]), eq: '5시 10분 - 2시 50분' },
        { say: '10에서 50을 뺄 수 없어요. 1시간을 60분으로 바꾸면 70분이에요.', pic: rowsOf(CLOCK_TIME, ['5 → 4', '10 → 70'], [2, 50], '-'), eq: '10 + 60 = 70' },
        { say: '분끼리 빼면 20분이에요.', pic: rowsOf(CLOCK_TIME, ['5 → 4', '10 → 70'], [2, 50], '-'), eq: '70 - 50 = 20' },
        { say: '시는 4에서 2를 빼요. 걸린 시간은 2시간 20분이에요.', pic: rowsOf(CLOCK_TIME, ['5 → 4', '10 → 70'], [2, 50], '-'), eq: '4 - 2 = 2' },
        { say: '그림으로 확인해요. 10분, 2시간, 10분을 더해도 2시간 20분이에요.', pic: timeLine([[0, '2시 50분'], [0.27, '3시'], [0.73, '5시'], [1, '5시 10분']], [[0, 0.27, '10분'], [0.27, 0.73, '2시간'], [0.73, 1, '10분']]), eq: '시각 - 시각 = 시간' },
    ],
    make: [takeSpan, lasted],
    types: ['g3-time-sum:2', 'g3-time-strip:3'],
    remember: '뺄 수 없으면 1시간을 60분으로, 1분을 60초로 바꿔서 빼요.',
};

export default [lesson1, lesson2, lesson3];
