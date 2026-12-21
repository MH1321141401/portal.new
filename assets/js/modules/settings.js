App.register({ id: 'settings', title: 'Settings', icon: 'settings', render(view) {
  const size = (new Blob([JSON.stringify(Store.data)]).size / 1024).toFixed(1);
  view.innerHTML = `<div class="grid"><section class="panel"><h2>Backup</h2><p>Exports include every module and your settings. Import accepts schema version 1.</p><div class="row"><button id="exp">Export Data</button><button id="imp">Import Data</button></div><input type="file" id="file" accept=".json,application/json" hidden></section>
  <section class="panel"><h2>Preferences</h2><p>Theme: MH Matrix</p><button id="scan">${Store.data.settings.noScan ? 'Turn scanlines on' : 'Turn scanlines off'}</button></section>
  <section class="panel"><h2>Storage</h2><p>About ${size} KB, kept only in this browser on this device. It is not encrypted or synced.</p>${Store.locked ? '<button id="raw">Download unreadable data</button> ' : ''}<button id="clear">Clear all data</button></section>
  <section class="panel"><h2>About</h2><p>MH Personal Portal, version 1.0, schema 1.</p></section></div>`;
  $('#exp').onclick = () => Backup.export();
  $('#imp').onclick = () => $('#file').click();
  $('#file').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(t => Backup.importText(t), () => toast('Could not read the file.')); e.target.value = ''; };
  $('#scan').onclick = () => { const next = Store.copy(); next.settings.noScan = !next.settings.noScan; if (Store.commit(next)) render(); };
  $('#clear').onclick = () => ask('Permanently delete all portal data?', () => { if (Store.commit(Store.blank(), true)) { toast('All data cleared.'); render(); } });
  if ($('#raw')) $('#raw').onclick = () => Backup.download(localStorage.getItem(Store.key), 'MH-Portal-unreadable.json');
}});
