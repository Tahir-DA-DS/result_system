// The active school's settings (name, colours, marks, grades, features).
// Two stages, so the login page never waits for the server:
//   1. brand: name and colour from a small file hosted with the website (/brand.json). Enough to draw the login page.
//   2. full settings (marks, grades, features) from the backend, loaded after sign-in, before any real screen.
import { api } from './api/client.js';

export const school = { name: '', marks: { a: 20, b: 20, e: 60, total: 100 }, grades: [], behaviour: [], termFields: [], features: { statusLevels: [] }, theme: {} };
let full = false, pending = null;

function paint() {
  if (school.theme?.primary) document.documentElement.style.setProperty('--ac', school.theme.primary);
  document.title = school.name ? `${school.name} · Results` : 'Results';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', school.theme?.primary || '#2e7d32');
}

// Full settings from the backend replace everything.
export function applySchool(cfg) {
  for (const k of Object.keys(school)) delete school[k];
  Object.assign(school, cfg);
  full = true;
  paint();
  return school;
}

// Branding only: keeps whatever else is already there.
export function applyBrand(brand) { Object.assign(school, { id: brand.id, name: brand.name, theme: brand.theme || {} }); paint(); return school; }
export async function loadBrand() {
  try { const r = await fetch('/brand.json'); if (r.ok) applyBrand(await r.json()); } catch { /* login still draws, just without the name */ }
}

// Which school this website build was made for (VITE_SCHOOL, set in Vercel). Warns if the backend serves a different one.
export const BUILD_SCHOOL = import.meta.env.VITE_SCHOOL || 'bright-hills';
export const hasFullSettings = () => full;
export const loadSchool = async () => applySchool(await api('/school'));
export const hasStatus = level => (school.features.statusLevels || []).includes(level);

// Waits for the full settings, retrying while a sleeping server wakes up (about 75 seconds). Safe to call many times.
export function ensureSchool() {
  if (full) return Promise.resolve(school);
  if (!pending) {
    pending = (async () => {
      for (let tries = 0; ; tries++) {
        try { return await loadSchool(); } catch (e) {
          if (tries >= 24) throw e;
          await new Promise(r => setTimeout(r, 3000));
        }
      }
    })().finally(() => { pending = null; });
  }
  return pending;
}
