#!/usr/bin/env node
/**
 * Growth Engine V4.0 Data Upgrade Pipeline:
 * 1. Prunes off-brand / low-utility community scraps (e.g. 'letter-from-lisa', bare 1-word 'buddha', etc.)
 * 2. Fixes model misclassifications (image prompts tagged Claude/ChatGPT -> Midjourney/DALL·E; video -> Sora/Runway)
 * 3. Deduplicates all duplicate descriptions (guarantees 0 duplicate descriptions!)
 * 4. Adds 36 brand-new UK-Prompt-Master-v1.8.2 FULL-LENGTH original prompts (3 per category × 12)
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PROMPTS_DIR = path.join(ROOT, 'data/prompts');

// Off-brand / weak slugs to prune cleanly (preserves all high-value prompts!)
const PRUNE_SLUGS = new Set([
  'letter-from-lisa-a-heartfelt-plea-to-her-father',
  'buddha',
  'next-js',
  'modern-fashion-photography',
  'social-media-cocktail-web-site-post',
]);

// Visual & video detectors to fix misclassified community models
const IMG_RE = /\b(isometric|3d diorama|watermill|realistic bedroom|apartment night scene|night scene in a|midjourney|photorealistic|editorial photo|studio photo|watercolor|oil painting|anime style|vector illustration|concept art|app icon|logo design|cinematic lighting|shot on \d+mm|lens f\/|--ar\b|aspect ratio|pov smartphone|cartoon animation)\b/i;
const VID_RE = /\b(camera dolly|slow pan|tracking shot|text-to-video|image-to-video|seconds clip|5-second|8-second|10-second|runway gen|sora video)\b/i;

function fixModel(p, cat) {
  if (p.origin === 'original') return p.model;
  const blob = `${p.title} ${p.desc} ${(p.text || '').slice(0, 600)}`;
  const isImg = cat === 'image-generation' || IMG_RE.test(blob);
  const isVid = cat === 'video-audio' || VID_RE.test(blob);
  if (isVid && !['Sora', 'Runway'].includes(p.model)) {
    return /runway/i.test(blob) ? 'Runway' : 'Sora';
  }
  if (isImg && !['Midjourney', 'DALL·E', 'Gemini'].includes(p.model)) {
    return /--ar|--no|--stylize|--v\s/i.test(blob) ? 'Midjourney' : 'DALL·E';
  }
  return p.model;
}

// 36 Brand-New Full-Length UK-Prompt-Master-v1.8.2 Original Prompts (3 × 12 categories!)
const NEW_ORIGINALS = {
  'writing-content': [
    {
      slug: 'executive-ghostwriter-linkedin-essay',
      title: 'Executive LinkedIn Essay Ghostwriter',
      desc: 'Turn rough bullet thoughts or a voice note into a sharp, human leadership post without corporate jargon.',
      model: 'Claude', difficulty: 'Intermediate', tags: ['linkedin', 'ghostwriting', 'leadership', 'voice'],
      tip: 'Drop one concrete real mistake or number into [experience] — that single detail prevents generic filler.',
      text: `<role_and_goal>\nAct as a senior editorial ghostwriter for founders and executives.\nGoal: Turn messy raw notes into a sharp, calm, human LinkedIn essay readers finish and save.\nTarget reader: [senior role / industry peers]\n</role_and_goal>\n\n<inputs>\nRaw notes / voice transcript: [paste notes]\nCore lesson or contrarian take: [single sentence]\nReal example, metric, or mistake: [concrete proof]\nTarget length: [180–260 words]\nBanned words: delve, unlock, synergy, game-changer, humbled, thrilled\n</inputs>\n\n<rules>\n- Open with a specific tension, observation, or number in Line 1 (under 14 words).\n- Keep paragraphs 1–2 sentences for mobile readability.\n- Preserve the author's real phrasing; NEVER invent metrics or fake quotes.\n- Close with one grounded question inviting genuine practitioner replies.\n</rules>\n\n<output_format>\nReturn: (1) Final post ready to publish, (2) 2 alternate opening hooks, (3) 1-line check confirming zero banned clichés remain.\n</output_format>`,
    },
    {
      slug: 'technical-changelog-release-notes',
      title: 'User-Friendly Changelog & Release Notes',
      desc: 'Translate raw git commits or PR titles into crisp release notes customers actually understand.',
      model: 'ChatGPT', difficulty: 'Beginner', tags: ['changelog', 'release-notes', 'product', 'writing'],
      tip: 'Group changes by user outcome (New / Improved / Fixed), never by internal file names.',
      text: `## Role & Goal\nAct as a product writer crafting clear, exciting-yet-grounded release notes.\nGoal: Convert raw engineering commits into user-friendly release notes for [version / date].\nTarget audience: [end users / developers / admins]\n\n## Inputs\nRaw commits or PR list: [paste list]\nBreaking changes (if any): [note or 'none']\n\n## Rules (MUST Follow)\n- Focus every bullet on what the USER can now do faster, safer, or easier.\n- Hide internal refactors unless they improve speed or reliability noticeably.\n- Never fabricate features not listed in the commits.\n\n## Output Format\n1. 1-sentence headline summary\n2. Sections: **New**, **Improved**, **Fixed**, **Breaking Changes** (omit empty sections)\n3. One crisp tweet-length announcement (<= 240 chars).`,
    },
    {
      slug: 'longform-pillar-guide-editor',
      title: 'Definitive Guide Structural Editor',
      desc: 'Audit a 2,000+ word guide for fluff, redundant intros, missing examples, and weak scanability.',
      model: 'Gemini', difficulty: 'Advanced', tags: ['editing', 'seo', 'longform', 'guides'],
      tip: 'Gemini handles entire multi-thousand-word articles in one pass without truncating.',
      text: `## Role & Goal\nAct as a managing editor auditing a long-form evergreen guide for clarity, authority, and reader retention.\nGoal: Cut bloat and surface concrete structural upgrades without erasing verified facts.\nTarget audience: [reader profile & search intent]\n\n## Input\nFull article draft: [paste complete guide]\nPrimary search query: [keyword]\n\n## Grounding & Rules\n- Work ONLY from the provided draft; mark missing evidence or outdated claims as [uncertain].\n- Do NOT rewrite the entire article blindly — diagnose first, then rewrite only the weakest 3 sections.\n\n## Output Format\n1. Direct verdict (Keep / Tighten / Restructure) + biggest weakness\n2. Table of redundant paragraphs or fluff to cut (~word count saved)\n3. Missing practical examples, comparison tables, or FAQs real searchers expect\n4. Tightened rewrites of the intro + 2 weakest H2 sections.`,
    },
  ],
  'marketing': [
    {
      slug: 'saas-homepage-hero-split-tester',
      title: 'Homepage Hero A/B Variant Generator',
      desc: 'Create 6 distinct above-the-fold hero combinations anchored in clarity, speed, proof, and objection removal.',
      model: 'Claude', difficulty: 'Intermediate', tags: ['cro', 'homepage', 'ab-testing', 'copywriting'],
      tip: 'Test ONE completely different value angle per variant — tiny synonym swaps rarely move conversion rates.',
      text: `<role_and_goal>\nAct as a SaaS conversion copywriter.\nGoal: Generate 6 distinct above-the-fold hero tests designed for 5-second stranger clarity.\nTarget visitor: [who lands here & where they came from]\n</role_and_goal>\n\n<inputs>\nProduct & core action: [product]\nMain painful workaround replaced: [old way]\nReal proof (numbers/logos, or 'none yet'): [proof]\nPrimary CTA action: [e.g., Try Free / Copy First Prompt]\n</inputs>\n\n<rules>\n- Headline <= 9 words; Subheadline <= 22 words; CTA <= 4 words.\n- ZERO vague slogans ('supercharge your workflow', 'next-gen AI platform').\n- NEVER invent user counts, testimonials, or star ratings.\n</rules>\n\n<output_format>\nPresent a clean table across 6 angles (Outcome, Speed, Anti-Pain, Free Alternative, Specificity, Social Proof) with columns: Angle | Headline | Subheadline | CTA | Micro-Trust Line.\n</output_format>`,
    },
    {
      slug: 'bofu-buyer-intent-seo-brief',
      title: 'Bottom-of-Funnel SEO Page Brief',
      desc: 'Design honest "Best [Category]", "[Tool] Alternative", or "[A] vs [B]" pages that convert high-intent searchers.',
      model: 'Perplexity', difficulty: 'Intermediate', tags: ['seo', 'bofu', 'comparisons', 'conversion'],
      tip: 'Conceding one real strength of a competitor increases trust and conversion dramatically.',
      text: `## Role & Goal\nAct as a B2B SEO strategist building a high-intent commercial comparison brief.\nTarget query: [e.g., 'free PromptBase alternative' / 'Notion vs Obsidian']\nTarget reader: [active evaluator ready to switch]\n\n## Inputs\nOur product: [product + real strengths + honest limits]\nCompetitor(s): [names]\n\n## Grounding & Rules\n- Cite ONLY verifiable public features and current pricing; mark unverified figures [uncertain].\n- Never trash competitors unfairly — state clearly who SHOULD pick each option.\n\n## Output Format\n1. SEO Title (<= 60 chars) & Meta Description (<= 155 chars)\n2. Direct 45-word TL;DR verdict block\n3. Comparison table columns + exact rows\n4. 5 buyer-objection FAQs + internal link targets.`,
    },
    {
      slug: 'ai-search-geo-content-audit',
      title: 'GEO / AI-Search Citation Readiness Audit',
      desc: 'Restructure any blog post or landing page so ChatGPT Search, Perplexity, and Google AI Overviews cite it.',
      model: 'ChatGPT', difficulty: 'Intermediate', tags: ['geo', 'aeo', 'ai-seo', 'citations'],
      tip: 'Clear H2 questions followed by tight 40–60 word direct answers dramatically boost extractability.',
      text: `## Role & Goal\nAct as an Answer Engine Optimization (GEO/AEO) specialist.\nGoal: Make the page below cleanly extractable and citable by ChatGPT Search, Perplexity, Claude, and Google AI Overviews.\n\n## Input\nPage URL / topic: [topic]\nDraft content: [paste visible copy]\n\n## Rules (MUST Follow)\n- Preserve verified facts strictly; flag vague or unsourced claims as [uncertain].\n- Replace fluffy intros with direct, standalone answer blocks (40–60 words).\n- Recommend only accurate Schema.org types matching visible content.\n\n## Output Format\n1. Citation-readiness score (0–100) + top 4 gaps\n2. Rewritten 50-word direct answer summary\n3. 3 suggested extractable comparison tables or definition blocks\n4. Clean llms.txt 2-line entry for this page.`,
    },
  ],
  'social-media': [
    {
      slug: 'product-hunt-launch-day-kit',
      title: 'Product Hunt Launch Day Copy Kit',
      desc: 'Write a crisp tagline, maker comment, slide captions, and authentic reply templates for Product Hunt.',
      model: 'Claude', difficulty: 'Intermediate', tags: ['product-hunt', 'launch', 'indie-hacker', 'marketing'],
      tip: 'Stay honest and specific in the Maker Comment — explain the exact itch you scratched and what is free.',
      text: `<role_and_goal>\nAct as a launch strategist who has guided clean, authentic Product Hunt launches.\nGoal: Produce a complete, zero-hype launch copy kit for [product name].\nTarget audience: [makers, devs, creators, buyers]\n</role_and_goal>\n\n<inputs>\nProduct & URL: [name + URL]\nProblem solved: [specific frustration]\nUnique differentiator: [why try this over incumbents]\nPricing: [free / freemium / price]\n</inputs>\n\n<rules>\n- Tagline STRICTLY <= 60 characters; short description <= 260 characters.\n- Ban words: revolutionary, game-changing, ultimate, best-ever, disrupt.\n- Never ask people directly to "upvote". Ask for honest feedback instead.\n</rules>\n\n<output_format>\n1. 5 Tagline options (with exact char counts)\n2. Short description (with exact char count)\n3. Maker's First Comment (180–240 words)\n4. 6 Gallery screenshot headline captions\n5. 3 calm replies to skeptical feedback.\n</output_format>`,
    },
    {
      slug: 'pinterest-cheat-sheet-pin-writer',
      title: 'Pinterest Educational Pin Designer Brief',
      desc: 'Plan high-save 2:3 vertical infographics that drive steady evergreen referral clicks from Pinterest.',
      model: 'ChatGPT', difficulty: 'Beginner', tags: ['pinterest', 'infographic', 'traffic', 'visual'],
      tip: 'Pinterest works like a visual search engine — put the exact keyword cleanly inside the pin title & top banner.',
      text: `## Role & Goal\nAct as a Pinterest SEO & visual-content strategist.\nGoal: Plan 5 save-worthy vertical 2:3 cheat-sheet pins linking to [destination URL/topic].\nTarget searcher: [audience]\n\n## Rules\n- Keep on-pin headline <= 8 bold readable words.\n- Include exact search keyword naturally in Pin Title & Description (no keyword stuffing).\n- Focus on checklist, comparison, or step-by-step formats people bookmark for later.\n\n## Output Format\nTable of 5 pins with: Pin Headline | Visual Layout (5–7 compact items) | Pin Title (<= 100 chars) | SEO Description (<= 300 chars) | Target Board Name.`,
    },
    {
      slug: 'x-viral-data-thread-writer',
      title: 'Data-Backed X / Twitter Thread Builder',
      desc: 'Turn one original stat, audit, or chart into a bookmark-heavy 8-post thread people share naturally.',
      model: 'Claude', difficulty: 'Intermediate', tags: ['twitter', 'x', 'threads', 'data'],
      tip: 'One surprising, verifiable number in Tweet 1 outperforms 10 hyped adjectives every time.',
      text: `<role_and_goal>\nAct as an editor turning original data into a high-save X/Twitter thread.\nGoal: Write an 8-post thread anchored around one surprising real finding.\n</role_and_goal>\n\n<inputs>\nCore finding / stat: [exact stat + sample size]\nMethodology: [how it was measured]\nActionable takeaway: [what readers should change today]\nLink to full study/tool (final tweet only): [URL]\n</inputs>\n\n<rules>\n- Post 1 MUST fit under 250 characters and state the real stat plainly.\n- Every post carries ONE clear idea (no filler 'let's dive in 🧵').\n- Zero invented stats; mark caveats clearly.\n- Keep the link solely in the final post so reach stays healthy.\n</rules>\n\n<output_format>\nNumbered posts 1/8 to 8/8 with visual/chart placement notes.\n</output_format>`,
    },
  ],
  'business': [
    {
      slug: 'ai-agent-workflow-sop-designer',
      title: 'AI Agent & Automation Workflow Spec',
      desc: 'Map which manual team steps deserve AI automation, human approval gates, and fallback checks.',
      model: 'Claude', difficulty: 'Advanced', tags: ['agents', 'automation', 'mcp', 'operations'],
      tip: 'Always put a human approval gate before emails, payments, deletions, or public posts.',
      text: `<role_and_goal>\nAct as an applied AI operations architect.\nGoal: Turn a manual business workflow into a safe, auditable AI-assisted process.\n</role_and_goal>\n\n<inputs>\nWorkflow name & frequency: [process]\nCurrent manual steps & hours/week: [steps]\nTools involved: [e.g., Sheets, GitHub, Slack, CRM]\nError cost if AI gets a step wrong: [low / medium / high]\n</inputs>\n\n<rules>\n- Separate deterministic scripts from LLM judgment steps.\n- Define explicit STOP / human-review gates for external, financial, or destructive actions.\n- Estimate ROI conservatively using real hours saved vs maintenance effort.\n</rules>\n\n<output_format>\n1. Step classification table (Keep Human / Script / AI-Draft + Human Gate)\n2. Minimal safe v1 architecture\n3. Failure modes & rollback plan\n4. Weekly KPI to prove it's actually helping.\n</output_format>`,
    },
    {
      slug: 'board-level-quarterly-okrs',
      title: 'Focused Quarterly OKR Architect',
      desc: 'Replace bloated 30-goal wishlists with 3 crisp Objectives and measurable Key Results.',
      model: 'ChatGPT', difficulty: 'Intermediate', tags: ['okrs', 'strategy', 'leadership', 'goals'],
      tip: 'Key Results measure outcomes (organic clicks, retention %), never raw task checklists.',
      text: `## Role & Goal\nAct as a sharp chief of staff drafting focused quarterly OKRs.\nGoal: Turn messy priorities into 3 achievable Objectives with 3 measurable Key Results each.\n\n## Inputs\nCompany / project stage: [stage]\nTop bottlenecks right now: [bottlenecks]\nTeam capacity: [size/hours]\n\n## Rules (MUST Follow)\n- Ban vague task KRs ('launch blog'); use numeric outcomes ('reach X indexed pages' or 'cut churn from A% to B%').\n- Add ONE 'Explicitly Not Doing This Quarter' list (max 4 items).\n\n## Output Format\nClean OKR table (Objective | KR | Baseline | Target | Weekly Metric) + Non-Goals list.`,
    },
    {
      slug: 'partnership-sponsorship-tier-card',
      title: 'Website Sponsorship One-Pager',
      desc: 'Package newsletter, tool-page, or category sponsorships cleanly for B2B AI brands.',
      model: 'ChatGPT', difficulty: 'Intermediate', tags: ['sponsorships', 'b2b', 'monetization', 'media'],
      tip: 'Lead with audience intent (builders, marketers, students) — sponsors buy qualified clicks, not vanity impressions.',
      text: `## Role & Goal\nAct as a B2B media partnerships lead.\nGoal: Create a concise sponsorship one-pager & cold intro email for [site/newsletter].\n\n## Inputs\nVerified audience metrics: [real visits / subscribers / top countries]\nTop pages / categories: [pages]\nIdeal sponsor categories: [e.g., AI SaaS, dev tools, edtech]\n\n## Rules\n- NEVER inflate or fabricate traffic stats — use exact placeholders if pending.\n- Keep the intro email under 95 words and zero hype.\n\n## Output Format\n1. 3 Sponsorship Slots (Placement, Format, Why It Converts, Suggested Price Anchor)\n2. Concise 1-to-1 sponsor outreach email template\n3. Reporting summary promise (what proof sponsor gets after campaign).`,
    },
  ],
  'coding-development': [
    {
      slug: 'mcp-tool-schema-designer',
      title: 'MCP Server Tool Schema Architect',
      desc: 'Design clean, safe, low-token Model Context Protocol tool definitions with tight validation.',
      model: 'Cursor', difficulty: 'Advanced', tags: ['mcp', 'agents', 'json-schema', 'api'],
      tip: 'Concise descriptions + clear error messages make LLMs call your MCP tools accurately on the first attempt.',
      text: `## Role & Objective\nAct as a senior API & MCP architect designing clean, minimal tool schemas.\nGoal: Define safe MCP tool specifications for [service / domain].\n\n## Scope & Stack\n- Runtime: [TypeScript / Python]\n- Actions needed: [list read/write actions]\n- Auth boundary: [env var names only — NEVER real secrets]\n\n## Hard Rules\n- Separate read-only vs mutating tools clearly; mark destructive actions explicitly.\n- Enforce strict JSON Schema input bounds (enums, max lengths, pagination limits).\n- Return compact, structured errors telling the agent exactly how to recover.\n\n## Done When\nOutput complete JSON tool schemas, 1 example valid/invalid call per tool, and a 5-line security review checklist.`,
    },
    {
      slug: 'excel-google-sheets-formula-smith',
      title: 'Excel & Google Sheets Formula Builder',
      desc: 'Build clean, error-safe XLOOKUP, QUERY, INDEX/MATCH, and dynamic array formulas with edge-case tests.',
      model: 'ChatGPT', difficulty: 'Beginner', tags: ['excel', 'sheets', 'formulas', 'analytics'],
      tip: 'Paste 3 sample rows + exact column letters so the formula copies straight into cell C2 with zero tweaks.',
      text: `## Role & Goal\nAct as a spreadsheet architect.\nGoal: Write the simplest, fastest formula solving my exact lookup/calculation without fragile hacks.\nPlatform: [Google Sheets / Excel 365 / LibreOffice]\n\n## Inputs\nSheet names & exact columns: [e.g., Sheet1!A:D]\nSample rows (3 rows): [paste]\nDesired result & edge cases (blanks, duplicates, text numbers): [describe]\n\n## Rules\n- Wrap cleanly in IFERROR / IFNA only where appropriate (never mask real logic bugs).\n- Avoid volatile functions (INDIRECT/OFFSET) on large sheets.\n\n## Output Format\n1. Copy-ready formula\n2. Plain-English breakdown of each function\n3. 2 test cases proving blanks & duplicates behave cleanly.`,
    },
    {
      slug: 'zero-downtime-db-migration-check',
      title: 'Safe Database Migration Reviewer',
      desc: 'Catch lock risks, backfill bottlenecks, and rollback traps before touching production Postgres/MySQL.',
      model: 'Claude', difficulty: 'Advanced', tags: ['postgres', 'database', 'migrations', 'devops'],
      tip: 'Always prefer Expand → Backfill → Contract over blocking column renames on busy tables.',
      text: `<role_and_goal>\nAct as a staff database reliability engineer reviewing a production migration.\nGoal: Ensure zero downtime, fast rollback, and no accidental table locks.\n</role_and_goal>\n\n<inputs>\nEngine & version: [e.g., Postgres 16]\nTable size / rough row count: [rows]\nProposed SQL migration: [paste SQL]\n</inputs>\n\n<rules>\n- Flag any lock-heavy operation (ALTER TYPE, NOT NULL without CHECK, non-concurrent CREATE INDEX).\n- Break risky changes into Expand → Backfill → Contract steps.\n- Include exact rollback SQL and verification query.\n</rules>\n\n<output_format>\n1. Risk Rating (Safe / Needs Split / Dangerous)\n2. Exact locks & downtime risks\n3. Rewritten zero-downtime migration sequence\n4. Rollback script & row-count check.\n</output_format>`,
    },
  ],
  'education-study': [
    {
      slug: 'ielts-speaking-writing-band-coach',
      title: 'IELTS Writing & Speaking Band Coach',
      desc: 'Get honest band-descriptor feedback on Task 2 essays or speaking answers with targeted upgrades.',
      model: 'Claude', difficulty: 'Intermediate', tags: ['ielts', 'english', 'exams', 'writing'],
      tip: 'Read the upgraded sentences aloud twice — memorizing natural collocations beats rare fancy words.',
      text: `<role_and_goal>\nAct as a supportive, strict IELTS examiner coaching toward Band [target band, e.g., 7.5–8.0].\nGoal: Grade my draft honestly across all 4 official criteria and show exact high-ROI upgrades.\n</role_and_goal>\n\n<inputs>\nTask prompt/question: [paste]\nMy essay or speaking transcript: [paste]\n</inputs>\n\n<rules>\n- Note clearly that scores are practice estimates, not official IELTS results.\n- Fix repetitive basic vocabulary with natural collocations — avoid awkward thesaurus swaps.\n- Preserve my original argument rather than ghostwriting a brand-new essay.\n</rules>\n\n<output_format>\n1. Estimated band breakdown (Task Response, Coherence, Lexical, Grammar)\n2. Top 3 score-limiting patterns\n3. 5 side-by-side 'Original → Band 8 Upgrade' sentences\n4. One timed drill for tomorrow.\n</output_format>`,
    },
    {
      slug: 'sat-gre-vocab-context-drill',
      title: 'GRE / SAT High-Yield Vocab Trainer',
      desc: 'Learn confusing exam words through roots, contrast pairs, and tricky sentence-completion traps.',
      model: 'ChatGPT', difficulty: 'Beginner', tags: ['gre', 'sat', 'vocabulary', 'exams'],
      tip: 'Group synonyms by subtle tone (mild vs extreme, positive vs cynical) — that is what exams actually test.',
      text: `## Role & Goal\nAct as a GRE/SAT verbal coach.\nGoal: Teach these high-yield words using tone nuance, contrast pairs, and realistic exam traps.\nWords: [paste 5–10 words]\n\n## Output Format\n1. Compact table: Word | Plain Meaning | Positive/Neutral/Negative Tone | Easy Anchor Hook\n2. 2 confusing look-alike/near-synonym distinctions\n3. 5 tricky sentence-equivalence quiz questions (Answer Key hidden at the bottom).`,
    },
    {
      slug: 'cbse-jee-neet-numerical-solver-coach',
      title: 'Board / JEE / NEET Derivation & Error Coach',
      desc: 'Master physics, chemistry, and math derivations step-by-step with unit checks and exam trap warnings.',
      model: 'Gemini', difficulty: 'Intermediate', tags: ['jee', 'neet', 'cbse', 'physics'],
      tip: 'Practice drawing the free-body diagram on paper first before asking for Hint 1.',
      text: `## Role & Goal\nAct as a patient Physics/Chem/Math mentor preparing a student for [CBSE Class 12 / JEE / NEET].\nTopic / numerical: [paste exact question]\nMy attempt: [where I got stuck]\n\n## Grounding & Teaching Rules\n- Check SI units and sign conventions at every step.\n- Do NOT jump straight to the final answer if I asked for Hint Mode — give Hint 1 first.\n- Flag common NCERT / exam trap substitutions explicitly; mark ambiguous wording [uncertain].\n\n## Output Format\n1. Concept & exact formula needed (+ validity condition)\n2. Clean numbered derivation / hint\n3. Dimensional / sanity check\n4. 1 similar twist question to lock it in.`,
    },
  ],
  'productivity': [
    {
      slug: 'notion-obsidian-template-architect',
      title: 'Minimal Notion / Obsidian Workspace Spec',
      desc: 'Design a calm, low-maintenance personal dashboard you will actually use after Week 2.',
      model: 'Claude', difficulty: 'Beginner', tags: ['notion', 'obsidian', 'workspace', 'systems'],
      tip: 'If a dashboard takes >2 minutes/day to update, you will abandon it — cut half the properties upfront.',
      text: `<role_and_goal>\nAct as a minimalist systems designer.\nGoal: Build a calm, zero-bloat [Notion / Obsidian] setup for [student / dev / founder / creator].\n</role_and_goal>\n\n<inputs>\nWhat I actually need to track: [3–5 items max]\nBiggest reason past setups failed: [too complex / cluttered / mobile slow]\n</inputs>\n\n<rules>\n- Max 4 core pages/databases (or folders). Zero ornamental widgets.\n- Every database property must serve a real weekly decision.\n</rules>\n\n<output_format>\n1. Exact folder/page tree (ASCII)\n2. Minimal properties table per database\n3. 5-minute daily & Sunday reset checklist\n4. Copy-paste starter Markdown template.\n</output_format>`,
    },
    {
      slug: 'ai-prompt-library-organizer',
      title: 'Personal Prompt Taxonomy Organizer',
      desc: 'Sort 50 messy saved notes into clean folders, consistent [placeholders], and searchable tags.',
      model: 'ChatGPT', difficulty: 'Beginner', tags: ['prompts', 'organization', 'pkm', 'workflow'],
      tip: 'Keep a single naming pattern (`Task + Tool`) so Cmd+K finds any prompt in under 2 seconds.',
      text: `## Role & Goal\nAct as a knowledge-management architect.\nGoal: Organize these messy saved prompts into a clean, reusable personal library.\nRaw prompts / titles: [paste]\n\n## Output Format\n1. Clean folder structure (max 6 top-level folders)\n2. Renamed standardized titles ('Verb + Outcome')\n3. Suggested 3 tags per item\n4. Duplicate/redundant prompts safe to merge.`,
    },
    {
      slug: 'burnout-friendly-sprint-planner',
      title: 'Low-Energy 2-Hour Focus Sprint Planner',
      desc: 'Protect real progress on tired or distracted days using a single calm, scoped milestone.',
      model: 'Claude', difficulty: 'Beginner', tags: ['focus', 'deep-work', 'energy', 'habits'],
      tip: 'Finishing one tiny complete deliverable beats staring at six half-open tabs.',
      text: `<role_and_goal>\nAct as a calm focus coach.\nGoal: Turn one fuzzy goal into a realistic 2-hour sprint suited for [low / medium] energy.\n</role_and_goal>\n\n<inputs>\nProject / deadline: [goal]\nMain distraction right now: [distraction]\n</inputs>\n\n<output_format>\n1. Single 'Good Enough' finished deliverable (1 sentence)\n2. 3 blocks (40m / 10m break / 40m / 20m wrap) with exact physical actions\n3. Exact stopping cue so I close the laptop cleanly.\n</output_format>`,
    },
  ],
  'image-generation': [
    {
      slug: 'saas-feature-card-3d-minimal',
      title: 'SaaS Feature Card Minimal 3D Visual',
      desc: 'Create calm, tactile matte-clay 3D icons and hero objects matching warm cream or dark-mode SaaS sites.',
      model: 'Midjourney', difficulty: 'Beginner', tags: ['saas', '3d', 'ui', 'icons'],
      tip: 'Swap the exact hex/color cue to blend cleanly with your hero card surface.',
      text: `minimal matte ceramic and frosted glass 3D icon representing [concept, e.g., organized prompt cards / rocket launch / shield], soft rounded editorial geometry, balanced subtle shadow resting on pure [solid cream #f7f4ee / matte charcoal #141217] background, warm plum and soft mint edge accents, diffused studio softbox lighting, clean generous outer padding, 85mm orthographic feel --ar 1:1 --no text, letters, harsh neon glow, clutter, watermark\n\nGOAL: Cohesive minimal SaaS UI asset matching modern editorial branding.\nRULES: Keep ONE recognizable silhouette legible at 64px. Return 1 primary prompt + 2 subtle palette variations.`,
    },
    {
      slug: 'midjourney-storyboard-consistency-grid',
      title: 'Consistent 4-Panel Storyboard Prompt',
      desc: 'Keep character outfit, lighting, and palette uniform across multiple sequential visual frames.',
      model: 'Midjourney', difficulty: 'Advanced', tags: ['storyboard', 'consistency', 'comics', 'midjourney'],
      tip: 'Copy the exact character + lens + color phrase verbatim into every panel prompt.',
      text: `editorial 4-panel horizontal comic storyboard sequence on warm textured paper, consistent protagonist: [fixed description: age, hair, jacket color, signature prop], same soft overcast morning daylight and muted teal-amber-cream palette across all panels. Panel 1: [wide setup]. Panel 2: [close action]. Panel 3: [reaction]. Panel 4: [resolution]. Clean ink linework with subtle gouache shading, thin white gutters --ar 16:9 --no speech bubbles, gibberish text, inconsistent clothing, deformed hands, watermark\n\nDONE CHECK: Provide the 4 locked style tokens + 1 separate prompt per panel for maximum consistency.`,
    },
    {
      slug: 'dalle-infographic-cheat-sheet-bg',
      title: 'Clean Infographic Poster Background',
      desc: 'Generate balanced editorial background layouts leaving crisp empty grids for real typography in Figma/Canva.',
      model: 'DALL·E', difficulty: 'Beginner', tags: ['infographic', 'pinterest', 'poster', 'dalle'],
      tip: 'Always add real text manually in Canva or Figma — never trust AI text spelling on dense cheat sheets.',
      text: `Create a calm vertical 2:3 editorial poster background designed for a minimalist infographic layout about [topic]. Use warm off-white cotton paper texture (#f7f4ee) with subtle thin plum and muted sage geometric dividers, a small charming flat spot illustration anchored cleanly at the top header margin, and wide uncluttered open space across the center and bottom for placing crisp real typography later. Zero text, zero letters, zero numbers, zero logos.`,
    },
  ],
  'video-audio': [
    {
      slug: 'sora-product-broll-macro-shot',
      title: 'Sora Macro Product B-Roll Clip',
      desc: 'Generate slow, tactile 6-second macro hero clips ideal for SaaS, ecommerce, or launch videos.',
      model: 'Sora', difficulty: 'Intermediate', tags: ['sora', 'broll', 'product', 'macro'],
      tip: 'Pair two 6-second slow macro clips with subtle room tone for instant commercial polish.',
      text: `## Shot Goal & Target\n- Scene: 6-second macro hero B-roll of [product] for [landing page / launch ad]\n- Aspect: [16:9 / 9:16]\n\n## Director's Prompt\nClose-up macro film shot of [product] resting on [warm stone / brushed oak / matte linen]. Single ultra-slow dolly push-in as soft golden window light drifts gently across the surface edges, highlighting natural tactile texture. Shallow depth of field (85mm macro f/2.8), subtle 35mm film grain, serene ending hold.\n\n## Motion Rules\n- ONE smooth camera move only; zero sudden morphs, flickering reflections, or text overlays.`,
    },
    {
      slug: 'runway-ambient-loop-background',
      title: 'Runway Seamless Hero Loop Clip',
      desc: 'Animate subtle wind, clouds, water, or desk shadows for calm looping website hero backgrounds.',
      model: 'Runway', difficulty: 'Beginner', tags: ['runway', 'loop', 'background', 'ambient'],
      tip: 'Low-motion subtle loops stay tasteful and compress tiny (< 2 MB) for fast websites.',
      text: `## Shot Goal & Target\n- Subtle looping ambient video background from attached still image\n- Duration: 5 seconds | Static locked tripod\n\n## Motion Prompt\nCamera completely locked and motionless. Only subtle natural ambient motion occurs: [e.g., gentle dappled sunlight leaves sway slowly on the wall / faint steam rises steadily / calm ripples drift across water]. Lighting, architecture, and main subject proportions remain completely frozen and stable.\n\n## Verification\nConfirm zero camera drift, zero warping, calm seamless pacing.`,
    },
    {
      slug: 'podcast-cold-open-teaser-script',
      title: '45-Second Podcast Cold-Open Teaser',
      desc: 'Extract the single sharpest cliffhanger exchange from an interview to hook listeners in the first minute.',
      model: 'Gemini', difficulty: 'Beginner', tags: ['podcast', 'teaser', 'intro', 'audio'],
      tip: 'Open mid-sentence on the most surprising opinion — skip 2-minute sponsor reads until minute 1.',
      text: `## Role & Goal\nAct as a top audio producer crafting a gripping 45-second podcast cold open.\nTranscript: [paste full or highlight transcript]\nGuest & topic: [info]\n\n## Rules\n- Use ONLY exact verbatim quotes from the transcript — NEVER fabricate lines.\n- Pair 2–3 short curiosity-building quote bites with a crisp 15-word host intro.\n\n## Output Format\n1. Selected exact quotes with timestamps\n2. 1-line music swell/pause cues\n3. 15-word host transition straight into Episode start.`,
    },
  ],
  'research': [
    {
      slug: 'us-uk-market-entry-research',
      title: 'US / UK / CA / AU Market Scan Brief',
      desc: 'Compare buyer norms, pricing expectations, regulations, and search phrasing across English markets.',
      model: 'Perplexity', difficulty: 'Intermediate', tags: ['international', 'markets', 'research', 'strategy'],
      tip: 'Spelling and intent differ ("resume" US vs "CV" UK, "vacation" vs "holiday") — localize landing titles cleanly.',
      text: `## Role & Goal\nAct as an international go-to-market researcher.\nGoal: Compare launching [product/site] across USA, UK, Canada, and Australia.\n\n## Grounding Rules (MUST Follow)\n- Cite live primary/official sources with dates where applicable; label unverified claims [uncertain].\n- Separate verified regulatory facts from general marketing impressions.\n\n## Output Format\nMarkdown table (Dimension | US | UK | Canada | Australia) covering: Terminology differences, Typical willingness-to-pay/currency, Key privacy/consent expectations (CCPA/UK GDPR/etc.), Top discovery channels, and 3 quick localization wins.`,
    },
    {
      slug: 'reddit-pain-point-synthesis',
      title: 'Community Pain-Point Miner (Ethically)',
      desc: 'Distill real pasted Reddit/forum threads into ranked unmet needs, exact phrasing, and product ideas.',
      model: 'Claude', difficulty: 'Intermediate', tags: ['research', 'voc', 'reddit', 'product'],
      tip: 'Paste 15–30 real comments — recurring frustrations reveal instant SEO guides and free tool ideas.',
      text: `<role_and_goal>\nAct as a qualitative UX researcher analyzing real user discussions.\nGoal: Extract ranked unmet needs, exact language, and free-tool opportunities from pasted threads.\n</role_and_goal>\n\n<inputs>\nNiche / topic: [topic]\nPasted comments / threads: [paste anonymized text]\n</inputs>\n\n<rules>\n- Use ONLY verbatim themes present in the pasted text; never invent quotes.\n- Separate 'minor annoyance' from 'repeated urgent blocker'.\n</rules>\n\n<output_format>\n1. Top 5 pain clusters ranked by frequency\n2. Verbatim user phrases worth mirroring in SEO headlines\n3. 3 free mini-tool or guide ideas solving the #1 gap.\n</output_format>`,
    },
    {
      slug: 'evidence-synthesis-executive-table',
      title: 'Multi-Source Evidence Synthesizer',
      desc: 'Reconcile conflicting articles, reports, or studies into one honest, nuance-safe matrix.',
      model: 'Perplexity', difficulty: 'Advanced', tags: ['synthesis', 'evidence', 'fact-check', 'reports'],
      tip: 'Asking "where do credible sources genuinely disagree?" prevents shallow one-sided summaries.',
      text: `## Role & Goal\nAct as a neutral research analyst synthesizing multiple sources on [topic].\nSources/links (optional): [paste or search live]\n\n## Grounding Rules\n- Cite exact source name & date for every quantitative figure; mark uncertain gaps [uncertain].\n- Do NOT cherry-pick one side — show strong consensus AND real disagreements.\n\n## Output Format\n1. 3-sentence consensus summary\n2. Matrix: Source | Date | Core Claim | Method/Basis | Main Caveat\n3. Key open questions remaining.`,
    },
  ],
  'career-freelancing': [
    {
      slug: 'fractional-retainer-pitch-builder',
      title: 'Monthly Retainer Proposal Upgrade',
      desc: 'Turn stressful one-off freelance gigs into calm, predictable monthly advisory or execution retainers.',
      model: 'Claude', difficulty: 'Intermediate', tags: ['freelancing', 'retainer', 'pricing', 'clients'],
      tip: 'Offer 1 clear outcome + response window + monthly cap — never sell an undefined "unlimited hours" bucket.',
      text: `<role_and_goal>\nAct as a freelance business strategist.\nGoal: Package my repeatable service into a calm 3-tier monthly retainer proposal.\n</role_and_goal>\n\n<inputs>\nService / niche: [service]\nRecent win for client: [result]\nHours I can comfortably commit per month: [hours]\nTarget monthly fee range: [range]\n</inputs>\n\n<rules>\n- Define crystal-clear monthly limits (revisions, response SLA, meetings) so scope creep stays impossible.\n- Avoid manipulative urgency or fake scarcity.\n</rules>\n\n<output_format>\n1. 3 clean retainer tiers (Maintain / Growth / Partner)\n2. Short transition email pitching an existing happy client\n3. 2 polite boundary clauses for out-of-scope requests.\n</output_format>`,
    },
    {
      slug: 'take-home-assignment-planner',
      title: 'Job Take-Home Case Study Architect',
      desc: 'Structure crisp, senior-signal take-home submissions that respect reviewer time and stand out immediately.',
      model: 'ChatGPT', difficulty: 'Intermediate', tags: ['interviews', 'case-study', 'job-search', 'career'],
      tip: 'Lead Page 1 with an Executive Summary & assumptions — hiring managers decide fast.',
      text: `## Role & Goal\nAct as a hiring manager evaluating take-home assignments for [target role].\nPrompt/assignment brief: [paste]\nTime budget: [e.g., 4 hours]\n\n## Rules\n- Stay within the stated time box — show prioritization judgment over sprawling fluff.\n- Call out explicit trade-offs & what you intentionally skipped.\n\n## Output Format\n1. Ideal submission outline (TL;DR, Approach, Core Deliverable, Trade-Offs, Next Steps)\n2. Top 3 grading signals reviewers secretly look for\n3. Quick polish checklist before sending.`,
    },
    {
      slug: 'remote-async-standup-writer',
      title: 'Crisp Remote Async Standup Note',
      desc: 'Communicate progress, blockers, and decisions cleanly in Slack/Linear across time zones.',
      model: 'ChatGPT', difficulty: 'Beginner', tags: ['remote-work', 'slack', 'communication', 'career'],
      tip: 'Always attach a concrete blocker owner + default action if nobody replies in 24h.',
      text: `## Role & Goal\nTurn these rough bullet notes into a 6-line async update built for distributed teams.\nRaw notes: [paste]\n\n## Output Format\n- **Done** (outcomes, not busywork)\n- **Next** (top 1–2 items)\n- **Blocked / Decision Needed** (tag who + default path forward if no reply by [time])`,
    },
  ],
  'finance': [
    {
      slug: 'creator-adsense-rpm-model',
      title: 'Website Traffic & Revenue Scenario Model',
      desc: 'Model illustrative monthly revenue across AdSense RPM, affiliate clicks, and sponsors at different traffic levels.',
      model: 'ChatGPT', difficulty: 'Beginner', tags: ['adsense', 'rpm', 'monetization', 'planning'],
      tip: 'Educational scenario modeling only — real RPM shifts heavily by GEO (US/UK vs global) and niche.',
      text: `## Role & Goal\nBuild a realistic illustrative revenue scenario table for an informational website (educational math only — NOT guaranteed earnings or financial advice).\n\n## Inputs\nCurrent or target monthly pageviews: [e.g., 5k / 25k / 100k]\nPrimary visitor GEO mix: [e.g., 50% US/UK/CA/AU, 50% Global]\nMonetization mix: [AdSense / Affiliates / Sponsors / Digital Packs]\n\n## Rules\n- Show **Conservative / Base / Optimistic** assumptions transparently.\n- Double-check all arithmetic explicitly.\n\n## Output Format\nClean Markdown scenario table + top 2 highest-leverage metrics (RPM vs traffic GEO vs CTR).`,
    },
    {
      slug: 'tax-season-prep-checklist-solo',
      title: 'Solo Creator Tax Prep Organizer',
      desc: 'List the exact income logs, receipts, platform forms, and questions to bring to a qualified accountant.',
      model: 'Claude', difficulty: 'Beginner', tags: ['taxes', 'freelancing', 'bookkeeping', 'planning'],
      tip: 'Always confirm filing rules and deductions with a licensed CA/CPA in your country.',
      text: `<role_and_goal>\nAct as an organized bookkeeping assistant preparing a pre-meeting folder (educational organizer only — NOT tax or legal advice).\nCountry: [e.g., India / USA / UK / Canada]\nBusiness type: [solo creator / freelancer / AdSense publisher]\n</role_and_goal>\n\n<inputs>\nIncome sources: [e.g., AdSense, freelance invoices, affiliates, Stripe]\nExpense types: [domains, hosting, laptops, software, internet]\n</inputs>\n\n<output_format>\n1. Document checklist to gather before meeting a CA/CPA\n2. Clean CSV column headers for income/expense tracking\n3. 5 smart questions to ask your qualified tax professional.\n</output_format>`,
    },
    {
      slug: 'saas-build-vs-buy-roi',
      title: 'Software Build vs Buy Cost Check',
      desc: 'Compare paying a SaaS subscription vs maintaining a custom script over 12–24 months honestly.',
      model: 'Claude', difficulty: 'Intermediate', tags: ['roi', 'saas', 'costs', 'business'],
      tip: 'People forget maintenance hours — price your own time realistically before self-building everything.',
      text: `<role_and_goal>\nAct as a pragmatic CFO/CTO advisor running a Build vs Buy comparison (educational analysis).\n</role_and_goal>\n\n<inputs>\nTool / problem: [describe]\nSaaS price: [$/mo + seats]\nEstimated hours to build + monthly maintenance hours: [hours]\nValue of your hour: [$/hr]\n</inputs>\n\n<output_format>\n1. 12-month & 24-month Total Cost table (hidden maintenance included)\n2. Risk & lock-in trade-offs\n3. Clear Buy vs Build vs Hybrid recommendation.\n</output_format>`,
    },
  ],
};

let pruned = 0, retagged = 0, dupFixed = 0, addedNew = 0;
const seenDescs = new Set();

for (const file of fs.readdirSync(PROMPTS_DIR).filter(f => f.endsWith('.json')).sort()) {
  const cat = file.replace(/\.json$/, '');
  const fullPath = path.join(PROMPTS_DIR, file);
  let items = JSON.parse(fs.readFileSync(fullPath, 'utf8'));

  // 1) Prune junk slugs
  const before = items.length;
  items = items.filter(p => !PRUNE_SLUGS.has(p.slug));
  pruned += before - items.length;

  // 2) Add new originals if not already present (idempotent!)
  const existingSlugs = new Set(items.map(p => p.slug));
  for (const np of (NEW_ORIGINALS[cat] || [])) {
    if (!existingSlugs.has(np.slug)) {
      items.unshift({
        ...np,
        author: 'Promptsbook · Utkarsh',
        origin: 'original',
        license: 'Promptsbook Original',
        optimizedBy: 'Prompt Master v1.8.2',
        lengthTier: 'deep',
        charCount: np.text.length,
        datePublished: '2026-12-26',
      });
      existingSlugs.add(np.slug);
      addedNew++;
    }
  }

  // 3) Fix misclassified models + deduplicate descriptions
  for (const p of items) {
    const nm = fixModel(p, cat);
    if (nm !== p.model) { p.model = nm; retagged++; }
    let d = (p.desc || '').trim();
    if (!d || d.length < 40) {
      d = `Copy-ready ${p.model} prompt for ${p.title} — structured for clear, reusable output.`;
    }
    const key = d.toLowerCase();
    if (seenDescs.has(key)) {
      d = `${d.replace(/\.$/, '')} (${p.model} · ${p.title}).`;
      dupFixed++;
    }
    seenDescs.add(d.toLowerCase());
    p.desc = d;
  }

  // Keep originals first, then longest deep briefs
  items.sort((a, b) => ((a.origin === 'original' ? 0 : 1) - (b.origin === 'original' ? 0 : 1)) || ((b.text || '').length - (a.text || '').length));
  fs.writeFileSync(fullPath, JSON.stringify(items, null, 2) + '\n', 'utf8');
}

console.log(`✅ V4 Data Upgrade complete!`);
console.log(`   Pruned low-value/off-brand scraps: ${pruned}`);
console.log(`   Added NEW full-length originals:   ${addedNew}`);
console.log(`   Fixed misclassified AI models:     ${retagged}`);
console.log(`   Fixed duplicate descriptions:      ${dupFixed}`);
