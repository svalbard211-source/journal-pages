# Privacy / Confidentialité

*Français plus bas.*

## In short

Page journal has no server. Its authors receive nothing: no statistics, no tracking, no account.

## What is recorded

Only after you finish the setup, and only on the sites you allowed (all sites, or the ones you chose):

- the address of the page, cleaned: tracking parameters, codes and anything that looks like a secret are removed;
- the title, the description and the main text of the page (up to 20,000 characters). On a page where you are logged in (a "log out" link is visible), only the title and description are kept, unless you added that site by hand;
- for YouTube videos: title, channel, length, description and subtitles;
- the time, and how long the page stayed open;
- the words typed in a search engine, **only if you ticked that option**.

## What is never recorded

- Anything in private browsing windows (the extension is not allowed there).
- E-mail, messaging, video calls, banks, payments, credit and insurance, accounts and logins, health and dating, your tax, benefits and pension accounts, work tools (CRM, HR, support, project tools), maps and directions, AI chats, your own online files, your local network and home router, pages on unusual ports.
- Results pages (searches on shops, maps, any site), unless you chose to keep the words typed in search engines, and then only on known search engines.
- Any page that shows a password, card, IBAN or one-time-code field, or a payment frame.
- The text typed in translators.
- Your cookies, your browser history, what you type in forms.

You can add any site to "Sites never recorded" in the settings.

## Where it is kept

In your browser profile, on your computer (IndexedDB and `chrome.storage.local`). It is deleted after 30 days by default (you choose the delay). Deleting a page also removes it from the day's summary. "Delete everything" in the journal deletes all pages and summaries; "Reset my settings" in the settings removes your site lists and API key. Files you downloaded stay where you saved them. Removing the extension deletes everything it kept in the browser.

## When something leaves your computer

Only when **you** use the AI sort:

- "Copy for my AI" puts the text in your clipboard. You decide where to paste it.
- "Sort with my AI" first shows the list of pages that will be sent. You can untick any of them. They are then sent directly to the AI company you chose (Google, Anthropic or OpenAI), with your own key. That company's privacy policy applies.
- "Sort automatically every evening" is off by default. If you turn it on, the pages of the day are sent each evening without asking again (and yesterday's, if the computer was off at that hour; never older days).
- Before sending, the extension removes line breaks from page text and marks it as data; the AI answer is checked, and e-mail addresses, phone numbers, IBANs and keys are masked by the code.

Your API key stays in `chrome.storage.local` (never synced to a cloud account) and is only sent to the company it belongs to.

## Permissions

| Permission | Why |
| --- | --- |
| `storage` | keep the journal and the settings on your computer |
| `alarms` | evening sort and automatic deletion of old pages |
| `scripting` + access to sites | read the title and text of a page you allowed |
| `activeTab` | show, in the extension button, whether the current site is recorded |
| `downloads` (optional) | save each summary as a file, only if you ask for it |

Access to sites is asked for by the browser itself: either for all sites, or site by site.

---

## En bref

Le Journal des pages n'a pas de serveur. Ses auteurs ne reçoivent rien : pas de statistiques, pas de pistage, pas de compte.

## Ce qui est noté

Seulement après le réglage de départ, et seulement sur les sites autorisés (tous, ou ceux que vous avez choisis) :

- l'adresse de la page, nettoyée : paramètres de pistage, codes et tout ce qui ressemble à un secret sont retirés ;
- le titre, la description et le texte principal (jusqu'à 20 000 caractères). Sur une page où vous êtes connecté (un lien « déconnexion » est visible), seuls le titre et la description sont gardés, sauf sur les sites ajoutés à la main ;
- pour les vidéos YouTube : titre, chaîne, durée, description et sous-titres ;
- l'heure, et le temps passé sur la page ;
- les mots tapés dans un moteur de recherche, **seulement si vous avez coché cette option**.

## Ce qui n'est jamais noté

- La navigation privée (l'extension n'y a pas accès).
- Mails, messageries, visioconférences, banques, paiements, crédit et assurances, comptes et connexions, santé et rencontres, vos comptes impôts, allocations et retraite, outils de travail (CRM, RH, support, gestion de projet), cartes et trajets, discussions avec une IA, vos fichiers en ligne, votre réseau local et votre box, les pages sur des ports inhabituels.
- Les pages de résultats (recherches sur un site marchand, une carte, n'importe quel site), sauf si vous gardez les mots tapés, et alors seulement sur les moteurs de recherche connus.
- Toute page qui affiche un champ mot de passe, carte, IBAN ou code à usage unique, ou un cadre de paiement.
- Le texte tapé dans un traducteur.
- Vos cookies, votre historique, ce que vous tapez dans les formulaires.

Vous pouvez ajouter n'importe quel site dans « Sites jamais notés ».

## Où c'est gardé

Dans votre profil de navigateur, sur votre ordinateur. Effacé au bout de 30 jours par défaut (réglable). Supprimer une page la retire aussi du résumé du jour. « Tout effacer » efface toutes les pages et tous les résumés ; « Remettre les réglages à zéro » retire vos listes de sites et votre clé API. Les fichiers téléchargés restent là où vous les avez mis. Désinstaller l'extension efface tout ce qu'elle gardait dans le navigateur.

## Quand quelque chose quitte votre ordinateur

Seulement quand **vous** utilisez le tri par IA :

- « Copier pour mon IA » met le texte dans le presse-papiers. Vous choisissez où le coller.
- « Trier avec mon IA » montre d'abord la liste des pages qui partiront. Vous pouvez en décocher. Elles partent ensuite directement chez l'entreprise d'IA choisie (Google, Anthropic ou OpenAI), avec votre propre clé. Sa politique de confidentialité s'applique.
- « Trier automatiquement chaque soir » est désactivé au départ. Si vous l'activez, les pages du jour partent chaque soir sans redemander (et celles de la veille si l'ordinateur était éteint à l'heure prévue ; jamais les jours plus anciens).
- Avant l'envoi, le texte des pages est mis à plat et marqué comme donnée ; la réponse de l'IA est vérifiée, et les adresses e-mail, numéros de téléphone, IBAN et clés sont masqués par le code.

Votre clé API reste dans `chrome.storage.local` (jamais synchronisée dans un compte en ligne) et n'est envoyée qu'à l'entreprise à qui elle appartient.
