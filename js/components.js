// Shared helpers. esc() must wrap ALL user text placed into HTML.
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => new Date().toLocaleDateString('en-CA');
const safeUrl = u => /^https?:\/\//i.test(u || '');
const bar = n => `<progress max="100" value="${Number(n) || 0}"></progress> ${Number(n) || 0}%`;
function toast(text) { const p = document.createElement('p'); p.textContent = text; $('#toasts').replaceChildren(p); setTimeout(() => p.remove(), 5000); }
function modal(html) { const d = $('#modal'); d.innerHTML = html; if (!d.open) d.showModal(); return d; }
function ask(text, done) {
  const d = modal(`<p>${esc(text)}</p><div class="row"><button id="yes">Confirm</button><button id="no">Cancel</button></div>`);
  d.querySelector('#no').onclick = () => d.close();
  d.querySelector('#yes').onclick = () => { d.close(); done(); };
}
function openForm(type, id) {
  const m = App.modules[type], old = Store.data[type].find(x => x.id === id) || {};
  const input = ([n, label, t, opts]) => {
    const v = esc(old[n] ?? (t === 'select' ? opts[0] : ''));
    const need = n === 'title' ? 'required' : '';
    if (t === 'area') return `<label>${label}<textarea name="${n}" rows="5">${v}</textarea></label>`;
    if (t === 'select') return `<label>${label}<select name="${n}">${opts.map(o => `<option ${esc(o) === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    return `<label>${label}<input name="${n}" type="${t}" value="${v}" ${need} ${t === 'number' ? 'min="0" max="100"' : ''}></label>`;
  };
  const d = modal(`<h2>${id ? 'Edit' : 'New'} ${m.one}</h2><form>${m.fields.map(input).join('')}<div class="row"><button>Save</button><button type="button" id="cancel">Cancel</button></div></form>`);
  d.querySelector('#cancel').onclick = () => d.close();
  d.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.target));
    if (!values.title.trim()) return toast('Enter a title.');
    if (values.url && !safeUrl(values.url)) return toast('The URL must start with http:// or https://');
    if (Store.upsert(type, values, id)) { d.close(); toast('Saved.'); render(); }
  };
}
