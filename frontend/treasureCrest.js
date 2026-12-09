// Treasure Crest Standard Academy result sheet: Bright Hills style page (tick border, watermark) in maroon and gold.
// All rules live in sheet.css under `.sheet.tc`.
import { h } from '../../ui/dom.js';
import { borderElement } from '../border.js';
import { school } from '../../school.js';

const MIN_ROWS = 18;
const COLS = [5, 24, 8, 8, 8, 8, 9, 8, 22];
const money = n => n == null || n === '' ? '' : `${school.currency || ''} ${Number(n).toLocaleString('en-NG')}`.trim();
const f = (label, value) => h('div', { class: 'tf' }, h('span', {}, label), h('span', { class: 'v fill' }, value ?? ''));
// Head master's line: the signature image sits on the line, the date on the right.
const signLine = (label, date, image) => h('div', { class: 'tl sm sg' + (image ? ' has' : '') }, h('span', {}, label), h('span', { class: 'v fill' }, image && h('img', { src: image, alt: '' }), date ?? ''));
const ln = (label, value, small) => h('div', { class: 'tl' + (small ? ' sm' : '') }, h('span', {}, label), h('span', { class: 'v fill' }, value ?? ''));

export function buildTreasureCrest(pupil, cls, term, { draft = false } = {}) {
  const rep = pupil.report, fees = rep.fees || {}, { primary, accent, paper } = school.theme;
  const count = Math.max(MIN_ROWS, pupil.rows.length);

  const body = Array.from({ length: count }, (_, i) => {
    const r = pupil.rows[i], scored = r && r.total != null;
    return h('tr', {}, h('td', {}, r ? i + 1 : ''), h('td', { class: 's' }, r?.subject || ''),
      [scored ? r.a : '', scored ? r.b : '', scored ? r.e : '', scored ? r.total : '', scored ? r.pos : '', scored ? r.grade : '', scored ? r.remark : '']
        .map(v => h('td', { class: 'v' }, v ?? '')));
  });
  const behaviour = school.behaviour.map((label, i) => h('tr', {}, h('td', { class: 's' }, label), [5, 4, 3, 2, 1].map(v => h('td', { class: 'v' }, rep.b[i] === v ? '✓' : ''))));
  const total = fees.next != null && fees.owed != null ? fees.next + fees.owed : null;

  return h('div', { class: 'sheet tc', 'data-rh': '6.2', style: `--paper:${paper};--maroon:${primary};--gold:${accent}` },
    borderElement(primary, accent), h('div', { class: 'lg wm' }), draft && h('div', { class: 'draftmark' }, 'DRAFT'),
    h('div', { class: 'in' },
      h('div', { class: 'thd' }, h('div', { class: 'lg tl-logo' }),
        h('div', {}, h('div', { class: 'tnm' }, school.name.toUpperCase()),
          h('div', { class: 'tad' }, 'Address: ', h('i', {}, school.address), h('br'), 'Contact: ', h('i', {}, school.phones), h('br'), 'MOTTO: ', h('i', {}, school.motto)))),
      h('div', { class: 'tttl' }, 'TERMLY ACADEMIC REPORT SHEET'),
      h('div', { class: 'tinfo' },
        h('div', { class: 'l' }, f("Pupil's Name:", pupil.name.toUpperCase()), h('div', { class: 'pair' }, f('Class:', cls.name), f('Session:', term.session)),
          h('div', { class: 'pair' }, f('Obtainable Score:', pupil.obtainable), f('Score Obtained:', pupil.obtained))),
        h('div', { class: 'r' }, f('Term:', (term.term || '').replace(/\s*term$/i, '')), f(school.features.attendanceLabel === 'Times absent' ? 'No. of times absent:' : school.features.attendanceLabel + ':', rep.att),
          f('No. in class:', pupil.classSize), f('Average:', pupil.average == null ? '' : pupil.average + ' %'), f('Position:', pupil.position && (school.features.showPosition === 'always' || term.pos === 'yes') ? `${pupil.position} / ${pupil.classSize}` : ''))),
      h('table', { class: 'tg' }, h('colgroup', {}, COLS.map(w => h('col', { style: `width:${w}%` }))),
        h('tr', {}, ['S/N', 'SUBJECT'].map(t => h('th', {}, t)), h('th', {}, '1st CA', h('br'), school.marks.a), h('th', {}, '2nd CA', h('br'), school.marks.b),
          h('th', {}, 'EXAM', h('br'), school.marks.e), h('th', {}, 'TOTAL', h('br'), school.marks.total), ['POSITION', 'GRADE', 'REMARK'].map(t => h('th', {}, t))), body),
      h('div', { class: 'tbot' },
        h('div', { class: 'tbeh' }, h('h4', {}, 'BEHAVIOUR/AFFECTIVE DOMAIN'),
          h('table', {}, h('tr', {}, h('th', {}), [5, 4, 3, 2, 1].map(v => h('th', { class: 'n' }, v))), behaviour)),
        h('div', { class: 'tsc' }, h('h4', {}, 'GRADING SCALE'),
          school.grades.map(g => h('div', { class: 'rw' }, h('span', {}, g[3]), h('i'), h('span', {}, g[1]))))),
      school.features.fees && h('div', { class: 'tfees' }, h('h3', {}, 'FEES SUMMARY:'),
        h('div', { class: 'trio' }, ln("Next Term's Fee:", money(fees.next)), ln('Fees Owed:', money(fees.owed)), ln('Total:', money(total)))),
      ln("CLASS TEACHER'S REMARK:", rep.rem, true), ln("H/M's REMARKS:", rep.prin, true),
      h('div', { class: 'tsg' }, ln("CLASS TEACHER'S SIGN / DATE:", '', true), signLine("HEAD MASTER'S SIGN / DATE:", term.date, school.features.signature ? term.signature : '')),
      h('div', { class: 'tnote' }, `*This report is computer-generated. All scores are out of ${school.marks.total}. Remarks are based on student's performance.*`)));
}
