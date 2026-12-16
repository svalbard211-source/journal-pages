// Decides which pages may be recorded, and cleans their addresses.
// Pure functions, no browser API: tested by tests/filters.test.mjs.
// Rule of thumb: when in doubt, do not record.

// Sites never recorded, by category. A site matches its own domain and all its subdomains.
export const SENSITIVE_SITES = {
  ai: [
    'aistudio.google.com', 'character.ai', 'chat.deepseek.com', 'chat.mistral.ai', 'chat.openai.com', 'chatgpt.com',
    'claude.ai', 'claude.com', 'console.anthropic.com', 'copilot.cloud.microsoft', 'copilot.microsoft.com',
    'gemini.google.com', 'grok.com', 'meta.ai', 'notebooklm.google.com', 'perplexity.ai', 'pi.ai',
    'platform.openai.com', 'poe.com'],
  mail: [
    'fastmail.com', 'gmail.com', 'gmx.com', 'gmx.net', 'icloud.com', 'laposte.net', 'mail.aol.com', 'mail.google.com',
    'mail.proton.me', 'mail.ru', 'mail.yahoo.com', 'outlook.com', 'outlook.live.com', 'outlook.office.com',
    'outlook.office365.com', 'proton.me', 'tuta.com', 'tutanota.com', 'web.de', 'yandex.com', 'zoho.com'],
  messaging: [
    'app.element.io', 'chat.google.com', 'discord.com', 'messenger.com', 'signal.org', 'slack.com', 'teams.live.com',
    'teams.microsoft.com', 'web.skype.com', 'web.telegram.org', 'web.whatsapp.com', 'whatsapp.com'],
  personalFiles: ['takeout.google.com', 'photos.app.goo.gl', 'mega.nz', 'mega.io', 'pcloud.com', 'icedrive.net', 'proton.me/drive',
    '1drv.ms', 'airtable.com', 'box.com', 'calendar.google.com', 'canva.com', 'contacts.google.com', 'docs.google.com',
    'drive.google.com', 'dropbox.com', 'evernote.com', 'figma.com', 'keep.google.com', 'miro.com', 'notion.site',
    'notion.so', 'office.com', 'onedrive.live.com', 'overleaf.com', 'photos.google.com', 'sharepoint.com',
    'sites.google.com', 'trello.com', 'we.tl', 'wetransfer.com'],
  accounts: [
    '1password.com', 'account.apple.com', 'account.microsoft.com', 'accounts.google.com', 'appleid.apple.com',
    'auth0.com', 'bitwarden.com', 'dashlane.com', 'lastpass.com', 'login.live.com', 'login.microsoftonline.com',
    'myaccount.google.com', 'myactivity.google.com', 'okta.com', 'onelogin.com', 'passwords.google.com'],
  money: [
    'binance.com', 'cash.app', 'coinbase.com', 'klarna.com', 'kraken.com', 'metamask.io', 'n26.com', 'pay.google.com',
    'payments.google.com', 'payoneer.com', 'paypal.com', 'paypal.me', 'revolut.com', 'stripe.com', 'venmo.com',
    'wallet.google.com', 'wise.com'],
  neobanksAndCredit: [
    'abby.fr', 'affirm.com', 'afterpay.com', 'alior.pl', 'alma.eu', 'anaxago.com', 'bpifrance.fr', 'bradesco.com.br',
    'bricks.co', 'bunq.com', 'chime.com', 'cofidis.fr', 'curve.com', 'danskebank.dk', 'dbs.com.sg', 'dnb.no', 'floa.fr',
    'freebe.me', 'hdfcbank.com', 'homunity.com', 'icicibank.com', 'indy.fr', 'itau.com.br', 'lendosphere.com',
    'linxea.com', 'lunchr.co', 'lydia-app.com', 'mbank.pl', 'monese.com', 'mufg.jp', 'nalo.fr', 'nordea.com',
    'nordea.fi', 'nubank.com.br', 'ocbc.com', 'october.eu', 'oney.fr', 'payplug.com', 'pennylane.com', 'pkobp.pl',
    'qonto.com', 'quickbooks.intuit.com', 'raizers.com', 'sbi.co.in', 'scalapay.com', 'seb.se', 'shine.fr', 'sofi.com',
    'sofinco.fr', 'square.com', 'sumeria.eu', 'sumup.com', 'swile.co', 'tiime.fr', 'uob.com.sg', 'vivid.money',
    'xero.com', 'yomoni.fr', 'younited-credit.com'],
  insurance: [
    'ag2rlamondiale.fr', 'alan.com', 'allianz.com', 'allianz.fr', 'april.fr', 'aviva.co.uk', 'axa.com', 'axa.fr',
    'geico.com', 'generali.fr', 'gmf.fr', 'groupama.fr', 'harmonie-sante.fr', 'lemonade.com', 'maaf.fr', 'macif.fr',
    'maif.fr', 'malakoffhumanis.com', 'matmut.fr', 'mma.fr', 'progressive.com', 'santevet.com', 'statefarm.com',
    'swisslife.fr'],
  administration: [
    'agirc-arrco.fr', 'ameli.fr', 'ants.gouv.fr', 'arbeitsagentur.de', 'caf.fr', 'elster.de', 'franceconnect.gouv.fr',
    'francetravail.fr', 'hmrc.gov.uk', 'impots.gouv.fr', 'info-retraite.fr', 'irs.gov', 'lassuranceretraite.fr',
    'msa.fr', 'net-entreprises.fr', 'pole-emploi.fr', 'service-public.fr', 'ssa.gov', 'urssaf.fr'],
  intimate: ['airbnb.com/trips', 'airbnb.fr/trips', 'linkedin.com/mynetwork', 'linkedin.com/my-items', 'linkedin.com/jobs/tracker',
    'badoo.com', 'betterhelp.com', 'bumble.com', 'fruitz.io', 'grindr.com', 'happn.com', 'hinge.co', 'jameda.de',
    'ledocteur.fr', 'match.com', 'medecindirect.fr', 'meetic.com', 'meetic.fr', 'mesdocteurs.com', 'okcupid.com',
    'onlyfans.com', 'planned-parenthood.org', 'plannedparenthood.org', 'talkspace.com', 'tinder.com', 'zocdoc.com'],
  workTools: [
    'adp.com', 'ads.google.com', 'asana.com', 'atlassian.net', 'bamboohr.com', 'basecamp.com',
    'brevo.com', 'business.facebook.com', 'clickup.com', 'deel.com', 'force.com', 'freshdesk.com', 'gusto.com',
    'intercom.com', 'linear.app', 'lucca.fr', 'manager.ovh.com', 'monday.com',
    'myworkday.com', 'ovh.com/manager', 'payfit.com', 'personio.de', 'pipedrive.com',
    'sendinblue.com', 'service-now.com', 'stripe.dev', 'studio.tiktok.com', 'studio.youtube.com',
    'tiktok.com/tiktokstudio', 'zendesk.com'],
  moreMailAndChat: [
    'app.wire.com', 'calendly.com', 'doodle.com', 'icloud.com.cn', 'mailbox.org', 'meet.google.com',
    'messagerie.orange.fr', 'outlook.office365.us', 'posteo.de', 'snapchat.com', 'teams.cloud.microsoft', 'viber.com',
    'web.wechat.com', 'wechat.com', 'whereby.com', 'zimbra.free.fr', 'zoom.us', 'zulipchat.com'],
  moreAI: [
    'bolt.new', 'chat.qwen.ai', 'chat.z.ai', 'claude.site', 'huggingface.co/chat', 'kimi.ai', 'kimi.com', 'labs.google',
    'le-chat.mistral.ai', 'lmarena.ai', 'lovable.dev', 'notebooklm.google', 'phind.com', 'replit.com', 'v0.dev',
    'you.com'],
  maps: [
    'bing.com/maps', 'citymapper.com', 'google.com/maps', 'maps.apple.com', 'maps.google.com',
    'openstreetmap.org/directions', 'waze.com'],
  health: [
    'ameli.fr', 'doctolib.com', 'doctolib.de', 'doctolib.fr', 'doctolib.it', 'harmonie-mutuelle.fr', 'livi.co.uk',
    'livi.fr', 'maiia.com', 'mgen.fr', 'monespacesante.fr', 'mychart.com', 'nhsapp.service.nhs.uk', 'patientaccess.com',
    'qare.fr', 'teladoc.com'],
  developerConsoles: [
    'analytics.google.com', 'app.netlify.com', 'console.aws.amazon.com', 'console.cloud.google.com',
    'dash.cloudflare.com', 'dashboard.heroku.com', 'portal.azure.com', 'search.google.com', 'vercel.com'],
};
const SENSITIVE_LIST = Object.values(SENSITIVE_SITES).flat().sort();
// A few big sites whose name contains a money word but which are public reading.
const NOT_A_BANK = ['worldbank.org', 'bankrate.com', 'bankofcanada.ca', 'ecb.europa.eu', 'banque-france.fr', 'imf.org'];

// Bank and broker brands: any part of the address equal to one of these names (hsbc.fr, www.ing.de, secure.chase.com…).
// A short international list; users add their own bank in "Sites never recorded" if it is missing.
const BANK_LABELS = new Set([
    'abnamro', 'americanexpress', 'amex', 'anz', 'arkea', 'axa-banque', 'bankofamerica', 'banque-casino',
    'banquepopulaire', 'barclays', 'bbva', 'belfius', 'binance', 'bitpanda', 'bmo', 'bnpparibas', 'boursobank',
    'boursorama', 'bred', 'caisse-epargne', 'caixabank', 'capitalone', 'ccf', 'chase', 'cibc', 'cic', 'citi',
    'citibank', 'cmb', 'comdirect', 'commbank', 'commerzbank', 'credit-agricole', 'credit-cooperatif', 'creditmutuel',
    'degiro', 'desjardins', 'dkb', 'etoro', 'etrade', 'fidelity', 'fortuneo', 'hellobank', 'hsbc', 'ing',
    'intesasanpaolo', 'kbc', 'kraken', 'labanquepostale', 'lcl', 'ledger', 'lloydsbank', 'monabanq', 'monzo', 'nab',
    'natwest', 'nickel', 'pnc', 'postbank', 'postfinance', 'rabobank', 'raiffeisen', 'robinhood', 'royalbank',
    'santander', 'schwab', 'scotiabank', 'sg', 'societegenerale', 'sparkasse', 'starlingbank', 'td', 'trade-republic',
    'traderepublic', 'ubs', 'unicredit', 'usbank', 'vanguard', 'wellsfargo', 'westpac']);
// Dating and intimate health: any part of the address equal to one of these names (tinder.fr, www.adopteunmec.com…).
const INTIMATE_LABELS = new Set(['ecoledirecte', 'index-education', 'pronote', 'skolengo', 'monlycee', 'nextcloud', 'owncloud', 'adopteunmec', 'badoo', 'bumble', 'doctolib', 'feeld', 'grindr', 'happn', 'hinge', 'meetic',
  'okcupid', 'onlyfans', 'tinder']);
// Regional banks named "ca-<region>.fr".
const BANK_HOST = /(^|\.)ca-[a-z-]+\.fr$|bank|banque|banca|creditagricole/;
const NOT_BANK_WORD = /(food|blood|data|world|seed|image|word|question|time|memory|gene|piggy|river|sand|cloud|test)bank/;
// Names that hide a private address (10.0.0.5.nip.io) or a home router.
const LOCAL_NAMES = /(^|\.)(nip\.io|sslip\.io|xip\.io|localtest\.me|lvh\.me|synology\.me|quickconnect\.to|duckdns\.org|ts\.net|ngrok\.io|ngrok\.app|ngrok-free\.app|ngrok\.dev|plex\.direct|myfritz\.net|ddns\.net|no-ip\.(com|org|biz)|dyndns\.org|trycloudflare\.com|loca\.lt|fritz\.box|speedport\.ip|freebox\.fr|livebox\.home|router\.asus\.com|routerlogin\.net|tplinkwifi\.net|192-168-[\d-]+\.[a-z.]+)$|(^|\.)(box|ip)$/;

// Host labels that mean "private space" when they start the address (login.example.com…).
const PRIVATE_HOST_PREFIX = /^(mail|webmail|email|messagerie|accounts?|compte|moncompte|login|logon|signin|auth|sso|secure|banking|ebanking|netbanking|console|dashboard|admin|portal|intranet|extranet|vpn|espace|espace-client|espaceclient|client|clients|customer|members?|pay|payment|checkout|billing|wallet|app|apps|manager|studio|jira|confluence|gitlab|grafana|kibana|vault|crm|erp|helpdesk)[0-9]*\./;
// Words that, anywhere in the host, mean money or health.
const PRIVATE_HOST_WORD = /(^|[.-])(e-?banking|banking|bank|banque|banca|bancaire|bourse|broker|wallet|mutuelle|patient|sante-?prive|clinic|clinique|hopital|hospital|pharmacie|pharmacy|insurance|assurance)(?=$|[.\d-])/;
// Local network names and test domains.
const LOCAL_SUFFIX = /(\.|^)(local|localhost|lan|home|internal|intranet|corp|private|test|invalid|example|arpa|onion)$/;

// Path words that mean: logged-in area, account, payment, messages.
// Only whole path segments count, and only words that mean "your own private space": documentation
// about authentication (/docs/auth/) or an article about passwords must stay recordable.
const PRIVATE_PATH_WORDS = new Set(['2fa', 'abmelden', 'accedi', 'account', 'accounts', 'anmelden', 'basket', 'billing',
  'cart', 'checkout', 'compte', 'connexion', 'dashboard', 'deconnexion', 'espace-client', 'espace-perso', 'espaceclient',
  'espaceperso', 'facturation', 'fiches-de-paie', 'identification', 'inbox', 'iniciar-sesion', 'inloggen', 'invoices',
  'login', 'logon', 'logout', 'logowanie', 'mes-commandes', 'messagerie', 'messages', 'messaging', 'mfa', 'mon-compte',
  'mon-espace', 'moncompte', 'monespace', 'my-account', 'myaccount', 'myreservations', 'oauth', 'oauth2', 'orders', 'otp',
  'paiement', 'panier', 'payment', 'payslips', 'register', 'reservation-details', 'reset', 'password-reset', 'reset-password', 'saml',
  'sign_in', 'sign_out', 'sign_up', 'signin', 'signout', 'signup', 'sso', 'wallet', 'wp-admin', 'wp-login.php']);
// Words glued to something else, in the whole segment (loginpage, signin1, account_settings…).
const PRIVATE_PATH_PREFIX = /^(login|logon|signin|signup|myaccount|moncompte|espaceclient|monespace|espaceadherent|orderhistory|yourorders|youraccount|mescommandes|myreservations|wplogin|checkout|paiement)/;
// Private documents: a payslip, a bank statement, an invoice saved as a file.
const PRIVATE_FILE = /((bulletin|paie|payslip|salaire|salary|releve|statement|facture|invoice|avis-d-imposition|impot|attestation|contrat|passport|passeport|ordonnance|prescription|mutuelle)[^/]*|(^|[/_-])(rib|iban|cv|resume|curriculum)([_. -][^/]*)?)\.(pdf|docx?|xlsx?|odt|png|jpe?g)$/;
// Query parameters whose name or value means login, payment, account or search.
const PRIVATE_QUERY = /^(action|page|view|mode|step|tab|route|redirect|next|returnurl|continue)$/i;
const SEARCH_PARAM = /^(q|query|k|keywords?|search|search_query|s|term|text|wd|kw|recherche)$/i;
const SECRET_PARAM = /^(password|passwd|pwd|pass|token|access_token|id_token|refresh_token|secret|client_secret|otp|session|sessionid|sid|auth|authorization|apikey|api_key|key)$/i;

// Pages with nothing to learn (home pages, feeds).
const NO_INTEREST = [
  /^https?:\/\/(www\.)?google\.[a-z.]+\/?(\?.*)?$/i,
  /^https?:\/\/(www\.)?google\.[a-z.]+\/(url|imgres|sorry)/i,
  /^https?:\/\/(www\.|m\.)?youtube\.com\/?(\?.*)?$/i,
  /^https?:\/\/(www\.)?youtube\.com\/(feed|shorts\/?$)/i,
  /^https?:\/\/(www\.)?(x|twitter)\.com\/(home|notifications|explore)?\/?$/i,
  /^https?:\/\/(www\.)?(facebook|instagram|linkedin|reddit|tiktok)\.com\/?(\?.*)?$/i,
  /^https?:\/\/(www\.)?linkedin\.com\/feed/i,
];

// Search engines: host test + name of the query parameter.
const SEARCH_ENGINES = [
  { host: /(^|\.)google\.[a-z.]+$/, path: /^\/search/, param: 'q' },
  { host: /(^|\.)bing\.com$/, path: /^\/search/, param: 'q' },
  { host: /(^|\.)duckduckgo\.com$/, path: /^\/?$/, param: 'q' },
  { host: /(^|\.)qwant\.com$/, path: /^\/?$/, param: 'q' },
  { host: /(^|\.)ecosia\.org$/, path: /^\/search/, param: 'q' },
  { host: /^search\.brave\.com$/, path: /^\/search/, param: 'q' },
  { host: /(^|\.)startpage\.com$/, path: /^\/(do\/)?search/, param: 'query' },
  { host: /^search\.yahoo\.com$/, path: /^\/search/, param: 'p' },
  { host: /(^|\.)youtube\.com$/, path: /^\/results/, param: 'search_query' },
  { host: /(^|\.)wikipedia\.org$/, path: /^\/w\/index\.php/, param: 'search' },
];
const TRANSLATORS = [/(^|\.)translate\.google\.[a-z.]+$/, /(^|\.)deepl\.com$/, /(^|\.)reverso\.net$/, /(^|\.)wordreference\.com$/];

const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

export function hostMatches(host, domain) {
  return host === domain || host.endsWith('.' + domain);
}

// Decodes %xx several times and lowercases, so that /%6Cogin and /LOGIN look like /login.
export function normalizePath(pathname) {
  let p = String(pathname || '');
  for (let i = 0; i < 3; i++) { try { const d = decodeURIComponent(p); if (d === p) break; p = d; } catch { break; } }
  return p.toLowerCase().replace(/[;~]/g, '/');
}

function pathIsPrivate(pathname) {
  const p = normalizePath(pathname);
  if (PRIVATE_FILE.test(p)) return true;
  for (const seg of p.split('/').filter(Boolean)) {
    const glued = seg.replace(/\.(html?|php|aspx?|jsp)$/, '');
    if (PRIVATE_PATH_WORDS.has(seg) || PRIVATE_PATH_WORDS.has(glued) || PRIVATE_PATH_PREFIX.test(glued.replace(/[^a-z0-9]/g, ''))) return true;
  }
  return false;
}

// Why a page may not be recorded, or '' if it may.
// userBlocked: hosts the user never wants recorded.
export function blockReason(url, userBlocked = []) {
  let x;
  try { x = new URL(url); } catch { return 'invalid'; }
  if (x.protocol !== 'https:' && x.protocol !== 'http:') return 'not-web';
  if (x.username || x.password) return 'credentials';
  if (x.port && !['80', '443'].includes(x.port)) return 'port';
  const host = x.hostname.toLowerCase().replace(/\.$/, '');
  if (!host.includes('.') || host.startsWith('[') || IPV4.test(host) || host.includes(':')) return 'local';
  if (LOCAL_SUFFIX.test(host) || LOCAL_NAMES.test(host)) return 'local';
  if (userBlocked.some(d => d && hostMatches(host, String(d).toLowerCase()))) return 'user';
  const hostPath = host + normalizePath(x.pathname);
  const wiki = /(^|\.)(wikipedia|wiktionary|wikimedia|wikibooks|wikiversity|wikivoyage|wikisource|wikidata)\.org$/.test(host);
  if (SENSITIVE_LIST.some(d => d.includes('/') ? hostPath.startsWith(d) || hostPath.startsWith('www.' + d) : hostMatches(host, d))) return 'sensitive';
  const notBank = NOT_A_BANK.some(d => hostMatches(host, d)) || NOT_BANK_WORD.test(host);
  if ((host.split('.').length >= 3 && PRIVATE_HOST_PREFIX.test(host)) || (!notBank && (PRIVATE_HOST_WORD.test(host) || BANK_HOST.test(host)))) return 'sensitive';
  const parts = host.split('.');
  const tld = parts[parts.length - 1];
  const labels = tld.length > 3 ? parts : parts.slice(0, -1);   // brand endings such as .bnpparibas count as a name
  if (!notBank && !wiki && labels.some(l => BANK_LABELS.has(l))) return 'sensitive';
  if (labels.some(l => INTIMATE_LABELS.has(l))) return 'sensitive';
  if (!wiki && pathIsPrivate(x.pathname)) return 'private-page';
  // Single-page apps put their real address after "#": #/account/settings.
  if (x.hash && pathIsPrivate(x.hash.slice(1).split('?')[0])) return 'private-page';
  for (const [k, v] of x.searchParams) {
    if (PRIVATE_QUERY.test(k) && pathIsPrivate('/' + v)) return 'private-page';
    if (SECRET_PARAM.test(k)) return 'private-page';
  }
  if (NO_INTEREST.some(r => r.test(url))) return 'no-interest';
  return '';
}

// Is this host in the list of allowed sites (mode "only the sites I choose")?
export function isAllowed(url, allowed = []) {
  try { const h = new URL(url).hostname.toLowerCase(); return allowed.some(d => d && hostMatches(h, String(d).toLowerCase())); } catch { return false; }
}

// A path segment that looks like a secret: long random string, JWT, UUID.
// Path parts after which a long random string is a private key to something (a share link, a reset link…).
const SECRET_CONTEXT = new Set(['s', 'share', 'shared', 'invite', 'invitation', 'i', 'join', 'reset', 'verify', 'confirm',
  'activate', 'token', 't', 'd', 'dl', 'download', 'downloads', 'f', 'file', 'files', 'magic', 'link', 'links', 'unsubscribe',
  'u', 'k', 'key', 'access', 'auth', 'secret', 'private', 'album', 'albums', 'drive', 'folder', 'doc', 'docs', 'p']);
export function isSecretSegment(seg, previous = '') {
  if (/^eyJ[A-Za-z0-9_-]{10,}/.test(seg)) return true;                                           // JWT
  if (/^[^@/]+@[^@/]+\.[a-z]{2,}$/i.test(seg) || /^\+\d[\d .-]{7,}$/.test(seg)) return true;      // e-mail, phone number
  return SECRET_CONTEXT.has(String(previous).toLowerCase()) && looksLikeToken(seg);
}

export function looksLikeToken(seg) {
  if (/^eyJ[A-Za-z0-9_-]{10,}/.test(seg)) return true;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(seg)) return true;
  if (/^UC[\w-]{22}$/.test(seg)) return false;                                     // YouTube channel id: public
  if (/^[A-Za-z0-9_-]{12,}$/.test(seg) && /\d/.test(seg) && /[A-Za-z]/.test(seg) && (seg.match(/-/g) || []).length < 2 && !/^[a-z]+-?\d{1,4}$/i.test(seg)) return true;
  if (/^[0-9a-f]{24,}$/i.test(seg)) return true;                                   // long hexadecimal id
  if (/^([a-z0-9]{3,6}-){3,}[a-z0-9]{3,6}$/i.test(seg) && /\d/.test(seg)) return true; // grouped code abc1-def2-…
  if (/^[^@/]+@[^@/]+\.[a-z]{2,}$/i.test(seg) || /^\+\d[\d .-]{7,}$/.test(seg)) return true; // e-mail, phone number
  return false;
}

// A results page on any site (?q=, ?k=, /search…): its title and text repeat what was typed.
export function looksLikeSearch(url) {
  let x; try { x = new URL(url); } catch { return false; }
  if ([...x.searchParams].some(([k, v]) => SEARCH_PARAM.test(k) && v && !/^\d+$/.test(v))) return true;
  return /(^|\/)(search|recherche|webhp)(\/|$)/i.test(normalizePath(x.pathname));
}

export function findSearch(url) {
  let x; try { x = new URL(url); } catch { return null; }
  const h = x.hostname.toLowerCase();
  if (TRANSLATORS.some(r => r.test(h))) return { kind: 'translation', engine: h.replace(/^www\./, ''), text: '' };
  for (const e of SEARCH_ENGINES) {
    if (e.host.test(h) && e.path.test(x.pathname)) {
      const q = x.searchParams.get(e.param);
      if (q) return { kind: 'search', engine: h.replace(/^www\./, ''), text: q.slice(0, 300), param: e.param };
    }
  }
  return null;
}

// Clean address: only parameters known to be harmless are kept; no fragment; secret-looking path parts removed.
export function cleanUrl(url, { keepSearchText = false } = {}) {
  let x; try { x = new URL(url); } catch { return ''; }
  const h = x.hostname.toLowerCase();
  if (/(^|\.)youtube\.com$/.test(h) && x.pathname === '/watch') {
    const v = x.searchParams.get('v');
    return v && /^[\w-]{6,20}$/.test(v) ? 'https://www.youtube.com/watch?v=' + v : 'https://www.youtube.com/';
  }
  if (h === 'youtu.be') {
    const v = x.pathname.slice(1);
    return /^[\w-]{6,20}$/.test(v) ? 'https://www.youtube.com/watch?v=' + v : 'https://www.youtube.com/';
  }
  const search = findSearch(url);
  const out = new URL(x.origin);
  const segs = x.pathname.split('/');
  out.pathname = segs.map((s, i) => { let d = s; try { d = decodeURIComponent(s); } catch { } return isSecretSegment(d, segs[i - 1]) ? '…' : s; }).join('/');
  if (search && search.kind === 'search' && keepSearchText) out.searchParams.set(search.param, search.text);
  for (const k of ['id', 'page', 'p', 'item', 'article', 'story', 'v', 'list']) {
    const val = x.searchParams.get(k);
    if (val && /^\d{1,12}$/.test(val) && !(search && k === search.param)) out.searchParams.set(k, val);
  }
  return out.toString();
}

export const site = url => { try { const x = new URL(url); return /^https?:$/.test(x.protocol) ? x.hostname.replace(/^www\./, '') : ''; } catch { return ''; } };

// Host to add to a list when the user says "this site": the address without "www.".
export const siteKey = site;
