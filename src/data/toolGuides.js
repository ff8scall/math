// Guides for tools that exist once per grade (worksheets, games, quizzes).
// Descriptions must match what the tools really generate.
import { topicGuides } from './topicGuides.js';
import { getWorksheetTopic } from './worksheetTopics.js';
import { getUnitSummary, LEVELS, unitSummaries } from '../problems/summary.js';

const WORD_TOPICS = {
    1: { topics: '모으기와 덜어 내기, 두 수의 차, 줄 선 순서, 모양의 규칙', sample: ['바구니에 지우개가 11개 있었습니다. 그중에서 3개를 꺼냈습니다. 남은 지우개는 몇 개인가요?', '11 - 3 = 8개'] },
    2: { topics: '세 자리 수의 덧셈, 곱셈, 시각과 시간, 이어 붙인 종이 띠, 숫자 카드로 수 만들기', sample: ['길이가 11cm인 종이 띠 2장을 3cm가 겹치게 이어 붙였습니다. 전체 길이는 몇 cm인가요?', '11 + 11 - 3 = 19cm'] },
    3: { topics: '세 자리 수의 덧셈과 뺄셈, 곱셈과 나눗셈, 분수, 길이와 시간, 어떤 수 구하기', sample: ['어떤 수에 127을 더했더니 512가 되었습니다. 어떤 수는 얼마인가요?', '512 - 127 = 385'] },
    4: { topics: '큰 수, 각도, 곱셈과 나눗셈, 분모가 같은 분수의 덧셈과 뺄셈, 소수, 이등변삼각형, 막대그래프', sample: ['삼각형의 두 각이 각각 38도, 80도일 때 나머지 한 각은 몇 도인가요?', '180 - 38 - 80 = 62도'] },
    5: { topics: '약수와 배수, 분수의 덧셈과 곱셈, 소수의 곱셈, 넓이, 수의 범위와 어림, 평균', sample: ['1번 버스는 15분마다, 2번 버스는 10분마다 출발합니다. 오전 8시에 동시에 출발했다면 다음번에 동시에 출발하는 시각은 언제인가요?', '15와 10의 최소공배수가 30이므로 8시 30분'] },
    6: { topics: '분수와 소수의 나눗셈, 비와 비율, 비례식과 비례배분, 원주와 원의 넓이, 부피와 겉넓이', sample: ['정가가 35000원인 옷을 20% 할인하여 팔고 있습니다. 할인된 가격은 얼마인가요?', '35000 × 0.8 = 28000원'] },
};

const CALC_RANGE = {
    1: '한 자리 수의 덧셈과 뺄셈, 세 수의 계산',
    2: '두 자리 수의 덧셈과 뺄셈, 곱셈구구',
    3: '세 자리 수의 덧셈과 뺄셈, (두 자리 수) × (한 자리 수), 나머지가 없는 나눗셈',
    4: '(세 자리 수) × (두 자리 수), 두 자리 수로 나누기, 분모가 같은 분수와 소수의 덧셈과 뺄셈',
    5: '자연수의 혼합 계산, 분모가 다른 분수의 덧셈과 뺄셈, 분수의 곱셈, 소수의 곱셈',
    6: '분수의 나눗셈, 소수의 나눗셈, 비례식',
};

const DEFENSE_TOPICS = {
    1: '덧셈, 뺄셈, 줄을 선 사람의 수',
    2: '덧셈과 뺄셈, 곱셈과 남은 수, 길이',
    3: '세 자리 수의 덧셈, 무게, 어떤 수 구하기, 나눗셈',
    4: '큰 수의 곱셈, 나머지가 있는 나눗셈, 삼각형의 각도, 소수의 뺄셈',
    5: '최소공배수, 삼각형의 넓이, 평균, 분수의 곱셈',
    6: '할인 가격, 비례배분, 원의 넓이, 소수의 나눗셈',
};

const RACE_RANGE = {
    1: '20 이하 수의 덧셈과 뺄셈',
    2: '두 자리 수의 덧셈과 뺄셈, 2~5단 곱셈구구',
    3: '2~9단 곱셈구구와 나눗셈',
    4: '(두 자리 수) × (한 자리 수)와 나눗셈',
    5: '(두 자리 수) × (두 자리 수)와 나눗셈',
    6: '(두 자리 수) × (두 자리 수)와 나눗셈',
};

const unitsOf = (grade) => unitSummaries.filter((unit) => unit.grade === grade);

const builders = {
    problems: (g) => ({
        lead: `초등 ${g}학년 수학 문제를 단원별 유형으로 나누어 예시 문제와 풀이를 보여 주는 무료 자료입니다.`,
        points: [
            `단원: ${unitsOf(g).map((unit) => unit.label).join(', ')}.`,
            `유형은 모두 ${unitsOf(g).reduce((total, unit) => total + unit.count, 0)}가지이고, 문제마다 정답과 풀이가 있습니다.`,
            '"문제 풀기"를 누르면 같은 유형의 새 문제를 난이도를 골라 풀 수 있습니다.',
            '"학습지 인쇄"에서는 정답지가 있는 A4 학습지를 만들 수 있습니다.',
        ],
        faq: [
            ['단원평가를 앞두고 어떻게 쓰면 좋을까요?', '단원의 유형 이름을 보면서 자신 없는 것을 먼저 고르고, 예시 문제를 가린 채 풀어 봅니다. 틀린 유형은 "문제 풀기"에서 숫자가 바뀐 문제로 다시 연습하세요.'],
        ],
    }),
    worksheet: (g) => ({
        lead: `초등 ${g}학년 연산 문제를 바로 만들어 인쇄하거나 PDF로 저장하는 무료 학습지입니다. 회원 가입 없이 쓸 수 있고, 누를 때마다 새로운 문제가 나옵니다.`,
        points: [
            `나오는 내용: ${CALC_RANGE[g]}. 심화를 고르면 수가 더 커집니다.`,
            '문제 수는 10, 20, 30문제 중에서 고르고, 한 가지 계산만 골라 연습할 수도 있습니다.',
            '"인쇄 / PDF 저장"을 누른 뒤 프린터 대신 "PDF로 저장"을 고르면 파일로 내려받을 수 있습니다.',
            '"정답지 포함"을 켜 두면 마지막 장에 정답이 함께 인쇄되어 채점하기 쉽습니다.',
        ],
        faq: [
            ['하루에 몇 문제가 알맞나요?', '처음에는 10문제를 정확하게 푸는 데 집중하고, 익숙해지면 20문제로 늘려 보세요. 틀린 문제는 어느 자리에서 실수했는지 함께 확인하는 것이 좋습니다.'],
        ],
    }),
    'word-problem-worksheet': (g) => ({
        lead: `초등 ${g}학년 수학 문장제 문제를 자동으로 만들어 주는 무료 학습지입니다. 문제마다 식과 답을 쓰는 칸이 있고, 마지막 장에 풀이가 담긴 정답지가 들어 있습니다.`,
        points: [
            `나오는 내용: ${WORD_TOPICS[g].topics}.`,
            '기본, 심화, 무작위 섞기 중에서 난이도를 고를 수 있습니다.',
            '한 쪽에 5문제씩, 5문제부터 20문제까지 만들 수 있습니다.',
        ],
        example: WORD_TOPICS[g].sample,
        faq: [
            ['문장제를 어려워하면 어떻게 도와주면 좋을까요?', '문제를 소리 내어 읽고 "구하는 것"에 밑줄을 긋게 해 보세요. 그다음 필요한 수에 동그라미를 치고 식을 세우면 훨씬 수월해집니다.'],
        ],
    }),
    'word-problem': (g) => ({
        lead: `초등 ${g}학년 문장제를 한 문제씩 풀고 바로 채점하는 온라인 퀴즈입니다.`,
        points: [
            `나오는 내용: ${WORD_TOPICS[g].topics}.`,
            '먼저 무엇을 구하는지 찾고, 필요한 수를 골라 식을 세웁니다.',
            '답을 구한 뒤 문제의 상황에 맞는 값인지 다시 읽어 봅니다.',
        ],
        example: WORD_TOPICS[g].sample,
    }),
    'defense-game': (g) => ({
        lead: `문장제를 "구하는 것 찾기, 필요한 조건 찾기, 식 세워 계산하기" 세 단계로 나누어 푸는 게임입니다.`,
        points: [
            `나오는 내용: ${DEFENSE_TOPICS[g]}.`,
            '1단계에서 이 문제가 무엇을 묻는지 고릅니다.',
            '2단계에서 문제를 푸는 데 필요한 수를 고릅니다. 필요 없는 수가 섞여 있을 수 있습니다.',
            '3단계에서 식을 세워 답을 구합니다. 틀리면 생명력이 줄어듭니다.',
        ],
    }),
    'number-card': (g) => ({
        lead: `${g}학년 자릿값 게임입니다. 숫자 카드를 한 번씩 써서 조건에 맞는 가장 큰 수나 가장 작은 수를 만듭니다.`,
        points: [
            '가장 큰 수를 만들 때는 큰 숫자부터 높은 자리에 놓습니다.',
            '가장 작은 수를 만들 때는 작은 숫자부터 높은 자리에 놓습니다.',
            '맨 앞자리에는 0을 놓을 수 없습니다.',
        ],
        example: ['카드 0, 3, 5로 만들 수 있는 가장 작은 세 자리 수는 무엇일까요?', '맨 앞에 0을 놓을 수 없으므로 305입니다.'],
    }),
    game: (g) => ({
        lead: `60초 동안 ${g}학년 연산 문제를 최대한 많이 푸는 계산 게임입니다.`,
        points: [
            `나오는 내용: ${RACE_RANGE[g]}.`,
            '다섯 문제를 연속으로 맞히면 보너스 점수를 받습니다.',
            '빠르게 푸는 것보다 정확하게 푸는 연습을 먼저 하고 도전해 보세요.',
        ],
    }),
    quiz: (g) => ({
        lead: `초등 ${g}학년 수학 문제를 단원별로 골라 풀거나 골고루 섞어 푸는 무료 퀴즈입니다. 숫자가 매번 바뀌어 여러 번 풀 수 있습니다.`,
        points: [
            '한 번에 10문제씩 풀고, 끝나면 결과와 다시 볼 문제가 나옵니다.',
            '잘 모르는 문제가 나오면 그 단원의 학습 화면으로 바로 갈 수 있습니다.',
            '틀린 문제는 오답 노트에 모이고, 단원별 정답률은 학부모 학습 기록에서 볼 수 있습니다.',
            '종이로 더 연습하고 싶다면 학습지를 인쇄해 보세요.',
        ],
    }),
};

// /grade/3/worksheet/division
const getWorksheetGuide = (grade, topicId) => {
    const topic = getWorksheetTopic(grade, topicId);
    if (!topic) return null;
    const lesson = topicGuides[topic.path];
    const kinds = topic.levels.filter((level) => !level.id.startsWith('table-')).map((level) => level.label);
    const unit = getUnitSummary(topic.path);
    return {
        lead: `초등 ${grade}학년 ${topic.label} 문제를 무료로 만들어 인쇄하거나 PDF로 저장하는 학습지입니다.`,
        points: [
            ...(unit ? [`모눈과 그래프에 직접 그리는 그림 문제(${unit.levels.map((level) => LEVELS[level]).join(', ')})와 글로 된 문제를 고를 수 있습니다.`] : []),
            ...(kinds.length > 1 ? [`종류: ${kinds.join(' / ')}${topic.levels.length > kinds.length ? ', 한 단씩 고르기' : ''}.`] : []),
            '누를 때마다 새로운 문제가 나오고, 마지막 장에 정답지가 들어 있습니다.',
            ...(lesson?.points.slice(0, 3) ?? []),
        ],
        example: lesson?.example,
    };
};

export const getToolGuide = (path) => {
    const sheet = path.match(/^\/grade\/([1-6])\/worksheet\/([a-z0-9-]+)$/);
    if (sheet) return getWorksheetGuide(Number(sheet[1]), sheet[2]);
    const match = path.match(/^\/grade\/([1-6])\/([a-z-]+)$/);
    if (!match) return null;
    const build = builders[match[2]];
    return build ? build(Number(match[1])) : null;
};
