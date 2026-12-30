import { withParticle } from '../kit.js';
import { circlePic, circleRow, compassPic, gridCircles, step, twoCircles } from './pics2.js';

// --- 1. 중심, 반지름, 지름
const lengths = (r) => {
    const half = r.int(3, 14);
    const isUp = r.bool();
    const [given, wanted] = isUp ? ['반지름', '지름'] : ['지름', '반지름'];
    const [known, answer] = isUp ? [half, 2 * half] : [2 * half, half];
    const name = (n) => `${n}cm`;
    const show = isUp ? circlePic({ radii: [90], names: [[58, 48, name(known)]], centreAt: 225 }) : circlePic({ diameters: [90], names: [[0, 26, name(known)]], centreAt: 180 });
    return {
        q: `${withParticle(given, '이')} ${known}cm인 원이에요. ${withParticle(wanted, '은')} 몇 cm일까요?`, a: answer, unit: 'cm', pic: show,
        why: {
            [known]: `그 수는 ${given}이에요. ${given}과 ${wanted}은 길이가 달라요.`,
            [isUp ? half / 2 : 4 * half]: `거꾸로 계산했어요. ${wanted}은 ${given}보다 ${isUp ? '길어요' : '짧아요'}.`,
            [isUp ? half + 2 : 2 * half - 2]: isUp ? '2를 더하지 말고, 반지름을 두 번 이어 보세요.' : '2를 빼지 말고, 지름을 똑같이 둘로 나누어요.',
            _: '지름 안에는 반지름이 두 개 들어가요. 그림에서 확인해 보세요.',
        },
        steps: [
            step('지름 하나에는 반지름이 몇 개 들어갈까요?', 2, '중심에서 양쪽으로 하나씩 있어요.', '중심에서 양쪽으로 하나씩, 모두 2개예요.', { unit: '개', pic: circlePic({ diameters: [90], names: [[56, 48, '반지름'], [304, 48, '반지름']], centreAt: 180 }) }),
            step(`${wanted}은 어떻게 구할까요?`, isUp ? '반지름에 2를 곱해요' : '지름을 2로 나누어요', `${withParticle(wanted, '이')} ${given}보다 긴지 짧은지 생각해 보세요.`, isUp ? '반지름 2개를 이으면 지름이에요.' : '지름을 반으로 나누면 반지름이에요.', { choices: r.shuffle(['반지름에 2를 곱해요', '지름을 2로 나누어요']) }),
            step(`${wanted}은 몇 cm일까요?`, answer, isUp ? `${half}을 두 번 더해요.` : `${2 * half}을 똑같이 둘로 나누어요.`, isUp ? `${half} × 2 = ${answer}이에요.` : `${known} ÷ 2 = ${half}이에요.`, { eq: isUp ? `${half} × 2 = □` : `${known} ÷ 2 = □`, unit: 'cm' }),
        ],
        exp: isUp ? `지름은 반지름의 2배예요. ${half} × 2 = ${answer}이에요.` : `반지름은 지름의 반이에요. ${known} ÷ 2 = ${half}이에요.`,
    };
};
const findSegment = (r) => {
    const turn = r.int(0, 11) * 30 + 10;
    const [d, a, b] = r.shuffle(['㉠', '㉡', '㉢']); // 지름, 반지름, 중심을 지나지 않는 선분
    const isDiameter = r.bool();
    const show = circlePic({ diameters: [turn], radii: [turn + 65], chords: [[turn + 210, turn + 315]], names: [[turn, 96, d], [turn + 65, 96, a], [turn + 315, 96, b]], centreAt: turn + 122 });
    return {
        q: `점 ㅇ은 원의 중심이에요. 원의 ${isDiameter ? '지름' : '반지름'}을 나타내는 선분을 고르세요.`, choices: ['㉠', '㉡', '㉢'], a: isDiameter ? d : a, pic: show,
        why: {
            [b]: '그 선분은 중심 ㅇ과 만나지 않아요. 중심을 살펴보세요.',
            [isDiameter ? a : d]: isDiameter ? '한쪽 끝이 중심에서 멈췄어요. 원을 가로지르는 선분을 찾아요.' : '중심을 지나 반대쪽까지 갔어요. 중심에서 시작하는 선분을 찾아요.',
        },
        steps: [
            step('중심 ㅇ과 만나지 않는 선분은 어느 것일까요?', b, '선분이 점 ㅇ을 지나는지, 점 ㅇ에서 시작하는지 보세요.', `${b}은 중심과 만나지 않으니 반지름도 지름도 아니에요.`, { choices: ['㉠', '㉡', '㉢'] }),
            step('남은 둘 중 한쪽 끝이 중심 ㅇ에 있는 선분은 어느 것일까요?', a, '점 ㅇ에서 시작하는 선분을 찾아요.', `중심에서 원까지 이은 ${a}이 반지름이에요. 원을 가로지르는 ${d}은 지름이에요.`, { choices: ['㉠', '㉡', '㉢'] }),
        ],
        exp: isDiameter ? `${d}은 중심을 지나고 양 끝이 원 위에 있으니 지름이에요.` : `${a}은 중심과 원 위의 점을 이었으니 반지름이에요.`,
    };
};
const lesson1 = {
    warm: [{ q: '6cm의 2배는 몇 cm일까요?', eq: '6 × 2 = □', a: 12, unit: 'cm', why: { 8: '2를 더했어요. 2배는 6을 두 번 더한 수예요.', 3: '반으로 나누었어요. 2배는 더 길어져요.', _: '6을 두 번 더해 보세요.' }, exp: '6 + 6 = 12이니 12cm예요.' }],
    explore: {
        say: '가운데 점 ㅇ에서 원까지 선을 여러 방향으로 그어 보세요.', q: '그은 선들의 길이는 어떨까요?',
        tap: { label: '다른 방향으로 선 긋기', n: 5, pic: (n) => circlePic({ radii: [20, 95, 160, 235, 310].slice(0, n), centreAt: 270 }) },
        choices: ['모두 같아요', '방향마다 달라요'], a: '모두 같아요', why: { '방향마다 달라요': '가운데 점에서 원까지예요. 종이 끝을 대고 길이를 견주어 보세요.' }, exp: '가운데 점에서 원까지는 어느 방향이든 길이가 같아요.',
    },
    show: [
        { say: '원의 한가운데 점 ㅇ을 원의 중심이라고 해요. 원 하나에 중심은 하나예요.', pic: circlePic({ centreAt: 90 }), eq: '점 ㅇ = 원의 중심' },
        { say: '중심과 원 위의 한 점을 이은 선분이 반지름이에요. 길이가 모두 같아요.', pic: circlePic({ radii: [30, 150, 270], names: [[75, 48, '반지름']], centreAt: 210 }), eq: '반지름' },
        { say: '중심을 지나 원의 끝에서 끝까지 이은 선분이 지름이에요.', pic: circlePic({ diameters: [90], names: [[0, 26, '지름']], centreAt: 180 }), eq: '지름' },
        { say: '지름에는 반지름이 두 개 들어가요. 지름은 반지름의 2배예요.', pic: circlePic({ diameters: [90], names: [[56, 48, '3cm'], [304, 48, '3cm']], centreAt: 180 }), eq: '3 × 2 = 6' },
        { say: '중심을 지나지 않는 선분은 지름이 아니에요. 지름은 원 안에서 가장 긴 선분이에요.', pic: circlePic({ diameters: [90], chords: [[300, 50]], names: [[0, 28, '지름이 아님'], [180, 36, '지름']], centreAt: 150 }) },
    ],
    make: [lengths, findSegment],
    types: ['g3-radius-diameter:1', 'g3-radius-diameter:2'],
    remember: '지름은 중심을 지나는 선분이고, 길이는 반지름의 2배예요.',
};

// --- 2. 컴퍼스
const openFor = (r) => {
    const half = r.int(2, 12);
    const isDiameter = r.int(0, 3) > 0;
    const known = isDiameter ? 2 * half : half;
    const kind = isDiameter ? '지름' : '반지름';
    return {
        q: `${withParticle(kind, '이')} ${known}cm인 원을 그리려고 해요. 컴퍼스를 몇 cm만큼 벌려야 할까요?`, a: half, unit: 'cm',
        why: {
            [2 * half]: isDiameter ? '지름만큼 벌리면 두 배 큰 원이 돼요. 벌린 너비는 반지름이에요.' : '반지름이 이미 나와 있어요. 두 배로 벌리지 않아요.',
            [4 * half]: '더 크게 벌렸어요. 벌린 너비는 반지름과 같아요.', [half / 2]: '반지름을 또 반으로 나누었어요. 반지름만큼 벌려요.', _: '컴퍼스의 침은 중심, 연필심은 원 위에 있어요. 그 사이는 무엇일까요?',
        },
        steps: [
            step('침과 연필심 사이의 길이는 원의 무엇과 같을까요?', '반지름', '침은 중심에, 연필심은 원 위에 있어요.', '중심에서 원까지의 길이라서 반지름이에요.', { choices: ['반지름', '지름'], pic: compassPic(5, 3, { half: true }) }),
            step(`${withParticle(kind, '이')} ${known}cm이면 반지름은 몇 cm일까요?`, half, isDiameter ? '지름을 똑같이 둘로 나누어요.' : '물음 안에 반지름이 나와 있어요.', isDiameter ? `${known} ÷ 2 = ${half}이니 ${half}cm만큼 벌려요.` : `반지름이 ${half}cm이니 그대로 ${half}cm만큼 벌려요.`, { unit: 'cm' }),
        ],
        exp: isDiameter ? `반지름은 ${known} ÷ 2 = ${half}이라서 ${half}cm만큼 벌려요.` : `벌린 너비는 반지름과 같으니 ${half}cm예요.`,
    };
};
const readOpening = (r) => {
    const from = r.int(1, 4);
    const half = r.int(2, Math.min(6, 10 - from));
    const isDiameter = r.bool();
    const answer = isDiameter ? 2 * half : half;
    return {
        q: `자를 보고 컴퍼스를 벌렸어요. 이 컴퍼스로 그린 원의 ${isDiameter ? '지름' : '반지름'}은 몇 cm일까요?`, a: answer, unit: 'cm', pic: compassPic(from, half),
        why: {
            [isDiameter ? half : 2 * half]: isDiameter ? '그 길이는 반지름이에요. 지름은 반지름의 2배예요.' : '그 길이는 지름이에요. 벌린 너비가 반지름이에요.',
            [from + half]: `침이 0이 아니라 ${from}에 있어요. 두 눈금 사이를 세어요.`, [2 * (from + half)]: `침이 0이 아니라 ${from}에 있어요. 두 눈금 사이를 세어요.`, _: '침의 눈금에서 연필심의 눈금까지 몇 칸인지 세어 보세요.',
        },
        steps: [
            step('침은 어느 눈금에 있을까요?', from, '왼쪽 뾰족한 다리의 끝을 보세요.', `침은 ${from}에 있어요.`),
            step('침에서 연필심까지는 몇 cm일까요?', half, { [from + half]: '연필심의 눈금만 읽었어요. 침의 눈금을 빼요.', _: '두 눈금 사이의 칸 수를 세어요.' }, `${from + half} - ${from} = ${half}이에요. 이것이 반지름이에요.`, { unit: 'cm', pic: compassPic(from, half) }),
            ...(isDiameter ? [step('그럼 지름은 몇 cm일까요?', answer, '반지름을 두 번 더해요.', `${half} × 2 = ${answer}이에요.`, { eq: `${half} × 2 = □`, unit: 'cm' })] : []),
        ],
        exp: `벌린 너비 ${half}cm가 반지름이에요.${isDiameter ? ` 지름은 ${half} × 2 = ${answer}이에요.` : ''}`,
    };
};
const lesson2 = {
    warm: [lengths],
    explore: {
        say: '침을 5에 꽂고 컴퍼스를 벌려 원을 그려요. 원의 반쪽만 보여 줄게요.', q: '지름이 6cm인 원이 되도록 컴퍼스를 벌려 보세요.',
        slide: { min: 1, max: 5, start: 1, name: '컴퍼스 벌리기', pic: (v) => compassPic(5, v, { half: true }), label: (v) => `벌린 너비 ${v}cm` },
        a: 3, why: { 5: '원의 왼쪽 끝과 오른쪽 끝을 읽어 보세요. 지름이 10cm나 돼요.', 4: '원의 왼쪽 끝은 1, 오른쪽 끝은 9예요. 지름이 8cm예요.', _: '원의 왼쪽 끝에서 오른쪽 끝까지가 6cm인지 자로 세어 보세요.' }, exp: '3cm만큼 벌리면 2에서 8까지, 지름이 6cm인 원이 돼요.',
    },
    show: [
        { say: '컴퍼스의 침을 꽂은 곳이 원의 중심이 돼요.', pic: compassPic(5, 3, { half: true }), eq: '침 = 중심' },
        { say: '침과 연필심 사이를 벌린 너비가 원의 반지름이에요.', pic: compassPic(5, 3, { half: true, note: '3cm' }), eq: '벌린 너비 = 반지름' },
        { say: '반지름이 4cm인 원은 자에 대고 4cm만큼 벌려서 한 바퀴 돌려요.', pic: compassPic(0, 4, { note: '4cm' }), eq: '반지름 4cm → 4cm' },
        { say: '지름이 8cm인 원도 4cm만큼 벌려요. 8cm를 벌리면 너무 큰 원이 돼요.', pic: compassPic(5, 4, { half: true, note: '4cm' }), eq: '8 ÷ 2 = 4' },
        { say: '침이 0에 없으면 두 눈금 사이를 세어요. 2에서 7까지는 5cm예요.', pic: compassPic(2, 5, { note: '5cm' }), eq: '7 - 2 = 5' },
    ],
    make: [openFor, readOpening],
    types: ['g3-compass-width:2'],
    remember: '컴퍼스를 벌린 너비는 반지름이에요. 지름을 알면 반으로 나누어 벌려요.',
};

// --- 3. 길이와 무늬
const rowLength = (r) => {
    const [half, n] = r.until(() => [r.int(2, 9), r.int(2, 5)], ([x, y]) => x !== y);
    const whole = 2 * half * n;
    return {
        q: `반지름이 ${half}cm인 원 ${n}개가 직사각형 안에 꼭 맞게 있어요. 직사각형의 가로는 몇 cm일까요?`, a: whole, unit: 'cm', pic: circleRow(n, { radius: `${half}cm`, whole: '?' }),
        why: {
            [half * n]: `반지름 ${n}개만 더했어요. 원 하나의 가로 길이는 지름이에요.`, [2 * half]: `원 하나의 지름이에요. 원은 ${n}개예요.`, [half + n]: '더하지 말고, 지름이 몇 번 이어지는지 보세요.', [2 * half + n]: `지름에 ${n}을 더했어요. 지름이 ${n}번 이어져요.`,
            _: '원 하나의 지름을 먼저 구하고, 원의 수만큼 이어요.',
        },
        steps: [
            step('원 하나의 지름은 몇 cm일까요?', 2 * half, '반지름을 두 번 더해요.', `${half} × 2 = ${2 * half}이에요.`, { eq: `${half} × 2 = □`, unit: 'cm' }),
            step(`가로에는 지름이 몇 번 들어갈까요?`, n, '원의 수를 세어 보세요.', `원이 ${n}개라서 지름도 ${n}번이에요.`, { unit: '번' }),
            step('직사각형의 가로는 몇 cm일까요?', whole, `${2 * half}을 ${n}번 더해요.`, `${2 * half} × ${n} = ${whole}이에요.`, { eq: `${2 * half} × ${n} = □`, unit: 'cm' }),
        ],
        exp: `지름은 ${2 * half}cm이고 ${n}번 이어지니 ${2 * half} × ${n} = ${whole}이에요.`,
    };
};
const nextCircle = (r) => {
    const [first, more] = r.pick([[1, 1], [2, 1], [1, 2], [3, 1], [2, 2]]);
    const isDiameter = r.bool();
    const radii = [0, 1, 2].map((i) => first + more * i);
    const next = first + more * 3;
    const answer = isDiameter ? 2 * next : next;
    const kind = isDiameter ? '지름' : '반지름';
    return {
        q: `중심은 그대로 두고 규칙에 따라 원을 그려요. 넷째 원의 ${kind}은 모눈 몇 칸일까요?`, a: answer, unit: '칸', pic: gridCircles(radii.map((x) => [radii[2], x]), 2 * radii[2], 2 * radii[2], 220),
        why: {
            [isDiameter ? next : 2 * next]: isDiameter ? '그 수는 넷째 원의 반지름이에요. 지름을 물었어요.' : '그 수는 넷째 원의 지름이에요. 반지름을 물었어요.', [isDiameter ? 2 * radii[2] : radii[2]]: `셋째 원의 ${kind}이에요. 다음 원을 생각해요.`,
            [isDiameter ? 2 * (next + more) : next + more]: '한 번 더 갔어요. 원이 지금 3개이니 바로 다음 원이에요.', _: '작은 원부터 반지름이 몇 칸인지 차례로 세어 보세요.',
        },
        steps: [
            step('셋째 원, 그러니까 가장 큰 원의 반지름은 몇 칸일까요?', radii[2], { [2 * radii[2]]: '끝에서 끝까지 센 지름이에요. 중심에서부터 세어요.', _: '중심에서 원까지 칸을 세어요.' }, `중심에서 원까지 ${radii[2]}칸이에요.`, { unit: '칸' }),
            step('원이 하나 늘 때마다 반지름은 몇 칸씩 길어질까요?', more, `반지름은 차례로 ${radii.join('칸, ')}칸이에요.`, `${radii.join(', ')}으로 ${more}칸씩 길어져요.`, { unit: '칸' }),
            step('넷째 원의 반지름은 몇 칸일까요?', next, `${radii[2]}칸에서 ${more}칸 더 길어요.`, `${radii[2]} + ${more} = ${next}이에요.${isDiameter ? ` 지름은 그 2배인 ${answer}칸이에요.` : ''}`, { eq: `${radii[2]} + ${more} = □`, unit: '칸' }),
        ],
        exp: `반지름이 ${more}칸씩 길어져 넷째는 ${next}칸이에요.${isDiameter ? ` 지름은 ${next} × 2 = ${answer}이에요.` : ''}`,
    };
};
const lesson3 = {
    warm: [openFor],
    explore: {
        say: '지름이 4cm인 원을 옆으로 나란히 이어 그려 보세요.', q: '왼쪽 끝에서 오른쪽 끝까지는 몇 cm일까요?',
        tap: { label: '원 하나 더 그리기', n: 3, pic: (n) => circleRow(3, { shown: n, diameter: n ? '4cm' : undefined, box: false, whole: n === 3 ? '?' : undefined }) },
        a: 12, unit: 'cm', why: { 4: '원 하나의 길이예요. 원이 3개 있어요.', 7: '4와 3을 더했어요. 4cm가 3번 이어져요.', 6: '반지름만 더했어요. 원 하나는 4cm예요.', _: '4cm가 몇 번 이어지는지 세어 보세요.' }, exp: '4cm가 3번 이어져서 12cm예요.',
    },
    show: [
        { say: '원 3개가 꼭 맞게 들어 있어요. 가로에는 지름이 3번 이어져요.', pic: circleRow(3, { diameter: '4cm', whole: '12cm' }), eq: '4 × 3 = 12' },
        { say: '반지름만 알면 먼저 지름을 구해요. 반지름 5cm이면 지름은 10cm예요.', pic: circleRow(3, { radius: '5cm', whole: '30cm' }), eq: '5 × 2 = 10   10 × 3 = 30' },
        { say: '맞닿은 두 원의 중심을 이으면 두 반지름을 더한 길이예요.', pic: twoCircles(4, 3, { note: '7cm' }), eq: '4 + 3 = 7' },
        { say: '중심은 그대로이고 반지름이 1칸씩 길어지는 무늬예요.', pic: gridCircles([[3, 1], [3, 2], [3, 3]], 6, 6, 220), eq: '1칸, 2칸, 3칸' },
        { say: '이번에는 반지름이 그대로이고 중심이 2칸씩 옮겨 가요.', pic: gridCircles([[2, 2], [4, 2], [6, 2], [8, 2]], 10, 4), eq: '중심이 2칸씩' },
    ],
    make: [rowLength, nextCircle],
    types: ['g3-centres:2', 'g3-needle-spots:2'],
    remember: '길이는 지름이 몇 번인지 세고, 무늬는 중심과 반지름이 어떻게 바뀌는지 봐요.',
};

export default [lesson1, lesson2, lesson3];
