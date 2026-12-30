import { getLessonTitle } from '../../data/curriculum.js';
import { getMathTool } from '../../data/mathTools.js';
import { getQuizTopics } from '../../data/quizTopics.js';
import { allLessons, getGradeUnits } from '../../lessons/map.js';
import { getDueLessons, toDateKey } from './storageManager.js';

const DAY = 86400000;
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
// Other lessons only report correct answers, so they have no accuracy
const HAS_ACCURACY = /\/(quiz|word-problem|defense-game)$|^\/grade\/4\/(large-numbers|arithmetic|geometry-move|bar-graph|rules|fraction|triangle|decimal|quadrilateral|line-graph|polygons)$/;
const WEAK_MIN_ANSWERS = 5;
const WEAK_ACCURACY = 70;

const describeUnit = (unit) => {
    const [path, topicId] = unit.split('#');
    const grade = Number(path.match(/^\/grade\/(\d)/)?.[1]);
    const topic = topicId && getQuizTopics(grade).find((t) => t.id === topicId);
    const title = getLessonTitle(path) ?? getMathTool(path)?.title ?? '수학 문제';
    return {
        path: topic?.path ?? path,
        title: `${grade ? `${grade}학년 ` : ''}${topic ? `${topic.label} 퀴즈` : title}`,
    };
};

// Summary of the last seven days for the parent page
export const getWeeklyReport = (learningLog = {}, now = Date.now()) => {
    const units = {};
    const days = Array.from({ length: 7 }, (_, i) => {
        const key = toDateKey(new Date(now - (6 - i) * DAY));
        const entries = Object.entries(learningLog[key] ?? {});
        for (const [unit, [correct, wrong]] of entries) {
            const sum = units[unit] ?? { correct: 0, wrong: 0 };
            units[unit] = { correct: sum.correct + correct, wrong: sum.wrong + wrong };
        }
        return {
            key,
            label: WEEKDAYS[new Date(`${key}T00:00:00Z`).getUTCDay()],
            correct: entries.reduce((sum, [, [correct]]) => sum + correct, 0),
            isActive: entries.length > 0,
        };
    });

    const list = Object.entries(units).map(([unit, { correct, wrong }]) => {
        const answers = correct + wrong;
        const accuracy = HAS_ACCURACY.test(unit.split('#')[0]) && answers > 0 ? Math.round(correct * 100 / answers) : null;
        return { unit, ...describeUnit(unit), correct, answers, accuracy };
    }).sort((a, b) => b.answers - a.answers);

    return {
        days,
        units: list,
        correct: list.reduce((sum, u) => sum + u.correct, 0),
        activeDays: days.filter((d) => d.isActive).length,
        weakUnits: list.filter((u) => u.accuracy !== null && u.answers >= WEAK_MIN_ANSWERS && u.accuracy < WEAK_ACCURACY),
    };
};

// Where the child is in the lessons: what was passed this week and what did not work yet
export const getLessonReport = (lessons = {}, grade, now = Date.now()) => {
    const since = toDateKey(new Date(now - 6 * DAY));
    const seen = allLessons.filter(({ key }) => lessons[key]).map((lesson) => ({ ...lesson, record: lessons[lesson.key] }));
    const newest = [...seen].sort((a, b) => (b.record.at ?? 0) - (a.record.at ?? 0))[0];
    const shown = grade ?? newest?.unit.grade;
    const units = shown ? getGradeUnits(shown).map((unit) => ({ title: unit.title, semester: unit.semester, path: unit.path, of: unit.lessons.length, passed: unit.lessons.filter(({ key }) => lessons[key]?.state === 'passed').length })) : [];
    return {
        grade: shown,
        units,
        passed: seen.filter(({ record }) => record.passedAt >= since).sort((a, b) => b.record.at - a.record.at),
        stuck: seen.filter(({ record }) => record.state !== 'passed' && record.failed > 0).sort((a, b) => b.record.failed - a.record.failed),
        hard: seen.filter(({ record }) => record.state === 'passed' && record.failed > 1),
        due: getDueLessons(lessons).length,
    };
};

// Correct answers so far in a unit: its lesson page plus its quiz topics
export const getUnitProgress = (solved, path) => {
    const grade = path.split('/')[2];
    const own = getQuizTopics(Number(grade)).filter((topic) => topic.path === path);
    return (solved[path] ?? 0) + own.reduce((sum, topic) => sum + (solved[`/grade/${grade}/quiz#${topic.id}`] ?? 0), 0);
};
