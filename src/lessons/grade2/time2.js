import { clock, mixChoices, range } from '../kit.js';
import { calendar, clockCard, clockPic, dayBand, DAYS, isApart, lastHour, nextHour, timeBand, twoClocks } from './pics2.js';

const say = (h, m) => (m ? `${h}시 ${m}분` : `${h}시`);
const between = (h) => `${h}과 ${nextHour(h)} 사이`;

// --- 1. 5분 단위
const onlyLong = (m) => ({ ...clockPic(12, 0), items: clock(100, 100, 94, null, m) });
const longHand = (r) => {
    const k = r.int(2, 11);
    return {
        q: `긴바늘이 숫자 ${k}을 가리켜요. 몇 분일까요?`, pic: onlyLong(k * 5), a: k * 5, unit: '분',
        why: {
            [k]: `숫자를 그대로 읽었어요. 숫자 한 칸은 5분이에요.`, [k * 10]: '10씩 세었어요. 숫자 한 칸은 5분이에요.', [k * 5 - 5]: '한 칸 덜 세었어요. 숫자 1부터 5씩 세어요.', [k * 5 + 5]: '한 칸 더 세었어요. 숫자 12는 0분이에요.',
            _: '숫자 1부터 5, 10, 15로 5씩 세어 보세요.',
        },
        steps: [
            { q: '긴바늘이 숫자 1을 가리키면 몇 분일까요?', a: 5, unit: '분', pic: onlyLong(5), why: { 1: '작은 눈금이 5칸이에요. 1분이 아니에요.', _: '12와 1 사이의 작은 눈금을 세어 보세요.' }, exp: '작은 눈금 5칸이라서 5분이에요.' },
            { q: `숫자 ${k - 1}이면 ${(k - 1) * 5}분이에요. 숫자 ${k}이면 몇 분일까요?`, a: k * 5, unit: '분', pic: onlyLong(k * 5), why: { [(k - 1) * 5 + 1]: '숫자 한 칸은 1분이 아니라 5분이에요.', _: `${(k - 1) * 5}에 5를 더해요.` }, exp: `${(k - 1) * 5} + 5 = ${k * 5}이에요.` },
        ],
        exp: `5씩 ${k}번이니까 5 × ${k} = ${k * 5}, ${k * 5}분이에요.`,
    };
};
const fiveTime = (r) => r.until(() => [r.int(1, 12), r.int(1, 11) * 5], ([h, m]) => isApart(h, m) && m / 5 !== h);
const readFive = (r) => {
    const [h, m] = fiveTime(r);
    const k = m / 5;
    const right = say(h, m);
    const raw = say(h, k);
    const next = say(nextHour(h), m);
    const swapped = say(k, (h % 12) * 5);
    return {
        q: '시계가 나타내는 시각은 몇 시 몇 분일까요?', pic: clockPic(h, m), choices: mixChoices(r, right, [raw, next, swapped]), a: right,
        why: { [raw]: `긴바늘의 숫자를 그대로 읽었어요. 숫자 한 칸은 5분이에요.`, [next]: '짧은바늘이 아직 그 숫자에 닿지 않았어요. 방금 지난 숫자를 읽어요.', [swapped]: '두 바늘을 바꾸어 읽었어요. 짧은바늘이 시, 긴바늘이 분이에요.', _: '짧은바늘로 시, 긴바늘로 분을 읽어요.' },
        steps: [
            { q: '짧은바늘은 어느 두 수 사이에 있을까요?', choices: r.shuffle([between(h), between(nextHour(h)), between(lastHour(h))]), a: between(h), why: { _: '굵고 짧은 바늘의 끝을 따라가 보세요.' }, exp: `${between(h)}에 있으니 지난 수를 읽어 ${h}시예요.` },
            { q: '긴바늘은 어떤 숫자를 가리킬까요?', a: k, why: { [h]: '그것은 짧은바늘 쪽이에요. 긴바늘을 보세요.', _: '가늘고 긴 바늘의 끝에 있는 숫자를 읽어요.' }, exp: `긴바늘은 ${k}을 가리켜요.` },
            { q: `숫자 ${k}은 몇 분일까요?`, eq: `5 × ${k} = □`, a: m, unit: '분', why: { [k]: '숫자 한 칸은 5분이에요.', _: `5씩 ${k}번 뛰어 세어요.` }, exp: `5 × ${k} = ${m}이라서 ${m}분이에요.` },
        ],
        exp: `짧은바늘은 ${h}을 지났고, 긴바늘은 ${k}이라서 ${right}이에요.`,
    };
};
const findClock = (r) => {
    const [h, m] = r.until(() => fiveTime(r), ([x, y]) => isApart(nextHour(x), y) && isApart(y / 5, (x % 12) * 5));
    const kinds = r.shuffle([['right', h, m], ['next', nextHour(h), m], ['swapped', m / 5, (h % 12) * 5]]);
    const labels = ['가', '나', '다'];
    const said = { next: '짧은바늘이 다음 시까지 넘어갔어요. 짧은바늘이 어느 수를 지났는지 보세요.', swapped: '두 바늘이 바뀌었어요. 짧은바늘이 시를 나타내요.' };
    return {
        q: `${say(h, m)}을 나타내는 시계는 무엇일까요?`, choices: kinds.map(([, x, y], i) => clockCard(labels[i], x, y)), a: labels[kinds.findIndex(([kind]) => kind === 'right')],
        why: (answer) => said[kinds[labels.indexOf(answer)]?.[0]] ?? '두 바늘을 하나씩 확인해 보세요.',
        steps: [
            { q: `${m}분이면 긴바늘은 어떤 숫자를 가리킬까요?`, a: m / 5, why: { [m]: '시계의 숫자를 답해요. 5분마다 숫자 한 칸이에요.', _: `5씩 몇 번 세면 ${m}이 될까요?` }, exp: `5 × ${m / 5} = ${m}이라서 숫자 ${m / 5}이에요.` },
            { q: `${say(h, m)}이면 짧은바늘은 어디에 있을까요?`, choices: r.shuffle([between(h), between(nextHour(h))]), a: between(h), why: { _: `${h}시는 지났고 ${nextHour(h)}시는 아직 안 되었어요.` }, exp: `${between(h)}에 있어요.` },
        ],
        exp: `긴바늘은 ${m / 5}, 짧은바늘은 ${between(h)}에 있어야 해요.`,
    };
};
const lesson1 = {
    warm: [{ q: '시계가 나타내는 시각은 무엇일까요?', pic: clockPic(3, 30), choices: ['3시 30분', '4시 30분', '6시 3분'], a: '3시 30분', why: { '4시 30분': '짧은바늘은 아직 4에 닿지 않았어요. 지난 숫자를 읽어요.', '6시 3분': '두 바늘을 바꾸어 읽었어요. 짧은바늘이 시를 나타내요.' }, exp: '짧은바늘이 3과 4 사이, 긴바늘이 6이면 3시 30분이에요.' }],
    explore: {
        say: '긴바늘은 5분에 숫자 한 칸을 가요. 12에서 출발해요.', q: '2시 15분이 되게 긴바늘을 옮겨 보세요.', a: 15,
        slide: { min: 0, max: 55, step: 5, start: 0, pic: (v) => clockPic(2, v), label: (v) => (v ? `긴바늘이 숫자 ${v / 5}에 있어요` : '긴바늘이 숫자 12에 있어요') },
        why: (answer) => (Number(answer) < 15 ? '아직 15분이 안 됐어요. 한 칸에 5분씩 세며 더 가 보세요.' : '15분을 지났어요. 12부터 한 칸에 5분씩 다시 세어 보세요.'), exp: '5, 10, 15. 숫자 3을 가리키면 15분이에요.',
    },
    show: [
        { say: '긴바늘이 숫자 1을 가리키면 5분이에요. 작은 눈금이 5칸이에요.', pic: onlyLong(5), eq: '숫자 1 → 5분' },
        { say: '숫자가 한 칸 갈 때마다 5분씩 늘어나요. 5단과 같아요.', pic: clockPic(12, 20, { ring: true }), eq: '숫자 4 → 5 × 4 = 20분' },
        { say: '짧은바늘이 8과 9 사이에 있어요. 지난 수를 읽어 8시예요.', pic: clockPic(8, 15), eq: '8시' },
        { say: '긴바늘은 3을 가리켜요. 그래서 8시 15분이에요.', pic: clockPic(8, 15), eq: '8시 15분' },
        { say: '짧은바늘이 5에 가까워도 아직 5시가 아니에요.', pic: clockPic(4, 50), eq: '4시 50분' },
    ],
    make: [longHand, readFive, findClock],
    types: ['g2-read-time:1'],
    remember: '긴바늘의 숫자는 한 칸이 5분, 짧은바늘은 지난 수를 읽어요.',
};

// --- 2. 1분 단위
const oneTime = (r) => r.until(() => [r.int(1, 12), r.int(6, 59)], ([h, m]) => m % 5 !== 0 && isApart(h, m));
const smallTicks = (r) => {
    const m = r.until(() => r.int(6, 59), (v) => v % 5 !== 0);
    const [k, more] = [Math.floor(m / 5), m % 5];
    return {
        q: `긴바늘이 숫자 ${k}에서 작은 눈금 ${more}칸을 더 갔어요. 몇 분일까요?`, pic: onlyLong(m), a: m, unit: '분',
        why: {
            [k + more]: `숫자 ${k}은 ${k}분이 아니에요. 5분씩 ${k}번이에요.`, [k * 5]: `숫자 ${k}까지만 읽었어요. 작은 눈금 ${more}칸도 더해요.`, [k * 5 + more * 5]: '작은 눈금 한 칸은 5분이 아니라 1분이에요.', [k * 10 + more]: '숫자를 이어 썼어요. 숫자 한 칸은 5분이에요.',
            _: `숫자 ${k}까지 5씩 세고, 작은 눈금은 1씩 더 세어요.`,
        },
        steps: [
            { q: `숫자 ${k}까지는 몇 분일까요?`, eq: `5 × ${k} = □`, a: k * 5, unit: '분', why: { [k]: '숫자 한 칸은 5분이에요.', _: `5씩 ${k}번 뛰어 세어요.` }, exp: `${k * 5}분이에요.` },
            { q: `작은 눈금 ${more}칸을 더 가면 몇 분일까요?`, eq: `${k * 5} + ${more} = □`, a: m, unit: '분', why: { _: '작은 눈금 한 칸은 1분이에요.' }, exp: `${k * 5} + ${more} = ${m}이에요.` },
        ],
        exp: `${k * 5}분에서 ${more}분 더 가서 ${m}분이에요.`,
    };
};
const readOne = (r) => {
    const [h, m] = oneTime(r);
    const [k, more] = [Math.floor(m / 5), m % 5];
    return {
        q: `시계가 나타내는 시각은 ${h}시 몇 분일까요?`, pic: clockPic(h, m), a: m, unit: '분',
        why: { [k + more]: '큰 숫자를 그대로 더했어요. 큰 숫자 한 칸은 5분이에요.', [k * 5]: '바늘이 큰 숫자를 조금 지났어요. 작은 눈금도 세어요.', [k]: '숫자를 그대로 읽었어요. 5씩 세어야 해요.', [m + 1]: '한 칸 더 세었어요. 작은 눈금을 다시 세어 보세요.', [m - 1]: '한 칸 덜 세었어요. 작은 눈금을 다시 세어 보세요.', [k * 5 + 5 + more]: '아직 닿지 않은 숫자부터 세었어요. 방금 지난 숫자부터 세어요.', _: '긴바늘이 방금 지난 큰 숫자부터 찾아보세요.' },
        steps: [
            { q: '긴바늘이 방금 지난 큰 숫자는 무엇일까요?', a: k, why: { [k + 1]: '그 숫자에는 아직 닿지 않았어요. 바로 앞 숫자를 보세요.', _: '긴바늘은 12에서 1, 2, 3 쪽으로 가요. 지나온 숫자를 찾아요.' }, exp: `숫자 ${k}을 지났으니 ${k * 5}분이 넘었어요.` },
            { q: `숫자 ${k}에서 작은 눈금을 몇 칸 더 갔을까요?`, a: more, unit: '칸', why: { _: `숫자 ${k}의 긴 눈금 다음부터 한 칸씩 세어요.` }, exp: `${more}칸이니까 ${more}분이에요.` },
            { q: '두 수를 더하면 몇 분일까요?', eq: `${k * 5} + ${more} = □`, a: m, unit: '분', why: { _: '십의 자리는 그대로 두고 일의 자리를 더해요.' }, exp: `${m}분이에요.` },
        ],
        exp: `${k * 5}분에서 ${more}분을 더 가서 ${h}시 ${m}분이에요.`,
    };
};
const readWhole = (r) => {
    const [h, m] = r.until(() => oneTime(r), ([, y]) => y > 30);
    const [k, more] = [Math.floor(m / 5), m % 5];
    const right = say(h, m);
    const [next, raw, flat] = [say(nextHour(h), m), say(h, k + more), say(h, k * 5)];
    return {
        q: '시계가 나타내는 시각을 고르세요.', pic: clockPic(h, m), choices: mixChoices(r, right, [next, raw, flat]), a: right,
        why: { [next]: `짧은바늘은 아직 ${nextHour(h)}에 닿지 않았어요. 지난 수를 읽어요.`, [raw]: '긴바늘의 큰 숫자는 5분씩 세어야 해요.', [flat]: '작은 눈금을 빠뜨렸어요. 큰 숫자를 지나 몇 칸 더 갔나요?' },
        steps: [
            { q: '짧은바늘이 방금 지난 숫자는 무엇일까요?', a: h, why: { [nextHour(h)]: '가까이 있지만 아직 닿지 않았어요.', _: '굵고 짧은 바늘을 보세요.' }, exp: `${h}을 지났으니 ${h}시예요.` },
            { q: `긴바늘은 숫자 ${k}에서 ${more}칸 더 갔어요. 몇 분일까요?`, a: m, unit: '분', why: { [k + more]: `숫자 ${k}은 ${k * 5}분이에요.`, _: `${k * 5}에 ${more}을 더해요.` }, exp: `${k * 5} + ${more} = ${m}이에요.` },
        ],
        exp: `짧은바늘은 ${h}을 지났고 긴바늘은 ${m}분이에요. ${right}이에요.`,
    };
};
const lesson2 = {
    warm: [readFive],
    explore: {
        say: '긴바늘이 작은 눈금 한 칸을 가면 1분이에요.', q: '9시 몇 분이 되었나요?', tap: { label: '1분 지나기', n: 3, pic: (k) => clockPic(9, 15 + k) }, a: 18, unit: '분',
        why: { 15: '처음 시각이에요. 작은 눈금 3칸을 더 갔어요.', 3: '3분은 새로 지난 시간이에요. 15분에서 이어서 세어요.', 6: '숫자 3은 3분이 아니라 15분이에요.', _: '숫자 3이 15분이에요. 거기서 16, 17로 이어 세어 보세요.' }, exp: '15분에서 3분이 지나 18분이에요.',
    },
    show: [
        { say: '작은 눈금 한 칸은 1분이에요. 숫자 사이에 5칸이 있어요.', pic: onlyLong(1), eq: '작은 눈금 한 칸 = 1분' },
        { say: '큰 숫자까지는 5씩 세요. 숫자 4까지 20분이에요.', pic: onlyLong(20), eq: '5 × 4 = 20' },
        { say: '숫자 4를 지나 2칸 더 갔어요. 20분에 2분을 더해요.', pic: onlyLong(22), eq: '20 + 2 = 22분' },
        { say: '짧은바늘은 8을 지났어요. 8시 22분이에요.', pic: clockPic(8, 22), eq: '8시 22분' },
        { say: '짧은바늘이 다음 수에 가까울 때도 지난 수를 읽어요.', pic: clockPic(10, 43), eq: '10시 43분' },
    ],
    make: [smallTicks, readOne, readWhole],
    types: ['g2-read-time:2'],
    remember: '큰 숫자까지 5씩 세고, 작은 눈금은 1씩 더 세어요.',
};

// --- 3. 몇 분 전
const nearHour = (r) => r.until(() => [r.int(1, 12), r.pick([50, 55])], ([h, m]) => isApart(h, m));
const untilHour = (r) => {
    const [h, m] = nearHour(r);
    const next = nextHour(h);
    const left = 60 - m;
    return {
        q: `${say(h, m)}이에요. ${next}시가 되려면 몇 분이 더 지나야 할까요?`, pic: clockPic(h, m), a: left, unit: '분',
        why: { [m]: `${m}분은 이미 지난 시간이에요. 남은 시간을 찾아요.`, [left / 5]: '남은 숫자 칸의 수예요. 한 칸은 5분이에요.', 1: '작은 눈금이 아니라 숫자 칸이 남았어요. 한 칸은 5분이에요.', _: '긴바늘이 12까지 가려면 숫자를 몇 칸 더 가야 할까요?' },
        steps: [
            { q: '긴바늘이 12까지 가려면 숫자를 몇 칸 더 가야 할까요?', a: left / 5, unit: '칸', why: { _: '긴바늘에서 12까지 숫자를 한 칸씩 세어요.' }, exp: `${left / 5}칸 남았어요.` },
            { q: `한 칸이 5분이에요. ${left / 5}칸은 몇 분일까요?`, eq: `5 × ${left / 5} = □`, a: left, unit: '분', why: { _: '5씩 뛰어 세어요.' }, exp: `${left}분이에요.` },
        ],
        exp: `${m}분에서 ${left}분이 더 지나면 60분, 바로 ${next}시예요.`,
    };
};
const toBefore = (r) => {
    const [h, m] = nearHour(r);
    const next = nextHour(h);
    const left = 60 - m;
    const right = `${next}시 ${left}분 전`;
    const [sameHour, sameMinute, otherFive] = [`${h}시 ${left}분 전`, `${next}시 ${m}분 전`, `${next}시 ${15 - left}분 전`];
    return {
        q: `${say(h, m)}과 같은 시각은 무엇일까요?`, pic: clockPic(h, m), choices: r.shuffle([right, sameHour, sameMinute, otherFive]), a: right,
        why: { [sameHour]: `${h}시는 벌써 지났어요. 이제 다가올 시를 써요.`, [sameMinute]: `${m}분은 지난 시간이에요. 남은 시간을 써야 해요.`, [otherFive]: '남은 칸을 다시 세어 보세요. 한 칸은 5분이에요.' },
        steps: [
            { q: '곧 몇 시가 될까요?', a: next, unit: '시', why: { [h]: `${h}시는 이미 지났어요. 다음 시를 생각해요.`, _: '짧은바늘이 거의 닿은 숫자를 보세요.' }, exp: `곧 ${next}시가 돼요.` },
            { q: `${next}시까지 몇 분이 남았을까요?`, a: left, unit: '분', why: { [m]: '지난 시간이에요. 남은 시간을 구해요.', _: '긴바늘에서 12까지 5씩 세어 보세요.' }, exp: `${left}분 남았어요.` },
        ],
        exp: `${next}시가 되기 ${left}분 전이라서 ${right}이라고 해요.`,
    };
};
const fromBefore = (r) => {
    const [h, m] = nearHour(r);
    const next = nextHour(h);
    const left = 60 - m;
    return {
        q: `${next}시 ${left}분 전은 ${h}시 몇 분일까요?`, a: m, unit: '분',
        why: { [left]: `${left}분은 ${next}시까지 남은 시간이에요. 60분에서 빼 보세요.`, [60 + left]: '더하지 않아요. 전은 그보다 앞선 시각이에요.', [100 - left]: '1시간은 100분이 아니라 60분이에요.', [105 - m]: '5분 차이가 나요. 12에서 거꾸로 5씩 세어 보세요.', _: '긴바늘을 12에서 거꾸로 5분씩 옮겨 보세요.' },
        steps: [
            { q: `${next}시에서 거꾸로 가요. 긴바늘은 12에서 숫자를 몇 칸 거꾸로 갈까요?`, a: left / 5, unit: '칸', pic: clockPic(next === 12 || next === 1 ? 6 : next, 0), why: { [left]: '분이 아니라 숫자 칸을 세어요. 한 칸이 5분이에요.', _: `5분에 한 칸이에요. ${left}분이면 몇 칸일까요?` }, exp: `${left / 5}칸 거꾸로 가요.` },
            { q: `60분에서 ${left}분을 빼면 몇 분일까요?`, eq: `60 - ${left} = □`, a: m, unit: '분', why: { _: '한 바퀴 60분에서 거꾸로 세어 보세요.' }, exp: `60 - ${left} = ${m}이에요.` },
        ],
        exp: `${next}시가 되기 ${left}분 전이니까 ${say(h, m)}이에요.`,
    };
};
const lesson3 = {
    warm: [readOne],
    explore: {
        say: '7시 50분이에요. 긴바늘을 밀어 8시로 만들어 보세요.', q: '긴바늘이 12까지 가면 8시예요. 8시로 맞춰 보세요.', a: 60,
        slide: { min: 45, max: 65, step: 5, start: 50, pic: (v) => (v < 60 ? clockPic(7, v) : clockPic(8, v - 60)), label: (v) => (v === 50 ? '7시 50분이에요' : v > 50 ? `${v - 50}분 지났어요` : '5분 거꾸로 돌렸어요') },
        why: { _: '긴바늘이 숫자 12를 똑바로 가리켜야 해요.' }, exp: '7시 50분에서 10분이 더 지나면 8시예요.',
    },
    show: [
        { say: '7시 50분이에요. 8시가 되려면 10분이 남았어요.', pic: clockPic(7, 50), eq: '7시 50분' },
        { say: '그래서 8시 10분 전이라고도 해요. 같은 시각이에요.', pic: clockPic(7, 50), eq: '7시 50분 = 8시 10분 전' },
        { say: '7시 55분은 5분만 지나면 8시예요. 8시 5분 전이에요.', pic: clockPic(7, 55), eq: '7시 55분 = 8시 5분 전' },
        { say: '앞에는 다가올 시를 쓰고, 뒤에는 남은 시간을 써요.', eq: '다가올 시 + 남은 분 + 전' },
        { say: '거꾸로 바꿀 때는 60분에서 빼요. 9시 10분 전이에요.', pic: clockPic(8, 50), eq: '60 - 10 = 50 → 8시 50분' },
    ],
    make: [untilHour, toBefore, fromBefore],
    types: ['g2-read-time:3'],
    remember: '7시 50분은 8시가 되기 10분 전, 8시 10분 전이에요.',
};

// --- 4. 1시간과 걸린 시간
const convert = (r) => {
    const m = r.int(1, 11) * 5;
    const isDown = r.bool();
    return {
        q: isDown ? `1시간 ${m}분은 몇 분일까요?` : `${60 + m}분은 1시간 몇 분일까요?`, a: isDown ? 60 + m : m, unit: '분',
        why: isDown ? { [100 + m]: '1시간을 100분으로 생각했어요. 긴바늘이 한 바퀴 돌면 60분이에요.', [1 + m]: '1시간을 1분으로 더했어요. 먼저 1시간을 분으로 바꿔요.', [m]: '1시간이 빠졌어요. 1시간도 분으로 바꾸어 더해요.', 60: `60분은 1시간뿐이에요. ${m}분을 더해요.`, _: '1시간은 60분이에요. 거기에 나머지를 더해요.' }
            : { [60 + m]: '전체 시간이에요. 1시간을 빼고 남은 분을 써요.', [m - 40]: '100분을 뺐어요. 1시간은 60분이에요.', 60: '60분은 1시간이에요. 그만큼을 빼고 남은 것을 써요.', _: '60분을 1시간으로 묶고 남은 것을 찾아요.' },
        steps: [
            { q: '1시간은 몇 분일까요?', a: 60, unit: '분', why: { 100: '1m는 100cm이지만 시간은 달라요. 시계의 작은 눈금은 60칸이에요.', 12: '숫자는 12개이지만 숫자 한 칸이 5분이에요.', _: '긴바늘이 한 바퀴 도는 시간이에요.' }, exp: '1시간은 60분이에요.' },
            isDown ? { q: `60분에 ${m}분을 더하면 몇 분일까요?`, eq: `60 + ${m} = □`, a: 60 + m, unit: '분', why: { _: '십의 자리끼리 더해 보세요.' }, exp: `60 + ${m} = ${60 + m}이에요.` }
                : { q: `${60 + m}분에서 60분을 빼면 몇 분일까요?`, eq: `${60 + m} - 60 = □`, a: m, unit: '분', why: { _: '60부터 이어서 세어 보세요.' }, exp: `${m}분이 남아요.` },
        ],
        exp: `1시간은 60분이라서 1시간 ${m}분은 ${60 + m}분이에요.`,
    };
};
const onBand = (r) => {
    const h = r.int(1, 10);
    const [from, to] = r.until(() => [r.int(0, 5) * 10, r.int(6, 12) * 10], ([a, b]) => b - a >= 30 && b - a !== 60);
    const spent = to - from;
    const [start, end] = [say(h, from), say(h + Math.floor(to / 60), to % 60)];
    return {
        q: `${start}부터 ${end}까지 색칠했어요. 걸린 시간은 몇 분일까요?`, pic: timeBand(h, from, to), a: spent, unit: '분',
        why: { [spent / 10]: '칸의 수예요. 한 칸은 10분이에요.', [spent + 10]: '한 칸을 더 세었어요. 색칠한 칸만 세어요.', [spent - 10]: '한 칸을 덜 세었어요. 색칠한 칸을 다시 세어요.', [spent + 40]: '1시간은 100분이 아니라 60분이에요. 칸을 10분씩 세어 보세요.', _: '색칠한 칸을 10분씩 세어 보세요.' },
        steps: [
            { q: '색칠한 칸은 몇 칸일까요?', a: spent / 10, unit: '칸', pic: timeBand(h, from, to), why: { _: '노란 칸과 초록 칸을 모두 세어요.' }, exp: `${spent / 10}칸이에요.` },
            { q: `한 칸이 10분이면 ${spent / 10}칸은 몇 분일까요?`, a: spent, unit: '분', why: { _: '10, 20, 30. 10씩 세어요.' }, exp: `${spent}분이에요.` },
        ],
        exp: `10분짜리 ${spent / 10}칸이라서 ${spent}분이에요.`,
    };
};
const elapsed = (r) => {
    const [h, a, b] = r.until(() => [r.int(1, 11), r.int(6, 10) * 5, r.int(2, 6) * 5], ([x, y, z]) => isApart(x, y) && isApart(nextHour(x), z) && 60 - y !== z);
    const next = nextHour(h);
    const first = 60 - a;
    const spent = first + b;
    return {
        q: `${say(h, a)}에 숙제를 시작해서 ${say(next, b)}에 끝났어요. 몇 분이 걸렸을까요?`, pic: twoClocks([h, a], [next, b]), a: spent, unit: '분',
        why: { [Math.abs(a - b)]: '분끼리 뺐어요. 시도 바뀌었으니 정각을 거쳐서 세어요.', [a + b]: `분끼리 더했어요. 먼저 ${next}시까지 몇 분인지 구해요.`, [first]: `${next}시까지만 세었어요. 그 뒤의 ${b}분도 더해요.`, [b]: `${next}시부터만 세었어요. 그 앞의 시간도 더해요.`, [spent + 40]: '1시간을 100분으로 생각했어요. 1시간은 60분이에요.', _: `먼저 ${next}시까지, 그다음 ${next}시부터 나누어 세어요.` },
        steps: [
            { q: `${say(h, a)}부터 ${next}시까지는 몇 분일까요?`, eq: `60 - ${a} = □`, a: first, unit: '분', why: { [a]: `이미 지난 분이에요. ${next}시까지 남은 시간을 구해요.`, _: '긴바늘에서 12까지 5분씩 세어요.' }, exp: `${first}분이에요.` },
            { q: `${next}시부터 ${say(next, b)}까지는 몇 분일까요?`, a: b, unit: '분', why: { _: '정각에서 긴바늘이 움직인 만큼이에요.' }, exp: `${b}분이에요.` },
            { q: '두 시간을 더하면 몇 분일까요?', eq: `${first} + ${b} = □`, a: spent, unit: '분', why: { _: '두 수를 더해요.' }, exp: `${first} + ${b} = ${spent}이에요.` },
        ],
        exp: `${next}시까지 ${first}분, 그 뒤로 ${b}분이라서 모두 ${spent}분이에요.`,
    };
};
const lesson4 = {
    warm: [untilHour],
    explore: {
        say: '3시에 놀기 시작했어요. 긴바늘을 한 바퀴 돌려 보세요.', q: '4시가 되게 맞춰 보세요.', a: 60,
        slide: { min: 0, max: 70, step: 10, start: 0, pic: (v) => (v < 60 ? clockPic(3, v) : clockPic(4, v - 60)), label: (v) => `${v}분 지났어요` },
        why: (answer) => (Number(answer) < 60 ? '짧은바늘이 아직 4에 닿지 않았어요. 긴바늘을 더 돌려 보세요.' : '4시를 지났어요. 긴바늘이 12에 오게 해 보세요.'), exp: '긴바늘이 한 바퀴를 돌면 60분이 지나고 4시가 돼요.',
    },
    show: [
        { say: '긴바늘이 한 바퀴 돌면 60분이에요. 60분은 1시간이에요.', pic: twoClocks([3, 0], [4, 0]), eq: '60분 = 1시간' },
        { say: '1시간 20분은 60분에 20분을 더해요.', pic: timeBand(2, 0, 80), eq: '1시간 20분 = 80분' },
        { say: '띠의 한 칸은 10분이에요. 색칠한 칸이 걸린 시간이에요.', pic: timeBand(2, 40, 90), eq: '10분씩 5칸 → 50분' },
        { say: '2시 40분부터 3시까지는 20분이에요. 딱 3시를 정각이라고 해요.', pic: timeBand(2, 40, 60), eq: '2시 40분 → 3시: 20분' },
        { say: '3시부터 3시 30분까지는 30분이에요. 둘을 더해요.', pic: timeBand(2, 40, 90), eq: '20 + 30 = 50분' },
    ],
    make: [convert, onBand, elapsed],
    types: ['g2-duration:2'],
    remember: '1시간은 60분이에요. 걸린 시간은 정각에서 나누어 세어요.',
};

// --- 5. 하루와 달력
const facts = (r) => {
    const n = r.int(2, 4);
    const x = r.int(1, 6);
    const [q, a, unitWord, step, known, plus, why] = r.pick([
        [`${n}주일은 며칠일까요?`, 7 * n, '일', '1주일은 며칠일까요?', 7, `7 × ${n} = □`, { [n + 7]: `7과 ${n}을 더했어요. 7일이 ${n}번이에요.`, [5 * n]: '1주일에는 토요일과 일요일도 있어요. 7일이에요.', [n * 10]: '1주일은 10일이 아니라 7일이에요.' }],
        [`1주일 ${x}일은 며칠일까요?`, 7 + x, '일', '1주일은 며칠일까요?', 7, `7 + ${x} = □`, { [1 + x]: '1주일을 1일로 더했어요. 먼저 며칠인지 바꿔요.', [10 + x]: '1주일은 10일이 아니라 7일이에요.' }],
        [`1일 ${x}시간은 몇 시간일까요?`, 24 + x, '시간', '하루는 몇 시간일까요?', 24, `24 + ${x} = □`, { [12 + x]: '짧은바늘은 하루에 두 바퀴 돌아요. 하루는 12시간의 두 배예요.', [1 + x]: '1일을 1시간으로 더했어요. 먼저 몇 시간인지 바꿔요.' }],
        [`1년 ${x}개월은 몇 개월일까요?`, 12 + x, '개월', '1년은 몇 개월일까요?', 12, `12 + ${x} = □`, { [10 + x]: '1년은 10개월이 아니에요. 1월부터 12월까지 있어요.', [1 + x]: '1년을 1개월로 더했어요. 먼저 몇 개월인지 바꿔요.' }],
    ]);
    return {
        q, a, unit: unitWord, why: { ...why, _: `${step} 그것부터 떠올려 보세요.` },
        steps: [
            { q: step, a: known, unit: unitWord, why: { ...(known === 24 && { 12: '오전만 세었어요. 오전 12시간과 오후 12시간을 더해요.' }), _: { 7: '일요일부터 토요일까지 세어 보세요.', 24: '오전 12시간, 오후 12시간이에요.', 12: '1월부터 12월까지 세어 보세요.' }[known] }, exp: `${known}${unitWord}이에요.` },
            { q: '이제 식을 계산해요.', eq: plus, a, unit: unitWord, why: { _: plus.includes('×') ? '7씩 뛰어 세어요.' : `${known}부터 이어서 세어요.` }, exp: `${plus.replace('□', a)}이에요.` },
        ],
        exp: `${plus.replace('□', a)}이라서 ${a}${unitWord}이에요.`,
    };
};
const throughNoon = (r) => {
    const [a, b] = [r.int(7, 11), r.int(1, 8)];
    const morning = 12 - a;
    const total = morning + b;
    return {
        q: `오전 ${a}시부터 오후 ${b}시까지는 몇 시간일까요?`, pic: dayBand(a, 12 + b), a: total, unit: '시간',
        why: { [Math.abs(a - b)]: '두 수를 뺐어요. 낮 12시를 지나면 다시 1시부터 시작해요.', [a + b]: '두 수를 더했어요. 낮 12시까지 몇 시간인지 먼저 구해요.', [morning]: '낮 12시까지만 세었어요. 오후도 더해요.', [b]: '오후만 세었어요. 오전도 더해요.', _: '색칠한 칸을 세어 보세요. 한 칸은 1시간이에요.' },
        steps: [
            { q: `오전 ${a}시부터 낮 12시까지는 몇 시간일까요?`, eq: `12 - ${a} = □`, a: morning, unit: '시간', pic: dayBand(a, 12), why: { _: '노란 칸을 세어 보세요.' }, exp: `${morning}시간이에요.` },
            { q: `낮 12시부터 오후 ${b}시까지는 몇 시간일까요?`, a: b, unit: '시간', pic: dayBand(12, 12 + b), why: { _: '초록 칸을 세어 보세요.' }, exp: `${b}시간이에요.` },
            { q: '모두 더하면 몇 시간일까요?', eq: `${morning} + ${b} = □`, a: total, unit: '시간', why: { _: '오전과 오후를 더해요.' }, exp: `${total}시간이에요.` },
        ],
        exp: `낮 12시까지 ${morning}시간, 그 뒤로 ${b}시간이라서 ${total}시간이에요.`,
    };
};

const weekLater = (r) => {
    const first = r.int(0, 6);
    const day = r.int(1, 14);
    const weeks = r.int(1, 2);
    const a = day + weeks * 7;
    const name = DAYS[(first + day - 1) % 7];
    return {
        q: `${day}일은 ${name}요일이에요. ${weeks}주일 뒤는 며칠일까요?`, pic: calendar(first, 30, (d) => d === day), a, unit: '일',
        why: { [day + weeks]: '하루씩 갔어요. 1주일은 7일이에요.', [day + weeks * 7 - 1]: '하루가 모자라요. 같은 요일인지 확인해 보세요.', [day + weeks * 7 + 1]: '하루가 더 갔어요. 같은 요일인지 확인해 보세요.', ...(day > 7 && { [day - 7]: '1주일 전이에요. 아래쪽으로 내려가요.' }), [day + 14 / weeks]: `${weeks}주일을 다시 세어 보세요. 한 줄이 1주일이에요.`, _: '색칠한 날에서 바로 아래 칸으로 내려가 보세요.' },
        steps: [
            { q: `${day}일 바로 아래 칸은 며칠일까요?`, a: day + 7, unit: '일', pic: calendar(first, 30, (d) => d === day), why: { _: '색칠한 칸의 바로 아래를 읽어요.' }, exp: `${day} + 7 = ${day + 7}이에요. 아래로 한 칸이 1주일이에요.` },
            { q: `${name}요일은 며칠마다 돌아올까요?`, a: 7, unit: '일', why: { _: '달력 한 줄에 있는 날의 수를 세어요.' }, exp: `7일마다 돌아와요. ${weeks}주일 뒤는 아래로 ${weeks}칸이에요.` },
        ],
        exp: `${weeks}주일은 ${weeks * 7}일이에요. ${day} + ${weeks * 7} = ${a}이라서 ${a}일이고, 같은 ${name}요일이에요.`,
    };
};
const lesson5 = {
    warm: [convert],
    explore: {
        say: '달력에서 같은 요일은 세로로 놓여 있어요.', q: '화요일을 하나씩 찾아요. 며칠씩 커질까요?', tap: { label: '다음 화요일 찾기', n: 3, pic: (k) => calendar(0, 30, (d) => range(k + 1).some((i) => d === 3 + i * 7)) }, a: 7, unit: '일',
        why: { 1: '바로 옆은 다음 날이에요. 색칠한 날끼리 견주어 보세요.', 3: '3일은 첫째 화요일이에요. 다음 화요일과의 차를 구해요.', _: '3에서 10까지 몇을 더해야 할까요?' }, exp: '3, 10, 17, 24. 같은 요일은 7일마다 돌아와요.',
    },
    show: [
        { say: '하루는 24시간이에요. 밤 12시에 시작해요.', pic: dayBand(0, 24), eq: '1일 = 24시간' },
        { say: '밤 12시부터 낮 12시까지는 오전, 그 뒤는 오후예요.', pic: dayBand(0, 12), eq: '오전 12시간 + 오후 12시간' },
        { say: '오전 9시부터 오후 2시까지는 낮 12시에서 나누어 세요.', pic: dayBand(9, 14), eq: '3 + 2 = 5시간' },
        { say: '1주일은 7일이에요. 아래로 한 칸 가면 1주일 뒤예요.', pic: calendar(2, 31, (d) => d === 5 || d === 12), eq: '1주일 = 7일' },
        { say: '1년은 1월부터 12월까지 12개월이에요.', eq: '1년 = 12개월' },
        { say: '한 달은 30일이나 31일이에요. 2월만 28일이나 29일이에요.', eq: '30일이나 31일, 2월은 28일이나 29일' },
    ],
    make: [throughNoon, weekLater, facts],
    types: ['g2-days:2'],
    remember: '하루는 24시간, 1주일은 7일, 1년은 12개월이에요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
