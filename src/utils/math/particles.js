// Korean particles depend on the final consonant of the word before them.
const PARTICLES = {
    을: ['을', '를'], 를: ['을', '를'], 은: ['은', '는'], 는: ['은', '는'], 이: ['이', '가'], 가: ['이', '가'],
    과: ['과', '와'], 와: ['과', '와'], 이었: ['이었', '였'], 였: ['이었', '였'], 으로: ['으로', '로'], 로: ['으로', '로'],
    이에요: ['이에요', '예요'], 예요: ['이에요', '예요'], 이라고: ['이라고', '라고'],
    이라서: ['이라서', '라서'], 라서: ['이라서', '라서'], 이니까: ['이니까', '니까'], 니까: ['이니까', '니까'], 이라: ['이라', '라'], 라고: ['이라고', '라고'],
};
const END = '(?=[\\s,.?!]|$)';
const NUMBER_PATTERN = new RegExp(`(\\d+)(/\\d+)?(으로|로|이에요|예요|이라고|라고|이라서|라서|이니까|니까|이라|[을를은는이가과와])${END}|(\\d+)()(이었|였)(?=습니다|어요)`, 'g');
const GRAM_PATTERN = new RegExp(`(\\dk?g)(으로|로|이에요|예요|이라고|라고|이라서|라서|[을를은는이가과와])${END}`, 'g');

export const hasFinalConsonant = (word) => (word.charCodeAt(word.length - 1) - 0xac00) % 28 !== 0;

export const matchParticle = (particle, closed) => PARTICLES[particle][closed ? 0 : 1];

// For a word that ends in Hangul: withParticle('토끼', '은') -> 토끼는
// A final ㄹ takes 로: 연필로
export const withParticle = (word, particle) => {
    const isRieul = particle.endsWith('로') && (word.charCodeAt(word.length - 1) - 0xac00) % 28 === 8;
    return word + matchParticle(particle, hasFinalConsonant(word) && !isRieul);
};

// 148를 -> 148을, 3이에요 -> 3이에요, 2이에요 -> 2예요
export const fixNumberParticles = (sentence) => String(sentence)
    // Korean reads a fraction's numerator last (3/4 = 사분의 삼), so match the number before the slash
    .replace(NUMBER_PATTERN, (_, n1, denominator, p1, n2, __, p2) => {
        const number = n1 ?? n2;
        const particle = p1 ?? p2;
        const lastDigit = number.at(-1);
        // 일, 칠, 팔 end in ㄹ, which takes 로 instead of 으로
        const closed = particle.endsWith('로') ? '036'.includes(lastDigit) : '013678'.includes(lastDigit);
        return number + (denominator ?? '') + matchParticle(particle, closed);
    })
    .replace(GRAM_PATTERN, (_, amount, particle) => amount + matchParticle(particle, true));
