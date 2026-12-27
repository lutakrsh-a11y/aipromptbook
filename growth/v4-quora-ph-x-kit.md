# Promptsbook v4 Launch & Growth Kit — Product Hunt, X & Quora

Copy-ready launch assets for **Promptsbook** (`https://aipromptbook.store`) across **3 channels only**: Product Hunt, X (Twitter), and Quora.

> **Fact-check alignment:** All metrics and URLs below match the V5.0 static build (`4,040` prompts total, `2,718` deep structured briefs, `1,264` indexed prompt pages + `2,776` Vault prompts, `252` Pro originals, `16` guides, `20` browser-side utilities on `/tools/` — including `/builder/`, `/grader/`, `/tools/compare/`, `/tools/prompt-diff/`, `/tools/robots-ai/`, `/tools/meta-preview/`, `/tools/schema-generator/`, `/tools/utm-builder/`, `/tools/readability/`, `/tools/prompt-compressor/`, and `/tools/thread-splitter/`).

---

## 1. Product Hunt Launch Kit

### Core Listing Copy

- **Name:** `Promptsbook`
- **Tagline (59 / 60 chars):**
  `Free, login-free AI prompt library + 20 browser-side tools.`
- **Description (255 / 260 chars):**
  `Browse 4,040 vetted AI prompts (2,718 full Role+Goal+Rules briefs) with live [placeholder] fillers and one-click copy. Grade prompts 0–100, diff & compress drafts, check readability, build UTMs & Schema — 100% free, zero logins.`
- **Topics:** Artificial Intelligence, Productivity, Developer Tools, Prompt Engineering *(pick top 3 allowed on launch day)*
- **Pricing:** Free (100% free, ad-supported static site; no paid tier)
- **Primary URL:** `https://aipromptbook.store/`
- **GitHub / Transparency URL:** `https://github.com/lutakrsh-a11y/aipromptbook`

### Maker's First Comment (Utkarsh voice — honest, zero hype)

> Hey Product Hunt — I’m Utkarsh, and I built Promptsbook because I got tired of clicking a “free prompt” link and hitting a login wall, a Stripe checkout, or a Chrome extension asking for permissions just to copy a paragraph of text.
>
> So I built the opposite: a plain, fast, static site (`aipromptbook.store`) with zero accounts, zero paywalls, and zero extensions.
>
> What’s inside right now:
> - **4,040 curated prompts** (`1,264` indexed pages + `2,776` category-sharded Vault prompts), including **2,718 full-length briefs** structured around Role, Goal, Rules, Output Format, and Verification — combining 252 original briefs with attributed CC0/MIT community collections.
> - **20 browser-side tools** — nothing leaves your device, no fake AI wrapper calls. The favorites are the **Prompt Quality Grader** (`/grader/`, scores any prompt 0–100 with a model-aware visual/text rubric), **Prompt Builder** (`/builder/`, shareable links), **Prompt Compressor** (`/tools/prompt-compressor/`), and **Visual Prompt Diff** (`/tools/prompt-diff/`). There’s also a token/API cost estimator, A vs B comparator, XML/Markdown formatter, `llms.txt` & AI-crawler `robots.txt` generators, SERP meta previewer, JSON-LD schema generator, UTM builder, readability checker, thread splitter, negative prompt builder, and JSON prompt validator.
> - **Original 2026 research** (`/report/state-of-ai-prompts-2026/`): I analyzed all 4,040 prompts structurally. The stat that surprised me most: **only 18.2% of public AI prompts include an anti-hallucination grounding rule.** Most have a role or action verb; almost none tell the model what to do when it doesn’t know something.
>
> **How it stays free:** Static HTML built in Node with zero runtime server costs, supported by lightweight ads once approved — no subscriptions, no gating behind email captures.
>
> **What I’d love your feedback on:**
> 1. Paste one of your daily prompts into `/grader/` — does the 0–100 breakdown match how well it performs in practice, or are we missing a signal you rely on?
> 2. Which tool or workflow category feels thinnest right now?
>
> Happy to answer anything about the dataset, the scoring rubric, or the static build setup.

### 6 Gallery Slide Captions

1. **Slide 1 — Hero / Positioning**
   *Caption:* `4,040 vetted AI prompts. Zero logins, zero extensions, zero paywalls. Search, fill [placeholders], and copy in one click.`
2. **Slide 2 — Live `[Placeholder]` Filler & Deep Briefs**
   *Caption:* `2,718 full Role + Goal + Rules + Output briefs. Fill bracketed variables inline before copying into ChatGPT, Claude, or Gemini.`
3. **Slide 3 — Prompt Quality Grader (0–100)**
   *Caption:* `Paste any prompt to score it 0–100 across 8 engineering signals, see exact fixes, and copy an auto-upgraded brief.`
4. **Slide 4 — Prompt Builder + Shareable Links**
   *Caption:* `Turn a rough one-line idea into a structured brief with grounding rules and share it with a #p= link — no database required.`
5. **Slide 5 — 20 Client-Side Utilities**
   *Caption:* `Everything runs locally in your browser: Token Estimator, Prompt Compressor, Readability Checker, Thread Splitter, UTM Builder, Formatter, llms.txt & Negative Prompt builders.`
6. **Slide 6 — State of AI Prompts 2026 Report**
   *Caption:* `Original analysis of 4,040 public prompts: 66.2% set a role, 57.9% lock an output format, and only 18.2% include an anti-hallucination rule.`

### 3 Q&A Reply Templates

#### Template A — "How is this free? Are you going to lock prompts behind a paywall later?"
> No paywall plans — keeping the prompt library and tools login-free is the whole point of the site. Because it’s pre-rendered static HTML with client-side JS tools, hosting costs are basically zero. It’s designed to be ad-supported (lightweight display ads, never blocking copy/paste) rather than subscription-gated. If you want an offline backup, the Top 50 pack is also free to download as Markdown at `https://aipromptbook.store/free-pack/`.

#### Template B — "Does the Grader / Token Estimator send my prompts to an API or store them?"
> No. All 20 utilities on `/tools/` (including `/grader/`, `/builder/`, `/tools/prompt-compressor/`, and `/tools/prompt-diff/`) run 100% client-side in your browser using deterministic rules and local JavaScript — no LLM calls, no prompt logging, and no account. Your saved bookmarks stay in your own browser’s `localStorage`.

#### Template C — "Where do the 4,040 prompts come from? Do you credit creators?"
> Every prompt is either one of our **252 original structured briefs** or curated from permissively licensed open-source repositories (**CC0-1.0 / MIT**, such as `f/prompts.chat`, `AgriciDaniel/claude-prompts`, and `SoraEase/sora-prompt`) with attribution listed on `/sources/`. We deduplicate, filter for clean English, normalize `[placeholders]`, and audit structural signals — which is how we produced the 2026 study.

---

## 2. X (Twitter) 14-Day Organic Growth Plan

> **Formatting rules:** Every single post and thread tweet below is **<=260 characters**, written in plain builder English, with **zero hashtag spam**. Put outbound links in the final tweet of threads (or only when directly useful) to protect reach.

### Thread 1 — The 18.2% Grounding Study (Publish Day 1)

**1/7** *(237 chars)*
I analyzed 4,040 public AI prompts to see what separates reliable outputs from confident nonsense.

66.2% set an expert role.
57.9% lock an output format.

Only 18.2% include an anti-hallucination grounding rule.

Here is the full breakdown:

**2/7** *(235 chars)*
Signals across all 4,040 prompts:

- No CoT bloat: 95.3%
- Action verb: 68.0%
- Full length (900+ chars): 67.3%
- Constraints: 66.4%
- Expert role: 66.2%
- Audience / goal: 60.2%
- Format lock: 57.9%
- [Placeholders]: 57.6%
- Grounding: 18.2%

**3/7** *(226 chars)*
Look at the gap between style and truth.

Most prompt writers obsess over who the AI should "act as."
More than half set a role.

Almost nobody tells the model what to do when it doesn't know a fact or can't verify a citation.

**4/7** *(230 chars)*
So models do what they were trained to do: keep the answer fluent and smooth over the gap.

That's how you get plausible-sounding stats, fake paper titles, and confident wrong API flags — even with a long, polished persona header.

**5/7** *(251 chars)*
Adding one line fixes a shocking share of that:

"Use ONLY verified facts or the text I provided. Mark uncertain claims as [uncertain]. Never invent stats, URLs, or citations."

It costs ~25 tokens. Average prompt length in the dataset is ~406 tokens.

**6/7** *(231 chars)*
Category mix of the 4,040 prompts studied:

- Marketing: 21.1% (853)
- Image Gen: 18.0% (727)
- Coding & Dev: 15.8% (639)
- Video & Audio: 12.1% (488)
- Productivity: 7.7% (310)
- Education: 6.4% (257)

Everything else is under 5%.

**7/7** *(201 chars)*
Full dataset, category table, and citation format (free, no email gate):
https://aipromptbook.store/report/state-of-ai-prompts-2026/

And if you want to check if your own prompt has grounding: /grader/

---

### Thread 2 — Why Your Prompts Score 25/100 (Publish Day 8)

**1/7** *(228 chars)*
Paste "Write a blog post about AI" into a prompt grader and it gets capped at 25/100 (Rough Draft).

Not because AI is bad at writing.
Because you gave it zero specs and forced it to guess everything.

Here's the 8-check rubric:

**2/7** *(255 chars)*
I built a free client-side grader that scores any prompt 0–100 across 8 concrete checks:

- Action verb (15)
- Output format (15)
- Constraints (15)
- Audience/context (13)
- Expert role (12)
- Grounding rule (10)
- [Placeholders] (10)
- No CoT bloat (10)

**3/7** *(210 chars)*
Anything under 40 characters gets hard-capped at 25/100.

Why? Because under 40 chars, you can't realistically specify the task, reader, format, and boundaries. You're outsourcing product specs to autocomplete.

**4/7** *(245 chars)*
The 3 easiest points people leave on the table:

1. Output format lock ("4-column table, max 15 words/cell")
2. Negative rules ("ban 'delve', 'unlock', summary outro")
3. Reusable [placeholders] so you stop rewriting the same prompt from scratch

**5/7** *(239 chars)*
The sneakiest penalty: asking for "think step by step" or "<thinking>" blocks.

Modern models handle internal reasoning on their own. Asking for hidden scratchpads wastes tokens — ask for conclusions, assumptions, and a done-check instead.

**6/7** *(218 chars)*
Score tiers on the grader:

90–100: Grandmaster
75–89: Sharp Architect
55–74: Solid Builder
35–54: Getting Warm
0–34: Rough Draft

Most everyday one-liners land between 15 and 35. One 30-second pass usually doubles it.

**7/7** *(209 chars)*
Test your worst daily prompt (runs 100% in your browser, zero login, zero API calls):
https://aipromptbook.store/grader/

It also outputs an auto-upgraded brief you can copy immediately. Reply with your score.

---

### 14-Day Posting Schedule

| Day | Asset | Format |
|---|---|---|
| **Day 1** | Thread 1 (18.2% grounding study) | 7-tweet thread |
| **Day 2** | Single Post 1 — `/builder/` tool | Single post |
| **Day 3** | Single Post 2 — Anti-robotic writing quick win | Single post |
| **Day 4** | Single Post 3 — `/tools/token-estimator/` tool | Single post |
| **Day 5** | Single Post 4 — Cursor / coding file-scope prompt | Single post |
| **Day 6** | Single Post 5 — `/tools/llms-txt/` tool | Single post |
| **Day 7** | Single Post 6 — Guide: `chatgpt-vs-claude` comparison | Single post |
| **Day 8** | Thread 2 (Why prompts score 25/100) | 7-tweet thread |
| **Day 9** | Single Post 7 — `/tools/negative-prompt/` tool | Single post |
| **Day 10** | Single Post 8 — Student active-recall prompt | Single post |
| **Day 11** | Single Post 9 — `/tools/compare/` A vs B tool | Single post |
| **Day 12** | Single Post 10 — Guide: `how-to-write-better-ai-prompts` | Single post |
| **Day 13** | Single Post 11 — `/tools/formatter/` XML/Markdown tool | Single post |
| **Day 14** | Single Post 12 — Open-source / no-login positioning (`/free-pack/`) | Single post |

### 12 Sharp Single-Post Templates (all <=260 chars)

**Post 1 — Tool: `/builder/` (Day 2)** *(219 chars)*
Stop staring at a blank chat box.

Drop a messy 1-line idea into the free Prompt Builder and get a full Role + Goal + Rules + Output brief — with a shareable #p= link and zero login.

https://aipromptbook.store/builder/

**Post 2 — Quick-Win Prompt: Humanize stiff AI prose (Day 3)** *(229 chars)*
4 lines that stop AI writing from sounding robotic:

1. Ban "delve", "unlock", "game-changer", "in today's world"
2. Vary sentence length
3. Paste 2 sentences of your own writing
4. "No summary conclusion at the end."

Save that.

**Post 3 — Tool: `/tools/token-estimator/` (Day 4)** *(231 chars)*
Pasting bloated docs into API calls adds up fast.

Quick browser tool to estimate input/output tokens, compare 2026 OpenAI/Claude/Gemini costs, and spot filler before you hit send:

https://aipromptbook.store/tools/token-estimator/

**Post 4 — Quick-Win Prompt: Coding / Cursor scope lock (Day 5)** *(225 chars)*
Before letting Cursor or Claude touch a repo, add 3 lines:

- Exact file path + function
- Do NOT touch: [unrelated files]
- Done when: [test/build command passes]

Half of "bad AI coding" is just missing a do-not-touch list.

**Post 5 — Tool: `/tools/llms-txt/` (Day 6)** *(219 chars)*
If you want ChatGPT, Claude, or Perplexity to summarize your site accurately, give them a clean llms.txt.

Made a free generator that runs locally in your browser — no signup:

https://aipromptbook.store/tools/llms-txt/

**Post 6 — Guide: ChatGPT vs Claude (Day 7)** *(235 chars)*
Same prompt doesn't hit the same in ChatGPT and Claude.

Markdown vs XML tags, tone defaults, and which tasks fit each model better — side-by-side breakdown with copyable examples:

https://aipromptbook.store/compare/chatgpt-vs-claude/

**Post 7 — Tool: `/tools/negative-prompt/` (Day 9)** *(224 chars)*
In Midjourney, listing what you DON'T want often beats stuffing in "8k masterpiece."

Quick preset builder for clean --no flags and Stable Diffusion exclusions (zero login):

https://aipromptbook.store/tools/negative-prompt/

**Post 8 — Quick-Win Prompt: Student exam prep (Day 10)** *(251 chars)*
Stop asking AI to summarize chapters before exams. Try this instead:

"Ask me 3 diagnostic questions FIRST. Wait for my answers. Then explain only what I missed and give 5 fresh practice questions."

Full pack: https://aipromptbook.store/for/students/

**Post 9 — Tool: `/tools/compare/` (Day 11)** *(201 chars)*
Tweaking a prompt by vibes is guesswork.

Paste Draft A and Draft B side-by-side to diff them across 8 prompt-engineering checks before you deploy or save it:

https://aipromptbook.store/tools/compare/

**Post 10 — Guide: How to write better AI prompts (Day 12)** *(236 chars)*
The cleanest prompt formula still wins:

Role + Specific Verb + Audience + Constraints + Output Format + Grounding Rule.

Full practical guide with before/after rewrites:
https://aipromptbook.store/guides/how-to-write-better-ai-prompts/

**Post 11 — Tool: `/tools/formatter/` (Day 13)** *(218 chars)*
Have a rambling text prompt that needs structure?

One-click browser converter turns messy notes into Claude XML, ChatGPT Markdown, JSON system prompts, or Midjourney specs:

https://aipromptbook.store/tools/formatter/

**Post 12 — Quick-Win / No-Login Pack (Day 14)** *(210 chars)*
Unpopular opinion: copying a prompt shouldn't require an account, an extension, or a credit card.

4,040 free prompts + offline Top 50 Markdown pack you can keep forever:

https://aipromptbook.store/free-pack/

---

## 3. Quora High-Intent Answer Pack

> **Posting rules:** Post **1–2 answers/day max** from a real profile. Deliver the complete answer inside Quora first so the reader never *has* to click. Disclose affiliation naturally once, and include **exactly one** link per answer. *(These 8 target fresh high-intent angles that complement `growth/quora-answers.md` without duplicating those 6.)*

---

### Q1: "How can I check if my AI prompt is actually good before running it?"

You can audit most prompts in 30 seconds by checking for 8 concrete elements instead of guessing by vibes:

1. **Clear role or perspective** — e.g., "senior backend engineer reviewing a production diff," not "expert assistant."
2. **Specific action verb** — *audit, extract, rewrite, compare,* or *debug* beats "help me with."
3. **Target audience and context** — who reads the output, and how much do they already know?
4. **Locked output format** — specify shape and length (a 4-column table, 5 bullets under 15 words, strict JSON).
5. **Constraints and negative rules** — list what to exclude (cliché words, unrelated file edits, intro fluff).
6. **Grounding / anti-hallucination rule** — tell it to rely only on verified facts or supplied text and flag `[uncertain]` claims.
7. **Reusable `[placeholders]`** — wrap variables in brackets so you can reuse the prompt next week.
8. **No hidden-reasoning bloat** — avoid begging modern models to output `<thinking>` blocks; ask for conclusions, key assumptions, and verification checks instead.

If your prompt is shorter than ~40 characters, it usually misses almost all of these and forces the model to guess.

*Disclosure: I built a free, browser-side checker that scores any prompt 0–100 against these exact 8 criteria and outputs an upgraded draft — no login needed:* [Promptsbook Prompt Quality Grader](https://aipromptbook.store/grader/).

---

### Q2: "How do I turn a rough one-line idea into a structured ChatGPT or Claude prompt?"

Expand your one-liner into five short blocks. You don't need fancy wording — just clear boundaries:

- **Role:** Who should answer? ("Act as a pragmatic B2B copy editor.")
- **Goal:** One measurable outcome. ("Rewrite my landing-page hero to explain the product in under 20 words.")
- **Input / `[Placeholders]`:** Paste the raw draft or note inside clear labels or brackets.
- **Rules (Must / Never):** 2–4 guardrails ("No buzzwords like 'supercharge' or 'unlock'; preserve technical accuracy; mark uncertain claims `[uncertain]`.")
- **Output format:** Exact layout ("Return 3 options in a numbered list, each with a 1-line rationale.")

Example transformation:
- *Before:* `"Write an email asking a client for a testimonial."`
- *After:* Role (customer-success writer) + Goal (100-word ask that feels easy to answer) + Rules (include 2 specific prompts they can reply to in 30 seconds, no pushy sales tone) + Format (Subject line + body).

*Disclosure: If you want to skip typing the boilerplate, I maintain a free login-free form that turns a rough idea into that exact structure (with shareable links) at the* [Promptsbook AI Prompt Builder](https://aipromptbook.store/builder/).

---

### Q3: "What is `llms.txt` and how do I create one for my website?"

`llms.txt` is a plain Markdown file placed at the root of your site (`https://yourdomain.com/llms.txt`) that gives AI assistants and crawlers a clean, lightweight map of your most important pages — without wading through navigation bars, scripts, or footer clutter.

A practical `llms.txt` usually has four parts:
1. **An H1 title** with your site or product name.
2. **A blockquote (`>`) summary** explaining what your site does in 1–2 plain sentences.
3. **Grouped H2 sections** (e.g., Docs, Key Tools, Guides, Pricing) with Markdown links and short one-line descriptions.
4. **An optional link to `llms-full.txt`** if you publish extended reference docs.

Keep it concise, factual, and free of marketing hype so LLMs can accurately cite your URLs when answering questions. Note that it complements `robots.txt` and `sitemap.xml` — it doesn't replace them, and not every crawler enforces it identically, so keep your regular HTML structure clean too.

*Disclosure: I built a free client-side utility that generates a ready-to-upload `llms.txt` file directly in your browser (nothing leaves your device):* [Promptsbook llms.txt Generator](https://aipromptbook.store/tools/llms-txt/).

---

### Q4: "Which is better to use: ChatGPT or Claude? Should I prompt them differently?"

Neither is universally "better" — they respond best to slightly different workflows and prompt styles:

- **Use Claude when:** you're editing long prose, refactoring multi-file code, or want a more natural default writing tone with less fluff. It responds particularly well to **XML-style tags** (`<context>`, `<rules>`, `<output>`) that cleanly separate instructions from pasted documents.
- **Use ChatGPT when:** you want fast general-purpose utility, broad built-in tooling, structured JSON/Markdown workflows, or rapid brainstorming across formats. Clean **Markdown headings (`## Role`, `## Rules`)** and explicit tables work very well here.

The biggest mistake people make is copy-pasting a vague prompt into both and declaring one "dumber." On both models, locking down **constraints, output format, and a grounding rule** matters far more than which logo you picked.

*Disclosure: I put together a practical side-by-side prompting guide with copyable Markdown vs. XML examples on* [Promptsbook: ChatGPT vs Claude](https://aipromptbook.store/compare/chatgpt-vs-claude/).

---

### Q5: "How can college students use AI to actually learn faster instead of cheating?"

The difference comes down to **who does the thinking**. If the AI writes the answer first, you feel productive and forget it in two days. Use these four study modes instead:

1. **Pre-quiz before reading:** Paste your syllabus topic and ask for 5 short diagnostic questions *before* any explanation so you see where your real gaps are.
2. **Socratic hint ladder:** When stuck on a problem, tell the AI: *"Give only Hint 1 (which concept unlocks the next step). Do not reveal the solution until I try."*
3. **Teach-it-back audit:** Write your own 5-sentence explanation of a concept from memory and ask the AI to grade accuracy, spot hidden misconceptions, and ask 2 follow-up questions.
4. **Spaced flashcard generation:** Have it turn *only* your lecture notes into question-answer pairs (with a strict rule not to invent outside facts), then review the ones you miss.

Always check your syllabus policy first — using AI as a tutor/drill partner is widely fine, while submitting generated work as your own isn't.

*Disclosure: I curate a free, no-signup collection of student study and revision prompts on* [Promptsbook for Students](https://aipromptbook.store/for/students/).

---

### Q6: "How do I estimate OpenAI, Claude, or Gemini API token costs before shipping a feature?"

Don't guess by word count alone — pricing depends on **input tokens vs. output tokens** (output tokens usually cost several times more per million), plus prompt caching and batch discounts.

A quick back-of-the-envelope workflow:
1. **Use the 0.75-word heuristic only as a rough check:** In English, ~100 tokens ≈ 75 words (roughly 4 characters per token), though code, JSON, and URLs tokenize noticeably heavier.
2. **Separate system + context from user output:** Measure your average input prompt + retrieved document size separately from the *maximum* realistic output length.
3. **Multiply by real request volume:** `(daily_requests × 30) × ((avg_in / 1M × in_rate) + (avg_out / 1M × out_rate))`.
4. **Trim dead weight early:** Redundant system instructions, polite filler, and verbose few-shot examples get billed on *every single request*. Caching static system prompts or switching simple classification tasks to a smaller economy tier often cuts bills by 50–80%.

*Disclosure: I built a free, browser-side calculator that estimates input/output tokens, compares current OpenAI/Claude/Gemini pricing tiers, and flags trimmable filler:* [Promptsbook Token & API Cost Estimator](https://aipromptbook.store/tools/token-estimator/).

---

### Q7: "How do negative prompts work in Midjourney and Stable Diffusion?"

Negative prompts tell an image generator what visual defects, objects, or styles to push away from the final image — which is often cleaner than stuffing positive prompts with vague buzzwords like "no glitches, super clean."

The syntax differs by tool:
- **Midjourney:** Append `--no` at the very end followed by comma-separated nouns (for example: `--no text, watermark, extra fingers, blurry background`). Keep items concrete — `--no` works best on specific objects and artifacts, not abstract sentences like "don't make it look bad."
- **Stable Diffusion / Flux wrappers:** Place exclusions in the dedicated **Negative Prompt** box as short comma-separated tokens (`lowres, worst quality, jpeg artifacts, deformed hands, duplicate, cropped, signature`).

Start with a small preset of 5–8 targeted exclusions that match your subject (portrait, product shot, UI mockup, logo). Overloading 40 unrelated negative words can flatten lighting and make compositions look sterile.

*Disclosure: I maintain a free browser-side preset builder that outputs clean Midjourney `--no` flags and Stable Diffusion exclusion lists at* [Promptsbook Negative Prompt Builder](https://aipromptbook.store/tools/negative-prompt/).

---

### Q8: "Why do AI models keep hallucinating even when I use detailed 'expert' prompts?"

Because **persona framing doesn't enforce truthfulness.** Assigning a role ("Act as a senior researcher") nudges tone, vocabulary, and structure — not whether the model stops when it lacks evidence.

In a structural analysis of **4,040 public AI prompts** I ran for 2026:
- **66.2%** assigned an explicit expert role.
- **66.4%** included rules or constraints.
- **Only 18.2%** included an actual anti-hallucination or grounding rule.

Without an explicit grounding rule, a language model optimizes for a complete, fluent answer. If a statistic, quote, or citation isn't in its context, it tends to fill the gap with something plausible-sounding.

Add one short constraint to fix most everyday errors:
> *"Use ONLY verified facts or the source material provided above. If a detail is missing or uncertain, write `[uncertain]` instead of guessing. Never invent statistics, URLs, or citations."*

*Disclosure: I published the full breakdown of all 4,040 prompts (free, no email wall) in* [The State of AI Prompts (2026)](https://aipromptbook.store/report/state-of-ai-prompts-2026/).

---

## 4. UTM Lead-Attribution Links (Track Which Channel Brings Real Leads!)

Use these tagged links when posting manually so **Netlify Dashboard → Forms → `newsletter`** automatically records `lead_source`:

- **Product Hunt:** `https://aipromptbook.store/?utm_source=producthunt` (or `https://aipromptbook.store/free-pack/?utm_source=producthunt`)
- **X (Twitter):** `https://aipromptbook.store/report/state-of-ai-prompts-2026/?utm_source=x` (and `/free-pack/?utm_source=x`)
- **Quora:** `https://aipromptbook.store/grader/?utm_source=quora` (or whichever tool matches the answer + `?utm_source=quora`)

*All leads appear live inside Netlify (`heroic-druid-14f1ee`) → **Forms → newsletter** — zero extra cost, zero cookies, zero third-party scripts.*
