// Word problems for the defense game, split into goal, needed numbers and answer.
// The first goal and the first condition are the right ones; the game shuffles them.
import { rand, math } from '../utils/math/problemUtils.js';
import { fixNumberParticles } from '../utils/math/particles.js';

const makers = {
    1: [
        () => {
            const [a, b, c] = [rand.int(2, 5), rand.int(6, 9), rand.int(2, 4)];
            return {
                text: `꽃밭에 빨간 꽃 ${a}송이, 노란 꽃 ${b}송이가 피었습니다. 나비는 ${c}마리 있습니다. 꽃은 모두 몇 송이인가요?`,
                goals: ['꽃은 모두 몇 송이인지', '나비는 몇 마리인지', '빨간 꽃은 몇 송이인지'],
                conditions: [`${a}송이, ${b}송이`, `${a}송이, ${c}마리`, `${b}송이, ${c}마리`],
                hint: '나비의 수는 꽃의 수를 구할 때 필요하지 않아요.', answer: a + b,
            };
        },
        () => {
            const [a, b, age] = [rand.int(6, 9), rand.int(2, 5), 8];
            return {
                text: `${age}살인 민수는 사탕 ${a}개를 가지고 있었습니다. 동생에게 ${b}개를 주었습니다. 민수에게 남은 사탕은 몇 개인가요?`,
                goals: ['민수에게 남은 사탕의 수', '동생의 나이', '민수가 처음에 가진 사탕의 수'],
                conditions: [`${a}개, ${b}개`, `${age}살, ${a}개`, `${age}살, ${b}개`],
                hint: '나이는 사탕의 수와 관계가 없어요.', answer: a - b,
            };
        },
        () => {
            const [a, d, c] = [rand.int(3, 6), rand.int(2, 3), rand.int(7, 9)];
            return {
                text: `지수는 구슬을 ${a}개 가지고 있고, 딱지를 ${c}장 가지고 있습니다. 유진이는 지수보다 구슬을 ${d}개 더 많이 가지고 있습니다. 유진이가 가진 구슬은 몇 개인가요?`,
                goals: ['유진이가 가진 구슬의 수', '지수가 가진 구슬의 수', '지수가 가진 딱지의 수'],
                conditions: [`${a}개, ${d}개`, `${a}개, ${c}장`, `${c}장, ${d}개`],
                hint: '딱지가 아니라 구슬의 수를 묻고 있어요.', answer: a + d,
            };
        },
        () => {
            const [front, back] = [rand.int(2, 5), rand.int(2, 4)];
            return {
                text: `친구들이 한 줄로 서 있습니다. 서준이 앞에는 ${front}명, 뒤에는 ${back}명이 서 있습니다. 줄을 선 사람은 모두 몇 명인가요?`,
                goals: ['줄을 선 사람의 수', '서준이 앞에 선 사람의 수', '서준이 뒤에 선 사람의 수'],
                conditions: [`앞 ${front}명, 뒤 ${back}명, 서준이 1명`, `앞 ${front}명, 뒤 ${back}명`, `뒤 ${back}명, 서준이 1명`],
                hint: '앞뒤에 선 사람만 세면 서준이가 빠져요.', answer: front + back + 1,
            };
        },
    ],
    2: [
        () => {
            const [a, b, c] = [rand.int(25, 48), rand.int(13, 24), rand.int(3, 9)];
            return {
                text: `도서관에 동화책 ${a}권과 과학책 ${b}권이 있습니다. 책상은 ${c}개 있습니다. 책은 모두 몇 권인가요?`,
                goals: ['책은 모두 몇 권인지', '책상은 몇 개인지', '동화책은 몇 권인지'],
                conditions: [`${a}권, ${b}권`, `${a}권, ${c}개`, `${b}권, ${c}개`],
                hint: '책상의 수는 책의 수를 구할 때 필요하지 않아요.', answer: a + b,
            };
        },
        () => {
            const [each, plates, rest] = [rand.int(3, 6), rand.int(4, 8), rand.int(1, 5)];
            return {
                text: `귤을 한 접시에 ${each}개씩 ${plates}접시에 담았더니 ${rest}개가 남았습니다. 귤은 모두 몇 개인가요?`,
                goals: ['귤은 모두 몇 개인지', '접시에 담은 귤은 몇 개인지', '남은 귤은 몇 개인지'],
                conditions: [`${each}개씩, ${plates}접시, 남은 ${rest}개`, `${each}개씩, ${plates}접시`, `${plates}접시, 남은 ${rest}개`],
                hint: '접시에 담은 귤과 남은 귤을 모두 더해야 해요.', answer: each * plates + rest,
            };
        },
        () => {
            const [total, off, on] = [rand.int(31, 45), rand.int(12, 18), rand.int(3, 9)];
            return {
                text: `버스에 ${total}명이 타고 있었습니다. 정류장에서 ${off}명이 내리고 ${on}명이 탔습니다. 지금 버스에 타고 있는 사람은 몇 명인가요?`,
                goals: ['지금 버스에 타고 있는 사람의 수', '정류장에서 내린 사람의 수', '처음에 타고 있던 사람의 수'],
                conditions: [`${total}명, ${off}명, ${on}명`, `${total}명, ${off}명`, `${off}명, ${on}명`],
                hint: '내린 사람은 빼고 탄 사람은 더해요.', answer: total - off + on,
            };
        },
        () => {
            const [long, cut, price] = [rand.int(62, 95), rand.int(17, 38), rand.pick([300, 500, 700])];
            return {
                text: `길이가 ${long}cm인 리본을 ${price}원에 샀습니다. 선물을 묶는 데 ${cut}cm를 잘라 썼습니다. 남은 리본은 몇 cm인가요?`,
                goals: ['남은 리본의 길이', '리본의 가격', '잘라 쓴 리본의 길이'],
                conditions: [`${long}cm, ${cut}cm`, `${long}cm, ${price}원`, `${price}원, ${cut}cm`],
                hint: '가격은 길이를 구할 때 필요하지 않아요.', answer: long - cut,
            };
        },
    ],
    3: [
        () => {
            const [a, c, d] = [rand.int(124, 286), rand.int(11, 39), rand.int(57, 98)];
            return {
                text: `과수원에서 사과를 ${a}개, 수박을 ${c}통 땄습니다. 배는 사과보다 ${d}개 더 많이 땄습니다. 배는 몇 개 땄나요?`,
                goals: ['배를 몇 개 땄는지', '사과와 수박의 합', '사과를 몇 개 땄는지'],
                conditions: [`${a}개, ${d}개`, `${a}개, ${c}통`, `${c}통, ${d}개`],
                hint: '수박의 수는 이 문제에서 필요 없는 함정이에요.', answer: a + d,
            };
        },
        () => {
            const [book, count, bag] = [rand.int(15, 30) * 10, rand.int(2, 4), rand.int(30, 60) * 10];
            return {
                text: `책 한 권의 무게는 ${book}g입니다. 빈 가방의 무게가 ${bag}g일 때, 책 ${count}권을 넣은 가방의 무게는 모두 몇 g인가요?`,
                goals: [`책 ${count}권을 넣은 가방의 무게`, '빈 가방의 무게', `책 ${count}권의 무게`],
                conditions: [`${book}g, ${count}권, ${bag}g`, `${book}g, ${bag}g`, `${count}권, ${bag}g`],
                hint: `책 ${count}권의 무게를 먼저 구한 뒤 가방의 무게를 더해요.`, answer: book * count + bag,
            };
        },
        () => {
            const [n, x] = [rand.int(3, 7), rand.int(12, 25)];
            return {
                text: `어떤 수에 ${n}을 곱해야 할 것을 잘못하여 더했더니 ${x + n}이 되었습니다. 바르게 계산하면 얼마인가요?`,
                goals: ['바르게 계산한 값', '어떤 수', '잘못 계산한 값'],
                conditions: [`${n}을 더했더니 ${x + n}`, `${n}을 곱했더니 ${x + n}`, `${n}을 뺐더니 ${x + n}`],
                hint: `먼저 어떤 수를 구한 뒤 ${n}을 곱해요.`, answer: x * n,
            };
        },
        () => {
            const [people, each, rows] = [rand.int(3, 8), rand.int(4, 9), rand.int(2, 5)];
            return {
                text: `${rows}학년 학생 ${people}명이 색종이 ${people * each}장을 똑같이 나누어 가지려고 합니다. 한 명이 몇 장씩 가지게 되나요?`,
                goals: ['한 명이 가지는 색종이의 수', '학생은 모두 몇 명인지', '색종이는 모두 몇 장인지'],
                conditions: [`${people}명, ${people * each}장`, `${rows}학년, ${people}명`, `${rows}학년, ${people * each}장`],
                hint: '전체 색종이의 수를 학생 수로 나누어요.', answer: each,
            };
        },
    ],
    4: [
        () => {
            const [boxes, each, price] = [rand.int(12, 28), rand.int(105, 240), rand.int(2, 9) * 1000];
            return {
                text: `공장에서 한 상자에 ${price}원인 구슬을 만듭니다. 한 상자에 구슬이 ${each}개씩 들어 있다면 ${boxes}상자에는 구슬이 모두 몇 개 들어 있나요?`,
                goals: ['구슬은 모두 몇 개인지', '구슬 상자의 가격', '한 상자에 든 구슬의 수'],
                conditions: [`${each}개, ${boxes}상자`, `${price}원, ${boxes}상자`, `${price}원, ${each}개`],
                hint: '가격이 아니라 개수를 묻고 있어요.', answer: each * boxes,
            };
        },
        () => {
            const [seats, full, rest] = [rand.pick([25, 35, 45]), rand.int(4, 9), rand.int(3, 20)];
            const total = seats * full + rest;
            return {
                text: `학생 ${total}명과 선생님이 탈 버스를 빌리려고 합니다. 선생님은 다른 차를 타기로 했습니다. 한 대에 ${seats}명까지 탈 수 있을 때, 학생이 모두 타려면 버스는 적어도 몇 대 필요한가요?`,
                goals: ['필요한 버스의 수', '학생은 모두 몇 명인지', '버스 한 대에 타는 사람의 수'],
                conditions: [`${total}명, ${seats}명`, `${total}명, 선생님의 수`, `${seats}명, 선생님의 수`],
                hint: '나누고 남은 학생도 버스를 타야 해요.', answer: full + 1,
            };
        },
        () => {
            const [a, b, side] = [rand.int(35, 55), rand.int(60, 75), rand.int(5, 12)];
            return {
                text: `한 변이 ${side}cm인 삼각형의 두 각의 크기가 각각 ${a}°, ${b}°입니다. 나머지 한 각의 크기는 몇 도인가요?`,
                goals: ['나머지 한 각의 크기', '삼각형의 세 변의 길이의 합', '두 각의 크기의 합'],
                conditions: [`${a}°, ${b}°`, `${side}cm, ${a}°`, `${side}cm, ${b}°`],
                hint: '삼각형의 세 각의 크기의 합은 180°예요. 변의 길이는 필요하지 않아요.', answer: 180 - a - b,
            };
        },
        () => {
            const [a, b, min] = [rand.int(25, 48), rand.int(11, 23), rand.int(20, 50)];
            const f = (n) => String(n / 10);
            return {
                text: `길이가 ${f(a)}m인 끈이 있습니다. ${min}분 동안 상자를 포장하면서 ${f(b)}m를 썼습니다. 남은 끈은 몇 m인가요?`,
                goals: ['남은 끈의 길이', '포장하는 데 걸린 시간', '포장에 쓴 끈의 길이'],
                conditions: [`${f(a)}m, ${f(b)}m`, `${f(a)}m, ${min}분`, `${min}분, ${f(b)}m`],
                hint: '걸린 시간은 길이를 구할 때 필요하지 않아요.', answer: f(a - b),
            };
        },
    ],
    5: [
        () => {
            const [a, b] = rand.pick([[6, 8], [8, 12], [10, 15], [9, 12], [12, 18]]);
            const price = rand.pick([1200, 1400, 1500]);
            return {
                text: `요금이 ${price}원인 두 버스가 있습니다. 1번 버스는 ${a}분마다, 2번 버스는 ${b}분마다 출발합니다. 두 버스가 지금 동시에 출발했다면 몇 분 뒤에 처음으로 다시 동시에 출발하나요?`,
                goals: ['두 버스가 다시 동시에 출발할 때까지 걸리는 시간', '두 버스 요금의 합', '1번 버스가 다음에 출발하는 시각'],
                conditions: [`${a}분마다, ${b}분마다`, `${price}원, ${a}분마다`, `${price}원, ${b}분마다`],
                hint: '두 수의 최소공배수를 구해요.', answer: math.lcm(a, b),
            };
        },
        () => {
            const [w, h, color] = [rand.int(3, 7) * 2 + 1, rand.int(2, 8) * 2, rand.int(2, 5)];
            return {
                text: `${color}가지 색으로 칠한 삼각형 모양의 깃발이 있습니다. 밑변은 ${w}cm, 높이는 ${h}cm입니다. 깃발의 넓이는 몇 cm²인가요?`,
                goals: ['깃발의 넓이', '깃발의 둘레', '깃발에 칠한 색의 수'],
                conditions: [`${w}cm, ${h}cm`, `${color}가지, ${w}cm`, `${color}가지, ${h}cm`],
                hint: '삼각형의 넓이는 (밑변) × (높이) ÷ 2예요.', answer: w * h / 2,
            };
        },
        () => {
            const mean = rand.int(75, 92);
            const [x, y] = [rand.int(1, 6), rand.int(1, 6)];
            const [a, b, c] = [mean - x, mean + x + y, mean - y];
            return {
                text: `5학년인 하은이는 국어 ${a}점, 수학 ${b}점, 영어 ${c}점을 받았습니다. 세 과목의 평균은 몇 점인가요?`,
                goals: ['세 과목의 평균 점수', '세 과목의 점수의 합', '가장 높은 점수'],
                conditions: [`${a}점, ${b}점, ${c}점`, `5학년, ${a}점, ${b}점`, `${a}점, ${b}점`],
                hint: '세 점수를 모두 더한 다음 3으로 나누어요.', answer: mean,
            };
        },
        () => {
            const [d, k, people] = [rand.pick([4, 5, 6, 8]), rand.int(4, 12), rand.int(20, 30)];
            const n = rand.int(2, d - 1);
            return {
                text: `${people}명인 반에서 책을 함께 읽습니다. 전체가 ${d * k}쪽인 책의 ${n}/${d}만큼을 읽었다면 읽은 쪽수는 몇 쪽인가요?`,
                goals: ['읽은 쪽수', '남은 쪽수', '책의 전체 쪽수'],
                conditions: [`${d * k}쪽, ${n}/${d}`, `${people}명, ${d * k}쪽`, `${people}명, ${n}/${d}`],
                hint: '전체 쪽수에 분수를 곱해요.', answer: k * n,
            };
        },
    ],
    6: [
        () => {
            const [price, percent, count] = [rand.int(8, 40) * 1000, rand.pick([10, 15, 20, 25, 30]), rand.int(12, 40)];
            return {
                text: `가게에 정가가 ${price}원인 신발이 ${count}켤레 있습니다. 이 신발을 ${percent}% 할인하여 팔 때 한 켤레의 판매 가격은 얼마인가요?`,
                goals: ['신발 한 켤레의 판매 가격', '신발 한 켤레의 할인 금액', '신발 전체의 가격'],
                conditions: [`${price}원, ${percent}%`, `${price}원, ${count}켤레`, `${count}켤레, ${percent}%`],
                hint: '할인 금액을 구해 정가에서 빼요.', answer: price * (100 - percent) / 100,
            };
        },
        () => {
            const [a, b] = rand.pick([[2, 3], [3, 4], [3, 5], [1, 4]]);
            const [k, days] = [rand.int(5, 20), rand.int(2, 7)];
            return {
                text: `${days}일 동안 딴 딸기 ${(a + b) * k}개를 동생과 형이 ${a} : ${b}로 나누어 가지려고 합니다. 형은 몇 개를 가지게 되나요?`,
                goals: ['형이 가지는 딸기의 수', '동생이 가지는 딸기의 수', '하루에 딴 딸기의 수'],
                conditions: [`${(a + b) * k}개, ${a} : ${b}`, `${days}일, ${(a + b) * k}개`, `${days}일, ${a} : ${b}`],
                hint: '전체를 비의 합으로 나누면 1만큼의 양을 알 수 있어요.', answer: b * k,
            };
        },
        () => {
            const [r, h] = [rand.int(3, 12), rand.int(2, 5)];
            const area = String(Number((r * r * 3.14).toFixed(2)));
            return {
                text: `두께가 ${h}cm이고 반지름이 ${r}cm인 원 모양의 피자가 있습니다. 피자 윗면의 넓이는 몇 cm²인가요? (원주율: 3.14)`,
                goals: ['피자 윗면의 넓이', '피자의 둘레', '피자의 두께'],
                conditions: [`반지름 ${r}cm, 원주율 3.14`, `두께 ${h}cm, 원주율 3.14`, `두께 ${h}cm, 반지름 ${r}cm`],
                hint: '원의 넓이는 (반지름) × (반지름) × (원주율)이에요.', answer: area,
            };
        },
        () => {
            const [each, cups, people] = [rand.pick([2, 3, 4, 6]), rand.int(6, 15), rand.int(3, 5)];
            const f = (n) => String(n / 10);
            return {
                text: `${people}명이 함께 주스 ${f(each * cups)}L를 만들었습니다. 한 컵에 ${f(each)}L씩 나누어 담으면 모두 몇 컵이 되나요?`,
                goals: ['주스를 담은 컵의 수', '한 명이 마시는 주스의 양', '주스 전체의 양'],
                conditions: [`${f(each * cups)}L, ${f(each)}L`, `${people}명, ${f(each * cups)}L`, `${people}명, ${f(each)}L`],
                hint: '전체 양을 한 컵에 담는 양으로 나누어요.', answer: cups,
            };
        },
    ],
};

export const countDefenseProblems = (grade) => makers[grade].length;

export const generateDefenseProblem = (grade, index) => {
    const problem = makers[grade][index]();
    const conditions = problem.conditions.map(fixNumberParticles);
    return {
        text: fixNumberParticles(problem.text),
        hint: fixNumberParticles(problem.hint),
        answer: String(problem.answer),
        goal: problem.goals[0],
        condition: conditions[0],
        goalOptions: rand.shuffle(problem.goals),
        conditionOptions: rand.shuffle(conditions),
    };
};
