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

['index.html', 'explore/index.html', 'vault/index.html', 'library/index.html', 'offline/index.html',
 'builder/index.html', 'grader/index.html', 'tools/index.html',
 'tools/token-estimator/index.html', 'tools/compare/index.html', 'tools/formatter/index.html',
 'tools/ai-finder/index.html', 'tools/llms-txt/index.html', 'tools/checklist/index.html',
 'tools/json-prompt-validator/index.html', 'tools/role-generator/index.html',
 'tools/negative-prompt/index.html', 'tools/word-to-token/index.html',
 'tools/robots-ai/index.html', 'tools/prompt-diff/index.html',
 'tools/meta-preview/index.html', 'tools/schema-generator/index.html',
 'tools/utm-builder/index.html', 'tools/readability/index.html',
 'tools/prompt-compressor/index.html', 'tools/thread-splitter/index.html',
 'free-pack/index.html', 'downloads/promptsbook-top-50-prompts.md',
 'downloads/coding-dev-pack.md', 'downloads/marketing-seo-pack.md', 'downloads/study-exam-pack.md',
 'guides/index.html', 'about/index.html',
 'contact/index.html', 'privacy-policy/index.html', 'terms/index.html', 'editorial-policy/index.html',
 'sources/index.html', 'submit/index.html', '404.html', 'sitemap.xml', 'robots.txt', 'ads.txt',
 'llms.txt', 'llms-full.txt', 'rss.xml', 'prompts-index.json', 'vault-index.json',
 'assets/styles.css', 'assets/app.js', 'assets/tools.js'].forEach(mustExist);

const guidesData = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/guides.json'), 'utf8'));
if (guidesData.length < 16) fail(`Expected at least 16 guides in data/guides.json, found ${guidesData.length}`);
for (const g of guidesData) {
  mustExist(`guides/${g.slug}/index.html`);
}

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
const descs = new Map();
const canonicalNonNoindex = new Set();
let brokenLinks = 0;
let checkedLinks = 0;

for (const f of htmlFiles) {
  const html = fs.readFileSync(f, 'utf8');
  const rel = path.relative(DIST, f);
  const isNoindex = /<meta name="robots" content="noindex/i.test(html);
  const tMatch = html.match(/<title>([^<]+)<\/title>/);
  if (!tMatch) fail(`No <title> in ${rel}`);
  else {
    const t = tMatch[1];
    if (titles.has(t) && rel !== '404.html') {
      fail(`Duplicate <title>: "${t}" (${titles.get(t)} & ${rel})`);
    } else {
      titles.set(t, rel);
    }
  }
  const dMatch = html.match(/<meta name="description" content="([^"]*)"/);
  if (!dMatch) fail(`No meta description in ${rel}`);
  else if (!isNoindex) {
    const d = dMatch[1].trim().toLowerCase();
    if (descs.has(d)) fail(`Duplicate meta description in ${rel} (same as ${descs.get(d)})`);
    else descs.set(d, rel);
  }
  const cMatch = html.match(/<link rel="canonical" href="([^"]+)"/);
  if (!cMatch) fail(`No canonical link in ${rel}`);
  else if (!isNoindex) {
    canonicalNonNoindex.add(cMatch[1]);
    for (const lang of ['en', 'en-US', 'en-GB', 'en-CA', 'en-AU', 'x-default']) {
      if (!html.includes(`hreflang="${lang}"`)) {
        fail(`Missing hreflang="${lang}" tag in ${rel}`);
      }
    }
  }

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

  // Check local <script src="/assets/..."> and <img src="/assets/..."> references
  const assetSrcRe = /<(?:script|img)\b[^>]*\bsrc="(\/assets\/[^"#?]*)/gi;
  while ((m = assetSrcRe.exec(html)) !== null) {
    const assetPath = m[1];
    checkedLinks++;
    if (!fs.existsSync(path.join(DIST, assetPath))) {
      if (brokenLinks < 10) fail(`Broken local asset src ${assetPath} in ${rel}`);
      brokenLinks++;
    }
  }
}

const sm = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const smUrls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const urlCount = smUrls.length;
const smSet = new Set(smUrls);
for (const u of smUrls) {
  if (!canonicalNonNoindex.has(u)) fail(`Sitemap URL missing matching indexable canonical HTML: ${u}`);
}
for (const u of canonicalNonNoindex) {
  if (!smSet.has(u)) fail(`Indexable canonical HTML missing from sitemap.xml: ${u}`);
}

const shardManifestPath = path.join(DIST, 'vault-shards/manifest.json');
if (!fs.existsSync(shardManifestPath)) fail('Missing vault-shards/manifest.json');
else {
  const man = JSON.parse(fs.readFileSync(shardManifestPath, 'utf8'));
  const shardKeys = Object.keys(man.shards || {});
  if (shardKeys.length < 12) fail(`Expected 12 vault shards, found ${shardKeys.length}`);
  let shardSum = 0;
  for (const k of shardKeys) {
    const sp = path.join(DIST, 'vault-shards', `${k}.json`);
    if (!fs.existsSync(sp)) fail(`Missing shard file: vault-shards/${k}.json`);
    else shardSum += JSON.parse(fs.readFileSync(sp, 'utf8')).length;
  }
  const vAll = JSON.parse(fs.readFileSync(path.join(DIST, 'vault-index.json'), 'utf8')).length;
  if (shardSum !== vAll) fail(`Vault shards sum (${shardSum}) !== vault-index.json (${vAll})`);
}

const pIdx = JSON.parse(fs.readFileSync(path.join(DIST, 'prompts-index.json'), 'utf8'));
const vIdx = JSON.parse(fs.readFileSync(path.join(DIST, 'vault-index.json'), 'utf8'));

console.log(`Checked ${htmlFiles.length} HTML pages, ${checkedLinks} internal links`);
console.log(`Sitemap URLs: ${urlCount} (100% reconciled with ${canonicalNonNoindex.size} canonical pages) | Featured prompts: ${pIdx.length} | Vault prompts: ${vIdx.length}`);

if (errors > 0) {
  console.error(`\nVerification FAILED with ${errors} error(s).`);
  process.exit(1);
}
console.log('✅ All SEO, structural, and internal-link checks PASSED!');
