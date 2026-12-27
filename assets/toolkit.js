/* AI Prompt Book 2.0 — Free Client-Side SEO Toolkit (Zero API calls, 100% private in browser)
 * Tools: Token & Cost Estimator | Prompt A vs B Compare | Formatter & Cleaner | AI Tool Finder | llms.txt Generator | Checklist
 */
(() => {
  const esc = (s = '') => String(s).replace(/[&<>'"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[c]));

  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2400);
  }

  async function copy(text, msg = 'Copied!') {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toast(msg);
    window.PBStore?.awardXP?.(5, 'tool');
  }

  function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 300);
    toast(`Downloaded ${filename}`);
    window.PBStore?.awardXP?.(8, 'tool');
  }

  // Honest approximate BPE token estimator (~4 chars/token English prose, adjusted for punctuation/code)
  function estimateTokens(text = '') {
    if (!text.trim()) return 0;
    const words = text.trim().split(/\s+/).length;
    const chars = text.length;
    const symbols = (text.match(/[{}[\]()<>:=;,.!?\/\\]/g) || []).length;
    return Math.max(1, Math.round((chars / 4.1) * 0.65 + (words * 1.32) * 0.35 + symbols * 0.12));
  }

  // Same category/model-aware visual/video vs text rubric as build.js & /grader/
  function isVisualPrompt(raw = '', model = '', cat = '') {
    if (cat === 'image-generation' || cat === 'video-audio') return true;
    if (/midjourney|dall|sora|runway|imagen|flux/i.test(String(model || ''))) return true;
    return /(--ar\s+\d+:\d+|--no\b|\bmidjourney\b|\bsora\b|\brunway\b|\bdall[·\s-]?e\b)/i.test(raw);
  }

  function gradePrompt(raw = '', model = '', cat = '') {
    const low = raw.toLowerCase();
    const visual = isVisualPrompt(raw, model, cat);
    const checks = visual ? [
      { name: 'Subject & Framing', pts: 18, pass: /\b(portrait|product|subject|scene|wide shot|close[- ]up|editorial|landscape|interior|logo|icon|bottle|street|character|architecture|still life|macro|aerial|silhouette|composition|foreground|background)\b/i.test(raw) },
      { name: 'Lighting, Atmosphere & Motion', pts: 18, pass: /\b(light|lighting|sunlight|golden hour|softbox|rim light|backlit|shadow|volumetric|ambient|neon|dusk|overcast|chiaroscuro|diffused|glow|motion|pan|dolly|tracking|handheld|slow[- ]mo|zoom|orbit|timelapse)\b/i.test(raw) },
      { name: 'Camera, Lens & Angle', pts: 16, pass: /\b(35mm|50mm|85mm|24mm|lens|aperture|f\/[0-9]|bokeh|depth of field|iso|camera|shot on|angle|eye[- ]level|low[- ]angle|overhead|top[- ]down|isometric|macro|cinematic framing|aspect)\b/i.test(raw) },
      { name: 'Materials, Style & Palette', pts: 16, pass: /\b(film|kodak|grain|matte|glossy|ceramic|linen|wood|brass|minimal|palette|pastel|monochrome|muted|vibrant|texture|editorial|photorealistic|watercolor|vector|3d|octane|unreal|aesthetic|style)\b/i.test(raw) },
      { name: 'Aspect Ratio & Specs', pts: 14, pass: /(--ar\s+\d+:\d+|--v\s+\d+|--style|--s\s+\d+|--stylize|\b(16:9|9:16|4:5|1:1|3:2|2:3|21:9)\b|\b\d+\s*(s|sec|seconds|fps)\b|\b(4k|8k|hd)\b)/i.test(raw) },
      { name: 'Negative Exclusions (--no)', pts: 10, pass: /(--no\b|\b(avoid|no text|no watermark|without|exclude|negative|never|no blur|no distortion|no logos?)\b)/i.test(raw) },
      { name: 'Reusable [Placeholders] / Detail', pts: 8, pass: /\[[^\]\n]{2,50}\]/.test(raw) || raw.trim().length >= 120 },
    ] : [
      { name: 'Clear Role / Persona', pts: 12, pass: /\b(act as|you are|operate as|role:|<role|<role_and_goal>|# role)\b/i.test(raw) },
      { name: 'Specific Action Verb', pts: 15, pass: /\b(audit|rewrite|compare|build|extract|design|debug|review|draft|outline|summarize|analyze|generate|create|optimize|rank|convert|evaluate|fix|refactor)\b/i.test(raw) },
      { name: 'Audience / Context', pts: 13, pass: /\b(audience|reader|target|customer|user|context|level|beginner|senior|founder|student|goal:|stack|file|repo)\b/i.test(raw) },
      { name: 'Explicit Output Format', pts: 15, pass: /\b(format|table|bullet|json|markdown|checklist|sections|heading|words|sentences|lines|<=|max \d|columns|step-by-step|output|diff)\b/i.test(raw) },
      { name: 'Constraints / Rules', pts: 15, pass: /\b(must|never|do not|don't|avoid|without|constraint|rules|exclude|no fluff|--no|limit|strictly|ban)\b/i.test(raw) },
      { name: 'Grounding Anchor', pts: 10, pass: /\b(uncertain|verified|do not invent|don't invent|do not fabricate|primary source|cite only|only supplied|only provided|no hallucinat|assumptions)\b/i.test(raw) },
      { name: 'Reusable [Placeholders]', pts: 10, pass: /\[[^\]\n]{2,50}\]/.test(raw) },
      { name: 'No Hidden-CoT Bloat', pts: 10, pass: !/\b(think step by step|chain[- ]of[- ]thought|private reasoning|<thinking>|scratchpad)\b/i.test(low) },
    ];
    let score = checks.reduce((s, c) => s + (c.pass ? c.pts : 0), 0);
    if (raw.trim().length < 40) score = Math.min(score, 25);
    return { score, checks, tokens: estimateTokens(raw), visual };
  }

  // ===== 1. TOKEN & API COST ESTIMATOR (/tools/token-estimator/) =====
  const tokInput = document.getElementById('tokInput');
  if (tokInput) {
    const outTokensEl = document.getElementById('tokOutCount');
    const callsEl = document.getElementById('tokCalls');
    const batchEl = document.getElementById('tokBatch');
    const tableBody = document.getElementById('tokTableBody');
    const statsRow = document.getElementById('tokStats');

    // Representative 2026 published rate ranges ($ per 1M tokens) — labeled clearly as estimates!
    const models = [
      { name: 'OpenAI Economy (Luna / Nano tier)', inRate: 0.10, outRate: 0.50, ctx: '128K–400K' },
      { name: 'OpenAI Mid-Range (GPT-5 / 4.1 tier)', inRate: 1.50, outRate: 10.00, ctx: '272K–400K' },
      { name: 'OpenAI Flagship (Astra tier)', inRate: 5.00, outRate: 30.00, ctx: '400K+' },
      { name: 'Claude Haiku 5.5 (Economy)', inRate: 0.10, outRate: 0.50, ctx: '1M' },
      { name: 'Claude Sonnet 5.x (Balanced)', inRate: 2.00, outRate: 10.00, ctx: '1M' },
      { name: 'Claude Opus 5.x (Flagship)', inRate: 5.00, outRate: 25.00, ctx: '1M' },
      { name: 'Gemini Flash-Lite (Economy)', inRate: 0.15, outRate: 0.60, ctx: '1M' },
      { name: 'Gemini Flash (Balanced)', inRate: 0.75, outRate: 3.75, ctx: '1M' },
      { name: 'Gemini Flagship (Pro / Carbon)', inRate: 2.50, outRate: 15.00, ctx: '1M+' },
    ];

    function updateTok() {
      const txt = tokInput.value || '';
      const inTok = estimateTokens(txt);
      const outTok = Math.max(0, Number(outTokensEl?.value || 500));
      const calls = Math.max(1, Number(callsEl?.value || 1000));
      const mult = batchEl?.checked ? 0.5 : 1.0;
      const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
      const fillerHits = (txt.match(/\b(in today's fast-paced world|delve into|it's important to note|please be so kind|game-changer|unlock the power)\b/gi) || []).length;

      if (statsRow) {
        statsRow.innerHTML = `
          <div class="stat-tile"><strong>${inTok.toLocaleString()}</strong><span>Est. Input Tokens</span></div>
          <div class="stat-tile"><strong>${words.toLocaleString()}</strong><span>Words</span></div>
          <div class="stat-tile"><strong>${txt.length.toLocaleString()}</strong><span>Characters</span></div>
          <div class="stat-tile"><strong>${fillerHits}</strong><span>Filler Phrases Found</span></div>
        `;
      }
      if (tableBody) {
        tableBody.innerHTML = models.map(m => {
          const perCall = ((inTok / 1e6) * m.inRate + (outTok / 1e6) * m.outRate) * mult;
          const total = perCall * calls;
          return `<tr>
            <td><strong>${esc(m.name)}</strong></td>
            <td>$${m.inRate.toFixed(2)} / $${m.outRate.toFixed(2)}</td>
            <td>${m.ctx}</td>
            <td>$${perCall < 0.01 ? perCall.toFixed(5) : perCall.toFixed(3)}</td>
            <td><strong>$${total.toFixed(2)}</strong></td>
          </tr>`;
        }).join('');
      }
    }
    [tokInput, outTokensEl, callsEl, batchEl].forEach(el => el?.addEventListener('input', updateTok));
    batchEl?.addEventListener('change', updateTok);
    document.getElementById('tokTrimBtn')?.addEventListener('click', () => {
      const cleaned = tokInput.value
        .replace(/\b(in today's fast-paced world,?|it's important to note that|please be so kind as to|kindly help me by|delve into|game-changer|unlock the power of)\b/gi, '')
        .replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
      const saved = Math.max(0, estimateTokens(tokInput.value) - estimateTokens(cleaned));
      tokInput.value = cleaned;
      updateTok();
      toast(saved ? `Trimmed ${saved} filler tokens!` : 'Already super clean!');
    });
    updateTok();
  }

  // ===== 2. PROMPT A vs B COMPARE (/tools/compare/) =====
  const cmpBtn = document.getElementById('cmpRunBtn');
  if (cmpBtn) {
    cmpBtn.addEventListener('click', () => {
      const a = document.getElementById('cmpA')?.value || '';
      const b = document.getElementById('cmpB')?.value || '';
      if (!a.trim() || !b.trim()) { toast('Paste both Prompt A and Prompt B first.'); return; }
      const ga = gradePrompt(a), gb = gradePrompt(b);
      const winner = ga.score === gb.score ? 'Tie!' : (ga.score > gb.score ? 'Prompt A Wins' : 'Prompt B Wins');
      const box = document.getElementById('cmpResult');
      box.style.display = 'block';
      const maxRows = Math.max(ga.checks.length, gb.checks.length);
      const rowsHtml = Array.from({ length: maxRows }, (_, i) => {
        const ca = ga.checks[i];
        const cb = gb.checks[i];
        const label = (ca && cb && ca.name === cb.name)
          ? ca.name
          : [ca?.name, cb?.name].filter(Boolean).join(' / ');
        return `<tr><td><strong>${esc(label)}</strong></td><td>${ca ? (ca.pass ? '✓ Pass' : '× Missing') : '—'}</td><td>${cb ? (cb.pass ? '✓ Pass' : '× Missing') : '—'}</td></tr>`;
      }).join('');
      box.innerHTML = `
        <div class="grader-score-card">
          <div class="score-badge" style="border-color:var(--plum);color:var(--plum)"><strong>${ga.score}</strong><span>Prompt A</span></div>
          <div style="text-align:center;flex:1;min-width:160px">
            <span class="pill orig">${esc(winner)}</span>
            <h2 style="font-family:var(--serif);margin:10px 0 4px">${ga.score} vs ${gb.score}</h2>
            <p style="margin:0;color:var(--muted);font-size:13.5px">Est. tokens: ${ga.tokens} vs ${gb.tokens}</p>
          </div>
          <div class="score-badge" style="border-color:var(--ok);color:var(--ok)"><strong>${gb.score}</strong><span>Prompt B</span></div>
        </div>
        <table class="cmp-table">
          <thead><tr><th>Quality Signal</th><th>Prompt A</th><th>Prompt B</th></tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      `;
      window.PBStore?.awardXP?.(8, 'tool');
    });
  }

  // ===== 3. PROMPT FORMATTER & CLEANER (/tools/formatter/) =====
  const fmtForm = document.getElementById('fmtForm');
  if (fmtForm) {
    const out = document.getElementById('fmtOutput');
    const outWrap = document.getElementById('fmtResultWrap');
    fmtForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(fmtForm);
      const raw = String(fd.get('raw') || '').trim();
      const target = String(fd.get('target') || 'claude-xml');
      if (!raw) return;
      const cleaned = raw
        .replace(/\b(think step by step|show your chain[- ]of[- ]thought|show your private reasoning|delve into|in today's fast-paced world,?|it's important to note that)\b/gi, '')
        .replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
      const vars = [...new Set([...cleaned.matchAll(/\[([^\]\n]{1,50})\]/g)].map(m => m[1]))];
      let formatted = '';
      if (target === 'claude-xml') {
        formatted = `<role>\nAct as a focused domain specialist for this task.\n</role>\n\n<task>\n${cleaned}\n</task>\n\n<constraints>\n- Front-load the answer; cut filler.\n- Mark uncertain facts as [uncertain]; never invent citations.\n- Provide concise rationale and checks, never hidden chain-of-thought.\n</constraints>\n\n<output_format>\nClean, scannable Markdown ready to copy.\n</output_format>`;
      } else if (target === 'chatgpt-md') {
        formatted = `## Role & Goal\nAct as a senior specialist delivering the task below.\n\n## Task & Context\n${cleaned}\n\n## Rules & Constraints\n- Specific, concrete output — zero fluff or clichés.\n- Use only verified info; mark uncertain items \`[uncertain]\`.\n- No hidden chain-of-thought; state assumptions and checks concisely.\n\n## Output Format & Done Criteria\nReturn clean Markdown sections ready to use on attempt one.`;
      } else if (target === 'json-system') {
        formatted = JSON.stringify({
          role: 'system',
          objective: cleaned.split('\n')[0].slice(0, 140),
          instructions: cleaned,
          placeholders: vars,
          rules: [
            'Prioritize verified facts; label uncertain claims [uncertain].',
            'Avoid generic filler and clichés.',
            'Do not emit private chain-of-thought.'
          ],
          output_format: 'structured_markdown',
        }, null, 2);
      } else {
        const hasAr = /--ar\s+\S+/i.test(cleaned);
        const hasNo = /--no\b/i.test(cleaned);
        const arMatch = cleaned.match(/--ar\s+\S+/i);
        const noMatch = cleaned.match(/--no\s+[^\n]+?(?=\s--[a-z]+|$)/i);
        const bodyOnly = cleaned
          .replace(/--ar\s+\S+/gi, '')
          .replace(/--no\s+[^\n]+?(?=\s--[a-z]+|$)/gi, '')
          .replace(/--no\b/gi, '')
          .replace(/[.!?\n]+/g, ', ')
          .replace(/\s*,\s*,+/g, ', ')
          .replace(/^[\s,]+|[\s,]+$/g, '')
          .replace(/\s+/g, ' ')
          .trim();
        const arFlag = hasAr ? arMatch[0].trim() : '--ar 16:9';
        const noFlag = (hasNo && noMatch) ? noMatch[0].trim() : '--no text, watermark, logo, blurry, clutter';
        const enhancers = [];
        if (!/\blight/i.test(bodyOnly)) enhancers.push('natural directional lighting');
        if (!/\b(texture|material|grain|editorial|minimal)/i.test(bodyOnly)) enhancers.push('tactile real materials');
        if (!/\b(composition|framing|shot|angle)/i.test(bodyOnly)) enhancers.push('clean composition');
        if (!/\b(\d+mm|lens)/i.test(bodyOnly)) enhancers.push('50mm lens');
        if (!/\bpalette\b/i.test(bodyOnly)) enhancers.push('restrained harmonious palette');
        const parts = [bodyOnly, ...enhancers].filter(Boolean).join(', ');
        formatted = `${parts} ${arFlag} ${noFlag}`.replace(/\s+/g, ' ').trim();
      }
      out.textContent = formatted;
      outWrap.style.display = 'block';
      window.PBStore?.awardXP?.(6, 'tool');
      toast('Prompt formatted cleanly!');
    });
    document.getElementById('fmtCopyBtn')?.addEventListener('click', () => copy(out.textContent, 'Formatted prompt copied!'));
    document.getElementById('fmtDlBtn')?.addEventListener('click', () => downloadFile('formatted-prompt.txt', out.textContent));
  }

  // ===== 4. INTERACTIVE AI TOOL FINDER QUIZ (/tools/ai-finder/) =====
  const finderForm = document.getElementById('finderForm');
  if (finderForm) {
    finderForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(finderForm);
      const goal = fd.get('goal'), style = fd.get('style'), budget = fd.get('budget');
      const map = {
        writing: { tool: 'Claude', slug: 'claude', why: 'Best natural human prose, voice fidelity, and clean XML-structured editing.', pack: '/category/writing-content/' },
        coding: { tool: 'Cursor + Claude', slug: 'cursor', why: 'Repo-aware multi-file edits with strong bug-hunting and tight diff discipline.', pack: '/for/developers/' },
        research: { tool: 'Perplexity', slug: 'perplexity', why: 'Live search-grounded citations, date checks, and fast multi-source synthesis.', pack: '/category/research/' },
        study: { tool: 'Gemini', slug: 'gemini', why: 'Massive context window handles whole textbooks, lecture notes, and adaptive tutoring.', pack: '/for/students/' },
        images: { tool: 'Midjourney', slug: 'midjourney', why: 'Sharpest editorial lighting, photography aesthetics, and lens/material control.', pack: '/category/image-generation/' },
        video: { tool: 'Sora / Runway', slug: 'sora', why: 'Cleanest single-shot camera motion and cinematic physics for short video clips.', pack: '/category/video-audio/' },
        marketing: { tool: 'ChatGPT + Claude', slug: 'chatgpt', why: 'Fast idea matrices, structured ad tests, landing page teardowns, and SEO clusters.', pack: '/for/marketers/' },
      };
      const pick = map[goal] || map.writing;
      const tip = style === 'long' ? 'Start with our **Deep Full Briefs** (`900+ chars`) with Role, Rules & Verification.' : 'Start with our **Builder** (`/builder/`) to customize placeholders fast.';
      const costNote = budget === 'free' ? 'Use the generous free web tier — zero API spend needed.' : 'Pair the web UI with API caching / Batch mode (50% off) for high volume.';
      const box = document.getElementById('finderResult');
      box.style.display = 'block';
      box.innerHTML = `
        <div class="grader-score-card">
          <div style="flex:1">
            <span class="pill orig">Best Match for You</span>
            <h2 style="font-family:var(--serif);font-size:32px;margin:10px 0 8px">${esc(pick.tool)}</h2>
            <p style="margin:0 0 8px">${esc(pick.why)}</p>
            <p style="margin:0 0 14px;color:var(--muted);font-size:14px">${esc(tip)} ${esc(costNote)}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <a class="btn-primary btn-sm" href="${pick.pack}">Open Matching Prompt Pack →</a>
              <a class="btn-secondary btn-sm" href="/tool/${pick.slug}/">See All ${esc(pick.tool.split(' ')[0])} Prompts</a>
              <a class="btn-ghost btn-sm" href="/builder/">Build Custom Prompt</a>
            </div>
          </div>
        </div>
      `;
      window.PBStore?.awardXP?.(8, 'tool');
    });
  }

  // ===== 5. FREE llms.txt & AI ROBOTS.TXT GENERATOR (/tools/llms-txt/) =====
  const llmsForm = document.getElementById('llmsForm');
  if (llmsForm) {
    const out = document.getElementById('llmsOutput');
    const outWrap = document.getElementById('llmsResultWrap');
    llmsForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(llmsForm);
      const name = String(fd.get('name') || 'My Website').trim();
      const url = String(fd.get('url') || 'https://example.com').trim().replace(/\/+$/, '');
      const desc = String(fd.get('desc') || '').trim();
      const pagesRaw = String(fd.get('pages') || '').trim().split('\n').map(l => l.trim()).filter(Boolean);
      const pageLines = pagesRaw.map(l => {
        const [label, link, note] = l.split('|').map(x => (x || '').trim());
        const full = link?.startsWith('http') ? link : `${url}${link?.startsWith('/') ? link : '/' + (link || '')}`;
        return `- [${label || 'Page'}](${full})${note ? `: ${note}` : ''}`;
      }).join('\n');
      const txt = `# ${name}\n\n> ${desc}\n\n## Key Pages\n${pageLines || `- [Home](${url}/): Main landing page`}\n\n## Discovery\n- [Sitemap](${url}/sitemap.xml)\n`;
      out.textContent = txt;
      outWrap.style.display = 'block';
      window.PBStore?.awardXP?.(8, 'tool');
      toast('Valid llms.txt generated!');
    });
    document.getElementById('llmsCopyBtn')?.addEventListener('click', () => copy(out.textContent, 'llms.txt copied!'));
    document.getElementById('llmsDlBtn')?.addEventListener('click', () => downloadFile('llms.txt', out.textContent, 'text/markdown;charset=utf-8'));
  }

  // ===== 6. INTERACTIVE PRE-FLIGHT CHECKLIST (/tools/checklist/) =====
  const chkSelect = document.getElementById('chkType');
  const chkList = document.getElementById('chkList');
  if (chkSelect && chkList) {
    const lists = {
      writing: ['Concrete audience & reading level specified', 'Goal / desired action stated in top 30%', 'Banned cliché phrases listed ("delve", "unlock", "game-changer")', 'Real tone sample or voice rules attached', 'Exact word / sentence limit locked', 'No invented facts rule included'],
      coding: ['Exact file path & function name anchored', 'Exact error message / minimal repro pasted', 'Runtime & dependency versions listed', 'Explicit "Do NOT touch" scope boundary set', 'No secrets/API keys pasted into prompt', 'Binary verification command ("Done when: ...") specified'],
      research: ['Mode set: Search vs Analyze vs Compare', 'Primary source & publication date requested', 'Steelman counterargument requested', 'Fact vs interpretation separation required', 'Uncertain claims flagged as [uncertain]', 'Output table columns defined'],
      image: ['Subject & clear action placed first', 'Environment & real surface materials described', 'Lighting direction & quality named', 'Lens / framing specified (e.g., 50mm f/1.8)', 'Palette limited to 2–3 harmonious colors', 'Aspect ratio & --no exclusions added'],
      video: ['Single smooth camera movement only', 'Clip duration & aspect ratio set (e.g., 5–8s, 16:9)', 'Natural physical action described cleanly', 'For image-to-video: described ONLY what moves', 'Clean resting end beat defined', 'Zero conflicting motion adjectives'],
    };
    function renderChk() {
      const items = lists[chkSelect.value] || lists.writing;
      chkList.innerHTML = items.map((t, i) => `
        <label class="check-row" style="cursor:pointer;align-items:center">
          <input type="checkbox" style="width:18px;height:18px;accent-color:var(--plum)" />
          <span><strong>${i + 1}.</strong> ${esc(t)}</span>
        </label>
      `).join('');
    }
    chkSelect.addEventListener('change', renderChk);
    renderChk();
  }
})();
