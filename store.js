// The only file that touches LocalStorage.
const Store = {
  key: 'mhPortal', data: null, locked: false,
  blank() {
    const now = new Date().toISOString();
    const d = { schemaVersion: 1, metadata: { createdAt: now, updatedAt: now }, settings: {} };
    App.types().forEach(m => d[m.id] = []);
    return d;
  },
  // Returns an error message, or '' when the whole object is valid.
  check(d) {
    const obj = o => o !== null && typeof o === 'object' && !Array.isArray(o);
    if (!obj(d)) return 'Not a portal backup.';
    if (d.schemaVersion !== 1) return 'Unsupported schema version.';
    if (!obj(d.metadata) || !obj(d.settings)) return 'Metadata or settings missing.';
    for (const m of App.types()) {
      if (d[m.id] === undefined) d[m.id] = []; // data saved before this module existed
      if (!Array.isArray(d[m.id])) return `Missing ${m.id} list.`;
      const ids = new Set();
      for (const r of d[m.id]) {
        if (!obj(r) || !/^[\w-]+$/.test(r.id) || ids.has(r.id) || typeof r.title !== 'string' || !r.title.trim()
          || typeof r.createdAt !== 'string' || typeof r.updatedAt !== 'string') return `Bad record in ${m.id}.`;
        ids.add(r.id);
        for (const [n, , t, opts] of m.fields) {
          const v = r[n];
          if (v === undefined || v === '') continue;
          if (typeof v !== 'string' || (t === 'select' && !opts.includes(v)) || (t === 'url' && !safeUrl(v))
            || (t === 'date' && !/^\d{4}-\d\d-\d\d$/.test(v)) || (t === 'number' && !(v >= 0 && v <= 100))) return `Bad ${n} in ${m.id}.`;
        }
      }
    }
    return '';
  },
  load() {
    this.data = this.blank(); this.locked = false;
    try {
      const raw = localStorage.getItem(this.key);
      if (raw === null) return;
      const d = JSON.parse(raw), error = this.check(d);
      if (error) throw new Error(error);
      this.data = d;
    } catch (e) {
      this.locked = true; // never save over data we could not read
      toast('Stored data cannot be read. Saving is off. See Settings.');
    }
  },
  commit(next, force) {
    if (this.locked && !force) { toast('Saving is off to protect unreadable data. See Settings.'); return false; }
    next.metadata.updatedAt = new Date().toISOString();
    try { localStorage.setItem(this.key, JSON.stringify(next)); }
    catch (e) { toast('Not saved: browser storage is full or blocked.'); return false; }
    this.data = next; this.locked = false; return true;
  },
  copy() { return JSON.parse(JSON.stringify(this.data)); },
  upsert(type, values, id) {
    const next = this.copy(), now = new Date().toISOString();
    const old = next[type].find(r => r.id === id);
    if (old) Object.assign(old, values, { updatedAt: now });
    else next[type].push({ ...values, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), createdAt: now, updatedAt: now });
    return this.commit(next);
  },
  remove(type, id) { const next = this.copy(); next[type] = next[type].filter(r => r.id !== id); return this.commit(next); }
};
