/**
 * 4학년 심화 문장제 템플릿
 */

export const grade4AdvancedTemplates = [
  {
    id: 'g4-advanced-large-num-condition',
    grade: 4,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['large-number', 'card'],
    skill: '큰 수 조건 문제',
    generate: ({ rand }) => {
      const count = 5;
      let cards = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5).slice(0, count);
      cards.sort((a, b) => b - a);
      const maxVal = parseInt(cards.join(''));
      cards.sort((a, b) => a - b);
      if (cards[0] === 0) {
        [cards[0], cards[1]] = [cards[1], cards[0]];
      }
      const minVal = parseInt(cards.join(''));
      return {
        q: `숫자 카드 (${cards.sort().join(', ')})를 한 번씩만 사용하여 만들 수 있는 가장 큰 ${count}자리 수와 가장 작은 ${count}자리 수의 합은 얼마인가요?`,
        ans: String(maxVal + minVal),
        hint: '가장 큰 수는 큰 순서로, 가장 작은 수는 작은 순서로 배열해보세요.',
        exp: `[풀이 과정]\n1. 가장 큰 수: ${maxVal}\n2. 가장 작은 수: ${minVal}\n3. 식: ${maxVal} + ${minVal} = ${maxVal + minVal}\n따라서 합은 ${maxVal + minVal}입니다.`,
        equation: `${maxVal}+${minVal}`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g4-advanced-fraction-add-sub-card',
    grade: 4,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['fraction', 'comparison'],
    skill: '분수 비교 문제',
    generate: ({ rand }) => {
      const denom = rand.int(7, 10);
      const n1 = rand.int(1, 3);
      const n2 = rand.int(n1 + 2, denom - 1);
      return {
        q: `분모가 ${denom}인 진분수 중에서 ${n1}/${denom}보다 크고 ${n2}/${denom}보다 작은 분수는 모두 몇 개인가요?`,
        ans: String(n2 - n1 - 1),
        hint: '분모가 같은 분수는 분자가 클수록 큽니다.',
        exp: `[풀이 과정]\n1. ${n1}/${denom}보다 크고 ${n2}/${denom}보다 작은 분수: ${Array.from({ length: n2 - n1 - 1 }, (_, i) => `${n1 + 1 + i}/${denom}`).join(', ')}\n2. 개수: ${n2 - n1 - 1}개\n따라서 ${n2 - n1 - 1}개입니다.`,
        equation: `${n2 - n1 - 1}`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g4-advanced-decimal-add-sub-puzzle',
    grade: 4,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['decimal', 'addition'],
    skill: '소수 더하기 문제',
    generate: ({ rand }) => {
      // Work in hundredths so floating point noise never reaches the sheet
      const added = rand.int(101, 299);
      const wrong = rand.int(11, 99);
      const d1 = added / 100;
      const d2 = wrong / 100;
      const any = (wrong + added) / 100;
      const result = String((wrong + added * 2) / 100);
      return {
        q: `어떤 수에 ${d1}을 더해야 할 것을 잘못하여 뺐더니 ${d2}가 되었습니다. 바르게 계산하면 얼마인가요?`,
        ans: result,
        hint: '먼저 어떤 수를 구한 다음, 다시 더해보세요.',
        exp: `[풀이 과정]\n1. 어떤 수 구하기: ${d2} + ${d1} = ${any}\n2. 바른 계산: ${any} + ${d1} = ${result}\n따라서 ${result}입니다.`,
        equation: `${any}+${d1}`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g4-advanced-clock-hand-angle',
    grade: 4,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['clock', 'angle'],
    skill: '시계 각도 계산',
    generate: ({ rand }) => {
      const h = rand.pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]);
      const steps = Math.min(h, 12 - h);
      return {
        q: `${h}시 정각에 시침과 분침이 이루는 각도 중 작은 쪽은 몇 도인가요?`,
        ans: String(steps * 30),
        hint: '시계의 숫자 한 칸(5분)마다 30도입니다.',
        exp: `[풀이 과정]\n1. 시계의 숫자 한 칸 = 30°\n2. ${h}시에 두 바늘 사이는 가까운 쪽으로 ${steps}칸\n3. 식: 30° × ${steps} = ${steps * 30}°\n따라서 ${steps * 30}도입니다.`,
        equation: `30×${steps}`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g4-advanced-polygon-angle-logic',
    grade: 4,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['polygon', 'angle'],
    skill: '다각형 내각의 합',
    generate: ({ rand }) => {
      const n = rand.pick([4, 5, 6]);
      return {
        q: `삼각형 ${n - 2}개로 나눌 수 있는 다각형의 모든 내각의 합은 몇 도인가요? (이 다각형은 ${n}각형입니다)`,
        ans: String((n - 2) * 180),
        hint: '삼각형 하나의 내각의 합은 180도입니다.',
        exp: `[풀이 과정]\n1. 삼각형 하나의 내각의 합: 180°\n2. 삼각형 개수: ${n - 2}개\n3. 식: 180° × ${n - 2} = ${(n - 2) * 180}°\n따라서 ${(n - 2) * 180}도입니다.`,
        equation: `180×${n-2}`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g4-bus-roundup',
    grade: 4,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['bus'],
    skill: '나머지가 있는 나눗셈의 활용',
    generate: ({ rand }) => {
      const seats = rand.pick([25, 28, 35, 45]);
      const full = rand.int(5, 12);
      const rest = rand.int(1, seats - 1);
      const total = seats * full + rest;
      return {
        q: `학생 ${total}명이 버스를 타고 체험 학습을 가려고 합니다. 버스 한 대에 ${seats}명까지 탈 수 있다면 버스는 적어도 몇 대 필요한가요?`,
        ans: String(full + 1),
        hint: '남은 학생도 버스를 타야 합니다.',
        exp: `[풀이 과정]\n1. 식: ${total} ÷ ${seats} = ${full} ... ${rest}\n2. ${full}대에 타고 남은 ${rest}명도 타야 하므로 1대가 더 필요합니다.\n따라서 적어도 ${full + 1}대 필요합니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g4-isosceles-angle',
    grade: 4,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['isosceles'],
    skill: '이등변삼각형의 각',
    generate: ({ rand }) => {
      const apex = rand.int(10, 70) * 2;
      const base = (180 - apex) / 2;
      return {
        q: `이등변삼각형에서 길이가 같은 두 변이 만나 이루는 각이 ${apex}도입니다. 나머지 두 각 중 한 각은 몇 도인가요?`,
        ans: String(base),
        hint: '이등변삼각형은 나머지 두 각의 크기가 같습니다.',
        exp: `[풀이 과정]\n1. 나머지 두 각의 합: 180° - ${apex}° = ${180 - apex}°\n2. 두 각의 크기가 같으므로 ${180 - apex}° ÷ 2 = ${base}°\n따라서 ${base}도입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g4-wrong-multiply',
    grade: 4,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['wrong'],
    skill: '잘못 계산한 식 바로잡기',
    generate: ({ rand }) => {
      const n = rand.int(12, 45);
      const x = rand.int(11, 30);
      const wrong = x + n;
      return {
        q: `어떤 수에 ${n}을 곱해야 할 것을 잘못하여 더했더니 ${wrong}이 되었습니다. 바르게 계산한 값은 얼마인가요?`,
        ans: String(x * n),
        hint: '잘못 계산한 식에서 어떤 수를 먼저 구하세요.',
        exp: `[풀이 과정]\n1. 어떤 수: ${wrong} - ${n} = ${x}\n2. 바른 계산: ${x} × ${n} = ${x * n}\n따라서 ${x * n}입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g4-pattern-sequence',
    grade: 4,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['pattern'],
    skill: '수의 배열에서 규칙 찾기',
    generate: ({ rand }) => {
      const start = rand.int(3, 20);
      const step = rand.int(4, 12);
      const nth = rand.int(7, 10);
      const value = start + step * (nth - 1);
      return {
        q: `${start}, ${start + step}, ${start + step * 2}, ${start + step * 3}, ... 과 같이 일정한 규칙으로 수를 늘어놓았습니다. ${nth}번째 수는 얼마인가요?`,
        ans: String(value),
        hint: '이웃한 두 수의 차를 구해 보세요.',
        exp: `[풀이 과정]\n1. 규칙: ${step}씩 커집니다.\n2. ${nth}번째 수는 처음 수에 ${step}을 ${nth - 1}번 더한 수입니다.\n3. 식: ${start} + ${step} × ${nth - 1} = ${value}\n따라서 ${value}입니다.`,
        answerType: 'text'
      };
    }
  }
];

export default grade4AdvancedTemplates;
