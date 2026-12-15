// Polygons on a board of dots one unit apart
const cross = ([ax, ay], [bx, by], [cx, cy]) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
const isSame = ([ax, ay], [bx, by]) => ax === bx && ay === by;

// Corners only: dots in the middle of a straight side do not count
const toCorners = (points) => {
    let corners = points.filter((p, i) => !isSame(p, points[(i + 1) % points.length]));
    for (let changed = true; changed && corners.length > 2;) {
        const i = corners.findIndex((p, k) => cross(corners.at(k - 1), p, corners[(k + 1) % corners.length]) === 0);
        changed = i !== -1;
        if (changed) corners = corners.filter((_, k) => k !== i);
    }
    return corners;
};

const onSegment = (a, b, p) => cross(a, b, p) === 0
    && Math.min(a[0], b[0]) <= p[0] && p[0] <= Math.max(a[0], b[0])
    && Math.min(a[1], b[1]) <= p[1] && p[1] <= Math.max(a[1], b[1]);

const touches = (a, b, c, d) => {
    const side = (p, q, r) => Math.sign(cross(p, q, r));
    if (side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b)) return true;
    return onSegment(a, b, c) || onSegment(a, b, d) || onSegment(c, d, a) || onSegment(c, d, b);
};

const isCrossed = (corners) => corners.some((a, i) => corners.some((c, j) => {
    const n = corners.length;
    if (j <= i + 1 || (i === 0 && j === n - 1)) return false;
    return touches(a, corners[(i + 1) % n], c, corners[(j + 1) % n]);
}));

const NAMES = { 5: '오각형', 6: '육각형', 7: '칠각형', 8: '팔각형' };

const nameTriangle = ({ rightAngles, hasObtuse, equalSides }) => {
    const angle = rightAngles ? '직각' : hasObtuse ? '둔각' : '예각';
    if (!equalSides) return `${angle}삼각형`;
    return rightAngles ? '직각이등변삼각형' : `이등변삼각형 (${angle}삼각형)`;
};

const nameQuadrilateral = (shape) => {
    if (shape.isSquare) return '정사각형';
    if (shape.isRectangle) return '직사각형';
    if (shape.isRhombus) return '마름모';
    if (shape.isParallelogram) return '평행사변형';
    return shape.isTrapezoid ? '사다리꼴' : '사각형';
};

// null when the points do not make a shape
export const describePolygon = (points) => {
    const corners = toCorners(points);
    const n = corners.length;
    if (n < 3 || isCrossed(corners)) return null;

    const sides = corners.map(([x, y], i) => {
        const [nx, ny] = corners[(i + 1) % n];
        return [nx - x, ny - y];
    });
    const squares = sides.map(([x, y]) => x * x + y * y);
    const lengths = squares.map(Math.sqrt);
    // Angle at the corner between side i-1 and side i
    const dots = sides.map(([x, y], i) => -(sides.at(i - 1)[0] * x + sides.at(i - 1)[1] * y));
    const isParallel = (i, j) => sides[i][0] * sides[j][1] === sides[i][1] * sides[j][0];
    const twiceArea = Math.abs(corners.reduce((sum, [x, y], i) => {
        const [nx, ny] = corners[(i + 1) % n];
        return sum + x * ny - nx * y;
    }, 0));

    const shape = {
        sides: n,
        area: twiceArea / 2,
        // Slanted sides rarely have a length that can be read from the board
        perimeter: lengths.every(Number.isInteger) ? lengths.reduce((a, b) => a + b, 0) : null,
        rightAngles: dots.filter((dot) => dot === 0).length,
        hasObtuse: dots.some((dot) => dot < 0),
        equalSides: new Set(squares).size < n,
        isSlanted: sides.every(([x, y]) => x !== 0 && y !== 0),
    };
    if (n === 4) {
        shape.isTrapezoid = isParallel(0, 2) || isParallel(1, 3);
        shape.isParallelogram = isParallel(0, 2) && isParallel(1, 3);
        shape.isRhombus = new Set(squares).size === 1;
        shape.isRectangle = shape.rightAngles === 4;
        shape.isSquare = shape.isRhombus && shape.isRectangle;
    }
    shape.name = n === 3 ? nameTriangle(shape) : n === 4 ? nameQuadrilateral(shape) : NAMES[n] ?? `${n}각형`;
    return shape;
};

// [text, check]; every one fits on the smallest board
export const CHALLENGES = [
    ...[4, 6, 8, 9, 12].map((n) => [`넓이가 ${n}칸인 직사각형`, (s) => s.isRectangle && s.area === n]),
    ...[2, 3, 4, 6, 8].map((n) => [`넓이가 ${n}칸인 삼각형`, (s) => s.sides === 3 && s.area === n]),
    ...[8, 10, 12, 14].map((n) => [`둘레가 ${n}인 직사각형`, (s) => s.isRectangle && s.perimeter === n]),
    ...[4, 6, 8].map((n) => [`넓이가 ${n}칸이고 직각이 없는 평행사변형`, (s) => s.isParallelogram && s.rightAngles === 0 && s.area === n]),
    ['직각삼각형', (s) => s.sides === 3 && s.rightAngles === 1],
    ['둔각삼각형', (s) => s.sides === 3 && s.hasObtuse],
    ['예각삼각형', (s) => s.sides === 3 && !s.hasObtuse && s.rightAngles === 0],
    ['이등변삼각형', (s) => s.sides === 3 && s.equalSides],
    ['정사각형이 아닌 마름모', (s) => s.isRhombus && !s.isSquare],
    ['마주 보는 한 쌍의 변만 평행한 사다리꼴', (s) => s.isTrapezoid && !s.isParallelogram],
    ['변이 비스듬한 정사각형', (s) => s.isSquare && s.isSlanted],
    ['오각형', (s) => s.sides === 5],
    ['육각형', (s) => s.sides === 6],
].map(([text, check]) => ({ text, check }));

export const encodeBoard = (size, bands) => [size, ...bands.map((points) => points.map(([x, y]) => `${x}.${y}`).join('-'))].join('_');

export const decodeBoard = (text, sizes) => {
    const [size, ...bands] = (text ?? '').split('_');
    if (!sizes.includes(Number(size))) return null;
    const list = bands.map((band) => band.split('-').map((point) => point.split('.').map(Number)));
    const isValid = list.every((points) => points.length >= 3 && points.every((p) => (
        p.length === 2 && p.every((v) => Number.isInteger(v) && v >= 0 && v < Number(size))
    )));
    return isValid ? { size: Number(size), bands: list } : null;
};
