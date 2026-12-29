// Runs the parts of check-problems.js side by side: `npm run check`.
import { spawn } from 'node:child_process';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./check-problems.js', import.meta.url));
const run = (part) => new Promise((resolve) => {
    const child = spawn(process.execPath, [script, part], { stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    child.stdout.on('data', (data) => { output += data; });
    child.stderr.on('data', (data) => { output += data; });
    child.on('close', (code) => {
        console.log(`[${part === 'base' ? 'words, quizzes, calculations' : `pictures of grade ${part}`}] ${output.trim()}`);
        resolve(code === 0);
    });
});

const results = await Promise.all(['base', '1', '2', '3', '4', '5', '6'].map(run));
process.exit(results.every(Boolean) ? 0 : 1);
