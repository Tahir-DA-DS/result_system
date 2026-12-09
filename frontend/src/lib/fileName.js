// File names for individual result sheets: pupil name and class, e.g. David-Steven_Primary-4
const slug = s => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const pupilFileName = (pupil, cls) => [slug(pupil.name), slug(cls.name)].filter(Boolean).join('_') || 'result';

// Names for a whole class, made unique ("-2", "-3") when two pupils share a name.
export function uniqueNames(pupils, cls) {
  const seen = {};
  return pupils.map(p => { const base = pupilFileName(p, cls); seen[base] = (seen[base] || 0) + 1; return seen[base] > 1 ? `${base}-${seen[base]}` : base; });
}
