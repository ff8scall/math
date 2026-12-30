// Runs the parts of check-problems.js and check-lessons.js side by side: `npm run check`.
import { spawn } from 'node:child_process';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const file = (name) => fileURLToPath(new URL(name, import.meta.url));
const run = (part, script = file('./check-problems.js'), title = part === 'base' ? 'words, quizzes, calculations' : `pictures of grade ${part}`) => new Promise((resolve) => {
    const child = spawn(process.execPath, [script, part], { stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    child.stdout.on('data', (data) => { output += data; });
    child.stderr.on('data', (data) => { output += data; });
    child.on('close', (code) => {
        console.log(`[${title}] ${output.trim()}`);
        resolve(code === 0);
    });
});

const results = await Promise.all([
    ...['base', '1', '2', '3', '4', '5', '6'].map((part) => run(part)),
    ...['1', '2', '3', '4', '5', '6'].map((grade) => run(grade, file('./check-lessons.js'), `lessons of grade ${grade}`)),
]);
process.exit(results.every(Boolean) ? 0 : 1);
