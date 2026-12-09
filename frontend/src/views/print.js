// Management: preview and print approved result sheets (one pupil or the whole class), download them, save term averages.
import { h, card, options, mount } from '../ui/dom.js';
import { run, toast } from '../ui/feedback.js';
import { Classes, Results } from '../api/endpoints.js';
import { readiness } from './approve/sheetReviews.js';
import { buildSheet } from '../print/sheet.js';
import { wrapForPreview, fitSheets } from '../print/preview.js';
import { downloadSheets, downloadEach } from '../print/download.js';
import { pupilFileName, uniqueNames } from '../lib/fileName.js';
import { ensureSheetStyles } from '../print/styles.js';
import { INKS, getInk, setInk } from '../lib/ink.js';
import { SIZES, getSize, setSize } from '../lib/textSize.js';

let selectedClass = '', selectedPupil = 'all';

export async function render(root) {
  ensureSheetStyles();
  const classes = await Classes.list();
  if (!classes.length) return root.append(card('No classes yet.'));
  if (!classes.some(c => c._id === selectedClass)) selectedClass = classes[0]._id;

  const draw = async () => {
    const data = await Results.full(selectedClass);
    const pupils = data.pupils || [];
    if (selectedPupil !== 'all' && !pupils.some(p => p.id === selectedPupil)) selectedPupil = 'all';
    const shown = pupils.filter(p => selectedPupil === 'all' || p.id === selectedPupil);
    const makeSheets = () => shown.map(p => buildSheet(p, data.class, data.term));

    // One pupil only: show just their sheet, set the file name, open the print dialog (choose "Save as PDF"), then restore.
    const printOne = async p => {
      const before = selectedPupil, title = document.title;
      selectedPupil = p.id;
      await draw();
      document.title = pupilFileName(p, data.class);
      addEventListener('afterprint', () => { document.title = title; selectedPupil = before; draw(); }, { once: true });
      print();
    };
    const sheetFor = p => buildSheet(p, data.class, data.term);

    const classSel = h('select', { value: selectedClass, onchange: e => { selectedClass = e.target.value; selectedPupil = 'all'; draw(); } }, options(classes.map(c => [c._id, c.name])));
    const pupilSel = h('select', { value: selectedPupil, onchange: e => { selectedPupil = e.target.value; draw(); } },
      options([['all', `Whole class (${pupils.length})`], ...pupils.map(p => [p.id, p.name])]));
    const inkSel = h('select', { value: getInk(), title: 'Ink colour', onchange: e => { setInk(e.target.value); draw(); } }, options(INKS));
    const sizeSel = h('select', { value: getSize(), title: 'Text size', onchange: e => { setSize(e.target.value); draw(); } }, options(SIZES));
    const button = (label, cls, fn) => { const b = h('button', { class: 'btn print-action ' + cls }, label); b.onclick = () => run(b, fn); return b; };

    const controls = card(h('div', { class: 'print-filters' },
      h('label', { class: 'print-control' }, h('span', { class: 'muted' }, 'Class'), classSel),
      data.status.ready && h('label', { class: 'print-control' }, h('span', { class: 'muted' }, 'Pupil'), pupilSel),
      data.status.ready && h('label', { class: 'print-control' }, h('span', { class: 'muted' }, 'Ink'), inkSel),
      data.status.ready && h('label', { class: 'print-control' }, h('span', { class: 'muted' }, 'Text size'), sizeSel),
      h('a', { class: 'btn ghost print-broadsheet', href: '#/mastersheet' }, 'Class broadsheet')), readiness(data.status),
      data.status.ready && [
        h('div', { class: 'print-actions' },
          button('Print', '', async () => print()),
          button('Download file', 'ghost', () => downloadSheets(makeSheets(), `${data.class.name} results`)),
          button('Download each pupil', 'ghost', async () => {
            const names = uniqueNames(pupils, data.class);
            await downloadEach(pupils.map((p, i) => ({ name: names[i], title: `${p.name} ${data.class.name}`, sheet: sheetFor(p) })));
            toast(`${pupils.length} files downloaded. If some are missing, allow multiple downloads in your browser and try again.`);
          }),
          button('Save term averages', 'ghost', async () => {
            if (!confirm("Save this term's averages for this class? They will appear on later terms' sheets.")) return;
            await Results.saveAverages(selectedClass); toast('Averages saved');
          })),
        h('p', { class: 'muted' }, `Position in class is ${data.term.pos === 'yes' ? 'ON' : 'off'} (change it in Approve, Term settings). To make a PDF, choose Print, then Save as PDF as the printer.`)]);
    controls.classList.add('noprint');

    // Each pupil on their own row: PDF (print dialog for that pupil only) and File (standalone file).
    const pupilRows = pupils.map(p => {
      const actions = h('div', { class: 'print-row-actions' },
        button('PDF', 'ghost', () => printOne(p)),
        button('File', 'ghost', () => downloadSheets([sheetFor(p)], `${p.name} ${data.class.name}`, pupilFileName(p, data.class))));
      return h('tr', {}, h('td', {}, p.name), h('td', {}, actions));
    });
    const list = data.status.ready && pupils.length ? card(
      h('h3', {}, 'Individual sheets'),
      h('div', { class: 'scroll' }, h('table', { class: 'tbl' }, h('tbody', {}, pupilRows))),
    ) : null;
    if (list) list.classList.add('noprint');

    const sheets = h('div', {}, wrapForPreview(makeSheets()));
    mount(root, controls, list, sheets);
    fitSheets(sheets);
    addEventListener('resize', () => fitSheets(sheets));
  };
  await draw();
}
