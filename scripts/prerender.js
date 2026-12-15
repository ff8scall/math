import process from 'node:process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { seoData, hiddenPages } from '../src/data/seoData.js';

// Runs after the client and SSR builds. Writes one complete HTML file per route
// (title, meta, canonical, JSON-LD and body text) so crawlers do not need JavaScript.
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SSR_DIR = path.join(ROOT, 'dist-ssr');
const HEAD_MARKER = '<!--app-head-->';
const ROOT_MARKER = '<div id="root"></div>';

const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
for (const marker of [HEAD_MARKER, ROOT_MARKER]) {
    if (!template.includes(marker)) throw new Error(`Prerender marker missing from index.html: ${marker}`);
}

const { renderPage } = await import(pathToFileURL(path.join(SSR_DIR, 'entry-server.js')));

// Pages show random problems. The same seed for the same address keeps the HTML
// stable, so a page only changes when its content does.
const seedRandom = (text) => {
    let state = [...text].reduce((hash, letter) => Math.imul(hash ^ letter.charCodeAt(0), 16777619) >>> 0, 2166136261);
    Math.random = () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = Math.imul(state ^ (state >>> 15), state | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

const buildPage = async (url) => {
    seedRandom(url);
    const { html, head } = await renderPage(url);
    // Entrance animations start at opacity 0, which would hide text until JS runs
    const body = html.replace(/opacity:0(?=[;"])/g, 'opacity:1');
    return template
        .replace(HEAD_MARKER, () => head)
        .replace(ROOT_MARKER, () => `<div id="root">${body}</div>`);
};

const seenTitles = new Map();
const problems = [];

const check = (route, page) => {
    const title = page.match(/<title[^>]*>([^<]+)<\/title>/)?.[1];
    if (!title) problems.push(`${route.path}: no title`);
    if (!route.description) problems.push(`${route.path}: no description`);
    if (!/<h1[\s>]/.test(page)) problems.push(`${route.path}: no h1`);
    if (!route.canonical && title) {
        if (seenTitles.has(title)) problems.push(`${route.path}: same title as ${seenTitles.get(title)}`);
        seenTitles.set(title, route.path);
    }
    // NotFound means the route in seoData has no matching <Route>
    if (page.includes('찾으시는 페이지가 없어요')) problems.push(`${route.path}: renders the 404 page`);
};

for (const route of [...seoData, ...hiddenPages]) {
    const page = await buildPage(route.path);
    if (!route.noindex) check(route, page);

    const file = path.join(DIST, route.path, 'index.html');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, page);
}
fs.writeFileSync(path.join(DIST, '404.html'), await buildPage('/404'));

// Fail the build instead of silently shipping empty pages again
if (problems.length > 0) {
    console.error(`❌ Prerender check failed:\n${problems.join('\n')}`);
    process.exit(1);
}

fs.rmSync(SSR_DIR, { recursive: true, force: true });
console.log(`✅ Prerendered ${seoData.length + hiddenPages.length} pages and 404.html`);
process.exit(0);
