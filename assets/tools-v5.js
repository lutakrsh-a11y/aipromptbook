/* AI Prompt Book V5.0 — 4 New Client-Side Free Tools (20 Total, Zero API calls) */
(() => {
  const esc = (s = '') => String(s).replace(/[&<>'"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[c]));
  const safeUrl = u => typeof u === 'string' && /^https?:\/\//i.test(u.trim());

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
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toast(msg);
    window.PBStore?.awardXP?.(5, 'tool');
  }

  function estimateTokens(text = '') {
    if (!text.trim()) return 0;
    const words = text.trim().split(/\s+/).length;
    const chars = text.length;
    const symbols = (text.match(/[{}[\]()<>:=;,.!?/\\]/g) || []).length;
    return Math.max(1, Math.round((chars / 4.1) * 0.65 + (words * 1.32) * 0.35 + symbols * 0.12));
  }

  // ===== 1. UTM CAMPAIGN URL BUILDER (/tools/utm-builder/) =====
  const utmForm = document.getElementById('utmForm');
  if (utmForm) {
    const urlEl = document.getElementById('utmUrl');
    const srcEl = document.getElementById('utmSource');
    const medEl = document.getElementById('utmMedium');
    const camEl = document.getElementById('utmCampaign');
    const conEl = document.getElementById('utmContent');
    const termEl = document.getElementById('utmTerm');
    const wrapEl = document.getElementById('utmWrap');
    const outEl = document.getElementById('utmOut');
    const testLink = document.getElementById('utmTestLink');

    const UTM_PRESETS = {
      newsletter: { source: 'newsletter', medium: 'email', campaign: 'weekly_digest' },
      linkedin: { source: 'linkedin', medium: 'social', campaign: 'thought_leadership' },
      x: { source: 'x', medium: 'social', campaign: 'thread_launch' },
      reddit: { source: 'reddit', medium: 'community', campaign: 'resource_share' },
      youtube: { source: 'youtube', medium: 'video', campaign: 'description_cta' },
      'product-hunt': { source: 'producthunt', medium: 'referral', campaign: 'launch_day' },
      'google-ads': { source: 'google', medium: 'cpc', campaign: 'search_core' },
    };

    function buildUtm(showErrors = false) {
      const rawUrl = (urlEl?.value || '').trim();
      if (!rawUrl || !safeUrl(rawUrl)) {
        if (wrapEl) wrapEl.style.display = 'none';
        if (testLink) testLink.setAttribute('href', '#');
        if (showErrors) toast('Enter a valid http:// or https:// base URL.');
        return;
      }
      let parsed;
      try {
        parsed = new URL(rawUrl);
      } catch {
        if (wrapEl) wrapEl.style.display = 'none';
        if (testLink) testLink.setAttribute('href', '#');
        if (showErrors) toast('Base URL format is invalid.');
        return;
      }
      const pairs = [
        ['utm_source', srcEl?.value],
        ['utm_medium', medEl?.value],
        ['utm_campaign', camEl?.value],
        ['utm_content', conEl?.value],
        ['utm_term', termEl?.value],
      ];
      pairs.forEach(([k, v]) => {
        const clean = String(v || '').trim();
        if (clean) parsed.searchParams.set(k, clean);
        else parsed.searchParams.delete(k);
      });
      const finalUrl = parsed.toString();
      if (!safeUrl(finalUrl)) return;
      if (outEl) outEl.textContent = finalUrl;
      if (wrapEl) wrapEl.style.display = 'block';
      if (testLink) testLink.href = finalUrl;
    }

    document.querySelectorAll('[data-utm-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = String(btn.dataset.utmPreset || '').toLowerCase();
        const preset = UTM_PRESETS[key];
        if (preset) {
          if (srcEl) srcEl.value = preset.source;
          if (medEl) medEl.value = preset.medium;
          if (camEl && !camEl.value.trim()) camEl.value = preset.campaign;
        }
        if (urlEl && !urlEl.value.trim()) {
          urlEl.value = 'https://aipromptbook.store/explore/';
        }
        buildUtm(true);
        toast(`Applied ${btn.textContent.trim()} preset`);
      });
    });

    utmForm.addEventListener('submit', e => {
      e.preventDefault();
      buildUtm(true);
      if (wrapEl?.style.display === 'block') {
        window.PBStore?.awardXP?.(6, 'tool');
        toast('UTM tracking URL ready!');
      }
    });
    [urlEl, srcEl, medEl, camEl, conEl, termEl].forEach(el => {
      el?.addEventListener('input', () => buildUtm(false));
    });
    document.getElementById('utmCopyBtn')?.addEventListener('click', () => {
      if (!outEl?.textContent) { toast('Generate a valid UTM URL first.'); return; }
      copy(outEl.textContent, 'UTM URL copied!');
    });
    if (urlEl?.value.trim()) buildUtm(false);
  }

  // ===== 2. READABILITY & AI-FLUFF DETECTOR (/tools/readability/) =====
  const rdInput = document.getElementById('rdInput');
  if (rdInput) {
    const rdStats = document.getElementById('rdStats');
    const rdHighlight = document.getElementById('rdHighlight');
    const rdClicheCount = document.getElementById('rdClicheCount');

    const CLICHE_LIST = [
      "in today's fast-paced world",
      "it's important to note that",
      'it is important to note that',
      'it is worth noting that',
      'delve into',
      'unlock the power of',
      'ever-evolving landscape',
      'tapestry of',
      'testament to',
      'embark on a journey',
      'at the end of the day',
      'in conclusion',
      'game-changer',
      'revolutionize',
      'seamlessly',
      'cutting-edge',
      'plethora of',
      'myriad of',
      'leverage',
      'moreover',
      'furthermore',
      'robust',
      'holistic',
    ];
    const CLICHE_RE = new RegExp(`\\b(${CLICHE_LIST.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'gi');
    const PASSIVE_RE = /\b(is|are|was|were|be|been|being)\s+([a-z]+(?:ed|en|wn|nt|ght))\b/gi;

    function countSyllables(word) {
      const w = word.toLowerCase().replace(/[^a-z]/g, '');
      if (!w) return 0;
      if (w.length <= 3) return 1;
      const cleaned = w
        .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
        .replace(/^y/, '');
      const groups = cleaned.match(/[aeiouy]{1,2}/g);
      return Math.max(1, groups ? groups.length : 1);
    }

    function highlightText(raw) {
      const matches = [];
      for (const m of raw.matchAll(CLICHE_RE)) {
        matches.push({ start: m.index, end: m.index + m[0].length, kind: 'cliche', text: m[0] });
      }
      for (const m of raw.matchAll(PASSIVE_RE)) {
        const overlap = matches.some(x => m.index < x.end && (m.index + m[0].length) > x.start);
        if (!overlap) matches.push({ start: m.index, end: m.index + m[0].length, kind: 'passive', text: m[0] });
      }
      matches.sort((a, b) => a.start - b.start);
      let cursor = 0;
      const out = [];
      for (const hit of matches) {
        if (hit.start > cursor) out.push(esc(raw.slice(cursor, hit.start)));
        const cls = hit.kind === 'cliche' ? 'diff-del' : 'diff-ins';
        const title = hit.kind === 'cliche' ? 'AI cliché / fluff' : 'Passive voice';
        out.push(`<mark class="${cls}" title="${title}">${esc(hit.text)}</mark>`);
        cursor = hit.end;
      }
      if (cursor < raw.length) out.push(esc(raw.slice(cursor)));
      return out.join('').replace(/\n/g, '<br />');
    }

    function analyzeReadability() {
      const raw = rdInput.value || '';
      const words = raw.trim().match(/\b[\w'’-]+\b/g) || [];
      const wordCount = words.length;
      const sentences = raw.trim()
        ? raw.trim().split(/[.!?]+(?:\s|$)/).filter(s => s.trim().length > 0).length
        : 0;
      const sentCount = wordCount ? Math.max(1, sentences) : 0;
      const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);

      let ease = 0;
      let grade = 0;
      if (wordCount > 0 && sentCount > 0) {
        const wps = wordCount / sentCount;
        const spw = syllables / wordCount;
        ease = Math.max(0, Math.min(100, Math.round(206.835 - 1.015 * wps - 84.6 * spw)));
        grade = Math.max(0, Math.round((0.39 * wps + 11.8 * spw - 15.59) * 10) / 10);
      }

      const clicheMatches = raw.match(CLICHE_RE) || [];
      const passiveMatches = raw.match(PASSIVE_RE) || [];

      if (rdStats) {
        rdStats.innerHTML = `
          <div class="stat-tile"><strong>${wordCount ? grade.toFixed(1) : '0.0'}</strong><span>FK Grade Level</span></div>
          <div class="stat-tile"><strong>${ease}</strong><span>Reading Ease (0–100)</span></div>
          <div class="stat-tile"><strong>${wordCount} / ${sentCount}</strong><span>Words / Sentences</span></div>
          <div class="stat-tile"><strong>${passiveMatches.length}</strong><span>Passive Phrases</span></div>
        `;
      }
      if (rdClicheCount) {
        rdClicheCount.textContent = `${clicheMatches.length} AI cliché${clicheMatches.length === 1 ? '' : 's'} detected`;
      }
      if (rdHighlight) {
        rdHighlight.innerHTML = raw.trim()
          ? highlightText(raw)
          : '<span style="color:var(--muted)">Paste prose above or click Load Sample to inspect reading level, passive voice, and AI clichés.</span>';
      }
    }

    rdInput.addEventListener('input', analyzeReadability);
    document.getElementById('rdSampleBtn')?.addEventListener('click', () => {
      rdInput.value = "In today's fast-paced world, it's important to note that teams must delve into cutting-edge workflows to unlock the power of automation. Clear documentation was written by engineers, and robust playbooks were shared across departments. Moreover, short sentences keep readers focused on real outcomes.";
      analyzeReadability();
      window.PBStore?.awardXP?.(4, 'tool');
    });
    document.getElementById('rdStripBtn')?.addEventListener('click', () => {
      const before = rdInput.value || '';
      const count = (before.match(CLICHE_RE) || []).length;
      if (!before.trim()) { toast('Paste text first.'); return; }
      const cleaned = before
        .replace(new RegExp(`\\b(${CLICHE_LIST.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b[,:]?\\s*`, 'gi'), '')
        .replace(/[ \t]{2,}/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .replace(/(^|\.\s+)([a-z])/g, (m, p1, ch) => p1 + ch.toUpperCase())
        .trim();
      rdInput.value = cleaned;
      analyzeReadability();
      window.PBStore?.awardXP?.(6, 'tool');
      toast(count ? `Stripped ${count} AI cliché phrase${count === 1 ? '' : 's'}!` : 'Already clean of common AI clichés!');
    });
    analyzeReadability();
  }

  // ===== 3. PROMPT COMPRESSOR & VARIABLE EXTRACTOR (/tools/prompt-compressor/) =====
  const pcInput = document.getElementById('pcInput');
  if (pcInput) {
    const pcStats = document.getElementById('pcStats');
    const pcOut = document.getElementById('pcOut');
    const pcVarsOut = document.getElementById('pcVarsOut');

    function compressPromptText(raw) {
      let s = raw.replace(/\r\n/g, '\n');
      const fillerPatterns = [
        /\bplease be so kind as to\b/gi,
        /\bi would really appreciate it if you could\b/gi,
        /\bi would like you to\b/gi,
        /\bcould you please\b/gi,
        /\bcan you please\b/gi,
        /\bkindly help me\b/gi,
        /\bplease make sure that you\b/gi,
        /\bmake sure that you\b/gi,
        /\bin today's fast-paced world,?\b/gi,
        /\bit's important to note that\b/gi,
        /\bit is worth noting that\b/gi,
        /\bas an ai language model,?\b/gi,
        /\bact as if you are\b/gi,
        /\bdelve into\b/gi,
        /\bunlock the power of\b/gi,
        /\bplease\b\s*/gi,
      ];
      fillerPatterns.forEach(re => { s = s.replace(re, ''); });

      const tightPairs = [
        [/\bin order to\b/gi, 'to'],
        [/\bdue to the fact that\b/gi, 'because'],
        [/\bat this point in time\b/gi, 'now'],
        [/\bfor the purpose of\b/gi, 'for'],
        [/\ba large number of\b/gi, 'many'],
        [/\bin the event that\b/gi, 'if'],
        [/\bwith regard to\b/gi, 'about'],
        [/\bprior to\b/gi, 'before'],
      ];
      tightPairs.forEach(([re, rep]) => { s = s.replace(re, rep); });

      return s
        .replace(/^[ \t]+|[ \t]+$/gm, '')
        .replace(/[ \t]{2,}/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .replace(/\s+([,.;:!?])/g, '$1')
        .trim();
    }

    function runCompress() {
      const raw = pcInput.value || '';
      if (!raw.trim()) {
        if (pcStats) {
          pcStats.innerHTML = `
            <div class="stat-tile"><strong>0</strong><span>Original Tokens</span></div>
            <div class="stat-tile"><strong>0</strong><span>Compressed Tokens</span></div>
            <div class="stat-tile"><strong>0</strong><span>Tokens Saved</span></div>
            <div class="stat-tile"><strong>0%</strong><span>Savings</span></div>
          `;
        }
        if (pcOut) pcOut.textContent = '';
        if (pcVarsOut) pcVarsOut.textContent = '';
        return;
      }

      const compressed = compressPromptText(raw);
      const origTok = estimateTokens(raw);
      const compTok = estimateTokens(compressed);
      const savedTok = Math.max(0, origTok - compTok);
      const pct = origTok > 0 ? Math.round((savedTok / origTok) * 100) : 0;

      const vars = [...new Set([...compressed.matchAll(/\[([^\]\n]{1,60})\]/g)].map(m => `[${m[1].trim()}]`))];

      if (pcStats) {
        pcStats.innerHTML = `
          <div class="stat-tile"><strong>${origTok.toLocaleString()}</strong><span>Original Tokens</span></div>
          <div class="stat-tile"><strong>${compTok.toLocaleString()}</strong><span>Compressed Tokens</span></div>
          <div class="stat-tile"><strong>${savedTok.toLocaleString()}</strong><span>Tokens Saved</span></div>
          <div class="stat-tile"><strong>${pct}%</strong><span>Savings</span></div>
        `;
      }
      if (pcOut) pcOut.textContent = compressed;
      if (pcVarsOut) {
        pcVarsOut.textContent = vars.length
          ? vars.map((v, i) => `${i + 1}. ${v}`).join('\n')
          : 'No [VARIABLE] placeholders found — wrap dynamic fields in [BRACKETS] for 1-click reuse.';
      }
    }

    document.getElementById('pcRunBtn')?.addEventListener('click', () => {
      if (!pcInput.value.trim()) { toast('Paste a prompt to compress first.'); return; }
      runCompress();
      window.PBStore?.awardXP?.(6, 'tool');
      toast('Prompt compressed!');
    });
    document.getElementById('pcSampleBtn')?.addEventListener('click', () => {
      pcInput.value = "Could you please act as if you are a senior SaaS product marketer? In today's fast-paced world, it's important to note that clarity converts. Please be so kind as to audit [LANDING_PAGE_URL] for [TARGET_AUDIENCE] in order to identify conversion leaks. Make sure that you return a 5-bullet action plan due to the fact that our team needs fast wins for [PRODUCT_NAME].";
      runCompress();
      window.PBStore?.awardXP?.(4, 'tool');
    });
    document.getElementById('pcCopyBtn')?.addEventListener('click', () => {
      if (!pcOut?.textContent) { toast('Compress a prompt first.'); return; }
      copy(pcOut.textContent, 'Compressed prompt copied!');
    });
    document.getElementById('pcCopyVarsBtn')?.addEventListener('click', () => {
      if (!pcVarsOut?.textContent) { toast('No variables extracted yet.'); return; }
      copy(pcVarsOut.textContent, 'Extracted variables copied!');
    });
    pcInput.addEventListener('input', runCompress);
    runCompress();
  }

  // ===== 4. SOCIAL THREAD SPLITTER (/tools/thread-splitter/) =====
  const tsInput = document.getElementById('tsInput');
  if (tsInput) {
    const tsLimit = document.getElementById('tsLimit');
    const tsNumbering = document.getElementById('tsNumbering');
    const tsList = document.getElementById('tsList');

    function splitIntoUnits(text) {
      const paras = text.replace(/\r\n/g, '\n').split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
      const units = [];
      for (const p of paras) {
        const sentences = p.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
        units.push({ type: 'para-start', text: sentences[0] || p });
        for (let i = 1; i < sentences.length; i++) {
          units.push({ type: 'sentence', text: sentences[i] });
        }
      }
      return units;
    }

    function chunkUnits(units, maxChars) {
      const posts = [];
      let current = '';

      function pushHardWords(str) {
        const words = str.split(/\s+/).filter(Boolean);
        for (const w of words) {
          if (w.length > maxChars) {
            if (current) { posts.push(current); current = ''; }
            const chars = Array.from(w);
            let chunk = '';
            for (const ch of chars) {
              if (chunk && chunk.length + ch.length > maxChars) {
                posts.push(chunk);
                chunk = ch;
              } else {
                chunk += ch;
              }
            }
            if (chunk) posts.push(chunk);
            continue;
          }
          const sep = current ? ' ' : '';
          if (current.length + sep.length + w.length <= maxChars) {
            current += sep + w;
          } else {
            if (current) posts.push(current);
            current = w;
          }
        }
      }

      for (const u of units) {
        const sep = !current ? '' : (u.type === 'para-start' ? '\n\n' : ' ');
        if (current.length + sep.length + u.text.length <= maxChars) {
          current += sep + u.text;
        } else if (u.text.length <= maxChars) {
          if (current) posts.push(current);
          current = u.text;
        } else {
          if (current) { posts.push(current); current = ''; }
          pushHardWords(u.text);
        }
      }
      if (current) posts.push(current);
      return posts;
    }

    function splitThread(raw, limit, useNumbering) {
      const clean = raw.trim();
      if (!clean) return [];
      const units = splitIntoUnits(clean);
      const singlePass = chunkUnits(units, limit);
      if (!useNumbering || singlePass.length <= 1) return singlePass;

      // Converge numbering suffix width (e.g. " 9/9" -> 4, " 10/10" -> 6, " 100/100" -> 8)
      let suffixReserve = ` ${singlePass.length}/${singlePass.length}`.length;
      let posts = singlePass;
      for (let pass = 0; pass < 3; pass++) {
        posts = chunkUnits(units, Math.max(40, limit - suffixReserve));
        const exactReserve = ` ${posts.length}/${posts.length}`.length;
        if (exactReserve <= suffixReserve) break;
        suffixReserve = exactReserve;
      }
      if (posts.length <= 1) return posts;
      return posts.map((p, i) => `${p} ${i + 1}/${posts.length}`);
    }

    let currentPosts = [];
    function renderThread() {
      const raw = tsInput.value || '';
      const limit = Math.max(40, Number(tsLimit?.value || 280));
      const useNum = !!tsNumbering?.checked;
      currentPosts = splitThread(raw, limit, useNum);

      if (!currentPosts.length) {
        tsList.innerHTML = `<div class="empty-state"><h3>No thread posts yet</h3><p>Paste a long post, essay, or script above — or click <strong>Load Sample</strong> to split cleanly by sentences.</p></div>`;
        return;
      }

      tsList.innerHTML = currentPosts.map((post, i) => `
        <div class="prompt-box" style="margin-bottom:12px">
          <div class="prompt-box-head">
            <strong>Post ${i + 1} / ${currentPosts.length} · ${post.length} / ${limit} chars</strong>
            <button class="btn-secondary btn-sm" type="button" data-ts-copy="${i}">Copy Post</button>
          </div>
          <pre class="prompt-pre" style="font-family:var(--sans);padding:16px 20px">${esc(post)}</pre>
        </div>
      `).join('');
    }

    tsList?.addEventListener('click', e => {
      const btn = e.target.closest('[data-ts-copy]');
      if (!btn) return;
      const idx = Number(btn.dataset.tsCopy);
      if (currentPosts[idx]) copy(currentPosts[idx], `Post ${idx + 1} copied!`);
    });

    document.getElementById('tsSampleBtn')?.addEventListener('click', () => {
      tsInput.value = [
        'Most AI prompts fail because people ask for a finished deliverable before defining the audience, constraints, and format.',
        'Instead of writing one vague sentence, break your brief into four crisp blocks: Role, Goal, Must-Not Rules, and Output Shape. That simple shift eliminates 80% of generic filler on the very first run.',
        'Always add a grounding rule asking the AI to label uncertain claims as [uncertain] rather than guessing dates, quotes, or statistics.',
        'Finally, wrap reusable variables in [BRACKETS] so your best workflow turns into a 10-second template you can reuse every week.',
      ].join('\n\n');
      renderThread();
      window.PBStore?.awardXP?.(4, 'tool');
    });

    document.getElementById('tsCopyAllBtn')?.addEventListener('click', () => {
      if (!currentPosts.length) { toast('Paste text to split first.'); return; }
      copy(currentPosts.join('\n\n---\n\n'), `Copied all ${currentPosts.length} thread posts!`);
    });

    tsInput.addEventListener('input', renderThread);
    tsLimit?.addEventListener('change', renderThread);
    tsNumbering?.addEventListener('change', renderThread);
    renderThread();
  }
})();
