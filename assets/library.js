/* AI Prompt Book 2.0 — Personal Local Library (/library/) — Zero Login, 100% Browser Storage */
(() => {
  const esc = (s = '') => String(s).replace(/[&<>'"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[c]));
  const safeSlug = s => typeof s === 'string' && /^[a-z0-9-]+$/i.test(s);
  const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

  let root = null;
  let initialized = false;
  let indexPromise = null;
  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch('/prompts-index.json')
        .then(r => {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .catch(err => {
          indexPromise = null;
          throw err;
        });
    }
    return indexPromise;
  }

  let activeTab = 'saved';
  let activeFolder = 'Favorites';

  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function renderCard(p, removeFolder = '') {
    const slugOk = safeSlug(p?.s);
    const href = slugOk ? `/prompt/${esc(p.s)}/` : '/explore/';
    return `<article class="prompt-card">
      <div class="card-art accent-${esc(p.a || 'one')}">
        <span class="art-model">${esc(p.m || 'AI')}</span>
        <span class="pill ${p.o === 'original' ? 'orig' : 'community'}">${p.dp ? 'Deep Prompt' : 'Ready'}</span>
      </div>
      <div class="card-body">
        <div class="card-top">
          <span class="pill">${esc(p.cn || p.c || 'Prompt')}</span>
          ${removeFolder
            ? `<button class="btn-ghost btn-sm" type="button" data-rm-folder="${esc(removeFolder)}" data-rm-slug="${esc(p.s)}" aria-label="Remove from folder">Remove</button>`
            : `<button class="heart-btn saved" type="button" data-save-btn="${esc(p.s)}" aria-label="Remove saved">♥</button>`}
        </div>
        <h3 class="card-title"><a href="${href}">${esc(p.t)}</a></h3>
        <p class="card-desc">${esc(p.d || '')}</p>
        <div class="card-foot">
          <span class="card-meta">${esc(p.df || 'Ready')}</span>
          <a class="btn-secondary btn-sm" href="${href}">Open →</a>
        </div>
      </div>
    </article>`;
  }

  async function render() {
    const data = await loadIndex();
    const map = Object.fromEntries(data.map(p => [p.s, p]));
    const stats = PBStore.getStats();
    const lvl = PBStore.getLevel(stats.xp || 0);
    const saved = PBStore.getSaved().map(s => map[s]).filter(Boolean);
    const folders = PBStore.getFolders();
    const recent = PBStore.getRecent();

    const topCatEntry = Object.entries(stats.catCounts || {}).sort((a, b) => b[1] - a[1])[0];
    const topCatLabel = topCatEntry ? topCatEntry[0].replace(/-/g, ' ') : '—';

    let bodyHtml = '';
    if (activeTab === 'saved') {
      bodyHtml = saved.length
        ? `<div class="prompt-grid">${saved.map(p => renderCard(p)).join('')}</div>`
        : `<div class="empty-state"><h3>No saved prompts yet</h3><p>Click the ♥ heart on any prompt to bookmark it here — stored privately in your browser, zero login needed.</p><a class="btn-primary btn-sm" href="/explore/" style="margin-top:12px">Explore Curated Prompts →</a></div>`;
    } else if (activeTab === 'folders') {
      const fNames = Object.keys(folders);
      if (!hasOwn(folders, activeFolder)) activeFolder = fNames[0] || 'Favorites';
      const items = (hasOwn(folders, activeFolder) ? folders[activeFolder] : []).map(s => map[s]).filter(Boolean);
      bodyHtml = `
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px">
          <input id="newFolderName" placeholder="New folder name (e.g., Client Pitch)" maxlength="36" style="height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);min-width:220px" />
          <button class="btn-primary btn-sm" id="createFolderBtn" type="button" style="height:40px">+ Create Folder</button>
          ${items.length ? `<button class="btn-secondary btn-sm" id="expFolderMdBtn" type="button" style="height:40px">Export .md</button><button class="btn-secondary btn-sm" id="expFolderAnkiBtn" type="button" style="height:40px">Export Anki CSV</button>` : ''}
          ${activeFolder !== 'Favorites' ? `<button class="btn-secondary btn-sm" id="delFolderBtn" type="button" style="height:40px">Delete "${esc(activeFolder)}"</button>` : ''}
        </div>
        <div class="folder-tabs">
          ${fNames.map(n => `<button class="folder-tab ${n === activeFolder ? 'active' : ''}" type="button" data-pick-folder="${esc(n)}">${esc(n)} (${(folders[n] || []).length})</button>`).join('')}
        </div>
        ${items.length
          ? `<div class="prompt-grid">${items.map(p => renderCard(p, activeFolder)).join('')}</div>`
          : `<div class="empty-state"><h3>"${esc(activeFolder)}" is empty</h3><p>Open any prompt page and click <strong>+ Folder</strong> to organize it right here.</p><a class="btn-secondary btn-sm" href="/explore/" style="margin-top:12px">Browse Prompts →</a></div>`}`;
    } else {
      const safeRecent = recent.filter(r => safeSlug(r?.slug));
      bodyHtml = safeRecent.length
        ? `<div class="prompt-grid">${safeRecent.map(r => `<article class="prompt-card"><div class="card-body"><div class="card-top"><span class="pill model">${esc(r.model)}</span><span class="pill">${esc(r.catShort || '')}</span></div><h3 class="card-title"><a href="/prompt/${esc(r.slug)}/">${esc(r.title)}</a></h3><div class="card-foot"><span class="card-meta">Recently viewed</span><a class="btn-secondary btn-sm" href="/prompt/${esc(r.slug)}/">Open →</a></div></div></article>`).join('')}</div>`
        : `<div class="empty-state"><h3>No history yet</h3><p>Prompts you visit will appear here automatically for quick recall.</p></div>`;
    }

    root.innerHTML = `
      <div class="info-card" style="padding:24px;margin-bottom:22px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px">
          <div>
            <span class="kicker">Local Level · ${esc(lvl.name)}</span>
            <h2 style="font-family:var(--serif);margin:10px 0 4px;font-size:28px">🔥 ${stats.streak || 0}-day streak · ${stats.xp || 0} XP</h2>
            <p style="margin:0;color:var(--muted);font-size:14px">Everything stays 100% private in your browser — no account, no cloud tracking.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn-secondary btn-sm" id="expLibBtn" type="button">Export JSON</button>
            <label class="btn-secondary btn-sm" style="cursor:pointer">Import JSON<input type="file" id="impLibInput" accept=".json,application/json" style="display:none" /></label>
            <button class="btn-ghost btn-sm" id="clrLibBtn" type="button" style="color:#c95240">Clear Local Data</button>
          </div>
        </div>
        <div class="xp-bar" aria-label="XP progress"><div class="xp-fill" style="width:${lvl.pct}%"></div></div>
        <div class="stat-grid-4">
          <div class="stat-tile"><strong>${saved.length}</strong><span>Saved Favorites</span></div>
          <div class="stat-tile"><strong>${stats.copies || 0}</strong><span>Prompts Copied</span></div>
          <div class="stat-tile"><strong>${stats.toolsUsed || 0}</strong><span>Free Tool Runs</span></div>
          <div class="stat-tile"><strong style="text-transform:capitalize;font-size:20px">${esc(topCatLabel)}</strong><span>Top Category</span></div>
        </div>
      </div>

      <div class="folder-tabs" role="tablist">
        <button class="folder-tab ${activeTab === 'saved' ? 'active' : ''}" type="button" data-lib-tab="saved">♥ Saved (${saved.length})</button>
        <button class="folder-tab ${activeTab === 'folders' ? 'active' : ''}" type="button" data-lib-tab="folders">📁 Custom Folders (${Object.keys(folders).length})</button>
        <button class="folder-tab ${activeTab === 'recent' ? 'active' : ''}" type="button" data-lib-tab="recent">↺ Recently Viewed (${recent.length})</button>
      </div>
      ${bodyHtml}
    `;

    root.querySelectorAll('[data-lib-tab]').forEach(b => b.addEventListener('click', () => { activeTab = b.dataset.libTab; render(); }));
    root.querySelectorAll('[data-pick-folder]').forEach(b => b.addEventListener('click', () => { activeFolder = b.dataset.pickFolder; render(); }));
    root.querySelectorAll('[data-rm-folder]').forEach(b => b.addEventListener('click', () => {
      PBStore.toggleInFolder(b.dataset.rmFolder, b.dataset.rmSlug);
      render();
    }));
    document.getElementById('createFolderBtn')?.addEventListener('click', () => {
      const name = document.getElementById('newFolderName')?.value || '';
      if (PBStore.createFolder(name)) { activeFolder = name.trim().slice(0, 36); toast('Folder created!'); render(); }
      else toast('Enter a unique folder name.');
    });
    document.getElementById('delFolderBtn')?.addEventListener('click', () => {
      if (PBStore.deleteFolder(activeFolder)) { activeFolder = 'Favorites'; toast('Folder deleted.'); render(); }
    });
    document.getElementById('expFolderMdBtn')?.addEventListener('click', () => {
      const curFolders = PBStore.getFolders();
      const fItems = (hasOwn(curFolders, activeFolder) ? curFolders[activeFolder] : []).map(s => map[s]).filter(Boolean);
      const md = [
        `# ${activeFolder} — Promptsbook Collection`,
        `> Exported from https://aipromptbook.store/library/`,
        ``,
        ...fItems.map((p, i) => `## ${i + 1}. ${p.t} (${p.m})\n${p.d}\n\nLink: https://aipromptbook.store/prompt/${p.s}/\n`),
      ].join('\n');
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `promptsbook-${activeFolder.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 300);
      toast(`Exported ${fItems.length} prompts as Markdown!`);
    });
    document.getElementById('expFolderAnkiBtn')?.addEventListener('click', () => {
      const curFolders = PBStore.getFolders();
      const fItems = (hasOwn(curFolders, activeFolder) ? curFolders[activeFolder] : []).map(s => map[s]).filter(Boolean);
      const csvSafe = s => String(s || '').replace(/[\r\n;]+/g, ' ').trim();
      const rows = fItems.map(p => `${csvSafe(p.t)} (${csvSafe(p.m)});${csvSafe(p.d)} — https://aipromptbook.store/prompt/${p.s}/`);
      const blob = new Blob([rows.join('\n') + '\n'], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `promptsbook-${activeFolder.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-anki.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 300);
      toast(`Exported ${fItems.length} cards as Anki CSV!`);
    });
    document.getElementById('expLibBtn')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(PBStore.exportAll(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'promptsbook-my-library.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 300);
      toast('Library backup exported!');
    });
    document.getElementById('impLibInput')?.addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const fr = new FileReader();
      fr.onload = () => {
        try {
          PBStore.importAll(JSON.parse(String(fr.result || '{}')));
          toast('Library backup restored!');
          render();
        } catch { toast('Invalid JSON backup file.'); }
      };
      fr.readAsText(file);
    });
    document.getElementById('clrLibBtn')?.addEventListener('click', () => {
      if (confirm('Clear all saved prompts, folders, history, and streak stored in this browser?')) {
        PBStore.clearAll();
        toast('All local data cleared.');
        render();
      }
    });
  }

  function init() {
    if (initialized) return true;
    root = document.getElementById('libraryApp');
    if (!root || !window.PBStore) return false;
    initialized = true;
    document.addEventListener('click', e => {
      if (e.target.closest('[data-save-btn]')) setTimeout(render, 60);
    });
    render();
    return true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else if (!init()) {
    document.addEventListener('DOMContentLoaded', init, { once: true });
    window.addEventListener('load', init, { once: true });
  }
})();
