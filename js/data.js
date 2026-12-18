(function () {
  "use strict";

  if (typeof window.VesperReadme !== "string") {
    throw new Error("Le guide virtuel est absent. Vérifiez le chargement de js/readme.js.");
  }

  function file(content) {
    return { type: "file", content: content, modified: new Date() };
  }

  function directory(children, concealed) {
    return { type: "directory", children: children, concealed: Boolean(concealed) };
  }

  function program(command) {
    return { type: "program", command: command };
  }

  const archiveRecording = [
    "MOROZ : Si c'est encore ma voix, arrêtez l'enregistrement.",
    "VALE  : Impossible. La bande tournait avant votre arrivée.",
    "MOROZ : Le signal vient de l'extérieur ?",
    "VALE  : Le récepteur est débranché depuis ce matin.",
    "MOROZ : Alors pourquoi est-ce que je vous entends respirer ?",
    "VALE  : Gardez votre calme. Je suis dans l'autre pièce.",
    "MOROZ : Elle aussi."
  ];

  function createVirtualDisk() {
    return directory({
      "readme.txt": file(window.VesperReadme),
      ".sillage": directory({
        "01_protocole.txt": file([
          "STATION D'ÉCOUTE BORÉALE — SECTEUR 4",
          "Protocole d'observation n° 12",
          "Dernière révision : 17 novembre 1987",
          "",
          "Objet :",
          "Enregistrement des perturbations radio atmosphériques",
          "et comparaison avec les relevés des stations voisines.",
          "",
          "Emplacement :",
          "Plateau de Karsk, secteur nord.",
          "Station habitée la plus proche : 214 km.",
          "",
          "Équipe de permanence :",
          "Dr Elena Moroz — analyse des signaux",
          "Dr Anton Vale — instrumentation et archivage",
          "",
          "Statut du site — note d'archivage du 12 janvier 1988 :",
          "Station évacuée. Portes scellées de l'extérieur.",
          "Aucune relève prévue.",
          "",
          "Procédure de nuit :",
          "1. Vérifier la déconnexion du récepteur principal.",
          "2. Lancer l'enregistrement de la bande témoin à 03:00.",
          "3. Noter toute voix audible, même en l'absence de signal.",
          "4. Si une voix prononce votre nom, ne pas répondre.",
          "",
          "La consigne 4 remplace toutes les versions précédentes."
        ].join("\n")),
        "02_rapport.txt": file([
          "STATION D'ÉCOUTE BORÉALE — RAPPORT DE PERMANENCE",
          "",
          "03:14 — Récepteur principal mis hors tension.",
          "03:15 — Signal vocal détecté sur la bande témoin.",
          "03:16 — Présence de deux personnes confirmée dans la station.",
          "03:19 — Contrôle des accès : aucune ouverture enregistrée.",
          "",
          "Observation :",
          "Trois voix sont audibles sur l'enregistrement.",
          "",
          "La troisième voix ne figure pas dans les archives du personnel.",
          "Elle connaît pourtant le prénom du Dr Moroz."
        ].join("\n")),
        "03_note_vale.txt": file([
          "Elena,",
          "",
          "J'ai vérifié les câbles. Le récepteur était bien débranché.",
          "",
          "La première fois, la voix répétait ce que nous disions.",
          "La deuxième fois, elle a terminé ma phrase avant moi.",
          "",
          "J'ai déplacé les mesures dans le dossier du relais.",
          "Je ne les ai pas laissées ici : Vesper classe les fichiers",
          "avant même que je lui donne leur nom.",
          "",
          "Cette nuit, je vais rester dans la salle des instruments.",
          "Si vous entendez ma voix depuis le couloir, ne m'ouvrez pas.",
          "",
          "— Anton"
        ].join("\n")),
        "04_bande.txt": file(["BANDE TÉMOIN — TRANSCRIPTION", ""].concat(archiveRecording).join("\n"))
      }, true),
      docs: directory({
        "manual.txt": file("MANUEL DU TERMINAL\n\nLe système accepte des commandes locales simulées.\nUtilisez help pour la liste complète.\nUtilisez man NOM pour consulter une commande."),
        "commands.txt": file("Navigation : ls, cd, pwd, tree, find\nLecture : cat, less, head, tail, grep, wc, stat\nFichiers virtuels : touch, mkdir, rm, rmdir\nJeux : guess pour répondre : NOMBRE pour hotcold, LETTRE pour le pendu, MOT pour cipher, CASE pour le démineur, quatre numéros pour echoes. cipher.run accepte un niveau de 1 à 5; minesweeper.run, de 1 à 3. flag marque une case; tones joue les références; repeat rejoue la séquence; pong.run demande un niveau de 1 à 5.\nCafé : coffee sert une tasse sur le bureau; drink la retire."),
        "logbook.txt": file("03:14 — Le ventilateur ralentit.\n03:15 — Aucun signal détecté.\n03:16 — Quelqu'un a laissé du café près du clavier.\n\nNote retrouvée : pour retrouver l'archive, prenez la première lettre de chaque réplique de la bande. Ajoutez un point au début : le dossier se trouve à la racine.")
      }),
      games: directory({
        "readme.txt": file("Les jeux sont des programmes virtuels.\nEntrez dans un dossier avec cd, puis lancez le fichier par son nom.\n\nArcade : snake.run, tetris.run, hotcold.run, cipher.run, hangman.run, minesweeper.run, pong.run, gta6.run\nPendu : guess LETTRE; six erreurs mettent fin à la partie. Seules guess et man sont acceptées; Échap quitte.\nDémineur : minesweeper.run [1|2|3] : 8x8 et 10 mines, 12x12 et 25 mines, ou 16x16 et 50 mines. Niveau 1 par défaut. guess CASE ouvre une case, flag CASE pose un drapeau; reveal reste accepté. man affiche l'aide, Échap quitte.\nPong : choisissez le niveau de 1 à 5 avec guess NOMBRE; flèches haut/bas ou W/S, P ou Espace pour pause, Échap pour quitter.\nJeu de fréquence : guess NOMBRE.\nDéchiffrement : cipher.run [1|2|3|4|5], puis guess MOT; niveau 2 par défaut. Niveau 4 : lettres mélangées; niveau 5 : lettres mélangées et décalées.\nMémoire sonore : guess N N N N pour répondre; tones joue les références et repeat rejoue la séquence."),
        arcade: directory({
          "snake.run": program("snake"),
          "tetris.run": program("tetris"),
          "hotcold.run": program("hotcold"),
          "cipher.run": program("cipher"),
          "hangman.run": program("hangman"),
          "minesweeper.run": program("minesweeper"),
          "pong.run": program("pong"),
          "gta6.run": program("gta6")
        }),
        audio: directory({
          "echoes.run": program("echoes")
        }),
        simulations: directory({
          "maze.run": program("maze"),
          "orbit.run": program("orbit")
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
    ["save", "gère la sauvegarde locale", "save [status|now|delete confirm|delete game confirm|delete all confirm]"],
    ["scores", "affiche les records des jeux", "scores"],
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
    archiveRecording: archiveRecording,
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
