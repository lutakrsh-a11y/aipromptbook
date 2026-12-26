# Promptsbook — 4,040 Free, Curated AI Prompts & 16 Tools

[![Live Site](https://img.shields.io/badge/Live-aipromptbook.store-4b245f?style=flat-square)](https://aipromptbook.store)
[![Prompts](https://img.shields.io/badge/Prompts-4%2C040-1b7f55?style=flat-square)](https://aipromptbook.store/explore/)
[![Deep Briefs](https://img.shields.io/badge/Deep%20Full%20Briefs-2%2C476-7b57d6?style=flat-square)](https://aipromptbook.store/explore/)
[![SEO Pages](https://img.shields.io/badge/Sitemap%20URLs-1%2C346-blue?style=flat-square)](https://aipromptbook.store/sitemap.xml)
[![Free Tools](https://img.shields.io/badge/Free%20Tools-16-orange?style=flat-square)](https://aipromptbook.store/tools/)

A fast, clean, SEO-first static AI prompt library powering **[aipromptbook.store](https://aipromptbook.store)**.

No logins, no popups, no paywalls — **1,264 curated, Google-indexable prompt pages** + **2,776 extra category-sharded Vault prompts** (**4,040 total**, including **2,476 full-length structured briefs** with Role, Goal, Target Audience, Rules, Output Format, and Verification criteria!).

![Promptsbook Social Preview](assets/og-image.png)

## Highlights (V4.0)

- **1,349 static HTML pages** (`1,346` canonical URLs in `sitemap.xml`, 100% reconciled, **84,901 verified internal links**) with unique `<title>`, unique meta descriptions, canonical + `hreflang="en"`/`x-default`, OpenGraph/Twitter tags, and valid JSON-LD schema
- **252 Pro Original prompts** refined with structured prompt-engineering rules + **1,012 curated community prompts + 2,776 category-sharded Vault prompts** (125 misclassified AI models re-tagged; 5 off-brand scraps pruned; 0 duplicate descriptions)
- **16 Free Client-Side Tools** (`/tools/`): Builder, 0–100 Grader, Token & API Cost Estimator, A/B Compare, Visual Prompt Diff, Formatter, AI Finder Quiz, `llms.txt` Generator, AI-Crawler `robots.txt` Generator, SERP Meta Preview, JSON-LD Schema Generator, Pre-Flight Checklist, JSON Validator, Role Generator, Negative Prompt Builder, and Context Window Checker
- **Model-aware Quality Scoring**: Separate rubrics for text prompts (Role/Constraints/Grounding/CoT hygiene) and visual/video prompts (Subject/Lighting/Lens/Materials/Aspect/Exclusions)
- **Original 2026 Research** (`/report/state-of-ai-prompts-2026/`): Structural benchmark across all 4,040 prompts (7% grounding finding)
- **Zero-login Personal Library** (`/library/`): Custom folders, history, streak/XP, JSON backup, Markdown export, and **Anki CSV export**
- **12 Category hubs** + **10 AI Tool hubs** + **8 Industry hubs** + **5 Audience packs** + **3 Alternative pages** + **3 Comparison pages** + **12 Original Guides**
- **Zero-build-minute Netlify deploys** via GitHub Actions `deploy` branch + PWA service worker (`sw.js`, `pb-v4-static-1`)

## Quickstart

Zero npm installs needed (Node.js >= 18):

```bash
node build.js                 # Generates 1,349 static HTML pages, vault shards & indexes in ./dist
node scripts/verify.js        # Validates SEO tags, hreflang, sitemap reconciliation, shards & 84k+ links
node scripts/test-2.0.js      # Runs 11 regression, security & login-free tests
node scripts/growth-audit.js  # Audits descriptions, low-score prompts & meta lengths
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
