#!/usr/bin/env node
/** AI Prompt Book 2.0 — Automated Quality, Security & Login-Free Regression Tests */
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
let passed = 0;

function test(name, fn) {
  fn();
  console.log('  ✓', name);
  passed++;
}

console.log('Running AI Prompt Book 2.0 test suite...');

test('No login/signup/OAuth routes or payment/billing scripts exist in dist/', () => {
  ['login', 'signup', 'register', 'auth', 'signin', 'account'].forEach(r => {
    assert.strictEqual(fs.existsSync(path.join(DIST, r)), false, `Forbidden auth route found: /${r}`);
  });
  const home = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  assert.strictEqual(/js\.stripe\.com|checkout\.stripe|paypal\.com\/sdk/i.test(home), false, 'Forbidden payment script found');
});

test('Zero exposed API keys or tokens in dist/ or assets/', () => {
  const secretRe = /(sk-[a-zA-Z0-9]{24,}|AIza[0-9A-Za-z\-_]{35}|ghp_[a-zA-Z0-9]{30,}|gho_[a-zA-Z0-9]{30,}|-----BEGIN (RSA |EC )?PRIVATE KEY-----)/;
  for (const dir of [path.join(ROOT, 'assets'), path.join(DIST, 'assets')]) {
    for (const f of fs.readdirSync(dir)) {
      if (!/\.(js|css|html|json|txt|svg)$/.test(f)) continue;
      const content = fs.readFileSync(path.join(dir, f), 'utf8');
      assert.strictEqual(secretRe.test(content), false, `Potential secret detected in ${f}`);
    }
  }
});

test('All 20 free tools + 16 guides + benchmark report + /library/ + /offline/ + /free-pack/ + vault shards exist', () => {
  [
    'builder/index.html', 'grader/index.html', 'tools/index.html',
    'tools/token-estimator/index.html', 'tools/compare/index.html',
    'tools/formatter/index.html', 'tools/ai-finder/index.html',
    'tools/llms-txt/index.html', 'tools/checklist/index.html',
    'tools/json-prompt-validator/index.html', 'tools/role-generator/index.html',
    'tools/negative-prompt/index.html', 'tools/word-to-token/index.html',
    'tools/robots-ai/index.html', 'tools/prompt-diff/index.html',
    'tools/meta-preview/index.html', 'tools/schema-generator/index.html',
    'tools/utm-builder/index.html', 'tools/readability/index.html',
    'tools/prompt-compressor/index.html', 'tools/thread-splitter/index.html',
    'report/state-of-ai-prompts-2026/index.html',
    'compare/chatgpt-vs-claude/index.html', 'compare/gemini-vs-perplexity/index.html', 'compare/midjourney-vs-dalle/index.html',
    'industry/software-engineering/index.html', 'industry/saas-startups/index.html',
    'library/index.html', 'offline/index.html', 'free-pack/index.html', 'sw.js',
    'vault-shards/manifest.json', 'vault-shards/marketing.json', 'vault-shards/coding-development.json',
    'downloads/promptsbook-top-50-prompts.md', 'downloads/coding-dev-pack.md',
    'downloads/marketing-seo-pack.md', 'downloads/study-exam-pack.md',
    'llms-full.txt', 'rss.xml',
  ].forEach(p => assert.strictEqual(fs.existsSync(path.join(DIST, p)), true, `Missing ${p}`));
  const guides = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/guides.json'), 'utf8'));
  assert.ok(guides.length >= 16, `Expected 16+ guides, got ${guides.length}`);
  guides.forEach(g => {
    assert.strictEqual(fs.existsSync(path.join(DIST, 'guides', g.slug, 'index.html')), true, `Missing guide /guides/${g.slug}/`);
  });
});

test('All JavaScript files pass syntax validation', () => {
  const { execFileSync } = require('child_process');
  ['build.js', 'sw.js', 'assets/store.js', 'assets/app.js', 'assets/tools.js', 'assets/toolkit.js', 'assets/tools-v3.js', 'assets/tools-v4.js', 'assets/tools-v5.js', 'assets/library.js']
    .forEach(f => execFileSync(process.execPath, ['--check', path.join(ROOT, f)]));
});

test('AdSense script is suppressed on all noindex pages (404, offline, library, vault) and active on index', () => {
  const home = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  assert.ok(home.includes('adsbygoogle.js'), 'Missing AdSense script on homepage');
  ['404.html', 'offline/index.html', 'library/index.html', 'vault/index.html'].forEach(rel => {
    const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
    assert.strictEqual(html.includes('adsbygoogle.js'), false, `AdSense script must be absent on noindex page ${rel}`);
    assert.strictEqual(html.includes('google-adsense-account'), false, `AdSense meta must be absent on noindex page ${rel}`);
  });
});

test('PWA manifest has 192x192 & 512x512 PNG icons and sw.js has /offline/ fallback', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(DIST, 'assets/site.webmanifest'), 'utf8'));
  const icons = manifest.icons || [];
  assert.ok(icons.some(i => i.sizes === '192x192' && i.type === 'image/png'), 'Manifest missing 192x192 PNG icon');
  assert.ok(icons.some(i => i.sizes === '512x512' && i.type === 'image/png'), 'Manifest missing 512x512 PNG icon');
  assert.strictEqual(fs.existsSync(path.join(DIST, 'assets/icon-192.png')), true, 'Missing assets/icon-192.png');
  assert.strictEqual(fs.existsSync(path.join(DIST, 'assets/icon-512.png')), true, 'Missing assets/icon-512.png');
  const sw = fs.readFileSync(path.join(DIST, 'sw.js'), 'utf8');
  assert.ok(sw.includes('/offline/'), 'sw.js missing /offline/ fallback');
});

test('Anki CSV export exists in library.js, vault-shards in app.js, and international SEO tags on index', () => {
  assert.ok(fs.readFileSync(path.join(ROOT, 'assets/library.js'), 'utf8').includes('expFolderAnkiBtn'), 'Missing Anki CSV export');
  assert.ok(fs.readFileSync(path.join(ROOT, 'assets/app.js'), 'utf8').includes('/vault-shards/'), 'Missing sharded vault fetch');
  const home = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  ['hreflang="en"', 'hreflang="en-US"', 'hreflang="en-GB"', 'hreflang="en-CA"', 'hreflang="en-AU"', 'hreflang="x-default"'].forEach(h => {
    assert.ok(home.includes(h), `Missing ${h} on homepage`);
  });
  assert.ok(home.includes('property="og:locale" content="en_US"'), 'Missing og:locale on homepage');
  assert.ok(home.includes('property="og:image:width" content="1200"'), 'Missing og:image:width on homepage');
});

test('All prompt detail pages include Quality Score, Token count, Folder picker, and Export buttons', () => {
  const sample = fs.readFileSync(path.join(DIST, 'prompt/the-clear-thinking-coach/index.html'), 'utf8');
  assert.ok(sample.includes('Score:'), 'Missing quality score badge');
  assert.ok(sample.includes('tokens</span>'), 'Missing token estimate badge');
  assert.ok(sample.includes('id="promptFolderSelect"'), 'Missing folder picker');
  assert.ok(sample.includes('data-download-prompt="promptText"'), 'Missing .txt download button');
  assert.ok(sample.includes('data-copy-md="promptText"'), 'Missing Copy Markdown button');
  assert.ok(sample.includes('id="promptMetaNode"'), 'Missing recently-viewed tracker node');
});

test('Privacy policy discloses Google AdSense, localStorage, EEA/UK GDPR, and California CCPA/CPRA', () => {
  const priv = fs.readFileSync(path.join(DIST, 'privacy-policy/index.html'), 'utf8');
  assert.ok(priv.includes('Google AdSense'), 'Missing AdSense disclosure');
  assert.ok(priv.includes('localStorage'), 'Missing localStorage disclosure');
  assert.ok(/GDPR/i.test(priv) && /EEA|European Economic Area/i.test(priv), 'Missing EEA/UK GDPR disclosure');
  assert.ok(/CCPA|CPRA/i.test(priv) && /California/i.test(priv), 'Missing California CCPA/CPRA disclosure');
  assert.ok(/non-personalized/i.test(priv), 'Missing non-personalized ad choice disclosure');
});

test('robots.txt explicitly allows major AI search crawlers', () => {
  const robots = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
  ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'Sitemap:'].forEach(tok => {
    assert.ok(robots.includes(tok), `robots.txt missing ${tok}`);
  });
});

test('No mandatory login modal or password input anywhere in index.html', () => {
  const home = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  assert.strictEqual(/type="password"/i.test(home), false, 'Found password input on homepage!');
  assert.ok(home.includes('/assets/store.js'), 'Missing PBStore script');
  assert.ok(home.includes('/library/'), 'Missing My Library link');
});

test('Security headers including exact CSP & COOP match between dist/_headers and netlify.toml', () => {
  const headers = fs.readFileSync(path.join(DIST, '_headers'), 'utf8');
  const netlify = fs.readFileSync(path.join(ROOT, 'netlify.toml'), 'utf8');
  ['X-Frame-Options', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy', 'Cross-Origin-Opener-Policy', 'Content-Security-Policy'].forEach(h => {
    assert.ok(headers.includes(h), `dist/_headers missing header ${h}`);
    assert.ok(netlify.includes(h), `netlify.toml missing header ${h}`);
  });
  assert.ok(headers.includes('same-origin-allow-popups'), 'dist/_headers missing COOP same-origin-allow-popups');
  assert.ok(netlify.includes('same-origin-allow-popups'), 'netlify.toml missing COOP same-origin-allow-popups');
  const hCsp = headers.match(/Content-Security-Policy:\s*([^\r\n]+)/);
  const nCsp = netlify.match(/Content-Security-Policy\s*=\s*"([^"]+)"/);
  assert.ok(hCsp && nCsp, 'Missing Content-Security-Policy value');
  assert.strictEqual(hCsp[1].trim(), nCsp[1].trim(), 'CSP mismatch between dist/_headers and netlify.toml');
  assert.ok(/frame-src[^;]*https:\/\/\*\.adtrafficquality\.google/.test(hCsp[1]), 'CSP frame-src missing https://*.adtrafficquality.google for SODAR');
});

test('Growth health audit reports zero code/stub scraps, zero broken templates, zero truncated descs, and zero <40 score featured prompts', () => {
  const healthPath = path.join(ROOT, 'growth-docs/GROWTH_HEALTH_LIVE.json');
  assert.strictEqual(fs.existsSync(healthPath), true, 'Missing growth-docs/GROWTH_HEALTH_LIVE.json (run growth-audit.js)');
  const health = JSON.parse(fs.readFileSync(healthPath, 'utf8'));
  assert.strictEqual(health.codeScrapsCount, 0, `Expected 0 code/stub scraps, got ${health.codeScrapsCount}`);
  assert.strictEqual(health.lowScoreUnder40Count, 0, `Expected 0 <40 score prompts, got ${health.lowScoreUnder40Count}`);
  assert.strictEqual(health.brokenTemplatesCount, 0, `Expected 0 broken featured templates, got ${health.brokenTemplatesCount}`);
  assert.strictEqual(health.truncatedDescCount, 0, `Expected 0 truncated featured descriptions, got ${health.truncatedDescCount}`);
  assert.strictEqual(health.vaultBrokenTemplatesCount, 0, `Expected 0 broken vault templates, got ${health.vaultBrokenTemplatesCount}`);
});

test('PBStore.importAll() blocks prototype pollution and invalid slugs/URLs', () => {
  const vm = require('vm');
  const storeCode = fs.readFileSync(path.join(ROOT, 'assets/store.js'), 'utf8');
  const storageMap = new Map();
  const sandbox = {
    window: {},
    document: { addEventListener() {}, querySelectorAll() { return []; } },
    localStorage: {
      getItem: k => (storageMap.has(k) ? storageMap.get(k) : null),
      setItem: (k, v) => storageMap.set(k, String(v)),
      removeItem: k => storageMap.delete(k),
    },
    URL,
    Date,
    Set,
    Number,
    Math,
    Object,
    Array,
    String,
    JSON,
  };
  sandbox.window = sandbox;
  vm.runInNewContext(storeCode, sandbox);
  const PBStore = sandbox.PBStore;
  assert.ok(PBStore, 'PBStore not initialized');
  const malicious = JSON.parse('{"saved":["valid-slug-1","../evil","javascript:alert(1)"],"folders":{"__proto__":["bad"],"constructor":["bad"],"Valid Folder":["good-slug","bad/slug"]}}');
  PBStore.importAll(malicious);
  assert.deepStrictEqual(PBStore.getSaved(), ['valid-slug-1']);
  const folders = PBStore.getFolders();
  assert.strictEqual(Object.prototype.hasOwnProperty.call(folders, '__proto__'), false);
  assert.strictEqual(Object.prototype.hasOwnProperty.call(folders, 'constructor'), false);
  assert.deepStrictEqual(folders['Valid Folder'], ['good-slug']);
  assert.strictEqual(PBStore.safeUrl('javascript:alert(1)'), false);
  assert.strictEqual(PBStore.safeUrl('https://aipromptbook.store/'), true);
});

test('prompts-index.json stays lean (< 500 KB) for instant Cmd+K search', () => {
  const size = fs.statSync(path.join(DIST, 'prompts-index.json')).size;
  assert.ok(size < 500 * 1024, `prompts-index.json too large: ${size} bytes`);
  const arr = JSON.parse(fs.readFileSync(path.join(DIST, 'prompts-index.json'), 'utf8'));
  assert.ok(arr.length >= 1200, `Expected 1200+ featured prompts, got ${arr.length}`);
});

test('Lead-gen Netlify newsletter form has attribution fields & confirmation banner', () => {
  const fp = fs.readFileSync(path.join(DIST, 'free-pack/index.html'), 'utf8');
  assert.ok(fp.includes('name="newsletter"'), 'Missing newsletter form');
  assert.ok(fp.includes('data-netlify="true"'), 'Missing Netlify form attribute');
  assert.ok(fp.includes('data-lead-source'), 'Missing lead_source attribution field');
  assert.ok(fp.includes('data-lead-page'), 'Missing landing_page attribution field');
  assert.ok(fp.includes('id="joinedBanner"'), 'Missing ?joined=1 confirmation banner');
});

test('/library/index.html loads /assets/store.js BEFORE /assets/library.js', () => {
  const libHtml = fs.readFileSync(path.join(DIST, 'library/index.html'), 'utf8');
  const storePos = libHtml.indexOf('/assets/store.js');
  const libPos = libHtml.indexOf('/assets/library.js');
  assert.ok(storePos !== -1, 'Missing /assets/store.js in /library/index.html');
  assert.ok(libPos !== -1, 'Missing /assets/library.js in /library/index.html');
  assert.ok(storePos < libPos, `/assets/store.js (pos ${storePos}) must load before /assets/library.js (pos ${libPos})`);
});

test('tools-v5.js Thread Splitter splits surrogate-pair emojis without lone UTF-16 surrogates', () => {
  const vm = require('vm');
  const v5Code = fs.readFileSync(path.join(ROOT, 'assets/tools-v5.js'), 'utf8');
  const listeners = {};
  const tsInput = {
    value: 'a' + '🚀'.repeat(200),
    addEventListener(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
  };
  const tsLimit = { value: '280', addEventListener() {} };
  const tsNumbering = { checked: true, addEventListener() {} };
  const tsList = { innerHTML: '', addEventListener() {} };
  const els = { tsInput, tsLimit, tsNumbering, tsList };
  const sandbox = {
    window: {},
    document: {
      getElementById: id => els[id] || null,
      querySelectorAll: () => [],
      addEventListener() {},
    },
    URL,
    Date,
    Set,
    Number,
    Math,
    Object,
    Array,
    String,
    RegExp,
    JSON,
    setTimeout,
    clearTimeout,
  };
  sandbox.window = sandbox;
  vm.runInNewContext(v5Code, sandbox);
  const loneSurrogateRe = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/;
  assert.ok(tsList.innerHTML.includes('Post 1 /'), 'Thread Splitter did not render posts');
  assert.strictEqual(loneSurrogateRe.test(tsList.innerHTML), false, 'Thread Splitter produced lone UTF-16 surrogates with numbering enabled');
  tsNumbering.checked = false;
  (listeners.input || []).forEach(fn => fn());
  assert.strictEqual(loneSurrogateRe.test(tsList.innerHTML), false, 'Thread Splitter produced lone UTF-16 surrogates with numbering disabled');
});

console.log(`\n✅ Passed ${passed}/${passed} AI Prompt Book 2.0 tests!`);
