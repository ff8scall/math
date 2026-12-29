/**
 * 5학년 심화 문장제 템플릿
 */

export const grade5AdvancedTemplates = [
  {
    id: 'g5-advanced-lcm-gcd',
    grade: 5,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['lcm', 'gcd', 'time'],
    skill: '최소공배수와 최대공약수',
    generate: ({ rand }) => {
      const n1 = rand.pick([6, 8, 12, 15]);
      const n2 = rand.pick([10, 20]);
      const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
      const lcm = (n1 * n2) / gcd(n1, n2);
      const hours = 8 + Math.floor(lcm / 60);
      const mins = lcm % 60;
      const time = mins ? `${hours}시 ${mins}분` : `${hours}시`;
      return {
        q: `어떤 버스 정류장에서 1번 버스는 ${n1}분마다, 2번 버스는 ${n2}분마다 출발합니다. 두 버스가 오전 8시에 동시에 출발했다면, 다음번에 두 버스가 다시 동시에 출발하는 시각은 언제인가요? (정답 예 : 9시 10분)`,
        ans: time,
        hint: `${n1}과 ${n2}의 최소공배수를 구해보세요.`,
        exp: `[풀이 과정]\n1. ${n1}과 ${n2}의 최소공배수: ${lcm}분\n2. 8시 + ${lcm}분 = ${time}\n따라서 ${time}입니다.`,
        equation: `${lcm}`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g5-advanced-fraction-add-sub-diff',
    grade: 5,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['fraction', 'addition', 'subtraction'],
    skill: '분수 덧셈 뺄셈',
    generate: ({ rand }) => {
      const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
      const [b, c, d] = rand.shuffle([2, 3, 4, 5, 6]);
      const bottom = [b, c, d].reduce((a, n) => (a * n) / gcd(a, n));
      const first = bottom / b + bottom / c;
      const total = first + bottom / d;
      const show = (n) => `${n / gcd(n, bottom)}${gcd(n, bottom) === bottom ? '' : `/${bottom / gcd(n, bottom)}`}`;
      return {
        q: `어떤 수에서 1/${b}을 뺐더니 1/${c}이 되었습니다. 어떤 수에 1/${d}을 더하면 얼마인가요?(분수로 답하세요)`,
        ans: show(total),
        hint: `먼저 어떤 수를 구한 다음 1/${d}을 더해보세요.`,
        exp: `[풀이 과정]\n1. 어떤 수 구하기: 1/${c} + 1/${b} = ${show(first)}\n2. 1/${d} 더하기: ${show(first)} + 1/${d} = ${show(total)}\n따라서 ${show(total)}입니다.`,
        equation: show(total),
        answerType: 'text'
      };
    }
  },
  {
    id: 'g5-advanced-average-inference',
    grade: 5,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['average', 'inference'],
    skill: '평균 역계산',
    generate: ({ rand }) => {
      const s1 = rand.int(75, 85);
      const s2 = rand.int(85, 95);
      const s3 = rand.int(80, 90);
      // Keep the missing score between 70 and 100
      const known = s1 + s2 + s3;
      const target = rand.int(Math.ceil((known + 70) / 4), Math.floor((known + 100) / 4));
      return {
        q: `국어 ${s1}점, 수학 ${s2}점, 영어 ${s3}점을 받았습니다. 네 과목의 평균 점수가 ${target}점이 되려면 사회 점수를 몇 점 받아야 하나요?`,
        ans: String(target * 4 - (s1 + s2 + s3)),
        hint: '네 과목의 총점에서 현재 세 과목의 총점을 빼보세요.',
        exp: `[풀이 과정]\n1. 네 과목 총점: ${target} × 4 = ${target * 4}점\n2. 세 과목 총점: ${s1} + ${s2} + ${s3} = ${s1 + s2 + s3}점\n3. 식: ${target * 4} - ${s1 + s2 + s3} = ${target * 4 - (s1 + s2 + s3)}\n따라서 ${target * 4 - (s1 + s2 + s3)}점입니다.`,
        equation: `${target*4}-(${s1+s2+s3})`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g5-tile-gcd',
    grade: 5,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['tile'],
    skill: '최대공약수의 활용',
    generate: ({ rand }) => {
      const g = rand.int(4, 9);
      const [p, q] = rand.pick([[2, 3], [3, 4], [3, 5], [4, 5], [5, 7]]);
      return {
        q: `가로 ${g * q}cm, 세로 ${g * p}cm인 직사각형 종이를 남는 부분 없이 크기가 같은 가장 큰 정사각형으로 자르려고 합니다. 정사각형은 모두 몇 장 나오나요?`,
        ans: String(p * q),
        hint: '가장 큰 정사각형의 한 변은 가로와 세로의 최대공약수입니다.',
        exp: `[풀이 과정]\n1. ${g * q}와 ${g * p}의 최대공약수: ${g}\n2. 가로로 ${g * q} ÷ ${g} = ${q}장, 세로로 ${g * p} ÷ ${g} = ${p}장\n3. 식: ${q} × ${p} = ${p * q}\n따라서 모두 ${p * q}장 나옵니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g5-pack-roundup',
    grade: 5,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['pack'],
    skill: '올림의 활용',
    generate: ({ rand }) => {
      const packs = rand.int(6, 18);
      const need = packs * 10 + rand.int(1, 9);
      const price = rand.int(3, 9) * 500;
      return {
        q: `색연필 ${need}자루가 필요합니다. 색연필은 10자루씩 묶음으로만 팔고 한 묶음에 ${price}원입니다. 색연필을 사는 데 적어도 얼마가 필요한가요?`,
        ans: String((packs + 1) * price),
        hint: '모자라지 않게 사려면 올림해야 합니다.',
        exp: `[풀이 과정]\n1. ${need}자루를 올림하여 십의 자리까지 나타내면 ${(packs + 1) * 10}자루이므로 ${packs + 1}묶음을 사야 합니다.\n2. 식: ${packs + 1} × ${price} = ${(packs + 1) * price}\n따라서 적어도 ${(packs + 1) * price}원이 필요합니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g5-fraction-rest',
    grade: 5,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['fraction'],
    skill: '남은 부분의 분수',
    generate: ({ rand }) => {
      const a = rand.int(3, 5);
      const b = rand.pick([2, 3, 4]);
      const total = a * b * rand.int(2, 6);
      const afterFirst = total - total / a;
      const rest = afterFirst - afterFirst / b;
      return {
        q: `구슬 ${total}개 중에서 1/${a}만큼을 동생에게 주고, 남은 구슬의 1/${b}만큼을 친구에게 주었습니다. 남은 구슬은 몇 개인가요?`,
        ans: String(rest),
        hint: '동생에게 주고 남은 개수를 먼저 구하세요.',
        exp: `[풀이 과정]\n1. 동생에게 준 구슬: ${total} ÷ ${a} = ${total / a}개, 남은 구슬: ${afterFirst}개\n2. 친구에게 준 구슬: ${afterFirst} ÷ ${b} = ${afterFirst / b}개\n3. 식: ${afterFirst} - ${afterFirst / b} = ${rest}\n따라서 ${rest}개 남았습니다.`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g5-trapezoid-height',
    grade: 5,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['trapezoid'],
    skill: '사다리꼴의 높이 구하기',
    generate: ({ rand }) => {
      const height = rand.int(4, 12);
      const top = rand.int(3, 9);
      const bottom = top + rand.int(1, 4) * 2;
      const area = (top + bottom) * height / 2;
      return {
        q: `윗변이 ${top}cm, 아랫변이 ${bottom}cm인 사다리꼴의 넓이가 ${area}cm²입니다. 이 사다리꼴의 높이는 몇 cm인가요?`,
        ans: String(height),
        hint: '넓이에 2를 곱한 다음 두 변의 합으로 나누어 보세요.',
        exp: `[풀이 과정]\n1. (윗변 + 아랫변) × 높이 = ${area} × 2 = ${area * 2}\n2. 식: ${area * 2} ÷ ${top + bottom} = ${height}\n따라서 높이는 ${height}cm입니다.`,
        answerType: 'text'
      };
    }
  }
];

export default grade5AdvancedTemplates;
