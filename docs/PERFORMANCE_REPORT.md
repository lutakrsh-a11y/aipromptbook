# PERFORMANCE REPORT — AI Prompt Book 2.0

## Verified Payload & Build Metrics
- **Build Time:** < 1 second locally, ~23–30s on GitHub Actions CI (`deploy` branch).
- **Netlify Build Cost:** **0 build minutes** (serves pre-built static files directly from `deploy` branch; upload takes ~7s).
- **Homepage & Prompt Pages:** Pure static HTML + single CSS stylesheet + small deferred scripts (`store.js`, `app.js`). Zero JS framework bundle (0 KB React/Next/Vue runtime!).
- **Search Index (`prompts-index.json`):** 428 KB uncompressed (~90 KB Brotli/gzipped on Netlify Edge), lazy-fetched **only** when user opens `⌘K` search, `/explore/`, or `/library/`.
- **Vault Index (`vault-index.json`):** 4.5 MB uncompressed (~1.1 MB Brotli/gzipped), lazy-fetched **only** on `/vault/`.
- **Service Worker (`sw.js`):** Cache-first for `/assets/*` (`Cache-Control: public, max-age=31536000, immutable`), network-first for HTML pages.
- **Zero External Tracking Overhead:** No heavy analytics or broken ad scripts load until IDs are configured in `site.config.json`.

## Next Optimization Opportunities
- Paginate/shard `vault-index.json` by category (~350 KB each) if Vault grows past 5,000 prompts.
- Run Lighthouse CI inside GitHub Actions to track LCP/CLS/INP scores on every push.
- Self-host WOFF2 font subset (`DM Sans` + `Playfair Display`) to eliminate the Google Fonts round-trip completely.
