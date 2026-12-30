// Lists every sentence of the lessons that never changes: these can be recorded once.
// node scripts/voice-lines.js → .voice/lines.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { FIXED_LINES } from '../src/components/lesson/lines.js';
import { allLessons, loadLesson } from '../src/lessons/map.js';
import { fixParticles } from '../src/problems/index.js';
import { toItem } from '../src/lessons/ask.js';
import { toSpeech } from '../src/utils/speech.js';
import { voiceKey } from '../src/utils/voiceKey.js';
import { toSpoken } from './spoken-korean.js';

const lines = new Map();
const add = (text, grade) => {
    if (typeof text !== 'string' || !text.trim()) return;
    const said = toSpeech(fixParticles(text));
    const key = voiceKey(said);
    const old = lines.get(key);
    if (old && old.said !== said) throw new Error(`Two sentences share a key: ${said} / ${old.said}`);
    if (!old) lines.set(key, { key, grade, said, spoken: toSpoken(said) });
};
const addAsk = (ask, grade) => {
    if (!ask || typeof ask === 'function') return;
    const item = toItem(ask);
    [item.say, item.q, item.exp, ...(typeof ask.why === 'object' ? Object.values(ask.why) : [])].forEach((text) => add(text, grade));
    (ask.steps ?? []).forEach((step) => addAsk(step, grade));
};

FIXED_LINES.forEach((text) => add(text, 0));
for (const lesson of allLessons) {
    const content = await loadLesson(lesson.key);
    content.show.forEach((frame) => add(frame.say, lesson.unit.grade));
    [content.explore, ...content.warm].forEach((ask) => addAsk(ask, lesson.unit.grade));
}
mkdirSync('.voice', { recursive: true });
const list = [...lines.values()];
writeFileSync('.voice/lines.json', JSON.stringify(list, null, 1));
console.log(`${list.length} sentences, ${list.reduce((sum, line) => sum + line.spoken.length, 0)} letters`);
