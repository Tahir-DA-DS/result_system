// Hash routing (#/staff). Picks the screen, checks the role, and shows login when signed out.
import { session } from './state/session.js';
import { routes } from './routes.js';
import { renderShell } from './ui/layout.js';
import { renderLogin } from './views/login.js';
import { h } from './ui/dom.js';
import { school, ensureSchool, hasFullSettings, BUILD_SCHOOL } from './school.js';
import { API_URL } from './config.js';

const app = document.getElementById('app');

export async function navigate() {
  if (!session.token) return renderLogin(app, navigate);

  // Signed in: the full school settings (marks, grades, features) are needed before any screen. Login never waited for them.
  if (!hasFullSettings()) {
    app.replaceChildren(h('div', { class: 'card' }, h('p', {}, 'Connecting to the server… the first request after a quiet period can take up to a minute.')));
    try { await ensureSchool(); } catch {
      app.replaceChildren(h('div', { class: 'card error' },
        h('p', {}, `Cannot reach the server at ${API_URL}. It may be asleep, suspended or offline.`),
        h('button', { class: 'btn', onclick: navigate }, 'Try again'), ' ',
        h('button', { class: 'btn', onclick: () => { session.clear(); navigate(); } }, 'Sign out')));
      return;
    }
    if (school.id !== BUILD_SCHOOL) {
      const banner = document.getElementById('banner');
      banner.textContent = `Warning: this website is built for "${BUILD_SCHOOL}" but the server is set to "${school.id}". Check SCHOOL and VITE_SCHOOL.`;
      banner.hidden = false;
    }
  }

  const allowed = routes.filter(r => r.roles.includes(session.user.role) && (!r.feature || school.features[r.feature]));
  const wanted = location.hash.replace(/^#\//, '');
  const route = allowed.find(r => r.path === wanted);
  if (!route) { location.hash = '#/' + allowed.find(r => !r.hidden).path; return; }

  const main = renderShell(app, allowed, route);
  main.append(h('p', { class: 'muted' }, 'Loading…'));
  try {
    const view = await route.load();
    main.replaceChildren();
    await view.render(main);
  } catch (e) {
    main.replaceChildren(h('div', { class: 'card error' }, e.message));
  }
}

export function startRouter() {
  addEventListener('hashchange', navigate);
  addEventListener('session:expired', () => { location.hash = '#/'; navigate(); });
  navigate();
}
