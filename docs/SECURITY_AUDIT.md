# SECURITY & PRIVACY AUDIT — AI Prompt Book 2.0

## Controls Verified
- **XSS Mitigation:** All dynamic HTML rendering across `build.js`, `assets/app.js`, `assets/tools.js`, `assets/toolkit.js`, and `assets/library.js` uses strict `esc()` HTML entity escaping (`& < > ' "`).
- **Zero Secrets Exposure:** Automated scan (`scripts/test-2.0.js`) verifies zero API keys, private keys, or tokens (`sk-`, `AIza`, `ghp_`, `gho_`) in `assets/` or `dist/assets/`.
- **HTTP Security Headers (`_headers` & `netlify.toml`):** `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- **No Attack Surface from Backend/Auth:** 100% static site — no SQL injection, no session hijacking, no credential leaks, zero password forms.
- **Privacy & Data Minimization:** Saved prompts, folders, history, streak, and XP stay strictly in the user's browser (`localStorage`). Zero third-party cookies set until the user enables AdSense/GA4. 1-click **Clear Local Data** provided on `/library/`.
- **Content Safety:** Automated ingestion filter excludes jailbreaks, NSFW, malware/phishing, self-harm, hate speech, and leaked proprietary commercial system prompts.
- **Supply Chain:** Zero runtime npm dependencies (`package.json` has zero `dependencies`).

## Unresolved Legal / Compliance Items (Flagged for Review)
- **GDPR / CCPA Consent Banner (CMP):** Before activating live Google AdSense ads in EEA/UK/California, enable Google's free built-in Funding Choices / Privacy & Messaging CMP inside the AdSense dashboard.
- **Jurisdiction-specific Legal Review:** `/privacy-policy/` and `/terms/` are clean baseline templates; consult qualified counsel if expanding into regulated paid commerce or enterprise SaaS contracts.
- **Attribution Audit:** Upstream MIT/Apache-2.0/CC-BY-4.0 prompt sources are credited on `/sources/`. Respect any takedown request via `/contact/`.
