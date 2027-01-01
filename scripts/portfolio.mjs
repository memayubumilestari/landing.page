// Run from the repository with Node 18+ to build a story from project.json or register an existing page:
// node scripts/portfolio.mjs /path/to/project.json
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../portfolio/', import.meta.url));
const input = process.argv[2];
const project = JSON.parse(readFileSync(input, 'utf8'));
const {slug,title,meta,cover,alt,type,activities} = project;
if (![slug, title, meta, cover, alt].every(value => typeof value === 'string' && value.trim())
    || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)
    || !/^[a-zA-Z0-9_-]+\.(png|jpe?g|webp)$/i.test(cover)) {
  throw Error('Check slug, title, meta, cover and alt in project.json');
}

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<','&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const image = readFileSync(join(dirname(input), cover));
const extension = cover.split('.').pop().toLowerCase().replace(/^jpg$/, 'jpeg');
const file = join(root, 'index.html');
const html = readFileSync(file, 'utf8');
const consultant = type === 'consultant';
const group = consultant ? 'CONSULTANTS' : 'CASES';
const start = '<!-- '+group+':START -->';
const end = '<!-- '+group+':END -->';
if (html.split(start).length !== 2 || html.split(end).length !== 2 || html.indexOf(start) > html.indexOf(end)) {
  throw Error('Check portfolio markers');
}
const card = `    <article class="story" data-project="${slug}">
      <img loading="lazy" src="./${slug}/cover.${extension}" alt="${escape(alt)}">
      <div>
        <p>${consultant ? "Featured consultant case study · " : ""}${escape(meta)}</p>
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
    ? consultant ? '\n'+card+existing : existing.replace('</h2>', () => '</h2>\n' + card)
    : consultant ? '\n'+card+'\n    ' : '\n    <h2>Featured projects</h2>\n' + card + '\n  ';
function save(target, data) {
  const temp = target + '.' + process.pid + '.tmp';
  writeFileSync(temp, data, {flag:'wx'});
  renameSync(temp, target);
}
const page = join(root,slug,'index.html');
if (activities) {
  if (!['consultant','project'].includes(type) || !activities.length) throw Error('Check attribution and activities');
  const coverFocus = ['left','center','right'].includes(project.coverFocus) ? ' focus-'+project.coverFocus : '';
  const coverRatio = ['square','portrait'].includes(project.coverRatio) ? ' crop-'+project.coverRatio : '';
  const header = html.split('<main')[0].replaceAll('../','../../')
    .replaceAll('href="#top"','href="../"')
    .replace(/<title>.*?<\/title>/,'<title>'+escape(title)+' | Membumi</title>')
    .replace(/<meta name="description".*?>/,'<meta name="description" content="'+escape(project.intro)+'">')
    .replace('href="./portfolio.css"','href="../portfolio.css"')
    .replace('</head>','<link rel="stylesheet" href="../case.css">\n</head>');
  const footer = html.slice(html.indexOf('</main>')).replaceAll('../','../../');
  const cards = activities.map(([label,heading,body,src,description])=>{
    if (!/^[\w-]+\.(png|jpe?g|webp)$/i.test(src) || !existsSync(join(root,slug,src))) throw Error('Missing activity image');
    return `<article><img src="${src}" alt="${escape(description)}"><div><strong>${escape(label)}</strong><h3>${escape(heading)}</h3><p>${escape(body)}</p></div></article>`;
  });
  save(page,`${header}<main class="wrap portfolio case">
<a href="../#${consultant?'experience':'top'}">← Portfolio</a>
<section class="opening"><div><strong>${consultant?'Consultant experience':'Membumi project'}</strong>
<h1>${escape(title).replace(': ','<br>')}</h1><p>${escape(meta)}</p>
<a href="#stories">Explore the activities ↓</a></div>
<img class="overview${coverFocus}${coverRatio}" src="cover.${extension}" alt="${escape(alt)}"></section>
<div class="context"><p>${escape(project.intro)}</p><div><h2>${consultant?'The consultant’s role':'Our role'}</h2><p>${escape(project.role)}</p></div></div>
<section id="stories"><h2>${escape(project.activityTitle || 'Program activities')}</h2>
<div class="activities${project.activityMode === 'always-open' ? ' always-open' : ''}">${cards.join("")}</div></section>
<script defer src="../case.js"></script>
<section class="closing" aria-labelledby="closing-title"><div class="brand-plaque"><img src="../../assets/logo-full-white.png" alt="Membumi — Memayu Bumi Lestari"></div><div><h2 id="closing-title">Where Change Begins</h2><p>${escape(project.reflection)}</p>
<a class="portfolio-button" href="../../#contact">Start a conversation <span aria-hidden="true">→</span></a></div></section>
${footer}`);
} else if (!existsSync(page)) throw Error('Missing project detail page');

save(join(root, slug, 'cover.' + extension), image);
save(file, html.replace(start + existing + end, () => start + updated + end));

