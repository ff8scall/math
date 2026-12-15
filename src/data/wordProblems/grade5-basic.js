/**
 * 5학년 기본 문장제 템플릿
 */

export const grade5BasicTemplates = [
  {
    id: 'g5-shape-area-logic',
    grade: 5,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['area', 'trapezoid'],
    skill: '사다리꼴 넓이 구하기',
    generate: ({ rand }) => {
      const h = rand.int(6, 10);
      const b1 = rand.int(8, 12);
      const b2 = rand.int(4, 7);
      return {
        q: `윗변이 ${b2}cm, 아랫변이 ${b1}cm, 높이가 ${h}cm인 사다리꼴의 넓이는 몇 cm²인가요?`,
        ans: String((b1 + b2) * h / 2),
        hint: '(윗변 + 아랫변) × 높이 ÷ 2 공식을 사용하세요.',
        exp: `[풀이 과정]\n1. 윗변: ${b2}cm\n2. 아랫변: ${b1}cm\n3. 높이: ${h}cm\n4. 식: (${b2} + ${b1}) × ${h} ÷ 2 = ${(b1 + b2) * h / 2}cm²\n따라서 ${(b1 + b2) * h / 2}cm²입니다.`,
        equation: `(${b1}+${b2})×${h}÷2`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g5-mixed-calc-puzzle',
    grade: 5,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['calculation', 'reverse'],
    skill: '거꾸로 계산하기',
    generate: ({ rand }) => {
      const v1 = rand.int(10, 29);
      const v2 = rand.int(5, 14);
      const v3 = 2;
      const result = (v1 + v2) * v3;
      return {
        q: `( ${v1} + ( ) ) × ${v3} = ${result} 입니다. ( ) 안에 알맞은 수를 구하세요.`,
        ans: String(v2),
        hint: '거꾸로 계산해보세요.',
        exp: `[풀이 과정]\n1. 결과: ${result}\n2. 식: ( ${v1} + ( ) ) × ${v3} = ${result}\n3. 거꾸로: ${result} ÷ ${v3} - ${v1} = ${v2}\n따라서 ${v2}입니다.`,
        equation: `${result}÷${v3}-${v1}`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g5-factor-ways',
    grade: 5,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['factor'],
    skill: '약수',
    generate: ({ rand }) => {
      const n = rand.pick([12, 16, 18, 20, 24, 28, 30, 36]);
      const factors = Array.from({ length: n }, (_, i) => i + 1).filter((i) => n % i === 0);
      return {
        q: `사탕 ${n}개를 남김없이 봉지에 똑같이 나누어 담으려고 합니다. 나누어 담을 수 있는 봉지의 수는 모두 몇 가지인가요? (봉지 1개에 모두 담는 것도 셉니다)`,
        ans: String(factors.length),
        hint: '전체 개수의 약수를 모두 찾아보세요.',
        exp: `[풀이 과정]\n1. 봉지의 수는 ${n}의 약수입니다.\n2. ${n}의 약수: ${factors.join(', ')}\n따라서 모두 ${factors.length}가지입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g5-gcd-share',
    grade: 5,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['gcd'],
    skill: '최대공약수',
    generate: ({ rand }) => {
      const g = rand.int(4, 9);
      const [p, q] = rand.pick([[2, 3], [3, 4], [3, 5], [4, 5], [2, 5]]);
      return {
        q: `연필 ${g * p}자루와 공책 ${g * q}권을 될 수 있는 대로 많은 학생에게 남김없이 똑같이 나누어 주려고 합니다. 몇 명에게 나누어 줄 수 있나요?`,
        ans: String(g),
        hint: '될 수 있는 대로 많은 사람에게 나누려면 최대공약수를 구합니다.',
        exp: `[풀이 과정]\n1. ${g * p}와 ${g * q}의 최대공약수를 구합니다.\n2. 최대공약수: ${g}\n따라서 ${g}명에게 나누어 줄 수 있습니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g5-fraction-add',
    grade: 5,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['fraction'],
    skill: '분모가 다른 분수의 덧셈',
    generate: ({ rand, math }) => {
      const [d1, d2] = rand.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [4, 6]]);
      const lcm = math.lcm(d1, d2);
      const sum = lcm / d1 + lcm / d2;
      return {
        q: `밀가루를 빵을 만드는 데 1/${d1}kg, 쿠키를 만드는 데 1/${d2}kg 사용했습니다. 사용한 밀가루는 모두 몇 kg인가요? (분수로 답하세요)`,
        ans: `${sum}/${lcm}`,
        hint: '분모를 같게 통분한 다음 더해 보세요.',
        exp: `[풀이 과정]\n1. 식: 1/${d1} + 1/${d2}\n2. 통분: ${lcm / d1}/${lcm} + ${lcm / d2}/${lcm} = ${sum}/${lcm}\n따라서 ${sum}/${lcm}kg입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g5-fraction-of-total',
    grade: 5,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['fraction'],
    skill: '자연수와 분수의 곱셈',
    generate: ({ rand }) => {
      const d = rand.pick([3, 4, 5, 6, 8]);
      const n = rand.int(2, d - 1);
      const total = d * rand.int(4, 12);
      const part = total / d * n;
      return {
        q: `전체 쪽수가 ${total}쪽인 책의 ${n}/${d}만큼을 읽었습니다. 읽은 쪽수는 몇 쪽인가요?`,
        ans: String(part),
        hint: '(전체) × (분수)를 계산해 보세요.',
        exp: `[풀이 과정]\n1. 식: ${total} × ${n}/${d}\n2. 계산: ${total} ÷ ${d} × ${n} = ${part}\n따라서 ${part}쪽입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g5-decimal-multiply',
    grade: 5,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['decimal'],
    skill: '소수의 곱셈',
    generate: ({ rand }) => {
      const a = rand.int(12, 38);
      const n = rand.int(3, 9);
      const f = (v) => String(v / 10);
      return {
        q: `한 병에 주스가 ${f(a)}L씩 들어 있습니다. ${n}병에 들어 있는 주스는 모두 몇 L인가요?`,
        ans: f(a * n),
        hint: '자연수의 곱셈처럼 계산한 다음 소수점을 찍어 보세요.',
        exp: `[풀이 과정]\n1. 식: ${f(a)} × ${n}\n2. 계산: 0.1이 ${a} × ${n} = ${a * n}개이므로 ${f(a * n)}\n따라서 모두 ${f(a * n)}L입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g5-average',
    grade: 5,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['average'],
    skill: '평균',
    generate: ({ rand }) => {
      const mean = rand.int(20, 45);
      const x = rand.int(1, 8);
      const y = rand.int(1, 8);
      const values = [mean - x, mean + x + y, mean - y];
      return {
        q: `줄넘기를 첫째 날 ${values[0]}번, 둘째 날 ${values[1]}번, 셋째 날 ${values[2]}번 했습니다. 하루에 평균 몇 번 한 셈인가요?`,
        ans: String(mean),
        hint: '세 날의 횟수를 모두 더해 3으로 나누어 보세요.',
        exp: `[풀이 과정]\n1. 합: ${values[0]} + ${values[1]} + ${values[2]} = ${mean * 3}\n2. 식: ${mean * 3} ÷ 3 = ${mean}\n따라서 하루 평균 ${mean}번입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g5-triangle-area',
    grade: 5,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['triangle'],
    skill: '삼각형의 넓이',
    generate: ({ rand }) => {
      const base = rand.int(3, 10) * 2;
      const height = rand.int(4, 13);
      const area = base * height / 2;
      return {
        q: `밑변이 ${base}cm, 높이가 ${height}cm인 삼각형 모양의 깃발이 있습니다. 이 깃발의 넓이는 몇 cm²인가요?`,
        ans: String(area),
        hint: '삼각형의 넓이는 (밑변) × (높이) ÷ 2입니다.',
        exp: `[풀이 과정]\n1. 식: ${base} × ${height} ÷ 2\n2. 계산: ${base * height} ÷ 2 = ${area}\n따라서 ${area}cm²입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g5-range-count',
    grade: 5,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['range'],
    skill: '수의 범위',
    generate: ({ rand }) => {
      const low = rand.int(12, 30);
      const high = low + rand.int(6, 14);
      return {
        q: `${low} 이상 ${high} 미만인 자연수는 모두 몇 개인가요?`,
        ans: String(high - low),
        hint: '이상은 그 수를 포함하고 미만은 포함하지 않습니다.',
        exp: `[풀이 과정]\n1. 가장 작은 수는 ${low}, 가장 큰 수는 ${high - 1}입니다.\n2. 식: ${high - 1} - ${low} + 1 = ${high - low}\n따라서 모두 ${high - low}개입니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g5-cuboid-edges',
    grade: 5,
    unit: 'basic',
    difficulty: 'basic',
    tags: ['cuboid'],
    skill: '직육면체의 모서리',
    generate: ({ rand }) => {
      const a = rand.int(3, 9);
      const b = rand.int(3, 9);
      const c = rand.int(3, 9);
      const sum = (a + b + c) * 4;
      return {
        q: `가로 ${a}cm, 세로 ${b}cm, 높이 ${c}cm인 직육면체의 모든 모서리 길이의 합은 몇 cm인가요?`,
        ans: String(sum),
        hint: '길이가 같은 모서리가 4개씩 있습니다.',
        exp: `[풀이 과정]\n1. 길이가 같은 모서리가 4개씩 3쌍 있습니다.\n2. 식: (${a} + ${b} + ${c}) × 4 = ${sum}\n따라서 ${sum}cm입니다.`,
        answerType: 'text'
      };
    }
  }
];

export default grade5BasicTemplates;
