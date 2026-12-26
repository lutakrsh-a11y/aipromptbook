# Monetization Alternatives & Post-AdSense Roadmap (`aipromptbook.store`)

*Honest, practical monetization plan tailored to a zero-login, static AI prompt library. Updated 2026-12-26.*

> [!IMPORTANT]
> **During active Google AdSense review: keep the site clean.** Do not add competing display ad scripts, pop-ups, interstitials, or affiliate links before review completes. One clean ad stack + verified `ads.txt` + complete trust pages (`/about/`, `/contact/`, `/privacy-policy/`, `/terms/`, `/editorial-policy/`) gives the strongest approval odds.

---

## 1. Current Monetization State (Live & Verified)

| Component | Current Status | Source of Truth |
|---|---|---|
| **Google AdSense Auto Ads** | Publisher ID `ca-pub-2006187602554047` active site-wide via `<meta name="google-adsense-account">` and async `adsbygoogle.js` | `site.config.json`, `build.js` |
| **Manual Ad Slots** | `inFeed`, `articleTop`, `articleBottom`, `sidebar` are intentionally empty (`""`) during review (Auto Ads only) | `site.config.json` |
| **`ads.txt`** | Live: `google.com, pub-2006187602554047, DIRECT, f08c47fec0942fa0` (59 bytes, `Cache-Control: public, max-age=86400`) | `dist/ads.txt`, `netlify.toml` |
| **Privacy & Trust Suite** | `/privacy-policy/` (discloses AdSense & `localStorage`), `/terms/`, `/editorial-policy/`, `/about/`, `/contact/`, `/sources/` | Verified by `scripts/verify.js` & `scripts/test-2.0.js` |
| **Ad-Safe Catalog** | Automated safety filter excludes NSFW, jailbreaks, malware/phishing, self-harm, hate speech, and leaked proprietary prompts | `docs/SECURITY_AUDIT.md` |
| **Remaining Review Actions** | Complete **Verify → Request review** + Payments Info in AdSense dashboard; configure EEA/UK/California CMP (Section 5) | `growth-docs/TRAFFIC_IMPLEMENTATION_STATUS.md` |

---

## 2. Alternative Display Ad Networks (Post-Approval / Upgrade Path)

> [!NOTE]
> **Data Accuracy Notice:** Thresholds below reflect **publicly documented requirements** as commonly published by each network and can change—always verify directly before applying. RPM ranges are **unverified public publisher estimates**, **not** forecasts for `aipromptbook.store`. Actual RPM depends heavily on traffic geography (Tier-1 US/UK/CA/AU vs global share), desktop vs mobile split, session depth, and ad viewability.

| Network | Publicly Documented Threshold (verify current terms) | Typical Niche / Format | Public RPM Estimate *(unverified)* | Pros for `aipromptbook.store` | Cons / Trade-offs | Fit |
|---|---|---|---|---|---|---|
| **Google AdSense** *(Current Baseline)* | No strict minimum traffic; requires original content, trust pages, policy compliance | Auto Ads + responsive display units | Low–moderate (varies wildly by geo/niche) | Easy baseline, global fill, single `ads.txt` line, zero setup overhead with static SSG | Lower RPM than premium managers; Auto Ads can feel cluttered if un-tuned | **Active now** |
| **Ezoic** | Historically offered an entry tier (*Access Now*, under 10k visits/mo) alongside higher tiers (10k+ visits/mo) — verify current minimum & onboarding fees | Header bidding + AI layout testing | Variable; often mixed vs tuned AdSense at low scale | Lower entry barrier than Mediavine/Raptive; access to multiple demand partners | DNS/Cloudflare or JS integration adds script weight; risk of Core Web Vitals (LCP/INP/CLS) regression and aggressive ad density if not carefully capped | **Optional test at 5k–15k visits/mo** (only with CWV monitoring) |
| **Mediavine Journey** | Historically targeted ~10k monthly sessions (with Grow by Mediavine installed); verify current eligibility | Display + sticky/sidebar/in-content managed ads | Often higher than baseline AdSense for Tier-1 traffic *(unverified)* | Strong RPM reputation, cleaner UX than aggressive networks, good bridge to full Mediavine | Requires installing Grow script; heavily favors US/UK/CA/AU/NZ traffic; static tool/utility pages with short dwell time can yield lower fill than long-form blogs | **Best mid-tier target (10k–50k+ sessions/mo)** |
| **Raptive** *(formerly AdThrive)* | Historically 100k monthly pageviews (high Tier-1 share required); verify current terms | Full-service managed display & video | Generally top-tier among display networks *(unverified)* | High RPM, strong publisher support, brand-safe demand | High traffic bar; not realistic early on; favors long-form editorial articles over quick copy-paste prompt pages | **Long-term target (100k+ pageviews/mo)** |
| **Carbon Ads** *(BuySellAds)* | Curated, invite/application-based; typically favors high-volume dev/design audiences (often tens of thousands of dev pageviews/mo; exact floor not publicly fixed) | Single, non-intrusive native card (image + short text) | Often lower raw volume/RPM than dense display, or competitive on high-intent dev pages *(unverified)* | Best UX fit for coding/AI tools (`/category/coding-development/`, `/tool/cursor/`, `/builder/`, `/grader/`); fast, zero clutter, ad-blocker resilient design | Very selective; usually disallows stacking competing display ads on the same page; strict dev/designer audience requirement | **Strong UX match for Coding/Dev & Tools pages** (post-traffic) |

### Practical Display Ad Sequencing
1. **Now (0–10k monthly visits):** Stay strictly on **Google AdSense Auto Ads** with conservative settings (exclude sticky/vignette overkill on `/builder/`, `/grader/`, and `/tools/*` so interactive tools remain fast and clean).
2. **After approval + 30–60 days of GSC/AdSense data:** Measure actual RPM by page group (`/prompt/*` vs `/guides/*` vs `/tools/*`) and geography before switching networks. If you replace Auto Ads with explicit slots, populate `site.config.json` (`inFeed`, `articleTop`, `articleBottom`, `sidebar`).
3. **At 10k+ monthly sessions (if Tier-1 share is strong):** Apply to **Mediavine Journey** (or benchmark **Carbon Ads** specifically if coding/dev traffic dominates). Never run two conflicting full-page display networks simultaneously without checking exclusivity clauses.

---

## 3. Non-Display Revenue Architecture (No Fake Links or IDs)

Display ads alone have a ceiling on fast copy-paste sites. Higher-margin, UX-friendly revenue layers should be added **only after** official programs or buyer relationships exist.

### A. Clearly Disclosed Affiliate Architecture *(Future — Zero Placeholder IDs)*
Do **not** invent affiliate URLs, tracking IDs, or fake partner badges. Build only when approved into official partner programs:

- **Natural editorial placements (high intent, zero deception):**
  - `/guides/` (workflows that genuinely depend on a specific model/API/tool)
  - `/compare/*` (`chatgpt-vs-claude`, `gemini-vs-perplexity`, `midjourney-vs-dalle`)
  - `/alternatives/*` and `/tools/ai-finder/`
- **Recommended static implementation pattern (future `data/affiliates.json`):**
  - Store verified partner entries in a single config file with `id`, `vendor`, `approvedUrl` (kept empty until approved), `rel: "sponsored nofollow noopener"`, `disclosureText`, and `status: "draft" | "active"`.
  - Render affiliate links **only** when `status === "active"` and `approvedUrl` is a verified official URL.
  - Display a plain-language disclosure banner above any article or tool section containing affiliate links (FTC Endorsement Guides compliance & reader trust): e.g., *"Some links below are affiliate links. If you purchase through them, Promptsbook may earn a commission at no extra cost to you."*
  - Add a dedicated disclosure note inside `/editorial-policy/` and `/privacy-policy/` before activating the first live link.
- **Candidate partner categories (apply only when traffic justifies it):** AI coding IDEs, API/hosting platforms, cloud credits, productivity SaaS, course platforms, and model wrappers — **only** tools genuinely reviewed and useful to prompt builders.

### B. B2B Newsletter & Sponsorship Tiers *(Future — Built on `/free-pack/` Opt-In)*
Once the opt-in email list collected via `/free-pack/` (Netlify Forms) and monthly traffic grow past verifiable milestones, publish a transparent `/sponsor/` media kit page with real, screenshot-verifiable metrics (never inflated numbers).

| Tier | Suggested Placement | Pricing Model | Prerequisite to Launch |
|---|---|---|---|
| **Tier 1 — Newsletter Mention** | 1 clearly labeled "Sponsored" block (40–60 words + 1 link) inside a weekly/bi-weekly prompt digest | Flat fee per send (set after measuring real open/click rates) | Verified opt-in list (e.g., 1,000+ active subscribers) & consistent send schedule |
| **Tier 2 — Category / Tool Hub Sponsor** | 1 non-intrusive card labeled "Sponsored" on a single category or tool hub (e.g., `/category/coding-development/` or `/tool/cursor/`) | Monthly flat rate | Verified category-level pageviews (e.g., 5k–10k+ views/mo for that hub) |
| **Tier 3 — Featured Site-Wide Partner** | Single header/sidebar partner card across `/explore/` and `/guides/` (excluding legal/trust pages) | Monthly flat rate, 1 sponsor cap | Meaningful overall traffic (e.g., 25k–50k+ visits/mo) + brand-safety review |

*Rules:* Always label paid placements clearly (`Sponsored` / `Partner`), use `rel="sponsored nofollow"`, vet AI tools for safety/legitimacy, and **never** sell organic prompt rankings.

### C. Future Optional Digital Bundles *(Zero Paywall on Core Library)*
Keep all 4,009+ prompts, `/library/`, and all 12 free client-side tools **100% free and login-free**. Optional paid products must add *packaging, convenience, or specialized domain depth* — never lock existing free content:

- **Role/Industry Prompt Workbooks** (e.g., curated Notion/Obsidian/Markdown/CSV packs with filled SOPs, checklists, and QA rubrics for SaaS teams, agencies, or exam prep).
- **Offline Team Prompt Starter Kits** (team-ready JSON/YAML exports compatible with `/library/` import + prompt review rubrics).
- **Custom Checkout Trigger:** Use a hosted Merchant-of-Record checkout (e.g., Gumroad, Lemon Squeezy, or Paddle — **only** after explicit owner authorization and tax/legal review) so `aipromptbook.store` remains a 100% static site with zero payment-processing code or PCI liability.
- **Commercial License Check:** Only bundle original Pro Prompts (`data/prompts/*`) or content explicitly cleared for commercial redistribution (e.g., CC0-1.0); exclude restrictive upstream sources or attribute strictly per `/sources/`.

---

## 4. What NOT to Do (Anti-Patterns)

- **Do not** add pop-unders, exit-intent spam, deceptive "Download" ad buttons, or auto-playing audio video ads (hurts SEO, triggers AdSense policy flags, destroys tool UX).
- **Do not** gate prompt copying or `/builder/` / `/grader/` behind forced account walls.
- **Do not** fabricate affiliate IDs, coupon codes, testimonials, traffic figures, or sponsorship logos.
- **Do not** run competing unreviewed ad scripts during the active Google AdSense review window.
- **Do not** bloat pages with heavy ad scripts that tank Core Web Vitals (especially LCP and INP).

---

## 5. Pre-Live Checklist: GDPR / CCPA Consent Banner (Google Privacy & Messaging CMP)

> [!WARNING]
> Before serving personalized Google AdSense ads to visitors in the **EEA, UK, Switzerland, or applicable US states (e.g., California/CPRA)**, configure a Google-certified Consent Management Platform (CMP). Google's built-in **Privacy & Messaging** (formerly Funding Choices) inside AdSense is free and satisfies IAB TCF v2.2 requirements without adding paid SaaS.

- [ ] **Enable European Regulations Message (GDPR / EEA, UK, CH):**
  - Open **AdSense → Privacy & messaging → European regulations → Create message**.
  - Select `aipromptbook.store`, link privacy policy URL `https://aipromptbook.store/privacy-policy/`, choose **Consent** + **Manage options** + **Do not consent** (all clearly visible to comply with EEA/UK standards).
  - Verify IAB TCF v2.2 signal fires cleanly on first load in an incognito session (or EU VPN/DevTools geo-override).
- [ ] **Enable US State Regulations Message (CPRA / CCPA, etc.):**
  - Open **AdSense → Privacy & messaging → US state regulations → Create message**.
  - Ensure a working **"Privacy settings" / "Do Not Sell or Share My Personal Information"** footer link is exposed to eligible US visitors.
- [ ] **Verify Consent-Aware `/privacy-policy/` Disclosure:**
  - Confirm `/privacy-policy/` mentions Google AdSense cookies/DART, non-personalized vs personalized ad choices, opt-out links (Google Ads Settings), and `localStorage` usage (already checked by `scripts/test-2.0.js`).
  - Add a clear line explaining how visitors can reopen/revoke consent.
- [ ] **Check Security Headers & Third-Party Requests:**
  - Verify current headers in `netlify.toml` and `dist/_headers` (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) do not block `pagead2.googlesyndication.com`, `fundingchoicesmessages.google.com`, or CMP iframes.
  - If a strict `Content-Security-Policy` (CSP) is introduced later, explicitly allowlist AdSense + Google Privacy & Messaging endpoints before deploying.
- [ ] **Test UX & CLS Impact:**
  - Check mobile (`390px`) and desktop (`1440px`) viewports: banner must not permanently trap focus, break `⌘K` search, or cover the prompt copy button after dismissal.
  - Confirm `localStorage` keys (`pb_saved_slugs`, `pb_folders_v2`, `pb_recent_v2`, `pb_stats_v2`, `pb_theme`) continue working regardless of ad consent choice (they are strictly local, functional, non-tracking state).
- [ ] **Keep `/contact/` Takedown & Privacy Request Path Live:**
  - Verify privacy inquiries sent to `hello@aipromptbook.store` or via `/contact/` are monitored and handled promptly.
