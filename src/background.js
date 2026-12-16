// Background worker: notices the pages you stay on, records them locally, runs the optional evening sort, deletes old data.
import { blockReason, isAllowed, cleanUrl, findSearch, looksLikeSearch, site } from './filters.js';
import { readPage, readYouTube } from './extract.js';
import * as db from './db.js';
import { getSettings, setSettings, dayOf, timeOf } from './settings.js';
import { sortWithAI } from './ai.js';
import { uiLang } from './i18n.js';

const REVISIT_MS = 30 * 60000;   // the same page seen again within 30 min is not recorded twice
const timers = new Map();        // tabId -> pending timer
const busy = new Set();          // clean addresses being recorded right now (two events can arrive together)

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  chrome.alarms.create('evening', { periodInMinutes: 15 });
  chrome.alarms.create('cleanup', { periodInMinutes: 360 });
  if (reason === 'install') chrome.tabs.create({ url: chrome.runtime.getURL('pages/welcome.html') });
  await refreshBadge();
});
chrome.runtime.onStartup.addListener(() => { chrome.alarms.create('evening', { periodInMinutes: 15 }); cleanup(); refreshBadge(); });

// --- Noticing pages ---

chrome.tabs.onUpdated.addListener((tabId, info, tab) => {
  if (info.status !== 'complete' && !info.url) return;
  schedule(tabId, tab);
});
chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  try { schedule(tabId, await chrome.tabs.get(tabId)); } catch { }
});
chrome.tabs.onRemoved.addListener(tabId => { clearTimeout(timers.get(tabId)); timers.delete(tabId); closeVisit(tabId); });

async function schedule(tabId, tab) {
  clearTimeout(timers.get(tabId));
  if (!tab?.url || tab.incognito) return;
  const s = await getSettings();
  // A new address in this tab ends the previous visit (its duration is kept).
  const open = (await chrome.storage.session.get('open')).open || {};
  if (open[tabId] && open[tabId].url !== tab.url) await closeVisit(tabId);
  if (!s.setupDone || s.paused) return;
  if (!mayRecord(tab.url, s)) return;
  clearTimeout(timers.get(tabId));   // another event for this tab may have arrived during the awaits above
  timers.set(tabId, setTimeout(() => record(tabId, tab.url).catch(() => { }), Math.max(3, s.minSeconds) * 1000));
}

function mayRecord(url, s) {
  if (blockReason(url, s.blocked)) return false;
  if (s.mode !== 'all' && !isAllowed(url, s.allowed)) return false;
  return true;
}

// The YouTube details come from the page's own world, so the page could send anything: check types and sizes again.
function cleanVideo(v) {
  if (!v || typeof v !== 'object') return null;
  const str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
  const num = x => Number.isFinite(+x) && +x >= 0 ? Math.min(+x, 86400 * 7) : 0;
  return {
    id: str(v.id, 20), title: str(v.title, 300), channel: str(v.channel, 150), length: num(v.length), description: str(v.description, 6000),
    keywords: Array.isArray(v.keywords) ? v.keywords.slice(0, 25).map(k => str(k, 60)) : [], watchedAt: num(v.watchedAt),
    subtitlesLang: str(v.subtitlesLang, 12), subtitlesAuto: !!v.subtitlesAuto, transcript: str(v.transcript, 100000),
  };
}

async function closeVisit(tabId) {
  const o = (await chrome.storage.session.get('open')).open || {};
  const v = o[tabId]; if (!v) return;
  delete o[tabId]; await chrome.storage.session.set({ open: o });
  const secs = Math.round((Date.now() - v.start) / 1000);
  if (secs >= 10) await db.update('pages', v.id, p => ({ ...p, seconds: (p.seconds || 0) + secs })).catch(() => { });
}

async function record(tabId, url) {
  const tab = await chrome.tabs.get(tabId).catch(() => null);
  if (!tab || tab.url !== url || tab.incognito) return;          // already somewhere else
  const s = await getSettings();
  if (s.paused || !mayRecord(url, s)) return;
  const clean = cleanUrl(url, { keepSearchText: s.keepSearchText });
  if (busy.has(clean)) return;
  busy.add(clean);
  try { await recordClean(tabId, url, clean, s); } finally { busy.delete(clean); }
}

async function recordClean(tabId, url, clean, s) {
  const seen = (await chrome.storage.session.get('seen')).seen || {};
  const now = Date.now();
  if (seen[clean] && now - seen[clean] < REVISIT_MS) return;
  seen[clean] = now;
  for (const k of Object.keys(seen)) if (now - seen[k] > REVISIT_MS) delete seen[k];
  await chrome.storage.session.set({ seen });

  let info = {};
  try {
    const [r] = await chrome.scripting.executeScript({ target: { tabId }, func: readPage });
    info = r?.result || {};
  } catch { return; }                                              // no right to read this page: record nothing
  if (info.private) return;
  let video = null;
  if (/^https:\/\/(www\.|m\.)?youtube\.com\/watch/.test(url)) {
    try {
      const [r] = await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', func: readYouTube, args: [chrome.i18n.getUILanguage()] });
      video = r?.result || null;
    } catch { }
  }
  const after = await chrome.tabs.get(tabId).catch(() => null);
  if (!after || cleanUrl(after.url, { keepSearchText: s.keepSearchText }) !== clean) return;

  const search = findSearch(url);
  if (search?.kind === 'translation') return;                       // the text typed in a translator stays private
  if (search?.kind === 'search' && !s.keepSearchText) return;      // a search page without its words says nothing
  if (!search && looksLikeSearch(url)) return;                      // results page of a shop, a map…: its title repeats what was typed
  // Logged-in area (a "log out" link is visible): keep the text only on sites the user added by hand.
  if (info.loggedIn && !isAllowed(url, s.allowed)) info.text = '';
  video = cleanVideo(video);
  const d = new Date();
  const page = {
    id: now.toString(36) + Math.random().toString(36).slice(2, 6),
    day: dayOf(d), time: timeOf(d),
    type: video ? 'video' : search ? 'search' : 'page',
    url: clean, site: site(clean),
    title: String(video?.title || info.title || '').slice(0, 300), description: String(info.description || '').slice(0, 1000),
    lang: info.lang || '', author: info.author || '', published: info.published || '',
    text: search ? (info.text || '').slice(0, 3000) : (info.text || ''),
    search: search ? { engine: search.engine, text: search.text } : null,
    video, seconds: 0, sorted: false,
  };
  await db.put('pages', page);
  const o = (await chrome.storage.session.get('open')).open || {};
  o[tabId] = { id: page.id, url, start: now };
  await chrome.storage.session.set({ open: o });
  refreshBadge();
  chrome.runtime.sendMessage({ type: 'changed' }).catch(() => { });   // an open journal page redraws
}

// --- Badge: number of pages waiting to be sorted today, or "II" when paused ---

async function refreshBadge() {
  const s = await getSettings();
  if (s.paused) { chrome.action.setBadgeText({ text: 'II' }); chrome.action.setBadgeBackgroundColor({ color: '#8a8a8a' }); return; }
  const n = (await db.pagesOfDay(dayOf()).catch(() => [])).length;   // same number as in the popup
  chrome.action.setBadgeText({ text: n ? String(Math.min(n, 999)) : '' });
  chrome.action.setBadgeBackgroundColor({ color: '#4b5bd6' });
}

// --- Evening sort (only if the user turned it on) and cleanup ---

chrome.alarms.onAlarm.addListener(async a => {
  if (a.name === 'cleanup') return cleanup();
  if (a.name === 'evening') return evening();
});

async function cleanup() {
  const s = await getSettings();
  const limit = new Date(); limit.setDate(limit.getDate() - Math.max(1, s.retentionDays));
  await db.purgeBefore(dayOf(limit)).catch(() => { });
}

export async function sortDay(day, { auto = false } = {}) {
  const s = await getSettings();
  const pages = (await db.pagesOfDay(day)).filter(p => !p.excluded && !p.sorted).sort((a, b) => a.time.localeCompare(b.time));
  if (!pages.length) return { ok: false, error: 'empty' };
  const lang = await uiLang();
  const { markdown, sentIds } = await sortWithAI(s, day, pages, lang);
  const prev = await db.get('summaries', day);
  const text = prev?.markdown ? prev.markdown + '\n\n---\n\n' + markdown : markdown;
  await db.put('summaries', { day, markdown: text, source: auto ? 'auto' : 'ai', at: new Date().toISOString() });
  for (const id of sentIds) await db.update('pages', id, x => ({ ...x, sorted: true }));
  if (s.autoDownload) await saveFile(day, text).catch(() => { });
  refreshBadge();
  return { ok: true, sent: sentIds.length, left: pages.length - sentIds.length };
}

async function saveFile(day, text) {
  if (!chrome.downloads) return;
  const url = 'data:text/markdown;charset=utf-8,' + encodeURIComponent(text);
  // The address of this download holds the whole note: remove it from the browser's download list once saved
  // (the file itself stays in the Downloads folder). The listener is set before the download starts.
  let id = null;
  const erase = () => { chrome.downloads.onChanged.removeListener(forget); chrome.downloads.erase({ id }).catch(() => { }); };
  const forget = d => { if (id !== null && d.id === id && d.state && d.state.current !== 'in_progress') erase(); };
  chrome.downloads.onChanged.addListener(forget);
  id = await chrome.downloads.download({ url, filename: `Page journal/${day}.md`, conflictAction: 'overwrite', saveAs: false });
  const [item] = await chrome.downloads.search({ id }).catch(() => []);
  if (item && item.state !== 'in_progress') erase();
}

// Each evening after the chosen hour: today's pages. As soon as the browser runs: yesterday's pages still waiting
// (computer off at that hour, pages read late). Never older days: those are sorted by hand, with the preview.
// A failed day is tried again two hours later, at most 3 times.
async function evening() {
  const s = await getSettings();
  if (!s.autoSort || s.paused || s.provider === 'none' || !s.apiKey) return;
  const now = new Date(), today = dayOf(now);
  const y = new Date(now); y.setDate(y.getDate() - 1); const yesterday = dayOf(y);
  const waiting = new Set((await db.all('pages')).filter(p => !p.sorted && !p.excluded).map(p => p.day));
  const log = (await chrome.storage.local.get('autoLog')).autoLog || {};
  for (const k of Object.keys(log)) if (k < yesterday) delete log[k];
  const days = [yesterday, ...(now.getHours() >= s.sortHour ? [today] : [])]
    .filter(d => waiting.has(d) && (!log[d] || (Date.now() - log[d].at > 2 * 3600e3 && log[d].fails < 3)));
  for (const d of days) {
    try {
      const r = await sortDay(d, { auto: true });
      // Pages the AI left out stay waiting: they count as a failed try, so that a model that keeps skipping
      // a page cannot make the extension call it every two hours forever.
      log[d] = { at: Date.now(), fails: r.left ? (log[d]?.fails || 0) + 1 : 0 };
      await chrome.storage.local.set({ lastError: '' });
    } catch (e) {
      log[d] = { at: Date.now(), fails: (log[d]?.fails || 0) + 1 };
      await chrome.storage.local.set({ lastError: { day: d, code: e.code || (e instanceof TypeError ? 'network' : 'other'), message: String(e.message || e).slice(0, 300) } });
      break;
    }
  }
  await chrome.storage.local.set({ autoLog: log });
}

// --- Messages from the extension's own pages ---

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (sender.id !== chrome.runtime.id || (sender.url && !sender.url.startsWith(chrome.runtime.getURL('')))) return;
  (async () => {
    if (msg.type === 'badge') { await refreshBadge(); return { ok: true }; }
    if (msg.type === 'sortDay') return sortDay(msg.day);
    return { ok: false };
  })().then(reply, e => reply({ ok: false, code: e.code || (e instanceof TypeError ? 'network' : 'other'), error: String(e.message || e).slice(0, 300) }));
  return true;
});

chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.settings) refreshBadge(); });
