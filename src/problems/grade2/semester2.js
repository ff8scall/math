import { arrow, boxes, card, circle, clock, dots, LABELS, line, numberLine, numberTable, part, poly, rect, scene, table, text } from '../draw.js';
import { withParticle } from '../../utils/math/particles.js';
import { mixChoices, range, sum } from '../numbers.js';
import { cmTypes, makeSkip, makeTally } from './semester1.js';

// --- 네 자리 수
const coins = (counts, x, y) => {
    // counts: [1000, 100, 10, 1], each kind in rows of five
    let top = y;
    return counts.flatMap((n, k) => {
        if (!n) return [];
        const value = [1000, 100, 10, 1][k];
        const [w, h] = k === 0 ? [62, 30] : [36, 36];
        const perRow = k === 0 ? 5 : 8;
        const items = range(n).flatMap((i) => {
            const [left, high] = [x + (i % perRow) * w, top + Math.floor(i / perRow) * h];
            return [k === 0 ? rect(left, high, w - 4, h - 4, 'b') : circle(left + 16, high + 16, 15, k === 1 ? 'soft' : k === 2 ? 'a' : 'white'), text(left + (k === 0 ? w / 2 - 2 : 16), high + (k === 0 ? h / 2 - 1 : 17), value, { size: k === 0 ? 15 : 13 })];
        });
        top += Math.ceil(n / perRow) * h + 4;
        return items;
    });
};
const coinHeight = (counts) => counts.reduce((h, n, k) => (n ? h + Math.ceil(n / (k ? 8 : 5)) * (k ? 36 : 30) + 4 : h), 14);
const money = {
    id: 'g2-money', name: '돈으로 알아보는 네 자리 수', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 1) {
            const have = rand.int(1, 9);
            const missing = rand.bool();
            const goal = missing ? 1000 : rand.int(2, 9) * 1000;
            if (!missing) return { q: `${goal}원은 100원짜리 동전으로 몇 개일까요?`, input: 'number', unit: '개', figure: scene(330, 44, coins([goal / 1000 > 5 ? 0 : goal / 1000, 0, 0, 0], 8, 8), { mm: 76 }), given: { goal }, solution: String(goal / 100), ans: `${goal / 100}개`, exp: `1000원은 100원짜리 10개이므로 ${goal}원은 ${goal / 100}개예요.`, hint: '1000원은 100원짜리 몇 개와 같을까요?' };
            return { q: `1000원이 되려면 얼마가 더 있어야 할까요?`, input: 'number', unit: '원', figure: scene(310, coinHeight([0, have, 0, 0]), coins([0, have, 0, 0], 8, 8), { mm: 72 }), given: { have }, solution: String(1000 - have * 100), ans: `${1000 - have * 100}원`, exp: `100원짜리 10개가 1000원이에요. ${10 - have}개가 더 있어야 해요.`, hint: '100이 10개이면 1000이에요.' };
        }
        if (level === 4) {
            const [t, h] = [rand.int(1, 4), rand.int(1, 6)];
            const total = t * 1000 + h * 100;
            const name = ([a, b]) => [a && `1000원 ${a}장`, b && `100원 ${b}개`].filter(Boolean).join(', ');
            const right = [[t, h], [t - 1, h + 10], [0, t * 10 + h]].filter(([a], i, all) => all.findIndex((v) => v[0] === a) === i);
            const wrong = rand.shuffle([[t - 1, h + 1], [t, h + 10], [0, t + h], [t + 1, h]]).filter(([a, b], i, all) => a * 1000 + b * 100 !== total && all.findIndex((v) => v.join() === `${a},${b}`) === i).slice(0, 2);
            const choices = rand.shuffle([...right, ...wrong].map(name));
            const solution = choices.filter((c) => right.map(name).includes(c));
            return { q: `${total}원과 같은 것을 모두 누르세요.`, input: 'pick', choices, given: { total }, solution, ans: solution.join(' / '), exp: '1000원 1장은 100원짜리 10개로 바꿀 수 있어요.', hint: '100원짜리 10개를 1000원 1장으로 바꾸어 생각해 보세요.' };
        }
        const counts = level === 2 ? rand.pick([[1, 0, 1, 1], [1, 1, 0, 1], [1, 1, 1, 0], [1, 0, 0, 1], [1, 0, 1, 0]]).map((v, i) => (v ? rand.int(1, i ? 8 : 5) : 0)) : [rand.int(1, 5), rand.int(11, 15), rand.int(0, 6), 0];
        const total = counts[0] * 1000 + counts[1] * 100 + counts[2] * 10 + counts[3];
        const words = counts.map((n, k) => n && `${[1000, 100, 10, 1][k]}원 ${n}${k ? '개' : '장'}`).filter(Boolean).join(', ');
        return { q: '모두 얼마일까요?', input: 'number', unit: '원', figure: scene(330, coinHeight(counts), coins(counts, 8, 8), { mm: 74 }), given: { counts }, solution: String(total), ans: `${total}원`, exp: `${words}이므로 ${total}원이에요.${level === 3 ? ` 100원짜리 10개는 1000원과 같아요.` : ''}`, hint: level === 3 ? '100원짜리 10개를 먼저 묶어 보세요.' : '없는 돈의 자리에는 0을 써요.' };
    },
};
const placeTable = (n) => scene(270, 72, table(6, 6, [64, 64, 64, 64], 30, [['천', '백', '십', '일'], String(n).split('')], true), { mm: 58, px: 330 });
const values = {
    id: 'g2-place-value', name: '숫자가 나타내는 값과 크기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 1) {
            const digits = rand.shuffle(range(9, 1)).slice(0, 4);
            const at = rand.int(0, 3);
            const answer = digits[at] * 10 ** (3 - at);
            const n = digits.join('');
            return { q: `${n}에서 숫자 ${digits[at]}은 얼마를 나타낼까요?`, input: 'number', figure: placeTable(n), given: { n: Number(n), digit: digits[at] }, solution: String(answer), ans: String(answer), exp: `${digits[at]}은 ${['천', '백', '십', '일'][at]}의 자리 숫자이므로 ${answer}을 나타내요.`, hint: '그 숫자가 어느 자리에 있는지 표에서 찾아보세요.' };
        }
        if (level === 2) {
            const d = rand.int(2, 9);
            const list = range(4).map((at) => { const other = rand.shuffle(range(10).filter((v) => v !== d)).slice(0, 4); if (other[0] === 0) other[0] = d === 1 ? 2 : 1; return Number(range(4).map((i) => (i === at ? d : other[i])).join('')); });
            const at = rand.int(0, 3);
            return { q: `숫자 ${d}이 ${d * 10 ** (3 - at)}을 나타내는 수를 고르세요.`, input: 'choice', choices: rand.shuffle(list).map(String), given: { d, value: d * 10 ** (3 - at) }, solution: String(list[at]), ans: String(list[at]), exp: `${list[at]}에서 ${d}은 ${['천', '백', '십', '일'][at]}의 자리 숫자예요.`, hint: `${d}이 어느 자리에 있어야 할지 먼저 생각해 보세요.` };
        }
        if (level === 3) {
            const list = rand.until(() => { const a = rand.int(1, 9); const [b, c] = rand.shuffle(range(10)).slice(0, 2); const d = rand.int(0, 9); return [[a, b, c, d], [a, c, b, d], [a, b, d, c], [rand.int(1, 9), c, b, 9]].map((v) => Number(v.join(''))).slice(0, 4); }, (l) => new Set(l).size === 4).slice(0, rand.int(3, 4));
            const isUp = rand.bool();
            const solution = [...list].sort((a, b) => (isUp ? a - b : b - a)).map(String);
            return { q: `${isUp ? '작은' : '큰'} 수부터 차례대로 누르세요.`, input: 'order', choices: rand.shuffle(list).map(String), given: {}, solution, ans: solution.join(', '), exp: '천의 자리부터 차례로 견주고, 같으면 다음 자리를 봐요.', hint: '천의 자리 숫자가 같으면 백의 자리를 보세요.' };
        }
        const [t, h, z] = rand.until(() => [rand.int(1, 8), rand.int(0, 9), rand.int(0, 9)], ([, a, b]) => a + b > 0);
        const kind = rand.int(0, 1);
        const o = kind ? t : rand.int(0, 9);
        const n = t * 1000 + h * 100 + z * 10 + o;
        return { q: '설명에 알맞은 네 자리 수를 쓰세요.', input: 'number', figure: scene(330, 118, [`${t * 1000}보다 크고 ${(t + 1) * 1000}보다 작아요.`, `백의 자리 숫자는 ${h}이에요.`, `십의 자리 숫자는 ${z}이에요.`, kind ? '일의 자리와 천의 자리 숫자가 같아요.' : `일의 자리 숫자는 ${o}이에요.`].map((s, i) => text(12, 18 + i * 27, `· ${s.replace(/([013678])이에요/, '$1이에요').replace(/([2459])이에요/, '$1예요')}`, { anchor: 'start', size: 16 })), { mm: 68, px: 380 }), given: { t, h, z, o: kind ? 'same' : o }, solution: String(n), ans: String(n), exp: `천의 자리는 ${t}, 백의 자리는 ${h}, 십의 자리는 ${z}, 일의 자리는 ${o}이에요.`, hint: '첫 번째 설명에서 천의 자리 숫자를 먼저 찾으세요.' };
    },
};

// --- 곱셈구구
const timesTable = {
    id: 'g2-times-table', name: '곱셈표', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const head = (r, c) => (r === 0 || c === 0 ? 'soft' : 'white');
        if (level === 1) {
            const n = rand.int(2, 9);
            const from = rand.int(1, 4);
            const gap = rand.int(1, 5);
            const answer = n * (from + gap);
            return { q: `${n}단 곱셈구구예요. ?에 알맞은 수를 쓰세요.`, input: 'number', figure: scene(330, 74, numberTable(8, 6, 45, 1, 7, (r, c) => (c === 0 ? '×' : from + c - 1), { fill: () => 'soft', size: 17 }).filter((i) => i.t !== 'rect').concat(range(7).flatMap((c) => [rect(8 + c * 45, 6, 45, 30, 'soft'), rect(8 + c * 45, 36, 45, 32, c === 0 ? 'soft' : c === gap + 1 ? 'mark' : 'white'), text(30 + c * 45, 53, c === 0 ? n : c === gap + 1 ? '?' : n * (from + c - 1), { size: 17, bold: c === gap + 1 })]), range(7).map((c) => text(30 + c * 45, 22, c === 0 ? '×' : from + c - 1, { size: 17 }))).filter((i, k) => k >= 7), { mm: 76 }), given: { seen: range(6).map((i) => (i === gap ? null : n * (from + i))) }, solution: String(answer), ans: String(answer), exp: `${n}단은 ${n}씩 커져요. ${n} × ${from + gap} = ${answer}이에요.`, hint: `옆의 수보다 얼마나 큰지 보세요. ${n}씩 커져요.` };
        }
        if (level === 2) {
            const [r0, c0] = [rand.int(2, 6), rand.int(2, 6)];
            const [r, c] = [rand.int(1, 4), rand.int(1, 4)];
            const answer = (r0 + r - 1) * (c0 + c - 1);
            return { q: '두 수의 곱을 쓰는 곱셈표예요. ?에 알맞은 수를 쓰세요.', input: 'number', figure: scene(196, 196, numberTable(8, 8, 36, 5, 5, (i, j) => (i === 0 && j === 0 ? '×' : i === 0 ? c0 + j - 1 : j === 0 ? r0 + i - 1 : i === r && j === c ? '?' : ''), { fill: head, size: 16 }), { mm: 46, px: 260, help: [arrow(22 + 36, 26 + r * 36, 4 + c * 36, 26 + r * 36, 'help'), arrow(26 + c * 36, 46, 26 + c * 36, 6 + r * 36, 'help')].flat() }), given: { a: r0 + r - 1, b: c0 + c - 1 }, solution: String(answer), ans: String(answer), exp: `왼쪽의 ${r0 + r - 1}과 위의 ${c0 + c - 1}이 만나는 칸이므로 ${r0 + r - 1} × ${c0 + c - 1} = ${answer}이에요.`, hint: '?에서 왼쪽 끝과 위쪽 끝의 수를 찾아보세요.' };
        }
        if (level === 3) {
            const product = rand.pick([12, 16, 18, 24, 36, 8, 20, 30, 40, 42, 56, 72]);
            const index = (r, c) => (r > 0 && c > 0 ? (r - 1) * 8 + c - 1 : null);
            const solution = range(64).filter((i) => (Math.floor(i / 8) + 2) * ((i % 8) + 2) === product);
            return { q: `곱셈표에서 곱이 ${product}인 칸을 모두 칠하세요.`, input: 'parts', places: 'exact', figure: scene(322, 322, numberTable(8, 8, 34, 9, 9, (r, c) => (r === 0 && c === 0 ? '×' : r === 0 ? c + 1 : c === 0 ? r + 1 : ''), { fill: head, size: 16, painted: index }), { mm: 72, px: 420 }), given: { product }, solution, ans: solution.map((i) => `${Math.floor(i / 8) + 2}×${(i % 8) + 2}`).join(', '), exp: `두 수를 바꾸어 곱해도 곱이 같아서 모두 ${solution.length}칸이에요.`, hint: `2 × □가 ${product}이 되는지부터, 3단, 4단 차례로 찾아보세요.` };
        }
        const [r0, c0] = [rand.int(2, 7), rand.int(2, 7)];
        const [r, c] = [rand.int(0, 2), rand.int(0, 2)];
        const hide = rand.pick(range(9).filter((i) => Math.floor(i / 3) !== r && i % 3 !== c));
        const answer = (r0 + r) * (c0 + c);
        return { q: '곱셈표의 한 부분이에요. ?에 알맞은 수를 쓰세요.', input: 'number', figure: scene(160, 160, numberTable(8, 8, 48, 3, 3, (i, j) => (i === r && j === c ? '?' : i * 3 + j === hide ? '' : (r0 + i) * (c0 + j)), { size: 18 }), { mm: 38, px: 220 }), given: { cells: range(9).map((i) => (i === r * 3 + c || i === hide ? null : (r0 + Math.floor(i / 3)) * (c0 + (i % 3)))), at: r * 3 + c }, solution: String(answer), ans: String(answer), exp: `이 줄은 ${r0 + r}단이라 옆으로 ${r0 + r}씩 커져요. 답은 ${answer}이에요.`, hint: '옆으로 갈 때와 아래로 갈 때 몇씩 커지는지 보세요.' };
    },
};
const dotArray = {
    id: 'g2-dot-array', name: '곱을 나누어 구하기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const [rows, cols] = rand.until(() => [rand.int(3, 9), rand.int(3, 9)], ([a, b]) => a !== b && (level !== 3 || a > 5) && (level !== 4 || (a > 3 && b > 3)));
        const w = cols * 24 + 20;
        const h = rows * 24 + 16;
        const size = { mm: Math.max(36, w / 4.2), px: Math.max(150, w * 1.15) };
        if (level === 1) return { q: '점은 모두 몇 개일까요?', input: 'number', unit: '개', figure: scene(w, h, dots(22, 20, rows, cols), size), given: { rows, cols }, solution: String(rows * cols), ans: `${rows * cols}개`, exp: `한 줄에 ${cols}개씩 ${rows}줄이므로 ${cols} × ${rows} = ${rows * cols}이에요.`, hint: '한 줄에 몇 개인지, 몇 줄인지 세어 보세요.' };
        if (level === 2) {
            const isFirst = rand.bool();
            return { q: `${isFirst ? `${rows} × ${cols} = ${cols} × □` : `${rows} × ${cols} = □ × ${rows}`}에서 □에 알맞은 수를 쓰세요.`, input: 'number', figure: scene(w, h, dots(22, 20, rows, cols), size), given: { rows, cols, isFirst }, solution: String(isFirst ? rows : cols), ans: String(isFirst ? rows : cols), exp: `곱하는 두 수의 순서를 바꾸어도 곱은 ${rows * cols}으로 같아요.`, hint: '그림을 옆으로 돌려서 세면 어떤 곱셈식이 될까요?' };
        }
        if (level === 3) {
            const asked = rand.int(0, 1);
            const rest = rows - 5;
            const answer = asked ? rows * cols : rest * cols;
            return { q: asked ? `${cols}개씩 5줄은 ${cols * 5}개예요. ${cols}개씩 ${rows}줄은 몇 개일까요?` : `${cols} × ${rows}은 ${cols} × 5보다 얼마나 더 클까요?`, input: 'number', figure: scene(w, h + 8, [...dots(22, 20, 5, cols), ...dots(22, 148, rest, cols, { fill: () => 'b' }), line(6, 134, w - 6, 134, 'dash')], size), given: { rows, cols, asked }, solution: String(answer), ans: String(answer), exp: asked ? `${cols} × 5 = ${cols * 5}에 ${cols} × ${rest} = ${cols * rest}을 더하면 ${answer}이에요.` : `${cols}개씩 ${rest}줄이 더 있으므로 ${cols} × ${rest} = ${answer}만큼 더 커요.`, hint: '아래쪽의 색이 다른 점만 더 있어요.' };
        }
        const [gr, gc] = rand.pick([[2, 2], [2, 3], [3, 2]]);
        const answer = rows * cols - gr * gc;
        const all = dots(22, 20, rows, cols).filter((_, i) => !(Math.floor(i / cols) >= rows - gr && i % cols >= cols - gc));
        return { q: '점은 모두 몇 개일까요?', input: 'number', unit: '개', figure: scene(w, h, all, { ...size, help: [rect(22 + (cols - gc) * 24 - 11, 20 + (rows - gr) * 24 - 11, gc * 24 - 2, gr * 24 - 2, 'none', 'help')] }), given: { rows, cols }, solution: String(answer), ans: `${answer}개`, exp: `빈 곳까지 채우면 ${cols} × ${rows} = ${rows * cols}개이고, 빈 곳은 ${gr * gc}개이므로 ${rows * cols} - ${gr * gc} = ${answer}개예요.`, hint: '빈 곳을 채웠다고 생각하고 구한 다음, 빈 곳만큼 빼 보세요.' };
    },
};
const target = (hits) => {
    // hits: how many arrows scored 0, 1, 2, 3
    const RINGS = [[74, 62], [54, 45], [36, 28], [17, 9]];
    return [circle(90, 90, 82, 'white'), circle(90, 90, 62, 'soft'), circle(90, 90, 43, 'b'), circle(90, 90, 22, 'a'), text(90, 91, 3, { size: 14, bold: true }), text(90, 58, 2, { size: 14, bold: true }), text(90, 38, 1, { size: 14, bold: true }), text(90, 18, 0, { size: 14, bold: true }),
        ...hits.flatMap((n, score) => range(n).map((i) => { const a = (40 + i * (280 / Math.max(1, n)) + score * 25) * Math.PI / 180; const r = [72, 52, 33, 14][score]; return circle(90 + r * Math.sin(a), 90 - r * Math.cos(a), 4, 'dark'); })), ...RINGS.slice(0, 0)];
};
const zeroOne = {
    id: 'g2-zero-one', name: '1의 곱과 0의 곱', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const draw = (hits) => scene(180, 180, target(hits), { mm: 42, px: 240 });
        if (level === 1) {
            const score = rand.int(0, 3);
            const n = rand.int(2, 6);
            return { q: `${score}점에 ${n}번 맞혔어요. 모두 몇 점일까요?`, input: 'number', unit: '점', figure: draw(range(4).map((s) => (s === score ? n : 0))), given: { hits: range(4).map((s) => (s === score ? n : 0)) }, solution: String(score * n), ans: `${score * n}점`, exp: score === 0 ? `0을 ${n}번 더해도 0이므로 0 × ${n} = 0이에요.` : `${score} × ${n} = ${score * n}이에요.`, hint: '한 번에 몇 점씩, 몇 번 맞혔나요?' };
        }
        if (level === 2) {
            const n = rand.int(2, 9);
            const [text1, answer] = rand.pick([[`0 × ${n} = □`, 0], [`${n} × 0 = □`, 0], [`1 × ${n} = □`, n], [`${n} × 1 = □`, n], [`□ × ${n} = ${n}`, 1], [`□ × ${n} = 0`, 0]]);
            return { q: `${text1}에서 □에 알맞은 수를 쓰세요.`, input: 'number', given: { text: text1 }, solution: String(answer), ans: String(answer), exp: '0과 어떤 수의 곱은 늘 0이고, 1과 어떤 수의 곱은 늘 그 수예요.', hint: `빈 접시 ${n}개에는 사탕이 몇 개 있을까요? 1개씩 놓인 접시라면요?` };
        }
        if (level === 3) {
            const hits = rand.until(() => [rand.int(1, 4), rand.int(0, 4), rand.int(0, 4), rand.int(0, 3)], (h) => h.slice(1).filter(Boolean).length > 1 && sum(h) <= 10);
            const total = sum(hits.map((n, s) => n * s));
            return { q: '맞힌 곳을 보고 모두 몇 점인지 구하세요.', input: 'number', unit: '점', figure: scene(350, 180, [...target(hits), ...table(200, 20, [70, 70], 28, [['점수', '횟수'], ...hits.map((n, s) => [`${s}점`, `${n}번`])])], { mm: 78, px: 460 }), given: { hits }, solution: String(total), ans: `${total}점`, exp: `${hits.map((n, s) => `${s} × ${n} = ${s * n}`).join(', ')}이므로 모두 ${total}점이에요.`, hint: '점수마다 (점수) × (횟수)를 구해 더하세요. 0점은 몇 번 맞혀도 0점이에요.' };
        }
        const [zero, one, three] = [rand.int(1, 3), rand.int(1, 5), rand.int(1, 5)];
        const best = rand.int(2, 3);
        const total = one + three * best;
        return { q: `0점에 ${zero}번, 1점에 ${one}번, ${best}점에 몇 번 맞혀서 모두 ${total}점이에요. ${best}점에는 몇 번 맞혔을까요?`, input: 'number', unit: '번', given: { zero, one, best, total }, solution: String(three), ans: `${three}번`, exp: `1점 ${one}번은 ${one}점이므로 ${best}점으로 얻은 점수는 ${total - one}점이에요. ${best} × ${three} = ${total - one}이에요.`, hint: '전체 점수에서 1점으로 얻은 점수를 빼 보세요.' };
    },
};

// --- 길이 재기 (m와 cm)
const cm = (n) => (n % 100 ? `${Math.floor(n / 100) ? `${Math.floor(n / 100)}m ` : ''}${n % 100}cm` : `${n / 100}m`);
const metres = {
    id: 'g2-metres', name: '몇 m 몇 cm', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 1) {
            const m = rand.int(1, 3);
            const at = rand.until(() => rand.int(3, 47), (v) => v % 10 !== 0);
            const tape = numberLine(24, 52, 300, 0, 50, range(51).map((v) => [v, v % 10 === 0 ? (v === 0 ? `${m}m` : v) : undefined]), 13);
            return { q: `줄자의 화살표가 가리키는 길이는 ${m}m 몇 cm일까요?`, input: 'number', unit: 'cm', figure: scene(348, 84, [...tape.items, ...arrow(tape.at(at), 12, tape.at(at), 44)], { mm: 80, px: 520 }), given: { at }, solution: String(at), ans: `${m}m ${at}cm`, exp: `${m}m에서 작은 눈금 ${at}칸을 더 갔으므로 ${m}m ${at}cm예요.`, hint: '작은 눈금 한 칸이 1cm예요. 10씩 먼저 세어 보세요.' };
        }
        if (level === 2) {
            const n = rand.int(1, 9) * 100 + (rand.bool() ? rand.int(1, 9) : rand.int(10, 99));
            const isDown = rand.bool();
            return isDown ? { q: `${cm(n)}는 몇 cm일까요?`, input: 'number', unit: 'cm', given: { n }, solution: String(n), ans: `${n}cm`, exp: `${Math.floor(n / 100)}m는 ${Math.floor(n / 100) * 100}cm이므로 ${n}cm예요.`, hint: '1m는 몇 cm인지부터 생각해 보세요.' }
                : { q: `${n}cm는 ${Math.floor(n / 100)}m 몇 cm일까요?`, input: 'number', unit: 'cm', given: { n }, solution: String(n % 100), ans: `${cm(n)}`, exp: `${n}cm = ${Math.floor(n / 100) * 100}cm + ${n % 100}cm = ${cm(n)}예요.`, hint: '100cm를 1m로 바꾸고 남은 것을 보세요.' };
        }
        if (level === 3) {
            const m = rand.int(1, 8);
            const d = rand.int(1, 9);
            const list = rand.shuffle([[m * 100 + d * 10, true], [m * 100 + d, true], [m * 100 + (d < 9 ? d * 10 + 5 : 85), false], [(m + 1) * 100 + rand.int(1, 9), false]]).slice(0, 3);
            const isUp = rand.bool();
            const name = ([n, isMixed]) => (isMixed ? cm(n) : `${n}cm`);
            const solution = [...list].sort((a, b) => (isUp ? a[0] - b[0] : b[0] - a[0])).map(name);
            return { q: `${isUp ? '짧은' : '긴'} 길이부터 차례대로 누르세요.`, input: 'order', choices: list.map(name), given: {}, solution, ans: solution.join(', '), exp: `모두 몇 cm로 바꾸면 ${solution.map((s) => `${list.find((v) => name(v) === s)[0]}cm`).join(', ')}예요.`, hint: '모두 몇 cm인지로 바꾸어 견주어 보세요.' };
        }
        const cards = rand.shuffle(range(9, 1)).slice(0, 3);
        const isLong = rand.bool();
        const sorted = [...cards].sort((a, b) => (isLong ? b - a : a - b));
        const answer = sorted.join('');
        return { q: `카드를 한 번씩 써서 가장 ${isLong ? '긴' : '짧은'} 길이 □m □□cm를 만들어요. 몇 cm일까요?`, input: 'number', unit: 'cm', figure: scene(320, 80, [...boxes(8, 14, cards, { w: 40, h: 50, gap: 8, size: 22 }), rect(180, 18, 32, 42, 'white', 'dash'), text(223, 42, 'm'), rect(234, 18, 27, 42, 'white', 'dash'), rect(263, 18, 27, 42, 'white', 'dash'), text(304, 42, 'cm')], { mm: 74 }), given: { cards, isLong }, solution: answer, ans: `${answer}cm`, exp: `${cm(Number(answer))}이므로 ${answer}cm예요.`.replace('이므로', '이므로'), hint: 'm 자리에 어떤 카드를 놓아야 할까요?' };
    },
};
const lengths = {
    id: 'g2-length-sum', name: '길이의 합과 차', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const isPlus = level < 3;
        if (level === 4) {
            const each = rand.int(1, 2) * 100 + rand.int(2, 4) * 10;
            const over = rand.pick([10, 20, 30]);
            const answer = each * 2 - over;
            const w = 190;
            const lap = 40;
            return { q: `길이가 ${cm(each)}인 색 테이프 2장을 ${over}cm 겹쳐 이었어요. 전체 길이는 얼마일까요?`, input: 'choice', choices: mixChoices(rand, cm(answer), [each * 2, each * 2 + over, answer - over].map(cm)), figure: scene(360, 88, [rect(10, 34, w, 26, 'a'), rect(10 + w - lap, 34, w, 26, 'b'), rect(10 + w - lap, 34, lap, 26, 'mark'), text(80, 20, cm(each)), text(280, 20, cm(each)), text(10 + w - lap / 2, 76, `${over}cm`)], { mm: 78, px: 460 }), given: { each, over }, solution: cm(answer), ans: cm(answer), exp: `두 장의 길이를 더하면 ${cm(each * 2)}이고, 겹친 ${over}cm를 한 번 빼면 ${cm(answer)}예요.`, hint: '겹친 곳은 두 번 더해졌어요. 몇 번 빼야 할까요?' };
        }
        const [a, b] = rand.until(() => [rand.int(1, 7) * 100 + rand.int(level === 1 ? 1 : 10, level === 1 ? 8 : 89) * (level === 1 ? 10 : 1), rand.int(1, 5) * 100 + rand.int(level === 1 ? 1 : 5, level === 1 ? 8 : 89) * (level === 1 ? 10 : 1)], ([x, y]) => (isPlus ? (x % 100) + (y % 100) < 100 && x + y < 1000 : x - y >= 100 && x % 100 > y % 100));
        const answer = isPlus ? a + b : a - b;
        const others = [answer + (answer % 100 < 90 ? 10 : -10), answer + 100, isPlus ? answer - (b % 100) : answer + (b % 100), answer - 100].filter((n) => n > 0 && n !== answer);
        const scale = 320 / Math.max(a, isPlus ? a + b : a);
        const figure = isPlus ? scene(340, 60, [rect(10, 10, a * scale, 24, 'a'), rect(10 + a * scale, 10, b * scale, 24, 'b'), text(10 + (a * scale) / 2, 48, cm(a), { size: 14 }), text(10 + (a + b / 2) * scale, 48, cm(b), { size: 14 })], { mm: 78, px: 460 })
            : scene(340, 72, [rect(10, 6, a * scale, 22, 'a'), text(10 + (a * scale) / 2, 18, cm(a), { size: 14 }), rect(10, 32, b * scale, 22, 'b'), text(10 + Math.max(36, (b * scale) / 2), 44, cm(b), { size: 14 }), rect(10 + b * scale, 32, (a - b) * scale, 22, 'none', 'dash')], { mm: 78, px: 460 });
        return { q: isPlus ? `${cm(a)} + ${cm(b)}는 얼마일까요?` : `두 끈의 길이의 차는 얼마일까요?`, input: 'choice', choices: mixChoices(rand, cm(answer), rand.shuffle(others.map(cm))), figure, given: { a, b, isPlus }, solution: cm(answer), ans: cm(answer), exp: `m는 m끼리, cm는 cm끼리 ${isPlus ? '더하면' : '빼면'} ${cm(answer)}예요.`, hint: 'm와 cm를 따로 모아 계산하세요.' };
    },
};

// --- 시각과 시간
const at = (total) => { const [h, m] = [Math.floor(total / 60), total % 60]; const hour = ((h - 1) % 12) + 1; return m ? `${hour}시 ${m}분` : `${hour}시`; };
// The hands must not cover each other
const isApart = (h, m) => { const gap = Math.abs((h % 12) * 30 + m / 2 - m * 6) % 360; return Math.min(gap, 360 - gap) > 18; };
const readTime = {
    id: 'g2-read-time', name: '시계 읽기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const times = rand.until(() => range(3).map(() => rand.int(84, 143) * 5), (t) => { const s = [...t].sort((a, b) => a - b); return s[1] - s[0] >= 15 && s[2] - s[1] >= 15 && s[2] - s[0] < 150 && t.every((v) => isApart(Math.floor(v / 60), v % 60)); });
            const names = ['가', '나', '다'];
            const solution = [...names].sort((a, b) => times[names.indexOf(a)] - times[names.indexOf(b)]);
            return { q: '모두 오전이에요. 이른 시각부터 차례대로 누르세요.', input: 'order', choices: names, figure: scene(400, 148, times.flatMap((t, i) => [...clock(68 + i * 132, 64, 60, Math.floor(t / 60), t % 60), text(68 + i * 132, 138, names[i], { bold: true })]), { mm: 80, px: 520 }), given: { times }, solution, ans: solution.join(', '), exp: `${names.map((n, i) => `${n} ${at(times[i])}`).join(', ')}이에요.`, hint: '짧은바늘을 보고 몇 시인지부터 읽으세요.' };
        }
        const [h, m] = rand.until(() => [rand.int(1, 12), level === 3 ? rand.pick([50, 55]) : level === 1 ? rand.int(1, 11) * 5 : rand.int(1, 59)], ([a, b]) => isApart(a, b) && (level !== 2 || b % 5 !== 0));
        const total = (h === 12 ? 0 : h) * 60 + m + 720;
        const figure = scene(200, 200, clock(100, 100, 92, h, m), { mm: 44, px: 270 });
        const base = { figure, given: { h, m } };
        if (level === 2) return { ...base, q: `시계가 나타내는 시각은 ${h}시 몇 분일까요?`, input: 'number', unit: '분', solution: String(m), ans: `${h}시 ${m}분`, exp: `긴바늘이 ${Math.floor(m / 5) || 12}에서 작은 눈금 ${m % 5}칸을 더 갔으므로 ${m}분이에요.`, hint: '긴바늘이 지난 큰 숫자까지 5씩 세고, 작은 눈금은 1씩 더하세요.' };
        if (level === 3) {
            const next = (h % 12) + 1;
            const left = 60 - m;
            const right = `${next}시 ${left}분 전`;
            return { ...base, q: `${h}시 ${m}분을 다르게 읽은 것을 고르세요.`, input: 'choice', choices: rand.shuffle([right, `${h}시 ${left}분 전`, `${next}시 ${m}분 전`, `${next}시 ${left === 5 ? 10 : 5}분 전`]), solution: right, ans: right, exp: `${next}시가 되려면 ${left}분이 더 지나야 하므로 ${right}이에요.`, hint: '몇 분이 더 지나면 정각이 되나요?' };
        }
        const right = at(total);
        const swapped = `${Math.floor(m / 5)}시 ${(h % 12) * 5}분`;
        return { ...base, q: '시계가 나타내는 시각을 고르세요.', input: 'choice', choices: mixChoices(rand, right, [`${h}시 ${m / 5}분`, at(total + 60), ...((h % 12) ? [swapped] : []), at(total - 60)]), solution: right, ans: right, exp: `긴바늘이 ${m / 5}을 가리키면 ${m}분이고, 짧은바늘이 ${h}과 ${(h % 12) + 1} 사이에 있으므로 ${h}시예요.`, hint: '긴바늘이 숫자 1을 가리키면 5분이에요. 5씩 세어 보세요.' };
    },
};
const timeBand = (start, filled = () => 'white', painted = false) => {
    // Two hours in pieces of ten minutes
    return [...range(12).map((i) => { const cell = rect(16 + i * 27, 22, 27, 40, filled(i)); return painted ? part(i, cell, `${at(start + i * 10)}부터 10분`) : cell; }), ...[0, 6, 12].flatMap((i) => [line(16 + i * 27, 14, 16 + i * 27, 70, 'bold'), text(i === 12 ? 334 : 16 + i * 27 + (i ? 0 : 6), 80, at(start + i * 10), { size: 14 })])];
};
const duration = {
    id: 'g2-duration', name: '걸린 시간', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 1) {
            const m = rand.int(1, 11) * 5;
            const isDown = rand.bool();
            return isDown ? { q: `1시간 ${m}분은 몇 분일까요?`, input: 'number', unit: '분', given: { m, isDown }, solution: String(60 + m), ans: `${60 + m}분`, exp: `1시간은 60분이므로 60 + ${m} = ${60 + m}분이에요.`, hint: '긴바늘이 한 바퀴 도는 데 몇 분이 걸릴까요?' }
                : { q: `${60 + m}분은 1시간 몇 분일까요?`, input: 'number', unit: '분', given: { m, isDown }, solution: String(m), ans: `1시간 ${m}분`, exp: `${60 + m}분에서 60분을 1시간으로 바꾸면 ${m}분이 남아요.`, hint: '1시간은 60분이에요.' };
        }
        const hour = rand.int(1, 10) * 60;
        const [a, b] = rand.until(() => [rand.int(1, 5), rand.int(7, 11)], ([x, y]) => y - x <= 10);
        const [start, end] = [hour + a * 10, hour + b * 10];
        const spent = end - start;
        const band = (extra) => scene(356, 92, timeBand(hour, () => 'white'), { mm: 78, px: 480, ...extra });
        const painted = timeBand(hour, (i) => (i >= a && i < b ? 'mark' : 'white'));
        if (level === 2) return { q: `${at(start)}부터 ${at(end)}까지 걸린 시간만큼 칠하세요. 한 칸은 10분이에요.`, input: 'parts', places: 'exact', figure: scene(356, 92, timeBand(hour, () => 'white', true), { mm: 78, px: 480 }), given: { start: start - hour, end: end - hour }, solution: range(b - a, a), ans: `${b - a}칸 (${spent}분)`, exp: `${at(start)}부터 ${at(end)}까지는 10분짜리 ${b - a}칸이므로 ${spent}분이에요.`, hint: `먼저 ${at(start)}이 어디인지 찾으세요. 굵은 선이 정각이에요.` };
        if (level === 3) return { q: '왼쪽 시각에 시작해서 오른쪽 시각에 끝났어요. 걸린 시간은 몇 분일까요?', input: 'number', unit: '분', figure: scene(356, 226, [...clock(82, 66, 62, Math.floor(start / 60), start % 60), arrow(158, 66, 198, 66), ...clock(274, 66, 62, Math.floor(end / 60), end % 60)], { mm: 78, px: 460, help: painted.map((i) => (i.t === 'line' ? { ...i, y1: i.y1 + 134, y2: i.y2 + 134 } : { ...i, y: i.y + 134 })) }), given: { start, end }, solution: String(spent), ans: `${spent}분`, exp: `${at(hour + 60)}까지 ${60 - a * 10}분, 그 뒤로 ${b * 10 - 60}분이므로 ${spent}분이에요.`, hint: '먼저 다음 정각까지 몇 분인지 보세요.' };
        const right = at(start);
        return { q: `책을 ${spent}분 동안 읽고 나니 ${at(end)}이 되었어요. 읽기 시작한 시각은 언제일까요?`, input: 'choice', choices: mixChoices(rand, right, [at(end + spent), at(start + 60), at(start - 10), at(start + 10)]), figure: band({ help: painted }), given: { end, spent }, solution: right, ans: right, exp: `${at(end)}에서 ${b * 10 - 60}분 전이 ${at(hour + 60)}이고, 거기서 ${60 - a * 10}분 더 전이면 ${right}이에요.`.replace('시이고', '시이고'), hint: '끝난 시각에서 거꾸로 가 보세요. 정각까지 먼저 가면 쉬워요.' };
    },
};
const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
const calendar = (x, y, first, count, until = count) => [
    ...DAYS.map((d, i) => [rect(x + i * 38, y, 38, 24, 'soft', 'thin'), text(x + 19 + i * 38, y + 13, d, { size: 13 })]).flat(),
    ...range(until).flatMap((d) => { const i = first + d; return [rect(x + (i % 7) * 38, y + 24 + Math.floor(i / 7) * 26, 38, 26, 'white', 'thin'), text(x + 19 + (i % 7) * 38, y + 38 + Math.floor(i / 7) * 26, d + 1, { size: 14 })]; }),
];
const days = {
    id: 'g2-days', name: '하루와 달력', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 1) {
            const n = rand.int(1, 4);
            const [q, answer, exp] = rand.pick([
                [`${n + 1}주일은 며칠일까요?`, (n + 1) * 7, `1주일은 7일이므로 7 × ${n + 1} = ${(n + 1) * 7}일이에요.`],
                [`1주일 ${n}일은 며칠일까요?`, 7 + n, `1주일은 7일이므로 7 + ${n} = ${7 + n}일이에요.`],
                [`1일 ${n * 2}시간은 몇 시간일까요?`, 24 + n * 2, `하루는 24시간이므로 24 + ${n * 2} = ${24 + n * 2}시간이에요.`],
                [`1년 ${n + 1}개월은 몇 개월일까요?`, 13 + n, `1년은 12개월이므로 12 + ${n + 1} = ${13 + n}개월이에요.`],
            ]);
            return { q, input: 'number', unit: q.includes('개월은') ? '개월' : q.includes('시간은') ? '시간' : '일', given: {}, solution: String(answer), ans: `${answer}${q.includes('개월은') ? '개월' : q.includes('시간은') ? '시간' : '일'}`, exp, hint: '하루는 24시간, 1주일은 7일, 1년은 12개월이에요.' };
        }
        if (level === 2) {
            const first = rand.int(0, 6);
            const day = rand.int(0, 6);
            const nth = rand.int(2, 4);
            const answer = ((day - first + 7) % 7) + 1 + (nth - 1) * 7;
            return { q: `찢어진 달력이에요. 이달의 ${['', '첫째', '둘째', '셋째', '넷째'][nth]} ${DAYS[day]}요일은 며칠일까요?`, input: 'number', unit: '일', figure: scene(286, 24 + 26 * Math.ceil((first + 9) / 7) + 16, calendar(10, 8, first, 30, 9), { mm: 68, px: 380 }), given: { first, day, nth }, solution: String(answer), ans: `${answer}일`, exp: `첫째 ${DAYS[day]}요일이 ${((day - first + 7) % 7) + 1}일이고, 같은 요일은 7일마다 돌아와요.`, hint: '같은 요일은 며칠마다 돌아올까요?' };
        }
        if (level === 3) {
            const [a, b] = [rand.int(7, 11), rand.int(1, 9)];
            const hours = 12 - a + b;
            return { q: `오전 ${a}시부터 오후 ${b}시까지는 몇 시간일까요?`, input: 'number', unit: '시간', figure: scene(350, 76, [...range(24).map((i) => rect(18 + i * 13, 22, 13, 28, 'white', 'thin')), line(18, 14, 18, 58, 'bold'), line(174, 14, 174, 58, 'bold'), line(330, 14, 330, 58, 'bold'), text(96, 10, '오전', { size: 13 }), text(252, 10, '오후', { size: 13 }), ...[0, 6, 12, 18, 24].map((i) => text(18 + i * 13, 67, i > 12 ? i - 12 : i, { size: 12 }))], { mm: 78, px: 480, after: range(hours).map((i) => rect(18 + (a + i) * 13, 22, 13, 28, 'mark')) }), given: { a, b }, solution: String(hours), ans: `${hours}시간`, exp: `낮 12시까지 ${12 - a}시간, 그 뒤로 ${b}시간이므로 ${hours}시간이에요.`, hint: '낮 12시까지 몇 시간인지 먼저 구하세요.' };
        }
        const month = rand.int(1, 11);
        const length = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
        const first = rand.int(0, 6);
        const add = rand.pick([7, 10, 14]);
        const start = rand.int(length - 6, length - 1);
        const day = start + add - length;
        const right = `${month + 1}월 ${day}일`;
        return { q: `${month}월 ${start}일부터 ${add === 10 ? '10일' : `${add / 7}주일`} 뒤는 며칠일까요?`, input: 'choice', choices: mixChoices(rand, right, [`${month + 1}월 ${day + 1}일`, `${month}월 ${Math.max(1, start - 7)}일`, `${month + 1}월 ${day + 7}일`, `${month + 1}월 ${day + 2}일`]), figure: scene(286, 24 + 26 * Math.ceil((first + length) / 7) + 38, [text(143, 12, `${month}월`, { bold: true }), ...calendar(10, 26, first, length)], { mm: 68, px: 380 }), given: { start, add, length, month }, solution: right, ans: right, exp: `${month}월은 ${length}일까지 있으므로 ${length - start}일이 지나면 ${month}월의 마지막 날이에요. ${day}일이 더 지나면 ${right}이에요.`, hint: `${month}월이 며칠까지 있는지 달력에서 확인하세요.` };
    },
};

// --- 규칙 찾기
const FORMS = [(x, y, r, f) => circle(x, y, r, f), (x, y, r, f) => poly([[x, y - r], [x + r, y + r * 0.8], [x - r, y + r * 0.8]], f), (x, y, r, f) => rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8, f)];
const quarter = (x, y, s, on) => range(4).map((i) => rect(x + [0, 1, 1, 0][i] * s, y + [0, 0, 1, 1][i] * s, s, s, i === on ? 'mark' : 'white'));
const pattern = {
    id: 'g2-pattern', name: '되풀이되는 무늬', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 4) {
            const isDark = rand.bool();
            const from = rand.int(1, 2);
            const n = rand.int(from + 2, 5);
            const list = range(n - from + 1, from).flatMap((k) => [...range(k).map(() => 1), 0]);
            const size = Math.min(26, 330 / list.length);
            return { q: `규칙에 따라 구슬을 꿰고 있어요. 다음에 이어질 ${isDark ? '색칠한' : '초록색'} 구슬은 몇 개일까요?`.replace('초록색', '색칠한'), input: 'number', unit: '개', figure: scene(350, 44, [line(4, 22, 346, 22, 'thin'), ...list.map((v, i) => circle(20 + i * size, 22, size * 0.45, v ? (isDark ? 'dark' : 'b') : 'white'))], { mm: 78, px: 460 }), given: { list }, solution: String(n + 1), ans: `${n + 1}개`, exp: `색칠한 구슬이 ${range(n - from + 1, from).join('개, ')}개로 1개씩 늘어나므로 다음은 ${n + 1}개예요.`, hint: '흰 구슬과 흰 구슬 사이에 있는 색칠한 구슬을 차례로 세어 보세요.' };
        }
        if (level === 3) {
            const start = rand.int(0, 3);
            const step = rand.pick([1, 3]);
            const list = range(6).map((i) => (start + i * step) % 4);
            const gap = rand.int(4, 5);
            const options = rand.shuffle(range(4));
            const label = LABELS[options.indexOf(list[gap])];
            return { q: '규칙에 따라 ?에 알맞은 모양을 고르세요.', input: 'choice', choices: options.map((v, i) => card(LABELS[i], 60, 60, quarter(10, 10, 20, v))), figure: scene(350, 60, list.flatMap((v, i) => (i === gap ? [rect(10 + i * 56, 10, 40, 40, 'none', 'dash'), text(30 + i * 56, 31, '?', { bold: true, size: 20 })] : quarter(10 + i * 56, 10, 20, v))), { mm: 78, px: 460 }), given: { list: list.map((v, i) => (i === gap ? null : v)), options }, solution: label, ans: label, exp: `색칠한 칸이 시계 ${step === 1 ? '방향' : '반대 방향'}으로 한 칸씩 옮겨 가요.`, hint: '색칠한 칸이 어느 쪽으로 도는지 손가락으로 따라가 보세요.' };
        }
        const motif = rand.pick(level === 1 ? [[0, 1, 1], [0, 1, 0, 2], [0, 1, 2], [0, 0, 1], [0, 1, 1, 2]] : [[0, 1, 1], [0, 1, 2], [0, 0, 1]]);
        const forms = rand.shuffle([0, 1, 2]);
        const colours = level === 1 ? [0, 0, 0, 0] : rand.pick([[0, 1], [0, 0, 1]]);
        const length = level === 1 ? Math.min(12, motif.length * 3) : 12;
        const seen = range(length).map((i) => [forms[motif[i % motif.length]], level === 1 ? 0 : colours[i % colours.length]]);
        const gap = level === 1 ? rand.until(() => rand.int(motif.length, length - 1), (g) => motif[g % motif.length] !== 0) : rand.int(6, 11);
        const FILL = ['white', 'a'];
        const options = rand.shuffle(level === 1 ? forms.map((f) => [f, 0]) : [seen[gap], [seen[gap][0], 1 - seen[gap][1]], [(seen[gap][0] + 1) % 3, seen[gap][1]], [(seen[gap][0] + 1) % 3, 1 - seen[gap][1]]]);
        const label = LABELS[options.findIndex((o) => o.join() === seen[gap].join())];
        const perRow = 6;
        return { q: '규칙에 따라 ?에 알맞은 것을 고르세요.', input: 'choice', choices: options.map(([f, c], i) => card(LABELS[i], 60, 60, [FORMS[f](30, 30, 20, FILL[c])])), figure: scene(330, Math.ceil(length / perRow) * 52 + 10, seen.flatMap(([f, c], i) => { const [x, y] = [34 + (i % perRow) * 52, 30 + Math.floor(i / perRow) * 52]; return i === gap ? [rect(x - 20, y - 20, 40, 40, 'none', 'dash'), text(x, y + 1, '?', { bold: true, size: 20 })] : [FORMS[f](x, y, 18, FILL[c])]; }), { mm: 74, px: 420 }), given: { seen: seen.map((v, i) => (i === gap ? null : v)), options }, solution: label, ans: label, exp: level === 1 ? `모양 ${motif.length}개가 한 묶음으로 되풀이돼요.` : `모양은 ${motif.length}개씩, 색은 ${colours.length}개씩 되풀이돼요.`, hint: level === 1 ? '어디까지가 한 묶음인지 선을 그어 보세요.' : '모양의 규칙과 색의 규칙을 따로 찾아보세요.' };
    },
};
const sumTable = {
    id: 'g2-sum-table', name: '덧셈표와 곱셈표의 규칙', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const head = (r, c) => (r === 0 || c === 0 ? 'soft' : 'white');
        const [r0, c0] = [rand.int(1, 5), rand.int(1, 5)];
        const size = { mm: 50, px: 280 };
        const make = (op, value, fill = head, painted, help) => scene(220, 220, numberTable(8, 8, 34, 6, 6, (r, c) => (r === 0 && c === 0 ? op : r === 0 ? c0 + c - 1 : c === 0 ? r0 + r - 1 : value(r, c)), { fill, size: 15, painted }), { ...size, ...(help && { help }) });
        if (level === 1) {
            const [r, c] = [rand.int(1, 5), rand.int(1, 5)];
            const [a, b] = [r0 + r - 1, c0 + c - 1];
            return { q: '두 수의 합을 쓰는 덧셈표예요. ?에 알맞은 수를 쓰세요.', input: 'number', figure: make('+', (i, j) => (i === r && j === c ? '?' : (i + j) % 3 === 0 ? r0 + i + c0 + j - 2 : '')), given: { a, b }, solution: String(a + b), ans: String(a + b), exp: `왼쪽의 ${a}과 위의 ${b}이 만나는 칸이므로 ${a} + ${b} = ${a + b}이에요.`, hint: '?에서 왼쪽 끝과 위쪽 끝의 수를 찾아보세요.' };
        }
        if (level === 2) {
            const [way, isOn, step] = rand.pick([['아래로 갈수록', (r, c) => c === 3, 1], ['오른쪽으로 갈수록', (r) => r === 3, 1], ['↘ 방향으로 갈수록', (r, c) => r === c, 2], ['↙ 방향으로 갈수록', (r, c) => r + c === 6, 0]]);
            const words = ['모두 같아요', '1씩 커져요', '2씩 커져요', '10씩 커져요'];
            return { q: `덧셈표에서 색칠한 수는 ${way} 어떻게 될까요?`, input: 'choice', choices: words, figure: make('+', (r, c) => r0 + r + c0 + c - 2, (r, c) => (r === 0 || c === 0 ? 'soft' : isOn(r, c) ? 'a' : 'white')), given: { cells: range(5).map((i) => { const [r, c] = range(25).map((k) => [Math.floor(k / 5) + 1, (k % 5) + 1]).filter(([a, b]) => isOn(a, b))[i]; return r0 + r + c0 + c - 2; }) }, solution: words[step], ans: words[step], exp: step === 0 ? '한 수는 1만큼 커지고 다른 수는 1만큼 작아져서 합이 같아요.' : `한 칸 갈 때마다 ${step}씩 커져요.`, hint: '색칠한 수를 차례로 읽어 보세요.' };
        }
        if (level === 3) {
            const total = r0 + c0 + rand.int(2, 6);
            const solution = range(25).filter((i) => r0 + Math.floor(i / 5) + c0 + (i % 5) === total);
            return { q: `덧셈표에서 합이 ${total}인 칸을 모두 칠하세요.`, input: 'parts', places: 'exact', figure: { ...make('+', () => '', head, (r, c) => (r && c ? (r - 1) * 5 + c - 1 : null)), px: 330 }, given: { r0, c0, total }, solution, ans: solution.map((i) => `${r0 + Math.floor(i / 5)}+${c0 + (i % 5)}`).join(', '), exp: '합이 같은 칸은 ↙ 방향으로 나란히 놓여요.', hint: '한 칸을 찾은 다음, 한 수를 1 크게 하고 다른 수를 1 작게 해 보세요.' };
        }
        const isRow = rand.bool();
        const fixed = rand.int(2, 4);
        const gap = rand.int(3, 5);
        const n = (isRow ? r0 : c0) + fixed - 1;
        const answer = isRow ? n * (c0 + gap - 1) : n * (r0 + gap - 1);
        const isOn = (r, c) => (isRow ? r === fixed : c === fixed);
        return { q: '곱셈표에서 색칠한 줄의 규칙을 찾아 ?에 알맞은 수를 쓰세요.', input: 'number', figure: make('×', (r, c) => (isOn(r, c) ? ((isRow ? c : r) === gap ? '?' : (r0 + r - 1) * (c0 + c - 1)) : ''), (r, c) => (r === 0 || c === 0 ? 'soft' : isOn(r, c) ? 'a' : 'white')), given: { seen: range(5, 1).map((i) => (i === gap ? null : n * ((isRow ? c0 : r0) + i - 1))) }, solution: String(answer), ans: String(answer), exp: `${n}단이므로 ${n}씩 커져요. 답은 ${answer}이에요.`, hint: '색칠한 줄에서 이웃한 두 수의 차를 구해 보세요.' };
    },
};
const shapesOf = {
    ㄴ자: (k) => [...range(k + 1).map((i) => [0, i]), ...range(k, 1).map((i) => [i, 0])],
    계단: (k) => range(k).flatMap((c) => range(k - c).map((h) => [c, h])),
    탑: (k) => [...range(3).map((c) => [c, 0]), ...range(k - 1).map((h) => [1, h + 1])],
    줄: (k) => range(k).flatMap((c) => [[c, 0], [c, 1]]),
    십자: (k) => [[k, k], ...range(k).flatMap((i) => [[i, k], [k * 2 - i, k], [k, i], [k, k * 2 - i]])],
};
const growing = {
    id: 'g2-growing', name: '쌓은 모양과 생활 속 규칙', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        if (level === 3) {
            const [each, row, seat] = [rand.int(5, 9), rand.int(2, 5), 0];
            const place = rand.int(2, each);
            const answer = (row - 1) * each + place + seat;
            const words = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째'];
            return { q: `의자가 한 줄에 ${each}개씩 있고 앞줄부터 차례로 번호가 있어요. ${words[row]} 줄 ${words[place]} 의자는 몇 번일까요?`, input: 'number', unit: '번', figure: scene(330, 36 + 3 * 32, [text(165, 10, '앞', { size: 13 }), ...range(3).flatMap((r) => range(each).flatMap((c) => [rect(12 + c * 34, 22 + r * 34, 30, 28, 'white'), ...(r === 0 || (r === 1 && c < 2) ? [text(27 + c * 34, 37 + r * 34, r * each + c + 1, { size: 13 })] : [])]))], { mm: 74, px: 420 }), given: { each, row, place }, solution: String(answer), ans: `${answer}번`, exp: `앞의 ${row - 1}줄에 ${each} × ${row - 1} = ${each * (row - 1)}개가 있고, 거기서 ${place}째이므로 ${answer}번이에요.`.replace(/거기서 (\d+)째/, '거기서 $1번째'), hint: '한 줄 뒤로 갈 때마다 번호가 몇씩 커지는지 보세요.' };
        }
        if (level === 2) {
            const first = rand.int(0, 6);
            const kind = rand.pick([['아래로', 7, (i, k) => i % 7 === k], ['오른쪽으로', 1, (i, k) => Math.floor(i / 7) === 1 + (k % 2)], ['↘ 방향으로', 8, (i, k) => (i % 7) - Math.floor(i / 7) === (k % 3)], ['↙ 방향으로', 6, (i, k) => (i % 7) + Math.floor(i / 7) === 4 + (k % 3)]]);
            const k = rand.int(0, 6);
            const [way, step, test] = kind;
            const on = range(30).filter((d) => test(first + d, k));
            const h = 24 + 26 * Math.ceil((first + 30) / 7) + 16;
            const items = calendar(10, 8, first, 30).map((item) => item);
            const marks = on.map((d) => { const i = first + d; return [rect(10 + (i % 7) * 38, 32 + Math.floor(i / 7) * 26, 38, 26, 'a', 'thin'), text(29 + (i % 7) * 38, 46 + Math.floor(i / 7) * 26, d + 1, { size: 14 })]; }).flat();
            const choices = ['1씩 커져요', '6씩 커져요', '7씩 커져요', '8씩 커져요'];
            return { q: `달력에서 색칠한 수는 ${way} 갈수록 어떻게 될까요?`, input: 'choice', choices, figure: scene(286, h, [...items, ...marks], { mm: 68, px: 380 }), given: { on: on.map((d) => d + 1) }, solution: `${step}씩 커져요`, ans: `${step}씩 커져요`, exp: `색칠한 수는 ${on.map((d) => d + 1).join(', ')}이므로 ${step}씩 커져요.`, hint: '색칠한 수를 차례로 읽고 이웃한 두 수의 차를 구해 보세요.' };
        }
        const name = level === 1 ? rand.pick(['ㄴ자', '탑', '줄', '십자']) : rand.pick(['계단', 'ㄴ자', '십자', '줄']);
        const from = rand.int(1, 2);
        const steps = [from, from + 1, from + 2];
        const make = shapesOf[name];
        const asked = from + (level === 1 ? 3 : 4);
        const answer = make(asked).length;
        const cell = name === '십자' ? 11 : 19;
        const base = 116;
        const items = steps.flatMap((k, i) => [...make(k).map(([c, h]) => rect(14 + i * 112 + c * cell, base - (h + 1) * cell, cell, cell, 'a')), text(54 + i * 112, 132, ['첫째', '둘째', '셋째'][i], { size: 13 })]);
        const counts = steps.map((k) => make(k).length);
        return { q: `규칙에 따라 쌓은 모양이에요. ${level === 1 ? '넷째' : '다섯째'} 모양에는 쌓기나무가 몇 개 필요할까요?`, input: 'number', unit: '개', figure: scene(348, 142, items, { mm: 78, px: 460 }), given: { name, asked, counts }, solution: String(answer), ans: `${answer}개`, exp: `쌓기나무가 ${counts.join('개, ')}개로 늘어나요. ${level === 1 ? '넷째' : '다섯째'}는 ${answer}개예요.`, hint: '앞 모양과 견주어 새로 생긴 쌓기나무만 세어 보세요.' };
    },
};

// --- 표와 그래프
const TOPICS = [['좋아하는 동물', ['강아지', '고양이', '토끼', '새']], ['태어난 계절', ['봄', '여름', '가을', '겨울']], ['좋아하는 운동', ['축구', '수영', '줄넘기', '피구']], ['좋아하는 간식', ['떡', '빵', '과일', '과자']]];
const graphBoard = (names, rows, item) => [
    ...range(rows).flatMap((r) => [text(22, 24 + r * 30, rows - r, { size: 13 }), ...names.map((_, c) => item(rows - 1 - r, c, 38 + c * 70, 10 + r * 30))]),
    ...names.map((name, c) => [rect(38 + c * 70, 10 + rows * 30, 70, 28, 'soft'), text(73 + c * 70, 25 + rows * 30, name, { size: 13 })]).flat(),
];
const drawGraph = {
    id: 'g2-draw-graph', name: '표를 보고 그래프로 나타내기', levels: [1, 2, 3],
    generate: (rand, level) => {
        const [title, all] = rand.pick(TOPICS);
        const names = all.slice(0, level === 1 ? 3 : 4);
        const counts = rand.until(() => names.map(() => rand.int(1, 6)), (c) => new Set(c).size >= names.length - 1);
        const open = level === 2 ? range(names.length) : [rand.int(0, names.length - 1)];
        const rows = 7;
        const index = (r, c) => open.indexOf(c) * rows + r;
        const items = graphBoard(names, rows, (r, c, x, y) => (open.includes(c) ? part(index(r, c), rect(x, y, 70, 30, 'white'), `${names[c]} ${r + 1}번째 칸`) : rect(x, y, 70, 30, r < counts[c] ? 'soft' : 'white')));
        const w = 38 + names.length * 70 + 8;
        const board = scene(w, 10 + rows * 30 + 34, items, { mm: 70, px: 400 });
        const hidden = level === 3 ? open[0] : -1;
        const total = sum(counts);
        const solution = open.flatMap((c) => range(counts[c]).map((r) => index(r, c)));
        return {
            q: level === 3 ? `${title}을 조사했어요. 표의 빈 수를 구해 그래프의 빈 줄을 칠하세요.` : `${title}을 조사한 표를 보고 그래프의 ${level === 1 ? '빈 줄' : '모든 줄'}을 맨 아래 칸부터 칠하세요.`,
            input: 'parts', places: 'exact', table: { head: ['이름', '학생 (명)'], columns: [...names.map((name, i) => [name, i === hidden ? '?' : counts[i]]), ['합계', total]] }, figure: board,
            given: { counts: counts.map((v, i) => (i === hidden ? null : v)), total, open }, solution, ans: open.map((c) => `${names[c]} ${counts[c]}칸`).join(', '), exp: level === 3 ? `합계 ${total}에서 아는 수를 빼면 ${counts[hidden]}이므로 ${counts[hidden]}칸을 칠해요.` : '한 칸이 한 명이에요. 맨 아래부터 빈칸 없이 칠해요.', hint: level === 3 ? '합계에서 아는 수를 모두 빼 보세요.' : '맨 아래 칸부터 차례로 채워 보세요.',
        };
    },
};
const readGraph = {
    id: 'g2-read-graph', name: '표와 그래프 읽기', levels: [1, 2, 3, 4],
    generate: (rand, level) => {
        const [title, names] = rand.pick(TOPICS);
        const counts = rand.until(() => names.map(() => rand.int(1, 7)), (c) => new Set(c).size === 4);
        const mark = rand.pick(['○', '×', '/']);
        const draw = (x, y) => (mark === '○' ? [circle(x + 35, y + 15, 10)] : mark === '×' ? [line(x + 27, y + 7, x + 43, y + 23), line(x + 43, y + 7, x + 27, y + 23)] : [line(x + 43, y + 6, x + 27, y + 24)]);
        const figure = scene(326, 254, graphBoard(names, 7, (r, c, x, y) => [rect(x, y, 70, 30, 'white', 'thin'), ...(r < counts[c] ? draw(x, y) : [])]).flat(), { mm: 70, px: 400 });
        const base = { figure, given: { counts, names } };
        const word = `${title}별 학생 수`;
        if (level === 1) {
            const isMost = rand.bool();
            const best = names[counts.indexOf(isMost ? Math.max(...counts) : Math.min(...counts))];
            return { ...base, q: `${word}를 나타낸 그래프예요. 가장 ${isMost ? '많은' : '적은'} 것은 무엇일까요?`, input: 'choice', choices: names, solution: best, ans: best, exp: `${mark}가 가장 ${isMost ? '높이 올라간' : '낮은'} 것을 찾아요.`, hint: `${mark}의 높이만 견주어 보세요.` };
        }
        if (level === 2) {
            const isTotal = rand.int(1, 3) === 1;
            const [a, b] = rand.until(() => [rand.int(0, 3), rand.int(0, 3)], ([x, y]) => counts[x] > counts[y]);
            const answer = isTotal ? sum(counts) : counts[a] - counts[b];
            return { ...base, given: { ...base.given, a, b, isTotal }, q: isTotal ? `${word}를 나타낸 그래프예요. 조사한 학생은 모두 몇 명일까요?` : `${word}를 나타낸 그래프예요. ${withParticle(names[a], '은')} ${names[b]}보다 몇 명 더 많을까요?`, input: 'number', unit: '명', solution: String(answer), ans: `${answer}명`, exp: isTotal ? `${counts.join(' + ')} = ${answer}이에요.` : `${counts[a]} - ${counts[b]} = ${answer}이에요.`, hint: isTotal ? '줄마다 몇 명인지 읽어 모두 더하세요.' : `두 줄의 ${mark}를 아래에서부터 하나씩 짝지어 보세요.` };
        }
        if (level === 3) {
            const limit = [...counts].sort((a, b) => a - b)[rand.int(0, 2)];
            const isMore = rand.bool() || limit === Math.min(...counts);
            const solution = names.filter((_, i) => (isMore ? counts[i] > limit : counts[i] < limit));
            return { ...base, given: { ...base.given, limit, isMore }, q: `${word}를 나타낸 그래프예요. ${limit}명보다 ${isMore ? '많은' : '적은'} 것을 모두 누르세요.`, input: 'pick', choices: names, solution, ans: solution.join(', '), exp: `${limit}명은 ${limit}명보다 ${isMore ? '많지' : '적지'} 않으므로 넣지 않아요.`, hint: `그래프의 ${limit} 높이에 가로로 선을 그어 보세요.` };
        }
        const [top, low] = [names[counts.indexOf(Math.max(...counts))], names[counts.indexOf(Math.min(...counts))]];
        const right = [`가장 많은 것은 ${top}이다`, `조사한 학생은 모두 ${sum(counts)}명이다`, `가장 적은 것은 ${low}이다`];
        const wrong = ['민지가 무엇을 골랐는지 알 수 있다', `가장 많은 것은 ${low}이다`, `조사한 학생은 모두 ${sum(counts) + rand.int(1, 3)}명이다`, '학생들이 고른 까닭을 알 수 있다'];
        const choices = rand.shuffle([...rand.shuffle(right).slice(0, 2), ...rand.shuffle(wrong).slice(0, 2)]);
        const solution = choices.filter((c) => right.includes(c));
        return { ...base, q: `${word}를 나타낸 그래프예요. 바르게 말한 것을 모두 누르세요.`, input: 'pick', choices, solution, ans: solution.join(' / '), exp: '그래프로 많고 적음과 전체 수는 알 수 있지만, 한 사람이 고른 것이나 그 까닭은 알 수 없어요.', hint: '그래프를 보고 하나씩 확인할 수 있는지 따져 보세요.' };
    },
};

export const units22 = {
    '/grade/2/four-digit': [money, makeSkip('g2-skip-four', 4), values],
    '/grade/2/multiplication': [timesTable, dotArray, zeroOne],
    '/grade/2/length': [...cmTypes, metres, lengths],
    '/grade/2/time': [readTime, duration, days],
    '/grade/2/patterns': [pattern, sumTable, growing],
    '/grade/2/graph': [makeTally('g2-graph-tally'), drawGraph, readGraph],
};
