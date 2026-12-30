import { card, circle, part, pic, range, rect, sum, text, withParticle } from '../kit.js';
import { countTable, graphPic, surveyPic, SURVEYS } from './pics2.js';

const likes = (title) => title.replace('좋아하는 ', ''); // 동물, 과일, 간식
// What 12 to 15 pupils chose, mixed
const survey = (r, total = r.int(12, 15)) => {
    const [title, names, icons] = r.pick(SURVEYS);
    const counts = r.until(() => names.map(() => r.int(1, 6)), (c) => sum(c) === total && new Set(c).size > 2);
    return { title, names, icons, counts, total, list: r.shuffle(counts.flatMap((n, k) => range(n).map(() => k))) };
};

// --- 1. 자료를 표로
const countOne = (r) => {
    const { names, icons, counts, total, list } = survey(r);
    const k = r.int(0, 3);
    const lines = [list.slice(0, 6), list.slice(6)].map((line) => line.filter((one) => one === k).length);
    const a = counts[k];
    return {
        q: `${icons[k]} ${withParticle(names[k], '을')} 좋아하는 학생은 몇 명일까요?`, pic: surveyPic(list, icons), a, unit: '명',
        why: { [total]: '모든 학생을 세었어요. 같은 그림만 골라 세어요.', [a - 1]: '하나를 빠뜨렸어요. 윗줄부터 차례로 짚으며 세어요.', [a + 1]: '한 번 더 세었어요. 센 것은 손가락으로 짚어 두세요.', [lines[0]]: '맨 윗줄만 세었어요. 아래 줄도 세어요.', _: '윗줄부터 한 줄씩, 같은 그림만 세어 보세요.' },
        steps: [
            { q: `맨 윗줄에서 ${icons[k]} 그림을 고른 학생은 몇 명일까요?`, a: lines[0], unit: '명', why: { _: '맨 위의 6명만 보세요. 없으면 0이에요.' }, exp: `윗줄에는 ${lines[0]}명이에요.` },
            { q: '나머지 줄에서는 몇 명일까요?', a: lines[1], unit: '명', why: { _: '맨 윗줄을 빼고 아래 줄만 세어요. 없으면 0이에요.' }, exp: `나머지 줄에는 ${lines[1]}명이에요. 두 수를 더해요.` },
        ],
        exp: `${lines[0]} + ${lines[1]} = ${a}이라서 ${a}명이에요.`,
    };
};
const fillTable = (r) => {
    const { names, icons, counts, total, list } = survey(r, 12);
    const top = surveyPic(list, icons);
    const y = top.h + 4;
    const figure = {
        ...pic(336, y + 74, [...top.items, ...names.flatMap((name, k) => [rect(6 + k * 81, y, 81, 28, 'soft'), text(46 + k * 81, y + 15, name, { size: 15 }), part(k, rect(6 + k * 81, y + 28, 81, 40, 'white'), name)])]), max: 9,
    };
    return {
        q: '종류마다 몇 명인지 세어 표를 채워 보세요.', input: 'heights', pic: figure, a: counts,
        why: (answer) => {
            const said = answer.split(',').map(Number);
            const all = sum(said);
            if (said.length !== 4 || all === total) return `모두 ${total}명인 것은 맞아요. 종류마다 하나씩 다시 세어 보세요.`;
            const k = said.findIndex((n, i) => n !== counts[i]);
            return `표의 수를 모두 더하면 ${all}명인데 학생은 ${total}명이에요. ${withParticle(names[k], '을')} 다시 세어 보세요.`;
        },
        steps: names.map((name, k) => ({ q: `${icons[k]} ${withParticle(name, '은')} 몇 명일까요?`, pic: top, a: counts[k], unit: '명', why: { _: '윗줄부터 한 줄씩, 같은 그림만 세어 보세요.' }, exp: `${counts[k]}명이에요. 표의 ${name} 칸에 써요.` })),
        exp: `${counts.join(' + ')} = ${total}. 학생 수 ${total}명과 같으니 빠뜨리지 않았어요.`,
    };
};
const missing = (r) => {
    const { title, names, counts, total } = survey(r);
    const isTotal = r.int(1, 3) === 1;
    const k = r.int(0, 3);
    const a = isTotal ? total : counts[k];
    const known = total - counts[k];
    const shown = counts.map((n, i) => (!isTotal && i === k ? '?' : n));
    return {
        q: `${withParticle(title, '을')} 조사한 표예요. ?에 알맞은 수는 무엇일까요?`, pic: countTable(names, shown, isTotal ? '?' : total), a, unit: '명',
        why: isTotal ? { 4: '4는 종류의 수예요. 학생 수를 모두 더해요.', [Math.max(...counts)]: '가장 큰 수를 썼어요. 합계는 모두 더한 수예요.', _: '네 칸의 수를 하나씩 더해 보세요.' }
            : { [total]: '합계를 썼어요. 합계에서 아는 수를 모두 빼요.', [known]: `아는 수를 더한 것이에요. 합계 ${total}에서 이 수를 빼요.`, [total + known]: '더하지 말고 합계에서 빼요.', _: '아는 세 수를 더한 다음 합계에서 빼 보세요.' },
        steps: isTotal ? [
            { q: '앞의 두 칸을 더하면 몇 명일까요?', eq: `${counts[0]} + ${counts[1]} = □`, a: counts[0] + counts[1], unit: '명', why: { _: '두 수를 더해요.' }, exp: `${counts[0] + counts[1]}명이에요.` },
            { q: '뒤의 두 칸을 더하면 몇 명일까요?', eq: `${counts[2]} + ${counts[3]} = □`, a: counts[2] + counts[3], unit: '명', why: { _: '두 수를 더해요.' }, exp: `${counts[2] + counts[3]}명이에요. 앞의 수와 더하면 합계예요.` },
        ] : [
            { q: '표에서 아는 세 수를 더하면 몇 명일까요?', eq: `${counts.filter((_, i) => i !== k).join(' + ')} = □`, a: known, unit: '명', why: { _: '앞의 두 수를 먼저 더하고 나머지를 더해요.' }, exp: `${known}명이에요.` },
            { q: '합계에서 그 수를 빼면 몇 명일까요?', eq: `${total} - ${known} = □`, a, unit: '명', why: { _: `${known}에서 ${total}까지 이어서 세어 보세요.` }, exp: `${total} - ${known} = ${a}이에요.` },
        ],
        exp: isTotal ? `${counts.join(' + ')} = ${total}이에요.` : `모두 더하면 ${total}명이 되어야 해요. ${known} + ${a} = ${total}이에요.`,
    };
};
const PETS = SURVEYS[0];
const petList = [0, 1, 0, 2, 0, 3, 1, 0, 2, 1, 0, 2];
const lesson1 = {
    warm: [{ q: '이 학생들은 몇 명일까요? 6명씩 두 줄이에요.', pic: surveyPic(petList, PETS[2]), a: 12, unit: '명', why: { 6: '한 줄만 세었어요. 두 줄이에요.', 8: '더하지 말고 6명씩 두 번 세어요.', _: '6에서 6명을 더 세어 보세요.' }, exp: '6 × 2 = 12, 12명이에요.' }],
    explore: {
        say: '학생들이 좋아하는 동물이에요. 어떻게 하면 알기 쉬울까요?', q: '🐶 강아지를 좋아하는 학생은 몇 명일까요?', pic: surveyPic(petList, PETS[2]), a: 5, unit: '명',
        why: { 12: '모든 학생을 세었어요. 강아지만 세어요.', 3: '윗줄만 세었어요. 아랫줄도 세어요.', _: '강아지 그림만 하나씩 짚으며 세어 보세요.' }, exp: '강아지는 5명이에요. 볼 때마다 다시 세지 않게 표에 써 두면 편해요.',
    },
    show: [
        { say: '조사한 자료예요. 누가 무엇을 좋아하는지 알 수 있어요.', pic: surveyPic(petList, PETS[2]), eq: '조사한 학생 12명' },
        { say: '한 종류씩 빠짐없이 세어 표에 써요.', pic: countTable(PETS[1], [5, 3, 3, 1], ''), eq: '강아지 5명' },
        { say: '모두 더한 수를 합계라고 해요. 표의 맨 끝에 써요.', pic: countTable(PETS[1], [5, 3, 3, 1], 12), eq: '5 + 3 + 3 + 1 = 12' },
        { say: '합계가 학생 수와 같으면 빠뜨리지 않고 센 거예요.', pic: countTable(PETS[1], [5, 3, 3, 1], 12), eq: '합계 12명 = 조사한 학생 12명' },
        { say: '표는 종류마다 몇 명인지 바로 알 수 있어 편해요.', eq: '자료 → 세기 → 표' },
    ],
    make: [countOne, fillTable, missing],
    types: ['g2-graph-tally:4'],
    remember: '빠짐없이 세어 표에 쓰고, 합계로 맞는지 확인해요.',
};

// --- 2. 그래프로 나타내기
const topic = (r, kinds = 4, most = 5) => {
    const [title, all] = r.pick(SURVEYS);
    const names = all.slice(0, kinds);
    return { title, names, counts: r.until(() => names.map(() => r.int(1, most)), (c) => new Set(c).size > 2 || (kinds < 4 && new Set(c).size === 3)) };
};
// The table above, the graph below
const both = (names, counts, openCol) => {
    const top = countTable(names, counts, sum(counts));
    const graph = graphPic(names, counts, { top: 5, openCol });
    const down = (item) => (item.t === 'line' ? { ...item, y1: item.y1 + 68, y2: item.y2 + 68 } : { ...item, y: item.y + 68 });
    return pic(340, 68 + graph.h, [...top.items, ...graph.items.map(down)], { px: Math.round((264 * 340) / (68 + graph.h)) });
};
const paint = (r) => {
    const { names, counts } = topic(r);
    const k = r.int(0, 3);
    const n = counts[k];
    return {
        q: `표를 보고 ${names[k]} 줄을 맨 아래 칸부터 칠해 보세요.`, input: 'parts', places: 'exact', pic: both(names, counts, k), a: range(n),
        why: (answer) => {
            const count = answer.split(',').length;
            if (count === n) return '칸의 수는 맞아요. 맨 아래 칸부터 빈칸 없이 이어서 칠해요.';
            return count < n ? `${count}칸을 칠했어요. 표에서 ${withParticle(names[k], '이')} 몇 명인지 다시 보세요.` : `${count}칸은 너무 많아요. 한 칸이 1명이에요. 표의 수를 다시 보세요.`;
        },
        steps: [
            { q: `표에서 ${withParticle(names[k], '은')} 몇 명일까요?`, pic: countTable(names, counts, sum(counts)), a: n, unit: '명', why: { [sum(counts)]: '합계예요. 그 이름 아래의 수를 읽어요.', _: `${names[k]} 바로 아래에 있는 수를 읽어요.` }, exp: `${n}명이에요.` },
            { q: '어느 칸부터 칠해야 할까요?', choices: ['맨 아래 칸', '맨 위 칸'], a: '맨 아래 칸', why: { _: '아래부터 쌓아야 높이를 견줄 수 있어요.' }, exp: `맨 아래부터 ${n}칸을 이어서 칠해요.` },
        ],
        exp: `한 칸이 1명이에요. 아래부터 ${n}칸을 빈칸 없이 칠해요.`,
    };
};
const height = (r) => {
    const { names, counts } = r.until(() => topic(r, 4, 8), (one) => Math.max(...one.counts) > 4);
    const most = Math.max(...counts);
    return {
        q: '이 표를 ○ 그래프로 나타내요. 위로 적어도 몇 칸이 있어야 할까요?', pic: countTable(names, counts, sum(counts)), a: most, unit: '칸',
        why: { [sum(counts)]: '합계만큼은 필요 없어요. 줄마다 따로 쌓아요.', [Math.min(...counts)]: '가장 적은 수만큼이면 많은 쪽을 다 그릴 수 없어요.', 4: '4는 종류의 수예요. 옆으로 필요한 칸이에요.', _: '학생 수가 가장 많은 것도 다 그릴 수 있어야 해요.' },
        steps: [
            { q: '학생 수가 가장 많은 것은 몇 명일까요?', a: most, unit: '명', why: { [sum(counts)]: '합계는 빼고 보세요.', _: '표에서 합계를 뺀 네 수를 견주어요.' }, exp: `가장 많은 수는 ${most}이에요.` },
            { q: '한 명에 ○를 1개 그려요. 한 칸에는 몇 명을 나타낼까요?', a: 1, unit: '명', why: { _: '한 칸에 ○ 하나, ○ 하나에 한 명이에요.' }, exp: `한 칸이 1명이니까 ${most}명은 ${most}칸이에요.` },
        ],
        exp: `가장 많은 ${most}명을 그리려면 위로 ${most}칸이 있어야 해요.`,
    };
};
const small = (label, icons, columns) => card(label, 116, 134, [
    ...icons.flatMap((icon, c) => [...range(5).map((i) => rect(10 + c * 32, 6 + (4 - i) * 20, 32, 20, 'white', 'thin')), ...columns[c].map((i) => circle(26 + c * 32, 16 + (4 - i) * 20, 7, 'none')), text(26 + c * 32, 119, icon, { size: 17 })]),
]);
const rightGraph = (r) => {
    const { title, names, counts } = r.until(() => topic(r, 3, 4), (one) => one.counts.some((n) => n > 1));
    const icons = SURVEYS.find(([one]) => one === title)[2].slice(0, 3);
    const good = counts.map((n) => range(n));
    const high = r.pick(range(3));
    const floating = good.map((column, c) => (c === high ? column.map((i) => i + 1) : column));
    const more = (high + 1) % 3;
    const wrongCount = good.map((column, c) => (c === more ? range(counts[c] + 1) : column));
    const list = r.shuffle([['good', good], ['floating', floating], ['count', wrongCount]]);
    const labels = ['가', '나', '다'];
    return {
        q: '표를 바르게 나타낸 그래프는 무엇일까요?', pic: countTable(names, counts, sum(counts)), choices: list.map(([, columns], i) => small(labels[i], icons, columns)), a: labels[list.findIndex(([kind]) => kind === 'good')],
        why: (answer) => (list[labels.indexOf(answer)]?.[0] === 'floating' ? '맨 아래 칸이 비어 있는 줄이 있어요. ○는 아래부터 채워요.' : '○의 수가 표와 다른 줄이 있어요. 줄마다 세어 견주어 보세요.'),
        steps: [
            { q: `${withParticle(names[more], '은')} ○가 몇 개여야 할까요?`, pic: countTable(names, counts, sum(counts)), a: counts[more], unit: '개', why: { _: '표에서 그 이름 아래의 수를 읽어요.' }, exp: `${counts[more]}명이니까 ○가 ${counts[more]}개예요.` },
            { q: '○는 어떻게 그려야 할까요?', choices: ['아래부터 빈칸 없이', '아무 칸에나'], a: '아래부터 빈칸 없이', why: { _: '높이만 보고도 많고 적음을 알 수 있어야 해요.' }, exp: '아래부터 빈칸 없이 그려야 높이를 견줄 수 있어요.' },
        ],
        exp: '○의 수가 표와 같고, 아래부터 빈칸 없이 채운 그래프예요.',
    };
};
const petGraph = (counts, opts) => graphPic(PETS[1], counts, { top: 5, ...opts });
const lesson2 = {
    warm: [missing],
    explore: {
        say: '강아지를 좋아하는 학생은 4명이에요. 한 칸이 1명이에요.', q: '맨 아래 칸부터 4칸을 칠해 보세요.', input: 'parts', places: 'exact', pic: petGraph([0, 3, 2, 1], { openCol: 0 }), a: range(4),
        why: (answer) => (answer.split(',').length === 4 ? '4칸은 맞아요. 맨 아래부터 빈칸 없이 이어서 칠해요.' : '한 칸이 1명이에요. 4명이면 몇 칸일까요?'), exp: '아래부터 4칸을 채우면 높이만 봐도 어느 것이 많은지 알 수 있어요.',
    },
    show: [
        { say: '표를 그래프로 바꿔 봐요. 강아지가 4명이에요.', pic: countTable(PETS[1], [4, 3, 2, 1], 10), eq: '○ 하나 = 학생 1명' },
        { say: '아래쪽에 이름을 쓰고, 왼쪽에 학생 수를 써요.', pic: petGraph([0, 0, 0, 0]), eq: '아래: 동물, 왼쪽: 학생 수' },
        { say: '강아지 줄에 ○를 아래부터 4개 그려요.', pic: petGraph([4, 0, 0, 0]), eq: '강아지 4명 → ○ 4개' },
        { say: '다른 줄도 아래부터 빈칸 없이 채워요.', pic: petGraph([4, 3, 2, 1]), eq: '아래부터, 빈칸 없이' },
        { say: '○ 대신 ×나 /를 그려도 돼요. 한 가지로만 그려요.', pic: petGraph([4, 3, 2, 1], { mark: '×' }), eq: '× 하나 = 학생 1명' },
    ],
    make: [paint, height, rightGraph],
    remember: '○ 하나가 1명이에요. 아래부터 빈칸 없이 채워요.',
};

// --- 3. 읽기
const distinct = (r) => r.until(() => topic(r, 4, 6), (one) => new Set(one.counts).size === 4);
const most = (r) => {
    const { title, names, counts } = distinct(r);
    const isMost = r.bool();
    const sorted = [...counts].sort((a, b) => (isMost ? b - a : a - b));
    const nth = r.int(0, 1);
    const right = names[counts.indexOf(sorted[nth])];
    const word = isMost ? '많은' : '적은';
    return {
        q: `좋아하는 학생이 ${nth ? '두 번째로' : '가장'} ${word} ${withParticle(likes(title), '은')} 무엇일까요?`, pic: graphPic(names, counts), choices: names, a: right,
        why: { [names[counts.indexOf(sorted[3])]]: `반대로 골랐어요. ○가 ${isMost ? '높이 쌓인' : '낮게 쌓인'} 줄을 찾아요.`, ...(nth && { [names[counts.indexOf(sorted[0])]]: `가장 ${word} 것이에요. 그다음을 찾아요.` }), _: '줄마다 ○가 어디까지 올라갔는지 견주어 보세요.' },
        steps: [
            { q: `○가 가장 ${isMost ? '높이' : '낮게'} 쌓인 줄은 무엇일까요?`, choices: names, a: names[counts.indexOf(sorted[0])], why: { _: '맨 위에 있는 ○의 높이를 견주어요.' }, exp: `${names[counts.indexOf(sorted[0])]} 줄이에요.` },
            { q: `그 줄은 몇 명일까요?`, a: sorted[0], unit: '명', why: { _: '맨 위 ○에서 왼쪽으로 가서 수를 읽어요.' }, exp: `${sorted[0]}명이 가장 ${isMost ? '많아요' : '적어요'}.${nth ? ` 두 번째는 ${sorted[1]}명인 줄이에요.` : ''}` },
        ],
        exp: `${withParticle(right, '은')} ${sorted[nth]}명이에요. ${nth ? '두 번째로' : '가장'} ${isMost ? '높아요' : '낮아요'}.`,
    };
};
const gap = (r) => {
    const { names, counts } = distinct(r);
    const [x, y] = r.until(() => [r.int(0, 3), r.int(0, 3)], ([a, b]) => counts[a] > counts[b]);
    const a = counts[x] - counts[y];
    return {
        q: `${withParticle(names[x], '을')} 좋아하는 학생은 ${withParticle(names[y], '을')} 좋아하는 학생보다 몇 명 더 많을까요?`, pic: graphPic(names, counts), a, unit: '명',
        why: { [counts[x]]: `${names[x]}의 학생 수예요. ${names[y]}보다 얼마나 더 많은지 구해요.`, [counts[y]]: `${names[y]}의 학생 수예요. 얼마나 다른지 구해요.`, [counts[x] + counts[y]]: '더했어요. 얼마나 더 많은지는 빼서 구해요.', _: '두 줄의 ○를 아래부터 짝지어 보세요. 남는 것이 차예요.' },
        steps: [
            { q: `${withParticle(names[x], '은')} 몇 명일까요?`, a: counts[x], unit: '명', why: { _: '그 줄의 ○를 세어 보세요.' }, exp: `${counts[x]}명이에요.` },
            { q: `${withParticle(names[y], '은')} 몇 명일까요?`, a: counts[y], unit: '명', why: { _: '그 줄의 ○를 세어 보세요.' }, exp: `${counts[y]}명이에요. 큰 수에서 작은 수를 빼요.` },
        ],
        exp: `${counts[x]} - ${counts[y]} = ${a}이라서 ${a}명 더 많아요.`,
    };
};
const know = (r) => {
    const { names, counts } = distinct(r);
    const total = sum(counts);
    const [x, y] = r.until(() => [r.int(0, 3), r.int(0, 3)], ([a, b]) => counts[a] > counts[b]);
    const [big, small4] = [names[counts.indexOf(Math.max(...counts))], names[counts.indexOf(Math.min(...counts))]];
    const right = r.shuffle([`${withParticle(big, '이')} 가장 많아요.`, `조사한 학생은 ${total}명이에요.`, `${withParticle(names[x], '이')} ${names[y]}보다 많아요.`]).slice(0, 2);
    const unknown = r.pick(['민지가 무엇을 골랐는지 알 수 있어요.', '학생들이 고른 까닭을 알 수 있어요.']);
    const wrong = `${withParticle(small4, '이')} 가장 많아요.`;
    return {
        q: '그래프를 보고 바르게 말한 것을 모두 고르세요.', pic: graphPic(names, counts), input: 'pick', choices: r.shuffle([...right, unknown, wrong]), a: right,
        why: (answer) => (answer.includes(unknown) ? '그래프에는 이름이나 까닭이 없어요. 몇 명인지만 알 수 있어요.' : answer.includes(wrong) ? `${withParticle(small4, '은')} ○가 가장 낮아요. 높이를 다시 보세요.` : '맞는 말이 하나 더 있어요. 나머지도 그래프에서 확인해 보세요.'),
        steps: [
            { q: '○가 가장 높이 쌓인 줄은 무엇일까요?', choices: names, a: big, why: { _: '맨 위 ○의 높이를 견주어요.' }, exp: `${withParticle(big, '이')} 가장 많아요.` },
            { q: '○는 모두 몇 개일까요?', a: total, unit: '개', why: { _: '줄마다 수를 읽어 모두 더해요.' }, exp: `${counts.join(' + ')} = ${total}이에요. 조사한 학생 수와 같아요.` },
            { q: '그래프에 학생의 이름이나 고른 까닭이 나와 있나요?', choices: ['나와 있어요', '나와 있지 않아요'], a: '나와 있지 않아요', why: { _: '그래프에 적힌 글자를 모두 읽어 보세요.' }, exp: '이름과 까닭은 처음 자료나 친구에게 물어봐야 알 수 있어요.' },
        ],
        exp: '그래프로는 많고 적음과 학생 수를 알 수 있어요.',
    };
};
const lesson3 = {
    warm: [height],
    explore: {
        say: '세지 말고 높이만 보세요.', q: '가장 많은 학생이 좋아하는 동물은 무엇일까요?', pic: graphPic(PETS[1], [3, 6, 2, 4]), choices: PETS[1], a: '고양이',
        why: { _: '○가 가장 높이 올라간 줄을 찾아보세요.' }, exp: '고양이 줄이 가장 높아요. 그래프는 한눈에 견주기 좋아요.',
    },
    show: [
        { say: '그래프는 높이를 보면 가장 많은 것을 바로 알 수 있어요.', pic: graphPic(PETS[1], [3, 6, 2, 4]), eq: '가장 높은 줄 → 가장 많아요' },
        { say: '○를 세거나 왼쪽 수를 읽으면 몇 명인지 알 수 있어요.', pic: graphPic(PETS[1], [3, 6, 2, 4]), eq: '고양이 6명' },
        { say: '두 줄의 차는 빼서 구해요. 고양이가 강아지보다 많아요.', pic: graphPic(PETS[1], [3, 6, 2, 4]), eq: '6 - 3 = 3명 더 많아요' },
        { say: '표는 종류마다의 수와 합계를 알기 쉬워요.', pic: countTable(PETS[1], [3, 6, 2, 4], 15), eq: '조사한 학생 15명' },
        { say: '누가 골랐는지, 왜 골랐는지는 표와 그래프에 없어요.', eq: '알 수 있는 것: 몇 명인지' },
    ],
    make: [most, gap, know],
    types: ['g2-read-graph:3'],
    remember: '표는 수와 합계를, 그래프는 많고 적음을 알기 쉬워요.',
};

export default [lesson1, lesson2, lesson3];
