import { mixChoices, numberLine, pic, range, rect, text } from '../kit.js';
import { groupTable, hopPic, pad4, PLACES, placeTable, readKo } from './pics1.js';

const cards = (n, value) => pic(330, 84, range(n).flatMap((i) => {
    const [x, y] = [6 + (i % 5) * 64, 5 + Math.floor(i / 5) * 39];
    return [rect(x, y, 60, 33, 'a'), text(x + 30, y + 17, value, { size: 15 })];
}));

// --- 1. 만과 다섯 자리 수
const compose = (r) => {
    const zero = r.int(1, 5); // 5: no empty place
    const digits = range(5).map((i) => (i === zero ? 0 : r.int(1, 9)));
    const n = Number(digits.join(''));
    const said = digits.flatMap((d, i) => (d ? [`${10 ** (4 - i)}이 ${d}개`] : [])).join(', ');
    const short = digits.filter(Boolean).join('');
    const swapped = [digits[0], digits[2], digits[1], digits[3], digits[4]].join('');
    const place = zero < 5 ? PLACES[4 - zero] : '천';
    return {
        q: `${said}인 수를 쓰세요.`, a: n, pic: placeTable('     '),
        why: {
            ...(zero < 5 && { [short]: `자리 하나가 비었어요. 개수를 말하지 않은 ${place}의 자리에는 0을 써야 해요.` }),
            [swapped]: '천의 자리와 백의 자리가 바뀌었는지 살펴보세요.',
            _: '만, 천, 백, 십, 일의 자리에 개수를 하나씩 차례로 써 보세요.',
        },
        steps: [
            { q: '만의 자리에 쓸 숫자는 무엇일까요?', a: digits[0], pic: placeTable('?    ', { mark: [0] }), why: { _: '10000이 몇 개인지 문제에서 찾아보세요.' }, exp: `10000이 ${digits[0]}개니까 만의 자리는 ${digits[0]}이에요.` },
            { q: `${place}의 자리에 쓸 숫자는 무엇일까요?`, a: zero < 5 ? 0 : digits[1], pic: placeTable(`${digits[0]}    `.split('').map((d, i) => (i === (zero < 5 ? zero : 1) ? '?' : d)).join(''), { mark: [zero < 5 ? zero : 1] }), why: { _: zero < 5 ? `${10 ** (4 - zero)}이 몇 개라는 말이 없어요. 하나도 없는 자리예요.` : '1000이 몇 개인지 문제에서 찾아보세요.' }, exp: zero < 5 ? '하나도 없는 자리에는 0을 써요.' : `1000이 ${digits[1]}개예요.` },
            { q: '빈 자리 없이 다섯 자리를 모두 채운 것은 무엇일까요?', choices: mixChoices(r, n, [swapped, `${digits.slice(0, 4).join('')}${(digits[4] % 9) + 1}`, short.length === 4 ? short : `${n}0`], 3), a: n, why: { [short]: '네 자리 수예요. 0을 쓸 자리가 빠졌어요.', _: '문제의 개수와 한 자리씩 맞춰 보세요.' }, exp: `차례로 쓰면 ${n}이에요.` },
        ],
        exp: `차례로 쓰면 ${n}이고, ${readKo(n)}라고 읽어요.`.replace(/([일삼육칠팔십백천만])라고/, '$1이라고'),
    };
};
const fiveValue = (r) => {
    const digits = r.shuffle(range(9, 1)).slice(0, 5);
    const at = r.int(0, 3);
    const [d, place] = [digits[at], 4 - at];
    const [n, a] = [digits.join(''), d * 10 ** place];
    return {
        q: `${n}에서 숫자 ${d}이 나타내는 값은 얼마일까요?`, a, pic: placeTable(n, { mark: [at] }),
        why: {
            [d]: `${d}은 숫자예요. 이 숫자가 있는 자리의 이름을 함께 보세요.`,
            [a * 10]: '0이 하나 더 많아요. 자리의 이름을 다시 보세요.',
            [a / 10]: '0이 하나 모자라요. 자리의 이름을 다시 보세요.',
            _: `${PLACES[place]}의 자리 숫자예요. ${PLACES[place]}이 몇 개인지 생각해 보세요.`,
        },
        steps: [
            { q: `${d}은 어느 자리 숫자일까요?`, choices: range(5).map((i) => `${PLACES[4 - i]}의 자리`), a: `${PLACES[place]}의 자리`, why: { _: '표에서 색칠한 칸의 위쪽 이름을 보세요.' }, exp: `${PLACES[place]}의 자리 숫자예요.` },
            { q: `그 자리의 숫자가 1이라면 얼마를 나타낼까요?`, a: 10 ** place, why: { 1: '일의 자리가 아니에요. 자리의 이름을 수로 써 보세요.', _: `${PLACES[place]}을 숫자로 쓰면 뒤에 0이 ${place}개 있어요.` }, exp: `${PLACES[place]}은 ${10 ** place}이에요.` },
            { q: `그것이 ${d}개면 얼마일까요?`, eq: `${10 ** place} × ${d} = □`, a, why: { _: `${d} 뒤에 0을 ${place}개 붙여요.` }, exp: `${10 ** place} × ${d} = ${a}이에요.` },
        ],
        exp: `${d}은 ${PLACES[place]}의 자리 숫자라서 ${a}을 나타내요.`,
    };
};
const writeFive = (r) => {
    const digits = r.until(() => [r.int(1, 9), ...range(4).map(() => (r.int(0, 9) < 4 ? 0 : r.int(1, 9)))], (list) => [1, 2].includes(list.slice(1).filter((d) => !d).length));
    const n = Number(digits.join(''));
    const rest = n % 10000;
    return {
        q: `“${readKo(n)}”을 숫자로 쓰세요.`.replace('”을', '”, 이 수를'), a: n,
        why: {
            [digits.filter(Boolean).join('')]: '읽지 않은 자리가 있어요. 그 자리에는 0을 써야 해요.',
            [`${digits[0]}${rest}`]: '만 뒤에는 네 자리가 있어야 해요. 읽지 않은 자리에 0을 써요.',
            _: '천, 백, 십, 일이라는 말이 있는지 하나씩 찾아 자리를 채워 보세요.',
        },
        steps: [
            { q: '“만” 앞에 읽은 수는 얼마일까요?', a: digits[0], why: { _: '“만” 앞에 아무 말이 없으면 1이에요. 말이 있으면 그 수를 써요.' }, exp: `만의 자리는 ${digits[0]}이에요.` },
            { q: '읽지 않은 자리에는 어떤 숫자를 쓸까요?', a: 0, pic: placeTable(digits.map((d) => d || '□').join('')), why: { _: '하나도 없다는 뜻의 숫자예요.' }, exp: '하나도 없는 자리에는 0을 써요.' },
            { q: '만 뒤의 네 자리는 어떻게 될까요?', choices: mixChoices(r, pad4(rest), [String(rest).padEnd(4, '0'), pad4(Number(digits.slice(1).filter(Boolean).join(''))), pad4(rest).split('').reverse().join(''), '0000'], 3), a: pad4(rest), why: { _: '천, 백, 십, 일의 차례로 읽은 말과 맞춰 보세요.' }, exp: `${digits[0]} 뒤에 ${pad4(rest)}, 그래서 ${n}이에요.` },
        ],
        exp: `읽지 않은 자리에 0을 써서 ${n}이에요.`,
    };
};
const nineLine = () => { const l = numberLine(34, 34, 272, 9000, 10000, range(11).map((i) => [9000 + i * 100, i % 5 === 0 ? 9000 + i * 100 : undefined])); return pic(340, 66, l.items); };

const lesson1 = {
    warm: [{ q: '1000이 3개, 100이 5개, 10이 2개, 1이 8개인 수를 쓰세요.', a: 3528, why: { 3582: '십의 자리와 일의 자리가 바뀌었어요.', _: '천, 백, 십, 일의 자리에 차례로 써 보세요.' }, exp: '천의 자리부터 차례로 3528이에요.' }],
    explore: {
        say: '1000이 적힌 카드가 6장 있어요. 10장이 되게 놓아 보세요.', q: '1000이 10개면 얼마일까요?',
        tap: { label: '1000 카드 놓기', n: 4, pic: (n) => cards(6 + n, 1000) }, a: 10000,
        why: { 1000: '카드 한 장의 수예요. 10장을 모두 모아 보세요.', 9000: '카드가 9장일 때의 수예요. 한 장 더 있어요.', 100000: '0이 하나 더 많아요. 1000에 0을 하나만 더 붙여 보세요.', _: '카드 9장은 9000이에요. 여기에 1000을 더해 보세요.' }, exp: '1000이 10개면 10000이에요.',
    },
    show: [
        { say: '1000이 10개면 10000이에요. 만이라고 읽어요.', pic: cards(10, 1000), eq: '10000 = 만' },
        { say: '10000은 9000보다 1000 큰 수이고, 9999보다 1 큰 수예요.', pic: nineLine(), eq: '9999 + 1 = 10000' },
        { say: '10000이 3개면 30000이에요. 삼만이라고 읽어요.', pic: cards(3, 10000), eq: '30000 = 삼만' },
        { say: '10000이 3개, 1000이 4개, 100이 7개, 10이 2개, 1이 5개인 수예요.', pic: placeTable('34725'), eq: '34725 = 삼만 사천칠백이십오' },
        { say: '4는 천의 자리에 있어서 4000을 나타내요. 자리마다 값이 달라요.', pic: placeTable('34725', { mark: [1] }), eq: '30000 + 4000 + 700 + 20 + 5' },
        { say: '하나도 없는 자리에는 0을 써요. 읽을 때는 그 자리를 읽지 않아요.', pic: placeTable('30405', { mark: [1, 3] }), eq: '30405 = 삼만 사백오' },
    ],
    make: [compose, fiveValue, writeFive],
    remember: '1000이 10개면 10000이에요. 빈 자리에는 꼭 0을 써요.',
};

// --- 2. 십만, 백만, 천만
const howManyMan = (r) => {
    const k = r.pick([() => r.int(12, 99), () => r.int(101, 999), () => r.int(1001, 9999)])();
    return {
        q: `${k}0000은 10000이 몇 개인 수일까요?`, a: k, unit: '개',
        why: {
            [`${k}0`]: '0을 하나 덜 떼었어요. 10000에는 0이 4개예요.', [`${k}00`]: '0을 두 개만 뗐어요. 10000에는 0이 4개예요.', [`${k}0000`]: '그 수 전체예요. 10000으로 몇 번 묶이는지 찾아요.',
            _: '오른쪽에서 네 자리를 끊어 보세요. 왼쪽에 남는 수가 만의 개수예요.',
        },
        steps: [
            { q: '10000에는 0이 몇 개 있을까요?', a: 4, unit: '개', why: { 5: '1까지 세었어요. 0만 세어 보세요.', _: '1 뒤에 있는 0을 하나씩 세어 보세요.' }, exp: '0이 4개예요. 그래서 네 자리씩 끊어요.' },
            { q: '오른쪽부터 네 자리를 끊었어요. “만” 칸에는 어떤 수가 있나요?', a: k, pic: groupTable(`${k}0000`), why: { _: '“만”이라고 적힌 아래의 수를 읽어 보세요.' }, exp: `만이 ${k}개예요.` },
        ],
        exp: `네 자리를 끊으면 ${k}만이에요. 10000이 ${k}개예요.`,
    };
};
const manWords = ['만', '0만', '00만', '000만'];
const eightValue = (r) => {
    const digits = r.shuffle(range(9, 1)).slice(0, 8);
    const at = r.int(0, 3);
    const [d, up] = [digits[at], 3 - at];
    const n = digits.join('');
    const names = PLACES.slice(4);
    return {
        q: `숫자 ${d}이 나타내는 값은 얼마일까요?`, eq: n, choices: manWords.map((w) => `${d}${w}`), a: `${d}${manWords[up]}`,
        why: Object.fromEntries(manWords.map((w, i) => [`${d}${w}`, `그 값은 ${d}이 ${names[i]}의 자리에 있을 때예요. 네 자리를 끊고 자리를 다시 세어 보세요.`])),
        steps: [
            { q: `${d}은 어느 자리 숫자일까요?`, choices: names.map((name) => `${name}의 자리`), a: `${names[up]}의 자리`, pic: placeTable(n, { mark: [at] }), why: { _: '색칠한 칸 위에 적힌 이름을 읽어 보세요.' }, exp: `${names[up]}의 자리예요.` },
            { q: `${names[up]}을 숫자로 쓴 것은 무엇일까요?`, choices: range(4, 4).map((p) => String(10 ** p)), a: String(10 ** (4 + up)), why: { _: `만은 10000이에요. ${up ? `여기에 0을 ${up}개 더 붙여요.` : '0이 4개인 수예요.'}` }, exp: `${names[up]}은 ${10 ** (4 + up)}이에요. 그것이 ${d}개예요.` },
        ],
        exp: `${d}은 ${names[up]}의 자리 숫자라서 ${d}${manWords[up]}, 곧 ${d * 10 ** (4 + up)}을 나타내요.`,
    };
};
const writeEight = (r) => {
    const man = r.pick([() => r.int(1, 9) * 100 + r.int(1, 9), () => r.int(1, 9) * 1000 + r.int(1, 9) * 10, () => r.int(1, 9) * 1000 + r.int(1, 9) * 100 + r.int(1, 9)])();
    const one = r.pick([() => r.int(1, 9) * 100, () => r.int(1, 9) * 10 + r.int(1, 9), () => r.int(1, 9) * 100 + r.int(1, 9)])();
    const a = `${man}${pad4(one)}`;
    const short = `${man}${one}`;
    const moved = `${man}${String(one).padEnd(4, '0')}`;
    const dropped = `${String(man).replace('0', '')}${pad4(one)}`;
    return {
        q: `“${readKo(a)}”, 이 수를 숫자로 쓴 것을 고르세요.`, choices: mixChoices(r, a, [short, moved, dropped]), a,
        why: {
            [short]: '만 뒤에 네 자리가 있어야 해요. 읽지 않은 자리의 0이 빠졌어요.', [moved]: '만 뒤의 네 자리에서 0이 뒤에 붙었어요. 백의 자리와 십의 자리를 확인해 보세요.', [dropped]: '만 앞의 수에서 0이 빠졌어요. 읽지 않은 자리가 있는지 살펴보세요.',
            _: '오른쪽부터 네 자리를 끊고 읽어 보세요.',
        },
        steps: [
            { q: '“만” 앞에 읽은 수를 숫자로 쓰세요.', a: man, why: { [String(man).replace(/0/g, '')]: '읽지 않은 자리에 0을 써야 해요.', _: '“만” 앞까지만 읽고 천, 백, 십, 일의 자리를 채워 보세요.' }, exp: `만이 ${man}개예요.` },
            { q: '“만” 뒤의 네 자리는 어떻게 쓸까요?', choices: mixChoices(r, pad4(one), [String(one).padEnd(4, '0'), String(one)], 3), a: pad4(one), why: { [String(one)]: '네 자리가 아니에요. 앞의 빈 자리에 0을 써요.', _: '천, 백, 십, 일의 자리에 맞춰 보세요.' }, exp: `네 자리로 쓰면 ${pad4(one)}이에요.` },
            { q: '표에서 “일” 칸의 천의 자리 숫자는 무엇일까요?', a: 0, pic: groupTable(a), why: { _: '“일” 칸의 네 숫자 가운데 맨 왼쪽을 보세요.' }, exp: `읽지 않은 자리에도 0을 써서 ${a}이에요.` },
        ],
        exp: `네 자리씩 끊으면 ${man}만 ${one}, 곧 ${a}이에요.`,
    };
};
const tenTimes = (n, from) => placeTable(`${10 ** (from + n)}`.padStart(8, ' '), { mark: [7 - from - n] });

const lesson2 = {
    warm: [fiveValue],
    explore: {
        say: '10000을 10배씩 해 보세요. 1이 어디로 가는지 살펴보세요.', q: '1은 어느 자리에 왔나요?',
        tap: { label: '10배 하기', n: 3, pic: (n) => tenTimes(n, 4) }, choices: ['만의 자리', '십만의 자리', '백만의 자리', '천만의 자리'], a: '천만의 자리',
        why: { '만의 자리': '처음 자리예요. 10배씩 세 번 한 다음의 자리를 보세요.', _: '색칠한 칸 위에 적힌 이름을 읽어 보세요.' }, exp: '10배를 할 때마다 왼쪽으로 한 자리씩 가서 천만의 자리에 왔어요.',
    },
    show: [
        { say: '10000이 10개면 100000이에요. 십만이라고 읽어요.', pic: tenTimes(1, 4), eq: '100000 = 10만' },
        { say: '10만이 10개면 100만, 100만이 10개면 1000만이에요.', pic: tenTimes(3, 4), eq: '10만 → 100만 → 1000만' },
        { say: '큰 수는 오른쪽부터 네 자리씩 끊어요. 왼쪽 네 자리가 만의 개수예요.', pic: groupTable('52738416'), eq: '5273만 8416' },
        { say: '끊은 다음 왼쪽부터 읽어요. 만 앞의 수를 읽고 “만”을 붙여요.', pic: groupTable('52738416'), eq: '오천이백칠십삼만 팔천사백십육' },
        { say: '7은 십만의 자리에 있어서 70만을 나타내요.', pic: placeTable('52738416', { mark: [2] }), eq: '700000 = 70만' },
        { say: '읽지 않은 자리에는 0을 써요. 만 뒤에는 꼭 네 자리가 있어야 해요.', pic: groupTable('20500300'), eq: '이천오십만 삼백 = 20500300' },
    ],
    make: [howManyMan, eightValue, writeEight],
    remember: '큰 수는 오른쪽부터 네 자리씩 끊어요. 왼쪽 묶음이 만의 개수예요.',
};

// --- 3. 억과 조
const writeEok = (r) => {
    const [big, small] = r.pick([['억', '만'], ['조', '억']]);
    const [x, y] = [r.int(12, 999), r.pick([() => r.int(2, 9), () => r.int(11, 99), () => r.int(101, 999)])()];
    const tail = big === '억' ? '0000' : '00000000';
    const a = `${x}${pad4(y)}${tail}`;
    const [short, moved, cut] = [`${x}${y}${tail}`, `${x}${String(y).padEnd(4, '0')}${tail}`, `${x}${pad4(y)}`];
    const near = r.shuffle([moved, cut])[0];
    return {
        q: `${x}${big} ${y}${small}을 숫자로 쓴 것을 고르세요.`, choices: r.shuffle([a, short, near]), a,
        why: { [short]: `“${small}” 칸도 네 자리여야 해요. 앞의 빈 자리에 0을 채워요.`, [moved]: `“${small}” 칸에서 0을 뒤에 붙였어요. 그러면 ${String(y).padEnd(4, '0')}${small}이 돼요.`, [cut]: `“${small}” 뒤에도 자리가 더 있어요. 빈 자리를 0으로 채워요.`, _: '네 자리씩 끊어 보세요.' },
        steps: [
            { q: `“${small}” 칸의 네 자리는 어떻게 쓸까요?`, choices: mixChoices(r, pad4(y), [String(y).padEnd(4, '0'), String(y)], 3), a: pad4(y), why: { [String(y)]: '네 자리가 되지 않아요. 앞에 0을 채워요.', _: `그러면 ${y}${small}보다 큰 수가 돼요. 0은 앞에 채워요.` }, exp: `네 자리로 쓰면 ${pad4(y)}이에요.` },
            { q: `“${small}” 칸 뒤에는 0이 몇 개 있어야 할까요?`, a: tail.length, unit: '개', why: { ...(big === '조' && { 4: '“만” 칸과 “일” 칸이 모두 비어 있어요. 두 칸을 다 채워요.' }), _: '빈 칸 하나에 0이 4개씩 들어가요.' }, exp: `빈 칸이 ${tail.length / 4}개니까 0은 ${tail.length}개예요.` },
            { q: '표에 모두 썼어요. 숫자는 모두 몇 개일까요?', a: a.length, unit: '개', pic: groupTable(a), why: { _: '맨 왼쪽 칸의 숫자를 세고, 나머지 칸은 4개씩 더해요.' }, exp: `이어 쓰면 ${a}이에요.` },
        ],
        exp: `${x} 뒤에 ${pad4(y)}, 그 뒤에 0을 ${tail.length}개 써요.`,
    };
};
const timesApart = (r) => {
    const s = r.until(() => [r.int(1, 9), ...range(r.int(8, 11)).map(() => r.int(0, 9))], (list) => new Set(list).size > 4);
    const gap = r.int(1, 4);
    const first = r.int(0, 3);
    const d = r.int(2, 9);
    const digits = s.map((v, i) => (i === first || i === first + gap ? d : v === d ? (d === 9 ? 1 : d + 1) : v));
    const count = digits.length;
    const cell = 26;
    return {
        q: `㉠의 ${d}이 나타내는 값은 ㉡의 ${d}이 나타내는 값의 몇 배일까요?`, a: 10 ** gap, unit: '배',
        pic: pic(count * cell + 10, 66, digits.flatMap((v, i) => {
            const isMarked = i === first || i === first + gap;
            return [rect(5 + i * cell, 28, cell, 34, isMarked ? 'a' : 'white', 'thin'), text(5 + (i + 0.5) * cell, 46, v, { size: 18, bold: isMarked }), ...(isMarked ? [text(5 + (i + 0.5) * cell, 14, i === first ? '㉠' : '㉡', { size: 16 })] : [])];
        })),
        why: {
            1: '숫자는 같지만 자리가 달라요. 자리에 따라 값이 달라져요.', [gap]: `${gap}은 떨어진 자리의 수예요. 한 자리마다 10배씩 커져요.`, [gap * 10]: '10배를 여러 번 할 때는 더하지 않고 0을 하나씩 늘려요.',
            [10 ** (gap + 1)]: '한 자리를 더 세었어요. ㉡의 자리는 세지 않아요.', [10 ** (gap - 1)]: '한 자리를 덜 세었어요. ㉡에서 ㉠까지 몇 번 옮기는지 세어요.', _: '㉡에서 왼쪽으로 한 자리 갈 때마다 10배씩 커져요.',
        },
        steps: [
            { q: '왼쪽으로 한 자리 가면 값은 몇 배가 될까요?', a: 10, unit: '배', why: { _: '십은 일의 10배, 백은 십의 10배예요.' }, exp: '한 자리마다 10배예요.' },
            { q: '㉡에서 왼쪽으로 몇 자리 가면 ㉠일까요?', a: gap, unit: '자리', why: { [gap + 1]: '㉡이 있는 자리는 빼고 세어요.', _: '㉡에서 한 칸씩 옮기며 세어 보세요.' }, exp: `${gap}자리 가요.` },
            { q: `10배를 ${gap}번 하면 몇 배일까요?`, a: 10 ** gap, unit: '배', why: { _: `1 뒤에 0을 ${gap}개 써 보세요.` }, exp: `${range(gap).map(() => 10).join(' × ')}${gap > 1 ? ` = ${10 ** gap}` : '배'}이에요.` },
        ],
        exp: `${gap}자리 왼쪽에 있으니까 ${10 ** gap}배예요.`,
    };
};
const eokValue = (r) => {
    const digits = r.shuffle(range(9, 1)).slice(0, 8);
    const at = r.int(0, 3);
    const d = digits[at];
    const [s, up] = [`${digits.join('')}0000`, 3 - at];
    const words = ['억', '0억', '00억', '000억'].map((w) => `${d}${w}`);
    return {
        q: `숫자 ${d}이 나타내는 값은 얼마일까요?`, eq: s, choices: words, a: words[up],
        why: Object.fromEntries(words.map((w, i) => [w, `${w}은 “억” 칸의 ${PLACES[i]}의 자리에 ${d}이 있을 때예요. 네 자리씩 끊어 다시 찾아보세요.`])),
        steps: [
            { q: '네 자리씩 끊었어요. “억” 칸에는 어떤 수가 있나요?', a: Number(digits.slice(0, 4).join('')), pic: groupTable(s), why: { _: '“억”이라고 적힌 아래의 네 숫자를 읽어 보세요.' }, exp: `${digits.slice(0, 4).join('')}억이에요.` },
            { q: `“억” 칸에서 ${d}은 어느 자리일까요?`, choices: PLACES.slice(0, 4).map((p) => `${p}의 자리`), a: `${PLACES[up]}의 자리`, pic: groupTable(s, { mark: [at] }), why: { _: '칸의 오른쪽부터 일, 십, 백, 천이에요.' }, exp: `“억” 칸의 ${PLACES[up]}의 자리라서 ${words[up]}이에요.` },
        ],
        exp: `“억” 칸의 ${PLACES[up]}의 자리에 있어서 ${words[up]}을 나타내요.`,
    };
};
const cutPic = (n) => {
    const s = '325800460000';
    return pic(326, 48, [...s].flatMap((d, i) => {
        const x = 7 + i * 26;
        return [text(x + 13, 24, d, { size: 20 }), ...((i === 8 && n > 0) || (i === 4 && n > 1) ? [rect(x - 1.5, 4, 3, 40, 'dark')] : [])];
    }));
};

const lesson3 = {
    warm: [eightValue],
    explore: {
        say: '긴 수를 오른쪽부터 네 자리씩 끊어 보세요.', q: '맨 왼쪽 묶음은 어떤 수인가요?',
        tap: { label: '네 자리 끊기', n: 2, pic: cutPic }, a: 3258, why: { 32580046: '끊은 선이 두 개예요. 첫 번째 선 앞까지만 읽어요.', 46: '그것은 가운데 묶음이에요. 맨 왼쪽 묶음을 보세요.', _: '첫 번째 선 왼쪽에 있는 네 숫자를 읽어 보세요.' }, exp: '맨 왼쪽 묶음은 3258이에요.',
    },
    show: [
        { say: '1000만이 10개면 1억이에요. 1 뒤에 0이 8개 있어요.', pic: groupTable('100000000'), eq: '100000000 = 1억' },
        { say: '1억도 10배씩 커져요. 10억, 100억, 1000억이 돼요.', pic: groupTable('100000000000'), eq: '1억 → 10억 → 100억 → 1000억' },
        { say: '1000억이 10개면 1조예요. 1 뒤에 0이 12개 있어요.', pic: groupTable('1000000000000'), eq: '1000000000000 = 1조' },
        { say: '네 자리씩 끊으면 오른쪽부터 일, 만, 억, 조의 칸이 돼요.', pic: groupTable('325800460000'), eq: '3258억 46만' },
        { say: '46만은 “만” 칸에 0046으로 써요. 칸마다 네 자리를 꼭 채워요.', pic: groupTable('325800460000', { mark: [4, 5] }), eq: '3258억 46만 = 325800460000' },
        { say: '한 자리 왼쪽으로 갈 때마다 값이 10배가 돼요.', pic: groupTable('440000000', { mark: [0, 1] }), eq: '4억은 4000만의 10배' },
        { say: '세계에는 약 80억 명이 살아요. 이렇게 큰 수를 나타낼 때 억이 필요해요.', pic: groupTable('8000000000'), eq: '8000000000명 = 80억 명' },
    ],
    make: [eokValue, writeEok, timesApart],
    remember: '네 자리마다 만, 억, 조로 이름이 바뀌어요. 1000만의 10배는 1억이에요.',
};

// --- 4. 뛰어 세기
const nextHop = (r) => {
    const unit = r.pick(['만', '만', '억', '조']);
    const step = r.pick([1, 10, 100]);
    const start = r.until(() => r.int(110, 980) * (step === 100 ? 10 : 1) + (step === 100 ? r.int(1, 9) : 0), (n) => n + 4 * step < 10000);
    const values = range(5).map((i) => start + i * step);
    const at = r.int(2, 4);
    const a = values[at];
    const shown = values.map((v, i) => (i === at ? '□' : `${v}${unit}`));
    return {
        q: '일정하게 뛰어 센 수예요. □에 알맞은 수를 구하세요.', a, unit, pic: hopPic(shown),
        why: {
            [values[at - 1]]: '바로 앞의 수와 같아요. 한 번 더 뛰어야 해요.', [a + step]: '한 번 더 뛰었어요. 바로 앞의 수에서 한 번만 뛰어요.', [values[at - 1] + step * 10]: '너무 많이 뛰었어요. 앞의 두 수가 얼마나 커졌는지 보세요.',
            ...(step > 1 && { [values[at - 1] + step / 10]: '조금만 뛰었어요. 앞의 두 수가 얼마나 커졌는지 보세요.' }), _: '첫 번째 수와 두 번째 수를 견주어 얼마씩 커지는지 알아보세요.',
        },
        steps: [
            { q: `${values[0]}${unit}에서 ${values[1]}${unit}까지 얼마나 커졌나요?`, a: step, unit, pic: hopPic(shown, ['?']), why: { _: '어느 자리 숫자가 1 커졌는지 찾아보세요.' }, exp: `${step}${unit}씩 뛰어 세었어요.` },
            { q: `□ 바로 앞의 수에서 ${step}만큼 더 가면 얼마일까요?`, eq: `${values[at - 1]} + ${step} = □`, a, unit, why: { _: `${{ 1: '일', 10: '십', 100: '백' }[step]}의 자리 숫자를 1 크게 해 보세요. 9였다면 윗자리도 바뀌어요.` }, exp: `${values[at - 1]} + ${step} = ${a}이에요.` },
        ],
        exp: `${step}${unit}씩 커지니까 ${a}${unit}이에요.`,
    };
};
const howFar = (r) => {
    const p = r.int(0, 3);
    const [step, start] = [10 ** p, r.until(() => r.int(1001, 5999), (n) => Math.floor(n / 10 ** p) % 10 < 6)];
    const unit = r.pick(['만', '억']);
    const values = range(4).map((i) => `${start + i * step}${unit}`);
    const choices = range(4).map((i) => `${10 ** i}${unit}씩`);
    return {
        q: '얼마씩 뛰어 센 것일까요?', pic: hopPic(values, [], { w: 78 }), choices, a: `${step}${unit}씩`,
        why: (said) => `${said} 뛰면 ${start + parseInt(said, 10)}${unit}이 돼요. 두 번째 수와 견주어 보세요.`,
        steps: [
            { q: `“${unit}” 앞의 네 숫자에서 어느 자리가 바뀌나요?`, choices: PLACES.slice(0, 4).map((n) => `${n}의 자리`), a: `${PLACES[p]}의 자리`, why: { _: '수를 위아래로 놓고 다른 숫자를 찾아보세요.' }, exp: `${PLACES[p]}의 자리 숫자가 1씩 커져요.` },
            { q: '두 번째 수에서 첫 번째 수를 빼면 얼마일까요?', eq: `${start + step} - ${start} = □`, a: step, unit, why: { _: '바뀐 자리만 빼 보세요. 나머지 자리는 0이에요.' }, exp: `${step}${unit}씩 뛰어 세었어요.` },
        ],
        exp: `${PLACES[p]}의 자리 숫자가 1씩 커지니까 ${step}${unit}씩 뛰어 센 것이에요.`,
    };
};
const saving = (r) => {
    const [have, each, times] = r.until(() => [r.int(4, 40), r.int(2, 5), r.int(3, 5)], ([a, b, c]) => a !== b * c && b !== c);
    const [who, what] = r.pick([['우리 반', '책을 사려고'], ['하준이네', '여행을 가려고'], ['서아네', '자전거를 사려고'], ['지우네', '텐트를 사려고']]);
    const a = have + each * times;
    return {
        q: `${who}는 ${what} ${have}만 원을 모았어요. 한 달에 ${each}만 원씩 ${times}달 더 모으면 얼마가 될까요?`.replace('반는', '반은'), a, unit: '만 원',
        why: {
            [have + each]: '한 달만 더 모았어요. 달의 수만큼 뛰어 세어요.', [each * times]: '새로 모은 돈만 구했어요. 처음에 있던 돈부터 뛰어 세어요.', [a - each]: '한 번 덜 뛰었어요. 처음 돈은 빼고 뛴 횟수를 세어요.',
            [a + each]: '한 번 더 뛰었어요. 뛴 횟수를 다시 세어 보세요.', [have + each + times]: '달의 수를 더하면 안 돼요. 같은 금액씩 여러 번 뛰어요.', _: `${have}만에서 시작해 ${each}만씩 뛰어 보세요.`,
        },
        steps: [
            { q: '한 달 뒤에는 얼마가 될까요?', a: have + each, unit: '만 원', pic: hopPic([`${have}만`, '□', ...range(times - 1).map(() => '')], [`+${each}만`]), why: { _: `${have}에 ${each}을 더해요.` }, exp: `${have + each}만 원이에요.` },
            { q: '모두 몇 번 뛰어야 할까요?', a: times, unit: '번', why: { _: '한 달에 한 번씩 뛰어요. 몇 달인지 찾아보세요.' }, exp: `${times}달이니까 ${times}번이에요.` },
            { q: '마지막 칸의 수는 얼마일까요?', a, unit: '만 원', pic: hopPic(range(times + 1).map((i) => (i === times ? '□' : `${have + each * i}만`)), range(times).map(() => `+${each}만`), { w: times === 5 ? 50 : 62 }), why: { _: `바로 앞의 수에 ${each}만을 더해요.` }, exp: `${a}만 원이에요.` },
        ],
        exp: `${range(times + 1).map((i) => `${have + each * i}만`).join(' → ')}. ${times}번 뛰어 ${a}만 원이에요.`,
    };
};
const lesson4 = {
    warm: [howManyMan],
    explore: {
        say: '23만에서 시작해 1만씩 뛰어 보세요. 어느 숫자가 바뀌나요?', q: '네 번 뛰면 몇만이 될까요?',
        tap: { label: '1만 뛰기', n: 4, pic: (n) => hopPic(range(5).map((i) => (i <= n ? `${23 + i}만` : '')), range(4).map((i) => (i < n ? '+1만' : null))) }, a: 27, unit: '만',
        why: { 24: '한 번만 뛴 수예요. 맨 오른쪽 칸을 보세요.', 28: '한 번 더 뛰었어요. 맨 오른쪽 칸을 보세요.', _: '맨 오른쪽 칸에 적힌 수를 보세요.' }, exp: '23만에서 1만씩 네 번 뛰면 27만이에요.',
    },
    show: [
        { say: '1만씩 뛰어 세면 만의 자리 숫자가 1씩 커져요.', pic: hopPic(['23만', '24만', '25만', '26만', '27만'], ['+1만', '+1만', '+1만', '+1만']), eq: '230000 → 240000 → 250000' },
        { say: '10만씩 뛰어 세면 십만의 자리 숫자가 1씩 커져요.', pic: hopPic(['23만', '33만', '43만', '53만', '63만'], ['+10만', '+10만', '+10만', '+10만']), eq: '230000 → 330000 → 430000' },
        { say: '숫자가 9였다면 0이 되고, 바로 윗자리가 1 커져요.', pic: hopPic(['280억', '290억', '300억', '310억'], ['+10억', '+10억', '+10억']), eq: '290억 → 300억' },
        { say: '얼마씩 뛰었는지 모르면 이웃한 두 수에서 바뀐 자리를 찾아요.', pic: hopPic(['1540만', '1640만', '1740만'], ['?', '?'], { w: 78 }), eq: '1540만 → 1640만, 100만씩' },
    ],
    make: [nextHop, howFar, saving],
    remember: '바뀌는 자리를 보면 얼마씩 뛰어 세었는지 알 수 있어요.',
};

// --- 5. 크기 비교
const biggest = (r) => {
    const len = r.int(6, 8);
    const small = Number(`9${range(len - 2).map(() => r.int(5, 9)).join('')}`);
    const split = r.int(2, 4);
    const head = `${r.int(1, 4)}${range(split - 1).map(() => r.int(0, 9)).join('')}`;
    const [lo, hi] = r.until(() => [r.int(0, 8), r.int(1, 9)], ([x, y]) => x < y);
    const tail = (low, high) => range(len - split - 1).map(() => r.int(low, high)).join('');
    const [big, middle] = [`${head}${hi}${tail(0, 4)}`, `${head}${lo}${tail(5, 9)}`];
    return {
        q: '가장 큰 수를 고르세요.', choices: r.shuffle([String(small), big, middle]), a: big,
        why: { [small]: '맨 앞 숫자는 크지만 자리 수가 적어요. 숫자가 몇 개인지 먼저 세어 보세요.', [middle]: `앞의 숫자 ${split}개가 같은 수가 또 있어요. 그다음 자리를 견주어 보세요.` },
        steps: [
            { q: `${small}은 몇 자리 수일까요?`, a: len - 1, unit: '자리', why: { _: '숫자가 몇 개인지 하나씩 짚으며 세어 보세요.' }, exp: `${len - 1}자리 수예요. 나머지 두 수는 ${len}자리 수라서 더 커요.` },
            { q: `${big}과 ${middle}은 왼쪽에서 몇 번째 숫자부터 다를까요?`, a: split + 1, unit: '번째', pic: pic(len * 28 + 10, 76, [big, middle].flatMap((s, row) => [...s].flatMap((d, i) => [rect(5 + i * 28, 4 + row * 35, 28, 32, 'white', 'thin'), text(19 + i * 28, 21 + row * 35, d, { size: 18 })]))), why: { _: '왼쪽부터 위아래 숫자를 하나씩 견주어 보세요.' }, exp: `${split + 1}번째 숫자부터 달라요.` },
            { q: '처음으로 다른 자리에서 더 큰 숫자는 무엇일까요?', choices: [lo, hi], a: hi, why: { _: '두 숫자 가운데 큰 것을 골라요.' }, exp: `${hi}이 더 크니까 ${big}이 더 커요. 뒤의 숫자는 보지 않아도 돼요.` },
        ],
        exp: `자리 수가 많은 수가 더 커요. 자리 수가 같으면 처음으로 다른 자리를 봐요. ${big}이 가장 커요.`,
    };
};
const boxDigit = (r) => {
    const head = r.int(12, 98);
    const d = r.int(3, 8);
    const [left, right] = r.until(() => [r.int(100, 999), r.int(100, 999)], ([x, y]) => x !== y);
    const isLess = left < right;
    const a = isLess ? d : d - 1;
    return {
        q: '□에 들어갈 수 있는 숫자 가운데 가장 큰 숫자를 구하세요.', eq: `${head}□${left} < ${head}${d}${right}`, a,
        why: {
            [isLess ? d - 1 : d]: `□에 ${d}을 넣고 뒤의 세 자리 ${left}과 ${right}까지 견주어 보세요.`, [d + 1]: `□가 ${d}보다 크면 왼쪽 수가 더 커져요.`, 9: '9를 넣으면 왼쪽 수가 더 커져요. 왼쪽이 작아야 해요.', _: `앞의 두 숫자가 같아요. □와 ${d}을 견주어 보세요.`,
        },
        steps: [
            { q: `□에 ${d}을 넣었어요. 맞는 기호는 무엇일까요?`, eq: `${head}${d}${left} ○ ${head}${d}${right}`, choices: ['<', '>'], a: isLess ? '<' : '>', why: { _: `앞의 세 숫자가 같으니까 ${left}과 ${right}을 견주어 보세요.` }, exp: `그래서 ${d}은 들어갈 수 ${isLess ? '있어요' : '없어요'}.` },
            { q: `□에 ${d}보다 1 작은 ${d - 1}을 넣으면 어느 쪽이 클까요?`, eq: `${head}${d - 1}${left} ○ ${head}${d}${right}`, choices: ['왼쪽', '오른쪽'], a: '오른쪽', why: { _: `세 번째 숫자 ${d - 1}과 ${d}을 견주어 보세요.` }, exp: `오른쪽이 크니까 ${d - 1}은 들어갈 수 있어요.` },
        ],
        exp: `${isLess ? `${d}을 넣어도 왼쪽이 작아요.` : `${d}을 넣으면 왼쪽이 커져서 안 돼요.`} 가장 큰 숫자는 ${a}이에요.`,
    };
};
const lineUp = (r) => {
    const x = r.int(2, 8);
    const list = [`${x}${r.int(0, 4)}00만`, `${x}${r.int(5, 9)}00만`, `${r.int(1, 3)}억`, `9${r.int(1, 9)}0만`];
    const right = [list[2], list[1], list[0], list[3]];
    return {
        q: '큰 수부터 차례로 누르세요.', input: 'order', choices: r.until(() => r.shuffle(list), (now) => now.join() !== right.join()), a: right,
        why: (said) => (said.startsWith('9') ? '9로 시작하지만 자리 수가 적어요. 숫자로 쓰면 몇 자리인지 세어 보세요.' : said.startsWith(list[2]) ? '첫 번째는 맞았어요. “만” 앞의 수끼리 견주어 보세요.' : '“억”이 있는 수와 “만”만 있는 수 가운데 무엇이 클까요?'),
        steps: [
            { q: '가장 큰 수는 무엇일까요?', choices: r.shuffle(list), a: list[2], why: { _: '1억은 1000만의 10배예요. “억”이 있는 수를 찾아보세요.' }, exp: `“억”이 있는 ${list[2]}이 가장 커요.` },
            { q: '가장 작은 수는 무엇일까요?', choices: r.shuffle(list.filter((one) => one !== list[2])), a: list[3], why: { _: '“만” 앞에 있는 숫자가 몇 개인지 세어 보세요.' }, exp: `“만” 앞이 세 자리인 ${list[3]}이 가장 작아요.` },
            { q: '남은 두 수 가운데 더 큰 수는 무엇일까요?', choices: [list[0], list[1]], a: list[1], why: { _: '맨 앞 숫자가 같아요. 두 번째 숫자를 견주어 보세요.' }, exp: `${list[1]}이 더 커요.` },
        ],
        exp: `${right.join(', ')}의 차례예요.`,
    };
};
const twoRows = (a, b, mark = []) => pic(a.length * 40 + 10, 104, [
    ...range(a.length).flatMap((i) => [rect(5 + i * 40, 4, 40, 26, 'soft'), text(25 + i * 40, 17, PLACES[a.length - 1 - i], { size: 14 })]),
    ...[a, b].flatMap((s, row) => [...s].flatMap((d, i) => [rect(5 + i * 40, 30 + row * 35, 40, 35, mark.includes(i) ? 'a' : 'white'), text(25 + i * 40, 48 + row * 35, d, { size: 19, bold: mark.includes(i) })])),
]);
const lesson5 = {
    warm: [nextHop],
    explore: {
        say: '두 수를 자리에 맞춰 놓았어요. 어느 수가 더 클까요?', q: '더 큰 수를 고르세요.', pic: twoRows(' 98765', '123456'), choices: ['98765', '123456'], a: '123456',
        why: { 98765: '맨 앞의 9가 크지만 만의 자리예요. 다른 수는 십만의 자리까지 있어요.' }, exp: '123456에는 십만의 자리가 있어서 더 커요.',
    },
    show: [
        { say: '먼저 자리 수를 세어요. 자리 수가 많은 쪽이 더 커요.', pic: twoRows(' 98765', '123456', [0]), eq: '98765 < 123456' },
        { say: '자리 수가 같으면 가장 높은 자리부터 차례로 견주어요.', pic: twoRows('352900', '358100', [0]), eq: '3 = 3' },
        { say: '같으면 다음 자리로 가요. 처음으로 다른 자리에서 큰 쪽이 더 커요.', pic: twoRows('352900', '358100', [2]), eq: '2 < 8' },
        { say: '그래서 358100이 더 커요. 그 뒤의 숫자는 보지 않아도 돼요.', pic: twoRows('352900', '358100', [2]), eq: '352900 < 358100' },
        { say: '“억”이나 “만”이 섞여 있으면 큰 이름이 있는 쪽을 먼저 봐요.', pic: groupTable('200000000'), eq: '2억 > 9900만' },
    ],
    make: [biggest, boxDigit, lineUp],
    remember: '자리 수를 먼저 세고, 같으면 높은 자리부터 견주어요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
