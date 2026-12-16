import { strings, apply, errorText } from '../src/i18n.js';
import { getSettings, setSettings } from '../src/settings.js';
import { PROVIDERS, listModels } from '../src/ai.js';

const $ = id => document.getElementById(id);
const { t } = await strings();
apply(t);
document.title = t.settingsTitle + ' · ' + t.appName;

// A site typed by the user, as the browser writes it (accents become "xn--…"), without "www.".
const host = x => { try { const h = new URL(/^https?:\/\//i.test(x) ? x : 'http://' + x).hostname.replace(/^www\./, ''); return /^[a-z0-9.-]+\.[a-z0-9-]{2,}$/.test(h) ? h : ''; } catch { return ''; } };
const words = v => v.split(/[\s,;]+/).map(x => x.trim()).filter(Boolean);
const lines = v => [...new Set(words(v).map(host).filter(Boolean))];
const invalid = v => words(v).filter(x => !host(x));

const s = await getSettings();
$('lang').value = s.lang;
document.querySelector(`input[name=mode][value=${s.mode === 'all' ? 'all' : 'allowlist'}]`).checked = true;
$('allowed').value = s.allowed.join('\n');
$('blocked').value = s.blocked.join('\n');
$('keep-search').checked = s.keepSearchText;
$('min-seconds').value = s.minSeconds;
$('provider').value = s.provider;
$('key').value = s.apiKey;
$('model').value = s.model;
$('auto-sort').checked = s.autoSort;
$('sort-hour').value = s.sortHour;
$('instructions').value = s.instructions;
$('auto-download').checked = s.autoDownload;
$('retention').value = s.retentionDays;

function providerChanged() {
  const p = PROVIDERS[$('provider').value];
  $('ai-fields').classList.toggle('hidden', !p);
  if (!p) return;
  $('key-link').href = p.keyUrl;
  $('model').placeholder = p.suggested;
}
$('provider').onchange = () => { $('model').value = ''; $('models').replaceChildren(); providerChanged(); };
providerChanged();

$('check').onclick = async () => {
  const prov = $('provider').value, key = $('key').value.trim();
  const m = $('check-msg'); m.className = 'msg'; m.textContent = '…';
  await chrome.permissions.request({ origins: [PROVIDERS[prov].origin] }).catch(() => false);
  try {
    const models = await listModels(prov, key);
    $('models').replaceChildren(...models.map(id => Object.assign(document.createElement('option'), { value: id })));
    m.className = 'msg ok'; m.textContent = t.keyOk(models.length);
  } catch (e) { m.className = 'msg bad'; m.textContent = `${t.keyBad} ${errorText(t, e)}`; }
};

$('save').onclick = async () => {
  const mode = document.querySelector('input[name=mode]:checked').value;
  const msg = $('save-msg'); msg.className = 'msg'; msg.textContent = '';
  // One single question from the browser, asked right after the click (it refuses later ones).
  const bad = [...invalid($('allowed').value), ...invalid($('blocked').value)];
  if (bad.length) { msg.className = 'msg bad'; msg.textContent = `${t.onePerLine} (${bad.slice(0, 3).join(', ')})`; return; }
  const allowed = lines($('allowed').value);
  const prov = $('provider').value;
  const origins = mode === 'all' ? ['<all_urls>'] : allowed.flatMap(d => [`*://${d}/*`, `*://*.${d}/*`]);
  if (PROVIDERS[prov]) origins.push(PROVIDERS[prov].origin);
  const permissions = $('auto-download').checked ? ['downloads'] : [];
  const ok = origins.length || permissions.length ? await chrome.permissions.request({ origins, permissions }).catch(() => false) : true;
  if (!ok && mode === 'all') { msg.className = 'msg bad'; msg.textContent = t.permAll; return; }
  if (!ok) $('auto-download').checked = false;
  const before = await getSettings();
  // Leaving "all sites": give the access back to the browser.
  if (mode !== 'all' && before.mode === 'all') await chrome.permissions.remove({ origins: ['<all_urls>'] }).catch(() => { });
  // Sites removed from the list: same.
  const removed = before.allowed.filter(d => !allowed.includes(d));
  if (mode !== 'all' && removed.length) await chrome.permissions.remove({ origins: removed.flatMap(d => [`*://${d}/*`, `*://*.${d}/*`]) }).catch(() => { });
  let fixed = false;
  const num = (id, min, max, def) => {
    const n = parseInt($(id).value, 10);
    const v = Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
    if (String(v) !== $(id).value.trim()) { fixed = true; $(id).value = v; }
    return v;
  };
  await setSettings({
    setupDone: true, lang: $('lang').value, mode, allowed, blocked: lines($('blocked').value),
    keepSearchText: $('keep-search').checked, minSeconds: num('min-seconds', 3, 25, 6),
    provider: prov, apiKey: PROVIDERS[prov] ? $('key').value.trim() : '', model: $('model').value.trim(),
    autoSort: PROVIDERS[prov] ? $('auto-sort').checked : false, sortHour: num('sort-hour', 0, 23, 21),
    instructions: $('instructions').value.slice(0, 2000), autoDownload: $('auto-download').checked,
    retentionDays: num('retention', 1, 3650, 30),
  });
  $('allowed').value = allowed.join('\n'); $('blocked').value = lines($('blocked').value).join('\n');
  msg.className = 'msg ok'; msg.textContent = t.saved + (fixed ? ' ' + t.numbersFixed : '');
  if (mode !== 'all') {
    const missing = [];
    for (const d of allowed) if (!(await chrome.permissions.contains({ origins: [`*://${d}/*`] }).catch(() => false))) missing.push(d);
    if (missing.length) { msg.className = 'msg bad'; msg.textContent = t.saved + ' ' + t.permMissing(missing.join(', ')); }
  }
};

$('reset').onclick = async () => {
  if (!confirm(t.confirmReset)) return;
  await chrome.storage.local.remove(['settings', 'lastError', 'autoLog']);
  // Give back every optional access: sites, AI companies, downloads.
  const all = await chrome.permissions.getAll().catch(() => ({}));
  await chrome.permissions.remove({ origins: all.origins || [], permissions: (all.permissions || []).filter(x => x === 'downloads') }).catch(() => { });
  location.href = 'welcome.html';
};
