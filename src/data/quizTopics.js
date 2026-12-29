// Question bank of the grade quizzes.
// generate() returns { q, ans, exp } plus choices for multiple choice, and
// exact: true when an equal value in another form must not be accepted.
// path is the lesson to go back to after a wrong answer.
import { rand, math } from '../utils/math/problemUtils.js';
import { generateCalc, toDecimal } from '../utils/math/calcProblems.js';
import { fixNumberParticles } from '../utils/math/particles.js';
import { conceptTopics } from './conceptTopics.js';
import { curriculumData } from './curriculum.js';

const FRACTION_FORMAT = '분수는 3/4, 대분수는 1 3/4처럼 써요. (1과 4분의 3)';

const calc = (grade, topicId, advanced = false) => () => {
    const { text, ans, hasBlank } = generateCalc(grade, topicId, advanced);
    return {
        q: hasBlank ? `${text}\n□ 안에 알맞은 수는 얼마인가요?` : `${text} = ?`,
        ans,
        exp: hasBlank ? `${text.replace('□', ans)} (바깥쪽 두 수의 곱과 안쪽 두 수의 곱이 같아요.)` : `${text} = ${ans}`,
    };
};

const until = (make, accept) => {
    let value = make();
    while (!accept(value)) value = make();
    return value;
};

const factorsOf = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((i) => n % i === 0);
const ask = (...makers) => () => rand.pick(makers)();

// Questions about numbers of 3 or 4 digits
const placeValue = (size) => () => {
    const digits = rand.uniqueInts(1, 9, size);
    // Now and then a zero, but never on the asked place or in front
    const place = rand.int(0, size - 1);
    const zero = rand.int(1, size - 1);
    if (zero !== place && rand.bool()) digits[zero] = 0;
    const value = digits[place] * 10 ** (size - 1 - place);
    return { q: `${digits.join('')}에서 숫자 ${digits[place]}이 나타내는 값은 얼마인가요?`, ans: value, exp: `${digits[place]}은 ${['천', '백', '십', '일'].slice(-size)[place]}의 자리 숫자이므로 ${value}을 나타내요.` };
};
const compareNumbers = (size) => () => {
    const a = rand.int(10 ** (size - 1), 10 ** size - 1);
    // Usually the same first digit, so that the next place decides
    const start = Math.floor(a / 10 ** (size - 1)) * 10 ** (size - 1);
    const b = until(() => start + rand.int(0, 10 ** (size - 1) - 1), (v) => v !== a);
    return { q: `${a}과 ${b} 중에서 더 큰 수는 무엇인가요?`, ans: Math.max(a, b), choices: [a, b], exp: `가장 높은 자리의 수가 같으므로 다음 자리의 수를 차례로 비교해요. 더 큰 수는 ${Math.max(a, b)}이에요.` };
};
const skipCount = (steps, low, high) => () => {
    const [step, start] = [rand.pick(steps), rand.int(low, high)];
    const seq = Array.from({ length: 4 }, (_, i) => start + step * i);
    return { q: `${step}씩 뛰어 세어 보세요. □ 안에 알맞은 수는 얼마인가요?\n${seq.slice(0, 3).join(', ')}, □`, ans: seq[3], exp: `${step}씩 뛰어 세면 ${seq[2]} 다음은 ${seq[3]}이에요.` };
};

// Big unit, small unit and the particles they are read with
const MEASURES = [['L', 'mL', '는', '예요'], ['kg', 'g', '은', '이에요']];

const topics = {
    1: [
        {
            id: 'number', label: '수 세기', icon: '🔢', path: '/grade/1/number-100',
            generate: ask(
                () => {
                    const [tens, ones] = [rand.int(1, 9), rand.int(1, 9)];
                    return { q: `10개씩 묶음 ${tens}개와 낱개 ${ones}개는 모두 몇 개인가요?`, ans: tens * 10 + ones, exp: `10개씩 묶음 ${tens}개는 ${tens * 10}, 낱개 ${ones}개를 더하면 ${tens * 10 + ones}이에요.` };
                },
                () => {
                    const [a, b] = rand.uniqueInts(11, 99, 2);
                    return { q: `${a}과 ${b} 중에서 더 큰 수는 무엇인가요?`, ans: Math.max(a, b), choices: [a, b], exp: `10개씩 묶음의 수를 먼저 비교하고, 같으면 낱개의 수를 비교해요. 더 큰 수는 ${Math.max(a, b)}이에요.` };
                },
                () => {
                    const n = rand.int(11, 98);
                    return rand.bool()
                        ? { q: `${n}보다 1만큼 더 큰 수는 무엇인가요?`, ans: n + 1, exp: `${n} 바로 뒤의 수는 ${n + 1}이에요.` }
                        : { q: `${n}보다 1만큼 더 작은 수는 무엇인가요?`, ans: n - 1, exp: `${n} 바로 앞의 수는 ${n - 1}이에요.` };
                },
                () => {
                    const n = rand.int(2, 20);
                    const ans = n % 2 ? '홀수' : '짝수';
                    return { q: `${n}은 짝수인가요, 홀수인가요?`, ans, choices: ['짝수', '홀수'], exp: `${n}개를 둘씩 짝 지으면 ${n % 2 ? '하나가 남으므로' : '남는 것이 없으므로'} ${ans}예요.` };
                },
            ),
        },
        {
            id: 'decompose', label: '가르기와 모으기', icon: '🍎', path: '/grade/1/decomposer',
            generate: () => {
                const total = rand.int(3, 9);
                const part = rand.int(1, total - 1);
                return rand.bool()
                    ? { q: `${total}은 ${part}과 몇으로 가르기할 수 있나요?`, ans: total - part, exp: `${part}과 ${total - part}을 모으면 ${total}이 돼요.` }
                    : { q: `${part}과 ${total - part}을 모으면 얼마인가요?`, ans: total, exp: `${part}과 ${total - part}을 모으면 ${total}이에요.` };
            },
        },
        { id: 'addition', label: '덧셈', icon: '➕', path: '/grade/1/arithmetic', generate: calc(1, 'addition') },
        { id: 'subtraction', label: '뺄셈', icon: '➖', path: '/grade/1/arithmetic', generate: calc(1, 'subtraction') },
        {
            id: 'clock', label: '시계 보기', icon: '⏰', path: '/grade/1/clock',
            generate: () => {
                const hour = rand.int(1, 12);
                const next = hour % 12 + 1;
                const isHalf = rand.bool();
                return {
                    q: isHalf ? `짧은바늘이 ${hour}와 ${next} 사이에 있고, 긴바늘이 6을 가리켜요. 몇 시 몇 분인가요?` : `짧은바늘이 ${hour}을 가리키고, 긴바늘이 12를 가리켜요. 시계는 몇 시인가요?`,
                    ans: isHalf ? `${hour}시 30분` : `${hour}시`,
                    choices: isHalf ? [`${hour}시 30분`, `${next}시 30분`, `${hour}시`] : [`${hour}시`, `${next}시`, `${hour}시 30분`],
                    exp: isHalf ? `긴바늘이 6을 가리키면 30분이에요. 짧은바늘은 ${hour}를 지났으니 ${hour}시 30분이에요.` : `긴바늘이 12를 가리키면 "몇 시"예요. 짧은바늘이 가리키는 수를 읽으면 ${hour}시예요.`,
                };
            },
        },
        {
            id: 'pattern', label: '규칙 찾기', icon: '🔁', path: '/grade/1/patterns',
            generate: () => {
                const step = rand.pick([1, 2, 5, 10]);
                const start = rand.int(1, 9);
                const seq = Array.from({ length: 5 }, (_, i) => start + step * i);
                return { q: `규칙을 찾아 □ 안에 알맞은 수를 써 보세요.\n${seq.slice(0, 4).join(', ')}, □`, ans: seq[4], exp: `${step}씩 커지는 규칙이에요. ${seq[3]}보다 ${step}만큼 더 큰 수는 ${seq[4]}이에요.` };
            },
        },
    ],
    2: [
        {
            id: 'number', label: '세 자리 수', icon: '🔢', path: '/grade/2/three-digit',
            generate: ask(
                () => {
                    const [h, t, o] = [rand.int(1, 9), rand.int(0, 9), rand.int(0, 9)];
                    const n = h * 100 + t * 10 + o;
                    return { q: `100이 ${h}개, 10이 ${t}개, 1이 ${o}개인 수는 얼마인가요?`, ans: n, exp: `${h * 100} + ${t * 10} + ${o} = ${n}` };
                },
                placeValue(3),
                compareNumbers(3),
                skipCount([1, 10, 100], 100, 599),
            ),
        },
        {
            id: 'number-four', label: '네 자리 수', icon: '🔢', path: '/grade/2/four-digit',
            generate: ask(
                () => {
                    const [k, h, t, o] = [rand.int(1, 9), rand.int(0, 9), rand.int(0, 9), rand.int(0, 9)];
                    const n = k * 1000 + h * 100 + t * 10 + o;
                    return { q: `1000이 ${k}개, 100이 ${h}개, 10이 ${t}개, 1이 ${o}개인 수는 얼마인가요?`, ans: n, exp: `${k * 1000} + ${h * 100} + ${t * 10} + ${o} = ${n}` };
                },
                placeValue(4),
                compareNumbers(4),
                skipCount([1, 10, 100, 1000], 1000, 5999),
            ),
        },
        { id: 'addition', label: '덧셈', icon: '➕', path: '/grade/2/arithmetic', generate: calc(2, 'addition') },
        { id: 'subtraction', label: '뺄셈', icon: '➖', path: '/grade/2/arithmetic', generate: calc(2, 'subtraction') },
        {
            id: 'multiplication', label: '곱셈구구', icon: '✖️', path: '/grade/2/multiplication',
            generate: () => {
                const [a, b] = [rand.int(2, 9), rand.int(2, 9)];
                return rand.bool()
                    ? { q: `${a} × ${b} = ?`, ans: a * b, exp: `${a}을 ${b}번 더하면 ${a * b}이에요.` }
                    : { q: `${a} × □ = ${a * b}\n□ 안에 알맞은 수는 얼마인가요?`, ans: b, exp: `${a}단에서 ${a} × ${b} = ${a * b}이에요.` };
            },
        },
        {
            id: 'length', label: '길이 재기', icon: '📏', path: '/grade/2/length',
            generate: () => {
                const [m, cm] = [rand.int(1, 8), rand.int(1, 99)];
                return rand.bool()
                    ? { q: `${m}m ${cm}cm는 몇 cm인가요?`, ans: m * 100 + cm, exp: `1m는 100cm예요. ${m * 100}cm + ${cm}cm = ${m * 100 + cm}cm` }
                    : { q: `${m * 100 + cm}cm는 ${m}m보다 몇 cm 더 긴가요?`, ans: cm, exp: `${m}m는 ${m * 100}cm예요. ${m * 100 + cm} - ${m * 100} = ${cm}` };
            },
        },
        {
            id: 'time', label: '시각과 시간', icon: '⏰', path: '/grade/2/time',
            generate: ask(
                () => {
                    const n = rand.int(1, 11);
                    return { q: `시계의 긴바늘이 ${n}을 가리키면 몇 분인가요?`, ans: n * 5, exp: `숫자 한 칸은 5분이에요. 5 × ${n} = ${n * 5}` };
                },
                () => {
                    const [h, m] = [1, rand.int(1, 11) * 5];
                    return { q: `${h}시간 ${m}분은 몇 분인가요?`, ans: h * 60 + m, exp: `1시간은 60분이에요. ${h * 60}분 + ${m}분 = ${h * 60 + m}분` };
                },
                () => {
                    const [h, add] = [rand.int(1, 8), rand.int(1, 3)];
                    return { q: `오후 ${h}시에 시작한 영화가 ${add}시간 뒤에 끝났어요. 영화가 끝난 시각은 오후 몇 시인가요?`, ans: h + add, exp: `${h}시에서 ${add}시간이 지나면 ${h + add}시예요.` };
                },
            ),
        },
        {
            id: 'shape', label: '여러 가지 도형', icon: '🔺', path: '/grade/2/shapes',
            generate: ask(
                () => {
                    const [name, sides] = rand.pick([['삼각형', 3], ['사각형', 4]]);
                    const part = rand.pick(['변', '꼭짓점']);
                    return { q: `${name}의 ${part}은 모두 몇 개인가요?`, ans: sides, exp: `${name}은 변이 ${sides}개, 꼭짓점이 ${sides}개예요.` };
                },
                () => {
                    const [clue, name] = rand.pick([['곧은 선 3개로 둘러싸인', '삼각형'], ['곧은 선 4개로 둘러싸인', '사각형'], ['꼭짓점이 3개인', '삼각형'], ['꼭짓점이 4개인', '사각형'], ['곧은 선이 없고 어느 쪽에서 보아도 똑같이 둥근', '원']]);
                    return { q: `${clue} 도형의 이름은 무엇인가요?`, ans: name, choices: ['삼각형', '사각형', '원'], exp: `${clue} 도형은 ${name}이에요.` };
                },
                () => {
                    const [a, b] = [rand.int(1, 4), rand.int(1, 4)];
                    return { q: `삼각형 ${a}개와 사각형 ${b}개의 변은 모두 몇 개인가요?`, ans: 3 * a + 4 * b, exp: `삼각형의 변은 3개, 사각형의 변은 4개예요. 3 × ${a} = ${3 * a}, 4 × ${b} = ${4 * b}이므로 모두 ${3 * a + 4 * b}개예요.` };
                },
            ),
        },
        {
            id: 'pattern', label: '규칙 찾기', icon: '🔁', path: '/grade/2/patterns',
            generate: () => {
                const step = rand.pick([3, 4, 6, 10, 100]);
                const start = rand.int(101, 400);
                const isUp = step === 100 || rand.bool();
                const seq = Array.from({ length: 5 }, (_, i) => (isUp ? start + step * i : start - step * i));
                return { q: `규칙을 찾아 □ 안에 알맞은 수를 써 보세요.\n${seq.slice(0, 4).join(', ')}, □`, ans: seq[4], exp: `${step}씩 ${isUp ? '커지는' : '작아지는'} 규칙이에요. 다음 수는 ${seq[4]}이에요.` };
            },
        },
    ],
    3: [
        { id: 'addition', label: '덧셈', icon: '➕', path: '/grade/3/arithmetic', generate: calc(3, 'addition') },
        { id: 'subtraction', label: '뺄셈', icon: '➖', path: '/grade/3/subtraction', generate: calc(3, 'subtraction') },
        { id: 'multiplication', label: '곱셈', icon: '✖️', path: '/grade/3/multiplication', generate: ask(calc(3, 'multiplication'), calc(3, 'multiplication', true)) },
        {
            id: 'division', label: '나눗셈', icon: '➗', path: '/grade/3/division',
            generate: () => {
                const [divisor, quotient] = [rand.int(2, 9), rand.int(2, 9)];
                const total = divisor * quotient;
                return rand.bool()
                    ? { q: `${total} ÷ ${divisor} = ?`, ans: quotient, exp: `${divisor} × ${quotient} = ${total}이므로 ${total} ÷ ${divisor} = ${quotient}` }
                    : { q: `□ ÷ ${divisor} = ${quotient}\n□ 안에 알맞은 수는 얼마인가요?`, ans: total, exp: `${divisor} × ${quotient} = ${total}이므로 □ = ${total}` };
            },
        },
        {
            id: 'division-2', label: '나머지가 있는 나눗셈', icon: '➗', path: '/grade/3/division',
            generate: () => {
                const divisor = rand.int(3, 9);
                const quotient = rand.int(4, Math.floor(98 / divisor));
                const rest = rand.int(1, Math.min(divisor - 1, 99 - divisor * quotient));
                const total = divisor * quotient + rest;
                const check = `${divisor} × ${quotient} = ${divisor * quotient}, ${divisor * quotient} + ${rest} = ${total}`;
                return ask(
                    () => ({ q: `${total} ÷ ${divisor}의 몫은 얼마인가요?`, ans: quotient, exp: `${check}이므로 몫은 ${quotient}, 나머지는 ${rest}이에요.` }),
                    () => ({ q: `${total} ÷ ${divisor}의 나머지는 얼마인가요?`, ans: rest, exp: `${check}이므로 몫은 ${quotient}, 나머지는 ${rest}이에요.` }),
                    () => ({ q: `어떤 수를 ${divisor}로 나누었더니 몫이 ${quotient}, 나머지가 ${rest}이었어요. 어떤 수는 얼마인가요?`, ans: total, exp: `나누는 수와 몫을 곱하고 나머지를 더해요. ${check}이에요.` }),
                    () => ({ q: `${divisor * quotient} ÷ ${divisor} = ?`, ans: quotient, exp: `${divisor} × ${quotient} = ${divisor * quotient}이므로 몫은 ${quotient}이에요.` }),
                )();
            },
        },
        {
            id: 'fraction', label: '분수', icon: '🍕', path: '/grade/3/fraction',
            generate: ask(
                () => {
                    const d = rand.int(3, 9);
                    const [a, b] = rand.uniqueInts(1, d - 1, 2);
                    const bigger = `${Math.max(a, b)}/${d}`;
                    return { q: `${a}/${d}과 ${b}/${d} 중에서 더 큰 분수는 무엇인가요?`, ans: bigger, choices: [`${a}/${d}`, `${b}/${d}`], exp: `분모가 같으면 분자가 클수록 큰 분수예요. 더 큰 분수는 ${bigger}이에요.` };
                },
                () => {
                    const [a, b] = rand.uniqueInts(2, 10, 2);
                    const bigger = `1/${Math.min(a, b)}`;
                    return { q: `1/${a}과 1/${b} 중에서 더 큰 분수는 무엇인가요?`, ans: bigger, choices: [`1/${a}`, `1/${b}`], exp: `똑같이 나눈 수가 적을수록 한 조각이 커요. 더 큰 분수는 ${bigger}이에요.` };
                },
                () => {
                    const tenths = rand.int(1, 9);
                    return { q: `${tenths}/10을 소수로 나타내면 얼마인가요?`, ans: toDecimal(tenths, 1), choices: [toDecimal(tenths, 1), String(tenths), `10.${tenths}`], exp: `1/10은 0.1이에요. ${tenths}/10은 0.1이 ${tenths}개인 ${toDecimal(tenths, 1)}이에요.` };
                },
            ),
        },
        {
            id: 'fraction-2', label: '대분수와 가분수', icon: '🍕', path: '/grade/3/fraction', format: FRACTION_FORMAT,
            generate: ask(
                () => {
                    const d = rand.int(2, 8);
                    const n = rand.int(1, d - 1);
                    const unit = rand.int(2, 6);
                    return { q: `${d * unit}의 ${n}/${d}은 얼마인가요?`, ans: n * unit, exp: `${d * unit}을 똑같이 ${d}묶음으로 나누면 한 묶음은 ${unit}이에요. ${n}묶음은 ${n * unit}이에요.` };
                },
                () => {
                    const [d, whole] = [rand.int(3, 9), rand.int(1, 5)];
                    const n = rand.int(1, d - 1);
                    const [mixed, improper] = [`${whole} ${n}/${d}`, `${whole * d + n}/${d}`];
                    return rand.bool()
                        ? { q: `${mixed}를 가분수로 나타내 보세요.`, ans: improper, exact: true, exp: `${whole}은 ${whole * d}/${d}이에요. ${n}/${d}을 더하면 ${improper}이에요.` }
                        : { q: `${improper}을 대분수로 나타내 보세요.`, ans: mixed, exact: true, exp: `${improper}에는 ${whole * d}/${d}, 곧 ${whole}이 들어 있고 ${n}/${d}이 남아요. 답은 ${mixed}이에요.` };
                },
                () => {
                    const d = rand.int(3, 9);
                    const [a, b] = rand.uniqueInts(d + 1, 4 * d - 1, 2).map((n) => [n, n % d === 0 ? `${n}/${d}` : `${Math.floor(n / d)} ${n % d}/${d}`]);
                    const [first, second] = [`${a[0]}/${d}`, b[1]];
                    const ans = a[0] > b[0] ? first : second;
                    return { q: `${first}과 ${second} 중에서 더 큰 분수는 무엇인가요?`, ans, choices: [first, second], exp: `모두 가분수로 바꾸면 ${a[0]}/${d}와 ${b[0]}/${d}이에요. 분자가 클수록 커요.` };
                },
                () => {
                    const d = rand.int(3, 9);
                    const [kind, value] = rand.pick([['진분수', `${rand.int(1, d - 1)}/${d}`], ['가분수', `${d + rand.int(0, d)}/${d}`], ['대분수', `${rand.int(1, 4)} ${rand.int(1, d - 1)}/${d}`]]);
                    return { q: `${value}은 어떤 분수인가요?`, ans: kind, choices: ['진분수', '가분수', '대분수'], exp: `분자가 분모보다 작으면 진분수, 분모와 같거나 크면 가분수, 자연수와 진분수로 이루어지면 대분수예요.` };
                },
            ),
        },
        {
            id: 'length', label: '길이', icon: '📏', path: '/grade/3/length',
            generate: ask(
                () => {
                    const [cm, mm] = [rand.int(1, 20), rand.int(1, 9)];
                    return { q: `${cm}cm ${mm}mm는 몇 mm인가요?`, ans: cm * 10 + mm, exp: `1cm는 10mm예요. ${cm * 10}mm + ${mm}mm = ${cm * 10 + mm}mm` };
                },
                () => {
                    const [km, m] = [rand.int(1, 8), rand.int(1, 9) * 100];
                    return { q: `${km}km ${m}m는 몇 m인가요?`, ans: km * 1000 + m, exp: `1km는 1000m예요. ${km * 1000}m + ${m}m = ${km * 1000 + m}m` };
                },
            ),
        },
        {
            id: 'time', label: '시간', icon: '⏰', path: '/grade/3/clock',
            generate: ask(
                () => {
                    const [min, sec] = [rand.int(1, 5), rand.int(1, 59)];
                    return { q: `${min}분 ${sec}초는 몇 초인가요?`, ans: min * 60 + sec, exp: `1분은 60초예요. ${min * 60}초 + ${sec}초 = ${min * 60 + sec}초` };
                },
                () => {
                    const [h, m, add] = until(() => [rand.int(1, 10), rand.int(6, 11) * 5, rand.int(6, 9) * 5], ([, minute, more]) => minute + more > 60);
                    return { q: `${h}시 ${m}분에서 ${add}분이 지나면 ${h + 1}시 몇 분인가요?`, ans: m + add - 60, exp: `${m}분 + ${add}분 = ${m + add}분이에요. 60분을 1시간으로 바꾸면 ${h + 1}시 ${m + add - 60}분이에요.` };
                },
            ),
        },
        {
            id: 'circle', label: '원', icon: '🔵', path: '/grade/3/circle',
            generate: () => {
                const r = rand.int(3, 15);
                return rand.bool()
                    ? { q: `반지름이 ${r}cm인 원의 지름은 몇 cm인가요?`, ans: r * 2, exp: `지름은 반지름의 2배예요. ${r} × 2 = ${r * 2}` }
                    : { q: `지름이 ${r * 2}cm인 원의 반지름은 몇 cm인가요?`, ans: r, exp: `반지름은 지름의 반이에요. ${r * 2} ÷ 2 = ${r}` };
            },
        },
        {
            id: 'weight-volume', label: '들이와 무게', icon: '⚖️', path: '/grade/3/weight-volume',
            generate: ask(
                () => {
                    const [[big, small, of, is], whole, part] = [rand.pick(MEASURES), rand.int(1, 8), rand.pick([rand.int(1, 9) * 100, rand.int(1, 9) * 10])];
                    return { q: `${whole}${big} ${part}${small}${of} 몇 ${small}인가요?`, ans: whole * 1000 + part, exp: `1${big}${of} 1000${small}${is}. ${whole * 1000}${small} + ${part}${small} = ${whole * 1000 + part}${small}` };
                },
                () => {
                    const [[big, small, of, is], whole, part] = [rand.pick(MEASURES), rand.int(1, 8), rand.int(1, 9) * 100];
                    const [right, ...wrong] = [[whole, part], [whole, part / 10], [part / 100, whole * 100]].map(([a, b]) => `${a}${big} ${b}${small}`);
                    return { q: `${whole * 1000 + part}${small}${of} 몇 ${big} 몇 ${small}인가요?`, ans: right, choices: [...new Set([right, ...wrong])], exp: `1000${small}${of} 1${big}${is}. ${whole * 1000}${small}${of} ${whole}${big}${is}. 남은 것은 ${part}${small}${is}.` };
                },
                () => {
                    const [thing, unit, others] = rand.pick([['욕조에 담긴 물', 'L', ['mL']], ['숟가락 하나에 담긴 물', 'mL', ['L']], ['연필 한 자루', 'g', ['kg', 't']], ['초등학생의 몸무게', 'kg', ['g', 't']], ['트럭 한 대', 't', ['g', 'kg']]]);
                    return { q: `${thing}${unit.endsWith('L') ? '의 들이를 잴' : thing.endsWith('무게') ? '를 나타낼' : '의 무게를 나타낼'} 때 알맞은 단위는 무엇인가요?`, ans: unit, choices: [unit, ...others], exp: `이만큼을 나타낼 때는 ${unit} 단위가 알맞아요.` };
                },
            ),
        },
    ],
    4: [
        {
            id: 'large-number', label: '큰 수', icon: '🔢', path: '/grade/4/large-numbers',
            generate: ask(
                () => {
                    const [man, ones] = [rand.int(12, 999), rand.int(101, 9999)];
                    return { q: `만이 ${man}개, 일이 ${ones}개인 수를 숫자로 써 보세요.`, ans: man * 10000 + ones, exp: `${man}만 ${ones}은 ${man}${String(ones).padStart(4, '0')}이에요. 만의 자리 아래는 네 자리로 맞춰요.` };
                },
                () => {
                    const n = rand.int(2, 9);
                    const unit = rand.pick([['10000', 10000], ['1000', 1000]]);
                    return { q: `${unit[0]}이 ${n * 10}개인 수는 얼마인가요?`, ans: unit[1] * n * 10, exp: `${unit[0]}이 10개이면 ${unit[1] * 10}이고, ${n * 10}개이면 ${unit[1] * n * 10}이에요.` };
                },
            ),
        },
        {
            id: 'angle', label: '각도', icon: '📐', path: '/grade/4/angles',
            generate: ask(
                () => {
                    const [a, b] = [rand.int(30, 80), rand.int(30, 80)];
                    return { q: `삼각형의 두 각이 ${a}°, ${b}°예요. 나머지 한 각은 몇 도인가요?`, ans: 180 - a - b, exp: `삼각형의 세 각의 합은 180°예요. 180° - ${a}° - ${b}° = ${180 - a - b}°` };
                },
                () => {
                    const angle = rand.pick([rand.int(20, 85), rand.int(95, 170)]);
                    const name = angle < 90 ? '예각' : '둔각';
                    return { q: `${angle}°인 각은 예각과 둔각 중 무엇인가요?`, ans: name, choices: ['예각', '둔각'], exp: `직각(90°)보다 ${angle < 90 ? '작은' : '큰'} 각은 ${name}이에요.` };
                },
            ),
        },
        { id: 'multiplication', label: '곱셈', icon: '✖️', path: '/grade/4/arithmetic', generate: calc(4, 'multiplication') },
        { id: 'division', label: '나눗셈', icon: '➗', path: '/grade/4/arithmetic', generate: calc(4, 'division') },
        { id: 'fraction', label: '분수', icon: '🍕', path: '/grade/4/fraction', format: FRACTION_FORMAT, generate: calc(4, 'fraction') },
        { id: 'decimal', label: '소수', icon: '🔹', path: '/grade/4/decimal', generate: calc(4, 'decimal') },
        {
            id: 'polygon', label: '삼각형과 다각형', icon: '🔺', path: '/grade/4/polygons',
            generate: ask(
                () => {
                    const [n, name] = rand.pick([[4, '사각형'], [5, '오각형'], [6, '육각형'], [7, '칠각형']]);
                    const added = [n - 3, ...Array.from({ length: n - 3 }, (_, i) => n - 3 - i)];
                    const diagonals = math.sum(added);
                    return { q: `${name}에 그을 수 있는 대각선은 모두 몇 개인가요?`, ans: diagonals, exp: `꼭짓점을 하나씩 옮겨 가며 새로 그을 수 있는 대각선만 세면 ${added.join(' + ')} = ${diagonals}이에요.` };
                },
                () => {
                    const [n, name] = rand.pick([[3, '정삼각형'], [5, '정오각형'], [6, '정육각형'], [8, '정팔각형']]);
                    const side = rand.int(3, 12);
                    return { q: `한 변이 ${side}cm인 ${name}의 모든 변의 길이의 합은 몇 cm인가요?`, ans: n * side, exp: `${name}은 ${n}개의 변의 길이가 모두 같아요. ${side} × ${n} = ${n * side}` };
                },
            ),
        },
        {
            id: 'rule', label: '규칙 찾기', icon: '🔁', path: '/grade/4/rules',
            generate: () => {
                const [start, ratio] = [rand.int(2, 5), rand.pick([2, 3])];
                const isTimes = rand.bool();
                const step = rand.int(11, 40);
                const seq = Array.from({ length: 5 }, (_, i) => (isTimes ? start * ratio ** i : start + step * i));
                return { q: `규칙을 찾아 □ 안에 알맞은 수를 써 보세요.\n${seq.slice(0, 4).join(', ')}, □`, ans: seq[4], exp: isTimes ? `앞의 수에 ${ratio}을 곱하는 규칙이에요. ${seq[3]} × ${ratio} = ${seq[4]}` : `${step}씩 커지는 규칙이에요. ${seq[3]} + ${step} = ${seq[4]}` };
            },
        },
    ],
    5: [
        { id: 'mixed', label: '혼합 계산', icon: '🧮', path: '/grade/5/mixed-arithmetic', generate: calc(5, 'mixed') },
        {
            id: 'factor', label: '약수와 배수', icon: '⚙️', path: '/grade/5/factors-multiples',
            generate: ask(
                () => {
                    const n = rand.pick([8, 10, 12, 15, 16, 18, 20, 24, 28, 30, 36]);
                    const factors = factorsOf(n);
                    return { q: `${n}의 약수는 모두 몇 개인가요?`, ans: factors.length, exp: `${n}의 약수는 ${factors.join(', ')}로 모두 ${factors.length}개예요.` };
                },
                () => {
                    const g = rand.int(2, 9);
                    const [p, q] = rand.pick([[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [2, 7]]);
                    return rand.bool()
                        ? { q: `${g * p}과 ${g * q}의 최대공약수는 얼마인가요?`, ans: g, exp: `${g * p} = ${g} × ${p}, ${g * q} = ${g} × ${q}이므로 최대공약수는 ${g}이에요.` }
                        : { q: `${g * p}과 ${g * q}의 최소공배수는 얼마인가요?`, ans: g * p * q, exp: `${g * p} = ${g} × ${p}, ${g * q} = ${g} × ${q}이므로 최소공배수는 ${g} × ${p} × ${q} = ${g * p * q}이에요.` };
                },
            ),
        },
        {
            id: 'reduction', label: '약분과 통분', icon: '✂️', path: '/grade/5/reduction', format: FRACTION_FORMAT,
            generate: ask(
                () => {
                    const [n, d] = rand.pick([[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [5, 6], [3, 8], [4, 9]]);
                    const k = rand.int(2, 6);
                    return { q: `${n * k}/${d * k}을 기약분수로 나타내 보세요.`, ans: `${n}/${d}`, exact: true, exp: `분모와 분자를 최대공약수 ${k}로 나누면 ${n}/${d}이에요.` };
                },
                () => {
                    const [d1, d2] = rand.pick([[2, 3], [3, 4], [4, 6], [6, 8], [6, 9], [4, 10], [8, 12]]);
                    const lcm = math.lcm(d1, d2);
                    return { q: `1/${d1}과 1/${d2}을 통분하려고 해요. 공통분모가 될 수 있는 가장 작은 수는 얼마인가요?`, ans: lcm, exp: `두 분모 ${d1}과 ${d2}의 최소공배수는 ${lcm}이에요.` };
                },
            ),
        },
        { id: 'fraction', label: '분수의 덧셈과 뺄셈', icon: '🍕', path: '/grade/5/fraction-arithmetic', format: FRACTION_FORMAT, generate: ask(calc(5, 'fraction-addition'), calc(5, 'fraction-subtraction')) },
        { id: 'fraction-multiplication', label: '분수의 곱셈', icon: '✖️', path: '/grade/5/fraction-multiplication', format: FRACTION_FORMAT, generate: calc(5, 'fraction-multiplication') },
        { id: 'decimal-multiplication', label: '소수의 곱셈', icon: '🔹', path: '/grade/5/decimal-multiplication', generate: calc(5, 'decimal-multiplication') },
        {
            id: 'area', label: '다각형의 넓이', icon: '⬛', path: '/grade/5/area',
            generate: ask(
                () => {
                    const [a, h] = [rand.int(2, 10) * 2, rand.int(3, 12)];
                    return { q: `밑변이 ${a}cm, 높이가 ${h}cm인 삼각형의 넓이는 몇 cm²인가요?`, ans: a * h / 2, exp: `(밑변) × (높이) ÷ 2 = ${a} × ${h} ÷ 2 = ${a * h / 2}` };
                },
                () => {
                    const [a, h] = [rand.int(4, 15), rand.int(3, 12)];
                    return { q: `밑변이 ${a}cm, 높이가 ${h}cm인 평행사변형의 넓이는 몇 cm²인가요?`, ans: a * h, exp: `(밑변) × (높이) = ${a} × ${h} = ${a * h}` };
                },
                () => {
                    const [a, b] = [rand.int(3, 10), rand.int(2, 8) * 2];
                    return { q: `두 대각선이 ${a}cm, ${b}cm인 마름모의 넓이는 몇 cm²인가요?`, ans: a * b / 2, exp: `(한 대각선) × (다른 대각선) ÷ 2 = ${a} × ${b} ÷ 2 = ${a * b / 2}` };
                },
            ),
        },
        {
            id: 'range', label: '수의 범위와 어림', icon: '🎯', path: '/grade/5/range',
            generate: () => {
                const n = rand.int(1001, 9899);
                const [name, round] = rand.pick([['올림', Math.ceil], ['버림', Math.floor], ['반올림', Math.round]]);
                return { q: `${n}을 ${name}하여 백의 자리까지 나타내면 얼마인가요?`, ans: round(n / 100) * 100, exp: `백의 자리 아래 수는 ${n % 100}이에요. ${name}하면 ${round(n / 100) * 100}이에요.` };
            },
        },
        {
            id: 'average', label: '평균', icon: '📊', path: '/grade/5/average',
            generate: () => {
                const mean = rand.int(15, 90);
                const [x, y] = [rand.int(1, 9), rand.int(1, 9)];
                const values = rand.shuffle([mean - x, mean + x, mean - y, mean + y]);
                return { q: `${values.join(', ')}의 평균은 얼마인가요?`, ans: mean, exp: `모두 더하면 ${mean * 4}이고, 4로 나누면 ${mean}이에요.` };
            },
        },
    ],
    6: [
        { id: 'fraction-division', label: '분수의 나눗셈', icon: '🍕', path: '/grade/6/fraction-division', format: FRACTION_FORMAT, generate: calc(6, 'fraction-division') },
        { id: 'decimal-division', label: '소수의 나눗셈', icon: '➗', path: '/grade/6/decimal-division', generate: calc(6, 'decimal-division') },
        {
            id: 'solid', label: '각기둥과 각뿔', icon: '🔺', path: '/grade/6/geometry',
            generate: () => {
                const [name, n] = rand.pick([['삼각', 3], ['사각', 4], ['오각', 5], ['육각', 6], ['칠각', 7], ['팔각', 8]]);
                const isPrism = rand.bool();
                const part = rand.pick(['면', '모서리', '꼭짓점']);
                const count = isPrism ? { 면: n + 2, 모서리: n * 3, 꼭짓점: n * 2 } : { 면: n + 1, 모서리: n * 2, 꼭짓점: n + 1 };
                const solid = `${name}${isPrism ? '기둥' : '뿔'}`;
                return { q: `${solid}의 ${part}의 수는 몇 개인가요?`, ans: count[part], exp: `밑면의 변이 ${n}개예요. ${solid}은 면 ${count.면}개, 모서리 ${count.모서리}개, 꼭짓점 ${count.꼭짓점}개예요.` };
            },
        },
        {
            id: 'ratio', label: '비와 비율', icon: '💯', path: '/grade/6/ratio',
            generate: ask(
                () => {
                    const base = rand.pick([4, 5, 10, 20, 25, 50]);
                    const part = rand.int(1, base - 1);
                    return { q: `비율 ${part}/${base}을 백분율로 나타내면 몇 %인가요?`, ans: part * 100 / base, exp: `${part} ÷ ${base} × 100 = ${part * 100 / base}` };
                },
                () => {
                    const percent = rand.pick([5, 10, 15, 20, 25, 30, 40]);
                    const price = rand.int(2, 30) * 1000;
                    const sale = price * (100 - percent) / 100;
                    return { q: `정가가 ${price}원인 물건을 ${percent}% 할인하면 얼마인가요?`, ans: sale, exp: `할인 금액은 ${price} × ${percent} ÷ 100 = ${price - sale}원이에요. ${price} - ${price - sale} = ${sale}` };
                },
            ),
        },
        {
            id: 'volume', label: '부피와 겉넓이', icon: '📦', path: '/grade/6/volume',
            generate: () => {
                const [a, b, c] = [rand.int(2, 9), rand.int(2, 9), rand.int(2, 9)];
                const surface = 2 * (a * b + b * c + c * a);
                const size = `가로 ${a}cm, 세로 ${b}cm, 높이 ${c}cm인 직육면체`;
                return rand.bool()
                    ? { q: `${size}의 부피는 몇 cm³인가요?`, ans: a * b * c, exp: `(가로) × (세로) × (높이) = ${a} × ${b} × ${c} = ${a * b * c}` }
                    : { q: `${size}의 겉넓이는 몇 cm²인가요?`, ans: surface, exp: `서로 다른 세 면의 넓이를 더해 2배 해요. (${a * b} + ${b * c} + ${c * a}) × 2 = ${surface}` };
            },
        },
        {
            id: 'proportion', label: '비례식과 비례배분', icon: '⚖️', path: '/grade/6/proportion',
            generate: ask(
                calc(6, 'proportion'),
                () => {
                    const [a, b] = rand.pick([[1, 2], [2, 3], [3, 4], [1, 4], [3, 5], [2, 5]]);
                    const k = rand.int(3, 20);
                    return { q: `${(a + b) * k}을 ${a} : ${b}로 나누면 더 큰 쪽은 얼마인가요?`, ans: b * k, exp: `${(a + b) * k} × ${b}/${a + b} = ${b * k}` };
                },
            ),
        },
        {
            id: 'circle', label: '원의 둘레와 넓이', icon: '⭕', path: '/grade/6/circle-area',
            generate: () => {
                const r = rand.int(2, 15);
                return rand.bool()
                    ? { q: `반지름이 ${r}cm인 원의 넓이는 몇 cm²인가요? (원주율: 3.14)`, ans: toDecimal(r * r * 314, 2), exp: `(반지름) × (반지름) × 3.14 = ${r} × ${r} × 3.14 = ${toDecimal(r * r * 314, 2)}` }
                    : { q: `지름이 ${r * 2}cm인 원의 원주는 몇 cm인가요? (원주율: 3.14)`, ans: toDecimal(r * 2 * 314, 2), exp: `(지름) × 3.14 = ${r * 2} × 3.14 = ${toDecimal(r * 2 * 314, 2)}` };
            },
        },
    ],
};

// Lessons that share the questions of another lesson: path -> topic id
const SHARED = {
    '/grade/1/subitizing': 'count',
    '/grade/1/number-50': 'number',
    '/grade/2/multiplication-link': 'multiplication',
    '/grade/2/times-table': 'multiplication',
    '/grade/3/division-multi': 'division',
    '/grade/3/division-meaning': 'division',
    '/grade/3/fraction-decimal': 'fraction',
    '/grade/3/compass': 'circle',
    '/grade/4/triangle': 'polygon',
    '/grade/5/common-denominator': 'reduction',
    '/grade/5/area-formula': 'area',
    '/grade/6/ratio-bar': 'ratio',
    '/grade/6/geometry-3d': 'round-solid',
};

// Same order as the units on the grade page
const inUnitOrder = (grade) => {
    const links = curriculumData[grade].semesters.flatMap((semester) => semester.topics.map((unit) => unit.link));
    const position = (topic) => (links.includes(topic.path) ? links.indexOf(topic.path) : links.length);
    return [...topics[grade], ...conceptTopics[grade]].sort((a, b) => position(a) - position(b));
};
const ordered = Object.fromEntries(Object.keys(topics).map((grade) => [grade, inUnitOrder(grade)]));

export const getQuizTopics = (grade) => ordered[grade] ?? [];

// Quiz topics that practise what the lesson at this path teaches
export const getLessonTopics = (path) => {
    const all = getQuizTopics(Number(path.split('/')[2]));
    const own = all.filter((topic) => topic.path === path);
    return own.length > 0 ? own : all.filter((topic) => topic.id === SHARED[path]);
};

export const generateQuestion = (topic) => {
    const question = topic.generate();
    return {
        ...question,
        topic,
        ans: String(question.ans),
        choices: question.choices && rand.shuffle(question.choices.map(String)),
        q: fixNumberParticles(question.q),
        exp: fixNumberParticles(question.exp),
    };
};
