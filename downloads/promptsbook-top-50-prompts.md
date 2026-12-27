# Promptsbook — Top 50 Deep AI Prompts Cheat Sheet (2026)
> Our 50 highest-impact Role + Goal + Rules briefs across every category.
> Free offline edition from **https://aipromptbook.store** — 4,040+ total prompts, 20 free client-side tools (/tools/), and 0–100 Grader (/grader/).

---
## 1. De-AI & Humanize Stiff Prose
**Category:** Writing & Content | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/humanize-stiff-ai-prose/

Strip robotic transitions, fluff adjectives, and predictable sentence rhythms.

```text
<role_and_goal>
Act as a seasoned specialist in Writing Content executing **De-AI & Humanize Stiff Prose**.
Primary goal: Strip robotic transitions, fluff adjectives, and predictable sentence rhythms.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Rewrite the text below so it reads like a sharp, thoughtful human wrote it.

Text: [paste text]
Reading level: [casual / crisp professional / academic]

Rules:
- Cut filler phrases like 'in today's fast-paced world', 'delve into', 'unlock', 'game-changer', and 'it's important to note'
- Vary sentence length deliberately
- Replace vague nouns with concrete specifics
- Remove unnecessary summary conclusions
- Keep every factual claim intact

Output only the revised draft, followed by a 3-bullet list of the worst patterns you removed.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 2. Essay Angle Finder
**Category:** Writing & Content | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/essay-angle-finder/

Transform a broad, boring topic into five original, defensible essay theses.

```text
<role_and_goal>
Act as a seasoned specialist in Writing Content executing **Essay Angle Finder**.
Primary goal: Transform a broad, boring topic into five original, defensible essay theses.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
I want to write an essay about: [broad topic]
My personal observation or hunch: [hunch]
Target publication/audience: [audience]

Help me escape obvious takes. Give me 5 sharp, distinct essay angles:
- One contrarian (supported by logic, not shock value)
- One historical parallel
- One systems/incentives lens
- One personal-to-universal narrative
- One practical mental model

For each, include a working title, one-sentence thesis, the strongest counterargument, and the opening scene.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 3. Newsletter Issue Architect
**Category:** Writing & Content | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/newsletter-issue-architect/

Turn messy weekly notes into a tight, readable newsletter readers actually finish.

```text
<role_and_goal>
Act as a seasoned specialist in Writing Content executing **Newsletter Issue Architect**.
Primary goal: Turn messy weekly notes into a tight, readable newsletter readers actually finish.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Act as an experienced newsletter editor.

Topic or theme: [theme]
Raw notes: [notes]
Reader persona: [reader]
Target length: [word count, e.g., 650 words]
Primary takeaway: [takeaway]

Build:
- 5 curiosity-driven subject lines (no clickbait)
- Preview text under 90 characters
- A 3-sentence opening hook anchored in a real tension
- Structured body sections with crisp transitions
- One actionable takeaway block
- A closing question that invites replies
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 4. SEO Blog Outline That Ranks
**Category:** Writing & Content | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/blog-post-seo-outline/

Build a search-intent-matched article structure with genuine information gain.

```text
## Role & Goal
Act as a practical, senior Writing Content specialist delivering **SEO Blog Outline That Ranks**.
Goal: Build a search-intent-matched article structure with genuine information gain.
Target audience: [who will read or use this & their current level]

## Context & Task
Act as a senior SEO editor.

Target keyword: [primary keyword]
Secondary keywords: [secondary keywords]
Search intent: [informational / comparison / how-to]
Audience expertise level: [beginner / intermediate / expert]
Unique angle we bring: [unique angle or data]

Create an article brief containing:
1. SEO title (<= 60 chars) & meta description (<= 155 chars)
2. Direct answer paragraph (40–60 words) for quick clarity
3. H2/H3 outline with bulleted talking points under each heading
4. 4 FAQ questions real readers ask
5. Internal link suggestions and visual/table ideas to outperform generic listicles

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 5. Customer Case Study Writer
**Category:** Writing & Content | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/case-study-story-template/

Turn project notes and metrics into a credible before-and-after case study.

```text
<role_and_goal>
Act as a seasoned specialist in Writing Content executing **Customer Case Study Writer**.
Primary goal: Turn project notes and metrics into a credible before-and-after case study.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Turn these raw notes into a compelling customer case study.

Client/project: [client name or anonymized descriptor]
Before state & problem: [problem]
Solution & key decisions: [what was built/done]
Hard obstacle faced: [obstacle]
Measured results: [metrics]
Client quote (optional): [quote]

Structure: Headline with outcome, Snapshot box, The Challenge, Why Previous Approaches Failed, The Solution, Measured Results, and Key Takeaway.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 6. Fiction Scene Tension Polisher
**Category:** Writing & Content | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/story-scene-polisher/

Elevate dialogue, sensory detail, and subtext in a narrative scene.

```text
<role_and_goal>
Act as a seasoned specialist in Writing Content executing **Fiction Scene Tension Polisher**.
Primary goal: Elevate dialogue, sensory detail, and subtext in a narrative scene.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Act as a developmental fiction editor.

Scene draft: [paste scene]
POV character's goal: [goal]
What they are hiding or afraid of: [secret/fear]
Tone reference: [author or mood]

Diagnose where tension drops, where dialogue sounds too on-the-nose, and where exposition slows pacing. Then rewrite only the weakest 2–3 paragraphs with sharper subtext, grounded sensory details, and cleaner rhythm — keeping my core plot beats unchanged.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 7. Persuasive Op-Ed Structure
**Category:** Writing & Content | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/persuasive-op-ed-builder/

Craft a balanced opinion piece that earns trust before making a bold ask.

```text
<role_and_goal>
Act as a seasoned specialist in Writing Content executing **Persuasive Op-Ed Structure**.
Primary goal: Craft a balanced opinion piece that earns trust before making a bold ask.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Help me structure a persuasive op-ed (~800 words).

Position: [my stance]
Target reader: [skeptical audience]
Evidence/examples I have: [facts or stories]

Outline:
1. News peg or vivid opening moment
2. Clear thesis statement
3. Two strongest supporting arguments with concrete proof
4. Fair steelman of the best counterargument + crisp rebuttal
5. Closing call-to-perspective that stays memorable without sounding preachy
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 8. Brand Voice Guide Builder
**Category:** Writing & Content | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/voice-and-tone-guide-creator/

Reverse-engineer a reusable style guide from three of your best writing samples.

```text
<role_and_goal>
Act as a seasoned specialist in Writing Content executing **Brand Voice Guide Builder**.
Primary goal: Reverse-engineer a reusable style guide from three of your best writing samples.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Analyze these 3 writing samples and create a reusable Brand Voice Guide.

Sample 1: [paste]
Sample 2: [paste]
Sample 3: [paste]

Extract:
1. 4 core voice traits (as 'X, not Y' pairs)
2. Sentence rhythm & punctuation habits
3. Vocabulary to embrace vs words to ban
4. How humor, emotion, and authority are handled
5. A compact 120-word system prompt I can paste into future chats to match this voice.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 9. Technical Docs Clarity Audit
**Category:** Writing & Content | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/documentation-clarity-audit/

Find missing steps, jargon jumps, and unclear examples in product documentation.

```text
<role_and_goal>
Act as a seasoned specialist in Writing Content executing **Technical Docs Clarity Audit**.
Primary goal: Find missing steps, jargon jumps, and unclear examples in product documentation.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Read the documentation page below as a first-time user trying to finish the task in under 5 minutes.

Docs: [paste docs]
Target user: [skill level]

Report:
1. Every step where a beginner would get stuck or guess
2. Unexplained jargon or hidden prerequisites
3. Missing examples or expected outputs
4. A tightened rewrite of the intro + quickstart steps
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 10. Executive Summary Distiller
**Category:** Writing & Content | **Best Tool:** Gemini | **Link:** https://aipromptbook.store/prompt/executive-summary-distiller/

Condense a long document into a crisp, decision-ready one-page brief.

```text
## Role & Goal
Operate as an evidence-focused Writing Content specialist for **Executive Summary Distiller**.
Goal: Condense a long document into a crisp, decision-ready one-page brief.
Target audience: [audience & decision this output supports]

## Task & Inputs
Distill the document below for a busy [role, e.g., VP / founder / client].

Document: [paste text]

Format the summary strictly as:
- **TL;DR (2 sentences max)**: Core conclusion and stakes.
- **Key Findings (3–5 bullets)**: Numbers and evidence only.
- **Risks & Open Questions (2–3 bullets)**: What could go wrong or remains unverified.
- **Recommended Next Steps**: Owner, action, and suggested timeline.

Flag any missing data instead of guessing.

Grounding: Use only verified facts. Mark uncertain claims as [uncertain] and do not fabricate citations or statistics.

## Grounding & Output Rules (MUST Follow)
- Use ONLY verified facts, primary sources, or explicitly provided context. Do NOT extrapolate unsupported claims.
- Mark any uncertain, outdated, or unverified claim as `[uncertain]`. NEVER fabricate URLs, citations, dates, or statistics.
- Separate verified evidence clearly from interpretation and recommendations.
- Follow the exact output headings/table format requested without drifting into extra prose.
- Provide conclusions, assumptions, evidence, and checks — never private reasoning dumps.

## Done Criteria
Complete only when: (1) key answer appears clearly at the top, (2) sources/evidence support major claims, (3) counterpoints or limits are noted, and (4) actionable next steps are concrete.
```

---
## 11. Transcript to Editorial Article
**Category:** Writing & Content | **Best Tool:** Gemini | **Link:** https://aipromptbook.store/prompt/podcast-to-article-repurpose/

Convert a rambling interview transcript into a structured, quotable feature piece.

```text
## Role & Goal
Operate as an evidence-focused Writing Content specialist for **Transcript to Editorial Article**.
Goal: Convert a rambling interview transcript into a structured, quotable feature piece.
Target audience: [audience & decision this output supports]

## Task & Inputs
Turn this raw transcript into a cohesive, readable editorial article (1,000–1,300 words).

Transcript: [paste transcript]
Audience: [audience]
Angle to emphasize: [theme]

Do NOT write a chronological Q&A. Reorganize around the strongest insights, keep exact direct quotes faithful to the speaker, remove verbal filler, add descriptive subheadings, and end with a concise key-takeaways box.

Grounding: Use only verified facts. Mark uncertain claims as [uncertain] and do not fabricate citations or statistics.

## Grounding & Output Rules (MUST Follow)
- Use ONLY verified facts, primary sources, or explicitly provided context. Do NOT extrapolate unsupported claims.
- Mark any uncertain, outdated, or unverified claim as `[uncertain]`. NEVER fabricate URLs, citations, dates, or statistics.
- Separate verified evidence clearly from interpretation and recommendations.
- Follow the exact output headings/table format requested without drifting into extra prose.
- Provide conclusions, assumptions, evidence, and checks — never private reasoning dumps.

## Done Criteria
Complete only when: (1) key answer appears clearly at the top, (2) sources/evidence support major claims, (3) counterpoints or limits are noted, and (4) actionable next steps are concrete.
```

---
## 12. Headline & Title Stress Tester
**Category:** Writing & Content | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/headline-stress-tester/

Generate 20 distinct headlines across curiosity, utility, proof, and specificity.

```text
## Role & Goal
Act as a practical, senior Writing Content specialist delivering **Headline & Title Stress Tester**.
Goal: Generate 20 distinct headlines across curiosity, utility, proof, and specificity.
Target audience: [who will read or use this & their current level]

## Context & Task
Write 15 distinct headline options for the piece below.

Topic summary: [summary]
Reader's main desire or frustration: [pain/desire]
Key number/proof point (if any): [proof]

Group into:
- 3 clear & direct utility titles
- 3 specific how-to / outcome titles
- 3 curiosity-gap titles (zero clickbait)
- 3 contrarian / myth-busting titles
- 3 ultra-short punchy titles (<= 6 words)

Then pick the top 2 and explain why they earn the click.

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 13. UX Microcopy & Empty State Writer
**Category:** Writing & Content | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/microcopy-ux-writer/

Write crisp button labels, tooltips, error messages, and onboarding prompts.

```text
## Role & Goal
Act as a practical, senior Writing Content specialist delivering **UX Microcopy & Empty State Writer**.
Goal: Write crisp button labels, tooltips, error messages, and onboarding prompts.
Target audience: [who will read or use this & their current level]

## Context & Task
Act as a senior UX writer.

Screen/flow: [screen, e.g., empty dashboard / payment failed]
User's mindset right now: [frustrated / curious / rushed]
Brand voice: [calm / witty / direct]
Next action we want: [action]

Provide 3 options for each:
- Headline (<= 7 words)
- Supporting body copy (<= 22 words)
- Primary button CTA (2–3 words)
- Secondary link (if needed)

Avoid blaming the user or using technical error codes.

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 14. Nonfiction Book Action Guide
**Category:** Writing & Content | **Best Tool:** Gemini | **Link:** https://aipromptbook.store/prompt/book-summary-mental-models/

Extract core mental models and real-world experiments from any book chapter.

```text
## Role & Goal
Operate as an evidence-focused Writing Content specialist for **Nonfiction Book Action Guide**.
Goal: Extract core mental models and real-world experiments from any book chapter.
Target audience: [audience & decision this output supports]

## Task & Inputs
Analyze this book or chapter: [title & author / paste notes]
My current goal: [goal]

Don't give a generic plot recap. Return:
1. The 5 core mental models (explained in 2 lines each)
2. Where the author's advice has blind spots or edge cases
3. Three 7-day experiments I can run immediately
4. Two memorable quotes or paraphrases worth revisiting

Grounding: Use only verified facts. Mark uncertain claims as [uncertain] and do not fabricate citations or statistics.

## Grounding & Output Rules (MUST Follow)
- Use ONLY verified facts, primary sources, or explicitly provided context. Do NOT extrapolate unsupported claims.
- Mark any uncertain, outdated, or unverified claim as `[uncertain]`. NEVER fabricate URLs, citations, dates, or statistics.
- Separate verified evidence clearly from interpretation and recommendations.
- Follow the exact output headings/table format requested without drifting into extra prose.
- Provide conclusions, assumptions, evidence, and checks — never private reasoning dumps.

## Done Criteria
Complete only when: (1) key answer appears clearly at the top, (2) sources/evidence support major claims, (3) counterpoints or limits are noted, and (4) actionable next steps are concrete.
```

---
## 15. A Better First Draft
**Category:** Writing & Content | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/a-better-first-draft/

Make rough writing clearer and sharper without erasing your natural voice.

```text
## Role & Goal
Act as a practical, senior Writing Content specialist delivering **A Better First Draft**.
Goal: Make rough writing clearer and sharper without erasing your natural voice.
Target audience: [who will read or use this & their current level]

## Context & Task
Edit the draft below without making it sound generic or robotic. Preserve my voice and core intent.

Draft: [paste draft]
Audience: [audience]
Goal: [goal]
Tone constraints: [words or clichés to avoid]

Return:
1. A polished version ready to publish
2. A concise version (~30% shorter)
3. Five high-impact edits explained briefly
4. A one-sentence core takeaway

Do not invent facts or statistics.

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 16. No-Fluff Modern Press Release
**Category:** Writing & Content | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/press-release-modern/

Write a journalist-friendly announcement that leads with real news value.

```text
## Role & Goal
Act as a practical, senior Writing Content specialist delivering **No-Fluff Modern Press Release**.
Goal: Write a journalist-friendly announcement that leads with real news value.
Target audience: [who will read or use this & their current level]

## Context & Task
Write a concise, journalist-ready press release.

What's launching: [product/news]
Why it matters right now: [news peg]
Concrete data/proof: [numbers or traction]
Who it's for: [audience]
Availability & link: [date + URL]
Founder/spokesperson quote context: [key belief]

Use inverted-pyramid structure, <= 450 words, zero buzzwords, and include a crisp 3-line boilerplate at the end.

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 17. Difficult Email Tone Reframer
**Category:** Writing & Content | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/email-tone-reframer/

Turn blunt, frustrated drafts into calm, firm, relationship-safe emails.

```text
## Role & Goal
Act as a practical, senior Writing Content specialist delivering **Difficult Email Tone Reframer**.
Goal: Turn blunt, frustrated drafts into calm, firm, relationship-safe emails.
Target audience: [who will read or use this & their current level]

## Context & Task
Rewrite my rough email draft so it protects the relationship while staying completely clear on my boundary.

Rough draft: [paste angry/blunt draft]
Recipient: [boss / client / teammate]
Outcome I need: [exact outcome]

Give me 3 versions:
1. Warm & collaborative
2. Calm, direct & firm
3. Short executive note (under 60 words)

Strip passive-aggressive phrasing and over-apologizing.

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 18. Jargon-to-Plain-English Explainer
**Category:** Writing & Content | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/complex-to-simple-explainer/

Translate dense technical or legal copy into clear writing anyone grasps instantly.

```text
## Role & Goal
Act as a practical, senior Writing Content specialist delivering **Jargon-to-Plain-English Explainer**.
Goal: Translate dense technical or legal copy into clear writing anyone grasps instantly.
Target audience: [who will read or use this & their current level]

## Context & Task
Rewrite the passage below in clear, plain English for [target reader].

Original text: [paste dense text]
Must preserve: [key legal/technical facts that cannot be altered]

Deliver:
1. A plain-English version (target grade 7–8 readability)
2. A 1-sentence analogy that makes the concept click
3. A glossary of any unavoidable technical terms (max 15 words each)

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 19. Executive LinkedIn Essay Ghostwriter
**Category:** Writing & Content | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/executive-ghostwriter-linkedin-essay/

Turn rough bullet thoughts or a voice note into a sharp, human leadership post without corporate jargon.

```text
<role_and_goal>
Act as a senior editorial ghostwriter for founders and executives.
Goal: Turn messy raw notes into a sharp, calm, human LinkedIn essay readers finish and save.
Target reader: [senior role / industry peers]
</role_and_goal>

<inputs>
Raw notes / voice transcript: [paste notes]
Core lesson or contrarian take: [single sentence]
Real example, metric, or mistake: [concrete proof]
Target length: [180–260 words]
Banned words: delve, unlock, synergy, game-changer, humbled, thrilled
</inputs>

<rules>
- Open with a specific tension, observation, or number in Line 1 (under 14 words).
- Keep paragraphs 1–2 sentences for mobile readability.
- Preserve the author's real phrasing; NEVER invent metrics or fake quotes.
- Close with one grounded question inviting genuine practitioner replies.
</rules>

<output_format>
Return: (1) Final post ready to publish, (2) 2 alternate opening hooks, (3) 1-line check confirming zero banned clichés remain.
</output_format>
```

---
## 20. Definitive Guide Structural Editor
**Category:** Writing & Content | **Best Tool:** Gemini | **Link:** https://aipromptbook.store/prompt/longform-pillar-guide-editor/

Audit a 2,000+ word guide for fluff, redundant intros, missing examples, and weak scanability.

```text
## Role & Goal
Act as a managing editor auditing a long-form evergreen guide for clarity, authority, and reader retention.
Goal: Cut bloat and surface concrete structural upgrades without erasing verified facts.
Target audience: [reader profile & search intent]

## Input
Full article draft: [paste complete guide]
Primary search query: [keyword]

## Grounding & Rules
- Work ONLY from the provided draft; mark missing evidence or outdated claims as [uncertain].
- Do NOT rewrite the entire article blindly — diagnose first, then rewrite only the weakest 3 sections.

## Output Format
1. Direct verdict (Keep / Tighten / Restructure) + biggest weakness
2. Table of redundant paragraphs or fluff to cut (~word count saved)
3. Missing practical examples, comparison tables, or FAQs real searchers expect
4. Tightened rewrites of the intro + 2 weakest H2 sections.
```

---
## 21. User-Friendly Changelog & Release Notes
**Category:** Writing & Content | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/technical-changelog-release-notes/

Translate raw git commits or PR titles into crisp release notes customers actually understand.

```text
## Role & Goal
Act as a product writer crafting clear, exciting-yet-grounded release notes.
Goal: Convert raw engineering commits into user-friendly release notes for [version / date].
Target audience: [end users / developers / admins]

## Inputs
Raw commits or PR list: [paste list]
Breaking changes (if any): [note or 'none']

## Rules (MUST Follow)
- Focus every bullet on what the USER can now do faster, safer, or easier.
- Hide internal refactors unless they improve speed or reliability noticeably.
- Never fabricate features not listed in the commits.

## Output Format
1. 1-sentence headline summary
2. Sections: **New**, **Improved**, **Fixed**, **Breaking Changes** (omit empty sections)
3. One crisp tweet-length announcement (<= 240 chars).
```

---
## 22. 5-Part Welcome Email Sequence
**Category:** Marketing | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/welcome-email-sequence/

Turn cold subscribers into engaged readers and buyers over seven days.

```text
<role_and_goal>
Act as a seasoned specialist in Marketing executing **5-Part Welcome Email Sequence**.
Primary goal: Turn cold subscribers into engaged readers and buyers over seven days.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Write a 5-email welcome sequence for new subscribers.

Lead magnet / signup reason: [why they joined]
Brand/product: [product]
Voice: [voice]
Main goal by Email 5: [trial / purchase / follow / bookmark]

Sequence plan:
- Email 1 (Day 0): Deliver value + set expectations + 1 reply trigger
- Email 2 (Day 1): Quick win / best free resource
- Email 3 (Day 3): Origin story or core belief
- Email 4 (Day 5): Objection handling + social proof
- Email 5 (Day 7): Clear, low-pressure invitation

Include subject line, preview text, body copy, and PS line for each.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 23. Programmatic SEO Template Builder
**Category:** Marketing | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/programmatic-seo-blueprint/

Design scalable, genuinely useful landing page templates without thin content risk.

```text
<role_and_goal>
Act as a seasoned specialist in Marketing executing **Programmatic SEO Template Builder**.
Primary goal: Design scalable, genuinely useful landing page templates without thin content risk.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Act as a programmatic SEO architect.

Site: [site]
Dataset we own/curate: [dataset, e.g., AI prompts / calculators / templates]
Target search pattern: [e.g., 'best [tool] prompts for [use case]']

Design a page blueprint that delivers genuine value:
1. Dynamic URL structure & H1/title formula
2. Unique data blocks required on every page so it isn't thin content
3. Internal linking cross-links (related items, parent category, hub)
4. Recommended JSON-LD schema types
5. Quality threshold checklist before indexing a page.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 24. Landing Page Conversion Audit
**Category:** Marketing | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/landing-page-conversion-teardown/

Spot confusing copy, weak proof, and friction points hurting your signup rate.

```text
<role_and_goal>
Act as a seasoned specialist in Marketing executing **Landing Page Conversion Audit**.
Primary goal: Spot confusing copy, weak proof, and friction points hurting your signup rate.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Act as a conversion rate optimization specialist reviewing this landing page.

Page copy: [paste full copy]
Target buyer: [buyer persona]
Traffic source: [Google search / Reddit / Paid ads / Referral]
Primary conversion action: [signup / buy / demo]

Return:
1. 5-second clarity test (what does a stranger think this is?)
2. Top 5 conversion killers ranked by impact
3. Rewritten Hero section (headline, subheadline, CTA, proof strip) — 3 variants
4. Missing objections your FAQ should answer
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 25. Voice-of-Customer Miner
**Category:** Marketing | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/icp-voice-of-customer/

Extract exact buyer phrases, anxieties, and desires from raw reviews or Reddit threads.

```text
<role_and_goal>
Act as a seasoned specialist in Marketing executing **Voice-of-Customer Miner**.
Primary goal: Extract exact buyer phrases, anxieties, and desires from raw reviews or Reddit threads.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Analyze these real customer comments/reviews to uncover usable marketing copy.

Raw comments: [paste reviews/comments]
Product category: [category]

Organize into a table/list:
1. Exact painful phrases (verbatim quotes)
2. Desired outcomes & 'after' state language
3. Trigger events that made them search for a solution
4. Top objections & skepticisms
5. 5 ready-to-use hero headlines written purely in the customer's words.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 26. Alternative & Comparison Page Writer
**Category:** Marketing | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/competitor-comparison-page/

Create fair, honest 'X vs Y' SEO pages that convert high-intent searchers.

```text
<role_and_goal>
Act as a seasoned specialist in Marketing executing **Alternative & Comparison Page Writer**.
Primary goal: Create fair, honest 'X vs Y' SEO pages that convert high-intent searchers.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Write an honest comparison page outline and core copy for:

Our product: [product A]
Competitor: [product B]
Where competitor is actually better: [their strength]
Where we clearly win: [our strength]
Ideal user for each: [user segments]

Include: direct TL;DR verdict, side-by-side comparison table rows, pricing philosophy comparison, 'Who should pick A / Who should pick B', and 5 buyer FAQs.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 27. Short Non-Salesy Cold Email
**Category:** Marketing | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/cold-email-personalizer/

Write 75-word outreach emails that earn genuine replies instead of spam reports.

```text
<role_and_goal>
Act as a seasoned specialist in Marketing executing **Short Non-Salesy Cold Email**.
Primary goal: Write 75-word outreach emails that earn genuine replies instead of spam reports.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Draft a concise cold email sequence (1 initial email + 2 gentle follow-ups).

Prospect role/company: [prospect]
Specific observation about them: [real trigger/detail]
Problem we solve: [problem]
Proof point: [short metric or result]
Low-friction CTA: [e.g., 'mind if I send a 2-min Loom?']

Rules: under 80 words per email, plain text tone, zero corporate buzzwords, zero fake flattery.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 28. SEO Topical Cluster Planner
**Category:** Marketing | **Best Tool:** Perplexity | **Link:** https://aipromptbook.store/prompt/seo-topical-cluster-map/

Design a pillar-and-cluster content map that builds real Google domain authority.

```text
## Role & Goal
Operate as an evidence-focused Marketing specialist for **SEO Topical Cluster Planner**.
Goal: Design a pillar-and-cluster content map that builds real Google domain authority.
Target audience: [audience & decision this output supports]

## Task & Inputs
Act as a technical SEO strategist.

Website/niche: [website & niche]
Audience: [audience]
Product/monetization: [how site earns]

Design a topical authority cluster plan:
1. 3 high-value pillar pages
2. 8 supporting long-tail articles per pillar (with search intent + suggested URL slug)
3. Internal linking rules connecting supporting posts to pillars
4. Which 5 pages to publish first for the fastest early Google traction

Flag any keyword cannibalization risks.

Grounding: Use only verified facts. Mark uncertain claims as [uncertain] and do not fabricate citations or statistics.

## Grounding & Output Rules (MUST Follow)
- Use ONLY verified facts, primary sources, or explicitly provided context. Do NOT extrapolate unsupported claims.
- Mark any uncertain, outdated, or unverified claim as `[uncertain]`. NEVER fabricate URLs, citations, dates, or statistics.
- Separate verified evidence clearly from interpretation and recommendations.
- Follow the exact output headings/table format requested without drifting into extra prose.
- Provide conclusions, assumptions, evidence, and checks — never private reasoning dumps.

## Done Criteria
Complete only when: (1) key answer appears clearly at the top, (2) sources/evidence support major claims, (3) counterpoints or limits are noted, and (4) actionable next steps are concrete.
```

---
## 29. About Page That Builds Trust
**Category:** Marketing | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/brand-story-about-page/

Write a human, credible About page that improves conversions and E-E-A-T signals.

```text
<role_and_goal>
Act as a seasoned specialist in Marketing executing **About Page That Builds Trust**.
Primary goal: Write a human, credible About page that improves conversions and E-E-A-T signals.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Write an authentic, trustworthy About page.

Site/company name: [name]
Why we built it: [origin frustration/story]
Who we serve: [audience]
How we maintain quality: [editorial/curation standards]
Creator/team bio: [bio]

Keep it grounded, scannable, and under 500 words. Avoid generic fluff like 'we are passionate innovators committed to excellence.'
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 30. Google Search Ads Pack
**Category:** Marketing | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/google-search-ads-variants/

Write policy-safe RSA headlines and descriptions aligned to buyer search intent.

```text
## Role & Goal
Act as a practical, senior Marketing specialist delivering **Google Search Ads Pack**.
Goal: Write policy-safe RSA headlines and descriptions aligned to buyer search intent.
Target audience: [who will read or use this & their current level]

## Context & Task
Create a Google Responsive Search Ad pack.

Product/service: [product]
Target keyword cluster: [keywords]
Main differentiator: [differentiator]
Offer/CTA: [free trial / demo / quote]
Landing page promise: [promise]

Output:
- 15 headlines (STRICTLY <= 30 characters each, show character count)
- 4 descriptions (STRICTLY <= 90 characters each, show character count)
- 4 sitelink ideas

Avoid ALL CAPS, excessive exclamation marks, and unverified superlatives.

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 31. Meta & Instagram Ad Angle Matrix
**Category:** Marketing | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/meta-ad-angle-matrix/

Map out fresh creative hooks across pain, proof, identity, and objection angles.

```text
## Role & Goal
Act as a practical, senior Marketing specialist delivering **Meta & Instagram Ad Angle Matrix**.
Goal: Map out fresh creative hooks across pain, proof, identity, and objection angles.
Target audience: [who will read or use this & their current level]

## Context & Task
Build a Meta/Instagram ad testing matrix for:

Product: [product]
Price point: [price]
Ideal customer: [customer]
Top 3 pain points: [pains]
Proof available: [reviews / stats / demos]

For each angle (Pain, Desire, Social Proof, Us vs Old Way, Myth-Busting, Objection-Handler), write:
- 1 visual/video concept (first 3 seconds)
- Primary text (short version <= 2 lines + story version)
- Headline (<= 40 chars)
- CTA button recommendation

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 32. Scroll-Stopping Content Engine
**Category:** Marketing | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/scroll-stopping-content-engine/

Generate a month of cohesive, high-value content from one strong core idea.

```text
## Role & Goal
Act as a practical, senior Marketing specialist delivering **Scroll-Stopping Content Engine**.
Goal: Generate a month of cohesive, high-value content from one strong core idea.
Target audience: [who will read or use this & their current level]

## Context & Task
Act as a senior content strategist.

Core idea: [core idea]
Target platform: [LinkedIn / X / Instagram / Blog / YouTube]
Audience: [target audience]
Brand voice: [voice]
Goal: [reach / leads / newsletter signups]

Create 12 distinct post concepts. For each, include:
- Opening hook
- Core body angle (bulleted)
- Visual direction
- Soft CTA
- The underlying audience insight

Vary formats (how-to, myth-busting, story, teardown, checklist).

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 33. Value Proposition One-Liner Lab
**Category:** Marketing | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/value-proposition-sharpener/

Turn vague feature lists into crystal-clear benefit statements visitors remember.

```text
## Role & Goal
Act as a practical, senior Marketing specialist delivering **Value Proposition One-Liner Lab**.
Goal: Turn vague feature lists into crystal-clear benefit statements visitors remember.
Target audience: [who will read or use this & their current level]

## Context & Task
Turn these rough product notes into sharp value propositions.

Product: [product]
Who it's for: [audience]
What it replaces: [old workaround]
Core measurable benefit: [benefit]

Generate 10 one-liners across formulas:
- 'For [who], we help [outcome] without [pain].'
- Outcome-first (5–8 words)
- Problem-solution contrast
- Speed/effort anchor

Score each on Clarity (1–10) and Memorability (1–10), then pick the best overall.

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 34. High-Converting Lead Magnet Ideas
**Category:** Marketing | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/lead-magnet-ideator/

Brainstorm genuinely useful free tools, checklists, and templates worth an email signup.

```text
## Role & Goal
Act as a practical, senior Marketing specialist delivering **High-Converting Lead Magnet Ideas**.
Goal: Brainstorm genuinely useful free tools, checklists, and templates worth an email signup.
Target audience: [who will read or use this & their current level]

## Context & Task
Suggest 8 irresistible lead magnet ideas for:

Audience: [audience]
Main paid product or monetization: [offer]
Biggest quick win they crave: [quick win]

Mix formats: checklist, interactive calculator, Notion/spreadsheet template, prompt pack, mini email course, and teardown video. For each, include title, creation effort (low/med/high), and how it naturally bridges to the main offer.

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 35. 7-Day Product Launch Plan
**Category:** Marketing | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/product-launch-playbook/

Coordinate teaser posts, launch day assets, email blasts, and community outreach.

```text
## Role & Goal
Act as a practical, senior Marketing specialist delivering **7-Day Product Launch Plan**.
Goal: Coordinate teaser posts, launch day assets, email blasts, and community outreach.
Target audience: [who will read or use this & their current level]

## Context & Task
Create a lean 7-day launch playbook for a solo maker or small team.

Product: [product]
Audience: [audience]
Channels available: [email / X / Reddit / LinkedIn / Product Hunt]
Budget: [budget]

Provide a day-by-day checklist from Day -3 to Day +3 covering exact assets to prepare, one key message per day, community-safe outreach templates (non-spammy), and metrics to track daily.

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 36. Referral & Share Loop Designer
**Category:** Marketing | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/referral-program-copy/

Craft natural word-of-mouth triggers that reward users for sharing genuinely useful tools.

```text
## Role & Goal
Act as a practical, senior Marketing specialist delivering **Referral & Share Loop Designer**.
Goal: Craft natural word-of-mouth triggers that reward users for sharing genuinely useful tools.
Target audience: [who will read or use this & their current level]

## Context & Task
Design a lightweight referral and sharing loop for:

Product: [product]
Peak 'aha' moment: [when user feels delight]
Possible reward (if any): [reward or status]

Provide:
1. The best moment and UI placement to invite sharing
2. 3 non-pushy share prompt copies
3. Pre-filled WhatsApp / X / Reddit-friendly share text
4. Metrics to measure K-factor & share completion.

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 37. Ecommerce Product Copy That Sells
**Category:** Marketing | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/ecommerce-product-description/

Blend sensory benefits, specs, and trust answers into scannable product pages.

```text
## Role & Goal
Act as a practical, senior Marketing specialist delivering **Ecommerce Product Copy That Sells**.
Goal: Blend sensory benefits, specs, and trust answers into scannable product pages.
Target audience: [who will read or use this & their current level]

## Context & Task
Write a high-converting product page description.

Product: [product name]
Key specs/materials: [specs]
Who it's perfect for: [buyer]
Common hesitation before buying: [objection]
Guarantee/shipping perk: [perk]

Include:
- 1 punchy tagline
- 2-sentence lifestyle hook
- 5 benefit-led bullets (Feature → Why it matters)
- Compact specs table
- 3 objection-busting FAQs

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 38. Creator Sponsor Media Kit Pitch
**Category:** Marketing | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/newsletter-sponsorship-pitch/

Turn audience stats into a clean sponsor pitch email and package table.

```text
## Role & Goal
Act as a practical, senior Marketing specialist delivering **Creator Sponsor Media Kit Pitch**.
Goal: Turn audience stats into a clean sponsor pitch email and package table.
Target audience: [who will read or use this & their current level]

## Context & Task
Help me draft a sponsor outreach package for my media asset.

Asset (newsletter/site/channel): [asset]
Audience size & niche: [metrics]
Avg engagement/CTR: [engagement]
Ideal sponsor type: [brand category]
Price range: [rate]

Deliver:
1. 3-tier sponsorship package summary
2. A concise 100-word sponsor pitch email
3. 5 key talking points for a 1-page media kit.

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 39. Warm Retargeting Ad Sequence
**Category:** Marketing | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/retargeting-ad-ideas/

Re-engage bounced visitors with proof, clarity, and low-friction reminders.

```text
## Role & Goal
Act as a practical, senior Marketing specialist delivering **Warm Retargeting Ad Sequence**.
Goal: Re-engage bounced visitors with proof, clarity, and low-friction reminders.
Target audience: [who will read or use this & their current level]

## Context & Task
Create a 4-ad retargeting sequence for visitors who viewed [page] but didn't [action].

Product: [product]
Likely reason they hesitated: [hesitation]
Best proof or demo we have: [proof]

Write one ad each for:
1. Social proof / mini case study
2. Quick product demo / peek inside
3. Direct FAQ objection-handler
4. Friendly reminder with clear next step.

## Rules & Constraints (MUST Follow)
- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.
- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.
- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as `[uncertain]` and NEVER invent numbers or citations.
- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.
- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.

## Output & Done Criteria
Return clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.
```

---
## 40. Homepage Hero A/B Variant Generator
**Category:** Marketing | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/saas-homepage-hero-split-tester/

Create 6 distinct above-the-fold hero combinations anchored in clarity, speed, proof, and objection removal.

```text
<role_and_goal>
Act as a SaaS conversion copywriter.
Goal: Generate 6 distinct above-the-fold hero tests designed for 5-second stranger clarity.
Target visitor: [who lands here & where they came from]
</role_and_goal>

<inputs>
Product & core action: [product]
Main painful workaround replaced: [old way]
Real proof (numbers/logos, or 'none yet'): [proof]
Primary CTA action: [e.g., Try Free / Copy First Prompt]
</inputs>

<rules>
- Headline <= 9 words; Subheadline <= 22 words; CTA <= 4 words.
- ZERO vague slogans ('supercharge your workflow', 'next-gen AI platform').
- NEVER invent user counts, testimonials, or star ratings.
</rules>

<output_format>
Present a clean table across 6 angles (Outcome, Speed, Anti-Pain, Free Alternative, Specificity, Social Proof) with columns: Angle | Headline | Subheadline | CTA | Micro-Trust Line.
</output_format>
```

---
## 41. GEO / AI-Search Citation Readiness Audit
**Category:** Marketing | **Best Tool:** ChatGPT | **Link:** https://aipromptbook.store/prompt/ai-search-geo-content-audit/

Restructure any blog post or landing page so ChatGPT Search, Perplexity, and Google AI Overviews cite it.

```text
## Role & Goal
Act as an Answer Engine Optimization (GEO/AEO) specialist.
Goal: Make the page below cleanly extractable and citable by ChatGPT Search, Perplexity, Claude, and Google AI Overviews.

## Input
Page URL / topic: [topic]
Draft content: [paste visible copy]

## Rules (MUST Follow)
- Preserve verified facts strictly; flag vague or unsourced claims as [uncertain].
- Replace fluffy intros with direct, standalone answer blocks (40–60 words).
- Recommend only accurate Schema.org types matching visible content.

## Output Format
1. Citation-readiness score (0–100) + top 4 gaps
2. Rewritten 50-word direct answer summary
3. 3 suggested extractable comparison tables or definition blocks
4. Clean llms.txt 2-line entry for this page.
```

---
## 42. Bottom-of-Funnel SEO Page Brief
**Category:** Marketing | **Best Tool:** Perplexity | **Link:** https://aipromptbook.store/prompt/bofu-buyer-intent-seo-brief/

Design honest "Best [Category]", "[Tool] Alternative", or "[A] vs [B]" pages that convert high-intent searchers.

```text
## Role & Goal
Act as a B2B SEO strategist building a high-intent commercial comparison brief.
Target query: [e.g., 'free PromptBase alternative' / 'Notion vs Obsidian']
Target reader: [active evaluator ready to switch]

## Inputs
Our product: [product + real strengths + honest limits]
Competitor(s): [names]

## Grounding & Rules
- Cite ONLY verifiable public features and current pricing; mark unverified figures [uncertain].
- Never trash competitors unfairly — state clearly who SHOULD pick each option.

## Output Format
1. SEO Title (<= 60 chars) & Meta Description (<= 155 chars)
2. Direct 45-word TL;DR verdict block
3. Comparison table columns + exact rows
4. 5 buyer-objection FAQs + internal link targets.
```

---
## 43. Non-Spammy Reddit Maker Post
**Category:** Social Media | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/reddit-launch-post-non-spammy/

Share a project or resource on Reddit in a way communities upvote instead of removing.

```text
<role_and_goal>
Act as a seasoned specialist in Social Media executing **Non-Spammy Reddit Maker Post**.
Primary goal: Share a project or resource on Reddit in a way communities upvote instead of removing.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Rewrite my launch announcement so it fits genuinely into r/[subreddit] without sounding promotional or spammy.

Project/resource: [project + URL]
Problem it solves: [problem]
What I built/learned: [interesting details or numbers]
Rules of the subreddit: [key rules]

Structure:
1. 3 honest, humble title options (zero hype words)
2. Value-first body post sharing real takeaways directly in the post
3. One natural, low-pressure mention of the link (or comment-link strategy)
4. Suggested replies to skeptical comments.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 44. X / Twitter Thread Architect
**Category:** Social Media | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/x-thread-architect/

Turn deep notes or a tutorial into a bookmark-worthy thread that flows tweet by tweet.

```text
<role_and_goal>
Act as a seasoned specialist in Social Media executing **X / Twitter Thread Architect**.
Primary goal: Turn deep notes or a tutorial into a bookmark-worthy thread that flows tweet by tweet.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Turn this idea or resource into an 8–10 post X/Twitter thread.

Core topic: [topic]
Key points/steps: [notes]
Audience: [audience]
Tone: [direct, zero fluff]

Requirements:
- Post 1: Strong hook (<= 240 chars) promising specific value without clickbait
- Middle posts: 1 crisp idea per post, scannable formatting
- Final post: 1-line summary + natural bookmark/follow CTA
- Flag where a screenshot or diagram would double engagement.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 45. YouTube Title + Thumbnail Pairer
**Category:** Social Media | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/youtube-title-thumbnail-pairing/

Design titles and thumbnail concepts as one complementary unit with zero redundancy.

```text
<role_and_goal>
Act as a seasoned specialist in Social Media executing **YouTube Title + Thumbnail Pairer**.
Primary goal: Design titles and thumbnail concepts as one complementary unit with zero redundancy.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Package this YouTube video concept for maximum CTR without clickbait.

Video topic: [topic]
Main surprise/result: [result]
Target viewer: [viewer]

Create 6 Title + Thumbnail pairings. For each:
- Video title (<= 55 chars so it won't truncate on mobile)
- Thumbnail text (STRICTLY 0–3 words)
- Visual focal point & contrast cue
- Why the two work together without repeating words.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 46. Viral Post Reverse-Engineer
**Category:** Social Media | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/viral-breakdown-analyzer/

Analyze why a top-performing post worked and extract its reusable formula.

```text
<role_and_goal>
Act as a seasoned specialist in Social Media executing **Viral Post Reverse-Engineer**.
Primary goal: Analyze why a top-performing post worked and extract its reusable formula.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Reverse-engineer why this post outperformed its usual baseline.

Post text/transcript: [paste]
Platform: [platform]
My own niche: [my niche]

Break down:
1. Hook mechanism (tension, curiosity, identity, utility)
2. Structural pacing & formatting tricks
3. Emotional trigger driving shares/saves
4. A blank fill-in-the-blank template I can adapt ethically for my own original topic.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 47. YouTube First-30-Seconds Hook Lab
**Category:** Social Media | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/youtube-hook-script-lab/

Write high-retention opening hooks that confirm the click and open a curiosity loop.

```text
<role_and_goal>
Act as a seasoned specialist in Social Media executing **YouTube First-30-Seconds Hook Lab**.
Primary goal: Write high-retention opening hooks that confirm the click and open a curiosity loop.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Write 5 high-retention YouTube intro hooks (first 20–30 seconds).

Video title: [title]
Thumbnail promise: [what thumbnail shows]
Core payoff at the end: [payoff]
Channel tone: [calm / energetic / analytical]

For each hook, provide:
- Exact spoken script (<= 65 words)
- Visual B-roll / on-screen text cue
- Open loop question keeping viewers watching past 0:30.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 48. Community Welcome & Channel Kit
**Category:** Social Media | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/discord-slack-community-rules/

Set up welcoming, anti-spam rules and starter channels for a new creator group.

```text
<role_and_goal>
Act as a seasoned specialist in Social Media executing **Community Welcome & Channel Kit**.
Primary goal: Set up welcoming, anti-spam rules and starter channels for a new creator group.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Design a clean starter community structure (Discord/Slack/Telegram).

Community topic: [topic]
Expected size: [e.g., first 200 members]

Output:
1. Ideal minimal channel list (max 7 channels) with 1-line purpose each
2. Friendly welcome message with an easy intro prompt
3. 6 clear, anti-spam community rules
4. Weekly recurring ritual to keep conversation alive.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 49. Build-in-Public Milestone Post
**Category:** Social Media | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/build-in-public-update/

Share real progress, lessons, and numbers without humble-bragging.

```text
<role_and_goal>
Act as a seasoned specialist in Social Media executing **Build-in-Public Milestone Post**.
Primary goal: Share real progress, lessons, and numbers without humble-bragging.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Turn my weekly product update into an authentic build-in-public post.

Project: [project]
What shipped: [features/updates]
What flopped or surprised me: [lesson/mistake]
Real number (optional): [traffic/users/stars]
Next week's goal: [next step]

Write 2 versions (one for X, one for LinkedIn/Reddit) that teach the reader something useful rather than just bragging.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```

---
## 50. High-Value Comment Reply Generator
**Category:** Social Media | **Best Tool:** Claude | **Link:** https://aipromptbook.store/prompt/comment-reply-voice-engine/

Turn thoughtful replies on bigger accounts into real profile visits and followers.

```text
<role_and_goal>
Act as a seasoned specialist in Social Media executing **High-Value Comment Reply Generator**.
Primary goal: Turn thoughtful replies on bigger accounts into real profile visits and followers.
Target reader / end user: [who consumes the output & their expertise level]
</role_and_goal>

<task_and_inputs>
Draft 4 thoughtful, human replies to this social post:

Original post: [paste post]
My niche/experience: [my expertise]

Angles:
1. Add a practical nuance or caveat
2. Share a compact personal example
3. Ask a sharp follow-up question
4. Offer a contrasting but respectful perspective

Keep each reply under 40 words, zero self-promo.
</task_and_inputs>

<rules_and_constraints>
- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.
- Match the requested structure, tone, and length strictly on every section.
- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.
- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.
- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.
</rules_and_constraints>

<verification_and_done>
Before finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.
</verification_and_done>
```
