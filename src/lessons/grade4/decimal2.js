import { decimal, mixChoices, pic, range, withParticle } from '../kit.js';
import { columnCard, columnPic, hundredPic, hundredSquare, placePic, tenSteps, twoSquares } from './pics2.js';

const NAMES = ['민지', '준호', '서아', '하준', '지우'];
const PLACE = ['일의 자리', '소수 첫째 자리', '소수 둘째 자리', '소수 셋째 자리'];
const WORTH = ['1', '0.1', '0.01', '0.001'];
const DIGITS = '영일이삼사오육칠팔구';
// '1.35' -> 일점 삼오
const read = (value) => { const [a, b] = String(value).split('.'); return `${DIGITS[a]}점 ${[...b].map((digit) => DIGITS[digit]).join('')}`; };
const digitsOf = (r, n) => r.until(() => range(n).map(() => r.int(1, 9)), (list) => new Set(list).size === n);

// --- 1. 소수 두 자리 수
const tenths = (r) => {
    const n = r.int(2, 9);
    return {
        q: `큰 네모를 10줄로 똑같이 나누었어요. 색칠한 부분을 소수로 쓰세요.`, a: decimal(n, 1), pad: 'decimal',
        pic: pic(320, 140, [...hundredSquare(95, 5, 130, 0).slice(-1), ...range(10).map((i) => ({ t: 'rect', x: 95 + i * 13, y: 5, w: 13, h: 130, fill: i < n ? 'soft' : 'white', style: 'line' }))]),
        why: { [n]: '줄의 수를 썼어요. 한 줄은 1이 아니라 0.1이에요.', [decimal(10 - n, 1)]: '흰 줄을 세었어요. 색칠한 줄을 세어 보세요.', _: '한 줄이 0.1이에요. 색칠한 줄을 세어 보세요.' },
        exp: `0.1이 ${n}개면 ${decimal(n, 1)}이에요.`,
    };
};
const readGrid = (r) => {
    const n = r.until(() => (r.int(1, 4) === 1 ? r.int(2, 9) : r.int(11, 98)), (x) => x % 10 !== 0);
    const a = decimal(n, 2);
    return {
        q: '큰 네모 하나가 1이에요. 색칠한 부분을 소수로 쓰세요.', a, pic: hundredPic(n),
        why: {
            [n]: `작은 칸의 수예요. 작은 칸 하나는 1이 아니라 0.01이에요.`,
            [decimal(n, 1)]: '작은 칸 하나를 0.1로 보았나요? 100칸 가운데 하나니까 0.01이에요.',
            [decimal(100 - n, 2)]: '흰 칸을 세었어요. 색칠한 칸을 세어 보세요.',
            [decimal(n % 10, 2)]: '꽉 찬 줄도 세어요. 한 줄은 0.1이에요.',
            _: '꽉 찬 줄은 0.1씩, 나머지 작은 칸은 0.01씩 세어 보세요.',
        },
        steps: [
            { q: '작은 칸 하나의 크기는 얼마일까요?', choices: ['0.1', '0.01'], a: '0.01', why: { _: '0.1은 한 줄의 크기예요. 작은 칸은 모두 100개예요.' }, exp: '100칸 가운데 하나니까 1/100, 0.01이에요.' },
            { q: '색칠한 작은 칸은 모두 몇 개일까요?', a: n, unit: '개', why: { _: '한 줄에 10개씩이에요. 꽉 찬 줄부터 10, 20 하고 세어 보세요.' }, exp: `${n}개예요.` },
            { q: `0.01이 ${n}개인 수를 소수로 쓰세요.`, a, why: { [decimal(n, 1)]: '0.1이 아니라 0.01이 모인 수예요. 소수점 아래가 두 자리예요.', _: `소수점 아래 두 자리에 ${n}이 오도록 써요.` }, exp: `${a}이에요.` },
        ],
        exp: `0.01이 ${n}개라서 ${a}이에요. ${withParticle(read(a), '이라고')} 읽어요.`,
    };
};
const compose = (places) => (r) => {
    const list = r.until(() => range(places + 1).map((i) => (i > 0 && i < places && r.int(1, 3) === 1 ? 0 : r.int(1, 9))), (one) => new Set(one).size === places + 1);
    const a = `${list[0]}.${list.slice(1).join('')}`;
    const zero = list.indexOf(0);
    const words = list.flatMap((n, i) => (n ? [`${WORTH[i]}이 ${n}개`] : []));
    const others = {};
    if (zero > 0) others[`${list[0]}.${list.slice(1).filter(Boolean).join('')}`] = `${PLACE[zero]}에 아무것도 없어요. 빈자리에는 0을 써야 해요.`;
    others[list.filter(Boolean).join('')] = '소수점이 빠졌어요. 1이 몇 개인지 쓰고 바로 뒤에 소수점을 찍어요.';
    others[String(list.reduce((sum, n) => sum + n, 0))] = '개수를 모두 더했어요. 자리마다 크기가 달라요.';
    return {
        q: `${words.join(', ')}인 수를 쓰세요.`, a, pad: 'decimal', pic: placePic([''], { places }),
        why: { ...others, _: `표의 자리에 맞추어 숫자를 하나씩 써 보세요.${zero > 0 ? ' 없는 자리에는 0을 써요.' : ''}` },
        steps: [
            { q: '일의 자리 숫자는 무엇일까요?', a: list[0], why: { _: '1이 몇 개인지 보세요.' }, exp: `1이 ${list[0]}개예요.` },
            { q: `소수 첫째 자리 숫자는 무엇일까요?`, a: list[1], pic: placePic([String(list[0])], { places }), why: { _: list[1] ? '0.1이 몇 개인지 보세요.' : '0.1이 있다는 말이 없어요. 그럴 때는 무엇을 쓸까요?' }, exp: list[1] ? `0.1이 ${list[1]}개예요.` : '0.1이 없으니 0을 써요.' },
            { q: places === 2 ? '소수 둘째 자리까지 쓰면 어떤 수일까요?' : '소수 둘째 자리와 셋째 자리까지 쓰면 어떤 수일까요?', a, pad: 'decimal', pic: placePic([`${list[0]}.${list[1]}`], { places }), why: { ...others, _: `${WORTH[2]}이 몇 개인지 보고 이어서 써요.` }, exp: `${a}이에요.` },
        ],
        exp: `자리마다 숫자를 쓰면 ${a}이에요.`,
    };
};
const digitValue = (places) => (r) => {
    const list = digitsOf(r, places + 1);
    const at = r.int(1, places);
    const value = `${list[0]}.${list.slice(1).join('')}`;
    const a = decimal(list[at], at);
    const others = Object.fromEntries(range(places + 1).filter((i) => i !== at).map((i) => [decimal(list[at], i), i === 0 ? `숫자 ${list[at]}을 그대로 썼어요. ${list[at]}이 어느 자리에 있는지 보세요.` : `${PLACE[i]}라고 보았나요? 소수점 바로 뒤가 소수 첫째 자리예요.`]));
    return {
        q: `${value}에서 숫자 ${list[at]}이 나타내는 수는 얼마일까요?`, a, pad: 'decimal', pic: placePic([value], { places }),
        why: { ...others, _: `숫자 ${list[at]} 위에 쓰인 자리의 이름을 보세요.` },
        steps: [
            { q: `숫자 ${list[at]}은 어느 자리에 있나요?`, choices: PLACE.slice(0, places + 1), a: PLACE[at], why: { _: `표에서 숫자 ${list[at]} 바로 위를 보세요.` }, exp: `${PLACE[at]}에 있어요.` },
            { q: `${PLACE[at]}의 1은 얼마를 나타낼까요?`, choices: WORTH.slice(0, places + 1), a: WORTH[at], why: { _: '소수점 아래로 한 자리 갈 때마다 1, 0.1, 0.01처럼 작아져요.' }, exp: `${WORTH[at]}이에요. ${WORTH[at]}이 ${list[at]}개예요.` },
        ],
        exp: `${WORTH[at]}이 ${list[at]}개니까 ${a}을 나타내요.`,
    };
};
const lesson1 = {
    warm: [tenths],
    explore: {
        say: '큰 네모를 작은 칸 100개로 나누었어요. 3줄은 벌써 칠했어요.', q: '색칠한 작은 칸은 모두 몇 개일까요?',
        tap: { label: '작은 칸 하나 칠하기', n: 5, pic: (k) => hundredPic(30, { more: k }) },
        a: 35, unit: '개', why: { 5: '새로 칠한 칸만 세었어요. 칠해 둔 3줄도 세어요.', 8: '한 줄은 1칸이 아니라 10칸이에요.', _: '한 줄에 10칸씩이에요. 10, 20, 30 하고 이어서 세어 보세요.' }, exp: '10칸씩 3줄과 5칸, 모두 35칸이에요.',
    },
    show: [
        { say: '1을 똑같이 100칸으로 나눈 한 칸은 1/100이에요. 소수로 0.01이라 쓰고 영점 영일이라고 읽어요.', pic: hundredPic(1), eq: '1/100 = 0.01' },
        { say: '한 줄은 작은 칸 10개예요. 0.01이 10개 모이면 0.1이에요.', pic: hundredPic(10), eq: '0.01이 10개 → 0.1' },
        { say: '35칸은 0.01이 35개, 0.35예요. 영점 삼오라고 읽어요.', pic: hundredPic(35), eq: '35/100 = 0.35' },
        { say: '0.35에서 3은 소수 첫째 자리, 5는 소수 둘째 자리 숫자예요.', pic: placePic(['0.35']), eq: '0.35 → 0.1이 3개, 0.01이 5개' },
        { say: '1과 0.35를 합치면 1.35예요. 일점 삼오라고 읽어요.', pic: hundredPic(135), eq: '1.35' },
        { say: '0.1이 하나도 없으면 그 자리에 0을 써요. 1과 0.05는 1.05예요.', pic: placePic(['1.05']), eq: '1.05' },
    ],
    make: [readGrid, digitValue(2), compose(2)],
    remember: '1을 100으로 나눈 하나가 0.01이에요. 소수 둘째 자리는 0.01이 몇 개인지 알려 줘요.',
};

// --- 2. 소수 세 자리 수
const readLine = (r) => {
    const b = r.until(() => r.int(11, 98), (n) => n % 10 !== 9 && n % 10 !== 0);
    const whole = r.int(0, 3);
    const low = whole * 100 + b;
    const k = r.int(2, 9);
    const n = low * 10 + k;
    const a = decimal(n, 3);
    return {
        q: '화살표가 가리키는 수를 소수로 쓰세요.', a, pic: tenSteps(decimal(low, 2), decimal(low + 1, 2), k),
        why: {
            [k]: '눈금의 수만 셌어요. 왼쪽 끝의 수에서 시작해요.',
            [decimal(low + k, 2)]: '작은 눈금 한 칸을 0.01로 보았어요. 양 끝의 두 수를 다시 보세요.',
            [decimal(n - 1, 3)]: '한 칸 덜 갔어요. 눈금을 하나씩 짚어 보세요.',
            [decimal(n + 1, 3)]: '한 칸 더 갔어요. 눈금을 하나씩 짚어 보세요.',
            _: `${decimal(low, 2)}에서 시작해 작은 눈금을 0.001씩 세어 가요.`,
        },
        steps: [
            { q: '양 끝의 두 수는 얼마나 차이 날까요?', choices: ['0.1', '0.01', '0.001'], a: '0.01', why: { _: `${decimal(low, 2)}과 ${decimal(low + 1, 2)}은 소수 둘째 자리 숫자가 1만큼 달라요.` }, exp: '0.01만큼 차이 나요. 10칸으로 나누었으니 한 칸은 0.001이에요.' },
            { q: `${decimal(low, 2)}에서 오른쪽으로 몇 칸 갔나요?`, a: k, unit: '칸', why: { _: '왼쪽 끝의 긴 눈금에서 시작해요. 그다음 눈금부터 1, 2, 3 하고 세어요.' }, exp: `${k}칸이니까 0.001이 ${k}개예요.` },
        ],
        exp: `${decimal(low, 2)}보다 0.001이 ${k}개 더 큰 수, ${a}이에요.`,
    };
};
const lesson2 = {
    warm: [digitValue(2)],
    explore: {
        say: '0.45와 0.46 사이를 10칸으로 나누었어요. 한 칸은 아주 작은 0.001이에요.', q: '화살표를 0.457로 옮겨 보세요.', a: 7,
        slide: { min: 0, max: 10, step: 1, start: 0, pic: (v) => tenSteps('0.45', '0.46', v), label: (v) => `0.45에서 ${v}칸` },
        why: (v) => (Number(v) < 7 ? '조금 더 오른쪽이에요. 0.451, 0.452 하고 세어 보세요.' : '조금 지나쳤어요. 0.451, 0.452 하고 세어 보세요.'), exp: '0.45에서 0.001씩 7칸 가면 0.457이에요.',
    },
    show: [
        { say: '1을 1000으로 똑같이 나눈 하나는 1/1000이에요. 소수로 0.001, 영점 영영일이라고 읽어요.', pic: placePic(['0.001'], { places: 3 }), eq: '1/1000 = 0.001' },
        { say: '0.45와 0.46 사이를 10칸으로 나누면 한 칸이 0.001이에요. 여기는 0.457이에요.', pic: tenSteps('0.45', '0.46', 7, '0.457') },
        { say: '0.457은 0.1이 4개, 0.01이 5개, 0.001이 7개인 수예요.', pic: placePic(['0.457'], { places: 3 }), eq: '457/1000 = 0.457' },
        { say: '7은 소수 셋째 자리 숫자이고 0.007을 나타내요.', pic: placePic(['0.457', '0.007'], { places: 3 }) },
        { say: '중간에 없는 자리는 0으로 채워요. 2.036은 이점 영삼육이라고 읽어요.', pic: placePic(['2.036'], { places: 3 }), eq: '2.036' },
    ],
    make: [readLine, digitValue(3), compose(3)],
    remember: '소수 첫째, 둘째, 셋째 자리는 차례로 0.1, 0.01, 0.001이 몇 개인지 알려 줘요.',
};

// --- 3. 크기 비교
const firstGap = (x, y) => { const [a, b] = [x, y].map((n) => { const [w, d] = n.split('.'); return [w, ...d.padEnd(3, '0')]; }); return range(4).find((i) => a[i] !== b[i]); };
const longer = (r) => {
    // The longer number is often the smaller one
    const isTrap = r.int(1, 3) > 1;
    const [x, y] = r.until(() => {
        const w = r.int(0, 4);
        return isTrap ? [`${w}.${r.int(2, 9)}`, `${w}.${r.int(1, 8)}${r.int(1, 9)}${r.bool() ? r.int(1, 9) : ''}`] : [`${w}.${r.int(1, 9)}${r.int(1, 9)}`, `${w}.${r.int(1, 9)}${r.int(1, 9)}${r.bool() ? r.int(1, 9) : ''}`];
    }, ([p, q]) => (isTrap ? Number(p) > Number(q) && Number(p) - Number(q) < 0.4 : p !== q && !q.startsWith(p) && Math.abs(p - q) < 0.3));
    const [big, small] = Number(x) > Number(y) ? [x, y] : [y, x];
    const at = firstGap(x, y);
    const cell = (value) => { const [w, d] = value.split('.'); return [w, ...d.padEnd(3, '0')][at]; };
    return {
        q: '더 큰 수를 고르세요.', choices: r.shuffle([x, y]), a: big, pic: placePic([x, y], { places: 3 }),
        why: { [small]: small.length > big.length ? '숫자가 많다고 큰 수가 아니에요. 높은 자리부터 하나씩 견주어 보세요.' : `${PLACE[at]} 숫자를 견주어 보세요.` },
        steps: [
            { q: '높은 자리부터 볼 때, 처음으로 숫자가 다른 자리는 어디일까요?', choices: PLACE.slice(0, 4), a: PLACE[at], why: { _: '일의 자리부터 오른쪽으로 하나씩 짚으며 위아래 숫자를 견주어요.' }, exp: `${PLACE[at]}에서 처음으로 달라져요.` },
            { q: '그 자리에서 더 큰 숫자는 무엇일까요?', a: Math.max(cell(x), cell(y)), why: { _: `${cell(x)}과 ${cell(y)} 가운데 큰 숫자를 써요.` }, exp: `그 숫자가 들어 있는 ${big}이 더 큰 수예요.` },
        ],
        exp: `${PLACE[at]} 숫자가 더 큰 ${big}이 더 커요.`,
    };
};
const sameSize = (r) => {
    const [w, d] = [r.int(0, 5), r.int(1, 9)];
    const e = r.bool() ? r.int(1, 9) : '';
    const x = `${w}.${d}${e}`;
    const right = e ? [`${x}0`] : [`${x}0`, `${x}00`];
    const wrong = e ? [`${w}.0${d}${e}`, `${w}.${d}0${e}`, `${w}.${d}`] : [`${w}.0${d}`, `${w}.00${d}`];
    return {
        q: `${x}과 크기가 같은 수를 모두 고르세요.`, input: 'pick', choices: r.shuffle([...right, ...wrong]), a: right,
        why: (answer) => (e && answer.split(',').includes(`${w}.${d}`) ? `맨 끝의 ${e}은 0이 아니에요. 지우면 크기가 달라져요.` : answer.split(',').some((one) => !right.includes(one)) ? '0이 중간에 끼면 숫자의 자리가 바뀌어요. 0이 맨 끝에 붙은 것만 찾아보세요.' : '더 있어요. 맨 끝에 0이 여러 개 붙어도 자리는 그대로예요.'),
        steps: [
            { q: `${x}의 소수 첫째 자리 숫자는 무엇일까요?`, a: d, pic: placePic([x], { places: 3 }), why: { _: '소수점 바로 뒤의 숫자를 보세요.' }, exp: `${d}이에요. 크기가 같으려면 이 숫자가 같은 자리에 있어야 해요.` },
            { q: '맨 끝에 0을 붙이면 다른 숫자의 자리가 바뀌나요?', choices: ['바뀌어요', '그대로예요'], a: '그대로예요', pic: placePic([x, `${x}0`], { places: 3 }), why: { _: '표의 위아래를 견주어 보세요. 숫자들이 움직였나요?' }, exp: '자리가 그대로니까 크기도 그대로예요.' },
        ],
        exp: `소수의 맨 끝에 0을 붙여도 크기는 같아요. ${right.join(', ')}이에요.`,
    };
};
const orderThree = (r) => {
    const w = r.int(0, 3);
    const list = r.until(() => [`${w}.${r.int(2, 9)}`, `${w}.${r.int(1, 8)}${r.int(1, 9)}`, `${w}.${r.int(1, 7)}${r.int(0, 9)}${r.int(1, 9)}`], (one) => new Set(one.map((x) => x.split('.')[1][0])).size >= 2 && Math.max(...one) - Math.min(...one) < 0.4 && new Set(one.map(Number)).size === 3 && Number(one[0]) > Number(one[2]));
    const right = [...list].sort((a, b) => a - b);
    return {
        q: '작은 수부터 차례로 누르세요.', input: 'order', choices: r.shuffle(list), a: right, pic: placePic(list, { places: 3 }),
        why: (answer) => {
            const first = answer.split(',')[0];
            if (first === right[2]) return '가장 큰 수부터 눌렀나요? 작은 수부터 차례로 눌러요. 자릿수가 아니라 높은 자리 숫자를 보세요.';
            return first === right[0] ? '가장 작은 수는 맞았어요. 나머지 두 수를 높은 자리부터 견주어 보세요.' : '더 작은 수가 있어요. 소수 첫째 자리부터 위아래로 견주어 보세요.';
        },
        steps: [
            { q: '가장 작은 수는 무엇일까요?', choices: r.shuffle(list), a: right[0], why: { _: '소수 첫째 자리 숫자를 먼저 견주고, 같으면 다음 자리를 봐요.' }, exp: `${right[0]}이 가장 작아요.` },
            { q: '가장 큰 수는 무엇일까요?', choices: r.shuffle(list), a: right[2], why: { _: '소수 첫째 자리 숫자를 먼저 견주고, 같으면 다음 자리를 봐요.' }, exp: `${right[2]}이 가장 커요. ${right[1]}은 가운데예요.` },
        ],
        exp: `작은 수부터 ${right.join(', ')}이에요.`,
    };
};
const lesson3 = {
    warm: [compose(3)],
    explore: {
        say: '0.3과 0.25만큼 색칠했어요. 어느 쪽이 더 넓을까요?', q: '더 큰 수는 무엇일까요?', pic: twoSquares(30, 25, ['0.3', '0.25']), choices: ['0.3', '0.25'], a: '0.3',
        why: { 0.25: '25가 3보다 크다고 생각했나요? 색칠한 줄의 수를 견주어 보세요.' }, exp: '0.3은 세 줄, 0.25는 두 줄 반이에요. 0.3이 더 커요.',
    },
    show: [
        { say: '0.3은 세 줄이에요. 작은 칸으로 세면 30칸이니까 0.30과 같아요.', pic: twoSquares(30, 30, ['0.3', '0.30']), eq: '0.3 = 0.30' },
        { say: '소수의 맨 끝에는 0이 있다고 생각해도 돼요. 자리마다 맞추어 볼까요?', pic: placePic(['0.30', '0.25']), eq: '0.30과 0.25' },
        { say: '일의 자리는 0으로 같아요. 소수 첫째 자리는 3이 2보다 커요. 0.3이 더 커요.', pic: placePic(['0.30', '0.25']), eq: '0.3 > 0.25' },
        { say: '숫자가 많아도 큰 수는 아니에요. 0.398은 0.4보다 작아요.', pic: placePic(['0.4', '0.398'], { places: 3 }), eq: '0.4 > 0.398' },
        { say: '첫째 자리가 같으면 둘째 자리를, 또 같으면 셋째 자리를 봐요.', pic: placePic(['1.527', '1.52'], { places: 3 }), eq: '1.527 > 1.52' },
    ],
    make: [longer, sameSize, orderThree],
    remember: '숫자의 개수가 아니라 높은 자리부터 차례로 견주어요.',
};

// --- 4. 10배와 1/10
const HOW = ['10배', '100배', '1/10', '1/100'];
const MOVE = { '10배': -1, '100배': -2, '1/10': 1, '1/100': 2 };
// digits n standing `places` after the point; both numbers must fit the table
const moving = (r, hows) => r.until(() => ({ n: r.int(12, 98), p: r.int(-1, 3), how: r.pick(hows) }), ({ n, p, how }) => {
    const q = p + MOVE[how];
    return n % 10 !== 0 && n % 11 !== 0 && p >= 0 && p <= 3 && q >= 0 && q <= 3;
});
const shiftOne = (hows) => (r) => {
    const { n, p, how } = moving(r, hows);
    const [x, a] = [decimal(n, p), decimal(n, p + MOVE[how])];
    const steps = Math.abs(MOVE[how]);
    const isUp = MOVE[how] < 0;
    const other = (k) => (p + k < -1 ? String(n * 10 ** -(p + k)) : p + k < 0 ? String(n * 10) : decimal(n, p + k));
    const places = 3;
    return {
        q: isUp ? `${x}의 ${how}는 얼마일까요?` : `${x}의 ${how}은 얼마일까요?`, a, pad: 'decimal', pic: placePic([x], { places, big: true }),
        why: {
            [other(-MOVE[how])]: isUp ? '더 작아졌어요. 몇 배를 하면 수가 커져야 해요.' : `더 커졌어요. ${how}은 똑같이 나눈 하나니까 작아져야 해요.`,
            [other(MOVE[how] + (isUp ? -1 : 1))]: '한 칸 더 움직였어요. 0의 개수만큼만 움직여요.',
            [other(steps === 2 ? MOVE[how] / 2 : MOVE[how] * 2)]: steps === 2 ? '한 칸만 움직였어요. 100에는 0이 두 개 있어요.' : '두 칸 움직였어요. 10에는 0이 하나 있어요.',
            [x]: '처음 수 그대로예요. 숫자를 표에서 옮겨 보세요.',
            _: `숫자를 ${isUp ? '왼쪽' : '오른쪽'}으로 ${steps}칸 옮기고, 빈자리에는 0을 써요.`,
        },
        steps: [
            { q: `${how}${isUp ? '를 하면' : '로 만들면'} 수가 커질까요, 작아질까요?`, choices: ['커져요', '작아져요'], a: isUp ? '커져요' : '작아져요', why: { _: isUp ? '같은 수를 여러 번 모으는 거예요.' : '똑같이 나눈 것 가운데 하나예요.' }, exp: isUp ? '수가 커지니까 숫자가 왼쪽으로 옮겨 가요.' : '수가 작아지니까 숫자가 오른쪽으로 옮겨 가요.' },
            { q: '숫자를 몇 칸 옮겨야 할까요?', a: steps, unit: '칸', why: { _: `${steps === 1 ? 10 : 100}에 0이 몇 개 있는지 세어 보세요.` }, exp: `${isUp ? '왼쪽' : '오른쪽'}으로 ${steps}칸 옮겨요.` },
            { q: `숫자를 ${isUp ? '왼쪽' : '오른쪽'}으로 ${steps}칸 옮기면 어떤 수가 될까요?`, a, pad: 'decimal', why: { _: `${[...String(n)].join('과 ')}을 ${isUp ? '왼쪽' : '오른쪽'}으로 ${steps}칸씩 옮겨 써 보세요. 빈자리는 0이에요.` }, exp: `${a}이에요.` },
        ],
        exp: `숫자를 ${isUp ? '왼쪽' : '오른쪽'}으로 ${steps}칸 옮기면 ${a}이에요.`,
    };
};
const howMany = (r) => {
    const { n, p, how } = moving(r, HOW);
    const [x, y] = [decimal(n, p), decimal(n, p + MOVE[how])];
    const isUp = MOVE[how] < 0;
    return {
        q: `${y}은 ${x}의 얼마일까요?`, choices: HOW, a: how, pic: placePic([x, y], { places: 3, big: true }),
        why: (answer) => ((MOVE[answer] < 0) !== isUp ? `${y}이 ${x}보다 ${isUp ? '커요. 몇 배인지' : '작아요. 몇 분의 1인지'} 찾아요.` : '방향은 맞아요. 숫자가 몇 칸 움직였는지 다시 세어 보세요.'),
        steps: [
            { q: `${y}은 ${x}보다 큰가요, 작은가요?`, choices: ['커요', '작아요'], a: isUp ? '커요' : '작아요', why: { _: '높은 자리부터 견주어 보세요.' }, exp: isUp ? '크니까 몇 배예요.' : '작으니까 몇 분의 1이에요.' },
            { q: '같은 숫자가 몇 칸 움직였나요?', a: Math.abs(MOVE[how]), unit: '칸', why: { _: `숫자 ${String(n)[0]}이 위 줄과 아래 줄에서 어디에 있는지 견주어 보세요.` }, exp: Math.abs(MOVE[how]) === 1 ? '1칸이면 10과 짝이에요.' : '2칸이면 100과 짝이에요.' },
        ],
        exp: `숫자가 ${isUp ? '왼쪽' : '오른쪽'}으로 ${Math.abs(MOVE[how])}칸 움직였으니 ${how}예요.`,
    };
};
const lesson4 = {
    warm: [longer],
    explore: {
        say: '0.35를 10배 하면 숫자들이 어떻게 움직일까요? 눌러서 살펴보세요.', q: '10배를 할 때마다 숫자는 어느 쪽으로 움직이나요?',
        tap: { label: '10배 하기', n: 2, pic: (k) => placePic(range(k + 1).map((i) => decimal(35, 2 - i)), { places: 2, big: true, labels: ['처음', '10배', '100배'] }) },
        choices: ['왼쪽으로 한 칸', '오른쪽으로 한 칸', '움직이지 않아요'], a: '왼쪽으로 한 칸', why: { '오른쪽으로 한 칸': '3이 있던 자리를 위에서 아래로 따라가 보세요.', '움직이지 않아요': '3은 소수 첫째 자리에 있었어요. 다음 줄에서는 어디에 있나요?' }, exp: '10배를 할 때마다 왼쪽으로 한 칸씩 옮겨 가요.',
    },
    show: [
        { say: '0.01이 10개면 0.1이고, 0.1이 10개면 1이에요. 10배 하면 한 자리 높아져요.', pic: placePic(['0.01', '0.1', '1'], { labels: ['', '10배', '10배'] }) },
        { say: '0.35의 10배는 3.5, 100배는 35예요. 숫자가 왼쪽으로 옮겨 가요.', pic: placePic(['0.35', '3.5', '35'], { big: true, labels: ['', '10배', '100배'] }), eq: '0.35 → 3.5 → 35' },
        { say: '거꾸로 1/10을 하면 오른쪽으로 한 칸씩 옮겨 가요.', pic: placePic(['27', '2.7', '0.27'], { big: true, labels: ['', '1/10', '1/100'] }), eq: '27 → 2.7 → 0.27' },
        { say: '빈자리가 생기면 0을 써요. 2.7의 1/100은 0.027이에요.', pic: placePic(['2.7', '0.027'], { places: 3, labels: ['', '1/100'] }), eq: '2.7 → 0.027' },
    ],
    make: [shiftOne(['10배', '1/10']), shiftOne(HOW), howMany],
    remember: '10배를 하면 숫자가 왼쪽으로 한 칸, 1/10을 하면 오른쪽으로 한 칸 옮겨 가요.',
};

// --- 5, 6. 덧셈과 뺄셈. Numbers are hundredths.
const two = (n) => (n / 100).toFixed(2);
// As it is written: 2.5 stays 2.5
const plain = (n) => decimal(n, 2);
const placesOf = (text) => (text.split('.')[1] ?? '').length;
const intOf = (text) => Number(text.replace('.', ''));
// Every place on its own, without carrying or borrowing
const byPlace = (x, y, act) => Number(range(4).map((i) => { const [a, b] = [Math.floor(x / 10 ** (3 - i)) % 10, Math.floor(y / 10 ** (3 - i)) % 10]; return act(a, b); }).join(''));
const isTidy = (n) => n % 100 !== 0;
const addStory = (r, a, b) => r.pick([
    ['덧셈을 해 보세요.', ''],
    [`감자 ${a}kg과 고구마 ${b}kg을 한 바구니에 담았어요. 모두 몇 kg일까요?`, 'kg'],
    [`${withParticle(r.pick(NAMES), '이')} 오전에 ${a}km, 오후에 ${b}km를 걸었어요. 모두 몇 km를 걸었을까요?`, 'km'],
]);
const subStory = (r, a, b) => r.pick([
    ['뺄셈을 해 보세요.', ''],
    [`밀가루 ${a}kg 가운데 ${b}kg을 썼어요. 남은 밀가루는 몇 kg일까요?`, 'kg'],
    [`파란 끈은 ${a}m, 노란 끈은 ${b}m예요. 파란 끈이 몇 m 더 길까요?`, 'm'],
]);
const calc = (isAdd, isSame) => (r) => {
    const op = isAdd ? '+' : '-';
    const [x, y] = r.until(() => {
        const long = () => r.int(11, 599);
        const short = () => r.int(2, 59) * 10;
        return isSame ? [long(), long()] : r.shuffle([long(), short()]);
    }, ([a, b]) => {
        const [pa, pb] = [a % 10 !== 0, b % 10 !== 0];
        return isTidy(a) && isTidy(b) && (isSame ? pa && pb : pa !== pb) && a !== b && (isAdd ? a + b < 1000 && (a + b) % 10 !== 0 : a - b > 10 && (a - b) % 10 !== 0);
    });
    const s = isAdd ? x + y : x - y;
    const [tx, ty, a] = [plain(x), plain(y), plain(s)];
    const [q, unit] = (isAdd ? addStory : subStory)(r, tx, ty);
    const loose = byPlace(x, y, isAdd ? (m, n) => (m + n) % 10 : (m, n) => Math.abs(m - n));
    const raw = isAdd ? intOf(tx) + intOf(ty) : Math.abs(intOf(tx) - intOf(ty));
    const big = Math.max(placesOf(tx), placesOf(ty));
    const short = placesOf(tx) < 2 ? tx : ty;
    const slip = isAdd ? '한 자리의 합이 10이거나 10보다 크면 윗자리에 1을 올려 더해야 해요.' : '윗수가 더 작으면 거꾸로 빼지 말고 윗자리에서 1을 받아 와요.';
    return {
        q, unit, eq: `${tx} ${op} ${ty} = □`, a, pad: 'decimal', pic: columnPic([tx, ty], op),
        why: {
            [plain(isAdd ? Math.abs(x - y) : x + y)]: isAdd ? '뺐어요. 합치는 문제예요.' : '더했어요. 차를 구하는 문제예요.',
            [plain(loose)]: slip,
            ...(isSame ? {} : { [decimal(raw, big)]: '오른쪽 끝을 맞추어 계산했어요. 소수점끼리 맞추어야 같은 자리가 만나요.', [decimal(raw, 1)]: '오른쪽 끝을 맞추어 계산했어요. 소수점끼리 맞추어야 같은 자리가 만나요.' }),
            [s]: '소수점이 빠졌어요. 답에도 소수점을 같은 자리에 찍어요.',
            [decimal(s, 1)]: '소수점의 자리를 다시 보세요. 위의 두 수와 줄을 맞추어 찍어요.',
            _: isSame ? '소수점을 맞추고 맨 오른쪽 자리부터 차례로 계산해 보세요.' : `${short}을 ${two(intOf(short) * 10)}으로 생각하고 같은 자리끼리 계산해 보세요.`,
        },
        steps: [
            isSame
                ? { q: `${tx}은 0.01이 몇 개일까요?`, a: x, unit: '개', why: { _: '0.01이 100개면 1이에요. 소수점을 빼고 읽어 보세요.' }, exp: `${x}개예요. ${ty}은 0.01이 ${y}개예요.` }
                : { q: `${short}과 크기가 같은 수는 무엇일까요?`, choices: mixChoices(r, two(intOf(short) * 10), [`${short.split('.')[0]}.0${short.split('.')[1]}`, two(intOf(short))], 3), a: two(intOf(short) * 10), why: { _: '소수의 맨 끝에 0을 붙이면 크기가 그대로예요.' }, exp: `${short} = ${two(intOf(short) * 10)}이에요. 이제 두 수의 자리가 맞아요.` },
            { q: `0.01의 개수로 ${isAdd ? '더하면' : '빼면'} 몇 개일까요?`, eq: `${x} ${op} ${y} = □`, a: s, unit: '개', pic: columnPic([tx, ty], op, { zeros: true }), why: { [loose]: slip, _: `${tx}은 0.01이 ${x}개, ${ty}은 0.01이 ${y}개예요.` }, exp: `0.01이 ${s}개예요.` },
            { q: `0.01이 ${s}개인 수를 소수로 쓰세요.`, a, pad: 'decimal', why: { [decimal(s, 1)]: '소수점 아래가 두 자리가 되어야 해요.', _: '오른쪽에서 두 자리를 세고 그 앞에 소수점을 찍어요.' }, exp: `${a}이에요.` },
        ],
        exp: `${isSame ? '소수점을 맞추고 같은 자리끼리 계산해요. ' : `${short}을 ${two(intOf(short) * 10)}으로 보고 소수점을 맞추어 계산해요. `}${tx} ${op} ${ty} = ${a}`,
    };
};
const pickColumn = (op) => (r) => {
    const isAdd = op === '+';
    const [tx, ty] = r.until(() => [`${r.int(2, 9)}.${r.int(1, 9)}`, `${r.int(1, 7)}.${r.int(1, 9)}${r.int(1, 9)}`], ([a, b]) => isAdd || Number(a) > Number(b));
    const labels = r.shuffle(['가', '나']);
    const cards = [columnCard(labels[0], [tx, ty], op, 0), columnCard(labels[1], [tx, ty], op, -1)].sort((a, b) => (a.label > b.label ? 1 : -1));
    return {
        q: `${tx} ${op} ${ty}을 세로로 바르게 쓴 것을 고르세요.`, choices: cards, a: labels[0],
        why: { [labels[1]]: '오른쪽 끝을 맞춘 것이에요. 소수점끼리 위아래로 맞는지 보세요.' },
        steps: [
            { q: '위아래로 줄을 맞추어야 하는 것은 무엇일까요?', choices: r.shuffle(['소수점', '맨 오른쪽 숫자']), a: '소수점', why: { _: '오른쪽 끝을 맞추면 0.1과 0.01이 한 줄에 서게 돼요.' }, exp: '소수점을 맞추면 같은 자리끼리 만나요.' },
            { q: `${tx}의 ${tx[2]} 바로 아래에는 ${ty}의 어느 숫자가 와야 할까요?`, choices: tx[2] && ty[2] !== ty[3] ? [ty[2], ty[3]] : [ty[2], '아무것도 없어요'], a: ty[2], pic: placePic([tx, ty]), why: { _: `${tx[2]}은 소수 첫째 자리 숫자예요. ${ty}의 소수 첫째 자리를 보세요.` }, exp: '소수 첫째 자리끼리 만나요.' },
        ],
        exp: `${labels[0]}는 소수점이 위아래로 나란해서 같은 자리끼리 만나요.`,
    };
};
const lesson5 = {
    warm: [sameSize],
    explore: {
        say: '0.25만큼 칠해져 있어요. 0.13을 더 칠해 볼까요?', q: '모두 얼마만큼 칠해졌나요?',
        tap: { label: '더 칠하기', n: 2, pic: (k) => hundredPic(25, { more: [0, 10, 13][k] }) },
        a: '0.38', why: { 38: '작은 칸이 38개예요. 작은 칸 하나는 0.01이에요.', 0.13: '새로 칠한 만큼이에요. 처음에 칠해진 것과 합쳐요.', 3.8: '큰 네모 하나가 1이에요. 1보다 작은 수가 되어야 해요.', _: '꽉 찬 줄은 0.1씩, 작은 칸은 0.01씩 세어 보세요.' }, exp: '0.01이 25개와 13개, 모두 38개라서 0.38이에요.',
    },
    show: [
        { say: '0.25와 0.13을 더해요. 0.01이 25개와 13개니까 모두 38개예요.', pic: hundredPic(25, { more: 13 }), eq: '0.25 + 0.13 = 0.38' },
        { say: '세로로 쓸 때는 소수점을 위아래로 맞추어요. 그러면 같은 자리끼리 만나요.', pic: columnPic(['0.25', '0.13', '0.38'], '+') },
        { say: '한 자리의 합이 10이거나 더 크면 윗자리로 1을 올려요. 7 + 5 = 12예요.', pic: columnPic(['1.47', '0.35', '1.82'], '+'), eq: '1.47 + 0.35 = 1.82' },
        { say: '2.5와 0.34처럼 자릿수가 다르면 2.5의 끝에 0이 있다고 생각해요.', pic: columnPic(['2.5', '0.34'], '+', { zeros: true }), eq: '2.5 = 2.50' },
        { say: '같은 자리끼리 더하고 소수점을 그대로 내려 찍어요.', pic: columnPic(['2.5', '0.34', '2.84'], '+', { zeros: true }), eq: '2.5 + 0.34 = 2.84' },
    ],
    make: [calc(true, true), calc(true, false), pickColumn('+')],
    remember: '소수의 덧셈은 소수점을 맞추어 쓰고 같은 자리끼리 더해요.',
};
const lesson6 = {
    warm: [calc(true, false)],
    explore: {
        say: '0.38만큼 칠해져 있어요. 0.12를 덜어 내 볼까요?', q: '남은 것은 얼마일까요?',
        tap: { label: '덜어 내기', n: 2, pic: (k) => hundredPic(38, { gone: [0, 2, 12][k] }) },
        a: '0.26', why: { 0.12: '덜어 낸 만큼이에요. ✕ 표시가 없는 칸을 세어요.', 26: '작은 칸이 26개예요. 작은 칸 하나는 0.01이에요.', 2.6: '큰 네모 하나가 1이에요. 1보다 작은 수가 되어야 해요.', _: '✕ 표시가 없는 색칠한 칸을 세어 보세요.' }, exp: '0.01이 38개에서 12개를 덜어 내면 26개, 0.26이에요.',
    },
    show: [
        { say: '0.38에서 0.12를 빼요. 0.01이 38개에서 12개를 덜어 내면 26개예요.', pic: hundredPic(38, { gone: 12 }), eq: '0.38 - 0.12 = 0.26' },
        { say: '덧셈처럼 소수점을 맞추어 쓰고, 맨 오른쪽 자리부터 빼요.', pic: columnPic(['0.38', '0.12', '0.26'], '-') },
        { say: '2에서 5를 뺄 수 없으면 윗자리에서 1을 받아 와 12에서 5를 빼요.', pic: columnPic(['1.62', '0.35', '1.27'], '-'), eq: '1.62 - 0.35 = 1.27' },
        { say: '3.2에서 1.45를 뺄 때는 3.2의 끝에 0을 써서 자리를 맞추어요.', pic: columnPic(['3.2', '1.45'], '-', { zeros: true }), eq: '3.2 = 3.20' },
        { say: '빈자리를 0으로 채우면 받아내림이 잘 보여요.', pic: columnPic(['3.2', '1.45', '1.75'], '-', { zeros: true }), eq: '3.2 - 1.45 = 1.75' },
    ],
    make: [calc(false, true), calc(false, false), pickColumn('-')],
    remember: '소수의 뺄셈도 소수점을 맞추고, 빈자리는 0으로 생각하며 같은 자리끼리 빼요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6];
