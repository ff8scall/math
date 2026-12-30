import { bundlePic, pic, text, withParticle } from '../kit.js';
import { boatsPic, coinShare, divBlocks, divideSteps, longDivision, step } from './pics2.js';

const digits = (n) => [Math.floor(n / 10), n % 10];

// --- 1. 몇십 ÷ 몇
const evenTens = (r) => {
    const [q, d] = r.until(() => [r.int(2, 4), r.int(2, 4)], ([x, y]) => x * y < 10);
    const t = q * d;
    return {
        q: `십 모형 ${t}개를 접시 ${d}개에 똑같이 나누어 보세요.`, eq: `${t}0 ÷ ${d} = □`, a: q * 10, pic: divBlocks({ left: [t, 0], k: d }),
        why: {
            [q]: `한 접시에 십 모형이 ${q}개예요. 십 모형 하나는 10이에요.`, [t * 10 - d]: `뺐어요. ${d}곳에 똑같이 나누어 주세요.`, [t * 10 * d]: '곱했어요. 나누면 처음 수보다 작아져요.', [d * 10]: `${d}은 접시 수예요. 한 접시에 놓인 십 모형을 세어요.`,
            _: `십 모형을 접시에 하나씩 돌아가며 놓아 보세요.`,
        },
        steps: [
            step(`십 모형 ${t}개를 ${d}접시에 나누면 한 접시에 몇 개씩일까요?`, q, `${d} × □ = ${t}을 떠올려 보세요.`, `${t} ÷ ${d} = ${q}이에요.`, { eq: `${t} ÷ ${d} = □`, unit: '개', pic: divBlocks({ left: [t, 0], k: d }) }),
            step(`십 모형 ${q}개는 얼마일까요?`, q * 10, { [q]: '십 모형 하나는 10이에요.', _: `10이 ${q}개인 수예요.` }, `10이 ${q}개이니 ${q}0이에요.`, { pic: divBlocks({ k: d, each: [q, 0] }) }),
        ],
        exp: `${t} ÷ ${d} = ${q}이니 ${t}0 ÷ ${d} = ${q}0이에요.`,
    };
};
// The same four questions for every sum where a ten has to be changed into ones
const tradeSteps = (n, d) => {
    const [t, o] = digits(n);
    const [tq, left] = [Math.floor(t / d), t % d];
    const loose = left * 10 + o;
    return [
        step(`십 모형 ${t}개를 접시 ${d}개에 똑같이 놓으면, 놓지 못하고 남는 십 모형은 몇 개일까요?`, left, { [tq]: '한 접시에 놓은 수예요. 남은 십 모형을 세어요.', _: `한 접시에 ${tq}개씩 놓고 남은 것을 세어요.` }, `${tq}개씩 놓으면 ${left}개가 남아요.`, { unit: '개', pic: divBlocks({ left: [t, o], k: d }) }),
        step(o ? `남은 십 모형을 낱개로 바꾸어 낱개 ${o}개와 모으면 낱개는 몇 개일까요?` : '남은 십 모형을 낱개로 바꾸면 낱개는 몇 개일까요?', loose, { [left]: '십 모형 하나는 낱개 10개예요.', [left + o]: '십 모형을 낱개 10개로 바꾸고 모아요.', _: '십 모형 하나를 낱개 10개로 바꾸어 세어요.' }, o ? `${left * 10}개와 ${o}개를 모으면 ${loose}개예요.` : `10개씩 ${left}개이니 ${loose}개예요.`, { unit: '개', pic: divBlocks({ left: [left, o], k: d, each: [tq, 0] }) }),
        step(`낱개 ${loose}개를 접시 ${d}개에 나누면 한 접시에 몇 개씩일까요?`, loose / d, `${d}단에서 ${loose}을 찾아보세요.`, `${loose} ÷ ${d} = ${loose / d}이에요.`, { eq: `${loose} ÷ ${d} = □`, unit: '개', pic: divBlocks({ left: [0, loose], k: d, each: [tq, 0] }) }),
        step('이제 한 접시에 있는 수는 얼마일까요?', n / d, `10이 ${tq}개, 1이 ${loose / d}개인 수예요.`, `${tq * 10}과 ${loose / d}을 모아 ${n / d}이에요.`, { pic: divBlocks({ k: d, each: [tq, loose / d] }) }),
    ];
};
const tradeWhy = (n, d) => {
    const [t, o] = digits(n);
    const [tq, left, q] = [Math.floor(t / d), t % d, n / d];
    return {
        [tq * 10]: `십 모형만 나누었어요. 남은 십 모형 ${left}개도 낱개로 바꾸어 나눠요.`, [tq + (q % 10)]: '10이 몇 개, 1이 몇 개인지 자리를 맞추어 써요.', ...(o >= d && { [tq * 10 + Math.floor(o / d)]: `남은 십 모형 ${left}개를 빠뜨렸어요. 낱개로 바꾸어 함께 나눠요.` }),
        [n - d]: '뺐어요. 똑같이 나누는 나눗셈이에요.', _: `십 모형을 먼저 나누고, 남은 십 모형은 낱개로 바꾸어 나눠요.`,
    };
};
const tradeTens = (r) => {
    const [n, d] = r.pick([[30, 2], [50, 2], [70, 2], [90, 2], [60, 4], [60, 5], [70, 5], [80, 5], [90, 5], [90, 6]]);
    return { q: '십 모형을 낱개로 바꾸어 가며 나누어 보세요.', eq: `${n} ÷ ${d} = □`, a: n / d, pic: divBlocks({ left: digits(n), k: d }), why: tradeWhy(n, d), steps: tradeSteps(n, d), exp: `${Math.floor(digits(n)[0] / d) * 10}씩 놓고 남은 ${(digits(n)[0] % d) * 10}을 나누면 ${n % (d * 10) / d}씩이에요. 몫은 ${n / d}이에요.` };
};
const lesson1 = {
    warm: [{ q: '구슬 6개를 3명이 똑같이 나누면 한 명이 몇 개씩 가질까요?', eq: '6 ÷ 3 = □', a: 2, unit: '개', why: { 3: '3은 사람 수예요. 한 명이 갖는 개수를 구해요.', 18: '곱했어요. 나누면 6보다 작아져요.', _: '3 × □ = 6을 떠올려 보세요.' }, exp: '3 × 2 = 6이니 6 ÷ 3 = 2예요.' }],
    explore: {
        say: '십 모형 6개는 60이에요. 접시 3개에 똑같이 놓아 보세요.', q: '한 접시에 놓인 수는 얼마일까요?',
        tap: { label: '접시마다 십 모형 1개씩 놓기', n: 2, pic: (n) => divBlocks({ left: [6 - 3 * n, 0], k: 3, each: [n, 0] }) },
        a: 20, why: { 2: '십 모형이 2개예요. 십 모형 하나는 10이에요.', 60: '60은 전체예요. 접시 하나만 보세요.', _: '접시 하나에 10이 몇 개 있는지 세어 보세요.' }, exp: '한 접시에 10이 2개씩이라 20이에요.',
    },
    show: [
        { say: '60은 십 모형 6개예요. 접시 3개에 똑같이 나눠요.', pic: divBlocks({ left: [6, 0], k: 3 }), eq: '60 ÷ 3 = □' },
        { say: '6 나누기 3은 2라서 한 접시에 십 모형이 2개씩이에요. 몫은 20이에요.', pic: divBlocks({ k: 3, each: [2, 0] }), eq: '60 ÷ 3 = 20' },
        { say: '50을 접시 2개에 나눠 볼까요? 2개씩 놓으면 십 모형 1개가 남아요.', pic: divBlocks({ left: [1, 0], k: 2, each: [2, 0] }), eq: '50 ÷ 2 = □' },
        { say: '남은 십 모형 1개를 낱개 10개로 바꿔요.', pic: divBlocks({ left: [0, 10], k: 2, each: [2, 0] }), eq: '10은 1이 10개' },
        { say: '낱개 10개를 5개씩 놓아요. 한 접시에 25가 되었어요.', pic: divBlocks({ k: 2, each: [2, 5] }), eq: '50 ÷ 2 = 25' },
    ],
    make: [evenTens, tradeTens],
    remember: '십 모형부터 똑같이 나누고, 남으면 낱개 10개로 바꾸어 나눠요.',
};

// --- 2. 내림이 없는 몇십몇 ÷ 몇
const noTrade = (r) => r.until(() => { const d = r.int(2, 4); return [(r.int(1, 4) * 10 + r.int(1, 4)) * d, d]; }, ([n, d]) => n < 100 && digits(n)[0] % d === 0 && digits(n)[1] % d === 0 && digits(n)[1] > 0 && digits(n / d)[0] !== digits(n / d)[1]);
const evenBoth = (r) => {
    const [n, d] = noTrade(r);
    const [[t, o], q] = [digits(n), n / d];
    const [tq, oq] = digits(q);
    return {
        q: '십의 자리와 일의 자리를 차례로 나누어 보세요.', eq: `${n} ÷ ${d} = □`, a: q, pic: divBlocks({ left: [t, o], k: d }),
        why: {
            [tq * 10]: `십 모형만 나누었어요. 낱개 ${o}개도 나눠요.`, [tq + oq]: `${tq}은 십 모형의 수예요. ${tq * 10}과 ${oq}을 모아요.`, [oq * 10 + tq]: '십의 자리와 일의 자리가 바뀌었어요.', [tq * 10 + o]: `낱개 ${o}개를 아직 나누지 않았어요.`, [n - d]: '뺐어요. 똑같이 나누는 나눗셈이에요.',
            _: `${t}0을 ${d}으로, ${o}을 ${d}으로 따로 나누어 보세요.`,
        },
        steps: [
            step('십 모형을 나누면 한 접시에 얼마씩일까요?', tq * 10, { [tq]: '십 모형 하나는 10이에요.', _: `십 모형 ${t}개를 ${d}접시에 나누어요.` }, `${t}0 ÷ ${d} = ${tq}0이에요.`, { eq: `${t}0 ÷ ${d} = □`, pic: divBlocks({ left: [t, o], k: d }) }),
            step('낱개를 나누면 한 접시에 몇 개씩일까요?', oq, `${d} × □ = ${o}을 떠올려 보세요.`, `${o} ÷ ${d} = ${oq}이에요.`, { eq: `${o} ÷ ${d} = □`, pic: divBlocks({ left: [0, o], k: d, each: [tq, 0] }) }),
            step('한 접시에 있는 수는 모두 얼마일까요?', q, `${tq}0과 ${oq}을 모아요.`, `${tq}0 + ${oq} = ${q}이에요.`, { eq: `${tq}0 + ${oq} = □`, pic: divBlocks({ k: d, each: [tq, oq] }) }),
        ],
        exp: `${t}0 ÷ ${d} = ${tq}0, ${o} ÷ ${d} = ${oq}이라서 몫은 ${q}이에요.`,
    };
};
const quotientDigit = (r) => {
    const [n, d] = noTrade(r);
    const at = r.int(0, 1);
    const [digit, answer] = [digits(n)[at], digits(n / d)[at]];
    const place = ['십', '일'][at];
    return {
        q: '세로로 계산하고 있어요. ?에 알맞은 숫자는 무엇일까요?', a: answer, pic: longDivision(n, d, { shown: at + 1, hide: at }),
        why: { [digit]: `나누기 전의 숫자예요. ${digit}을 ${d}으로 나눈 몫을 써요.`, [n / d]: `몫 전체예요. ${place}의 자리 숫자 하나만 써요.`, [answer * 10]: `${place}의 자리에 쓰니 숫자 하나만 쓰면 돼요.`, [d]: `${d}은 나누는 수예요. 몫의 숫자를 찾아요.`, _: `?의 바로 아래에 있는 ${digit}을 ${d}으로 나누어 보세요.` },
        steps: [
            step('?는 몫의 어느 자리일까요?', `${place}의 자리`, '? 바로 아래에 있는 숫자의 자리를 보세요.', `${digit} 위에 있으니 ${place}의 자리예요.`, { choices: ['십의 자리', '일의 자리'] }),
            step(`${place}의 자리 숫자 ${digit}을 ${d}으로 나누면 얼마일까요?`, answer, `${d} × □ = ${digit}을 떠올려 보세요.`, `${digit} ÷ ${d} = ${answer}이에요.`, { eq: `${digit} ÷ ${d} = □` }),
        ],
        exp: `${digit} ÷ ${d} = ${answer}이에요. 전체 몫은 ${n / d}이에요.`,
    };
};
const lesson2 = {
    warm: [evenTens],
    explore: {
        say: '십 모형 6개와 낱개 9개를 접시 3개에 똑같이 놓아 보세요.', q: '한 접시에 놓인 수는 얼마일까요?',
        tap: { label: '십 모형 먼저, 그다음 낱개 놓기', n: 2, pic: (n) => divBlocks([{ left: [6, 9], k: 3 }, { left: [0, 9], k: 3, each: [2, 0] }, { k: 3, each: [2, 3] }][n]) },
        a: 23, why: { 5: '십 모형 2개는 2가 아니라 20이에요.', 20: '낱개도 세어요.', 32: '십 모형이 몇 개, 낱개가 몇 개인지 다시 보세요.', _: '접시 하나에 있는 십 모형과 낱개를 세어 보세요.' }, exp: '십 모형 2개와 낱개 3개라서 23이에요.',
    },
    show: [
        { say: '69를 3으로 나눠요. 십 모형 6개를 먼저 나누면 2개씩이에요.', pic: divBlocks({ left: [0, 9], k: 3, each: [2, 0] }), eq: '60 ÷ 3 = 20' },
        { say: '낱개 9개를 나누면 3개씩이에요. 모두 23이에요.', pic: divBlocks({ k: 3, each: [2, 3] }), eq: '69 ÷ 3 = 23' },
        { say: '세로로 쓸 때도 십의 자리부터예요. 6 ÷ 3 = 2를 6 위에 써요.', pic: longDivision(69, 3, { shown: 1 }), eq: '6 ÷ 3 = 2' },
        { say: '9를 내려 쓰고 9 ÷ 3 = 3을 9 위에 써요. 남는 것이 없으면 끝이에요.', pic: longDivision(69, 3), eq: '69 ÷ 3 = 23' },
    ],
    make: [evenBoth, quotientDigit],
    remember: '십의 자리부터 나누고, 그다음 일의 자리를 나눠요.',
};

// --- 3. 내림이 있는 몇십몇 ÷ 몇
const pickTrade = (r) => r.until(() => [r.int(32, 96), r.int(2, 6)], ([n, d]) => { const [t, o] = digits(n); return n % d === 0 && o > 0 && t > d && t % d > 0; });
const tradeBoth = (r) => {
    const [n, d] = pickTrade(r);
    const [t, o] = digits(n);
    const loose = (t % d) * 10 + o;
    return { q: '십 모형부터 나누어 몫을 구하세요.', eq: `${n} ÷ ${d} = □`, a: n / d, pic: divBlocks({ left: [t, o], k: d }), why: tradeWhy(n, d), steps: tradeSteps(n, d), exp: `${Math.floor(t / d) * 10}씩 놓고 남은 ${loose}을 ${d}으로 나누면 ${loose / d}이에요. 몫은 ${n / d}이에요.` };
};
const tradeColumn = (r) => {
    const [n, d] = pickTrade(r);
    const [t, o] = digits(n);
    const tq = Math.floor(t / d);
    const loose = (t % d) * 10 + o;
    return {
        q: '세로로 계산하여 몫을 구하세요.', eq: `${n} ÷ ${d} = □`, a: n / d, pic: longDivision(n, d, { shown: 0 }), why: tradeWhy(n, d),
        steps: [
            step(`십의 자리 ${t}에 ${d}이 몇 번 들어갈까요?`, tq, { [tq + 1]: `${d} × ${tq + 1} = ${d * (tq + 1)}이라 ${t}보다 커요.`, _: `${d}단에서 ${t}을 넘지 않는 가장 큰 수를 찾아요.` }, `${d} × ${tq} = ${d * tq}이라서 ${tq}번이에요.`, { unit: '번', pic: longDivision(n, d, { shown: 0 }) }),
            step(`${t}에서 ${d * tq}을 빼고 ${o}을 내려 쓰면 얼마가 될까요?`, loose, { [t % d]: `옆에 일의 자리 ${o}을 내려 써요.`, [(t % d) + o]: `더하지 말고 ${t % d} 옆에 ${o}을 나란히 써요.`, _: `${t} - ${d * tq}의 답 옆에 ${o}을 써요.` }, `${t} - ${d * tq} = ${t % d}이고 옆에 ${o}을 쓰면 ${loose}이에요.`),
            step(`${loose}을 ${d}으로 나누면 얼마일까요?`, loose / d, `${d}단에서 ${loose}을 찾아보세요.`, `${loose} ÷ ${d} = ${loose / d}이니 몫은 ${n / d}이에요.`, { eq: `${loose} ÷ ${d} = □`, pic: longDivision(n, d, { shown: 1 }) }),
        ],
        exp: `몫의 십의 자리는 ${tq}, 일의 자리는 ${loose / d}이라서 ${n / d}이에요.`,
    };
};
const lesson3 = {
    warm: [evenBoth],
    explore: {
        say: '십 모형 4개와 낱개 5개를 접시 3개에 똑같이 놓아 보세요.', q: '한 접시에 놓인 수는 얼마일까요?',
        tap: { label: '다음으로 나누기', n: 3, pic: (n) => divBlocks([{ left: [4, 5], k: 3 }, { left: [1, 5], k: 3, each: [1, 0] }, { left: [0, 15], k: 3, each: [1, 0] }, { k: 3, each: [1, 5] }][n]) },
        a: 15, why: { 6: '십 모형 1개는 10이에요.', 10: '낱개도 세어요.', 45: '45는 전체예요. 접시 하나만 보세요.', _: '접시 하나에 있는 십 모형과 낱개를 세어 보세요.' }, exp: '십 모형 1개와 낱개 5개라서 15예요.',
    },
    show: [
        { say: '45를 3으로 나눠요. 십 모형을 1개씩 놓으면 1개가 남아요.', pic: divBlocks({ left: [1, 5], k: 3, each: [1, 0] }), eq: '45 ÷ 3 = □' },
        { say: '남은 십 모형을 낱개로 바꾸어 5개와 모으면 15개예요.', pic: divBlocks({ left: [0, 15], k: 3, each: [1, 0] }), eq: '10 + 5 = 15' },
        { say: '낱개 15개를 5개씩 놓으면 끝이에요. 몫은 15예요.', pic: divBlocks({ k: 3, each: [1, 5] }), eq: '45 ÷ 3 = 15' },
        { say: '세로로 써 볼까요? 4에 3이 한 번 들어가고 1이 남아요. 5를 내려 써요.', pic: longDivision(45, 3, { shown: 1 }), eq: '4 - 3 = 1' },
        { say: '내려 쓴 15를 3으로 나누면 5예요. 십 모형을 바꾼 것과 같아요.', pic: longDivision(45, 3), eq: '15 ÷ 3 = 5' },
    ],
    make: [tradeBoth, tradeColumn],
    types: ['g3-trade-tens:1', 'g3-trade-tens:2'],
    remember: '십의 자리에서 남은 수는 일의 자리와 모아서 다시 나눠요.',
};

// --- 4. 나머지
const SWEETS = [['사탕', '🍬'], ['딸기', '🍓'], ['쿠키', '🍪'], ['귤', '🍊']];
const leftOver = (r) => {
    const [d, k] = r.until(() => [r.int(3, 6), r.int(2, 5)], ([x, y]) => x !== y && x * y <= 25);
    const rest = r.until(() => r.int(1, d - 1), (v) => v !== k);
    const n = d * k + rest;
    const [name, icon] = r.pick(SWEETS);
    const isRest = r.bool();
    const show = (made) => bundlePic({ total: n, each: d, made, icon });
    return {
        q: `${name} ${n}개를 한 봉지에 ${d}개씩 담아요. ${isRest ? '담고 남는 것은 몇 개일까요?' : `${d}개가 든 봉지는 몇 개 될까요?`}`, eq: isRest ? `${n} ÷ ${d} = △ … □` : `${n} ÷ ${d} = □ … △`, a: isRest ? rest : k, unit: '개', pic: show(0),
        why: {
            [isRest ? rest + d : k - 1]: `아직 ${d}개를 더 담을 수 있어요. 한 봉지 더 담아 보세요.`, ...(!isRest && { [k + 1]: `마지막 봉지는 ${d}개가 안 돼요. 꽉 찬 봉지만 세어요.` }),
            [n - d]: '한 봉지만 담았어요. 담을 수 없을 때까지 담아요.',
            // Last, so that it wins when two mistakes give the same number
            [isRest ? k : rest]: isRest ? '그 수는 봉지의 수예요. 봉지에 담지 못한 것을 세어요.' : '그 수는 남은 개수예요. 봉지의 수를 세어요.', _: `${d}개씩 묶고, 다 묶은 뒤 남은 것을 살펴보세요.`,
        },
        steps: [
            step(`${d}개씩 담을 수 있는 만큼 담았어요. 봉지는 몇 개일까요?`, k, { [k + 1]: `${d}개가 다 찬 묶음만 세어요.`, _: '색칠한 묶음을 하나씩 짚으며 세어요.' }, `${d}개씩 ${k}봉지예요.`, { unit: '개', pic: show(k) }),
            step(`${k}봉지에 담은 ${withParticle(name, '은')} 모두 몇 개일까요?`, d * k, `${d}개씩 ${k}번이에요.`, `${d} × ${k} = ${d * k}이에요.`, { eq: `${d} × ${k} = □`, unit: '개', pic: show(k) }),
            step('남은 것은 몇 개일까요?', rest, '전체에서 담은 것을 빼요.', `${n} - ${d * k} = ${rest}이에요. ${k}봉지가 되고 ${rest}개가 남아요.`, { eq: `${n} - ${d * k} = □`, unit: '개', pic: show(k) }),
        ],
        exp: `${d} × ${k} = ${d * k}, ${n} - ${d * k} = ${rest}이에요. 몫은 ${k}, 나머지는 ${rest}이에요.`,
    };
};
const longRest = (r) => {
    const [n, d] = r.until(() => [r.int(31, 98), r.int(3, 7)], ([a, b]) => { const s = divideSteps(a, b); return s.length === 2 && s[1].rest > 0 && s[1].q > 0 && s[1].rest !== Math.floor(a / b); });
    const [first, second] = divideSteps(n, d);
    const q = Math.floor(n / d);
    return {
        q: '세로로 나누어 보세요. 나머지는 얼마일까요?', eq: `${n} ÷ ${d} = △ … □`, a: second.rest, pic: longDivision(n, d, { shown: 0 }),
        why: {
            [second.rest + d]: `나머지가 ${d}보다 커요. ${d}이 한 번 더 들어가요.`, [q]: '그 수는 몫이에요. 나누고 남은 수를 써요.', [first.rest]: `십의 자리만 나누었어요. 일의 자리 ${n % 10}까지 나눠요.`, [second.cur]: `${second.cur}에는 ${d}이 아직 들어갈 수 있어요.`, 0: '딱 맞게 나누어지는지 곱해서 다시 확인해요.',
            _: `나머지는 ${d}보다 작아야 해요. 마지막에 남은 수를 보세요.`,
        },
        steps: [
            step(`십의 자리를 나누고 ${n % 10}을 내려 썼어요. 이제 나눌 수는 얼마일까요?`, second.cur, '맨 아랫줄에 있는 수를 읽어 보세요.', `${second.cur}을 ${d}으로 나누면 돼요.`, { pic: longDivision(n, d, { shown: 1 }) }),
            step(`${second.cur}에 ${d}이 몇 번 들어갈까요?`, second.q, { [second.q + 1]: `${d} × ${second.q + 1} = ${d * (second.q + 1)}이라 ${second.cur}보다 커요.`, _: `${d}단에서 ${second.cur}을 넘지 않는 가장 큰 수를 찾아요.` }, `${d} × ${second.q} = ${second.product}이라서 ${second.q}번이에요.`, { unit: '번', pic: longDivision(n, d, { shown: 1 }) }),
            step(`${second.cur}에서 ${second.product}을 빼면 얼마가 남을까요?`, second.rest, '뺄셈을 다시 해 보세요.', `${second.cur} - ${second.product} = ${second.rest}이 나머지예요. ${d}보다 작아요.`, { eq: `${second.cur} - ${second.product} = □` }),
        ],
        exp: `몫은 ${q}이고 나머지는 ${second.rest}이에요. 나머지가 ${d}보다 작으니 더 나눌 수 없어요.`,
    };
};
const sentence = (one, two) => pic(320, 74, [text(160, 24, one, { size: 24, bold: true }), text(160, 58, two, { size: 15 })]);
const lesson4 = {
    warm: [tradeBoth],
    explore: {
        say: '사탕 17개를 5개씩 봉지에 담아 보세요.', q: '봉지에 담지 못하고 남은 사탕은 몇 개일까요?',
        tap: { label: '5개씩 봉지에 담기', n: 3, pic: (n) => bundlePic({ total: 17, each: 5, made: n }) },
        a: 2, unit: '개', why: { 3: '3은 봉지의 수예요. 봉지 밖의 사탕을 세어요.', 5: '5는 한 봉지에 담은 수예요. 봉지 밖을 보세요.', _: '색칠한 묶음에 들어가지 않은 사탕을 세어요.' }, exp: '3봉지에 담고 2개가 남았어요.',
    },
    show: [
        { say: '사탕 17개를 5개씩 담으면 3봉지가 되고 2개가 남아요.', pic: bundlePic({ total: 17, each: 5, made: 3 }), eq: '17 - 15 = 2' },
        { say: '3을 몫, 남은 2를 나머지라고 해요. 이렇게 써요.', pic: sentence('17 ÷ 5 = 3 … 2', '몫은 3, 나머지는 2') },
        { say: '7개가 남았다면 어떨까요? 5개를 더 담을 수 있으니 덜 나눈 거예요.', pic: bundlePic({ total: 17, each: 5, made: 2 }), eq: '7은 5보다 커요' },
        { say: '그래서 나머지는 나누는 수보다 항상 작아요.', eq: '나머지 < 나누는 수' },
        { say: '15개라면 남는 것이 없어요. 나머지가 0이면 나누어떨어진다고 해요.', pic: bundlePic({ total: 15, each: 5, made: 3 }), eq: '15 ÷ 5 = 3' },
        { say: '세로로 쓰면 맨 아래에 남은 수가 나머지예요.', pic: longDivision(47, 3), eq: '몫 15, 나머지 2' },
    ],
    make: [leftOver, longRest],
    types: ['g3-remainders:2'],
    remember: '나누고 남은 수가 나머지예요. 나머지는 나누는 수보다 항상 작아요.',
};

// --- 5. 세 자리 수 ÷ 한 자리 수
const PLACES = ['백', '십', '일'];
const hundredsDivide = (isShort) => (r) => {
    const [n, d] = r.until(() => { const d1 = r.int(2, isShort ? 9 : 6); return [r.int(isShort ? 21 : 112, isShort ? 98 : 420) * d1, d1]; }, ([x, y]) => x > 110 && x < 1000 && (Math.floor(x / 100) < y) === isShort && !String(x / y).includes('0') && x % 10 > 0);
    const q = n / d;
    const list = divideSteps(n, d);
    const h = Math.floor(n / 100);
    const later = list.map((one, s) => step(
        s === 0 ? (isShort ? `앞의 두 자리 ${one.cur}에 ${d}이 몇 번 들어갈까요?` : `백의 자리 ${one.cur}에 ${d}이 몇 번 들어갈까요?`) : `내려 쓴 수까지 ${one.cur}이에요. ${d}이 몇 번 들어갈까요?`, one.q,
        { [one.q + 1]: `${d} × ${one.q + 1} = ${d * (one.q + 1)}이라 ${one.cur}보다 커요.`, _: `${d}단에서 ${one.cur}을 넘지 않는 가장 큰 수를 찾아요.` },
        `${d} × ${one.q} = ${one.product}이라 ${one.q}번이에요.${s === list.length - 1 ? ` 몫은 ${q}이에요.` : ''}`, { unit: '번', pic: longDivision(n, d, { shown: s }) },
    ));
    const first = step(`백의 자리 ${h}을 ${d}으로 나눌 수 있을까요?`, '없어요', `${h}과 ${d} 중 어느 수가 더 큰지 보세요.`, `${h}은 ${d}보다 작아요. 그래서 두 자리 ${list[0].cur}부터 나눠요.`, { choices: ['있어요', '없어요'], pic: longDivision(n, d, { shown: 0 }) });
    const text0 = String(q);
    return {
        q: isShort ? '몫이 몇 자리 수일지 먼저 생각하고 계산해 보세요.' : '백의 자리부터 차례로 나누어 보세요.', eq: `${n} ÷ ${d} = □`, a: q, pic: longDivision(n, d, { shown: 0 }),
        why: {
            [Number(text0.slice(0, -1))]: '일의 자리까지 나누지 않았어요. 마지막 숫자도 내려 써요.', [q * 10]: '끝에 0이 하나 더 붙었어요. 몫의 자리를 맞춰 보세요.', [Number(`${text0.slice(0, -1)}0`)]: '일의 자리도 내려 써서 나눠요.', [n - d]: '뺐어요. 나눗셈을 해요.', [q + 1]: `${d}에 그 수를 곱해 보세요. ${n}보다 커요.`, [q - 1]: `${d}이 한 번 더 들어가요. 남은 수를 살펴보세요.`,
            _: isShort ? `${h}은 ${d}보다 작으니 ${list[0].cur}부터 나누기 시작해요.` : `한 자리씩 나누고, 남은 수 옆에 다음 숫자를 내려 써요.`,
        },
        steps: isShort ? [first, ...later] : later,
        exp: `${PLACES.slice(3 - text0.length).map((place, i) => `${place}의 자리 ${text0[i]}`).join(', ')}이에요. ${d} × ${q} = ${n}이니 맞아요.`,
    };
};
// With a remainder: the quotient or the remainder is asked
const hundredsRest = (r) => {
    const [n, d] = r.until(() => [r.int(125, 989), r.int(3, 8)], ([x, y]) => x % y > 0 && !String(Math.floor(x / y)).includes('0'));
    const [q, rest] = [Math.floor(n / d), n % d];
    const h = Math.floor(n / 100);
    const list = divideSteps(n, d);
    const last = list.at(-1);
    const isRest = r.bool();
    return {
        q: `나누어떨어지지 않는 나눗셈이에요. ${isRest ? '나머지는' : '몫은'} 얼마일까요?`, eq: isRest ? `${n} ÷ ${d} = △ … □` : `${n} ÷ ${d} = □ … △`, a: isRest ? rest : q, pic: longDivision(n, d, { shown: 0 }),
        why: {
            ...(isRest ? { 0: '딱 맞게 나누어지는지 곱해서 다시 확인해요.', [rest + d]: `나머지가 ${d}보다 커요. ${d}이 한 번 더 들어가요.`, [last.cur]: `${last.cur}에는 ${d}이 아직 들어갈 수 있어요.`, [q]: '그 수는 몫이에요. 나누고 남은 수를 써요.' }
                : { [Math.floor(q / 10)]: '일의 자리까지 나누지 않았어요. 마지막 숫자도 내려 써요.', [q - 1]: `${d}이 한 번 더 들어가요. 남은 수를 살펴보세요.`, [q + 1]: `${d}에 그 수를 곱해 보세요. ${n}보다 커요.`, [rest]: '그 수는 나머지예요. 몫을 써요.' }),
            _: isRest ? `나머지는 ${d}보다 작아야 해요. 마지막에 남은 수를 보세요.` : '한 자리씩 나누고, 남은 수 옆에 다음 숫자를 내려 써요.',
        },
        steps: [
            step(`백의 자리 ${h}을 ${d}으로 나눌 수 있을까요?`, h < d ? '없어요' : '있어요', `${h}과 ${d} 중 어느 수가 더 큰지 보세요.`, h < d ? `${h}은 ${d}보다 작아요. 그래서 두 자리 ${list[0].cur}부터 나눠요.` : `${h}에 ${d}이 ${list[0].q}번 들어가요. 백의 자리부터 나눠요.`, { choices: ['있어요', '없어요'], pic: longDivision(n, d, { shown: 0 }) }),
            step(`마지막 숫자까지 내려 쓰니 ${last.cur}이에요. ${d}이 몇 번 들어갈까요?`, last.q, { [last.q + 1]: `${d} × ${last.q + 1} = ${d * (last.q + 1)}이라 ${last.cur}보다 커요.`, _: `${d}단에서 ${last.cur}을 넘지 않는 가장 큰 수를 찾아요.` }, `${d} × ${last.q} = ${last.product}이라 ${last.q}번이에요. 몫은 ${q}이에요.`, { unit: '번', pic: longDivision(n, d, { shown: list.length - 1 }) }),
            step(`${last.cur}에서 ${last.product}을 빼면 얼마가 남을까요?`, rest, '뺄셈을 다시 해 보세요.', `${last.cur} - ${last.product} = ${rest}이 나머지예요. ${d}보다 작아요.`, { eq: `${last.cur} - ${last.product} = □` }),
        ],
        exp: `몫은 ${q}이고 나머지는 ${rest}이에요. 나머지가 ${d}보다 작으니 더 나눌 수 없어요.`,
    };
};
const lesson5 = {
    warm: [tradeColumn],
    explore: {
        say: '100, 10, 1이 적힌 동그라미로 426을 두 곳에 똑같이 나누어 보세요.', q: '한 곳에 놓인 수는 얼마일까요?',
        tap: { label: '큰 수부터 차례로 나누기', n: 3, pic: (n) => coinShare([{ left: [4, 2, 6], k: 2, each: [0, 0, 0] }, { left: [0, 2, 6], k: 2, each: [2, 0, 0] }, { left: [0, 0, 6], k: 2, each: [2, 1, 0] }, { left: [0, 0, 0], k: 2, each: [2, 1, 3] }][n]) },
        a: 213, why: { 6: '동그라미의 개수를 세었어요. 적힌 수를 보세요.', 426: '426은 전체예요. 한 곳만 보세요.', _: '100이 몇 개, 10이 몇 개, 1이 몇 개인지 세어 보세요.' }, exp: '100이 2개, 10이 1개, 1이 3개라서 213이에요.',
    },
    show: [
        { say: '536을 4로 나눠요. 백의 자리 5에 4가 한 번 들어가고 1이 남아요.', pic: longDivision(536, 4, { shown: 1 }), eq: '5 - 4 = 1' },
        { say: '3을 내려 쓰면 13이에요. 4가 3번 들어가고 1이 남아요.', pic: longDivision(536, 4, { shown: 2 }), eq: '13 - 12 = 1' },
        { say: '6을 내려 쓰면 16이에요. 4가 4번 들어가고 남지 않아요.', pic: longDivision(536, 4), eq: '536 ÷ 4 = 134' },
        { say: '245 ÷ 5는 어떨까요? 2는 5보다 작아서 24부터 나눠요. 몫은 두 자리예요.', pic: longDivision(245, 5), eq: '245 ÷ 5 = 49' },
        { say: '612 ÷ 6에서 십의 자리 1은 6보다 작아요. 그 자리에 0을 꼭 써요.', pic: longDivision(612, 6), eq: '612 ÷ 6 = 102' },
        { say: '374 ÷ 5는 마지막에 4가 남아요. 4는 5보다 작으니 나머지예요.', pic: longDivision(374, 5), eq: '374 ÷ 5 = 74 … 4' },
    ],
    make: [hundredsDivide(false), hundredsDivide(true), hundredsRest],
    types: ['g3-check-division:3'],
    remember: '백, 십, 일의 차례로 나눠요. 몫의 가운데나 끝에서 나눌 수 없으면 0을 써요.',
};

// --- 6. 확인하기, 남는 것 생각하기
const backwards = (r) => {
    const [d, q] = r.until(() => [r.int(3, 8), r.int(6, 24)], ([x, y]) => x !== y && x * y < 130 && y % 10 > 0);
    const rest = r.int(1, d - 1);
    const n = d * q + rest;
    return {
        q: `어떤 수를 ${d}으로 나누었더니 몫이 ${q}, 나머지가 ${rest}이었어요. 어떤 수는 얼마일까요?`, eq: `? ÷ ${d} = ${q} … ${rest}`, a: n,
        why: {
            [d * q]: `나머지 ${rest}을 아직 더하지 않았어요.`, [d * q - rest]: '나머지는 남은 수예요. 빼지 말고 더해요.', [(q + rest) * d]: `나머지는 ${d}을 곱하지 않고 마지막에 더해요.`, [d + q + rest]: `${d}씩 ${q}번이니 곱한 다음 나머지를 더해요.`, [d * rest + q]: `${d}과 몫 ${q}을 곱해요. 나머지는 더해요.`,
            _: `${d}개씩 ${q}묶음과 남은 ${rest}개를 모두 합한 수예요.`,
        },
        steps: [
            step(`${d}개씩 ${q}묶음이면 모두 몇 개일까요?`, d * q, `나누는 수와 몫을 곱해요.`, `${d} × ${q} = ${d * q}이에요.`, { eq: `${d} × ${q} = □`, unit: '개' }),
            step(`남은 ${rest}개까지 모으면 모두 몇 개일까요?`, n, `남은 ${rest}개를 더해요.`, `${d * q} + ${rest} = ${n}이에요.`, { eq: `${d * q} + ${rest} = □`, unit: '개' }),
        ],
        exp: `${d} × ${q} = ${d * q}, ${d * q} + ${rest} = ${n}이에요.`,
    };
};
const CEIL = [
    (n, d) => [`학생 ${n}명이 한 척에 ${d}명까지 타는 배를 타요. 모두 타려면 배는 적어도 몇 척 필요할까요?`, '척', `남은 사람도 배를 타야 해요.`],
    (n, d) => [`공 ${n}개를 한 상자에 ${d}개까지 넣어요. 공을 모두 넣으려면 상자는 적어도 몇 개 필요할까요?`, '개', '남은 공도 상자에 넣어야 해요.'],
];
const FLOOR = [
    (n, d) => [`색종이 ${d}장으로 꽃 한 송이를 만들어요. 색종이 ${n}장으로는 꽃을 몇 송이까지 만들 수 있을까요?`, '송이', `남은 색종이로는 꽃 한 송이를 만들 수 없어요.`],
    (n, d) => [`쿠키를 한 봉지에 ${d}개씩 꼭 채워 팔아요. 쿠키 ${n}개로는 몇 봉지까지 팔 수 있을까요?`, '봉지', '남은 쿠키로는 한 봉지를 채울 수 없어요.'],
];
const restStory = (r) => {
    const isUp = r.bool();
    const [d, q] = r.until(() => [r.int(3, 8), r.int(4, 9)], ([x, y]) => x !== y);
    const rest = r.until(() => r.int(1, d - 1), (v) => ![q, q + 1].includes(v));
    const n = d * q + rest;
    const [question, unit, reason] = r.pick(isUp ? CEIL : FLOOR)(n, d);
    const answer = isUp ? q + 1 : q;
    const [plus, only] = ['몫에 1을 더해요', '몫만 답으로 써요'];
    return {
        q: question, a: answer, unit,
        why: {
            [isUp ? q : q + 1]: isUp ? `${rest}이 남아요. 남은 것은 어떻게 해야 할까요?` : `마지막 것은 ${d}개가 차지 않아요. 남은 ${rest}으로 만들 수 있을까요?`, [rest]: '그 수는 나머지예요. 묻는 것이 무엇인지 다시 읽어요.', [n - d]: `${d}씩 여러 번 덜어 내야 해요. 나눗셈을 해요.`,
            _: `${n} ÷ ${d}의 몫과 나머지를 구하고, 남은 것을 생각해요.`,
        },
        steps: [
            step(`${n}에 ${d}이 몇 번 들어갈까요?`, q, `${d}단에서 ${n}을 넘지 않는 가장 큰 수를 찾아요.`, `${d} × ${q} = ${d * q}이라 몫은 ${q}이에요.`, { eq: `${n} ÷ ${d} = □ … △`, unit: '번' }),
            step('나머지는 얼마일까요?', rest, `${n}에서 ${d * q}을 빼요.`, `${n} - ${d * q} = ${rest}이에요.`, { eq: `${n} - ${d * q} = □` }),
            step(`${rest}이 남았어요. 답은 어떻게 정할까요?`, isUp ? plus : only, reason, `${reason} 그래서 답은 ${answer}이에요.`, { choices: [plus, only] }),
        ],
        exp: `몫은 ${q}, 나머지는 ${rest}이에요. ${reason} 답은 ${answer}이에요.`,
    };
};
const lesson6 = {
    warm: [leftOver],
    explore: {
        say: '14명이 한 척에 4명까지 타는 배를 타요. 배를 띄워 보세요.', q: '모두 타려면 배는 적어도 몇 척 필요할까요?',
        tap: { label: '배 한 척 띄우기', n: 4, pic: (n) => boatsPic(14, 4, n) },
        a: 4, unit: '척', why: { 3: '3척에는 12명만 타요. 남은 2명은 어떻게 할까요?', 2: '2는 남은 사람 수예요. 배의 수를 세어요.', _: '물에 띄운 배를 세어 보세요.' }, exp: '3척에 12명이 타고, 남은 2명도 타야 하니 4척이에요.',
    },
    show: [
        { say: '17개를 5개씩 묶어 몫 3, 나머지 2가 나왔어요. 맞는지 확인해 볼까요?', pic: bundlePic({ total: 17, each: 5, made: 3 }), eq: '몫 3, 나머지 2' },
        { say: '5개씩 3묶음은 15개예요. 남은 2개를 더하면 처음 수 17이 돼요.', pic: bundlePic({ total: 17, each: 5, made: 3 }), eq: '5 × 3 = 15   15 + 2 = 17' },
        { say: '나누는 수와 몫을 곱하고 나머지를 더해 처음 수가 되면 맞아요.', eq: '나누는 수 × 몫 + 나머지' },
        { say: '14명이 4명씩 타면 몫은 3, 나머지는 2예요. 남은 2명도 타야 하니 4척이에요.', pic: boatsPic(14, 4, 4), eq: '3 + 1 = 4' },
        { say: '사탕 17개를 5개씩 꼭 채워 팔면 3봉지만 팔 수 있어요. 남은 2개로는 못 채워요.', pic: bundlePic({ total: 17, each: 5, made: 3 }), eq: '3봉지' },
    ],
    make: [backwards, restStory],
    remember: '나누는 수 × 몫에 나머지를 더해 확인해요. 남은 것은 이야기에 맞게 생각해요.',
};

export default [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6];
