/* AI Prompt Book 2.0 — PBStore (100% Login-Free, Privacy-First Local Storage Layer)
 * Designed with clean repository interfaces so optional cloud sync/auth can plug in later
 * without changing UI pages. Stores zero PII, zero cookies, zero external beacons.
 */
(() => {
  const KEYS = {
    saved: 'pb_saved_slugs',
    folders: 'pb_folders_v2',
    recent: 'pb_recent_v2',
    stats: 'pb_stats_v2',
    theme: 'pb_theme',
  };

  const DEFAULT_FOLDERS = {
    'Favorites': [],
    'Work & Marketing': [],
    'Study & Exams': [],
    'Coding & Dev': [],
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* quota safe */ }
  }

  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }
  function yesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  }

  function getStats() {
    const s = read(KEYS.stats, null);
    return s && typeof s === 'object' ? s : {
      xp: 0,
      streak: 0,
      lastActiveDay: '',
      views: 0,
      copies: 0,
      toolsUsed: 0,
      searches: 0,
      catCounts: {},
    };
  }

  function awardXP(amount, kind, meta = {}) {
    const s = getStats();
    const today = todayKey();
    if (s.lastActiveDay !== today) {
      s.streak = s.lastActiveDay === yesterdayKey() ? (s.streak || 0) + 1 : 1;
      s.lastActiveDay = today;
    }
    s.xp = (s.xp || 0) + amount;
    if (kind === 'view') s.views = (s.views || 0) + 1;
    if (kind === 'copy') s.copies = (s.copies || 0) + 1;
    if (kind === 'tool') s.toolsUsed = (s.toolsUsed || 0) + 1;
    if (kind === 'search') s.searches = (s.searches || 0) + 1;
    if (meta.cat) {
      s.catCounts = s.catCounts || {};
      s.catCounts[meta.cat] = (s.catCounts[meta.cat] || 0) + 1;
    }
    write(KEYS.stats, s);
    updateStreakUI();
    return s;
  }

  function getLevel(xp = 0) {
    if (xp >= 500) return { name: 'Master Prompter', next: 1000, pct: 100 };
    if (xp >= 250) return { name: 'Architect', next: 500, pct: Math.round(((xp - 250) / 250) * 100) };
    if (xp >= 100) return { name: 'Strategist', next: 250, pct: Math.round(((xp - 100) / 150) * 100) };
    if (xp >= 30) return { name: 'Builder', next: 100, pct: Math.round(((xp - 30) / 70) * 100) };
    return { name: 'Explorer', next: 30, pct: Math.round((xp / 30) * 100) };
  }

  function getSaved() {
    const arr = read(KEYS.saved, []);
    return Array.isArray(arr) ? arr : [];
  }
  function setSaved(list) {
    write(KEYS.saved, [...new Set(list)]);
  }

  function getFolders() {
    const f = read(KEYS.folders, null);
    if (f && typeof f === 'object' && !Array.isArray(f)) return f;
    const init = JSON.parse(JSON.stringify(DEFAULT_FOLDERS));
    write(KEYS.folders, init);
    return init;
  }
  function createFolder(name) {
    const clean = String(name || '').trim().slice(0, 36);
    if (!clean) return false;
    const f = getFolders();
    if (f[clean]) return false;
    f[clean] = [];
    write(KEYS.folders, f);
    return true;
  }
  function deleteFolder(name) {
    const f = getFolders();
    if (!f[name] || name === 'Favorites') return false;
    delete f[name];
    write(KEYS.folders, f);
    return true;
  }
  function toggleInFolder(folderName, slug) {
    const f = getFolders();
    if (!f[folderName]) f[folderName] = [];
    const exists = f[folderName].includes(slug);
    f[folderName] = exists ? f[folderName].filter(x => x !== slug) : [...f[folderName], slug];
    write(KEYS.folders, f);
    if (!exists) awardXP(5, 'save');
    return !exists;
  }

  function getRecent() {
    const arr = read(KEYS.recent, []);
    return Array.isArray(arr) ? arr : [];
  }
  function recordView(item) {
    if (!item || !item.slug) return;
    const rec = getRecent().filter(x => x.slug !== item.slug);
    rec.unshift({ slug: item.slug, title: item.title, model: item.model, cat: item.cat, catShort: item.catShort, ts: Date.now() });
    write(KEYS.recent, rec.slice(0, 24));
    awardXP(2, 'view', { cat: item.cat });
  }

  function exportAll() {
    return {
      app: 'Promptsbook 2.0',
      exportedAt: new Date().toISOString(),
      saved: getSaved(),
      folders: getFolders(),
      recent: getRecent(),
      stats: getStats(),
    };
  }
  function importAll(payload) {
    if (!payload || typeof payload !== 'object') throw new Error('Invalid backup file.');
    if (Array.isArray(payload.saved)) setSaved(payload.saved.filter(x => typeof x === 'string'));
    if (payload.folders && typeof payload.folders === 'object' && !Array.isArray(payload.folders)) {
      const clean = {};
      for (const [k, v] of Object.entries(payload.folders)) {
        if (typeof k === 'string' && Array.isArray(v)) clean[k.slice(0, 36)] = v.filter(x => typeof x === 'string');
      }
      write(KEYS.folders, clean);
    }
    if (Array.isArray(payload.recent)) write(KEYS.recent, payload.recent.slice(0, 24));
    if (payload.stats && typeof payload.stats === 'object') write(KEYS.stats, payload.stats);
  }
  function clearAll() {
    Object.values(KEYS).forEach(k => {
      if (k !== KEYS.theme) {
        try { localStorage.removeItem(k); } catch {}
      }
    });
    updateStreakUI();
  }

  function updateStreakUI() {
    const s = getStats();
    document.querySelectorAll('[data-streak-count]').forEach(el => {
      el.textContent = s.streak || 0;
    });
    document.querySelectorAll('[data-xp-count]').forEach(el => {
      el.textContent = s.xp || 0;
    });
  }

  window.PBStore = {
    getStats, awardXP, getLevel,
    getSaved, setSaved,
    getFolders, createFolder, deleteFolder, toggleInFolder,
    getRecent, recordView,
    exportAll, importAll, clearAll,
    updateStreakUI,
  };

  document.addEventListener('DOMContentLoaded', updateStreakUI);
})();
