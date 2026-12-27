(() => {
  const SAVED_KEY = 'pb_saved_slugs';
  const THEME_KEY = 'pb_theme';
  let indexCache = null;

  const esc = (s = '') => String(s).replace(/[&<>'"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[c]));
  const safeSlug = s => typeof s === 'string' && /^[a-z0-9-]+$/i.test(s);
  const safeUrl = u => typeof u === 'string' && /^https?:\/\//i.test(u.trim());

  function getSaved() {
    try {
      const arr = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
      return Array.isArray(arr) ? arr.filter(safeSlug) : [];
    } catch { return []; }
  }
  function setSaved(list) {
    const clean = Array.isArray(list) ? list.filter(safeSlug) : [];
    localStorage.setItem(SAVED_KEY, JSON.stringify([...new Set(clean)]));
    updateSavedUI();
  }
  function toggleSaved(slug) {
    if (!safeSlug(slug)) return false;
    const list = getSaved();
    const exists = list.includes(slug);
    const next = exists ? list.filter(x => x !== slug) : [...list, slug];
    setSaved(next);
    if (!exists) window.PBStore?.awardXP?.(5, 'save');
    toast(exists ? 'Removed from saved prompts.' : 'Saved to My Library (+5 XP)!');
    return !exists;
  }
  function updateSavedUI() {
    const saved = getSaved();
    document.querySelectorAll('[data-saved-count]').forEach(el => {
      el.textContent = saved.length;
    });
    document.querySelectorAll('[data-save-btn]').forEach(btn => {
      const active = saved.includes(btn.dataset.saveBtn);
      btn.classList.toggle('saved', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (btn.classList.contains('heart-btn')) btn.textContent = active ? '♥' : '♡';
      else btn.textContent = active ? '♥ Saved' : '♡ Save';
    });
  }

  function toast(msg) {
    let el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2400);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toast('Prompt copied (+10 XP) — ready to paste!');
    window.PBStore?.awardXP?.(10, 'copy');
    showPostCopyLeadStrip();
  }

  function showPostCopyLeadStrip() {
    if (document.getElementById('postCopyStrip')) return;
    const actions = document.querySelector('.prompt-actions');
    if (!actions) return;
    const bar = document.createElement('div');
    bar.id = 'postCopyStrip';
    bar.style.cssText = 'margin:12px 18px 16px;padding:12px 16px;border-radius:10px;background:var(--plum-soft);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:13.5px';
    bar.innerHTML = `<span style="color:var(--ink)"><strong>Copied!</strong> Want 4 free offline prompt packs (.md) in Notion or Obsidian?</span><a class="btn-primary btn-sm" href="/free-pack/?utm_source=postcopy">Get Free Packs →</a>`;
    actions.insertAdjacentElement('afterend', bar);
  }

  // Theme toggle
  const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
  document.documentElement.dataset.theme = savedTheme;
  document.addEventListener('click', e => {
    const tBtn = e.target.closest('[data-action="theme"]');
    if (tBtn) {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem(THEME_KEY, next);
      return;
    }
    const menuBtn = e.target.closest('#menuBtn');
    if (menuBtn) {
      document.getElementById('mainNav')?.classList.toggle('open');
      return;
    }
    const saveBtn = e.target.closest('[data-save-btn]');
    if (saveBtn) {
      e.preventDefault();
      toggleSaved(saveBtn.dataset.saveBtn);
      return;
    }
    const copyBtn = e.target.closest('[data-copy-prompt]');
    if (copyBtn) {
      e.preventDefault();
      const targetId = copyBtn.dataset.copyPrompt;
      const el = document.getElementById(targetId);
      if (el) copyText(el.innerText || el.textContent);
      return;
    }
    const copyRaw = e.target.closest('[data-copy-raw]');
    if (copyRaw) {
      e.preventDefault();
      copyText(copyRaw.dataset.copyRaw);
      return;
    }
    const shareBtn = e.target.closest('[data-share-url]');
    if (shareBtn) {
      e.preventDefault();
      const url = shareBtn.dataset.shareUrl || location.href;
      if (navigator.share) {
        navigator.share({ title: document.title, url }).catch(() => {});
      } else {
        copyText(url);
        toast('Prompt link copied!');
      }
      return;
    }
    if (e.target.closest('[data-action="open-search"]')) {
      openCmd();
      return;
    }
    const dlBtn = e.target.closest('[data-download-prompt]');
    if (dlBtn) {
      e.preventDefault();
      const el = document.getElementById(dlBtn.dataset.downloadPrompt);
      if (el) {
        const blob = new Blob([el.innerText || el.textContent], { type: 'text/plain;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${dlBtn.dataset.filename || 'prompt'}.txt`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 300);
        toast('Downloaded .txt (+8 XP)!');
        window.PBStore?.awardXP?.(8, 'copy');
      }
      return;
    }
    const mdBtn = e.target.closest('[data-copy-md]');
    if (mdBtn) {
      e.preventDefault();
      const el = document.getElementById(mdBtn.dataset.copyMd);
      if (el) {
        const md = `# ${mdBtn.dataset.mdTitle || 'AI Prompt'}\n\n\`\`\`text\n${el.innerText || el.textContent}\n\`\`\`\n\n> From ${location.href}`;
        copyText(md);
      }
      return;
    }
    const folderBtn = e.target.closest('[data-add-folder]');
    if (folderBtn && window.PBStore) {
      e.preventDefault();
      const slug = folderBtn.dataset.addFolder;
      if (!safeSlug(slug)) return;
      const sel = document.getElementById('promptFolderSelect');
      const target = sel?.value || 'Favorites';
      const added = window.PBStore.toggleInFolder(target, slug);
      toast(added ? `Added to "${target}" (+5 XP)!` : `Removed from "${target}".`);
      return;
    }
    if (e.target.id === 'cmdBackdrop' || e.target.closest('[data-action="close-search"]')) {
      closeCmd();
      return;
    }
  });

  // Load search index lazily
  async function loadIndex() {
    if (indexCache) return indexCache;
    const res = await fetch('/prompts-index.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    indexCache = await res.json();
    return indexCache;
  }

  // Command palette (Cmd+K / Ctrl+K)
  function openCmd() {
    const bd = document.getElementById('cmdBackdrop');
    if (!bd) return;
    bd.classList.add('open');
    const inp = document.getElementById('cmdInput');
    if (inp) {
      inp.focus();
      renderCmdResults(inp.value);
    }
  }
  function closeCmd() {
    document.getElementById('cmdBackdrop')?.classList.remove('open');
  }
  async function renderCmdResults(q = '') {
    const box = document.getElementById('cmdResults');
    if (!box) return;
    const data = await loadIndex();
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = terms.length
      ? data.filter(p => {
          const hay = (p.t + ' ' + p.d + ' ' + p.c + ' ' + p.cn + ' ' + p.m + ' ' + (p.g || '')).toLowerCase();
          return terms.every(tk => hay.includes(tk));
        }).slice(0, 14)
      : data.slice(0, 10);
    if (!matches.length) {
      box.innerHTML = `<div style="padding:20px;text-align:center;color:var(--muted);font-size:14px">No featured prompt matched “${esc(q)}”. <a href="/vault/?q=${encodeURIComponent(q)}" style="color:var(--plum);font-weight:600">Search the 2,700+ Prompt Vault →</a></div>`;
      return;
    }
    box.innerHTML = matches.filter(p => safeSlug(p.s)).map(p => `
      <a class="cmd-item" href="/prompt/${esc(p.s)}/">
        <div>
          <strong>${esc(p.t)}</strong>
          <small>${esc(p.cn)} · ${esc(p.m)}</small>
        </div>
        <span class="pill">Open →</span>
      </a>
    `).join('');
  }
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmd();
    } else if (e.key === 'Escape') {
      closeCmd();
    }
  });
  document.getElementById('cmdInput')?.addEventListener('input', e => renderCmdResults(e.target.value));

  // Hero search redirect to /explore/
  document.getElementById('heroSearchForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const q = document.getElementById('heroSearchInput')?.value?.trim() || '';
    location.href = q ? `/explore/?q=${encodeURIComponent(q)}` : '/explore/';
  });

  // Interactive [Variable] Live Replacer on prompt detail pages
  const varBox = document.getElementById('varPanel');
  const promptDisplay = document.getElementById('promptText');
  if (varBox && promptDisplay) {
    const rawTemplate = promptDisplay.dataset.raw || promptDisplay.textContent;
    const varRegex = /\[([^\]\n]{1,60})\]/g;
    const found = [];
    let m;
    while ((m = varRegex.exec(rawTemplate)) !== null) {
      const label = m[1].trim();
      if (!found.includes(label) && !/^uncertain$|^pause$|^visual$/i.test(label)) {
        found.push(label);
      }
    }
    if (found.length) {
      const fields = found.slice(0, 10);
      varBox.innerHTML = `
        <h3>Customize placeholders before copying</h3>
        <p>Fill in any fields below to live-update the prompt above — leave blank to keep the bracket.</p>
        <div class="var-grid">
          ${fields.map((label, i) => `
            <div class="var-field">
              <label for="vf_${i}">${esc(label)}</label>
              <input id="vf_${i}" data-var="${esc(label)}" placeholder="${esc(label)}" />
            </div>
          `).join('')}
        </div>
      `;
      varBox.addEventListener('input', () => {
        let out = rawTemplate;
        varBox.querySelectorAll('input[data-var]').forEach(inp => {
          const val = inp.value.trim();
          if (val) {
            const key = inp.dataset.var.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            out = out.replace(new RegExp('\\[' + key + '\\]', 'g'), () => val);
          }
        });
        promptDisplay.textContent = out;
        // Also update ChatGPT / Claude / Perplexity deep-link URLs
        document.querySelectorAll('[data-launch-base]').forEach(a => {
          if (safeUrl(a.dataset.launchBase)) {
            a.href = a.dataset.launchBase + encodeURIComponent(out.slice(0, 1800));
          }
        });
      });
    } else {
      varBox.style.display = 'none';
    }
  }

  // Explore page interactive client-side filtering
  const exploreGrid = document.getElementById('exploreGrid');
  if (exploreGrid) {
    const qInput = document.getElementById('filterQuery');
    const cSelect = document.getElementById('filterCat');
    const mSelect = document.getElementById('filterModel');
    const oSelect = document.getElementById('filterOrigin');
    const countEl = document.getElementById('filterCount');
    const savedToggle = document.getElementById('filterSavedOnly');
    const params = new URLSearchParams(location.search);
    if (params.get('q') && qInput) qInput.value = params.get('q');
    if (params.get('cat') && cSelect) cSelect.value = params.get('cat');
    if (params.get('model') && mSelect) mSelect.value = params.get('model');
    if (params.get('saved') === '1' && savedToggle) savedToggle.checked = true;

    let showLimit = 48;
    const loadMoreBtn = document.getElementById('loadMoreBtn');

    function renderExplore(reset = false) {
      if (reset) showLimit = 48;
      loadIndex().then(data => {
        const qTerms = (qInput?.value || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
        const cat = cSelect?.value || '';
        const model = mSelect?.value || '';
        const origin = oSelect?.value || '';
        const onlySaved = !!savedToggle?.checked;
        const saved = getSaved();

        let filtered = data.filter(p => {
          if (cat && p.c !== cat) return false;
          if (model && p.m !== model) return false;
          if (origin && p.o !== origin) return false;
          if (onlySaved && !saved.includes(p.s)) return false;
          if (qTerms.length) {
            const hay = (p.t + ' ' + p.d + ' ' + p.cn + ' ' + p.m + ' ' + (p.g || '')).toLowerCase();
            if (!qTerms.every(tk => hay.includes(tk))) return false;
          }
          return true;
        });

        const slice = filtered.slice(0, showLimit);
        if (countEl) {
          countEl.textContent = filtered.length
            ? `Showing ${slice.length} of ${filtered.length} curated prompts`
            : 'No curated prompts matched your filters.';
        }
        exploreGrid.innerHTML = slice.filter(p => safeSlug(p.s)).map(p => `
          <article class="prompt-card">
            <div class="card-art accent-${esc(p.a)}">
              <span class="art-model">${esc(p.m)}</span>
              <span class="pill ${p.o === 'original' ? 'orig' : 'community'}">${p.o === 'original' ? 'Pro Full' : (p.dp ? 'Deep Prompt' : 'Ready')}</span>
            </div>
            <div class="card-body">
              <div class="card-top">
                <span class="pill">${esc(p.cn)}</span>
                <button class="heart-btn" data-save-btn="${esc(p.s)}" aria-label="Save prompt">♡</button>
              </div>
              <h3 class="card-title"><a href="/prompt/${esc(p.s)}/">${esc(p.t)}</a></h3>
              <p class="card-desc">${esc(p.d)}</p>
              <div class="card-foot">
                <span class="card-meta">${esc(p.df || 'Beginner')} · ${p.dp ? 'Full brief' : 'Quick'}</span>
                <div class="card-btns">
                  <a class="btn-secondary btn-sm" href="/prompt/${esc(p.s)}/">Use prompt →</a>
                </div>
              </div>
            </div>
          </article>
        `).join('');
        if (loadMoreBtn) {
          loadMoreBtn.style.display = filtered.length > showLimit ? 'inline-flex' : 'none';
        }
        updateSavedUI();
      });
    }
    [qInput, cSelect, mSelect, oSelect, savedToggle].forEach(el => {
      if (!el) return;
      el.addEventListener(el.tagName === 'INPUT' && el.type === 'search' ? 'input' : 'change', () => renderExplore(true));
    });
    loadMoreBtn?.addEventListener('click', () => { showLimit += 48; renderExplore(false); });
    renderExplore(true);
  }

  // Open-Source Prompt Vault (Progressive shard loader for fast first paint + full search)
  const vaultGrid = document.getElementById('vaultGrid');
  if (vaultGrid) {
    const vQuery = document.getElementById('vaultQuery');
    const vCat = document.getElementById('vaultCat');
    const vCount = document.getElementById('vaultCount');
    const vMore = document.getElementById('vaultMoreBtn');
    const params = new URLSearchParams(location.search);
    if (params.get('q') && vQuery) vQuery.value = params.get('q');

    let vLimit = 36;
    let allShardsLoaded = false;
    let manifestPromise = null;
    const shardPromises = {};

    // Inject "Load all categories" button alongside #vaultMoreBtn
    let vLoadAllBtn = document.getElementById('vaultLoadAllBtn');
    if (!vLoadAllBtn && vMore && vMore.parentElement) {
      vLoadAllBtn = document.createElement('button');
      vLoadAllBtn.id = 'vaultLoadAllBtn';
      vLoadAllBtn.type = 'button';
      vLoadAllBtn.className = 'btn-secondary';
      vLoadAllBtn.style.marginLeft = '10px';
      vLoadAllBtn.style.display = 'none';
      vLoadAllBtn.textContent = 'Load all categories';
      vMore.parentElement.appendChild(vLoadAllBtn);
    }

    async function loadManifest() {
      if (!manifestPromise) {
        manifestPromise = fetch('/vault-shards/manifest.json')
          .then(r => (r.ok ? r.json() : null))
          .catch(() => null);
      }
      return manifestPromise;
    }

    async function fetchShard(slug) {
      if (!safeSlug(slug)) return [];
      if (!shardPromises[slug]) {
        shardPromises[slug] = fetch(`/vault-shards/${encodeURIComponent(slug)}.json`)
          .then(r => (r.ok ? r.json() : []))
          .catch(() => []);
      }
      return shardPromises[slug];
    }

    function getInitialShardSlugs(manifest) {
      const entries = Object.entries(manifest?.shards || {})
        .filter(([slug]) => safeSlug(slug))
        .sort((a, b) => (a[1]?.bytes || 0) - (b[1]?.bytes || 0));
      const picked = [];
      let totalBytes = 0;
      for (const [slug, info] of entries) {
        const b = info?.bytes || 0;
        if (picked.length > 0 && totalBytes + b > 220000) break;
        picked.push(slug);
        totalBytes += b;
        if (picked.length >= 5) break;
      }
      return picked.length ? picked : entries.slice(0, 1).map(([slug]) => slug);
    }

    async function loadVaultData(cat, needAll) {
      if (cat) {
        const list = await fetchShard(cat);
        return { data: list, isPartial: false, totalInManifest: list.length };
      }
      const manifest = await loadManifest();
      if (!manifest || !manifest.shards) {
        const res = await fetch('/vault-index.json');
        const full = res.ok ? await res.json() : [];
        allShardsLoaded = true;
        return { data: full, isPartial: false, totalInManifest: full.length };
      }
      const allSlugs = Object.keys(manifest.shards).filter(safeSlug);
      const targetSlugs = (needAll || allShardsLoaded) ? allSlugs : getInitialShardSlugs(manifest);
      if (targetSlugs.length === allSlugs.length) allShardsLoaded = true;
      const chunks = await Promise.all(targetSlugs.map(fetchShard));
      return {
        data: chunks.flat(),
        isPartial: targetSlugs.length < allSlugs.length,
        totalInManifest: manifest.total || chunks.flat().length,
      };
    }

    let renderSeq = 0;
    async function renderVault(reset = false, forceAll = false) {
      const seq = ++renderSeq;
      if (reset) vLimit = 36;
      const q = (vQuery?.value || '').trim().toLowerCase();
      const cat = vCat?.value || '';
      const qTerms = q.split(/\s+/).filter(Boolean);
      const needAll = forceAll || qTerms.length > 0;
      if (qTerms.length > 0 && !cat && !allShardsLoaded && vCount) {
        vCount.textContent = 'Searching across all vault categories…';
      }
      const { data, isPartial, totalInManifest } = await loadVaultData(cat, needAll);
      if (seq !== renderSeq) return;

      const filtered = qTerms.length
        ? data.filter(p => {
            const hay = (p.title + ' ' + p.text + ' ' + p.model + ' ' + p.cat).toLowerCase();
            return qTerms.every(tk => hay.includes(tk));
          })
        : data;
      const slice = filtered.slice(0, vLimit);
      if (vCount) {
        vCount.textContent = isPartial
          ? `Showing ${slice.length} of ${filtered.length} quick-start prompts (${totalInManifest.toLocaleString()} total across all categories)`
          : `Showing ${slice.length} of ${filtered.length} open-source vault prompts`;
      }
      vaultGrid.innerHTML = slice.map((p, idx) => `
        <article class="prompt-card">
          <div class="card-body">
            <div class="card-top">
              <span class="pill model">${esc(p.model)}</span>
              <span class="pill ${p.deep ? 'orig' : ''}">${p.deep ? 'Deep Full' : esc(p.cat.replace(/-/g, ' '))}</span>
            </div>
            <h3 class="card-title">${esc(p.title)}</h3>
            <pre class="spotlight-code" id="vp_${idx}" style="max-height:148px;margin-top:8px;font-size:12px">${esc(p.text)}</pre>
            <div class="card-foot">
              <span class="card-meta">${esc(p.cat.replace(/-/g, ' '))} · ${esc(p.license || 'Open')}</span>
              <button class="btn-primary btn-sm" type="button" data-copy-prompt="vp_${idx}">Copy full</button>
            </div>
          </div>
        </article>
      `).join('');
      if (vMore) vMore.style.display = (filtered.length > vLimit || (isPartial && !cat)) ? 'inline-flex' : 'none';
      if (vLoadAllBtn) {
        vLoadAllBtn.style.display = (isPartial && !cat) ? 'inline-flex' : 'none';
        vLoadAllBtn.textContent = `Load all categories (${totalInManifest.toLocaleString()})`;
      }
    }
    vQuery?.addEventListener('input', () => renderVault(true));
    vCat?.addEventListener('change', () => renderVault(true));
    vMore?.addEventListener('click', () => {
      vLimit += 36;
      const shouldLoadAll = !vCat?.value && !allShardsLoaded;
      renderVault(false, shouldLoadAll);
    });
    vLoadAllBtn?.addEventListener('click', () => {
      allShardsLoaded = true;
      renderVault(false, true);
    });
    renderVault(true);
  }

  // Submit Prompt form -> pre-fills a GitHub Issue URL cleanly
  const submitForm = document.getElementById('submitPromptForm');
  if (submitForm) {
    submitForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(submitForm);
      const repo = submitForm.dataset.repo || '';
      if (!safeUrl(repo)) {
        toast('Repository URL is not configured.');
        return;
      }
      const title = `[Prompt Submission] ${fd.get('title')} (${fd.get('model')})`;
      const body = [
        `### Title\n${fd.get('title')}`,
        `### Category\n${fd.get('category')}`,
        `### Target AI Tool\n${fd.get('model')}`,
        `### Short Description\n${fd.get('desc')}`,
        `### Prompt Text\n\`\`\`text\n${fd.get('text')}\n\`\`\``,
        `### Attribution / Creator\n${fd.get('author') || 'Anonymous'}`,
      ].join('\n\n');
      const issueUrl = `${repo.replace(/\/+$/, '')}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
      const result = document.getElementById('submitResult');
      if (result && safeUrl(issueUrl)) {
        result.innerHTML = `<div class="tip-callout"><strong>Ready to submit!</strong> Your prompt draft is formatted cleanly. <a href="${esc(issueUrl)}" target="_blank" rel="noopener" style="color:var(--plum);font-weight:700">Open on GitHub to publish →</a></div>`;
      }
      toast('Submission ready — open GitHub link to send!');
    });
  }

  updateSavedUI();

  // Attribution tracking (UTM / referrer stored in sessionStorage only — zero cookies/third-party scripts)
  try {
    const qp = new URLSearchParams(location.search);
    const utm = qp.get('utm_source');
    if (utm) sessionStorage.setItem('pb_lead_src', utm.slice(0, 60));
    else if (!sessionStorage.getItem('pb_lead_src') && document.referrer) {
      const host = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (host && host !== location.hostname) sessionStorage.setItem('pb_lead_src', `ref:${host}`.slice(0, 60));
    }
    const srcVal = sessionStorage.getItem('pb_lead_src') || 'direct';
    document.querySelectorAll('[data-lead-source]').forEach(el => { el.value = srcVal; });
    document.querySelectorAll('[data-lead-page]').forEach(el => { el.value = location.pathname; });
    if (qp.get('joined') === '1') {
      const jb = document.getElementById('joinedBanner');
      if (jb) jb.style.display = 'block';
    }
    if (qp.get('sent') === '1') {
      const sb = document.getElementById('contactSentBanner');
      if (sb) sb.style.display = 'block';
    }
  } catch {}

  // Record Recently Viewed + populate folder picker on prompt detail pages
  const metaNode = document.getElementById('promptMetaNode');
  if (metaNode && window.PBStore) {
    window.PBStore.recordView({
      slug: metaNode.dataset.slug,
      title: metaNode.dataset.title,
      model: metaNode.dataset.model,
      cat: metaNode.dataset.cat,
      catShort: metaNode.dataset.catShort,
    });
    const fSel = document.getElementById('promptFolderSelect');
    if (fSel) {
      const fNames = Object.keys(window.PBStore.getFolders());
      fSel.innerHTML = fNames.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('');
    }
  }

  // Register lightweight PWA Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
})();
