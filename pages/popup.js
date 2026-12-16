import { strings, apply } from '../src/i18n.js';
import { getSettings, setSettings, dayOf } from '../src/settings.js';
import { blockReason, isAllowed, siteKey, hostMatches, looksLikeSearch, findSearch } from '../src/filters.js';
import * as db from '../src/db.js';

const $ = id => document.getElementById(id);
const { t } = await strings();
apply(t);
document.title = t.appName;

const badge = () => chrome.runtime.sendMessage({ type: 'badge' }).catch(() => { });

async function draw() {
  const s = await getSettings();
  $('setup').classList.toggle('hidden', s.setupDone);
  $('main').classList.toggle('hidden', !s.setupDone);
  $('pause').textContent = s.paused ? t.resume : t.pause;
  $('pause').classList.toggle('hidden', !s.setupDone);
  if (!s.setupDone) return;
  const n = (await db.pagesOfDay(dayOf()).catch(() => [])).length;
  $('count').textContent = s.paused ? t.paused : t.todayCount(n);

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab?.url || '';
  const key = siteKey(url);
  const act = $('site-act'), never = $('site-never');
  act.classList.add('hidden'); never.classList.add('hidden');
  $('site').textContent = key;
  if (!key) { $('status').textContent = t.siteSpecial; return; }
  const userBlocked = s.blocked.some(d => hostMatches(new URL(url).hostname, d));
  const reason = blockReason(url, s.blocked);
  if (userBlocked) {
    $('status').textContent = t.siteBlockedByYou;
    act.textContent = t.allowAgain; act.classList.remove('hidden');
    act.onclick = async () => { await setSettings({ blocked: s.blocked.filter(d => !hostMatches(new URL(url).hostname, d)) }); draw(); };
    return;
  }
  if (reason === 'sensitive' || reason === 'local' || reason === 'port' || reason === 'credentials') { $('status').textContent = t.siteSensitive; return; }
  if (reason === 'not-web' || reason === 'invalid') { $('status').textContent = t.siteSpecial; return; }
  const chosen = s.mode === 'all' || isAllowed(url, s.allowed);
  const granted = await chrome.permissions.contains({ origins: [`*://${new URL(url).hostname}/*`] }).catch(() => false);
  const recorded = chosen && granted;
  // This page itself is skipped (login page, home page, results page…), even if the site is recorded.
  const skipped = reason === 'private-page' || reason === 'no-interest' || (looksLikeSearch(url) && !(findSearch(url)?.kind === 'search' && s.keepSearchText));
  $('status').textContent = recorded ? (skipped ? t.siteRecorded + ' ' + t.siteSpecial : t.siteRecorded) : chosen ? t.siteNoPermission : t.siteNotAllowed;
  if (s.mode !== 'all') {
    act.classList.remove('hidden');
    if (recorded) {
      act.textContent = t.stopSite;
      act.onclick = async () => {
        await setSettings({ allowed: s.allowed.filter(d => !hostMatches(new URL(url).hostname, d)) });
        await chrome.permissions.remove({ origins: [`*://${new URL(url).hostname}/*`, `*://${key}/*`, `*://*.${key}/*`] }).catch(() => { });
        draw();
      };
    } else {
      act.textContent = t.recordSite;
      act.onclick = () => {
        // The browser's question often closes this popup: the site is saved first, and the answer is checked
        // the next time the popup opens (status "chosen, but not allowed yet").
        const origins = [`*://${new URL(url).hostname}/*`, `*://*.${key}/*`];
        const asking = chrome.permissions.request({ origins }).catch(() => false);
        setSettings({ allowed: [...new Set([...s.allowed, key])] }).then(() => asking).then(() => draw());
      };
    }
  }
  never.classList.remove('hidden');
  never.onclick = async () => {
    await setSettings({ blocked: [...new Set([...s.blocked, key])], allowed: s.allowed.filter(d => d !== key) });
    if (s.mode !== 'all') await chrome.permissions.remove({ origins: [`*://${new URL(url).hostname}/*`, `*://${key}/*`, `*://*.${key}/*`] }).catch(() => { });
    draw();
  };
}

$('pause').onclick = async () => { const s = await getSettings(); await setSettings({ paused: !s.paused }); await badge(); draw(); };
$('journal').onclick = () => { chrome.tabs.create({ url: chrome.runtime.getURL('pages/journal.html') }); window.close(); };
$('settings').onclick = () => { chrome.runtime.openOptionsPage(); window.close(); };
$('go-setup').onclick = () => { chrome.tabs.create({ url: chrome.runtime.getURL('pages/welcome.html') }); window.close(); };
draw();
