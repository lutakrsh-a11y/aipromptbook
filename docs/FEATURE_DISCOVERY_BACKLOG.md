# FEATURE DISCOVERY BACKLOG (65 Evaluated Opportunities)

Legend: **[SHIPPED]** implemented & verified | **[PLANNED]** future phase | **[AUTH-DEP]** requires future login/backend.

## A. Prompt Creation & Optimization
1. **[SHIPPED]** AI Prompt Builder (`/builder/`) with model-native templates & shareable `#p=...` links
2. **[SHIPPED]** Prompt Quality Grader (`0–100` score, 8 rules, tier badge) (`/grader/`)
3. **[SHIPPED]** Prompt Formatter & Cleaner (`Claude XML`, `Markdown`, `JSON`, `Midjourney`) (`/tools/formatter/`)
4. **[SHIPPED]** Prompt A vs B Side-by-Side Comparator (`/tools/compare/`)
5. **[SHIPPED]** Token & API Cost Estimator (2026 rates + Batch 50% + filler trimmer) (`/tools/token-estimator/`)
6. **[SHIPPED]** Interactive Pre-Flight Checklist Generator (`/tools/checklist/`)
7. **[SHIPPED]** Live `[Placeholder]` Variable Replacer on all 1,233 prompt pages
8. **[PLANNED]** Prompt-to-Workflow Multi-Step Chain Builder
9. **[PLANNED]** Negative-Prompt Auto-Suggester for Image/Video
10. **[PLANNED]** JSON Schema Strict-Output Validator tool
11. **[PLANNED]** Prompt Compression / Token-Budget Optimizer (client-side rule engine)
12. **[AUTH-DEP]** Live LLM Playground (requires paid API proxy + rate limiting)

## B. Discovery & Navigation
13. **[SHIPPED]** Instant `⌘K` Command Palette (`prompts-index.json`, 428 KB)
14. **[SHIPPED]** Multi-facet Explore filtering (Category, AI Tool, Origin, Saved-only, Text search)
15. **[SHIPPED]** 12 Category hubs with `FAQPage` schema
16. **[SHIPPED]** 10 AI Tool landing pages (`/tool/*`)
17. **[SHIPPED]** 5 Audience Starter Packs (`/for/*`)
18. **[SHIPPED]** 3 Competitor Alternative pages (`/alternatives/*`)
19. **[SHIPPED]** Open-Source 2,776+ Searchable Prompt Vault (`/vault/`)
20. **[PLANNED]** Client-side Fuzzy Search (Fuse.js-like typo tolerance)
21. **[PLANNED]** Industry-specific prompt hubs (Healthcare edu, Real Estate, Ecommerce, Law edu)
22. **[PLANNED]** Client-side Embedding Semantic Search (Transformers.js optional lazy bundle)
23. **[PLANNED]** "Prompt of the Day" deterministic daily rotation widget

## C. Personal Productivity (100% Login-Free)
24. **[SHIPPED]** Favorites / Bookmarks (`localStorage`)
25. **[SHIPPED]** Custom Folders / Collections (`/library/` + prompt-page picker)
26. **[SHIPPED]** Recently Viewed History (auto-tracked, capped at 24)
27. **[SHIPPED]** Daily Streak & XP Gamification (Explorer → Master Prompter)
28. **[SHIPPED]** Local Usage Insights (Copies, Tool Runs, Top Category)
29. **[SHIPPED]** Full JSON Library Export & Import backup
30. **[SHIPPED]** 1-click Clear All Local Data privacy control
31. **[PLANNED]** Personal Custom Prompt Notes / Edits stored in IndexedDB
32. **[PLANNED]** Side-by-side Saved Prompt Pinning tray
33. **[AUTH-DEP]** Cross-device Cloud Sync (future optional phase)

## D. Export, Share & Portability
34. **[SHIPPED]** 1-click Copy Plain Text + Copy as Markdown
35. **[SHIPPED]** 1-click Download `.txt` on every prompt page
36. **[SHIPPED]** Direct deep-links: Open in ChatGPT, Claude, Perplexity, Gemini
37. **[SHIPPED]** Shareable Prompt Builder links (`#p=...`)
38. **[SHIPPED]** Shareable Grader Score copy + X intent share
39. **[SHIPPED]** Free Top 50 Offline Markdown Cheat Sheet (`/free-pack/`)
40. **[PLANNED]** Export entire Custom Folder as single `.md` / `.zip` / Anki CSV
41. **[PLANNED]** Embeddable SVG Prompt Quality Badge for GitHub READMEs

## E. SEO, GEO/AEO & Distribution
42. **[SHIPPED]** 1,295-URL `sitemap.xml` + `robots.txt` allowing AI search crawlers
43. **[SHIPPED]** `llms.txt` + `llms-full.txt` + `rss.xml` + IndexNow (`HTTP 200`)
44. **[SHIPPED]** Free `llms.txt` Generator tool (`/tools/llms-txt/`)
45. **[SHIPPED]** 12 original long-tail SEO guides (`/guides/*`)
46. **[SHIPPED]** JSON-LD (`WebSite`, `Organization`, `CreativeWork`, `Article`, `FAQPage`, `BreadcrumbList`, `SoftwareApplication`)
47. **[SHIPPED]** Public GitHub Gist backlink (`gist.github.com`)
48. **[PLANNED]** Multilingual UI/localized hubs (Hindi/Hinglish, Spanish, French) with `hreflang`
49. **[PLANNED]** Curated "Best Prompts for X" seasonal landing pages
50. **[PLANNED]** OpenGraph dynamic per-category share cards

## F. Community, Trust & Safety
51. **[SHIPPED]** Community prompt submission via pre-filled GitHub Issues (`/submit/`)
52. **[SHIPPED]** Strict NSFW / jailbreak / malware / hidden-CoT curation filter
53. **[SHIPPED]** Trust suite: `/about/`, `/contact/` (Netlify Forms), `/privacy-policy/`, `/terms/`, `/editorial-policy/`, `/sources/`
54. **[PLANNED]** Public Creator Showcase pages (static YAML/JSON curated)
55. **[AUTH-DEP]** Live User Upvotes, Comments, Star Ratings & Abuse Moderation Backend

## G. Platform, PWA & Monetization
56. **[SHIPPED]** PWA Service Worker (`sw.js`) + `site.webmanifest`
57. **[SHIPPED]** Light & Dark Editorial Theme (persisted locally)
58. **[SHIPPED]** AdSense-ready single-file config (`site.config.json`) + dynamic `ads.txt`
59. **[SHIPPED]** Opt-in Newsletter Form (`/free-pack/`, Netlify Forms)
60. **[SHIPPED]** AI Tool Finder Quiz (`/tools/ai-finder/`)
61. **[PLANNED]** Curated Sponsor Banner Slot (direct sponsors once traffic > 10k/mo)
62. **[PLANNED]** Clearly disclosed AI Tool Affiliate cards (only after joining real programs)
63. **[PLANNED]** Mediavine Journey / Ezoic migration path (at 10k–50k sessions/mo)
64. **[AUTH-DEP]** Creator Marketplace / Paid Digital Bundles (requires Stripe/Razorpay + authorization)
65. **[AUTH-DEP]** Public REST / MCP API access with API keys & rate limiting
