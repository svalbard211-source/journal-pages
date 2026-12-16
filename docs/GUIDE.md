# Page journal: full guide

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

It takes one minute:

1. Download `page-journal-x.y.z.zip` from the [latest release](https://github.com/svalbard211-source/journal-pages/releases/latest) and unzip it. (Or click the green **Code** button, then **Download ZIP**.)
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

<p align="center"><img src="welcome-en.png" width="380" alt="Welcome screen"> <img src="settings-en.png" width="380" alt="Settings"></p>

## Privacy

Short version: nothing leaves your computer unless you ask an AI to sort a day, and then only to the AI company you chose, with your key, after showing you the list. Details: [PRIVACY.md](../PRIVACY.md).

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

License: [MIT](../LICENSE).
