# Promptsbook V4 Swarm Architecture (`aipromptbook.store`)

*Concise technical blueprint covering the live zero-dependency SSG pipeline, the target Sharded Vault format, the `PBStore` future-auth adapter contract, and automated security/privacy/quality gates. Updated 2026-12-26.*

---

## 1. Current Production Pipeline (Zero-Dependency SSG + 0-Netlify-Credit Deploy)

The repository has **zero runtime npm dependencies** (`package.json` has no `dependencies` block; requires Node.js ≥ 18, CI runs Node 20). All HTML generation, indexing, auditing, and testing run with built-in Node modules.

```mermaid
flowchart LR
    A["git push main"] --> B["GitHub Actions\n(.github/workflows/build.yml)"]
    B --> C["node build.js\n(1,362 HTML pages + indexes)"]
    C --> D["node scripts/verify.js\n(SEO, H1, JSON-LD, links)"]
    D --> E["node scripts/test-2.0.js\n(no-login, secrets, headers)"]
    E --> F["peaceiris/actions-gh-pages@v4\npublish ./dist → deploy (force_orphan)"]
    F --> G["Netlify (heroic-druid-14f1ee)\nBranch: deploy | Build cmd: EMPTY\n0 Netlify build minutes"]
    G --> H["https://aipromptbook.store/"]
```

### Key Architectural Facts (Live Today)
- **Single-source config:** `site.config.json` controls domain metadata, AdSense publisher ID (`ca-pub-2006187602554047`), slot IDs, verification tokens, and IndexNow key (`apb2026promptsbookindexnow`).
- **Build outputs (`./dist`):**
  - `1,362` HTML pages (`100%` canonical URL reconciliation in `sitemap.xml`), including `1,264` featured prompt pages (`/prompt/<slug>/`), 12 category hubs, 10 AI tool hubs, 8 industry hubs, **20 guides**, **20 free client-side tools**, `/report/state-of-ai-prompts-2026/`, `/library/`, `/vault/`, `/offline/`, and trust pages.
  - `prompts-index.json`: `438 KB` (`448,687` bytes) — kept under the `500 KB` CI cap for instant `⌘K` search.
  - `vault-shards/*.json`: **LIVE in V4.0** — 12 per-category JSON shards + `manifest.json` (`vault-index.json` kept as full-index fallback for cross-category search).
  - Discovery & monetization files: `ads.txt`, `robots.txt` (allows Googlebot, Bingbot, `GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`), `sitemap.xml`, `rss.xml`, `llms.txt`, `llms-full.txt`, `hreflang="en"` + `hreflang="x-default"`, `_headers`, `_redirects`.
- **Zero-credit Netlify hosting:** GitHub Actions handles builds on the public repo and pushes pre-built `./dist` to the orphan `deploy` branch. Netlify serves `deploy` directly from `.` with an empty build command (**0 Netlify build minutes**). Rollback is either a 1-click Netlify **Publish deploy** or `git revert` on `main`.
- **Offline/PWA shell (`sw.js`, cache `pb-v5-static-1`):** Cache-first for immutable `/assets/*` (`Cache-Control: public, max-age=31536000, immutable`), network-first for HTML and JSON indexes so content never goes stale.

---

## 2. Sharded Vault Architecture (`dist/vault-shards/<cat>.json` — SHIPPED IN V4.0)

### Status: Implemented & Live
- `build.js` emits 12 per-category JSON shards at `dist/vault-shards/<cat>.json` plus `dist/vault-shards/manifest.json`.
- `assets/app.js` uses `loadVaultShard(cat)` to lazy-load **only** the selected category shard (falls back to `/vault-index.json` when no category filter is active), caching each shard in memory.

### Exact Measured Category Breakdown (from current `data/vault.json`, 2,776 prompts)

| Shard Path (Target) | Prompts | Uncompressed JSON Size | Reduction vs 4.5 MB Monolith |
|---|---:|---:|---:|
| `dist/vault/marketing.json` | 546 | ~1,694 KB | −63% |
| `dist/vault/coding-development.json` | 707 | ~1,545 KB | −66% |
| `dist/vault/video-audio.json` | 503 | ~416 KB | −91% |
| `dist/vault/image-generation.json` | 392 | ~375 KB | −92% |
| `dist/vault/productivity.json` | 214 | ~189 KB | −96% |
| `dist/vault/education-study.json` | 137 | ~117 KB | −97% |
| `dist/vault/business.json` | 67 | ~98 KB | −98% |
| `dist/vault/research.json` | 76 | ~67 KB | −99% |
| `dist/vault/writing-content.json` | 55 | ~38 KB | −99% |
| `dist/vault/social-media.json` | 33 | ~24 KB | −99% |
| `dist/vault/finance.json` | 25 | ~19 KB | −99% |
| `dist/vault/career-freelancing.json` | 21 | ~15 KB | −99% |

*Note:* If `marketing` or `coding-development` stays > 500 KB gzipped/raw in v4, split further into paginated chunks (`<cat>-1.json`, `<cat>-2.json`) or store a compact search-header index (`manifest-search.json` with `{ id, title, model, cat, deep, hash }`) separately from full prompt text.

### Manifest Schema & Loading Contract
```json
{
  "version": 4,
  "generatedAt": "2026-12-26T00:00:00Z",
  "total": 2776,
  "shards": {
    "coding-development": {
      "url": "/vault/coding-development.json",
      "count": 707,
      "bytes": 1582080,
      "sha256": "<content-hash>"
    }
  }
}
```
- **Client loader behavior:**
  1. Fetch `/vault/manifest.json` (~2 KB) on `/vault/` mount.
  2. When a user picks a category chip (`?cat=finance`), fetch **only** `/vault/finance.json` (~19 KB) and cache in memory (`Map<cat, Prompt[]>`).
  3. For unfiltered text search (`?q=...`), fetch shards in parallel with small concurrency (e.g., 3 at a time) and render progressively as each resolves, or query the optional lightweight header index first.
  4. **Backward compatibility:** During migration, keep emitting `/vault-index.json` or update `scripts/verify.js` and `sw.js` simultaneously to validate `dist/vault/manifest.json` + all shard files. Cache headers should use `public, max-age=3600, must-revalidate` (or immutable if filenames carry content hashes).

---

## 3. `PBStore` Future-Auth Adapter Contract (`assets/store.js`)

Promptsbook is **100% login-free by default**: all user state lives in browser `localStorage` under five keys (`pb_saved_slugs`, `pb_folders_v2`, `pb_recent_v2`, `pb_stats_v2`, `pb_theme`), with zero PII, zero cookies, and zero external beacons.

UI scripts (`app.js`, `library.js`, `toolkit.js`) talk **only** to `window.PBStore`. This isolates persistence so an optional cloud-sync/auth plugin can be attached later **without rewriting any page template**.

### Existing Synchronous Public API (Live Contract)
```js
// Preserved in all modes — UI pages never touch localStorage or remote SDKs directly
window.PBStore = {
  // Stats & gamification
  getStats(),                    // -> { xp, streak, lastActiveDay, views, copies, toolsUsed, searches, catCounts }
  awardXP(amount, kind, meta),   // kind: 'view' | 'copy' | 'tool' | 'search' | 'save'; meta: { cat? }
  getLevel(xp),                  // -> { name, next, pct }

  // Saved library & folders
  getSaved(),                    // -> string[] (prompt slugs)
  setSaved(list),                // deduplicates slugs
  getFolders(),                  // -> Record<string, string[]> (default: Favorites, Work & Marketing, Study & Exams, Coding & Dev)
  createFolder(name),            // -> boolean (max 36 chars)
  deleteFolder(name),            // -> boolean (protects 'Favorites')
  toggleInFolder(folderName, slug), // -> boolean (added?); awards +5 XP on add

  // History & backup
  getRecent(),                   // -> Array<{ slug, title, model, cat, catShort, ts }> (max 24)
  recordView(item),              // awards +2 XP, updates recent list
  exportAll(),                   // -> { app, exportedAt, saved, folders, recent, stats }
  importAll(payload),            // validates & merges JSON backup
  clearAll(),                    // clears all PBStore keys except pb_theme
  updateStreakUI(),              // updates [data-streak-count] & [data-xp-count] DOM nodes
};
```

### Target V4 Optional Sync Adapter Interface
To plug in optional cloud sync (e.g., passkey/OAuth + Supabase/Firestore/Cloudflare D1) **without breaking login-free users**, keep `localStorage` as the immediate local read/write source of truth (local-first) and attach an optional adapter:

```js
/** @typedef {{
 *   id: string,
 *   isSignedIn: () => boolean,
 *   pull: () => Promise<PBBackupPayload | null>,
 *   push: (payload: PBBackupPayload, meta: { changedKeys: string[], updatedAt: number }) => Promise<void>,
 *   signOut: () => Promise<void>,
 * }} PBSyncAdapter */

// Opt-in registration only when user enables Cloud Sync:
// window.PBStore.registerAdapter(adapter);
```

### Non-Negotiable Migration Rules
1. **Zero breaking changes to guests:** Without an adapter registered, `PBStore` makes **zero** network calls and loads **zero** auth SDK bytes.
2. **No forced login walls:** Core browsing, copying, tools, and `/library/` remain usable without an account; sync must remain strictly opt-in.
3. **Explicit merge strategy on first sign-in:**
   - `saved` and `folders[name]`: set union (deduplicated slugs).
   - `recent`: merge by `slug`, keep highest `ts`, cap at 24.
   - `stats`: take `Math.max` per counter (`xp`, `views`, `copies`, `toolsUsed`, `searches`) and `Math.max` per `catCounts[cat]`; retain most recent `lastActiveDay`.
   - `theme`: remains device-local unless user explicitly chooses sync.
4. **Offline resilience:** Failed `push()` calls queue locally and never block UI writes; exponential backoff or manual retry button on `/library/`.
5. **Reversible disconnect:** Signing out or calling `clearAll()` deletes remote session tokens cleanly while keeping the user's JSON `exportAll()` option intact.
6. **Test gate update:** Any future opt-in auth feature must be explicitly gated behind a config flag so `scripts/test-2.0.js` continues enforcing "no mandatory login modal / no password input on core routes."

---

## 4. Security, Privacy & Content-Quality Gates

### Automated CI Gates (Blocking on Push & PR to `main`)
1. **Syntax verification (`scripts/test-2.0.js`):** Runs `node --check` on `build.js`, `sw.js`, `assets/store.js`, `assets/app.js`, `assets/tools.js`, `assets/toolkit.js`, `assets/tools-v3.js`, and `assets/library.js`.
2. **Zero-secret scan (`scripts/test-2.0.js`):** Fails build if `assets/` or `dist/assets/` match patterns for OpenAI/Anthropic keys (`sk-`), Google API keys (`AIza...`), GitHub tokens (`ghp_`, `gho_`), or private keys (`-----BEGIN ... PRIVATE KEY-----`).
3. **Login-free & trust invariant (`scripts/test-2.0.js`):** Blocks accidental `/login`, `/signup`, `/register`, `/auth`, `/signin`, `/account` routes and password inputs on homepage; verifies `/privacy-policy/` discloses AdSense and `localStorage`; verifies `robots.txt` allows major AI search crawlers.
4. **HTTP Security Headers (`netlify.toml` & `dist/_headers`):** Verified present on every build:
   - `X-Frame-Options: SAMEORIGIN`
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
5. **XSS & Supply-Chain Hygiene:** Strict `esc()` HTML-entity escaping across static and client renderers; zero runtime npm dependencies eliminates third-party package-compromise surface.
6. **SEO & Structural Gate (`scripts/verify.js`):** Every generated HTML file must have `<title>`, `<meta name="description">`, `<link rel="canonical">`, **exactly 1 `<h1>`**, valid parseable JSON-LD blocks, and zero broken internal links; `prompts-index.json` must stay `< 500 KB`.

### Privacy & Compliance Guardrails
- **Data minimization:** Local-only user state by default (`localStorage`), zero first-party tracking cookies, 1-click **Clear Local Data** in `/library/`.
- **Consent gating:** Configure Google Privacy & Messaging CMP (EEA/UK GDPR + US state CPRA) inside AdSense prior to serving personalized ads (checklist in `growth-docs/MONETIZATION_ALTERNATIVES.md`).
- **Takedown & attribution:** Upstream MIT/Apache-2.0/CC0/CC-BY sources documented at `/sources/`; contact path at `/contact/`.

### Content-Quality Gates (Editorial & Swarm Agents)
Any automated or multi-agent ("swarm") content generation/refresh workflow targeting `data/` must pass these checks before merging to `main`:
1. **Safety filter:** Reject jailbreaks, NSFW, malware/phishing, self-harm, hate speech, and leaked proprietary system prompts.
2. **Metadata quality (`scripts/growth-audit.js`):** Zero thin descriptions (`< 40 chars`), zero duplicate descriptions (`0` in `GROWTH_HEALTH_LIVE.json`), keep meta lengths compliant (`45–160` chars).
3. **Structural quality target:** Zero featured prompts scoring `< 40` under the category/model-aware visual/text rubric (`0` in `GROWTH_HEALTH_LIVE.json`). Swarm refreshes must prioritize clear verbs, explicit `[placeholders]`, output format specs, and grounding constraints — without inventing fake facts, URLs, or benchmark scores.
4. **Canonical & noindex hygiene:** Programmatic/utility pages (`/vault/`, `/library/`, `/offline/`, `404.html`) stay `noindex, follow` to preserve crawl budget for the `1,358` canonical sitemap URLs.
5. **Single PR / CI green rule:** Swarm edits never push directly to `deploy`; all changes land on `main` (or a PR) and deploy only after `build.js` + `verify.js` + `test-2.0.js` pass.
