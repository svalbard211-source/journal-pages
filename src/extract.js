// Functions run inside a web page by chrome.scripting.executeScript.
// Each one must be self-contained: the browser copies its source into the page, without the rest of this file.

// Runs in the extension's isolated world: the page cannot change what these functions see in our own variables.
export function readPage() {
  const sensitive = 'input[type=password], input[autocomplete^="cc-"], input[autocomplete="one-time-code"],'
    + ' input[name*="card" i][inputmode=numeric], input[name*="iban" i], input[name*="cvc" i], input[name*="cvv" i], input[name*="otp" i]';
  const payFrame = /stripe|paypal|adyen|braintree|checkout|klarna|payment|paiement|3dsecure|3ds/i;
  if (document.querySelector(sensitive)) return { private: true };
  // Fields hidden inside web components (open shadow roots), as some banks use.
  let n = 0;
  for (const e of document.querySelectorAll('*')) {
    if (++n > 3000) break;
    if (e.shadowRoot?.querySelector(sensitive)) return { private: true };
  }
  for (const f of document.querySelectorAll('iframe')) {
    if (payFrame.test(f.src || '')) return { private: true };
    try { if (f.contentDocument?.querySelector(sensitive)) return { private: true }; } catch { }
  }
  const meta = n => document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.content || '';
  const r = {
    title: (document.title || '').slice(0, 300),
    description: (meta('description') || meta('og:description')).slice(0, 1000),
    lang: (document.documentElement.lang || '').slice(0, 10),
    siteName: meta('og:site_name').slice(0, 100),
    author: meta('author').slice(0, 100),
    published: meta('article:published_time').slice(0, 40),
  };
  // A "log out" link, button or form means a personal, logged-in area: only the title and description are kept.
  const outWords = /(^|[^a-z])(log ?out|log ?off|sign ?out|se d[ée]connecter|d[ée]connexion|d[ée]connecter|abmelden|ausloggen|cerrar sesi[óo]n|salir|esci|uitloggen|wyloguj|sair)([^a-z]|$)/i;
  const outHref = /(^|[/?=_.-])(logout|log-out|log_out|logoff|signout|sign-out|sign_out|deconnexion|abmelden)([/?&#._-]|$)/i;
  if (document.querySelector('form[action*="logout" i], form[action*="sign_out" i], form[action*="signout" i], form[action*="deconnexion" i]')) r.loggedIn = true;
  let k = 0;
  for (const a of document.querySelectorAll('a, button, [role=button], [role=menuitem], input[type=submit]')) {
    if (r.loggedIn || ++k > 4000) break;
    const label = (a.innerText || a.value || a.getAttribute('aria-label') || a.getAttribute('title') || '').trim();
    if ((label.length <= 30 && outWords.test(label)) || outHref.test(a.getAttribute('href') || '') || outHref.test(a.getAttribute('data-method') ? (a.getAttribute('href') || '') : '')) r.loggedIn = true;
  }
  const zone = document.querySelector('article') || document.querySelector('main, [role=main]') || document.body;
  r.text = (zone?.innerText || '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 20000);
  return r;
}

// YouTube only. Runs in the page's own world, because the video details live in the page's player object.
// It only reads: title, channel, length, description, and the subtitles (in the browser's language when possible).
export async function readYouTube(preferredLang) {
  const v = new URLSearchParams(location.search).get('v');
  const p = document.querySelector('#movie_player');
  let pr = null;
  for (let i = 0; i < 10; i++) {
    try { pr = p?.getPlayerResponse?.(); } catch { }
    if (pr?.videoDetails?.videoId === v) break;
    pr = null; await new Promise(f => setTimeout(f, 800));
  }
  const vd = pr?.videoDetails || {};
  const out = {
    id: v, title: String(vd.title || document.title || '').slice(0, 300), channel: String(vd.author || '').slice(0, 150),
    length: +vd.lengthSeconds || 0, description: String(vd.shortDescription || '').slice(0, 6000),
    keywords: (vd.keywords || []).slice(0, 25).map(k => String(k).slice(0, 60)), watchedAt: Math.round(p?.getCurrentTime?.() || 0),
  };
  const tracks = pr?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
  const lang = String(preferredLang || 'en').slice(0, 2);
  const score = t => (t.kind === 'asr' ? 0 : 4) + (String(t.languageCode).startsWith(lang) ? 2 : String(t.languageCode).startsWith('en') ? 1 : 0);
  const track = tracks.slice().sort((a, b) => score(b) - score(a))[0];
  if (track?.baseUrl) {
    out.subtitlesLang = track.languageCode; out.subtitlesAuto = track.kind === 'asr';
    try {
      const u = new URL(track.baseUrl, location.href);
      if (/(^|\.)youtube\.com$/.test(u.hostname)) {
        u.searchParams.set('fmt', 'json3');
        const t = await (await fetch(u, { credentials: 'include' })).text();
        if (t) out.transcript = (JSON.parse(t).events || []).filter(e => e.segs).map(e => e.segs.map(s => s.utf8).join('')).join(' ').replace(/\s+/g, ' ').trim().slice(0, 100000);
      }
    } catch { out.subtitlesError = true; }
  }
  return out;
}
