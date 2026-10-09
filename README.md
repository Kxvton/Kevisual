# Kevisual, portfolio de Kevin Niflore

Interface en noir et blanc pur, typo large et grasse, et ton travail en couleur.
Transitions : titres qui montent, images qui s’ouvrent en rideau, sections noires qui
s’ouvrent jusqu’aux bords, lecteur vidéo qui s’agrandit depuis la vignette cliquée.

## Ouvrir le projet dans VS Code
1. Dans VS Code : Fichier > Ouvrir le dossier > Documents > `kevisual`.
2. Installe l’extension **Live Server** : icône Extensions dans la barre de gauche (les 4 carrés),
   cherche « Live Server » (de Ritwick Dey), puis « Install ».
3. Clic droit sur `index.html` > « Open with Live Server ». Le site s’ouvre dans ton
   navigateur et se recharge tout seul à chaque modification.
   (Les extraits YouTube au survol ont besoin de Live Server ou du site en ligne :
   en double-cliquant sur index.html, YouTube refuse de les lire.)

## Ce que tu modifies, et où
| Tu veux changer…                                  | Fichier       |
|---------------------------------------------------|---------------|
| Projets, vidéos, réseaux, avis clients, SIRET     | `data.js`     |
| Textes de l’accueil, services, méthode, FAQ       | `index.html`  |
| Couleurs, tailles, espacements                    | `styles.css`  |
| Animations et comportement                        | `script.js`   |

### Ajouter une vidéo
Dans `data.js`, partie `VIDEOS`, copie une ligne et colle l’identifiant de la vidéo
(dans `youtu.be/AbC123xYz`, c’est `AbC123xYz`). Le titre est récupéré tout seul sur YouTube.
Ajoute ensuite l’identifiant dans la liste `videos` du projet.

### Compléter Rico et Salman
Les deux projets sont remplis à partir de tes fichiers (légendes Instagram, récap du montage
Rico x Ludo). Il manque la période (`period`) de chacun : blocs `id: "rico"` et `id: "salman"`
dans `data.js`. Vérifie aussi les chiffres repris de tes fichiers (72 éléments animés, 14 conseils…).

### Ajouter un format court (reel vertical)
Dans `data.js`, partie `SHORTS`, copie une ligne :
- `src` : la vidéo, dans `assets/videos/courts/` (720 × 1280, H.264, quelques Mo maximum) ;
- `poster` : l’image affichée avant la lecture, dans `assets/images/courts/` (540 × 960) ;
- `project` : facultatif, l’identifiant d’un projet (ex. `"rico"`), le reel apparaît alors aussi dans son étude de cas ;
- `sound: true` si la vidéo a du son.
Les reels se lancent en muet quand ils sont à l’écran ; un clic les ouvre en grand avec les commandes.
Le reel F (avant/après sur les drops) n’y est pas : tu l’as mis de côté.

### Extrait long d’un projet (`clip`)
Pour un projet sans vidéo YouTube (comme Salman), `clip` affiche un extrait avec ses commandes
dans l’étude de cas, et le bouton « Regarder l’extrait » l’ouvre en grand.

### Ajouter un avis client
Dans `data.js`, remplis `TESTIMONIALS` (un exemple est en commentaire). La section apparaît toute seule.

### Ajouter un réseau ou un lien Calendly
Dans `CONTACT` (`data.js`), colle le lien. Laissé vide, il n’apparaît pas.

### Nouveautés à remplir dans `data.js`
- `CONTACT.whatsapp` : ton numéro au format international sans + ni espace (ex. `33612345678`).
  Le bouton « Écrire sur WhatsApp » apparaît tout seul dans la section Contact.
- `views` dans une vidéo de `VIDEOS` (ex. `views: 48000`) : affiche « 48 k vues » sous la vidéo.
- `SHOWREEL` : chemin de ton mini showreel (ex. `"assets/videos/showreel.mp4"`). La section apparaît sous le bandeau.
- `preview` dans un projet (ex. `"assets/videos/brutus.mp4"`) : extrait muet de 5 à 8 s,
  joué au survol sur ordinateur et au centre de l’écran sur téléphone. Rico en a déjà un.
- `BEFORE_AFTER` : les paires d’images du curseur avant/après (rush brut, puis image finale, même cadrage).

## Formulaire de contact : à faire une seule fois
Les demandes arrivent directement dans ta boîte via FormSubmit (gratuit, sans compte).
1. Une fois le site en ligne, envoie-toi une demande de test.
2. FormSubmit t’envoie un email : clique sur « Activate Form ». C’est réglé.

## Mettre en ligne
Le site est fait pour GitHub Pages, dans ton dépôt `Kevisual1` : il s’affiche à l’adresse
`https://kxvton.github.io/Kevisual1/` (celle de ta bio Instagram).

Sans outil particulier, depuis le site GitHub :
1. Va sur `github.com/Kxvton/Kevisual1` > « Add file » > « Upload files ».
2. Glisse depuis le Finder : `index.html`, `styles.css`, `script.js`, `data.js`, `README.md`,
   `sitemap.xml`, `robots.txt` et le dossier `assets` (pas `CLAUDE.md`, `_a_supprimer` ni `.vscode`).
3. « Commit changes ». Le site se met à jour en une minute environ.
Après une modification, refais la même chose avec les seuls fichiers changés.

## Référencement Google (à faire une fois en ligne)
Le site contient déjà ce qu’il faut pour Google : titre et description, données structurées
(Kevisual, Kevin Niflore, Paris, services), image de partage, plan du site (`sitemap.xml`).
Pour apparaître plus vite et plus haut :
1. **Google Search Console** (search.google.com/search-console) : ajoute la propriété
   « Préfixe de l’URL » `https://kxvton.github.io/Kevisual1/`. Pour la validation, choisis
   « Balise HTML » et colle la balise fournie dans `index.html`, juste sous `<meta name="author">`.
   Puis menu « Sitemaps » : envoie `sitemap.xml`.
2. **Fiche Google Business Profile** (business.google.com) : « vidéaste », zone desservie Paris et
   Île-de-France, lien vers le site, quelques photos. C’est ce qui fait sortir sur « vidéaste Paris ».
   Demande à Brutus, Jessy et Rico de laisser leur avis dessus.
3. **Liens vers ton site** : mets-le dans ta bio Instagram (déjà fait), et demande à tes clients
   de te créditer avec le lien dans la description de leurs vidéos YouTube.
4. Quand `kevisual.studio` est branché : remplace l’adresse dans le haut d’`index.html`
   (canonical, og:, données structurées) et dans `sitemap.xml` et `robots.txt`.

### Brancher ton domaine kevisual.studio (quand tu veux)
1. Chez ton registrar (là où tu as acheté le domaine), ajoute 4 enregistrements A vers
   185.199.108.153, 185.199.109.153, 185.199.110.153 et 185.199.111.153,
   et un enregistrement CNAME `www` vers `kxvton.github.io`.
2. Sur GitHub : dépôt `Kevisual1` > Settings > Pages > Custom domain : `kevisual.studio`,
   puis coche « Enforce HTTPS » quand c’est proposé.
3. Dans `index.html`, remplace `https://kxvton.github.io/Kevisual1/` par `https://kevisual.studio/`
   partout dans le haut du fichier (canonical, og:, données structurées), et dans `sitemap.xml` et `robots.txt`.
Ne fais l’étape 2 qu’après l’étape 1, sinon l’ancienne adresse redirige vers un domaine pas encore prêt.

## Médias
- `assets/images/kevin-terrain-720.jpg` et `-1200.jpg` (+ versions `.webp`, deux fois plus légères) : ta photo d’ouverture (le navigateur choisit la bonne taille).
- `assets/apple-touch-icon.png` et `favicon-48.png` : icônes pour l’écran d’accueil iPhone et les résultats Google.
- `assets/images/kevin-tournage.jpg` : photo de la section À propos.
- `assets/images/alice-transhumance.jpg` : couverture du projet Alice.
- `assets/images/partage.jpg` : image affichée quand on partage le lien du site.
- `assets/videos/` : tes extraits .mp4 pour le survol (`rico.mp4`, `salman.mp4`) et l’extrait
  `salman-episode-3.mp4` (voir LISEZ-MOI.txt).
- `assets/images/salman-couverture.jpg` et `salman-episode-3.jpg` : couverture du projet Salman et image de son extrait.
- `assets/videos/courts/` et `assets/images/courts/` : les 8 formats courts et leurs images.
- `assets/logo-kevisual.svg` et `assets/favicon.svg` : ton logotype et l’icône d’onglet.
