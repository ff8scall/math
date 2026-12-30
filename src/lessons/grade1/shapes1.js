import { arrow, card, circle, line, pic, poly, text, withParticle } from '../kit.js';
import { NAMES, SOLIDS, THINGS, VARIANTS, emojiCard, kindOf, solidAt, step, variantAt, whys } from './pics1.js';
import { more } from './counting1.js';

const YES = ['있어요', '없어요'];
const LOOKS = ['뾰족한 곳이 있어요.', '위와 아래는 평평하고 옆은 둥글어요.', '모든 곳이 둥글어요.'];
// The three shapes side by side, named 가, 나, 다
const three = (kinds, names = NAMES) => pic(340, 134, kinds.flatMap((k, i) => [...variantAt(VARIANTS[k][0], i * 113 + 2), text(57 + i * 113, 122, names[i], { size: 16, bold: true })]));

// --- 1. 상자, 둥근기둥, 공 모양 찾기
const nameShape = (r) => {
    const k = r.int(0, 2);
    const [icon, name] = r.pick(THINGS[k]);
    const kinds = r.shuffle([0, 1, 2]);
    return {
        q: `${withParticle(name, '은')} 어떤 모양일까요?`, pic: pic(220, 120, [text(110, 60, icon, { size: 84 })], { px: 220 }), choices: SOLIDS, a: SOLIDS[k],
        why: {
            [SOLIDS[0]]: '상자 모양은 뾰족한 곳이 있어요. 둥근 곳이 있는지 보세요.',
            [SOLIDS[1]]: k === 0 ? '둥근기둥 모양은 옆이 둥글어요. 옆을 다시 보세요.' : '둥근기둥 모양은 평평한 곳도 있어요. 평평한 곳을 찾아보세요.',
            [SOLIDS[2]]: '공 모양은 평평한 곳이 없어요. 평평한 곳을 찾아보세요.',
        },
        steps: [
            step('뾰족한 곳이 있나요?', k === 0 ? '있어요' : '없어요', '손으로 만지면 콕 찔릴 곳을 찾아요.', k === 0 ? '뾰족한 곳이 있어요.' : '뾰족한 곳이 없어요.', { choices: YES }),
            step('평평한 곳이 있나요?', k === 2 ? '없어요' : '있어요', '책상에 딱 붙는 곳이 평평한 곳이에요.', k === 2 ? '평평한 곳이 없어요.' : '평평한 곳이 있어요.', { choices: YES }),
            step(`${name}처럼 생긴 것은 어느 것일까요?`, NAMES[kinds.indexOf(k)], LOOKS[k], `${withParticle(SOLIDS[k], '이에요')}.`, { choices: NAMES.slice(0, 3), pic: three(kinds) }),
        ],
        exp: `${LOOKS[k]} ${withParticle(SOLIDS[k], '이에요')}.`,
    };
};
const oddOne = (r) => {
    const k = r.int(0, 2);
    const other = r.pick([0, 1, 2].filter((v) => v !== k));
    const shapes = r.shuffle([...r.shuffle(VARIANTS[k]).slice(0, 3), r.pick(VARIANTS[other])]);
    const at = shapes.findIndex(([kind]) => kindOf(kind) === other);
    const a = NAMES[at];
    const all = pic(340, 118, shapes.flatMap((shape, i) => { const [kind, x, y, w, h] = shape; return [...solidAt(kind, i * 85 + x * 0.76, y * 0.76, w * 0.76, h * 0.76), text(i * 85 + 42, 104, NAMES[i], { size: 16, bold: true })]; }));
    return {
        q: '모양이 다른 하나는 어느 것일까요?', choices: shapes.map((shape, i) => card(NAMES[i], 110, 110, variantAt(shape))), a,
        why: { _: '크기나 놓인 방향은 달라도 돼요. 둥근 곳과 평평한 곳을 보세요.' },
        steps: [
            step('가장 많은 모양은 어떤 모양일까요?', SOLIDS[k], `셋은 같은 모양이에요. ${LOOKS[k]}`, `셋이 ${withParticle(SOLIDS[k], '이에요')}.`, { choices: SOLIDS, pic: all }),
            step(`${withParticle(SOLIDS[k], '이')} 아닌 것은 어느 것일까요?`, a, LOOKS[other], `${withParticle(a, '은')} ${withParticle(SOLIDS[other], '이에요')}.`, { choices: NAMES.slice(0, 4), pic: all }),
        ],
        exp: `${withParticle(a, '은')} ${SOLIDS[other]}, 나머지는 ${withParticle(SOLIDS[k], '이에요')}.`,
    };
};
const withThings = (k, icons) => pic(330, 116, [...variantAt(VARIANTS[k][0]), ...icons.map((icon, i) => text(155 + i * 66, 62, icon, { size: 48 }))]);
const lesson1 = {
    warm: [more],
    explore: {
        say: '축구공을 떠올려 보세요. 모든 곳이 둥글어요.', q: '축구공과 같은 모양을 모두 찾아보세요.', input: 'pick',
        choices: [emojiCard('가', '🏀'), emojiCard('나', '📦'), emojiCard('다', '🥫'), emojiCard('라', '⚾')], a: ['가', '라'],
        why: (key) => (/나|다/.test(key) ? '평평한 곳이 있는 것은 빼요. 모두 둥근 것만 찾아요.' : '하나 더 있어요. 모든 곳이 둥근 것을 찾아요.'), exp: '농구공과 야구공은 모든 곳이 둥글어요.',
    },
    show: [
        { say: '상자 모양이에요. 평평하고 뾰족한 곳이 있어요.', pic: withThings(0, ['📦', '🎁']), eq: '상자 모양' },
        { say: '둥근기둥 모양이에요. 위아래는 평평하고 옆은 둥글어요.', pic: withThings(1, ['🥫', '🥁']), eq: '둥근기둥 모양' },
        { say: '공 모양이에요. 모든 곳이 둥글어요.', pic: withThings(2, ['⚽', '🏀']), eq: '공 모양' },
        { say: '누워 있어도, 크기가 달라도 둥근기둥 모양이에요.', pic: pic(340, 112, [0, 1, 2].flatMap((i) => variantAt(VARIANTS[1][i], i * 113 + 2))), eq: '모두 둥근기둥 모양' },
        { say: '길쭉해도, 납작해도 상자 모양이에요.', pic: pic(340, 112, [0, 1, 2].flatMap((i) => variantAt(VARIANTS[0][i], i * 113 + 2))), eq: '모두 상자 모양' },
    ],
    make: [nameShape, oddOne],
    types: ['g1-same-solid:1', 'g1-same-solid:3'],
    remember: '평평한 곳과 둥근 곳을 보면 모양을 알 수 있어요.',
};

// --- 2. 굴리기와 쌓기
// [question, shape that fits, why it is so, what to say about a box, a can and a ball]
const TRIALS = [
    ['쌓을 수 있지만 굴러가지 않는 것은 어느 것일까요?', 0, '모든 곳이 평평해서 쌓을 수 있고 굴러가지 않아요.', ['', '둥근기둥 모양은 눕히면 굴러가요.', '공 모양은 평평한 곳이 없어요. 쌓을 수 있을까요?']],
    ['어느 쪽으로도 잘 굴러가는 것은 어느 것일까요?', 2, '모든 곳이 둥글어서 어느 쪽으로도 굴러가요.', ['상자 모양은 모든 곳이 평평해요. 굴러갈까요?', '둥근기둥 모양은 세우면 굴러가지 않아요.', '']],
    ['쌓을 수 없는 것은 어느 것일까요?', 2, '평평한 곳이 없어서 쌓을 수 없어요.', ['상자 모양은 모든 곳이 평평해요. 쌓을 수 있어요.', '둥근기둥 모양은 세우면 쌓을 수 있어요.', '']],
    ['세우면 쌓을 수 있고 눕히면 굴러가는 것은 어느 것일까요?', 1, '위아래는 평평하고 옆은 둥글어요.', ['상자 모양은 모든 곳이 평평해요. 굴러갈까요?', '', '공 모양은 평평한 곳이 없어요. 쌓을 수 있을까요?']],
];
const trial = (r) => {
    const [q, k, reason, about] = r.pick(TRIALS);
    const shapes = r.shuffle([0, 1, 2]).map((kind) => r.pick(VARIANTS[kind].filter(([v]) => v !== 3)));
    const a = NAMES[shapes.findIndex(([kind]) => kind === k)];
    return {
        q, choices: shapes.map((shape, i) => card(NAMES[i], 110, 110, variantAt(shape))), a,
        why: Object.fromEntries(shapes.map(([kind], i) => [NAMES[i], about[kind]]).filter(([, words]) => words)),
        steps: [
            step('찾는 모양에 평평한 곳이 있을까요?', k === 2 ? '없어요' : '있어요', '쌓으려면 평평한 곳이 있어야 해요.', k === 2 ? '평평한 곳이 없는 모양이에요.' : '평평한 곳이 있는 모양이에요.', { choices: YES, pic: three([0, 1, 2], ['상자', '둥근기둥', '공']) }),
            step('찾는 모양에 둥근 곳이 있을까요?', k === 0 ? '없어요' : '있어요', '굴러가려면 둥근 곳이 있어야 해요.', k === 0 ? '둥근 곳이 없는 모양이에요.' : '둥근 곳이 있는 모양이에요.', { choices: YES, pic: three([0, 1, 2], ['상자', '둥근기둥', '공']) }),
            step('그럼 어떤 모양일까요?', SOLIDS[k], '평평한 곳과 둥근 곳을 하나씩 살펴보세요.', `${withParticle(SOLIDS[k], '이에요')}.`, { choices: SOLIDS, pic: three([0, 1, 2], ['상자', '둥근기둥', '공']) }),
        ],
        exp: reason,
    };
};
const sortOut = (r) => {
    const isStack = r.bool();
    const none = isStack ? 2 : 0;
    const good = r.shuffle([...r.shuffle(THINGS[1]).slice(0, 1), ...r.shuffle(THINGS[isStack ? 0 : 2]).slice(0, 1)]);
    const items = r.shuffle([...good, ...r.shuffle(THINGS[none]).slice(0, 2)]);
    const a = NAMES.slice(0, 4).filter((_, i) => good.includes(items[i]));
    const can = NAMES[items.findIndex((one) => THINGS[1].includes(one))];
    return {
        q: isStack ? '쌓을 수 있는 것을 모두 고르세요.' : '굴러갈 수 있는 것을 모두 고르세요.', input: 'pick', choices: items.map(([icon], i) => emojiCard(NAMES[i], icon)), a,
        why: (key) => {
            const got = key.split(',');
            if (got.some((one) => !a.includes(one))) return isStack ? '평평한 곳이 없으면 쌓을 수 없어요. 그런 것은 빼요.' : '둥근 곳이 없으면 굴러가지 않아요. 그런 것은 빼요.';
            if (!got.includes(can)) return isStack ? '하나 더 있어요. 세우면 쌓을 수 있는 것을 찾아요.' : '하나 더 있어요. 눕히면 굴러가는 것을 찾아요.';
            return '하나 더 있어요. 천천히 찾아보세요.';
        },
        steps: [
            step(isStack ? '쌓으려면 어떤 곳이 있어야 할까요?' : '굴러가려면 어떤 곳이 있어야 할까요?', isStack ? '평평한 곳' : '둥근 곳', isStack ? '흔들리지 않게 딱 붙는 곳이에요.' : '바퀴를 떠올려 보세요.', isStack ? '평평한 곳이 있어야 쌓을 수 있어요.' : '둥근 곳이 있어야 굴러가요.', { choices: ['평평한 곳', '둥근 곳'], pic: three([0, 1, 2], ['상자', '둥근기둥', '공']) }),
            step(`${isStack ? '평평한' : '둥근'} 곳이 없는 모양은 어떤 모양일까요?`, SOLIDS[none], '세 모양을 하나씩 살펴보세요.', `${withParticle(SOLIDS[none], '은')} 빼고 골라요.`, { choices: SOLIDS, pic: three([0, 1, 2], ['상자', '둥근기둥', '공']) }),
        ],
        exp: `${good.map(([, name]) => name).join(', ')}. ${isStack ? '평평한 곳이 있어서 쌓을 수 있어요.' : '둥근 곳이 있어서 굴러갈 수 있어요.'}`,
    };
};
// A slope with a box that stays and a ball that rolls. k: how far it is, 0 to 3
const slope = (k) => {
    const at = (t) => [50 + 210 * t, 54 + 96 * t];
    const [bx, by] = at(0.12);
    const [ux, uy] = [0.909, 0.416]; // along the slope
    const corner = (a, b) => [bx + a * ux + b * uy, by + a * uy - b * ux];
    const [cx, cy] = at([0.38, 0.6, 0.82, 1][k]);
    return pic(330, 172, [
        poly([[36, 48], [36, 164], [290, 164]], 'b'), line(20, 164, 322, 164),
        poly([corner(0, 0), corner(36, 0), corner(36, 36), corner(0, 36)], 'a'), line(...corner(18, 0), ...corner(18, 36), 'thin'),
        circle(cx + (k === 3 ? 40 : 18 * uy), k === 3 ? 146 : cy - 18 * ux, 18, 'white'), line(cx + (k === 3 ? 40 : 18 * uy) - 12, (k === 3 ? 146 : cy - 18 * ux) - (k % 2 ? 10 : -10), cx + (k === 3 ? 40 : 18 * uy) + 12, (k === 3 ? 146 : cy - 18 * ux) + (k % 2 ? 10 : -10), 'thin'),
    ]);
};
const lesson2 = {
    warm: [nameShape],
    explore: {
        say: '비탈에 상자와 공을 놓았어요. 밀어 보세요.', q: '데굴데굴 굴러간 것은 어느 것일까요?',
        tap: { label: '밀어 보기', n: 3, pic: slope }, choices: ['상자', '공'], a: '공', why: { 상자: '상자는 그대로 있어요. 아래로 내려온 것을 보세요.' }, exp: '공은 둥글어서 굴러가요.',
    },
    show: [
        { say: '공 모양은 둥글어서 잘 굴러가요. 쌓을 수는 없어요.', pic: pic(330, 112, [...solidAt(2, 30, 40, 60, 60), ...arrow(104, 70, 176, 70, 'bold'), ...solidAt(2, 200, 40, 60, 60), line(16, 101, 314, 101)]) },
        { say: '상자 모양은 평평해서 잘 쌓을 수 있어요.', pic: pic(330, 172, [...solidAt(0, 108, 106, 92, 60), ...solidAt(0, 114, 57, 80, 58), ...solidAt(0, 120, 9, 70, 56)]) },
        { say: '둥근기둥 모양은 세우면 쌓을 수 있어요.', pic: pic(330, 172, [...solidAt(1, 115, 110, 100, 58), ...solidAt(1, 115, 62, 100, 58), ...solidAt(1, 115, 14, 100, 58)]) },
        { say: '둥근기둥 모양을 눕히면 굴러가요.', pic: pic(330, 130, [...solidAt(3, 20, 8, 104, 58), ...arrow(140, 50, 186, 76, 'bold'), ...solidAt(3, 200, 62, 104, 58)]) },
        { say: '평평한 곳으로 쌓고, 둥근 곳으로 굴려요.', pic: three([0, 1, 2], ['쌓기', '쌓기, 굴리기', '굴리기']) },
    ],
    make: [trial, sortOut],
    types: ['g1-solid-clue:2'],
    remember: '평평하면 쌓을 수 있고 둥글면 굴러가요.',
};

// --- 3. 모양으로 만든 것
// Places [x, y, w, h, shapes that may stand there]
const BUILDS = [
    ['기차', 330, 168, [[14, 62, 92, 58, [0, 3]], [120, 62, 92, 58, [0, 3]], [226, 62, 92, 58, [0, 3]], [24, 122, 34, 34, [2]], [66, 122, 34, 34, [2]], [130, 122, 34, 34, [2]], [172, 122, 34, 34, [2]], [236, 122, 34, 34, [2]], [278, 122, 34, 34, [2]], [36, 12, 46, 48, [0, 1]], [142, 12, 46, 48, [0, 1]], [248, 12, 46, 48, [0, 1]]]],
    ['성', 330, 200, [[24, 132, 84, 62, [0, 1]], [122, 132, 84, 62, [0, 1]], [220, 132, 84, 62, [0, 1]], [70, 74, 78, 56, [0, 1, 3]], [178, 74, 78, 56, [0, 1, 3]], [88, 26, 44, 46, [0, 1, 2]], [196, 26, 44, 46, [0, 1, 2]], [142, 30, 42, 42, [2]]]],
    ['로봇', 250, 206, [[95, 4, 60, 52, [0, 2]], [78, 58, 94, 80, [0, 1]], [26, 70, 48, 34, [2, 3]], [178, 70, 48, 34, [2, 3]], [84, 140, 38, 40, [0, 1]], [130, 140, 38, 40, [0, 1]], [80, 182, 44, 22, [0, 3]], [128, 182, 44, 22, [0, 3]]]],
];
const makeBuild = (r, isAllowed) => {
    const [name, w, h, all] = r.pick(BUILDS);
    // The train does not always need every wheel
    const slots = name === '기차' ? all.filter((_, i) => i < 3 || i > 8 || i % 2 === 1 || r.int(0, 2) === 0) : all;
    const kinds = r.until(() => slots.map(([, , , , allowed]) => r.pick(allowed)), (list) => isAllowed(countOf(list)));
    return { name, w, h, slots, kinds, counts: countOf(kinds) };
};
const countOf = (kinds) => [0, 1, 2].map((k) => kinds.filter((v) => kindOf(v) === k).length);
// marked: the first so many of this shape get a number
const drawBuild = ({ w, h, slots, kinds }, { target, marked = 0 } = {}) => {
    let n = 0;
    return pic(w, h, slots.flatMap(([x, y, sw, sh], i) => {
        const items = solidAt(kinds[i], x, y, sw, sh);
        if (kindOf(kinds[i]) !== target || n >= marked) return [items];
        n++;
        return [items, circle(x + sw / 2, y + sh / 2 + 3, 11, 'mark'), circle(x + sw / 2, y + sh / 2 + 3, 9.5, 'white', 'thin'), text(x + sw / 2, y + sh / 2 + 4, n, { size: 14, bold: true })];
    }), { px: Math.min(400, Math.round((260 * w) / h)) });
};
const isGood = (counts) => counts.every((n) => n >= 1 && n <= 6);
const countShape = (r) => {
    const build = makeBuild(r, isGood);
    const k = r.int(0, 2);
    const a = build.counts[k];
    const kinds = r.shuffle([0, 1, 2]);
    return {
        q: `${withParticle(SOLIDS[k], '은')} 몇 개일까요?`, pic: drawBuild(build), a, unit: '개',
        why: whys(a, [
            [a - 1, k === 1 ? '하나를 빠뜨렸어요. 누워 있는 것도 있는지 보세요.' : '하나를 빠뜨렸어요. 작은 것도 있는지 보세요.'],
            [build.slots.length, `모든 모양을 세었어요. ${SOLIDS[k]}만 세어요.`],
            ...[0, 1, 2].filter((v) => v !== k).map((v) => [build.counts[v], `다른 모양을 세지 않았나요? ${SOLIDS[k]}만 세어요.`]),
            [a + 1, '하나 더 세었어요. 센 것에 표시하며 세어요.'],
        ], `${SOLIDS[k]}만 하나씩 짚으며 세어요.`),
        steps: [
            step(`${withParticle(SOLIDS[k], '은')} 어느 것일까요?`, NAMES[kinds.indexOf(k)], LOOKS[k], '이 모양만 찾아 세어요.', { choices: NAMES.slice(0, 3), pic: three(kinds) }),
            step('하나씩 번호를 붙여요. 마지막 번호는 무엇일까요?', a, '가장 큰 번호를 찾아보세요.', `모두 ${a}개예요.`, { tap: { label: '번호 붙이기', n: a, pic: (t) => drawBuild(build, { target: k, marked: t }) } }),
        ],
        exp: `${SOLIDS.map((name, i) => `${name} ${build.counts[i]}개`).join(', ')}로 만들었어요.`,
    };
};
const mostUsed = (r) => {
    const build = makeBuild(r, (counts) => { const [x, y] = [...counts].sort((p, q) => q - p); return isGood(counts) && x > y; });
    const { counts } = build;
    const a = SOLIDS[counts.indexOf(Math.max(...counts))];
    return {
        q: '가장 많이 쓴 모양은 어떤 모양일까요?', pic: drawBuild(build), choices: SOLIDS, a,
        why: { _: '크기가 커도 하나는 하나예요. 모양마다 몇 개인지 세어 보세요.' },
        steps: SOLIDS.map((name, i) => step(`${withParticle(name, '은')} 몇 개일까요?`, counts[i], i === 1 ? '누워 있는 것도 세어요.' : '한 번씩만 짚으며 세어요.', `${name} ${counts[i]}개`, { unit: '개' })),
        exp: `${SOLIDS.map((name, i) => `${name} ${counts[i]}개`).join(', ')}. ${withParticle(a, '이')} 가장 많아요.`,
    };
};
const TRAIN = { w: 330, h: 168, slots: BUILDS[0][3].filter((_, i) => i < 3 || i > 8 || i % 2 === 1), kinds: [0, 3, 0, 2, 2, 2, 0, 0, 1] };
const ROBOT = { w: 250, h: 206, slots: BUILDS[2][3], kinds: [2, 0, 3, 3, 1, 1, 0, 0] };
const lesson3 = {
    warm: [trial],
    explore: {
        say: '여러 모양으로 기차를 만들었어요.', q: '공 모양은 몇 개일까요?',
        tap: { label: '공 모양 하나씩 세기', n: 3, pic: (k) => drawBuild(TRAIN, { target: 2, marked: k }) },
        a: 3, unit: '개', why: { 9: '모든 모양을 세었어요. 공 모양만 세어요.', _: '번호가 붙은 것이 공 모양이에요.' }, exp: '바퀴 3개가 공 모양이에요.',
    },
    show: [
        { say: '모양을 하나씩 정해서 따로 세어요.', pic: drawBuild(TRAIN) },
        { say: '상자 모양부터 번호를 붙이며 세어요. 4개예요.', pic: drawBuild(TRAIN, { target: 0, marked: 4 }), eq: '상자 모양 4개' },
        { say: '둥근기둥 모양은 누워 있는 것도 세어요. 2개예요.', pic: drawBuild(TRAIN, { target: 1, marked: 2 }), eq: '둥근기둥 모양 2개' },
        { say: '공 모양도 세어요. 3개예요.', pic: drawBuild(TRAIN, { target: 2, marked: 3 }), eq: '공 모양 3개' },
        { say: '집에 있는 상자, 통, 공을 모아 나만의 모양을 만들어 보세요.', pic: drawBuild(ROBOT) },
    ],
    make: [countShape, mostUsed],
    types: ['g1-count-solids:2', 'g1-count-solids:4'],
    remember: '한 가지 모양씩, 표시하며 세면 빠뜨리지 않아요.',
};

export default [lesson1, lesson2, lesson3];
