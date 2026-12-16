(function () {
  "use strict";

  if (typeof window.VesperReadme !== "string") {
    throw new Error("Le guide virtuel est absent. Vérifiez le chargement de js/readme.js.");
  }

  function file(content) {
    return { type: "file", content: content, modified: new Date() };
  }

  function directory(children) {
    return { type: "directory", children: children };
  }

  function program(command, description) {
    return { type: "program", command: command, description: description };
  }

  function createVirtualDisk() {
    return directory({
      "readme.txt": file(window.VesperReadme),
      ".signal": file("... --- ...\nUn signal faible vient de quelque part sous le plancher."),
      docs: directory({
        "manual.txt": file("MANUEL DU TERMINAL\n\nLe système accepte des commandes locales simulées.\nUtilisez help pour la liste complète.\nUtilisez man NOM pour consulter une commande."),
        "commands.txt": file("Navigation : ls, cd, pwd, tree, find\nLecture : cat, less, head, tail, grep, wc, stat\nFichiers virtuels : touch, mkdir, rm, rmdir\nJeux : guess pour répondre : NOMBRE pour hotcold, LETTRE pour le pendu, MOT pour cipher, CASE pour le démineur, quatre numéros pour echoes. cipher.run accepte un niveau de 1 à 5; minesweeper.run, de 1 à 3. flag marque une case; tones joue les références; repeat rejoue la séquence; pong.run demande un niveau de 1 à 5.\nCafé : coffee sert une tasse sur le bureau; drink la retire."),
        "logbook.txt": file("03:14 — Le ventilateur ralentit.\n03:15 — Aucun signal détecté.\n03:16 — Quelqu'un a laissé du café près du clavier.")
      }),
      games: directory({
        "readme.txt": file("Les jeux sont des programmes virtuels.\nEntrez dans un dossier avec cd, puis lancez le fichier par son nom.\n\nArcade : snake.run, tetris.run, hotcold.run, cipher.run, hangman.run, minesweeper.run, pong.run, gta6.run\nPendu : guess LETTRE; six erreurs mettent fin à la partie. Seules guess et man sont acceptées; Échap quitte.\nDémineur : minesweeper.run [1|2|3] : 8x8 et 10 mines, 12x12 et 25 mines, ou 16x16 et 50 mines. Niveau 1 par défaut. guess CASE ouvre une case, flag CASE pose un drapeau; reveal reste accepté. man affiche l'aide, Échap quitte.\nPong : choisissez le niveau de 1 à 5 avec guess NOMBRE; flèches haut/bas ou W/S, P ou Espace pour pause, Échap pour quitter.\nJeu de fréquence : guess NOMBRE.\nDéchiffrement : cipher.run [1|2|3|4|5], puis guess MOT; niveau 2 par défaut. Niveau 4 : lettres mélangées; niveau 5 : lettres mélangées et décalées.\nMémoire sonore : guess N N N N pour répondre; tones joue les références et repeat rejoue la séquence."),
        arcade: directory({
          "snake.run": program("snake", "Un serpent, quelques pixels et une mauvaise idée."),
          "tetris.run": program("tetris", "Des blocs tombent depuis un ciel très carré."),
          "hotcold.run": program("hotcold", "Retrouvez la fréquence cachée entre 1 et 50."),
          "cipher.run": program("cipher", "Déchiffrez un mot avant que la mémoire ne s'efface."),
          "hangman.run": program("hangman", "Retrouvez le mot avant que le signal ne s'éteigne."),
          "minesweeper.run": program("minesweeper", "Démineur à trois niveaux : mines et cases à repérer."),
          "pong.run": program("pong", "Affrontez le processeur au tennis de table."),
          "gta6.run": program("gta6", "Un lancement particulièrement ambitieux.")
        }),
        audio: directory({
          "echoes.run": program("echoes", "Un jeu de mémoire sonore avec mode silencieux.")
        }),
        simulations: directory({
          "maze.run": program("maze", "Un labyrinthe qui change quand vous ne le regardez pas."),
          "orbit.run": program("orbit", "Une minuscule simulation orbitale.")
        })
      }),
      system: directory({
        "about.txt": file("VESPER / TTY-01\nTerminal personnel, génération inconnue.\nAucun réseau requis. Aucun réseau disponible."),
        "config.ini": file("display=phosphor-green\nscanlines=true\nsound=on-after-power\nmood=late-night"),
        "motd.txt": file("La machine tourne. C'est déjà quelque chose.")
      })
    });
  }

  const commandCatalog = [
    ["help", "affiche les commandes disponibles", "help [commande]"],
    ["man", "ouvre le manuel d'une commande", "man COMMANDE"],
    ["about", "présente le projet et son dépôt GitHub", "about"],
    ["ls", "liste les fichiers et dossiers", "ls [-la] [CHEMIN]"],
    ["cd", "change de dossier", "cd [CHEMIN]"],
    ["pwd", "affiche le chemin courant", "pwd [-P]"],
    ["tree", "dessine l'arborescence", "tree [-a] [CHEMIN]"],
    ["find", "recherche un nom dans l'arborescence", "find [CHEMIN] -name MOTIF"],
    ["cat", "affiche un ou plusieurs fichiers", "cat FICHIER..."],
    ["less", "consulte un fichier dans le terminal", "less FICHIER"],
    ["head", "affiche le début d'un fichier", "head [-n N] FICHIER"],
    ["tail", "affiche la fin d'un fichier", "tail [-n N] FICHIER"],
    ["grep", "recherche un texte dans un fichier", "grep [-in] TEXTE FICHIER"],
    ["wc", "compte lignes, mots et caractères", "wc FICHIER..."],
    ["stat", "affiche les détails d'un fichier", "stat CHEMIN"],
    ["touch", "crée un fichier virtuel vide", "touch FICHIER"],
    ["mkdir", "crée un dossier virtuel", "mkdir [-p] DOSSIER"],
    ["rm", "supprime un élément virtuel", "rm [-r] CHEMIN"],
    ["rmdir", "supprime un dossier vide", "rmdir DOSSIER"],
    ["echo", "affiche un texte", "echo [-n] TEXTE"],
    ["printf", "affiche un texte formaté simplement", "printf TEXTE"],
    ["history", "affiche ou efface l'historique", "history [-c]"],
    ["clear", "efface la sortie du terminal", "clear"],
    ["whoami", "affiche l'utilisateur courant", "whoami"],
    ["id", "affiche l'identité de session", "id"],
    ["hostname", "affiche le nom de la machine", "hostname"],
    ["uname", "affiche les informations système", "uname [-a]"],
    ["date", "affiche la date locale", "date [--iso]"],
    ["cal", "affiche le calendrier du mois", "cal [MOIS] [ANNÉE]"],
    ["uptime", "affiche la durée de la session", "uptime"],
    ["env", "affiche l'environnement virtuel", "env"],
    ["alias", "affiche les raccourcis", "alias"],
    ["pushd", "mémorise le dossier et se déplace", "pushd DOSSIER"],
    ["popd", "revient au dossier mémorisé", "popd"],
    ["which", "localise une commande intégrée", "which COMMANDE"],
    ["ping", "simule un test de boucle locale", "ping HÔTE"],
    ["weather", "interroge la météo imaginaire du sous-sol", "weather"],
    ["guess", "propose une réponse au jeu en cours", "guess RÉPONSE"],
    ["answer", "ancien raccourci de réponse pour cipher", "answer MOT"],
    ["reveal", "ancien raccourci pour ouvrir une case du démineur", "reveal CASE"],
    ["flag", "pose ou retire un drapeau au démineur", "flag CASE"],
    ["tones", "écoute les sons de référence du jeu audio", "tones [1-4]"],
    ["repeat", "réécoute ou répète la séquence sonore", "repeat [1 2 3 4]"],
    ["diagnostics", "lance l'autotest de la machine", "diagnostics"],
    ["color", "affiche ou modifie la couleur du terminal", "color [COULEUR|#RRGGBB|reset]"],
    ["sound", "affiche ou modifie l'état du son", "sound [true|false]"],
    ["crt", "affiche ou modifie le mode d'affichage", "crt [true|false]"],
    ["whitenoise", "affiche la neige télévisuelle en mode CRT", "whitenoise"],
    ["fortune", "tire une maxime de la machine", "fortune"],
    ["coffee", "prépare un café ASCII et pose une tasse à gauche de l'écran", "coffee"],
    ["drink", "boit le café et retire la tasse du bureau", "drink"],
    ["cowsay", "fait parler une vache de pixels", "cowsay TEXTE"],
    ["matrix", "déclenche une pluie de caractères", "matrix"],
    ["sudo", "demande des privilèges administrateur", "sudo COMMANDE"],
    ["true", "renvoie un succès silencieux", "true"],
    ["false", "renvoie un échec simulé", "false"],
    ["reboot", "redémarre la session virtuelle", "reboot"],
    ["exit", "termine la démo de session", "exit"]
  ];

  window.VesperData = {
    aliases: { "?": "help", cls: "clear", ll: "ls -la", "..": "cd .." },
    bootMessages: [
      "VESPER BIOS 4.27 .............. OK",
      "Mémoire virtuelle ............. 32K",
      "Initialisation du phosphore ... OK",
      "Montage des volumes ........... OK",
      "Terminal prêt. Bienvenue, guest."
    ],
    commandCatalog: commandCatalog,
    commandNames: commandCatalog.map(function (entry) { return entry[0]; }),
    createVirtualDisk: createVirtualDisk,
    directory: directory,
    file: file,
    pathCompletionCommands: ["cd", "pushd", "ls", "tree", "find", "cat", "less", "head", "tail", "grep", "wc", "stat", "touch", "mkdir", "rm", "rmdir"]
  };
}());
