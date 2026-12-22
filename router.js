// Routing, the generic record list, quick add and global search.
const state = {};
function current() {
  const [id, item] = location.hash.slice(1).split('/');
  return { m: Object.hasOwn(App.modules, id) ? App.modules[id] : App.modules.dashboard, item };
}
function card(m, r) {
  const info = m.fields.filter(([n]) => !['title','description','content','notes','url','progress','code'].includes(n) && r[n]).map(([n, l]) => `${l}: ${esc(r[n])}`).join('<br>');
  return `<article class="panel ${r.status === 'Completed' ? 'done' : ''}" data-id="${r.id}"><h2>${esc(r.title)}</h2>
  <p class="pre">${esc(r.description || r.content)}</p><p class="pre">${esc(r.notes)}</p><p><small>${info}<br>Created ${new Date(r.createdAt).toLocaleDateString()}, modified ${new Date(r.updatedAt).toLocaleDateString()}</small></p>
  ${r.code ? `<pre class="code">${esc(r.code)}</pre>` : ''}${m.fields.some(f => f[0] === 'progress') ? bar(r.progress) : ''}${safeUrl(r.url) ? `<p><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.url)}</a></p>` : ''}
  <div class="row">${m.id === 'files' ? `<button data-act="copy">Copy</button><button data-act="download">Download</button>` : ''}${m.toggle ? `<button data-act="toggle">${r.status === 'Completed' ? 'Reopen' : 'Complete'}</button>` : ''}<button data-act="edit">Edit</button><button data-act="delete">Delete</button></div></article>`;
}
function list(m) {
  const s = state[m.id], all = Store.data[m.id];
  const rank = { High: 0, Medium: 1, Low: 2 };
  const rows = all.filter(r => (!s.view || m.views[s.view](r)) && (!s.cat || r.category === s.cat)
      && m.fields.some(([n]) => String(r[n] || '').toLowerCase().includes(s.q.toLowerCase())))
    .sort((a, b) => s.sort === 'Title' ? a.title.localeCompare(b.title)
      : s.sort === 'Date due' ? (a.due || '9999').localeCompare(b.due || '9999')
      : s.sort === 'Priority' ? rank[a.priority] - rank[b.priority]
      : b.updatedAt.localeCompare(a.updatedAt));
  $('#list').innerHTML = rows.map(r => card(m, r)).join('') || `<p class="panel wide">${all.length ? 'No matches. Change the search or filters.' : `No ${m.title.toLowerCase()} yet. Add your first ${m.one}.`}</p>`;
}
function render() {
  const { m, item } = current(), view = $('#view');
  document.body.classList.toggle('scan', !Store.data.settings.noScan);
  $('#title').textContent = m.title; $('#crumb').textContent = 'Portal / ' + m.title;
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + m.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (m.render) return m.render(view);
  const s = state[m.id] ||= { q: '', view: '', cat: '', sort: 'Newest' };
  if (item) Object.assign(s, { q: '', view: '', cat: '' });
  const cats = [...new Set(Store.data[m.id].map(r => r.category).filter(Boolean))];
  if (!cats.includes(s.cat)) s.cat = '';
  const select = (key, opts, label) => `<select data-key="${key}" aria-label="${key}">${label ? `<option value="">${label}</option>` : ''}${opts.map(o => `<option ${s[key] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  const sorts = ['Newest','Title', ...(m.fields.some(f => f[0] === 'due') ? ['Date due'] : []), ...(m.id === 'tasks' ? ['Priority'] : [])];
  view.innerHTML = `<div class="row"><button data-add="${m.id}">Add ${m.one}</button><input type="search" data-key="q" value="${esc(s.q)}" placeholder="Search ${m.id}" aria-label="Search ${m.id}">${m.views ? select('view', Object.keys(m.views), 'All') : ''}${cats.length ? select('cat', cats, 'All categories') : ''}${select('sort', sorts)}</div><div class="grid" id="list"></div>`;
  list(m);
  const hit = item && view.querySelector(`[data-id="${CSS.escape(item)}"]`);
  if (hit) { hit.classList.add('hit'); hit.scrollIntoView?.({ block: 'center' }); }
}
$('#view').addEventListener('input', e => { const { m } = current(), k = e.target.dataset.key; if (k) { state[m.id][k] = e.target.value; list(m); } });
document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]'), act = e.target.closest('[data-act]');
  if (add) openForm(add.dataset.add);
  if (act) {
    const { m } = current(), id = act.closest('[data-id]').dataset.id, r = Store.data[m.id].find(x => x.id === id);
    if (act.dataset.act === 'copy') (navigator.clipboard?.writeText(r.code || '').then(() => toast('Copied.'), () => toast('Copy failed.')) || toast('Copy is not available here.'));
    if (act.dataset.act === 'download') Backup.download(r.code || '', (r.filename || r.title).replace(/[\\/:*?"<>|]/g, '_'));
    if (act.dataset.act === 'edit') openForm(m.id, id);
    if (act.dataset.act === 'delete') ask(`Delete "${r.title}"?`, () => { if (Store.remove(m.id, id)) { toast('Deleted.'); render(); } });
    if (act.dataset.act === 'toggle') {
      const status = r.status === 'Completed' ? m.toggle : 'Completed';
      if (Store.upsert(m.id, m.id === 'goals' && status === 'Completed' ? { status, progress: '100' } : { status }, id)) render();
    }
  }
  if (!e.target.closest('#results, #search')) $('#results').hidden = true;
  if (e.target.closest('nav a, #overlay')) document.body.classList.remove('nav-open');
});
$('#search').oninput = e => {
  const q = e.target.value.trim().toLowerCase(), box = $('#results');
  box.hidden = !q;
  box.innerHTML = App.types().map(m => {
    const found = Store.data[m.id].filter(r => m.fields.some(([n]) => String(r[n] || '').toLowerCase().includes(q)));
    return found.length ? `<h2>${m.title}</h2>${found.map(r => `<a href="#${m.id}/${r.id}">${esc(r.title)}</a>`).join('')}` : '';
  }).join('') || 'No results.';
};
$('#results').onclick = e => { if (e.target.closest('a')) { $('#results').hidden = true; $('#search').value = ''; setTimeout(render); } };
$('#quick').onclick = () => {
  const d = modal(`<h2>Quick add</h2><div class="row">${App.types().map(m => `<button data-add="${m.id}">${m.one}</button>`).join('')}<button id="no">Cancel</button></div>`);
  d.querySelector('#no').onclick = () => d.close();
};
$('#menu').onclick = () => document.body.classList.toggle(window.innerWidth > 760 ? 'nav-collapsed' : 'nav-open');
$('#nav').innerHTML = Object.values(App.modules).map(m => `<a href="#${m.id}"><i data-lucide="${m.icon}"></i>${m.title}</a>`).join('');
window.lucide?.createIcons();
$('#date').textContent = new Date().toLocaleDateString([], { dateStyle: 'medium' });
window.addEventListener('hashchange', render);
window.addEventListener('storage', () => { Store.load(); render(); }); // another tab changed data
Store.load();
render();
