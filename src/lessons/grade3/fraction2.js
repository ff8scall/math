import { gcd, pic, range, sharePic, text } from '../kit.js';
import { fractionLine, groupsPic, pies, step, wholeBar } from './pics2.js';

const mixed = (n, d) => (n % d ? `${n > d ? `${Math.floor(n / d)} ` : ''}${n % d}/${d}` : String(n / d));

// --- 1. 묶음을 분수로
const groupFraction = (r) => {
    const [n, each] = r.until(() => [r.int(3, 6), r.int(2, 5)], ([x, y]) => x * y <= 24 && x !== y);
    const k = r.int(1, n - 1);
    const [total, some] = [n * each, k * each];
    return {
        q: `구슬 ${total}개를 ${each}개씩 묶었어요. ${some}개는 ${total}개의 몇 분의 몇일까요?`, a: `${k}/${n}`, pic: groupsPic(total, each, { filled: some }),
        why: {
            [`${n - k}/${n}`]: '색칠하지 않은 묶음을 세었어요. 색칠한 묶음을 세어요.', [`${k}/${n - k}`]: '분모에는 색칠하지 않은 묶음까지 전체 묶음의 수를 써요.', [`${n}/${k}`]: '분모와 분자가 바뀌었어요. 전체 묶음의 수가 아래예요.',
            [`1/${n}`]: `한 묶음만 나타낸 분수예요. ${some}개는 몇 묶음일까요?`, [`${some}/${n}`]: `분모는 묶음의 수인데 분자는 구슬의 수예요. 둘 다 묶음으로 세어요.`, [`${k}/${total}`]: '분자는 묶음의 수인데 분모는 구슬의 수예요. 둘 다 묶음으로 세어요.', [`1/${each}`]: `${each}은 한 묶음 안의 구슬 수예요. 묶음의 수를 세어요.`,
            _: '아래에는 전체 묶음의 수, 위에는 색칠한 묶음의 수를 써요.',
        },
        steps: [
            step(`${total}개를 ${each}개씩 묶으면 전체는 몇 묶음일까요?`, n, { [each]: '한 묶음 안의 개수예요. 묶음의 수를 세어요.', _: '네모로 묶은 것을 모두 세어요.' }, `전체는 ${n}묶음이에요. 이 수가 분모예요.`, { unit: '묶음' }),
            step(`색칠한 ${some}개는 몇 묶음일까요?`, k, { [some]: '구슬이 아니라 묶음을 세어요.', _: '색칠한 묶음만 세어요.' }, `${some}개는 ${k}묶음이에요. 이 수가 분자예요.`, { unit: '묶음' }),
            step(`${n}묶음 중 ${k}묶음을 분수로 나타내면 무엇일까요?`, `${k}/${n}`, { [`${n}/${k}`]: '전체 묶음의 수가 아래로 가요.', _: '전체 묶음의 수는 아래에, 색칠한 묶음의 수는 위에 써요.' }, `${n}묶음 중 ${k}묶음이니 ${k}/${n}이에요.`),
        ],
        exp: `전체 ${n}묶음 중 ${k}묶음이니 ${k}/${n}이에요.`,
    };
};
const paintPart = (r) => {
    const [n, each] = r.until(() => [r.int(3, 6), r.int(2, 4)], ([x, y]) => x * y <= 18 && x !== y);
    const k = r.int(1, n - 1);
    const total = n * each;
    const show = groupsPic(total, each, { paint: true });
    return {
        q: `구슬 ${total}개의 ${k}/${n}만큼 색칠하세요.`, input: 'parts', a: range(k * each), pic: show,
        why: (response) => {
            const count = response.split(',').length;
            if (count === k) return `구슬 ${k}개만 칠했어요. 구슬이 아니라 묶음 ${k}개를 칠해요.`;
            if (count === total - k * each) return `반대로 칠했어요. ${n}묶음 중 ${k}묶음을 칠해요.`;
            return `${total}개가 ${n}묶음이에요. 그중 ${k}묶음을 빠짐없이 칠해요.`;
        },
        steps: [
            step(`${k}/${n}에서 아래의 ${n}은 무엇을 뜻할까요?`, '전체 묶음의 수', '그림에서 묶음을 세어 보세요. 몇 묶음인가요?', `전체를 ${n}묶음으로 나눈 것이에요.`, { choices: r.shuffle(['전체 묶음의 수', '한 묶음의 구슬 수', '칠할 구슬 수']), pic: groupsPic(total, each) }),
            step(`${k}묶음은 구슬 몇 개일까요?`, k * each, `한 묶음에 ${each}개씩이에요.`, `${each}개씩 ${k}묶음이니 ${k * each}개를 칠하면 돼요.`, { eq: `${each} × ${k} = □`, unit: '개', pic: groupsPic(total, each) }),
        ],
        exp: `${n}묶음 중 ${k}묶음, 구슬 ${k * each}개를 칠해요.`,
    };
};
const lesson1 = {
    warm: [{ q: '똑같이 4칸으로 나눈 것 중 3칸을 칠했어요. 몇 분의 몇일까요?', a: '3/4', pic: wholeBar(4, 3), why: { '4/3': '전체 칸의 수가 아래로 가요.', '3/1': '칠하지 않은 칸까지 모두 세어 아래에 써요.', '1/4': '칠한 칸이 몇 칸인지 다시 세어요.', _: '아래에는 전체 칸, 위에는 칠한 칸의 수를 써요.' }, exp: '4칸 중 3칸이니 3/4이에요.' }],
    explore: {
        say: '구슬 12개를 3개씩 묶어 보세요.', q: '모두 몇 묶음이 되었나요?',
        tap: { label: '3개씩 묶기', n: 4, pic: (n) => groupsPic(12, 3, { made: n }) },
        a: 4, unit: '묶음', why: { 3: '3은 한 묶음의 구슬 수예요. 네모의 수를 세어요.', 12: '12는 구슬의 수예요. 네모의 수를 세어요.', _: '네모로 묶은 것을 세어 보세요.' }, exp: '12개는 3개씩 4묶음이에요.',
    },
    show: [
        { say: '구슬 12개를 3개씩 묶었어요. 전체는 4묶음이에요.', pic: groupsPic(12, 3), eq: '전체 4묶음' },
        { say: '3개는 4묶음 중 1묶음이에요. 그래서 12개의 1/4이에요.', pic: groupsPic(12, 3, { filled: 3 }), eq: '3개 → 1/4' },
        { say: '9개는 4묶음 중 3묶음이에요. 그래서 12개의 3/4이에요.', pic: groupsPic(12, 3, { filled: 9 }), eq: '9개 → 3/4' },
        { say: '분모는 전체 묶음의 수, 분자는 부분 묶음의 수예요. 구슬의 수가 아니에요.', pic: groupsPic(12, 3, { filled: 9 }), eq: '부분 묶음 / 전체 묶음' },
        { say: '같은 12개를 2개씩 묶으면 6묶음이에요. 이번에는 2개가 1/6이에요.', pic: groupsPic(12, 2, { filled: 2 }), eq: '2개 → 1/6' },
    ],
    make: [groupFraction, paintPart],
    types: ['g3-group-fraction:1', 'g3-group-fraction:2'],
    remember: '묶음으로 세어요. 분모는 전체 묶음의 수, 분자는 부분 묶음의 수예요.',
};

// --- 2. 전체의 몇 분의 몇은 얼마
const THINGS = [['사탕', '개'], ['색종이', '장'], ['딸기', '개'], ['연필', '자루'], ['붙임딱지', '장']];
const partOf = (canBeMany) => (r) => {
    const [d, each] = r.until(() => [r.int(3, 8), r.int(2, 7)], ([x, y]) => x !== y && x * y <= 42);
    const n = canBeMany ? r.int(2, d - 1) : 1;
    const isLength = canBeMany && r.bool();
    const [name, unit] = isLength ? ['', 'cm'] : r.pick(THINGS);
    const total = d * each;
    const answer = n * each;
    return {
        q: isLength ? `${total}cm의 ${n}/${d}은 몇 cm일까요?` : `${name} ${total}${unit}의 ${n}/${d}은 몇 ${unit}일까요?`, a: answer, unit, pic: wholeBar(d, n, { whole: `${total}${unit}` }),
        why: {
            [d]: `${d}은 똑같이 나눈 묶음의 수예요. 한 묶음에 얼마가 들어 있을까요?`, ...(canBeMany && { [each]: `한 묶음만 구했어요. ${n}묶음을 구해요.` }), [total - answer]: '남은 쪽을 구했어요. 색칠한 쪽을 구해요.', [n]: `${n}은 묶음의 수예요. 한 묶음에 얼마가 들어 있는지 먼저 구해요.`, [total - d]: `빼지 않아요. ${total}을 ${d}묶음으로 똑같이 나눠요.`,
            _: `${total}을 ${d}으로 나누어 한 칸이 얼마인지 먼저 구해요.`,
        },
        steps: [
            step(`${total}을 똑같이 몇으로 나누어야 할까요?`, d, { [n]: '분자예요. 분모를 보세요.', _: `${n}/${d}의 아래에 있는 수를 보세요.` }, `분모가 ${d}이니 ${d}으로 똑같이 나눠요.`),
            step('그림에서 한 칸은 얼마일까요?', each, `${d}단에서 ${total}을 찾아보세요.`, `${total} ÷ ${d} = ${each}이에요.${n === 1 ? ` 이것이 ${total}의 1/${d}이에요.` : ''}`, { eq: `${total} ÷ ${d} = □`, unit }),
            ...(n > 1 ? [step(`${n}칸은 얼마일까요?`, answer, `${each}을 ${n}번 더해요.`, `${each} × ${n} = ${answer}이에요.`, { eq: `${each} × ${n} = □`, unit, pic: wholeBar(d, n, { whole: `${total}${unit}`, piece: each }) })] : []),
        ],
        exp: n === 1 ? `${total} ÷ ${d} = ${answer}이에요.` : `${total} ÷ ${d} = ${each}, ${each} × ${n} = ${answer}이에요.`,
    };
};
const [oneOf, manyOf] = [false, true].map(partOf);
const lesson2 = {
    warm: [groupFraction],
    explore: {
        say: '쿠키 12개의 1/3이 몇 개인지 알아봐요. 접시 3개에 똑같이 놓아 보세요.', q: '접시 하나에는 쿠키가 몇 개 있나요?',
        tap: { label: '접시마다 쿠키 1개씩 놓기', n: 4, pic: (n) => sharePic({ total: 12, k: 3, given: n, icon: '🍪' }) },
        a: 4, unit: '개', why: { 3: '3은 접시의 수예요. 접시 하나에 놓인 쿠키를 세어요.', 12: '12개는 전체예요. 접시 하나만 세어요.', _: '접시 하나에 놓인 쿠키를 세어 보세요.' }, exp: '세 접시 중 한 접시니까 12개의 1/3은 4개예요.',
    },
    show: [
        { say: '12를 3칸으로 똑같이 나누면 한 칸은 4예요.', pic: wholeBar(3, 0, { whole: '12', piece: 4 }), eq: '12 ÷ 3 = 4' },
        { say: '1/3은 3칸 중 1칸이에요. 12의 1/3은 4예요.', pic: wholeBar(3, 1, { whole: '12', piece: 4 }), eq: '12의 1/3 → 4' },
        { say: '2/3는 3칸 중 2칸이에요. 4가 두 번이니 8이에요.', pic: wholeBar(3, 2, { whole: '12', piece: 4 }), eq: '4 × 2 = 8' },
        { say: '길이도 같아요. 20cm를 5칸으로 나누면 한 칸은 4cm, 3칸은 12cm예요.', pic: wholeBar(5, 3, { whole: '20cm', piece: '4cm' }), eq: '20cm의 3/5 → 12cm' },
        { say: '시간도 나눌 수 있어요. 1시간은 60분이니 1시간의 1/4은 15분이에요.', pic: wholeBar(4, 1, { whole: '1시간 = 60분', piece: '15분' }), eq: '60 ÷ 4 = 15' },
    ],
    make: [oneOf, manyOf],
    types: ['g3-fraction-of:2', 'g3-fraction-of:3'],
    remember: '분모만큼 똑같이 나누어 한 묶음을 구하고, 분자만큼 곱해요.',
};

// --- 3. 진분수, 가분수, 대분수
const KINDS = ['진분수', '가분수', '대분수'];
const MEAN = { 진분수: '분자가 분모보다 작은 분수', 가분수: '분자가 분모와 같거나 분모보다 큰 분수', 대분수: '자연수와 진분수로 이루어진 분수' };
const nameKind = (r) => {
    const d = r.int(3, 9);
    const kind = r.int(0, 2);
    const w = r.int(1, 4);
    const n = kind === 1 ? r.pick([d, r.int(d + 1, 2 * d + 1), r.int(d + 1, 2 * d + 1)]) : r.int(1, d - 1);
    const shown = kind === 2 ? `${w} ${n}/${d}` : `${n}/${d}`;
    const size = n < d ? '작아요' : n === d ? '같아요' : '커요';
    const right = KINDS[kind];
    const reason = [`분자 ${n}이 분모 ${d}보다 작아요.`, n === d ? `분자와 분모가 ${d}으로 같아요.` : `분자 ${n}이 분모 ${d}보다 커요.`, `자연수 ${w}과 진분수 ${n}/${d}이 함께 있어요.`][kind];
    return {
        q: `${shown}은 어떤 분수일까요?`, choices: KINDS, a: right,
        why: Object.fromEntries(KINDS.filter((one) => one !== right).map((one) => [one, kind === 2 ? '분수 앞에 자연수가 있어요. 자연수와 진분수가 함께 있으면 무엇일까요?' : one === '대분수' ? '앞에 자연수가 없어요. 분자와 분모의 크기를 견주어 보세요.' : `분자 ${n}과 분모 ${d} 중 어느 쪽이 큰지, 같은지 다시 보세요.`])),
        steps: [
            step('분수 앞에 자연수가 있나요?', kind === 2 ? '있어요' : '없어요', '맨 앞에 크게 쓴 수가 있는지 보세요.', kind === 2 ? `앞에 ${w}이 있어요.` : '자연수 없이 분수만 있어요.', { choices: ['있어요', '없어요'], eq: shown }),
            step('분자는 분모와 견주어 어떤가요?', size, `분자는 위의 ${n}, 분모는 아래의 ${d}이에요.`, `${reason} 그래서 ${right}예요.`, { choices: ['작아요', '같아요', '커요'], eq: shown }),
        ],
        exp: `${reason} 그래서 ${right}예요.`,
    };
};
const readPies = (r) => {
    const [w, d] = [r.int(1, 2), r.int(3, 6)];
    const n = w * d + r.until(() => r.int(1, d - 1), (v) => gcd(v, d) === 1);
    const isMixed = r.bool();
    const answer = isMixed ? mixed(n, d) : `${n}/${d}`;
    const all = (w + 1) * d;
    return {
        q: `원 하나가 1이에요. 색칠한 부분을 ${isMixed ? '대분수' : '가분수'}로 나타내세요.`, a: answer, pad: 'fraction', exact: true, pic: pies(n, d),
        why: {
            [isMixed ? `${n}/${d}` : mixed(n, d)]: isMixed ? '크기는 맞아요. 앞에 자연수를 쓰는 대분수로 나타내요.' : '크기는 맞아요. 자연수 없이 분수 하나로 나타내요.', [`${n}/${all}`]: `원 하나가 1이에요. 분모는 원 하나를 나눈 조각 수 ${d}이에요.`,
            [`${n % d}/${d}`]: '꽉 찬 원을 빠뜨렸어요.', [`${w} ${d - (n % d)}/${d}`]: '마지막 원에서 색칠한 조각을 세어요.', _: isMixed ? '꽉 찬 원의 수를 자연수로 쓰고, 남은 조각을 분수로 써요.' : '색칠한 조각을 모두 세어 분자에 써요.',
        },
        steps: [
            step('원 하나를 몇 조각으로 똑같이 나누었나요?', d, '원 하나만 보고 조각을 세어요.', `${d}조각이니 한 조각은 1/${d}이에요.`, { unit: '조각' }),
            isMixed ? step('꽉 찬 원은 몇 개일까요?', w, '빈 곳이 없는 원만 세어요.', `꽉 찬 원이 ${w}개이니 자연수는 ${w}이에요.`, { unit: '개' }) : step('색칠한 조각은 모두 몇 개일까요?', n, '꽉 찬 원의 조각까지 모두 세어요.', `1/${d}이 ${n}개이니 ${n}/${d}이에요.`, { unit: '개' }),
            ...(isMixed ? [step('마지막 원에서 색칠한 조각은 몇 개일까요?', n % d, '마지막 원의 색칠한 조각만 세어요.', `${w}과 ${n % d}/${d}이니 ${answer}이에요.`, { unit: '개' })] : []),
        ],
        exp: isMixed ? `꽉 찬 원 ${w}개와 ${n % d}/${d}이라서 ${answer}이에요.` : `1/${d}이 ${n}개라서 ${n}/${d}이에요.`,
    };
};
const lesson3 = {
    warm: [{ q: '1/4이 3개이면 얼마일까요?', a: '3/4', pic: pies(3, 4), why: { '1/12': '분모끼리 곱하지 않아요. 1/4 조각이 몇 개인지 세어요.', '3/12': '분모는 그대로 4예요. 원 하나를 4조각으로 나누었어요.', '4/3': '분모와 분자가 바뀌었어요.', _: '4조각으로 나눈 것 중 3조각이에요.' }, exp: '1/4이 3개이면 3/4이에요.' }],
    explore: {
        say: '1/4 조각을 하나씩 더해 보세요. 원 하나를 넘어도 계속 더해요.', q: '1/4이 5개이면 얼마일까요?',
        tap: { label: '1/4 조각 하나 더하기', n: 5, pic: (n) => pies(n, 4, { count: 2 }) },
        a: '5/4', why: { '5/8': '원 하나가 1이에요. 분모는 원 하나를 나눈 4조각이에요.', '4/5': '분모와 분자가 바뀌었어요.', '1/4': '한 조각의 크기예요. 조각이 5개예요.', _: '3개이면 3/4, 4개이면 4/4예요. 5개이면 무엇일까요?' }, exp: '1/4이 5개이면 5/4예요. 1보다 큰 분수도 있어요.',
    },
    show: [
        { say: '1/4, 2/4, 3/4은 분자가 분모보다 작아요. 진분수라고 해요. 1보다 작아요.', pic: fractionLine(4, 2, [[1], [2], [3]]), eq: '진분수: 1/4, 2/4, 3/4' },
        { say: '4/4, 5/4, 6/4은 분자가 분모와 같거나 더 커요. 가분수라고 해요.', pic: fractionLine(4, 2, [[4], [5], [6]]), eq: '가분수: 4/4, 5/4, 6/4' },
        { say: '4/4는 원 하나가 꽉 찬 것이라 1과 같아요. 1, 2, 3 같은 수는 자연수예요.', pic: pies(4, 4), eq: '4/4 = 1' },
        { say: '5/4는 1과 1/4이에요. 자연수와 진분수로 쓴 것을 대분수라고 해요.', pic: pies(5, 4, { labels: ['1', '1/4'] }), eq: '대분수: 1 1/4' },
        { say: '일과 사분의 일이라고 읽어요. 대분수의 분수 부분은 언제나 진분수예요.', pic: pies(5, 4), eq: '1 1/4 → 일과 사분의 일' },
    ],
    make: [nameKind, readPies],
    types: ['g3-fraction-kinds:1', 'g3-fraction-kinds:2'],
    remember: '분자가 분모보다 작으면 진분수, 같거나 크면 가분수, 자연수가 있으면 대분수예요.',
};

// --- 4. 바꾸기
const pickMixed = (r) => r.until(() => { const d = r.int(2, 8); return [r.int(1, 3), r.int(1, d - 1), d]; }, ([, n, d]) => gcd(n, d) === 1);
const toImproper = (r) => {
    const [w, n, d] = pickMixed(r);
    const top = w * d + n;
    const shown = `${w} ${n}/${d}`;
    return {
        q: `${shown}을 가분수로 나타내세요.`, a: `${top}/${d}`, pad: 'fraction', exact: true, pic: pies(top, d, { isWhole: true }),
        why: {
            [shown]: '처음 모양 그대로예요. 자연수 없이 분수 하나로 바꿔요.', [`${w + n}/${d}`]: `${w}에 ${n}을 그냥 더했어요. 1은 1/${d}이 ${d}개예요.`, [`${w * d}/${d}`]: `자연수 ${w}만 바꾸었어요. 남은 ${n}/${d}도 모아요.`, [`${w * n}/${d}`]: `자연수와 분자를 곱했어요. ${w} 안에 1/${d}이 몇 개인지 구해요.`, [`${d + n}/${d}`]: `1만 바꾸었어요. 자연수는 ${w}이에요.`, [`${w}${n}/${d}`]: '두 수를 나란히 쓰지 않아요. 조각의 수를 구해요.',
            _: `분모는 그대로 ${d}이에요. 1/${d} 조각이 모두 몇 개인지 구해요.`,
        },
        steps: [
            step(`${w}에는 1/${d}이 몇 개 있을까요?`, w * d, { [d]: `1에 들어 있는 수예요. 자연수는 ${w}이에요.`, _: `1마다 1/${d}이 ${d}개씩 들어 있어요.` }, `${d} × ${w} = ${w * d}이니 ${w}은 ${w * d}/${d}이에요.`, { eq: `${d} × ${w} = □`, unit: '개', pic: pies(top, d) }),
            step(`남은 ${n}개까지 모으면 1/${d}은 모두 몇 개일까요?`, top, `${w * d}개에 ${n}개를 더해요.`, `${w * d} + ${n} = ${top}이니 ${top}/${d}이에요.`, { eq: `${w * d} + ${n} = □`, unit: '개', pic: pies(top, d) }),
        ],
        exp: `${w}은 ${w * d}/${d}이고 ${n}/${d}을 모으면 ${top}/${d}이에요.`,
    };
};
const toMixed = (r) => {
    const [w, n, d] = pickMixed(r);
    const top = w * d + n;
    return {
        q: `${top}/${d}을 대분수로 나타내세요.`, a: `${w} ${n}/${d}`, pad: 'fraction', exact: true, pic: pies(top, d),
        why: {
            [`${top}/${d}`]: '처음 모양 그대로예요. 1이 몇 번 들어가는지 찾아 자연수로 써요.', [`${n} ${w}/${d}`]: '자연수와 분자가 바뀌었어요. 1이 들어간 횟수가 자연수예요.', [`${w} ${n}/${top}`]: `분모는 바뀌지 않아요. 한 조각은 그대로 1/${d}이에요.`, [`${n}/${d}`]: '자연수 부분을 빠뜨렸어요.', [`${w}`]: '남은 조각을 분수로 함께 써요.', ...(w > 1 && { [`${w - 1} ${n + d}/${d}`]: '분수 부분이 아직 1보다 커요. 1을 더 묶을 수 있어요.' }),
            _: `${top}을 ${d}씩 묶으면 몇 번 묶이고 몇이 남을까요?`,
        },
        steps: [
            step(`${top}조각을 ${d}조각씩 묶으면 1이 몇 개 될까요?`, w, `${top} 안에 ${d}이 몇 번 들어가는지 보세요.`, `${d} × ${w} = ${w * d}이니 1이 ${w}개예요. 자연수는 ${w}이에요.`, { unit: '개', eq: `${top} ÷ ${d} = □ … △`, pic: pies(top, d) }),
            step('1을 만들고 남은 조각은 몇 개일까요?', n, `${top}에서 ${w * d}을 빼요.`, `남은 것은 ${n}/${d}이에요. 그래서 ${w} ${n}/${d}이에요.`, { eq: `${top} - ${w * d} = □`, unit: '개', pic: pies(top, d) }),
        ],
        exp: `${top}/${d}에는 1이 ${w}번 들어가고 ${n}/${d}이 남아요.`,
    };
};
const lesson4 = {
    warm: [nameKind],
    explore: {
        say: '1 3/4에서 꽉 찬 원 하나를 1/4 조각으로 잘라 보세요.', q: '1/4 조각은 모두 몇 개일까요?',
        tap: { label: '꽉 찬 원 자르기', n: 1, pic: (n) => pies(7, 4, { isWhole: n === 0 }) },
        a: 7, unit: '개', why: { 3: '오른쪽 원만 세었어요. 자른 원의 조각까지 세어요.', 4: '왼쪽 원만 세었어요. 오른쪽 조각까지 세어요.', 8: '색칠하지 않은 조각은 빼고 세어요.', _: '색칠한 조각을 모두 세어 보세요.' }, exp: '4개와 3개를 모아 7개예요. 그래서 1 3/4은 7/4이에요.',
    },
    show: [
        { say: '2 1/3을 가분수로 바꿔 볼까요? 1에는 1/3이 3개 있어요.', pic: pies(7, 3, { isWhole: true }), eq: '2 1/3 = □' },
        { say: '2에는 1/3이 3 × 2 = 6개 있어요. 남은 1개를 더하면 7개예요.', pic: pies(7, 3), eq: '3 × 2 + 1 = 7' },
        { say: '1/3이 7개이니 7/3이에요. 분모는 바뀌지 않아요.', pic: pies(7, 3), eq: '2 1/3 = 7/3' },
        { say: '거꾸로 7/3은 3조각씩 묶어요. 7 ÷ 3의 몫은 2, 나머지는 1이에요.', pic: pies(7, 3), eq: '몫 2 → 자연수, 나머지 1 → 분자' },
        { say: '1이 2개이고 1/3이 남아요. 그래서 2 1/3이에요.', pic: pies(7, 3, { isWhole: true, labels: ['1', '1', '1/3'] }), eq: '7/3 = 2 1/3' },
    ],
    make: [toImproper, toMixed],
    types: ['g3-convert-fraction:2', 'g3-convert-fraction:3'],
    remember: '1은 분모만큼의 조각이에요. 조각을 모으면 가분수, 1씩 묶으면 대분수예요.',
};

// --- 5. 크기 비교
const SAME = '크기가 같아요';
const sameForm = (r) => {
    const d = r.int(3, 9);
    const isMixed = r.bool();
    const [a, b] = r.until(() => [r.int(d + 1, 4 * d - 1), r.int(d + 1, 4 * d - 1)], ([x, y]) => x !== y && x % d && y % d && (!isMixed || (x % d > y % d) !== (x > y) || Math.floor(x / d) === Math.floor(y / d)));
    const name = (v) => (isMixed ? mixed(v, d) : `${v}/${d}`);
    const [big, small] = a > b ? [a, b] : [b, a];
    const [W, w] = [Math.floor(big / d), Math.floor(small / d)];
    const isSameWhole = W === w;
    return {
        q: '더 큰 분수는 어느 것일까요?', choices: [name(a), name(b), SAME], a: name(big), pic: fractionLine(d, 4),
        why: {
            [name(small)]: !isMixed ? '분모가 같으니 조각의 크기가 같아요. 조각의 수인 분자를 견주어요.' : isSameWhole ? '자연수가 같아요. 분수 부분의 분자를 견주어 보세요.' : '분수 부분만 보았나요? 자연수부터 견주어 보세요.',
            [SAME]: isMixed ? '자연수와 분자를 하나씩 다시 견주어 보세요.' : '분모만 같아요. 분자도 견주어 보세요.',
        },
        steps: isMixed ? [
            step('두 분수의 자연수 부분은 어떤가요?', isSameWhole ? '같아요' : '달라요', '맨 앞에 크게 쓴 수를 보세요.', isSameWhole ? `둘 다 ${W}이에요. 분수 부분을 견주어요.` : `${W}과 ${w}으로 달라요. 자연수가 큰 쪽이 커요.`, { choices: ['같아요', '달라요'], eq: `${name(a)}   ${name(b)}` }),
            step(isSameWhole ? '분수 부분의 분자 중 더 큰 수는 무엇일까요?' : '자연수 부분 중 더 큰 수는 무엇일까요?', isSameWhole ? big % d : W, '두 수를 견주어 보세요.', `그래서 ${name(big)}이 더 커요.`, { eq: `${name(a)}   ${name(b)}` }),
        ] : [
            step('두 분수의 분모는 어떤가요?', '같아요', '아래에 있는 수를 보세요.', `둘 다 ${d}이에요. 한 조각의 크기가 같아요.`, { choices: ['같아요', '달라요'], eq: `${name(a)}   ${name(b)}` }),
            step('분자 중 더 큰 수는 무엇일까요?', big, '위에 있는 두 수를 견주어 보세요.', `1/${d} 조각이 더 많은 ${name(big)}이 더 커요.`, { eq: `${name(a)}   ${name(b)}` }),
        ],
        exp: !isMixed ? `분모가 같으니 분자가 큰 ${name(big)}이 더 커요.` : isSameWhole ? `자연수가 같으니 분자가 큰 ${name(big)}이 더 커요.` : `자연수가 더 큰 ${name(big)}이 더 커요.`,
    };
};
const otherForm = (r) => {
    const d = r.int(3, 8);
    const isEqual = r.int(0, 4) === 0;
    const [a, b] = r.until(() => { const x = r.int(d + 1, 3 * d - 1); return [x, isEqual ? x : x + r.pick([-2, -1, 1, 2])]; }, ([x, y]) => x % d && y % d && y > d && y < 3 * d); // the number line ends at 3
    const [top, mix] = [`${a}/${d}`, mixed(b, d)];
    const [W, n] = [Math.floor(b / d), b % d];
    const right = a === b ? SAME : a > b ? top : mix;
    return {
        q: '더 큰 분수는 어느 것일까요?', choices: [top, mix, SAME], a: right, pic: fractionLine(d, 3),
        why: { [top]: `분자 ${a}만 보고 골랐나요? ${mix}도 가분수로 바꾸어 견주어요.`, [mix]: `앞에 자연수가 있다고 늘 더 큰 것은 아니에요. ${mix}을 가분수로 바꾸어 보세요.`, [SAME]: '아주 조금 달라요. 둘 다 가분수로 바꾸어 분자를 견주어 보세요.' },
        steps: [
            step(`${mix}을 가분수로 바꾸면 분자는 얼마일까요?`, b, { [W * d]: `자연수만 바꾸었어요. 남은 ${n}도 더해요.`, [W + n]: `자연수 ${W}은 1/${d}이 몇 개인지 구해야 해요.`, _: `${d} × ${W}에 ${n}을 더해요.` }, `${d} × ${W} + ${n} = ${b}이니 ${b}/${d}이에요.`, { eq: `${mix} = □/${d}` }),
            step(`${a}/${d}과 ${b}/${d} 중 어느 것이 더 클까요?`, right === SAME ? SAME : `${Math.max(a, b)}/${d}`, '분모가 같으니 분자를 견주어요.', right === SAME ? `분자가 ${a}으로 같으니 크기가 같아요.` : `분자가 더 큰 쪽이니 ${right}이 더 커요.`, { choices: [...new Set([`${a}/${d}`, `${b}/${d}`]), SAME] }),
        ],
        exp: `${mix}은 ${b}/${d}이에요. ${right === SAME ? '그래서 두 분수는 크기가 같아요.' : `${a}/${d}과 견주면 ${right}이 더 커요.`}`,
    };
};
const twoRows = (rows) => pic(240, 186, rows.flatMap(([n, d, isWhole], i) => { const one = pies(n, d, { isWhole }); return [text(218, 50 + i * 88, `${'가나'[i]}`, { size: 16, bold: true }), one.items.map((item) => shift(item, i * 88))]; }));
const shift = (item, dy) => {
    if (item.t === 'path') return { ...item, d: item.d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (all, x, y, at) => (/A$/.test(item.d.slice(0, at)) ? all : `${x},${Number(y) + dy}`)) };
    return Object.fromEntries(Object.entries(item).map(([key, value]) => [key, ['y', 'y1', 'y2'].includes(key) ? value + dy : value]));
};
const lesson5 = {
    warm: [toImproper],
    explore: {
        say: '가는 7/5, 나는 1 3/5이에요. 색칠한 부분을 견주어 보세요.', q: '색칠한 부분이 더 넓은 것은 어느 것일까요?', pic: twoRows([[7, 5], [8, 5]]),
        choices: ['가', '나', '크기가 같아요'], a: '나', why: { 가: '둘 다 원 하나가 꽉 찼어요. 오른쪽 원의 색칠한 조각을 세어 보세요.', '크기가 같아요': '오른쪽 원의 색칠한 조각 수가 달라요. 세어 보세요.' }, exp: '가는 7조각, 나는 8조각이라 나가 더 커요.',
    },
    show: [
        { say: '분모가 같은 가분수는 분자가 클수록 커요. 조각이 더 많으니까요.', pic: fractionLine(5, 2, [[7], [9]]), eq: '7/5 < 9/5' },
        { say: '대분수는 자연수부터 봐요. 2가 1보다 크니 2 1/5이 더 커요.', pic: fractionLine(5, 3, [[9, '1 4/5'], [11, '2 1/5']]), eq: '1 4/5 < 2 1/5' },
        { say: '자연수가 같으면 분수 부분을 견주어요.', pic: fractionLine(5, 3, [[11, '2 1/5'], [13, '2 3/5']]), eq: '2 1/5 < 2 3/5' },
        { say: '7/5과 1 3/5처럼 모양이 다르면 한 가지로 바꿔요. 1 3/5은 8/5이에요.', pic: twoRows([[7, 5], [8, 5]]), eq: '1 3/5 = 8/5' },
        { say: '이제 분자를 견주면 돼요. 8/5이 더 크니 1 3/5이 더 커요.', pic: fractionLine(5, 2, [[7], [8]]), eq: '7/5 < 1 3/5' },
    ],
    make: [sameForm, otherForm],
    types: ['g3-order-fractions:2', 'g3-condition-fraction:3'],
    remember: '가분수는 분자를, 대분수는 자연수부터 견주어요. 모양이 다르면 한 가지로 바꿔요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5];
