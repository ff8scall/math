// Everything a lesson file needs: drawing helpers, number helpers and a few ready pictures.
import { circle, ellipse, line, rect, scene, text } from '../problems/draw.js';
import { range, sum } from '../problems/numbers.js';

export * from '../problems/draw.js';
export { add, decimal, divide, divisors, gcd, lcm, mixChoices, multiply, range, reduce, show, subtract, sum } from '../problems/numbers.js';
export { matchParticle, withParticle } from '../utils/math/particles.js';

// A picture w x h. px: widest size on the screen.
export const pic = (w, h, items, opts) => scene(w, h, items, { px: Math.min(460, Math.round(w * 1.25)), ...opts });

// n small pictures (emoji) in rows. gone: how many at the end are faded away.
export const things = (x, y, n, { perRow = 10, gap = 28, icon = '🍬', size = 22, gone = 0 } = {}) => range(n).flatMap((i) => {
    const [cx, cy] = [x + (i % perRow) * gap + gap / 2, y + Math.floor(i / perRow) * gap + gap / 2];
    return i < n - gone ? [text(cx, cy, icon, { size })] : [circle(cx, cy, size * 0.36, 'none', 'dash')];
});

// k plates in a row, each holding `each` things
export const plates = (x, y, w, k, each, { icon = '🍬', size = 18, label } = {}) => {
    const one = w / k;
    const cols = Math.max(1, Math.min(4, Math.floor((one - 16) / (size + 2))));
    const rows = Math.max(1, Math.ceil(each / cols));
    const h = rows * (size + 2) + 22;
    return range(k).flatMap((i) => [
        ellipse(x + one * i + one / 2, y + h / 2, one / 2 - 4, h / 2, 'white'),
        ...range(each).map((j) => {
            const inRow = Math.min(cols, each - Math.floor(j / cols) * cols);
            return text(x + one * i + one / 2 + ((j % cols) - (inRow - 1) / 2) * (size + 2), y + h / 2 + (Math.floor(j / cols) - (rows - 1) / 2) * (size + 2), icon, { size });
        }),
        ...(label ? [text(x + one * i + one / 2, y + h + 12, label(i), { size: 13 })] : []),
    ]);
};

// total things on top, k plates below that already hold `given` each
export const sharePic = ({ total, k, given = 0, icon = '🍬', plateLabel }) => {
    const left = total - k * given;
    const perRow = Math.min(10, Math.max(5, total));
    const top = Math.ceil(total / perRow) * 28 + 8;
    const most = Math.ceil(Math.ceil(total / k) / Math.max(1, Math.min(4, Math.floor((320 / k - 16) / 20)))) * 20 + 22;
    return pic(340, top + most + (plateLabel ? 26 : 10), [
        things((340 - perRow * 28) / 2, 2, total, { perRow, icon, gone: total - left }),
        plates(10, top, 320, k, given, { icon, label: plateLabel }),
    ]);
};

// total things in rows of `each`; the first `made` rows are tied into bundles
export const bundlePic = ({ total, each, made = 0, icon = '🍬', perLine = Math.max(1, Math.floor(10 / each)) }) => {
    const count = Math.floor(total / each);
    const rest = total - count * each;
    const groups = count + (rest ? 1 : 0);
    const w = each * 26 + 14;
    const lines = Math.ceil(groups / perLine);
    return pic(perLine * (w + 10) + 10, lines * 40 + 6, range(groups).flatMap((g) => {
        const [x, y] = [8 + (g % perLine) * (w + 10), 4 + Math.floor(g / perLine) * 40];
        return [
            ...(g < made && g < count ? [{ ...rect(x, y, w, 34, 'soft') }] : []),
            things(x + 7, y + 4, g < count ? each : rest, { perRow: each, gap: 26, icon, size: 20 }),
        ];
    }));
};

// A bar model: parts = [[amount, label, fill]], whole = label written above
export const barPic = (parts, { whole, w = 320, h = 44 } = {}) => {
    const total = sum(parts.map(([n]) => n));
    const top = whole ? 36 : 6;
    let x = 10;
    return pic(w + 20, top + h + 8, [
        ...(whole ? [line(10, 20, w + 10, 20), line(10, 15, 10, 25), line(w + 10, 15, w + 10, 25), rect(w / 2 - String(whole).length * 5 - 4, 9, String(whole).length * 10 + 28, 22, 'white', 'none'), text(w / 2 + 10, 20, whole, { size: 16, bold: true })] : []),
        ...parts.flatMap(([n, label, fill = 'soft']) => {
            const width = (w * n) / total;
            const items = [rect(x, top, width, h, fill), text(x + width / 2, top + h / 2 + 1, label ?? '', { size: 16 })];
            x += width;
            return items;
        }),
    ]);
};
