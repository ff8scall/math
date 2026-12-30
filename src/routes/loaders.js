import { getLesson, loadLesson } from '../lessons/map';

// One entry per lesson page. Each lesson is its own chunk, so opening a page only
// downloads that lesson. App.jsx builds the routes from this table.
export const lessonLoaders = {
    // Grade 1
    '/grade/1/number-counting': () => import('../components/math/grade1/NumberCounting'),
    '/grade/1/decomposer': () => import('../components/math/grade1/NumberDecomposer'),
    '/grade/1/subitizing': () => import('../components/math/grade1/SubitizingGame'),
    '/grade/1/solid-shapes': () => import('../components/math/grade1/SolidShapes1st'),
    '/grade/1/compare': () => import('../components/math/grade1/Compare1st'),
    '/grade/1/shapes': () => import('../components/math/grade1/ShapeExplorer1st'),
    '/grade/1/arithmetic': () => import('../components/math/grade1/SimpleArithmetic1st'),
    '/grade/1/number-50': () => import('../components/math/grade1/NumberTo50'),
    '/grade/1/clock': () => import('../components/math/grade1/ClockBasic1st'),
    '/grade/1/number-100': () => import('../components/math/grade1/NumberTo100'),
    '/grade/1/patterns': () => import('../components/math/grade1/Patterns1st'),
    '/grade/1/graph': () => import('../components/math/grade1/Graph1st'),
    // Grade 2
    '/grade/2/three-digit': () => import('../components/math/grade2/ThreeDigitNumber'),
    '/grade/2/shapes': () => import('../components/math/grade2/Shapes2nd'),
    '/grade/2/arithmetic': () => import('../components/math/grade2/TwoDigitArithmetic'),
    '/grade/2/length': () => import('../components/math/grade2/LengthMeasure'),
    '/grade/2/sorting': () => import('../components/math/grade2/Sorting2nd'),
    '/grade/2/times-table': () => import('../components/math/grade2/TimesTableChart'),
    '/grade/2/four-digit': () => import('../components/math/grade2/FourDigitNumber'),
    '/grade/2/multiplication': () => import('../components/math/grade2/MultiplicationTable'),
    '/grade/2/multiplication-link': () => import('../components/math/grade2/MultiplicationLinker'),
    '/grade/2/time': () => import('../components/math/grade2/TimeCalculation'),
    '/grade/2/patterns': () => import('../components/math/grade2/Patterns2nd'),
    '/grade/2/graph': () => import('../components/math/grade2/Graph2nd'),
    // Grade 3
    '/grade/3/arithmetic': () => import('../components/math/AdditionWithCarry'),
    '/grade/3/fraction': () => import('../components/math/FractionVisualizer'),
    '/grade/3/multiplication': () => import('../components/math/MultiplicationVisualizer'),
    '/grade/3/geometry': () => import('../components/math/GeometryExplorer'),
    '/grade/3/division': () => import('../components/math/DivisionVisualizer'),
    '/grade/3/clock': () => import('../components/math/ClockVisualizer'),
    '/grade/3/subtraction': () => import('../components/math/SubtractionWithBorrow'),
    '/grade/3/length': () => import('../components/math/UnitConverter'),
    '/grade/3/circle': () => import('../components/math/CircleExplorer'),
    '/grade/3/weight-volume': () => import('../components/math/WeightVolumeConverter'),
    '/grade/3/pictograph': () => import('../components/math/grade3/Pictograph3rd'),
    '/grade/3/fraction-decimal': () => import('../components/math/grade3/FractionDecimalVisualizer'),
    '/grade/3/division-multi': () => import('../components/math/grade3/DivisionMultiLinker'),
    '/grade/3/compass': () => import('../components/math/grade3/CompassSimulator'),
    '/grade/3/architect': () => import('../components/math/grade3/WordProblemArchitect'),
    '/grade/3/division-meaning': () => import('../components/math/grade3/DivisionMeaning'),
    // Grade 4
    '/grade/4/large-numbers': () => import('../components/math/grade4/LargeNumbers4th'),
    '/grade/4/angles': () => import('../components/math/grade4/Angles4th'),
    '/grade/4/arithmetic': () => import('../components/math/grade4/MultiDiv4th'),
    '/grade/4/geometry-move': () => import('../components/math/grade4/GeometryMaster4'),
    '/grade/4/bar-graph': () => import('../components/math/grade4/BarGraph4th'),
    '/grade/4/rules': () => import('../components/math/grade4/FindingRules4th'),
    '/grade/4/fraction': () => import('../components/math/grade4/FractionArithmetic4th'),
    '/grade/4/fraction-division-link': () => import('../components/math/grade4/FractionIsDivision'),
    '/grade/4/triangle': () => import('../components/math/grade4/TriangleExplorer4th'),
    '/grade/4/decimal': () => import('../components/math/grade4/DecimalArithmetic4th'),
    '/grade/4/quadrilateral': () => import('../components/math/grade4/QuadrilateralExplorer4th'),
    '/grade/4/line-graph': () => import('../components/math/grade4/LineGraph4th'),
    '/grade/4/polygons': () => import('../components/math/grade4/Polygons4th'),
    // Grade 5
    '/grade/5/mixed-arithmetic': () => import('../components/math/grade5/MixedArithmetic5th'),
    '/grade/5/factors-multiples': () => import('../components/math/grade5/FactorsMultiples5th'),
    '/grade/5/rules': () => import('../components/math/grade5/RulesResponse5th'),
    '/grade/5/reduction': () => import('../components/math/grade5/ReductionCommonDenom5th'),
    '/grade/5/common-denominator': () => import('../components/math/grade5/CommonDenomVisualizer'),
    '/grade/5/fraction-arithmetic': () => import('../components/math/grade5/FractionArithmetic5th'),
    '/grade/5/area': () => import('../components/math/grade5/PerimeterArea5th'),
    '/grade/5/area-formula': () => import('../components/math/grade5/AreaFormulaDeriver'),
    '/grade/5/range': () => import('../components/math/grade5/NumbersRange5th'),
    '/grade/5/fraction-multiplication': () => import('../components/math/grade5/FractionMultiplication5th'),
    '/grade/5/congruence': () => import('../components/math/grade5/CongruenceSymmetry5th'),
    '/grade/5/decimal-multiplication': () => import('../components/math/grade5/DecimalMultiplication5th'),
    '/grade/5/cuboid': () => import('../components/math/grade5/Cuboids5th'),
    '/grade/5/average': () => import('../components/math/grade5/AveragePossibility5th'),
    // Grade 6
    '/grade/6/fraction-division': () => import('../components/math/grade6/FractionDivision6th'),
    '/grade/6/ratio-bar': () => import('../components/math/grade6/RatioBarModel'),
    '/grade/6/geometry': () => import('../components/math/grade6/Geometry6th'),
    '/grade/6/decimal-division': () => import('../components/math/grade6/DecimalDivision6th'),
    '/grade/6/ratio': () => import('../components/math/grade6/RatioProportion6th'),
    '/grade/6/graphs': () => import('../components/math/grade6/Graphs6th'),
    '/grade/6/volume': () => import('../components/math/grade6/VolumeArea6th'),
    '/grade/6/proportion': () => import('../components/math/grade6/Proportion6th'),
    '/grade/6/circle-area': () => import('../components/math/grade6/CircleArea6th'),
    '/grade/6/round-geometry': () => import('../components/math/grade6/RoundGeometry6th'),
    '/grade/6/block-builder': () => import('../components/math/grade6/BlockBuilder3D'),
    '/grade/6/geometry-3d': () => import('../components/math/grade6/Geometry3DExplorer'),
};

// Tools that work the same way for every grade
export const toolLoaders = {
    quiz: () => import('../components/math/MathQuiz'),
    'word-problem': () => import('../components/math/WordProblemQuiz'),
    'word-problem-worksheet': () => import('../components/math/WordProblemWorksheet'),
    worksheet: () => import('../components/math/WorksheetGenerator'),
    problems: () => import('../pages/ProblemTypesPage'),
    game: () => import('../pages/MathGame'),
    'number-card': () => import('../components/math/common/NumberCardGame'),
    'defense-game': () => import('../components/math/common/WordProblemDefenseGame'),
};

export const pageLoaders = {
    '/myroom': () => import('../pages/MyRoom'),
    '/shop': () => import('../pages/Shop'),
    '/parent': () => import('../pages/ParentPage'),
    '/review': () => import('../pages/ReviewPage'),
    '/tools': () => import('../pages/ToolsPage'),
    '/tools/tangram': () => import('../components/tools/Tangram'),
    '/tools/geoboard': () => import('../components/tools/Geoboard'),
    '/tools/nets': () => import('../components/tools/NetFolder'),
    '/worksheets': () => import('../pages/WorksheetsPage'),
    '/tools/gcd-lcm': () => import('../components/tools/GcdLcm'),
    '/tools/fraction-calculator': () => import('../components/tools/FractionCalculator'),
    '/worksheets/graph-paper': () => import('../pages/GraphPaperPage'),
    '/worksheets/nets': () => import('../pages/NetPaperPage'),
    '/worksheets/tangram': () => import('../pages/TangramPaperPage'),
    '/worksheets/tessellation': () => import('../pages/TessellationPage'),
    '/about': () => import('../pages/AboutPage'),
    '/privacy': () => import('../pages/PrivacyPage'),
};

// Loading the chunk before the first render keeps the prerendered HTML on screen
// instead of replacing it with a spinner.
export const loadLessonPage = () => import('../pages/LessonPage');
export const preloadRoute = async (pathname) => {
    if (getLesson(pathname)) {
        await Promise.all([loadLessonPage(), loadLesson(pathname)]);
        return;
    }
    const tool = pathname.match(/^\/grade\/[1-6]\/([\w-]+)(?:\/[\w-]+)?$/)?.[1];
    const load = lessonLoaders[pathname] ?? pageLoaders[pathname] ?? toolLoaders[tool];
    if (load) await load();
};
