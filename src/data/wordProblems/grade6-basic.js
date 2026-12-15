/**
 * 6학년 기본 문장제 템플릿
 */

export const grade6BasicTemplates = [
  {
    id: 'g6-circle-area-combined',
    grade: 6,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['circle', 'area'],
    skill: '원의 넓이 구하기',
    generate: ({ rand }) => {
      const r = rand.int(5, 15);
      const pi = 3.14;
      return {
        q: `반지름이 ${r}cm인 원의 넓이는 몇 cm²인가요? (원주율: ${pi})`,
        ans: String(r * r * pi),
        hint: '반지름 × 반지름 × 원주율 공식을 사용하세요.',
        exp: `[풀이 과정]\n1. 반지름: ${r}cm\n2. 원주율: ${pi}\n3. 식: ${r} × ${r} × ${pi} = ${r * r * pi}\n따라서 ${r * r * pi}cm²입니다.`,
        equation: `${r}×${r}×${pi}`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g6-ratio-word-problem',
    grade: 6,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['ratio'],
    skill: '비 구하기',
    generate: ({ rand }) => {
      const total = rand.int(25, 35);
      const girls = rand.int(10, 18);
      const boys = total - girls;
      return {
        q: `우리 반 학생 ${total}명 중 여학생이 ${girls}명입니다. 우리 반 남학생 수에 대한 여학생 수의 비를 구하세요. (정답 예 : 12:18)`,
        ans: `${girls}:${boys}`,
        hint: '남학생 수를 먼저 구한 다음 비를 나타내보세요.',
        exp: `[풀이 과정]\n1. 전체: ${total}명\n2. 여학생: ${girls}명\n3. 남학생: ${total} - ${girls} = ${boys}명\n4. 비: ${girls}:${boys}\n따라서 ${girls}:${boys}입니다.`,
        equation: `${girls}:${boys}`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g6-fraction-pieces',
    grade: 6,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['fraction'],
    skill: '자연수 나누기 단위분수',
    generate: ({ rand }) => {
      const a = rand.int(2, 8);
      const d = rand.int(2, 6);
      return {
        q: `리본 ${a}m를 1/${d}m씩 자르면 모두 몇 도막이 되나요?`,
        ans: String(a * d),
        hint: '나누는 분수의 분모와 분자를 바꾸어 곱해 보세요.',
        exp: `[풀이 과정]\n1. 식: ${a} ÷ 1/${d}\n2. 계산: ${a} × ${d} = ${a * d}\n따라서 ${a * d}도막이 됩니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g6-decimal-division',
    grade: 6,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['decimal'],
    skill: '소수의 나눗셈',
    generate: ({ rand }) => {
      const each = rand.pick([2, 3, 4, 5, 6, 8]);
      const cups = rand.int(6, 15);
      const f = (v) => String(v / 10);
      return {
        q: `우유 ${f(each * cups)}L를 한 컵에 ${f(each)}L씩 나누어 담으려고 합니다. 컵은 몇 개 필요한가요?`,
        ans: String(cups),
        hint: '두 수에 똑같이 10을 곱해 자연수의 나눗셈으로 바꾸어 보세요.',
        exp: `[풀이 과정]\n1. 식: ${f(each * cups)} ÷ ${f(each)}\n2. 계산: ${each * cups} ÷ ${each} = ${cups}\n따라서 컵은 ${cups}개 필요합니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g6-percent-hit',
    grade: 6,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['percent'],
    skill: '백분율',
    generate: ({ rand }) => {
      const [part, whole] = rand.pick([[3, 5], [7, 10], [9, 20], [12, 25], [13, 20], [18, 25], [27, 50], [4, 5]]);
      const percent = part * 100 / whole;
      return {
        q: `농구공을 ${whole}번 던져 ${part}번 넣었습니다. 던진 횟수에 대한 넣은 횟수의 비율은 몇 %인가요?`,
        ans: String(percent),
        hint: '(비교하는 양) ÷ (기준량) × 100을 계산해 보세요.',
        exp: `[풀이 과정]\n1. 비율: ${part}/${whole}\n2. 식: ${part} ÷ ${whole} × 100 = ${percent}\n따라서 ${percent}%입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g6-proportion-recipe',
    grade: 6,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['proportion'],
    skill: '비례식',
    generate: ({ rand }) => {
      const [a, b] = rand.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [4, 7]]);
      const k = rand.int(3, 12);
      return {
        q: `쌀과 물을 ${a} : ${b}의 비로 넣어 밥을 지으려고 합니다. 쌀을 ${a * k}컵 넣으면 물은 몇 컵 넣어야 하나요?`,
        ans: String(b * k),
        hint: '비례식을 세우고 외항의 곱과 내항의 곱이 같음을 이용해 보세요.',
        exp: `[풀이 과정]\n1. 비례식: ${a} : ${b} = ${a * k} : □\n2. ${a} × □ = ${b} × ${a * k} = ${a * b * k}\n3. □ = ${a * b * k} ÷ ${a} = ${b * k}\n따라서 물은 ${b * k}컵 넣어야 합니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g6-circumference',
    grade: 6,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['circumference'],
    skill: '원주',
    generate: ({ rand }) => {
      const d = rand.int(5, 40);
      const length = String(Number((d * 3.14).toFixed(2)));
      return {
        q: `지름이 ${d}cm인 원 모양의 접시가 있습니다. 이 접시의 둘레는 몇 cm인가요? (원주율: 3.14)`,
        ans: length,
        hint: '원주는 (지름) × (원주율)입니다.',
        exp: `[풀이 과정]\n1. 식: ${d} × 3.14\n2. 계산: ${d} × 3.14 = ${length}\n따라서 둘레는 ${length}cm입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g6-cuboid-volume',
    grade: 6,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['cuboid'],
    skill: '직육면체의 부피',
    generate: ({ rand }) => {
      const a = rand.int(4, 12);
      const b = rand.int(3, 10);
      const c = rand.int(3, 9);
      return {
        q: `가로 ${a}cm, 세로 ${b}cm, 높이 ${c}cm인 직육면체 모양 상자의 부피는 몇 cm³인가요?`,
        ans: String(a * b * c),
        hint: '직육면체의 부피는 (가로) × (세로) × (높이)입니다.',
        exp: `[풀이 과정]\n1. 식: ${a} × ${b} × ${c}\n2. 계산: ${a * b} × ${c} = ${a * b * c}\n따라서 ${a * b * c}cm³입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g6-prism-edges',
    grade: 6,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['prism'],
    skill: '각기둥과 각뿔',
    generate: ({ rand }) => {
      const [name, n] = rand.pick([['삼각', 3], ['사각', 4], ['오각', 5], ['육각', 6], ['팔각', 8]]);
      const isPrism = rand.bool();
      const edges = isPrism ? n * 3 : n * 2;
      return {
        q: `빨대를 모서리로 하여 ${name}${isPrism ? '기둥' : '뿔'} 모양을 1개 만들려고 합니다. 빨대는 모두 몇 개 필요한가요?`,
        ans: String(edges),
        hint: '밑면의 변의 수로 모서리의 수를 구해 보세요.',
        exp: `[풀이 과정]\n1. 밑면의 변의 수: ${n}개\n2. ${isPrism ? '각기둥' : '각뿔'}의 모서리의 수는 (밑면의 변의 수) × ${isPrism ? 3 : 2}입니다.\n3. 식: ${n} × ${isPrism ? 3 : 2} = ${edges}\n따라서 ${edges}개 필요합니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g6-circle-graph',
    grade: 6,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['circle'],
    skill: '원그래프',
    generate: ({ rand }) => {
      const percent = rand.pick([15, 20, 25, 30, 35, 40]);
      const total = rand.int(3, 15) * 20;
      const part = total * percent / 100;
      return {
        q: `학생 ${total}명이 좋아하는 과목을 조사한 원그래프에서 수학은 ${percent}%입니다. 수학을 좋아하는 학생은 몇 명인가요?`,
        ans: String(part),
        hint: '(전체 수) × (백분율) ÷ 100을 계산해 보세요.',
        exp: `[풀이 과정]\n1. 식: ${total} × ${percent}/100\n2. 계산: ${total} × ${percent} ÷ 100 = ${part}\n따라서 ${part}명입니다.`,
        answerType: 'text'
      };
    }
  }
];

export default grade6BasicTemplates;
