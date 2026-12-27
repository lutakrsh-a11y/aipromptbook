# GROWTH ANALYTICS DASHBOARD SPEC

## Live Data Sources (Zero Extra Cost!)
1. **Google Search Console:** Organic clicks, impressions, CTR, average position, indexed page count, core web vitals, query gaps (filter Pos 8–20).
2. **Bing Webmaster Tools:** Bing/Copilot/DuckDuckGo impressions, clicks, sitemap health, crawl errors.
3. **Netlify Forms:** Opt-in newsletter leads (`/free-pack/`) + contact/report inquiries (`/contact/`).
4. **Local In-Browser Intelligence (`PBStore`):** Tracks per-user Views, Copies, Tool Runs, Favorites, Streak Days, and Top Category — 100% locally with zero PII or cookies.
5. **Optional Privacy-Friendly GA4 / Plausible:** Ready via `site.config.json` → `analytics.gaMeasurementId` (currently empty until desired).

## Weekly Review Metrics Table
| Metric | Source | Cadence | Target Action Trigger |
|---|---|---|---|
| Indexed pages | GSC / Bing | Weekly | If < 70% of 1,358 → audit internal links & crawl |
| Impressions (Pos 8–20) | GSC | Weekly | Refresh title/H2/FAQ on top 5 striking-distance pages |
| Tool page visits | GA4 / GSC | Monthly | Promote highest-CTR free tool on homepage hero |
| Newsletter signups | Netlify Forms | Weekly | Test lead-magnet copy if conversion < 1.5% |
| Broken links / meta | GitHub Actions (`verify.js`) | Every push | Fails CI automatically before `deploy` updates |
