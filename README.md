# Vesper — console rétro

Vesper simule un terminal rétro, ses fichiers et ses jeux dans le navigateur, sans installation.

## Démarrer

Ouvrez `index.html` dans un navigateur moderne, puis cliquez sur le bouton d'alimentation de l'ordinateur. La vue se rapproche de l'écran et le son démarre après ce clic.

Rarement, une erreur mémoire peut interrompre le démarrage ou un redémarrage. Approchez de la trappe, dévissez les deux vis, ouvrez-la et replacez la barrette, puis refermez-la, revissez les deux vis et rallumez l'ordinateur. L'interaction fonctionne aussi au clavier et respecte le réglage sonore.

- `SON` : active ou coupe les effets sonores.
- `CRT` : active ou quitte la vue cathodique.
- `EFFACER` : efface l'affichage, sans toucher aux fichiers ni à l'historique.
- `exit` : éteint la machine, sans effacer la sauvegarde.
- `reboot` : redémarre la session, sans effacer la sauvegarde.

En mode CRT, l'écran peut se débrancher une fois par session, hors des parties. Faites glisser la fiche vers la prise ou utilisez les flèches pour la déplacer : la session reprend après le branchement. Si le son est activé, des bruits accompagnent le débranchement et le rebranchement ; selon vos découvertes, un autre son peut remplacer le premier jusqu'à deux fois par sauvegarde. Les boutons du moniteur permettent aussi d'éteindre la machine ou de régler le son.

Des parasites peuvent aussi perturber la réception en mode CRT. Approchez du module éclairé et tournez la molette, à la souris ou avec les flèches, jusqu'à faire correspondre les deux signaux. Si le son est activé, les parasites s'atténuent à mesure que le réglage s'améliore. En mode CRT, les interruptions automatiques sont espacées d'au moins deux minutes.

## Utiliser le terminal

Saisissez une commande et appuyez sur Entrée. Utilisez des guillemets pour les arguments contenant des espaces : `echo "bonjour la machine"`.

- **Flèches haut/bas** : parcourir l'historique.
- **Tab** : compléter une commande, une option, une couleur ou un chemin ; les choix multiples s'affichent.
- **Maj + Tab** : revenir au lien précédent.
- `?`, `cls`, `ll` et `..` : raccourcis de `help`, `clear`, `ls -la` et `cd ..`.

Exemples : `hel<Tab>` complète `help`, `color<Tab>` affiche les couleurs et `cd ~/games/ar<Tab>` complète le chemin vers l'arcade.

`help` liste les commandes ; `man COMMANDE` ou `help COMMANDE` explique leur usage.
Pour lire ce guide dans le terminal, saisissez `cat ~/readme.txt`.

Vesper garde aussi quelques archives à découvrir. Certaines ne figurent pas dans les listes, même avec `-a`, tant qu'elles n'ont pas été découvertes ; certaines ne sont accessibles qu'après une découverte précédente. Les indices et les transcriptions restent accessibles sans le son.

Après avoir découvert les archives `.sillage`, `.relais` et `.veille`, lisez `~/.veille/presence.txt`. La réaction de Vesper débloque la commande `explore` : entrez dans le couloir, puis rejoignez la salle des instruments pour consulter la cassette du dictaphone au repère 23:48. L'exploration repart de la salle du terminal ; les événements du dictaphone restent sauvegardés. Une ambiance et des bruits de portes accompagnent l'exploration si le son est activé. Les événements automatiques du terminal sont suspendus hors du terminal. Échap y revient directement ; cliquer sur le moniteur ramène à l'ordinateur, où son bouton reprend la session.

## Commandes

### Navigation

| Commande | Fonction |
| --- | --- |
| `ls [-la] [CHEMIN]` | Liste les éléments ; `-a` inclut les fichiers cachés et `-l` affiche les détails. |
| `cd [CHEMIN]` | Change de dossier ; sans argument, revient à `~`. `cd -` revient au dossier précédent. |
| `pwd [-P]` | Affiche le dossier courant ; `-P` affiche son chemin complet. |
| `tree [-a] [CHEMIN]` | Affiche l'arborescence ; `-a` inclut les éléments cachés. |
| `find [CHEMIN] -name MOTIF` | Recherche des noms ; `*` est accepté comme joker. |
| `pushd DOSSIER` / `popd` | Mémorise le dossier actuel puis y revient. |
| `explore` | Ouvre l'exploration de la station après la lecture du rapport de surveillance. |

Les chemins commencent à `~` ; `.` désigne le dossier courant et `..` son parent.

### Fichiers et texte

| Commande | Fonction |
| --- | --- |
| `cat FICHIER...` / `less FICHIER` | Affiche le contenu ; `less` n'est pas interactif. |
| `head [-n N] FICHIER` / `tail [-n N] FICHIER` | Affiche le début ou la fin, dix lignes par défaut. |
| `grep [-in] TEXTE FICHIER` | Recherche du texte ; `-i` ignore la casse, `-n` numérote les lignes. |
| `wc FICHIER...` / `stat CHEMIN` | Affiche les statistiques ou les détails d'un fichier. |
| `touch FICHIER` | Crée un fichier vide ou actualise sa date. |
| `mkdir [-p] DOSSIER` | Crée un dossier ; `-p` crée aussi les parents manquants. |
| `rm [-r] CHEMIN` / `rmdir DOSSIER` | Supprime un élément ; `rm -r` supprime un dossier et son contenu, `rmdir` exige un dossier vide. |
| `echo [-n] TEXTE` / `printf TEXTE` | Affiche du texte ; `printf` accepte `\n` et `\t`. |
| `history [-c]` | Affiche ou efface l'historique. |
| `save [status\|now\|delete confirm\|delete game confirm\|delete all confirm]` | Gère la sauvegarde et la suppression explicite des données. |
| `scores` | Affiche les records de Snake, Tetris et Pong. |
| `clear` | Efface l'affichage. |

Les fichiers sont virtuels. Le terminal ne possède ni éditeur ni redirection vers un fichier.

### Informations et commandes diverses

| Commande | Fonction |
| --- | --- |
| `about` | Présente le projet et son dépôt GitHub. |
| `whoami`, `id`, `hostname`, `uname [-a]` | Affichent les informations système simulées. |
| `date [--iso]`, `cal [MOIS] [ANNÉE]`, `uptime` | Affichent la date, le calendrier ou la durée de session. |
| `env`, `alias`, `which COMMANDE` | Affichent l'environnement, les raccourcis ou le chemin d'une commande. |
| `ping HÔTE` | Simule un test réseau sans envoyer de requête. |
| `color [COULEUR\|#RRGGBB\|reset]` | Change la couleur ou restaure le style initial. Les noms français, leurs alias anglais et les codes `#RGB` sont aussi acceptés. |
| `sound [true\|false]` / `crt [true\|false]` | Affiche ou change l'état du son ou du mode CRT. |
| `whitenoise` | Affiche de la neige et joue du bruit blanc en mode CRT avec le son activé ; une touche l'arrête. |
| `weather`, `diagnostics`, `fortune` | Affichent une météo fictive, un diagnostic ou une maxime. |
| `coffee` / `drink` | Sert ou retire un café virtuel. |
| `cowsay TEXTE`, `matrix`, `sudo COMMANDE` | Affichent une vache ASCII, un flux de caractères ou une demande de privilèges simulée. |
| `true` / `false` | Renvoie un succès silencieux ou affiche un échec simulé. |

`color` sans argument affiche les couleurs disponibles. En mode classique, la couleur s'applique aussi au cadre, aux bandes et à la barre de défilement.

## Jeux

Lancez un fichier `.run` depuis son dossier ou avec son chemin complet :

```text
cd ~/games/arcade
snake.run
```

### Arcade — `~/games/arcade`

| Jeu | Commandes et règles |
| --- | --- |
| `snake.run` | Flèches ou `WASD` pour se déplacer, `P` pour mettre en pause, Échap pour quitter. Mangez les `*` et évitez les murs et la queue. |
| `tetris.run` | Flèches pour déplacer ou tourner, Espace pour lâcher, `P` pour mettre en pause, Échap pour quitter. `..` indique la position d'atterrissage. |
| `pong.run` | Choisissez un niveau de 1 à 5 avec `guess NOMBRE`. Flèches haut/bas ou `W`/`S` pour jouer, `P` ou Espace pour mettre en pause, Échap pour quitter. Premier à cinq points. |
| `hangman.run` | `guess LETTRE` propose une lettre. Six erreurs font perdre ; seules `guess` et `man` sont disponibles pendant la partie. Échap quitte. |
| `minesweeper.run [1\|2\|3]` | Niveau 1 par défaut : 8 × 8, 10 mines ; niveau 2 : 12 × 12, 25 mines ; niveau 3 : 16 × 16, 50 mines. `guess CASE` ouvre une case, `flag CASE` pose ou retire un drapeau ; la première ouverture est sûre. `reveal` reste accepté. Échap quitte. |
| `hotcold.run` | Trouvez une fréquence de 1 à 50 avec `guess NOMBRE` en huit essais. |
| `cipher.run [1\|2\|3\|4\|5]` | Déchiffrez avec `guess MOT` : niveaux 1 et 2 (défaut), mot inversé avec indice, sept ou cinq essais ; niveau 3, lettres décalées, trois essais ; niveau 4, lettres mélangées avec indice, cinq essais ; niveau 5, lettres mélangées et décalées, trois essais. Les niveaux 3 et 5 sont sans indice. `answer MOT` reste accepté. |
| `gta6.run` | Faux lancement humoristique ; un lien mène à la boutique officielle. |

### Autres jeux

- `~/games/audio/echoes.run` : mémorisez quatre tons et répondez avec `guess N N N N`. `repeat` rejoue la séquence ; `repeat N N N N` reste accepté. `tones` ou `tones 1` à `tones 4` joue les références. Trois essais ; la séquence s'affiche si le son est coupé.
- `~/games/simulations/maze.run` et `orbit.run` : simulations textuelles.

## Données

Les commandes et fichiers sont simulés : ils n'accèdent pas aux fichiers de l'ordinateur. Les liens externes s'ouvrent uniquement lorsque vous les activez.

Les fichiers virtuels, l'historique des commandes, les réglages, les découvertes de l'histoire et les records de Snake, Tetris et Pong sont sauvegardés automatiquement dans le stockage local du navigateur. Les parties en cours ne sont pas reprises. La sauvegarde reste propre au navigateur et à l'origine de la page ; elle peut disparaître si les données du navigateur sont effacées et n'est pas synchronisée entre appareils. Utilisez un seul onglet Vesper à la fois : plusieurs onglets peuvent écraser leurs sauvegardes respectives, y compris les records. Évitez de saisir des informations sensibles dans les commandes : leur historique est conservé.

Les anciennes sauvegardes reçoivent les nouvelles archives sans écraser les fichiers existants ; les éventuels conflits sont signalés au démarrage.

`save status` affiche l'état et `save now` force l'enregistrement. La touche Tab propose les sous-commandes et leurs options. `save delete confirm` réinitialise la progression et les réglages sans effacer les records ; `save delete game confirm` efface uniquement les records ; `save delete all confirm` efface explicitement l'ensemble. La réinitialisation de la progression rend à nouveau disponibles les événements limités de l'histoire. Si la sauvegarde est invalide ou inaccessible, le terminal signale l'erreur et ne la remplace pas automatiquement ; seule la suppression complète peut effacer une sauvegarde invalide.

## Fichiers du projet

- `index.html` : structure de la page.
- `css/styles.css` : styles de la console et du CRT.
- `css/station.css` : décor plein écran, signalétique et interface du dictaphone.
- `js/app.js` : commandes, interactions et jeux.
- `js/data.js` : catalogue et disque virtuel.
- `js/readme.js` : copie du guide pour le disque virtuel.
- `js/audio-engine.js` : effets sonores.
- `assets/favicon.svg` : icône du site.
- `assets/station-grain.svg` : texture discrète des surfaces de la station.
- `assets/station-ivy.svg` : lierre utilisé dans les salles de la station.
- `assets/audio/` : enregistrements sonores.

Après modification de ce guide, synchronisez sa copie avec `python scripts\sync_readme.py`. Ajoutez `--check` pour vérifier la synchronisation.
