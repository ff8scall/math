/**
 * 3학년 분수/도형 문장제 템플릿 (4개)
 */

export const grade3FractionShapeTemplates = [
  {
    id: 'g3-fraction-part',
    grade: 3,
    unit: 'fraction-shape',
    difficulty: 'basic',
    tags: ['fraction', 'part'],
    skill: '전체의 일부 구하기',
    generate: ({ rand, FRACTION_CONTEXTS }) => {
      const ctx = rand.pick(FRACTION_CONTEXTS);
      const denom = rand.pick([2, 3, 4, 5, 6, 8, 12].filter((d) => ctx.total % d === 0));
      const count = ctx.total / denom;
      return {
        q: `${ctx.item} ${ctx.total}개가 있습니다.\n그중에서 1/${denom}을 나누어 주었습니다.\n나누어 준 ${ctx.item}는 몇 개인가요?`,
        ans: String(count),
        hint: '전체를 분모만큼 똑같이 나눈 것 중 하나를 생각해보세요.',
        exp: `[풀이 과정]\n1. 전체 ${ctx.item}: ${ctx.total}개\n2. 1/${denom}은 전체를 ${denom}으로 나눈 것 중 1만큼\n3. 식: ${ctx.total} ÷ ${denom} = ${count}\n따라서 나누어 준 ${ctx.item}는 ${count}개입니다.`,
        equation: `${ctx.total}/${denom}`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g3-fraction-compare',
    grade: 3,
    unit: 'fraction-shape',
    difficulty: 'basic',
    tags: ['fraction', 'compare'],
    skill: '같은 분모 분수 비교',
    generate: ({ rand, FRACTION_CONTEXTS }) => {
      const ctx = rand.pick(FRACTION_CONTEXTS);
      const denom = rand.pick([3, 4, 5, 6, 8, 12].filter((d) => ctx.total % d === 0));
      const n1 = rand.int(1, Math.floor(denom / 2));
      const n2 = rand.int(n1 + 1, denom - 1);
      return {
        q: `${ctx.item} ${ctx.total}개 중에서 ${n1}/${denom}과 ${n2}/${denom} 중 어느 쪽이 더 많은 개수인가요?`,
        ans: `${n2}/${denom}`,
        hint: '분모가 같으면 분자가 더 큰 쪽이 더 큽니다.',
        exp: `[풀이 과정]\n1. ${n1}/${denom} = ${ctx.total} ÷ ${denom} × ${n1} = ${ctx.total / denom * n1}개\n2. ${n2}/${denom} = ${ctx.total} ÷ ${denom} × ${n2} = ${ctx.total / denom * n2}개\n3. ${ctx.total / denom * n2} > ${ctx.total / denom * n1}이므로 ${n2}/${denom}이 더 많습니다.`,
        equation: `${n2}/${denom}`,
        answerType: 'fraction'
      };
    }
  },
  {
    id: 'g3-square-side-sum',
    grade: 3,
    unit: 'fraction-shape',
    difficulty: 'basic',
    tags: ['square', 'side-sum', 'multiplication'],
    skill: '정사각형 네 변의 길이의 합 구하기',
    generate: ({ rand }) => {
      const side = rand.int(5, 15);
      const sum = side * 4;
      return {
        q: `한 변의 길이가 ${side}cm인 정사각형의 네 변의 길이의 합은 몇 cm인가요?`,
        ans: String(sum),
        hint: '정사각형은 네 변의 길이가 모두 같아요.',
        exp: `[풀이 과정]\n1. 한 변의 길이: ${side}cm\n2. 길이가 같은 변: 4개\n3. 식: ${side} × 4 = ${sum}\n따라서 네 변의 길이의 합은 ${sum}cm입니다.`,
        equation: `${side}*4`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g3-rectangle-side-sum',
    grade: 3,
    unit: 'fraction-shape',
    difficulty: 'advanced',
    tags: ['rectangle', 'side-sum', 'addition'],
    skill: '직사각형 네 변의 길이의 합 구하기',
    generate: ({ rand }) => {
      const [width, height] = rand.uniqueInts(3, 15, 2);
      const sum = (width + height) * 2;
      return {
        q: `가로가 ${width}cm, 세로가 ${height}cm인 직사각형의 네 변의 길이의 합은 몇 cm인가요?`,
        ans: String(sum),
        hint: '직사각형은 마주 보는 두 변의 길이가 같아요.',
        exp: `[풀이 과정]\n1. 가로 ${width}cm인 변이 2개, 세로 ${height}cm인 변이 2개\n2. 식: ${width} + ${height} + ${width} + ${height} = ${sum}\n따라서 네 변의 길이의 합은 ${sum}cm입니다.`,
        equation: `${width}+${height}+${width}+${height}`,
        answerType: 'number'
      };
    }
  }
];

export default grade3FractionShapeTemplates;
