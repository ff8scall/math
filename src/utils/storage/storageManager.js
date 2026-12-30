import { badges } from '../../data/badges.js';

const STORAGE_KEY = 'math_explorer_data';
const LOG_DAYS = 28;
const MAX_WRONG_NOTES = 60;

const initialData = {
    inventory: [],
    coins: 100,
    progress: {},
    userName: '친구',
    selectedAvatar: 'boy',
    selectedPet: null,
    roomLayout: {},
    foodInventory: { snack: 0 },
    activeBuffs: {}, // { petId: expiryTimestamp }
    xp: 0,
    level: 1,
    badges: [], // 수집한 뱃지 ID 목록
    lastLearned: null, // { path: string, title: string, timestamp: number }
    streak: 0,
    lastLoginDate: null,
    dailyQuests: {
        attendance: false,
        study: false,
        feedPet: false
    },
    coupons: [], // [{ name, code, date, used }]
    solved: {}, // { [unit]: correct answers so far }
    learningLog: {}, // { 'YYYY-MM-DD': { [unit]: [correct, wrong] } }
    grade: null, // the grade a child chose on the first visit
    sound: null, // read aloud: true, false, or null for "by grade"
    lessons: {}, // { [lesson path]: { state: 'doing' | 'passed', at, passedAt, failed, best, reviews, next } }
    wrongNotes: [], // missed questions, newest first; see addWrongNote
};

export const getStorageData = () => {
    // Build-time prerendering has no browser storage.
    if (typeof window === 'undefined') return initialData;

    try {
        const merged = { ...initialData, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };

        // 데이터 마이그레이션 (간식 통합)
        if (merged.foodInventory && !merged.foodInventory.snack) {
            const total = Object.values(merged.foodInventory).reduce((a, b) => a + (typeof b === 'number' ? b : 0), 0);
            merged.foodInventory = { snack: total };
        }
        return merged;
    } catch (error) {
        console.error("Storage load error", error);
        return initialData;
    }
};

export const setStorageData = (data) => {
    try {
        // A badge stays once earned, even if the coins are spent afterwards
        const earned = badges.filter((badge) => badge.isEarned(data)).map((badge) => badge.id);
        const withBadges = { ...data, badges: [...new Set([...(data.badges ?? []), ...earned])] };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(withBadges));

        // Context 및 다른 컴포넌트에 알림
        window.dispatchEvent(new Event('storage-update'));
    } catch (error) {
        console.error("Storage save error", error);
    }
};

// YYYY-MM-DD in Korean time
export const toDateKey = (date = new Date()) => date.toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });

const addCoins = (amount) => {
    const current = getStorageData();
    // 이득을 볼 때만 버프와 경험치 적용 (공부 보상)
    const finalAmount = amount > 0 ? Math.round(amount * getActiveMultiplier()) : amount;
    const xp = (current.xp || 0) + Math.max(0, amount);

    setStorageData({
        ...current,
        coins: Math.max(0, current.coins + finalAmount),
        xp,
        level: Math.floor(xp / 1000) + 1 // 1000XP당 1레벨업
    });
    return finalAmount;
};

// The page path, plus "#topic" for pages that mix several topics
const currentUnit = (topic) => {
    const path = window.location.pathname.replace(/\/+$/, '');
    return topic ? `${path}#${topic}` : path;
};

const logAnswers = (correct, wrong, unit) => {
    const current = getStorageData();
    const today = toDateKey();
    const day = current.learningLog[today] ?? {};
    const [oldCorrect, oldWrong] = day[unit] ?? [0, 0];
    const log = { ...current.learningLog, [today]: { ...day, [unit]: [oldCorrect + correct, oldWrong + wrong] } };
    const recentDays = Object.keys(log).sort().slice(-LOG_DAYS);

    setStorageData({
        ...current,
        solved: { ...current.solved, [unit]: (current.solved[unit] ?? 0) + correct },
        learningLog: Object.fromEntries(recentDays.map((key) => [key, log[key]]))
    });
};

// A positive amount is the reward for a correct answer, so it is also what the
// parent report, the badges and the daily quest count.
export const updateCoins = (amount, { topic, count = 1, unit = currentUnit(topic) } = {}) => {
    if (amount > 0) {
        logAnswers(count, 0, unit);
        completeDailyQuest('study');
    }
    return addCoins(amount);
};

export const recordWrongAnswer = (topic, unit = currentUnit(topic)) => logAnswers(0, 1, unit);

// A right answer inside a lesson: counted, but the coins come when the lesson is passed
export const recordCorrectAnswer = (unit) => {
    logAnswers(1, 0, unit);
    completeDailyQuest('study');
};

// --- Lessons
const REVIEW_DAYS = [1, 7, 30];
const LESSON_COINS = 50;
const REPEAT_COINS = 10;
const dayAfter = (days) => toDateKey(new Date(Date.now() + days * 86400000));

const setLesson = (key, change) => {
    const current = getStorageData();
    setStorageData({ ...current, lessons: { ...current.lessons, [key]: { ...current.lessons[key], ...change } } });
};

export const setGrade = (grade) => setStorageData({ ...getStorageData(), grade });
export const setSound = (sound) => setStorageData({ ...getStorageData(), sound });

export const startLesson = (key) => {
    const old = getStorageData().lessons[key];
    setLesson(key, { state: old?.state ?? 'doing', at: Date.now() });
};

// Returns the coins earned
export const passLesson = (key, solved) => {
    const old = getStorageData().lessons[key];
    const isFirst = old?.state !== 'passed';
    setLesson(key, { state: 'passed', at: Date.now(), passedAt: old?.passedAt ?? toDateKey(), best: Math.max(old?.best ?? 0, solved), ...(isFirst && { reviews: 0, next: dayAfter(REVIEW_DAYS[0]) }) });
    // Doing a whole lesson again on its review day is a review
    if (old?.next && old.next <= toDateKey()) recordReview(key, true);
    return addCoins(isFirst ? LESSON_COINS : REPEAT_COINS);
};

// Tried on their own but not passed yet: the parent page shows it
export const failLesson = (key, solved) => {
    const old = getStorageData().lessons[key];
    setLesson(key, { at: Date.now(), failed: (old?.failed ?? 0) + 1, best: Math.max(old?.best ?? 0, solved) });
};

// A question from an earlier lesson: right answers make the next one come later
export const recordReview = (key, isRight) => {
    const reviews = isRight ? (getStorageData().lessons[key]?.reviews ?? 0) + 1 : 0;
    setLesson(key, { reviews, next: reviews < REVIEW_DAYS.length ? dayAfter(REVIEW_DAYS[reviews]) : null });
};

export const getDueLessons = (lessons, today = toDateKey()) => Object.entries(lessons)
    .filter(([, { state, next }]) => state === 'passed' && next && next <= today)
    .sort(([, a], [, b]) => a.next.localeCompare(b.next))
    .map(([key]) => key);

// --- Wrong answer notes: the same question is kept once
// Picture problems share their sentences, so they are told apart by their key
export const noteId = ({ picture, q }) => picture ?? q;

export const addWrongNote = ({ q, ans, exp, choices, exact, ordered, label, format, path, grade, topicId, picture }) => {
    const current = getStorageData();
    const note = { q, ans, exp, choices, exact, ordered, label, format, path, grade, topicId, picture, unit: currentUnit(topicId), date: toDateKey() };
    const others = current.wrongNotes.filter((old) => noteId(old) !== noteId(note));
    setStorageData({ ...current, wrongNotes: [note, ...others].slice(0, MAX_WRONG_NOTES) });
};

export const removeWrongNote = (id) => {
    const current = getStorageData();
    setStorageData({ ...current, wrongNotes: current.wrongNotes.filter((note) => noteId(note) !== id) });
};

// --- Moving the record to another device

const BACKUP_TYPE = 'math-petory-backup';

export const exportBackup = () => JSON.stringify({ type: BACKUP_TYPE, savedAt: new Date().toISOString(), data: getStorageData() });

const sameKind = (a, b) => a === null || b === null || (typeof a === typeof b && Array.isArray(a) === Array.isArray(b));

// Returns false and changes nothing when the text is not a backup of this site
export const importBackup = (text) => {
    try {
        const { type, data } = JSON.parse(text);
        if (type !== BACKUP_TYPE) return false;
        const known = Object.keys(initialData).filter((key) => key in data && sameKind(data[key], initialData[key]));
        setStorageData({ ...initialData, ...Object.fromEntries(known.map((key) => [key, data[key]])) });
        return true;
    } catch {
        return false;
    }
};

export const addToInventory = (itemId) => {
    const current = getStorageData();
    if (!current.inventory.includes(itemId)) {
        const newData = { ...current, inventory: [...current.inventory, itemId] };
        setStorageData(newData);
        return true;
    }
    return false;
};

export const addCoupon = (name, code) => {
    const current = getStorageData();
    setStorageData({ ...current, coupons: [...current.coupons, { name, code, date: toDateKey(), used: false }] });
};

export const redeemCoupon = (code) => {
    const current = getStorageData();
    setStorageData({ ...current, coupons: current.coupons.map((c) => (c.code === code ? { ...c, used: true } : c)) });
};

export const saveRoomLayout = (layout) => {
    const current = getStorageData();
    const newData = { ...current, roomLayout: layout };
    setStorageData(newData);
};

export const updateAvatar = (avatarType) => {
    const current = getStorageData();
    const newData = { ...current, selectedAvatar: avatarType };
    setStorageData(newData);
};

export const updatePet = (petId) => {
    const current = getStorageData();
    const newData = { ...current, selectedPet: petId };
    setStorageData(newData);
};

export const buyFood = (price, count = 1) => {
    const current = getStorageData();
    if (current.coins < price) return false;
    const newData = {
        ...current,
        coins: current.coins - price,
        foodInventory: { snack: (current.foodInventory.snack || 0) + count }
    };
    setStorageData(newData);
    return true;
};

export const feedPet = (petId) => {
    const current = getStorageData();
    if (!current.foodInventory.snack || current.foodInventory.snack <= 0) return false;

    const newBuffs = { ...current.activeBuffs };
    const duration = 30 * 60 * 1000; // 30 minutes
    newBuffs[petId] = Date.now() + duration;

    const newData = {
        ...current,
        foodInventory: { snack: current.foodInventory.snack - 1 },
        activeBuffs: newBuffs
    };
    setStorageData(newData);

    // 펫 먹이주기 일일 퀘스트 달성 트리거
    completeDailyQuest('feedPet');

    return true;
};

export const getActiveMultiplier = () => {
    const current = getStorageData();
    const now = Date.now();
    let activeBuffCount = 0;

    const buffs = current.activeBuffs || {};
    Object.values(buffs).forEach(expiry => {
        if (expiry > now) activeBuffCount++;
    });
    // Base 1.0, each active pet gives +0.2 up to 2.0x max
    return Math.min(2.0, 1.0 + (activeBuffCount * 0.2));
};

export const updateLastLearned = (path, title) => {
    setStorageData({ ...getStorageData(), lastLearned: { path, title, timestamp: Date.now() } });
};

// --- Daily Quests & Retention Logic ---

export const checkDailyReset = () => {
    const current = getStorageData();
    const today = toDateKey();
    // Older saves hold "2026. 1. 5."
    const lastLogin = current.lastLoginDate?.match(/\d+/g).map((part) => part.padStart(2, '0')).join('-');
    if (lastLogin === today) return false;

    const daysSince = lastLogin ? Math.round((Date.parse(today) - Date.parse(lastLogin)) / 86400000) : null;
    setStorageData({
        ...current,
        lastLoginDate: today,
        streak: daysSince === 1 ? (current.streak || 0) + 1 : 1,
        dailyQuests: initialData.dailyQuests
    });
    return true;
};

const QUEST_REWARDS = { attendance: 10, study: 20, feedPet: 15 };

export const completeDailyQuest = (questId) => {
    // A child may open a learning page directly, without passing the home page
    checkDailyReset();
    const current = getStorageData();
    if (current.dailyQuests[questId]) return false;

    setStorageData({ ...current, dailyQuests: { ...current.dailyQuests, [questId]: true } });
    addCoins(QUEST_REWARDS[questId]);
    return true;
};
