(function () {
  "use strict";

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
      "readme.txt": file("VESPER\nA machine for quiet nights.\nTapez « help » pour explorer le système."),
      ".signal": file("... --- ...\nUn signal faible vient de quelque part sous le plancher."),
      docs: directory({
        "manual.txt": file("MANUEL DU TERMINAL\n\nLe système accepte des commandes locales simulées.\nUtilisez help pour la liste complète.\nUtilisez man NOM pour consulter une commande."),
        "commands.txt": file("Navigation : ls, cd, pwd, tree, find\nLecture : cat, less, head, tail, grep, wc, stat\nFichiers virtuels : touch, mkdir, rm, rmdir\nJeux : hotcold.run puis guess NOMBRE; cipher.run puis answer MOT; echoes.run puis repeat"),
        "logbook.txt": file("03:14 — Le ventilateur ralentit.\n03:15 — Aucun signal détecté.\n03:16 — Quelqu'un a laissé du café près du clavier.")
      }),
      games: directory({
        "readme.txt": file("Les jeux sont des programmes virtuels.\nEntrez dans un dossier avec cd, puis lancez le fichier par son nom.\n\nArcade : snake.run, tetris.run, hotcold.run, cipher.run\nJeu de fréquence : guess NOMBRE\nDéchiffrement : answer MOT\nMémoire sonore : cd ~/games/audio puis echoes.run; répétez avec repeat."),
        arcade: directory({
          "snake.run": program("snake", "Un serpent, quelques pixels et une mauvaise idée."),
          "tetris.run": program("tetris", "Des blocs tombent depuis un ciel très carré."),
          "hotcold.run": program("hotcold", "Retrouvez la fréquence cachée entre 1 et 50."),
          "cipher.run": program("cipher", "Déchiffrez un mot avant que la mémoire ne s'efface.")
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
    ["guess", "propose un nombre au jeu fréquence", "guess NOMBRE"],
    ["answer", "propose un mot au jeu de chiffrement", "answer MOT"],
    ["repeat", "réécoute ou répète la séquence sonore", "repeat [1 2 3 4]"],
    ["diagnostics", "lance l'autotest de la machine", "diagnostics"],
    ["crt", "affiche l'état visuel et sonore", "crt"],
    ["whitenoise", "affiche la neige télévisuelle en mode CRT", "whitenoise"],
    ["fortune", "tire une maxime de la machine", "fortune"],
    ["coffee", "prépare un café ASCII", "coffee"],
    ["cowsay", "fait parler une vache de pixels", "cowsay TEXTE"],
    ["matrix", "déclenche une pluie de caractères", "matrix"],
    ["sudo", "demande des privilèges administrateur", "sudo COMMANDE"],
    ["true", "renvoie un succès silencieux (5 fois de suite : mire TV)", "true"],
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
    pathCompletionCommands: ["cd", "pushd", "ls", "tree", "find", "cat", "less", "head", "tail", "grep", "wc", "stat", "touch", "mkdir", "rm", "rmdir"]
  };
}());
