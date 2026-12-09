// Builds one pupil's result sheet as DOM. The school's config says which template to use.
// Data comes ready-calculated from the server (/classes/:id/results). Every sheet gets the chosen ink colour and text size,
// then is fitted to one A4 page, so every screen (preview, draft, archive, print, downloads) shows the same thing.
import { school } from '../school.js';
import { buildBrightHills } from './templates/brightHills.js';
import { buildTreasureCrest } from './templates/treasureCrest.js';
import { getInk } from '../lib/ink.js';
import { getSize } from '../lib/textSize.js';
import { fitToPage } from './fit.js';

const templates = { brightHills: buildBrightHills, treasureCrest: buildTreasureCrest };

export function buildSheet(pupil, cls, term, opts = {}) {
  const sheet = templates[school.template](pupil, cls, term, opts);
  sheet.style.setProperty('--ink', opts.ink || getInk());
  sheet.style.setProperty('--fsz', opts.size || getSize());
  fitToPage(sheet);
  return sheet;
}
