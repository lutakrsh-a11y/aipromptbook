# SEO & Google Ranking Launch Checklist — aipromptbook.store

Your site now has **1,358 clean, crawlable static URLs** (`1,362` total HTML pages), unique `<title>` + `<meta name="description">`, canonical URLs, `hreflang` (`en`, `en-US`, `en-GB`, `en-CA`, `en-AU`, `x-default`), JSON-LD schema (`WebSite`, `CreativeWork`, `FAQPage`, `Article`, `BreadcrumbList`), `robots.txt`, `sitemap.xml`, `llms.txt`, and `ads.txt`.

Follow these steps in order right after Netlify deploys the new build:

---

## Step 1: Connect GitHub → Netlify (5 mins)
1. Go to https://app.netlify.com → find your `aipromptbook.store` site (or **Add new site → Import from Git**).
2. Connect GitHub repository: `lutakrsh-a11y/aipromptbook` (branch: `main`).
3. Verify build settings (auto-read from `netlify.toml`):
   - **Build command:** `node build.js`
   - **Publish directory:** `dist`
4. Trigger deploy and confirm:
   - `https://aipromptbook.store/robots.txt` returns 200 OK
   - `https://aipromptbook.store/sitemap.xml` returns 200 OK (1,358 canonical URLs)
   - `https://aipromptbook.store/prompt/the-clear-thinking-coach/` loads instantly

## Step 2: Google Search Console (MOST IMPORTANT for ranking!)
1. Open https://search.google.com/search-console
2. Add property: **URL prefix** `https://aipromptbook.store` (or **Domain** `aipromptbook.store` via DNS TXT record).
3. Copy the HTML verification token → paste it into `site.config.json` → `analytics.gscVerification` → push to `main` (or verify via DNS!).
4. Click **Sitemaps** → submit: `sitemap.xml`.
5. Use **URL Inspection** → Request indexing for your top 8 pages immediately:
   - `/`
   - `/explore/`
   - `/guides/`
   - `/category/coding-development/`
   - `/category/education-study/`
   - `/category/image-generation/`
   - `/category/marketing/`
   - `/category/writing-content/`

## Step 3: Bing Webmaster Tools + IndexNow (Free bonus traffic + DuckDuckGo + ChatGPT Search!)
1. Open https://www.bing.com/webmasters
2. Import straight from Google Search Console (takes 1 click!).
3. Bing automatically submits to DuckDuckGo, Yahoo, and powers ChatGPT web search.
4. Your IndexNow key file is already live at `https://aipromptbook.store/apb2026promptsbookindexnow.txt`.

## Step 4: Fast Free Backlinks (Domain Authority Boost)
Submit your site naturally (zero spammy paid link farms!):
- **GitHub README** (already links to `aipromptbook.store`!) — add GitHub topics: `ai-prompts`, `chatgpt-prompts`, `claude`, `midjourney`, `prompt-engineering`, `prompt-library`
- **Product Hunt** (launch on a Tuesday–Thursday 12:01 AM PT)
- **Hacker News** — *Show HN: Promptsbook – Fast static library of 4,040+ AI prompts & 20 free tools with live variable filler*
- **Indie Hackers** product page
- **AlternativeTo.net** (list as free alternative to PromptBase / FlowGPT)
- **Toolify.ai / Futurepedia / There's An AI For That** (free AI directory listings)

## Step 5: Weekly Content Habit (Compounding Google Traffic)
- Add **5–10 original prompts per week** (using UK Prompt Master v1.8.2 rules!) targeting real Google long-tail queries (check GSC → Queries showing impressions at position 8–20).
- Publish **1 new deep Guide per month** in `data/guides.json`.
- Share 1 genuinely helpful Reddit comment + 1 Quora answer daily (from `growth/reddit-posts.md` & `growth/quora-answers.md`).
