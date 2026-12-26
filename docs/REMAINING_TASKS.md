# REMAINING TASKS & OPEN ITEMS — AI Prompt Book 2.0

## Completed & Live-Automated
- Mega library: **4,009+ prompts (2,478+ deep structured briefs)** across 12 categories & 10 AI tools
- **8 free client-side tools** (`/builder/`, `/grader/`, `/tools/*`)
- Login-free **`/library/`** (Favorites, Custom Folders, Recently Viewed, Streak/XP, JSON Backup, Clear Data)
- **`/free-pack/`** lead magnet + downloadable Top 50 `.md` + opt-in Netlify Form
- **12 original guides**, **3 comparison pages**, **5 audience starter packs**, PWA `sw.js`
- Google Search Console ownership verified + `sitemap.xml` submitted; IndexNow `HTTP 200 OK`
- Zero-credit GitHub Actions → `deploy` → Netlify auto-deploy pipeline
- All 12 project docs in `docs/` + automated test & SEO suite passing

## Requiring User Login / Manual Action
1. **Google AdSense (`adsense.google.com`):** Sign in, check/create Publisher ID (`ca-pub-...`), apply after steady indexed traffic, and enable EEA/UK/CA Consent (CMP) banner before serving live ads.
2. **Bing Webmaster Tools (`www.bing.com/webmasters`):** Sign in and import `aipromptbook.store` from Google Search Console (note: IndexNow already sends all URLs via API with `HTTP 200 OK`).
3. **Google Search Console CAPTCHA:** Complete the manual reCAPTCHA if requesting priority crawl for individual new URLs (`/builder/`, `/grader/`, `/tools/`, `/free-pack/`).
4. **Community & Directory Distribution:** Submit unique pitches from `growth/viral-launch-kit.md` to Product Hunt, AlternativeTo, Toolify, Futurepedia, TAAFT, Hacker News (`Show HN`), and share daily value-first replies from `growth/reddit-posts.md` & `growth/quora-answers.md`.

## Future Engineering Roadmap (Next Cycle)
- Shard `vault-index.json` by category for instant mobile filtering at 5,000+ prompts
- Self-host WOFF2 fonts (`DM Sans`, `Playfair Display`) + add Lighthouse CI check
- Add human-reviewed Hindi/Hinglish (`/hi/`) & Spanish (`/es/`) localized sections with `hreflang`
- Export Custom Folder as `.md` / Anki CSV directly inside `/library/`
- Optional future phase (only when authorized): cloud sync auth & curated creator marketplace
