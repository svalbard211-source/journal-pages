// Settings, kept in chrome.storage.local only (never "sync": the API key must not travel to a cloud account).
export const DEFAULTS = {
  setupDone: false,
  mode: 'allowlist',        // 'allowlist' = only the sites the user adds; 'all' = every site except sensitive ones
  allowed: [],              // sites recorded in allowlist mode
  blocked: [],              // sites never recorded
  paused: false,
  keepSearchText: false,    // keep the words typed in search engines
  minSeconds: 6,            // a page is recorded after staying open this long
  retentionDays: 30,        // pages and summaries older than this are deleted
  lang: 'auto',             // 'auto' | 'en' | 'fr'
  provider: 'none',         // 'none' | 'gemini' | 'anthropic' | 'openai'
  apiKey: '',
  model: '',
  autoSort: false,          // send yesterday's and today's pages to the AI every evening
  sortHour: 21,
  lastAutoSort: '',
  autoDownload: false,      // also save each summary as a .md file in Downloads/Page journal/
  instructions: '',         // extra wishes added to the AI instructions (topics, projects…)
};

export async function getSettings() {
  const s = await chrome.storage.local.get('settings');
  return { ...DEFAULTS, ...(s.settings || {}) };
}
export async function setSettings(patch) {
  const cur = await getSettings();
  const next = { ...cur, ...patch };
  await chrome.storage.local.set({ settings: next });
  return next;
}

const pad = n => String(n).padStart(2, '0');
export const dayOf = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const timeOf = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
