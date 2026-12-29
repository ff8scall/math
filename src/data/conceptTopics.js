// Shape, graph and rule questions of the grade quizzes. Same format as quizTopics.js.
// Pictures are drawn with text symbols, so they also work on printed worksheets.
import { rand } from '../utils/math/problemUtils.js';
import { hasFinalConsonant, matchParticle } from '../utils/math/particles.js';

const ask = (...makers) => () => rand.pick(makers)();
const join = (word, particle) => word + matchParticle(particle, hasFinalConsonant(word));

// Four items with different counts, so "most" has one answer
const survey = (items, min, max, unit = 1) => {
    const counts = rand.uniqueInts(min, max, 4);
    return rand.pickN(items, 4).map((name, i) => ({ name, count: counts[i] * unit }));
};

const surveyQuestion = (rows, intro, draw, unit = '명') => {
    const sorted = [...rows].sort((a, b) => b.count - a.count);
    const [most, least] = [sorted[0], sorted.at(-1)];
    const total = rows.reduce((sum, row) => sum + row.count, 0);
    const table = `${intro}\n${rows.map((row) => `${row.name}: ${draw(row.count)}`).join('\n')}\n`;
    const numbers = rows.map((row) => `${row.name} ${row.count}${unit}`).join(', ');
    const names = rows.map((row) => row.name);
    return rand.pick([
        { q: `${table}가장 많은 것은 무엇인가요?`, ans: most.name, choices: names, exp: `${numbers}이므로 가장 많은 것은 ${join(most.name, '이에요')}.` },
        { q: `${table}가장 적은 것은 무엇인가요?`, ans: least.name, choices: names, exp: `${numbers}이므로 가장 적은 것은 ${join(least.name, '이에요')}.` },
        { q: `${table}${join(most.name, '은')} ${least.name}보다 몇 ${unit} 더 많은가요?`, ans: most.count - least.count, exp: `${most.count} - ${least.count} = ${most.count - least.count}` },
        { q: `${table}모두 몇 ${unit}인가요?`, ans: total, exp: `${rows.map((row) => row.count).join(' + ')} = ${total}` },
    ]);
};

const FRUITS = ['사과', '포도', '귤', '딸기', '수박', '바나나'];
const SPORTS = ['축구', '농구', '수영', '야구', '피구', '줄넘기'];
const TOWNS = ['가람 마을', '나래 마을', '다솜 마을', '라온 마을', '마루 마을'];
const BOOKS = ['동화책', '과학책', '위인전', '만화책', '역사책'];
const SOLIDS = ['상자 모양', '둥근기둥 모양', '공 모양'];
const FLAT = ['네모', '세모', '동그라미'];

export const conceptTopics = {
    1: [
        {
            id: 'count', label: '9까지의 수', icon: '🖐️', path: '/grade/1/number-counting',
            generate: ask(
                () => {
                    const n = rand.int(2, 9);
                    const mark = rand.pick(['●', '★', '♥', '■']);
                    return { q: `${mark.repeat(n)}\n모두 몇 개인가요?`, ans: n, exp: `하나씩 짚으며 세면 모두 ${n}개예요.` };
                },
                () => {
                    const n = rand.int(1, 8);
                    return rand.bool()
                        ? { q: `${n}보다 1만큼 더 큰 수는 얼마인가요?`, ans: n + 1, exp: `${n} 바로 뒤의 수는 ${n + 1}이에요.` }
                        : { q: `${n}보다 1만큼 더 작은 수는 얼마인가요?`, ans: n - 1, exp: `${n} 바로 앞의 수는 ${n - 1}이에요.` };
                },
                () => {
                    const start = rand.int(1, 5);
                    const blank = rand.int(1, 3);
                    const seq = Array.from({ length: 5 }, (_, i) => (i === blank ? '□' : start + i));
                    return { q: `수를 순서대로 썼어요. □ 안에 알맞은 수는 얼마인가요?\n${seq.join(', ')}`, ans: start + blank, exp: `${start + blank - 1} 다음의 수는 ${start + blank}이에요.` };
                },
            ),
        },
        {
            id: 'compare', label: '비교하기', icon: '📏', path: '/grade/1/compare',
            generate: ask(
                () => {
                    const [big, small, more, less] = rand.pick([
                        ['우산', '연필', '길어요', '짧아요'], ['기린', '토끼', '커요', '작아요'], ['수박', '귤', '무거워요', '가벼워요'],
                        ['책상', '지우개', '무거워요', '가벼워요'], ['운동장', '교실', '넓어요', '좁아요'], ['스케치북', '색종이', '넓어요', '좁아요'],
                        ['양동이', '컵', '많이 담을 수 있어요', '적게 담을 수 있어요'],
                    ]);
                    const [ans, other, word] = rand.bool() ? [big, small, more] : [small, big, less];
                    const isAmount = word.includes('담을');
                    return { q: `${join(big, '과')} ${small} 중에서 ${isAmount ? '어느 것에 더 많이 담을 수 있나요' : `어느 것이 더 ${word}`}?`, ans: isAmount ? big : ans, choices: [big, small], exp: isAmount ? `${big}에 ${small}보다 더 많이 담을 수 있어요.` : `${join(ans, '이')} ${other}보다 더 ${word}.` };
                },
                () => {
                    const lengths = rand.uniqueInts(3, 10, 3);
                    const names = ['가', '나', '다'];
                    const [word, target] = rand.bool() ? ['긴', Math.max(...lengths)] : ['짧은', Math.min(...lengths)];
                    const ans = names[lengths.indexOf(target)];
                    return { q: `${names.map((name, i) => `${name} ${'▬'.repeat(lengths[i])}`).join('\n')}\n가장 ${word} 막대는 어느 것인가요?`, ans, choices: names, exp: `왼쪽 끝이 맞추어져 있으므로 오른쪽 끝을 비교해요. 가장 ${word} 막대는 ${ans}예요.` };
                },
                () => {
                    const [a, b, c] = rand.pickN(['민수', '지우', '하은', '도윤', '서아'], 3);
                    const [word, most] = rand.pick([['커요', '키가 가장 큰'], ['무거워요', '가장 무거운']]);
                    return { q: `${join(a, '은')} ${b}보다 더 ${word}. ${join(b, '은')} ${c}보다 더 ${word}.\n${most} 사람은 누구인가요?`, ans: a, choices: [a, b, c], exp: `${join(a, '이')} ${b}보다, ${join(b, '이')} ${c}보다 더 ${word}. 답은 ${join(a, '이에요')}.` };
                },
            ),
        },
        {
            id: 'shape', label: '네모, 세모, 동그라미', icon: '🔺', path: '/grade/1/shapes',
            generate: ask(
                () => {
                    const [name, shape] = rand.pick([['트라이앵글', '세모'], ['삼각김밥', '세모'], ['공책', '네모'], ['교실 문', '네모'], ['색종이', '네모'], ['동전', '동그라미'], ['접시', '동그라미'], ['단추', '동그라미']]);
                    return { q: `${join(name, '은')} 어떤 모양과 가장 비슷한가요?`, ans: shape, choices: FLAT, exp: `${join(name, '은')} ${shape} 모양과 비슷해요.` };
                },
                () => {
                    const [clue, shape] = rand.pick([['뾰족한 부분이 3군데 있는 모양', '세모'], ['뾰족한 부분이 4군데 있는 모양', '네모'], ['뾰족한 부분이 없고 둥근 모양', '동그라미']]);
                    return { q: `${clue}은 무엇인가요?`, ans: shape, choices: FLAT, exp: `${clue}은 ${join(shape, '이에요')}.` };
                },
            ),
        },
        {
            id: 'solid', label: '상자, 둥근기둥, 공 모양', icon: '📦', path: '/grade/1/solid-shapes',
            generate: ask(
                () => {
                    const [name, shape] = rand.pick([
                        ['주사위', 0], ['선물 상자', 0], ['벽돌', 0], ['음료수 캔', 1], ['두루마리 휴지', 1], ['딱풀', 1], ['축구공', 2], ['구슬', 2], ['테니스공', 2],
                    ]);
                    return { q: `${join(name, '은')} 어떤 모양인가요?`, ans: SOLIDS[shape], choices: SOLIDS, exp: `${join(name, '은')} ${SOLIDS[shape]}이에요.` };
                },
                () => {
                    const [clue, shape] = rand.pick([['평평한 부분만 있어서 잘 굴러가지 않아요', 0], ['세우면 쌓을 수 있고, 눕히면 잘 굴러가요', 1], ['어느 쪽으로도 잘 굴러가고 쌓을 수 없어요', 2]]);
                    return { q: `${clue}. 어떤 모양인가요?`, ans: SOLIDS[shape], choices: SOLIDS, exp: `${SOLIDS[shape]}에 대한 설명이에요.` };
                },
            ),
        },
        {
            id: 'graph', label: '표와 그래프', icon: '📊', path: '/grade/1/graph',
            generate: () => surveyQuestion(survey(FRUITS, 1, 6), '친구들이 좋아하는 과일이에요. (○ 하나는 1명)', (n) => '○'.repeat(n)),
        },
    ],
    2: [
        {
            id: 'sort', label: '분류하기', icon: '🗂️', path: '/grade/2/sorting',
            generate: ask(
                () => {
                    const kinds = rand.pickN([['▲', '삼각형'], ['■', '사각형'], ['●', '원'], ['★', '별']], 3);
                    const counts = rand.uniqueInts(2, 6, 3);
                    const all = rand.shuffle(kinds.flatMap(([mark], i) => Array(counts[i]).fill(mark)));
                    const i = rand.int(0, 2);
                    const name = join(kinds[i][1], '은');
                    return { q: `${all.join(' ')}\n모양에 따라 분류하면 ${name} 몇 개인가요?`, ans: counts[i], exp: `하나씩 표시하며 세면 ${name} ${counts[i]}개예요.` };
                },
                () => {
                    const [thing, good, ...bad] = rand.pick([
                        ['옷', '윗옷과 아래옷', '예쁜 옷과 예쁘지 않은 옷', '편한 옷과 불편한 옷'],
                        ['과일', '빨간색과 노란색', '맛있는 것과 맛없는 것', '좋아하는 것과 싫어하는 것'],
                        ['책', '동화책과 만화책', '재미있는 책과 재미없는 책', '멋진 책과 멋지지 않은 책'],
                        ['단추', '구멍이 2개인 것과 4개인 것', '예쁜 것과 예쁘지 않은 것', '마음에 드는 것과 들지 않는 것'],
                    ]);
                    return { q: `${join(thing, '을')} 분류하려고 해요. 누가 분류해도 결과가 같은 기준은 무엇인가요?`, ans: good, choices: [good, ...bad], exp: `사람마다 생각이 다른 것은 기준이 될 수 없어요. "${good}"처럼 분명한 기준이 알맞아요.` };
                },
                () => {
                    const [red, blue, yellow] = rand.uniqueInts(2, 9, 3);
                    const total = red + blue + yellow;
                    return { q: `구슬 ${total}개를 색깔에 따라 분류했더니 빨간색이 ${red}개, 파란색이 ${blue}개였어요. 나머지가 모두 노란색이라면 노란색 구슬은 몇 개인가요?`, ans: yellow, exp: `${total} - ${red} - ${blue} = ${yellow}` };
                },
            ),
        },
        {
            id: 'graph', label: '표와 그래프', icon: '📊', path: '/grade/2/graph',
            generate: () => surveyQuestion(survey(SPORTS, 2, 9), '친구들이 좋아하는 운동이에요. (○ 하나는 1명)', (n) => '○'.repeat(n)),
        },
    ],
    3: [
        {
            id: 'plane', label: '평면도형', icon: '📐', path: '/grade/3/geometry',
            generate: ask(
                () => {
                    const [a, b] = rand.uniqueInts(3, 15, 2).sort((x, y) => y - x);
                    return { q: `긴 변이 ${a}cm, 짧은 변이 ${b}cm인 직사각형이 있어요. 네 변의 길이의 합은 몇 cm인가요?`, ans: 2 * (a + b), exp: `직사각형은 마주 보는 두 변의 길이가 같아요. ${a} + ${b} + ${a} + ${b} = ${2 * (a + b)}` };
                },
                () => {
                    const side = rand.int(3, 9);
                    return rand.bool()
                        ? { q: `한 변이 ${side}cm인 정사각형의 네 변의 길이의 합은 몇 cm인가요?`, ans: side * 4, exp: `정사각형은 네 변의 길이가 모두 같아요. ${side} × 4 = ${side * 4}` }
                        : { q: `네 변의 길이의 합이 ${side * 4}cm인 정사각형이 있어요. 한 변은 몇 cm인가요?`, ans: side, exp: `네 변의 길이가 모두 같으므로 ${side * 4} ÷ 4 = ${side}` };
                },
                () => {
                    const [name, count] = rand.pick([['직각삼각형', 1], ['직사각형', 4], ['정사각형', 4]]);
                    return { q: `${name}에는 직각이 몇 개 있나요?`, ans: count, exp: `${name}에는 직각이 ${count}개 있어요.` };
                },
                () => {
                    const [clue, name] = rand.pick([['두 점을 곧게 이은 선', '선분'], ['한 점에서 시작하여 한쪽으로 끝없이 늘인 곧은 선', '반직선'], ['선분을 양쪽으로 끝없이 늘인 곧은 선', '직선']]);
                    return { q: `${clue}을 무엇이라고 하나요?`, ans: name, choices: ['선분', '반직선', '직선'], exp: `${clue}을 ${name}이라고 해요.` };
                },
            ),
        },
        {
            id: 'pictograph', label: '그림그래프', icon: '📊', path: '/grade/3/pictograph',
            generate: ask(
                () => surveyQuestion(survey(TOWNS, 11, 43), '마을별 나무 수예요. (● 하나는 10그루, ○ 하나는 1그루)', (n) => '●'.repeat(Math.floor(n / 10)) + '○'.repeat(n % 10), '그루'),
                () => {
                    const [ten, one] = [rand.int(1, 5), rand.int(1, 9)];
                    return { q: `● 하나가 10개, ○ 하나가 1개를 나타내요.\n${'●'.repeat(ten)}${'○'.repeat(one)}\n그림이 나타내는 수는 얼마인가요?`, ans: ten * 10 + one, exp: `10이 ${ten}개, 1이 ${one}개이므로 ${ten * 10 + one}이에요.` };
                },
            ),
        },
    ],
    4: [
        {
            id: 'move', label: '평면도형의 이동', icon: '🔄', path: '/grade/4/geometry-move',
            generate: ask(
                () => {
                    const [first, second] = rand.pick([[90, 90], [90, 180], [180, 90]]);
                    return { q: `도형을 시계 방향으로 ${first}° 돌린 다음, 같은 방향으로 ${second}° 더 돌렸어요. 처음부터 시계 방향으로 모두 몇 도 돌린 것과 같은가요?`, ans: first + second, exp: `같은 방향으로 돌렸으므로 ${first}° + ${second}° = ${first + second}°예요.` };
                },
                () => {
                    const angle = rand.pick([90, 270]);
                    return { q: `시계 방향으로 ${angle}° 돌린 모양은 시계 반대 방향으로 몇 도 돌린 모양과 같은가요?`, ans: 360 - angle, exp: `한 바퀴는 360°예요. 360° - ${angle}° = ${360 - angle}°` };
                },
                () => {
                    const results = ['모양이 변하지 않아요', '왼쪽과 오른쪽이 서로 바뀌어요', '위쪽과 아래쪽이 서로 바뀌어요'];
                    const [action, result] = rand.pick([['오른쪽으로 밀면', 0], ['아래쪽으로 밀면', 0], ['오른쪽으로 뒤집으면', 1], ['왼쪽으로 뒤집으면', 1], ['위쪽으로 뒤집으면', 2], ['아래쪽으로 뒤집으면', 2]]);
                    return { q: `도형을 ${action} 어떻게 되나요?`, ans: results[result], choices: results, exp: `도형을 ${action} ${results[result]}.` };
                },
            ),
        },
        {
            id: 'bar-graph', label: '막대그래프', icon: '📊', path: '/grade/4/bar-graph',
            generate: () => {
                const step = rand.pick([2, 5, 10]);
                return surveyQuestion(survey(BOOKS, 2, 9, step), `책을 종류별로 조사한 막대그래프예요. (한 칸은 ${step}권)`, (n) => '▇'.repeat(n / step), '권');
            },
        },
        {
            id: 'fraction-quotient', label: '분수와 나눗셈', icon: '🍰', path: '/grade/4/fraction-division-link', format: '분수는 3/4처럼 써요.',
            generate: () => {
                const [a, b] = rand.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [2, 7], [3, 7], [3, 8], [5, 8], [4, 9], [7, 9]]);
                return rand.bool()
                    ? { q: `${a} ÷ ${b}의 몫을 분수로 나타내 보세요.`, ans: `${a}/${b}`, exp: `나누어지는 수는 분자, 나누는 수는 분모가 되므로 ${a}/${b}이에요.` }
                    : { q: `피자 ${a}판을 ${b}명이 똑같이 나누어 먹었어요. 한 사람이 먹은 양은 몇 판인지 분수로 나타내 보세요.`, ans: `${a}/${b}`, exp: `${a} ÷ ${b} = ${a}/${b}` };
            },
        },
        {
            id: 'quadrilateral', label: '사각형', icon: '🔷', path: '/grade/4/quadrilateral',
            generate: ask(
                () => {
                    const [a, b] = rand.uniqueInts(4, 15, 2);
                    return { q: `평행사변형의 이웃한 두 변이 ${a}cm, ${b}cm예요. 네 변의 길이의 합은 몇 cm인가요?`, ans: 2 * (a + b), exp: `마주 보는 두 변의 길이가 같으므로 (${a} + ${b}) × 2 = ${2 * (a + b)}` };
                },
                () => {
                    const side = rand.int(3, 20);
                    return { q: `네 변의 길이의 합이 ${side * 4}cm인 마름모의 한 변은 몇 cm인가요?`, ans: side, exp: `마름모는 네 변의 길이가 모두 같아요. ${side * 4} ÷ 4 = ${side}` };
                },
                () => {
                    const angle = rand.pick([rand.int(41, 89), rand.int(91, 139)]);
                    return { q: `평행사변형의 한 각이 ${angle}°예요. 이웃한 각은 몇 도인가요?`, ans: 180 - angle, exp: `평행사변형에서 이웃한 두 각의 합은 180°예요. 180° - ${angle}° = ${180 - angle}°` };
                },
                () => {
                    // The clues ask for the number of parallel pairs, because a rhombus is also a parallelogram
                    const [name, count] = rand.pick([['평행사변형', 2], ['마름모', 2], ['직사각형', 2]]);
                    return { q: `${name}에는 서로 평행한 변이 모두 몇 쌍 있나요?`, ans: count, exp: `${join(name, '은')} 마주 보는 두 쌍의 변이 서로 평행해요.` };
                },
            ),
        },
        {
            id: 'line-graph', label: '꺾은선그래프', icon: '📈', path: '/grade/4/line-graph',
            generate: () => {
                const steps = rand.shuffle([rand.int(1, 2), rand.int(3, 4), rand.int(5, 6)]);
                const temps = steps.reduce((list, step) => [...list, list.at(-1) + step], [rand.int(5, 12)]);
                const times = ['오전 9시', '오전 10시', '오전 11시', '낮 12시'];
                const table = `교실의 온도를 재어 꺾은선그래프로 나타냈어요.\n${times.map((time, i) => `${time} ${temps[i]}℃`).join(', ')}\n`;
                const spans = steps.map((_, i) => `${times[i]}와 ${times[i + 1]} 사이`);
                const steepest = steps.indexOf(Math.max(...steps));
                return rand.bool()
                    ? { q: `${table}선이 가장 많이 기울어진 때는 언제인가요?`, ans: spans[steepest], choices: spans, exp: `온도가 가장 많이 변한 때의 선이 가장 많이 기울어져요. ${spans[steepest]}에 ${steps[steepest]}℃ 올랐어요.` }
                    : { q: `${table}${times[3]}의 온도는 ${times[0]}보다 몇 도 더 높은가요?`, ans: temps[3] - temps[0], exp: `${temps[3]} - ${temps[0]} = ${temps[3] - temps[0]}` };
            },
        },
    ],
    5: [
        {
            id: 'rules', label: '규칙과 대응', icon: '🔗', path: '/grade/5/rules',
            generate: ask(
                () => {
                    const [thing, counter, part, k] = rand.pick([['세발자전거', '대', '바퀴', 3], ['자동차', '대', '바퀴', 4], ['오징어', '마리', '다리', 10], ['거미', '마리', '다리', 8], ['오각형', '개', '변', 5]]);
                    const n = rand.int(6, 25);
                    const intro = `${thing} 1${counter}에는 ${join(part, '이')} ${k}개 있어요.`;
                    return rand.bool()
                        ? { q: `${intro} ${thing} ${n}${counter}에는 ${join(part, '이')} 모두 몇 개 있나요?`, ans: n * k, exp: `(${part}의 수) = (${thing}의 수) × ${k}이므로 ${n} × ${k} = ${n * k}` }
                        : { q: `${intro} ${join(part, '이')} 모두 ${n * k}개이면 ${join(thing, '은')} 몇 ${counter}인가요?`, ans: n, exp: `(${thing}의 수) = (${part}의 수) ÷ ${k}이므로 ${n * k} ÷ ${k} = ${n}` };
                },
                () => {
                    const [gap, age] = [rand.int(2, 9), rand.int(11, 40)];
                    return { q: `언니는 동생보다 ${gap}살 많아요. 동생이 ${age}살이 되면 언니는 몇 살인가요?`, ans: age + gap, exp: `(언니의 나이) = (동생의 나이) + ${gap}이므로 ${age} + ${gap} = ${age + gap}` };
                },
                () => {
                    const [k, x] = [rand.int(3, 9), rand.int(6, 15)];
                    const rows = [1, 2, 3].map((v) => `${v} → ${k * v}`).join(', ');
                    return { q: `□와 △ 사이의 규칙을 찾아보세요. (□ → △)\n${rows}\n□가 ${x}일 때 △는 얼마인가요?`, ans: k * x, exp: `△ = □ × ${k}이므로 ${x} × ${k} = ${k * x}` };
                },
            ),
        },
        {
            id: 'congruence', label: '합동과 대칭', icon: '🦋', path: '/grade/5/congruence',
            generate: ask(
                () => {
                    const [a, b] = [rand.int(35, 80), rand.int(35, 80)];
                    return { q: `삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 서로 합동이에요. 각 ㄱ은 ${a}°, 각 ㄴ은 ${b}°일 때 점 ㄷ의 대응점인 점 ㅂ이 꼭짓점인 각은 몇 도인가요?`, ans: 180 - a - b, exp: `대응각의 크기는 같으므로 각 ㄷ과 같아요. 180° - ${a}° - ${b}° = ${180 - a - b}°` };
                },
                () => {
                    const [name, count] = rand.pick([['정삼각형', 3], ['정사각형', 4], ['정오각형', 5], ['정육각형', 6], ['정사각형이 아닌 직사각형', 2], ['정사각형이 아닌 마름모', 2]]);
                    return { q: `${join(name, '은')} 선대칭도형이에요. 대칭축은 모두 몇 개인가요?`, ans: count, exp: `접었을 때 완전히 겹치는 직선을 모두 그어 보면 ${count}개예요.` };
                },
                () => {
                    const half = rand.int(4, 19);
                    return { q: `점대칭도형에서 대칭의 중심과 한 점 사이의 거리가 ${half}cm예요. 이 점과 대응점 사이의 거리는 몇 cm인가요?`, ans: half * 2, exp: `대칭의 중심은 대응점끼리 이은 선분을 똑같이 둘로 나누어요. ${half} × 2 = ${half * 2}` };
                },
            ),
        },
        {
            id: 'cuboid', label: '직육면체', icon: '📦', path: '/grade/5/cuboid',
            generate: ask(
                () => {
                    const [part, count] = rand.pick([['면', 6], ['모서리', 12], ['꼭짓점', 8]]);
                    return { q: `직육면체의 ${join(part, '은')} 모두 몇 개인가요?`, ans: count, exp: '직육면체는 면이 6개, 모서리가 12개, 꼭짓점이 8개예요.' };
                },
                () => {
                    const [a, b, c] = [rand.int(3, 12), rand.int(3, 12), rand.int(3, 12)];
                    return { q: `가로 ${a}cm, 세로 ${b}cm, 높이 ${c}cm인 직육면체의 모든 모서리의 길이의 합은 몇 cm인가요?`, ans: 4 * (a + b + c), exp: `길이가 같은 모서리가 4개씩 있어요. (${a} + ${b} + ${c}) × 4 = ${4 * (a + b + c)}` };
                },
                () => {
                    const side = rand.int(3, 20);
                    return { q: `모든 모서리의 길이의 합이 ${side * 12}cm인 정육면체가 있어요. 한 모서리는 몇 cm인가요?`, ans: side, exp: `정육면체의 모서리 12개는 길이가 모두 같아요. ${side * 12} ÷ 12 = ${side}` };
                },
                () => {
                    const [kind, count] = rand.pick([['평행한 면은', 1], ['수직으로 만나는 면은', 4]]);
                    return { q: `직육면체의 한 면과 ${kind} 모두 몇 개인가요?`, ans: count, exp: '한 면과 평행한 면은 마주 보는 면 1개, 수직으로 만나는 면은 나머지 4개예요.' };
                },
            ),
        },
    ],
    6: [
        {
            id: 'graphs', label: '띠그래프와 원그래프', icon: '🥧', path: '/grade/6/graphs',
            generate: () => {
                const percents = rand.pick([[40, 30, 20, 10], [35, 30, 20, 15], [45, 25, 20, 10], [50, 25, 15, 10]]);
                const names = rand.pickN(SPORTS, 4);
                const total = rand.int(2, 20) * 20;
                const i = rand.int(0, 3);
                const table = `학생 ${total}명이 좋아하는 운동을 원그래프로 나타냈어요.\n${names.map((name, k) => `${name} ${percents[k]}%`).join(', ')}\n`;
                return rand.bool()
                    ? { q: `${table}${join(names[i], '을')} 좋아하는 학생은 몇 명인가요?`, ans: total * percents[i] / 100, exp: `${total} × ${percents[i]} ÷ 100 = ${total * percents[i] / 100}` }
                    : { q: `${table}${names[0]} 또는 ${join(names[3], '을')} 좋아하는 학생은 전체의 몇 %인가요?`, ans: percents[0] + percents[3], exp: `${percents[0]}% + ${percents[3]}% = ${percents[0] + percents[3]}%` };
            },
        },
        {
            id: 'blocks', label: '공간과 입체', icon: '🧊', path: '/grade/6/block-builder',
            generate: () => {
                const grid = [0, 1].map(() => [rand.int(1, 3), rand.int(1, 3), rand.int(1, 3)]);
                const cells = grid.flat();
                const total = cells.reduce((a, b) => a + b, 0);
                const front = [0, 1, 2].map((column) => Math.max(grid[0][column], grid[1][column]));
                const second = cells.filter((n) => n >= 2).length;
                const table = `쌓기나무를 위에서 본 모양의 각 자리에 쌓은 개수를 썼어요. 아랫줄이 앞쪽이에요.\n${grid.map((row) => row.join('   ')).join('\n')}\n`;
                return rand.pick([
                    { q: `${table}쌓기나무는 모두 몇 개인가요?`, ans: total, exp: `${cells.join(' + ')} = ${total}` },
                    { q: `${table}앞에서 보면 네모가 모두 몇 칸 보이나요?`, ans: front[0] + front[1] + front[2], exp: `앞에서 보면 세로줄마다 가장 높은 층만큼 보여요. ${front.join(' + ')} = ${front[0] + front[1] + front[2]}` },
                    { q: `${table}2층에 쌓은 쌓기나무는 몇 개인가요?`, ans: second, exp: `2 이상인 수가 적힌 자리에만 2층이 있어요. 모두 ${second}자리예요.` },
                ]);
            },
        },
        {
            id: 'round-solid', label: '원기둥, 원뿔, 구', icon: '🥫', path: '/grade/6/round-geometry',
            generate: ask(
                () => {
                    const r = rand.int(2, 12);
                    const around = String(r * 2 * 314 / 100);
                    return { q: `밑면의 반지름이 ${r}cm인 원기둥의 전개도에서 옆면인 직사각형의 가로는 몇 cm인가요? (원주율: 3.14)`, ans: around, exp: `옆면의 가로는 밑면의 둘레와 같아요. ${r} × 2 × 3.14 = ${around}` };
                },
                () => {
                    const [a, h] = rand.uniqueInts(3, 15, 2);
                    return rand.bool()
                        ? { q: `가로 ${a}cm, 세로 ${h}cm인 직사각형을 세로를 기준으로 한 바퀴 돌려 원기둥을 만들었어요. 밑면의 지름은 몇 cm인가요?`, ans: a * 2, exp: `직사각형의 가로 ${a}cm가 밑면의 반지름이 돼요. ${a} × 2 = ${a * 2}` }
                        : { q: `지름이 ${a * 2}cm인 반원을 지름을 기준으로 한 바퀴 돌려 구를 만들었어요. 구의 반지름은 몇 cm인가요?`, ans: a, exp: `반원의 반지름이 구의 반지름이 돼요. ${a * 2} ÷ 2 = ${a}` };
                },
                () => {
                    const [clue, name] = rand.pick([['밑면이 2개이고, 두 밑면은 서로 평행하고 합동인 원이에요', '원기둥'], ['밑면이 원 1개이고 뾰족한 꼭짓점이 있어요', '원뿔'], ['어느 방향에서 보아도 원이에요', '구']]);
                    return { q: `${clue}. 이 입체도형은 무엇인가요?`, ans: name, choices: ['원기둥', '원뿔', '구'], exp: `${name}에 대한 설명이에요.` };
                },
            ),
        },
    ],
};
