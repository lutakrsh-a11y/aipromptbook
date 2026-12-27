/* AI Prompt Book V4.0 — 4 Additional Client-Side Free SEO Tools (16 Total, Zero API calls) */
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
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
    }
    toast(msg);
    window.PBStore?.awardXP?.(5, 'tool');
  }
  function dl(name, content) {
    const a = document.createElement('a');
    const u = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    a.href = u; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(u), 300);
    toast(`Downloaded ${name}`);
    window.PBStore?.awardXP?.(8, 'tool');
  }

  // 1) AI-Crawler robots.txt Generator (/tools/robots-ai/)
  const robForm = document.getElementById('robForm');
  if (robForm) {
    const out = document.getElementById('robOut');
    const bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'CCBot'];
    function genRob() {
      const sm = (document.getElementById('robSitemap')?.value || 'https://example.com/sitemap.xml').trim();
      const lines = ['User-agent: *', 'Allow: /', ''];
      bots.forEach(b => {
        const mode = robForm.querySelector(`select[data-bot="${b}"]`)?.value || 'Allow';
        lines.push(`User-agent: ${b}`, `${mode}: /`, '');
      });
      if (sm) lines.push(`Sitemap: ${sm}`);
      out.textContent = lines.join('\n').trim() + '\n';
    }
    robForm.addEventListener('input', genRob);
    robForm.addEventListener('change', genRob);
    document.getElementById('robCopyBtn')?.addEventListener('click', () => copy(out.textContent, 'robots.txt copied!'));
    document.getElementById('robDlBtn')?.addEventListener('click', () => dl('robots.txt', out.textContent));
    genRob();
  }

  // 2) Visual Word-Level Prompt Diff Highlighter (/tools/prompt-diff/)
  const diffBtn = document.getElementById('diffRunBtn');
  if (diffBtn) {
    diffBtn.addEventListener('click', () => {
      const rawA = (document.getElementById('diffA')?.value || '').trim();
      const rawB = (document.getElementById('diffB')?.value || '').trim();
      const wrap = document.getElementById('diffResultWrap');
      if (!rawA || !rawB) {
        if (wrap) wrap.style.display = 'none';
        toast('Paste both Original Prompt (A) and Revised Prompt (B) first.');
        return;
      }
      const a = rawA.split(/\s+/).filter(Boolean);
      const b = rawB.split(/\s+/).filter(Boolean);
      // Fast LCS table (bounded for browser responsiveness)
      const cap = 400;
      const truncated = a.length > cap || b.length > cap;
      const A = a.slice(0, cap), B = b.slice(0, cap);
      const m = A.length, n = B.length;
      const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
      for (let i = m - 1; i >= 0; i--) {
        for (let j = n - 1; j >= 0; j--) {
          dp[i][j] = A[i] === B[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
      }
      const html = [];
      let i = 0, j = 0, added = 0, removed = 0;
      while (i < m && j < n) {
        if (A[i] === B[j]) { html.push(esc(A[i])); i++; j++; }
        else if (dp[i + 1][j] >= dp[i][j + 1]) { html.push(`<del class="diff-del">${esc(A[i])}</del>`); i++; removed++; }
        else { html.push(`<ins class="diff-ins">${esc(B[j])}</ins>`); j++; added++; }
      }
      while (i < m) { html.push(`<del class="diff-del">${esc(A[i++])}</del>`); removed++; }
      while (j < n) { html.push(`<ins class="diff-ins">${esc(B[j++])}</ins>`); added++; }
      wrap.style.display = 'block';
      const notice = truncated
        ? `<div class="tip-callout" style="margin:0 0 12px"><strong>Notice: 400-word limit per side</strong>Input has ${a.length} (A) and ${b.length} (B) words. Showing diff for the first 400 words per side.</div>`
        : '';
      document.getElementById('diffStats').innerHTML = `${notice}<span>+${added} words added · -${removed} words removed</span>`;
      document.getElementById('diffOut').innerHTML = html.join(' ');
      window.PBStore?.awardXP?.(6, 'tool');
    });
  }

  // 3) Google SERP Title, Meta & Slug Previewer (/tools/meta-preview/)
  const mpForm = document.getElementById('mpForm');
  if (mpForm) {
    const tIn = document.getElementById('mpTitle');
    const dIn = document.getElementById('mpDesc');
    const uIn = document.getElementById('mpUrl');
    const prev = document.getElementById('mpPreview');
    function updateMp() {
      const t = (tIn?.value || '').trim();
      const d = (dIn?.value || '').trim();
      const rawU = (uIn?.value || 'https://example.com/page/').trim();
      const u = safeUrl(rawU) ? rawU : 'https://example.com/page/';
      const slug = t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64);
      document.getElementById('mpTitleCount').textContent = `${t.length} / 60 chars ${t.length > 60 ? '(may truncate)' : '(ideal)'}`;
      document.getElementById('mpDescCount').textContent = `${d.length} / 155 chars ${d.length > 160 ? '(may truncate)' : '(ideal)'}`;
      document.getElementById('mpSlugOut').textContent = slug ? `/${slug}/` : '/';
      prev.innerHTML = `<div style="font-size:12.5px;color:var(--muted);word-break:break-all">${esc(u)}</div><div class="serp-preview-title">${esc(t || 'Your Page Title Appears Here')}</div><div style="font-size:14px;color:var(--ink-soft);line-height:1.45">${esc(d || 'Your meta description preview appears cleanly here inside Google Search results.')}</div>`;
    }
    [tIn, dIn, uIn].forEach(el => el?.addEventListener('input', updateMp));
    document.getElementById('mpCopySlug')?.addEventListener('click', () => copy(document.getElementById('mpSlugOut').textContent, 'SEO slug copied!'));
    updateMp();
  }

  // 4) JSON-LD Schema Generator (/tools/schema-generator/)
  const schForm = document.getElementById('schForm');
  if (schForm) {
    const out = document.getElementById('schOut');
    const wrap = document.getElementById('schWrap');
    const typeSel = document.getElementById('schType');
    const submitBtn = schForm.querySelector('button[type="submit"]');
    const today = new Date().toISOString().slice(0, 10);

    // Inject Article extras (author, dateModified) and FAQPage multi-Q&A repeater
    const articleExtras = document.createElement('div');
    articleExtras.id = 'schArticleExtras';
    articleExtras.className = 'form-grid';
    articleExtras.style.marginTop = '14px';
    articleExtras.innerHTML = `
      <div class="form-field"><label for="schAuthor">Author Name</label><input id="schAuthor" name="author" placeholder="e.g., Jane Doe" /></div>
      <div class="form-field"><label for="schDateMod">Date Modified</label><input id="schDateMod" name="dateModified" type="date" value="${today}" /></div>
    `;

    const faqExtras = document.createElement('div');
    faqExtras.id = 'schFaqExtras';
    faqExtras.style.cssText = 'display:none;margin-top:14px';
    faqExtras.innerHTML = `
      <div id="schFaqRows" style="display:grid;gap:12px"></div>
      <button class="btn-secondary btn-sm" id="schAddFaqBtn" type="button" style="margin-top:10px">+ Add Question</button>
    `;

    if (submitBtn) {
      schForm.insertBefore(articleExtras, submitBtn);
      schForm.insertBefore(faqExtras, submitBtn);
    }

    function addFaqRow(qVal = '', aVal = '') {
      const rowsBox = document.getElementById('schFaqRows');
      if (!rowsBox) return;
      const idx = rowsBox.children.length + 2;
      const row = document.createElement('div');
      row.className = 'form-grid sch-faq-row';
      row.style.cssText = 'padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--paper)';
      row.innerHTML = `
        <div class="form-field full"><label>Question #${idx}</label><input class="sch-faq-q" placeholder="Another question…" value="${esc(qVal)}" /></div>
        <div class="form-field full"><label>Answer #${idx}</label><textarea class="sch-faq-a" style="min-height:72px;font-family:var(--sans)" placeholder="Answer…">${esc(aVal)}</textarea></div>
      `;
      rowsBox.appendChild(row);
    }

    document.getElementById('schAddFaqBtn')?.addEventListener('click', () => addFaqRow());

    function syncSchemaFields() {
      const t = typeSel?.value || 'Article';
      articleExtras.style.display = t === 'Article' ? 'grid' : 'none';
      faqExtras.style.display = t === 'FAQPage' ? 'block' : 'none';
    }
    typeSel?.addEventListener('change', syncSchemaFields);
    syncSchemaFields();

    schForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(schForm);
      const type = String(fd.get('type') || 'Article');
      const name = String(fd.get('name') || '').trim();
      const url = String(fd.get('url') || '').trim();
      const desc = String(fd.get('desc') || '').trim();
      const author = String(fd.get('author') || '').trim();
      const dateMod = String(fd.get('dateModified') || today).trim() || today;

      if (!safeUrl(url)) {
        toast('Enter a valid http:// or https:// URL.');
        return;
      }

      let obj;
      if (type === 'SoftwareApplication') {
        obj = {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name,
          url,
          description: desc,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any (Web Browser)',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        };
      } else if (type === 'Organization') {
        obj = { '@context': 'https://schema.org', '@type': 'Organization', name, url, description: desc };
      } else if (type === 'FAQPage') {
        const qaList = [{ q: name || 'How does this work?', a: desc || 'Paste your answer here.' }];
        document.querySelectorAll('#schFaqRows .sch-faq-row').forEach(r => {
          const q = (r.querySelector('.sch-faq-q')?.value || '').trim();
          const a = (r.querySelector('.sch-faq-a')?.value || '').trim();
          if (q && a) qaList.push({ q, a });
        });
        obj = {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: qaList.map(item => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        };
      } else {
        obj = {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: name,
          url,
          description: desc,
          author: { '@type': 'Person', name: author || 'Editorial Team' },
          datePublished: today,
          dateModified: dateMod,
        };
      }
      const jsonLd = JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');
      out.textContent = `<script type="application/ld+json">\n${jsonLd}\n</script>`;
      wrap.style.display = 'block';
      window.PBStore?.awardXP?.(6, 'tool');
      toast('JSON-LD schema generated!');
    });
    document.getElementById('schCopyBtn')?.addEventListener('click', () => copy(out.textContent, 'JSON-LD copied!'));
  }
})();
