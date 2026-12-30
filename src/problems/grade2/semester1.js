import { arrow, blocks, boxes, card, circle, column, curve, ellipse, LABELS, line, path, part, poly, rect, ruler, scene, strip, table, tenBlocks, text } from '../draw.js';
import { withParticle } from '../../utils/math/particles.js';
import { mixChoices, range, sum } from '../numbers.js';

const digitsOf = (n) => String(n).split('').map(Number);
const DIGIT_NAMES = ['일', '십', '백', '천'];

// --- 세 자리 수. The same types serve four digits in the second semester.
export const makeBlockNumber = (id) => ({
    id, name: '수 모형 보고 수 쓰기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const count = rand.int(2, 4);
            const all = range(count + 1).flatMap((h) => range(count + 1 - h).map((t) => [h, t, count - h - t]));
            const right = rand.shuffle(all.filter(([h]) => h > 0)).slice(0, 3);
            const wrong = rand.shuffle([...all.filter(([h, t]) => h === 0 && t > 0), [count, 1, 0], [1, count, 0]].filter(([h, t, o]) => h === 0 || h + t + o !== count)).slice(0, 2);
            const name = (d) => String(Number(d.join('')));
            const choices = rand.shuffle([...right, ...wrong].map(name));
            const solution = choices.filter((c) => right.map(name).includes(c));
            return {
                q: `백, 십, 일 모형 가운데 ${count}개로 만들 수 있는 세 자리 수를 모두 누르세요.`, input: 'pick', choices,
                figure: scene(180, 100, tenBlocks(20, 92, [1, 1, 1], 8).items, { mm: 40, px: 230 }), given: { count }, solution, ans: solution.join(', '),
                exp: `각 자리 숫자를 더하면 ${count}이 되고, 백 모형이 1개는 있어야 세 자리 수예요.`, hint: '같은 모형을 여러 개 써도 돼요. 각 자리 숫자를 더해 보세요.',
            };
        }
        const [h, t, o] = level === 1 ? [rand.int(1, 5), rand.int(1, 9), rand.int(1, 9)] : level === 2 ? rand.pick([[rand.int(1, 5), 0, rand.int(1, 9)], [rand.int(1, 5), rand.int(1, 9), 0]]) : [rand.int(1, 4), rand.int(11, 15), rand.int(0, 9)];
        const n = h * 100 + t * 10 + o;
        return {
            q: '수 모형이 나타내는 수를 쓰세요.', input: 'number', figure: scene(400, 100, tenBlocks(8, 92, [h, t, o], 8).items, { mm: 78, px: 480 }),
            given: { h, t, o }, solution: String(n), ans: String(n), exp: `백 모형 ${h}개는 ${h * 100}, 십 모형 ${t}개는 ${t * 10}, 일 모형 ${o}개는 ${o}이므로 ${n}이에요.`,
            hint: level === 2 ? '없는 모형의 자리에는 무엇을 써야 할까요?' : level === 3 ? '십 모형 10개는 백 모형 몇 개와 같을까요?' : '큰 모형부터 차례로 세어 보세요.',
        };
    },
});
export const makeSkip = (id, places) => ({
    id, name: '뛰어 세기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const [low, high] = [10 ** (places - 1), 10 ** places - 1];
        const steps = range(places).map((i) => 10 ** i);
        const changes = (list) => new Set(list.map((n) => Math.floor(n / 100))).size > 1;
        const [step, numbers] = rand.until(() => {
            const s = rand.pick(level === 3 ? steps.slice(0, 2) : steps) * (level === 3 ? -1 : 1);
            const start = rand.int(low, high);
            return [s, range(5).map((i) => start + i * s)];
        }, ([, list]) => list.every((n) => n >= low && n <= high) && (level !== 3 || changes(list)));
        const size = Math.abs(step);
        const arcs = range(4).map((i) => curve(`M${36 + i * 62},24 Q${67 + i * 62},2 ${98 + i * 62},24`, 'none', 'thin'));
        const picture = (list) => scene(320, 74, [...arcs, ...boxes(9, 26, list, { size: places > 3 ? 16 : 18 })], { mm: 76, px: 440 });
        const zeros = String(size).length - 1;
        const exp = `${DIGIT_NAMES[zeros]}의 자리가 바뀌므로 ${size}씩 ${step > 0 ? '커져요' : '작아져요'}.`;
        if (level === 4) {
            const [a, b] = [numbers[0], numbers[3]];
            const choices = steps.map((s) => `${s}씩`);
            return { q: `${a}에서 똑같이 세 번 뛰어 세었더니 ${b}이 되었어요. 몇씩 뛰어 세었을까요?`, input: 'choice', choices, given: { a, b }, solution: `${size}씩`, ans: `${size}씩`, exp: `${numbers.slice(0, 4).join(', ')}으로 ${size}씩 뛰어 세었어요.`, hint: '두 수를 견주어 어느 자리 숫자가 바뀌었는지 보세요.' };
        }
        const gap = level === 1 ? 4 : rand.int(2, 3);
        const answer = String(numbers[gap]);
        return { q: '뛰어 세고 있어요. ?에 알맞은 수를 쓰세요.', input: 'number', figure: picture(numbers.map((n, i) => (i === gap ? '?' : n))), given: { seen: numbers.map((n, i) => (i === gap ? null : n)) }, solution: answer, ans: answer, exp, hint: '이웃한 두 수에서 어느 자리 숫자가 바뀌었는지 보세요.' };
    },
});
const compareThree = {
    id: 'g2-compare-three', name: '세 자리 수의 크기 비교', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 1) {
            const [a, b] = rand.until(() => [rand.int(101, 999), rand.int(101, 999)], ([x, y]) => x !== y && ((x > y) !== (x % 10 > y % 10)) && (rand.bool() || Math.floor(x / 100) === Math.floor(y / 100)));
            const answer = a > b ? '>' : '<';
            return { q: `${a} ○ ${b}에서 ○에 알맞은 것을 고르세요.`, input: 'choice', choices: ['>', '<'], figure: scene(250, 92, table(5, 4, [60, 60, 60, 60], 28, [['수', '백', '십', '일'], [a, ...digitsOf(a)], [b, ...digitsOf(b)]]), { mm: 58, px: 320 }), given: { a, b }, solution: answer, ans: answer, exp: `백의 자리부터 차례로 견주면 ${Math.max(a, b)}이 더 커요.`, hint: '백의 자리 숫자가 같으면 어느 자리를 볼까요?' };
        }
        if (level === 2) {
            const list = rand.until(() => { const h = rand.int(1, 8) * 100; return [h + rand.int(1, 99), h + rand.int(1, 99), rand.int(101, 999)]; }, ([a, b, c]) => a !== b && Math.floor(a / 10) !== Math.floor(b / 10) && c !== a && c !== b);
            const isUp = rand.bool();
            const solution = [...list].sort((a, b) => (isUp ? a - b : b - a)).map(String);
            return { q: `${isUp ? '작은' : '큰'} 수부터 차례대로 누르세요.`, input: 'order', choices: rand.shuffle(list).map(String), given: {}, solution, ans: solution.join(', '), exp: '백의 자리, 십의 자리, 일의 자리 차례로 견주어요.', hint: '백의 자리 숫자부터 견주어 보세요.' };
        }
        if (level === 3) {
            const cards = rand.shuffle([...(rand.bool() ? [0] : [rand.int(1, 9)]), ...rand.shuffle(range(9, 1))].filter((v, i, all) => all.indexOf(v) === i).slice(0, 3));
            const isBig = rand.bool();
            const sorted = [...cards].sort((a, b) => (isBig ? b - a : a - b));
            if (!isBig && sorted[0] === 0) [sorted[0], sorted[1]] = [sorted[1], 0];
            const answer = sorted.join('');
            return { q: `카드 3장을 한 번씩 써서 만들 수 있는 가장 ${isBig ? '큰' : '작은'} 세 자리 수를 쓰세요.`, input: 'number', figure: scene(220, 80, boxes(20, 8, cards, { w: 50, h: 64, gap: 14, size: 26 }), { mm: 46, px: 260 }), given: { cards, isBig }, solution: answer, ans: answer, exp: isBig ? '백의 자리부터 큰 숫자를 놓아요.' : cards.includes(0) ? '0은 백의 자리에 올 수 없으니 0 다음으로 작은 숫자를 맨 앞에 놓아요.' : '백의 자리부터 작은 숫자를 놓아요.', hint: '백의 자리에 어떤 카드를 놓을지 먼저 정하세요.' };
        }
        const [left, right, solution] = rand.until(() => {
            const n = rand.int(101, 999);
            const a = String(n).split('');
            const at = rand.int(1, 2);
            a[at] = '□';
            const b = Math.floor(n / 100) * 100 + rand.int(1, 99);
            const isMore = rand.bool();
            return [`${a.join('')}${isMore ? ' > ' : ' < '}${b}`, b, range(10).filter((d) => { const v = Number(a.join('').replace('□', d)); return isMore ? v > b : v < b; }).map(String)];
        }, ([, , s]) => s.length >= 2 && s.length <= 6);
        return { q: `${left}에서 □에 들어갈 수 있는 숫자를 모두 누르세요.`, input: 'pick', choices: range(10).map(String), given: { text: left, right }, solution, ans: solution.join(', '), exp: `□에 숫자를 하나씩 넣어 ${right}과 견주면 돼요.`, hint: '백의 자리는 같아요. □에 같은 숫자를 넣었을 때도 확인해 보세요.' };
    },
};

// --- 여러 가지 도형
const turn = (points, deg) => { const a = deg * Math.PI / 180; return points.map(([x, y]) => [50 + (x - 50) * Math.cos(a) - (y - 50) * Math.sin(a), 50 + (x - 50) * Math.sin(a) + (y - 50) * Math.cos(a)]); };
const TRIANGLES = [[[50, 15], [85, 80], [15, 80]], [[20, 18], [82, 80], [20, 80]], [[10, 76], [90, 76], [30, 26]], [[15, 24], [88, 40], [24, 60]]];
const QUADS = [[[22, 22], [78, 22], [78, 78], [22, 78]], [[12, 32], [88, 32], [88, 68], [12, 68]], [[12, 76], [66, 76], [88, 28], [34, 28]], [[24, 22], [68, 30], [84, 76], [14, 70]]];
const NOT_TRIANGLE = [() => path([[42, 32], [15, 80], [85, 80], [54, 22]]), () => curve('M50,14 Q92,50 85,80 L15,80 Z'), () => curve('M50,14 L85,78 Q50,52 15,78 Z')];
const NOT_QUAD = [() => path([[62, 22], [22, 22], [22, 78], [78, 78], [78, 38]]), () => curve('M22,24 Q50,4 78,24 L78,78 L22,78 Z'), () => poly([[50, 12], [88, 40], [74, 84], [26, 84], [12, 40]])];
const NOT_CIRCLE = [() => ellipse(50, 50, 40, 24), () => ellipse(50, 50, 22, 38), () => curve('M15,60 A35,35 0 0 1 85,60 Z'), () => curve('M50,15 C82,15 82,55 86,70 C70,92 30,92 14,70 C18,55 18,15 50,15 Z')];
const findShape = {
    id: 'g2-find-shape', name: '삼각형, 사각형, 원 찾기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const kind = level === 4 ? rand.int(0, 1) : rand.int(0, 2);
        const draw = (k) => (k === 2 ? circle(50, 50, rand.pick([22, 30, 38])) : poly(level === 1 ? (k ? QUADS : TRIANGLES)[rand.int(0, 1)] : turn(rand.pick(k ? QUADS : TRIANGLES), rand.pick([0, 45, 90, 160, 200, 315]))));
        const fakes = [NOT_TRIANGLE, NOT_QUAD, NOT_CIRCLE][kind];
        const others = [0, 1, 2].filter((k) => k !== kind);
        const wrong = level >= 3 ? [...rand.shuffle(fakes).slice(0, 2).map((make) => make()), draw(rand.pick(others))] : [draw(others[0]), draw(others[1]), draw(rand.pick(others))];
        const items = rand.shuffle([...range(rand.int(2, 3)).map(() => [true, draw(kind)]), ...wrong.map((item) => [false, item])]);
        const solution = items.flatMap(([isRight], i) => (isRight ? [LABELS[i]] : []));
        const name = ['삼각형', '사각형', '원'][kind];
        return {
            q: level === 4 ? `곧은 선으로 둘러싸여 있고 변이 ${kind + 3}개, 꼭짓점이 ${kind + 3}개예요. 알맞은 도형을 모두 누르세요.` : `${name}을 모두 누르세요.`, input: 'pick',
            choices: items.map(([, item], i) => card(LABELS[i], 100, 100, [item])), given: { kind }, solution, ans: solution.join(', '),
            exp: kind === 2 ? '원은 어느 쪽에서 보아도 똑같이 둥근 모양이에요. 찌그러진 모양은 원이 아니에요.' : `${name}은 곧은 선 ${kind + 3}개로 둘러싸인 도형이에요.`,
            hint: kind === 2 ? '곧은 선이나 뾰족한 곳이 있는지, 찌그러지지 않았는지 보세요.' : '선이 모두 곧은지, 빈틈없이 이어졌는지 손가락으로 따라가 보세요.',
        };
    },
};
const TANGRAM = [[[0, 0], [4, 0], [2, 2]], [[0, 0], [2, 2], [0, 4]], [[4, 0], [4, 2], [3, 1]], [[3, 1], [2, 2], [3, 3], [4, 2]], [[2, 2], [3, 3], [1, 3]], [[1, 3], [3, 3], [2, 4], [0, 4]], [[4, 2], [4, 4], [2, 4]]];
const pieces = {
    id: 'g2-pieces', name: '조각과 자르기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 1) {
            const kind = rand.int(0, 1);
            const word = rand.pick(['변', '꼭짓점']);
            const points = turn(rand.pick(kind ? QUADS : TRIANGLES), rand.pick([0, 45, 90, 160, 200, 315]));
            return { q: `도형의 ${word}은 몇 개일까요?`, input: 'number', unit: '개', figure: scene(110, 110, [poly(points.map(([x, y]) => [x + 5, y + 5]))], { mm: 32, px: 180, after: word === '변' ? points.map((p, i) => { const q = points[(i + 1) % points.length]; return text((p[0] + q[0]) / 2 + 5, (p[1] + q[1]) / 2 + 5, i + 1, { tone: 'help' }); }) : points.map(([x, y]) => circle(x + 5, y + 5, 4, 'dark', 'help')) }), given: { word }, solution: String(kind + 3), ans: `${kind + 3}개`, exp: word === '변' ? '변은 도형을 둘러싼 곧은 선이에요.' : '꼭짓점은 두 변이 만나는 점이에요.', hint: word === '변' ? '곧은 선을 하나씩 짚으며 세어 보세요.' : '두 곧은 선이 만나는 뾰족한 점을 세어 보세요.' };
        }
        if (level === 2) {
            const gone = rand.shuffle(range(7)).slice(0, rand.int(0, 2));
            const spin = rand.int(0, 3);
            const place = ([x, y]) => { let p = [x, y]; range(spin).forEach(() => { p = [4 - p[1], p[0]]; }); return [10 + p[0] * 40, 10 + p[1] * 40]; };
            const left = TANGRAM.filter((_, i) => !gone.includes(i));
            const sides = left.some((p) => p.length === 4) && rand.bool() ? 4 : 3;
            const answer = left.filter((p) => p.length === sides).length;
            const name = sides === 3 ? '삼각형' : '사각형';
            return { q: `칠교 조각 가운데 ${name}은 몇 개일까요?`, input: 'number', unit: '개', figure: scene(180, 180, left.map((p, i) => poly(p.map(place), ['a', 'b', 'c', 'd'][i % 4])), { mm: 44, px: 240 }), given: { name }, solution: String(answer), ans: `${answer}개`, exp: `변이 ${sides}개인 조각을 모두 세면 ${answer}개예요.`, hint: `크기가 달라도, 기울어져 있어도 변이 ${sides}개면 ${name}이에요.` };
        }
        if (level === 3) {
            const isTriangle = rand.bool();
            const n = isTriangle ? rand.int(2, 3) : rand.int(2, 4);
            const w = rand.pick([170, 190, 210]);
            const top = rand.int(70, 150);
            const items = isTriangle ? [poly([[top, 12], [15 + w, 140], [15, 140]]), ...range(n - 1, 1).map((i) => line(top, 12, 15 + (w * i) / n, 140))] : [rect(15, 40, w, 70), ...range(n - 1, 1).map((i) => line(15 + (w * i) / n, 40, 15 + (w * i) / n, 110))];
            const name = isTriangle ? '삼각형' : '사각형';
            const answer = sum(range(n, 1));
            return { q: `크고 작은 ${name}은 모두 몇 개일까요?`, input: 'number', unit: '개', figure: scene(240, 152, items, { mm: 50, px: 300 }), given: { n }, solution: String(answer), ans: `${answer}개`, exp: `1칸짜리부터 세면 ${range(n).map((i) => n - i).join(' + ')} = ${answer}개예요.`, hint: '작은 것부터 세고, 붙어 있는 것을 합친 것도 찾아보세요.' };
        }
        const [corners, cuts, name, answer] = rand.pick([
            [QUADS[0], [[0, 2]], '삼각형', 2], [QUADS[1], [[0, 2]], '삼각형', 2], [QUADS[2], [[1, 3]], '삼각형', 2], [QUADS[0], [[0, 2], [1, 3]], '삼각형', 4], [QUADS[1], [[0, 2], [1, 3]], '삼각형', 4], [QUADS[2], [[0, 2], [1, 3]], '삼각형', 4],
            [QUADS[0], [[0.5, 2.5]], '사각형', 2], [QUADS[1], [[0.5, 2.5], [1.5, 3.5]], '사각형', 4], [QUADS[0], [[0.5, 2.5], [1.5, 3.5]], '사각형', 4], [QUADS[1], [[0.33, 2.67], [0.67, 2.33]], '사각형', 3],
        ]);
        const at = (k) => { const i = Math.floor(k); const [p, q] = [corners[i], corners[(i + 1) % 4]]; return [p[0] + (q[0] - p[0]) * (k - i), p[1] + (q[1] - p[1]) * (k - i)]; };
        const spun = rand.int(0, 1) * 90;
        const spot = (k) => turn([at(k)], spun)[0].map((v) => v * 1.6);
        return { q: `점선을 따라 자르면 ${name}이 몇 개 생길까요?`, input: 'number', unit: '개', figure: scene(160, 160, [poly([0, 1, 2, 3].map(spot)), ...cuts.map(([a, b]) => line(...spot(a), ...spot(b), 'dash'))], { mm: 40, px: 220 }), given: { cuts, name }, solution: String(answer), ans: `${answer}개`, exp: `점선을 따라 자르면 ${name} ${answer}개로 나누어져요.`, hint: '나누어진 조각을 하나씩 짚으며 세어 보세요.' };
    },
};
// Every cube shows at least a third of its outline
const cubesOf = (heights) => heights.flatMap((row, r) => row.flatMap((n, c) => range(n).map((h) => [r, c, h])));
const isAllSeen = (heights) => {
    const cubes = cubesOf(heights);
    const place = ([r, c, h]) => [(c - r) * 0.866, (c + r) * 0.5 - h];
    return cubes.every((cube) => {
        const [x, y] = place(cube);
        const seen = range(6).filter((k) => {
            const a = (k * 60 + 60) * Math.PI / 180;
            const [px, py] = [x + 0.57 * Math.cos(a - Math.PI / 6), y + 0.57 * Math.sin(a - Math.PI / 6)];
            return !cubes.some((other) => { const [ox, oy] = place(other); const [dx, dy] = [Math.abs(px - ox), Math.abs(py - oy)]; return sum(other) - sum(cube) > 0 && dx < 0.86 && dy + dx * 0.577 < 0.99; });
        });
        return seen.length >= 2;
    });
};
const stack = (heights, extra = []) => [...blocks(heights, 78, 140, 26), text(24, 140, '앞', { size: 13, bold: true }), text(132, 138, '오른쪽', { size: 13, bold: true }), ...extra];
const makeHeights = (rand, low, high) => rand.until(() => range(2).map(() => range(3).map(() => rand.pick([0, 1, 1, 2, 2, 3]))), (h) => {
    const n = sum(h.flat());
    const isJoined = h.flat().filter(Boolean).length > 1 && range(3).every((c) => h[0][c] + h[1][c] > 0) && range(2).some((c) => h[0][c] && h[0][c + 1]) && range(3).every((c) => !h[1][c] || h[0][c]);
    return n >= low && n <= high && isJoined && isAllSeen(h);
});
const SENTENCES = [
    ['3개가 옆으로 나란히 있고, 맨 오른쪽 쌓기나무 위에 1개가 있어요.', [[1, 1, 2]], [[[2, 1, 1]], [[1, 2, 1]], [[1, 2, 2]]]],
    ['3개가 옆으로 나란히 있고, 맨 왼쪽 쌓기나무 위에 1개가 있어요.', [[2, 1, 1]], [[[1, 1, 2]], [[1, 2, 1]], [[2, 2, 1]]]],
    ['3개가 옆으로 나란히 있고, 가운데 쌓기나무 위에 1개가 있어요.', [[1, 2, 1]], [[[1, 1, 2]], [[2, 1, 1]], [[1, 3, 1]]]],
    ['3개가 옆으로 나란히 있고, 가운데 쌓기나무 앞에 1개가 있어요.', [[1, 1, 1], [0, 1, 0]], [[[1, 1, 1], [1, 0, 0]], [[1, 1, 1], [0, 0, 1]], [[1, 2, 1], [0, 0, 0]]]],
    ['3개가 옆으로 나란히 있고, 맨 왼쪽 쌓기나무 앞에 1개가 있어요.', [[1, 1, 1], [1, 0, 0]], [[[1, 1, 1], [0, 1, 0]], [[1, 1, 1], [0, 0, 1]], [[2, 1, 1], [0, 0, 0]]]],
    ['3개가 옆으로 나란히 있고, 맨 오른쪽 쌓기나무 앞에 1개가 있어요.', [[1, 1, 1], [0, 0, 1]], [[[1, 1, 1], [0, 1, 0]], [[1, 1, 1], [1, 0, 0]], [[1, 1, 2], [0, 0, 0]]]],
    ['2개가 옆으로 나란히 있고, 왼쪽 쌓기나무 위에 2개가 있어요.', [[3, 1]], [[[1, 3]], [[2, 1]], [[2, 2]]]],
    ['2개가 옆으로 나란히 있고, 오른쪽 쌓기나무 위에 2개가 있어요.', [[1, 3]], [[[3, 1]], [[1, 2]], [[2, 2]]]],
];
const cubes = {
    id: 'g2-cubes', name: '쌓기나무', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 1) {
            const heights = makeHeights(rand, 4, 8);
            const answer = sum(heights.flat());
            return { q: '쌓기나무는 모두 몇 개일까요? (가려져 안 보이는 것은 없어요.)', printQ: '쌓기나무는 모두 몇 개일까요?', input: 'number', unit: '개', figure: scene(180, 152, stack(heights), { mm: 46, px: 260 }), given: { heights }, solution: String(answer), ans: `${answer}개`, exp: `자리마다 쌓인 수를 더하면 ${heights.flat().filter(Boolean).join(' + ')} = ${answer}개예요.`, hint: '1층부터 층마다 세어 보세요.' };
        }
        if (level === 2) {
            const [sentence, right, wrong] = rand.pick(SENTENCES);
            const all = rand.shuffle([right, ...wrong]);
            const label = LABELS[all.indexOf(right)];
            return { q: `${sentence} 알맞은 모양을 고르세요.`, input: 'choice', choices: all.map((h, i) => card(LABELS[i], 180, 152, stack(h.length === 1 ? [...h, h[0].map(() => 0)] : h))), given: { sentence, all }, solution: label, ans: label, exp: '오른쪽과 앞이 어느 쪽인지 먼저 정하고, 설명을 하나씩 확인해요.', hint: '"오른쪽"이라고 쓴 쪽부터 찾아보세요.' };
        }
        if (level === 3) {
            const [goal, now] = rand.until(() => {
                const g = makeHeights(rand, 6, 9);
                const n = g.map((row) => row.map((h) => Math.max(0, h - rand.int(0, 1))));
                return [g, n];
            }, ([g, n]) => { const d = sum(g.flat()) - sum(n.flat()); return d >= 1 && d <= 4 && isAllSeen(n) && sum(n.flat()) >= 3; });
            const [a, b] = [sum(now.flat()), sum(goal.flat())];
            return { q: '왼쪽 모양을 오른쪽 모양과 똑같이 만들려면 쌓기나무가 몇 개 더 필요할까요?', input: 'number', unit: '개', figure: scene(370, 152, [...stack(now), arrow(172, 70, 200, 70), ...blocks(goal, 278, 140, 26), text(224, 140, '앞', { size: 13, bold: true }), text(332, 138, '오른쪽', { size: 13, bold: true })], { mm: 80, px: 480 }), given: { now, goal }, solution: String(b - a), ans: `${b - a}개`, exp: `왼쪽은 ${a}개, 오른쪽은 ${b}개이므로 ${b} - ${a} = ${b - a}개가 더 필요해요.`, hint: '두 모양의 쌓기나무를 따로 세어 보세요.' };
        }
        // Three or four single cubes named by colour
        const spots = rand.pick([[[0, 0, 0], [0, 1, 0], [0, 2, 0], [0, 1, 1]], [[0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [0, 1, 1]], [[0, 0, 0], [0, 1, 0], [0, 2, 0], [1, 1, 0]]]);
        const paints = rand.shuffle(['노란색', '초록색', '분홍색', '보라색']);
        const FILL = { 노란색: 'a', 초록색: 'b', 분홍색: 'c', 보라색: 'd' };
        const SHORT = { 노란색: '노', 초록색: '초', 분홍색: '분', 보라색: '보' };
        const ways = [['위', [0, 0, 1]], ['앞', [1, 0, 0]], ['오른쪽', [0, 1, 0]], ['왼쪽', [0, -1, 0]]];
        const all = spots.flatMap((p, i) => ways.flatMap(([way, d]) => spots.flatMap((q, j) => (q.every((v, k) => v === p[k] + d[k]) ? [[i, way, j]] : []))));
        const [from, way, to] = rand.pick(all);
        const draw = [...spots].map((p, i) => [p, i]).sort((a, b) => sum(a[0]) - sum(b[0])).flatMap(([[r, c, h], i]) => {
            const s = 34;
            const at = (rr, cc, hh) => [92 + (cc - rr - 1) * s * 0.87, 76 + (cc + rr) * s * 0.5 - hh * s];
            const fill = FILL[paints[i]];
            const [tx, ty] = at(r + 0.5, c + 0.5, h + 1);
            const [fx, fy] = at(r + 1, c + 0.5, h + 0.5);
            return [poly([at(r + 1, c, h), at(r + 1, c + 1, h), at(r + 1, c + 1, h + 1), at(r + 1, c, h + 1)], fill), poly([at(r, c + 1, h), at(r + 1, c + 1, h), at(r + 1, c + 1, h + 1), at(r, c + 1, h + 1)], fill), poly([at(r, c, h + 1), at(r, c + 1, h + 1), at(r + 1, c + 1, h + 1), at(r + 1, c, h + 1)], fill), ...(spots.some(([a, b, d]) => a === r && b === c && d === h + 1) ? [text(fx, fy, SHORT[paints[i]], { size: 13 })] : [text(tx, ty, SHORT[paints[i]], { size: 13 })])];
        });
        return { q: `${paints[from]} 쌓기나무의 ${way}에 있는 쌓기나무는 무슨 색일까요?`, input: 'choice', choices: rand.shuffle(paints.filter((p) => p !== paints[from])), figure: scene(190, 172, [...draw, text(30, 150, '앞', { size: 13, bold: true }), text(154, 160, '오른쪽', { size: 13, bold: true })], { mm: 48, px: 280 }), given: { spots, from, way, paints }, solution: paints[to], ans: paints[to], exp: `${paints[from]} 쌓기나무에서 ${way}으로 바로 옆 자리를 보면 ${paints[to]}이에요.`.replace('위으로 바로 옆', '위로 바로 다음'), hint: '"앞"과 "오른쪽"이라고 쓴 쪽을 먼저 확인하세요.' };
    },
};

// --- 덧셈과 뺄셈
const tensOnes = (n) => [Math.floor(n / 10), n % 10];
const addBlocks = {
    id: 'g2-add-blocks', name: '받아올림과 받아내림', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const [a, b, c, x, y] = rand.until(() => [rand.int(20, 70), rand.int(5, 29), rand.int(5, 29), rand.pick(['내리고', '타고']), rand.pick(['내렸어요', '탔어요'])], ([p, q, r, s, t]) => {
                const mid = s === '타고' ? p + q : p - q;
                const end = t === '탔어요' ? mid + r : mid - r;
                const has = (m, n, isUp) => (isUp ? (m % 10) + (n % 10) > 9 : m % 10 < n % 10);
                return mid > 0 && mid < 100 && end > 0 && end < 100 && q !== r && (has(p, q, s === '타고') || has(mid, r, t === '탔어요')) && (s === '타고') !== (t === '탔어요');
            });
            const mid = x === '타고' ? a + b : a - b;
            const end = y === '탔어요' ? mid + c : mid - c;
            const signs = [x === '타고' ? '+' : '-', y === '탔어요' ? '+' : '-'];
            return { q: `기차 한 칸에 ${a}명이 있었어요. ${b}명이 ${x} ${c}명이 ${y}. 지금은 몇 명일까요?`, input: 'number', unit: '명', figure: scene(330, 62, [...boxes(8, 10, [a, '', '?'], { w: 62, gap: 62 }), arrow(74, 31, 128, 31), arrow(198, 31, 252, 31), text(101, 16, `${signs[0]} ${b}`, { size: 15 }), text(225, 16, `${signs[1]} ${c}`, { size: 15 })], { mm: 76 }), given: { a, b, c, signs }, solution: String(end), ans: `${end}명`, exp: `${a} ${signs[0]} ${b} = ${mid}, ${mid} ${signs[1]} ${c} = ${end}이에요.`, hint: '앞에서부터 차례로 계산하세요. 첫 역에서 몇 명이 되었나요?' };
        }
        const isPlus = rand.bool();
        const [a, b] = rand.until(() => (level === 1 ? [rand.int(12, 95), rand.int(2, 9)] : level === 2 ? [rand.int(15, 95), rand.int(12, 79)] : isPlus ? [rand.int(25, 98), rand.int(25, 98)] : [rand.int(3, 10) * 10, rand.int(12, 89)]), ([p, q]) => (isPlus ? (p % 10) + (q % 10) > 9 && (level === 3 ? p + q > 100 : p + q < 100) : p > q && p % 10 < q % 10));
        const answer = isPlus ? a + b : a - b;
        const op = isPlus ? '+' : '-';
        const blocksOf = (n, x) => ({ x, ...tenBlocks(x, 88, tensOnes(n), 7) });
        const first = blocksOf(a, 6);
        // Taking away: one ten becomes ten ones first
        const opened = !isPlus && { x: 6, ...tenBlocks(6, 88, [Math.floor(a / 10) - 1, (a % 10) + 10], 7) };
        const figure = isPlus ? scene(330, 96, [...first.items, ...blocksOf(b, 172).items], { mm: 76 }) : scene(330, 96, first.items, { mm: 76 });
        const calc = column(8, 6, [a, b, answer], op, { tone: 'help' });
        const done = isPlus ? [] : [line(156, 50, 178, 50, 'help'), ...tenBlocks(186, 88, tensOnes(answer), 7).items];
        return {
            q: `${a} ${op} ${b}은 얼마일까요?`, input: 'number', figure: level === 3 ? scene(calc.w + 16, calc.h + 10, [], { mm: 34, px: 170, after: calc.items }) : { ...figure, ...(isPlus ? {} : { after: done }) },
            given: { a, b, op }, solution: String(answer), ans: String(answer),
            exp: isPlus ? `일의 자리는 ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}이므로 10을 십의 자리로 받아올려요. 답은 ${answer}이에요.` : `일의 자리에서 ${a % 10} - ${b % 10}을 할 수 없으니 십의 자리에서 10을 받아내려 ${(a % 10) + 10} - ${b % 10} = ${(a % 10) + 10 - (b % 10)}. 답은 ${answer}이에요.`,
            hint: isPlus ? '낱개가 10개 모이면 어떻게 바꿀까요?' : `십 모형 1개를 낱개 10개로 바꾸면 낱개는 ${opened.ones.length}개가 돼요.`,
        };
    },
};
const columnGap = {
    id: 'g2-column-gap', name: '세로셈의 빈칸', levels: [2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const cards = rand.shuffle(range(9, 1)).slice(0, 3);
            const isPlus = rand.bool();
            const [x, y, z] = [...cards].sort((a, b) => b - a);
            const answer = isPlus ? x * 10 + y + z : x * 10 + y - z;
            return { q: `카드를 한 번씩 써서 (두 자리 수) ${isPlus ? '+' : '-'} (한 자리 수)를 만들어요. 계산 결과가 가장 클 때 얼마일까요?`, input: 'number', figure: scene(330, 80, [...boxes(8, 14, cards, { w: 40, h: 50, gap: 8, size: 22 }), rect(196, 18, 32, 42, 'white', 'dash'), rect(230, 18, 32, 42, 'white', 'dash'), text(278, 40, isPlus ? '+' : '-', { size: 22 }), rect(292, 18, 32, 42, 'white', 'dash')], { mm: 76 }), given: { cards, isPlus }, solution: String(answer), ans: String(answer), exp: isPlus ? `십의 자리에 가장 큰 ${x}을 놓으면 ${x}${y} + ${z} = ${answer}이에요.` : `가장 큰 두 자리 수 ${x}${y}에서 가장 작은 ${z}을 빼면 ${answer}이에요.`, hint: '십의 자리에 어떤 카드를 놓아야 할까요?' };
        }
        const isPlus = rand.bool();
        const [a, b] = rand.until(() => [rand.int(13, 89), rand.int(13, 79)], ([p, q]) => (isPlus ? p + q < 100 && (p % 10) + (q % 10) > 9 : p - q > 9 && p % 10 < q % 10));
        const total = isPlus ? a + b : a - b;
        const rows = [a, b, total].map(String);
        const r = level === 2 ? 2 : rand.int(0, 1);
        const c = rand.int(0, 1);
        const answer = rows[r][c];
        const shown = rows.map((row, i) => (i === r ? [...row].map((d, k) => (k === c ? '?' : d)).join('') : row));
        const calc = column(8, 6, shown, isPlus ? '+' : '-', { cell: 36 });
        return { q: '세로셈의 ?에 알맞은 숫자를 쓰세요.', input: 'number', figure: scene(calc.w + 16, calc.h + 12, calc.items, { mm: 36, px: 180, after: [text(8 + 36 * 1.5, 0 + 6, isPlus ? '1' : '-1', { size: 13, tone: 'help' })] }), given: { shown, isPlus }, solution: answer, ans: answer, exp: `${a} ${isPlus ? '+' : '-'} ${b} = ${total}이에요. ${isPlus ? '일의 자리에서 받아올린 1' : '십의 자리에서 받아내린 10'}을 잊지 마세요.`, hint: isPlus ? '일의 자리끼리 더한 값이 10이거나 10보다 클지도 몰라요.' : '십의 자리에서 10을 받아내렸을지도 몰라요.' };
    },
};
const wholeParts = (whole, a, b, hidden) => {
    const total = a + b;
    const w = 300;
    const cut = Math.max(50, Math.min(250, (w * a) / total));
    const show = (name, v) => (hidden === name ? '□' : v);
    return [rect(10, 8, w, 36, hidden === 'whole' ? 'mark' : 'white'), text(160, 27, show('whole', whole), { size: 18, bold: true }), rect(10, 50, cut, 36, hidden === 'a' ? 'mark' : 'a'), text(10 + cut / 2, 69, show('a', a), { size: 18, bold: true }), rect(10 + cut, 50, w - cut, 36, hidden === 'b' ? 'mark' : 'b'), text(10 + cut + (w - cut) / 2, 69, show('b', b), { size: 18, bold: true })];
};
const STORIES = [
    ['색종이가', '장', '썼더니', '남았어요', '더 받았더니'], ['구슬이', '개', '친구에게 주었더니', '남았어요', '더 샀더니'], ['딱지가', '장', '동생에게 주었더니', '남았어요', '더 접었더니'],
];
const unknown = {
    id: 'g2-unknown', name: '□의 값 구하기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const [a, b] = rand.until(() => [rand.int(3, 18), rand.int(3, 18)], ([x, y]) => x !== y && x + y >= 11 && x + y <= 30);
        const whole = a + b;
        if (level === 1) {
            const right = rand.shuffle([`${a} + ${b} = ${whole}`, `${b} + ${a} = ${whole}`, `${whole} - ${a} = ${b}`, `${whole} - ${b} = ${a}`]).slice(0, 3);
            const wrong = rand.shuffle([`${Math.max(a, b)} - ${Math.min(a, b)} = ${whole}`, `${whole} + ${a} = ${b}`, `${a} - ${whole} = ${b}`, `${whole} + ${b} = ${a}`]).slice(0, 2);
            const choices = rand.shuffle([...right, ...wrong]);
            const solution = choices.filter((c) => right.includes(c));
            return { q: '그림에 알맞은 식을 모두 누르세요.', input: 'pick', choices, figure: scene(320, 94, wholeParts(whole, a, b), { mm: 74 }), given: {}, solution, ans: solution.join(' / '), exp: `부분끼리 더하면 전체 ${whole}이고, 전체에서 한 부분을 빼면 다른 부분이에요.`, hint: '위의 긴 띠가 전체, 아래 두 띠가 부분이에요.' };
        }
        if (level === 2) {
            const hidden = rand.pick(['whole', 'a', 'b']);
            const answer = { whole, a, b }[hidden];
            const equation = { whole: `□ - ${a} = ${b}`, a: rand.pick([`□ + ${b} = ${whole}`, `${whole} - □ = ${b}`]), b: `${a} + □ = ${whole}` }[hidden];
            return { q: `${equation}에서 □에 알맞은 수를 쓰세요.`, input: 'number', figure: scene(320, 94, wholeParts(whole, a, b, hidden), { mm: 74 }), given: { equation }, solution: String(answer), ans: String(answer), exp: hidden === 'whole' ? `□는 전체이므로 ${a} + ${b} = ${whole}이에요.` : `□는 부분이므로 ${whole} - ${hidden === 'a' ? b : a} = ${answer}이에요.`, hint: '□는 전체일까요, 부분일까요? 그림에서 찾아보세요.' };
        }
        if (level === 3) {
            const [thing, unit, give, left, more] = rand.pick(STORIES);
            const isGive = rand.bool();
            const isStart = rand.bool();
            const q = isGive ? (isStart ? `${thing} 몇 ${unit} 있었어요. ${a}${unit}을 ${give} ${b}${unit}이 ${left}. 처음에는 몇 ${unit}이었을까요?` : `${thing} ${whole}${unit} 있었어요. 몇 ${unit}을 ${give} ${b}${unit}이 ${left}. ${give.split(' ').at(-1).replace('주었더니', '준').replace('썼더니', '쓴')} 것은 몇 ${unit}일까요?`) : `${thing} ${a}${unit} 있었어요. 몇 ${unit}을 ${more} ${whole}${unit}이 되었어요. ${more.replace('받았더니', '받은').replace('샀더니', '산').replace('접었더니', '접은')} 것은 몇 ${unit}일까요?`;
            const answer = isGive ? (isStart ? whole : a) : b;
            const equation = isGive ? (isStart ? `□ - ${a} = ${b}` : `${whole} - □ = ${b}`) : `${a} + □ = ${whole}`;
            return { q: q.replaceAll('개을', '개를').replaceAll('개이', '개가').replace('몇 개가었을까요', '몇 개였을까요'), input: 'number', unit, figure: scene(320, 94, [], { mm: 74, help: wholeParts(whole, a, b, isGive ? (isStart ? 'whole' : 'a') : 'b') }), given: { equation }, solution: String(answer), ans: `${answer}${unit}`, exp: `모르는 수를 □로 하면 ${equation}이고, □는 ${answer}이에요.`, hint: '모르는 수를 □로 놓고 이야기 순서대로 식을 써 보세요.' };
        }
        const x = rand.int(3, 9);
        const y = rand.until(() => rand.int(2, 25), (v) => v !== x);
        const isPlus = rand.bool();
        const c = isPlus ? x + y : 30 + y - x > 0 ? y - x : 0;
        const good = isPlus || c > 0;
        const second = good && isPlus ? `● + ▲ = ${x + y}` : c > 0 ? `▲ - ● = ${c}` : `● + ▲ = ${x + y}`;
        return { q: `같은 모양은 같은 수예요. ▲에 알맞은 수를 쓰세요.`, input: 'number', figure: scene(220, 84, [text(110, 24, `● + ● = ${x * 2}`, { size: 22 }), text(110, 60, second, { size: 22 })], { mm: 50, px: 300 }), given: { twice: x * 2, second }, solution: String(y), ans: String(y), exp: `●는 두 번 더해 ${x * 2}이 되는 ${x}이고, ▲는 ${y}이에요.`, hint: '●부터 구하세요. 똑같은 두 수를 더한 값이에요.' };
    },
};

// --- 길이 재기 (cm)
const THINGS = ['a', 'b', 'c'];
const measure = {
    id: 'g2-ruler', name: '자로 길이 재기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const from = level % 2 ? 0 : rand.int(1, 4);
        const length = rand.int(3, Math.min(10, 11 - from));
        const extra = level < 3 ? 0 : rand.pick([-0.3, -0.2, 0.2, 0.3]);
        const [x1, x2] = [22 + from * 26, 22 + (from + length + extra) * 26];
        const isAbout = level > 2;
        return {
            q: `막대의 길이는 ${isAbout ? '약 ' : ''}몇 cm일까요?`, input: 'number', unit: 'cm',
            figure: scene(356, 88, [rect(x1, 10, x2 - x1, 22, rand.pick(THINGS)), line(x1, 32, x1, 44, 'dash'), line(x2, 32, x2, 44, 'dash'), ...ruler(22, 44, 12)], { mm: 78, px: 460, after: range(length).map((i) => text(x1 + (i + 0.5) * 26, 21, i + 1, { size: 12, tone: 'help' })) }),
            given: { from, end: from + length + extra }, solution: String(length), ans: `${isAbout ? '약 ' : ''}${length}cm`,
            exp: `${from ? `눈금 ${from}에서 시작했어요. ` : ''}1cm가 ${isAbout ? '약 ' : ''}${length}번 들어가므로 ${isAbout ? '약 ' : ''}${length}cm예요.`, hint: '막대가 어느 눈금에서 시작하는지 먼저 보세요.',
        };
    },
};
const REAL = [['새 연필의 길이', '18cm', ['2cm', '90cm']], ['지우개의 길이', '4cm', ['20cm', '80cm']], ['숟가락의 길이', '20cm', ['3cm', '90cm']], ['클립의 길이', '3cm', ['15cm', '50cm']], ['색종이 한 변의 길이', '15cm', ['2cm', '60cm']], ['교실 문의 높이', '2m', ['20cm', '20m']], ['9살 어린이의 키', '130cm', ['13cm', '13m']], ['어른이 양팔을 벌린 길이', '170cm', ['17cm', '17m']], ['책상의 높이', '70cm', ['7cm', '7m']], ['칫솔의 길이', '17cm', ['3cm', '80cm']]];
// Long unit, short unit, how many short ones make a long one, what is measured
const UNITS = [['연필', '지우개', 4, '책상'], ['뼘', '클립', 4, '책상'], ['우산', '연필', 4, '칠판'], ['숟가락', '클립', 6, '책상'], ['걸음', '뼘', 4, '칠판'], ['빗자루', '붓', 4, '칠판']];
const otherUnits = {
    id: 'g2-other-units', name: '여러 가지 단위와 어림하기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 1) {
            const n = rand.int(3, 9);
            const w = 300 / Math.max(6, n);
            const thing = rand.pick(['색 테이프', '막대', '리본']);
            return { q: `${thing}의 길이는 클립으로 몇 번일까요?`, input: 'number', unit: '번', figure: scene(320, 70, [rect(10, 8, w * n, 22, rand.pick(THINGS)), ...range(n).flatMap((i) => [curve(`M${10 + i * w + 8},38 H${10 + (i + 1) * w - 8} a7,7 0 0 1 0,14 H${10 + i * w + 7} a7,7 0 0 1 0,-14`), line(10 + i * w + 8, 45, 10 + (i + 1) * w - 9, 45, 'thin')])], { mm: 74 }), given: { n }, solution: String(n), ans: `${n}번`, exp: `클립을 끝까지 이어 놓으면 ${n}개이므로 클립으로 ${n}번이에요.`, hint: '클립을 하나씩 짚으며 세어 보세요.' };
        }
        if (level === 2) {
            const [long, short, times, thing] = rand.pick(UNITS);
            const few = rand.int(3, 6);
            const many = few * times + rand.int(0, 2);
            const isLong = rand.bool();
            const lines = rand.shuffle([`${withParticle(long, '으로')} ${few}번`, `${withParticle(short, '으로')} ${many}번`]).join(', ');
            const answer = isLong ? long : short;
            return { q: `같은 ${thing}의 길이를 재었더니 ${lines}이었어요. 길이가 더 ${isLong ? '긴' : '짧은'} 것은 무엇일까요?`, input: 'choice', choices: [long, short], given: { counts: [few, many] }, solution: answer, ans: answer, exp: '긴 것으로 재면 적게 재고, 짧은 것으로 재면 여러 번 재어야 해요.', hint: '짧은 것으로 재면 여러 번 재어야 할까요, 몇 번만 재면 될까요?' };
        }
        if (level === 3) {
            const [thing, right, wrong] = rand.pick(REAL);
            return { q: `${withParticle(thing, '으로')} 알맞은 것을 고르세요.`, input: 'choice', choices: rand.shuffle([right, ...wrong]), given: { thing }, solution: right, ans: `약 ${right}`, exp: `${withParticle(thing, '은')} 약 ${right}예요.`, hint: '1cm는 손톱 너비쯤, 1m는 양팔을 조금 벌린 길이쯤이에요.' };
        }
        const real = rand.int(25, 60);
        const gaps = rand.until(() => [rand.int(-15, 15), rand.int(-15, 15), rand.int(-15, 15)], (g) => new Set(g.map(Math.abs)).size === 3 && g.every((v) => v !== 0) && Math.sign(g[0]) !== Math.sign(g[1]) && [...g].map(Math.abs).sort((a, b) => a - b).every((v, i, all) => i === 0 || v - all[i - 1] >= 2));
        const names = ['민지', '준호', '서윤'];
        const answer = names[gaps.map(Math.abs).indexOf(Math.min(...gaps.map(Math.abs)))];
        return { q: `실제 길이가 ${real}cm인 끈을 어림했어요. 가장 가깝게 어림한 사람은 누구일까요?`, input: 'choice', choices: names, figure: scene(300, 72, table(6, 6, [96, 96, 96], 30, [names, gaps.map((g) => `${real + g}cm`)]).map((item) => (item.fill === 'soft' ? { ...item, fill: 'white' } : item)), { mm: 70 }), given: { real, guesses: gaps.map((g) => real + g) }, solution: answer, ans: answer, exp: `실제 길이와의 차가 ${gaps.map((g, i) => `${names[i]} ${Math.abs(g)}cm`).join(', ')}이므로 ${answer}의 어림이 가장 가까워요.`, hint: '어림한 길이와 실제 길이의 차를 구해 보세요. 차가 작을수록 가까워요.' };
    },
};

// --- 분류하기
const COLOURS = { a: '노랑', b: '초록', c: '분홍' };
const SHAPES = { circle: '원', square: '사각형', triangle: '삼각형' };
const button = ({ colour, shape, holes }, x, y, hasName = true) => [
    shape === 'circle' ? circle(x, y, 24, colour) : shape === 'square' ? rect(x - 23, y - 23, 46, 46, colour) : poly([[x, y - 28], [x + 30, y + 23], [x - 30, y + 23]], colour),
    ...range(holes).map((i) => circle(x - 6 + (i % 2) * 12, (shape === 'triangle' ? y + 8 : y) + (holes === 2 ? 0 : i < 2 ? -6 : 6), 3, 'white')),
    ...(hasName ? [text(x, y + 35, COLOURS[colour], { size: 12 })] : []),
];
const anyButton = (rand) => ({ colour: rand.pick(['a', 'b', 'c']), shape: rand.pick(['circle', 'square', 'triangle']), holes: rand.pick([2, 4]) });
const FEATURES = { colour: '색깔', shape: '모양', holes: '구멍 수' };
const GOODS = [['모자', ['색깔'], ['예쁜 것', '내 마음에 드는 것', '멋진 것']], ['책', ['두께가 5cm보다 두꺼운 것과 아닌 것', '책 표지의 색깔'], ['재미있는 것', '내가 좋아하는 것', '유명한 것']], ['탈것', ['바퀴의 수', '하늘을 나는 것과 아닌 것'], ['멋있는 것', '타고 싶은 것', '빠른 편인 것']], ['동물', ['다리의 수', '날개가 있는 것과 없는 것'], ['귀여운 것', '무서운 것', '키우고 싶은 것']], ['옷', ['단추가 있는 것과 없는 것', '윗옷과 아래옷'], ['편한 것', '예쁜 것', '비싸 보이는 것']], ['공', ['색깔', '둥근 것과 길쭉한 것'], ['좋은 것', '재미있는 것', '무거운 편인 것']]];
const basis = {
    id: 'g2-basis', name: '분류하는 기준', levels: [1, 2, 3],
    generate: (rand, level) => {
        if (level < 3) {
            const [thing, good, bad] = rand.pick(GOODS);
            const right = rand.pick(good);
            const choices = rand.shuffle([right, ...rand.shuffle(bad).slice(0, level + 1)]);
            return { q: `${thing}${/[자]$/.test(thing) ? '를' : '을'} 분류해요. 누가 분류해도 똑같은 결과가 나오는 기준은 무엇일까요?`, input: 'choice', choices, given: { thing }, solution: right, ans: right, exp: '사람마다 생각이 다를 수 있는 것은 기준이 될 수 없어요.', hint: '친구가 나누어도 똑같이 될까요?' };
        }
        const feature = rand.pick(Object.keys(FEATURES));
        const [left, right] = rand.until(() => {
            const base = [anyButton(rand), anyButton(rand)];
            const make = (v) => range(3).map(() => ({ ...anyButton(rand), [feature]: v }));
            return base[0][feature] === base[1][feature] ? [[], []] : [make(base[0][feature]), make(base[1][feature])];
        }, ([l, r]) => l.length && Object.keys(FEATURES).filter((f) => f !== feature).every((f) => l.some((a) => r.some((b) => a[f] === b[f])) && new Set([...l, ...r].map((b) => b[f])).size > 1));
        const draw = (list, x) => [rect(x, 8, 168, 84, 'none'), ...list.flatMap((b, i) => button(b, x + 32 + i * 52, 42))];
        return { q: '단추를 두 상자에 나누어 담았어요. 분류한 기준은 무엇일까요?', input: 'choice', choices: Object.values(FEATURES), figure: scene(368, 100, [...draw(left, 8), ...draw(right, 192)], { mm: 78, px: 480 }), given: { left, right }, solution: FEATURES[feature], ans: FEATURES[feature], exp: `왼쪽 상자끼리, 오른쪽 상자끼리 ${FEATURES[feature]}이 같아요.`.replace('수이', '수가'), hint: '한 상자 안의 단추에서 모두 같은 것을 찾아보세요.' };
    },
};
const buttonCards = (list) => list.map((b, i) => card(LABELS[i], 80, 86, button(b, 40, 36)));
const sortButtons = {
    id: 'g2-sort-buttons', name: '기준에 맞는 것 찾기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const same = rand.shuffle(Object.keys(FEATURES)).slice(0, rand.int(1, 2));
            const base = anyButton(rand);
            const list = rand.until(() => range(6).map(() => ({ ...anyButton(rand), ...Object.fromEntries(same.map((f) => [f, base[f]])) })), (all) => Object.keys(FEATURES).filter((f) => !same.includes(f)).every((f) => new Set(all.map((b) => b[f])).size > 1));
            const choices = Object.values(FEATURES);
            const solution = Object.keys(FEATURES).filter((f) => !same.includes(f)).map((f) => FEATURES[f]);
            return { q: '이 단추들을 분류할 수 있는 기준을 모두 누르세요.', input: 'pick', choices, figure: scene(376, 84, list.flatMap((b, i) => button(b, 34 + i * 62, 34)), { mm: 78, px: 480 }), given: { list }, solution, ans: solution.join(', '), exp: `${same.map((f) => FEATURES[f]).join('과 ')}은 모두 같아서 나눌 수 없어요.`.replace('구멍 수과', '구멍 수와').replace('수은', '수는'), hint: '모두 똑같은 것은 나누는 기준이 될 수 없어요.' };
        }
        const feature = rand.pick(Object.keys(FEATURES));
        const value = anyButton(rand)[feature];
        const words = { colour: `${COLOURS[value]} 단추`, shape: `${SHAPES[value]} 모양 단추`, holes: `구멍이 ${value}개인 단추` }[feature];
        if (level === 3) {
            const list = rand.until(() => { const all = range(4).map(() => ({ ...anyButton(rand), [feature]: value })); return [...all, { ...all[0], [feature]: anyButton(rand)[feature] }]; }, (all) => all[4][feature] !== value && Object.keys(FEATURES).filter((f) => f !== feature).every((f) => new Set(all.slice(0, 4).map((b) => b[f])).size > 1));
            const mixed = rand.shuffle(list);
            const label = LABELS[mixed.indexOf(list[4])];
            return { q: `${words}만 모은 상자예요. 잘못 들어간 단추를 고르세요.`, input: 'choice', choices: buttonCards(mixed), given: { feature, value, list: mixed }, solution: label, ans: label, exp: `${label}만 ${words}가 아니에요.`, hint: '지금 보는 기준은 하나예요. 다른 것은 보지 마세요.' };
        }
        const list = rand.until(() => range(level === 1 ? 6 : 8).map(() => anyButton(rand)), (all) => { const n = all.filter((b) => b[feature] === value).length; return n >= 2 && n <= (level === 1 ? 4 : 5); });
        const solution = list.flatMap((b, i) => (b[feature] === value ? [LABELS[i]] : []));
        return { q: `${words}를 모두 누르세요.`, input: 'pick', choices: buttonCards(list), given: { feature, value, list }, solution, ans: solution.join(', '), exp: `${FEATURES[feature]}만 보고 찾으면 ${solution.length}개예요.`, hint: '지금 보는 기준은 하나예요. 다른 것은 보지 마세요.' };
    },
};
const SYMBOLS = [['삼각형', (x, y) => poly([[x, y - 11], [x + 12, y + 9], [x - 12, y + 9]], 'a')], ['사각형', (x, y) => rect(x - 10, y - 10, 20, 20, 'b')], ['원', (x, y) => circle(x, y, 11, 'c')], ['별', (x, y) => poly(range(10).map((i) => { const [r, a] = [i % 2 ? 5.5 : 13, (i * 36 - 90) * Math.PI / 180]; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }), 'd')]];
const SURVEYS = [['좋아하는 과일', ['사과', '딸기', '포도', '귤']], ['좋아하는 운동', ['축구', '수영', '줄넘기', '야구']], ['기르고 싶은 동물', ['강아지', '고양이', '토끼', '새']], ['좋아하는 색깔', ['빨강', '파랑', '노랑', '초록']], ['태어난 계절', ['봄', '여름', '가을', '겨울']]];
export const makeTally = (id) => ({
    id, name: '세어서 표로 나타내기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level > 2) {
            const [title, names] = rand.pick(SURVEYS);
            const counts = rand.until(() => range(4).map(() => rand.int(1, 9)), (c) => new Set(c).size === 4);
            const total = sum(counts);
            const gap = rand.int(0, 3);
            if (level === 4) {
                const kind = rand.int(0, 1);
                const best = names[counts.indexOf(kind ? Math.min(...counts) : Math.max(...counts))];
                return { q: kind ? `우리 반에서 ${title}을 조사한 표예요. 고른 학생이 가장 적은 것은 무엇일까요?` : `우리 반에서 ${title}을 조사한 표예요. 고른 학생이 가장 많은 것은 무엇일까요?`, input: 'choice', choices: names, figure: scene(356, 68, table(8, 4, [64, 69, 69, 69, 69], 30, [['이름', ...names], ['학생(명)', ...counts]]), { mm: 78, px: 460 }), given: { counts, names, isMost: !kind }, solution: best, ans: best, exp: `가장 ${kind ? '작은' : '큰'} 수를 찾으면 ${best}이에요.`.replace(/([가-힣])이에요/, (_, c) => ((c.charCodeAt(0) - 0xac00) % 28 ? `${c}이에요` : `${c}예요`)), hint: '표에서 학생 수만 견주어 보세요.' };
            }
            return { q: `우리 반에서 ${title}을 조사한 표예요. ?에 알맞은 수를 쓰세요.`, input: 'number', unit: '명', figure: scene(376, 68, table(6, 4, [64, 60, 60, 60, 60, 60], 30, [['이름', ...names, '합계'], ['학생(명)', ...counts.map((v, i) => (i === gap ? '?' : v)), total]]), { mm: 78, px: 480 }), given: { counts: counts.map((v, i) => (i === gap ? null : v)), total }, solution: String(counts[gap]), ans: `${counts[gap]}명`, exp: `합계 ${total}에서 아는 수를 모두 빼면 ${counts[gap]}이에요.`, hint: '아는 학생 수를 모두 더한 다음 합계와 견주어 보세요.' };
        }
        const kinds = level + 2;
        const counts = rand.until(() => range(kinds).map(() => rand.int(1, level === 1 ? 5 : 6)), (c) => new Set(c).size > 1);
        const all = rand.shuffle(counts.flatMap((n, k) => range(n).map(() => k)));
        const cell = 280 / kinds;
        return {
            q: '모양마다 몇 개인지 세어 표의 빈칸을 채우세요. 칸을 누를 때마다 1씩 커져요.', printQ: '모양마다 몇 개인지 세어 표의 빈칸에 쓰세요.', input: 'heights',
            figure: { ...scene(300, 220, [...all.map((k, i) => SYMBOLS[k][1](28 + (i % 7) * 41 + (Math.floor(i / 7) % 2) * 8, 20 + Math.floor(i / 7) * 32)), ...range(kinds).flatMap((k) => [rect(10 + k * cell, 136, cell, 28, 'soft'), text(10 + (k + 0.5) * cell, 151, SYMBOLS[k][0], { size: 13 }), part(k, rect(10 + k * cell, 164, cell, 48, 'white'), SYMBOLS[k][0])])], { mm: 70, px: 380 }), max: 9 },
            given: { kinds }, solution: counts, ans: counts.map((n, k) => `${SYMBOLS[k][0]} ${n}개`).join(', '), exp: `모두 더하면 ${sum(counts)}개이고, 그림의 수와 같아요.`, hint: '센 것에는 표시를 하면서 한 가지씩 세어 보세요.',
        };
    },
});

// --- 곱셈
const FOOD = [['사탕', '봉지'], ['귤', '바구니'], ['구슬', '상자'], ['딸기', '접시']];
const groups = (each, count, fill = 'a') => {
    const cols = Math.min(count, each > 6 ? 3 : 4);
    const [w, inner] = [Math.min(110, 340 / cols), 3];
    const rows = Math.ceil(each / inner);
    const h = rows * 20 + 16;
    return { w: cols * w + 12, h: Math.ceil(count / cols) * (h + 8) + 8, items: range(count).flatMap((g) => { const [x, y] = [6 + (g % cols) * w, 6 + Math.floor(g / cols) * (h + 8)]; return [rect(x + 2, y, w - 6, h, 'none'), ...range(each).map((i) => circle(x + w / 2 - 21 + (i % inner) * 20, y + 17 + Math.floor(i / inner) * 20, 7, fill))]; }) };
};
const grouping = {
    id: 'g2-grouping', name: '묶어 세기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const [thing, box] = rand.pick(FOOD);
        if (level === 3) {
            const total = rand.pick([12, 16, 18, 20, 24]);
            const pairs = range(8, 2).filter((a) => total % a === 0 && total / a >= 2 && total / a <= 9).map((a) => [a, total / a]);
            const right = rand.shuffle(pairs).slice(0, 3);
            const wrong = rand.shuffle(range(8, 2).flatMap((a) => [[a, Math.floor(total / a)], [a, Math.floor(total / a) + 1]]).filter(([a, b]) => a * b !== total && b > 1 && b <= 9)).slice(0, 5 - right.length);
            const name = ([a, b]) => `${a}개씩 ${b}묶음`;
            const choices = rand.shuffle([...right, ...wrong].map(name));
            const solution = choices.filter((c) => right.map(name).includes(c));
            const cols = { 12: 6, 16: 8, 18: 6, 20: 10, 24: 8 }[total];
            return { q: `구슬 ${total}개를 남김없이 똑같이 묶는 방법을 모두 누르세요.`, input: 'pick', choices, figure: scene(cols * 26 + 20, (total / cols) * 26 + 16, range(total).map((i) => circle(22 + (i % cols) * 26, 20 + Math.floor(i / cols) * 26, 9, 'a')), { mm: 60, px: 320 }), given: { total }, solution, ans: solution.join(', '), exp: `한 묶음의 수와 묶음의 수를 곱해 ${total}이 되면 남김없이 묶을 수 있어요.`, hint: '몇씩 뛰어 세어 꼭 맞게 끝나는지 확인해 보세요.' };
        }
        const [each, count] = rand.until(() => [rand.int(2, level === 1 ? 6 : 9), rand.int(2, level === 1 ? 6 : 8)], ([a, b]) => a !== b && a * b > a + b);
        const picture = groups(each, count);
        const figure = scene(picture.w, picture.h, picture.items, { mm: 74, px: 400 });
        if (level === 1) return { q: `${thing}은 모두 몇 개일까요?`.replace('딸기은', '딸기는'), input: 'number', unit: '개', figure, given: { each, count }, solution: String(each * count), ans: `${each * count}개`, exp: `${each}개씩 ${count}묶음이므로 ${range(count, 1).map((i) => i * each).join(', ')}. 모두 ${each * count}개예요.`, hint: '한 묶음에 몇 개인지 먼저 세어 보세요.' };
        if (level === 2) {
            const right = `${each} × ${count}`;
            const choices = mixChoices(rand, right, rand.shuffle([`${each} + ${count}`, `${each} × ${count + 1}`, `${each + 1} × ${count}`, `${each} × ${each}`].filter((c) => c !== `${count} × ${each}` && !(c === `${each} × ${each}` && each === count))));
            return { q: '그림에 알맞은 곱셈식을 고르세요.', input: 'choice', choices, figure, given: { each, count }, solution: right, ans: right, exp: `${each}개씩 ${count}묶음을 ${right}이라고 써요.`, hint: '한 묶음의 수를 앞에, 묶음의 수를 뒤에 써요.' };
        }
        const extra = rand.until(() => rand.int(1, 8), (v) => v < each || each === 2);
        const total = each * count + extra;
        return { q: `${thing}이 ${each}개씩 ${count}${box}와 낱개로 ${extra}개 있어요. 모두 몇 개일까요?`.replace('딸기이', '딸기가'), input: 'number', unit: '개', figure: scene(picture.w, picture.h + 30, [], { mm: 74, px: 400, help: [...picture.items, ...range(extra).map((i) => circle(18 + i * 20, picture.h + 14, 7, 'b'))] }), given: { each, count, extra }, solution: String(total), ans: `${total}개`, exp: `${each} × ${count} = ${each * count}, ${each * count} + ${extra} = ${total}이에요.`, hint: '묶음에 든 것을 먼저 구하고 낱개를 더하세요.' };
    },
};
const times = {
    id: 'g2-times', name: '몇 배', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const [base, k] = rand.until(() => [rand.int(2, level === 4 ? 9 : 6), rand.int(2, 6)], ([a, b]) => a !== b && a * b <= (level === 4 ? 54 : 20));
        const total = base * k;
        const u = 14;
        const top = strip(10, 10, base * u, 26, base, { filled: base, fill: 'c' });
        const long = strip(10, 48, total * u, 26, total, { filled: total, fill: 'b' });
        const cuts = range(k - 1, 1).map((i) => line(10 + i * base * u, 42, 10 + i * base * u, 80, 'help'));
        const wide = (items, more) => scene(300, 88, items, { mm: 74, px: 420, ...more });
        if (level === 1) return { q: `${base}의 ${k}배는 얼마일까요?`, input: 'number', figure: wide(top, { help: [...long, ...cuts] }), given: { base, k }, solution: String(total), ans: String(total), exp: `${base}을 ${k}번 더한 것과 같으므로 ${base} × ${k} = ${total}이에요.`, hint: '짧은 띠를 몇 번 이어 놓으면 될까요?' };
        if (level === 2) {
            const [b, m] = rand.until(() => [rand.int(2, 5), rand.int(2, 5)], ([x, y]) => x * y <= 16);
            const all = Math.ceil((b * m + 3) / 5) * 5;
            const cell = 280 / 10;
            return { q: `위의 띠의 ${m}배만큼 칠하세요.`, input: 'parts', figure: scene(300, 60 + Math.ceil(all / 10) * 40, [...strip(10, 10, b * cell, 28, b, { filled: b, fill: 'c' }), ...range(all).map((i) => part(i, rect(10 + (i % 10) * cell, 56 + Math.floor(i / 10) * 40, cell, 34, 'white'), `${i + 1}번째 칸`))], { mm: 74, px: 420 }), given: { b, m }, solution: range(b * m), ans: `${b * m}칸`, exp: `${b}칸을 ${m}번 이으면 ${b} × ${m} = ${b * m}칸이에요.`, hint: `${b}칸씩 몇 번 칠해야 할까요?` };
        }
        if (level === 3) return { q: '아래 띠의 길이는 위 띠의 길이의 몇 배일까요?', input: 'number', unit: '배', figure: wide([...top, ...long], { help: cuts }), given: { base, total }, solution: String(k), ans: `${k}배`, exp: `위 띠를 ${k}번 이으면 아래 띠와 같아지므로 ${k}배예요.`, hint: '위 띠를 아래 띠에 몇 번 놓을 수 있을까요?' };
        const isMore = rand.bool();
        const answer = isMore ? total - base : total + base;
        return { q: `구슬을 준호는 ${base}개, 민지는 준호의 ${k}배만큼 가지고 있어요. ${isMore ? '민지는 준호보다 몇 개 더 많을까요?' : '두 사람의 구슬은 모두 몇 개일까요?'}`, input: 'number', unit: '개', given: { base, k, isMore }, solution: String(answer), ans: `${answer}개`, exp: `민지는 ${base} × ${k} = ${total}개이므로 ${total} ${isMore ? '-' : '+'} ${base} = ${answer}개예요.`, hint: '민지의 구슬 수를 먼저 구하세요.' };
    },
};
const RIDES = [['세발자전거', '바퀴', 3, '대'], ['자동차', '바퀴', 4, '대'], ['두발자전거', '바퀴', 2, '대'], ['문어', '다리', 8, '마리'], ['개미', '다리', 6, '마리'], ['강아지', '다리', 4, '마리'], ['불가사리', '팔', 5, '마리'], ['거미', '다리', 8, '마리']];
const sums = {
    id: 'g2-sums-products', name: '덧셈식과 곱셈식', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const [a, k] = rand.until(() => [rand.int(2, 9), rand.int(3, 6)], ([x, y]) => x !== y);
        const long = (x, n) => range(n).map(() => x).join(' + ');
        if (level === 1) return { q: `${long(a, k)} = ${a} × □에서 □에 알맞은 수를 쓰세요.`, input: 'number', given: { a, k }, solution: String(k), ans: String(k), exp: `${a}을 ${k}번 더했으므로 ${a} × ${k}이에요.`, hint: '같은 수를 몇 번 더했나요?' };
        if (level === 2) {
            const [thing, piece, each, unit] = rand.pick(RIDES);
            const n = rand.until(() => rand.int(2, 9), (v) => v !== each);
            const right = `${each} × ${n}`;
            const choices = mixChoices(rand, right, rand.shuffle([`${each} + ${n}`, `${each} × ${n + 1}`, `${each + 1} × ${n}`, `${each} - ${n}`]).filter((c) => !c.includes('-') || each > n));
            return { q: `${thing} ${n}${unit}의 ${piece}는 모두 몇 개인지 구하는 식을 고르세요. ${thing} 한 ${unit}의 ${piece}는 ${each}개예요.`.replaceAll('팔는', '팔은'), input: 'choice', choices, given: { each, n }, solution: right, ans: right, exp: `${each}개씩 ${n}묶음과 같으므로 ${right}이에요.`, hint: `${each}을 몇 번 더하면 될까요?` };
        }
        if (level === 3) {
            const [x, y] = rand.until(() => [rand.int(2, 5), rand.int(2, 5)], ([p, q]) => p !== q);
            const all = rand.shuffle([[x, y], [y, x], [x, y + 1], [x + 1, y]]);
            const draw = ([each, n]) => { const g = groups(each, n); return card(LABELS[all.findIndex((v) => v[0] === each && v[1] === n)], 352, 190, g.items); };
            const label = LABELS[all.findIndex((v) => v[0] === x && v[1] === y)];
            return { q: `${long(x, y)}에 알맞은 그림을 고르세요.`, input: 'choice', choices: all.map(draw), given: { x, y, all }, solution: label, ans: label, exp: `${x}개씩 ${y}묶음인 그림이에요.`, hint: '한 묶음에 몇 개, 묶음이 몇 개인지 차례로 보세요.' };
        }
        const right = [long(a, k), `${k} × ${a}`, `${a} × ${k - 1} + ${a}`];
        const wrong = [`${a} + ${k}`, `${a} × ${a}`, long(a, k - 1), `${a} × ${k} + ${a}`].filter((e) => !(e === `${a} + ${k}` && a + k === a * k));
        const used = rand.shuffle(right).slice(0, rand.int(2, 3));
        const choices = rand.shuffle([...used, ...rand.shuffle(wrong).slice(0, 5 - used.length)]);
        const solution = choices.filter((c) => used.includes(c));
        return { q: `${a} × ${k}과 크기가 같은 것을 모두 누르세요.`, input: 'pick', choices, given: { a, k }, solution, ans: solution.join(' / '), exp: `${a} × ${k} = ${a * k}이에요. 하나씩 계산해 견주어 보세요.`, hint: `${a} × ${k}은 ${a}을 몇 번 더한 것일까요?` };
    },
};

export const units21 = {
    '/grade/2/three-digit': [makeBlockNumber('g2-block-number'), makeSkip('g2-skip-three', 3), compareThree],
    '/grade/2/shapes': [findShape, pieces, cubes],
    '/grade/2/arithmetic': [addBlocks, columnGap, unknown],
    '/grade/2/sorting': [basis, sortButtons, makeTally('g2-tally')],
    '/grade/2/multiplication-link': [grouping, times, sums],
};
export const cmTypes = [measure, otherUnits];
