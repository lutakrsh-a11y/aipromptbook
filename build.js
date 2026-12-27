#!/usr/bin/env node
/**
 * Promptsbook v2 Static Site Generator (zero npm dependencies!)
 * Builds 1,350+ SEO-ready HTML pages, sitemap.xml, robots.txt, ads.txt, llms.txt,
 * prompts-index.json, and vault-index.json into ./dist
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const TODAY = new Date().toISOString().slice(0, 10);

const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const categories = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/categories.json'), 'utf8'));
const tools = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/tools.json'), 'utf8'));
const guides = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/guides.json'), 'utf8'));
const vault = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/vault.json'), 'utf8'));
const benchStats = fs.existsSync(path.join(ROOT, 'data/benchmark-stats.json'))
  ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data/benchmark-stats.json'), 'utf8'))
  : null;
const sigPct = (key, fallback) => {
  const hit = (benchStats?.signalStats || []).find(s => s.key === key);
  return hit ? hit.pct : fallback;
};
const rolePct = sigPct('hasRole', 62);
const outputFormatPct = sigPct('hasOutputFormat', 50);
const constraintsPct = sigPct('hasConstraints', 58.6);
const placeholderPct = sigPct('hasPlaceholders', 49.8);
const groundingPct = sigPct('hasGrounding', 10.8);

const catMap = Object.fromEntries(categories.map(c => [c.slug, c]));
const toolMap = Object.fromEntries(tools.map(t => [t.name.toLowerCase(), t]));
const toolSlugMap = Object.fromEntries(tools.map(t => [t.slug, t]));

// Load all featured prompts across categories
const prompts = [];
for (const cat of categories) {
  const file = path.join(ROOT, 'data/prompts', `${cat.slug}.json`);
  if (!fs.existsSync(file)) continue;
  const list = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const p of list) {
    prompts.push({
      ...p,
      cat: cat.slug,
      catName: cat.name,
      catShort: cat.shortName,
      accent: cat.accent,
      toolSlug: (toolMap[String(p.model || '').toLowerCase()] || {}).slug || 'chatgpt',
      datePublished: p.datePublished || TODAY,
    });
  }
}

const origCount = prompts.filter(p => p.origin === 'original').length;
const commCount = prompts.length - origCount;
const deepCount = prompts.filter(p => (p.text || '').length >= 900).length + vault.filter(v => v.deep).length;
const grandTotal = prompts.length + vault.length;

function esc(s = '') {
  return String(s).replace(/[&<>'"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[c]));
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writePage(relPath, html) {
  const out = path.join(DIST, relPath);
  ensureDir(path.dirname(out));
  fs.writeFileSync(out, html, 'utf8');
}

function copyDir(src, dst) {
  ensureDir(dst);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function headScripts(noindex = false) {
  const out = [];
  if (cfg.analytics?.gscVerification) {
    out.push(`<meta name="google-site-verification" content="${esc(cfg.analytics.gscVerification)}" />`);
  }
  if (cfg.analytics?.bingVerification) {
    out.push(`<meta name="msvalidate.01" content="${esc(cfg.analytics.bingVerification)}" />`);
  }
  if (!noindex && cfg.monetization?.adsensePublisherId) {
    const pub = esc(cfg.monetization.adsensePublisherId);
    out.push(`<meta name="google-adsense-account" content="${pub}" />`);
    out.push(`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${pub}" crossorigin="anonymous"></script>`);
  }
  if (cfg.analytics?.gaMeasurementId) {
    const ga = esc(cfg.analytics.gaMeasurementId);
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${ga}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');</script>`);
  }
  return out.join('\n  ');
}

function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, itemPath], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: `${cfg.baseUrl}${itemPath}`,
    })),
  };
}

function adSlot(slotKey) {
  const pub = cfg.monetization?.adsensePublisherId;
  const slotId = cfg.monetization?.adsenseSlots?.[slotKey];
  if (!pub || !slotId) return '';
  return `<div class="ad-slot" aria-label="Advertisement"><div class="ad-label">Advertisement</div><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(pub)}" data-ad-slot="${esc(slotId)}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></div>`;
}

function ogImageUrl() {
  const hasPng = fs.existsSync(path.join(ROOT, 'assets/og-image.png'));
  return `${cfg.baseUrl}/assets/${hasPng ? 'og-image.png' : 'og-image.svg'}`;
}

function layout({
  title,
  description,
  canonicalPath = '/',
  body,
  nav = '',
  schema = [],
  noindex = false,
  ogType = 'website',
  scripts = [],
}) {
  const canonical = `${cfg.baseUrl}${canonicalPath}`;
  const fullTitle = title.includes(cfg.siteName) ? title : `${title} | ${cfg.siteName}`;
  const jsonLd = schema.length
    ? schema.map(s => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n  ')
    : '';
  const ogImg = ogImageUrl();

  const hreflangTags = noindex ? '' : [
    `<link rel="alternate" hreflang="en" href="${esc(canonical)}" />`,
    `<link rel="alternate" hreflang="en-US" href="${esc(canonical)}" />`,
    `<link rel="alternate" hreflang="en-GB" href="${esc(canonical)}" />`,
    `<link rel="alternate" hreflang="en-CA" href="${esc(canonical)}" />`,
    `<link rel="alternate" hreflang="en-AU" href="${esc(canonical)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${esc(canonical)}" />`,
  ].join('\n  ');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />
  <link rel="canonical" href="${esc(canonical)}" />
  ${hreflangTags}
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg" />
  <link rel="manifest" href="/assets/site.webmanifest" />
  <meta name="theme-color" content="#4b245f" />
  <meta property="og:site_name" content="${esc(cfg.siteName)}" />
  <meta property="og:type" content="${esc(ogType)}" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:locale:alternate" content="en_GB" />
  <meta property="og:locale:alternate" content="en_CA" />
  <meta property="og:locale:alternate" content="en_AU" />
  <meta property="og:title" content="${esc(fullTitle)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:image" content="${esc(ogImg)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(fullTitle)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(ogImg)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap" />
  <link rel="alternate" type="application/rss+xml" title="${esc(cfg.siteName)} RSS Feed" href="${esc(cfg.baseUrl)}/rss.xml" />
  ${headScripts(noindex)}
  <link rel="stylesheet" href="/assets/styles.css" />
  ${jsonLd}
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="header-inner">
      <a class="wordmark" href="/"><span class="mark">P</span><span>promptsbook</span></a>
      <nav class="main-links" id="mainNav" aria-label="Primary navigation">
        <a class="nav-link ${nav === 'explore' ? 'active' : ''}" href="/explore/">Explore</a>
        <a class="nav-link ${nav === 'tools' ? 'active' : ''}" href="/tools/">Tools</a>
        <a class="nav-link ${nav === 'builder' ? 'active' : ''}" href="/builder/">Builder</a>
        <a class="nav-link ${nav === 'grader' ? 'active' : ''}" href="/grader/">Grader</a>
        <a class="nav-link ${nav === 'guides' ? 'active' : ''}" href="/guides/">Guides</a>
      </nav>
      <div class="header-actions">
        <button class="header-search" type="button" data-action="open-search" aria-label="Search prompts">
          <span aria-hidden="true">⌕</span><span>Search…</span><kbd>⌘K</kbd>
        </button>
        <a class="streak-pill" href="/library/" aria-label="Daily prompt streak and XP">
          <span aria-hidden="true">🔥</span><span data-streak-count>0</span>
        </a>
        <button class="icon-btn" type="button" data-action="theme" aria-label="Toggle dark or light theme">◐</button>
        <a class="saved-pill" href="/library/" aria-label="My personal prompt library">
          <span>♥</span><span class="saved-label">Library</span><span class="saved-count" data-saved-count>0</span>
        </a>
        <button class="menu-btn" id="menuBtn" type="button" aria-label="Toggle menu"><span></span><span></span><span></span></button>
      </div>
    </div>
  </header>

  <main id="main">
    ${body}
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="wordmark" href="/"><span class="mark">P</span><span>promptsbook</span></a>
          <p>A calmer, faster library of ${grandTotal.toLocaleString()}+ vetted AI prompts for ChatGPT, Claude, Gemini, Midjourney, Perplexity, Cursor, and Sora.</p>
        </div>
        <div class="footer-col">
          <h4>Library</h4>
          <ul>
            <li><a href="/explore/">All Curated Prompts (${prompts.length})</a></li>
            <li><a href="/vault/">Open-Source Vault (${vault.length.toLocaleString()}+)</a></li>
            <li><a href="/tool/chatgpt/">ChatGPT Prompts</a></li>
            <li><a href="/tool/claude/">Claude Prompts</a></li>
            <li><a href="/tool/gemini/">Gemini Prompts</a></li>
            <li><a href="/tool/midjourney/">Midjourney Prompts</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Learn &amp; Free Tools</h4>
          <ul>
            <li><a href="/tools/">All Free AI Tools (20)</a></li>
            <li><a href="/report/state-of-ai-prompts-2026/">2026 Prompt Study</a></li>
            <li><a href="/compare/chatgpt-vs-claude/">ChatGPT vs Claude</a></li>
            <li><a href="/tools/token-estimator/">Token &amp; Cost Estimator</a></li>
            <li><a href="/free-pack/">Free Top 50 Cheat Sheet</a></li>
            <li><a href="/rss.xml">RSS Feed</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Trust &amp; Policies</h4>
          <ul>
            <li><a href="/about/">About Promptsbook</a></li>
            <li><a href="/editorial-policy/">Editorial Policy</a></li>
            <li><a href="/privacy-policy/">Privacy Policy</a></li>
            <li><a href="/terms/">Terms of Service</a></li>
            <li><a href="/contact/">Contact Us</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${cfg.foundedYear} Promptsbook (${esc(cfg.domain)}). Free to browse, customize, and copy.</span>
        <span>Built by ${esc(cfg.ownerName || 'Utkarsh')} · Static HTML for speed &amp; privacy.</span>
      </div>
    </div>
  </footer>

  <div class="cmd-backdrop" id="cmdBackdrop" role="dialog" aria-modal="true" aria-label="Search prompts">
    <div class="cmd-modal">
      <div class="cmd-input-wrap">
        <span aria-hidden="true">⌕</span>
        <input id="cmdInput" type="search" placeholder="Search ${prompts.length} curated prompts (e.g., debugging, Midjourney, resume, SEO)…" autocomplete="off" />
        <button class="btn-ghost btn-sm" type="button" data-action="close-search">Esc</button>
      </div>
      <div class="cmd-results" id="cmdResults"></div>
    </div>
  </div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <script src="/assets/store.js" defer></script>
  <script src="/assets/app.js" defer></script>${scripts.length ? '\n  ' + scripts.map(s => `<script src="${esc(s)}" defer></script>`).join('\n  ') : ''}
</body>
</html>`;
}

function promptScore(raw = '', model = '', cat = '') {
  const low = raw.toLowerCase();
  const isVisual = cat === 'image-generation' || cat === 'video-audio'
    || /midjourney|dall|sora|runway|imagen|flux/i.test(String(model || ''))
    || /--ar\s+\d+:\d+|--no\b/i.test(raw);
  if (isVisual) {
    const visualChecks = [
      [18, /\b(portrait|product|subject|scene|wide shot|close[- ]up|editorial|landscape|interior|logo|icon|bottle|street|character|architecture|still life|macro|aerial|silhouette|composition|foreground|background)\b/i.test(raw)],
      [18, /\b(light|lighting|sunlight|golden hour|softbox|rim light|backlit|shadow|volumetric|ambient|neon|dusk|overcast|chiaroscuro|diffused|glow|motion|pan|dolly|tracking|handheld|slow[- ]mo|zoom|orbit|timelapse)\b/i.test(raw)],
      [16, /\b(35mm|50mm|85mm|24mm|lens|aperture|f\/[0-9]|bokeh|depth of field|iso|camera|shot on|angle|eye[- ]level|low[- ]angle|overhead|top[- ]down|isometric|macro|cinematic framing|aspect)\b/i.test(raw)],
      [16, /\b(film|kodak|grain|matte|glossy|ceramic|linen|wood|brass|minimal|palette|pastel|monochrome|muted|vibrant|texture|editorial|photorealistic|watercolor|vector|3d|octane|unreal|aesthetic|style)\b/i.test(raw)],
      [14, /(--ar\s+\d+:\d+|--v\s+\d+|--style|--s\s+\d+|--stylize|\b(16:9|9:16|4:5|1:1|3:2|2:3|21:9)\b|\b\d+\s*(s|sec|seconds|fps)\b|\b(4k|8k|hd)\b)/i.test(raw)],
      [10, /(--no\b|\b(avoid|no text|no watermark|without|exclude|negative|never|no blur|no distortion|no logos?)\b)/i.test(raw)],
      [8, /\[[^\]\n]{2,50}\]/.test(raw) || raw.trim().length >= 120],
    ];
    return visualChecks.reduce((s, [pts, ok]) => s + (ok ? pts : 0), 0);
  }
  const checks = [
    [12, /\b(act as|you are|operate as|role:|<role|<role_and_goal>|# role)\b/i.test(raw)],
    [15, /\b(audit|rewrite|compare|build|extract|design|debug|review|draft|outline|summarize|analyze|generate|create|optimize|rank|convert|evaluate)\b/i.test(raw)],
    [13, /\b(audience|reader|target|customer|user|context|level|beginner|senior|founder|student|goal:)\b/i.test(raw)],
    [15, /\b(format|table|bullet|json|markdown|checklist|sections|heading|words|sentences|lines|<=|max \d|columns|step-by-step|output)\b/i.test(raw)],
    [15, /\b(must|never|do not|don't|avoid|without|constraint|rules|exclude|no fluff|--no|limit|strictly|ban)\b/i.test(raw)],
    [10, /\b(uncertain|verified|do not invent|don't invent|do not fabricate|primary source|cite only|only supplied|only provided|no hallucinat)\b/i.test(raw)],
    [10, /\[[^\]\n]{2,50}\]/.test(raw)],
    [10, !/\b(think step by step|chain[- ]of[- ]thought|private reasoning|<thinking>|scratchpad)\b/i.test(low)],
  ];
  return checks.reduce((s, [pts, ok]) => s + (ok ? pts : 0), 0);
}
function estTokens(t = '') {
  if (!t.trim()) return 0;
  return Math.max(1, Math.round((t.length / 4.1) * 0.65 + (t.trim().split(/\s+/).length * 1.32) * 0.35));
}

function promptCardHtml(p) {
  const isDeep = (p.text || '').length >= 900;
  return `<article class="prompt-card">
  <div class="card-art accent-${esc(p.accent)}">
    <span class="art-model">${esc(p.model)}</span>
    <span class="pill ${p.origin === 'original' ? 'orig' : 'community'}">${p.origin === 'original' ? 'Pro Full' : (isDeep ? 'Deep Prompt' : 'Ready')}</span>
  </div>
  <div class="card-body">
    <div class="card-top">
      <a class="pill" href="/category/${esc(p.cat)}/" style="text-decoration:none">${esc(p.catShort)}</a>
      <button class="heart-btn" type="button" data-save-btn="${esc(p.slug)}" aria-label="Save ${esc(p.title)}">♡</button>
    </div>
    <h3 class="card-title"><a href="/prompt/${esc(p.slug)}/">${esc(p.title)}</a></h3>
    <p class="card-desc">${esc(p.desc)}</p>
    <div class="card-foot">
      <span class="card-meta">${esc(p.difficulty || 'Beginner')} · ${isDeep ? 'Full brief' : 'Quick'}</span>
      <div class="card-btns">
        <a class="btn-secondary btn-sm" href="/prompt/${esc(p.slug)}/">Use prompt →</a>
      </div>
    </div>
  </div>
</article>`;
}

// Clean dist
fs.rmSync(DIST, { recursive: true, force: true });
ensureDir(DIST);
copyDir(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));

const sitemapUrls = [];
function addUrl(urlPath, priority = '0.7', changefreq = 'weekly') {
  sitemapUrls.push({ loc: `${cfg.baseUrl}${urlPath}`, lastmod: TODAY, priority, changefreq });
}

// Compute counts
const catCounts = {};
const toolCounts = {};
for (const p of prompts) {
  catCounts[p.cat] = (catCounts[p.cat] || 0) + 1;
  toolCounts[p.toolSlug] = (toolCounts[p.toolSlug] || 0) + 1;
}

// 1) Home page
const spotlight = prompts.find(p => p.slug === 'the-clear-thinking-coach') || prompts[0];
const topOriginals = [
  'a-better-first-draft',
  'code-review-without-the-ego',
  'tutor-that-meets-me-where-i-am',
  'cinematic-world-builder',
  'scroll-stopping-content-engine',
  'founder-mode-positioning',
  'research-brief-in-one-pass',
  'ats-resume-bullet-upgrader',
  'reddit-launch-post-non-spammy',
].map(s => prompts.find(p => p.slug === s)).filter(Boolean);

const communitySpotlight = prompts.filter(p => p.origin === 'community').slice(0, 6);

const homeBody = `
<section class="hero">
  <div class="container hero-grid">
    <div>
      <span class="kicker">Free AI Prompt Library · Updated 2026</span>
      <h1>Good prompts are a form of <em>leverage.</em></h1>
      <p class="hero-lead">Discover, customize with live placeholders, and copy <strong>${grandTotal.toLocaleString()}+ vetted AI prompts</strong> for ChatGPT, Claude, Gemini, Midjourney, Perplexity, Cursor, and Sora.</p>
      <form class="hero-search" id="heroSearchForm" role="search">
        <input id="heroSearchInput" type="search" placeholder="What do you want to build, write, study, or design?" aria-label="Search prompts" />
        <button class="btn-primary" type="submit">Search prompts →</button>
      </form>
      <div class="hero-stats">
        <div class="stat"><strong>${grandTotal.toLocaleString()}+</strong><span>Total AI Prompts</span></div>
        <div class="stat"><strong>${deepCount.toLocaleString()}+</strong><span>Full Deep Briefs</span></div>
        <div class="stat"><strong>${prompts.length.toLocaleString()}</strong><span>SEO Prompt Pages</span></div>
        <div class="stat"><strong>100% Free</strong><span>No Sign-Up Needed</span></div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:18px;align-items:center">
        <span style="font-size:12.5px;color:var(--muted);font-weight:600">Starter packs:</span>
        <a class="pill" href="/for/students/" style="text-decoration:none">Students</a>
        <a class="pill" href="/for/developers/" style="text-decoration:none">Developers</a>
        <a class="pill" href="/for/marketers/" style="text-decoration:none">Marketers</a>
        <a class="pill" href="/for/creators/" style="text-decoration:none">Creators</a>
        <a class="pill" href="/for/founders/" style="text-decoration:none">Founders</a>
        <a class="pill orig" href="/report/state-of-ai-prompts-2026/" style="text-decoration:none">2026 Prompt Study →</a>
      </div>
    </div>
    <aside class="hero-spotlight" aria-label="Featured prompt preview">
      <div class="spotlight-label">
        <span>Featured Prompt</span>
        <span class="pill orig">${esc(spotlight.model)}</span>
      </div>
      <h2>${esc(spotlight.title)}</h2>
      <p>${esc(spotlight.desc)}</p>
      <pre class="spotlight-code">${esc(spotlight.text)}</pre>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <a class="btn-primary btn-sm" href="/prompt/${esc(spotlight.slug)}/">Customize &amp; Copy →</a>
        <a class="btn-secondary btn-sm" href="/explore/">Browse all ${prompts.length}</a>
      </div>
    </aside>
  </div>
</section>

<section class="section" style="padding-bottom:20px">
  <div class="container">
    <div class="tool-ribbon" aria-label="Browse by AI tool">
      ${tools.map(t => `<a class="tool-chip" href="/tool/${esc(t.slug)}/"><span class="tool-dot" style="background:${esc(t.color)}"></span>${esc(t.name)} <small>${toolCounts[t.slug] || 0}</small></a>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section" id="categories">
  <div class="container">
    <div class="section-head">
      <div>
        <span class="kicker">Browse by goal</span>
        <h2>12 focused categories</h2>
        <p>Every prompt is tagged, searchable, and optimized with clear constraints and copyable placeholders.</p>
      </div>
      <a class="text-link" href="/explore/">View full directory →</a>
    </div>
    <div class="cat-grid">
      ${categories.map(c => `
        <a class="cat-card" href="/category/${esc(c.slug)}/">
          <div class="cat-icon accent-${esc(c.accent)}" aria-hidden="true">${esc(c.symbol)}</div>
          <div>
            <strong>${esc(c.name)}</strong>
            <small>${catCounts[c.slug] || 0} curated prompts</small>
          </div>
        </a>
      `).join('')}
    </div>
  </div>
</section>

<div class="container">${adSlot('inFeed')}</div>

<section class="section section-alt">
  <div class="container">
    <div class="section-head">
      <div>
        <span class="kicker">Editor’s Picks</span>
        <h2>Pro Original Prompts</h2>
        <p>Handcrafted, zero-fluff prompts built with strict structure, grounding anchors, and live fillable fields.</p>
      </div>
      <a class="text-link" href="/explore/?origin=original">See all ${origCount} originals →</a>
    </div>
    <div class="prompt-grid">
      ${topOriginals.map(promptCardHtml).join('\n      ')}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head">
      <div>
        <span class="kicker">From Open-Source</span>
        <h2>Community-sourced highlights</h2>
        <p>Vetted, AdSense-safe prompts curated from CC0 and MIT libraries including prompts.chat, claude-prompts, and sora-prompt.</p>
      </div>
      <a class="text-link" href="/vault/">Search ${vault.length.toLocaleString()}+ Vault prompts →</a>
    </div>
    <div class="prompt-grid">
      ${communitySpotlight.map(promptCardHtml).join('\n      ')}
    </div>
  </div>
</section>

<section class="section section-alt">
  <div class="container">
    <div class="section-head">
      <div>
        <span class="kicker">Prompt Engineering Guides</span>
        <h2>Get better outputs in half the tries</h2>
        <p>Short, practical playbooks covering ChatGPT, Claude, Gemini, Midjourney, Cursor, studying, and AI video.</p>
      </div>
      <a class="text-link" href="/guides/">Read all guides →</a>
    </div>
    <div class="guide-grid">
      ${guides.slice(0, 3).map(g => `
        <a class="guide-card" href="/guides/${esc(g.slug)}/">
          <span class="pill orig">${esc(g.category)} · ${esc(g.readTime)}</span>
          <h3>${esc(g.title)}</h3>
          <p>${esc(g.excerpt)}</p>
          <span class="text-link">Read guide →</span>
        </a>
      `).join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="cta-banner">
      <div>
        <h2>Build or grade any prompt in 10 seconds</h2>
        <p>Turn a rough one-line idea into a full Role + Goal + Rules + Output brief, or score your existing prompt out of 100 — 100% free, shareable, no login.</p>
      </div>
      <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:24px">
        <a class="btn-primary" href="/builder/">Open Prompt Builder →</a>
        <a class="btn-secondary" href="/grader/">Grade My Prompt (0–100)</a>
      </div>
    </div>
  </div>
</section>

<section class="section section-alt">
  <div class="container" style="max-width:920px">
    <span class="kicker">Quick Answers</span>
    <h2 style="font-family:var(--serif);font-size:30px;margin:8px 0 18px">Frequently Asked Questions</h2>
    <div class="faq-list">
      <details class="faq-item"><summary>What is Promptsbook (AI Prompt Book)?</summary><p>Promptsbook (aipromptbook.store) is a free, login-free library of ${grandTotal.toLocaleString()} vetted AI prompts (${deepCount.toLocaleString()} full-length Role + Goal + Rules briefs) and 20 browser-side prompt and SEO tools for ChatGPT, Claude, Gemini, Midjourney, Perplexity, Cursor, and Sora.</p></details>
      <details class="faq-item"><summary>Do I need an account, extension, or payment to copy prompts?</summary><p>No. Every prompt, live [placeholder] filler, custom folder, Anki CSV export, and all 20 browser-side tools work immediately with zero login, zero browser extension, and zero paywall. Bookmarks stay privately in your browser’s localStorage.</p></details>
      <details class="faq-item"><summary>Which free prompt engineering tools are included?</summary><p>All 20 utilities run client-side: AI Prompt Builder, 0–100 Prompt Quality Grader, Visual Prompt Diff, A/B Comparator, Token &amp; API Cost Estimator, Prompt Token Compressor, Readability &amp; Cliché Auditor, Social Thread Splitter, UTM Link Builder, XML/Markdown/JSON Formatter, AI Tool Finder Quiz, llms.txt Generator, AI-Crawler robots.txt Generator, SERP Meta Preview, JSON-LD Schema Generator, JSON Prompt Validator, Role Generator, Negative Prompt Builder, Pre-Flight Checklist, and Context Window Checker.</p></details>
      <details class="faq-item"><summary>What did the State of AI Prompts 2026 study find?</summary><p>Our structural benchmark of ${benchStats ? benchStats.totalAnalyzed.toLocaleString() : grandTotal.toLocaleString()} vetted public prompts found that ${rolePct}% include an explicit expert role and ${outputFormatPct}% lock an output format, yet only ${groundingPct}% include an anti-hallucination grounding rule asking the AI to flag uncertain facts instead of guessing.</p></details>
    </div>
  </div>
</section>
`;

writePage('index.html', layout({
  title: `Promptsbook — ${grandTotal.toLocaleString()}+ Free AI Prompts for ChatGPT, Claude, Gemini & Midjourney`,
  description: `Discover, customize with live variables, and copy ${grandTotal.toLocaleString()}+ tested AI prompts across 12 categories for ChatGPT, Claude, Gemini, Midjourney, Perplexity, Cursor, and Sora.`,
  canonicalPath: '/',
  body: homeBody,
  schema: [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: cfg.siteName,
      alternateName: ['AI Prompt Book', 'AI Prompt Book 2.0', 'aipromptbook.store'],
      url: cfg.baseUrl,
      description: cfg.description,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${cfg.baseUrl}/explore/?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: cfg.siteName,
      alternateName: ['AI Prompt Book', 'Promptsbook'],
      url: cfg.baseUrl,
      sameAs: [cfg.githubRepo, 'https://gist.github.com/lutakrsh-a11y/8041ac0951256859774b1021cbb68649'],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: 'What is Promptsbook (AI Prompt Book)?', acceptedAnswer: { '@type': 'Answer', text: `Promptsbook (aipromptbook.store) is a free, login-free library of ${grandTotal.toLocaleString()} vetted AI prompts (${deepCount.toLocaleString()} full-length Role + Goal + Rules briefs) and 20 browser-side prompt and SEO tools for ChatGPT, Claude, Gemini, Midjourney, Perplexity, Cursor, and Sora.` } },
        { '@type': 'Question', name: 'Do I need an account, extension, or payment to copy prompts?', acceptedAnswer: { '@type': 'Answer', text: 'No. Every prompt, live placeholder filler, custom folder, Anki CSV export, and all 20 browser-side tools work immediately with zero login, zero browser extension, and zero paywall.' } },
        { '@type': 'Question', name: 'Which free prompt engineering tools are included?', acceptedAnswer: { '@type': 'Answer', text: '20 browser-side tools including AI Prompt Builder, 0–100 Prompt Quality Grader, Visual Prompt Diff, Prompt Token Compressor, Readability Auditor, Thread Splitter, UTM Builder, Token Estimator, Formatter, llms.txt Generator, AI-Crawler robots.txt Generator, SERP Preview, Schema Generator, JSON Prompt Validator, Role Generator, Negative Prompt Builder, Checklist, A/B Comparator, AI Finder Quiz, and Context Window Checker.' } },
        { '@type': 'Question', name: 'What did the State of AI Prompts 2026 study find?', acceptedAnswer: { '@type': 'Answer', text: `Analyzing ${benchStats ? benchStats.totalAnalyzed.toLocaleString() : grandTotal.toLocaleString()} vetted public prompts showed ${rolePct}% include an explicit expert role and ${outputFormatPct}% lock an output format, while only ${groundingPct}% include an anti-hallucination grounding rule.` } },
      ],
    },
  ],
}));
addUrl('/', '1.0', 'daily');

// 2) Explore page
const exploreBody = `
<section class="page-hero">
  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span>Explore</span></nav>
    <h1>Explore ${prompts.length} curated AI prompts</h1>
    <p>Filter by category, AI tool, or source — and bookmark favorites straight to your browser with zero login required.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="filters-bar">
      <input id="filterQuery" type="search" placeholder="Search title, task, keyword, or tool…" aria-label="Filter prompts" />
      <select id="filterCat" aria-label="Filter by category">
        <option value="">All categories</option>
        ${categories.map(c => `<option value="${esc(c.slug)}">${esc(c.name)} (${catCounts[c.slug] || 0})</option>`).join('')}
      </select>
      <select id="filterModel" aria-label="Filter by AI tool">
        <option value="">All AI tools</option>
        ${tools.map(t => `<option value="${esc(t.name)}">${esc(t.name)}</option>`).join('')}
      </select>
      <select id="filterOrigin" aria-label="Filter by origin">
        <option value="">All sources</option>
        <option value="original">Pro Originals (${origCount})</option>
        <option value="community">Open-Source (${commCount})</option>
      </select>
      <label style="display:inline-flex;align-items:center;gap:6px;font-size:13.5px;font-weight:600;padding:0 6px;cursor:pointer">
        <input type="checkbox" id="filterSavedOnly" /> Saved only
      </label>
    </div>
    <p class="filter-count" id="filterCount">Loading curated prompts…</p>
    <div class="prompt-grid" id="exploreGrid">
      ${prompts.slice(0, 24).map(promptCardHtml).join('\n      ')}
    </div>
    <div style="text-align:center;margin-top:28px">
      <button class="btn-secondary" id="loadMoreBtn" type="button" style="display:none">Load more prompts</button>
    </div>
    ${adSlot('articleBottom')}
  </div>
</section>`;
writePage('explore/index.html', layout({
  title: `Explore ${prompts.length} Curated AI Prompts`,
  description: `Search and filter ${prompts.length} vetted AI prompts across writing, marketing, coding, studying, Midjourney, video, research, career, and finance.`,
  canonicalPath: '/explore/',
  nav: 'explore',
  body: exploreBody,
}));
addUrl('/explore/', '0.9', 'daily');

// 3) Open-Source Vault page (noindex so SEO focuses strictly on our 502 high-signal pages)
const vaultBody = `
<section class="page-hero">
  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span>Open-Source Vault</span></nav>
    <span class="kicker">Bonus Search Index</span>
    <h1>The ${vault.length.toLocaleString()}+ Open-Source Prompt Vault</h1>
    <p>Search and copy additional vetted, family-safe community prompts hosted directly on Promptsbook. Full license credits are maintained on our <a href="/sources/" style="color:var(--plum);font-weight:600">Sources page</a>.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="filters-bar">
      <input id="vaultQuery" type="search" placeholder="Search ${vault.length.toLocaleString()}+ open-source prompts (e.g., python, interior, logo, tutor)…" aria-label="Search vault" />
      <select id="vaultCat" aria-label="Filter vault by category">
        <option value="">All categories</option>
        ${categories.map(c => `<option value="${esc(c.slug)}">${esc(c.name)}</option>`).join('')}
      </select>
    </div>
    <p class="filter-count" id="vaultCount">Loading vault index…</p>
    <div class="prompt-grid" id="vaultGrid"></div>
    <div style="text-align:center;margin-top:28px">
      <button class="btn-secondary" id="vaultMoreBtn" type="button" style="display:none">Load more vault prompts</button>
    </div>
  </div>
</section>`;
writePage('vault/index.html', layout({
  title: `Open-Source Prompt Vault (${vault.length.toLocaleString()}+ Extra Prompts)`,
  description: `Search ${vault.length.toLocaleString()}+ additional CC0 and MIT community AI prompts with one-click copy.`,
  canonicalPath: '/vault/',
  nav: 'vault',
  noindex: true,
  body: vaultBody,
}));

// 4) 12 Category SEO Landing Pages
for (const c of categories) {
  const list = prompts.filter(p => p.cat === c.slug);
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: (c.faqs || []).map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
  const body = `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/#categories">Categories</a><span>/</span><span>${esc(c.name)}</span></nav>
      <span class="kicker">${esc(c.symbol)} ${list.length} Curated Prompts</span>
      <h1>${esc(c.name)} AI Prompts</h1>
      <p>${esc(c.intro)}</p>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <div class="prompt-grid">
        ${list.map(promptCardHtml).join('\n        ')}
      </div>
      ${adSlot('articleBottom')}
      ${(c.faqs || []).length ? `
        <div style="margin-top:52px">
          <h2 style="font-family:var(--serif);font-size:28px;margin:0 0 18px">Frequently Asked Questions</h2>
          <div class="faq-list">
            ${c.faqs.map(f => `<details class="faq-item"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  </section>`;

  writePage(`category/${c.slug}/index.html`, layout({
    title: c.seoTitle,
    description: c.description,
    canonicalPath: `/category/${c.slug}/`,
    nav: 'categories',
    body,
    schema: [
      faqSchema,
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${cfg.baseUrl}/` },
          { '@type': 'ListItem', position: 2, name: c.name, item: `${cfg.baseUrl}/category/${c.slug}/` },
        ],
      },
    ],
  }));
  addUrl(`/category/${c.slug}/`, '0.9', 'weekly');
}

// 5) 10 AI Tool SEO Landing Pages
for (const t of tools) {
  const list = prompts.filter(p => p.toolSlug === t.slug);
  const body = `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span>${esc(t.name)}</span></nav>
      <span class="kicker">${esc(t.maker)} · ${list.length} Prompts</span>
      <h1>Best ${esc(t.name)} Prompts</h1>
      <p>${esc(t.description)}</p>
    </div>
  </section>
  <section class="section">
    <div class="container">
      ${list.length ? `<div class="prompt-grid">${list.map(promptCardHtml).join('\n')}</div>` : `<p>Explore all <a href="/explore/">${prompts.length} prompts</a> — most work cleanly with ${esc(t.name)} too.</p>`}
      ${adSlot('articleBottom')}
    </div>
  </section>`;
  writePage(`tool/${t.slug}/index.html`, layout({
    title: t.seoTitle,
    description: t.description,
    canonicalPath: `/tool/${t.slug}/`,
    nav: 'explore',
    body,
    schema: [breadcrumbSchema([['Home', '/'], [t.name, `/tool/${t.slug}/`]])],
  }));
  addUrl(`/tool/${t.slug}/`, '0.85', 'weekly');
}

// 6) Individual Prompt SEO Pages (guarantee 100% unique <title> tags!)
const usedTitles = new Set();
for (const p of prompts) {
  let seoPromptTitle = `${p.title} — ${p.model} Prompt`;
  if (usedTitles.has(seoPromptTitle.toLowerCase())) {
    seoPromptTitle = `${p.title} (${p.catShort}) — ${p.model} Prompt`;
  }
  if (usedTitles.has(seoPromptTitle.toLowerCase())) {
    seoPromptTitle = `${p.title} (${p.slug.split('-').pop().toUpperCase()}) — ${p.model} Prompt`;
  }
  usedTitles.add(seoPromptTitle.toLowerCase());
  const related = prompts
    .filter(x => x.cat === p.cat && x.slug !== p.slug)
    .slice(0, 6);
  const encodedSample = encodeURIComponent(p.text.slice(0, 1800));
  const chatGptBase = 'https://chatgpt.com/?q=';
  const claudeBase = 'https://claude.ai/new?q=';
  const perpBase = 'https://www.perplexity.ai/search?q=';
  const isOriginal = p.origin === 'original';

  const pScore = promptScore(p.text || '', p.model || '', p.cat || '');
  const pToks = estTokens(p.text || '');
  const body = `
  <div id="promptMetaNode" data-slug="${esc(p.slug)}" data-title="${esc(p.title)}" data-model="${esc(p.model)}" data-cat="${esc(p.cat)}" data-cat-short="${esc(p.catShort)}" style="display:none"></div>
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="/">Home</a><span>/</span>
        <a href="/category/${esc(p.cat)}/">${esc(p.catName)}</a><span>/</span>
        <span>${esc(p.title)}</span>
      </nav>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <span class="pill model">${esc(p.model)}</span>
        <span class="pill ${isOriginal ? 'orig' : 'community'}">${isOriginal ? 'Pro Full · Prompt Master v1.8.2' : (pScore >= 75 ? 'Deep Prompt' : 'Open Source')}</span>
        <span class="pill">Score: ${pScore}/100</span>
        <span class="pill">~${pToks} tokens</span>
      </div>
      <h1>${esc(p.title)}</h1>
      <p>${esc(p.desc)}</p>
    </div>
  </section>

  <section class="section">
    <div class="container detail-layout">
      <div>
        ${adSlot('articleTop')}
        <div class="prompt-box">
          <div class="prompt-box-head">
            <strong>Copy-ready prompt</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn-secondary btn-sm" type="button" data-save-btn="${esc(p.slug)}">♡ Save</button>
              <button class="btn-primary btn-sm" type="button" data-copy-prompt="promptText">Copy prompt</button>
            </div>
          </div>
          <pre class="prompt-pre" id="promptText" data-raw="${esc(p.text)}">${esc(p.text)}</pre>
          <div class="prompt-actions">
            <button class="btn-primary" type="button" data-copy-prompt="promptText">Copy to clipboard</button>
            <button class="btn-secondary btn-sm" type="button" data-copy-md="promptText" data-md-title="${esc(p.title)}">Copy Markdown</button>
            <button class="btn-secondary btn-sm" type="button" data-download-prompt="promptText" data-filename="${esc(p.slug)}">Download .txt</button>
            <button class="btn-secondary btn-sm" type="button" data-share-url="${esc(cfg.baseUrl + '/prompt/' + p.slug + '/')}">Share link</button>
            <select id="promptFolderSelect" aria-label="Choose folder" style="height:34px;border-radius:8px;border:1px solid var(--line);background:var(--card);padding:0 8px;font-size:12.5px"></select>
            <button class="btn-secondary btn-sm" type="button" data-add-folder="${esc(p.slug)}">+ Folder</button>
          </div>
        </div>

        <div class="var-panel" id="varPanel"></div>

        ${p.tip ? `<div class="tip-callout"><strong>Pro Usage Tip</strong>${esc(p.tip)}</div>` : ''}

        ${!isOriginal && p.source ? `
          <div class="source-callout" style="font-size:12px;padding:9px 14px;opacity:.85">
            License: <strong>${esc(p.license || 'Open Source')}</strong> · Hosted on Promptsbook · <a href="/sources/" style="color:var(--muted)">Attribution &amp; credits</a>
          </div>
        ` : ''}

        ${adSlot('articleBottom')}
      </div>

      <aside aria-label="Prompt metadata and actions">
        <div class="info-card">
          <h3>Open directly in</h3>
          <div class="launch-grid">
            <a class="btn-secondary btn-sm" data-launch-base="${chatGptBase}" href="${chatGptBase}${encodedSample}" target="_blank" rel="noopener nofollow">ChatGPT ↗</a>
            <a class="btn-secondary btn-sm" data-launch-base="${claudeBase}" href="${claudeBase}${encodedSample}" target="_blank" rel="noopener nofollow">Claude ↗</a>
            <a class="btn-secondary btn-sm" data-launch-base="${perpBase}" href="${perpBase}${encodedSample}" target="_blank" rel="noopener nofollow">Perplexity ↗</a>
            <a class="btn-secondary btn-sm" href="https://gemini.google.com/app" target="_blank" rel="noopener nofollow">Gemini ↗</a>
          </div>
          <p style="margin:10px 0 0;font-size:12px;color:var(--muted)">For Gemini or Midjourney, click Copy first and paste directly.</p>
        </div>

        <div class="info-card">
          <h3>Details</h3>
          <ul class="meta-list">
            <li><span>Category</span><strong><a href="/category/${esc(p.cat)}/">${esc(p.catName)}</a></strong></li>
            <li><span>Best Tool</span><strong><a href="/tool/${esc(p.toolSlug)}/">${esc(p.model)}</a></strong></li>
            <li><span>Level</span><strong>${esc(p.difficulty || 'Beginner')}</strong></li>
            <li><span>Credit</span><strong>${esc(p.author || 'Promptsbook')}</strong></li>
            <li><span>License</span><strong>${esc(p.license || 'Free to use')}</strong></li>
          </ul>
        </div>

        ${(p.tags || []).length ? `
          <div class="info-card">
            <h3>Tags</h3>
            <div class="tag-list">
              ${p.tags.map(tg => `<a class="pill" href="/explore/?q=${encodeURIComponent(tg)}" style="text-decoration:none">#${esc(tg)}</a>`).join('')}
            </div>
          </div>
        ` : ''}
        <div class="info-card" style="background:var(--plum-soft);border-color:transparent">
          <h3 style="color:var(--plum)">Free Top 50 Cheat Sheet</h3>
          <p style="margin:0 0 12px;font-size:13px;color:var(--ink-soft)">Download our best 50 full-length Role + Goal + Rules prompts in one offline Markdown pack.</p>
          <a class="btn-primary btn-sm" href="/free-pack/" style="width:100%">Get Free Pack →</a>
        </div>
      </aside>
    </div>

    ${related.length ? `
      <div style="margin-top:56px">
        <div class="section-head">
          <div><h2>Related ${esc(p.catName)} prompts</h2></div>
          <a class="text-link" href="/category/${esc(p.cat)}/">View all in ${esc(p.catShort)} →</a>
        </div>
        <div class="prompt-grid">
          ${related.map(promptCardHtml).join('\n          ')}
        </div>
      </div>
    ` : ''}
  </section>`;

  writePage(`prompt/${p.slug}/index.html`, layout({
    title: seoPromptTitle,
    description: `${p.desc} Copy-ready ${p.model} prompt for ${p.catName} with customizable placeholders.`,
    canonicalPath: `/prompt/${p.slug}/`,
    nav: 'explore',
    ogType: 'article',
    body,
    schema: [
      {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: p.title,
        description: p.desc,
        url: `${cfg.baseUrl}/prompt/${p.slug}/`,
        inLanguage: 'en',
        datePublished: p.datePublished,
        dateModified: TODAY,
        genre: p.catName,
        author: { '@type': 'Person', name: p.author || 'Promptsbook' },
        publisher: { '@type': 'Organization', name: cfg.siteName, url: cfg.baseUrl },
        isAccessibleForFree: true,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${cfg.baseUrl}/` },
          { '@type': 'ListItem', position: 2, name: p.catName, item: `${cfg.baseUrl}/category/${p.cat}/` },
          { '@type': 'ListItem', position: 3, name: p.title, item: `${cfg.baseUrl}/prompt/${p.slug}/` },
        ],
      },
    ],
  }));
  addUrl(`/prompt/${p.slug}/`, isOriginal ? '0.8' : '0.7', 'monthly');
}

// 7) Guides index + 6 deep editorial articles
writePage('guides/index.html', layout({
  title: 'Prompt Engineering Guides & Cheat Sheets',
  description: 'Practical guides on writing better prompts for ChatGPT, Claude, Gemini, Midjourney, Cursor, studying, and AI video generation.',
  canonicalPath: '/guides/',
  nav: 'guides',
  schema: [breadcrumbSchema([['Home', '/'], ['Guides', '/guides/']])],
  body: `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumb"><a href="/">Home</a><span>/</span><span>Guides</span></nav>
      <h1>Prompt Engineering Guides</h1>
      <p>Short, practical playbooks written to help you get sharper results on the first try — zero fluff, zero hype.</p>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <div class="guide-grid">
        ${guides.map(g => `
          <a class="guide-card" href="/guides/${esc(g.slug)}/">
            <span class="pill orig">${esc(g.category)} · ${esc(g.readTime)}</span>
            <h3>${esc(g.title)}</h3>
            <p>${esc(g.excerpt)}</p>
            <span class="text-link">Read guide →</span>
          </a>
        `).join('')}
      </div>
    </div>
  </section>`,
}));
addUrl('/guides/', '0.85', 'weekly');

for (const g of guides) {
  const body = `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/guides/">Guides</a><span>/</span><span>${esc(g.category)}</span></nav>
      <span class="pill orig">${esc(g.category)} · ${esc(g.readTime)}</span>
      <h1>${esc(g.title)}</h1>
      <p>${esc(g.excerpt)}</p>
    </div>
  </section>
  <section class="section">
    <div class="container">
      ${adSlot('articleTop')}
      <article class="prose">
        ${g.sections.map(s => `
          <h2>${esc(s.heading)}</h2>
          ${(s.paragraphs || []).map(par => `<p>${esc(par)}</p>`).join('')}
          ${(s.bullets || []).length ? `<ul>${s.bullets.map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
        `).join('')}
        <div class="tip-callout" style="margin-top:36px">
          <strong>Put this into practice</strong>
          Browse <a href="/explore/" style="color:var(--plum);font-weight:700">${prompts.length} curated prompts</a> or search <a href="/vault/" style="color:var(--plum);font-weight:700">${vault.length.toLocaleString()}+ open-source prompts</a> ready to customize and copy.
        </div>
      </article>
      ${leadCaptureBand('guide-' + g.slug, 'Want new playbooks & deep prompts by email?', 'Free weekly drop of tested ChatGPT, Claude, Gemini & SEO workflows — zero spam.')}
      ${adSlot('articleBottom')}
    </div>
  </section>`;

  writePage(`guides/${g.slug}/index.html`, layout({
    title: g.seoTitle,
    description: g.description,
    canonicalPath: `/guides/${g.slug}/`,
    nav: 'guides',
    ogType: 'article',
    body,
    schema: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: g.title,
        description: g.description,
        mainEntityOfPage: { '@type': 'WebPage', '@id': `${cfg.baseUrl}/guides/${g.slug}/` },
        image: ogImageUrl(),
        datePublished: g.datePublished,
        dateModified: TODAY,
        author: { '@type': 'Organization', name: cfg.siteName },
        publisher: { '@type': 'Organization', name: cfg.siteName, url: cfg.baseUrl },
      },
      breadcrumbSchema([['Home', '/'], ['Guides', '/guides/'], [g.category, `/guides/${g.slug}/`]]),
    ],
  }));
  addUrl(`/guides/${g.slug}/`, '0.85', 'monthly');
}

// 8) Submit a prompt page
writePage('submit/index.html', layout({
  title: 'Submit a Prompt',
  description: 'Share your best ChatGPT, Claude, Gemini, Midjourney, or coding prompt with the Promptsbook community via GitHub.',
  canonicalPath: '/submit/',
  nav: 'submit',
  body: `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumb"><a href="/">Home</a><span>/</span><span>Submit</span></nav>
      <h1>Submit a prompt</h1>
      <p>Have a prompt workflow that consistently saves time? Format it below and submit it directly through our public GitHub repository.</p>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <div class="form-card">
        <form id="submitPromptForm" data-repo="${esc(cfg.githubRepo)}">
          <div class="form-grid">
            <div class="form-field"><label for="st">Prompt title *</label><input id="st" name="title" placeholder="e.g., Weekly Bug Triage Brief" required /></div>
            <div class="form-field"><label for="sm">Target AI tool *</label><select id="sm" name="model">${tools.map(t => `<option>${esc(t.name)}</option>`).join('')}</select></div>
            <div class="form-field"><label for="sc">Category *</label><select id="sc" name="category">${categories.map(c => `<option>${esc(c.name)}</option>`).join('')}</select></div>
            <div class="form-field"><label for="sa">Your name / handle</label><input id="sa" name="author" placeholder="Optional credit" /></div>
            <div class="form-field full"><label for="sd">Short description *</label><input id="sd" name="desc" placeholder="One crisp sentence explaining what this prompt helps people do" required /></div>
            <div class="form-field full"><label for="sp">Prompt text (use [brackets] for variables) *</label><textarea id="sp" name="text" placeholder="Act as a ...\n\nInput: [paste here]\nOutput format: ..." required></textarea></div>
          </div>
          <div style="margin-top:18px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">
            <button class="btn-primary" type="submit">Prepare GitHub Submission →</button>
          </div>
        </form>
        <div id="submitResult"></div>
      </div>
    </div>
  </section>`,
}));
addUrl('/submit/', '0.6', 'monthly');

// 9) Open-Source Credits & Mega Repo Directory (/sources/)
writePage('sources/index.html', layout({
  title: 'Open-Source Prompt Credits & Repositories',
  description: 'Full attribution and licenses for open-source prompt libraries curated in Promptsbook, plus recommended mega GitHub prompt repositories.',
  canonicalPath: '/sources/',
  body: `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumb"><a href="/">Home</a><span>/</span><span>Open-Source Credits</span></nav>
      <h1>Open-Source Credits &amp; Repositories</h1>
      <p>Promptsbook combines ${origCount} original prompts optimized with structured prompt-engineering rules alongside carefully vetted prompts from open-licensed community collections.</p>
    </div>
  </section>
  <section class="section">
    <div class="container prose">
      <h2>Libraries integrated into Promptsbook</h2>
      <ul>
        <li><strong><a href="https://github.com/f/prompts.chat" target="_blank" rel="noopener">f/prompts.chat</a></strong> — <strong>CC0-1.0</strong> Public Domain.</li>
        <li><strong><a href="https://github.com/aj-geddes/useful-ai-prompts" target="_blank" rel="noopener">aj-geddes/useful-ai-prompts</a></strong> — Full XML/Role structured prompts under the <strong>MIT License</strong>.</li>
        <li><strong><a href="https://github.com/AICMO/AiCMO-Marketing-Prompt-Collection" target="_blank" rel="noopener">AICMO/AiCMO-Marketing-Prompt-Collection</a></strong> — Full agency marketing playbooks under <strong>Apache-2.0</strong>.</li>
        <li><strong><a href="https://github.com/AgriciDaniel/claude-prompts" target="_blank" rel="noopener">AgriciDaniel/claude-prompts</a></strong> — Visual, design, and video prompts under the <strong>MIT License</strong>.</li>
        <li><strong><a href="https://github.com/YouMind-OpenLab/awesome-nano-banana-pro-prompts" target="_blank" rel="noopener">YouMind-OpenLab/awesome-nano-banana-pro-prompts</a></strong> — Gemini image prompts under <strong>CC BY 4.0</strong>.</li>
        <li><strong><a href="https://github.com/SoraEase/sora-prompt" target="_blank" rel="noopener">SoraEase/sora-prompt</a></strong> — Cinematic Sora text-to-video prompts under <strong>CC0-1.0</strong>.</li>
      </ul>
      <h2>Further reading &amp; open references</h2>
      <ul>
        <li><strong><a href="https://github.com/promptslab/awesome-prompt-engineering" target="_blank" rel="noopener">promptslab/awesome-prompt-engineering</a></strong> — Curated prompt-engineering papers, tools, and guides.</li>
        <li><strong><a href="https://github.com/DepressionCenter/AI-prompt-database" target="_blank" rel="noopener">DepressionCenter/AI-prompt-database</a></strong> — Real-world academic examples from the University of Michigan (GPL-3.0).</li>
        <li><strong><a href="https://github.com/YouMind-OpenLab/awesome-gpt-image-2" target="_blank" rel="noopener">YouMind-OpenLab/awesome-gpt-image-2</a></strong> — GPT Image prompt gallery.</li>
      </ul>
      <h2>How we curate</h2>
      <p>Before any external prompt appears in Promptsbook, our pipeline removes duplicates, excludes NSFW or unsafe/jailbreak material, filters non-English fragments, normalizes placeholder syntax to <code>[bracketed fields]</code>, and preserves credit links back to the upstream repository.</p>
    </div>
  </section>`,
}));
addUrl('/sources/', '0.6', 'monthly');

// 10) Essential AdSense & Trust Pages
const trustPages = [
  {
    slug: 'about',
    title: 'About Promptsbook',
    desc: 'Learn about Promptsbook, our editorial mission, and how we curate clear, reusable AI prompts for everyone.',
    html: `
      <p><strong>Promptsbook</strong> (${esc(cfg.domain)}) is a free, fast, distraction-light AI prompt library built for writers, students, developers, designers, marketers, founders, and curious learners.</p>
      <h2>Why we built it</h2>
      <p>Most prompt websites bury simple text inside popups, logins, or bloated paywalls. Promptsbook takes the opposite approach: instant static pages, clean editorial reading, live <code>[placeholder]</code> customization, one-click copy, and zero account required to browse or bookmark.</p>
      <h2>What's inside</h2>
      <ul>
        <li><strong>${origCount} Pro Original prompts</strong> — structured with precise verbs, constraints, grounding rules, and clear output contracts.</li>
        <li><strong>${commCount} curated community prompts</strong> — vetted from CC0 and MIT open-source repositories with proper attribution.</li>
        <li><strong>${vault.length.toLocaleString()}+ searchable Vault prompts</strong> — instant client-side discovery when you need extra inspiration.</li>
        <li><strong>${guides.length} original prompt engineering guides</strong> — practical playbooks for ChatGPT, Claude, Gemini, Midjourney, Cursor, studying, and AI video.</li>
      </ul>
      <h2>Contact</h2>
      <p>Questions, corrections, takedown requests, or sponsorship inquiries? Reach us anytime via our <a href="/contact/">Contact page</a> or email <a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a>.</p>`,
  },
  {
    slug: 'editorial-policy',
    title: 'Editorial & Safety Policy',
    desc: 'How Promptsbook reviews, optimizes, attributes, and keeps AI prompts accurate, safe, and free of spam.',
    html: `
      <p>Every prompt published in our curated directory passes through a clear editorial and safety checklist before going live.</p>
      <h2>Quality standards</h2>
      <ul>
        <li><strong>Clarity &amp; structure:</strong> Prompts specify concrete goals, output formats, constraints, and fillable <code>[placeholders]</code>.</li>
        <li><strong>Honest grounding:</strong> Research and factual prompts remind AI models to flag uncertain claims rather than invent citations or statistics.</li>
        <li><strong>Zero hidden-reasoning bloat:</strong> We avoid asking models for fabricated chain-of-thought traces; instead we encourage auditable assumptions, evidence, and concise rationale.</li>
        <li><strong>Attribution:</strong> Community-sourced prompts always link back to their open-source repository and license.</li>
      </ul>
      <h2>What we exclude</h2>
      <p>We strictly reject jailbreaks, prompt-injection attacks, malware instructions, sexually explicit or NSFW content, hate speech, harassment, illegal instructions, and unvetted spam.</p>
      <h2>Reporting an issue</h2>
      <p>If you spot an inaccurate, outdated, or improperly attributed prompt, please let us know via our <a href="/contact/">Contact page</a> or open an issue on <a href="${esc(cfg.githubRepo)}" target="_blank" rel="noopener">GitHub</a>.</p>`,
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    desc: 'How Promptsbook handles cookies, local browser storage, analytics, and third-party advertising such as Google AdSense.',
    html: `
      <p><em>Last updated: ${TODAY}</em></p>
      <p>Your privacy matters. Promptsbook (${esc(cfg.domain)}) is designed to work without requiring user accounts or storing personal data on our servers.</p>
      <h2>1. Information we collect</h2>
      <ul>
        <li><strong>Local browser storage:</strong> Saved/bookmarked prompts and dark/light theme preference are stored solely in your own browser using <code>localStorage</code>. We cannot read or sell this data.</li>
        <li><strong>Contact form submissions:</strong> If you voluntarily submit a message through our Contact page, your name, email, and message are processed solely to respond to your inquiry.</li>
        <li><strong>Server &amp; hosting logs:</strong> Our hosting provider (Netlify) may process standard technical request metadata (IP address, browser type, requested URL) to serve pages reliably and prevent abuse.</li>
      </ul>
      <h2>2. Cookies &amp; third-party advertising (Google AdSense)</h2>
      <p>We partner with third-party advertising vendors, including <strong>Google AdSense</strong>, to support keeping Promptsbook free without paywalls or logins. Third-party vendors, including Google, use cookies or local identifiers to serve personalized or non-personalized ads based on your consent choices and visits to this website or other websites.</p>
      <p><strong>Personalized vs. non-personalized ads:</strong> Where required by law or supported by our Google Consent Management Platform (CMP), you may choose between personalized ads (using interest cookies) and non-personalized ads (contextual ads only, which still use limited cookies or local storage for frequency capping and fraud prevention). You may also manage or opt out of personalized advertising via <a href="https://myadcenter.google.com/" target="_blank" rel="noopener">Google Ad Center</a> or <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">aboutads.info</a>.</p>
      <h2>3. EEA, UK &amp; Swiss privacy rights (GDPR / UK GDPR)</h2>
      <p>If you visit from the European Economic Area (EEA), the United Kingdom, or Switzerland, you have the right to access, rectify, erase, restrict, or object to processing of personal data (such as voluntary contact form submissions), and to withdraw or modify your cookie/advertising consent at any time. To revoke or update consent, reopen the consent banner via the privacy settings link (when shown in EEA/UK regions), clear site cookies/storage in your browser settings, or contact us directly.</p>
      <h2>4. California &amp; US state privacy rights (CCPA / CPRA)</h2>
      <p>California and eligible US state residents have the right to know what categories of personal information (if any) are collected, request deletion of voluntarily submitted contact data, and opt out of the "sale" or "sharing" of personal information for cross-context behavioral advertising. Promptsbook does not sell personal email lists or browser-local prompt libraries; you can opt out of ad personalization at any time using the opt-out links above or your browser's Global Privacy Control (GPC) signal.</p>
      <h2>5. Analytics</h2>
      <p>We may use privacy-respecting analytics (such as Google Analytics) to understand which prompt categories and guides are most helpful. Analytics data is aggregated and used only to improve content quality.</p>
      <h2>6. External links</h2>
      <p>Promptsbook links to third-party AI tools (ChatGPT, Claude, Gemini, Perplexity, Midjourney) and open-source GitHub repositories. Their privacy policies apply once you leave our domain.</p>
      <h2>7. Contact</h2>
      <p>For privacy, GDPR, or CCPA/CPRA requests, email <a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a>.</p>`,
  },
  {
    slug: 'terms',
    title: 'Terms of Service',
    desc: 'Terms of use, content disclaimers, and licensing rules for using Promptsbook.',
    html: `
      <p><em>Last updated: ${TODAY}</em></p>
      <p>By accessing or using Promptsbook (${esc(cfg.domain)}), you agree to these simple, fair terms.</p>
      <h2>Use of prompts</h2>
      <p>Prompts in this library are free to copy, customize, and use in your personal, educational, and commercial workflows. Community prompts credited to upstream open-source repositories remain governed by their respective CC0-1.0 or MIT licenses.</p>
      <h2>No professional advice</h2>
      <p>Prompts in categories such as Finance, Business, Research, Career, or Education are provided strictly for <strong>educational and organizational purposes</strong>. They do not constitute legal, financial, tax, or medical advice. Always verify AI-generated facts, figures, and citations independently before making important decisions.</p>
      <h2>Acceptable use</h2>
      <p>Do not scrape Promptsbook aggressively in ways that degrade availability, misrepresent original editorial pages as your own without permission, or use prompts for unlawful or harmful activity.</p>
      <h2>Changes</h2>
      <p>We may update these terms occasionally as Promptsbook grows. Continued use indicates acceptance of the revised terms.</p>`,
  },
  {
    slug: 'contact',
    title: 'Contact Promptsbook',
    desc: 'Get in touch with the Promptsbook team for prompt requests, bug reports, attribution fixes, or partnerships.',
    html: `
      <p>Have a suggestion, attribution request, sponsorship question, or found a broken prompt? Send a quick note below — or email us directly at <a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a>.</p>
      <div id="contactSentBanner" style="display:none;margin-top:16px;padding:14px 18px;border-radius:12px;background:rgba(27,127,85,.12);border:1px solid rgba(27,127,85,.3);color:#14613f;font-weight:600">Thanks — your message was received! We reply from hello@aipromptbook.store.</div>
      <div class="form-card" style="margin-top:20px">
        <form name="contact" method="POST" data-netlify="true" action="/contact/?sent=1">
          <input type="hidden" name="form-name" value="contact" />
          <input type="hidden" name="lead_source" data-lead-source value="direct" />
          <div class="form-grid">
            <div class="form-field"><label for="cname">Name *</label><input id="cname" name="name" required /></div>
            <div class="form-field"><label for="cemail">Email *</label><input id="cemail" type="email" name="email" required /></div>
            <div class="form-field full"><label for="ctopic">Topic</label><select id="ctopic" name="topic"><option>General feedback</option><option>Report / update a prompt</option><option>Attribution / copyright inquiry</option><option>Sponsorship / collaboration</option></select></div>
            <div class="form-field full"><label for="cmsg">Message *</label><textarea id="cmsg" name="message" required style="font-family:var(--sans)"></textarea></div>
          </div>
          <button class="btn-primary" type="submit" style="margin-top:16px">Send message →</button>
        </form>
      </div>`,
  },
];

for (const tp of trustPages) {
  writePage(`${tp.slug}/index.html`, layout({
    title: tp.title,
    description: tp.desc,
    canonicalPath: `/${tp.slug}/`,
    body: `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb"><a href="/">Home</a><span>/</span><span>${esc(tp.title)}</span></nav>
        <h1>${esc(tp.title)}</h1>
        <p>${esc(tp.desc)}</p>
      </div>
    </section>
    <section class="section"><div class="container prose">${tp.html}</div></section>`,
  }));
  addUrl(`/${tp.slug}/`, '0.5', 'monthly');
}

function leadCaptureBand(pack = 'top-50', title = 'Get weekly deep AI prompts (free)', sub = 'One calm email when we ship fresh Role + Goal + Rules packs. Zero spam, unsubscribe anytime.') {
  return `<div class="form-card" style="max-width:860px;margin:40px auto 0;background:var(--plum-soft);border-color:transparent">
  <h3 style="margin:0 0 6px;font-family:var(--serif);font-size:24px;color:var(--plum)">${esc(title)}</h3>
  <p style="margin:0 0 14px;color:var(--ink-soft);font-size:14px">${esc(sub)}</p>
  <form name="newsletter" method="POST" data-netlify="true" action="/free-pack/?joined=1">
    <input type="hidden" name="form-name" value="newsletter" />
    <input type="hidden" name="pack_interest" value="${esc(pack)}" />
    <input type="hidden" name="lead_source" data-lead-source value="direct" />
    <input type="hidden" name="landing_page" data-lead-page value="" />
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <input type="email" name="email" placeholder="you@example.com" required style="flex:1;min-width:220px;height:42px;padding:0 14px;border-radius:10px;border:1px solid var(--line);background:var(--card)" />
      <button class="btn-primary" type="submit">Join Free List →</button>
      <a class="btn-secondary" href="/free-pack/" style="height:42px;display:inline-flex;align-items:center">4 Free Packs (.md)</a>
    </div>
  </form>
</div>`;
}

// 11) 404 Page & PWA Offline Fallback Page (/offline/)
writePage('404.html', layout({
  title: 'Page Not Found',
  description: `That page could not be found. Search ${grandTotal.toLocaleString()}+ AI prompts on Promptsbook.`,
  canonicalPath: '/404.html',
  noindex: true,
  body: `
  <section class="section" style="padding:90px 0;text-align:center">
    <div class="container">
      <span class="kicker">404</span>
      <h1 style="font-family:var(--serif);font-size:clamp(36px,6vw,56px);margin:14px 0">We couldn’t find that page.</h1>
      <p style="color:var(--muted);max-width:480px;margin:0 auto 26px">Try searching our ${prompts.length} curated prompts or explore the ${vault.length.toLocaleString()}+ Open-Source Vault.</p>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
        <a class="btn-primary" href="/explore/">Browse prompts →</a>
        <a class="btn-secondary" href="/">Back home</a>
      </div>
    </div>
  </section>`,
}));

writePage('offline/index.html', layout({
  title: 'You Are Offline',
  description: 'You are currently offline. Revisit cached Promptsbook pages or your locally saved prompt library.',
  canonicalPath: '/offline/',
  noindex: true,
  body: `
  <section class="section" style="padding:90px 0;text-align:center">
    <div class="container" style="max-width:560px">
      <span class="kicker">Offline Mode</span>
      <h1 style="font-family:var(--serif);font-size:clamp(34px,5.5vw,50px);margin:14px 0">You’re currently offline.</h1>
      <p style="color:var(--muted);margin:0 auto 26px">Your saved prompts and folders are stored locally in your browser. Open any cached section below or reconnect to browse the full ${grandTotal.toLocaleString()}+ prompt library.</p>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
        <a class="btn-primary" href="/library/">Open My Library →</a>
        <a class="btn-secondary" href="/explore/">Explore Prompts</a>
        <a class="btn-ghost" href="/">Back Home</a>
      </div>
    </div>
  </section>`,
}));

const toolCards = [
  { href: '/builder/', icon: '✦', title: 'AI Prompt Builder', desc: 'Turn a rough 1-line idea into a full Role + Goal + Rules + Output brief with shareable links.' },
  { href: '/grader/', icon: '◈', title: 'Prompt Quality Grader (0–100)', desc: 'Score any prompt across 8 engineering signals with instant fixes and auto-upgrade.' },
  { href: '/tools/token-estimator/', icon: '◒', title: 'Token & API Cost Estimator', desc: 'Estimate input/output tokens & 2026 API costs across OpenAI, Claude & Gemini plus trim filler.' },
  { href: '/tools/compare/', icon: '⇄', title: 'Prompt A vs B Comparator', desc: 'Compare two prompt drafts side-by-side across 8 quality checks to pick the sharper one.' },
  { href: '/tools/formatter/', icon: '</>', title: 'Prompt Formatter & Cleaner', desc: 'Convert messy text into Claude XML, ChatGPT Markdown, JSON System Prompt, or Midjourney specs.' },
  { href: '/tools/ai-finder/', icon: '⌕', title: 'AI Tool Finder Quiz', desc: '3 quick picks → get the best AI model, cost strategy & matching starter pack instantly.' },
  { href: '/tools/llms-txt/', icon: '◉', title: 'Free llms.txt Generator', desc: 'Generate a clean llms.txt file for your own website so ChatGPT, Claude & Perplexity cite you.' },
  { href: '/tools/checklist/', icon: '✓', title: 'Prompt Pre-Flight Checklist', desc: 'Interactive task-specific checklists for Writing, Coding, Research, Image & Video prompts.' },
  { href: '/tools/json-prompt-validator/', icon: '{}', title: 'JSON System Prompt Validator', desc: 'Validate, pretty-print, minify & audit structured JSON prompts for missing fields.' },
  { href: '/tools/role-generator/', icon: '◎', title: 'Expert Role Block Generator', desc: 'Create crisp XML or Markdown <role> persona headers tailored to your domain and tone.' },
  { href: '/tools/negative-prompt/', icon: '⊘', title: 'Negative Prompt Builder', desc: 'Build clean Midjourney --no flags & Stable Diffusion exclusions by image preset.' },
  { href: '/tools/word-to-token/', icon: '▤', title: 'Context Window Fit Checker', desc: 'Check whether your document fits inside 32K, 128K, 200K, 400K, 1M, or 2M windows.' },
  { href: '/tools/robots-ai/', icon: '🤖', title: 'AI-Crawler robots.txt Generator', desc: 'Configure Allow/Disallow rules for GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot & Google-Extended.' },
  { href: '/tools/prompt-diff/', icon: 'Δ', title: 'Visual Prompt Diff Highlighter', desc: 'Highlight exact word-level additions and removals between two prompt versions using client-side LCS diff.' },
  { href: '/tools/meta-preview/', icon: '⌕', title: 'Google SERP & Slug Previewer', desc: 'Preview title/description truncation and generate clean SEO URL slugs before publishing.' },
  { href: '/tools/schema-generator/', icon: '{ }', title: 'JSON-LD Schema Generator', desc: 'Generate valid Article, Organization, SoftwareApplication, or multi-Q&A FAQPage structured data snippets.' },
  { href: '/tools/utm-builder/', icon: '⊶', title: 'UTM Campaign Link Builder', desc: 'Build clean, tracked campaign URLs with 1-click social, newsletter, and referral presets.' },
  { href: '/tools/readability/', icon: '¶', title: 'Readability & AI-Cliché Auditor', desc: 'Score Flesch-Kincaid reading ease, flag robotic AI buzzwords, and strip fluff in one click.' },
  { href: '/tools/prompt-compressor/', icon: '⤧', title: 'Prompt Token Compressor', desc: 'Trim redundant phrasing from long prompts while preserving [placeholders], rules, and token savings.' },
  { href: '/tools/thread-splitter/', icon: '☰', title: 'Social Thread & Post Splitter', desc: 'Split long drafts into clean 260, 280, or 500-character X, Threads, Bluesky, or LinkedIn posts.' },
];

function toolRelatedStrip(currentHref) {
  const idx = toolCards.findIndex(tc => tc.href === currentHref);
  const rotated = idx >= 0
    ? [...toolCards.slice(idx + 1), ...toolCards.slice(0, idx)]
    : toolCards.filter(tc => tc.href !== currentHref);
  const picks = rotated.slice(0, 6);
  return `<nav class="tool-related" aria-label="Related free AI tools">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px">
      <strong style="font-size:14px">Related Free Tools</strong>
      <a class="text-link" href="/tools/" style="font-size:13px">All ${toolCards.length} free tools →</a>
    </div>
    <div class="sample-chips">
      ${picks.map(tc => `<a class="sample-chip" href="${tc.href}" style="text-decoration:none">${tc.icon} ${esc(tc.title)}</a>`).join('')}
    </div>
  </nav>`;
}

function toolSchema(name, url, bcItems) {
  const arr = [{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any (Web Browser)', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, url }];
  if (bcItems) arr.push(breadcrumbSchema(bcItems));
  return arr;
}

// 12) Free Viral Tools: /builder/ and /grader/ (Engineering as Marketing!)
writePage('builder/index.html', layout({
  title: 'Free AI Prompt Builder & Generator (ChatGPT, Claude, Gemini, Midjourney)',
  description: 'Turn any rough idea into a full-length, structured AI prompt with Role, Goal, Target Audience, Rules, Output Format, and Verification criteria — 100% free, shareable link, no login.',
  canonicalPath: '/builder/',
  nav: 'builder',
  scripts: ['/assets/tools.js'],
  schema: toolSchema('Promptsbook Free AI Prompt Builder', `${cfg.baseUrl}/builder/`, [['Home', '/'], ['Tools', '/tools/'], ['Prompt Builder', '/builder/']]),
  body: `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumb"><a href="/">Home</a><span>/</span><span>Prompt Builder</span></nav>
      <span class="kicker">Free Tool · Zero Sign-Up · Shareable</span>
      <h1>AI Prompt Builder &amp; Optimizer</h1>
      <p>Turn a messy 1-line idea into a full, model-tuned brief with Role, Goal, Audience, Rules, Output Format, and Done Criteria — formatted natively for ChatGPT, Claude, Gemini, Midjourney, Cursor, or Sora.</p>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <div class="form-card" style="max-width:860px">
        <form id="builderForm">
          <div class="form-grid">
            <div class="form-field full"><label for="bIdea">What do you want the AI to do? *</label><textarea id="bIdea" name="idea" style="min-height:92px;font-family:var(--sans)" placeholder="e.g., Audit my landing page copy and rewrite the hero to boost free signups" required></textarea></div>
            <div class="form-field"><label for="bTool">Target AI Tool</label><select id="bTool" name="tool">${tools.map(t => `<option>${esc(t.name)}</option>`).join('')}</select></div>
            <div class="form-field"><label for="bRole">Expert Role (optional)</label><input id="bRole" name="role" placeholder="e.g., senior conversion copywriter" /></div>
            <div class="form-field"><label for="bAud">Target Audience (optional)</label><input id="bAud" name="audience" placeholder="e.g., indie SaaS founders" /></div>
            <div class="form-field"><label for="bFmt">Output Format (optional)</label><input id="bFmt" name="format" placeholder="e.g., 3 hero variants + checklist" /></div>
            <div class="form-field full"><label for="bRules">Extra Constraints / Must-NOTs (optional)</label><input id="bRules" name="rules" placeholder="e.g., Under 120 words, no buzzwords, clear global English (US/UK/CA/AU)" /></div>
          </div>
          <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn-primary" type="submit">Generate Full Prompt →</button>
            <a class="btn-secondary" href="/grader/">Or Grade an Existing Prompt (0–100)</a>
          </div>
        </form>
      </div>

      <div id="builderResultCard" class="prompt-box" style="display:none;max-width:860px;margin-top:26px">
        <div class="prompt-box-head">
          <strong>Your Full Production Prompt</strong>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn-secondary btn-sm" id="builderShareBtn" type="button">Copy Share Link</button>
            <button class="btn-primary btn-sm" id="builderCopyBtn" type="button">Copy Prompt</button>
          </div>
        </div>
        <pre class="prompt-pre" id="builderOutput"></pre>
        <div class="prompt-actions">
          <a class="btn-secondary btn-sm" id="builderOpenGpt" href="https://chatgpt.com/" target="_blank" rel="noopener nofollow">Open in ChatGPT ↗</a>
          <a class="btn-secondary btn-sm" id="builderOpenClaude" href="https://claude.ai/" target="_blank" rel="noopener nofollow">Open in Claude ↗</a>
          <a class="btn-secondary btn-sm" id="builderOpenPerp" href="https://www.perplexity.ai/" target="_blank" rel="noopener nofollow">Open in Perplexity ↗</a>
        </div>
      </div>
      ${leadCaptureBand('builder', 'Get fresh prompt frameworks every week', 'Liked the Builder? Join our free list for new Role + Goal + Rules packs and 4 instant Markdown downloads.')}
      <div style="max-width:860px">${toolRelatedStrip('/builder/')}</div>
      ${adSlot('articleBottom')}
    </div>
  </section>`,
}));
addUrl('/builder/', '0.95', 'weekly');

writePage('grader/index.html', layout({
  title: 'Free AI Prompt Quality Grader (Score Your Prompt 0–100)',
  description: 'Paste any ChatGPT, Claude, Gemini, Midjourney, or coding prompt to score it 0–100 across engineering or visual criteria — with instant fixes and Builder handoff.',
  canonicalPath: '/grader/',
  nav: 'grader',
  scripts: ['/assets/tools.js'],
  schema: toolSchema('Promptsbook AI Prompt Quality Grader', `${cfg.baseUrl}/grader/`, [['Home', '/'], ['Tools', '/tools/'], ['Prompt Grader', '/grader/']]),
  body: `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumb"><a href="/">Home</a><span>/</span><span>Prompt Grader</span></nav>
      <span class="kicker">Free Viral Checker · Instant 0–100 Score</span>
      <h1>AI Prompt Quality Grader</h1>
      <p>Paste any prompt below to score it out of 100 across Role, Task Clarity, Audience, Constraints, Output Format, Grounding, Placeholders, and Hidden-Reasoning Hygiene (or visual camera/lighting rules for Midjourney &amp; Sora).</p>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <div class="form-card" style="max-width:860px">
        <form id="graderForm">
          <div class="form-grid" style="margin-bottom:14px">
            <div class="form-field">
              <label for="gMode">Grading Mode</label>
              <select id="gMode" name="mode">
                <option value="auto">Auto-detect (Text vs Visual)</option>
                <option value="text">Text / Writing / Business</option>
                <option value="image">Visual / Midjourney / Sora / DALL·E</option>
                <option value="coding">Coding / Cursor / Debugging</option>
              </select>
            </div>
            <div class="form-field">
              <label>Try a 1-click sample</label>
              <div class="sample-chips">
                <button class="sample-chip" type="button" data-grader-sample="text">Writing sample</button>
                <button class="sample-chip" type="button" data-grader-sample="image">Midjourney sample</button>
                <button class="sample-chip" type="button" data-grader-sample="coding">Coding sample</button>
              </div>
            </div>
          </div>
          <div class="form-field full">
            <label for="gPrompt">Paste your prompt to grade *</label>
            <textarea id="gPrompt" name="prompt" style="min-height:165px" placeholder="e.g., Write a blog post about AI tools for students" required></textarea>
          </div>
          <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn-primary" type="submit">Grade My Prompt (0–100) →</button>
            <a class="btn-secondary" href="/builder/">Build a New Prompt</a>
          </div>
        </form>
      </div>
      <div id="graderResult" style="display:none;max-width:860px;margin-top:26px"></div>
      ${leadCaptureBand('grader', 'Want prompts that already score 85+?', 'Download our 4 free Markdown prompt packs & get weekly high-scoring briefs — no spam, unsubscribe anytime.')}
      <div style="max-width:860px">${toolRelatedStrip('/grader/')}</div>
      ${adSlot('articleBottom')}
    </div>
  </section>`,
}));
addUrl('/grader/', '0.95', 'weekly');

// 13) High-Converting Comparison / Alternative SEO Pages
const altPages = [
  {
    slug: 'promptbase',
    name: 'PromptBase',
    title: `Free PromptBase Alternative (2026) — ${grandTotal.toLocaleString()}+ Free AI Prompts`,
    desc: `Looking for a free PromptBase alternative without buying individual prompts? Explore ${grandTotal.toLocaleString()}+ vetted, full-length AI prompts with live placeholder customization on Promptsbook.`,
    rows: [
      ['Pricing', 'Paid per prompt ($2–$10+)', '100% Free — no paywalls'],
      ['Sign-up required', 'Yes, to buy/view full prompts', 'No account required'],
      ['Live placeholder filler', 'Manual editing after buying', 'Built-in live input boxes'],
      ['Free Prompt Builder & Grader', 'No', 'Yes (/builder/ & /grader/)'],
      ['Full-length Role + Rules briefs', 'Varies by seller', `${deepCount.toLocaleString()}+ deep structured briefs`],
    ],
    verdict: `PromptBase can make sense if you want exclusive commissioned Midjourney art packs from a single seller. For everyday writing, coding, marketing, study, research, and image prompts you can customize and copy free in seconds, Promptsbook gives you ${grandTotal.toLocaleString()}+ ready briefs with zero signup.`,
  },
  {
    slug: 'flowgpt',
    name: 'FlowGPT',
    title: 'Clean, Safe FlowGPT Alternative (2026) — Zero Clutter, Pro Prompts',
    desc: `Want a calmer, family-safe FlowGPT alternative built for real work instead of noisy roleplay bots? Browse ${grandTotal.toLocaleString()}+ structured, AdSense-safe prompts on Promptsbook.`,
    rows: [
      ['Focus', 'Heavy character roleplay & social feeds', 'Practical work, study, coding & creative prompts'],
      ['Safety & filtering', 'Mixed user-generated quality', 'Vetted, clean, zero NSFW/jailbreaks'],
      ['Page speed & clutter', 'Heavy SPA feed', 'Instant static HTML pages'],
      ['Direct tool launch', 'In-platform chat wrapper', '1-click open in ChatGPT, Claude & Perplexity'],
      ['Prompt Grader (0–100)', 'No', 'Yes — free built-in checker'],
    ],
    verdict: 'If you enjoy fictional character chats, FlowGPT has a big entertainment feed. If you want fast, clean, copy-ready productivity, engineering, study, and marketing prompts that work directly inside your own ChatGPT, Claude, or Gemini account, Promptsbook is built for you.',
  },
  {
    slug: 'aiprm',
    name: 'AIPRM',
    title: 'No-Extension AIPRM Alternative (2026) — Works in ChatGPT, Claude & Gemini',
    desc: 'Tired of installing Chrome extensions just to access prompts inside ChatGPT? Promptsbook is a fast, extension-free alternative supporting 10+ AI tools.',
    rows: [
      ['Browser extension required', 'Yes (Chrome extension)', 'No — works on any browser & phone'],
      ['AI tools supported', 'Primarily ChatGPT', 'ChatGPT, Claude, Gemini, Midjourney, Cursor, Sora & more'],
      ['Free plan limits', 'Limited features on free tier', `All ${grandTotal.toLocaleString()}+ prompts free`],
      ['Privacy', 'Extension injects inside AI tabs', 'Zero extensions; localStorage only'],
      ['Shareable custom links', 'Team plan features', 'Free instant share links in /builder/'],
    ],
    verdict: 'AIPRM is handy if your team lives exclusively inside ChatGPT on desktop Chrome. Promptsbook works seamlessly on mobile, Safari, Firefox, Chrome, and across Claude, Gemini, Perplexity, Cursor, and Midjourney with zero browser extension permissions.',
  },
];

for (const a of altPages) {
  writePage(`alternatives/${a.slug}/index.html`, layout({
    title: a.title,
    description: a.desc,
    canonicalPath: `/alternatives/${a.slug}/`,
    schema: [breadcrumbSchema([['Home', '/'], ['Alternatives', '/explore/'], [a.name, `/alternatives/${a.slug}/`]])],
    body: `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb"><a href="/">Home</a><span>/</span><span>Alternatives</span><span>/</span><span>${esc(a.name)}</span></nav>
        <span class="kicker">Honest Comparison · 2026</span>
        <h1>Best Free ${esc(a.name)} Alternative</h1>
        <p>${esc(a.desc)}</p>
      </div>
    </section>
    <section class="section">
      <div class="container prose" style="max-width:920px">
        <table class="cmp-table">
          <thead><tr><th>Feature</th><th>${esc(a.name)}</th><th>Promptsbook</th></tr></thead>
          <tbody>
            ${a.rows.map(r => `<tr><td><strong>${esc(r[0])}</strong></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}
          </tbody>
        </table>
        <h2>Honest verdict</h2>
        <p>${esc(a.verdict)}</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:24px">
          <a class="btn-primary" href="/explore/">Explore ${prompts.length.toLocaleString()} Curated Prompts →</a>
          <a class="btn-secondary" href="/builder/">Try Free Prompt Builder</a>
        </div>
      </div>
    </section>`,
  }));
  addUrl(`/alternatives/${a.slug}/`, '0.85', 'monthly');
}

// 14) High-Intent Audience / Use-Case Pages (/for/*)
const audiences = [
  { slug: 'students', name: 'Students & Exam Prep', cats: ['education-study', 'research', 'writing-content'], intro: 'Active-recall tutors, hint-mode math coaches, Anki flashcards, mock tests, mistake-log analyzers, and essay outlines built for faster exam retention.' },
  { slug: 'developers', name: 'Developers & Engineers', cats: ['coding-development', 'productivity', 'research'], intro: 'Senior-level code reviews, systematic root-cause debuggers, Cursor/Copilot file-scope blueprints, SQL optimizers, unit tests, and security checklists.' },
  { slug: 'marketers', name: 'Marketers & SEO Teams', cats: ['marketing', 'social-media', 'writing-content'], intro: 'Landing page teardowns, SEO topical clusters, Meta/Google ad packs, email sequences, voice-of-customer miners, and full agency growth playbooks.' },
  { slug: 'creators', name: 'YouTubers & Creators', cats: ['social-media', 'video-audio', 'image-generation'], intro: 'High-retention YouTube hooks, Shorts/Reels scripts, title+thumbnail pairings, Midjourney/Gemini art direction, Sora camera prompts, and repurposing flows.' },
  { slug: 'founders', name: 'Founders & Freelancers', cats: ['business', 'career-freelancing', 'finance'], intro: 'Positioning frameworks, one-page PRDs, SaaS pricing models, client proposals, scope-creep boundaries, cold outreach, and financial clarity templates.' },
];

for (const au of audiences) {
  const picks = prompts.filter(p => au.cats.includes(p.cat)).slice(0, 18);
  writePage(`for/${au.slug}/index.html`, layout({
    title: `Best Free AI Prompts for ${au.name} (2026)`,
    description: `${au.intro} Copy and customize free prompts for ChatGPT, Claude, and Gemini.`,
    canonicalPath: `/for/${au.slug}/`,
    schema: [breadcrumbSchema([['Home', '/'], ['Explore', '/explore/'], [`For ${au.name}`, `/for/${au.slug}/`]])],
    body: `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb"><a href="/">Home</a><span>/</span><span>For ${esc(au.name)}</span></nav>
        <span class="kicker">Curated Starter Pack</span>
        <h1>Best AI Prompts for ${esc(au.name)}</h1>
        <p>${esc(au.intro)}</p>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <div class="prompt-grid">${picks.map(promptCardHtml).join('\n')}</div>
        <div style="text-align:center;margin-top:32px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <a class="btn-primary" href="/explore/">Browse all ${prompts.length.toLocaleString()} prompts →</a>
          <a class="btn-secondary" href="/builder/">Build a custom prompt</a>
        </div>
        ${leadCaptureBand('for-' + au.slug, `Free ${au.name} Prompt Drop`, `Get our top curated prompts for ${au.name.toLowerCase()} plus 4 free offline Markdown cheat sheets.`)}
      </div>
    </section>`,
  }));
  addUrl(`/for/${au.slug}/`, '0.85', 'weekly');
}

// 15) Free Lead Magnet Packs (/free-pack/ + 4 downloadable Markdown cheat sheets!)
function makePackMd(title, subtitle, list) {
  return [
    `# ${title}`,
    `> ${subtitle}`,
    `> Free offline edition from **https://aipromptbook.store** — ${grandTotal.toLocaleString()}+ total prompts, ${toolCards.length} free client-side tools (/tools/), and 0–100 Grader (/grader/).`,
    ``,
    ...list.map((p, i) => [
      `---`,
      `## ${i + 1}. ${p.title}`,
      `**Category:** ${p.catName} | **Best Tool:** ${p.model} | **Link:** ${cfg.baseUrl}/prompt/${p.slug}/`,
      ``,
      p.desc,
      ``,
      '```text',
      p.text,
      '```',
      ``,
    ].join('\n')),
  ].join('\n');
}

const top50 = prompts.filter(p => p.origin === 'original').slice(0, 50);
const coding25 = prompts.filter(p => p.cat === 'coding-development').sort((a, b) => (b.origin === 'original') - (a.origin === 'original')).slice(0, 25);
const marketing25 = prompts.filter(p => ['marketing', 'social-media'].includes(p.cat)).sort((a, b) => (b.origin === 'original') - (a.origin === 'original')).slice(0, 25);
const study25 = prompts.filter(p => ['education-study', 'research'].includes(p.cat)).sort((a, b) => (b.origin === 'original') - (a.origin === 'original')).slice(0, 25);

writePage('downloads/promptsbook-top-50-prompts.md', makePackMd('Promptsbook — Top 50 Deep AI Prompts Cheat Sheet (2026)', 'Our 50 highest-impact Role + Goal + Rules briefs across every category.', top50));
writePage('downloads/coding-dev-pack.md', makePackMd('Promptsbook — Top 25 Coding & Debugging Prompts (2026)', 'Senior code reviews, root-cause debuggers, Cursor blueprints, SQL, tests & security checklists.', coding25));
writePage('downloads/marketing-seo-pack.md', makePackMd('Promptsbook — Top 25 Marketing & SEO Prompts (2026)', 'Landing page teardowns, topical clusters, ad packs, positioning & launch playbooks.', marketing25));
writePage('downloads/study-exam-pack.md', makePackMd('Promptsbook — Top 25 Study & Active Recall Prompts (2026)', 'Adaptive tutors, mock exams, Feynman breakdowns, flashcards & research synthesis.', study25));

writePage('free-pack/index.html', layout({
  title: '4 Free AI Prompt Cheat Sheets — Top 50, Coding, Marketing & Study (.md)',
  description: 'Instant download of 4 free Markdown prompt packs (Top 50 All-Rounder, 25 Coding & Dev, 25 Marketing & SEO, 25 Study & Exam Prep) — zero login required.',
  canonicalPath: '/free-pack/',
  schema: [breadcrumbSchema([['Home', '/'], ['Free Prompt Packs', '/free-pack/']])],
  body: `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumb"><a href="/">Home</a><span>/</span><span>Free Prompt Packs</span></nav>
      <span class="kicker">4 Free Offline Downloads · Instant Access · No Login</span>
      <h1>Free Pro AI Prompt Cheat Sheets</h1>
      <p>Save our best full-length structured prompts (Role, Goal, Audience, Rules, Output Format &amp; Verification) right in Notion, Obsidian, or VS Code — 100% free.</p>
    </div>
  </section>
  <section class="section">
    <div class="container detail-layout">
      <div>
        <div id="joinedBanner" style="display:none;margin-bottom:18px;padding:16px 20px;border-radius:12px;background:rgba(27,127,85,.12);border:1px solid rgba(27,127,85,.3);color:#14613f;font-weight:600">You’re on the list! Thanks for joining — download any of the 4 free packs below right away.</div>
        <div style="display:grid;gap:14px">
          <div class="info-card" style="padding:24px">
            <h2 style="font-family:var(--serif);margin:0 0 8px">1. Top 50 All-Rounder Cheat Sheet</h2>
            <p style="color:var(--muted);margin:0 0 14px">Our 50 best Pro Original briefs across Writing, Coding, Marketing, Study, Research, Image &amp; Video.</p>
            <a class="btn-primary btn-sm" href="/downloads/promptsbook-top-50-prompts.md" download="promptsbook-top-50-prompts.md">Download Top 50 (.md) →</a>
          </div>
          <div class="info-card" style="padding:24px">
            <h2 style="font-family:var(--serif);margin:0 0 8px">2. Coding &amp; Debugging Pack (25 Briefs)</h2>
            <p style="color:var(--muted);margin:0 0 14px">Senior code reviews, root-cause debuggers, Cursor/Copilot specs, tests, SQL &amp; security checks.</p>
            <a class="btn-secondary btn-sm" href="/downloads/coding-dev-pack.md" download="coding-dev-pack.md">Download Coding Pack (.md) →</a>
          </div>
          <div class="info-card" style="padding:24px">
            <h2 style="font-family:var(--serif);margin:0 0 8px">3. Marketing &amp; SEO Pack (25 Briefs)</h2>
            <p style="color:var(--muted);margin:0 0 14px">Landing page teardowns, SEO clusters, ad matrices, cold outreach &amp; social hooks.</p>
            <a class="btn-secondary btn-sm" href="/downloads/marketing-seo-pack.md" download="marketing-seo-pack.md">Download Marketing Pack (.md) →</a>
          </div>
          <div class="info-card" style="padding:24px">
            <h2 style="font-family:var(--serif);margin:0 0 8px">4. Study &amp; Active Recall Pack (25 Briefs)</h2>
            <p style="color:var(--muted);margin:0 0 14px">Adaptive tutors, exam mock generators, Feynman explainers, essay outlines &amp; fact-checks.</p>
            <a class="btn-secondary btn-sm" href="/downloads/study-exam-pack.md" download="study-exam-pack.md">Download Study Pack (.md) →</a>
          </div>
        </div>
        <div class="form-card" style="margin-top:22px">
          <h3 style="margin:0 0 6px;font-family:var(--serif);font-size:24px">Get new weekly deep prompts by email</h3>
          <p style="margin:0 0 16px;color:var(--muted);font-size:14px">Optional — one calm email when we ship fresh prompt packs &amp; guides. Zero spam, unsubscribe anytime.</p>
          <form name="newsletter" method="POST" data-netlify="true" action="/free-pack/?joined=1">
            <input type="hidden" name="form-name" value="newsletter" />
            <input type="hidden" name="pack_interest" value="free-pack-hub" />
            <input type="hidden" name="lead_source" data-lead-source value="direct" />
            <input type="hidden" name="landing_page" data-lead-page value="" />
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <input type="email" name="email" placeholder="you@example.com" required style="flex:1;min-width:220px;height:42px;padding:0 14px;border-radius:10px;border:1px solid var(--line);background:var(--paper)" />
              <button class="btn-primary" type="submit">Join Free List →</button>
            </div>
          </form>
        </div>
      </div>
      <aside>
        <div class="info-card">
          <h3>What’s inside</h3>
          <ul class="meta-list">
            <li><span>Packs</span><strong>4 Free Cheat Sheets</strong></li>
            <li><span>Prompts</span><strong>125 Curated Briefs</strong></li>
            <li><span>Format</span><strong>Clean Markdown (.md)</strong></li>
            <li><span>Works with</span><strong>Notion / Obsidian / Cursor</strong></li>
            <li><span>Price</span><strong>Free ($0)</strong></li>
          </ul>
        </div>
      </aside>
    </div>
  </section>`,
}));
addUrl('/free-pack/', '0.9', 'monthly');

fs.copyFileSync(path.join(ROOT, 'sw.js'), path.join(DIST, 'sw.js'));

// 16) My Personal Local Library (/library/) — Zero Login, Custom Folders, History, Streak, Export/Import!
writePage('library/index.html', layout({
  title: 'My Library — Saved Prompts, Custom Folders & Streak (No Login)',
  description: 'Organize saved AI prompts into custom folders, view recently visited prompts, track your daily streak, and export/import JSON backups — 100% locally in your browser.',
  canonicalPath: '/library/',
  noindex: true,
  scripts: ['/assets/library.js'],
  body: `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumb"><a href="/">Home</a><span>/</span><span>My Library</span></nav>
      <span class="kicker">Zero Login · Stored Locally in Browser</span>
      <h1>My Personal Prompt Library</h1>
      <p>Bookmark favorites, organize custom folders, review history, and back up everything as JSON — zero accounts, zero tracking.</p>
    </div>
  </section>
  <section class="section">
    <div class="container" id="libraryApp">
      <div class="empty-state"><h3>Loading your local library…</h3></div>
    </div>
  </section>`,
}));

// 17) Free AI Prompt Toolkit Hub (/tools/) + 18 Client-Side Free SEO Tools (20 Total with Builder & Grader)
writePage('tools/index.html', layout({
  title: '20 Free AI Prompt & SEO Tools — Builder, Grader, Diff, UTM, Compressor & More',
  description: '20 free login-free AI prompt & SEO tools: Builder, 0–100 Grader, Prompt Diff, Token Compressor, Readability Auditor, Thread Splitter, UTM Builder, robots.txt, Schema Generator & more.',
  canonicalPath: '/tools/',
  nav: 'tools',
  schema: [breadcrumbSchema([['Home', '/'], ['Free Tools', '/tools/']])],
  body: `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumb"><a href="/">Home</a><span>/</span><span>Free Tools</span></nav>
      <span class="kicker">20 Free Utilities · 100% Browser-Side · Zero Login</span>
      <h1>Free AI Prompt Toolkit</h1>
      <p>Fast, privacy-first utilities that process everything directly inside your browser — zero sign-ups, zero fake AI calls, zero data leaving your device.</p>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <div class="tool-hub-grid">
        ${toolCards.map(tc => `<a class="tool-hub-card" href="${tc.href}"><div class="tool-hub-icon">${tc.icon}</div><h2 style="font-family:var(--serif);font-size:21px;margin:0">${esc(tc.title)}</h2><p style="margin:0;color:var(--muted);font-size:14px;flex:1">${esc(tc.desc)}</p><span class="text-link">Open tool →</span></a>`).join('')}
      </div>
      ${leadCaptureBand('tools-hub', 'Get new free AI tools & prompt packs first', 'Join the free list for new browser-side utilities + 4 instant Markdown prompt cheat sheets.')}
    </div>
  </section>`,
}));
addUrl('/tools/', '0.95', 'weekly');

writePage('tools/token-estimator/index.html', layout({
  title: 'Free AI Token Counter & API Cost Estimator (OpenAI, Claude, Gemini 2026)',
  description: 'Estimate prompt tokens, detect filler phrase bloat, and compare API costs per 1M tokens across OpenAI, Claude, and Gemini — 100% free in your browser.',
  canonicalPath: '/tools/token-estimator/',
  nav: 'tools',
  scripts: ['/assets/toolkit.js'],
  schema: toolSchema('Promptsbook Token & API Cost Estimator', `${cfg.baseUrl}/tools/token-estimator/`, [['Home', '/'], ['Tools', '/tools/'], ['Token Estimator', '/tools/token-estimator/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>Token Estimator</span></nav><span class="kicker">Local Client-Side Estimator</span><h1>Prompt Token &amp; API Cost Estimator</h1><p>Estimate BPE tokens, trim wasteful filler phrases, and compare approximate 2026 API costs across OpenAI, Claude, and Gemini tiers. Always verify final billing on your provider’s official pricing page.</p></div></section>
  <section class="section"><div class="container" style="max-width:960px">
    <div class="form-card" style="max-width:none">
      <div class="form-field full"><label for="tokInput">Paste your prompt or context text</label><textarea id="tokInput" style="min-height:170px" placeholder="Paste any system prompt, article, or code snippet here…"></textarea></div>
      <div class="form-grid" style="margin-top:14px">
        <div class="form-field"><label for="tokOutCount">Expected output tokens / call</label><input id="tokOutCount" type="number" value="500" min="0" /></div>
        <div class="form-field"><label for="tokCalls">Monthly API calls</label><input id="tokCalls" type="number" value="1000" min="1" /></div>
      </div>
      <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-top:14px">
        <label style="display:inline-flex;align-items:center;gap:7px;font-size:13.5px;font-weight:600;cursor:pointer"><input type="checkbox" id="tokBatch" /> Apply 50% Batch API discount</label>
        <button class="btn-secondary btn-sm" id="tokTrimBtn" type="button">Trim Filler Phrases</button>
      </div>
    </div>
    <div class="stat-grid-4" id="tokStats"></div>
    <table class="cmp-table"><thead><tr><th>Model Tier (2026 Range)</th><th>In / Out per 1M</th><th>Context</th><th>Est. / Call</th><th>Est. Total</th></tr></thead><tbody id="tokTableBody"></tbody></table>
    <p style="font-size:12.5px;color:var(--muted)">Note: Token counts use an honest client-side heuristic (~4.1 chars/token blended with word/symbol count); pricing figures are representative estimates, not live billing quotes.</p>
    ${toolRelatedStrip('/tools/token-estimator/')}
  </div></section>`,
}));
addUrl('/tools/token-estimator/', '0.9', 'monthly');

writePage('tools/compare/index.html', layout({
  title: 'Prompt A vs Prompt B Comparator — Free Side-by-Side Prompt Grader',
  description: 'Compare two AI prompts side-by-side across 8 prompt-engineering criteria, token count, and clarity score to pick the winner before running.',
  canonicalPath: '/tools/compare/',
  nav: 'tools',
  scripts: ['/assets/toolkit.js'],
  schema: toolSchema('Promptsbook Prompt A vs B Comparator', `${cfg.baseUrl}/tools/compare/`, [['Home', '/'], ['Tools', '/tools/'], ['Compare', '/tools/compare/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>Compare</span></nav><span class="kicker">Free A/B Prompt Analyzer</span><h1>Prompt A vs Prompt B Comparator</h1><p>Paste two versions of a prompt to compare their structure, constraints, grounding rules, token weight, and score out of 100.</p></div></section>
  <section class="section"><div class="container" style="max-width:980px">
    <div class="form-grid">
      <div class="form-field"><label for="cmpA">Prompt A</label><textarea id="cmpA" style="min-height:200px" placeholder="Paste your first prompt version…"></textarea></div>
      <div class="form-field"><label for="cmpB">Prompt B</label><textarea id="cmpB" style="min-height:200px" placeholder="Paste your second prompt version…"></textarea></div>
    </div>
    <button class="btn-primary" id="cmpRunBtn" type="button" style="margin-top:16px">Compare Both Prompts →</button>
    <div id="cmpResult" style="display:none;margin-top:24px"></div>
    ${toolRelatedStrip('/tools/compare/')}
  </div></section>`,
}));
addUrl('/tools/compare/', '0.9', 'monthly');

writePage('tools/formatter/index.html', layout({
  title: 'Free Prompt Formatter & Cleaner (Claude XML, Markdown, JSON, Midjourney)',
  description: 'Convert rough prompts cleanly into Claude XML tags, ChatGPT Markdown briefs, JSON system prompts, or Midjourney comma-separated descriptors.',
  canonicalPath: '/tools/formatter/',
  nav: 'tools',
  scripts: ['/assets/toolkit.js'],
  schema: toolSchema('Promptsbook Prompt Formatter & Cleaner', `${cfg.baseUrl}/tools/formatter/`, [['Home', '/'], ['Tools', '/tools/'], ['Formatter', '/tools/formatter/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>Formatter</span></nav><span class="kicker">Multi-Model Syntax Converter</span><h1>Prompt Formatter &amp; Cleaner</h1><p>Convert any raw prompt into clean Claude XML, ChatGPT Markdown, JSON system-prompt schema, or Midjourney descriptors — stripping filler clichés automatically.</p></div></section>
  <section class="section"><div class="container" style="max-width:860px">
    <div class="form-card" style="max-width:none"><form id="fmtForm">
      <div class="form-field full"><label for="fmtRaw">Raw prompt text *</label><textarea id="fmtRaw" name="raw" style="min-height:150px" placeholder="Paste any messy prompt here…" required></textarea></div>
      <div class="form-field" style="margin-top:14px;max-width:340px"><label for="fmtTarget">Target Format</label><select id="fmtTarget" name="target"><option value="claude-xml">Claude XML Tags (&lt;role&gt; / &lt;task&gt;)</option><option value="chatgpt-md">ChatGPT Markdown Brief</option><option value="json-system">JSON System Prompt</option><option value="midjourney">Midjourney Comma Descriptors</option></select></div>
      <button class="btn-primary" type="submit" style="margin-top:16px">Format &amp; Clean →</button>
    </form></div>
    <div id="fmtResultWrap" class="prompt-box" style="display:none;margin-top:24px"><div class="prompt-box-head"><strong>Formatted Output</strong><div style="display:flex;gap:8px"><button class="btn-secondary btn-sm" id="fmtDlBtn" type="button">Download .txt</button><button class="btn-primary btn-sm" id="fmtCopyBtn" type="button">Copy</button></div></div><pre class="prompt-pre" id="fmtOutput"></pre></div>
    ${toolRelatedStrip('/tools/formatter/')}
  </div></section>`,
}));
addUrl('/tools/formatter/', '0.9', 'monthly');

writePage('tools/ai-finder/index.html', layout({
  title: 'AI Tool Finder Quiz — Which AI Is Best for My Task? (2026)',
  description: 'Answer 3 quick questions to find the best AI model (ChatGPT, Claude, Gemini, Perplexity, Cursor, Midjourney, or Sora) and starter prompt pack for your goal.',
  canonicalPath: '/tools/ai-finder/',
  nav: 'tools',
  scripts: ['/assets/toolkit.js'],
  schema: toolSchema('Promptsbook AI Tool Finder Quiz', `${cfg.baseUrl}/tools/ai-finder/`, [['Home', '/'], ['Tools', '/tools/'], ['AI Finder', '/tools/ai-finder/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>AI Finder</span></nav><span class="kicker">3-Click Recommender</span><h1>Which AI Tool Fits Your Task?</h1><p>Pick your goal, preferred prompt depth, and budget — get a clear recommendation plus matching copy-ready starter prompts.</p></div></section>
  <section class="section"><div class="container" style="max-width:760px">
    <div class="form-card" style="max-width:none"><form id="finderForm"><div class="form-grid">
      <div class="form-field full"><label for="fnGoal">What is your #1 goal today?</label><select id="fnGoal" name="goal"><option value="writing">Writing, editing &amp; newsletters</option><option value="coding">Coding, debugging &amp; refactoring</option><option value="research">Deep research &amp; fact-checking</option><option value="study">Exam prep, tutoring &amp; notes</option><option value="marketing">Marketing, SEO &amp; landing pages</option><option value="images">Logos, product shots &amp; images</option><option value="video">AI video clips &amp; scripts</option></select></div>
      <div class="form-field"><label for="fnStyle">Preferred workflow</label><select id="fnStyle" name="style"><option value="long">Deep full-length briefs</option><option value="quick">Fast customizable templates</option></select></div>
      <div class="form-field"><label for="fnBudget">Budget</label><select id="fnBudget" name="budget"><option value="free">Free web tier only</option><option value="api">Paid / API volume</option></select></div>
    </div><button class="btn-primary" type="submit" style="margin-top:16px">Find My Best AI Tool →</button></form></div>
    <div id="finderResult" style="display:none;margin-top:24px"></div>
    ${toolRelatedStrip('/tools/ai-finder/')}
  </div></section>`,
}));
addUrl('/tools/ai-finder/', '0.88', 'monthly');

writePage('tools/llms-txt/index.html', layout({
  title: 'Free llms.txt Generator for SEO & AI Search (ChatGPT, Claude, Perplexity)',
  description: 'Create a valid, structured llms.txt file for your website in seconds so ChatGPT Search, Claude, and Perplexity understand and cite your pages accurately.',
  canonicalPath: '/tools/llms-txt/',
  nav: 'tools',
  scripts: ['/assets/toolkit.js'],
  schema: toolSchema('Promptsbook Free llms.txt Generator', `${cfg.baseUrl}/tools/llms-txt/`, [['Home', '/'], ['Tools', '/tools/'], ['llms.txt Generator', '/tools/llms-txt/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>llms.txt Generator</span></nav><span class="kicker">GEO / AI-Search Utility</span><h1>Free llms.txt Generator</h1><p>Help ChatGPT Search, Perplexity, and Claude read your website cleanly. Fill your site details and download a ready-to-upload <code>llms.txt</code> file.</p></div></section>
  <section class="section"><div class="container" style="max-width:860px">
    <div class="form-card" style="max-width:none"><form id="llmsForm"><div class="form-grid">
      <div class="form-field"><label for="lmName">Website / Brand Name *</label><input id="lmName" name="name" placeholder="Promptsbook" required /></div>
      <div class="form-field"><label for="lmUrl">Website URL *</label><input id="lmUrl" name="url" placeholder="https://example.com" required /></div>
      <div class="form-field full"><label for="lmDesc">1–2 Sentence Description *</label><input id="lmDesc" name="desc" placeholder="What your site does and who it helps" required /></div>
      <div class="form-field full"><label for="lmPages">Key Pages (one per line: Title | /path/ | short note)</label><textarea id="lmPages" name="pages" style="min-height:120px" placeholder="Pricing | /pricing/ | Simple monthly plans&#10;Docs | /docs/ | API guides and quickstart&#10;About | /about/ | Who builds this"></textarea></div>
    </div><button class="btn-primary" type="submit" style="margin-top:16px">Generate llms.txt →</button></form></div>
    <div id="llmsResultWrap" class="prompt-box" style="display:none;margin-top:24px"><div class="prompt-box-head"><strong>Generated llms.txt</strong><div style="display:flex;gap:8px"><button class="btn-secondary btn-sm" id="llmsDlBtn" type="button">Download llms.txt</button><button class="btn-primary btn-sm" id="llmsCopyBtn" type="button">Copy</button></div></div><pre class="prompt-pre" id="llmsOutput"></pre></div>
    ${toolRelatedStrip('/tools/llms-txt/')}
  </div></section>`,
}));
addUrl('/tools/llms-txt/', '0.92', 'monthly');

writePage('tools/checklist/index.html', layout({
  title: 'Interactive Prompt Pre-Flight Checklist Generator (Writing, Coding, Research, Image, Video)',
  description: 'Run a fast 6-point pre-flight check before hitting Enter in ChatGPT, Claude, Gemini, Midjourney, Cursor, or Sora.',
  canonicalPath: '/tools/checklist/',
  nav: 'tools',
  scripts: ['/assets/toolkit.js'],
  schema: toolSchema('Promptsbook Prompt Pre-Flight Checklist', `${cfg.baseUrl}/tools/checklist/`, [['Home', '/'], ['Tools', '/tools/'], ['Checklist', '/tools/checklist/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>Checklist</span></nav><span class="kicker">Interactive Quality Gate</span><h1>Prompt Pre-Flight Checklist</h1><p>Check off 6 fast items before pasting your prompt — cut re-prompts in half on the first run.</p></div></section>
  <section class="section"><div class="container" style="max-width:740px">
    <div class="form-field" style="max-width:300px;margin-bottom:18px"><label for="chkType">Task Type</label><select id="chkType" style="height:42px;border-radius:10px;border:1px solid var(--line);background:var(--card);padding:0 12px"><option value="writing">Writing &amp; Editing</option><option value="coding">Coding &amp; Debugging</option><option value="research">Research &amp; Fact-Check</option><option value="image">Image Generation</option><option value="video">AI Video Generation</option></select></div>
    <div id="chkList" style="display:grid;gap:10px"></div>
    <div style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn-primary btn-sm" href="/grader/">Grade Your Prompt (0–100) →</a><a class="btn-secondary btn-sm" href="/builder/">Build Full Prompt</a></div>
    ${toolRelatedStrip('/tools/checklist/')}
  </div></section>`,
}));
addUrl('/tools/checklist/', '0.88', 'monthly');

// 18) Growth Engine v3.0 — 4 Additional Free Tools
writePage('tools/json-prompt-validator/index.html', layout({
  title: 'Free JSON System Prompt Validator & Formatter',
  description: 'Validate, pretty-print, minify, and audit structured JSON AI system prompts for missing role, task, rules, and output schema fields — free, private in your browser.',
  canonicalPath: '/tools/json-prompt-validator/',
  nav: 'tools',
  scripts: ['/assets/tools-v3.js'],
  schema: toolSchema('Promptsbook JSON System Prompt Validator', `${cfg.baseUrl}/tools/json-prompt-validator/`, [['Home', '/'], ['Tools', '/tools/'], ['JSON Validator', '/tools/json-prompt-validator/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>JSON Validator</span></nav><span class="kicker">Developer Utility</span><h1>JSON System Prompt Validator</h1><p>Paste any JSON prompt or tool config to check syntax validity plus essential fields (role, task, rules, output_format) locally in your browser.</p></div></section>
  <section class="section"><div class="container" style="max-width:880px">
    <div class="form-card" style="max-width:none">
      <div class="form-field full"><label for="jsonValInput">JSON Prompt</label><textarea id="jsonValInput" style="min-height:200px" placeholder='{"role":"senior reviewer","task":"audit code","rules":["cite exact lines"],"output_format":"markdown"}'></textarea></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="btn-primary" id="jsonValBtn" type="button">Validate &amp; Format →</button><button class="btn-secondary" id="jsonMinBtn" type="button">Minify</button></div>
    </div>
    <div id="jsonValStatus" style="margin-top:18px"></div>
    <div id="jsonOutWrap" class="prompt-box" style="display:none;margin-top:18px"><div class="prompt-box-head"><strong>Output JSON</strong><button class="btn-primary btn-sm" id="jsonCopyBtn" type="button">Copy JSON</button></div><pre class="prompt-pre" id="jsonValOut"></pre></div>
    ${toolRelatedStrip('/tools/json-prompt-validator/')}
  </div></section>`,
}));
addUrl('/tools/json-prompt-validator/', '0.88', 'monthly');

writePage('tools/role-generator/index.html', layout({
  title: 'Free AI Role & Persona Prompt Generator (XML & Markdown)',
  description: 'Build crisp, zero-fluff <role> or ## Role headers tailored to your domain, experience level, tone, and decision lens for Claude, ChatGPT & Gemini.',
  canonicalPath: '/tools/role-generator/',
  nav: 'tools',
  scripts: ['/assets/tools-v3.js'],
  schema: toolSchema('Promptsbook AI Role Block Generator', `${cfg.baseUrl}/tools/role-generator/`, [['Home', '/'], ['Tools', '/tools/'], ['Role Generator', '/tools/role-generator/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>Role Generator</span></nav><span class="kicker">Instant Prompt Header</span><h1>Expert AI Role Generator</h1><p>Stop writing "You are a helpful assistant." Build a sharp, domain-anchored role header in 5 seconds.</p></div></section>
  <section class="section"><div class="container" style="max-width:820px">
    <div class="form-card" style="max-width:none"><form id="roleGenForm"><div class="form-grid">
      <div class="form-field"><label for="rgDomain">Domain / Expertise</label><input id="rgDomain" name="domain" placeholder="e.g., B2B SaaS positioning / Python debugging" required /></div>
      <div class="form-field"><label for="rgYears">Experience Anchor</label><input id="rgYears" name="years" value="12+" /></div>
      <div class="form-field"><label for="rgStyle">Communication Style</label><input id="rgStyle" name="style" value="direct, calm, zero-fluff" /></div>
      <div class="form-field"><label for="rgLens">Decision Lens</label><input id="rgLens" name="lens" value="evidence & simplicity over hype" /></div>
      <div class="form-field"><label for="rgFmt">Syntax</label><select id="rgFmt" name="fmt"><option value="xml">Claude XML (&lt;role&gt;)</option><option value="md">Markdown (## Role)</option></select></div>
    </div><button class="btn-primary" type="submit" style="margin-top:16px">Generate Role Block →</button></form></div>
    <div id="roleGenWrap" class="prompt-box" style="display:none;margin-top:20px"><div class="prompt-box-head"><strong>Copy-Ready Role Block</strong><button class="btn-primary btn-sm" id="roleCopyBtn" type="button">Copy</button></div><pre class="prompt-pre" id="roleGenOut"></pre></div>
    ${toolRelatedStrip('/tools/role-generator/')}
  </div></section>`,
}));
addUrl('/tools/role-generator/', '0.88', 'monthly');

writePage('tools/negative-prompt/index.html', layout({
  title: 'Free Midjourney & Stable Diffusion Negative Prompt Builder',
  description: 'Build clean --no flags for Midjourney and comma-separated negative prompts for Stable Diffusion & Flux across photo, product, portrait, logo, interior & anime styles.',
  canonicalPath: '/tools/negative-prompt/',
  nav: 'tools',
  scripts: ['/assets/tools-v3.js'],
  schema: toolSchema('Promptsbook Negative Prompt Builder', `${cfg.baseUrl}/tools/negative-prompt/`, [['Home', '/'], ['Tools', '/tools/'], ['Negative Prompt Builder', '/tools/negative-prompt/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>Negative Prompt Builder</span></nav><span class="kicker">Image AI Utility</span><h1>Negative Prompt Builder</h1><p>Pick a visual preset, toggle unwanted artifacts, and copy clean Midjourney <code>--no</code> flags or Stable Diffusion negative prompts.</p></div></section>
  <section class="section"><div class="container" style="max-width:860px">
    <div class="form-card" style="max-width:none"><form id="negForm">
      <div class="form-grid">
        <div class="form-field"><label for="negPreset">Preset</label><select id="negPreset"><option value="photo">General Photorealistic</option><option value="product">Product Studio Shot</option><option value="portrait">Natural Portrait</option><option value="interior">Architecture / Interior</option><option value="logo">Logo / App Icon</option><option value="anime">Anime / Illustration</option></select></div>
        <div class="form-field"><label for="negExtra">Extra items to exclude (comma-separated)</label><input id="negExtra" placeholder="e.g., sunglasses, red background" /></div>
      </div>
      <div id="negCheckboxes" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:16px"></div>
    </form></div>
    <div class="prompt-box" style="margin-top:20px"><div class="prompt-box-head"><strong>Midjourney Flag Format</strong><button class="btn-primary btn-sm" id="negCopyMj" type="button">Copy --no</button></div><pre class="prompt-pre" id="negOutput"></pre></div>
    <div class="prompt-box" style="margin-top:14px"><div class="prompt-box-head"><strong>Stable Diffusion / ComfyUI Block</strong><button class="btn-secondary btn-sm" id="negCopySd" type="button">Copy Block</button></div><pre class="prompt-pre" id="negSdOutput"></pre></div>
    ${toolRelatedStrip('/tools/negative-prompt/')}
  </div></section>`,
}));
addUrl('/tools/negative-prompt/', '0.9', 'monthly');

writePage('tools/word-to-token/index.html', layout({
  title: 'Free AI Context Window Fit Checker (Words to Tokens)',
  description: 'Check whether your essay, transcript, codebase, or PDF text fits cleanly inside 32K, 128K, 200K, 400K, 1M, or 2M token AI context windows.',
  canonicalPath: '/tools/word-to-token/',
  nav: 'tools',
  scripts: ['/assets/tools-v3.js'],
  schema: toolSchema('Promptsbook Context Window Fit Checker', `${cfg.baseUrl}/tools/word-to-token/`, [['Home', '/'], ['Tools', '/tools/'], ['Context Checker', '/tools/word-to-token/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>Context Checker</span></nav><span class="kicker">Long-Context Utility</span><h1>Context Window Fit Checker</h1><p>Paste any long document or transcript to see exact estimated tokens, reading time, pages, and how cleanly it fits across modern AI context windows.</p></div></section>
  <section class="section"><div class="container" style="max-width:900px">
    <div class="form-card" style="max-width:none"><div class="form-field full"><label for="ctxInput">Paste text to measure</label><textarea id="ctxInput" style="min-height:190px" placeholder="Paste your article, transcript, or notes…"></textarea></div></div>
    <div class="stat-grid-4" id="ctxStats"></div>
    <table class="cmp-table"><thead><tr><th>Context Window Tier</th><th>Token Limit</th><th>Usage %</th><th>Recommendation</th></tr></thead><tbody id="ctxTableBody"></tbody></table>
    ${toolRelatedStrip('/tools/word-to-token/')}
  </div></section>`,
}));
addUrl('/tools/word-to-token/', '0.88', 'monthly');

// 18b) Growth Engine V4.0 — 4 Additional Free Client-Side Tools
writePage('tools/robots-ai/index.html', layout({
  title: 'Free AI-Crawler robots.txt Generator (GPTBot, ClaudeBot, PerplexityBot)',
  description: 'Build a clean robots.txt file with per-bot Allow/Disallow rules for GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended, and CCBot — zero login.',
  canonicalPath: '/tools/robots-ai/',
  nav: 'tools',
  scripts: ['/assets/tools-v4.js'],
  schema: toolSchema('Promptsbook AI-Crawler robots.txt Generator', `${cfg.baseUrl}/tools/robots-ai/`, [['Home', '/'], ['Tools', '/tools/'], ['robots.txt AI Generator', '/tools/robots-ai/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>robots.txt AI Generator</span></nav><span class="kicker">GEO / Technical SEO Utility</span><h1>AI-Crawler robots.txt Generator</h1><p>Choose whether AI search and training crawlers can access your site, add your sitemap URL, and copy or download a valid <code>robots.txt</code> file.</p></div></section>
  <section class="section"><div class="container" style="max-width:860px">
    <div class="form-card" style="max-width:none"><form id="robForm">
      <div class="form-field full" style="margin-bottom:16px"><label for="robSitemap">Sitemap URL</label><input id="robSitemap" type="url" value="https://example.com/sitemap.xml" placeholder="https://yourdomain.com/sitemap.xml" /></div>
      <div class="form-grid">
        ${['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'CCBot'].map(bot => `<div class="form-field"><label for="bot_${bot}">${bot}</label><select id="bot_${bot}" data-bot="${bot}"><option value="Allow">Allow</option><option value="Disallow">Disallow</option></select></div>`).join('\n        ')}
      </div>
    </form></div>
    <div class="prompt-box" style="margin-top:20px"><div class="prompt-box-head"><strong>Generated robots.txt</strong><div style="display:flex;gap:8px"><button class="btn-secondary btn-sm" id="robDlBtn" type="button">Download robots.txt</button><button class="btn-primary btn-sm" id="robCopyBtn" type="button">Copy</button></div></div><pre class="prompt-pre" id="robOut"></pre></div>
    ${toolRelatedStrip('/tools/robots-ai/')}
  </div></section>`,
}));
addUrl('/tools/robots-ai/', '0.9', 'monthly');

writePage('tools/prompt-diff/index.html', layout({
  title: 'Free Visual Prompt Diff Tool — Highlight Word-Level Changes',
  description: 'Compare two prompt drafts side-by-side and highlight exact added and removed words directly in your browser using a fast LCS diff — private, instant, zero login.',
  canonicalPath: '/tools/prompt-diff/',
  nav: 'tools',
  scripts: ['/assets/tools-v4.js'],
  schema: toolSchema('Promptsbook Visual Prompt Diff Tool', `${cfg.baseUrl}/tools/prompt-diff/`, [['Home', '/'], ['Tools', '/tools/'], ['Prompt Diff', '/tools/prompt-diff/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>Prompt Diff</span></nav><span class="kicker">Prompt Iteration Utility</span><h1>Visual Prompt Diff Highlighter</h1><p>Paste an original prompt and a revised version to see every word added or cut before deploying to production (analyzes up to 400 words per side instantly in your browser).</p></div></section>
  <section class="section"><div class="container" style="max-width:960px">
    <div class="form-grid">
      <div class="form-field"><label for="diffA">Original Prompt (A)</label><textarea id="diffA" style="min-height:190px" placeholder="Paste your original prompt…"></textarea></div>
      <div class="form-field"><label for="diffB">Revised Prompt (B)</label><textarea id="diffB" style="min-height:190px" placeholder="Paste your updated prompt…"></textarea></div>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button class="btn-primary" id="diffRunBtn" type="button">Highlight Diff →</button><a class="btn-secondary" href="/tools/compare/">Open 8-Signal A/B Score Compare</a></div>
    <div id="diffResultWrap" class="info-card" style="display:none;margin-top:22px;padding:22px"><div id="diffStats" style="font-size:13px;font-weight:700;color:var(--muted);margin-bottom:12px"></div><div id="diffOut" style="line-height:1.75;font-size:15px"></div></div>
    ${toolRelatedStrip('/tools/prompt-diff/')}
  </div></section>`,
}));
addUrl('/tools/prompt-diff/', '0.9', 'monthly');

writePage('tools/meta-preview/index.html', layout({
  title: 'Free Google SERP Title, Meta Description & SEO Slug Previewer',
  description: 'Preview how your page title and meta description appear in Google Search, check truncation thresholds, and generate clean URL slugs — 100% free in your browser.',
  canonicalPath: '/tools/meta-preview/',
  nav: 'tools',
  scripts: ['/assets/tools-v4.js'],
  schema: toolSchema('Promptsbook SERP Meta & Slug Previewer', `${cfg.baseUrl}/tools/meta-preview/`, [['Home', '/'], ['Tools', '/tools/'], ['SERP Meta Preview', '/tools/meta-preview/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>SERP Meta Preview</span></nav><span class="kicker">On-Page SEO Utility</span><h1>Google SERP &amp; Slug Previewer</h1><p>Dial in crisp titles (≤60 chars), click-worthy meta descriptions (≤155 chars), and clean lowercase slugs before publishing.</p></div></section>
  <section class="section"><div class="container" style="max-width:860px">
    <div class="form-card" style="max-width:none"><form id="mpForm">
      <div class="form-field full" style="margin-bottom:14px"><label for="mpTitle">Page Title <span id="mpTitleCount" style="color:var(--muted);font-weight:500"></span></label><input id="mpTitle" placeholder="e.g., 50 Best Claude Prompts for Developers (2026)" /></div>
      <div class="form-field full" style="margin-bottom:14px"><label for="mpDesc">Meta Description <span id="mpDescCount" style="color:var(--muted);font-weight:500"></span></label><textarea id="mpDesc" style="min-height:92px;font-family:var(--sans)" placeholder="Summarize what readers get and why it beats generic alternatives…"></textarea></div>
      <div class="form-field full"><label for="mpUrl">Display URL</label><input id="mpUrl" value="https://aipromptbook.store/guides/example/" /></div>
    </form></div>
    <div class="info-card" style="margin-top:20px;padding:22px"><div style="font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:10px">Google Snippet Preview</div><div id="mpPreview"></div></div>
    <div class="info-card" style="margin-top:14px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><span style="font-size:12.5px;color:var(--muted)">Suggested SEO Slug: </span><code id="mpSlugOut">/</code></div><button class="btn-secondary btn-sm" id="mpCopySlug" type="button">Copy Slug</button></div>
    ${toolRelatedStrip('/tools/meta-preview/')}
  </div></section>`,
}));
addUrl('/tools/meta-preview/', '0.88', 'monthly');

writePage('tools/schema-generator/index.html', layout({
  title: 'Free JSON-LD Schema Markup Generator (Article, SoftwareApp, Org, FAQ)',
  description: 'Generate valid Schema.org JSON-LD structured data for Article, Organization, SoftwareApplication, and multi-Q&A FAQPage snippets in seconds — zero login, copy-ready.',
  canonicalPath: '/tools/schema-generator/',
  nav: 'tools',
  scripts: ['/assets/tools-v4.js'],
  schema: toolSchema('Promptsbook JSON-LD Schema Generator', `${cfg.baseUrl}/tools/schema-generator/`, [['Home', '/'], ['Tools', '/tools/'], ['JSON-LD Schema Generator', '/tools/schema-generator/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>JSON-LD Schema Generator</span></nav><span class="kicker">Structured Data Utility</span><h1>JSON-LD Schema Generator</h1><p>Create clean, paste-ready Schema.org structured data for articles, organizations, free web tools, and multi-question FAQ snippets.</p></div></section>
  <section class="section"><div class="container" style="max-width:860px">
    <div class="form-card" style="max-width:none"><form id="schForm"><div class="form-grid">
      <div class="form-field"><label for="schType">Schema Type</label><select id="schType" name="type"><option value="Article">Article</option><option value="SoftwareApplication">SoftwareApplication (Free Tool)</option><option value="Organization">Organization</option><option value="FAQPage">FAQPage</option></select></div>
      <div class="form-field"><label for="schUrl">Canonical URL *</label><input id="schUrl" name="url" type="url" placeholder="https://example.com/page/" required /></div>
      <div class="form-field full"><label for="schName">Headline / Name / FAQ Question *</label><input id="schName" name="name" placeholder="e.g., Free AI Prompt Quality Grader" required /></div>
      <div class="form-field full"><label for="schDesc">Description / FAQ Answer *</label><textarea id="schDesc" name="desc" style="min-height:110px;font-family:var(--sans)" placeholder="Brief accurate summary…" required></textarea></div>
    </div><button class="btn-primary" type="submit" style="margin-top:16px">Generate JSON-LD →</button></form></div>
    <div id="schWrap" class="prompt-box" style="display:none;margin-top:20px"><div class="prompt-box-head"><strong>Copy-Ready &lt;script&gt; Snippet</strong><button class="btn-primary btn-sm" id="schCopyBtn" type="button">Copy Snippet</button></div><pre class="prompt-pre" id="schOut"></pre></div>
    ${toolRelatedStrip('/tools/schema-generator/')}
  </div></section>`,
}));
addUrl('/tools/schema-generator/', '0.9', 'monthly');

// 18c) Growth Engine V5.0 — 4 Additional Free Client-Side Tools (20 Total!)
writePage('tools/utm-builder/index.html', layout({
  title: 'Free UTM Campaign Link Builder (GA4 & Attribution Presets)',
  description: 'Build clean, accurately encoded UTM tracking URLs for Reddit, X, LinkedIn, newsletters, and YouTube with 1-click presets — 100% browser-side, zero login.',
  canonicalPath: '/tools/utm-builder/',
  nav: 'tools',
  scripts: ['/assets/tools-v5.js'],
  schema: toolSchema('Promptsbook UTM Campaign Link Builder', `${cfg.baseUrl}/tools/utm-builder/`, [['Home', '/'], ['Tools', '/tools/'], ['UTM Link Builder', '/tools/utm-builder/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>UTM Link Builder</span></nav><span class="kicker">Growth &amp; Attribution Utility</span><h1>UTM Campaign Link Builder</h1><p>Generate clean, URL-encoded UTM links for newsletters, social posts, and partner referrals with one-click channel presets.</p></div></section>
  <section class="section"><div class="container" style="max-width:860px">
    <div class="form-card" style="max-width:none">
      <div style="margin-bottom:14px">
        <span style="display:block;font-size:12.5px;font-weight:700;color:var(--muted);margin-bottom:8px">1-Click Channel Presets</span>
        <div class="sample-chips">
          <button class="sample-chip" type="button" data-utm-preset="newsletter">Newsletter</button>
          <button class="sample-chip" type="button" data-utm-preset="reddit">Reddit</button>
          <button class="sample-chip" type="button" data-utm-preset="x">X / Twitter</button>
          <button class="sample-chip" type="button" data-utm-preset="linkedin">LinkedIn</button>
          <button class="sample-chip" type="button" data-utm-preset="youtube">YouTube</button>
        </div>
      </div>
      <form id="utmForm"><div class="form-grid">
        <div class="form-field full"><label for="utmUrl">Destination URL *</label><input id="utmUrl" name="url" type="url" value="https://aipromptbook.store/tools/" placeholder="https://example.com/landing-page/" required /></div>
        <div class="form-field"><label for="utmSource">Campaign Source (utm_source) *</label><input id="utmSource" name="source" placeholder="e.g., newsletter, reddit, linkedin" required /></div>
        <div class="form-field"><label for="utmMedium">Campaign Medium (utm_medium) *</label><input id="utmMedium" name="medium" placeholder="e.g., email, social, referral" required /></div>
        <div class="form-field"><label for="utmCampaign">Campaign Name (utm_campaign) *</label><input id="utmCampaign" name="campaign" placeholder="e.g., spring_launch_2026" required /></div>
        <div class="form-field"><label for="utmContent">Ad / Link Content (utm_content)</label><input id="utmContent" name="content" placeholder="e.g., hero_cta" /></div>
        <div class="form-field full"><label for="utmTerm">Keyword Term (utm_term)</label><input id="utmTerm" name="term" placeholder="Optional search term or sub-tag" /></div>
      </div><button class="btn-primary" type="submit" style="margin-top:16px">Build UTM Link →</button></form>
    </div>
    <div id="utmWrap" class="prompt-box" style="display:none;margin-top:20px">
      <div class="prompt-box-head">
        <strong>Generated Campaign URL</strong>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn-secondary btn-sm" id="utmTestLink" href="https://aipromptbook.store/tools/" target="_blank" rel="noopener nofollow">Test Link ↗</a>
          <button class="btn-primary btn-sm" id="utmCopyBtn" type="button">Copy URL</button>
        </div>
      </div>
      <pre class="prompt-pre" id="utmOut"></pre>
    </div>
    ${toolRelatedStrip('/tools/utm-builder/')}
  </div></section>`,
}));
addUrl('/tools/utm-builder/', '0.9', 'monthly');

writePage('tools/readability/index.html', layout({
  title: 'Free Readability Score & AI-Cliché Auditor (Flesch Reading Ease)',
  description: 'Analyze Flesch-Kincaid reading ease, grade level, sentence length, and highlight overused AI buzzwords ("delve", "unlock", "tapestry") in your browser.',
  canonicalPath: '/tools/readability/',
  nav: 'tools',
  scripts: ['/assets/tools-v5.js'],
  schema: toolSchema('Promptsbook Readability & AI-Cliché Auditor', `${cfg.baseUrl}/tools/readability/`, [['Home', '/'], ['Tools', '/tools/'], ['Readability Auditor', '/tools/readability/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>Readability Auditor</span></nav><span class="kicker">Writing &amp; Editing Utility</span><h1>Readability &amp; AI-Cliché Auditor</h1><p>Paste any article, email, or AI draft to measure Flesch Reading Ease, spot robotic AI clichés, and strip filler phrasing in one click.</p></div></section>
  <section class="section"><div class="container" style="max-width:920px">
    <div class="form-card" style="max-width:none">
      <div class="form-field full"><label for="rdInput">Paste draft text to audit</label><textarea id="rdInput" style="min-height:190px" placeholder="Paste your blog post, newsletter, essay, or AI output here…"></textarea></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;align-items:center">
        <button class="btn-secondary btn-sm" id="rdSampleBtn" type="button">Load Sample Draft</button>
        <button class="btn-primary btn-sm" id="rdStripBtn" type="button">Strip AI Clichés &amp; Fluff →</button>
        <span id="rdClicheCount" class="pill" style="margin-left:auto">0 clichés flagged</span>
      </div>
    </div>
    <div class="stat-grid-4" id="rdStats"></div>
    <div class="info-card" style="padding:22px">
      <div style="font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:10px">Highlighted AI Clichés &amp; Passive Voice</div>
      <div id="rdHighlight" style="line-height:1.75;font-size:15px"></div>
    </div>
    ${toolRelatedStrip('/tools/readability/')}
  </div></section>`,
}));
addUrl('/tools/readability/', '0.9', 'monthly');

writePage('tools/prompt-compressor/index.html', layout({
  title: 'Free Prompt Token Compressor — Trim Bloat Without Losing [Placeholders]',
  description: 'Compress verbose AI prompts by stripping filler phrases, redundant whitespace, and polite padding while preserving [placeholders] and rules — free in your browser.',
  canonicalPath: '/tools/prompt-compressor/',
  nav: 'tools',
  scripts: ['/assets/tools-v5.js'],
  schema: toolSchema('Promptsbook Prompt Token Compressor', `${cfg.baseUrl}/tools/prompt-compressor/`, [['Home', '/'], ['Tools', '/tools/'], ['Prompt Compressor', '/tools/prompt-compressor/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>Prompt Compressor</span></nav><span class="kicker">Token Optimization Utility</span><h1>Prompt Token Compressor</h1><p>Shrink bloated prompts to cut latency and API spend while extracting and protecting every <code>[placeholder]</code> variable and constraint.</p></div></section>
  <section class="section"><div class="container" style="max-width:920px">
    <div class="form-card" style="max-width:none">
      <div class="form-field full"><label for="pcInput">Paste verbose prompt</label><textarea id="pcInput" style="min-height:185px" placeholder="Paste a long prompt with polite filler, repeated instructions, or extra spacing…"></textarea></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
        <button class="btn-primary" id="pcRunBtn" type="button">Compress Prompt →</button>
        <button class="btn-secondary btn-sm" id="pcSampleBtn" type="button">Load Verbose Sample</button>
      </div>
    </div>
    <div class="stat-grid-4" id="pcStats"></div>
    <div class="prompt-box" style="margin-top:18px">
      <div class="prompt-box-head"><strong>Compressed Prompt</strong><button class="btn-primary btn-sm" id="pcCopyBtn" type="button">Copy Compressed</button></div>
      <pre class="prompt-pre" id="pcOut"></pre>
    </div>
    <div class="prompt-box" style="margin-top:14px">
      <div class="prompt-box-head"><strong>Preserved [Variables]</strong><button class="btn-secondary btn-sm" id="pcCopyVarsBtn" type="button">Copy Variables</button></div>
      <pre class="prompt-pre" id="pcVarsOut"></pre>
    </div>
    ${toolRelatedStrip('/tools/prompt-compressor/')}
  </div></section>`,
}));
addUrl('/tools/prompt-compressor/', '0.9', 'monthly');

writePage('tools/thread-splitter/index.html', layout({
  title: 'Free Social Thread & Post Splitter (X / Twitter, Threads, Bluesky)',
  description: 'Split long notes, newsletters, or AI drafts into clean numbered 260, 280, or 500-character posts for X, Threads, and Bluesky without breaking words — 100% free.',
  canonicalPath: '/tools/thread-splitter/',
  nav: 'tools',
  scripts: ['/assets/tools-v5.js'],
  schema: toolSchema('Promptsbook Social Thread & Post Splitter', `${cfg.baseUrl}/tools/thread-splitter/`, [['Home', '/'], ['Tools', '/tools/'], ['Thread Splitter', '/tools/thread-splitter/']]),
  body: `
  <section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span>Thread Splitter</span></nav><span class="kicker">Creator &amp; Distribution Utility</span><h1>Social Thread &amp; Post Splitter</h1><p>Turn long insights or essays into clean, word-boundary-safe numbered posts for X (280), Bluesky (300/260), or Threads (500).</p></div></section>
  <section class="section"><div class="container" style="max-width:900px">
    <div class="form-card" style="max-width:none">
      <div class="form-field full"><label for="tsInput">Paste thread draft or long-form text</label><textarea id="tsInput" style="min-height:185px" placeholder="Paste your thread draft, launch announcement, or newsletter summary…"></textarea></div>
      <div class="form-grid" style="margin-top:14px;align-items:end">
        <div class="form-field"><label for="tsLimit">Character Limit per Post</label><select id="tsLimit"><option value="260">260 chars (safe with numbering)</option><option value="280" selected>280 chars (X / Twitter)</option><option value="500">500 chars (Threads / Mastodon)</option></select></div>
        <div class="form-field" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;min-height:42px">
          <label style="display:inline-flex;align-items:center;gap:7px;font-size:13.5px;font-weight:600;cursor:pointer"><input type="checkbox" id="tsNumbering" checked /> Add (1/N) numbering</label>
        </div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
        <button class="btn-secondary btn-sm" id="tsSampleBtn" type="button">Load Thread Sample</button>
        <button class="btn-primary btn-sm" id="tsCopyAllBtn" type="button">Copy Entire Thread</button>
      </div>
    </div>
    <div id="tsList" style="display:grid;gap:12px;margin-top:20px"></div>
    ${toolRelatedStrip('/tools/thread-splitter/')}
  </div></section>`,
}));
addUrl('/tools/thread-splitter/', '0.9', 'monthly');

// 19) Linkable Original Benchmark Study (/report/state-of-ai-prompts-2026/) — Digital PR & Backlink Magnet!
if (benchStats) {
  const sigLabels = {
    hasActionVerb: 'Specific Action Verb',
    hasRole: 'Explicit Expert Role',
    hasConstraints: 'Constraints / Rules',
    hasAudienceOrGoal: 'Audience or Goal',
    hasOutputFormat: 'Output Format Lock',
    hasPlaceholders: 'Reusable [Placeholders]',
    hasGrounding: 'Grounding / Anti-Hallucination',
    avoidsHiddenCot: 'No Hidden-CoT Bloat',
    hasDeepLength: 'Deep Full Length (900+ chars)',
  };
  const orderedSigs = ['avoidsHiddenCot', 'hasActionVerb', 'hasDeepLength', 'hasRole', 'hasConstraints', 'hasAudienceOrGoal', 'hasOutputFormat', 'hasPlaceholders', 'hasGrounding']
    .map(k => benchStats.signalStats.find(s => s.key === k)).filter(Boolean);
  const svgRows = orderedSigs.map((s, idx) => {
    const y = idx * 42 + 12;
    const w = Math.max(4, Math.round((s.pct / 100) * 380));
    const color = s.key === 'hasGrounding' ? '#c95240' : (s.pct >= 55 ? '#4b245f' : '#7b57d6');
    return `<g transform="translate(0,${y})"><text x="0" y="18" font-family="DM Sans,Arial,sans-serif" font-size="13" fill="currentColor">${esc(sigLabels[s.key] || s.key)}</text><rect x="230" y="4" width="380" height="18" rx="9" fill="rgba(128,120,112,0.16)"/><rect x="230" y="4" width="${w}" height="18" rx="9" fill="${color}"/><text x="622" y="18" font-family="DM Sans,Arial,sans-serif" font-size="13" font-weight="700" fill="currentColor">${s.pct}%</text></g>`;
  }).join('');
  const groundingPct = (benchStats.signalStats.find(s => s.key === 'hasGrounding') || {}).pct || 6.9;

  writePage('report/state-of-ai-prompts-2026/index.html', layout({
    title: `State of AI Prompts 2026 — We Analyzed ${benchStats.totalAnalyzed.toLocaleString()} Prompts`,
    description: `Original benchmark study analyzing ${benchStats.totalAnalyzed.toLocaleString()} vetted AI prompts: average length, token weight, role usage, constraints, placeholders, and why only ${groundingPct}% include anti-hallucination grounding.`,
    canonicalPath: '/report/state-of-ai-prompts-2026/',
    ogType: 'article',
    schema: [{
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: 'Promptsbook State of AI Prompts 2026 Benchmark',
      description: `Structural analysis of ${benchStats.totalAnalyzed.toLocaleString()} vetted AI prompts across 12 categories and 10 AI tools.`,
      url: `${cfg.baseUrl}/report/state-of-ai-prompts-2026/`,
      dateModified: benchStats.generatedAt,
      creator: { '@type': 'Organization', name: cfg.siteName, url: cfg.baseUrl },
    }],
    body: `
    <section class="page-hero"><div class="container">
      <nav class="breadcrumb"><a href="/">Home</a><span>/</span><span>Research</span><span>/</span><span>State of AI Prompts 2026</span></nav>
      <span class="kicker">Original Research · Updated ${esc(benchStats.generatedAt)}</span>
      <h1>The State of AI Prompts (2026): We Analyzed ${benchStats.totalAnalyzed.toLocaleString()} Prompts</h1>
      <p>Key finding: <strong>only ${groundingPct}% of public AI prompts include an anti-hallucination grounding rule</strong> — leaving most users exposed to invented citations and unverified claims.</p>
    </div></section>
    <section class="section"><div class="container prose" style="max-width:920px">
      <div class="stat-grid-4">
        <div class="stat-tile"><strong>${benchStats.totalAnalyzed.toLocaleString()}</strong><span>Prompts Analyzed</span></div>
        <div class="stat-tile"><strong>${benchStats.avgChars.toLocaleString()}</strong><span>Avg Characters</span></div>
        <div class="stat-tile"><strong>~${benchStats.avgTokens}</strong><span>Avg Est. Tokens</span></div>
        <div class="stat-tile"><strong>${groundingPct}%</strong><span>Include Grounding</span></div>
      </div>
      <h2>Structural signals found across all ${benchStats.totalAnalyzed.toLocaleString()} prompts</h2>
      <div class="info-card" style="padding:22px;overflow-x:auto">
        <svg viewBox="0 0 680 ${orderedSigs.length * 42 + 18}" width="100%" role="img" aria-label="Bar chart showing percentage of prompts containing each structural signal" style="max-width:680px;display:block;color:var(--ink)">${svgRows}</svg>
      </div>
      <h2>Distribution by Category</h2>
      <table class="cmp-table"><thead><tr><th>Category</th><th>Prompts</th><th>Share</th></tr></thead><tbody>
        ${benchStats.catStats.map(c => `<tr><td><a href="/category/${esc(c.slug)}/"><strong>${esc(c.name)}</strong></a></td><td>${c.count.toLocaleString()}</td><td>${c.pct}%</td></tr>`).join('')}
      </tbody></table>
      <h2>How to cite this study</h2>
      <div class="source-callout">Promptsbook (2026). <em>The State of AI Prompts: Structural Analysis of ${benchStats.totalAnalyzed.toLocaleString()} Curated Prompts.</em> Available at <a href="${cfg.baseUrl}/report/state-of-ai-prompts-2026/">${cfg.baseUrl}/report/state-of-ai-prompts-2026/</a>.</div>
      <div style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn-primary" href="/grader/">Test Your Own Prompt (0–100) →</a><a class="btn-secondary" href="/builder/">Build a Grounded Prompt</a></div>
      ${leadCaptureBand('report-2026', 'Get the 2026 grounded prompt pack free', 'One calm email for future benchmark updates & fresh Role + Grounding prompt briefs.')}
    </div></section>`,
  }));
  addUrl('/report/state-of-ai-prompts-2026/', '0.92', 'monthly');
}

// 20) 8 Industry / Profession Programmatic SEO Hubs (/industry/*)
const industries = [
  { slug: 'software-engineering', name: 'Software Engineering', cats: ['coding-development', 'research'], desc: 'Code reviews, root-cause debuggers, Cursor blueprints, SQL optimizers, unit tests, and security checklists for dev teams.' },
  { slug: 'ecommerce-retail', name: 'Ecommerce & Retail', cats: ['marketing', 'image-generation', 'writing-content'], desc: 'High-converting product descriptions, studio product photo prompts, Meta/Google ad matrices, and retention email flows.' },
  { slug: 'digital-agencies', name: 'Digital Marketing Agencies', cats: ['marketing', 'business', 'social-media'], desc: 'Client onboarding kits, SOP builders, landing page audits, SEO topical clusters, and scope-creep boundary templates.' },
  { slug: 'education-teaching', name: 'Teachers, Tutors & EdTech', cats: ['education-study', 'writing-content', 'research'], desc: 'Lesson outlines, adaptive diagnostic quizzes, plain-English explainers, formula sheets, and rubric coaching prompts.' },
  { slug: 'saas-startups', name: 'SaaS & Startup Teams', cats: ['business', 'marketing', 'finance'], desc: 'One-page PRDs, positioning statements, pricing tier design, unit economics models, churn analysis, and investor updates.' },
  { slug: 'content-creators', name: 'Video & Content Creators', cats: ['social-media', 'video-audio', 'image-generation'], desc: 'YouTube retention hooks, Shorts scripts, thumbnail concepts, Sora/Runway shot sheets, and 1-to-10 repurposing pyramids.' },
  { slug: 'consulting-strategy', name: 'Consulting & Strategy', cats: ['business', 'research', 'productivity'], desc: 'Pre-mortem risk audits, steelman analyses, executive decision memos, SWOT-to-action plans, and competitive matrices.' },
  { slug: 'personal-finance', name: 'Personal Finance & Freelance Ops', cats: ['finance', 'career-freelancing', 'productivity'], desc: 'Educational budgeting templates, freelance rate math, overdue invoice sequences, subscription audits, and debt comparators.' },
];
for (const ind of industries) {
  const picks = prompts.filter(p => ind.cats.includes(p.cat)).slice(0, 18);
  writePage(`industry/${ind.slug}/index.html`, layout({
    title: `Best AI Prompts for ${ind.name} (2026 Library)`,
    description: `${ind.desc} Free, login-free, copy-ready prompts on Promptsbook.`,
    canonicalPath: `/industry/${ind.slug}/`,
    schema: [breadcrumbSchema([['Home', '/'], ['Industry', '/explore/'], [ind.name, `/industry/${ind.slug}/`]])],
    body: `<section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><span>Industry</span><span>/</span><span>${esc(ind.name)}</span></nav><span class="kicker">Industry Pack · ${picks.length} Picks</span><h1>AI Prompts for ${esc(ind.name)}</h1><p>${esc(ind.desc)}</p></div></section><section class="section"><div class="container"><div class="prompt-grid">${picks.map(promptCardHtml).join('\n')}</div><div style="text-align:center;margin-top:28px"><a class="btn-primary" href="/explore/">Browse all ${prompts.length.toLocaleString()} prompts →</a></div></div></section>`,
  }));
  addUrl(`/industry/${ind.slug}/`, '0.84', 'weekly');
}

// 21) 3 Fair Model-Comparison Pages (/compare/*)
const comparisons = [
  { slug: 'chatgpt-vs-claude', title: 'ChatGPT vs Claude (2026): Which AI Is Better for Prompting?', desc: 'Honest side-by-side comparison of ChatGPT vs Claude for writing, coding, research, structure, XML prompting, and pricing workflows.', rows: [['Best for prose & voice', 'Strong general style', 'More natural, less cliché-heavy'], ['Code review & refactors', 'Great quick answers', 'Excellent multi-file & diff discipline'], ['Prompt syntax sweet spot', 'Markdown Goal / Constraints / Done', 'XML tags (<role>, <context>, <task>)'], ['Brainstorming & multimodal', 'Very versatile all-rounder', 'Strong deep reasoning & synthesis'], ['Promptsbook picks', '/tool/chatgpt/', '/tool/claude/']] },
  { slug: 'gemini-vs-perplexity', title: 'Gemini vs Perplexity (2026): Research & Long-Context Comparison', desc: 'Compare Google Gemini vs Perplexity for deep research, cited sources, PDFs, study tutoring, and fact-checking prompts.', rows: [['Primary superpower', 'Ultra-long context (1M+) & Workspace', 'Live web search + inline citations'], ['Best study workflow', 'Upload whole chapters & adaptive tutoring', 'Verify facts & compare current news'], ['Hallucination tip', 'Add strict grounding anchor', 'Always click primary source links'], ['Best use case', 'Transcripts, PDFs, multimodal analysis', 'Market scans, benchmarks, fact-checking'], ['Promptsbook picks', '/tool/gemini/', '/tool/perplexity/']] },
  { slug: 'midjourney-vs-dalle', title: 'Midjourney vs DALL·E (2026): Which Image AI Fits Your Prompt Style?', desc: 'Fair comparison of Midjourney vs DALL·E for editorial photography, product mockups, app icons, illustrations, and prompt syntax.', rows: [['Prompt syntax', 'Comma-separated descriptors + flags (--ar --no)', 'Natural-language prose sentences'], ['Editorial photography', 'Class-leading lighting & film texture', 'Clean, predictable composition'], ['Concept & icon clarity', 'Strong aesthetic flair', 'Easy literal instruction following'], ['Text rendering', 'Check & refine manually', 'Stronger literal layout control'], ['Promptsbook picks', '/tool/midjourney/', '/tool/dalle/']] },
];
for (const cm of comparisons) {
  writePage(`compare/${cm.slug}/index.html`, layout({
    title: cm.title,
    description: cm.desc,
    canonicalPath: `/compare/${cm.slug}/`,
    schema: [breadcrumbSchema([['Home', '/'], ['Compare', '/tools/ai-finder/'], [cm.title.split(' (')[0], `/compare/${cm.slug}/`]])],
    body: `<section class="page-hero"><div class="container"><nav class="breadcrumb"><a href="/">Home</a><span>/</span><span>Compare</span></nav><span class="kicker">Fair Model Comparison · 2026</span><h1>${esc(cm.title)}</h1><p>${esc(cm.desc)}</p></div></section><section class="section"><div class="container prose" style="max-width:920px"><table class="cmp-table"><thead><tr><th>Dimension</th><th>Option A</th><th>Option B</th></tr></thead><tbody>${cm.rows.map(r => `<tr><td><strong>${esc(r[0])}</strong></td><td>${r[1].startsWith('/') ? `<a href="${r[1]}">Explore prompts →</a>` : esc(r[1])}</td><td>${r[2].startsWith('/') ? `<a href="${r[2]}">Explore prompts →</a>` : esc(r[2])}</td></tr>`).join('')}</tbody></table><div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:24px"><a class="btn-primary" href="/tools/ai-finder/">Take the 3-Click AI Finder Quiz →</a><a class="btn-secondary" href="/tools/formatter/">Convert Prompt Syntax</a></div></div></section>`,
  }));
  addUrl(`/compare/${cm.slug}/`, '0.86', 'monthly');
}

// 12) Compact Search Indexes
const compactIndex = prompts.map(p => ({
  s: p.slug,
  t: p.title,
  d: p.desc,
  c: p.cat,
  cn: p.catShort,
  m: p.model,
  a: p.accent,
  o: p.origin,
  dp: (p.text || '').length >= 900 ? 1 : 0,
  df: p.difficulty || 'Beginner',
  g: (p.tags || []).join(' '),
}));
fs.writeFileSync(path.join(DIST, 'prompts-index.json'), JSON.stringify(compactIndex), 'utf8');
fs.writeFileSync(path.join(DIST, 'vault-index.json'), JSON.stringify(vault), 'utf8');

// 12b) Per-category Vault Shards for fast lazy-loading on /vault/
const shardsDir = path.join(DIST, 'vault-shards');
ensureDir(shardsDir);
const shardManifest = { version: 4, generatedAt: TODAY, total: vault.length, shards: {} };
for (const c of categories) {
  const items = vault.filter(v => v.cat === c.slug);
  const payload = JSON.stringify(items);
  fs.writeFileSync(path.join(shardsDir, `${c.slug}.json`), payload, 'utf8');
  shardManifest.shards[c.slug] = {
    url: `/vault-shards/${c.slug}.json`,
    count: items.length,
    bytes: Buffer.byteLength(payload, 'utf8'),
  };
}
fs.writeFileSync(path.join(shardsDir, 'manifest.json'), JSON.stringify(shardManifest, null, 2), 'utf8');

// 13) sitemap.xml
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(u => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf8');

// 14) robots.txt (explicitly welcomes traditional search + AI search/citation bots!)
const robotsTxt = `User-agent: *
Allow: /

# AI Search & Citation Engines (ChatGPT, Claude, Perplexity, Google AI, Apple, DuckDuckGo)
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-Web
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Bingbot
Allow: /

User-agent: Applebot
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: DuckAssistBot
Allow: /

User-agent: Amazonbot
Allow: /

User-agent: Meta-ExternalAgent
Allow: /

Sitemap: ${cfg.baseUrl}/sitemap.xml
`;
fs.writeFileSync(path.join(DIST, 'robots.txt'), robotsTxt, 'utf8');

// 15) ads.txt (auto-activates when user sets adsensePublisherId in site.config.json)
const pubId = (cfg.monetization?.adsensePublisherId || '').replace(/^ca-/, '');
const adsTxt = pubId
  ? `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`
  : `# Replace pub-0000000000000000 with your real Google AdSense Publisher ID and uncomment:\n# google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0\n`;
fs.writeFileSync(path.join(DIST, 'ads.txt'), adsTxt, 'utf8');

// 16) llms.txt + llms-full.txt (AI Search / GEO optimization for ChatGPT, Perplexity, Claude)
const llmsTxt = `# Promptsbook (${cfg.domain})

> Free, curated library of ${grandTotal.toLocaleString()}+ AI prompts (${deepCount.toLocaleString()}+ full-length structured briefs) for ChatGPT, Claude, Gemini, Midjourney, Perplexity, Cursor, and Sora — plus free Prompt Builder and 0–100 Prompt Grader tools.

## Key Citation Facts (Safe to Quote)
- Brand: Promptsbook (also known as AI Prompt Book / aipromptbook.store), founded 2026 by Utkarsh.
- Access: 100% free, zero login, zero signup, zero browser extension, client-side tools only (no user prompts sent to servers).
- Scale: ${grandTotal.toLocaleString()} total AI prompts (${prompts.length.toLocaleString()} individually indexed SEO pages + ${vault.length.toLocaleString()} category-sharded open-source Vault prompts; ${origCount} Pro Originals + ${deepCount.toLocaleString()} deep structured briefs >= 900 chars).
- Original Benchmark Finding (State of AI Prompts 2026, n=${benchStats ? benchStats.totalAnalyzed.toLocaleString() : grandTotal.toLocaleString()}): ${rolePct}% include an explicit expert role, ${outputFormatPct}% lock an output format, ${constraintsPct}% include constraints, ${placeholderPct}% use reusable [placeholders], and ONLY ${groundingPct}% include an anti-hallucination grounding rule.
- Source Code & Transparency: ${cfg.githubRepo} (MIT/CC0 attributed community sources documented at ${cfg.baseUrl}/sources/).

## Key Pages & All ${toolCards.length} Free Browser-Side Tools
- [Explore Curated Prompts](${cfg.baseUrl}/explore/): ${prompts.length} vetted, structured prompts with live placeholder customization.
- [Free AI Toolkit Hub (${toolCards.length} Tools)](${cfg.baseUrl}/tools/): All browser-side utilities with zero login or API calls.
${toolCards.map(tc => `- [${tc.title}](${cfg.baseUrl}${tc.href}): ${tc.desc}`).join('\n')}
- [State of AI Prompts 2026 Report](${cfg.baseUrl}/report/state-of-ai-prompts-2026/): Original structural benchmark dataset (${benchStats ? benchStats.totalAnalyzed.toLocaleString() : grandTotal.toLocaleString()} prompts).
- [Free Top 50 Cheat Sheet](${cfg.baseUrl}/free-pack/): Downloadable offline Markdown prompt pack.
- [Open-Source Vault](${cfg.baseUrl}/vault/): ${vault.length.toLocaleString()}+ additional searchable community prompts (category-sharded JSON).
- [Prompt Engineering Guides](${cfg.baseUrl}/guides/): ${guides.length} practical guides on prompting major AI models.

## Comparisons, Alternatives & Starter Packs
- [PromptBase Alternative](${cfg.baseUrl}/alternatives/promptbase/) | [FlowGPT Alternative](${cfg.baseUrl}/alternatives/flowgpt/) | [AIPRM Alternative](${cfg.baseUrl}/alternatives/aiprm/)
- [ChatGPT vs Claude](${cfg.baseUrl}/compare/chatgpt-vs-claude/) | [Gemini vs Perplexity](${cfg.baseUrl}/compare/gemini-vs-perplexity/) | [Midjourney vs DALL·E](${cfg.baseUrl}/compare/midjourney-vs-dalle/)
- [For Students](${cfg.baseUrl}/for/students/) | [Developers](${cfg.baseUrl}/for/developers/) | [Marketers](${cfg.baseUrl}/for/marketers/) | [Creators](${cfg.baseUrl}/for/creators/) | [Founders](${cfg.baseUrl}/for/founders/)

## Industry Hubs
- [Software Engineering](${cfg.baseUrl}/industry/software-engineering/) | [Ecommerce & Retail](${cfg.baseUrl}/industry/ecommerce-retail/) | [Digital Agencies](${cfg.baseUrl}/industry/digital-agencies/) | [Education & Teaching](${cfg.baseUrl}/industry/education-teaching/)
- [SaaS & Startups](${cfg.baseUrl}/industry/saas-startups/) | [Content Creators](${cfg.baseUrl}/industry/content-creators/) | [Consulting & Strategy](${cfg.baseUrl}/industry/consulting-strategy/) | [Personal Finance](${cfg.baseUrl}/industry/personal-finance/)

## Categories
${categories.map(c => `- [${c.name}](${cfg.baseUrl}/category/${c.slug}/): ${c.description}`).join('\n')}

## Full Index
- [llms-full.txt](${cfg.baseUrl}/llms-full.txt): Extended reference of guides & flagship prompts.
`;
fs.writeFileSync(path.join(DIST, 'llms.txt'), llmsTxt, 'utf8');

const llmsFullTxt = llmsTxt + (benchStats ? `\n\n## State of AI Prompts 2026 Dataset Summary (n=${benchStats.totalAnalyzed.toLocaleString()})\n- Average characters: ${benchStats.avgChars.toLocaleString()} | Median: ${benchStats.medianChars.toLocaleString()} | Avg tokens: ${benchStats.avgTokens}\n` + benchStats.signalStats.map(s => `- ${s.key}: ${s.pct}% (${s.count.toLocaleString()} prompts)`).join('\n') : '') + `\n\n## Flagship Guides\n` +
  guides.map(g => `### ${g.title}\nURL: ${cfg.baseUrl}/guides/${g.slug}/\nSummary: ${g.description}\n`).join('\n') +
  `\n\n## Top 40 Curated Prompts\n` +
  prompts.filter(p => p.origin === 'original').slice(0, 40).map(p =>
    `### ${p.title} (${p.model} · ${p.catName})\nURL: ${cfg.baseUrl}/prompt/${p.slug}/\n${p.desc}\n`
  ).join('\n');
fs.writeFileSync(path.join(DIST, 'llms-full.txt'), llmsFullTxt, 'utf8');

// 16b) RSS 2.0 Feed (rss.xml) for syndication & discovery
const rssItems = [
  ...guides.map(g => ({
    title: g.title,
    link: `${cfg.baseUrl}/guides/${g.slug}/`,
    desc: g.description,
    date: new Date(g.datePublished || TODAY).toUTCString(),
  })),
  ...prompts.filter(p => p.origin === 'original').slice(0, 30).map(p => ({
    title: `${p.title} — ${p.model} Prompt`,
    link: `${cfg.baseUrl}/prompt/${p.slug}/`,
    desc: p.desc,
    date: new Date(p.datePublished || TODAY).toUTCString(),
  })),
];
const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(cfg.siteName)} — Free AI Prompt Library</title>
  <link>${esc(cfg.baseUrl)}</link>
  <description>${esc(cfg.description)}</description>
  <language>en</language>
  <atom:link href="${esc(cfg.baseUrl)}/rss.xml" rel="self" type="application/rss+xml"/>
${rssItems.map(it => `  <item><title>${esc(it.title)}</title><link>${esc(it.link)}</link><guid>${esc(it.link)}</guid><pubDate>${it.date}</pubDate><description>${esc(it.desc)}</description></item>`).join('\n')}
</channel>
</rss>\n`;
fs.writeFileSync(path.join(DIST, 'rss.xml'), rssXml, 'utf8');

// 17) IndexNow key file
if (cfg.analytics?.indexNowKey) {
  fs.writeFileSync(path.join(DIST, `${cfg.analytics.indexNowKey}.txt`), cfg.analytics.indexNowKey, 'utf8');
}

// 18) Netlify _headers & _redirects inside dist/ (for zero-build-minute drag-and-drop or deploy branch!)
const CSP_HEADER = "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' 'unsafe-inline' https://pagead2.googlesyndication.com https://fundingchoicesmessages.google.com https://*.adtrafficquality.google https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://www.googletagmanager.com; connect-src 'self' https://pagead2.googlesyndication.com https://fundingchoicesmessages.google.com https://*.adtrafficquality.google https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://www.google-analytics.com; frame-src 'self' https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://fundingchoicesmessages.google.com https://www.google.com https://*.adtrafficquality.google https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google;";

const netlifyHeaders = `/*
  X-Frame-Options: SAMEORIGIN
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Cross-Origin-Opener-Policy: same-origin-allow-popups
  Content-Security-Policy: ${CSP_HEADER}

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/prompts-index.json
  Cache-Control: public, max-age=3600, must-revalidate

/vault-shards/*
  Cache-Control: public, max-age=3600, must-revalidate

/sitemap.xml
  Content-Type: application/xml; charset=utf-8
  Cache-Control: public, max-age=3600

/robots.txt
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=86400

/ads.txt
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=86400
`;
fs.writeFileSync(path.join(DIST, '_headers'), netlifyHeaders, 'utf8');

const netlifyRedirects = `http://www.aipromptbook.store/*  https://aipromptbook.store/:splat  301!
https://www.aipromptbook.store/* https://aipromptbook.store/:splat  301!
/feed.xml                        /rss.xml                           301!
/site.webmanifest                /assets/site.webmanifest           301!
`;
fs.writeFileSync(path.join(DIST, '_redirects'), netlifyRedirects, 'utf8');

// 19) Discovery & Trust files (.well-known/security.txt & humans.txt)
fs.mkdirSync(path.join(DIST, '.well-known'), { recursive: true });
fs.writeFileSync(path.join(DIST, '.well-known', 'security.txt'), [
  'Contact: mailto:hello@aipromptbook.store',
  `Canonical: ${cfg.baseUrl}/.well-known/security.txt`,
  'Preferred-Languages: en',
  'Expires: 2027-12-31T23:59:59.000Z',
  `Policy: ${cfg.baseUrl}/privacy-policy/`,
  ''
].join('\n'), 'utf8');
fs.writeFileSync(path.join(DIST, 'humans.txt'), [
  '/* TEAM */',
  `Site: ${cfg.siteName} (${cfg.baseUrl})`,
  'Maker: Utkarsh',
  'Contact: hello@aipromptbook.store',
  'Repository: https://github.com/lutakrsh-a11y/aipromptbook',
  '',
  '/* SITE */',
  `Prompts: ${grandTotal} (${prompts.length} featured + ${vault.length} vault)`,
  'Tools: 20 free, zero-login client-side utilities',
  `Guides: ${guides.length}`,
  'Stack: Pure static HTML, CSS, Vanilla JS (zero runtime npm dependencies)',
  ''
].join('\n'), 'utf8');

console.log(`✅ Build complete!`);
console.log(`   Featured SEO prompts: ${prompts.length} (${origCount} originals + ${commCount} community)`);
console.log(`   Vault prompts:        ${vault.length}`);
console.log(`   Grand total prompts:  ${grandTotal}`);
console.log(`   Indexable URLs:       ${sitemapUrls.length} (written to sitemap.xml)`);
console.log(`   Output dir:           ${DIST}`);
