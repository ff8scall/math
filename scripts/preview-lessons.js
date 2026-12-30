// Draws the frames and sample questions of lessons on one page and takes pictures of it:
// node scripts/preview-lessons.js grade/3/division/1 [more addresses]  ->  .preview/*.png
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { answerText } from '../src/lessons/ask.js';
import { makeItem } from '../src/lessons/build.js';
import { allLessons, loadLesson } from '../src/lessons/map.js';
import { fixParticles } from '../src/problems/index.js';

const BROWSERS = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
const FILLS = { none: 'none', white: 'white', soft: '#cfe0fb', mark: '#3b7adf', dark: '#333', a: '#f7c873', b: '#9fd3b4', c: '#f2b5b0', d: '#c9bdf0' };
const STROKES = { line: 'stroke="#333" stroke-width="1.5"', thin: 'stroke="#8b9099" stroke-width=".8"', bold: 'stroke="#333" stroke-width="3"', dash: 'stroke="#333" stroke-width="1.5" stroke-dasharray="5 4"', help: 'stroke="#c2410c" stroke-width="2.2" stroke-dasharray="6 4"' };
const esc = (text) => String(text ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const draw = (item) => {
    const look = `fill="${FILLS[item.fill] ?? 'none'}" ${STROKES[item.style] ?? ''}`;
    switch (item.t) {
        case 'line': return `<line x1="${item.x1}" y1="${item.y1}" x2="${item.x2}" y2="${item.y2}" ${look}/>`;
        case 'rect': return `<rect x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" ${look}/>`;
        case 'poly': return `<polygon points="${item.p.map((p) => p.join()).join(' ')}" ${look}/>`;
        case 'ellipse': return `<ellipse cx="${item.x}" cy="${item.y}" rx="${item.rx}" ry="${item.ry}" ${look}/>`;
        case 'path': return `<path d="${item.d}" ${look}/>`;
        case 'text': return `<text x="${item.x}" y="${item.y}" font-size="${item.size}" text-anchor="${item.anchor}" dominant-baseline="central" font-weight="${item.bold ? 700 : 500}" fill="${item.tone === 'help' ? '#c2410c' : '#202124'}">${esc(item.s)}</text>`;
        default: return '';
    }
};
const svg = (figure, more = []) => (figure?.items ? `<svg viewBox="0 0 ${figure.w} ${figure.h}" style="width:${Math.min(figure.px ?? 150, 320)}px">${[...figure.items, ...more].map(draw).join('')}</svg>` : '');
const card = (head, body) => `<div class="card"><b>${head}</b>${body}</div>`;
const showItem = (head, item) => {
    const { problem } = item;
    const figure = item.tap ? item.tap.pic(item.tap.n) : item.slide ? item.slide.pic(problem.solution) : problem.figure;
    return card(head, `${item.say ? `<i>${esc(item.say)}</i>` : ''}<p>${esc(item.q)}</p>${item.eq ? `<p class="eq">${esc(item.eq)}</p>` : ''}${svg(figure)}${figure.help ? `<small>help</small>${svg(figure, figure.help)}` : ''}
        ${problem.choices ? `<div class="choices">${problem.choices.map((choice) => (typeof choice === 'object' ? `<span>${choice.label}${svg(choice)}</span>` : `<span>${esc(choice)}</span>`)).join('')}</div>` : ''}<p class="answer">${problem.input}: ${esc(answerText(item) ?? JSON.stringify(problem.solution))}</p><small>${esc(item.exp)}</small>`);
};

// Git Bash turns /grade/3 into a Windows path, so only the part from "grade/" on counts
const wanted = process.argv.slice(2).map((address) => address.replace(/^.*?grade\//, '/grade/'));
const out = path.resolve('.preview');
fs.mkdirSync(out, { recursive: true });
const browser = BROWSERS.find((file) => fs.existsSync(file));
for (const { key, title, goal } of allLessons.filter(({ key: one }) => wanted.some((address) => one === address || one.startsWith(`${address}/`)))) {
    const lesson = await loadLesson(key);
    const cards = [
        ...lesson.warm.map((ask) => showItem('떠올리기', makeItem(typeof ask === 'function' ? ask : () => ask, 5))),
        showItem('해 보기', makeItem(typeof lesson.explore === 'function' ? lesson.explore : () => lesson.explore, 5)),
        ...lesson.show.map((frame, i) => card(`알아보기 ${i + 1}`, `<i>${esc(fixParticles(frame.say))}</i>${svg(frame.pic)}${frame.eq ? `<p class="eq">${esc(frame.eq)}</p>` : ''}`)),
        ...lesson.make.flatMap((make, m) => [11, 222, 3333].flatMap((seed) => {
            const item = makeItem(make, seed);
            return [showItem(`문제 ${m + 1}`, item), ...(seed === 11 ? item.steps.map((step, i) => showItem(`문제 ${m + 1} 쪼개기 ${i + 1}`, step)) : [])];
        })),
    ];
    const html = `<!doctype html><meta charset="utf-8"><style>body{margin:12px;font:14px/1.45 'Malgun Gothic',sans-serif;width:1376px;word-break:keep-all}h1{font-size:18px}.all{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start}.card{width:336px;box-sizing:border-box;padding:8px;border:1px solid #bbb;border-radius:8px}.card b{color:#1a56b0}i{display:block}p{margin:3px 0;font-weight:700}.eq{color:#174ea6;font-size:18px;white-space:pre-wrap}.answer{color:#0d652d}svg{display:block;max-width:100%;overflow:visible}.choices{display:flex;flex-wrap:wrap;gap:4px}.choices svg{max-width:138px}.choices span{border:1px solid #999;border-radius:6px;padding:2px 8px}</style><h1>${key} ${esc(title)} / ${esc(goal)} / ${esc(lesson.remember)}</h1><div class="all">${cards.join('')}</div>`;
    const name = key.slice(7).replace(/\//g, '-');
    fs.writeFileSync(path.join(out, `${name}.html`), html);
    if (browser) execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${path.join(out, `profile-${process.pid}`)}`, '--window-size=1400,3000', `--screenshot=${path.join(out, `${name}.png`)}`, pathToFileURL(path.join(out, `${name}.html`)).href], { stdio: 'ignore' });
    console.log(path.join(out, `${name}.png`));
}
fs.rmSync(path.join(out, `profile-${process.pid}`), { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
