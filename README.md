# Promptsbook — 4,040 Free, Curated AI Prompts & 20 Tools

[![Live Site](https://img.shields.io/badge/Live-aipromptbook.store-4b245f?style=flat-square)](https://aipromptbook.store)
[![Prompts](https://img.shields.io/badge/Prompts-4%2C040-1b7f55?style=flat-square)](https://aipromptbook.store/explore/)
[![Deep Briefs](https://img.shields.io/badge/Deep%20Full%20Briefs-2%2C718-7b57d6?style=flat-square)](https://aipromptbook.store/explore/)
[![SEO Pages](https://img.shields.io/badge/Sitemap%20URLs-1%2C354-blue?style=flat-square)](https://aipromptbook.store/sitemap.xml)
[![Free Tools](https://img.shields.io/badge/Free%20Tools-20-orange?style=flat-square)](https://aipromptbook.store/tools/)

A fast, clean, SEO-first static AI prompt library powering **[aipromptbook.store](https://aipromptbook.store)**.

No logins, no popups, no paywalls — **1,264 curated, Google-indexable prompt pages** + **2,776 extra category-sharded Vault prompts** (**4,040 total**, including **2,718 full-length structured briefs** with Role, Goal, Target Audience, Rules, Output Format, and Verification criteria!).

![Promptsbook Social Preview](assets/og-image.png)

## Highlights (V5.0)

- **1,362 static HTML pages** (`1,358` canonical URLs in `sitemap.xml`, 100% reconciled, **88,259 verified internal links**) with unique `<title>`, unique meta descriptions, canonical + `hreflang` (`en`, `en-US`, `en-GB`, `en-CA`, `en-AU`, `x-default`), OpenGraph/Twitter tags, `BreadcrumbList` & JSON-LD schema
- **0 low-score (`<40/100`), 0 duplicate descriptions, 0 duplicate titles, 0 broken templates** across all 4,040 featured & Vault prompts (average score `78/100`, featured average `81/100`)
- **20 Free Client-Side Tools** (`/tools/`): Builder, 0–100 Grader, Token & API Cost Estimator, A/B Compare, Visual Prompt Diff, Formatter, AI Finder Quiz, `llms.txt` Generator, AI-Crawler `robots.txt` Generator, SERP Meta Preview, JSON-LD Schema Generator, Pre-Flight Checklist, JSON Validator, Role Generator, Negative Prompt Builder, Context Window Checker, **UTM Builder**, **Readability Checker**, **Prompt Compressor**, and **Thread Splitter**
- **Model-aware Quality Scoring**: Separate rubrics for text prompts (Role/Constraints/Grounding/CoT hygiene) and visual/video prompts (Subject/Lighting/Lens/Materials/Aspect/Exclusions)
- **Original 2026 Research** (`/report/state-of-ai-prompts-2026/`): Structural benchmark across all 4,040 prompts (**18.2%** include an anti-hallucination grounding rule)
- **Zero-login Personal Library** (`/library/`): Custom folders, history, streak/XP, JSON backup, Markdown export, and **Anki CSV export**
- **12 Category hubs** + **10 AI Tool hubs** + **8 Industry hubs** + **5 Audience packs** + **3 Alternative pages** + **3 Comparison pages** + **20 Original Guides**
- **Hardened Security & PWA**: Matching CSP & COOP headers, `PBStore.importAll()` hardening, PNG icons, `/offline/` fallback (`pb-v5-static-1`), GDPR/CCPA `/privacy-policy/`, and zero AdSense on `noindex` pages
- **Zero-build-minute Netlify deploys** via GitHub Actions `deploy` branch

## Quickstart

Zero npm installs needed (Node.js >= 18):

```bash
node build.js                 # Generates 1,362 static HTML pages, vault shards & indexes in ./dist
node scripts/verify.js        # Validates SEO tags, hreflang, sitemap reconciliation, shards & 88k+ links
node scripts/test-2.0.js      # Runs 18 regression, security & login-free tests
node scripts/growth-audit.js  # Audits descriptions, low-score prompts & meta lengths
python3 scripts/e2e-playwright.py # Headless E2E across desktop, mobile & all 20 free tools
```

## Deploy to Netlify (2 minutes)

1. Push this repo to GitHub.
2. In Netlify → **Add new site** → **Import an existing project** → select `lutakrsh-a11y/aipromptbook`.
3. `netlify.toml` auto-configures:
   - **Build command:** `node build.js`
   - **Publish directory:** `dist`
4. Attach your custom domain `aipromptbook.store` and enable HTTPS.

## Enable AdSense, Analytics & Search Verification

Edit `site.config.json` (one file controls the entire site!):

```json
{
  "monetization": {
    "adsensePublisherId": "ca-pub-YOUR_ID_HERE",
    "adsenseSlots": {
      "inFeed": "SLOT_ID",
      "articleTop": "SLOT_ID",
      "articleBottom": "SLOT_ID"
    }
  },
  "analytics": {
    "gaMeasurementId": "G-XXXXXXXXXX",
    "gscVerification": "GOOGLE_TOKEN",
    "bingVerification": "BING_TOKEN"
  }
}
```

Push to `main` — Netlify rebuilds every page AND updates `ads.txt` automatically!

## Growth & Launch Playbooks

See [`growth/`](growth/) for non-spammy, ready-to-use launch assets:
- [`growth/reddit-posts.md`](growth/reddit-posts.md) — Value-first posts for `r/ChatGPT`, `r/PromptEngineering`, `r/ClaudeAI`, `r/SideProject`, `r/InternetIsBeautiful`
- [`growth/quora-answers.md`](growth/quora-answers.md) — High-value answers targeting real search queries
- [`growth/seo-launch-checklist.md`](growth/seo-launch-checklist.md) — Google Search Console, Bing/IndexNow, backlinks & traffic roadmap
- [`growth/adsense-setup-guide.md`](growth/adsense-setup-guide.md) — Step-by-step AdSense approval & placement guide

## Open-Source Prompt Credits

- [`f/prompts.chat`](https://github.com/f/prompts.chat) (CC0-1.0 Public Domain)
- [`AgriciDaniel/claude-prompts`](https://github.com/AgriciDaniel/claude-prompts) (MIT License)
- [`SoraEase/sora-prompt`](https://github.com/SoraEase/sora-prompt) (CC0-1.0 Public Domain)

Also check out these huge community prompt repos:
- [`YouMind-OpenLab/awesome-nano-banana-pro-prompts`](https://github.com/YouMind-OpenLab/awesome-nano-banana-pro-prompts) (10,000+ Gemini image prompts)
- [`YouMind-OpenLab/awesome-gpt-image-2`](https://github.com/YouMind-OpenLab/awesome-gpt-image-2) (2,000+ GPT Image prompts)
- [`AICMO/AiCMO-Marketing-Prompt-Collection`](https://github.com/AICMO/AiCMO-Marketing-Prompt-Collection) (Apache-2.0)
- [`0xeb/TheBigPromptLibrary`](https://github.com/0xeb/TheBigPromptLibrary) (MIT)
