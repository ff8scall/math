import { card, clock, LABELS, pic, text, withParticle } from '../kit.js';

const next = (h) => (h % 12) + 1;
const before = (h) => ((h + 10) % 12) + 1;
const say = (h, m) => (m ? `${h}시 30분` : `${h}시`);
const [CX, CY, R] = [90, 84, 78];
// only: 'short' or 'long' leaves one hand on the clock
const face = (h, m, { only, cx = CX, cy = CY, r = R } = {}) => clock(cx, cy, r, h, m).filter((item) => {
    if (item.t !== 'line' || item.x1 !== cx || item.y1 !== cy) return true;
    return !only || (only === 'short') === (item.style === 'bold');
});
const clockPic = (h, m = 0, options) => pic(180, 168, face(h, m, options), { px: 240 });
const clockCard = (label, h, m) => card(label, 140, 140, clock(70, 70, 65, h, m));
const clocksPic = (times, names = LABELS) => pic(340, 132, times.flatMap(([h, m], i) => [...face(h, m, { cx: 58 + i * 112, cy: 54, r: 52 }), text(58 + i * 112, 120, names[i], { size: 15, bold: true })]), { px: 460 });

// --- 1. 몇 시
const readHour = (r) => {
    const h = r.int(1, 12);
    return {
        q: '시계는 몇 시일까요?', pic: clockPic(h), a: h, unit: '시',
        why: {
            [before(h)]: '바로 옆의 수예요. 짧은바늘 끝을 따라가 보세요.', [next(h)]: '바로 옆의 수예요. 짧은바늘 끝을 따라가 보세요.',
            12: '12는 긴바늘이 가리켜요. 짧고 굵은 바늘을 보세요.',
            _: '짧고 굵은 바늘이 가리키는 수를 읽어 보세요.',
        },
        steps: [
            { q: '긴바늘은 어느 수를 가리킬까요?', pic: clockPic(h, 0, { only: 'long' }), a: 12, why: { _: '긴바늘의 끝을 따라가 보세요. 맨 위의 수예요.' }, exp: '긴바늘이 12를 가리키면 몇 시예요.' },
            { q: '짧은바늘은 어느 수를 가리킬까요?', pic: clockPic(h, 0, { only: 'short' }), a: h, why: { _: '짧은바늘의 끝을 따라가 보세요.' }, exp: `짧은바늘이 ${h}을 가리켜서 ${h}시예요.` },
        ],
        exp: `긴바늘이 12, 짧은바늘이 ${h}을 가리켜서 ${h}시예요.`,
    };
};
const findHour = (r) => {
    const h = r.until(() => r.int(1, 12), (v) => v !== 12 && v !== 6);
    // The hands the other way round, and an hour beside it
    const all = r.shuffle([[h, 0, ''], [12, h * 5, '긴바늘과 짧은바늘이 바뀌었어요. 짧은바늘을 보세요.'], [r.bool() ? next(h) : before(h), 0, '']]);
    const at = all.findIndex(([x, m]) => x === h && m === 0);
    return {
        q: `${h}시를 나타내는 시계는 무엇일까요?`, choices: all.map(([x, m], i) => clockCard(LABELS[i], m ? 12 - m / 60 : x, m)), a: LABELS[at],
        why: Object.fromEntries(all.map(([x, , said], i) => [LABELS[i], said || `이 시계는 ${x}시예요. 짧은바늘이 가리키는 수를 보세요.`])),
        steps: [
            { q: `${h}시일 때 긴바늘은 어디를 가리킬까요?`, choices: [12, h], a: 12, why: { _: '몇 시일 때 긴바늘은 언제나 맨 위를 가리켜요.' }, exp: '긴바늘은 12를 가리켜요.' },
            { q: `${h}시일 때 짧은바늘은 어디를 가리킬까요?`, choices: [12, h], a: h, why: { _: '몇 시인지는 짧은바늘이 알려 줘요.' }, exp: `짧은바늘은 ${h}을 가리켜요.` },
            { q: '세 시계 중에서 어느 것일까요?', pic: clocksPic(all.map(([x, m]) => [m ? 12 - m / 60 : x, m])), choices: LABELS.slice(0, 3), a: LABELS[at], why: { _: `긴바늘이 12, 짧은바늘이 ${h}인 시계를 찾아요.` }, exp: `${LABELS[at]} 시계가 ${h}시예요.` },
        ],
        exp: `긴바늘은 12, 짧은바늘은 ${h}을 가리켜요.`,
    };
};
const lesson1 = {
    warm: [{ q: '? 자리에 알맞은 수는 무엇일까요?', pic: pic(180, 168, face(12, 0).filter((item) => !(item.t === 'line' && item.x1 === CX && item.y1 === CY)).map((item) => (item.s === '8' ? { ...item, s: '?', bold: true, tone: 'help' } : item)), { px: 240 }), a: 8, why: { 6: '6은 맨 아래에 있어요. 7 다음 수를 찾아요.', _: '1부터 시계를 따라 차례대로 세어 보세요.' }, exp: '7 다음은 8이에요.' }],
    explore: {
        say: '짧은바늘을 움직여 보세요.', q: '짧은바늘이 4를 가리키게 해 보세요.', slide: { min: 1, max: 12, step: 1, start: 1, pic: (v) => clockPic(v), label: () => '밀어서 움직여요' }, a: 4, unit: '시',
        why: { _: '짧고 굵은 바늘을 숫자 4에 맞춰 보세요.' }, exp: '짧은바늘이 4를 가리키면 4시예요.',
    },
    show: [
        { say: '시계에는 바늘이 두 개 있어요. 이것은 짧은바늘이에요.', pic: clockPic(3, 0, { only: 'short' }), eq: '짧은바늘' },
        { say: '이것은 긴바늘이에요. 지금 12를 가리켜요.', pic: clockPic(3, 0, { only: 'long' }), eq: '긴바늘' },
        { say: '긴바늘이 12를 가리키면 몇 시예요.', pic: clockPic(3), eq: '3시' },
        { say: '몇 시인지는 짧은바늘을 읽어요. 이번에는 8시예요.', pic: clockPic(8), eq: '8시' },
        { say: '두 바늘이 12에서 만나면 12시예요.', pic: clockPic(12), eq: '12시' },
    ],
    make: [readHour, findHour],
    types: ['g1-read-clock:1', 'g1-choose-clock:1'],
    remember: '긴바늘이 12일 때 짧은바늘의 수가 몇 시예요.',
};

// --- 2. 몇 시 30분
const readHalf = (r) => {
    const h = r.int(1, 12);
    return {
        q: '시계는 몇 시 30분일까요?', pic: clockPic(h, 30), a: h, unit: '시 30분',
        why: {
            6: '6은 긴바늘이 가리켜요. 짧고 굵은 바늘을 보세요.',
            [next(h)]: `짧은바늘이 아직 ${next(h)}에 닿지 않았어요. 지나온 수를 읽어요.`,
            _: '짧은바늘이 어느 수와 어느 수 사이에 있는지 보세요.',
        },
        steps: [
            { q: '긴바늘은 어느 수를 가리킬까요?', pic: clockPic(h, 30, { only: 'long' }), a: 6, why: { _: '긴바늘의 끝을 따라가 보세요. 맨 아래의 수예요.' }, exp: '긴바늘이 6을 가리키면 30분이에요.' },
            { q: '짧은바늘은 어디에 있을까요?', pic: clockPic(h, 30, { only: 'short' }), choices: r.shuffle([[before(h), h], [h, next(h)], [next(h), next(next(h))]]).map(([a, b]) => `${a}과 ${b} 사이`), a: `${h}과 ${next(h)} 사이`, why: { _: '짧은바늘 끝의 양쪽에 있는 수를 읽어 보세요.' }, exp: `${h}과 ${next(h)} 사이에 있어요.` },
            { q: '짧은바늘은 어느 수를 막 지났을까요?', pic: clockPic(h, 30, { only: 'short' }), a: h, why: { [next(h)]: '아직 닿지 않은 수예요. 지나온 수를 찾아요.', _: '시계 방향으로 돌 때 먼저 지난 수를 찾아요.' }, exp: `${h}을 지났으니 ${h}시 30분이에요.` },
        ],
        exp: `짧은바늘이 ${h}을 지났고 긴바늘이 6이라서 ${h}시 30분이에요.`,
    };
};
const findHalf = (r) => {
    const h = r.until(() => r.int(1, 12), (v) => v !== 6 && v !== 5);
    const all = r.shuffle([[h, 30], [h, 0], [r.bool() ? next(h) : before(h), 30]]);
    const at = all.findIndex(([x, m]) => x === h && m === 30);
    return {
        q: `${h}시 30분을 나타내는 시계는 무엇일까요?`, choices: all.map(([x, m], i) => clockCard(LABELS[i], x, m)), a: LABELS[at],
        why: Object.fromEntries(all.map(([x, m], i) => [LABELS[i], m ? `이 시계는 ${x}시 30분이에요. 짧은바늘이 지나온 수를 보세요.` : '긴바늘이 12를 가리켜요. 30분이면 긴바늘이 어디에 있을까요?'])),
        steps: [
            { q: '30분일 때 긴바늘은 어디를 가리킬까요?', choices: [12, 6, 3], a: 6, why: { _: '반 바퀴를 돌면 맨 아래에 와요.' }, exp: '긴바늘은 6을 가리켜요.' },
            { q: `${h}시 30분일 때 짧은바늘은 어디에 있을까요?`, choices: [`${before(h)}과 ${h} 사이`, `${h}과 ${next(h)} 사이`], a: `${h}과 ${next(h)} 사이`, why: { _: `${h}시가 지났으니 ${h}을 지나서 있어요.` }, exp: `${h}을 지나 ${next(h)}으로 가고 있어요.` },
            { q: '세 시계 중에서 어느 것일까요?', pic: clocksPic(all), choices: LABELS.slice(0, 3), a: LABELS[at], why: { _: '긴바늘이 6인 시계를 먼저 찾아보세요.' }, exp: `${LABELS[at]} 시계가 ${h}시 30분이에요.` },
        ],
        exp: `긴바늘은 6, 짧은바늘은 ${h}과 ${next(h)} 사이에 있어요.`,
    };
};
const lesson2 = {
    warm: [readHour],
    explore: {
        say: '2시예요. 긴바늘을 돌리며 짧은바늘도 보세요.', q: '긴바늘이 6을 가리키게 해 보세요.', slide: { min: 0, max: 60, step: 10, start: 0, pic: (v) => clockPic(2, v), label: () => '밀어서 긴바늘을 돌려요' }, a: 30, unit: '분',
        why: { 0: '아직 12에 있어요. 긴바늘을 맨 아래까지 돌려 보세요.', 60: '한 바퀴를 다 돌았어요. 맨 아래에서 멈춰 보세요.', _: '가늘고 긴 바늘을 맨 아래 6에 맞춰 보세요.' }, exp: '짧은바늘도 조금 움직여 2와 3 사이에 있어요.',
    },
    show: [
        { say: '2시예요. 긴바늘이 12에 있어요.', pic: clockPic(2), eq: '2시' },
        { say: '긴바늘이 반 바퀴 돌아 6에 오면 30분이에요.', pic: clockPic(2, 30, { only: 'long' }), eq: '30분' },
        { say: '짧은바늘은 2와 3 사이로 움직였어요.', pic: clockPic(2, 30, { only: 'short' }) },
        { say: '2를 지났고 3은 아직이에요. 2시 30분이에요.', pic: clockPic(2, 30), eq: '2시 30분' },
        { say: '짧은바늘이 7과 8 사이예요. 7시 30분이에요.', pic: clockPic(7, 30), eq: '7시 30분' },
    ],
    make: [readHalf, findHalf],
    types: ['g1-read-clock:2', 'g1-choose-clock:2'],
    remember: '긴바늘이 6이면 30분, 짧은바늘은 지나온 수를 읽어요.',
};

// --- 3. 시각의 순서
// Times as half hours: 7 = 3시 30분
const timeOf = (t) => [Math.floor(t / 2), (t % 2) * 30];
const NAME3 = LABELS.slice(0, 3);
const orderClocks = (r) => {
    const start = r.int(2, 16);
    const gap = () => r.int(1, 3);
    const first = [start, start + gap()];
    const times = r.until(() => r.shuffle([...first, first[1] + gap()]), (list) => list[0] > list[1] || list[1] > list[2]);
    const sorted = [...times].sort((a, b) => a - b);
    const order = sorted.map((t) => NAME3[times.indexOf(t)]);
    const words = (t) => say(...timeOf(t));
    return {
        q: '모두 오후예요. 빠른 시각부터 차례대로 누르세요.', input: 'order', pic: clocksPic(times.map(timeOf)), choices: NAME3, a: order,
        why: (said) => (said.split(',')[0] === order[0] ? '첫째는 맞아요. 남은 두 시계를 다시 읽어 보세요.' : said === [...order].reverse().join() ? '거꾸로 놓았어요. 가장 먼저 오는 시각부터 눌러요.' : '가장 먼저 오는 시각부터 찾아요. 시계를 하나씩 읽어 보세요.'),
        steps: [
            ...times.map((t, i) => {
                const [h, m] = timeOf(t);
                return { q: `${NAME3[i]} 시계는 몇 시일까요?`, choices: r.shuffle([say(h, m), say(h, m ? 0 : 30), say(next(h), m)]), a: words(t), pic: clockPic(h, m), why: { _: m ? '긴바늘이 6이면 30분이에요. 짧은바늘은 지나온 수를 읽어요.' : '긴바늘이 12예요. 짧은바늘이 가리키는 수를 읽어요.' }, exp: `${words(t)}${m ? '이에요' : '예요'}.` };
            }),
            { q: '가장 빠른 시각은 무엇일까요?', choices: times.map(words), a: words(sorted[0]), why: { _: '몇 시인지 먼저 보고, 같으면 30분이 더 늦어요.' }, exp: `${sorted.map(words).join(', ')}의 차례예요.` },
        ],
        exp: `${sorted.map(words).join(', ')}의 차례예요.`,
    };
};
const DOINGS = [['📖', '책 읽기'], ['🍎', '간식 먹기'], ['⚽', '공놀이'], ['🎨', '그림 그리기'], ['🎹', '피아노 치기'], ['🧩', '퍼즐 맞추기'], ['🐶', '강아지 산책']];
const diary = (r) => {
    const start = r.int(2, 9);
    const times = [start, start + r.int(1, 3)];
    times.push(times[1] + r.int(1, 3));
    const picks = r.shuffle(DOINGS).slice(0, 3);
    const at = r.int(0, 2);
    const words = (i) => say(...timeOf(times[i]));
    const name = r.pick(['민지', '서아', '지우', '준호', '하준']);
    const names = picks.map(([icon, what]) => `${icon} ${what}`);
    const when = r.int(0, 1) ? '가장 먼저' : '가장 나중에';
    const isTime = r.bool();
    const target = isTime ? at : when === '가장 먼저' ? 0 : 2;
    const mixed = r.shuffle([0, 1, 2]);
    const figure = clocksPic(mixed.map((i) => timeOf(times[i])), mixed.map((i) => picks[i][0]));
    return {
        q: `${name}의 오후예요. ${isTime ? `${words(at)}에` : when} 한 일은 무엇일까요?`, pic: figure, choices: mixed.map((i) => names[i]), a: names[target],
        why: Object.fromEntries(names.map((one, i) => [one, isTime ? `그 일은 ${words(i)}에 했어요. 다른 시계를 읽어 보세요.` : `그 일은 ${words(i)}에 했어요. 더 ${when === '가장 먼저' ? '빠른' : '늦은'} 시각이 있어요.`])),
        steps: [
            ...mixed.map((i) => {
                const [h, m] = timeOf(times[i]);
                return { q: `${picks[i][0]} 시계는 몇 시일까요?`, pic: clockPic(h, m), choices: r.shuffle([say(h, m), say(h, m ? 0 : 30), say(next(h), m)]), a: say(h, m), why: { _: '긴바늘이 12인지 6인지 먼저 보세요.' }, exp: `${withParticle(names[i], '은')} ${words(i)}에 했어요.` };
            }),
            { q: isTime ? `${words(at)}에 한 일을 찾아보세요.` : `${when} 온 시각은 무엇일까요?`, eq: isTime ? undefined : mixed.map(words).join('   '), pic: figure, choices: isTime ? mixed.map((i) => names[i]) : mixed.map(words), a: isTime ? names[at] : words(target), why: { _: '앞에서 읽은 시각을 다시 보세요.' }, exp: `${withParticle(names[target], '은')} ${words(target)}에 했어요.` },
        ],
        exp: `${withParticle(names[target], '은')} ${words(target)}에 했어요.`,
    };
};
const lesson3 = {
    warm: [readHalf],
    explore: {
        say: '하루에 하는 일을 떠올려 보세요.', q: '아침부터 차례대로 누르세요.', input: 'order', choices: ['🍚 낮 12시 점심', '🌙 밤 9시 잠자기', '⏰ 아침 7시 일어나기'], a: ['⏰ 아침 7시 일어나기', '🍚 낮 12시 점심', '🌙 밤 9시 잠자기'],
        why: { _: '아침, 낮, 밤의 차례예요. 아침에 하는 일을 먼저 눌러요.' }, exp: '아침, 낮, 밤의 차례예요.',
    },
    show: [
        { say: '3시, 3시 30분, 4시의 차례로 시간이 가요.', pic: clocksPic([[3, 0], [3, 30], [4, 0]], ['3시', '3시 30분', '4시']), eq: '3시 → 3시 30분 → 4시' },
        { say: '몇 시인지 먼저 견주어요. 3시가 5시보다 빨라요.', pic: clocksPic([[3, 0], [5, 0]], ['3시', '5시']), eq: '3시 → 5시' },
        { say: '둘 다 4시면 4시 30분이 더 늦어요.', pic: clocksPic([[4, 0], [4, 30]], ['4시', '4시 30분']), eq: '4시 → 4시 30분' },
        { say: '2시에 책을 읽고, 3시 30분에 간식을 먹었어요.', pic: clocksPic([[2, 0], [3, 30]], ['📖', '🍎']), eq: '책이 먼저, 간식이 나중' },
    ],
    make: [orderClocks, diary],
    types: ['g1-time-order:3'],
    remember: '몇 시인지 먼저 보고, 같으면 30분이 더 늦어요.',
};

export default [lesson1, lesson2, lesson3];
