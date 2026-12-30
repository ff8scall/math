// Writes numbers the way they are read: "6개" → "여섯 개", "60도" → "육십 도"
const DIGITS = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const group = (n) => [1000, 100, 10, 1].map((unit, i) => {
    const digit = Math.floor(n / unit) % 10;
    return digit ? (digit === 1 && unit > 1 ? '' : DIGITS[digit]) + ['천', '백', '십', ''][i] : '';
}).join('');
export const sino = (n) => {
    if (n === 0) return '영';
    const parts = [];
    for (let rest = n, i = 0; rest > 0; rest = Math.floor(rest / 10000), i++) {
        const four = rest % 10000;
        if (four) parts.unshift((four === 1 && i === 1 ? '' : group(four)) + ['', '만', '억', '조'][i]);
    }
    return parts.join(' ');
};
const TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
const ONES = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
export const native = (n) => (n === 20 ? '스무' : TENS[Math.floor(n / 10)] + ONES[n % 10]);

const COUNTERS = '개|명|마리|번|칸|장|살|시간|시|묶음|줄|권|자루|송이|그루|대|봉지|상자|접시|병|컵|판|조각|쌍|배|가지|군데|곳|도막|모둠|바퀴|뼘|걸음|사람|팀|켤레|덩어리|통|잔|달|단계|무더기|바구니|뭉치|층짜리|겹|채|척|벌|알|방울|그릇|꼬치|토막|다발|군|뭉텅이|짝';
const COUNT = new RegExp(`(\\d+)\\s?(${COUNTERS})(?!수|분|원|각|월)`, 'g');

export const toSpoken = (text) => text
    .replace(/[()]/g, ' ')
    .replace(/(\d),(\d{3})/g, '$1$2')
    .replace(/(\d+)\.(\d+)/g, (_, whole, rest) => `${sino(Number(whole))} 점 ${[...rest].map((d) => DIGITS[d]).join('')}`)
    .replace(/(\d+)분의 (\d+)/g, (_, bottom, top) => `${sino(Number(bottom))}분의 ${sino(Number(top))}`)
    .replace(/(\d+) 대 (\d+)/g, (_, one, other) => `${sino(Number(one))} 대 ${sino(Number(other))}`)
    .replace(/(\d+)번째/g, (_, n) => (n === '1' ? '첫 번째' : `${native(Number(n))} 번째`))
    .replace(COUNT, (all, n, word) => (Number(n) > 0 && Number(n) < 100 ? `${native(Number(n))} ${word}` : `${sino(Number(n))} ${word}`))
    .replace(/6월/g, '유월').replace(/10월/g, '시월')
    .replace(/(\d+)/g, (_, n) => sino(Number(n)))
    .replace(/\s+/g, ' ').trim();
