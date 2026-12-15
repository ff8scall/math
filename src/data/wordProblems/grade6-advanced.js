/**
 * 6학년 심화 문장제 템플릿
 */

export const grade6AdvancedTemplates = [
  {
    id: 'g6-advanced-ratio-percent',
    grade: 6,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['ratio', 'percent'],
    skill: '비율과 퍼센트',
    generate: ({ rand }) => {
      const price = rand.pick([20000, 25000, 30000, 35000]);
      const rate = rand.pick([10, 15, 20, 25]);
      return {
        q: `정가가 ${price}원인 옷을 ${rate}% 할인하여 팔고 있습니다. 이 옷의 할인된 가격은 얼마인가요?`,
        ans: String(price * (100 - rate) / 100),
        hint: '할인된 가격은 정가에서 할인액을 뺀 가격입니다.',
        exp: `[풀이 과정]\n1. 정가: ${price}원\n2. 할인율: ${rate}%\n3. 할인액: ${price} × ${rate}/100 = ${price * rate / 100}원\n4. 할인된 가격: ${price} - ${price * rate / 100} = ${price * (100 - rate) / 100}원\n따라서 ${price * (100 - rate) / 100}원입니다.`,
        equation: `${price}-${price*rate/100}`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g6-ratio-distribution-logic',
    grade: 6,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['ratio', 'distribution'],
    skill: '비율 분배',
    generate: ({ rand }) => {
      // Ratios in lowest terms, with a total that divides evenly
      const [r1, r2] = rand.pick([[2, 1], [3, 1], [3, 2], [4, 1], [4, 3], [5, 3]]);
      const total = (r1 + r2) * rand.int(5, 30) * 10;
      return {
        q: `사탕 ${total}개를 형과 동생이 ${r1}:${r2}로 나누어 가졌습니다. 형이 가진 사탕은 몇 개인가요?`,
        ans: String(total * r1 / (r1 + r2)),
        hint: '전체를 비율의 합으로 나눈 뒤, 형의 비율을 곱하세요.',
        exp: `[풀이 과정]\n1. 전체: ${total}개\n2. 비율: ${r1}:${r2}\n3. 비율의 합: ${r1} + ${r2} = ${r1 + r2}\n4. 형의 몫: ${total} × ${r1}/${r1 + r2} = ${total * r1 / (r1 + r2)}개\n따라서 ${total * r1 / (r1 + r2)}개입니다.`,
        equation: `${total}×${r1}/${r1+r2}`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g6-surface-area-logic',
    grade: 6,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['surface-area', 'rectangular-prism'],
    skill: '직육면체 겉넓이',
    generate: ({ rand }) => {
      const a = rand.int(3, 7);
      const b = rand.int(3, 6);
      const c = rand.int(2, 5);
      return {
        q: `가로 ${a}cm, 세로 ${b}cm, 높이 ${c}cm인 직육면체의 겉넓이는 몇 cm²인가요?`,
        ans: String(2 * (a * b + b * c + c * a)),
        hint: '겉넓이 = 2 × (가로×세로 + 세로×높이 + 높이×가로) 공식을 사용하세요.',
        exp: `[풀이 과정]\n1. 가로: ${a}cm, 세로: ${b}cm, 높이: ${c}cm\n2. 식: 2 × (${a}×${b} + ${b}×${c} + ${c}×${a})\n3. = 2 × (${a * b} + ${b * c} + ${c * a})\n4. = ${2 * (a * b + b * c + c * a)}cm²\n따라서 ${2 * (a * b + b * c + c * a)}cm²입니다.`,
        equation: `2×(${a*b}+${b*c}+${c*a})`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g6-salt-water',
    grade: 6,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['salt'],
    skill: '소금물의 진하기',
    generate: ({ rand }) => {
      const percent = rand.pick([5, 10, 15, 20, 25]);
      const total = rand.int(2, 10) * 100;
      const salt = total * percent / 100;
      const water = total - salt;
      return {
        q: `물 ${water}g에 소금 ${salt}g을 모두 녹여 소금물을 만들었습니다. 소금물 양에 대한 소금 양의 비율은 몇 %인가요?`,
        ans: String(percent),
        hint: '소금물의 양은 물과 소금의 양을 더한 값입니다.',
        exp: `[풀이 과정]\n1. 소금물의 양: ${water} + ${salt} = ${total}g\n2. 식: ${salt} ÷ ${total} × 100 = ${percent}\n따라서 ${percent}%입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g6-gear-ratio',
    grade: 6,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['gear'],
    skill: '비례식의 활용',
    generate: ({ rand }) => {
      const [a, b] = rand.pick([[2, 3], [3, 4], [3, 5], [4, 5], [5, 6]]);
      const k = rand.int(4, 9);
      const turns = rand.int(3, 12);
      return {
        q: `서로 맞물려 돌아가는 두 톱니바퀴가 있습니다. 톱니는 ㉮가 ${a * k}개, ㉯가 ${b * k}개입니다. ㉮가 ${b * turns}바퀴 도는 동안 ㉯는 몇 바퀴 도나요?`,
        ans: String(a * turns),
        hint: '두 톱니바퀴에서 맞물려 지나간 톱니의 수는 같습니다.',
        exp: `[풀이 과정]\n1. 맞물린 톱니 수: ${a * k} × ${b * turns} = ${a * k * b * turns}개\n2. 식: ${a * k * b * turns} ÷ ${b * k} = ${a * turns}\n따라서 ㉯는 ${a * turns}바퀴 돕니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g6-radius-from-circumference',
    grade: 6,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['radius'],
    skill: '원주로 원의 넓이 구하기',
    generate: ({ rand }) => {
      const r = rand.int(3, 15);
      const length = String(Number((r * 2 * 3.14).toFixed(2)));
      const area = String(Number((r * r * 3.14).toFixed(2)));
      return {
        q: `원주가 ${length}cm인 원의 넓이는 몇 cm²인가요? (원주율: 3.14)`,
        ans: area,
        hint: '원주에서 지름과 반지름을 먼저 구해 보세요.',
        exp: `[풀이 과정]\n1. 지름: ${length} ÷ 3.14 = ${r * 2}cm, 반지름: ${r}cm\n2. 식: ${r} × ${r} × 3.14 = ${area}\n따라서 ${area}cm²입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g6-cube-scale',
    grade: 6,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['cube'],
    skill: '부피의 변화',
    generate: ({ rand }) => {
      const a = rand.int(2, 6);
      const k = rand.pick([2, 3]);
      return {
        q: `한 모서리가 ${a}cm인 정육면체의 모든 모서리를 ${k}배로 늘였습니다. 늘인 정육면체의 부피는 처음 부피의 몇 배인가요?`,
        ans: String(k ** 3),
        hint: '처음 부피와 늘인 부피를 각각 구해 비교해 보세요.',
        exp: `[풀이 과정]\n1. 처음 부피: ${a} × ${a} × ${a} = ${a ** 3}cm³\n2. 늘인 부피: ${a * k} × ${a * k} × ${a * k} = ${(a * k) ** 3}cm³\n3. 식: ${(a * k) ** 3} ÷ ${a ** 3} = ${k ** 3}\n따라서 ${k ** 3}배입니다.`,
        answerType: 'text'
      };
    }
  }
];

export default grade6AdvancedTemplates;
