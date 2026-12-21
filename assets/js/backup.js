const Backup = {
  json() { return JSON.stringify({ ...Store.data, app: 'MH Personal Portal', exportedAt: new Date().toISOString() }, null, 2); },
  download(text, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  export() {
    if (Store.locked) return toast('Use "Download unreadable data" instead.');
    this.download(this.json(), `MH-Portal-Backup-${today()}.json`);
  },
  importText(text) {
    let d;
    try { d = JSON.parse(text); } catch (e) { return toast('Import failed: not valid JSON.'); }
    const error = Store.check(d);
    if (error) return toast('Import failed: ' + error);
    delete d.app; delete d.exportedAt;
    ask('Replace ALL current data with this backup? Export first if you want to keep it.', () => {
      if (Store.commit(d, true)) { toast('Backup restored.'); render(); }
    });
  }
};
