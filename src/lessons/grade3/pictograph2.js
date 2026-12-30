import { card, circle, part, pic, range, rect, sum, text, withParticle } from '../kit.js';
import { listTable, pictograph, split, step } from './pics2.js';

const TOPICS = [['반별 모은 빈 병', ['1반', '2반', '3반', '4반'], '개'], ['좋아하는 운동별 학생 수', ['축구', '수영', '줄넘기', '야구'], '명'], ['요일별 빌린 책', ['월요일', '화요일', '수요일', '목요일'], '권'], ['농장별 딴 수박', ['해님', '달님', '별님', '구름'], '개']];
// What the names of a table are
const HEADS = { '반별 모은 빈 병': '반', '좋아하는 운동별 학생 수': '운동', '요일별 빌린 책': '요일' };
const value = (counts, us) => counts[0] * us[0] + counts[1] * us[1];
const be = (unit) => withParticle(unit, '이에요');

// --- 1. 읽기
const readOne = (r) => {
    const [title, names, unit] = r.pick(TOPICS);
    const us = r.pick([[10, 1], [100, 10]]);
    const rows = r.until(() => range(4).map(() => [r.int(1, 5), r.int(1, 6)]), (list) => new Set(list.map((c) => value(c, us))).size === 4);
    const at = r.until(() => r.int(0, 3), (i) => rows[i][0] !== rows[i][1] || rows.every((c) => c[0] === c[1]));
    const [big, small] = rows[at];
    const answer = value(rows[at], us);
    return {
        q: `그림그래프를 보고 ${withParticle(names[at], '은')} 몇 ${unit}인지 쓰세요.`, a: answer, unit, pic: pictograph(names, rows, us, unit, { title }),
        why: {
            [big + small]: '그림의 수만 세었어요. 큰 그림과 작은 그림은 나타내는 수가 달라요.', [value([small, big], us)]: '큰 그림과 작은 그림이 바뀌었어요. 위의 약속을 다시 보세요.', [big * us[0]]: '큰 그림만 세었어요. 작은 그림도 더해요.', [(big + small) * us[0]]: '모두 큰 그림으로 세었어요. 작은 그림은 따로 세어요.', [big * us[0] + small]: `작은 그림 하나는 1이 아니라 ${us[1]}이에요.`,
            _: `${names[at]}의 줄만 보고 큰 그림과 작은 그림을 따로 세어 보세요.`,
        },
        steps: [
            step(`${names[at]}의 큰 그림은 몇 개일까요?`, big, `${names[at]}의 줄에서 큰 동그라미만 세어요.`, `큰 그림 ${big}개는 ${big * us[0]}${be(unit)}.`, { unit: '개' }),
            step(`${names[at]}의 작은 그림은 몇 개일까요?`, small, `${names[at]}의 줄에서 작은 동그라미만 세어요.`, `작은 그림 ${small}개는 ${small * us[1]}${be(unit)}.`, { unit: '개' }),
            step(`모두 몇 ${unit}일까요?`, answer, '큰 그림의 수와 작은 그림의 수를 더해요.', `${big * us[0]} + ${small * us[1]} = ${answer}이에요.`, { eq: `${big * us[0]} + ${small * us[1]} = □`, unit }),
        ],
        exp: `큰 그림 ${big}개는 ${big * us[0]}, 작은 그림 ${small}개는 ${small * us[1]}이라서 ${answer}${be(unit)}.`,
    };
};
// The row with the most pictures is never the largest
const trickyRows = (r, us) => r.until(() => range(4).map(() => [r.int(1, 5), r.int(0, 7)]), (list) => {
    const [values, counts] = [list.map((c) => value(c, us)), list.map(sum)];
    const top = Math.max(...counts);
    return new Set(values).size === 4 && counts.filter((c) => c === top).length === 1 && counts.indexOf(top) !== values.indexOf(Math.max(...values));
});
const findMost = (r) => {
    const [title, names, unit] = r.pick(TOPICS);
    const us = r.pick([[10, 1], [100, 10]]);
    const rows = trickyRows(r, us);
    const values = rows.map((c) => value(c, us));
    const best = values.indexOf(Math.max(...values));
    const many = rows.map(sum).indexOf(Math.max(...rows.map(sum)));
    const most = Math.max(...rows.map(([b]) => b));
    const isTie = rows.filter(([b]) => b === most).length > 1;
    return {
        q: '수가 가장 많은 것은 어느 것일까요?', choices: names, a: names[best], pic: pictograph(names, rows, us, unit, { title }),
        why: Object.fromEntries(names.map((name, i) => [name, i === many ? '그림은 가장 많지만 작은 그림이 많아요. 큰 그림의 수부터 견주어요.' : rows[i][0] === most ? '큰 그림의 수는 같아요. 이제 작은 그림의 수를 견주어요.' : '큰 그림이 더 많은 줄이 있어요. 큰 그림부터 다시 세어 보세요.'])),
        steps: [
            step('큰 그림이 가장 많은 줄에는 큰 그림이 몇 개 있을까요?', most, '줄마다 큰 동그라미만 세어요.', isTie ? `큰 그림이 ${most}개인 줄이 여러 개예요. 작은 그림도 견주어요.` : `큰 그림이 ${most}개인 줄은 ${names[best]}뿐이에요.`, { unit: '개' }),
            step(`${withParticle(names[best], '은')} 몇 ${unit}일까요?`, values[best], `큰 그림은 ${us[0]}, 작은 그림은 ${us[1]}이에요.`, `${values[best]}${withParticle(unit, '으로')} 가장 많아요.`, { unit }),
        ],
        exp: `${names.map((name, i) => `${name} ${values[i]}`).join(', ')}이라서 ${withParticle(names[best], '이')} 가장 많아요.`,
    };
};
const FRUITS = ['사과', '포도', '딸기', '귤'];
const fruitRows = [[2, 3], [1, 7], [3, 1], [2, 0]];
const lesson1 = {
    warm: [{ q: '10이 3개, 1이 4개이면 얼마일까요?', a: 34, why: { 7: '개수만 더했어요. 10이 3개이면 30이에요.', 43: '자리가 바뀌었어요. 10이 3개예요.', _: '10이 3개이면 30이에요. 거기에 4를 더해요.' }, exp: '30과 4를 더해 34예요.' }],
    explore: {
        say: '큰 그림은 10명, 작은 그림은 1명이에요. 그림을 세어 보세요.', q: '사과를 좋아하는 학생은 몇 명일까요?', pic: pictograph(FRUITS, fruitRows, [10, 1], '명', { title: '좋아하는 과일별 학생 수' }), a: 23, unit: '명',
        why: { 5: '그림의 수를 세었어요. 큰 그림 하나는 10명이에요.', 32: '큰 그림이 2개, 작은 그림이 3개예요. 바꾸어 읽지 않았나요?', 20: '작은 그림도 세어요.', _: '사과 줄에서 큰 그림과 작은 그림을 따로 세어 보세요.' }, exp: '큰 그림 2개는 20명, 작은 그림 3개는 3명이라 23명이에요.',
    },
    show: [
        { say: '조사한 수를 그림으로 나타낸 그래프를 그림그래프라고 해요.', pic: pictograph(FRUITS, fruitRows, [10, 1], '명', { title: '좋아하는 과일별 학생 수' }), eq: '그림그래프' },
        { say: '먼저 위의 약속을 봐요. 큰 그림은 10명, 작은 그림은 1명이에요.', pic: pictograph(['사과'], [[2, 3]], [10, 1], '명'), eq: '큰 그림 10, 작은 그림 1' },
        { say: '큰 그림 2개는 20명, 작은 그림 3개는 3명이에요. 더하면 23명이에요.', pic: pictograph(['사과'], [[2, 3]], [10, 1], '명'), eq: '20 + 3 = 23' },
        { say: '포도는 그림이 8개, 딸기는 4개예요. 그런데 포도는 17명, 딸기는 31명이에요.', pic: pictograph(['포도', '딸기'], [[1, 7], [3, 1]], [10, 1], '명'), eq: '17 < 31' },
        { say: '그림이 많다고 수가 큰 것은 아니에요. 큰 그림의 수부터 견주어요.', pic: pictograph(FRUITS, fruitRows, [10, 1], '명'), eq: '큰 그림 → 작은 그림' },
    ],
    make: [readOne, findMost],
    types: ['g3-read-pictograph:1', 'g3-read-pictograph:2'],
    remember: '그림이 나타내는 수를 먼저 보고, 큰 그림과 작은 그림을 따로 세어 더해요.',
};

// --- 2. 그리기
const UNIT_SIZES = [11, 6];
const countBoard = (name, us, unit) => ({
    ...pic(330, 116, [
        rect(6, 6, 78, 42, 'soft'), rect(6, 48, 78, 58, 'soft'), text(45, 78, name, { size: 15 }),
        us.map((u, i) => [rect(84 + i * 120, 6, 120, 42, 'soft'), circle(108 + i * 120, 27, UNIT_SIZES[i], ['c', 'a'][i]), text(126 + i * 120, 28, `${u}${unit}`, { size: 15, anchor: 'start' }), part(i, rect(84 + i * 120, 48, 120, 58, 'white'), `${u}${unit} 그림의 수`)]),
    ]),
    max: 9,
});
const howMany = (r) => {
    const [title, names, unit] = r.pick(TOPICS);
    const us = r.pick([[10, 1], [100, 10]]);
    const [big, small] = r.until(() => [r.int(1, 6), r.int(1, 8)], ([x, y]) => x !== y);
    const [name, total] = [r.pick(names), value([big, small], us)];
    return {
        q: `‘${title}’ 그림그래프를 그려요. ${withParticle(name, '은')} ${total}${be(unit)}. 그림을 몇 개씩 그릴까요?`, input: 'heights', a: [big, small], pic: countBoard(name, us, unit),
        why: {
            [`${small},${big}`]: '큰 그림과 작은 그림의 수가 바뀌었어요. 큰 그림은 큰 수를 나타내요.', [`${big},0`]: `큰 그림은 맞아요. 남은 ${small * us[1]}${withParticle(unit, '을')} 작은 그림으로 그려요.`, [`0,${small}`]: '큰 그림도 그려야 해요.',
            _: `${total}에 ${us[0]}이 몇 번 들어가는지, 남은 수에 ${us[1]}이 몇 번 들어가는지 보세요.`,
        },
        steps: [
            step(`${total}에는 ${us[0]}이 몇 번 들어 있을까요?`, big, `${us[0] === 100 ? '백' : '십'}의 자리 숫자를 보세요.`, `${big}번이니 큰 그림을 ${big}개 그려요.`, { unit: '번' }),
            step(`${big * us[0]}을 빼고 남은 수에는 ${us[1]}이 몇 번 들어 있을까요?`, small, `남은 수는 ${small * us[1]}이에요.`, `${small}번이니 작은 그림을 ${small}개 그려요.`, { unit: '번' }),
        ],
        exp: `${total}은 ${big * us[0]}과 ${small * us[1]}이에요. 큰 그림 ${big}개, 작은 그림 ${small}개예요.`,
    };
};
const rowCard = (label, [big, small]) => {
    let x = 6;
    return card(label, 200, 34, [rect(1, 1, 198, 32, 'white', 'thin'), [big, small].flatMap((k, i) => range(k).map(() => { x += UNIT_SIZES[i] * 2 + 3; return circle(x - UNIT_SIZES[i] - 3, 17, UNIT_SIZES[i], ['c', 'a'][i]); }))]);
};
const rightRow = (r) => {
    const [, names, unit] = r.pick(TOPICS);
    const us = r.pick([[10, 1], [100, 10]]);
    const [big, small] = r.until(() => [r.int(2, 4), r.int(2, 5)], ([x, y]) => x !== y);
    const total = value([big, small], us);
    const name = r.pick(names);
    const list = r.shuffle([[[big, small], ''], [[small, big], '큰 그림과 작은 그림의 수가 바뀌었어요. 약속을 다시 보세요.'], [[big + 1, small], '큰 그림이 하나 많아요. 큰 그림이 나타내는 수를 세어 보세요.'], [[big, small + 1], '작은 그림이 하나 많아요. 작은 그림을 다시 세어 보세요.']]);
    const labels = ['가', '나', '다', '라'];
    const at = list.findIndex(([, wrong]) => !wrong);
    return {
        q: `${name} ${total}${withParticle(unit, '을')} 바르게 나타낸 것은 어느 것일까요?`, choices: list.map(([counts], i) => rowCard(labels[i], counts)), a: labels[at],
        pic: pic(330, 36, [circle(60, 18, 11, 'c'), text(80, 19, `큰 그림 ${us[0]}${unit}`, { size: 14, anchor: 'start' }), circle(206, 18, 6, 'a'), text(220, 19, `작은 그림 ${us[1]}${unit}`, { size: 14, anchor: 'start' })]),
        why: Object.fromEntries(list.flatMap(([, wrong], i) => (wrong ? [[labels[i], wrong]] : []))),
        steps: [
            step(`${total}${withParticle(unit, '을')} 나타내려면 큰 그림은 몇 개일까요?`, big, `${total}에 ${us[0]}이 몇 번 들어가나요?`, `큰 그림 ${big}개는 ${big * us[0]}${be(unit)}.`, { unit: '개' }),
            step('작은 그림은 몇 개일까요?', small, `${big * us[0]}을 빼고 남은 수를 보세요.`, `큰 그림 ${big}개, 작은 그림 ${small}개인 것을 찾으면 ${labels[at]}예요.`, { unit: '개' }),
        ],
        exp: `큰 그림 ${big}개와 작은 그림 ${small}개로 나타낸 ${labels[at]}예요.`,
    };
};
const PETS = ['강아지', '고양이', '토끼'];
const lesson2 = {
    warm: [readOne],
    explore: {
        say: '26명을 그림으로 나타내 볼까요? 큰 그림은 10명, 작은 그림은 1명이에요.', q: '그림을 몇 개씩 그리면 될까요?', input: 'heights', a: [2, 6], pic: countBoard('강아지', [10, 1], '명'),
        why: { '6,2': '큰 그림 6개이면 60명이에요. 두 수를 바꾸어 보세요.', '2,0': '20명까지 그렸어요. 남은 6명도 그려요.', _: '26은 10이 몇 개, 1이 몇 개인 수일까요?' }, exp: '10명 그림 2개와 1명 그림 6개를 그려요.',
    },
    show: [
        { say: '학생들에게 좋아하는 동물을 물어보고 표로 정리했어요. 이제 그림그래프로 나타내요.', pic: listTable(PETS, [26, 31, 14], '명', '동물'), eq: '조사하기 → 표 → 그림그래프' },
        { say: '먼저 큰 그림과 작은 그림이 얼마를 나타낼지 정해요. 10명과 1명으로 할게요.', pic: listTable(PETS, [26, 31, 14], '명', '동물'), eq: '큰 그림 10명, 작은 그림 1명' },
        { say: '26은 10이 2개이니 큰 그림을 2개 그려요.', pic: pictograph(PETS, [[2, 0], [0, 0], [0, 0]], [10, 1], '명'), eq: '26 → 큰 그림 2개' },
        { say: '남은 6명은 작은 그림 6개로 그려요.', pic: pictograph(PETS, [[2, 6], [0, 0], [0, 0]], [10, 1], '명'), eq: '26 → 작은 그림 6개' },
        { say: '다른 줄도 같은 방법으로 그리고, 알맞은 제목을 붙이면 끝이에요.', pic: pictograph(PETS, [[2, 6], [3, 1], [1, 4]], [10, 1], '명', { title: '좋아하는 동물별 학생 수' }), eq: '31 → 3개, 1개   14 → 1개, 4개' },
        { say: '다 그린 뒤에는 그림이 나타내는 수를 더해 표와 같은지 확인해요.', pic: listTable(PETS, [26, 31, 14], '명', '동물'), eq: '20 + 6 = 26' },
    ],
    make: [howMany, rightRow],
    types: ['g3-missing-pictograph:3'],
    remember: '큰 단위가 몇 번 들어가는지 먼저 보고, 남은 수를 작은 그림으로 그려요.',
};

// --- 3. 단위와 해석
const pickUnits = (r) => {
    const [title, names, unit] = r.pick(TOPICS.slice(0, 3));
    const isBig = r.bool();
    const k = isBig ? 10 : 1;
    const values = r.until(() => range(3).map(() => r.int(12, 48) * k), (list) => new Set(list).size === 3 && list.every((v) => (v / k) % 10));
    const most = Math.max(...values);
    const name = (us) => `${us[0]}${withParticle(unit, '과')} ${us[1]}${unit}`;
    const [right, tooBig, tooSmall] = isBig ? [[100, 10], [1000, 100], [10, 1]] : [[10, 1], [100, 10], [5, 1]];
    const count = (us) => sum(split(most, us));
    return {
        q: `‘${title}’ 그림그래프를 그려요. 그림을 되도록 적게 그리려면 큰 그림과 작은 그림을 얼마로 하면 좋을까요?`.replace('그림그래프를 그려요. 그림을', '그래프를 그려요. 그림을'), choices: r.shuffle([right, tooBig, tooSmall].map(name)), a: name(right), pic: listTable(names.slice(0, 3), values, unit, HEADS[title]),
        why: { [name(tooBig)]: `수에 ${isBig ? '십의 자리' : '일의 자리'}가 있어요. ${tooBig[1]}${unit} 그림으로는 정확히 나타낼 수 없어요.`, [name(tooSmall)]: `나타낼 수는 있지만 ${most}${withParticle(unit, '을')} 그릴 때 그림이 ${count(tooSmall)}개나 필요해요.` },
        steps: [
            step(`가장 큰 수 ${most}에는 ${right[0]}이 몇 번 들어 있을까요?`, Math.floor(most / right[0]), `${isBig ? '백' : '십'}의 자리 숫자를 보세요.`, `${Math.floor(most / right[0])}번이니 큰 그림 ${Math.floor(most / right[0])}개면 돼요.`, { unit: '번' }),
            step(`${Math.floor(most / right[0]) * right[0]}을 빼고 남은 수를 정확히 나타내려면 작은 그림은 얼마여야 할까요?`, `${right[1]}${unit}`, `남은 수는 ${most % right[0]}이에요. 딱 맞게 그릴 수 있는 것을 골라요.`, `남은 ${most % right[0]}은 ${right[1]}${unit} 그림 ${(most % right[0]) / right[1]}개예요. 그래서 ${name(right)}이 좋아요.`.replace(/(명|권|개)이 좋/, (all, u) => `${withParticle(u, '이')} 좋`), { choices: [`${right[1]}${unit}`, `${right[0]}${unit}`] }),
        ],
        exp: `${name(right)}이면 ${withParticle(`${most}${unit}`, '을')} 그림 ${count(right)}개로 정확히 나타낼 수 있어요.`.replace(/(명|권|개)이면/, (all, u) => `${withParticle(u, '이')}면`.replace('가면', '면')),
    };
};
const difference = (r) => {
    const [title, names, unit] = r.pick(TOPICS);
    const us = [10, 1];
    const rows = trickyRows(r, us);
    const values = rows.map((c) => value(c, us));
    const [top, low] = [Math.max(...values), Math.min(...values)];
    const [best, least] = [names[values.indexOf(top)], names[values.indexOf(low)]];
    const answer = top - low;
    return {
        q: `가장 많은 것은 가장 적은 것보다 몇 ${unit} 더 많을까요?`, a: answer, unit, pic: pictograph(names, rows, us, unit, { title }),
        why: {
            [top]: '가장 많은 것의 수예요. 가장 적은 것과의 차를 구해요.', [low]: '가장 적은 것의 수예요. 가장 많은 것과의 차를 구해요.', [top + low]: '더했어요. 얼마나 더 많은지는 빼서 구해요.', [Math.abs(sum(rows[values.indexOf(top)]) - sum(rows[values.indexOf(low)]))]: '그림의 수를 견준 것 같아요. 그림이 나타내는 수로 계산해요.',
            _: '가장 많은 것과 가장 적은 것의 수를 먼저 구하고 빼요.',
        },
        steps: [
            step(`가장 많은 것은 ${withParticle(best, '이에요')}. 몇 ${unit}일까요?`, top, '큰 그림은 10, 작은 그림은 1이에요.', `${withParticle(best, '은')} ${top}${be(unit)}.`, { unit }),
            step(`가장 적은 것은 ${withParticle(least, '이에요')}. 몇 ${unit}일까요?`, low, '큰 그림은 10, 작은 그림은 1이에요.', `${withParticle(least, '은')} ${low}${be(unit)}.`, { unit }),
            step(`몇 ${unit} 더 많을까요?`, answer, '큰 수에서 작은 수를 빼요.', `${top} - ${low} = ${answer}이에요.`, { eq: `${top} - ${low} = □`, unit }),
        ],
        exp: `${best} ${top}, ${least} ${low}이니 ${top} - ${low} = ${answer}이에요.`,
    };
};
const TOWNS = ['가 마을', '나 마을', '다 마을'];
const lesson3 = {
    warm: [howMany],
    explore: {
        say: '240명을 10명 그림으로만 그리면 어떨까요?', q: '10명 그림을 몇 개 그려야 할까요?', pic: pic(330, 66, range(24).map((i) => circle(24 + (i % 12) * 25, 18 + Math.floor(i / 12) * 28, 10, 'a'))), a: 24, unit: '개',
        why: { 6: '2와 4를 더했어요. 240에는 10이 몇 번 들어갈까요?', 240: '1명 그림일 때의 수예요. 그림 하나가 10명이에요.', _: '100명은 10명 그림 10개예요. 200명, 240명은 몇 개일까요?' }, exp: '24개나 그려야 해요. 100명 그림도 쓰면 훨씬 편해요.',
    },
    show: [
        { say: '마을별 학생 수예요. 수가 백을 넘어요.', pic: listTable(TOWNS, [240, 310, 150], '명', '마을'), eq: '240, 310, 150' },
        { say: '100명과 10명 그림을 쓰면 240명은 그림 6개로 나타낼 수 있어요.', pic: pictograph(TOWNS, [[2, 4], [3, 1], [1, 5]], [100, 10], '명', { title: '마을별 학생 수' }), eq: '240 → 큰 그림 2개, 작은 그림 4개' },
        { say: '1000명과 100명 그림이라면 240명의 40명을 정확히 나타낼 수 없어요.', eq: '240 → 200과 40' },
        { say: '그래프를 보면 나 마을에 학생이 가장 많고, 다 마을에 가장 적어요.', pic: pictograph(TOWNS, [[2, 4], [3, 1], [1, 5]], [100, 10], '명', { title: '마을별 학생 수' }), eq: '310 - 150 = 160' },
        { say: '그래프로 많고 적음은 알 수 있지만, 왜 그런지 까닭은 알 수 없어요.', pic: pictograph(TOWNS, [[2, 4], [3, 1], [1, 5]], [100, 10], '명', { title: '마을별 학생 수' }) },
    ],
    make: [pickUnits, difference],
    types: ['g3-unit-pictograph:2', 'g3-missing-pictograph:4'],
    remember: '수를 정확히 나타내면서 그림이 적게 드는 단위를 골라요.',
};

export default [lesson1, lesson2, lesson3];
