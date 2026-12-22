// Entry point: load the session and data, then draw.
import { S } from './js-core-state.js';
import { api, loadCars, loadFor, loadMeta } from './js-core-api.js';
import { render } from './js-app-render.js';

import './js-app-events.js';
(async () => {
  // opened from an office share link: show only that office
  const m = location.pathname.match(/^\/o\/([a-z0-9-]{2,40})/);
  if (m) { try { S.officePage = (await api('GET', '/offices/' + m[1])).office; S.lock = m[1]; } catch { history.replaceState(null, '', '/'); } }
  render();
  try { S.user = (await api('GET', '/me')).user; } catch { S.user = null; }
  await loadMeta().catch(() => {});
  if (S.user?.office) S.search.city = S.user.office.city;
  await loadFor(S.user?.role || null);
  if (S.user?.role === 'customer') await loadCars().catch(() => {});
  S.ready = true; render();
})();
