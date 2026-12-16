<p align="center"><img src="icons/128.png" width="80" alt=""></p>

<h1 align="center">Page journal</h1>

<p align="center"><b>A private journal of what you read on the web. In the evening, an AI of your choice sums it up.</b><br>
Everything stays on your computer. No account, no server, no tracking.</p>

<p align="center"><a href="#français">Français</a> · <a href="#install">Install</a> · <a href="PRIVACY.md">Privacy</a></p>

<p align="center"><img src="docs/journal-en.png" width="760" alt="The journal page: a summary of the day written by the AI, then the list of pages read"></p>

## Why

You read an article, watch a video, look up a word… and two weeks later you can't find it again. Your browser history is a long list of addresses. Page journal keeps only the pages you actually stayed on, with their text and, for YouTube, the subtitles. Each evening, an AI can turn the day into a short note: what you watched, what it said, what to remember.

## What it does

- **Notes the pages you stay on** (6 seconds by default), with their title, text, and YouTube subtitles.
- **Never notes private things**: private windows, e-mail and messaging, banks, payments and insurance, logins, health and dating, your tax and benefits accounts, work tools, maps, AI chats, your own files, your local network, and any page showing a password or card field. On pages where you are logged in, only the title is kept. Addresses are cleaned of tracking and secret-looking parts.
- **Sorts your day with an AI**, three ways:
  - **Copy for my AI**: one click copies a ready-made request. Paste it in ChatGPT, Claude, Gemini, Le Chat… Free, no key.
  - **Sort with my AI**: with your own API key (Google Gemini has a free tier, Anthropic, OpenAI). You see the list of pages before anything is sent.
  - **Every evening, automatically**, if you turn it on.
- **Search** your journal, **download** each day as Markdown (works with Obsidian and any notes app), **delete** anything or everything.
- English and French.

## Install

> Not yet on the Chrome Web Store. Until then, it takes one minute:

1. On this page, click the green **Code** button, then **Download ZIP**, and unzip it. (Or take `page-journal-x.y.z.zip` from [Releases](../../releases) when there is one.)
2. Open `chrome://extensions` (Edge: `edge://extensions`, Brave: `brave://extensions`).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the unzipped folder (the one that contains `manifest.json`).
5. The welcome page opens: choose which sites to note. Done.

Chrome may show a notice about extensions in developer mode when it starts: it is normal for an extension installed this way. Click the cross to close it.

Works in Chrome, Edge, Brave, Opera, Vivaldi and other Chromium browsers (version 120 or later). Firefox is not supported yet.

## How to use it

- **The button** (pin it from the puzzle icon): shows how many pages were noted today, pauses the journal, and adds or removes the current site.
- **My journal**: every day, its pages, and the AI summary. Hover a page to leave it out of the sort or delete it.
- **Settings**: which sites, how long to keep data (30 days by default), which AI, the hour of the evening sort, and your own wishes for the AI ("I am learning Spanish: point out what helps").
- **Free key**: in Settings, choose Google Gemini, click "Get a key", copy it, paste it, then "Check the key".

<p align="center"><img src="docs/welcome-en.png" width="380" alt="Welcome screen"> <img src="docs/settings-en.png" width="380" alt="Settings"></p>

## Privacy

Short version: nothing leaves your computer unless you ask an AI to sort a day, and then only to the AI company you chose, with your key, after showing you the list. Details: [PRIVACY.md](PRIVACY.md).

Page text is treated as untrusted data when it goes to an AI: a page cannot give the AI orders, the AI's answer is checked, and the extension writes the note itself, keeping only the links it recorded.

## For developers

No build step, no dependency: plain JavaScript modules, Manifest V3.

```
src/filters.js    what may be noted, address cleaning (pure, tested)
src/background.js notices pages, records them, evening sort, cleanup
src/extract.js    reads a page (and YouTube details) when allowed
src/ai.js         request, providers, answer checking, Markdown note
src/db.js         local storage (IndexedDB)
pages/            popup, welcome, journal, settings
```

```
npm test          unit tests (Node 20+)
npm run e2e       full run in a real Chrome with fake sites and a fake AI
                  (first: npm i -D playwright && npx playwright install chromium)
npm run zip       builds dist/page-journal-<version>.zip
```

Contributions welcome, especially: more sensitive sites per country, Firefox support, other AI providers.

License: [MIT](LICENSE).

---

## Français

**Un journal privé de ce que vous lisez sur le web. Le soir, une IA de votre choix le résume.** Tout reste sur votre ordinateur. Pas de compte, pas de serveur, pas de pistage.

<p align="center"><img src="docs/journal-fr.png" width="760" alt="La page du journal : le résumé de la journée écrit par l'IA, puis la liste des pages lues"></p>

### Pourquoi

On lit un article, on regarde une vidéo, on cherche un mot… et deux semaines plus tard, impossible de remettre la main dessus. L'historique du navigateur n'est qu'une longue liste d'adresses. Le Journal des pages garde seulement les pages où vous êtes vraiment resté, avec leur texte et, pour YouTube, les sous-titres. Chaque soir, une IA peut en faire une courte note : ce que vous avez vu, ce que ça disait, ce qu'il faut retenir.

### Ce qu'il fait

- **Note les pages où vous restez** (6 secondes par défaut), avec titre, texte et sous-titres YouTube.
- **Ne note jamais ce qui est privé** : navigation privée, mails et messageries, banques, paiements et assurances, connexions, santé et rencontres, vos comptes impôts et allocations, outils de travail, cartes, discussions avec une IA, vos fichiers, votre réseau local, et toute page avec un champ mot de passe ou carte. Sur les pages où vous êtes connecté, seul le titre est gardé. Les adresses sont nettoyées du pistage et de tout ce qui ressemble à un secret.
- **Trie votre journée avec une IA**, de trois façons :
  - **Copier pour mon IA** : un clic copie une demande toute prête, à coller dans ChatGPT, Claude, Gemini, Le Chat… Gratuit, sans clé.
  - **Trier avec mon IA** : avec votre propre clé API (Google Gemini a une offre gratuite, Anthropic, OpenAI). Vous voyez la liste des pages avant tout envoi.
  - **Chaque soir, tout seul**, si vous l'activez.
- **Cherchez** dans le journal, **téléchargez** chaque journée en Markdown (marche avec Obsidian et toute appli de notes), **effacez** une page ou tout.
- En français et en anglais.

### Installer

> Pas encore sur le Chrome Web Store. En attendant, ça prend une minute :

1. Sur cette page, cliquez sur le bouton vert **Code**, puis **Download ZIP**, et décompressez-le. (Ou prenez `page-journal-x.y.z.zip` dans [Releases](../../releases) quand il y en a une.)
2. Ouvrez `chrome://extensions` (Edge : `edge://extensions`, Brave : `brave://extensions`).
3. Activez le **Mode développeur** (en haut à droite).
4. Cliquez sur **Charger l'extension non empaquetée** et choisissez le dossier décompressé (celui qui contient `manifest.json`).
5. La page d'accueil s'ouvre : choisissez les sites à noter. C'est prêt.

Au démarrage, Chrome peut afficher un avertissement sur les extensions en mode développeur : c'est normal pour une extension installée de cette façon. Fermez-le avec la croix.

Marche dans Chrome, Edge, Brave, Opera, Vivaldi et les autres navigateurs Chromium (version 120 ou plus). Pas encore Firefox.

### S'en servir

- **Le bouton** (épinglez-le depuis l'icône en forme de pièce de puzzle) : nombre de pages notées aujourd'hui, pause, et « Noter ce site » ou « Ne jamais noter ce site ».
- **Mon journal** : chaque journée, ses pages et le résumé de l'IA. Survolez une page pour la mettre de côté (⊘) ou la supprimer (✕).
- **Réglages** : quels sites, combien de temps garder (30 jours par défaut), quelle IA, l'heure du tri du soir, et vos souhaits pour l'IA (« j'apprends l'espagnol : signale ce qui m'aide »).
- **Obtenir une clé gratuite** : dans Réglages, choisissez Google Gemini, cliquez sur « Obtenir une clé », copiez-la, collez-la, puis « Vérifier la clé ».

<p align="center"><img src="docs/welcome-fr.png" width="380" alt="Écran d'accueil"> <img src="docs/settings-fr.png" width="380" alt="Réglages"></p>

### Pour les développeurs

Pas de compilation, aucune dépendance : modules JavaScript simples, Manifest V3. `npm test` lance les tests, `npm run e2e` fait un essai complet dans un vrai Chrome avec de faux sites et une fausse IA (installez d'abord Playwright : `npm i -D playwright && npx playwright install chromium`), `npm run zip` fabrique le fichier à télécharger. Les contributions sont bienvenues, surtout : sites sensibles par pays, Firefox, autres fournisseurs d'IA.

### Confidentialité

En bref : rien ne quitte votre ordinateur, sauf si vous demandez à une IA de trier une journée, et alors seulement vers l'entreprise d'IA choisie, avec votre clé, après vous avoir montré la liste. Détails : [PRIVACY.md](PRIVACY.md).

Licence : [MIT](LICENSE).
