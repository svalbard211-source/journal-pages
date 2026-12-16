# Page journal : guide complet

## Pourquoi

On lit un article, on regarde une vidéo, on cherche un mot… et deux semaines plus tard, impossible de remettre la main dessus. L'historique du navigateur n'est qu'une longue liste d'adresses. Le Journal des pages garde seulement les pages où vous êtes vraiment resté, avec leur texte et, pour YouTube, les sous-titres. Chaque soir, une IA peut en faire une courte note : ce que vous avez vu, ce que ça disait, ce qu'il faut retenir.

## Ce qu'il fait

- **Note les pages où vous restez** (6 secondes par défaut), avec titre, texte et sous-titres YouTube.
- **Ne note jamais ce qui est privé** : navigation privée, mails et messageries, banques, paiements et assurances, connexions, santé et rencontres, vos comptes impôts et allocations, outils de travail, cartes, discussions avec une IA, vos fichiers, votre réseau local, et toute page avec un champ mot de passe ou carte. Sur les pages où vous êtes connecté, seul le titre est gardé. Les adresses sont nettoyées du pistage et de tout ce qui ressemble à un secret.
- **Trie votre journée avec une IA**, de trois façons :
  - **Copier pour mon IA** : un clic copie une demande toute prête, à coller dans ChatGPT, Claude, Gemini, Le Chat… Gratuit, sans clé.
  - **Trier avec mon IA** : avec votre propre clé API (Google Gemini a une offre gratuite, Anthropic, OpenAI). Vous voyez la liste des pages avant tout envoi.
  - **Chaque soir, tout seul**, si vous l'activez.
- **Cherchez** dans le journal, **téléchargez** chaque journée en Markdown (marche avec Obsidian et toute appli de notes), **effacez** une page ou tout.
- En français et en anglais.

## Installer

Ça prend une minute :

1. Téléchargez `page-journal-x.y.z.zip` dans la [dernière version](https://github.com/svalbard211-source/journal-pages/releases/latest) et décompressez-le. (Ou cliquez sur le bouton vert **Code**, puis **Download ZIP**.)
2. Ouvrez `chrome://extensions` (Edge : `edge://extensions`, Brave : `brave://extensions`).
3. Activez le **Mode développeur** (en haut à droite).
4. Cliquez sur **Charger l'extension non empaquetée** et choisissez le dossier décompressé (celui qui contient `manifest.json`).
5. La page d'accueil s'ouvre : choisissez les sites à noter. C'est prêt.

Au démarrage, Chrome peut afficher un avertissement sur les extensions en mode développeur : c'est normal pour une extension installée de cette façon. Fermez-le avec la croix.

Marche dans Chrome, Edge, Brave, Opera, Vivaldi et les autres navigateurs Chromium (version 120 ou plus). Pas encore Firefox.

## S'en servir

- **Le bouton** (épinglez-le depuis l'icône en forme de pièce de puzzle) : nombre de pages notées aujourd'hui, pause, et « Noter ce site » ou « Ne jamais noter ce site ».
- **Mon journal** : chaque journée, ses pages et le résumé de l'IA. Survolez une page pour la mettre de côté (⊘) ou la supprimer (✕).
- **Réglages** : quels sites, combien de temps garder (30 jours par défaut), quelle IA, l'heure du tri du soir, et vos souhaits pour l'IA (« j'apprends l'espagnol : signale ce qui m'aide »).
- **Obtenir une clé gratuite** : dans Réglages, choisissez Google Gemini, cliquez sur « Obtenir une clé », copiez-la, collez-la, puis « Vérifier la clé ».

<p align="center"><img src="welcome-fr.png" width="380" alt="Écran d'accueil"> <img src="settings-fr.png" width="380" alt="Réglages"></p>

## Pour les développeurs

Pas de compilation, aucune dépendance : modules JavaScript simples, Manifest V3. `npm test` lance les tests, `npm run e2e` fait un essai complet dans un vrai Chrome avec de faux sites et une fausse IA (installez d'abord Playwright : `npm i -D playwright && npx playwright install chromium`), `npm run zip` fabrique le fichier à télécharger. Les contributions sont bienvenues, surtout : sites sensibles par pays, Firefox, autres fournisseurs d'IA.

## Confidentialité

En bref : rien ne quitte votre ordinateur, sauf si vous demandez à une IA de trier une journée, et alors seulement vers l'entreprise d'IA choisie, avec votre clé, après vous avoir montré la liste. Détails : [PRIVACY.md](../PRIVACY.md).

Licence : [MIT](../LICENSE).
