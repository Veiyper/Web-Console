# Vesper — console rétro

Vesper est une console rétro autonome qui simule un terminal et son système de fichiers. Elle fonctionne dans le navigateur, sans installation ni dépendance externe.

## Démarrer

Ouvrez `index.html` dans un navigateur moderne, puis cliquez sur le bouton d'alimentation. Une courte séquence BIOS s'affiche avant l'ouverture du terminal. Au démarrage, le terminal indique où trouver l'aide et les jeux.

Un bref son électronique et un souffle de ventilateur qui s'atténue accompagnent le démarrage. Le son commence après le clic d'alimentation, car les navigateurs demandent une interaction avant d'autoriser l'audio. Si nécessaire, vérifiez aussi le volume de l'onglet et de l'ordinateur.

Pour vérifier notamment le disque virtuel et la complétion des couleurs, ouvrez `tests/virtual-disk.html` dans le navigateur.

## Interface

| Élément | Fonction |
| --- | --- |
| `SON : ON/OFF` | Active ou coupe les clics de frappe et les sons des jeux. Le bourdonnement grave ne joue qu'en mode CRT. |
| `CRT : ON/OFF` | Déplace latéralement la vue classique hors champ, puis fait entrer le moniteur CRT dans le cadre. Le mode CRT ajoute le verre bombé, le phosphore vert, les reflets, le vignettage et le balayage. Lors de l'événement de débranchement, une faible lueur reste concentrée près de la fiche, sans halo sur la prise murale. À l'extinction, l'image se réduit en ligne lumineuse puis en point. |
| Événement CRT aléatoire | Une fois par session CRT, l'écran peut se débrancher après un délai aléatoire, hors des parties en cours. La fiche éclaire légèrement la prise murale quand elle s'en approche et reste accessible dans le cadre. Faites-la glisser vers la prise : elle reste visible brièvement une fois branchée, puis la session reprend. Au clavier, déplacez-la avec les flèches. |
| Boutons en bas du moniteur CRT | Le bouton gauche quitte la session et éteint la machine; celui de droite active ou coupe le son. |
| `EFFACER` | Efface le texte affiché, sans supprimer les fichiers virtuels ni l'historique. |
| Zone du terminal | Saisissez les commandes ici. Le défilement se fait dans le terminal, pas sur la page. |
| `exit` | Affiche l'extinction du tube, efface la session et éteint la machine. Le bouton d'alimentation réapparaît. |
| `reboot` | Efface la session et relance la séquence de démarrage. |

Le mode CRT conserve une taille de texte fixe. Les boutons `SON` et `CRT` sont réinitialisés lors d'un arrêt ou d'un redémarrage; le son se réactive ensuite au démarrage.

## Utiliser le terminal

Saisissez une commande puis appuyez sur Entrée. Les arguments contenant des espaces peuvent être entourés de guillemets, par exemple `echo "bonjour la machine"`.

Raccourcis clavier :

- Flèche haut / bas : parcourir l'historique des commandes.
- Tab : complète une commande, une option ou un chemin virtuel selon le contexte, avec un clic de touche si le son est activé. Cela fonctionne notamment avec `cd`, `pushd`, `ls`, `tree`, `cat`, `grep`, `rm` et les autres commandes de fichiers. Les noms de programmes `.run` du dossier courant peuvent aussi être complétés.
- Maj + Tab : accéder au lien précédent dans le terminal, lorsqu'il y en a un.
- Si plusieurs choix correspondent, Tab affiche la liste dans le terminal; si possible, la partie commune est complétée. Une complétion unique ajoute `/` après un dossier et une espace après un fichier ou une commande.
- `?` : raccourci de `help`.
- `cls` : raccourci de `clear`.
- `ll` : raccourci de `ls -la`.
- `..` : raccourci de `cd ..`.

Exemples de complétion :

```text
hel<Tab>                   -> help (avec une espace finale)
color<Tab>                 -> affiche les couleurs disponibles et reset
color ver<Tab>             -> color vert (avec une espace finale)
cd ~/games/ar<Tab>         -> cd ~/games/arcade/
cd ~/games/a<Tab>          -> propose arcade/ et audio/
ls ~/games/ar<Tab>         -> complète le chemin vers arcade/
cat ~/games/re<Tab>        -> complète vers readme.txt
cd ~/games/arcade
sn<Tab>                    -> snake.run (avec une espace finale)
```

### Aide

| Commande | Fonction et exemple |
| --- | --- |
| `help` | Affiche la liste des commandes. `help cd` affiche l'aide de `cd`. |
| `man COMMANDE` | Affiche la syntaxe et la description d'une commande, par exemple `man grep`. |

### Navigation et recherche

| Commande | Fonction et exemple |
| --- | --- |
| `ls [-la] [CHEMIN]` | Liste un dossier. `-a` affiche aussi les éléments cachés et `-l` ajoute les détails. Exemple : `ls -la ~/games`. |
| `cd [CHEMIN]` | Change de dossier. Sans argument, revient à `~`; `cd -` retourne au dossier précédent. Exemple : `cd ~/games/arcade`. |
| `pwd [-P]` | Affiche le dossier courant. `-P` affiche le chemin virtuel complet. |
| `tree [-a] [CHEMIN]` | Dessine l'arborescence. `-a` inclut les éléments cachés. |
| `find [CHEMIN] -name MOTIF` | Recherche des noms, avec `*` comme joker. Exemple : `find ~/games -name "*.run"`. |
| `pushd DOSSIER` | Mémorise le dossier actuel puis entre dans le dossier indiqué. |
| `popd` | Revient au dernier dossier mémorisé par `pushd`. |

Les chemins commencent à `~` (le dossier personnel). `.` désigne le dossier courant et `..` son parent.

### Lire et rechercher dans les fichiers

| Commande | Fonction et exemple |
| --- | --- |
| `cat FICHIER...` | Affiche un ou plusieurs fichiers. Exemple : `cat ~/games/readme.txt`. |
| `less FICHIER` | Affiche le contenu et un marqueur de fin. Dans cette simulation, le texte est affiché d'un coup, sans mode de défilement interactif. |
| `head [-n N] FICHIER` | Affiche les premières lignes; dix par défaut. Exemple : `head -n 3 docs/logbook.txt`. |
| `tail [-n N] FICHIER` | Affiche les dernières lignes; dix par défaut. |
| `grep [-in] TEXTE FICHIER` | Affiche les lignes contenant le texte. `-i` ignore la casse et `-n` numérote les lignes. Exemple : `grep -in "café" docs/logbook.txt`. |
| `wc FICHIER...` | Compte les lignes, les mots et les caractères de chaque fichier indiqué. |
| `stat CHEMIN` | Affiche le type, le chemin, la taille (pour un fichier) et la date de modification. |

### Créer et supprimer des éléments virtuels

| Commande | Fonction et exemple |
| --- | --- |
| `touch FICHIER` | Crée un fichier vide ou actualise la date de modification d'un fichier existant. Exemple : `touch notes.txt`. |
| `mkdir [-p] DOSSIER` | Crée un dossier. `-p` crée également les dossiers parents manquants. Exemple : `mkdir -p projets/demo`. |
| `rm [-r] CHEMIN` | Supprime un fichier. Pour supprimer un dossier et son contenu, utilisez `rm -r DOSSIER`. |
| `rmdir DOSSIER` | Supprime un dossier uniquement s'il est vide. |

Le terminal ne fournit pas d'éditeur de texte ni de redirection vers un fichier : `echo` et `printf` affichent du texte dans le terminal, ils ne modifient pas les fichiers.

### Texte, historique et session

| Commande | Fonction et exemple |
| --- | --- |
| `echo [-n] TEXTE` | Affiche le texte. `-n` est accepté, mais la sortie reste présentée sur sa propre ligne dans cette console. |
| `printf TEXTE` | Affiche le texte; les séquences `\n` et `\t` deviennent des retours à la ligne et des tabulations. |
| `history` | Affiche les commandes saisies depuis le dernier démarrage. |
| `history -c` | Efface l'historique sans supprimer les fichiers. |
| `clear` | Efface la sortie visible du terminal, comme le bouton `EFFACER`. |

### Informations système simulées

| Commande | Fonction et exemple |
| --- | --- |
| `whoami` | Affiche l'utilisateur courant (`guest`). |
| `id` | Affiche l'identifiant et les groupes simulés de l'utilisateur. |
| `hostname` | Affiche le nom de la machine. |
| `uname [-a]` | Affiche le nom du système; `-a` ajoute les détails simulés. |
| `date [--iso]` | Affiche la date locale; `--iso` utilise le format ISO. |
| `cal [MOIS] [ANNÉE]` | Affiche le calendrier du mois courant ou du mois et de l'année indiqués. Exemple : `cal 12 2026`. |
| `uptime` | Affiche la durée depuis le démarrage de la session. |
| `env` | Affiche les variables d'environnement fictives. |
| `alias` | Affiche les raccourcis disponibles. |
| `which COMMANDE` | Indique le chemin virtuel d'une commande intégrée. |
| `ping HÔTE` | Affiche un test de connexion simulé. Aucune requête réseau n'est envoyée. |

### Commandes de service et commandes amusantes

| Commande | Fonction et exemple |
| --- | --- |
| `about` | Présente brièvement Vesper et affiche un lien vers son dépôt GitHub. |
| `weather` | Donne une météo imaginaire du sous-sol. |
| `diagnostics` | Lance un autotest humoristique de la mémoire, du phosphore, du ventilateur, du réseau et du café. |
| `color` | Affiche la couleur actuelle et les choix disponibles. `color bleu` ou `color #80b9ed` colore le texte et, en mode classique, le cadre, les bandes et la barre de défilement. `color reset` restaure le style initial. Les noms vert, ambre, orange, bleu, cyan, violet, rouge, rose et blanc sont proposés; leurs alias anglais et les codes `#RGB` et `#RRGGBB` restent acceptés. La couleur est réinitialisée à l'extinction ou au redémarrage. |
| `sound` | Affiche l'état du son. `sound true` active les effets audio; `sound false` les coupe. |
| `crt` | Affiche l'état du mode CRT et du son. `crt true` active le mode CRT; `crt false` revient à l'affichage classique. |
| `whitenoise` | En mode CRT avec le son activé, affiche des grains noirs et blancs régénérés aléatoirement sur l'écran et joue du bruit blanc jusqu'à la prochaine touche. |
| `fortune` | Tire une maxime aléatoire de la machine. |
| `coffee` | Affiche un café ASCII et pose une tasse décorative à gauche de l'écran; elle reste derrière le moniteur ou l'écran en mode CRT, sans passer devant le terminal. |
| `drink` | Boit le café et retire la tasse du décor. |
| `cowsay TEXTE` | Fait afficher un message par une vache ASCII. Exemple : `cowsay "bonjour Vesper"`. |
| `matrix` | Affiche un court flux de caractères mystérieux. |
| `sudo COMMANDE` | Simule une demande de privilèges; l'accès normal est refusé. |
| `true` | Renvoie un succès silencieux. |
| `false` | Affiche un code de sortie simulé égal à 1. |

Les réponses de `matrix`, `weather`, `diagnostics`, `coffee`, `ping`, `knock` et des mini-jeux changent aléatoirement. Les changements de couleur, de son et de mode CRT peuvent aussi susciter un commentaire. `matrix` affiche un flux de caractères suivi d'une réplique aléatoire; les autres commandes ont aussi des commentaires contextuels. Quelques secrets ne sont pas listés par `help` : essayez `knock` et `sudo make me a sandwich`. `fortune` a plusieurs maximes en réserve.

## Dossiers virtuels et jeux

L'arborescence est simulée et commence dans le dossier personnel :

```text
~/
|-- readme.txt
|-- .signal
|-- docs/
|   |-- manual.txt
|   |-- commands.txt
|   `-- logbook.txt
|-- games/
|   |-- readme.txt
|   |-- arcade/
|   |   |-- snake.run
|   |   |-- tetris.run
|   |   |-- hotcold.run
|   |   |-- cipher.run
|   |   |-- hangman.run
|   |   |-- minesweeper.run
|   |   |-- pong.run
|   |   `-- gta6.run
|   |-- audio/
|   |   `-- echoes.run
|   `-- simulations/
|       |-- maze.run
|       `-- orbit.run
`-- system/
    |-- about.txt
    |-- config.ini
    `-- motd.txt
```

Pour découvrir les jeux, essayez `cd ~/games`, puis `ls` ou `cat readme.txt`. Un fichier de jeu ne se lance que depuis son dossier (ou avec son chemin complet). Il suffit ensuite de saisir son nom, sans commande `run`.

`gta6.run` est un faux lancement humoristique aux messages aléatoires, pas le jeu réel ; il propose ensuite un lien vers la boutique officielle.

### Jeux jouables

#### Fréquence cachée

```text
cd ~/games/arcade
hotcold.run
guess 25
```

Le jeu choisit un entier entre 1 et 50. `guess NOMBRE` indique si la proposition est trop haute ou trop basse, avec un indice de température. Vous avez huit essais.

#### Déchiffrement

```text
cd ~/games/arcade
cipher.run
answer MOT
```

Le terminal affiche un mot inversé et un indice. Remettez les lettres dans le bon ordre et proposez le résultat avec `answer MOT`. Vous avez cinq essais.

#### Pendu

```text
cd ~/games/arcade
hangman.run
guess A
```

Le jeu choisit au hasard parmi 30 mots français; proposez une lettre à la fois avec `guess LETTRE`. Les lettres déjà proposées ne coûtent pas d'essai. Le dessin progresse après chaque erreur; six erreurs font perdre la partie, et trouver toutes les lettres fait gagner. Pendant la partie, seules `guess LETTRE` et `man COMMANDE` sont acceptées. `Échap` quitte.

#### Mémoire sonore

```text
cd ~/games/audio
echoes.run
tones
tones 3
repeat
repeat 1 4 2 3
```

Pendant une partie `echoes.run`, `tones` joue les numéros `1`, `2`, `3` et `4` dans l'ordre; `tones 1` à `tones 4` joue uniquement le ton demandé. Un seul numéro de `1` à `4` est accepté. Les tons sont classés du plus grave au plus aigu : `1` = 330 Hz, `2` = 392 Hz, `3` = 440 Hz et `4` = 523 Hz. Écoutez ensuite la séquence du jeu, puis répétez ses numéros avec `repeat`. `repeat` sans argument rejoue la séquence. Vous avez trois essais. Si le son est coupé, la séquence s'affiche pour permettre de jouer en mode silencieux.

#### Snake

```text
cd ~/games/arcade
snake.run
```

Déplacez le serpent avec les flèches ou `W`, `A`, `S`, `D`, mangez les `*` et évitez les murs ainsi que votre propre queue. Chaque cible augmente le score. `P` met le jeu en pause et `Échap` quitte.

#### Tetris

```text
cd ~/games/arcade
tetris.run
```

Les pièces tombent automatiquement. Utilisez les flèches gauche/droite pour les déplacer, bas pour accélérer leur descente, haut pour les tourner et Espace pour les lâcher. Le fantôme `..` montre la position où la pièce se poserait si elle tombait immédiatement; les blocs actifs et posés restent affichés en `[]`. `P` met en pause et `Échap` quitte. Les lignes complètes rapportent des points.

#### Démineur

```text
cd ~/games/arcade
minesweeper.run
reveal B3
flag D5
```

La grille fait 8 × 8 et contient dix mines. Commencez par `reveal CASE` : la première case ouverte est toujours sûre. Les chiffres indiquent le nombre de mines dans les cases voisines. `#` représente une case cachée, `F` un drapeau et `.` une case vide. Après cette première ouverture, utilisez `flag CASE` pour poser ou retirer un drapeau. Les coordonnées vont de `A1` à `H8`. Ouvrez toutes les cases sûres pour gagner.

Pendant la partie, seules `reveal CASE`, `flag CASE` et `man COMMANDE` sont acceptées; `Échap` quitte la partie. La grille est conservée au bas de la sortie et les messages de la commande précédente sont remplacés à chaque action, pour qu'elle reste visible.

#### Pong

```text
cd ~/games/arcade
pong.run
```

Au lancement, choisissez un niveau de difficulté de 1 à 5 pour le bot (1 débutant, 5 expert); le premier à cinq points gagne. Chaque service part en diagonale. La balle démarre lentement puis accélère par paliers, affichés `VIT 1/3` à `VIT 3/3`; chaque point remet sa vitesse à `VIT 1/3`. Déplacez votre palette avec les flèches haut/bas ou `W`/`S`. `P` ou Espace met en pause et `Échap` quitte.

`maze.run` et `orbit.run`, dans `~/games/simulations`, restent des mini-simulations textuelles.

## Données et limites

Toutes les commandes, les fichiers et les jeux sont simulés dans la page. Ils ne lancent aucun programme de l'ordinateur, n'accèdent pas à son système de fichiers et n'envoient pas de requêtes réseau. Les changements effectués avec `mkdir`, `touch` ou `rm`, l'historique et l'état d'un jeu restent en mémoire uniquement.

`reboot` efface les changements virtuels, l'historique et la partie en cours avant de relancer le démarrage. `exit` fait la même remise à zéro puis éteint la machine. Actualiser ou fermer la page perd également les changements de la session.

## Fichiers du projet

- `index.html` : point d'entrée de la page, du bouton d'alimentation et du terminal.
- `assets/favicon.svg` : icône vectorielle affichée par le navigateur.
- `css/styles.css` : styles de la console, du boîtier CRT et des mises en page adaptatives.
- `js/app.js` : logique du terminal, commandes, autocomplétion, jeux et cycle d'alimentation.
- `js/data.js` : catalogue des commandes et création du disque virtuel.
- `js/audio-engine.js` : moteur audio pour le fond sonore, les frappes et le jeu de mémoire sonore.
- `README.md` : ce guide.

Arborescence :

```text
Web-Console/
|-- index.html
|-- README.md
|-- assets/
|   `-- favicon.svg
|-- css/
|   `-- styles.css
`-- js/
    |-- app.js
    |-- audio-engine.js
    `-- data.js
```
