// Sums with two units, such as 3cm 8mm + 2cm 5mm or 5분 10초 - 2분 40초
import { whyOf, wrongChoices } from './pics1.js';

// How far off a slip in the small unit is
const NEAR = { 10: 1, 60: 5, 1000: 100 };
const IS_CLOSED = { 분: true, 시간: true };
export const isUnit = (u) => (IS_CLOSED[u] ? '이에요' : '예요');
export const topic = (u) => (IS_CLOSED[u] ? '은' : '는');
export const object = (u) => (IS_CLOSED[u] ? '을' : '를');
export const say = ([a, b], [big, small]) => [a ? `${a}${big}` : '', b ? `${b}${small}` : ''].filter(Boolean).join(' ');

// names: how both units are written. timeNames: the words of the answer when it is a time of day.
export const addTwo = (r, { x, y, base, units, names = units, q, eq, pic, stepPic, extra = [] }) => {
    const [big, small] = units;
    const lows = x[1] + y[1];
    const right = [x[0] + y[0] + 1, lows - base];
    const answer = say(right, names);
    return {
        q, eq, pic,
        ...wrongChoices(r, answer, [
            ...extra,
            [say([right[0] - 1, right[1]], names), `${base}${small}${object(small)} 1${big}${topic(big) === '은' ? '으' : ''}로 바꿨어요. 그 1${big}도 더했나요?`],
            [say([right[0], lows], names), `1${big}${topic(big) === '은' ? '으' : ''}로 바꾼 ${base}${small}${topic(small)} ${small}에서 빼야 해요.`],
            [say([right[0] + 1, right[1]], names), `${big}끼리 다시 더해 보세요. 올라온 것은 1뿐이에요.`],
            [say([right[0], right[1] + (right[1] > base / 2 ? -1 : 1) * NEAR[base]], names), `${small}끼리 다시 더해 보세요.`],
        ]),
        steps: [
            { q: `${small}끼리 더하면 몇 ${small}일까요?`, eq: `${x[1]} + ${y[1]} = □`, a: lows, unit: small, why: { _: '일의 자리부터 차례로 더해 보세요.' }, exp: `${lows}${small}${isUnit(small)}. ${base}${small}${IS_CLOSED[small] ? '이' : '가'} 넘었어요.` },
            { q: `${lows}${small}${topic(small)} 1${big} 몇 ${small}일까요?`, eq: `1${big} = ${base}${small}`, a: right[1], unit: small, pic: stepPic, why: whyOf(right[1], [[lows - 100, `100이 아니라 ${base}${small}${IS_CLOSED[small] ? '이' : '가'} 1${big}${isUnit(big)}.`], [lows, `1${big}만큼인 ${base}${small}${object(small)} 빼요.`]], `${lows}에서 ${base}을 빼 보세요.`), exp: `${lows} - ${base} = ${right[1]}이에요.` },
            { q: `${big}끼리 더하고, 올라온 1도 더하면 얼마일까요?`, eq: `1 + ${x[0]} + ${y[0]} = □`, a: right[0], why: whyOf(right[0], [[right[0] - 1, '올라온 1을 빠뜨렸어요.']], '세 수를 차례로 더해 보세요.'), exp: `그래서 답은 ${answer}${isUnit(names[1])}.` },
        ],
        exp: `${small}끼리 더하면 ${lows}, ${base}${small}${object(small)} 1${big}${topic(big) === '은' ? '으' : ''}로 바꾸면 ${answer}${isUnit(names[1])}.`,
    };
};

export const takeTwo = (r, { x, y, base, units, names = units, q, eq, pic, stepPic }) => {
    const [big, small] = units;
    const lows = x[1] + base;
    const right = [x[0] - 1 - y[0], lows - y[1]];
    const answer = say(right, names);
    const byHundred = x[1] + 100 - y[1];
    return {
        q, eq, pic,
        ...wrongChoices(r, answer, [
            [say([right[0] + 1, right[1]], names), `1${big}${object(big)} ${base}${small}${topic(small) === '은' ? '으' : ''}로 바꿨어요. ${big}에서는 1을 빼야 해요.`],
            ...(base === 60 && byHundred < 100 ? [[say([right[0], byHundred], names), `1${big}${topic(big)} 100${small}${IS_CLOSED[small] ? '이' : '가'} 아니라 60${small}${isUnit(small)}.`]] : []),
            [say([x[0] - y[0], y[1] - x[1]], names), `${small}에서 거꾸로 큰 수에서 작은 수를 뺐어요. 1${big}${object(big)} 바꿔서 빼요.`],
            [say([right[0], right[1] + (right[1] > base / 2 ? -1 : 1) * NEAR[base]], names), `${small}끼리 다시 빼 보세요. ${lows}에서 ${y[1]}을 빼요.`],
            [say([x[0] + y[0], right[1]], names), `${big}끼리 더했어요. 빼는 문제예요.`],
        ]),
        steps: [
            { q: `${x[1]}에서 ${y[1]}을 뺄 수 없어요. 1${big}${object(big)} 바꾸면 모두 몇 ${small}${IS_CLOSED[small] ? '이' : '가'} 될까요?`, eq: `${x[1]} + ${base} = □`, a: lows, unit: small, pic: stepPic, why: whyOf(lows, [[x[1] + 100, `1${big}${topic(big)} ${base}${small}${isUnit(small)}.`], [base, `원래 있던 ${x[1]}${small}도 더해요.`]], `1${big}${topic(big)} ${base}${small}${isUnit(small)}. ${x[1]}과 더해 보세요.`), exp: `${x[1]} + ${base} = ${lows}이에요.` },
            { q: `${small}끼리 빼면 몇 ${small}일까요?`, eq: `${lows} - ${y[1]} = □`, a: right[1], unit: small, why: { _: '일의 자리부터 차례로 빼 보세요.' }, exp: `${lows} - ${y[1]} = ${right[1]}이에요.` },
            { q: `${big}에서는 바꾼 1도 빼요. 얼마가 남을까요?`, eq: `${x[0]} - 1 - ${y[0]} = □`, a: right[0], why: whyOf(right[0], [[right[0] + 1, '바꾸어 쓴 1을 빼지 않았어요.']], '왼쪽부터 차례로 빼 보세요.'), exp: `그래서 답은 ${answer}${isUnit(names[1])}.` },
        ],
        exp: `1${big}${object(big)} ${base}${small}${topic(small) === '은' ? '으' : ''}로 바꾸어 빼면 ${answer}${isUnit(names[1])}.`,
    };
};
