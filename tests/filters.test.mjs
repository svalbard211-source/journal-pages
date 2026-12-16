import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blockReason, cleanUrl, findSearch, looksLikeToken } from '../src/filters.js';

const blocked = [
  'about:blank', 'chrome://settings', 'file:///home/me/x.html', 'http://0.0.0.0:8080/', 'http://10.0.0.5/', 'http://127.0.0.2/',
  'http://192.168.1.1/admin', 'http://[::1]/', 'http://intranet.entreprise.local/rh', 'http://nas/', 'https://accounts.example.com/',
  'https://app.slack.com/client/T1/C1', 'https://bank.example.com/', 'https://chat.deepseek.com/', 'https://claude.ai/chat/1',
  'https://copilot.microsoft.com/', 'https://docs.google.com/document/d/x', 'https://e-banking.ch/', 'https://example.com/%6Cogin',
  'https://example.com/;login', 'https://example.com/dashboard', 'https://example.com/loginpage', 'https://example.com/myaccount',
  'https://example.com/reset/abc', 'https://example.com/signin1', 'https://example.com:8443/', 'https://login.example.com/',
  'https://mail.google.com/mail/u/0/', 'https://mail.orange.fr/', 'https://mail.yahoo.com/', 'https://onlinebanking.example-bank.com/',
  'https://outlook.office365.com/mail/', 'https://particuliers.sg.fr/', 'https://secure.bnpparibas/', 'https://shop.example.com/connexion',
  'https://shop.example.com/espace-client/', 'https://shop.example.com/mon-espace', 'https://teams.microsoft.com/', 'https://user:pass@example.com/',
  'https://webmail.free.fr/', 'https://wetransfer.com/downloads/x', 'https://www.amazon.fr/gp/css/order-history',
  'https://www.ca-paris.fr/particuliers.html', 'https://www.coinbase.com/', 'https://www.dropbox.com/s/x', 'https://www.gov.uk/sign-in',
  'https://www.hsbc.fr/', 'https://www.icloud.com/mail', 'https://www.impots.gouv.fr/accueil', 'https://www.linkedin.com/messaging/thread/1/',
  'https://www.mabanque.fr/', 'https://www.mgen.fr/espace-adherent/', 'https://www.notion.so/page-1', 'https://www.paypal.com/myaccount',
  'https://www.perplexity.ai/search/abc', 'https://www.qare.fr/consultation/',
];
const recorded = [
  'https://en.wikipedia.org/wiki/Moon', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://www.lemonde.fr/sciences/article/2026/01/01/x.html',
  'https://developer.mozilla.org/en-US/docs/Web/API', 'https://news.ycombinator.com/item?id=1', 'https://www.example.com/blog/best-camera-settings',
  'https://github.com/nodejs/node', 'https://www.bbc.com/news/world', 'https://healthline.com/nutrition/eggs',
];

test('sensitive and private pages are never recorded', () => {
  for (const u of blocked) assert.notEqual(blockReason(u), '', u);
});
test('ordinary pages can be recorded', () => {
  for (const u of recorded) assert.equal(blockReason(u), '', u);
});
test('sites blocked by the user, subdomains included', () => {
  assert.equal(blockReason('https://news.example.org/a', ['example.org']), 'user');
  assert.equal(blockReason('https://notexample.org/a', ['example.org']), '');
});
test('home pages and feeds have no interest', () => {
  for (const u of ['https://www.google.com/', 'https://www.youtube.com/', 'https://x.com/home', 'https://www.google.fr/url?q=https://bank.com/x'])
    assert.notEqual(blockReason(u), '', u);
});

test('clean addresses keep only harmless parameters', () => {
  const c = u => cleanUrl(u);
  assert.equal(c('https://example.com/a?pwd=1&pin=2&iban=FR76&user=jean&name=x&nir=1&u=jean.dupont@example.com&utm_source=x#frag'), 'https://example.com/a');
  assert.equal(c('https://example.com/a?p=pw123'), 'https://example.com/a');
  assert.equal(c('https://example.com/a?redirect=https%3A%2F%2Fx.com%3Ftoken%3Dabc'), 'https://example.com/a');
  assert.equal(c('https://news.ycombinator.com/item?id=4242'), 'https://news.ycombinator.com/item?id=4242');
  assert.equal(c('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10&list=abc'), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(c('https://www.youtube.com/watch'), 'https://www.youtube.com/');
  assert.equal(c('https://youtu.be/dQw4w9WgXcQ?si=xyz'), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
});
test('secret-looking path parts are removed', () => {
  assert.equal(cleanUrl('https://example.com/share/eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abc'), 'https://example.com/share/%E2%80%A6');
  assert.equal(cleanUrl('https://example.com/s/a1b2c3d4e5f6g7h8i9j0k1l2'), 'https://example.com/s/%E2%80%A6');
  assert.equal(cleanUrl('https://example.com/blog/how-to-learn-javascript-in-2026'), 'https://example.com/blog/how-to-learn-javascript-in-2026');
  assert.ok(looksLikeToken('123e4567-e89b-12d3-a456-426614174000'));
  assert.ok(!looksLikeToken('introduction'));
});
test('search words are kept only when the user chose so', () => {
  assert.equal(cleanUrl('https://www.google.com/search?q=moon+landing&oq=moon&ei=x'), 'https://www.google.com/search');
  assert.equal(cleanUrl('https://www.google.com/search?q=moon+landing&oq=moon&ei=x', { keepSearchText: true }), 'https://www.google.com/search?q=moon+landing');
});
test('search engines are recognised precisely', () => {
  assert.equal(findSearch('https://www.google.fr/search?q=lune')?.text, 'lune');
  assert.equal(findSearch('https://www.youtube.com/results?search_query=jazz')?.text, 'jazz');
  assert.equal(findSearch('https://ex.com/?q=1'), null);
  assert.equal(findSearch('https://www.dropbox.com/search?q=1'), null);
  assert.equal(findSearch('https://translate.google.com/?text=secret')?.kind, 'translation');
  assert.equal(findSearch('https://translate.google.com/?text=secret')?.text, '');
});

// Cases found by the second review.
const blocked2 = [
  'http://10.0.0.5.nip.io/', 'http://192-168-1-1.sslip.io/', 'http://192.168.1.1.xip.io/', 'http://fritz.box/', 'http://speedport.ip/',
  'https://acme.atlassian.net/browse/X-1', 'https://acme.lightning.force.com/', 'https://acme.myworkday.com/', 'https://acme.zendesk.com/agent',
  'https://ads.google.com/', 'https://alan.com/app', 'https://app.example.com/#/account/settings', 'https://app.hubspot.com/contacts/1',
  'https://app.qonto.com/organizations/x/transactions', 'https://app.shine.fr/', 'https://chat.qwen.ai/', 'https://compte.example.fr/',
  'https://example.com/?page=checkout', 'https://example.com/index.php?action=login&pass=hunter2', 'https://example.com/mes-commandes',
  'https://jira.acme.com/', 'https://lydia-app.com/', 'https://mafreebox.freebox.fr/', 'https://meet.google.com/abc-defg-hij',
  'https://messagerie.orange.fr/', 'https://moncompte.example.fr/', 'https://notebooklm.google/', 'https://posteo.de/', 'https://pro.bricks.co/',
  'https://router.asus.com/', 'https://studio.youtube.com/', 'https://sumeria.eu/', 'https://teams.cloud.microsoft/', 'https://www.betterhelp.com/',
  'https://www.booking.com/myreservations.html', 'https://www.caf.fr/', 'https://www.creditagricole.fr/', 'https://www.francetravail.fr/accueil/',
  'https://www.google.com/maps/search/avocat+divorce', 'https://www.grindr.com/', 'https://www.itau.com.br/', 'https://www.maif.fr/',
  'https://www.meetic.fr/', 'https://www.nordea.fi/', 'https://www.qonto.com/', 'https://www.service-public.fr/particuliers',
  'https://www.tiktok.com/tiktokstudio', 'https://www.urssaf.fr/', 'https://www.zocdoc.com/',
];
test('second review: sensitive sites, local names, private queries and fragments', () => {
  for (const u of blocked2) assert.notEqual(blockReason(u), '', u);
});
test('public sites with a money word are not blocked', () => {
  for (const u of ['https://www.worldbank.org/en/topic/poverty', 'https://www.bankrate.com/mortgages/']) assert.equal(blockReason(u), '', u);
});
test('results pages on any site are recognised as searches', async () => {
  const { looksLikeSearch } = await import('../src/filters.js');
  for (const u of ['https://www.amazon.fr/s?k=test', 'https://news.google.com/search?q=x', 'https://www.leboncoin.fr/recherche?text=x', 'https://www.google.com/webhp?q=x'])
    assert.ok(looksLikeSearch(u), u);
  for (const u of ['https://example.com/?p=123', 'https://en.wikipedia.org/wiki/Moon']) assert.ok(!looksLikeSearch(u), u);
});
test('more secret-looking path parts', () => {
  for (const s of ['Ab12Cd34Ef56Gh', 'abcdefabcdefabcdefabcdefabcdefab', 'ab12-cd34-ef56-gh78', 'jean.dupont@example.com', '+33612345678'])
    assert.ok(looksLikeToken(s), s);
  for (const s of ['how-to-learn-javascript-in-2026', 'article-2026', 'Moon', 'dQw4w9WgXcQ']) assert.ok(!looksLikeToken(s), s);
});

// Third review: ordinary public pages must stay recordable.
const ordinary = [
  'https://arxiv.org/abs/2401.12345', 'https://crypto.stackexchange.com/questions/1/x',
  'https://developer.mozilla.org/en-US/docs/Web/HTTP/Authentication', 'https://docs.djangoproject.com/en/5.0/topics/auth/',
  'https://en.wikipedia.org/wiki/Maps', 'https://fr.wikipedia.org/wiki/Chat', 'https://hr.wikipedia.org/wiki/Mjesec',
  'https://id.wikipedia.org/wiki/Bulan', 'https://my.wikipedia.org/wiki/x', 'https://pubmed.ncbi.nlm.nih.gov/12345678/',
  'https://stackoverflow.com/questions/12345678/how-to-login-with-curl', 'https://www.bbc.com/sport/football/results',
  'https://www.example.com/?author=jane', 'https://www.example.com/blog/best-password-managers', 'https://www.foodbank.org/',
  'https://www.halifax.ca/', 'https://www.nasa.gov/mission/artemis/', 'https://www.rbc.ru/news', 'https://www.reddit.com/r/space/s/abc123',
  'https://www.youtube.com/@ScienceChannel', 'https://x.com/someone/status/1790000000000000000',
];
test('third review: ordinary public pages are recorded and their address kept', () => {
  for (const u of ordinary) assert.equal(blockReason(u), '', u);
  assert.equal(cleanUrl('https://www.youtube.com/@ScienceChannel'), 'https://www.youtube.com/@ScienceChannel');
  assert.equal(cleanUrl('https://x.com/someone/status/1790000000000000000'), 'https://x.com/someone/status/1790000000000000000');
  assert.equal(cleanUrl('https://stackoverflow.com/questions/12345678/how-to-login-with-curl'), 'https://stackoverflow.com/questions/12345678/how-to-login-with-curl');
});
const blocked3 = [
  'https://abc.ngrok-free.app/', 'https://copilot.cloud.microsoft/', 'https://espace-client.orange.fr/', 'https://example.com/de/anmelden',
  'https://example.com/files/bulletin-de-paie-2026-01.pdf', 'https://example.com/users/sign_in', 'https://home.duckdns.org/',
  'https://nas.synology.me/', 'https://pc.tail1234.ts.net/', 'https://www.adopteunmec.com/', 'https://www.bred.fr/', 'https://www.cmb.fr/',
  'https://www.doctolib.com/', 'https://www.tinder.fr/',
];
test('third review: more private places', () => {
  for (const u of blocked3) assert.notEqual(blockReason(u), '', u);
});

// Fourth review.
test('fourth review: public ids kept, share keys removed', () => {
  for (const u of ['https://github.com/nodejs/node/commit/0123456789abcdef0123456789abcdef01234567', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC',
    'https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006070721', 'https://www.ouest-france.fr/bretagne/rennes-35000/x', 'https://gitlab.com/gitlab-org/gitlab',
    'https://en.wikipedia.org/wiki/Checkout', 'https://sg.wikipedia.org/wiki/x', 'https://clinicaltrials.gov/study/NCT01234567', 'https://docs.djangoproject.com/en/5.0/ref/settings/'])
    { assert.equal(blockReason(u), '', u); assert.equal(cleanUrl(u), new URL(u).href, u); }
  assert.equal(cleanUrl('https://example.com/invite/Ab12Cd34Ef56Gh'), 'https://example.com/invite/%E2%80%A6');
});
test('fourth review: more private places', () => {
  for (const u of ['https://www.index-education.net/pronote/', 'https://www.ecoledirecte.com/', 'https://www.airbnb.fr/trips/v1', 'https://www.linkedin.com/mynetwork/',
    'https://takeout.google.com/', 'https://photos.app.goo.gl/abc', 'https://mega.nz/file/x', 'https://nextcloud.example.org/', 'https://example.com/docs/rib.pdf',
    'https://example.com/files/ordonnance-2026.pdf', 'https://example.com/cv-jean.pdf', 'https://secure.bnpparibas/'])
    assert.notEqual(blockReason(u), '', u);
});
