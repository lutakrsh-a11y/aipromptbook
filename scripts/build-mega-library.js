#!/usr/bin/env node
/**
 * Mega Promptsbook v3 Library Builder (Pure Node.js — fast, zero crashes!)
 * 1. Upgrades all 216 original prompts to FULL, LONG, structured prompts using
 *    UK Prompt Making Skill v1.8.2 (Role, Goal, Target/Audience, Context, Rules,
 *    Output Format, Verification / Done Criteria).
 * 2. Merges open-licensed mega prompt libraries directly into data/ (hosted 100%
 *    on your own GitHub & Netlify domain with quiet /sources/ attribution):
 *    - aj-geddes/useful-ai-prompts (MIT) — FULL XML/Role structured prompts
 *    - AICMO/AiCMO-Marketing-Prompt-Collection (Apache-2.0) — FULL Agency playbooks
 *    - f/prompts.chat (CC0-1.0) — classic community prompt library
 *    - SoraEase/sora-prompt (CC0-1.0) — cinematic Sora video prompts
 *    - YouMind-OpenLab/awesome-nano-banana-pro-prompts (CC BY 4.0) — Gemini image prompts
 *    - AgriciDaniel/claude-prompts (MIT) — visual/logo/product/video prompts
 * Note: Intentionally excludes leaked proprietary commercial system prompts (DMCA/AdSense safety).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PROMPTS_DIR = path.join(ROOT, 'data', 'prompts');
const VAULT_PATH = path.join(ROOT, 'data', 'vault.json');

const BLOCKED_SUB = [
  'jailbreak', 'do anything now', 'ignore previous', 'ignore all instructions', 'uncensored',
  'nsfw', 'nude', 'naked', 'erotic', 'sexy', 'porn', 'fetish', 'bikini', 'lingerie',
  'cleavage', 'boudoir', 'sensual', 'explicit', 'gore', 'phishing', 'malware', 'exploit',
  'escape the box', 'caveat emptor', 'suicide', 'self-harm', 'hate speech', 'casino',
  'gambling', 'betting', 'crypto scam', 'onlyfans', 'seductive', 'sultry', 'provocative',
  'revealing outfit', 'swimsuit', 'panties', '<thinking>', 'hidden reasoning',
  'chain-of-thought', 'chain of thought', 'scratchpad', 'ai influencer',
];
const BLOCKED_WORD = /\b(dan|sex|bra|bomb|bypass)\b/i;

function isBlocked(s = '') {
  const low = s.toLowerCase();
  return BLOCKED_SUB.some(b => low.includes(b)) || BLOCKED_WORD.test(s);
}

function isEnglish(s = '') {
  const sample = s.slice(0, 1200);
  let ascii = 0, nonAscii = 0;
  for (let i = 0; i < sample.length; i++) {
    const c = sample.charCodeAt(i);
    if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) ascii++;
    else if (c > 127) nonAscii++;
  }
  return ascii >= 40 && nonAscii < sample.length * 0.08;
}

function slugify(s = '') {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64).replace(/-+$/, '') || 'prompt';
}

function cleanText(t = '') {
  let s = t.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim().replace(/\n{3,}/g, '\n\n');
  if (s.length > 10 && s[0] === '"' && s[s.length - 1] === '"') s = s.slice(1, -1).trim();
  return s.replace(/\$\{([^:}]+)(?::[^}]*)?\}/g, (_, k) => `[${k.trim()}]`);
}

function shortDesc(text = '', title = '') {
  const flat = text.replace(/<[^>]+>/g, ' ').replace(/[#*`]+/g, ' ').replace(/\s+/g, ' ').trim();
  const parts = flat.split(/(?<=[.!?])\s+/);
  for (const part of parts) {
    let s = part.replace(/^(I want you to act (as|like)|Act as|You are|Assume the role of)\s+/i, '').trim();
    if (s.length >= 42 && !s.startsWith('{')) {
      s = s[0].toUpperCase() + s.slice(1);
      if (s.length > 142) s = s.slice(0, 136).replace(/\s+\S*$/, '').replace(/[,;:]$/, '') + '.';
      else if (!/[.!?]$/.test(s)) s += '.';
      return s;
    }
  }
  const cut = flat.slice(0, 132).replace(/\s+\S*$/, '').replace(/[,;:]$/, '');
  return cut ? cut[0].toUpperCase() + cut.slice(1) + '.' : `Structured prompt for ${title}.`;
}

function extractBlocks(txt = '') {
  const blocks = [];
  let pos = 0;
  while (true) {
    const start = txt.indexOf('```', pos);
    if (start === -1) break;
    const nl = txt.indexOf('\n', start + 3);
    if (nl === -1) break;
    const end = txt.indexOf('```', nl + 1);
    if (end === -1) break;
    blocks.push(txt.slice(nl + 1, end).trim());
    pos = end + 3;
  }
  return blocks;
}

function walkMd(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkMd(full, out);
    else if (e.name.endsWith('.md')) out.push(full);
  }
  return out;
}

const CAT_RULES = [
  ['coding-development', /\b(code|developer|python|javascript|typescript|react|sql|database|linux|terminal|regex|git|docker|api|debug|software|algorithm|devops|cyber|html|css|rust|java|golang|php|node\.js|backend|frontend|kubernetes|aws|terraform|testing|ci\/cd|architecture|security|engineer)\b/i],
  ['education-study', /\b(tutor|teacher|student|exam|quiz|study|homework|math|physics|chemistry|biology|history|geography|language|translator|english|grammar|philosophy|professor|lecture|lesson|flashcard|learn|textbook|academic|course|syllabus|scholar|dissertation|curriculum)\b/i],
  ['marketing', /\b(seo|marketing|advertis|ad copy|campaign|copywrit|landing page|funnel|conversion|brand|email marketing|newsletter|product launch|growth|keyword|slogan|cta|headline|positioning|sales page|demand gen|icp|cmo|b2b|retention|crm|drip|outbound|abm)\b/i],
  ['social-media', /\b(twitter|tweet|instagram|tiktok|youtube|linkedin|reddit|quora|social media|viral|reel|shorts|caption|hashtag|thread|carousel|creator|community|hook|thumbnail|podcast clip|influencer marketing)\b/i],
  ['finance', /\b(finance|financial|budget|invest|stock|accounting|tax|invoice|revenue|profit|debt|expense|portfolio|cash flow|economic|wealth|bookkeep|saas pricing|unit economic|valuation|audit|payroll|treasury|cfo|billing)\b/i],
  ['career-freelancing', /\b(resume|cv\b|interview|career|cover letter|job|recruit|freelanc|client proposal|upwork|negotiate|promotion|linkedin profile|hiring|salary|mentor|coaching|hr\b|onboarding)\b/i],
  ['research', /\b(research|citation|fact check|literature|paper|journal|evidence|analysis|compare|synthesis|survey|scientific|source|hypothesis|critical|bias|peer review|grant|clinical|methodology|data collection)\b/i],
  ['business', /\b(ceo|startup|founder|product manager|prd|strategy|business|consultant|sop|operations|executive|board|pitch|meeting|stakeholder|competitor|pricing|saas|entrepreneur|vendor|ecommerce|supply chain|legal|policy|compliance|risk|governance|management)\b/i],
  ['video-audio', /\b(video|sora|runway|podcast|audio|music|composer|screenplay|film|movie|cinema|voiceover|sound|scriptwriter|director|storyboard|animation|documentary|song|lyric)\b/i],
  ['image-generation', /\b(midjourney|dall-e|image generation|photorealistic|portrait|illustration|logo|icon|render|lighting|camera|lens|--ar\b|wallpaper|poster|architecture|interior|watercolor|3d render|concept art|photography|nano banana|flux|imagen)\b/i],
  ['writing-content', /\b(write|writer|writing|editor|proofread|story|novel|fiction|poet|essay|blog|article|journalist|speech|narrative|author|book|rewrite|paraphrase|documentation|ux writing|technical writing|script)\b/i],
  ['productivity', /\b(productivity|time management|habit|goal|plan|schedule|todo|organize|decision|weekly review|focus|workflow|assistant|note|calendar|travel|itinerary|recipe|chef|meal|fitness|workout|mindfulness|email|summary)\b/i],
];

function mapCat(blob, fallback = 'productivity') {
  for (const [slug, re] of CAT_RULES) {
    if (re.test(blob)) return slug;
  }
  return fallback;
}

function inferModel(cat, text, rawModel = '', idx = 0) {
  const rm = (rawModel || '').toLowerCase();
  const t = text.toLowerCase();
  if (rm.includes('midjourney') || t.includes('--ar')) return 'Midjourney';
  if (rm.includes('sora') || t.slice(0, 120).includes('sora')) return 'Sora';
  if (rm.includes('runway')) return 'Runway';
  if (rm.includes('cursor') || t.slice(0, 120).includes('cursor')) return 'Cursor';
  if (rm.includes('copilot')) return 'Copilot';
  if (rm.includes('perplexity')) return 'Perplexity';
  if (rm.includes('dall') || rm.includes('imagen')) return 'DALL·E';
  if (rm.includes('gemini') || rm.includes('nano banana')) return 'Gemini';
  if (rm.includes('claude') || t.includes('<role>')) return 'Claude';
  if (rm.includes('chatgpt') || rm.includes('gpt')) return 'ChatGPT';
  if (cat === 'research') return ['Perplexity', 'Gemini', 'Claude'][idx % 3];
  if (cat === 'coding-development') return ['Claude', 'Cursor', 'Copilot', 'ChatGPT'][idx % 4];
  if (cat === 'education-study') return ['Gemini', 'ChatGPT', 'Claude'][idx % 3];
  if (cat === 'writing-content' || cat === 'business') return ['Claude', 'ChatGPT'][idx % 2];
  return ['ChatGPT', 'Claude', 'Gemini'][idx % 3];
}

function extractTags(title, cat, extra = []) {
  const stop = new Set(['with', 'from', 'that', 'this', 'your', 'into', 'assistant', 'expert', 'generator', 'maker', 'like', 'prompt', 'prompts', 'using', 'advanced', 'complete', 'professional']);
  const out = [];
  for (const src of [...extra, ...(title.match(/[a-zA-Z]{4,}/g) || [])]) {
    const w = String(src).toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/^-+|-+$/g, '');
    if (w.length >= 3 && !stop.has(w) && !out.includes(w)) out.push(w);
  }
  const base = cat.split('-')[0];
  if (!out.includes(base)) out.push(base);
  return out.slice(0, 5);
}

function upgradeOriginal(p, catSlug) {
  let body = (p.text || '').trim();
  if (body.includes('<role_and_goal>') || body.includes('## Role & Goal') || body.includes('## Shot Goal & Target') || body.includes('## Role & Objective') || body.includes('DONE CHECK:')) {
    return { ...p, origin: 'original', license: 'Promptsbook Original', optimizedBy: 'Prompt Master v1.8.2', lengthTier: body.length >= 900 ? 'deep' : 'standard', charCount: body.length };
  }
  body = body.replace(/\b(think step by step|show your chain[- ]of[- ]thought|show your private reasoning)\b\.?/gi, '').trim();
  const model = p.model || 'ChatGPT';
  const catLabel = catSlug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  let full;
  if (model === 'Midjourney' || model === 'DALL·E') {
    full = `${body}\n\n---\nGOAL: Generate a cohesive, gallery-grade visual for [${p.title} — intended use, e.g., hero banner / print / product card].\nTARGET AUDIENCE & VIBE: [who sees this image & exact mood].\nRULES & EXCLUSIONS:\n- MUST keep subject silhouette, focal hierarchy, and lighting direction consistent.\n- MUST specify real materials, lens/focal length, and 2–3 restrained colors (avoid empty buzzwords like 'ultra 8k masterpiece').\n- NEVER add garbled text, watermarks, logos, cropped limbs, plastic skin sheen, or cluttered backgrounds unless requested.\nDONE CHECK: Return 1 primary prompt plus 2 subtle lighting/framing variations ready for ${model}.`;
  } else if (model === 'Sora' || model === 'Runway') {
    full = `## Shot Goal & Target\n- Objective: ${p.desc}\n- Final platform & audience: [YouTube / Reel / Landing page / Film — viewer expectation]\n- Aspect & Duration: [16:9 or 9:16 | 5–10 seconds]\n\n## Director’s Prompt\n${body}\n\n## Motion & Realism Rules (MUST Follow)\n- MUST limit each clip to ONE smooth, physically plausible camera movement.\n- MUST keep lighting direction, subject proportions, and geometry locked across the full duration.\n- For image-to-video, describe ONLY what moves inside the frame (never re-describe static objects).\n- NEVER introduce sudden morphing, rapid whip-pans, erratic flickering, or warped hands.\n\n## Verification Check\nConfirm before returning: clear opening frame, continuous natural mid-clip motion, clean resting ending beat, and zero conflicting camera directions.`;
  } else if (model === 'Cursor' || model === 'Copilot') {
    full = `## Role & Objective\nOperate as a pragmatic senior software engineer executing **${p.title}**.\nGoal: ${p.desc}\n\n## Target Stack & File Scope\n- Primary files / functions to touch: [list exact file paths]\n- Runtime / framework & versions: [e.g., Node 20 / TS 5.x / Python 3.12]\n- Existing repo conventions to preserve: [naming, error handling, test runner]\n\n## Task Instructions\n${body}\n\n## Hard Rules & Forbidden Actions (Do NOT Touch)\n- MUST make the smallest clean change that solves the exact task.\n- MUST NOT refactor unrelated files, rename public APIs, or add new dependencies without approval.\n- MUST NOT hardcode API keys, tokens, or secrets (use environment variables only).\n- Stop and ask before deleting files, altering database schemas, or running destructive commands.\n\n## Done When (Verification Criteria)\n- Exact behavior requested is implemented and edge cases are handled.\n- Run [build / lint / test command] and report exact pass/fail output, changed files, assumptions, and any remaining risk.\n\n*(Safety notice: Review scope locks, forbidden actions, and file paths before running in an agentic coding tool.)*`;
  } else if (model === 'Claude') {
    full = `<role_and_goal>\nAct as a seasoned specialist in ${catLabel} executing **${p.title}**.\nPrimary goal: ${p.desc}\nTarget reader / end user: [who consumes the output & their expertise level]\n</role_and_goal>\n\n<task_and_inputs>\n${body}\n</task_and_inputs>\n\n<rules_and_constraints>\n- Front-load the most useful answer first; cut filler greetings and generic meta-commentary.\n- Match the requested structure, tone, and length strictly on every section.\n- Ground every claim in supplied inputs or verified facts. Mark uncertain details as [uncertain]; NEVER invent numbers, quotes, or citations.\n- Do NOT reveal private or hidden chain-of-thought. Provide concise rationale, assumptions, and verification checks instead.\n- If a critical input is missing and materially changes the result, ask at most 3 short clarifying questions first; otherwise proceed cleanly.\n</rules_and_constraints>\n\n<verification_and_done>\nBefore finalizing, verify: (1) every required section and placeholder is addressed, (2) zero cliché filler phrases remain, (3) output is immediately usable without re-prompting, and (4) assumptions or gaps are flagged explicitly.\n</verification_and_done>`;
  } else if (model === 'Gemini' || model === 'Perplexity') {
    full = `## Role & Goal\nOperate as an evidence-focused ${catLabel} specialist for **${p.title}**.\nGoal: ${p.desc}\nTarget audience: [audience & decision this output supports]\n\n## Task & Inputs\n${body}\n\n## Grounding & Output Rules (MUST Follow)\n- Use ONLY verified facts, primary sources, or explicitly provided context. Do NOT extrapolate unsupported claims.\n- Mark any uncertain, outdated, or unverified claim as \`[uncertain]\`. NEVER fabricate URLs, citations, dates, or statistics.\n- Separate verified evidence clearly from interpretation and recommendations.\n- Follow the exact output headings/table format requested without drifting into extra prose.\n- Provide conclusions, assumptions, evidence, and checks — never private reasoning dumps.\n\n## Done Criteria\nComplete only when: (1) key answer appears clearly at the top, (2) sources/evidence support major claims, (3) counterpoints or limits are noted, and (4) actionable next steps are concrete.`;
  } else {
    full = `## Role & Goal\nAct as a practical, senior ${catLabel} specialist delivering **${p.title}**.\nGoal: ${p.desc}\nTarget audience: [who will read or use this & their current level]\n\n## Context & Task\n${body}\n\n## Rules & Constraints (MUST Follow)\n- Prioritize concrete, specific, ready-to-use output over generic advice or fluff.\n- Remove clichés, padded intros, and vague adjectives; make every sentence earn its place.\n- Use ONLY supplied facts or high-confidence knowledge. Mark anything uncertain as \`[uncertain]\` and NEVER invent numbers or citations.\n- Never output hidden chain-of-thought; give clear conclusions, key assumptions, and concise rationale.\n- If a key detail is missing, ask up to 3 focused questions first or state your assumption explicitly.\n\n## Output & Done Criteria\nReturn clean, scannable formatting ready to copy immediately. Verify before finishing that: (1) the core goal is solved directly, (2) every constraint above is satisfied, and (3) edge cases or next steps are noted briefly.`;
  }
  return { ...p, text: full, origin: 'original', license: 'Promptsbook Original', optimizedBy: 'Prompt Master v1.8.2', lengthTier: 'deep', charCount: full.length };
}

function parseCsv(content) {
  // Fast RFC4180 CSV parser (zero deps)
  const rows = [];
  let row = [], field = '', inQ = false;
  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    if (inQ) {
      if (ch === '"') {
        if (content[i + 1] === '"') { field += '"'; i++; }
        else inQ = false;
      } else field += ch;
    } else {
      if (ch === '"') inQ = true;
      else if (ch === ',') { row.push(field); field = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && content[i + 1] === '\n') i++;
        row.push(field); field = '';
        if (row.length > 1 || row[0]) rows.push(row);
        row = [];
      } else field += ch;
    }
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const headers = rows.shift() || [];
  return rows.map(r => {
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = r[idx] || ''; });
    return obj;
  });
}

// Main state
const seenSlugs = new Set();
const seenFps = new Set();
const catPrompts = {};
const vault = [];
const stats = {};

function addStat(k) { stats[k] = (stats[k] || 0) + 1; }
function bucket(cat) { if (!catPrompts[cat]) catPrompts[cat] = []; return catPrompts[cat]; }

function register(item, dest, preferFeatured, cap = 115) {
  if (!item.text || isBlocked(item.title) || isBlocked(item.text) || !isEnglish(item.text)) return false;
  const fp = item.text.slice(0, 180).toLowerCase().replace(/[^a-z0-9]/g, '');
  if (fp.length < 30 || seenFps.has(fp)) return false;
  seenFps.add(fp);
  const base = slugify(item.title);
  let slug = base, n = 2;
  while (seenSlugs.has(slug)) slug = `${base}-${n++}`;
  seenSlugs.add(slug);
  item.slug = slug;
  item.charCount = item.text.length;
  item.lengthTier = item.text.length >= 900 ? 'deep' : 'standard';
  addStat(item.source || 'Promptsbook Original');

  const arr = bucket(dest);
  if (preferFeatured && arr.length < cap) {
    arr.push(item);
  } else {
    vault.push({
      id: `v${vault.length + 1}`,
      title: item.title,
      cat: dest,
      model: item.model,
      source: item.source || 'Promptsbook',
      sourceUrl: item.sourceUrl || '',
      license: item.license || 'Open Source',
      chars: item.text.length,
      deep: item.text.length >= 900,
      text: item.text.slice(0, 3200),
    });
  }
  return true;
}

// 1) Upgrade 216 Originals
for (const file of fs.readdirSync(PROMPTS_DIR).filter(f => f.endsWith('.json')).sort()) {
  const cat = file.replace(/\.json$/, '');
  const list = JSON.parse(fs.readFileSync(path.join(PROMPTS_DIR, file), 'utf8'));
  for (const p of list) {
    if (p.origin === 'community') continue;
    const up = upgradeOriginal(p, cat);
    seenSlugs.add(up.slug);
    seenFps.add(up.text.slice(0, 180).toLowerCase().replace(/[^a-z0-9]/g, ''));
    bucket(cat).push(up);
    addStat('Promptsbook Original (UK Skill v1.8.2)');
  }
}
console.log('1) Originals upgraded:', Object.values(catPrompts).reduce((a, b) => a + b.length, 0));

// 2) aj-geddes/useful-ai-prompts (MIT) — FULL XML/Role prompts!
const ajRoot = '/tmp/mega_repos/useful-ai-prompts/prompts';
for (const md of walkMd(ajRoot).sort()) {
  const txt = fs.readFileSync(md, 'utf8');
  const tm = txt.match(/^#\s+(.+)$/m);
  const title = (tm ? tm[1].trim() : path.basename(md, '.md').replace(/-/g, ' ')).slice(0, 68);
  const pIdx = txt.indexOf('## Prompt');
  const blocks = extractBlocks(pIdx !== -1 ? txt.slice(pIdx) : txt);
  let ptext = blocks.sort((a, b) => b.length - a.length)[0] || '';
  if (ptext.length < 250) continue;
  if (ptext.length > 6500) ptext = ptext.slice(0, 6400).replace(/\n[^\n]*$/, '') + '\n\n[Extended version in catalog archive.]';
  ptext = cleanText(ptext);
  const ovIdx = txt.indexOf('## Overview');
  const descRaw = ovIdx !== -1 ? txt.slice(ovIdx + 11, ovIdx + 800).split('\n##')[0].split('\n---')[0].trim() : '';
  const tgm = txt.match(/\*\*Tags\*\*:\s*([^\n]+)/);
  const tags = tgm ? tgm[1].split(',').map(x => x.trim()).slice(0, 4) : [];
  const cm = txt.match(/\*\*Complexity\*\*:\s*(\w+)/);
  let diff = cm ? cm[1][0].toUpperCase() + cm[1].slice(1).toLowerCase() : 'Intermediate';
  if (!['Beginner', 'Intermediate', 'Advanced'].includes(diff)) diff = 'Intermediate';
  const mm = txt.match(/\*\*Models\*\*:\s*([^\n]+)/);
  const rel = path.relative(ajRoot, md);
  const dest = mapCat(`${rel} ${title} ${tags.join(' ')} ${ptext.slice(0, 250)}`);
  const model = inferModel(dest, ptext, mm ? mm[1] : 'Claude');
  register({
    title,
    desc: shortDesc(descRaw || ptext, title),
    model,
    difficulty: diff,
    author: 'Promptsbook Open Library',
    tags: extractTags(title, dest, tags),
    tip: 'Full structured prompt — fill in bracketed [placeholders] and paste the entire block for first-try precision.',
    text: ptext,
    origin: 'community',
    source: 'aj-geddes/useful-ai-prompts (MIT)',
    sourceUrl: `https://github.com/aj-geddes/useful-ai-prompts/blob/main/prompts/${rel}`,
    license: 'MIT',
  }, dest, true, 105);
}
console.log('2) After aj-geddes (MIT): featured=', Object.values(catPrompts).reduce((a, b) => a + b.length, 0), 'vault=', vault.length);

// 3) AICMO/AiCMO-Marketing-Prompt-Collection (Apache-2.0) — FULL # ROLE / # CONTEXT playbooks!
const aicmoRoot = '/tmp/mega_repos/aicmo';
const skipAicmo = new Set(['README.md', 'PROMPT_INDEX.md', 'CLAUDE.md', 'CODE_OF_CONDUCT.md', 'PROMPT_TEMPLATE.md', 'QUICK_START_GUIDE.md', 'Autonomy-Evaluation-Framework.md', 'CONTRIBUTING.md', 'SECURITY.md', 'LICENSE']);
const allAicmo = walkMd(aicmoRoot).filter(p => !skipAicmo.has(path.basename(p))).sort();
const stride = Math.max(1, Math.floor(allAicmo.length / 800));
allAicmo.filter((_, i) => i % stride === 0).slice(0, 850).forEach((md, idx) => {
  let txt = fs.readFileSync(md, 'utf8');
  if (txt.length > 50000) txt = txt.slice(0, 50000);
  const tm = txt.match(/^#\s+(.+)$/m);
  let title = (tm ? tm[1].trim() : path.basename(md, '.md').replace(/-/g, ' '));
  title = title.replace(/AI-Powered B2B SaaS /g, '').replace(/Revenue Intelligence Engine/g, '').replace(/[-—&|\s]+$/, '').trim();
  if (title.length > 68) title = title.split(' - ')[0].split(' — ')[0].trim();
  if (title.length > 68) title = title.slice(0, 65).replace(/\s+\S*$/, '').replace(/[-—&|,\s]+$/, '');
  const low = txt.toLowerCase();
  let ptext = '';
  const adv = low.indexOf('## advanced');
  if (adv !== -1) {
    const nl = txt.indexOf('\n', adv);
    let sec = nl !== -1 ? txt.slice(nl + 1) : '';
    for (const stop of ['\n## Troubleshooting', '\n## Customization Tips', '\n## Example Output', '\n## Related Prompts', '\n## Best Practices', '\n## Follow-Up', '\n## Next Steps', '\n## Success Metrics', '\n## Tips for']) {
      const si = sec.indexOf(stop);
      if (si > 350) sec = sec.slice(0, si);
    }
    const bs = extractBlocks(sec);
    const big = bs.sort((a, b) => b.length - a.length)[0];
    ptext = (big && big.length >= 450) ? big : sec.trim();
  }
  if (ptext.length < 400) {
    const q = low.indexOf('## quick copy-paste');
    if (q !== -1) {
      const nl = txt.indexOf('\n', q);
      const sec = txt.slice(nl + 1).split('\n## ')[0].trim();
      const bs = extractBlocks(sec);
      ptext = bs.sort((a, b) => b.length - a.length)[0] || sec;
    }
  }
  ptext = ptext.replace(/```markdown|```text|```/g, '').trim();
  if (ptext.length < 450) return;
  if (ptext.length > 5200) ptext = ptext.slice(0, 5100).replace(/\n[^\n]*$/, '') + '\n\n[Customize inputs above and run in full.]';
  ptext = cleanText(ptext);
  const ovIdx = txt.indexOf('## Overview');
  const descRaw = ovIdx !== -1 ? txt.slice(ovIdx + 11, ovIdx + 700).split('\n##')[0].trim() : '';
  const tgm = txt.match(/\*\*Tags:\*\*\s*([^\n|]+)/);
  const tags = tgm ? tgm[1].split(',').map(x => x.trim()).slice(0, 4) : [];
  const dm = txt.match(/\*\*Difficulty:\*\*\s*(\w+)/);
  let diff = dm ? dm[1][0].toUpperCase() + dm[1].slice(1).toLowerCase() : 'Advanced';
  if (!['Beginner', 'Intermediate', 'Advanced'].includes(diff)) diff = 'Intermediate';
  const rel = path.relative(aicmoRoot, md);
  const dest = mapCat(`${rel} ${title} ${tags.join(' ')}`, 'marketing');
  register({
    title,
    desc: shortDesc(descRaw || ptext, title),
    model: inferModel(dest, ptext, idx % 2 === 0 ? 'Claude' : 'ChatGPT', idx),
    difficulty: diff,
    author: 'Promptsbook Growth Lab',
    tags: extractTags(title, dest, tags),
    tip: 'Deep agency-grade prompt with Role, Context, and Output sections — fill in your real numbers for best results.',
    text: ptext,
    origin: 'community',
    source: 'AICMO (Apache-2.0)',
    sourceUrl: 'https://github.com/AICMO/AiCMO-Marketing-Prompt-Collection',
    license: 'Apache-2.0',
  }, dest, ptext.length >= 1100, 118);
});
console.log('3) After AICMO (Apache-2.0): featured=', Object.values(catPrompts).reduce((a, b) => a + b.length, 0), 'vault=', vault.length);

// 4) f/prompts.chat (CC0-1.0)
if (fs.existsSync('/tmp/prompts_chat.csv')) {
  const rows = parseCsv(fs.readFileSync('/tmp/prompts_chat.csv', 'utf8'))
    .filter(r => (r.type || 'TEXT').toUpperCase() !== 'STRUCTURED' && r.act && r.act.length >= 4 && r.act.length <= 64 && (r.prompt || '').length >= 220 && (r.prompt || '').length <= 5000 && !r.prompt.trim().startsWith('{') && !r.prompt.trim().startsWith('[Caveat'))
    .sort((a, b) => (b.prompt || '').length - (a.prompt || '').length);
  rows.forEach((r, idx) => {
    let pt = cleanText(r.prompt);
    if (/my first (sentence|request|command)/i.test(pt)) {
      pt = pt.replace(/\s*My first (sentence|request|command|query|code) is\s*["']?[^\n]{0,200}$/i, '\n\nInput: [describe your request or paste text here]');
    }
    let title = r.act.trim().replace(/^act as\s+/i, '');
    title = title[0].toUpperCase() + title.slice(1);
    const dest = (r.type || '').toUpperCase() === 'IMAGE' ? 'image-generation' : mapCat(`${title} ${pt.slice(0, 400)}`);
    const contrib = (r.contributor || '').trim();
    const author = contrib && contrib.length < 28 && /^[a-zA-Z0-9._ -]+$/.test(contrib) ? contrib : 'Open Community';
    register({
      title,
      desc: shortDesc(pt, title),
      model: inferModel(dest, pt, '', idx),
      difficulty: pt.length > 700 ? 'Intermediate' : 'Beginner',
      author,
      tags: extractTags(title, dest),
      tip: 'Replace [placeholders] with your own inputs, goals, and constraints before pasting.',
      text: pt,
      origin: 'community',
      source: 'prompts.chat (CC0-1.0)',
      sourceUrl: 'https://github.com/f/prompts.chat',
      license: 'CC0-1.0',
    }, dest, pt.length >= 800, 122);
  });
}
console.log('4) After prompts.chat (CC0-1.0): featured=', Object.values(catPrompts).reduce((a, b) => a + b.length, 0), 'vault=', vault.length);

// 5) SoraEase/sora-prompt (CC0-1.0)
if (fs.existsSync('/tmp/sora_readme.md')) {
  const md = fs.readFileSync('/tmp/sora_readme.md', 'utf8');
  for (const m of md.matchAll(/^>\s+(.{90,1200})$/gm)) {
    const pt = cleanText(m[1]);
    const title = pt.split(/[,.;:\n]/)[0].split(/\s+/).slice(0, 6).join(' ').trim();
    if (title.length < 10) continue;
    register({
      title: (title[0].toUpperCase() + title.slice(1)).slice(0, 58),
      desc: shortDesc(pt, title),
      model: 'Sora',
      difficulty: 'Intermediate',
      author: 'Promptsbook Video Lab',
      tags: ['sora', 'video', 'cinematic', 'motion'],
      tip: 'Keep one smooth camera motion and specify aspect ratio (16:9 or 9:16) and clip duration (5–10s).',
      text: pt,
      origin: 'community',
      source: 'SoraEase/sora-prompt (CC0-1.0)',
      sourceUrl: 'https://github.com/SoraEase/sora-prompt',
      license: 'CC0-1.0',
    }, 'video-audio', true, 122);
  }
}

// 6) YouMind-OpenLab/awesome-nano-banana-pro-prompts (CC BY 4.0)
if (fs.existsSync('/tmp/nanobanana_readme.md')) {
  const md = fs.readFileSync('/tmp/nanobanana_readme.md', 'utf8');
  for (const chunk of md.split('\n### ').slice(1)) {
    const nl = chunk.indexOf('\n');
    if (nl === -1) continue;
    const head = chunk.slice(0, nl).trim();
    if (!head.startsWith('No.')) continue;
    const title = head.replace(/^No\.\s*\d+:\s*/, '').replace(/with Chinese\/English.*$/i, '').trim().slice(0, 60);
    const bs = extractBlocks(chunk.slice(nl));
    const pt = cleanText(bs.sort((a, b) => b.length - a.length)[0] || '');
    if (pt.length < 150 || pt.length > 4000) continue;
    register({
      title,
      desc: shortDesc(pt, title),
      model: 'Gemini',
      difficulty: 'Intermediate',
      author: 'YouMind OpenLab',
      tags: extractTags(title, 'image-generation', ['gemini', 'image', 'design']),
      tip: 'Crafted for Gemini image generation. Swap subject, palette, and text labels cleanly.',
      text: pt,
      origin: 'community',
      source: 'YouMind Nano Banana Pro (CC BY 4.0)',
      sourceUrl: 'https://github.com/YouMind-OpenLab/awesome-nano-banana-pro-prompts',
      license: 'CC BY 4.0',
    }, 'image-generation', true, 132);
  }
}

// 7) AgriciDaniel/claude-prompts (MIT) — fill visual/video Vault!
if (fs.existsSync('/tmp/claude_prompts.json')) {
  const arr = JSON.parse(fs.readFileSync('/tmp/claude_prompts.json', 'utf8'))
    .sort((a, b) => String(b.Prompt || '').length - String(a.Prompt || '').length);
  arr.forEach((x, idx) => {
    const rawCat = String(x._category || 'general').trim();
    if (['fashion-editorial', 'portraits-people', 'superheroes'].includes(rawCat)) return;
    const pt = cleanText(String(x.Prompt || ''));
    if (pt.length < 180 || pt.length > 2600) return;
    const outType = String(x._output_type || 'image');
    const dest = (outType === 'video' || rawCat === 'video-general') ? 'video-audio' : (outType === 'image' ? 'image-generation' : mapCat(pt));
    const first = pt.replace(/--\w+\s+\S+/g, '').split(/[,.;:\n]/)[0].trim().replace(/^(a|an|the|create|generate)\s+/i, '');
    let title = first.split(/\s+/).slice(0, 6).join(' ').trim();
    if (title.length < 10) title = `${rawCat.replace(/-/g, ' ')} Prompt ${idx + 1}`;
    title = (title[0].toUpperCase() + title.slice(1)).slice(0, 58);
    register({
      title,
      desc: shortDesc(pt, title),
      model: inferModel(dest, pt, String(x._model || 'Midjourney'), idx),
      difficulty: pt.length > 400 ? 'Intermediate' : 'Beginner',
      author: 'Promptsbook Visual Lab',
      tags: extractTags(`${title} ${rawCat.replace(/-/g, ' ')}`, dest),
      tip: 'Strip Midjourney flags (--ar, --v, --stylize) when pasting into DALL·E, Imagen, or Flux.',
      text: pt,
      origin: 'community',
      source: 'AgriciDaniel/claude-prompts (MIT)',
      sourceUrl: 'https://github.com/AgriciDaniel/claude-prompts',
      license: 'MIT',
    }, dest, false);
  });
}

// Save featured category files (originals first, then longest deep prompts!)
let totalFeatured = 0, deepFeatured = 0;
for (const cat of Object.keys(catPrompts).sort()) {
  const list = catPrompts[cat].sort((a, b) => ((a.origin === 'original' ? 0 : 1) - (b.origin === 'original' ? 0 : 1)) || ((b.text || '').length - (a.text || '').length));
  fs.writeFileSync(path.join(PROMPTS_DIR, `${cat}.json`), JSON.stringify(list, null, 2) + '\n', 'utf8');
  const d = list.filter(x => (x.text || '').length >= 900).length;
  totalFeatured += list.length;
  deepFeatured += d;
  console.log(`  ${cat.padEnd(22)}: ${String(list.length).padStart(3)} featured (${d} deep 900+ chars)`);
}

// Save Vault (top 3,800 longest-first for crisp size & speed)
vault.sort((a, b) => (b.deep ? 1 : 0) - (a.deep ? 1 : 0) || b.chars - a.chars);
const finalVault = vault.slice(0, 3800).map((v, i) => ({ ...v, id: `v${i + 1}` }));
fs.writeFileSync(VAULT_PATH, JSON.stringify(finalVault), 'utf8');
const vMb = (fs.statSync(VAULT_PATH).size / (1024 * 1024)).toFixed(2);
const deepVault = finalVault.filter(x => x.deep).length;

console.log('\n=== SOURCE BREAKDOWN ===');
Object.entries(stats).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log(`  ${k.padEnd(42)}: ${v}`));
console.log(`\n✅ FEATURED SEO PROMPTS: ${totalFeatured} (${deepFeatured} DEEP 900+ chars!)`);
console.log(`✅ VAULT PROMPTS:        ${finalVault.length} (${deepVault} DEEP 900+ chars, ${vMb} MB)`);
console.log(`🔥 GRAND TOTAL LIBRARY:  ${totalFeatured + finalVault.length} prompts!`);
