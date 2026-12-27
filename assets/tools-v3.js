/* AI Prompt Book Growth Engine v3.0 — 4 Additional Client-Side Free SEO Tools (Zero API calls) */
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
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
    }
    toast(msg);
    window.PBStore?.awardXP?.(5, 'tool');
  }

  // 1) JSON Prompt Validator (/tools/json-prompt-validator/)
  const jInput = document.getElementById('jsonValInput');
  if (jInput) {
    const status = document.getElementById('jsonValStatus');
    const out = document.getElementById('jsonValOut');
    const outWrap = document.getElementById('jsonOutWrap');
    document.getElementById('jsonValBtn')?.addEventListener('click', () => {
      const raw = (jInput.value || '').trim();
      if (!raw) {
        status.innerHTML = `<div class="tip-callout"><strong>Empty input</strong>Paste a JSON prompt object or messages array above first.</div>`;
        if (outWrap) outWrap.style.display = 'none';
        return;
      }
      try {
        const obj = JSON.parse(raw);
        const isArray = Array.isArray(obj);
        const isObj = obj !== null && typeof obj === 'object' && !isArray;
        const keys = isObj ? Object.keys(obj) : [];
        const checks = isObj ? [
          ['Valid JSON object', true],
          ['Has role / system field', keys.some(k => /role|system/i.test(k))],
          ['Has task / instructions / prompt field', keys.some(k => /task|instruction|prompt|objective|goal|content/i.test(k))],
          ['Has rules / constraints field', keys.some(k => /rule|constraint|guardrail/i.test(k))],
          ['Has output_format / schema field', keys.some(k => /format|schema|output/i.test(k))],
        ] : isArray ? [
          ['Valid JSON array', true],
          ['Non-empty messages array', obj.length > 0],
          ['Items are objects with role/content', obj.length > 0 && obj.every(m => m && typeof m === 'object' && !Array.isArray(m) && ('role' in m || 'content' in m || 'prompt' in m))],
          ['Contains system / role prompt', obj.some(m => m && typeof m === 'object' && /system|developer/i.test(String(m.role || '')))],
        ] : [
          ['Valid JSON syntax', true],
          ['Structured JSON object or array (got primitive)', false],
        ];
        status.innerHTML = `<div class="checks-grid">${checks.map(([label, ok]) => `<div class="check-row ${ok ? 'pass' : 'miss'}"><span class="check-icon">${ok ? '✓' : '×'}</span><strong>${esc(label)}</strong></div>`).join('')}</div>`;
        out.textContent = JSON.stringify(obj, null, 2);
        if (outWrap) outWrap.style.display = 'block';
        window.PBStore?.awardXP?.(6, 'tool');
        toast(isObj || isArray ? 'Valid JSON formatted!' : 'Valid JSON primitive — wrap in an object for prompt schemas.');
      } catch (err) {
        status.innerHTML = `<div class="tip-callout" style="border-left-color:#c95240;background:rgba(201,82,64,.1)"><strong style="color:#c95240">Invalid JSON</strong>${esc(err.message)}</div>`;
        if (outWrap) outWrap.style.display = 'none';
      }
    });
    document.getElementById('jsonMinBtn')?.addEventListener('click', () => {
      const raw = (jInput.value || '').trim();
      if (!raw) { toast('Paste JSON first.'); return; }
      try {
        out.textContent = JSON.stringify(JSON.parse(raw));
        if (outWrap) outWrap.style.display = 'block';
        toast('Minified JSON ready!');
      } catch { toast('Fix JSON syntax errors first.'); }
    });
    document.getElementById('jsonCopyBtn')?.addEventListener('click', () => copy(out.textContent, 'JSON copied!'));
  }

  // 2) Expert Role / Persona Generator (/tools/role-generator/)
  const rForm = document.getElementById('roleGenForm');
  if (rForm) {
    const out = document.getElementById('roleGenOut');
    const wrap = document.getElementById('roleGenWrap');
    rForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(rForm);
      const domain = String(fd.get('domain') || 'product strategy').trim();
      const yrs = String(fd.get('years') || '12+').trim();
      const style = String(fd.get('style') || 'direct, calm, zero-fluff');
      const lens = String(fd.get('lens') || 'evidence over hype');
      const fmt = String(fd.get('fmt') || 'xml');
      const body = `You are a principal specialist in ${domain} with ${yrs} years of hands-on shipping experience. Your communication style is ${style}. Your default decision lens is ${lens}. Flag uncertainty explicitly as [uncertain], avoid generic filler, and prioritize concrete next actions over abstract theory.`;
      out.textContent = fmt === 'xml' ? `<role>\n${body}\n</role>` : `## Role\n${body}`;
      wrap.style.display = 'block';
      window.PBStore?.awardXP?.(5, 'tool');
      toast('Role block generated!');
    });
    document.getElementById('roleCopyBtn')?.addEventListener('click', () => copy(out.textContent, 'Role block copied!'));
  }

  // 3) Negative Prompt Builder (/tools/negative-prompt/)
  const negForm = document.getElementById('negForm');
  if (negForm) {
    const presets = {
      photo: ['blurry', 'low resolution', 'oversaturated', 'plastic skin sheen', 'airbrushed face', 'harsh flash glare', 'extra fingers', 'deformed hands', 'watermark', 'text overlay'],
      product: ['cluttered background', 'gibberish text', 'fake logos', 'floating shadows', 'watermarks', 'cheap plastic reflection', 'harsh neon glare', 'cropped edges', 'dust speckles'],
      portrait: ['extra limbs', 'asymmetric eyes', 'deformed hands', 'wax-figure skin', 'uncanny smile', 'blurry iris', 'cropped forehead', 'watermark', 'text'],
      interior: ['fisheye distortion', 'tilted vertical walls', 'messy clutter', 'oversaturated HDR', 'floating furniture', 'harsh overhead fluorescent light', 'text', 'watermark'],
      logo: ['photorealism', 'complex gradients', 'tiny unreadable details', '3D bevel noise', 'garbled text', 'mockups', 'drop shadow clutter', 'watermarks'],
      anime: ['blurry lineart', 'inconsistent eyes', 'extra fingers', 'muddy colors', 'bad anatomy', 'low contrast', 'cropped head', 'watermark', 'text'],
    };
    const out = document.getElementById('negOutput');
    const sdOut = document.getElementById('negSdOutput');
    const listBox = document.getElementById('negCheckboxes');
    const presetSel = document.getElementById('negPreset');

    function renderPreset() {
      const items = presets[presetSel.value] || presets.photo;
      listBox.innerHTML = items.map(w => `<label class="pill" style="cursor:pointer;padding:6px 11px"><input type="checkbox" value="${esc(w)}" checked style="accent-color:var(--plum)" /> ${esc(w)}</label>`).join('');
      updateNeg();
    }
    function updateNeg() {
      const chosen = [...listBox.querySelectorAll('input:checked')].map(i => i.value);
      const extra = (document.getElementById('negExtra')?.value || '').trim();
      const all = [...new Set([...chosen, ...(extra ? extra.split(',').map(x => x.trim()).filter(Boolean) : [])])];
      out.textContent = all.length ? `--no ${all.join(', ')}` : '';
      sdOut.textContent = all.join(', ');
    }
    presetSel?.addEventListener('change', renderPreset);
    listBox?.addEventListener('change', updateNeg);
    document.getElementById('negExtra')?.addEventListener('input', updateNeg);
    document.getElementById('negCopyMj')?.addEventListener('click', () => {
      if (!out.textContent) { toast('Select at least one item or enter custom exclusions.'); return; }
      copy(out.textContent, 'Midjourney --no flags copied!');
    });
    document.getElementById('negCopySd')?.addEventListener('click', () => {
      if (!sdOut.textContent) { toast('Select at least one item or enter custom exclusions.'); return; }
      copy(sdOut.textContent, 'Negative prompt copied!');
    });
    renderPreset();
  }

  // 4) Context Window Fit Checker (/tools/word-to-token/)
  const ctxInput = document.getElementById('ctxInput');
  if (ctxInput) {
    const outBox = document.getElementById('ctxTableBody');
    const statsBox = document.getElementById('ctxStats');
    const windows = [
      { label: 'Compact / Legacy (32K)', limit: 32000 },
      { label: 'Standard Fast (128K)', limit: 128000 },
      { label: 'Long Context (200K)', limit: 200000 },
      { label: 'Extended (400K)', limit: 400000 },
      { label: 'Frontier Million (1M)', limit: 1000000 },
      { label: 'Ultra Long (2M)', limit: 2000000 },
    ];
    function runCtx() {
      const txt = ctxInput.value || '';
      const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
      const tokens = txt.trim() ? Math.max(1, Math.round((txt.length / 4.1) * 0.65 + words * 1.32 * 0.35)) : 0;
      const pages = (words / 500).toFixed(1);
      statsBox.innerHTML = `
        <div class="stat-tile"><strong>${tokens.toLocaleString()}</strong><span>Est. Tokens</span></div>
        <div class="stat-tile"><strong>${words.toLocaleString()}</strong><span>Words</span></div>
        <div class="stat-tile"><strong>${pages}</strong><span>Est. Pages (~500w)</span></div>
        <div class="stat-tile"><strong>${Math.ceil(words / 250)} min</strong><span>Reading Time</span></div>
      `;
      outBox.innerHTML = windows.map(w => {
        const pct = tokens ? Math.min(999, Math.round((tokens / w.limit) * 1000) / 10) : 0;
        const fits = tokens <= w.limit * 0.9;
        const chunks = Math.max(1, Math.ceil(tokens / (w.limit * 0.8)));
        return `<tr><td><strong>${esc(w.label)}</strong></td><td>${w.limit.toLocaleString()}</td><td>${pct}%</td><td>${fits ? '✓ Fits cleanly' : `Split into ${chunks} chunks`}</td></tr>`;
      }).join('');
    }
    ctxInput.addEventListener('input', runCtx);
    runCtx();
  }
})();
