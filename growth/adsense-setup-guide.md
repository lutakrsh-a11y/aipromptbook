# Google AdSense Setup & Approval Guide — aipromptbook.store

Your site is **100% technically ready for AdSense approval**:
- Original editorial content (216 original prompts + 6 deep Prompt Engineering Guides)
- Essential trust pages: `/about/`, `/contact/`, `/privacy-policy/` (includes Google AdSense / advertising cookie disclosure!), `/terms/`, `/editorial-policy/`
- Clean navigation, mobile-responsive layout, fast static pages, zero broken links
- AdSense-safe curation (NSFW, jailbreaks, malware, gambling, hate speech strictly filtered out!)
- Automatic `ads.txt` + `<meta name="google-adsense-account">` + responsive `<ins class="adsbygoogle">` injection

## Step-by-Step Activation

### 1. Apply ONLY when ready (Best approval odds!)
- Make sure the new build is live on `https://aipromptbook.store` for **1–2 weeks**
- Make sure Google Search Console shows **50+ indexed pages**
- Get a trickle of real organic/social visitors (Reddit/Quora/GitHub)

### 2. Submit in Google AdSense
1. Go to https://www.google.com/adsense/start/
2. Add site: `https://aipromptbook.store`
3. Copy your Publisher ID (looks like `ca-pub-1234567890123456`)

### 3. Plug it into `site.config.json` (1 line!)
```json
"monetization": {
  "adsensePublisherId": "ca-pub-1234567890123456",
  "adsenseSlots": {
    "inFeed": "",
    "articleTop": "",
    "articleBottom": ""
  }
}
```
Push to GitHub (`main`). Netlify automatically rebuilds:
- Every HTML page with the official AdSense `<script>` & `<meta>` tag
- `/ads.txt` with `google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0`

### 4. After Approval: Add Display Ad Units
Create 3 responsive **Display ad units** inside AdSense dashboard (`inFeed`, `articleTop`, `articleBottom`), paste their numeric slot IDs into `site.config.json`, push to `main` — clean, non-intrusive ads go live automatically!

### 5. Pro Tip for Higher Revenue Later
Once you hit 10k–50k monthly sessions, also consider **relevant AI tool affiliates**, **sponsor banners**, or upgrading from AdSense to **Mediavine Journey / Ezoic / Raptive** for 3–5× higher RPM!
