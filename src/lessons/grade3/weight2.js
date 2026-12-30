import { balance, circle, pic, range, rect, text, withParticle } from '../kit.js';
import { cupsPic, dial, jug, KG, L, step, tonPic, unitTable } from './pics2.js';

const LITRE = { show: L, big: 'L', small: 'mL', word: '들이' };
const KILO = { show: KG, big: 'kg', small: 'g', word: '무게' };
// g and kg are read 그램, 킬로그램; L and mL end in a vowel
const to = (unit) => `${unit}${unit.endsWith('g') ? '으로' : '로'}`;

// --- 1, 3. 단위 바꾸기와 눈금 읽기
const convert = ({ show, big, small }) => (r) => {
    const w = r.int(1, 8);
    const rest = r.pick([r.int(1, 9) * 100, r.int(1, 9) * 10, r.int(11, 99) * 10]);
    const total = w * 1000 + rest;
    if (r.bool()) {
        return {
            q: `${show(total)}은 모두 몇 ${small}일까요?`, a: total, unit: small,
            why: {
                [w * 100 + rest]: `1${big}은 100${small}이 아니라 1000${small}이에요.`, [w * 10 + rest]: `1${big}은 1000${small}이에요. ${w}${big}부터 다시 바꿔요.`, [Number(`${w}${rest}`)]: `두 수를 이어 쓰지 말고 ${w}${big}을 ${to(small)} 바꾸어 더해요.`, [w * 1000]: `남은 ${rest}${small}도 더해요.`, [w + rest]: `단위가 다른 수를 그냥 더했어요. ${w}${big}을 먼저 바꿔요.`,
                _: `1${big} = 1000${small}이에요. ${w}${big}은 몇 ${small}인지 먼저 구해요.`,
            },
            steps: [
                step(`${w}${big}은 몇 ${small}일까요?`, w * 1000, { [w * 100]: `1${big}은 1000${small}이에요.`, _: `1000${small}이 ${w}개예요.` }, `1000이 ${w}개이니 ${w * 1000}${small}예요.`, { unit: small }),
                step(`남은 ${rest}${small}까지 모으면 몇 ${small}일까요?`, total, '자리를 맞추어 더해요.', `${w * 1000} + ${rest} = ${total}이에요.`, { eq: `${w * 1000} + ${rest} = □`, unit: small }),
            ],
            exp: `${w}${big}은 ${w * 1000}${small}이고, ${w * 1000} + ${rest} = ${total}이에요.`,
        };
    }
    return {
        q: `□에 알맞은 수를 쓰세요.`, eq: `${total}${small} = ${w}${big} □${small}`, a: rest, unit: small,
        why: {
            [total]: `${w}${big}만큼을 빼고 남은 수를 써요.`, [total - w * 100]: `${w}${big}은 ${w * 1000}${small}이에요.`, [w]: `${w}은 이미 ${big} 앞에 썼어요. 남은 ${small}를 써요.`.replace('g를', 'g을'), ...(rest % 100 === 0 ? { [rest / 100]: `뒤의 세 자리를 모두 써요. ${rest / 100}이 뜻하는 수를 생각해요.` } : {}), ...(rest < 100 ? { [rest * 10]: '백의 자리가 0이에요. 자리를 다시 살펴보세요.' } : {}),
            _: `${total}에서 ${w * 1000}을 빼면 얼마가 남을까요?`,
        },
        steps: [
            step(`${total}${small}에는 1000${small}이 몇 번 들어 있을까요?`, w, '천의 자리 숫자를 보세요.', `${w}번이니 ${w}${big}예요.`.replace('kg예요', 'kg이에요'), { unit: '번' }),
            step(`${w * 1000}${small}을 빼면 몇 ${small}이 남을까요?`, rest, '천의 자리만 없어져요.', `${total} - ${w * 1000} = ${rest}이에요.`, { eq: `${total} - ${w * 1000} = □`, unit: small }),
        ],
        exp: `${total}은 ${w * 1000}과 ${rest}이에요. 그래서 ${show(total)}이에요.`,
    };
};
const readScale = ({ show, big, small, word }, draw, max) => (r) => {
    const value = r.until(() => r.int(2, max * 10 - 1) * 100, (v) => v % 1000 > 0);
    const [w, k] = [Math.floor(value / 1000), (value % 1000) / 100];
    return {
        q: `작은 눈금 한 칸은 100${small}예요. ${word === '들이' ? '물은' : '바늘이 가리키는 무게는'} 모두 몇 ${small}일까요?`.replace('g예요', 'g이에요'), a: value, unit: small, pic: draw(value),
        why: {
            [w * 1000 + k]: `한 칸을 1${to(small)} 세었어요. 한 칸은 100${small}이에요.`, [w * 1000 + k * 10]: `한 칸을 10${to(small)} 세었어요. 한 칸은 100${small}이에요.`, [value - 100]: '눈금을 한 칸 덜 세었어요. 다시 세어 보세요.', [value + 100]: '눈금을 한 칸 더 세었어요. 다시 세어 보세요.', ...(w && { [k * 100]: `${w}${big} 눈금을 지났어요. ${w}${big}도 더해요.` }),
            _: w ? `${w}${big} 눈금에서 몇 칸 더 갔는지 세어 보세요.` : '0에서부터 작은 눈금을 몇 칸 갔는지 세어 보세요.',
        },
        steps: [
            ...(w ? [step(`숫자가 적힌 눈금 가운데 바로 앞의 눈금은 몇 ${big}일까요?`, w, '지나온 눈금 중 숫자가 적힌 마지막 눈금을 찾아요.', `${w}${big}을 지났으니 ${w * 1000}${small}가 넘어요.`.replace('g가', 'g이'), { unit: big })] : []),
            step(w ? '그 눈금에서 작은 눈금을 몇 칸 더 갔을까요?' : `아직 1${big}이 안 돼요. 0에서부터 작은 눈금을 몇 칸 갔을까요?`, k, '한 칸씩 짚으며 세어요. 조금 긴 눈금은 다섯째 칸이에요.', `${k}칸이니 ${k * 100}${small}만큼${w ? ' 더' : ''} 갔어요.`, { unit: '칸' }),
            step(`모두 몇 ${small}일까요?`, value, w ? `${w * 1000}과 ${k * 100}을 더해요.` : `100이 ${k}개인 수예요.`, w ? `${w * 1000} + ${k * 100} = ${value}이에요.` : `100 × ${k} = ${value}이에요.`, { eq: w ? `${w * 1000} + ${k * 100} = □` : `100 × ${k} = □`, unit: small }),
        ],
        exp: w ? `${w}${big}에서 작은 눈금 ${k}칸을 더 갔으니 ${value}${small}, 곧 ${show(value)}이에요.` : `100${small}씩 ${k}칸이니 ${value}${small}이에요.`,
    };
};
const lesson1 = {
    warm: [{ q: '3km는 몇 m일까요?', a: 3000, unit: 'm', why: { 300: '1km는 100m가 아니라 1000m예요.', 30: '1km는 1000m예요.', _: '1km는 1000m예요. 1000이 3개이면 얼마일까요?' }, exp: '1km = 1000m이니 3km는 3000m예요.' }],
    explore: {
        say: '두 물병에 가득 찬 물을 똑같은 컵에 따라 보세요.', q: '물이 더 많이 들어가는 물병은 어느 것일까요?',
        tap: { label: '두 물병에서 한 컵씩 따르기', n: 6, pic: (n) => cupsPic(['가', '나'], [Math.min(n, 4), n], { most: 6 }) },
        choices: ['가', '나'], a: '나', why: { 가: '가는 4컵, 나는 6컵이에요. 컵이 많이 나온 쪽을 찾아요.' }, exp: '가는 4컵, 나는 6컵이라 나에 물이 더 많이 들어가요.',
    },
    show: [
        { say: '그릇 안에 가득 담을 수 있는 양을 들이라고 해요. 컵이 많을수록 들이가 많아요.', pic: cupsPic(['가', '나'], [4, 6]), eq: '가 < 나' },
        { say: '같은 물도 작은 컵으로 재면 컵의 수가 늘어요. 그래서 모두가 쓰는 단위가 필요해요.', pic: cupsPic(['물병', '물병'], [4, 8], { scale: [1, 0.7] }), eq: '4컵? 8컵?' },
        { say: '들이의 단위는 L(리터)와 mL(밀리리터)예요.', pic: jug(1000), eq: '1L = 1000mL' },
        { say: '1L를 10칸으로 나누면 한 칸은 100mL예요. 1L에서 3칸 더 갔어요.', pic: jug(1300), eq: '1L 300mL' },
        { say: '1L는 1000mL라서 1L 300mL는 1300mL예요.', pic: jug(1300), eq: '1000 + 300 = 1300' },
        { say: '2L 50mL는 250mL가 아니에요. 2000mL와 50mL를 더해 2050mL예요.', eq: '2L 50mL = 2050mL' },
    ],
    make: [convert(LITRE), readScale(LITRE, jug, 2)],
    types: ['g3-cups-stones:1', 'g3-cups-stones:2'],
    remember: '1L는 1000mL예요. L를 mL로 바꿀 때는 1000이 몇 개인지 생각해요.',
};

// --- 2, 5. 합과 차
const plus = ({ show, big, small, word }, tell) => (r) => {
    const hasCarry = r.int(0, 3) > 0;
    const [a, b] = r.until(() => [r.int(11, 49) * 100, r.int(11, 39) * 100], ([x, y]) => x % 1000 && y % 1000 && x !== y && (x % 1000) + (y % 1000) !== 1000 && ((x % 1000) + (y % 1000) > 1000) === hasCarry);
    const [A, a1, B, b1] = [Math.floor(a / 1000), a % 1000, Math.floor(b / 1000), b % 1000];
    const total = a + b;
    const low = a1 + b1;
    const others = hasCarry ? [total - 1000, total + 100, total + 1000] : [total + 1000, total - 100, total - 1000];
    return {
        q: tell ? tell(show(a), show(b)) : `두 ${word}의 합은 얼마일까요?`, eq: `${show(a)} + ${show(b)} = □`, pic: unitTable([big, small], [[A, a1], [B, b1]], { op: '+' }), choices: r.shuffle([total, ...others].map(show)), a: show(total),
        why: hasCarry ? {
            [show(others[0])]: `${small}끼리 더해 1000이 넘었어요. 1${to(big)} 바꾼 것을 ${big}에 더했나요?`, [show(others[1])]: `${small}끼리 더한 수를 다시 계산해 보세요.`, [show(others[2])]: `1000${small}는 1${big}예요. 한 번만 올려요.`.replace('g는', 'g은').replace('g예요', 'g이에요'),
        } : {
            [show(others[0])]: `${small}끼리 더한 수가 1000이 안 돼요. ${to(big)} 올리지 않아요.`, [show(others[1])]: `${small}끼리 더한 수를 다시 계산해 보세요.`, [show(others[2])]: `${big}끼리 더한 수를 다시 계산해 보세요.`,
        },
        steps: [
            step(`${small}끼리 더하면 몇 ${small}일까요?`, low, '백이 몇 개씩인지 생각하며 더해요.', hasCarry ? `${low}${small}는 1000${small}보다 많아요. 1${big} ${low - 1000}${to(small)} 바꿔요.`.replace(/g는/, 'g은') : `${a1} + ${b1} = ${low}이에요. 1000이 안 되니 그대로 써요.`, { eq: `${a1} + ${b1} = □`, unit: small }),
            step(hasCarry ? `${big}끼리 더하고, 올린 1${big}까지 더하면 몇 ${big}일까요?` : `${big}끼리 더하면 몇 ${big}일까요?`, A + B + Number(hasCarry), { ...(hasCarry && { [A + B]: `올린 1${big}을 아직 더하지 않았어요.` }), _: `${A}과 ${B}을 먼저 더해요.` }, `그래서 ${show(total)}이에요.`, { eq: hasCarry ? `${A} + ${B} + 1 = □` : `${A} + ${B} = □`, unit: big }),
        ],
        exp: hasCarry ? `${small}끼리 더하면 ${low}이라 1${big}을 올려요. 답은 ${show(total)}이에요.` : `같은 단위끼리 더하면 ${show(total)}이에요.`,
    };
};
const minus = ({ show, big, small, word }, pick, tell) => (r) => {
    const hasBorrow = r.int(0, 3) > 0;
    const [a, b] = r.until(() => pick?.(r) ?? [r.int(31, 89) * 100, r.int(11, 49) * 100], ([x, y]) => x % 1000 && y % 1000 && Math.floor(x / 1000) - Math.floor(y / 1000) >= 2 && (x % 1000 < y % 1000) === hasBorrow && x % 1000 !== y % 1000 && !(hasBorrow && Math.abs((x % 1000) - (y % 1000)) === 500)); // 500 apart, taking away the wrong way round looks right
    const [A, a1, B, b1] = [Math.floor(a / 1000), a % 1000, Math.floor(b / 1000), b % 1000];
    const total = a - b;
    const turned = (A - B) * 1000 + Math.abs(a1 - b1);
    const others = hasBorrow ? [...new Set([turned, total + 1000, turned - 1000])].filter((v) => v !== total) : [total - 1000, total + 1000, a + b];
    const says = hasBorrow ? {
        [show(total + 1000)]: `1${big}을 1000${to(small)} 바꾸어 썼으니 ${big}은 1 줄어요.`,
        [show(turned)]: `${a1}에서 ${b1}을 뺄 수 없어 거꾸로 뺐어요. 1${big}을 1000${to(small)} 바꾸어 빼요.`,
        [show(turned - 1000)]: `${small}끼리 거꾸로 뺐어요. 위의 수에 1000을 더한 다음 빼요.`,
    } : {
        [show(total - 1000)]: `${a1}에서 ${b1}을 뺄 수 있어요. ${big}에서 빌려 오지 않아도 돼요.`, [show(total + 1000)]: `${big}끼리 뺀 수를 다시 계산해 보세요.`, [show(a + b)]: '더했어요. 차를 구할 때는 큰 쪽에서 작은 쪽을 빼요.',
    };
    return {
        q: tell ? tell(show(a), show(b)) : `두 ${word}의 차는 얼마일까요?`, eq: `${show(a)} - ${show(b)} = □`, pic: unitTable([big, small], [[A, a1], [B, b1]], { op: '-' }), choices: r.shuffle([total, ...others].map(show)), a: show(total), why: says,
        steps: [
            step(`${a1}에서 ${b1}을 뺄 수 있나요?`, hasBorrow ? '없어요' : '있어요', '두 수 중 어느 쪽이 더 큰지 보세요.', hasBorrow ? `그래서 1${big}을 1000${to(small)} 바꾸어 ${a1 + 1000}${to(small)} 만들어요.` : `${small}끼리 그대로 빼요.`, { choices: ['있어요', '없어요'] }),
            step(`${small}끼리 빼면 몇 ${small}일까요?`, (hasBorrow ? 1000 : 0) + a1 - b1, '백이 몇 개 남는지 생각해요.', `${small}는 ${(hasBorrow ? 1000 : 0) + a1 - b1}이에요.`.replace(/^g는/, 'g은'), { eq: `${(hasBorrow ? 1000 : 0) + a1} - ${b1} = □`, unit: small }),
            step(hasBorrow ? `1${big}을 바꾸어 썼어요. ${big}끼리 빼면 몇 ${big}일까요?` : `${big}끼리 빼면 몇 ${big}일까요?`, Math.floor(total / 1000), hasBorrow ? { [A - B]: `바꾸어 쓴 1${big}을 빼지 않았어요.`, _: `${A}에서 1을 빼고, ${B}을 빼요.` } : `${A}에서 ${B}을 빼요.`, `그래서 ${show(total)}이에요.`, { eq: hasBorrow ? `${A} - 1 - ${B} = □` : `${A} - ${B} = □`, unit: big }),
        ],
        exp: hasBorrow ? `1${big}을 1000${to(small)} 바꾸어 ${a1 + 1000} - ${b1} = ${a1 + 1000 - b1}, 답은 ${show(total)}이에요.` : `같은 단위끼리 빼면 ${show(total)}이에요.`,
    };
};
const lesson2 = {
    warm: [convert(LITRE)],
    explore: {
        say: '700mL가 든 통에 물 500mL를 100mL씩 더 부어 보세요.', q: '물은 모두 몇 mL가 되었나요?',
        tap: { label: '물 100mL 더 붓기', n: 5, pic: (n) => jug(700 + n * 100) },
        a: 1200, unit: 'mL', why: { 1002: '1L에서 두 칸 더 갔어요. 한 칸은 100mL예요.', 200: '1L 눈금을 지났어요. 1L도 세어요.', 700: '처음 물의 양이에요. 더 부은 뒤의 눈금을 읽어요.', _: '1L는 1000mL예요. 거기서 100mL씩 몇 칸 더 갔나요?' }, exp: '1L 200mL, 곧 1200mL가 되었어요.',
    },
    show: [
        { say: 'L는 L끼리, mL는 mL끼리 더해요.', pic: unitTable(['L', 'mL'], [[1, 300], [2, 400], [3, 700]], { op: '+' }), eq: '1L 300mL + 2L 400mL = 3L 700mL' },
        { say: '700mL와 500mL를 더하면 1200mL예요. 1000mL가 넘었어요.', pic: unitTable(['L', 'mL'], [[1, 700], [2, 500], ['', 1200]], { op: '+' }), eq: '700 + 500 = 1200' },
        { say: '1000mL를 1L로 바꿔 L에 더해요. 4L 200mL가 돼요.', pic: unitTable(['L', 'mL'], [[1, 700], [2, 500], [4, 200]], { op: '+' }), eq: '1 + 2 + 1 = 4' },
        { say: '뺄셈이에요. 200mL에서 700mL를 뺄 수 없어요.', pic: unitTable(['L', 'mL'], [[4, 200], [1, 700]], { op: '-' }), eq: '4L 200mL - 1L 700mL = □' },
        { say: '1L를 1000mL로 바꾸면 3L 1200mL예요. 이제 뺄 수 있어요.', pic: unitTable(['L', 'mL'], [[3, 1200], [1, 700], [2, 500]], { op: '-' }), eq: '1200 - 700 = 500' },
    ],
    make: [plus(LITRE), minus(LITRE)],
    types: ['g3-cups-stones:4'],
    remember: '같은 단위끼리 계산해요. 1000mL가 넘으면 1L로, 모자라면 1L를 1000mL로 바꿔요.',
};

// --- 3. 무게
const stones = (n) => (x, y) => range(n).map((i) => circle(x + ((i % 5) - 2) * 11, y - 6 - Math.floor(i / 5) * 11, 5, 'dark'));
const box = (name) => (x, y) => [rect(x - 28, y - 25, 56, 25, 'c'), text(x, y - 12, name, { size: 14 })];
const oneScale = (left, right, tilt) => pic(260, 130, balance(10, 110, 240, left, right, tilt));
const lesson3 = {
    warm: [convert(LITRE)],
    explore: {
        say: '지우개와 바둑돌을 저울에 올렸어요. 저울이 평평해지도록 바둑돌을 올려 보세요.', q: '지우개는 바둑돌 몇 개의 무게와 같을까요?',
        slide: { min: 1, max: 9, start: 2, name: '바둑돌 올리기', pic: (v) => oneScale(box('지우개'), stones(v), Math.sign(6 - v)), label: (v) => `바둑돌 ${v}개` },
        a: 6, why: (value) => (Number(value) < 6 ? '지우개 쪽이 내려갔어요. 지우개가 더 무거우니 바둑돌을 더 올려요.' : '바둑돌 쪽이 내려갔어요. 바둑돌이 더 무거우니 조금 덜어 내요.'), exp: '바둑돌 6개를 올리면 평평해져요. 무게가 같다는 뜻이에요.',
    },
    show: [
        { say: '저울은 더 무거운 쪽으로 내려가요. 평평하면 무게가 같아요.', pic: oneScale(box('지우개'), box('풀'), -1), eq: '지우개 < 풀' },
        { say: '바둑돌 6개와 같은 지우개, 9개와 같은 풀. 바둑돌이 많은 풀이 더 무거워요.', pic: oneScale(box('풀'), stones(9), 0), eq: '풀 = 바둑돌 9개' },
        { say: '바둑돌 대신 동전으로 재면 개수가 달라져요. 그래서 모두가 쓰는 단위가 필요해요.', eq: '바둑돌 9개? 동전 12개?' },
        { say: '무게의 단위는 kg(킬로그램)과 g(그램)이에요.', pic: dial(1000), eq: '1kg = 1000g' },
        { say: '저울의 작은 눈금 한 칸은 100g이에요. 1kg에서 6칸 더 갔어요.', pic: dial(1600), eq: '1kg 600g = 1600g' },
        { say: '1kg 50g은 150g이 아니에요. 1000g과 50g을 더해 1050g이에요.', eq: '1kg 50g = 1050g' },
    ],
    make: [convert(KILO), readScale(KILO, dial, 4)],
    types: ['g3-cups-stones:3', 'g3-read-scale:2'],
    remember: '1kg은 1000g이에요. 눈금은 한 칸이 얼마인지 먼저 알아보고 읽어요.',
};

// --- 4. t와 어림
const tons = (r) => {
    const t = r.int(2, 9);
    const kind = r.int(0, 2);
    const each = r.pick([100, 200, 500]);
    const [q, a, unit] = [
        [`${t}t은 몇 kg일까요?`, t * 1000, 'kg'],
        [`${t * 1000}kg은 몇 t일까요?`, t, 't'],
        [`한 개의 무게가 ${each}kg인 짐이 있어요. 몇 개를 모으면 1t이 될까요?`, 1000 / each, '개'],
    ][kind];
    return {
        q, a, unit, ...(kind === 2 && each === 100 && { pic: tonPic() }),
        why: [
            { [t * 100]: '1t은 100kg이 아니라 1000kg이에요.', [t * 10]: '1t은 1000kg이에요. 0의 개수를 살펴보세요.', _: `1t은 1000kg이에요. 1000이 ${t}개이면 얼마일까요?` },
            { [t * 10]: '1000kg이 1t이에요. 100kg으로 나눈 것 같아요.', [t * 100]: '1000kg이 1t이에요. 0을 세 개 떼어 보세요.', _: `${t * 1000}은 1000이 몇 개인 수일까요?` },
            { [1000]: '1kg짜리가 1000개예요. 짐 하나는 더 무거워요.', [each]: '짐 하나의 무게예요. 몇 개인지 구해요.', _: `1t은 1000kg이에요. ${each}씩 더해 1000이 될 때까지 세어요.` },
        ][kind],
        steps: [
            step('1t은 몇 kg일까요?', 1000, '트럭이나 코끼리처럼 아주 무거운 것을 재는 단위예요. 0이 세 개예요.', '1t = 1000kg이에요.', { unit: 'kg' }),
            kind === 2 ? step(`${each}을 몇 번 더하면 1000이 될까요?`, a, `${each}, ${each * 2}처럼 뛰어 세어요.`, `${each} × ${a} = 1000이니 ${a}개예요.`, { eq: `${each} × □ = 1000`, unit: '번' })
                : kind === 0 ? step(`1000이 ${t}개이면 얼마일까요?`, t * 1000, '천의 자리 숫자를 생각해요.', `${t}t은 ${t * 1000}kg이에요.`, { eq: `1000 × ${t} = □` }) : step(`${t * 1000}은 1000이 몇 개인 수일까요?`, t, '천의 자리 숫자를 보세요.', `1000kg이 ${t}번이니 ${t}t이에요.`, { unit: '개' }),
        ],
        exp: ['1t은 1000kg이에요. ' + `${t}t은 ${t * 1000}kg이에요.`, `1000kg이 1t이니 ${t * 1000}kg은 ${t}t이에요.`, `${each} × ${1000 / each} = 1000이니 ${1000 / each}개가 1t이에요.`][kind],
    };
};
// [name, amount, unit]
const HEAVY = [['지우개 한 개', 20, 'g'], ['달걀 한 개', 60, 'g'], ['색연필 한 자루', 8, 'g'], ['탁구공 한 개', 3, 'g'], ['3학년 학생 한 명', 30, 'kg'], ['교실 의자 한 개', 4, 'kg'], ['쌀 한 포대', 20, 'kg'], ['큰 개 한 마리', 25, 'kg'], ['자동차 한 대', 2, 't'], ['하마 한 마리', 3, 't'], ['버스 한 대', 10, 't'], ['코끼리 한 마리', 5, 't']];
const chooseUnit = (r) => {
    const [name, amount, unit] = r.pick(HEAVY);
    const isLight = unit === 'g';
    const small = `1L 우유 한 갑이 1kg쯤이에요. ${withParticle(name, '은')} 그보다 무거울까요, 가벼울까요?`;
    const huge = `1t은 1000kg이에요. 학생 30명쯤을 합한 무게예요. ${withParticle(name, '은')} 그만큼 무거울까요?`;
    return {
        q: `${name}의 무게는 약 ${amount}□이에요. □에 알맞은 단위는 무엇일까요?`, choices: ['g', 'kg', 't'], a: unit,
        why: { g: `${amount}g은 1kg보다 훨씬 가벼워요. 손바닥에 쉽게 올릴 수 있을까요?`, kg: isLight ? small : huge, t: isLight ? small : `1t은 1000kg이에요. ${withParticle(name, '이')} 자동차만큼 무거울까요?` },
        steps: [
            step(`1L 우유 한 갑은 1kg쯤이에요. ${withParticle(name, '은')} 우유 한 갑보다 어떨까요?`, isLight ? '가벼워요' : '무거워요', '두 손에 하나씩 든다고 떠올려 보세요.', isLight ? '1kg보다 가벼우니 g을 써요.' : '1kg보다 무거우니 kg이나 t을 써요.', { choices: ['가벼워요', '무거워요'] }),
            step(isLight ? `그럼 약 ${amount}g과 약 ${amount}kg 중 알맞은 것은 무엇일까요?` : `${withParticle(name, '은')} 어른 혼자 들 수 없는, 자동차처럼 아주 무거운 것일까요?`, isLight ? `약 ${amount}g` : unit === 't' ? '네' : '아니요', isLight ? `${amount}kg이면 1L 우유 ${amount}갑의 무게예요.` : '자동차나 코끼리와 견주어 보세요.', isLight ? `${withParticle(name, '은')} 약 ${amount}g이에요.` : `그래서 약 ${amount}${unit}이에요.`, { choices: isLight ? [`약 ${amount}g`, `약 ${amount}kg`] : ['네', '아니요'] }),
        ],
        exp: `${name}의 무게는 약 ${amount}${unit}이에요.`,
    };
};
const lesson4 = {
    warm: [convert(KILO)],
    explore: {
        say: '한 상자가 100kg인 짐이에요. 1000kg이 될 때까지 쌓아 보세요.', q: '100kg짜리 상자가 몇 개 모였나요?',
        tap: { label: '100kg 상자 두 개씩 놓기', n: 5, pic: (n) => tonPic(n * 2) },
        a: 10, unit: '개', why: { 5: '누른 횟수예요. 한 번에 두 개씩 놓았어요.', 1000: '1000은 전체 무게예요. 상자의 수를 세어요.', 100: '상자 하나의 무게예요. 상자의 수를 세어요.', _: '상자를 하나씩 세어 보세요. 한 줄에 5개예요.' }, exp: '100kg이 10개이면 1000kg이에요.',
    },
    show: [
        { say: '1000kg을 1t이라 쓰고 1톤이라고 읽어요. 아주 무거운 것을 재는 단위예요.', pic: tonPic(), eq: '1t = 1000kg' },
        { say: '3t은 1000kg이 3개이니 3000kg이에요.', eq: '3t = 3000kg' },
        { say: '재지 않고 얼마쯤인지 생각하는 것을 어림이라고 해요. 어림한 무게에는 ‘약’을 붙여요.', eq: '약 1kg' },
        { say: '기준을 떠올리면 쉬워요. 1L 우유 한 갑은 약 1kg, 연필 한 자루는 약 6g이에요.', pic: oneScale((x, y) => [text(x, y - 16, '🥛', { size: 28 })], (x, y) => [text(x, y - 14, '✏️', { size: 22 })], 1), eq: '우유 약 1kg, 연필 약 6g' },
        { say: '가벼운 것은 g, 사람이나 가구는 kg, 자동차나 코끼리는 t으로 나타내요.', pic: pic(330, 70, [['🥚', 'g'], ['🪑', 'kg'], ['🐘', 't']].flatMap(([icon, unit], i) => [text(40 + i * 110, 34, icon, { size: 34 }), text(82 + i * 110, 36, unit, { size: 20, bold: true })])) },
    ],
    make: [tons, chooseUnit],
    types: ['g3-weight-sense:1'],
    remember: '1t은 1000kg이에요. 1L 우유 한 갑이 약 1kg인 것을 떠올리며 어림해요.',
};

// --- 5. 무게의 합과 차
const NAMES = ['민지', '준호', '서아', '하준', '지우'];
const PLUS_TALES = [
    (a, b) => `감자 ${a}과 고구마 ${b}을 한 바구니에 담았어요. 모두 얼마일까요?`,
    (a, b) => `무게가 ${a}인 책 상자와 ${b}인 옷 상자가 있어요. 두 상자의 무게는 모두 얼마일까요?`,
];
const petWeight = (r) => [r.int(301, 389) * 100, r.int(271, 349) * 100];
const lesson5 = {
    warm: [convert(KILO)],
    explore: {
        say: '바구니와 귤을 함께 재면 1kg 500g이에요. 귤을 모두 꺼내 보세요.', q: '귤만의 무게는 몇 g일까요?',
        tap: { label: '귤 모두 꺼내기', n: 1, pic: (n) => dial(n ? 300 : 1500) },
        a: 1200, unit: 'g', why: { 300: '300g은 빈 바구니의 무게예요. 바늘이 얼마나 줄었나요?', 1500: '바구니까지 함께 잰 무게예요.', 1800: '더했어요. 처음 무게에서 바구니의 무게를 빼요.', _: '처음 1500g에서 남은 무게를 빼 보세요.' }, exp: '1500 - 300 = 1200이니 귤은 1200g이에요.',
    },
    show: [
        { say: '무게도 들이처럼 같은 단위끼리 더해요. 800g과 600g을 더하면 1400g이에요.', pic: unitTable(['kg', 'g'], [[2, 800], [1, 600], ['', 1400]], { op: '+' }), eq: '800 + 600 = 1400' },
        { say: '1000g을 1kg으로 바꿔 올려요. 4kg 400g이에요.', pic: unitTable(['kg', 'g'], [[2, 800], [1, 600], [4, 400]], { op: '+' }), eq: '2kg 800g + 1kg 600g = 4kg 400g' },
        { say: '강아지를 안고 재면 34kg 200g, 혼자 재면 31kg 500g이에요. 차가 강아지의 무게예요.', pic: unitTable(['kg', 'g'], [[34, 200], [31, 500]], { op: '-' }), eq: '34kg 200g - 31kg 500g = □' },
        { say: '200g에서 500g을 못 빼요. 1kg을 1000g으로 바꾸면 33kg 1200g이에요.', pic: unitTable(['kg', 'g'], [[33, 1200], [31, 500], [2, 700]], { op: '-' }), eq: '1200 - 500 = 700' },
        { say: '강아지는 2kg 700g이에요. 더해서 34kg 200g이 되면 맞아요.', pic: unitTable(['kg', 'g'], [[31, 500], [2, 700], [34, 200]], { op: '+' }), eq: '31kg 500g + 2kg 700g = 34kg 200g' },
    ],
    make: [
        (r) => plus(KILO, r.pick(PLUS_TALES))(r),
        (r) => { const name = r.pick(NAMES); return minus(KILO, petWeight, (a, b) => `${withParticle(name, '이')} 강아지를 안고 재면 ${a}, 혼자 재면 ${b}이에요. 강아지의 무게는 얼마일까요?`)(r); },
    ],
    types: ['g3-weight-sum:3', 'g3-two-scales:2'],
    remember: 'kg은 kg끼리, g은 g끼리 계산해요. 1kg과 1000g을 서로 바꿀 수 있어요.',
};

// --- 6. 들이 어림
// [name, amount, unit]
const HOLDERS = [['숟가락', 10, 'mL'], ['요구르트병', 65, 'mL'], ['종이컵', 180, 'mL'], ['음료수 캔', 350, 'mL'], ['주전자', 2, 'L'], ['세숫대야', 5, 'L'], ['양동이', 10, 'L'], ['욕조', 200, 'L']];
const chooseVolume = (r) => {
    const [name, amount, unit] = r.pick(HOLDERS);
    const isSmall = unit === 'mL';
    return {
        q: `${name}의 들이는 약 ${amount}□예요. □에 알맞은 단위는 무엇일까요?`, choices: ['mL', 'L'], a: unit,
        why: isSmall ? { L: `${amount}L는 1L 우유 ${amount}갑만큼이에요. ${name}에 그만큼 들어갈까요?` } : { mL: `${amount}mL는 1L보다 훨씬 적은 양이에요. ${name}에는 물이 더 많이 들어가요.` },
        steps: [
            step(`${name}에는 1L보다 물이 많이 들어갈까요, 적게 들어갈까요?`, isSmall ? '적게 들어가요' : '많이 들어가요', '큰 우유갑 하나를 옆에 놓았다고 떠올려 보세요.', isSmall ? '1L보다 적으니 mL로 나타내면 편해요.' : '1L보다 많으니 L로 나타내면 편해요.', { choices: ['많이 들어가요', '적게 들어가요'] }),
            step(`약 ${amount}mL와 약 ${amount}L 중 알맞은 것은 무엇일까요?`, `약 ${amount}${unit}`, '1L는 1000mL예요. 큰 우유갑 하나의 들이와 견주어 보세요.', `${name}의 들이는 약 ${amount}${unit}예요.`, { choices: [`약 ${amount}mL`, `약 ${amount}L`] }),
        ],
        exp: `${name}의 들이는 약 ${amount}${unit}예요.`,
    };
};
// [name, fewest and most times to pour, amount of one pour, unit]
const POURED = [['주전자', 2, 3, 1, 'L'], ['양동이', 6, 10, 1, 'L'], ['어항', 10, 20, 1, 'L'], ['물병', 3, 6, 200, 'mL'], ['꽃병', 4, 8, 200, 'mL'], ['냄비', 6, 12, 200, 'mL']];
const pourVolume = (r) => {
    const [name, least, most, one, unit] = r.pick(POURED);
    const k = r.int(least, most);
    const total = one * k;
    return {
        q: `${name}에 ${one}${unit}들이 그릇으로 물을 ${k}번 부으니 거의 가득 찼어요. ${name}의 들이는 약 몇 ${unit}일까요?`, a: total, unit,
        why: {
            [one]: `한 번 부은 양이에요. ${k}번 부었어요.`, [one + k]: `더했어요. ${one}${unit}씩 ${k}번이면 곱셈이에요.`, ...(one > 1 && { [k]: `부은 횟수예요. 한 번에 ${one}${unit}씩 부었어요.` }),
            _: `${one}${unit}씩 ${k}번 부었어요. 모두 얼마인지 구해요.`,
        },
        steps: [
            step(`한 번에 몇 ${unit}씩 부었을까요?`, one, `그릇의 들이를 찾아보세요.`, `한 번에 ${one}${unit}씩 부었어요.`, { unit }),
            step(`${one}${unit}씩 ${k}번이면 모두 몇 ${unit}일까요?`, total, `${one}을 ${k}번 더한 수예요.`, `${one} × ${k} = ${total}이에요.`, { eq: `${one} × ${k} = □`, unit }),
        ],
        exp: `${one} × ${k} = ${total}이니 들이는 약 ${total}${unit}예요.`,
    };
};
const icons = (list) => pic(330, 70, list.flatMap(([icon, label], i) => { const w = 330 / list.length; return [text(w * i + w * 0.3, 34, icon, { size: 34 }), text(w * i + w * 0.68, 36, label, { size: 17, bold: true })]; }));
const lesson6 = {
    warm: [convert(LITRE)],
    explore: {
        say: '들이가 200mL인 컵으로 1L 통에 물을 부어 보세요.', q: '몇 번 부으면 1L가 가득 찰까요?',
        tap: { label: '200mL 컵으로 붓기', n: 5, pic: (n) => jug(n * 200, { max: 1000 }) },
        a: 5, unit: '번', why: { 2: '2번이면 400mL예요. 1L는 1000mL예요.', 10: '한 칸은 100mL예요. 컵으로는 한 번에 두 칸씩 차요.', _: '200, 400, 600처럼 1000이 될 때까지 뛰어 세어 보세요.' }, exp: '200mL씩 5번이면 1000mL, 곧 1L예요.',
    },
    show: [
        { say: '200mL씩 5번 부으니 1L가 되었어요. 1L는 1000mL예요.', pic: jug(1000, { max: 1000 }), eq: '200 × 5 = 1000' },
        { say: '기준을 떠올리면 쉬워요. 작은 우유갑은 약 200mL, 큰 우유갑은 약 1L예요.', pic: pic(300, 116, [rect(60, 58, 30, 40, 'soft'), text(75, 79, '우유', { size: 12 }), text(75, 108, '약 200mL', { size: 14 }), rect(190, 14, 48, 84, 'soft'), text(214, 57, '우유', { size: 15 }), text(214, 108, '약 1L', { size: 14 })]), eq: '약 200mL, 약 1L' },
        { say: '숟가락처럼 1L보다 적게 들어가면 mL, 욕조처럼 많이 들어가면 L가 편해요.', pic: icons([['🥄', '약 10mL'], ['🛁', '약 200L']]) },
        { say: '주전자에 1L씩 두 번쯤 들어갈 것 같으면 약 2L라고 어림해요.', pic: jug(2000), eq: '1L씩 2번쯤 → 약 2L' },
        { say: '어림한 다음에는 직접 재어 보세요. 여러 번 해 보면 어림이 점점 정확해져요.', eq: '어림하기 → 재어 보기' },
    ],
    make: [chooseVolume, pourVolume],
    types: ['g3-weight-sense:2'],
    remember: '작은 우유갑은 약 200mL, 큰 우유갑은 약 1L예요. 이것과 견주어 들이를 어림해요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6];
