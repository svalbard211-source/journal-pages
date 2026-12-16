import { strings, apply, errorText } from '../src/i18n.js';
import { getSettings } from '../src/settings.js';
import { manualPrompt, PROVIDERS, fitPages, cleanPasted, mdHref } from '../src/ai.js';
import * as db from '../src/db.js';

const $ = id => document.getElementById(id);
const { t, lang } = await strings();
apply(t);
document.title = t.journalTitle + ' · ' + t.appName;

const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e[k] = v; else if (v != null) e.setAttribute(k, v); }
  for (const k of kids) if (k != null) e.append(k);
  return e;
};
const safeHref = u => /^https?:\/\//.test(u || '') ? u : null;
const fmt = s => !s ? '' : s >= 3600 ? `${Math.floor(s / 3600)} h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}` : s >= 60 ? `${Math.round(s / 60)} min` : `${s} s`;
const dayLabel = d => new Date(d + 'T12:00:00').toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

const errText = r => errorText(t, r);
// Messages shown under a day survive the page being redrawn (new pages arrive while it is open).
const dayMsgs = new Map();
const say = (day, msg, cls, text) => { dayMsgs.set(day, { cls, text }); msg.className = cls; msg.textContent = text; };

function saveText(name, text, type = 'text/markdown') {
  const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })), download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

async function draw() {
  const q = $('q').value.trim().toLowerCase();
  const [pages, sums, s] = await Promise.all([db.all('pages'), db.all('summaries'), getSettings()]);
  const err = (await chrome.storage.local.get('lastError')).lastError;
  $('notice').classList.toggle('hidden', !err);
  $('notice').textContent = err ? `${t.lastError} ${typeof err === 'object' ? `${err.day} · ${errText(err)}` : err}` : '';
  const sumOf = new Map(sums.map(x => [x.day, x]));
  const days = [...new Set([...pages.map(p => p.day), ...sums.map(x => x.day)])].sort().reverse();
  const box = $('days'); box.replaceChildren();
  let shown = 0;
  for (const day of days) {
    const sum = sumOf.get(day);
    const match = p => !q || [p.title, p.site, p.url, p.description, p.search?.text, p.video?.channel].some(x => String(x || '').toLowerCase().includes(q));
    const list = pages.filter(p => p.day === day).sort((a, b) => b.time.localeCompare(a.time));
    const visible = list.filter(match);
    const sumMatch = q && sum?.markdown.toLowerCase().includes(q);
    if (q && !visible.length && !sumMatch) continue;
    shown++;
    box.append(drawDay(day, list, visible, sum, s));
  }
  $('empty').classList.toggle('hidden', shown > 0 || !!q);
}

function drawDay(day, list, visible, sum, s) {
  const keep = dayMsgs.get(day);
  const msg = el('p', { class: keep?.cls || 'msg' }, keep?.text || '');
  const panel = el('div');
  const canAI = s.provider !== 'none' && s.apiKey;
  const sec = el('section', { class: 'day' },
    el('div', { class: 'day-head' },
      el('h2', {}, dayLabel(day)),
      list.length ? el('button', { class: canAI ? 'primary' : '', onclick: () => canAI ? preview(day, list, panel, msg) : say(day, msg, 'msg', t.noAI) }, t.sortWithAI) : null,
      list.length ? el('button', { onclick: () => copyForAI(day, list, panel, msg) }, t.copyForAI) : null,
      sum ? el('button', { onclick: () => saveText(`${day}.md`, sum.markdown) }, t.download) : null),
    msg, panel);
  if (sum) sec.append(el('div', { class: 'summary' }, ...renderSummary(sum.markdown, new Set(list.map(p => p.url)))));
  for (const p of visible) sec.append(drawItem(p));
  return sec;
}

// Small, safe Markdown display: titles, lists, links (http and https only). Everything else stays plain text.
// Links are shown only when they point to an address recorded that day: a page title or an AI answer
// cannot slip in a link of its own.
const unescape = x => x.replace(/\\([\\`*_[\]<>#|])/g, '$1');
function inline(text, allowed) {
  const out = []; let last = 0;
  for (const m of text.matchAll(/(^|[^\\])\[((?:\\.|[^\]\\])+)\]\((https?:\/\/[^\s)]+)\)/g)) {
    const start = m.index + m[1].length;
    if (!allowed.has(m[3])) continue;
    out.push(unescape(text.slice(last, start)));
    out.push(el('a', { href: m[3], target: '_blank', rel: 'noreferrer noopener' }, unescape(m[2])));
    last = m.index + m[0].length;
  }
  out.push(unescape(text.slice(last)));
  return out;
}
function renderSummary(md, allowed) {
  const nodes = [];
  for (const line of md.split('\n')) {
    if (!line.trim()) continue;
    let m;
    if ((m = line.match(/^#\s+(.*)/))) nodes.push(el('h3', {}, ...inline(m[1], allowed)));
    else if ((m = line.match(/^#{2,6}\s+(.*)/))) nodes.push(el('h4', {}, ...inline(m[1], allowed)));
    else if (/^\s*(---|\*\*\*)\s*$/.test(line)) nodes.push(el('hr'));
    else if ((m = line.match(/^(\s*)[-*]\s+(.*)/))) nodes.push(el('div', { class: m[1].length ? 'li sub' : 'li' }, ...inline(m[2].replace(/\*\*/g, ''), allowed)));
    else nodes.push(el('p', {}, ...inline(line.replace(/\*\*/g, ''), allowed)));
  }
  return nodes;
}

// Removes a deleted page from the day's summary: its line and the indented lines under it.
function removeFromSummary(md, page) {
  const lines = md.split('\n'), out = [];
  let skipping = false;
  for (const l of lines) {
    if (/^\s{2,}[-*]\s/.test(l) && skipping) continue;
    const href = mdHref(page.url);
    skipping = /^[-*]\s/.test(l) && !!href && l.includes(`](${href})`);
    if (!skipping) out.push(l);
  }
  return out.join('\n');
}

function drawItem(p) {
  const href = safeHref(p.url);
  const title = p.title || p.video?.title || p.site;
  const meta = [p.site, p.type === 'video' && p.video?.channel ? p.video.channel : '', p.search?.text ? `« ${p.search.text} »` : '', fmt(p.seconds)].filter(Boolean).join(' · ');
  return el('div', { class: 'item' + (p.excluded ? ' excluded' : '') },
    el('span', { class: 'time' }, p.time),
    el('div', {},
      el('div', { class: 'title' }, href ? el('a', { href, target: '_blank', rel: 'noreferrer noopener' }, title) : title,
        p.sorted ? el('span', { class: 'tag' }, t.sortedTag) : null, p.excluded ? el('span', { class: 'tag' }, t.excludeTag) : null),
      el('div', { class: 'meta' }, meta)),
    el('div', { class: 'acts' },
      el('button', { title: p.excluded ? t.includePage : t.excludePage, 'aria-label': p.excluded ? t.includePage : t.excludePage, onclick: async () => { await db.update('pages', p.id, x => ({ ...x, excluded: !x.excluded })); draw(); } }, p.excluded ? '↺' : '⊘'),
      el('button', { title: t.removePage, 'aria-label': t.removePage, onclick: async () => {
        await db.remove('pages', p.id);
        const sum = await db.get('summaries', p.day);
        if (sum) await db.put('summaries', { ...sum, markdown: removeFromSummary(sum.markdown, p) });
        chrome.runtime.sendMessage({ type: 'badge' }).catch(() => { }); draw();
      } }, '✕')));
}

// Shows what will leave the computer, page by page, before anything is sent.
async function preview(day, list, panel, msg) {
  const s = await getSettings();
  const kept = fitPages(list.filter(p => !p.excluded && !p.sorted).sort((a, b) => a.time.localeCompare(b.time)));
  if (!kept.length) { say(day, msg, 'msg', t.errEmpty); return; }
  const waiting = list.filter(p => !p.excluded && !p.sorted).length - kept.length;
  const boxes = kept.map(p => el('label', { class: 'check small' }, el('input', { type: 'checkbox', checked: '', 'data-id': p.id }), `${p.time} · ${p.title || p.site} (${p.site})`));
  panel.replaceChildren(el('div', { class: 'panel' },
    el('b', {}, t.previewTitle), el('p', { class: 'soft small' }, t.previewText(kept.length) + ` (${PROVIDERS[s.provider]?.name})` + (waiting > 0 ? ' ' + t.leftOver(waiting) : '')),
    el('div', { class: 'list' }, ...boxes),
    el('div', { class: 'row' },
      el('button', { class: 'primary', onclick: async e => {
        e.target.disabled = true;
        // Ask for the right to talk to the AI company (first time only), still inside the click.
        await chrome.permissions.request({ origins: [PROVIDERS[s.provider].origin] }).catch(() => false);
        const off = new Set(boxes.filter(b => !b.querySelector('input').checked).map(b => b.querySelector('input').dataset.id));
        for (const id of off) await db.update('pages', id, x => ({ ...x, excluded: true }));
        say(day, msg, 'msg', t.sorting);
        const r = await chrome.runtime.sendMessage({ type: 'sortDay', day }).catch(e => ({ ok: false, error: String(e) }));
        panel.replaceChildren();
        if (r?.ok) { say(day, msg, 'msg ok', t.sortDone + (r.left ? ' ' + t.leftOver(r.left) : '')); draw(); }
        else say(day, msg, 'msg bad', `${t.sortFailed} ${errText(r)}`);
      } }, t.send),
      el('button', { onclick: () => panel.replaceChildren() }, t.cancel))));
}

async function copyForAI(day, list, panel, msg) {
  const s = await getSettings();
  const todo = list.filter(p => !p.excluded && !p.sorted).sort((a, b) => a.time.localeCompare(b.time));
  if (!todo.length) { say(day, msg, 'msg', t.errEmpty); return; }
  const kept = fitPages(todo, 60000);   // a size most chat windows accept in one message
  try { await navigator.clipboard.writeText(manualPrompt(kept, day, lang, s.instructions)); }
  catch { say(day, msg, 'msg bad', t.clipboardFailed); return; }
  say(day, msg, 'msg ok', kept.length < todo.length ? t.copiedPart(kept.length, todo.length) : t.copied);
  const area = el('textarea', { placeholder: t.pasteAnswer });
  panel.replaceChildren(el('div', { class: 'panel' }, area, el('div', { class: 'row', style: 'margin-top:8px' },
    el('button', { class: 'primary', onclick: async () => {
      const text = cleanPasted(area.value.trim(), kept.map(p => p.url)); if (!text) return;
      const prev = await db.get('summaries', day);
      await db.put('summaries', { day, markdown: prev ? prev.markdown + '\n\n---\n\n' + text : text, source: 'manual', at: new Date().toISOString() });
      for (const p of kept) await db.update('pages', p.id, x => ({ ...x, sorted: true }));
      chrome.runtime.sendMessage({ type: 'badge' }).catch(() => { });
      panel.replaceChildren(); dayMsgs.delete(day); draw();
    } }, t.saveAnswer),
    el('button', { onclick: () => panel.replaceChildren() }, t.cancel))));
}

$('q').oninput = () => draw();
$('export').onclick = async () => {
  const sums = (await db.all('summaries')).sort((a, b) => b.day.localeCompare(a.day));
  saveText('page-journal.md', sums.map(x => x.markdown).join('\n\n---\n\n') || '');
};
$('backup').onclick = async () => {
  saveText('page-journal-backup.json', JSON.stringify({ pages: await db.all('pages'), summaries: await db.all('summaries') }, null, 1), 'application/json');
};
$('delete-all').onclick = async () => {
  const s = await getSettings();
  if (!confirm(t.confirmDelete + (s.autoDownload ? '\n\n' + t.confirmDeleteFiles : ''))) return;
  await db.clearAll(); await chrome.storage.local.set({ lastError: '' }); await chrome.storage.session.clear().catch(() => { });
  chrome.runtime.sendMessage({ type: 'badge' }).catch(() => { });
  $('foot-msg').className = 'msg ok'; $('foot-msg').textContent = t.deleted; draw();
};
// New pages arrive while the journal is open: redraw, unless the user is busy in a panel (pasting an answer…).
chrome.storage.onChanged.addListener(() => { if (!document.querySelector('.panel')) draw(); });
chrome.runtime.onMessage.addListener((m, sender) => { if (sender.id === chrome.runtime.id && m?.type === 'changed' && !document.querySelector('.panel')) draw(); });
draw();
