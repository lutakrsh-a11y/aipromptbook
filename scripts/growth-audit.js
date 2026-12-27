#!/usr/bin/env node
/** Automated Growth Intelligence & Content Quality Audit (Missions 20, 25, 49) */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const cats = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/categories.json'), 'utf8'));

let totalPrompts = 0;
let thinDesc = [];
let lowScore = [];
let dupDescMap = new Map();
let dupDescs = 0;
let dupTitleMap = new Map();
let dupTitles = 0;
let codeScraps = [];

function score(raw = '', model = '', cat = '') {
  const low = raw.toLowerCase();
  const isVisual = cat === 'image-generation' || cat === 'video-audio'
    || /midjourney|dall|sora|runway|imagen|flux/i.test(String(model || ''))
    || /--ar\s+\d+:\d+|--no\b/i.test(raw);
  if (isVisual) {
    return [
      [18, /\b(portrait|product|subject|scene|wide shot|close[- ]up|editorial|landscape|interior|logo|icon|bottle|street|character|architecture|still life|macro|aerial|silhouette|composition|foreground|background)\b/i.test(raw)],
      [18, /\b(light|lighting|sunlight|golden hour|softbox|rim light|backlit|shadow|volumetric|ambient|neon|dusk|overcast|chiaroscuro|diffused|glow|motion|pan|dolly|tracking|handheld|slow[- ]mo|zoom|orbit|timelapse)\b/i.test(raw)],
      [16, /\b(35mm|50mm|85mm|24mm|lens|aperture|f\/[0-9]|bokeh|depth of field|iso|camera|shot on|angle|eye[- ]level|low[- ]angle|overhead|top[- ]down|isometric|macro|cinematic framing|aspect)\b/i.test(raw)],
      [16, /\b(film|kodak|grain|matte|glossy|ceramic|linen|wood|brass|minimal|palette|pastel|monochrome|muted|vibrant|texture|editorial|photorealistic|watercolor|vector|3d|octane|unreal|aesthetic|style)\b/i.test(raw)],
      [14, /(--ar\s+\d+:\d+|--v\s+\d+|--style|--s\s+\d+|--stylize|\b(16:9|9:16|4:5|1:1|3:2|2:3|21:9)\b|\b\d+\s*(s|sec|seconds|fps)\b|\b(4k|8k|hd)\b)/i.test(raw)],
      [10, /(--no\b|\b(avoid|no text|no watermark|without|exclude|negative|never|no blur|no distortion|no logos?)\b)/i.test(raw)],
      [8, /\[[^\]\n]{2,50}\]/.test(raw) || raw.trim().length >= 120],
    ].reduce((s, [p, ok]) => s + (ok ? p : 0), 0);
  }
  return [
    [12, /\b(act as|you are|operate as|role:|<role|<role_and_goal>|# role)\b/i.test(raw)],
    [15, /\b(audit|rewrite|compare|build|extract|design|debug|review|draft|outline|summarize|analyze|generate|create|optimize|rank|convert|evaluate)\b/i.test(raw)],
    [13, /\b(audience|reader|target|customer|user|context|level|beginner|senior|founder|student|goal:)\b/i.test(raw)],
    [15, /\b(format|table|bullet|json|markdown|checklist|sections|heading|words|sentences|lines|<=|max \d|columns|step-by-step|output)\b/i.test(raw)],
    [15, /\b(must|never|do not|don't|avoid|without|constraint|rules|exclude|no fluff|--no|limit|strictly|ban)\b/i.test(raw)],
    [10, /\b(uncertain|verified|do not invent|don't invent|do not fabricate|primary source|cite only|only supplied|only provided|no hallucinat)\b/i.test(raw)],
    [10, /\[[^\]\n]{2,50}\]/.test(raw)],
    [10, !/\b(think step by step|chain[- ]of[- ]thought|private reasoning|<thinking>|scratchpad)\b/i.test(low)],
  ].reduce((s, [p, ok]) => s + (ok ? p : 0), 0);
}

function looksLikeCodeOrScrap(text = '', desc = '') {
  const t = text.trim();
  const d = (desc || '').trim();
  if (/^---\s*\n[\s\S]*?\n---\s*(?:\n|$)/.test(t)) return 'yaml-frontmatter';
  if (/^(import\s+[\w{},\s*]+from\s+['"]|pragma solidity|CREATE TABLE\s+\w+|module\.exports\s*=|\{\s*"[a-zA-Z_]+"\s*:)/.test(t)) return 'raw-code-or-json';
  if (/Describe what this skill does and how the agent should use it|- Step 1: \.\.\./i.test(t)) return 'empty-skill-stub';
  if (/^\s*<!DOCTYPE\b/i.test(t)) return 'raw-html-dump';
  if (/^#\s*Taste\b/im.test(t)) return 'agent-taste-dump';
  if (/(^|[^`])`\s*`([^`]|$)/.test(t) || /(^|[^`])`\s*`([^`]|$)/.test(d)) return 'empty-backtick-placeholder';
  if (/\{\{|\{argument\b/i.test(t) || /\{\{|\{argument\b/i.test(d)) return 'unconverted-template-syntax';
  if (/\\n/.test(t) || /\\n/.test(d)) return 'literal-newline-escape';
  return '';
}

function detectBrokenTemplate(text = '', desc = '') {
  const t = text.trim();
  const d = (desc || '').trim();
  if (/^\s*<!DOCTYPE\b/i.test(t)) return 'raw-html-dump';
  if (/^#\s*Taste\b/im.test(t)) return 'agent-taste-dump';
  if (/(^|[^`])`\s*`([^`]|$)/.test(t) || /(^|[^`])`\s*`([^`]|$)/.test(d)) return 'empty-backtick-placeholder';
  if (/\{\{|\{argument\b/i.test(t) || /\{\{|\{argument\b/i.test(d)) return 'unconverted-template-syntax';
  if (/\\n/.test(t) || /\\n/.test(d)) return 'literal-newline-escape';
  return '';
}

function detectTruncatedDesc(desc = '') {
  const d = (desc || '').trim();
  if (!d) return 'empty-desc';
  if (/\b(?:and|or|to|of|in|for|with|a|an|the|that|which|from|into|by|as|at|on)\s*\.$/i.test(d)) return 'dangling-ending';
  if (/(\.\.\.|…)$/.test(d)) return 'ellipsis-truncation';
  if ((d.match(/"/g) || []).length % 2 !== 0) return 'unclosed-straight-quote';
  if ((d.match(/“/g) || []).length !== (d.match(/”/g) || []).length) return 'unclosed-curly-quote';
  return '';
}

let brokenTemplates = [];
let truncatedDescs = [];

for (const c of cats) {
  const file = path.join(ROOT, 'data/prompts', `${c.slug}.json`);
  if (!fs.existsSync(file)) continue;
  for (const p of JSON.parse(fs.readFileSync(file, 'utf8'))) {
    totalPrompts++;
    const d = (p.desc || '').trim();
    if (d.length < 40) thinDesc.push({ slug: p.slug, len: d.length });
    const k = d.toLowerCase();
    if (dupDescMap.has(k)) dupDescs++;
    else dupDescMap.set(k, p.slug);
    const tk = (p.title || '').trim().toLowerCase();
    if (dupTitleMap.has(tk)) dupTitles++;
    else dupTitleMap.set(tk, p.slug);
    const scrap = looksLikeCodeOrScrap(p.text || '', d);
    if (scrap) codeScraps.push({ slug: p.slug, reason: scrap });
    const bt = detectBrokenTemplate(p.text || '', d);
    if (bt) brokenTemplates.push({ slug: p.slug, cat: c.slug, reason: bt });
    const td = detectTruncatedDesc(d);
    if (td) truncatedDescs.push({ slug: p.slug, cat: c.slug, reason: td, desc: d });
    const sc = score(p.text || '', p.model || '', c.slug);
    if (sc < 40) lowScore.push({ slug: p.slug, score: sc, model: p.model, cat: c.slug });
  }
}

// Audit data/vault.json for broken templates and low scores
const vaultPath = path.join(ROOT, 'data/vault.json');
const vault = fs.existsSync(vaultPath) ? JSON.parse(fs.readFileSync(vaultPath, 'utf8')) : [];
let vaultBrokenTemplates = [];
let vaultLowScore = [];
for (const v of vault) {
  const bt = detectBrokenTemplate(v.text || '', v.title || '');
  if (bt) vaultBrokenTemplates.push({ id: v.id, title: v.title, cat: v.cat, reason: bt });
  const sc = score(v.text || '', v.model || '', v.cat || '');
  if (sc < 40) vaultLowScore.push({ id: v.id, score: sc, model: v.model, cat: v.cat });
}

// Check meta description lengths and inbound links on dist/
let metaIssues = 0;
let htmlCount = 0;
const allHtml = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (e.name.endsWith('.html')) allHtml.push(full);
  }
}
walk(DIST);
for (const f of allHtml) {
  htmlCount++;
  const h = fs.readFileSync(f, 'utf8');
  const dm = h.match(/<meta name="description" content="([^"]*)"/);
  if (!dm || dm[1].length < 45 || dm[1].length > 260) metaIssues++;
}

const report = {
  auditedAt: new Date().toISOString().slice(0, 10),
  totalHtmlPages: htmlCount,
  featuredPrompts: totalPrompts,
  vaultPrompts: vault.length,
  thinDescriptionsCount: thinDesc.length,
  duplicateDescriptionsCount: dupDescs,
  duplicateTitlesCount: dupTitles,
  lowScoreUnder40Count: lowScore.length,
  codeScrapsCount: codeScraps.length,
  brokenTemplatesCount: brokenTemplates.length,
  truncatedDescCount: truncatedDescs.length,
  vaultBrokenTemplatesCount: vaultBrokenTemplates.length,
  vaultLowScoreCount: vaultLowScore.length,
  metaDescriptionLengthIssues: metaIssues,
  sampleRefreshTargets: lowScore.slice(0, 15),
  sampleCodeScraps: codeScraps.slice(0, 15),
  sampleBrokenTemplates: brokenTemplates.slice(0, 15),
  sampleTruncatedDescs: truncatedDescs.slice(0, 15),
  sampleVaultBrokenTemplates: vaultBrokenTemplates.slice(0, 15),
};
fs.mkdirSync(path.join(ROOT, 'growth-docs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'growth-docs/GROWTH_HEALTH_LIVE.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log(
  '✅ Growth Health Audit complete:',
  report.featuredPrompts, 'prompts | thin desc:', report.thinDescriptionsCount,
  '| dup desc:', report.duplicateDescriptionsCount,
  '| dup titles:', report.duplicateTitlesCount,
  '| score<40:', report.lowScoreUnder40Count,
  '| code scraps:', report.codeScrapsCount,
  '| broken tmpl:', report.brokenTemplatesCount,
  '| trunc desc:', report.truncatedDescCount,
  '| vault broken:', report.vaultBrokenTemplatesCount,
  '| vault score<40:', report.vaultLowScoreCount,
  '| meta issues:', report.metaDescriptionLengthIssues
);
