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

function score(raw = '') {
  const low = raw.toLowerCase();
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
    const sc = score(p.text || '');
    if (sc < 40) lowScore.push({ slug: p.slug, score: sc, model: p.model });
  }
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
  thinDescriptionsCount: thinDesc.length,
  duplicateDescriptionsCount: dupDescs,
  lowScoreUnder40Count: lowScore.length,
  metaDescriptionLengthIssues: metaIssues,
  sampleRefreshTargets: lowScore.slice(0, 15),
};
fs.mkdirSync(path.join(ROOT, 'growth-docs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'growth-docs/GROWTH_HEALTH_LIVE.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log('✅ Growth Health Audit complete:', report.featuredPrompts, 'prompts | thin desc:', report.thinDescriptionsCount, '| dup desc:', report.duplicateDescriptionsCount, '| score<40:', report.lowScoreUnder40Count, '| meta issues:', report.metaDescriptionLengthIssues);
