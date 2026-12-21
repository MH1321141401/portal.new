// Module registry. A record module supplies: id, title, icon, one, fields.
// Each field is [name, label, type, options].
const App = { modules: {}, register(m) { this.modules[m.id] = m; },
  types() { return Object.values(this.modules).filter(m => m.fields); } };
