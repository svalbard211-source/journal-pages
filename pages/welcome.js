import { strings, apply } from '../src/i18n.js';
import { setSettings } from '../src/settings.js';

const $ = id => document.getElementById(id);
const { t } = await strings();
apply(t);
document.title = t.appName;

$('start').onclick = async () => {
  const mode = document.querySelector('input[name=mode]:checked').value;
  $('err').classList.add('hidden');
  if (mode === 'all') {
    // Must stay the first awaited call after the click, or the browser refuses to ask.
    const ok = await chrome.permissions.request({ origins: ['<all_urls>'] }).catch(() => false);
    if (!ok) { $('err').classList.remove('hidden'); return; }
  }
  await setSettings({ setupDone: true, mode, keepSearchText: $('keep-search').checked, paused: false });
  chrome.runtime.sendMessage({ type: 'badge' }).catch(() => { });
  $('started-allowlist').classList.toggle('hidden', mode === 'all');
  $('step1').classList.add('hidden'); $('step2').classList.remove('hidden');
};
$('open-journal').onclick = () => location.href = 'journal.html';
$('open-settings').onclick = () => location.href = 'options.html';
