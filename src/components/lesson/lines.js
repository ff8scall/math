// The sentences the lesson screen itself says. scripts/voice-lines.js records them too.
export const INTRO = {
    warm: '먼저 배운 것을 떠올려 볼까요?',
    explore: '직접 해 보세요. 틀려도 괜찮아요.',
    together: { last: '마지막 단계만 채워 보세요.', all: '이번에는 처음부터 같이 풀어요.' },
    practice: '이제 혼자 풀어 볼까요?',
};
export const REVIEW_LINE = '전에 배운 것을 잊지 않았나 볼까요?';
export const TWIN_LINE = '수만 바꿔서 한 번 더 해 봐요.';
export const PRAISE = ['맞았어요!', '바로 그거예요!', '잘했어요!', '정확해요!'];
export const SHOWN_LINE = '같이 볼까요?';

export const FIXED_LINES = [INTRO.warm, INTRO.explore, ...Object.values(INTRO.together), INTRO.practice, REVIEW_LINE, TWIN_LINE, ...PRAISE, SHOWN_LINE];
