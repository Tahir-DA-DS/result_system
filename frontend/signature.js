// Admin: upload the head master's signature. It prints above "Head master's sign" on the result sheets.
import { h, card } from '../../ui/dom.js';
import { run, toast } from '../../ui/feedback.js';
import { Signature } from '../../api/endpoints.js';
import { processSignature } from '../../lib/signatureImage.js';

export function signatureCard({ image, canEdit }) {
  let pending = '';
  const preview = h('div', { class: 'sigprev' });
  const show = src => { preview.replaceChildren(src ? h('img', { src, alt: "Head master's signature" }) : h('span', { class: 'muted' }, 'No signature uploaded yet.')); };
  show(image);

  if (!canEdit) return card(h('h3', {}, "Head master's signature"), preview, h('p', { class: 'muted' }, 'Only an administrator can change the signature.'));

  const transparent = h('input', { type: 'checkbox', checked: true });
  const file = h('input', { type: 'file', accept: 'image/png,image/jpeg' });
  const save = h('button', { class: 'btn', disabled: true }, 'Save signature');
  const remove = h('button', { class: 'btn ghost' }, 'Remove signature');
  const choose = () => file.files[0] && run(null, async () => { pending = await processSignature(file.files[0], { transparent: transparent.checked }); show(pending); save.disabled = false; });
  file.onchange = choose; transparent.onchange = choose;
  save.onclick = () => run(save, async () => { await Signature.save(pending); toast('Signature saved'); image = pending; pending = ''; save.disabled = true; file.value = ''; });
  remove.onclick = () => run(remove, async () => { if (!confirm('Remove the signature from all result sheets?')) return; await Signature.remove(); image = ''; show(''); toast('Signature removed'); });

  return card(h('h3', {}, "Head master's signature"),
    h('p', { class: 'muted' }, 'Sign on plain white paper, take a clear photo or scan, and upload it. The background is made transparent so it prints cleanly above the signature line.'),
    preview, h('div', { class: 'row' }, file, h('label', { class: 'muted' }, transparent, ' Remove white background')), h('div', { class: 'row' }, save, remove));
}
