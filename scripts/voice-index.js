// After recording: lists the recordings the lessons use and removes those no sentence needs any more.
// node scripts/voice-lines.js && python .voice/make.py && node scripts/voice-index.js
import process from 'node:process';
import { readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';

const FOLDER = 'public/voice';
const wanted = new Set(JSON.parse(readFileSync('.voice/lines.json', 'utf8')).map((line) => line.key));
const files = readdirSync(FOLDER).filter((name) => name.endsWith('.m4a')).map((name) => name.slice(0, -4));
const extra = process.argv.includes('--keep') ? [] : files.filter((key) => !wanted.has(key));
extra.forEach((key) => unlinkSync(`${FOLDER}/${key}.m4a`));
const keys = files.filter((key) => wanted.has(key)).sort();
writeFileSync(`${FOLDER}/index.json`, JSON.stringify(keys));
console.log(`${keys.length} of ${wanted.size} sentences recorded, ${extra.length} old files removed`);
