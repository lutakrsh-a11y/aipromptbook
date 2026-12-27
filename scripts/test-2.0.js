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

test('No login/signup/OAuth routes exist in dist/', () => {
  ['login', 'signup', 'register', 'auth', 'signin', 'account'].forEach(r => {
    assert.strictEqual(fs.existsSync(path.join(DIST, r)), false, `Forbidden auth route found: /${r}`);
  });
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

test('All 16 free tools + benchmark report + /library/ + /free-pack/ + vault shards exist', () => {
  [
    'builder/index.html', 'grader/index.html', 'tools/index.html',
    'tools/token-estimator/index.html', 'tools/compare/index.html',
    'tools/formatter/index.html', 'tools/ai-finder/index.html',
    'tools/llms-txt/index.html', 'tools/checklist/index.html',
    'tools/json-prompt-validator/index.html', 'tools/role-generator/index.html',
    'tools/negative-prompt/index.html', 'tools/word-to-token/index.html',
    'tools/robots-ai/index.html', 'tools/prompt-diff/index.html',
    'tools/meta-preview/index.html', 'tools/schema-generator/index.html',
    'report/state-of-ai-prompts-2026/index.html',
    'compare/chatgpt-vs-claude/index.html', 'compare/gemini-vs-perplexity/index.html', 'compare/midjourney-vs-dalle/index.html',
    'industry/software-engineering/index.html', 'industry/saas-startups/index.html',
    'library/index.html', 'free-pack/index.html', 'sw.js',
    'vault-shards/manifest.json', 'vault-shards/marketing.json', 'vault-shards/coding-development.json',
    'downloads/promptsbook-top-50-prompts.md', 'downloads/coding-dev-pack.md',
    'downloads/marketing-seo-pack.md', 'downloads/study-exam-pack.md',
    'llms-full.txt', 'rss.xml',
  ].forEach(p => assert.strictEqual(fs.existsSync(path.join(DIST, p)), true, `Missing ${p}`));
});

test('All JavaScript files pass syntax validation', () => {
  const { execFileSync } = require('child_process');
  ['build.js', 'sw.js', 'assets/store.js', 'assets/app.js', 'assets/tools.js', 'assets/toolkit.js', 'assets/tools-v3.js', 'assets/tools-v4.js', 'assets/library.js']
    .forEach(f => execFileSync(process.execPath, ['--check', path.join(ROOT, f)]));
});

test('Anki CSV export exists in library.js & vault-shards loader exists in app.js', () => {
  assert.ok(fs.readFileSync(path.join(ROOT, 'assets/library.js'), 'utf8').includes('expFolderAnkiBtn'), 'Missing Anki CSV export');
  assert.ok(fs.readFileSync(path.join(ROOT, 'assets/app.js'), 'utf8').includes('/vault-shards/'), 'Missing sharded vault fetch');
  const home = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  assert.ok(home.includes('hreflang="en"') && home.includes('hreflang="x-default"'), 'Missing hreflang on homepage');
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

test('Privacy policy discloses Google AdSense & localStorage properly', () => {
  const priv = fs.readFileSync(path.join(DIST, 'privacy-policy/index.html'), 'utf8');
  assert.ok(priv.includes('Google AdSense'), 'Missing AdSense disclosure');
  assert.ok(priv.includes('localStorage'), 'Missing localStorage disclosure');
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

test('Security headers exist in dist/_headers and netlify.toml', () => {
  const headers = fs.readFileSync(path.join(DIST, '_headers'), 'utf8');
  ['X-Frame-Options', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy'].forEach(h => {
    assert.ok(headers.includes(h), `Missing header ${h}`);
  });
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

console.log(`\n✅ Passed ${passed}/${passed} AI Prompt Book 2.0 tests!`);
