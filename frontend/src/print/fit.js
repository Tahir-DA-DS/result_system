// Makes a result sheet fit its A4 page, whatever the number of subjects, the length of remarks or the text size.
// Order of attempts: shrink the table rows (down to a minimum), tighten the spacing, and as a last resort scale the content.
// Works on a sheet that is not on the page yet (it is measured off-screen) and on one already shown.
const MIN_ROW_MM = 3.4, SAFETY_PX = 4;

function neededHeight(inner) {
  const last = inner.lastElementChild;
  const before = last.style.marginTop;
  last.style.marginTop = '0';                       // the last line normally sits at the bottom: measure where it would end
  const bottom = last.offsetTop + last.offsetHeight;
  last.style.marginTop = before;
  return bottom;
}
const fits = (sheet, inner) => neededHeight(inner) <= inner.clientHeight - SAFETY_PX;

// Puts everything inside the border back as it was built (undoes an earlier fit).
function reset(sheet, inner) {
  for (const k of ['--rh', '--sq']) sheet.style.removeProperty(k);
  const pg = inner.querySelector(':scope > .pg');
  if (pg) { while (pg.firstChild) inner.insertBefore(pg.firstChild, pg); pg.remove(); }
  inner.style.overflow = '';
}

export function fit(sheet) {
  const inner = sheet.querySelector('.in');
  if (!inner || !inner.clientHeight) return;        // not laid out (tests, hidden tab): nothing to measure
  reset(sheet, inner);
  if (fits(sheet, inner)) return;

  const start = parseFloat(sheet.dataset.rh) || 5;
  sheet.style.setProperty('--rh', MIN_ROW_MM + 'mm');
  if (fits(sheet, inner)) {                         // some shrinking is enough: find the largest row height that fits
    let lo = MIN_ROW_MM, hi = start;
    for (let i = 0; i < 8; i++) {
      const mid = (lo + hi) / 2;
      sheet.style.setProperty('--rh', mid + 'mm');
      if (fits(sheet, inner)) lo = mid; else hi = mid;
    }
    sheet.style.setProperty('--rh', lo + 'mm');
    return;
  }
  sheet.style.setProperty('--sq', '0.4');
  if (fits(sheet, inner)) return;

  // Last resort: scale the content down inside a wrapper. The border box itself keeps its size, so the printed page stays one page.
  const need = neededHeight(inner), W = inner.clientWidth, H = inner.clientHeight;
  const k = Math.max(0.55, (H - SAFETY_PX) / need);
  const pg = document.createElement('div');
  pg.className = 'pg';
  while (inner.firstChild) pg.append(inner.firstChild);
  Object.assign(pg.style, { width: W / k + 'px', height: H / k + 'px', transformOrigin: '0 0', transform: `scale(${k})` });
  inner.append(pg);
  inner.style.overflow = 'hidden';
}

export function fitToPage(sheet) {
  if (sheet.isConnected) return fit(sheet);
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none';
  host.append(sheet);
  document.body.append(host);
  try { fit(sheet); } finally { sheet.remove(); host.remove(); }
  refitWhenFontsLoad();
}

// The handwriting font loads late; measure again once it is in, for sheets already on the page.
let waiting = false;
function refitWhenFontsLoad() {
  if (waiting || !document.fonts || document.fonts.status === 'loaded') return;
  waiting = true;
  document.fonts.ready.then(() => { waiting = false; document.querySelectorAll('.sheet').forEach(fit); });
}
