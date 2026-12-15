// Checked on every save, so each condition must be readable from the stored data.
const countSolved = (solved = {}, pattern = /./) => Object.entries(solved)
    .reduce((sum, [unit, count]) => (pattern.test(unit) ? sum + count : sum), 0);

export const badges = [
    { id: 'b_arithmetic_1', name: '수학 새싹', icon: '🌱', desc: '문제 10개 맞히기', isEarned: (d) => countSolved(d.solved) >= 10 },
    { id: 'b_solved_100', name: '수학 탐험가', icon: '🧭', desc: '문제 100개 맞히기', isEarned: (d) => countSolved(d.solved) >= 100 },
    { id: 'b_multiplication_1', name: '곱셈 박사', icon: '✖️', desc: '곱셈 문제 10개 맞히기', isEarned: (d) => countSolved(d.solved, /multiplication/) >= 10 },
    { id: 'b_rich_1', name: '코인 부자', icon: '💰', desc: '코인 1,000개 모으기', isEarned: (d) => d.coins >= 1000 },
    { id: 'b_level_5', name: '우등생', icon: '🎓', desc: '레벨 5 되기', isEarned: (d) => d.level >= 5 },
];
