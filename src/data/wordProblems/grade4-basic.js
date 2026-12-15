/**
 * 4학년 기본 문장제 템플릿
 */

export const grade4BasicTemplates = [
  {
    id: 'g4-angle-sum-puzzle',
    grade: 4,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['angle', 'triangle'],
    skill: '삼각형의 각의 합',
    generate: ({ rand }) => {
      const a1 = rand.int(30, 59);
      const a2 = rand.int(60, 89);
      const sum = a1 + a2;
      return {
        q: `삼각형의 두 각이 각각 ${a1}도, ${a2}도일 때, 나머지 한 각은 몇 도인가요?`,
        ans: String(180 - sum),
        hint: '삼각형의 세 각의 합은 180도입니다.',
        exp: `[풀이 과정]\n1. 두 각의 합: ${a1}° + ${a2}° = ${sum}°\n2. 나머지 각: 180° - ${sum}° = ${180 - sum}°\n따라서 나머지 각은 ${180 - sum}도입니다.`,
        equation: `180-${sum}`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g4-large-money',
    grade: 4,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['large'],
    skill: '큰 수',
    generate: ({ rand }) => {
      const a = rand.int(2, 9);
      const b = rand.int(1, 9);
      const c = rand.int(1, 9);
      const total = a * 10000 + b * 1000 + c * 100;
      return {
        q: `저금통에 10000원짜리 지폐 ${a}장, 1000원짜리 지폐 ${b}장, 100원짜리 동전 ${c}개가 있습니다. 저금통에 있는 돈은 모두 얼마인가요?`,
        ans: String(total),
        hint: '지폐와 동전이 각각 얼마인지 구해 더해 보세요.',
        exp: `[풀이 과정]\n1. 10000원짜리: ${a * 10000}원\n2. 1000원짜리: ${b * 1000}원\n3. 100원짜리: ${c * 100}원\n따라서 모두 ${total}원입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g4-multiply-boxes',
    grade: 4,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['multiply'],
    skill: '세 자리 수 곱하기 두 자리 수',
    generate: ({ rand }) => {
      const each = rand.int(110, 380);
      const boxes = rand.int(12, 35);
      return {
        q: `한 상자에 클립이 ${each}개씩 들어 있습니다. ${boxes}상자에 들어 있는 클립은 모두 몇 개인가요?`,
        ans: String(each * boxes),
        hint: '(한 상자에 든 개수) × (상자 수)를 계산해 보세요.',
        exp: `[풀이 과정]\n1. 식: ${each} × ${boxes}\n2. 계산: ${each} × ${boxes} = ${each * boxes}\n따라서 모두 ${each * boxes}개입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g4-division-share',
    grade: 4,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['division'],
    skill: '세 자리 수 나누기 두 자리 수',
    generate: ({ rand }) => {
      const people = rand.int(12, 32);
      const each = rand.int(9, 20);
      const total = people * each;
      return {
        q: `색종이 ${total}장을 ${people}명에게 똑같이 나누어 주려고 합니다. 한 명에게 몇 장씩 줄 수 있나요?`,
        ans: String(each),
        hint: '전체 장수를 사람 수로 나누어 보세요.',
        exp: `[풀이 과정]\n1. 식: ${total} ÷ ${people}\n2. 계산: ${total} ÷ ${people} = ${each}\n따라서 한 명에게 ${each}장씩 줄 수 있습니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g4-fraction-add',
    grade: 4,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['fraction'],
    skill: '분모가 같은 분수의 덧셈',
    generate: ({ rand }) => {
      const d = rand.int(5, 12);
      const a = rand.int(1, d - 2);
      const b = rand.int(1, d - a - 1);
      return {
        q: `물을 오전에 ${a}/${d}L, 오후에 ${b}/${d}L 마셨습니다. 하루 동안 마신 물은 모두 몇 L인가요? (분수로 답하세요)`,
        ans: `${a + b}/${d}`,
        hint: '분모가 같으면 분자끼리 더합니다.',
        exp: `[풀이 과정]\n1. 식: ${a}/${d} + ${b}/${d}\n2. 분모는 그대로 두고 분자끼리 더하면 ${a} + ${b} = ${a + b}\n따라서 ${a + b}/${d}L입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g4-fraction-subtract',
    grade: 4,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['fraction'],
    skill: '분모가 같은 분수의 뺄셈',
    generate: ({ rand }) => {
      const d = rand.int(5, 12);
      const a = rand.int(3, d - 1);
      const b = rand.int(1, a - 1);
      return {
        q: `길이가 ${a}/${d}m인 리본에서 ${b}/${d}m를 잘라 썼습니다. 남은 리본은 몇 m인가요? (분수로 답하세요)`,
        ans: `${a - b}/${d}`,
        hint: '분모가 같으면 분자끼리 뺍니다.',
        exp: `[풀이 과정]\n1. 식: ${a}/${d} - ${b}/${d}\n2. 분모는 그대로 두고 분자끼리 빼면 ${a} - ${b} = ${a - b}\n따라서 ${a - b}/${d}m입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g4-decimal-add',
    grade: 4,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['decimal'],
    skill: '소수의 덧셈',
    generate: ({ rand }) => {
      const a = rand.int(112, 489);
      const b = rand.int(105, 389);
      const f = (n) => String(n / 100);
      return {
        q: `무게가 ${f(a)}kg인 수박과 ${f(b)}kg인 멜론이 있습니다. 두 과일의 무게는 모두 몇 kg인가요?`,
        ans: f(a + b),
        hint: '소수점의 자리를 맞추어 더해 보세요.',
        exp: `[풀이 과정]\n1. 식: ${f(a)} + ${f(b)}\n2. 계산: 0.01이 ${a} + ${b} = ${a + b}개이므로 ${f(a + b)}\n따라서 모두 ${f(a + b)}kg입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g4-decimal-subtract',
    grade: 4,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['decimal'],
    skill: '소수의 뺄셈',
    generate: ({ rand }) => {
      const b = rand.int(112, 389);
      const a = b + rand.int(25, 310);
      const f = (n) => String(n / 100);
      return {
        q: `집에서 학교까지는 ${f(a)}km, 집에서 공원까지는 ${f(b)}km입니다. 학교는 공원보다 집에서 몇 km 더 먼가요?`,
        ans: f(a - b),
        hint: '소수점의 자리를 맞추어 빼 보세요.',
        exp: `[풀이 과정]\n1. 식: ${f(a)} - ${f(b)}\n2. 계산: 0.01이 ${a} - ${b} = ${a - b}개이므로 ${f(a - b)}\n따라서 ${f(a - b)}km 더 멉니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g4-isosceles-perimeter',
    grade: 4,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['isosceles'],
    skill: '이등변삼각형의 둘레',
    generate: ({ rand }) => {
      const side = rand.int(7, 15);
      const base = rand.int(4, side + 3);
      return {
        q: `길이가 같은 두 변이 각각 ${side}cm이고 나머지 한 변이 ${base}cm인 이등변삼각형이 있습니다. 세 변의 길이의 합은 몇 cm인가요?`,
        ans: String(side * 2 + base),
        hint: '이등변삼각형은 두 변의 길이가 같습니다.',
        exp: `[풀이 과정]\n1. 길이가 같은 두 변: ${side} + ${side} = ${side * 2}cm\n2. 식: ${side * 2} + ${base} = ${side * 2 + base}\n따라서 세 변의 길이의 합은 ${side * 2 + base}cm입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g4-quadrilateral-angle',
    grade: 4,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['quadrilateral'],
    skill: '사각형의 네 각의 합',
    generate: ({ rand }) => {
      const a = rand.int(60, 100);
      const b = rand.int(70, 110);
      const c = rand.int(60, 100);
      const sum = a + b + c;
      return {
        q: `사각형의 세 각이 각각 ${a}도, ${b}도, ${c}도입니다. 나머지 한 각은 몇 도인가요?`,
        ans: String(360 - sum),
        hint: '사각형의 네 각의 크기의 합은 360도입니다.',
        exp: `[풀이 과정]\n1. 세 각의 합: ${a}° + ${b}° + ${c}° = ${sum}°\n2. 나머지 각: 360° - ${sum}° = ${360 - sum}°\n따라서 ${360 - sum}도입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g4-bar-graph',
    grade: 4,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['bar'],
    skill: '막대그래프의 눈금',
    generate: ({ rand }) => {
      const unit = rand.pick([2, 5, 10]);
      const cells = rand.int(4, 9);
      return {
        q: `좋아하는 운동을 조사한 막대그래프에서 세로 눈금 한 칸은 ${unit}명을 나타냅니다. 축구의 막대가 ${cells}칸일 때 축구를 좋아하는 학생은 몇 명인가요?`,
        ans: String(unit * cells),
        hint: '눈금 한 칸의 크기와 칸 수를 곱해 보세요.',
        exp: `[풀이 과정]\n1. 눈금 한 칸: ${unit}명\n2. 식: ${unit} × ${cells} = ${unit * cells}\n따라서 ${unit * cells}명입니다.`,
        answerType: 'text'
      };
    }
  }
];

export default grade4BasicTemplates;
