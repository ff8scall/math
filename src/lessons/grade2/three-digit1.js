import { circle, pic, range, rect, table, tenBlocks, text, withParticle } from '../kit.js';
import { digitPic, flats, hopsPic, placePic, tensPic, twoRowsPic } from './pics1.js';

const NUMERALS = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
// 305 -> 삼백오
const read = (n) => String(n).padStart(3, '0').split('').map(Number).map((d, i) => (d === 0 ? '' : (d === 1 && i < 2 ? '' : NUMERALS[d]) + ['백', '십', ''][i])).join('');
const PLACE = ['백의 자리', '십의 자리', '일의 자리'];
const BLOCK = ['백 모형', '십 모형', '일 모형'];
const UNIT = [100, 10, 1];
const digitsOf = (n) => String(n).split('').map(Number);

// --- 1. 백과 몇백
const hundreds = (r) => {
    const h = r.int(2, 9);
    const q = r.pick([`백 모형이 ${h}개 있어요. 모두 얼마일까요?`, `색종이가 100장씩 ${h}묶음 있어요. 모두 몇 장일까요?`, `100원짜리 동전이 ${h}개 있어요. 모두 얼마일까요?`]);
    const unit = q.includes('색종이') ? '장' : q.includes('동전') ? '원' : '';
    const isCoin = unit === '원';
    const figure = isCoin
        ? pic(h > 5 ? 290 : h * 56 + 10, h > 5 ? 116 : 62, range(h).flatMap((i) => [circle(33 + (i % 5) * 56, 30 + Math.floor(i / 5) * 56, 24, 'soft'), text(33 + (i % 5) * 56, 31 + Math.floor(i / 5) * 56, '100', { size: 16, bold: true })]))
        : pic(300, 92, flats(150, 88, h, 8, 290));
    const list = range(Math.min(4, h), h - Math.min(4, h) + 1).map((n) => n * 100);
    return {
        q, pic: figure, a: h * 100, unit,
        why: {
            [h]: `${h}은 100이 몇 개인지 센 수예요. 하나하나가 100이에요.`,
            [h * 10]: `${h * 10}은 10이 ${h}개인 수예요. 여기 있는 것은 100이에요.`,
            [(h - 1) * 100]: '하나를 빠뜨렸어요. 짚으면서 다시 세어 보세요.',
            [(h + 1) * 100]: '한 번 더 세었어요. 짚으면서 다시 세어 보세요.',
            _: '100, 200, 300. 이렇게 100씩 세어 보세요.',
        },
        steps: [
            { q: '100이 몇 개 있을까요?', a: h, unit: '개', why: { _: '그림을 하나씩 짚으며 세어 보세요.' }, exp: `100이 ${h}개 있어요.` },
            { q: '100씩 뛰어 세고 있어요. ?는 얼마일까요?', a: h * 100, pic: hopsPic([...list.slice(0, -1), '?']), why: { _: `${(h - 1) * 100} 다음에 100을 한 번 더 뛰어요.` }, exp: `100을 ${h}번 세면 ${h * 100}이에요.` },
        ],
        exp: `100이 ${h}개이면 ${h * 100}이에요.`,
    };
};
const coins = (n) => pic(300, 66, range(10).flatMap((i) => {
    const [x, y] = [30 + (i % 10) * 27, 33];
    return i < n ? [circle(x, y, 12, 'a'), text(x, y + 1, '10', { size: 12, bold: true })] : [circle(x, y, 12, 'none', 'dash')];
}));
const toHundred = (r) => {
    const n = r.int(2, 9);
    const isCoin = r.bool();
    const left = 10 - n;
    const figure = isCoin ? coins(n) : tensPic({ tens: [[10, 'soft']], tensGone: left });
    return {
        q: isCoin ? `10원짜리 동전으로 ${n * 10}원이 있어요. 100원이 되려면 얼마가 더 필요할까요?` : `100은 ${n * 10}보다 얼마만큼 더 큰 수일까요?`,
        pic: figure, a: left * 10, unit: isCoin ? '원' : '',
        why: {
            [n * 10]: `${n * 10}은 지금 있는 수예요. 100까지 더 필요한 수를 찾아요.`,
            100: '100은 다 채운 수예요. 비어 있는 만큼만 찾아요.',
            [left]: `빈자리는 ${left}개가 맞아요. 하나가 10이니까 얼마일까요?`,
            [(left + 1) * 10]: '빈자리를 하나 더 세었어요. 다시 세어 보세요.',
            _: '10이 10개이면 100이에요. 비어 있는 자리를 세어 보세요.',
        },
        steps: [
            { q: '10이 몇 개이면 100이 될까요?', a: 10, unit: '개', why: { 100: '100은 전체예요. 10이 몇 개인지 찾아요.', _: '자리는 모두 몇 개인지 세어 보세요.' }, exp: '10이 10개이면 100이에요.' },
            { q: '10이 몇 개 더 있어야 할까요?', a: left, unit: '개', why: { [n]: '그것은 이미 있는 개수예요. 빈자리를 세어요.', _: '점선으로 된 빈자리를 세어 보세요.' }, exp: `빈자리가 ${left}개예요.` },
            { q: `10이 ${left}개이면 얼마일까요?`, a: left * 10, why: { _: `10씩 ${left}번 세어 보세요.` }, exp: `10이 ${left}개이면 ${left * 10}이에요.` },
        ],
        exp: `${n * 10}에 ${left * 10}을 더하면 100이에요.`,
    };
};
const tenToHundred = pic(330, 96, [...tenBlocks(18, 88, [0, 10, 0], 7).items, text(156, 50, '→', { size: 26 }), ...flats(240, 88, 1, 7, 90)]);

const lesson1 = {
    warm: [{ q: '십 모형이 6개 있어요. 모두 얼마일까요?', pic: tensPic({ tens: [[6, 'soft']] }), a: 60, why: { 6: '6은 십 모형의 개수예요. 하나가 10이에요.', _: '10, 20, 30. 이렇게 10씩 세어 보세요.' }, exp: '10이 6개이면 60이에요.' }],
    explore: {
        say: '십 모형을 2개씩 놓아 보세요.', q: '십 모형이 모두 몇 개가 되었나요?',
        tap: { label: '십 모형 2개 놓기', n: 5, pic: (k) => tensPic({ tens: [[k * 2, 'soft']] }) },
        a: 10, unit: '개', why: { 5: '5번 놓았어요. 한 번에 2개씩 놓았어요.', 100: '십 모형의 개수를 물었어요.', _: '십 모형을 하나씩 세어 보세요.' }, exp: '십 모형이 10개 모였어요. 이제 새로운 수가 나와요.',
    },
    show: [
        { say: '십 모형 10개를 붙이면 백 모형 1개가 돼요.', pic: tenToHundred, eq: '10이 10개' },
        { say: '10이 10개이면 100이에요. 백이라고 읽어요.', pic: tenToHundred, eq: '100' },
        { say: '99 다음 수도 100이에요. 99보다 1만큼 더 커요.', pic: hopsPic([97, 98, 99, 100]), eq: '99 → 100' },
        { say: '백 모형이 3개이면 300이에요. 삼백이라고 읽어요.', pic: pic(300, 92, flats(150, 88, 3, 8, 290)), eq: '100이 3개 → 300' },
        { say: '몇백은 100이 몇 개인지 보고 읽어요.', pic: pic(318, 104, range(9, 1).flatMap((n) => [rect(4 + ((n - 1) % 3) * 104, 4 + Math.floor((n - 1) / 3) * 33, 102, 30, 'white'), text(55 + ((n - 1) % 3) * 104, 20 + Math.floor((n - 1) / 3) * 33, `${n * 100} ${read(n * 100)}`, { size: 16 })])) },
    ],
    make: [hundreds, toHundred],
    remember: '10이 10개이면 100, 100이 3개이면 300이에요.',
};

// --- 2. 세 자리 수 읽고 쓰기
const anyNumber = (r) => {
    const kind = r.int(0, 3);
    const [h, t, o] = [r.int(1, 9), r.int(1, 9), r.int(1, 9)];
    return kind === 0 ? [h, 0, o] : kind === 1 ? [h, t, 0] : [h, t, o];
};
const joined = (d) => Number(d.join(''));
// The digits without the zero, and the parts written one after another
const slips = ([h, t, o]) => ({
    short: [h, t, o].filter(Boolean).join(''),
    long: [h * 100, t * 10, o].filter(Boolean).join(''),
});
const digitSteps = (d, whys) => d.map((digit, i) => ({ q: `${PLACE[i]}에 쓸 숫자는 무엇일까요?`, a: digit, why: { _: whys[i] }, exp: digit ? `${PLACE[i]} 숫자는 ${digit}이에요.` : `${PLACE[i]}에는 아무것도 없으니 0을 써요.` }));
const writeBlocks = (r) => {
    const d = anyNumber(r);
    const n = joined(d);
    const { short, long } = slips(d);
    const empty = d.indexOf(0);
    return {
        q: '수 모형이 나타내는 수를 쓰세요.', pic: placePic(d), a: n,
        why: {
            [Number([...d].reverse().join(''))]: '차례가 거꾸로예요. 백 모형의 수를 맨 앞에 써요.',
            [d[0] + d[1] + d[2]]: '모형의 개수를 모두 더했어요. 자리마다 따로 써야 해요.',
            [long]: '백과 십을 이어서 썼어요. 자리마다 숫자를 하나씩만 써요.',
            ...(empty > 0 ? { [short]: `${withParticle(BLOCK[empty], '이')} 없어요. 그 자리를 비워 두지 말고 0을 써요.` } : {}),
            _: '백, 십, 일의 차례로 모형의 개수를 세어 보세요.',
        },
        steps: digitSteps(d, BLOCK.map((name) => `${withParticle(name, '을')} 세어 보세요. 하나도 없으면 0이에요.`)),
        exp: `${withParticle(BLOCK[0], '이')} ${d[0]}개, ${withParticle(BLOCK[1], '이')} ${d[1]}개, ${withParticle(BLOCK[2], '이')} ${d[2]}개라서 ${n}이에요.`,
    };
};
const writeNumber = (r) => {
    const d = anyNumber(r);
    const n = joined(d);
    const { short, long } = slips(d);
    const word = read(n);
    return {
        q: `"${word}"${withParticle(word, '을').slice(word.length)} 숫자로 쓰세요.`, a: n,
        why: {
            [long]: `세 자리 수는 숫자가 3개예요. 자리마다 하나씩만 써요.`,
            ...(d.includes(0) ? { [short]: '숫자가 2개뿐이에요. 읽지 않은 자리에 0을 써야 해요.', [joined(d[1] ? [d[0], 0, d[1]] : [d[0], d[2], 0])]: '0의 자리가 바뀌었어요. 십이라는 말이 있는지 보세요.' } : {}),
            _: '백 앞의 말, 십 앞의 말, 맨 끝의 말을 차례로 숫자로 바꿔요.',
        },
        steps: digitSteps(d, [
            '"백" 바로 앞의 말을 보세요. 아무 말도 없으면 1이에요.',
            '"십" 바로 앞의 말을 보세요. "십"만 있으면 1, "십"이 없으면 0이에요.',
            '"백"과 "십" 뒤에 남은 말을 보세요. 없으면 0이에요.',
        ]),
        exp: `${withParticle(word, '은')} ${n}이라고 써요.`,
    };
};
const readNumber = (r) => {
    const d = r.until(() => (r.bool() ? [r.int(2, 9), 0, r.int(2, 9)] : [r.int(2, 9), r.int(2, 9), 0]), ([h, t, o]) => h !== t + o);
    const n = joined(d);
    const [h, x] = [d[0], d[1] || d[2]];
    const right = read(n);
    const other = read(joined(d[1] ? [h, 0, x] : [h, x, 0]));
    const small = read(h * 10 + x);
    return {
        q: `${n}을 바르게 읽은 것을 고르세요.`, pic: digitPic([n]), choices: r.shuffle([right, other, small]), a: right,
        why: { [other]: `${x}이 어느 자리에 있는지 다시 보세요. 십의 자리일 때만 "십"을 붙여요.`, [small]: `맨 앞의 ${h}은 백의 자리에 있어요. "백"이라고 읽어야 해요.` },
        steps: [
            { q: `${h}은 어느 자리 숫자일까요?`, choices: PLACE, a: PLACE[0], why: { _: `표에서 ${h} 위에 쓰인 글자를 보세요.` }, exp: `백의 자리이니 ${NUMERALS[h]}백이라고 읽어요.` },
            { q: `${x}은 어느 자리 숫자일까요?`, choices: PLACE, a: PLACE[d[1] ? 1 : 2], why: { _: `표에서 ${x} 위에 쓰인 글자를 보세요.` }, exp: d[1] ? `십의 자리이니 ${NUMERALS[x]}십이라고 읽어요.` : `일의 자리이니 ${withParticle(NUMERALS[x], '이라고')}만 읽어요.` },
        ],
        exp: `0인 자리는 읽지 않아요. ${n}은 ${withParticle(right, '이라고')} 읽어요.`,
    };
};

const lesson2 = {
    warm: [hundreds],
    explore: {
        say: '백 모형, 십 모형, 일 모형을 차례로 놓아 보세요.', q: '일 모형은 몇 개 놓았나요?',
        tap: { label: '다음 모형 놓기', n: 3, pic: (k) => placePic([k > 0 ? 2 : 0, k > 1 ? 4 : 0, k > 2 ? 3 : 0]) },
        a: 3, unit: '개', why: { 2: '2는 백 모형의 개수예요. 맨 오른쪽을 보세요.', 4: '4는 십 모형의 개수예요. 맨 오른쪽을 보세요.', _: '가장 작은 네모를 세어 보세요.' }, exp: '백 모형 2개, 십 모형 4개, 일 모형 3개예요.',
    },
    show: [
        { say: '백 모형 2개, 십 모형 4개, 일 모형 3개예요.', pic: placePic([2, 4, 3]) },
        { say: '백의 자리, 십의 자리, 일의 자리에 개수를 써요.', pic: placePic([2, 4, 3], { isWritten: true }), eq: '243' },
        { say: '앞에서부터 이백사십삼이라고 읽어요.', pic: digitPic([243]), eq: '243 → 이백사십삼' },
        { say: '십 모형이 하나도 없으면 십의 자리에 0을 써요.', pic: placePic([3, 0, 5], { isWritten: true, mark: 1 }), eq: '305' },
        { say: '0인 자리는 읽지 않아요. 삼백오라고 읽어요.', pic: digitPic([305], 1), eq: '305 → 삼백오' },
        { say: '백이나 십의 자리 숫자가 1이면 일은 읽지 않아요.', pic: digitPic([115]), eq: '115 → 백십오' },
    ],
    make: [writeBlocks, writeNumber, readNumber],
    types: ['g2-block-number:2'],
    remember: '모형이 없는 자리에는 0을 써요. 삼백오는 305예요.',
};

// --- 3. 각 자리 숫자가 나타내는 값
const threeDigits = (r) => r.shuffle(range(9, 1)).slice(0, 3);
const valueOf = (r) => {
    const d = threeDigits(r);
    const n = joined(d);
    const at = r.int(0, 2);
    const digit = d[at];
    const answer = digit * UNIT[at];
    const others = UNIT.filter((_, i) => i !== at).map((u) => digit * u);
    return {
        q: `${n}에서 숫자 ${digit}이 나타내는 값은 얼마일까요?`, pic: digitPic([n]), a: answer,
        why: {
            [others[0]]: `자리를 다시 보세요. ${digit} 위에 쓰인 글자가 무엇인가요?`,
            [others[1]]: at === 2 ? `자리를 다시 보세요. ${digit} 위에 쓰인 글자가 무엇인가요?` : `${withParticle(BLOCK[at], '이')} ${digit}개라는 뜻이에요. 모두 얼마일까요?`,
            [n]: `${n}은 수 전체예요. 숫자 ${digit}만 보세요.`,
            _: `${digit}이 어느 자리에 있는지 먼저 보세요.`,
        },
        steps: [
            { q: `숫자 ${digit}은 어느 자리에 있을까요?`, choices: PLACE, a: PLACE[at], why: { _: `표에서 ${digit} 바로 위의 글자를 보세요.` }, exp: `${digit}은 ${PLACE[at]} 숫자예요.` },
            { q: `${withParticle(BLOCK[at], '이')} ${digit}개이면 얼마일까요?`, a: answer, pic: placePic([0, 0, 0].map((_, i) => (i === at ? digit : 0)), { mark: at }), why: { _: `${BLOCK[at]} 하나는 ${UNIT[at]}이에요. ${UNIT[at]}씩 세어 보세요.` }, exp: `${UNIT[at]}이 ${digit}개이면 ${answer}이에요.` },
        ],
        exp: `${digit}은 ${PLACE[at]} 숫자라서 ${answer}을 나타내요.`,
    };
};
const compose = (r) => {
    const d = anyNumber(r);
    const n = joined(d);
    const { short, long } = slips(d);
    const parts = d.map((digit, i) => digit * UNIT[i]).filter(Boolean);
    return {
        q: '세 자리 수로 나타내면 얼마일까요?', eq: `${parts.join(' + ')} = □`, a: n,
        why: {
            [long]: '수를 이어서 쓰면 안 돼요. 같은 자리끼리 맞추어 더해요.',
            ...(d.includes(0) ? { [short]: '빠진 자리가 있어요. 그 자리에 0을 써요.' } : {}),
            _: '백이 몇 개, 십이 몇 개, 일이 몇 개인지 차례로 써 보세요.',
        },
        steps: digitSteps(d, ['몇백이 있나요? 100이 몇 개인지 써요.', '몇십이 있나요? 없으면 0이에요.', '낱개의 수가 있나요? 없으면 0이에요.']),
        exp: `${parts.join(' + ')} = ${n}이에요.`,
    };
};
const findNumber = (r) => {
    const digit = r.int(2, 9);
    const at = r.int(0, 2);
    const rest = () => r.shuffle(range(9, 1).filter((v) => v !== digit)).slice(0, 2);
    const numbers = [0, 1, 2].map((i) => { const list = rest(); list.splice(i, 0, digit); return joined(list); });
    return {
        q: `숫자 ${digit}이 ${digit * UNIT[at]}을 나타내는 수를 고르세요.`, choices: r.shuffle(numbers), a: numbers[at],
        why: Object.fromEntries(numbers.map((n, i) => [n, `${n}에서 ${digit}은 ${PLACE[i]}에 있어요. ${digit * UNIT[i]}을 나타내요.`])),
        steps: [
            { q: `${digit * UNIT[at]}은 어떤 모형이 ${digit}개인 수일까요?`, choices: BLOCK, a: BLOCK[at], why: { _: '백 모형은 100, 십 모형은 10, 일 모형은 1이에요.' }, exp: `${withParticle(BLOCK[at], '이')} ${digit}개예요.` },
            { q: `그러면 ${digit}은 어느 자리에 있어야 할까요?`, choices: PLACE, a: PLACE[at], why: { _: `${BLOCK[at]}의 개수를 쓰는 자리를 찾아요.` }, exp: `${PLACE[at]}에 ${digit}이 있는 수를 찾으면 돼요.` },
        ],
        exp: `${numbers[at]}에서 ${digit}은 ${PLACE[at]}에 있어서 ${digit * UNIT[at]}을 나타내요.`,
    };
};

const lesson3 = {
    warm: [writeBlocks],
    explore: {
        say: '222에는 숫자 2가 세 번 나와요. 모형을 보세요.', q: '가장 큰 값을 나타내는 2는 어느 자리에 있을까요?', pic: placePic([2, 2, 2], { isWritten: true }),
        choices: PLACE, a: PLACE[0], why: { [PLACE[1]]: '십 모형 2개보다 더 큰 모형이 있어요.', [PLACE[2]]: '일 모형은 가장 작은 모형이에요.' }, exp: '백 모형 2개가 가장 커요. 같은 2라도 값이 달라요.',
    },
    show: [
        { say: '375의 3은 백의 자리 숫자예요. 300을 나타내요.', pic: placePic([3, 7, 5], { isWritten: true, mark: 0 }), eq: '3 → 300' },
        { say: '7은 십의 자리 숫자예요. 70을 나타내요.', pic: placePic([3, 7, 5], { isWritten: true, mark: 1 }), eq: '7 → 70' },
        { say: '5는 일의 자리 숫자예요. 5를 나타내요.', pic: placePic([3, 7, 5], { isWritten: true, mark: 2 }), eq: '5 → 5' },
        { say: '세 값을 모두 더하면 375가 돼요.', pic: placePic([3, 7, 5], { isWritten: true }), eq: '375 = 300 + 70 + 5' },
        { say: '십의 자리가 0이면 몇십이 없다는 뜻이에요.', pic: placePic([4, 0, 6], { isWritten: true, mark: 1 }), eq: '406 = 400 + 6' },
    ],
    make: [valueOf, compose, findNumber],
    remember: '같은 숫자라도 어느 자리에 있는지에 따라 값이 달라요.',
};

// --- 4. 뛰어 세기
const skip = (r) => {
    const at = r.int(0, 2);
    const step = UNIT[at];
    const d = r.until(() => [r.int(1, 9), r.int(0, 9), r.int(0, 9)], (list) => list[at] <= 5);
    const list = range(5).map((i) => joined(d) + i * step);
    const gap = r.int(2, 4);
    const answer = list[gap];
    const before = list[gap - 1];
    return {
        q: '뛰어 세고 있어요. ?에 알맞은 수를 쓰세요.', pic: hopsPic(list.map((n, i) => (i === gap ? '?' : n))), a: answer,
        why: {
            ...Object.fromEntries(UNIT.filter((u) => u !== step).map((u) => [before + u, `${u}만큼 뛰었어요. 앞의 두 수는 얼마만큼 차이가 나나요?`])),
            [before]: `${before}은 바로 앞의 수예요. 한 번 더 뛰어요.`,
            [before - step]: '수가 작아졌어요. 여기서는 점점 커지고 있어요.',
            _: '이웃한 두 수에서 어느 자리 숫자가 바뀌는지 보세요.',
        },
        steps: [
            { q: `${list[0]}에서 ${list[1]}이 될 때 어느 자리 숫자가 바뀌었나요?`, choices: PLACE, a: PLACE[at], why: { _: '두 수를 나란히 놓고 다른 숫자를 찾아보세요.' }, exp: `${PLACE[at]} 숫자가 1만큼 커졌어요.` },
            { q: '몇씩 뛰어 세고 있을까요?', a: step, why: { 1: `바뀐 자리를 보세요. ${PLACE[at]} 숫자 1은 얼마일까요?`, _: `${PLACE[at]} 숫자가 1만큼 커지면 수는 얼마만큼 커질까요?` }, exp: `${step}씩 뛰어 세고 있어요.` },
            { q: `${before}보다 ${step}만큼 더 큰 수는 얼마일까요?`, a: answer, why: { _: `${PLACE[at]} 숫자만 1만큼 크게 해 보세요.` }, exp: `${before} 다음은 ${answer}이에요.` },
        ],
        exp: `${step}씩 뛰어 세면 ${PLACE[at]} 숫자가 1씩 커져요.`,
    };
};
// 280, 290, ? : ten tens become a hundred
const skipOver = (r) => {
    const isTen = r.bool();
    const h = r.int(1, 8);
    const t = r.int(1, 8);
    const [step, answer] = isTen ? [10, (h + 1) * 100 + r.int(0, 9)] : [1, h * 100 + (t + 1) * 10];
    const list = [answer - 2 * step, answer - step, '?', answer + step];
    const before = answer - step;
    const [small, big] = isTen ? ['십', '백'] : ['일', '십'];
    return {
        q: `${step}씩 뛰어 세고 있어요. ?에 알맞은 수를 쓰세요.`, pic: hopsPic(list), a: answer,
        why: {
            [isTen ? answer - 100 : answer - 10]: `${small} 모형 10개가 모이면 ${big}의 자리 숫자가 1만큼 커져요.`,
            [isTen ? Number(`${h}10${answer % 10}`) : Number(`${h}${t}10`)]: '한 자리에는 숫자를 하나만 쓸 수 있어요. 10개가 모이면 앞자리로 보내요.',
            [isTen ? answer + 90 : answer + 9]: `너무 많이 뛰었어요. ${before}에서 ${step}만큼만 커져요.`,
            [before]: '바로 앞의 수예요. 한 번 더 뛰어요.',
            _: `${before}에서 ${small}의 자리 숫자 9가 하나 더 커지면 어떻게 될까요?`,
        },
        steps: [
            { q: `${before}에 ${small} 모형 1개를 더 놓으면 ${withParticle(`${small} 모형`, '은')} 몇 개일까요?`, a: 10, unit: '개', why: { _: `지금 ${small} 모형이 9개예요. 1개를 더 놓아요.` }, exp: `9개에서 1개가 늘어 10개예요.` },
            { q: `${small} 모형 10개는 ${big} 모형 몇 개와 같을까요?`, a: 1, unit: '개', why: { 10: `10개를 묶으면 ${big} 모형이 돼요.`, _: `${small} 모형 10개를 한데 붙인 모습을 떠올려요.` }, exp: `${big} 모형 1개와 같아요.` },
            { q: `그러면 ${big}의 자리 숫자는 얼마가 될까요?`, a: isTen ? h + 1 : t + 1, why: { [isTen ? h : t]: `${big} 모형이 1개 늘었어요.`, _: `${before}의 ${big}의 자리 숫자에 1을 더해요.` }, exp: `${big}의 자리 숫자는 1 커지고 ${small}의 자리 숫자는 0이 돼요.` },
        ],
        exp: `${before}보다 ${step}만큼 더 큰 수는 ${answer}이에요.`,
    };
};

const lesson4 = {
    warm: [valueOf],
    explore: {
        say: '230에 십 모형을 하나씩 더 놓아 보세요.', q: '이제 얼마가 되었나요?',
        tap: { label: '십 모형 1개 놓기', n: 3, pic: (k) => placePic([2, 3 + k, 0]) },
        a: 260, why: { 233: '일 모형이 아니라 십 모형을 놓았어요. 하나가 10이에요.', 530: '백 모형이 아니라 십 모형을 놓았어요.', 26: '백 모형이 2개예요. 세 자리 수로 써 보세요.', _: '백 모형과 십 모형을 차례로 세어 보세요.' }, exp: '230, 240, 250, 260으로 10씩 커졌어요.',
    },
    show: [
        { say: '100씩 뛰어 세면 백의 자리 숫자가 1씩 커져요.', pic: hopsPic([250, 350, 450, 550]), eq: '100씩' },
        { say: '10씩 뛰어 세면 십의 자리 숫자가 1씩 커져요.', pic: hopsPic([250, 260, 270, 280]), eq: '10씩' },
        { say: '1씩 뛰어 세면 일의 자리 숫자가 1씩 커져요.', pic: hopsPic([250, 251, 252, 253]), eq: '1씩' },
        { say: '290에서 10을 뛰면 십 모형 10개가 백이 되어 300이에요.', pic: hopsPic([280, 290, 300, 310]), eq: '290 → 300' },
        { say: '999보다 1만큼 더 큰 수는 1000이에요. 천이라고 읽어요.', pic: hopsPic([997, 998, 999, 1000]), eq: '999 → 1000' },
    ],
    make: [skip, skipOver],
    types: ['g2-skip-three:2', 'g2-skip-three:4'],
    remember: '100씩은 백의 자리, 10씩은 십의 자리 숫자가 커져요.',
};

// --- 5. 크기 비교
const pairPic = (a, b, mark) => {
    const items = table(4, 4, [60, 56, 56, 56], 30, [['수', '백', '십', '일'], [a, ...digitsOf(a)], [b, ...digitsOf(b)]], true);
    return pic(236, 98, items.map((item) => (item.t === 'rect' && mark !== undefined && item.x === 64 + 56 * mark && item.y > 4 ? { ...item, fill: 'c' } : item)));
};
const firstGap = (a, b) => digitsOf(a).findIndex((d, i) => d !== digitsOf(b)[i]);
const pairAt = (r, at) => r.until(() => {
    const a = [r.int(1, 9), r.int(0, 9), r.int(0, 9)];
    const b = a.map((d, i) => (i < at ? d : r.int(i ? 0 : 1, 9)));
    return [joined(a), joined(b)];
}, ([a, b]) => firstGap(a, b) === at && (at === 2 || (a > b) !== (a % 10 > b % 10)));
const compare = (r) => {
    const at = r.int(0, 2);
    const [a, b] = pairAt(r, at);
    const right = a > b ? '>' : '<';
    const big = Math.max(a, b);
    return {
        q: '○에 알맞은 것을 고르세요.', eq: `${a} ○ ${b}`, pic: pairPic(a, b), choices: ['>', '<'], a: right,
        why: { _: at === 0 ? '백의 자리 숫자부터 비교해 보세요. 벌어진 쪽에 큰 수가 와요.' : `백의 자리 숫자가 같아요. 숫자가 달라지는 자리를 찾아보세요.` },
        steps: [
            { q: '앞에서부터 볼 때 숫자가 처음 달라지는 자리는 어디일까요?', choices: PLACE, a: PLACE[at], why: { _: '백, 십, 일의 차례로 위아래 숫자를 비교해 보세요.' }, exp: `${PLACE[at]} 숫자가 ${digitsOf(a)[at]}과 ${digitsOf(b)[at]}으로 달라요.` },
            { q: '그 자리의 숫자가 더 큰 수는 무엇일까요?', choices: [a, b], a: big, pic: pairPic(a, b, at), why: { _: '색칠한 칸의 두 숫자를 비교해 보세요.' }, exp: `${big}이 더 커요. 큰 수 쪽으로 벌어지게 써요.` },
        ],
        exp: `${PLACE[at]} 숫자를 비교하면 ${big}이 더 커서 ${a} ${right} ${b}이에요.`,
    };
};
const inOrder = (r) => {
    const h = r.int(1, 8);
    const [a, b, c] = r.until(() => {
        const t = r.int(0, 8);
        return [joined([h, t, r.int(1, 9)]), joined([h, r.int(t + 1, 9), r.int(0, 9)]), joined([h + 1, r.int(0, 9), r.int(0, 9)])];
    }, ([x, y]) => x % 10 > y % 10);
    const isUp = r.bool();
    const right = isUp ? [a, b, c] : [c, b, a];
    const order = r.until(() => r.shuffle([a, b, c]), (list) => list.join() !== right.join());
    return {
        q: `${isUp ? '작은' : '큰'} 수부터 차례대로 누르세요.`, input: 'order', choices: order, a: right,
        why: (response) => (response === [...right].reverse().join() ? `차례가 거꾸로예요. ${isUp ? '작은' : '큰'} 수부터 눌러요.` : '백의 자리를 먼저 비교하고, 같으면 십의 자리를 비교해요.'),
        steps: [
            { q: '백의 자리 숫자가 가장 큰 수는 무엇일까요?', choices: order, a: c, why: { _: '맨 앞 숫자를 비교해 보세요.' }, exp: `${c}이 가장 큰 수예요.` },
            { q: `남은 ${Math.min(a, b)}과 ${Math.max(a, b)} 가운데 더 작은 수는 무엇일까요?`, choices: order.filter((n) => n !== c), a, why: { _: '백의 자리가 같아요. 십의 자리 숫자를 비교해요.' }, exp: `십의 자리 숫자가 더 작은 ${a}이 가장 작은 수예요.` },
        ],
        exp: `차례대로 쓰면 ${right.join(', ')}이에요.`,
    };
};

const lesson5 = {
    warm: [skip],
    explore: {
        say: '모형으로 나타낸 두 수를 비교해 보세요.', q: '어느 쪽이 더 큰 수일까요?',
        pic: twoRowsPic([2, 1, 3], [1, 9, 8]), choices: ['위에 있는 수', '아래에 있는 수'], a: '위에 있는 수',
        why: { '아래에 있는 수': '모형의 개수는 많지만 작은 모형이 많아요. 백 모형을 비교해 보세요.' }, exp: '위는 213, 아래는 198이에요. 백 모형이 더 많은 213이 더 커요.',
    },
    show: [
        { say: '백의 자리부터 비교해요. 2가 1보다 크니 213이 더 커요.', pic: pairPic(213, 198, 0), eq: '213 > 198' },
        { say: '백의 자리가 같으면 십의 자리를 비교해요.', pic: pairPic(354, 371, 1), eq: '354 < 371' },
        { say: '십의 자리까지 같으면 일의 자리를 비교해요.', pic: pairPic(468, 463, 2), eq: '468 > 463' },
        { say: '비교하는 기호는 큰 수 쪽으로 벌어지게 써요.', eq: '큰 수 > 작은 수\n작은 수 < 큰 수' },
    ],
    make: [compare, inOrder],
    types: ['g2-compare-three:3'],
    remember: '백의 자리부터 비교하고, 같으면 다음 자리를 비교해요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
