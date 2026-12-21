App.register({ id: 'dashboard', title: 'Dashboard', icon: 'layout-dashboard', render(view) {
  const d = Store.data, done = d.tasks.filter(t => t.status === 'Completed').length;
  const active = d.projects.filter(p => p.status === 'In Progress');
  const recent = list => [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);
  const links = list => list.map(r => `<p><a href="#${r.type}/${r.id}">${esc(r.title)}</a> <small>${new Date(r.updatedAt).toLocaleDateString()}</small></p>`).join('') || '<p>Nothing yet. Use Quick add.</p>';
  const tag = (type, list) => list.map(r => ({ ...r, type }));
  const stats = [['Total tasks', d.tasks.length], ['Completed tasks', done], ['Pending tasks', d.tasks.length - done], ['Active projects', active.length], ['Total notes', d.notes.length], ['Active goals', d.goals.filter(g => g.status !== 'Completed').length]];
  const panel = (h, body, cls = '') => `<section class="panel ${cls}"><h2>${h}</h2>${body}</section>`;
  view.innerHTML = '<div class="grid">' + panel('Welcome back', `<p>${new Date().toDateString()}</p><div class="row">${App.types().map(m => `<button data-add="${m.id}">Add ${m.one}</button>`).join('')}</div>`, 'wide')
    + stats.map(([h, n]) => panel(h, `<div class="big">${n}</div>`)).join('')
    + panel('Task completion', bar(d.tasks.length ? Math.round(done / d.tasks.length * 100) : 0))
    + panel('Recently added or edited', links(recent(App.types().flatMap(m => tag(m.id, d[m.id])))))
    + panel('Recent notes', links(recent(tag('notes', d.notes))))
    + panel('Active projects', active.map(p => `<p><a href="#projects/${p.id}">${esc(p.title)}</a><br>${bar(p.progress)}</p>`).join('') || '<p>No projects in progress.</p>') + '</div>';
}});
