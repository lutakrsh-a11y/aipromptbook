# DEPLOYMENT GUIDE — AI Prompt Book 2.0 (`aipromptbook.store`)

## Zero-Credit Auto-Deploy Pipeline (Already Live!)
```
Push to main (GitHub)
   └── GitHub Actions (FREE on public repo)
         ├── node build.js
         ├── node scripts/verify.js
         ├── node scripts/test-2.0.js
         └── Publishes ./dist → `deploy` branch (force_orphan)
                └── Netlify (`heroic-druid-14f1ee`)
                      ├── Branch: `deploy`
                      ├── Build command: EMPTY (0 build minutes!)
                      ├── Publish directory: root (`.`)
                      └── Live at https://aipromptbook.store/
```

## Rollback Procedure
- In Netlify → **Deploys** → pick any previous Published deploy → click **Publish deploy** (instant zero-credit rollback).
- Or revert commit on `main` (`git revert <sha> && git push`) → GitHub Actions rebuilds `deploy` automatically.

## Enabling AdSense / Analytics / Verification Tokens
Edit **`site.config.json`** and push to `main`:
- `monetization.adsensePublisherId`: `"ca-pub-YOUR_ID"` (auto-updates `<head>` + `ads.txt`!)
- `monetization.adsenseSlots`: fill `"inFeed"`, `"articleTop"`, `"articleBottom"` after AdSense approval
- `analytics.gaMeasurementId`: `"G-XXXXXXXXXX"` (optional)
- `analytics.gscVerification`: already configured (`ofJ6efc2Fbv_iydIsyaaPl7YXxArtbyFIy3OK352jIc`)

## Local Development
```bash
node build.js          # Build ./dist
node scripts/verify.js # SEO, H1, JSON-LD & 81k+ internal links audit
node scripts/test-2.0.js
npx --yes serve dist -l 4173
```
