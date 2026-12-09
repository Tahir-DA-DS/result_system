// Admin: fees for each pupil (next term's fee and fees still owed). Shown on the result sheet; teachers never see them.
import { h, card, options, mount } from '../ui/dom.js';
import { run, toast } from '../ui/feedback.js';
import { Classes, Students, Fees } from '../api/endpoints.js';
import { school } from '../school.js';

let selected = '';

export async function render(root) {
  const classes = await Classes.list();
  if (!classes.length) return root.append(card('Create classes first.'));
  if (!classes.some(c => c._id === selected)) selected = classes[0]._id;

  const draw = async () => {
    const [pupils, fees] = await Promise.all([Students.list(selected), Fees.get(selected)]);
    const pick = h('select', { value: selected, onchange: e => { selected = e.target.value; draw(); } }, options(classes.map(c => [c._id, c.name])));
    const cell = (pupil, key) => h('input', { type: 'number', inputmode: 'numeric', min: 0, value: fees[pupil._id]?.[key] ?? '', placeholder: '0',
      onchange: e => run(null, async () => { await Fees.save(selected, [{ student: pupil._id, [key]: e.target.value }]); toast('Saved'); await draw(); }) });
    const money = n => n == null ? '–' : `${school.currency || ''} ${Number(n).toLocaleString('en-NG')}`;
    mount(root, card(pick, h('p', { class: 'muted' }, 'Enter every pupil (use 0 if nothing is owed). Results cannot be printed until each pupil has both amounts.')),
      card(h('div', { class: 'scroll' }, h('table', { class: 'tbl' },
        h('thead', {}, h('tr', {}, ['Pupil', "Next term's fee", 'Fees owed', 'Total'].map(t => h('th', {}, t)))),
        h('tbody', {}, pupils.map(p => { const f = fees[p._id] || {};
          return h('tr', { class: f.next == null || f.owed == null ? 'flag' : '' }, h('td', {}, p.name), h('td', {}, cell(p, 'next')), h('td', {}, cell(p, 'owed')),
            h('td', {}, f.next == null || f.owed == null ? '–' : money(f.next + f.owed))); })))))); 
  };
  await draw();
}
