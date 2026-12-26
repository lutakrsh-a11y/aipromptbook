# Promptsbook — 2,350+ Free, Curated AI Prompts

[![Live Site](https://img.shields.io/badge/Live-aipromptbook.store-4b245f?style=flat-square)](https://aipromptbook.store)
[![Prompts](https://img.shields.io/badge/Prompts-4%2C009%2B-1b7f55?style=flat-square)](https://aipromptbook.store/explore/)
[![Deep Briefs](https://img.shields.io/badge/Deep%20Full%20Briefs-2%2C478%2B-7b57d6?style=flat-square)](https://aipromptbook.store/explore/)
[![SEO Pages](https://img.shields.io/badge/Sitemap%20URLs-1%2C271-blue?style=flat-square)](https://aipromptbook.store/sitemap.xml)

A fast, clean, SEO-first static AI prompt library powering **[aipromptbook.store](https://aipromptbook.store)**.

No logins, no popups, no paywalls — **1,233 curated, Google-indexable prompt pages** + **2,776 extra searchable Vault prompts** (**4,009+ total**, including **2,478+ DEEP full-length structured prompts** with Role, Goal, Target Audience, Rules, Output Format, and Verification criteria!).

![Promptsbook Social Preview](assets/og-image.png)

## Highlights

- **502 individual SEO HTML pages** (`/prompt/<slug>/`) with unique `<title>`, meta descriptions, canonical URLs, OpenGraph/Twitter tags, and JSON-LD `CreativeWork` + `BreadcrumbList` schema
- **216 Pro Original prompts** refined with strict prompt-engineering rules (precise verbs, constraints, grounding anchors, zero hidden-reasoning bloat)
- **286 featured community prompts + 1,849 Vault prompts** curated from permissively licensed open-source repositories (AdSense-safe, deduplicated, English-filtered, normalized `[placeholders]`)
- **12 Category hubs** with `FAQPage` schema + **10 AI Tool hubs** (`/tool/chatgpt/`, `/tool/claude/`, `/tool/gemini/`, `/tool/midjourney/`, `/tool/cursor/`, etc.)
- **6 Original Prompt Engineering Guides** (`/guides/`) for strong SEO & AdSense editorial quality
- **Interactive `[Variable]` Live Replacer** directly on every prompt page
- **Instant `⌘K` Command Palette search** powered by a tiny 148 KB `prompts-index.json`
- **AdSense-ready trust suite**: About, Contact (Netlify Forms), Privacy Policy (AdSense/DART cookie disclosure), Terms, Editorial Policy, `ads.txt`, `robots.txt`, `sitemap.xml` (540 URLs), and `llms.txt`
- **Dark & Light theme** + browser-local Saved library (`localStorage`)

## Quickstart

Zero npm installs needed (Node.js >= 18):

```bash
node build.js          # Generates 542 static HTML pages + indexes in ./dist
node scripts/verify.js # Validates titles, meta tags, canonicals, sitemap & 30k+ internal links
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
