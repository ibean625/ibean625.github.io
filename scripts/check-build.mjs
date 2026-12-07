import { readFile, access, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../dist/', import.meta.url);
const path = 'index.html';
const html = await readFile(new URL(path, root), 'utf8');
assert.ok(html.includes('lang="en"'), `${path}: English homepage`);
assert.ok(html.includes('embodied intelligence'), `${path}: research focus`);
assert.ok(!html.includes('site-language') && !html.includes('data-cv-language'), `${path}: homepage and CV have no language switch`);
assert.ok(html.includes('data-src="/assets/cv/previews/en.webp"'), `${path}: English CV preview is available`);
await access(new URL('assets/cv/previews/en.webp', root));
const oldHome = await readFile(new URL('zh/index.html', root), 'utf8');
assert.ok(oldHome.includes('content="0;url=/"') && oldHome.includes('content="noindex"'), 'Old Chinese homepage redirects to English');
await access(new URL('_astro/HomePage.DMT2X0wD.css', root));
await assert.rejects(access(new URL('assets/cv/zh/chenxi_han_cv_zh.pdf', root)), { code: 'ENOENT' });
await assert.rejects(access(new URL('assets/cv/previews/zh.webp', root)), { code: 'ENOENT' });
assert.ok(html.includes('arXiv'), `${path}: correct PRIOR status`);
assert.ok(!html.includes('Mira Latticewell') && !html.includes('Fictional'), `${path}: no template sample content`);
assert.ok(!html.includes('under review'), `${path}: no outdated submission status`);
assert.ok(!html.includes('id="research"') && !html.includes('project-grid'), `${path}: no duplicate research section`);
assert.ok(!html.includes('id="contact"') && !html.includes('class="honors"') && !html.includes('service-note'), `${path}: no contact, honors, or service section`);
assert.ok(!html.includes('id="experience"') && !html.includes('#experience'), `${path}: no removed experience section or navigation`);
for (const id of ['about', 'publications', 'message']) {
  assert.ok(html.includes(`id="${id}"`), `${path}: section ${id}`);
}
const papers = [...html.matchAll(/<li class="publication"[\s\S]*?<\/li>/g)];
assert.ok(papers.length > 0, `${path}: publication list is present`);
for (const [paper] of papers) {
  assert.equal((paper.match(/<img\b/g) ?? []).length, 1, `${path}: each publication has one figure`);
}
assert.ok(html.includes('id="media-dialog"'), `${path}: accessible media preview is present`);
assert.ok(html.includes('id="cv-dialog"') && html.includes('data-open-cv'), `${path}: CV opens in an in-page viewer`);
assert.ok(!/class="[^"]*menu-toggle/.test(html), `${path}: no hamburger menu`);
assert.ok(/<form[^>]+class="message-form"[^>]+method="POST"/.test(html), `${path}: message form posts to the mail service`);
assert.ok(html.includes('id="message-dialog"') && html.includes('data-open-message'), `${path}: message form opens on demand`);
assert.ok(html.includes('data-letter-envelope') && html.includes('data-letter-dock'), `${path}: continuous envelope animation`);
assert.ok(html.includes('enctype="multipart/form-data"') && html.includes('data-attachment-input'), `${path}: attachments supported`);
assert.ok(!html.includes('name="subject"'), `${path}: no subject field`);
for (const name of ['contact', 'message']) {
  assert.ok(new RegExp(`<[^>]+name="${name}"[^>]+required`).test(html), `${path}: required message field ${name}`);
}
for (const [video] of html.matchAll(/<video\b[^>]*>/g)) {
  assert.ok(!/\ssrc=/.test(video) && video.includes('preload="none"'), `${path}: videos load only after interaction`);
}
const urls = [...html.matchAll(/(?:src|href)="(\/[^"#?]*)/g)].map(match => decodeURI(match[1]));
for (const url of new Set(urls)) {
  const relative = url.replace(/^\//, '');
  await access(new URL(relative.endsWith('/') ? `${relative}index.html` : relative, root));
}
async function checkPublicFiles(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await checkPublicFiles(path);
    else assert.ok(!/\.(tex|docx|cls|py)$/i.test(entry.name), `Non-public source must not be published: ${path}`);
  }
}
await checkPublicFiles(fileURLToPath(root));
await access(new URL('letter-receipt/index.html', root));
console.log('PASS: English homepage and CV, legacy redirect, section links, local assets, and public-file boundaries.');
