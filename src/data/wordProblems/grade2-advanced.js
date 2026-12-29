/**
 * 2학년 심화 문장제 템플릿 (4개)
 */

export const grade2AdvancedTemplates = [
  {
    id: 'g2-advanced-card-max-min',
    grade: 2,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['card', 'max-min', 'three-digit'],
    skill: '카드로 가장 큰 수, 가장 작은 수 만들기',
    generate: ({ rand }) => {
      let digits = [];
      while (digits.length < 3) {
        let d = rand.int(1, 9);
        if (!digits.includes(d)) digits.push(d);
      }
      const isMax = rand.bool();
      const goal = isMax ? '가장 큰 수' : '가장 작은 수';
      const order = isMax ? '큰' : '작은';
      const sorted = [...digits].sort((a, b) => (isMax ? b - a : a - b));
      const result = sorted.join('');
      return {
        q: `숫자 카드 ${digits.join(', ')}를 한 번씩만 사용하여 만들 수 있는 세 자리 수 중 ${goal}는 얼마인가요?`,
        ans: result,
        hint: `백의 자리부터 ${order} 숫자를 차례로 놓아보세요.`,
        exp: `[풀이 과정]\n1. 카드: ${digits.join(', ')}\n2. ${order} 숫자부터 차례로: ${sorted.join(', ')}\n3. 백의 자리 ${sorted[0]}, 십의 자리 ${sorted[1]}, 일의 자리 ${sorted[2]}\n따라서 ${goal}는 ${result}입니다.`,
        equation: result,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g2-advanced-time-duration',
    grade: 2,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['time', 'duration'],
    skill: '시간 경과 계산',
    generate: ({ rand }) => {
      const h1 = rand.int(2, 4);
      const m1 = rand.int(10, 40);
      // Always ends after the next hour and before the one after, never exactly on it
      const durationMin = rand.int(Math.max(45, 61 - m1), Math.min(80, 119 - m1));
      const endH = h1 + 1;
      const toNextHour = 60 - m1;
      const endM = durationMin - toNextHour;
      return {
        q: `${h1}시 ${m1}분에 시작한 영화가 ${durationMin}분 동안 상영되었습니다. 영화가 끝난 시각은 몇 시 몇 분인가요?`,
        ans: `${endH}시 ${endM}분`,
        hint: `먼저 ${endH}시까지 몇 분이 걸리는지 구해보세요.`,
        exp: `[풀이 과정]\n1. ${h1}시 ${m1}분부터 ${endH}시까지: ${toNextHour}분\n2. 남은 시간: ${durationMin} - ${toNextHour} = ${endM}분\n3. ${endH}시에서 ${endM}분이 더 지나면 ${endH}시 ${endM}분\n따라서 ${endH}시 ${endM}분에 끝납니다.`,
        equation: `${endH}:${endM}`,
        answerType: 'text'
      };
    }
  },
  {
    id: 'g2-advanced-reverse-multiply',
    grade: 2,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['reverse', 'multiplication'],
    skill: '거꾸로 곱셈 계산',
    generate: ({ rand, ITEMS }) => {
      const item = rand.pick(ITEMS);
      const perBag = rand.int(2, 5);
      const bags = rand.int(3, 6);
      const total = perBag * bags;
      return {
        q: `${item}를 한 봉지에 ${perBag}개씩 담습니다. 몇 봉지를 담으면 ${item}가 모두 ${total}개가 될까요?`,
        ans: String(bags),
        hint: `${perBag}단 곱셈구구에서 곱이 ${total}인 것을 찾아보세요.`,
        exp: `[풀이 과정]\n1. ${perBag}개씩 □봉지: ${perBag} × □ = ${total}\n2. ${perBag}단 곱셈구구: ${perBag} × ${bags} = ${total}\n따라서 ${bags}봉지입니다.`,
        equation: `${perBag}×${bags}`,
        answerType: 'number'
      };
    }
  },
  {
    id: 'g2-advanced-length-overlap',
    grade: 2,
    unit: 'advanced',
    difficulty: 'advanced',
    tags: ['length', 'overlap'],
    skill: '겹치는 부분 고려한 길이 계산',
    generate: ({ rand }) => {
      const len = rand.int(10, 14);
      const overlap = rand.int(2, 3);
      return {
        q: `길이가 ${len}cm인 종이 띠 2장을 ${overlap}cm가 겹치게 이어 붙였습니다. 이어 붙인 종이 띠 전체의 길이는 몇 cm인가요?`,
        ans: String(len * 2 - overlap),
        hint: '두 장의 길이를 더한 뒤 겹친 부분만큼 빼보세요.',
        exp: `[풀이 과정]\n1. 한 장 길이: ${len}cm\n2. 두 장 길이: ${len} + ${len} = ${len * 2}cm\n3. 겹친 부분: ${overlap}cm\n4. 식: ${len * 2} - ${overlap} = ${len * 2 - overlap}\n따라서 전체 길이는 ${len * 2 - overlap}cm입니다.`,
        equation: `${len}+${len}-${overlap}`,
        answerType: 'number'
      };
    }
  }
];

export default grade2AdvancedTemplates;
