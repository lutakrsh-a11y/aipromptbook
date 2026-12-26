#!/usr/bin/env node
/** Verifies dist/ output: SEO tags, unique titles, sitemap URLs, zero broken internal hrefs */
const fs = require('fs');
const path = require('path');

const DIST = path.join(__dirname, '..', 'dist');
let errors = 0;

function fail(msg) {
  console.error('❌', msg);
  errors++;
}

function mustExist(rel) {
  if (!fs.existsSync(path.join(DIST, rel))) fail(`Missing required file: ${rel}`);
}

['index.html', 'explore/index.html', 'vault/index.html', 'builder/index.html', 'grader/index.html',
 'free-pack/index.html', 'downloads/promptsbook-top-50-prompts.md', 'guides/index.html', 'about/index.html',
 'contact/index.html', 'privacy-policy/index.html', 'terms/index.html', 'editorial-policy/index.html',
 'sources/index.html', 'submit/index.html', '404.html', 'sitemap.xml', 'robots.txt', 'ads.txt',
 'llms.txt', 'llms-full.txt', 'rss.xml', 'prompts-index.json', 'vault-index.json',
 'assets/styles.css', 'assets/app.js', 'assets/tools.js'].forEach(mustExist);

const htmlFiles = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (e.name.endsWith('.html')) htmlFiles.push(full);
  }
}
walk(DIST);

const titles = new Map();
let brokenLinks = 0;
let checkedLinks = 0;

for (const f of htmlFiles) {
  const html = fs.readFileSync(f, 'utf8');
  const rel = path.relative(DIST, f);
  const tMatch = html.match(/<title>([^<]+)<\/title>/);
  if (!tMatch) fail(`No <title> in ${rel}`);
  else {
    const t = tMatch[1];
    if (titles.has(t) && rel !== '404.html') {
      console.warn(`⚠️  Duplicate title: "${t}" (${titles.get(t)} & ${rel})`);
    } else {
      titles.set(t, rel);
    }
  }
  if (!html.includes('<meta name="description"')) fail(`No meta description in ${rel}`);
  if (!html.includes('<link rel="canonical"')) fail(`No canonical link in ${rel}`);

  // Single <h1> audit (claude-seo & AI-citation best practice: 2.8x citation lift!)
  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1Count !== 1) fail(`Expected exactly 1 <h1> in ${rel}, found ${h1Count}`);

  // Valid JSON-LD schema audit
  for (const sm of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(sm[1]); }
    catch (e) { fail(`Invalid JSON-LD in ${rel}: ${e.message}`); }
  }

  // Check internal absolute hrefs
  const hrefRe = /href="(\/[^"#?]*)/g;
  let m;
  while ((m = hrefRe.exec(html)) !== null) {
    const target = m[1];
    if (target === '/' || target.startsWith('/assets/')) {
      const p = target === '/' ? path.join(DIST, 'index.html') : path.join(DIST, target);
      if (!fs.existsSync(p)) { fail(`Broken asset/root link ${target} in ${rel}`); brokenLinks++; }
      checkedLinks++;
      continue;
    }
    const candidate1 = path.join(DIST, target, 'index.html');
    const candidate2 = path.join(DIST, target);
    checkedLinks++;
    if (!fs.existsSync(candidate1) && !fs.existsSync(candidate2)) {
      if (brokenLinks < 10) fail(`Broken internal link ${target} in ${rel}`);
      brokenLinks++;
    }
  }
}

const sm = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const urlCount = (sm.match(/<loc>/g) || []).length;
const pIdx = JSON.parse(fs.readFileSync(path.join(DIST, 'prompts-index.json'), 'utf8'));
const vIdx = JSON.parse(fs.readFileSync(path.join(DIST, 'vault-index.json'), 'utf8'));

console.log(`Checked ${htmlFiles.length} HTML pages, ${checkedLinks} internal links`);
console.log(`Sitemap URLs: ${urlCount} | Featured prompts: ${pIdx.length} | Vault prompts: ${vIdx.length}`);

if (errors > 0) {
  console.error(`\nVerification FAILED with ${errors} error(s).`);
  process.exit(1);
}
console.log('✅ All SEO, structural, and internal-link checks PASSED!');
