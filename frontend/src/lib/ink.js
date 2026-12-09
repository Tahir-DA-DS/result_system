// Ink colour of the entered text on printed sheets. Remembered in this browser only.
export const INKS = [['#1a1a80', 'Blue'], ['#000000', 'Black'], ['#1b5e20', 'Dark green'], ['#780404', 'Maroon'], ['#4a148c', 'Purple']];

export function getInk() {
  try { const v = localStorage.getItem('ink'); if (INKS.some(i => i[0] === v)) return v; } catch { /* storage blocked: use the default */ }
  return INKS[0][0];
}
export function setInk(colour) { try { localStorage.setItem('ink', colour); } catch { /* ignore */ } }
