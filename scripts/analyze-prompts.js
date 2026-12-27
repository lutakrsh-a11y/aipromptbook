#!/usr/bin/env node
/** Computes real, reproducible statistics across all Promptsbook prompts for our linkable 2026 benchmark study. */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const categories = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/categories.json'), 'utf8'));
const vault = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/vault.json'), 'utf8'));

const featured = [];
for (const c of categories) {
  const f = path.join(ROOT, 'data/prompts', `${c.slug}.json`);
  if (!fs.existsSync(f)) continue;
  for (const p of JSON.parse(fs.readFileSync(f, 'utf8'))) {
    featured.push({ ...p, cat: c.slug, catName: c.name });
  }
}

const all = [
  ...featured.map(p => ({ text: p.text || '', model: p.model || 'Other', cat: p.cat, origin: p.origin || 'community' })),
  ...vault.map(v => ({ text: v.text || '', model: v.model || 'Other', cat: v.cat || 'other', origin: 'vault' })),
];

function pct(n, d) { return d ? Math.round((n / d) * 1000) / 10 : 0; }
function estTok(t) { return t.trim() ? Math.max(1, Math.round((t.length / 4.1) * 0.65 + (t.trim().split(/\s+/).length * 1.32) * 0.35)) : 0; }

function promptScore(raw = '', model = '', cat = '') {
  const low = raw.toLowerCase();
  const isVisual = cat === 'image-generation' || cat === 'video-audio' ||
    /midjourney|dall|sora|runway|imagen|flux/i.test(String(model || '')) ||
    /(--ar\s+\d+:\d+|--no\b)/i.test(raw);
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

const signals = {
  hasRole: t => /\b(act as|you are|operate as|role:|<role|<role_and_goal>|# role)\b/i.test(t),
  hasActionVerb: t => /\b(audit|rewrite|compare|build|extract|design|debug|review|draft|outline|summarize|analyze|generate|create|optimize|rank|convert|evaluate)\b/i.test(t),
  hasAudienceOrGoal: t => /\b(audience|reader|target|customer|user|context|goal:)\b/i.test(t),
  hasOutputFormat: t => /\b(format|table|bullet|json|markdown|checklist|sections|heading|words|sentences|columns|output)\b/i.test(t),
  hasConstraints: t => /\b(must|never|do not|don't|avoid|without|constraint|rules|exclude|no fluff|--no|limit|strictly|ban)\b/i.test(t),
  hasGrounding: t => /\b(uncertain|verified|do not invent|don't invent|do not fabricate|primary source|cite only|only supplied|only provided)\b/i.test(t),
  hasPlaceholders: t => /\[[^\]\n]{2,50}\]/.test(t),
  hasDeepLength: t => t.length >= 900,
  avoidsHiddenCot: t => !/\b(think step by step|chain[- ]of[- ]thought|private reasoning|<thinking>|scratchpad)\b/i.test(t),
};

const signalCounts = {};
for (const k of Object.keys(signals)) signalCounts[k] = 0;

const modelCounts = {};
const catCounts = {};
const lengths = [];
const tokens = [];
const allScores = [];
const featuredScores = [];

for (const item of all) {
  const t = item.text;
  for (const [k, fn] of Object.entries(signals)) if (fn(t)) signalCounts[k]++;
  modelCounts[item.model] = (modelCounts[item.model] || 0) + 1;
  catCounts[item.cat] = (catCounts[item.cat] || 0) + 1;
  lengths.push(t.length);
  tokens.push(estTok(t));
  const sc = promptScore(t, item.model, item.cat);
  allScores.push(sc);
  if (item.origin !== 'vault') featuredScores.push(sc);
}

lengths.sort((a, b) => a - b);
tokens.sort((a, b) => a - b);
const avg = arr => Math.round(arr.reduce((a, b) => a + b, 0) / (arr.length || 1));
const med = arr => arr.length ? arr[Math.floor(arr.length / 2)] : 0;

const signalStats = Object.entries(signalCounts).map(([key, count]) => ({
  key, count, pct: pct(count, all.length),
}));

const modelStats = Object.entries(modelCounts)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 10)
  .map(([model, count]) => ({ model, count, pct: pct(count, all.length) }));

const catStats = categories.map(c => ({
  slug: c.slug,
  name: c.name,
  count: catCounts[c.slug] || 0,
  pct: pct(catCounts[c.slug] || 0, all.length),
})).sort((a, b) => b.count - a.count);

const out = {
  generatedAt: new Date().toISOString().slice(0, 10),
  totalAnalyzed: all.length,
  featuredCount: featured.length,
  vaultCount: vault.length,
  avgChars: avg(lengths),
  medianChars: med(lengths),
  avgTokens: avg(tokens),
  medianTokens: med(tokens),
  avgScore: avg(allScores),
  featuredAvgScore: avg(featuredScores),
  featuredUnder40: featuredScores.filter(s => s < 40).length,
  signalStats,
  modelStats,
  catStats,
};

fs.writeFileSync(path.join(ROOT, 'data/benchmark-stats.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');
console.log('✅ Computed real benchmark stats across', out.totalAnalyzed, 'prompts!');
console.log('   Avg chars:', out.avgChars, '| Median chars:', out.medianChars, '| Avg tokens:', out.avgTokens);
console.log('   Avg score:', out.avgScore, '| Featured avg score:', out.featuredAvgScore, '| Featured <40:', out.featuredUnder40);
console.log('   Has Role:', pct(signalCounts.hasRole, all.length) + '%', '| Has Placeholders:', pct(signalCounts.hasPlaceholders, all.length) + '%', '| Has Grounding:', pct(signalCounts.hasGrounding, all.length) + '%');
