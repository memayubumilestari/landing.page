// Run from the repository with Node 18+ after copying the approved detail page:
// node scripts/portfolio.mjs /path/to/project.json
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../portfolio/', import.meta.url));
const input = process.argv[2];
const { slug, title, meta, cover, alt } = JSON.parse(readFileSync(input, 'utf8'));
if (![slug, title, meta, cover, alt].every(value => typeof value === 'string' && value.trim())
    || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)
    || !/^[a-zA-Z0-9_-]+\.(png|jpe?g|webp)$/i.test(cover)) {
  throw Error('Check slug, title, meta, cover and alt in project.json');
}
if (!existsSync(join(root, slug, 'index.html'))) throw Error('Missing project detail page');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<','&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const image = readFileSync(join(dirname(input), cover));
const extension = cover.split('.').pop().toLowerCase().replace(/^jpg$/, 'jpeg');
const file = join(root, 'index.html');
const html = readFileSync(file, 'utf8');
const start = '<!-- CASES:START -->';
const end = '<!-- CASES:END -->';
if (html.split(start).length !== 2 || html.split(end).length !== 2 || html.indexOf(start) > html.indexOf(end)) {
  throw Error('Check portfolio markers');
}
const card = `    <article class="story" data-project="${slug}">
      <img loading="lazy" src="./${slug}/cover.${extension}" alt="${escape(alt)}">
      <div>
        <p>${escape(meta)}</p>
        <h3>${escape(title)}</h3>
        <a href="./${slug}/" aria-label="Read case study: ${escape(title)}">Read case study →</a>
      </div>
    </article>`;
const existing = html.slice(html.indexOf(start) + start.length, html.indexOf(end));
const previous = new RegExp('    <article class="story" data-project="' + slug + '">[\\s\\S]*?</article>', 'g');
const matches = existing.match(previous) || [];
if (matches.length > 1) throw Error('Duplicate project');
const updated = matches.length
  ? existing.replace(previous, () => card)
  : existing.trim()
    ? existing.replace('</h2>', () => '</h2>\n' + card)
    : '\n    <h2>Case studies</h2>\n' + card + '\n  ';
function save(target, data) {
  const temp = target + '.' + process.pid + '.tmp';
  writeFileSync(temp, data, {flag:'wx'});
  renameSync(temp, target);
}
save(join(root, slug, 'cover.' + extension), image);
save(file, html.replace(start + existing + end, () => start + updated + end));
