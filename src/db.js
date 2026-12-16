// Local storage of the journal: IndexedDB inside the browser profile. Nothing leaves the computer from here.
const NAME = 'page-journal', VERSION = 1;
let dbp = null;

function open() {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    const r = indexedDB.open(NAME, VERSION);
    r.onupgradeneeded = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains('pages')) db.createObjectStore('pages', { keyPath: 'id' }).createIndex('day', 'day');
      if (!db.objectStoreNames.contains('summaries')) db.createObjectStore('summaries', { keyPath: 'day' });
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  return dbp;
}

const done = t => new Promise((res, rej) => { t.oncomplete = () => res(); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

export async function put(store, value) {
  const db = await open(); const t = db.transaction(store, 'readwrite');
  t.objectStore(store).put(value); await done(t); return value;
}
export async function get(store, key) {
  const db = await open(); return req(db.transaction(store).objectStore(store).get(key));
}
export async function all(store) {
  const db = await open(); return req(db.transaction(store).objectStore(store).getAll());
}
export async function remove(store, key) {
  const db = await open(); const t = db.transaction(store, 'readwrite');
  t.objectStore(store).delete(key); await done(t);
}
export async function pagesOfDay(day) {
  const db = await open(); return req(db.transaction('pages').objectStore('pages').index('day').getAll(day));
}
export async function update(store, key, fn) {
  const db = await open(); const t = db.transaction(store, 'readwrite'); const s = t.objectStore(store);
  const cur = await req(s.get(key)); if (cur) s.put(fn(cur)); await done(t);
}
export async function clearAll() {
  const db = await open(); const t = db.transaction(['pages', 'summaries'], 'readwrite');
  t.objectStore('pages').clear(); t.objectStore('summaries').clear(); await done(t);
}
// Deletes pages and summaries older than the given day (YYYY-MM-DD).
export async function purgeBefore(day) {
  const db = await open(); const t = db.transaction(['pages', 'summaries'], 'readwrite');
  const range = IDBKeyRange.upperBound(day, true);
  const ps = t.objectStore('pages').index('day').openCursor(range);
  ps.onsuccess = () => { const c = ps.result; if (c) { c.delete(); c.continue(); } };
  const ss = t.objectStore('summaries').openCursor(range);
  ss.onsuccess = () => { const c = ss.result; if (c) { c.delete(); c.continue(); } };
  await done(t);
}
