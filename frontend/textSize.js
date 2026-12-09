// Size of the entered text (names, scores, remarks) on printed sheets. Remembered in this browser only.
// The printed labels keep the design's own sizes; the sheet re-fits itself to one A4 page after a change.
export const SIZES = [['0.85', 'Smaller'], ['0.92', 'Small'], ['1', 'Normal'], ['1.1', 'Large'], ['1.2', 'Larger']];

export function getSize() {
  try { const v = localStorage.getItem('textSize'); if (SIZES.some(s => s[0] === v)) return v; } catch { /* storage blocked: use the default */ }
  return '1';
}
export function setSize(value) { try { localStorage.setItem('textSize', value); } catch { /* ignore */ } }
