(function () {
      "use strict";

      const { aliases, archiveRecording, bootMessages, commandCatalog, commandNames, createVirtualDisk, directory, file, pathCompletionCommands } = window.VesperData;
      const terminal = document.getElementById("terminal");
      const output = document.getElementById("output");
      const form = document.getElementById("command-form");
      const input = document.getElementById("command-input");
      const commandMirror = document.getElementById("command-mirror");
      const promptLabel = document.getElementById("prompt-label");
      const cwdStatus = document.getElementById("cwd-status");
      const soundToggle = document.getElementById("sound-toggle");
      const crtToggle = document.getElementById("crt-toggle");
      const crtExitButton = document.getElementById("crt-exit-button");
      const crtSoundButton = document.getElementById("crt-sound-button");
      const crtTestPattern = document.getElementById("crt-test-pattern");
      const crtStaticCanvas = document.getElementById("crt-static-canvas");
      const crtStaticContext = crtStaticCanvas.getContext("2d");
      const opaqueBlackPixel = new Uint32Array(new Uint8Array([0, 0, 0, 255]).buffer)[0];
      const crtShutdownEffect = document.getElementById("crt-shutdown-effect");
      const crtTestTitle = document.getElementById("crt-test-title");
      const crtTestHint = document.getElementById("crt-test-hint");
      const consoleFrame = document.getElementById("console-frame");
      const workstation = document.getElementById("workstation");
      const crtPowerEvent = document.getElementById("crt-power-event");
      const crtPowerControls = document.getElementById("crt-power-controls");
      const crtPowerCable = document.getElementById("crt-power-cable");
      const crtPowerCableGlow = document.getElementById("crt-power-cable-glow-path");
      const crtPowerCableShadow = document.getElementById("crt-power-cable-shadow");
      const crtPowerCableCore = document.getElementById("crt-power-cable-core");
      const crtPowerCableHighlight = document.getElementById("crt-power-cable-highlight");
      const crtPowerCableLightGradient = document.getElementById("crt-power-cable-light");
      const crtPowerCableGlowGradient = document.getElementById("crt-power-cable-glow");
      const crtPowerCableHighlightGradient = document.getElementById("crt-power-cable-highlight-light");
      const crtWallSocket = document.getElementById("crt-wall-socket");
      const crtLoosePlug = document.getElementById("crt-loose-plug");
      const crtLoosePlugVisual = document.getElementById("crt-loose-plug-visual");
      const crtPlugCableAnchor = document.getElementById("crt-plug-cable-anchor");
      const crtPowerMessage = document.getElementById("crt-power-message");
      const receptionEvent = document.getElementById("reception-event");
      const receptionApproach = document.getElementById("reception-approach");
      const receptionModule = document.getElementById("reception-module");
      const receptionLightFar = document.getElementById("reception-light-far");
      const receptionLightNear = document.getElementById("reception-light-near");
      const receptionFrequency = document.getElementById("reception-frequency");
      const receptionReference = document.getElementById("reception-reference");
      const receptionWave = document.getElementById("reception-wave");
      const receptionKnob = document.getElementById("reception-knob");
      const receptionLed = document.getElementById("reception-led");
      const bootScreen = document.getElementById("boot-screen");
      const bootButton = document.getElementById("boot-button");
      const bootLog = document.getElementById("boot-log");
      const bootHatchApproach = document.getElementById("boot-hatch-approach");
      const bootRepair = document.getElementById("boot-repair");
      const bootHatch = document.getElementById("boot-hatch");
      const bootHatchScrews = Array.from(document.querySelectorAll(".boot-hatch-screw"));
      const bootMemory = document.getElementById("boot-memory");
      const bootRepairHint = document.getElementById("boot-repair-hint");
      const bootRepairClose = document.getElementById("boot-repair-close");
      const stationExplorer = document.getElementById("station-explorer");
      const stationReturn = document.getElementById("station-return");
      const stationStage = document.getElementById("station-stage");
      const stationLocation = document.getElementById("station-location");
      const stationAtmosphere = document.getElementById("station-atmosphere");
      const stationTapeConsole = document.getElementById("station-tape-console");
      const stationTapeClose = document.getElementById("station-tape-close");
      const stationTapePosition = document.getElementById("station-tape-position");
      const stationTapeTime = document.getElementById("station-tape-time");
      const stationTapePlay = document.getElementById("station-tape-play");
      const stationTapeTranscript = document.getElementById("station-tape-transcript");
      const soundStatus = document.getElementById("sound-status");
      const clock = document.getElementById("clock");
      let virtualDisk = createVirtualDisk();

      const history = [];
      const directoryStack = [];
      let historyIndex = 0;
      let currentPath = [];
      let previousPath = [];
      let bootTime = Date.now();
      let bootRepairReady = false;
      let soundEnabled = false;
      let terminalColor = "défaut";
      const terminalColors = {
        vert: "#8bcf91",
        ambre: "#e5b76d",
        orange: "#eea06a",
        bleu: "#80b9ed",
        cyan: "#78d8dc",
        violet: "#bca2ed",
        rouge: "#e88e8e",
        rose: "#eaa6ca",
        blanc: "#e0e6df"
      };
      const terminalColorAliases = {
        green: "vert", amber: "ambre", blue: "bleu", purple: "violet",
        red: "rouge", pink: "rose", white: "blanc"
      };
      const terminalColorProperties = [
        "--text", "--bright", "--green", "--dim", "--line", "--amber", "--error",
        "--crt-text", "--crt-board", "--color-glow", "--color-glow-strong",
        "--bar-bg", "--action-active-bg", "--scrollbar-color"
      ];
      let activeGame = null;
      let crtTransitioning = false;
      let poweringOff = false;
      let crtPowerEventTimer = null;
      let crtPowerReconnectTimer = null;
      let crtPowerShutdownTimer = null;
      let crtPowerEventTriggered = false;
      let receptionTimer = null;
      let receptionFinishTimer = null;
      let receptionAnimations = [];
      let receptionMotionVersion = 0;
      let receptionMoving = false;
      let receptionTriggered = false;
      let receptionActive = false;
      let receptionTarget = 0;
      let receptionPreviousFrequency = null;
      let receptionLastTick = 0;
      let archiveEventTimer = null;
      let archiveEventAt = null;
      let receptionEventAt = null;
      let crtPowerEventAt = null;
      let pausedAutomaticEvents = null;
      let returningToComputer = false;
      const automaticEventSpacing = 120000;
      let nextAutomaticEventAt = 0;
      let archiveDiscovered = false;
      let relayDiscovered = false;
      let frequenciesDiscovered = false;
      let stationUnlocked = false;
      let stationRoom = "office";
      let stationTapeHeard = false;
      let stationDoorOpened = false;
      let stationTransitioning = false;
      let stationEntryTimer = null;
      let stationMoveTimer = null;
      let stationArrivalTimer = null;
      let archiveVoiceCount = 0;
      const saveKey = "vesper.save.v1";
      let saveBlocked = false;
      let saveErrorReported = false;
      let savedSound = true;
      let savedCrt = false;
      let scores = { snake: 0, tetris: 0, pong: 0 };
      let crtPowerDisconnected = false;
      let crtPlugDrag = null;
      let consecutiveTrueCount = 0;
      let testPatternTimer = null;
      let whiteNoiseActive = false;
      let crtStaticTimer = null;
      let crtStaticImageData = null;
      let crtStaticPixels = null;
      let terminalWasAtBottom = true;
      const audioEngine = window.VesperAudio.create(
        function () { appendLine("Audio indisponible dans ce navigateur.", "error"); },
        function (error) {
          if (!soundEnabled) return;
          soundEnabled = false;
          soundToggle.setAttribute("aria-pressed", "false");
          soundToggle.textContent = "SON : OFF";
          crtSoundButton.setAttribute("aria-pressed", "false");
          soundStatus.textContent = "AUDIO BLOQUÉ";
          audioEngine.stopArchiveVoice();
          audioEngine.stopStationAmbience();
          stopWhiteNoiseMode();
          if (receptionActive) audioEngine.stopWhiteNoise();
          appendLine("Audio interrompu : " + error.message, "error");
        }
      );

      function currentPrompt() {
        return "guest@vesper:" + formatPath(currentPath) + "$ ";
      }

      function updatePrompt() {
        promptLabel.textContent = currentPrompt();
        cwdStatus.textContent = formatPath(currentPath) + (currentPath.length === 0 ? "/" : "");
        const archive = virtualDisk.children[currentPath[0]];
        if (archive && archive.type === "directory" && archive.concealed) {
          archive.concealed = false;
          archive.revealed = true;
          if (currentPath[0] === ".sillage") {
            archiveDiscovered = true;
            if (archiveEventTimer !== null) window.clearTimeout(archiveEventTimer);
            archiveEventTimer = null;
          } else if (currentPath[0] === ".relais") relayDiscovered = true;
        }
      }

      function migrateStory(disk) {
        const fresh = createVirtualDisk();
        const conflicts = [];
        [".relais", ".veille"].forEach(function (name) {
          if (Object.prototype.hasOwnProperty.call(disk.children, name)) conflicts.push(name);
          else disk.children[name] = fresh.children[name];
        });
        const docs = disk.children.docs;
        if (docs && docs.type === "directory" && !Object.prototype.hasOwnProperty.call(docs.children, "frequences.txt")) {
          docs.children["frequences.txt"] = fresh.children.docs.children["frequences.txt"];
        } else conflicts.push("~/docs/frequences.txt");
        const sillage = disk.children[".sillage"];
        const note = sillage && sillage.type === "directory" && sillage.children["03_note_vale.txt"];
        const updatedNote = fresh.children[".sillage"].children["03_note_vale.txt"];
        const addition = "Le dossier est à la racine, comme celui-ci.\nJ'espère seulement qu'il ne l'a pas trouvé avant vous.\n\n";
        if (note && note.type === "file" && note.content === updatedNote.content.replace(addition, "")) {
          note.content = updatedNote.content;
        } else conflicts.push("~/.sillage/03_note_vale.txt");
        return conflicts;
      }

      function migrateRelayNames(disk) {
        const relay = disk.children[".relais"];
        if (!relay || relay.type !== "directory") return [];
        const conflicts = [];
        [["03_note_moroz.txt", "04_note_moroz.txt"], ["04_releve.txt", "05_releve.txt"]].forEach(function (names) {
          if (!Object.prototype.hasOwnProperty.call(relay.children, names[0])) return;
          if (Object.prototype.hasOwnProperty.call(relay.children, names[1])) {
            conflicts.push("~/.relais/" + names[1]);
            return;
          }
          relay.children[names[1]] = relay.children[names[0]];
          delete relay.children[names[0]];
        });
        return conflicts;
      }

      function migratePresence(disk) {
        const veille = disk.children[".veille"];
        const presence = veille && veille.type === "directory" && veille.children["presence.txt"];
        if (!presence || presence.type !== "file") return [];
        const updated = createVirtualDisk().children[".veille"].children["presence.txt"].content;
        const removed = "\n\nLa surveillance était coupée.\nComment Vesper a-t-il enregistré la dernière ligne ?";
        if (presence.content === updated + removed) presence.content = updated;
        else if (presence.content.includes(removed)) return ["~/.veille/presence.txt"];
        return [];
      }

      function restoreDisk(node, depth) {
        if (!node || typeof node !== "object" || depth > 64) throw new Error("Disque virtuel invalide");
        if (node.type === "file") {
          if (typeof node.content !== "string" || typeof node.modified !== "string") throw new Error("Fichier virtuel invalide");
          const date = new Date(node.modified);
          if (Number.isNaN(date.getTime())) throw new Error("Date de fichier invalide");
          return { type: "file", content: node.content, modified: date };
        }
        if (node.type === "program") {
          if (typeof node.command !== "string") throw new Error("Programme virtuel invalide");
          return { type: "program", command: node.command };
        }
        if (node.type !== "directory" || !node.children || typeof node.children !== "object" || Array.isArray(node.children)) {
          throw new Error("Dossier virtuel invalide");
        }
        const children = Object.create(null);
        Object.keys(node.children).forEach(function (name) {
          children[name] = restoreDisk(node.children[name], depth + 1);
        });
        const result = directory(children, node.concealed);
        if (node.revealed === true) result.revealed = true;
        return result;
      }

      function loadSave() {
        try {
          const raw = localStorage.getItem(saveKey);
          if (raw === null) return;
          const saved = JSON.parse(raw);
          if (!saved || saved.version !== 1 || (saved.storyVersion !== undefined && saved.storyVersion !== 2 &&
              saved.storyVersion !== 3 && saved.storyVersion !== 4 && saved.storyVersion !== 5) ||
              typeof saved.archiveDiscovered !== "boolean" ||
              (saved.relayDiscovered !== undefined && typeof saved.relayDiscovered !== "boolean") ||
              (saved.frequenciesDiscovered !== undefined && typeof saved.frequenciesDiscovered !== "boolean") ||
              (saved.stationUnlocked !== undefined && typeof saved.stationUnlocked !== "boolean") ||
              (saved.stationTapeHeard !== undefined && typeof saved.stationTapeHeard !== "boolean") ||
              (saved.stationDoorOpened !== undefined && typeof saved.stationDoorOpened !== "boolean") ||
              (saved.stationRoom !== undefined && ["office", "hall", "instruments"].indexOf(saved.stationRoom) === -1) ||
              typeof saved.sound !== "boolean" || typeof saved.crt !== "boolean" || typeof saved.color !== "string" ||
              (saved.archiveVoiceCount !== undefined && (!Number.isInteger(saved.archiveVoiceCount) ||
                saved.archiveVoiceCount < 0 || saved.archiveVoiceCount > 2)) ||
              !saved.scores || !["snake", "tetris", "pong"].every(function (name) {
                return Number.isSafeInteger(saved.scores[name]) && saved.scores[name] >= 0;
              }) || !Array.isArray(saved.history) || !saved.history.every(function (entry) { return typeof entry === "string"; })) {
            throw new Error("Format de sauvegarde invalide");
          }
          const disk = restoreDisk(saved.disk, 0);
          if (disk.type !== "directory") throw new Error("Racine du disque invalide");
          const name = terminalColorAliases[saved.color] || saved.color;
          let hex = terminalColors[name] || saved.color;
          if (/^#[0-9a-f]{3}$/i.test(hex)) hex = "#" + hex.slice(1).split("").map(function (digit) { return digit + digit; }).join("");
          if (!/^#[0-9a-f]{6}$/i.test(hex) && saved.color !== "défaut") throw new Error("Couleur sauvegardée invalide");
          const conflicts = saved.storyVersion === undefined ? migrateStory(disk) : [];
          if (saved.storyVersion === 2) conflicts.push.apply(conflicts, migrateRelayNames(disk));
          if (saved.storyVersion === 2 || saved.storyVersion === 3) conflicts.push.apply(conflicts, migratePresence(disk));
          virtualDisk = disk;
          archiveDiscovered = saved.archiveDiscovered;
          relayDiscovered = saved.relayDiscovered === undefined
            ? Boolean(disk.children[".relais"] && disk.children[".relais"].revealed)
            : saved.relayDiscovered;
          frequenciesDiscovered = saved.frequenciesDiscovered === undefined
            ? relayDiscovered : saved.frequenciesDiscovered;
          stationTapeHeard = saved.stationTapeHeard === true;
          stationDoorOpened = saved.stationDoorOpened === true && stationTapeHeard;
          stationUnlocked = saved.stationUnlocked === true || stationTapeHeard;
          stationRoom = stationUnlocked && saved.stationRoom ? saved.stationRoom : "office";
          archiveVoiceCount = saved.archiveVoiceCount === undefined ? 0 : saved.archiveVoiceCount;
          savedSound = saved.sound;
          savedCrt = saved.crt;
          scores = saved.scores;
          history.push.apply(history, saved.history);
          historyIndex = history.length;
          if (saved.color !== "défaut") setTerminalColor(hex, saved.color);
          if (conflicts.length) {
            appendLine("Suite de l'histoire : éléments existants ou absents conservés sans modification : " + conflicts.join(", ") + ".", "info");
          }
        } catch (error) {
          saveBlocked = true;
          appendLine("Sauvegarde inaccessible ou invalide : " + error.message + ". Elle n'a pas été remplacée.", "error");
        }
      }

      function saveProgress(reportError) {
        if (saveBlocked) return false;
        try {
          localStorage.setItem(saveKey, JSON.stringify({
            version: 1, storyVersion: 5, disk: virtualDisk, archiveDiscovered: archiveDiscovered, relayDiscovered: relayDiscovered,
            frequenciesDiscovered: frequenciesDiscovered,
            stationUnlocked: stationUnlocked, stationRoom: stationRoom,
            stationTapeHeard: stationTapeHeard, stationDoorOpened: stationDoorOpened,
            archiveVoiceCount: archiveVoiceCount,
            sound: savedSound, crt: savedCrt,
            color: terminalColor, history: history, scores: scores
          }));
          saveErrorReported = false;
          return true;
        } catch (error) {
          if (!saveErrorReported || reportError) appendLine("Sauvegarde impossible : " + error.message, "error");
          saveErrorReported = true;
          return false;
        }
      }

      function renderStationRoom() {
        const rooms = {
          office: {
            title: "Salle du terminal",
            atmosphere: "La console est encore alimentée. Une ampoule grisâtre tremble au plafond, révélant des murs humides et des câbles abandonnés."
          },
          hall: {
            title: "Couloir intérieur",
            atmosphere: "Le couloir s'étire entre des portes aux plaques ternies. L'une d'elles a perdu la sienne. L'enduit se décolle ; les ampoules grésillent."
          },
          instruments: {
            title: "Salle des instruments",
            atmosphere: "Des racks de mesure longent le mur. Sur l'établi repose un dictaphone à cassette. La bande est encore en place."
          }
        };
        const room = rooms[stationRoom] || rooms.office;
        stationStage.dataset.room = stationRoom;
        stationStage.dataset.doorOpened = stationDoorOpened ? "true" : "false";
        stationStage.setAttribute("aria-label", "Vue de " + room.title.toLowerCase());
        stationStage.style.setProperty("--zoom-origin", "50% 52%");
        stationLocation.textContent = room.title;
        stationAtmosphere.textContent = stationRoom === "hall" && stationDoorOpened
          ? "La porte sans plaque est entrouverte. Au fond de la pièce, une ampoule vient de s'éteindre."
          : room.atmosphere;
        stationTapeConsole.hidden = true;
      }

      function cancelStationAnimations() {
        [stationEntryTimer, stationMoveTimer, stationArrivalTimer].forEach(function (timer) {
          if (timer !== null) window.clearTimeout(timer);
        });
        stationEntryTimer = null;
        stationMoveTimer = null;
        stationArrivalTimer = null;
        stationTransitioning = false;
        stationExplorer.classList.remove("is-entering");
        stationStage.classList.remove("is-zooming", "is-arriving");
      }

      function openStationExplorer() {
        if (!stationUnlocked) {
          appendLine("Je ne peux pas quitter le terminal. Il manque encore une pièce du relevé de surveillance.", "info");
          return;
        }
        if (activeGame || crtTransitioning || crtPowerDisconnected || receptionActive || !crtTestPattern.hidden || whiteNoiseActive) {
          appendLine("Terminez l'activité en cours avant d'explorer la station.", "info");
          return;
        }
        cancelStationAnimations();
        pauseAutomaticEvents();
        stationRoom = "office";
        saveProgress();
        renderStationRoom();
        stationExplorer.hidden = false;
        stationExplorer.setAttribute("aria-hidden", "false");
        document.body.classList.add("station-exploring");
        if (soundEnabled && !document.hidden) audioEngine.startStationAmbience();
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          stationTransitioning = true;
          stationExplorer.classList.add("is-entering");
          stationEntryTimer = window.setTimeout(function () {
            stationEntryTimer = null;
            stationTransitioning = false;
            stationExplorer.classList.remove("is-entering");
          }, 3400);
        }
        stationStage.focus();
      }

      function closeStationExplorer(keepEventsPaused) {
        if (!stationExplorer.hidden && soundEnabled && !document.hidden) {
          audioEngine.playStationDoor("exit");
        }
        cancelStationAnimations();
        stationExplorer.hidden = true;
        stationExplorer.setAttribute("aria-hidden", "true");
        document.body.classList.remove("station-exploring");
        stationTapeConsole.hidden = true;
        audioEngine.stopStationAmbience();
        if (keepEventsPaused !== true) resumeAutomaticEvents();
        if (workstation.classList.contains("is-live") && !poweringOff) input.focus();
      }

      function returnToComputer() {
        closeStationExplorer(true);
        returningToComputer = true;
        workstation.hidden = true;
        workstation.classList.remove("is-live");
        workstation.setAttribute("aria-hidden", "true");
        bootScreen.hidden = false;
        bootScreen.classList.remove("booting", "is-dismissed");
        bootLog.replaceChildren();
        bootButton.disabled = false;
        bootButton.setAttribute("aria-label", "Reprendre la session");
        bootButton.title = "Reprendre la session";
        bootButton.focus();
      }

      function animateStationTransition(focus, updateScene, focusTarget) {
        if (stationTransitioning) return;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        stationTransitioning = true;
        stationStage.style.setProperty("--zoom-origin", focus);
        stationStage.classList.remove("is-arriving");
        stationStage.classList.add("is-zooming");
        stationMoveTimer = window.setTimeout(function () {
          stationMoveTimer = null;
          updateScene();
          stationStage.classList.remove("is-zooming");
          stationStage.classList.add("is-arriving");
          stationArrivalTimer = window.setTimeout(function () {
            stationArrivalTimer = null;
            stationStage.classList.remove("is-arriving");
            stationTransitioning = false;
            if (focusTarget) document.getElementById(focusTarget).focus();
          }, reducedMotion ? 0 : 820);
        }, reducedMotion ? 0 : 820);
      }

      function moveStationRoom(room) {
        if (stationTransitioning || ["office", "hall", "instruments"].indexOf(room) === -1 || room === stationRoom) return;
        const origins = {
          "office:hall": "50% 52%",
          "hall:office": "26% 55%",
          "hall:instruments": "50% 54%",
          "instruments:hall": "29% 53%"
        };
        const focus = origins[stationRoom + ":" + room] || "50% 52%";
        if (soundEnabled && !document.hidden) audioEngine.playStationDoor("passage");
        const transition = stationRoom + ":" + room;
        const focusTargets = {
          "office:hall": "station-hall-office",
          "hall:office": "station-terminal-return",
          "hall:instruments": "station-instruments-hall",
          "instruments:hall": "station-hall-instruments"
        };
        animateStationTransition(focus, function () {
          stationRoom = room;
          renderStationRoom();
          saveProgress();
        }, focusTargets[transition]);
      }

      function playStationTape() {
        const minute = Number(stationTapePosition.value);
        if (soundEnabled) audioEngine.playReceptionTick();
        stationTapeTime.textContent = "23:" + String(minute).padStart(2, "0");
        if (minute === 42) {
          stationTapeTranscript.textContent =
            "[souffle de bande]\nMOROZ : Deux présences dans le couloir ?\nVALE : Il n'y a que nous.";
          return;
        }
        if (minute !== 48) {
          stationTapeTranscript.textContent = "[souffle faible. Aucun échange intelligible.]";
          return;
        }
        stationTapeTranscript.textContent =
          "[un frottement contre le microphone]\n" +
          "MOROZ : C’est le câble de l’enregistreur. Il a dû glisser contre ma manche.\n" +
          "[silence]\n" +
          "VALE : Elena… l’enregistreur est dans l’autre pièce.\n" +
          "[la bande ralentit. Un déclic résonne dans le couloir.]";
        if (!stationTapeHeard) {
          stationTapeHeard = true;
          if (soundEnabled) audioEngine.playMemoryLatch(0);
          stationAtmosphere.textContent = "Le dictaphone s'arrête. Dans le couloir, une poignée vient de cliquer.";
          appendLine("La bande s'arrête. Dans le couloir, une poignée vient de cliquer.", "info");
          saveProgress();
        }
      }

      function openUnmarkedStationDoor() {
        if (stationTransitioning) return;
        if (soundEnabled && !document.hidden && !stationDoorOpened) {
          audioEngine.playStationDoor(stationTapeHeard ? "open" : "locked");
        }
        animateStationTransition("75% 55%", function () {
          if (!stationTapeHeard) {
            stationAtmosphere.textContent = "La porte sans plaque ne bouge pas. Sous le battant, le couloir est entièrement noir.";
            return;
          }
          if (stationDoorOpened) {
            stationAtmosphere.textContent = "La pièce derrière la porte est noire. Une ampoule s'éteint au fond, hors de portée.";
            return;
          }
          stationDoorOpened = true;
          stationStage.dataset.doorOpened = "true";
          stationAtmosphere.textContent = "La porte s'ouvre sur une pièce noire. Au fond, une ampoule vient de s'éteindre.";
          appendLine("La porte sans plaque s'entrouvre. Une ampoule s'éteint quelque part derrière elle.", "info");
          saveProgress();
        }, "station-hall-dark-door");
      }

      function updateRecord(game) {
        if ((game.type === "snake" || game.type === "tetris" || game.type === "pong") && game.score > scores[game.type]) {
          scores[game.type] = game.score;
          saveProgress();
        }
      }

      function formatPath(path) {
        return path.length ? "~/" + path.join("/") : "~";
      }

      function resolvePath(target, basePath) {
        const path = target || "";
        let parts = path.startsWith("/") || path.startsWith("~") ? [] : (basePath || currentPath).slice();
        let remainder = path;
        if (remainder === "/home/guest") remainder = "";
        else if (remainder.indexOf("/home/guest/") === 0) remainder = remainder.slice(11);
        else if (remainder.startsWith("~")) remainder = remainder.slice(1);
        else if (remainder.startsWith("/")) remainder = remainder.slice(1);
        remainder.split("/").forEach(function (part) {
          if (!part || part === ".") return;
          if (part === "..") parts.pop();
          else parts.push(part);
        });
        return parts;
      }

      function isLockedStoryPath(path) {
        if (path[0] === "docs" && path[1] === "frequences.txt" && !frequenciesDiscovered) return true;
        const name = path[0];
        const node = virtualDisk.children[name];
        if (!node || node.type !== "directory" || (!node.concealed && !node.revealed)) return false;
        if (name === ".relais") return !archiveDiscovered;
        if (name === ".veille") return !archiveDiscovered || !relayDiscovered;
        return false;
      }

      function getNode(path) {
        if (isLockedStoryPath(path)) return null;
        let node = virtualDisk;
        for (let i = 0; i < path.length; i++) {
          if (!node || node.type !== "directory") return null;
          node = node.children[path[i]];
        }
        return node || null;
      }

      function getParent(path) {
        return { path: path.slice(0, -1), name: path[path.length - 1] };
      }

      function sortedNames(node, showHidden) {
        if (!node || node.type !== "directory") return [];
        return Object.keys(node.children)
          .filter(function (name) {
            const child = node.children[name];
            return !(node === virtualDisk && isLockedStoryPath([name])) &&
              !(node === virtualDisk.children.docs && isLockedStoryPath(["docs", name])) &&
              !child.concealed && (showHidden || child.revealed || name.charAt(0) !== ".");
          })
          .sort(function (a, b) { return a.localeCompare(b); });
      }

      function randomItem(items) {
        return items[Math.floor(Math.random() * items.length)];
      }

      function getTokenStart(value, cursor) {
        let tokenStart = 0;
        let quote = "";
        let escaped = false;
        for (let i = 0; i < cursor; i++) {
          const character = value.charAt(i);
          if (escaped) {
            escaped = false;
            continue;
          }
          if (character === "\\") {
            escaped = true;
            continue;
          }
          if (quote) {
            if (character === quote) quote = "";
          } else if (character === "'" || character === "\"") quote = character;
          else if (/\s/.test(character)) tokenStart = i + 1;
        }
        return tokenStart;
      }

      function cleanCompletionToken(token) {
        return token.replace(/^["']/, "").replace(/["']$/, "");
      }

      function getCommandCompletions(prefix, includePrograms) {
        let names = activeGame && activeGame.type === "minesweeper"
          ? ["guess", "reveal", "flag", "man"]
          : commandNames.concat(Object.keys(aliases));
        if (includePrograms && (!activeGame || activeGame.type !== "minesweeper")) {
          const node = getNode(currentPath);
          if (node && node.type === "directory") {
            names = names.concat(Object.keys(node.children).filter(function (name) {
              return node.children[name].type === "program";
            }));
          }
        }
        return Array.from(new Set(names))
          .filter(function (name) { return name.indexOf(prefix.toLowerCase()) === 0; })
          .sort(function (a, b) { return a.localeCompare(b); })
          .map(function (name) { return { label: name, value: name }; });
      }

      function getOptionCompletions(command, prefix) {
        const options = {
          echo: ["-n"],
          find: ["-name"],
          grep: ["-i", "-n", "-in"],
          head: ["-n"],
          history: ["-c"],
          ls: ["-a", "-l", "-la"],
          mkdir: ["-p"],
          pwd: ["-P"],
          rm: ["-r"],
          tail: ["-n"],
          tree: ["-a"],
          uname: ["-a"],
          date: ["--iso"]
        }[command] || [];
        return options.filter(function (option) { return option.indexOf(prefix) === 0; })
          .map(function (option) { return { label: option, value: option }; });
      }

      function getPathCompletions(command, token, precedingArguments) {
        const pathText = cleanCompletionToken(token);
        const slashIndex = pathText.lastIndexOf("/");
        const pathPrefix = slashIndex === -1 ? "" : pathText.slice(0, slashIndex + 1);
        const parentText = slashIndex === -1 ? "" : pathText.slice(0, slashIndex);
        const parentPath = slashIndex === 0 ? [] : parentText ? resolvePath(parentText) : currentPath.slice();
        const parent = getNode(parentPath);
        if (!parent || parent.type !== "directory") return [];

        const directoryOnly = command === "cd" || command === "pushd" || command === "rmdir";
        const fileOnly = ["cat", "less", "head", "tail", "grep", "wc"].indexOf(command) !== -1;
        if (command === "grep" && !precedingArguments.some(function (argument) { return argument.charAt(0) !== "-"; })) return [];
        if (command === "find" && precedingArguments.indexOf("-name") !== -1) return [];
        if ((command === "head" || command === "tail") && precedingArguments.indexOf("-n") !== -1) {
          const numberIndex = precedingArguments.indexOf("-n");
          if (precedingArguments.length <= numberIndex + 1) return [];
        }

        const showHidden = pathText.slice(slashIndex + 1).charAt(0) === "." ||
          ((command === "ls" || command === "tree") && precedingArguments.some(function (argument) {
            return argument.charAt(0) === "-" && argument.indexOf("a") !== -1;
          }));
        return sortedNames(parent, showHidden)
          .filter(function (name) {
            const child = parent.children[name];
            if (name.indexOf(pathText.slice(slashIndex + 1)) !== 0) return false;
            if (directoryOnly && child.type !== "directory") return false;
            if (fileOnly && child.type !== "file") return false;
            return true;
          })
          .map(function (name) {
            const isDirectory = parent.children[name].type === "directory";
            const value = pathPrefix + name + (isDirectory ? "/" : "");
            return { label: value, value: value };
          });
      }

      function commonCompletionPrefix(values) {
        if (!values.length) return "";
        let prefix = values[0];
        for (let i = 1; i < values.length; i++) {
          while (values[i].indexOf(prefix) !== 0) prefix = prefix.slice(0, -1);
        }
        return prefix;
      }

      function completeInput() {
        const cursor = input.selectionStart === null ? input.value.length : input.selectionStart;
        const before = input.value.slice(0, cursor);
        const tokenStart = getTokenStart(before, cursor);
        const token = before.slice(tokenStart);
        const precedingTokens = parseArguments(before.slice(0, tokenStart).trim());
        const typed = cleanCompletionToken(token);
        const command = (precedingTokens[0] || "").toLowerCase();
        const precedingArguments = precedingTokens.slice(1);
        let matches = [];

        if (!command && ["color", "save"].indexOf(typed.toLowerCase()) !== -1 && cursor === input.value.length) {
          input.value = before + " ";
          input.setSelectionRange(cursor + 1, cursor + 1);
          updateCommandMirror();
          return completeInput();
        }

        if (!command) {
          matches = getCommandCompletions(typed, true);
        } else if (["help", "man", "which"].indexOf(command) !== -1 && precedingArguments.length === 0) {
          matches = getCommandCompletions(typed, false);
        } else if (command === "color" && precedingArguments.length === 0) {
          matches = Object.keys(terminalColors).concat("reset")
            .filter(function (name) { return name.indexOf(typed.toLowerCase()) === 0; })
            .map(function (name) { return { label: name, value: name }; });
        } else if (command === "save") {
          let options = [];
          if (precedingArguments.length === 0) options = ["status", "now", "delete"];
          else if (precedingArguments.length === 1 && precedingArguments[0] === "delete") options = ["confirm", "game", "all"];
          else if (precedingArguments.length === 2 && precedingArguments[0] === "delete" &&
                   (precedingArguments[1] === "game" || precedingArguments[1] === "all")) options = ["confirm"];
          matches = options.filter(function (option) { return option.indexOf(typed.toLowerCase()) === 0; })
            .map(function (option) { return { label: option, value: option }; });
        } else if (typed.charAt(0) === "-") {
          matches = getOptionCompletions(command, typed);
        } else if (pathCompletionCommands.indexOf(command) !== -1) {
          matches = getPathCompletions(command, token, precedingArguments);
        }

        if (!matches.length) return false;
        let replacement = "";
        if (matches.length === 1) {
          replacement = matches[0].value;
          if (pathCompletionCommands.indexOf(command) === -1 || matches[0].label.charAt(matches[0].label.length - 1) !== "/") {
            replacement += " ";
          }
        } else {
          replacement = commonCompletionPrefix(matches.map(function (match) { return match.value; }));
          if (replacement.length <= typed.length) replacement = "";
        }

        if (replacement) {
          input.value = before.slice(0, tokenStart) + replacement + input.value.slice(cursor);
          const nextCursor = tokenStart + replacement.length;
          input.setSelectionRange(nextCursor, nextCursor);
          updateCommandMirror();
        }
        if (matches.length > 1) {
          const minesweeperGame = activeGame && activeGame.type === "minesweeper" ? activeGame : null;
          if (minesweeperGame) output.replaceChildren(minesweeperGame.instructions);
          appendLine(matches.map(function (match) { return match.label; }).join("    "), "info");
          if (minesweeperGame) {
            output.appendChild(minesweeperGame.board);
            scrollToBottom();
          } else appendSpacer();
        }
        return Boolean(replacement);
      }

      function appendLine(text, className) {
        const line = document.createElement("div");
        line.className = "output-line" + (className ? " " + className : "");
        line.textContent = text;
        output.appendChild(line);
        scrollToBottom();
        return line;
      }

      function appendLines(lines, className) {
        const fragment = document.createDocumentFragment();
        lines.forEach(function (text) {
          const line = document.createElement("div");
          line.className = "output-line" + (className ? " " + className : "");
          line.textContent = text;
          fragment.appendChild(line);
        });
        output.appendChild(fragment);
        scrollToBottom();
      }

      function appendMarkup(element) {
        output.appendChild(element);
        scrollToBottom();
      }

      function createExternalLink(url, label) {
        const link = document.createElement("a");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = label;
        return link;
      }

      function updateCommandMirror() {
        commandMirror.replaceChildren();
        if (!consoleFrame.classList.contains("crt-mode")) return;
        const cursorPosition = input.selectionStart === null ? input.value.length : input.selectionStart;
        if (document.activeElement === input) {
          commandMirror.appendChild(document.createTextNode(input.value.slice(0, cursorPosition)));
          const caret = document.createElement("span");
          caret.className = "crt-caret";
          caret.setAttribute("aria-hidden", "true");
          commandMirror.appendChild(caret);
          commandMirror.appendChild(document.createTextNode(input.value.slice(cursorPosition)));
        } else commandMirror.textContent = input.value;
        commandMirror.style.transform = "translateX(" + (-input.scrollLeft) + "px)";
      }

      function scrollToBottom() {
        terminal.scrollTop = terminal.scrollHeight;
        terminalWasAtBottom = true;
      }

      function clearTerminalOutput() {
        const game = activeGame && activeGame.type === "minesweeper" ? activeGame : null;
        if (game) output.replaceChildren(game.instructions, game.board);
        else output.replaceChildren();
        scrollToBottom();
      }

      function appendSpacer() {
        const spacer = document.createElement("div");
        spacer.className = "output-line spacer";
        spacer.setAttribute("aria-hidden", "true");
        appendMarkup(spacer);
      }

      function hideTestPattern() {
        if (testPatternTimer) window.clearTimeout(testPatternTimer);
        testPatternTimer = null;
        if (crtStaticTimer !== null) {
          window.clearInterval(crtStaticTimer);
          crtStaticTimer = null;
        }
        crtStaticImageData = null;
        crtStaticPixels = null;
        document.body.classList.remove("crt-screen-bright");
        crtTestPattern.hidden = true;
        crtTestPattern.classList.remove("is-noise");
        crtTestTitle.textContent = "PLEASE STAND BY";
        crtTestHint.textContent = "";
      }

      function drawCrtStatic() {
        const bounds = crtTestPattern.getBoundingClientRect();
        const width = Math.max(1, Math.ceil(bounds.width / 2));
        const height = Math.max(1, Math.ceil(bounds.height / 2));
        if (!crtStaticImageData || !crtStaticPixels ||
            crtStaticCanvas.width !== width || crtStaticCanvas.height !== height) {
          crtStaticCanvas.width = width;
          crtStaticCanvas.height = height;
          crtStaticImageData = crtStaticContext.createImageData(width, height);
          crtStaticPixels = new Uint32Array(crtStaticImageData.data.buffer);
        }
        for (let index = 0; index < crtStaticPixels.length; index++) {
          crtStaticPixels[index] = Math.random() < 0.5 ? 0xffffffff : opaqueBlackPixel;
        }
        crtStaticContext.putImageData(crtStaticImageData, 0, 0);
      }

      function startCrtStatic() {
        drawCrtStatic();
        if (crtStaticTimer === null) crtStaticTimer = window.setInterval(drawCrtStatic, 50);
      }

      function showTestPattern(title, hint, duration) {
        if (testPatternTimer) window.clearTimeout(testPatternTimer);
        testPatternTimer = null;
        crtTestTitle.textContent = title;
        crtTestHint.textContent = hint;
        crtTestPattern.classList.toggle("is-noise", title === "NO SIGNAL");
        crtTestPattern.hidden = false;
        document.body.classList.add("crt-screen-bright");
        if (duration) testPatternTimer = window.setTimeout(hideTestPattern, duration);
      }

      function startWhiteNoiseMode() {
        if (!document.body.classList.contains("crt-view")) {
          appendLine("whitenoise nécessite le mode CRT.", "error");
          return;
        }
        if (!soundEnabled) {
          appendLine("whitenoise nécessite que le son soit activé.", "error");
          return;
        }
        if (!audioEngine.startWhiteNoise()) return;
        whiteNoiseActive = true;
        showTestPattern("NO SIGNAL", "APPUYEZ SUR UNE TOUCHE POUR REPRENDRE");
        startCrtStatic();
      }

      function stopWhiteNoiseMode() {
        if (!whiteNoiseActive) return;
        whiteNoiseActive = false;
        audioEngine.stopWhiteNoise();
        hideTestPattern();
      }

      function listDirectory(args) {
        const showHidden = args.some(function (arg) { return arg.indexOf("-") === 0 && arg.indexOf("a") !== -1; });
        const longFormat = args.some(function (arg) { return arg.indexOf("-") === 0 && arg.indexOf("l") !== -1; });
        const target = args.filter(function (arg) { return arg.charAt(0) !== "-"; })[0];
        const path = target ? resolvePath(target) : currentPath.slice();
        const node = getNode(path);
        if (!node) {
          appendLine("ls: chemin introuvable : " + (target || formatPath(path)), "error");
          return;
        }
        if (node.type !== "directory") {
          appendLine((longFormat ? "-rw-r--r--  " : "") + path[path.length - 1]);
          return;
        }
        const names = sortedNames(node, showHidden);
        if (longFormat) {
          const lines = ["TYPE       NOM"];
          names.forEach(function (name) {
            const child = node.children[name];
            const type = child.type === "directory" ? "drwxr-xr-x" : child.type === "program" ? "-r-xr-xr-x" : "-rw-r--r--";
            lines.push(type + "  " + name + (child.type === "directory" ? "/" : ""));
          });
          appendLines(lines, "info");
          return;
        }
        const grid = document.createElement("div");
        grid.className = "files";
        names.forEach(function (name) {
          const entry = node.children[name];
          const item = document.createElement("span");
          item.className = "file-item " + (entry.type === "program" ? "program" : entry.type === "directory" ? "dir" : "file");
          item.textContent = name;
          grid.appendChild(item);
        });
        appendMarkup(grid);
      }

      function showHelp(topic) {
        if (topic) {
          manual(topic);
          return;
        }
        appendLine("Commandes intégrées :", "success");
        const grid = document.createElement("div");
        grid.className = "help-grid";
        commandCatalog.forEach(function (entry) {
          const command = document.createElement("span");
          command.className = "help-command";
          command.textContent = entry[2];
          const description = document.createElement("span");
          description.className = "help-description";
          description.textContent = entry[1];
          grid.append(command, description);
        });
        appendMarkup(grid);
        appendLine("Raccourcis : ? → help   |   cls → clear   |   ll → ls -la   |   .. → cd ..", "info");
        appendLine(" ↑ / ↓ historique   ·   Tab commandes, options et chemins   ·   tout reste dans cette machine.", "info");
        appendLine("Jeux : entrez dans ~/games, puis lancez un fichier .run depuis son dossier.", "info");
      }

      function manual(name) {
        const requested = aliases[name] || name;
        const entry = commandCatalog.filter(function (item) { return item[0] === requested; })[0];
        if (!entry) {
          appendLine("man: aucune page pour « " + name + " ».", "error");
          return;
        }
        appendLine("NOM", "success");
        appendLine("  " + entry[0] + " — " + entry[1]);
        appendLine("SYNOPSIS", "success");
        appendLine("  " + entry[2]);
        if (requested === "repeat") {
          appendLine("HAUTEUR DES TONS", "success");
          appendLine("  1 = 330 Hz (plus grave), 2 = 392 Hz, 3 = 440 Hz, 4 = 523 Hz (plus aigu).");
        }
        if (requested === "guess") {
          appendLine("JEUX", "success");
          appendLine("  Fréquence : guess NOMBRE ; pendu : guess LETTRE ; chiffrement : guess MOT.");
          appendLine("  Démineur : guess CASE ; mémoire sonore : guess N N N N.");
        }
        if (requested === "tones") {
          appendLine("TONS DE RÉFÉRENCE", "success");
          appendLine("  Sans argument, joue les quatre tons; avec un numéro de 1 à 4, joue uniquement ce ton.");
        }
        if (requested === "color") {
          appendLine("COULEURS", "success");
          appendLine("  Noms : vert, ambre, orange, bleu, cyan, violet, rouge, rose, blanc.");
          appendLine("  Utilisez un code #RGB ou #RRGGBB, ou « color reset » pour revenir au style initial.");
        }
        appendLine("NOTE", "success");
        appendLine("  Les commandes sont simulées dans le terminal Vesper; elles ne lancent aucun programme système.");
      }

      function readFile(path, name) {
        const node = getNode(path);
        if (!node) {
          appendLine("fichier introuvable : " + name, "error");
          return null;
        }
        if (node.type === "directory") {
          appendLine(name + ": est un dossier.", "error");
          return null;
        }
        if (node.type === "program") {
          appendLine(name + ": programme binaire. Essayez de le lancer par son nom.", "error");
          return null;
        }
        if (path.length === 2 && path[0] === ".relais" && path[1] === "05_releve.txt") {
          frequenciesDiscovered = true;
        }
        return node.content;
      }

      function appendFileContents(paths, options) {
        paths.forEach(function (name) {
          const path = resolvePath(name);
          const content = readFile(path, name);
          if (content === null) return;
          if (options && options.numberLines) {
            appendLines(content.split("\n").map(function (line, index) {
              return String(index + 1).padStart(3, " ") + "  " + line;
            }));
          } else appendLine(content);
          if (path.length === 2 && path[0] === ".veille" && path[1] === "presence.txt" && !stationUnlocked) {
            stationUnlocked = true;
            appendLine("Je croyais que cette porte donnait sur un mur. Tapez « explore » ; je vais rester en ligne.", "info");
            saveProgress();
          }
          if (path.length === 2 && path[0] === "docs" && path[1] === "logbook.txt" && Math.random() < 0.1) {
            appendLine("C'est drôle. Je me souviens exactement de ce silence.", "info");
          }
          if (path.length === 2 && path[0] === ".sillage" && path[1] === "04_bande.txt" && Math.random() < 0.1) {
            appendLine("Je ne sais plus laquelle des voix était la bonne.", "info");
          }
          if (path.length === 2 && path[0] === ".sillage" && path[1] === "03_note_vale.txt" && Math.random() < 0.1) {
            appendLine("Le relais ? Je croyais que ce dossier avait été effacé.", "info");
          }
          if (path.length === 2 && path[0] === "docs" && path[1] === "frequences.txt" && Math.random() < 0.1) {
            appendLine("Le canal de veille ? Il n'a pas servi depuis des années. Normalement, je ne devrais pas savoir ça.", "info");
          }
        });
      }

      function printTree(node, label, prefix, includeHidden, outputLines) {
        const names = sortedNames(node, includeHidden);
        names.forEach(function (name, index) {
          const last = index === names.length - 1;
          const child = node.children[name];
          outputLines.push(prefix + (last ? "`-- " : "|-- ") + name + (child.type === "directory" ? "/" : ""));
          if (child.type === "directory") printTree(child, name, prefix + (last ? "    " : "|   "), includeHidden, outputLines);
        });
      }

      function wildcardPattern(pattern) {
        const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".");
        return new RegExp("^" + escaped + "$", "i");
      }

      function collectFindResults(node, path, pattern, results) {
        if (!node || node.type !== "directory") return;
        Object.keys(node.children).sort().forEach(function (name) {
          const childPath = path.concat(name);
          if (node.children[name].concealed || isLockedStoryPath(childPath)) return;
          if (pattern.test(name)) results.push(formatPath(childPath));
          if (node.children[name].type === "directory") {
            collectFindResults(node.children[name], childPath, pattern, results);
          }
        });
      }

      function writeVirtualFile(path, contents) {
        if (!path.length) return "Un nom de fichier est requis.";
        if (isLockedStoryPath(path)) return "Chemin introuvable : " + formatPath(path);
        const parentInfo = getParent(path);
        const parent = getNode(parentInfo.path);
        if (!parent || parent.type !== "directory") {
          return "Dossier parent introuvable : " + formatPath(parentInfo.path);
        }
        const existing = parent.children[parentInfo.name];
        if (existing && existing.type !== "file") return parentInfo.name + " n'est pas un fichier ordinaire.";
        if (existing) existing.modified = new Date();
        else parent.children[parentInfo.name] = file(contents || "");
        return null;
      }

      function removeVirtualPath(path, recursive) {
        if (!path.length) return "La racine ne peut pas être supprimée.";
        if (isLockedStoryPath(path)) return "Chemin introuvable : " + formatPath(path);
        const parentInfo = getParent(path);
        const parent = getNode(parentInfo.path);
        const node = parent && parent.type === "directory" ? parent.children[parentInfo.name] : null;
        if (!node) return "Chemin introuvable : " + formatPath(path);
        if (node.type === "directory" && !recursive) {
          return "« " + parentInfo.name + " » est un dossier; utilisez rm -r.";
        }
        delete parent.children[parentInfo.name];
        return null;
      }

      function setSound(enabled) {
        soundEnabled = enabled;
        soundToggle.setAttribute("aria-pressed", String(enabled));
        soundToggle.textContent = enabled ? "SON : ON" : "SON : OFF";
        crtSoundButton.setAttribute("aria-pressed", String(enabled));
        soundStatus.textContent = enabled ? "AUDIO ACTIVÉ" : "AUDIO DÉSACTIVÉ";
        if (enabled) {
          if (!audioEngine.start()) {
            soundEnabled = false;
            soundToggle.setAttribute("aria-pressed", "false");
            soundToggle.textContent = "SON : OFF";
            crtSoundButton.setAttribute("aria-pressed", "false");
            soundStatus.textContent = "AUDIO INDISPONIBLE";
            stopWhiteNoiseMode();
            return;
          }
          if (whiteNoiseActive) audioEngine.startWhiteNoise();
          if (!stationExplorer.hidden && !document.hidden) audioEngine.startStationAmbience();
        } else {
          audioEngine.stopWhiteNoise();
          audioEngine.stopArchiveVoice();
          audioEngine.stopStationAmbience();
        }
      }

      function parseArguments(text) {
        const tokens = text.match(/"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\S+/g) || [];
        return tokens.map(function (token) {
          if ((token.charAt(0) === '"' && token.charAt(token.length - 1) === '"') ||
              (token.charAt(0) === "'" && token.charAt(token.length - 1) === "'")) {
            return token.slice(1, -1).replace(/\\(["'\\])/g, "$1");
          }
          return token;
        });
      }

      function showFileSlice(args, fromEnd) {
        let count = 10;
        const numberIndex = args.indexOf("-n");
        if (numberIndex !== -1 && args[numberIndex + 1]) {
          count = Math.max(1, Math.min(100, parseInt(args[numberIndex + 1], 10) || 10));
        }
        const filename = args.filter(function (arg, index) {
          return arg.charAt(0) !== "-" && index !== numberIndex + 1;
        })[0];
        if (!filename) {
          appendLine("Utilisation : " + (fromEnd ? "tail" : "head") + " [-n N] FICHIER", "error");
          return;
        }
        const content = readFile(resolvePath(filename), filename);
        if (content === null) return;
        const lines = content.split("\n");
        appendLine((fromEnd ? lines.slice(-count) : lines.slice(0, count)).join("\n"));
      }

      function showCalendar(args) {
        const now = new Date();
        const month = Math.min(12, Math.max(1, parseInt(args[0], 10) || now.getMonth() + 1));
        const year = Math.min(9999, Math.max(1, parseInt(args[1], 10) || now.getFullYear()));
        const firstWeekday = (new Date(year, month - 1, 1).getDay() + 6) % 7;
        const daysInMonth = new Date(year, month, 0).getDate();
        const lines = ["Lu Ma Me Je Ve Sa Di"];
        let row = "   ".repeat(firstWeekday);
        for (let day = 1; day <= daysInMonth; day++) {
          row += String(day).padStart(2, " ") + " ";
          if ((firstWeekday + day) % 7 === 0 || day === daysInMonth) {
            lines.push(row.trimEnd());
            row = "";
          }
        }
        appendLine(new Date(year, month - 1, 1).toLocaleString("fr-FR", { month: "long", year: "numeric" }));
        appendLine(lines.join("\n"));
      }

      function runCommand(raw) {
        const trimmed = raw.trim();
        if (!trimmed) return;
        history.push(trimmed);
        historyIndex = history.length;
        const fixedBoardGame = activeGame && ["minesweeper", "hangman"].indexOf(activeGame.type) !== -1
          ? activeGame
          : null;
        if (fixedBoardGame) output.replaceChildren(fixedBoardGame.instructions);
        appendLine(currentPrompt() + trimmed, "command-line");

        if (activeGame && activeGame.type === "pongSetup") {
          const choice = /^(?:guess\s+)?([1-5])$/i.exec(trimmed);
          if (choice) startPongMatch(Number(choice[1]));
          else appendLine("Choisissez une difficulté de 1 à 5 avec guess NOMBRE, ou appuyez sur Échap pour annuler.", "error");
          if (workstation.classList.contains("is-live")) appendSpacer();
          return;
        }

        const entered = parseArguments(trimmed);
        const typedCommand = (entered.shift() || "").toLowerCase();
        const expanded = aliases[typedCommand]
          ? parseArguments(aliases[typedCommand]).concat(entered)
          : [typedCommand].concat(entered);
        const command = (expanded.shift() || "").toLowerCase();
        if (command !== "true") consecutiveTrueCount = 0;
        const handler = handlers[command];
        const allowedGameCommands = fixedBoardGame && fixedBoardGame.type === "minesweeper"
          ? ["guess", "reveal", "flag", "man"]
          : ["guess", "man"];
        if (fixedBoardGame && allowedGameCommands.indexOf(command) === -1) {
          const restriction = fixedBoardGame.type === "minesweeper"
            ? "Pendant le démineur, seules guess CASE, reveal CASE, flag CASE et man COMMANDE sont disponibles. Échap quitte."
            : "Pendant le pendu, seules guess LETTRE et man COMMANDE sont disponibles. Échap quitte.";
          appendLine(restriction, "error");
        } else if (command === "signal") {
          if (expanded.length) appendLine("Utilisation : signal", "error");
          else if (activeGame || crtTransitioning || crtPowerDisconnected || receptionActive || !crtTestPattern.hidden) {
            appendLine("La bande ne peut pas être lancée maintenant.", "error");
          } else playArchiveEvent();
        } else if (command === "unplug") {
          if (expanded.length) appendLine("Utilisation : unplug", "error");
          else if (!consoleFrame.classList.contains("crt-mode")) appendLine("Le débranchement ne fonctionne qu'en mode CRT.", "error");
          else if (crtPowerDisconnected) appendLine("L'écran est déjà débranché.", "info");
          else if (crtPowerEventTriggered) appendLine("Le câble a déjà été rétabli pour cette session CRT.", "info");
          else if (activeGame || crtTransitioning || !crtTestPattern.hidden) appendLine("L'écran ne peut pas être débranché maintenant.", "error");
          else if (!triggerCrtPowerEvent()) appendLine("Impossible de débrancher l'écran maintenant.", "error");
        } else if (command === "interference") {
          if (expanded.length) appendLine("Utilisation : interference", "error");
          else if (!consoleFrame.classList.contains("crt-mode")) appendLine("La réception nécessite le mode CRT.", "error");
          else if (receptionTriggered) appendLine("Le récepteur a déjà été réglé pour cette session CRT.", "info");
          else if (!triggerReceptionEvent()) appendLine("Le récepteur ne peut pas être réglé maintenant.", "error");
        } else if (command === "ramfault") {
          if (expanded.length) appendLine("Utilisation : ramfault", "error");
          else if (activeGame || crtTransitioning || crtPowerDisconnected || receptionActive || !crtTestPattern.hidden || poweringOff) {
            appendLine("Le diagnostic mémoire ne peut pas être lancé maintenant.", "error");
          } else reboot(true);
        } else if (handler) handler(expanded);
        else {
          const programPath = command.indexOf("/") === -1
            ? currentPath.concat(command)
            : resolvePath(command);
          const node = getNode(programPath);
          if (node && node.type === "program") launchProgram(node, expanded);
          else appendLine(command + ": commande inconnue. Essayez « help ».", "error");
        }
        if (workstation.classList.contains("is-live")) appendSpacer();
        if (fixedBoardGame) {
          output.appendChild(fixedBoardGame.board);
          scrollToBottom();
        }
        if (command !== "save" && command !== "reboot" && command !== "ramfault" && command !== "exit") saveProgress();
      }

      function launchProgram(node, args) {
        const runner = programHandlers[node.command];
        if (!runner) {
          appendLine("Le programme est illisible : " + node.command, "error");
          return;
        }
        stopActiveGame();
        runner(args);
      }

      function createArcadeBoard(label) {
        const board = document.createElement("pre");
        board.className = "arcade-board";
        board.setAttribute("role", "img");
        board.setAttribute("aria-label", label);
        appendMarkup(board);
        return board;
      }

      function stopActiveGame() {
        if (activeGame && activeGame.timer) window.clearInterval(activeGame.timer);
        activeGame = null;
      }

      function finishArcadeGame(game, message, className) {
        if (game.timer) window.clearInterval(game.timer);
        game.timer = null;
        if (activeGame === game) activeGame = null;
        appendLine(message, className);
        input.focus();
      }

      const hangmanStages = [
        [" +---+", " |   |", "     |", "     |", "     |", "========="],
        [" +---+", " |   |", " O   |", "     |", "     |", "========="],
        [" +---+", " |   |", " O   |", " |   |", "     |", "========="],
        [" +---+", " |   |", " O   |", "/|   |", "     |", "========="],
        [" +---+", " |   |", " O   |", "/|\\  |", "     |", "========="],
        [" +---+", " |   |", " O   |", "/|\\  |", "/    |", "========="],
        [" +---+", " |   |", " O   |", "/|\\  |", "/ \\  |", "========="]
      ];

      function startHangmanGame() {
        const words = [
          "PHOSPHORE", "CLAVIER", "CATHODIQUE", "PIXEL", "VENTILATEUR",
          "CASSETTE", "SIGNAL", "FANTOME", "SILENCE", "ORDINATEUR",
          "FREQUENCE", "CONSOLE", "TERMINAL", "ECRAN", "BOITIER",
          "CATHODE", "ELECTRON", "MEMOIRE", "PROGRAMME", "MACHINE",
          "SYSTEME", "LUMIERE", "OMBRE", "NUIT", "ETOILE",
          "GALAXIE", "NEBULEUSE", "CIRCUIT", "MICROPUCE", "TRANSISTOR"
        ];
        const game = {
          type: "hangman",
          word: randomItem(words),
          guessedLetters: [],
          mistakes: 0,
          maxMistakes: hangmanStages.length - 1,
          instructions: appendLine("PENDU — proposez une lettre avec « guess LETTRE ». Échap quitte.\n" + randomItem([
            "Le dictionnaire a promis de ne rien dévoiler.",
            "Le clavier recommande de commencer par une lettre.",
            "La machine a choisi un mot. Elle garde sa meilleure tête de mystère."
          ]), "info"),
          board: createArcadeBoard("Pendu, mot à découvrir")
        };
        activeGame = game;
        drawHangmanGame(game);
      }

      function drawHangmanGame(game) {
        const maskedWord = game.word.split("").map(function (letter) {
          return game.guessedLetters.indexOf(letter) === -1 ? "_" : letter;
        }).join(" ");
        const guessedLetters = game.guessedLetters.length ? game.guessedLetters.join(" ") : "AUCUNE";
        const lines = [
          "PENDU  ERREURS " + game.mistakes + "/" + game.maxMistakes,
          hangmanStages[game.mistakes].join("\n"),
          "MOT : " + maskedWord,
          "LETTRES : " + guessedLetters
        ];
        game.board.textContent = lines.join("\n");
        game.board.setAttribute("aria-label", "Pendu, mot " + maskedWord + ", " + game.mistakes + " erreur(s) sur " + game.maxMistakes);
      }

      function guessHangmanLetter(args) {
        const game = activeGame;
        const letter = args.length === 1
          ? args[0].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase()
          : "";
        if (!game || game.type !== "hangman") {
          appendLine("Aucune partie de pendu. Lancez hangman.run dans ~/games/arcade.", "info");
          return;
        }
        if (!/^[A-Z]$/.test(letter)) {
          appendLine("Utilisation : guess LETTRE (une seule lettre)", "error");
          return;
        }
        if (game.guessedLetters.indexOf(letter) !== -1) {
          appendLine("Lettre déjà proposée : " + letter + ".", "info");
          return;
        }

        game.guessedLetters.push(letter);
        if (game.word.indexOf(letter) === -1) game.mistakes++;
        drawHangmanGame(game);

        if (game.word.split("").every(function (character) {
          return game.guessedLetters.indexOf(character) !== -1;
        })) {
          finishArcadeGame(game, "Gagné ! Le mot était " + game.word + ". Le pendu garde le silence.", "success");
        } else if (game.mistakes >= game.maxMistakes) {
          finishArcadeGame(game, "Partie perdue. Le mot était " + game.word + ". La machine retient sa respiration.", "error");
        } else if (game.word.indexOf(letter) !== -1) {
          appendLine("Bonne lettre : " + letter + ".", "success");
        } else {
          appendLine("Pas de " + letter + ". Erreur " + game.mistakes + "/" + game.maxMistakes + ".", "info");
        }
      }

      function startSnakeGame() {
        const game = {
          type: "snake",
          width: 20,
          height: 12,
          snake: [{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }],
          direction: { x: 1, y: 0 },
          nextDirection: { x: 1, y: 0 },
          score: 0,
          paused: false,
          timer: null,
          board: createArcadeBoard("Snake, grille de jeu")
        };
        activeGame = game;
        placeSnakeFood(game);
        drawSnakeGame(game);
        scheduleSnakeTick(game);
        appendLine("SNAKE — flèches ou WASD pour tourner, P pour pause, Échap pour quitter.", "info");
      }

      function scheduleSnakeTick(game) {
        if (game.timer) window.clearInterval(game.timer);
        game.timer = window.setInterval(function () { advanceSnakeGame(game); }, 160);
      }

      function placeSnakeFood(game) {
        const occupiedCells = new Set(game.snake.map(function (part) {
          return part.y * game.width + part.x;
        }));
        const freeCellCount = game.width * game.height - occupiedCells.size;
        if (!freeCellCount) {
          game.food = null;
          return;
        }
        let selected = Math.floor(Math.random() * freeCellCount);
        for (let y = 0; y < game.height; y++) {
          for (let x = 0; x < game.width; x++) {
            if (occupiedCells.has(y * game.width + x)) continue;
            if (selected === 0) {
              game.food = { x: x, y: y };
              return;
            }
            selected--;
          }
        }
      }

      function drawSnakeGame(game) {
        const grid = Array.from({ length: game.height }, function () {
          return Array(game.width).fill(" ");
        });
        if (game.food) grid[game.food.y][game.food.x] = "*";
        game.snake.forEach(function (part, index) {
          grid[part.y][part.x] = index === 0 ? "@" : "o";
        });
        const border = "+" + "-".repeat(game.width) + "+";
        const lines = ["SNAKE  SCORE " + game.score + (game.paused ? "  [PAUSE]" : ""), border];
        grid.forEach(function (row) { lines.push("|" + row.join("") + "|"); });
        lines.push(border);
        game.board.textContent = lines.join("\n");
        game.board.setAttribute("aria-label", "Snake, score " + game.score + (game.paused ? ", en pause" : ""));
      }

      function advanceSnakeGame(game) {
        if (activeGame !== game || game.paused) return;
        game.direction = game.nextDirection;
        const head = game.snake[0];
        const nextHead = { x: head.x + game.direction.x, y: head.y + game.direction.y };
        const eating = game.food && nextHead.x === game.food.x && nextHead.y === game.food.y;
        const body = eating ? game.snake : game.snake.slice(0, -1);
        const hitBody = body.some(function (part) { return part.x === nextHead.x && part.y === nextHead.y; });
        if (nextHead.x < 0 || nextHead.x >= game.width || nextHead.y < 0 || nextHead.y >= game.height || hitBody) {
          finishArcadeGame(game, randomItem([
            "Collision. Le serpent va déposer une réclamation auprès du mur.",
            "Fin de partie. Le serpent accuse le clavier.",
            "Le serpent s'est arrêté. Il avait un rendez-vous avec le pixel."
          ]), "info");
          return;
        }

        game.snake.unshift(nextHead);
        if (eating) {
          game.score++;
          updateRecord(game);
          placeSnakeFood(game);
          if (!game.food) {
            finishArcadeGame(game, "Grille nettoyée. Le serpent réclame maintenant un appartement plus grand.", "success");
            return;
          }
        } else game.snake.pop();
        drawSnakeGame(game);
      }

      const tetrisShapes = [
        [[1, 1, 1, 1]],
        [[1, 1], [1, 1]],
        [[0, 1, 0], [1, 1, 1]],
        [[1, 0, 0], [1, 1, 1]],
        [[0, 0, 1], [1, 1, 1]],
        [[0, 1, 1], [1, 1, 0]],
        [[1, 1, 0], [0, 1, 1]]
      ];

      function startTetrisGame() {
        const game = {
          type: "tetris",
          width: 10,
          height: 18,
          grid: Array.from({ length: 18 }, function () { return Array(10).fill(0); }),
          score: 0,
          cleared: 0,
          paused: false,
          timer: null,
          board: createArcadeBoard("Tetris, grille de jeu")
        };
        activeGame = game;
        spawnTetrisPiece(game);
        if (activeGame !== game) return;
        drawTetrisGame(game);
        game.timer = window.setInterval(function () { advanceTetrisGame(game); }, 460);
        appendLine("TETRIS — flèches gauche/droite, bas pour descendre, haut pour tourner, espace pour lâcher; .. indique la position d'atterrissage, P pause, Échap quitter.", "info");
        appendLine(randomItem([
          "Les blocs ont rendez-vous en bas. Ils sont rarement à l'heure.",
          "La ligne parfaite existe. Le prochain bloc ne le sait pas encore.",
          "Le rangement est un art. La machine préfère la gravité."
        ]), "info");
      }

      function canPlaceTetrisPiece(game, shape, x, y) {
        for (let row = 0; row < shape.length; row++) {
          for (let column = 0; column < shape[row].length; column++) {
            if (!shape[row][column]) continue;
            const boardX = x + column;
            const boardY = y + row;
            if (boardX < 0 || boardX >= game.width || boardY >= game.height) return false;
            if (boardY >= 0 && game.grid[boardY][boardX]) return false;
          }
        }
        return true;
      }

      function spawnTetrisPiece(game) {
        const shape = randomItem(tetrisShapes).map(function (row) { return row.slice(); });
        const piece = { shape: shape, x: Math.floor((game.width - shape[0].length) / 2), y: 0 };
        if (!canPlaceTetrisPiece(game, piece.shape, piece.x, piece.y)) {
          finishArcadeGame(game, "Plus de place. Les blocs ont officiellement gagné l'entretien d'embauche.", "info");
          return;
        }
        game.piece = piece;
      }

      function drawTetrisGame(game) {
        const visibleGrid = game.grid.map(function (row) { return row.slice(); });
        if (game.piece) {
          let ghostY = game.piece.y;
          while (canPlaceTetrisPiece(game, game.piece.shape, game.piece.x, ghostY + 1)) ghostY++;
          game.piece.shape.forEach(function (row, rowIndex) {
            row.forEach(function (cell, columnIndex) {
              const x = game.piece.x + columnIndex;
              const y = ghostY + rowIndex;
              if (cell && y >= 0 && y < game.height && x >= 0 && x < game.width && visibleGrid[y][x] === 0) {
                visibleGrid[y][x] = 2;
              }
            });
          });
          game.piece.shape.forEach(function (row, rowIndex) {
            row.forEach(function (cell, columnIndex) {
              const x = game.piece.x + columnIndex;
              const y = game.piece.y + rowIndex;
              if (cell && y >= 0 && y < game.height && x >= 0 && x < game.width) visibleGrid[y][x] = 1;
            });
          });
        }
        const lines = ["TETRIS  SCORE " + game.score + "  LIGNES " + game.cleared + (game.paused ? "  [PAUSE]" : "")];
        lines.push("+" + "--".repeat(game.width) + "+");
        visibleGrid.forEach(function (row) {
          lines.push("|" + row.map(function (cell) {
            return cell === 1 ? "[]" : cell === 2 ? ".." : "  ";
          }).join("") + "|");
        });
        lines.push("+" + "--".repeat(game.width) + "+");
        game.board.textContent = lines.join("\n");
        game.board.setAttribute("aria-label", "Tetris, score " + game.score + ", lignes " + game.cleared + (game.paused ? ", en pause" : ""));
      }

      function rotateTetrisPiece(shape) {
        return shape[0].map(function (_, columnIndex) {
          return shape.map(function (row) { return row[columnIndex]; }).reverse();
        });
      }

      function lockTetrisPiece(game) {
        game.piece.shape.forEach(function (row, rowIndex) {
          row.forEach(function (cell, columnIndex) {
            if (cell) game.grid[game.piece.y + rowIndex][game.piece.x + columnIndex] = 1;
          });
        });
        let removed = 0;
        for (let row = game.height - 1; row >= 0;) {
          if (game.grid[row].every(Boolean)) {
            game.grid.splice(row, 1);
            game.grid.unshift(Array(game.width).fill(0));
            removed++;
          } else row--;
        }
        game.cleared += removed;
        game.score += removed * 100;
        updateRecord(game);
        spawnTetrisPiece(game);
        if (activeGame === game) drawTetrisGame(game);
      }

      function advanceTetrisGame(game) {
        if (activeGame !== game || game.paused) return;
        if (canPlaceTetrisPiece(game, game.piece.shape, game.piece.x, game.piece.y + 1)) {
          game.piece.y++;
          drawTetrisGame(game);
        } else lockTetrisPiece(game);
      }

      function moveTetrisPiece(game, dx, dy) {
        if (canPlaceTetrisPiece(game, game.piece.shape, game.piece.x + dx, game.piece.y + dy)) {
          game.piece.x += dx;
          game.piece.y += dy;
          drawTetrisGame(game);
          return true;
        }
        return false;
      }

      function handleArcadeKey(event) {
        if (!activeGame) return false;
        const game = activeGame;
        if (game.type === "pongSetup") {
          if (event.key !== "Escape") return false;
          event.preventDefault();
          activeGame = null;
          appendLine("Choix de difficulté annulé.", "info");
          return true;
        }
        if (game.type === "minesweeper") {
          if (event.key !== "Escape") return false;
          event.preventDefault();
          finishArcadeGame(game, "Partie de démineur quittée. Les mines restent à leur place.", "info");
          return true;
        }
        if (game.type === "hangman") {
          if (event.key !== "Escape") return false;
          event.preventDefault();
          finishArcadeGame(game, "Partie de pendu quittée. Le mot reste dans les archives.", "info");
          return true;
        }
        if (game.type !== "snake" && game.type !== "tetris" && game.type !== "pong") return false;
        const key = event.key.toLowerCase();
        if (event.key === "Escape") {
          event.preventDefault();
          finishArcadeGame(game, "Partie quittée. Les pixels vous souhaitent bonne continuation.", "info");
          return true;
        }
        if (key === "p" || (game.type === "pong" && event.code === "Space")) {
          event.preventDefault();
          game.paused = !game.paused;
          drawArcadeGame(game);
          return true;
        }

        if (game.paused) {
          const movementKeys = game.type === "pong"
            ? ["arrowup", "arrowdown", "w", "s"]
            : ["arrowleft", "arrowright", "arrowdown", "arrowup", " ", "w", "a", "s", "d"];
          if (movementKeys.indexOf(key) !== -1) {
            event.preventDefault();
            return true;
          }
          return false;
        }

        if (game.type === "pong") {
          if (key === "arrowup" || key === "w") {
            event.preventDefault();
            game.playerY = Math.max(1, game.playerY - 1);
            drawPongGame(game);
            return true;
          }
          if (key === "arrowdown" || key === "s") {
            event.preventDefault();
            game.playerY = Math.min(game.height - game.paddleHeight - 1, game.playerY + 1);
            drawPongGame(game);
            return true;
          }
          return false;
        }

        if (game.type === "snake") {
          const directions = {
            arrowup: { x: 0, y: -1 }, w: { x: 0, y: -1 },
            arrowdown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
            arrowleft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
            arrowright: { x: 1, y: 0 }, d: { x: 1, y: 0 }
          };
          const direction = directions[key];
          if (!direction) return false;
          event.preventDefault();
          const current = game.direction;
          if (!event.repeat &&
              (direction.x !== current.x || direction.y !== current.y) &&
              (direction.x !== -current.x || direction.y !== -current.y)) {
            game.nextDirection = direction;
            advanceSnakeGame(game);
            if (activeGame === game) scheduleSnakeTick(game);
          }
          return true;
        }

        if (event.key === "ArrowLeft") moveTetrisPiece(game, -1, 0);
        else if (event.key === "ArrowRight") moveTetrisPiece(game, 1, 0);
        else if (event.key === "ArrowDown") {
          if (!moveTetrisPiece(game, 0, 1)) lockTetrisPiece(game);
        } else if (event.key === "ArrowUp") {
          const rotated = rotateTetrisPiece(game.piece.shape);
          const offsets = [0, -1, 1, -2, 2];
          const offset = offsets.filter(function (value) {
            return canPlaceTetrisPiece(game, rotated, game.piece.x + value, game.piece.y);
          })[0];
          if (offset !== undefined) {
            game.piece.shape = rotated;
            game.piece.x += offset;
            drawTetrisGame(game);
          }
        } else if (event.code === "Space") {
          while (canPlaceTetrisPiece(game, game.piece.shape, game.piece.x, game.piece.y + 1)) {
            game.piece.y++;
          }
          drawTetrisGame(game);
          lockTetrisPiece(game);
        } else return false;
        event.preventDefault();
        return true;
      }

      function drawArcadeGame(game) {
        if (game.type === "snake") drawSnakeGame(game);
        else if (game.type === "tetris") drawTetrisGame(game);
        else if (game.type === "pong") drawPongGame(game);
      }

      function startMinesweeperGame(difficulty) {
        const levels = [
          { width: 8, height: 8, mineCount: 10 },
          { width: 12, height: 12, mineCount: 25 },
          { width: 16, height: 16, mineCount: 50 }
        ];
        const level = levels[difficulty - 1];
        const game = {
          type: "minesweeper",
          width: level.width,
          height: level.height,
          mineCount: level.mineCount,
          cells: Array.from({ length: level.height }, function () {
            return Array.from({ length: level.width }, function () {
              return { mine: false, revealed: false, flagged: false, adjacent: 0 };
            });
          }),
          initialized: false,
          revealedSafe: 0,
          board: createArcadeBoard("Démineur, grille de " + level.width + " cases sur " + level.height),
          instructions: null
        };
        activeGame = game;
        drawMinesweeperGame(game);
        game.instructions = appendLine("DÉMINEUR — niveau " + difficulty + "/3. guess CASE ouvre une case; flag CASE pose ou retire un drapeau; man COMMANDE affiche l'aide. Échap quitte.\n" +
          "Pour changer de niveau : Échap puis minesweeper.run 1 à 3 (niveau 1 par défaut).\n" + randomItem([
          "Le sol est parfaitement sûr, à quelques détails près.",
          "La machine a caché les mines. Elle refuse de vous donner un plan.",
          "Ces drapeaux ne garantissent pas une partie de golf tranquille."
        ]), "info");
      }

      function drawMinesweeperGame(game) {
        const flags = game.cells.reduce(function (total, row) {
          return total + row.filter(function (cell) { return cell.flagged; }).length;
        }, 0);
        const lines = [
          "DÉMINEUR  MINES " + game.mineCount + "  DRAPEAUX " + flags + "  SÛRES " + game.revealedSafe + "/" + (game.width * game.height - game.mineCount),
          "     " + Array.from({ length: game.width }, function (_, x) {
            return String.fromCharCode(65 + x);
          }).join(" "),
          "   +" + "-".repeat(game.width * 2 + 3) + "+"
        ];
        game.cells.forEach(function (row, y) {
          const marks = row.map(function (cell) {
            if (cell.flagged) return "F";
            if (!cell.revealed) return "#";
            if (cell.mine) return "*";
            return cell.adjacent ? String(cell.adjacent) : ".";
          });
          lines.push(String(y + 1).padStart(2, " ") + " | " + marks.join(" ") + " |");
        });
        lines.push("   +" + "-".repeat(game.width * 2 + 3) + "+");
        game.board.textContent = lines.join("\n");
        game.board.setAttribute("aria-label", "Démineur, grille de " + game.width + " sur " + game.height +
          ", " + game.revealedSafe + " cases sûres révélées et " + flags + " drapeaux");
      }

      function initializeMinesweeper(game, safeX, safeY) {
        const candidates = [];
        for (let y = 0; y < game.height; y++) {
          for (let x = 0; x < game.width; x++) {
            if (Math.abs(x - safeX) <= 1 && Math.abs(y - safeY) <= 1) continue;
            candidates.push({ x: x, y: y });
          }
        }
        for (let i = 0; i < game.mineCount; i++) {
          const index = Math.floor(Math.random() * candidates.length);
          const position = candidates.splice(index, 1)[0];
          game.cells[position.y][position.x].mine = true;
        }
        for (let y = 0; y < game.height; y++) {
          for (let x = 0; x < game.width; x++) {
            const cell = game.cells[y][x];
            if (cell.mine) continue;
            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                const neighbor = game.cells[y + dy] && game.cells[y + dy][x + dx];
                if (neighbor && neighbor.mine) cell.adjacent++;
              }
            }
          }
        }
        game.initialized = true;
      }

      function getMinesweeperCoordinate(game, args) {
        const match = args.length === 1 ? /^([A-Z])([1-9]\d*)$/i.exec(args[0]) : null;
        const x = match ? match[1].toUpperCase().charCodeAt(0) - 65 : -1;
        const y = match ? Number(match[2]) - 1 : -1;
        if (x < 0 || x >= game.width || y < 0 || y >= game.height) {
          appendLine("Coordonnée invalide. Utilisez une case de A1 à " +
            String.fromCharCode(64 + game.width) + game.height + ", par exemple guess B3.", "error");
          return null;
        }
        return { x: x, y: y };
      }

      function revealMinesweeperCell(args) {
        if (!activeGame || activeGame.type !== "minesweeper") {
          appendLine("Aucune partie de démineur. Lancez minesweeper.run dans ~/games/arcade.", "info");
          return;
        }
        const game = activeGame;
        const position = getMinesweeperCoordinate(game, args);
        if (!position) return;
        const selected = game.cells[position.y][position.x];
        if (selected.flagged || selected.revealed) {
          appendLine(selected.flagged ? "Cette case porte un drapeau; retirez-le avant de l'ouvrir." : "Cette case est déjà ouverte.", "info");
          return;
        }
        if (!game.initialized) initializeMinesweeper(game, position.x, position.y);
        if (selected.mine) {
          game.cells.forEach(function (row) {
            row.forEach(function (cell) { if (cell.mine) cell.revealed = true; });
          });
          drawMinesweeperGame(game);
          finishArcadeGame(game, "BOUM — mine déclenchée en " + args[0].toUpperCase() + ". Relancez minesweeper.run pour recommencer.", "error");
          return;
        }

        const pending = [position];
        const visited = new Set();
        while (pending.length) {
          const current = pending.pop();
          const key = current.y * game.width + current.x;
          const cell = game.cells[current.y][current.x];
          if (visited.has(key) || cell.flagged || cell.revealed || cell.mine) continue;
          visited.add(key);
          cell.revealed = true;
          game.revealedSafe++;
          if (cell.adjacent === 0) {
            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                const x = current.x + dx;
                const y = current.y + dy;
                if (x >= 0 && x < game.width && y >= 0 && y < game.height) pending.push({ x: x, y: y });
              }
            }
          }
        }
        if (game.revealedSafe === game.width * game.height - game.mineCount) {
          game.cells.forEach(function (row) {
            row.forEach(function (cell) { if (cell.mine) cell.flagged = true; });
          });
          drawMinesweeperGame(game);
          finishArcadeGame(game, "Grille neutralisée. Aucune mine n'a été réveillée.", "success");
          return;
        }
        drawMinesweeperGame(game);
      }

      function toggleMinesweeperFlag(args) {
        if (!activeGame || activeGame.type !== "minesweeper") {
          appendLine("Aucune partie de démineur. Lancez minesweeper.run dans ~/games/arcade.", "info");
          return;
        }
        const game = activeGame;
        const position = getMinesweeperCoordinate(game, args);
        if (!position) return;
        if (!game.initialized) {
          appendLine("Ouvrez d'abord une case avec guess; les drapeaux seront disponibles ensuite.", "info");
          return;
        }
        const cell = game.cells[position.y][position.x];
        if (cell.revealed) {
          appendLine("Impossible de marquer une case déjà ouverte.", "info");
          return;
        }
        const flagCount = game.cells.reduce(function (total, row) {
          return total + row.filter(function (item) { return item.flagged; }).length;
        }, 0);
        if (!cell.flagged && flagCount >= game.mineCount) {
          appendLine("Vous n'avez plus de drapeaux disponibles.", "error");
          return;
        }
        cell.flagged = !cell.flagged;
        drawMinesweeperGame(game);
      }

      function startPongGame() {
        activeGame = { type: "pongSetup" };
        appendLine("PONG — choisissez la difficulté du bot de 1 à 5 : 1 débutant, 2 facile, 3 standard, 4 rapide, 5 expert. Utilisez guess NOMBRE; Échap annule.", "info");
        appendLine(randomItem([
          "Le processeur a déjà réservé la meilleure raquette.",
          "L'adversaire s'échauffe en calculant des carrés.",
          "Le filet est virtuel. La mauvaise foi reste bien réelle."
        ]), "info");
      }

      function startPongMatch(difficulty) {
        const game = {
          type: "pong",
          width: 36,
          height: 14,
          paddleHeight: 3,
          difficulty: difficulty,
          opponentReactionTicks: [0, 6, 4, 3, 2, 1][difficulty],
          opponentStepSize: [0, 1, 1, 2, 2, 1][difficulty],
          ballMoveInterval: 3,
          ballSpeedupTicks: 0,
          playerY: 5,
          opponentY: 5,
          score: 0,
          opponentScore: 0,
          tick: 0,
          paused: false,
          timer: null,
          board: createArcadeBoard("Pong, partie contre le processeur")
        };
        activeGame = game;
        resetPongBall(game, Math.random() < 0.5 ? -1 : 1);
        drawPongGame(game);
        game.timer = window.setInterval(function () { advancePongGame(game); }, 90);
        appendLine("PONG — difficulté " + difficulty + "/5. La balle accélère par paliers (VIT 1/3 à 3/3), puis repart à 1/3 à chaque service. Flèches haut/bas ou W/S, P ou Espace pour pause, Échap pour quitter. Premier à 5.", "info");
      }

      function resetPongBall(game, direction) {
        game.ballMoveInterval = 3;
        game.ballSpeedupTicks = 0;
        game.ballMoveCooldown = game.ballMoveInterval;
        game.ball = {
          x: Math.floor(game.width / 2),
          y: Math.floor(game.height / 2),
          dx: direction,
          dy: Math.random() < 0.5 ? -1 : 1
        };
      }

      function drawPongGame(game) {
        const lines = [
          "PONG " + game.difficulty + "/5  VIT " + (4 - game.ballMoveInterval) + "/3   VOUS " + game.score + "  :  ORDINATEUR " + game.opponentScore + (game.paused ? "  [PAUSE]" : ""),
          "+" + "-".repeat(game.width) + "+"
        ];
        for (let y = 0; y < game.height; y++) {
          const row = Array(game.width).fill(" ");
          row[Math.floor(game.width / 2)] = ":";
          if (y >= game.playerY && y < game.playerY + game.paddleHeight) row[1] = "|";
          if (y >= game.opponentY && y < game.opponentY + game.paddleHeight) row[game.width - 2] = "|";
          if (game.ball.y === y) row[game.ball.x] = "O";
          lines.push("|" + row.join("") + "|");
        }
        lines.push("+" + "-".repeat(game.width) + "+");
        game.board.textContent = lines.join("\n");
        game.board.setAttribute("aria-label", "Pong, vous " + game.score + ", ordinateur " + game.opponentScore + (game.paused ? ", en pause" : ""));
      }

      function advancePongGame(game) {
        if (activeGame !== game || game.paused) return;
        game.tick++;
        if (game.tick % game.opponentReactionTicks === 0) {
          for (let step = 0; step < game.opponentStepSize; step++) {
            const opponentCenter = game.opponentY + Math.floor(game.paddleHeight / 2);
            if (opponentCenter < game.ball.y) game.opponentY = Math.min(game.height - game.paddleHeight - 1, game.opponentY + 1);
            else if (opponentCenter > game.ball.y) game.opponentY = Math.max(1, game.opponentY - 1);
            else break;
          }
        }

        if (game.ballMoveInterval > 1) {
          game.ballSpeedupTicks++;
          if (game.ballSpeedupTicks >= 60) {
            game.ballMoveInterval--;
            game.ballMoveCooldown = Math.min(game.ballMoveCooldown, game.ballMoveInterval);
            game.ballSpeedupTicks = 0;
          }
        }
        game.ballMoveCooldown--;
        if (game.ballMoveCooldown > 0) {
          drawPongGame(game);
          return;
        }
        game.ballMoveCooldown = game.ballMoveInterval;

        const ball = game.ball;
        let nextY = ball.y + ball.dy;
        if (nextY < 0 || nextY >= game.height) {
          ball.dy *= -1;
          nextY = ball.y + ball.dy;
        }
        let nextX = ball.x + ball.dx;
        if (ball.dx < 0 && nextX === 1 && nextY >= game.playerY && nextY < game.playerY + game.paddleHeight) {
          ball.dx = 1;
          ball.dy = Math.sign(nextY - (game.playerY + 1)) || (Math.random() < 0.5 ? -1 : 1);
          nextX = 2;
        } else if (ball.dx > 0 && nextX === game.width - 2 && nextY >= game.opponentY && nextY < game.opponentY + game.paddleHeight) {
          ball.dx = -1;
          ball.dy = Math.sign(nextY - (game.opponentY + 1)) || (Math.random() < 0.5 ? -1 : 1);
          nextX = game.width - 3;
        }
        ball.x = nextX;
        ball.y = nextY;
        if (ball.x < 1) {
          game.opponentScore++;
          if (game.opponentScore >= 5) {
            drawPongGame(game);
            finishArcadeGame(game, "Le processeur remporte le match. Il demande une revanche en mode silencieux.", "info");
            return;
          }
          resetPongBall(game, 1);
        } else if (ball.x > game.width - 2) {
          game.score++;
          updateRecord(game);
          if (game.score >= 5) {
            drawPongGame(game);
            finishArcadeGame(game, "Victoire ! Le processeur réclame une mise à jour.", "success");
            return;
          }
          resetPongBall(game, -1);
        }
        drawPongGame(game);
      }

      function resetTerminalColor() {
        terminalColorProperties.forEach(function (name) { workstation.style.removeProperty(name); });
        workstation.classList.remove("has-custom-color");
        terminalColor = "défaut";
      }

      function setTerminalColor(hex, label) {
        const rgb = [1, 3, 5].map(function (index) {
          return parseInt(hex.slice(index, index + 2), 16);
        });
        function mix(target, amount) {
          return "rgb(" + rgb.map(function (channel) {
            return Math.round(channel + (target - channel) * amount);
          }).join(", ") + ")";
        }
        const values = {
          "--text": hex,
          "--bright": mix(255, .28),
          "--green": hex,
          "--dim": mix(0, .35),
          "--line": mix(0, .72),
          "--amber": hex,
          "--error": hex,
          "--crt-text": hex,
          "--crt-board": mix(255, .28),
          "--color-glow": "rgba(" + rgb.join(", ") + ", .12)",
          "--color-glow-strong": "rgba(" + rgb.join(", ") + ", .55)",
          "--bar-bg": mix(0, .9),
          "--action-active-bg": mix(0, .88),
          "--scrollbar-color": mix(0, .62)
        };
        Object.keys(values).forEach(function (name) { workstation.style.setProperty(name, values[name]); });
        workstation.classList.add("has-custom-color");
        terminalColor = label;
      }

      const handlers = {
        save: function (args) {
          if (!args.length || (args.length === 1 && args[0] === "status")) {
            appendLine(saveBlocked ? "Sauvegarde bloquée : données inaccessibles ou invalides."
              : saveErrorReported ? "Dernière sauvegarde échouée ; les modifications peuvent ne pas être conservées."
                : "Sauvegarde automatique locale active.", saveBlocked || saveErrorReported ? "error" : "info");
          } else if (args.length === 1 && args[0] === "now") {
            if (saveProgress(true)) appendLine("Sauvegarde enregistrée.", "success");
            else if (saveBlocked) appendLine("Sauvegarde bloquée ; les données existantes sont préservées.", "error");
          } else if (args.length === 2 && args[0] === "delete" && args[1] === "confirm") {
            if (saveBlocked) {
              appendLine("Suppression impossible : les records ne peuvent pas être récupérés. Utilisez « save delete all confirm » pour tout effacer.", "error");
              return;
            }
            const freshDisk = createVirtualDisk();
            try {
              localStorage.setItem(saveKey, JSON.stringify({
                version: 1, storyVersion: 5, disk: freshDisk, archiveDiscovered: false, relayDiscovered: false,
                frequenciesDiscovered: false, stationUnlocked: false, stationRoom: "office",
                stationTapeHeard: false, stationDoorOpened: false, archiveVoiceCount: 0,
                sound: true, crt: false, color: "défaut", history: [], scores: scores
              }));
              saveErrorReported = false;
              savedSound = true;
              savedCrt = false;
            } catch (error) {
              appendLine("Suppression impossible : " + error.message, "error");
              return;
            }
            resetSession(true, freshDisk);
            appendLine("Progression réinitialisée ; records conservés.", "success");
          } else if (args.length === 3 && args[0] === "delete" && args[1] === "game" && args[2] === "confirm") {
            if (saveBlocked) {
              appendLine("Suppression impossible : sauvegarde bloquée.", "error");
              return;
            }
            const previousScores = scores;
            scores = { snake: 0, tetris: 0, pong: 0 };
            if (saveProgress(true)) appendLine("Records des jeux supprimés ; progression conservée.", "success");
            else scores = previousScores;
          } else if (args.length === 3 && args[0] === "delete" && args[1] === "all" && args[2] === "confirm") {
            try {
              localStorage.removeItem(saveKey);
            } catch (error) {
              appendLine("Suppression impossible : " + error.message, "error");
              return;
            }
            saveBlocked = false;
            saveErrorReported = false;
            scores = { snake: 0, tetris: 0, pong: 0 };
            savedSound = true;
            savedCrt = false;
            resetSession(true);
            appendLine("Progression et records supprimés.", "success");
          } else {
            appendLine("Utilisation : save [status|now|delete confirm|delete game confirm|delete all confirm].", "info");
          }
        },
        explore: function (args) {
          if (args.length) { appendLine("Utilisation : explore", "error"); return; }
          openStationExplorer();
        },
        scores: function (args) {
          if (args.length) { appendLine("Utilisation : scores", "error"); return; }
          appendLines(["RECORDS", "Snake : " + scores.snake, "Tetris : " + scores.tetris, "Pong : " + scores.pong]);
        },
        help: function (args) { showHelp(args[0]); },
        man: function (args) { args[0] ? manual(args[0]) : appendLine("Utilisation : man COMMANDE", "error"); },
        about: function () {
          appendLine("VESPER — une console rétro interactive dans votre navigateur.", "success");
          appendLine("Explorez un terminal et ses fichiers virtuels, des jeux et un écran CRT avec effets sonores.");
          const projectUrl = "https://github.com/Veiyper/Web-Console";
          appendLine("Projet GitHub : ").appendChild(createExternalLink(projectUrl, projectUrl));
        },
        ls: function (args) { listDirectory(args); },
        cd: function (args) {
          const next = !args[0] ? [] : args[0] === "-" ? previousPath.slice() : resolvePath(args[0]);
          const node = getNode(next);
          if (!node || node.type !== "directory") {
            appendLine("cd: dossier introuvable : " + args[0], "error");
            if (!node && next.length === 1 && next[0] === "sillage") {
              appendLine("Les noms des dossiers cachés commencent par un point.", "info");
            }
            return;
          }
          previousPath = currentPath.slice();
          currentPath = next;
          updatePrompt();
        },
        pwd: function (args) {
          appendLine(args.indexOf("-P") !== -1
            ? "/home/guest" + (currentPath.length ? "/" + currentPath.join("/") : "")
            : formatPath(currentPath));
        },
        tree: function (args) {
          const target = args.filter(function (arg) { return arg.charAt(0) !== "-"; })[0];
          const path = target ? resolvePath(target) : currentPath.slice();
          const node = getNode(path);
          if (!node) { appendLine("tree: chemin introuvable.", "error"); return; }
          appendLine(formatPath(path));
          if (node.type !== "directory") return;
          const lines = [];
          printTree(node, "", "", args.indexOf("-a") !== -1, lines);
          appendLines(lines);
        },
        find: function (args) {
          const nameIndex = args.indexOf("-name");
          const pathArg = args.filter(function (arg, index) {
            return index !== nameIndex && index !== nameIndex + 1 && arg.charAt(0) !== "-";
          })[0] || ".";
          const pattern = nameIndex !== -1 && args[nameIndex + 1] ? args[nameIndex + 1] : "*";
          const path = resolvePath(pathArg);
          const node = getNode(path);
          if (!node) { appendLine("find: chemin introuvable : " + pathArg, "error"); return; }
          const results = [];
          const matcher = wildcardPattern(pattern);
          if (node.type === "directory") collectFindResults(node, path, matcher, results);
          else if (matcher.test(path[path.length - 1])) results.push(formatPath(path));
          if (results.length) appendLines(results);
          else appendLine("Aucun résultat pour « " + pattern + " ».", "info");
        },
        cat: function (args) {
          if (!args.length) { appendLine("Utilisation : cat FICHIER...", "error"); return; }
          appendFileContents(args);
        },
        less: function (args) {
          if (!args.length) { appendLine("Utilisation : less FICHIER", "error"); return; }
          appendFileContents(args);
          appendLine("[fin du fichier]", "info");
        },
        head: function (args) { showFileSlice(args, false); },
        tail: function (args) { showFileSlice(args, true); },
        grep: function (args) {
          const ignoreCase = args.some(function (arg) { return arg.charAt(0) === "-" && arg.indexOf("i") !== -1; });
          const numbered = args.some(function (arg) { return arg.charAt(0) === "-" && arg.indexOf("n") !== -1; });
          const values = args.filter(function (arg) { return arg.charAt(0) !== "-"; });
          if (values.length < 2) { appendLine("Utilisation : grep [-in] TEXTE FICHIER", "error"); return; }
          const needle = ignoreCase ? values[0].toLowerCase() : values[0];
          const content = readFile(resolvePath(values[1]), values[1]);
          if (content === null) return;
          const matches = [];
          content.split("\n").forEach(function (line, index) {
            const haystack = ignoreCase ? line.toLowerCase() : line;
            if (haystack.indexOf(needle) !== -1) {
              matches.push((numbered ? (index + 1) + ":" : "") + line);
            }
          });
          if (matches.length) appendLines(matches);
          else appendLine("Aucune correspondance.", "info");
        },
        wc: function (args) {
          if (!args.length) { appendLine("Utilisation : wc FICHIER...", "error"); return; }
          args.forEach(function (name) {
            const content = readFile(resolvePath(name), name);
            if (content === null) return;
            const lines = content ? content.split("\n").length : 0;
            const words = content.trim() ? content.trim().split(/\s+/).length : 0;
            appendLine(String(lines).padStart(5, " ") + String(words).padStart(7, " ") + String(content.length).padStart(7, " ") + "  " + name);
          });
        },
        stat: function (args) {
          if (!args[0]) { appendLine("Utilisation : stat CHEMIN", "error"); return; }
          const path = resolvePath(args[0]);
          const node = getNode(path);
          if (!node) { appendLine("stat: chemin introuvable : " + args[0], "error"); return; }
          appendLine("  Fichier : " + (path[path.length - 1] || "/"));
          appendLine("  Type    : " + node.type);
          appendLine("  Chemin  : /home/guest" + (path.length ? "/" + path.join("/") : ""));
          if (node.type === "file") appendLine("  Taille  : " + node.content.length + " octet(s)");
          if (node.modified) appendLine("  Modifié : " + node.modified.toLocaleString("fr-FR"));
        },
        touch: function (args) {
          if (!args.length) { appendLine("Utilisation : touch FICHIER", "error"); return; }
          args.forEach(function (name) {
            const error = writeVirtualFile(resolvePath(name), "");
            if (error) appendLine("touch: " + error, "error");
          });
        },
        mkdir: function (args) {
          const parents = args.indexOf("-p") !== -1;
          const paths = args.filter(function (arg) { return arg.charAt(0) !== "-"; });
          if (!paths.length) { appendLine("Utilisation : mkdir [-p] DOSSIER", "error"); return; }
          paths.forEach(function (name) {
            const path = resolvePath(name);
            if (isLockedStoryPath(path)) {
              appendLine("mkdir: dossier parent introuvable : " + name, "error");
              return;
            }
            if (parents) {
              let current = virtualDisk;
              for (const segment of path) {
                if (!current.children[segment]) current.children[segment] = directory({});
                current = current.children[segment];
                if (current.type !== "directory") break;
              }
              if (current.type !== "directory") appendLine("mkdir: impossible de créer " + name, "error");
            } else if (getNode(path)) appendLine("mkdir: existe déjà : " + name, "error");
            else {
              const parentInfo = getParent(path);
              const parent = getNode(parentInfo.path);
              if (!path.length || !parent || parent.type !== "directory") appendLine("mkdir: dossier parent introuvable : " + name, "error");
              else parent.children[parentInfo.name] = directory({});
            }
          });
        },
        rm: function (args) {
          const recursive = args.some(function (arg) { return arg.charAt(0) === "-" && arg.indexOf("r") !== -1; });
          const paths = args.filter(function (arg) { return arg.charAt(0) !== "-"; });
          if (!paths.length) { appendLine("Utilisation : rm [-r] CHEMIN", "error"); return; }
          paths.forEach(function (name) {
            const error = removeVirtualPath(resolvePath(name), recursive);
            if (error) appendLine("rm: " + error, "error");
          });
        },
        rmdir: function (args) {
          if (!args.length) { appendLine("Utilisation : rmdir DOSSIER", "error"); return; }
          args.forEach(function (name) {
            const path = resolvePath(name);
            const node = getNode(path);
            if (!path.length || !node || node.type !== "directory") appendLine("rmdir: dossier introuvable : " + name, "error");
            else if (Object.keys(node.children).length) appendLine("rmdir: dossier non vide : " + name, "error");
            else {
              const parentInfo = getParent(path);
              delete getNode(parentInfo.path).children[parentInfo.name];
            }
          });
        },
        echo: function (args) {
          if (args[0] === "-n") args.shift();
          appendLine(args.join(" "));
        },
        printf: function (args) {
          appendLine(args.join(" ").replace(/\\n/g, "\n").replace(/\\t/g, "\t"));
        },
        history: function (args) {
          if (args.indexOf("-c") !== -1) {
            history.length = 0;
            historyIndex = 0;
            appendLine("Historique effacé.", "info");
            return;
          }
          appendLines(history.map(function (entry, index) {
            return String(index + 1).padStart(3, " ") + "  " + entry;
          }));
        },
        clear: function () { clearTerminalOutput(); },
        whoami: function () { appendLine("guest"); },
        id: function () { appendLine("uid=1000(guest) gid=1000(guest) groupes=1000(guest),24(video),27(audio)"); },
        hostname: function () { appendLine("vesper"); },
        uname: function (args) {
          appendLine(args.indexOf("-a") !== -1
            ? "Vesper 4.27.91 phosphor x86_64 (session virtuelle)"
            : "Vesper");
        },
        date: function (args) {
          const now = new Date();
          appendLine(args.indexOf("--iso") !== -1 ? now.toISOString() : now.toLocaleString("fr-FR"));
        },
        cal: function (args) { showCalendar(args); },
        uptime: function () {
          const minutes = Math.floor((Date.now() - bootTime) / 60000);
          appendLine("up " + Math.floor(minutes / 60) + " h " + (minutes % 60) + " min, 1 utilisateur, charge moyenne : 0.04");
        },
        env: function () {
          appendLines(["USER=guest", "HOME=/home/guest", "SHELL=/bin/vesh", "TERM=vesper-80x25", "PATH=/bin:/games", "MOOD=late-night"]);
        },
        alias: function () {
          Object.keys(aliases).forEach(function (name) { appendLine("alias " + name + "='" + aliases[name] + "'"); });
        },
        pushd: function (args) {
          if (!args[0]) { appendLine("Utilisation : pushd DOSSIER", "error"); return; }
          const next = resolvePath(args[0]);
          const node = getNode(next);
          if (!node || node.type !== "directory") { appendLine("pushd: dossier introuvable : " + args[0], "error"); return; }
          directoryStack.push(currentPath.slice());
          currentPath = next;
          updatePrompt();
          appendLine(formatPath(currentPath) + "  " + formatPath(directoryStack[directoryStack.length - 1]));
        },
        popd: function () {
          if (!directoryStack.length) { appendLine("popd: la pile de dossiers est vide.", "error"); return; }
          currentPath = directoryStack.pop();
          updatePrompt();
          appendLine(formatPath(currentPath));
        },
        which: function (args) {
          if (!args[0]) { appendLine("Utilisation : which COMMANDE", "error"); return; }
          const name = aliases[args[0]] ? parseArguments(aliases[args[0]])[0] : args[0];
          if (commandNames.indexOf(name) !== -1) appendLine("/bin/" + name);
          else appendLine(args[0] + " : commande introuvable", "error");
        },
        ping: function (args) {
          const host = args[0] || "localhost";
          appendLine("PING " + host + " (127.0.0.1) : simulation locale, aucune requête réseau envoyée.", "info");
          appendLine("64 octets depuis " + host + " : temps=0.04 ms");
          appendLine("64 octets depuis " + host + " : temps=0.03 ms");
          appendLine("2 paquets simulés, 0 perdus.");
          appendLine(randomItem([
            "Le routeur a répondu. Il demande si vous avez vu son adaptateur secteur.",
            "Connexion stable. L'hôte semble aussi surpris que nous.",
            "Le réseau est local; les vacances, elles, restent inaccessibles."
          ]), "info");
        },
        weather: function () {
          const conditions = ["bruine de pixels", "brouillard magnétique", "éclaircies phosphorescentes", "pluie légère sur le toit"];
          appendLine("Météo du sous-sol : " + randomItem(conditions) + ".");
          appendLine(Math.random() < 0.1 ? "Il y avait du vent, ce soir-là. Je crois." : randomItem([
            "Température du terminal : 19 °C. Probabilité de café : élevée.",
            "Le vent souffle du ventilateur vers le dossier docs.",
            "Indice UV : nul. Le soleil n'a pas trouvé le sous-sol.",
            "Risque de précipitations : 80 %, surtout si vous renversez votre café."
          ]), "info");
        },
        guess: function (args) {
          if (activeGame && activeGame.type === "hangman") {
            guessHangmanLetter(args);
            return;
          }
          if (activeGame && activeGame.type === "minesweeper") {
            revealMinesweeperCell(args);
            return;
          }
          if (activeGame && activeGame.type === "cipher") {
            handlers.answer(args);
            return;
          }
          if (activeGame && activeGame.type === "echoes") {
            if (!args.length) {
              appendLine("Utilisation : guess N N N N (quatre numéros entre 1 et 4)", "error");
              return;
            }
            handlers.repeat(args);
            return;
          }
          if (!activeGame || activeGame.type !== "hotcold") {
            appendLine("Aucun jeu de devinettes en cours. Lancez un jeu dans ~/games.", "info");
            return;
          }
          const value = Number(args[0]);
          if (args.length !== 1 || !Number.isInteger(value) || value < 1 || value > 50) {
            appendLine("Proposez un entier entre 1 et 50 : guess NOMBRE", "error");
            return;
          }
          activeGame.attempts++;
          if (value === activeGame.target) {
            appendLine("Fréquence trouvée en " + activeGame.attempts + " tentative(s). Le ventilateur applaudit en silence.", "success");
            if (Math.random() < 0.1) appendLine("Cette fréquence ne devrait plus répondre. Enfin… bien joué !", "info");
            activeGame = null;
          } else if (activeGame.attempts >= 8) {
            appendLine("Mémoire saturée. La fréquence était " + activeGame.target + ". La machine prétend que c'était un test.", "info");
            activeGame = null;
          } else {
            const direction = value < activeGame.target ? "Trop bas." : "Trop haut.";
            const distance = Math.abs(value - activeGame.target);
            const temperature = distance <= 3 ? " Très chaud." : distance <= 9 ? " Ça chauffe." : " Le signal est froid.";
            appendLine(direction + temperature + " Essai " + activeGame.attempts + "/8.");
          }
        },
        answer: function (args) {
          if (!activeGame || activeGame.type !== "cipher") {
            appendLine("Aucun message à déchiffrer. Lancez cipher.run dans ~/games/arcade.", "info");
            return;
          }
          const answer = args.join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
          if (!answer) {
            appendLine("Utilisation : guess MOT", "error");
            return;
          }
          activeGame.attempts++;
          if (answer === activeGame.word.toLowerCase()) {
            appendLine("Déchiffré : " + activeGame.word + ". La machine retrouve un peu de confiance.", "success");
            activeGame = null;
          } else if (activeGame.attempts >= activeGame.maxAttempts) {
            appendLine("La mémoire s'efface. Le mot était « " + activeGame.word + " ». Même le ventilateur avait oublié.", "info");
            activeGame = null;
          } else {
            appendLine("Ce n'est pas le mot. Le signal résiste (" + activeGame.attempts + "/" + activeGame.maxAttempts + ").", "error");
          }
        },
        reveal: function (args) { revealMinesweeperCell(args); },
        flag: function (args) { toggleMinesweeperFlag(args); },
        tones: function (args) {
          if (!activeGame || activeGame.type !== "echoes") {
            appendLine("Lancez echoes.run dans ~/games/audio pour tester les tons.", "info");
            return;
          }
          if (args.length > 1 || (args.length === 1 && !/^[1-4]$/.test(args[0]))) {
            appendLine("Utilisation : tones [1-4]", "error");
            return;
          }
          const notes = args.length ? [Number(args[0])] : [1, 2, 3, 4];
          const frequencies = [330, 392, 440, 523];
          const noteDescription = args.length
            ? "Référence sonore : ton " + notes[0] + " (" + frequencies[notes[0] - 1] + " Hz)."
            : "Référence sonore : 1, 2, 3, 4, du plus grave au plus aigu.";
          appendLine(noteDescription, "info");
          if (soundEnabled) {
            audioEngine.playEchoSequence(notes);
            if (!args.length) {
              appendLine(randomItem([
                "Le ventilateur a essayé de chanter avec. Il a été recalé.",
                "Quatre tons, zéro note de frais.",
                "Le haut-parleur demande un rappel, pas une répétition.",
                "La machine prétend que le quatrième ton était son préféré."
              ]), "info");
            }
          }
          else appendLine("Audio coupé; activez le son pour entendre " + (args.length ? "ce ton." : "les quatre tons."), "info");
        },
        repeat: function (args) {
          if (!activeGame || activeGame.type !== "echoes") {
            appendLine("Aucune séquence en cours. Lancez echoes.run dans ~/games/audio.", "info");
            return;
          }
          if (!args.length) {
            audioEngine.playEchoSequence(activeGame.sequence);
            appendLine("Séquence rejouée. Le ventilateur vous laisse une seconde chance.", "info");
            return;
          }
          const answer = args.map(Number);
          if (answer.length !== activeGame.sequence.length || answer.some(function (note) {
            return !Number.isInteger(note) || note < 1 || note > 4;
          })) {
            appendLine("Utilisation : guess N N N N (quatre numéros entre 1 et 4)", "error");
            return;
          }
          activeGame.attempts++;
          if (answer.every(function (note, index) { return note === activeGame.sequence[index]; })) {
            appendLine("Séquence exacte. La mémoire vive vous salue.", "success");
            activeGame = null;
          } else if (activeGame.attempts >= 3) {
            appendLine("La machine abandonne après trois essais : " + activeGame.sequence.join(" "), "info");
            activeGame = null;
          } else {
            appendLine("Pas tout à fait. Réécoutez avec repeat; essai " + activeGame.attempts + "/3.", "error");
          }
        },
        diagnostics: function () {
          appendLines(["RAM ............ OK", "PHOSPHORE ...... OK", "VENTILATEUR .... LENT, MAIS OPTIMISTE"], "success");
          appendLines(["RÉSEAU ......... ABSENT (comme prévu)"], "info");
          appendLines(["CAFÉ ........... À RENOUVELER"], "success");
          appendLine(randomItem([
            "Conclusion : la machine fonctionne. Le ventilateur conteste le rapport.",
            "Tous les voyants sont au vert. Le café, lui, reste une question ouverte.",
            "Diagnostic terminé. Aucun problème détecté que le terminal accepte de reconnaître."
          ]), "info");
        },
        color: function (args) {
          if (!args.length) {
            appendLine("COULEUR : " + terminalColor);
            appendLine("Couleurs : vert, ambre, orange, bleu, cyan, violet, rouge, rose, blanc.", "info");
            appendLine("Utilisez « color NOM », « color #RRGGBB » ou « color reset ».", "info");
            return;
          }
          if (args.length !== 1) {
            appendLine("Utilisation : color [COULEUR|#RRGGBB|reset]", "error");
            return;
          }
          const value = args[0].toLowerCase();
          if (value === "reset") {
            resetTerminalColor();
            appendLine("Couleur initiale rétablie.", "success");
            return;
          }
          const colorName = Object.prototype.hasOwnProperty.call(terminalColorAliases, value) ? terminalColorAliases[value] : value;
          let hex = Object.prototype.hasOwnProperty.call(terminalColors, colorName) ? terminalColors[colorName] : value;
          if (/^#[0-9a-f]{3}$/i.test(hex)) {
            hex = "#" + hex.slice(1).split("").map(function (digit) { return digit + digit; }).join("");
          }
          if (!/^#[0-9a-f]{6}$/i.test(hex)) {
            appendLine("color: couleur inconnue. Utilisez « color » pour afficher les choix.", "error");
            return;
          }
          setTerminalColor(hex, value);
          appendLine("Couleur du terminal : " + value + ".", "success");
          appendLine(randomItem([
            "Le phosphore apprécie ce changement de garde-robe.",
            "La machine se sent soudain beaucoup plus nuancée.",
            "Le ventilateur n'a pas encore donné son avis sur cette couleur."
          ]), "info");
        },
        sound: function (args) {
          if (args.length > 1 || (args.length === 1 && !/^(true|false)$/i.test(args[0]))) {
            appendLine("Utilisation : sound [true|false]", "error");
            return;
          }
          if (!args.length) {
            appendLine("AUDIO : " + (soundEnabled ? "activé" : "désactivé"));
            appendLine("Utilisez « sound true » ou « sound false » pour changer le son.", "info");
            return;
          }
          const enabled = args[0].toLowerCase() === "true";
          if (enabled === soundEnabled) {
            appendLine("Le son est déjà " + (enabled ? "activé." : "désactivé."), "info");
            return;
          }
          setSound(enabled);
          if (soundEnabled !== enabled) {
            appendLine("Audio indisponible; le son reste désactivé.", "error");
            return;
          }
          savedSound = soundEnabled;
          if (enabled) audioEngine.playKeySound("Enter");
          appendLine("Son " + (enabled ? "activé." : "désactivé."), "success");
          appendLine(randomItem([
            "Le haut-parleur prend note de votre préférence.",
            "Le ventilateur prétend ne pas être concerné par ce réglage.",
            "La machine ajuste son ambiance, sans déplacer les meubles."
          ]), "info");
        },
        crt: function (args) {
          if (args.length > 1 || (args.length === 1 && !/^(true|false)$/i.test(args[0]))) {
            appendLine("Utilisation : crt [true|false]", "error");
            return;
          }
          if (args.length === 1) {
            const requestedMode = args[0].toLowerCase() === "true";
            if (requestedMode === consoleFrame.classList.contains("crt-mode")) {
              appendLine("Le mode CRT est déjà " + (requestedMode ? "actif." : "inactif."), "info");
            } else {
              appendLine("Passage au mode CRT " + (requestedMode ? "activé." : "désactivé."), "info");
              appendLine(randomItem([
                "L'écran ajuste sa courbure. Le bureau retient son souffle.",
                "La machine remet ses pixels en rang pour le voyage.",
                "Le moniteur prend la pose. Merci de ne pas nourrir les électrons."
              ]), "info");
              transitionCrtMode(requestedMode);
            }
            return;
          }
          const enabled = consoleFrame.classList.contains("crt-mode");
          appendLine("ÉCRAN : " + (enabled ? "CRT incurvé actif" : "plat") + "  |  AUDIO : " + (soundEnabled ? "activé" : "désactivé"));
          appendLine("Utilisez « crt true » ou « crt false » pour changer le mode d'affichage.", "info");
        },
        fortune: function () {
          const fortunes = [
            "La touche qui manque est toujours celle sous votre doigt.",
            "Les données ne disparaissent pas. Elles changent simplement de dossier.",
            "Demain, vous comprendrez pourquoi le ventilateur fait ce bruit.",
            "Un bon terminal sait quand se taire.",
            "La sauvegarde parfaite existe. Elle est dans un dossier dont vous avez oublié le nom.",
            "Ne confiez jamais un secret à un fichier nommé final_vraiment_final.txt."
          ];
          appendLine(fortunes[Math.floor(Math.random() * fortunes.length)], "success");
        },
        coffee: function () {
          workstation.classList.add("coffee-served");
          appendLines([" ( (", "  ) )", "........", "|      |]", "|      |", "\\______/ "]);
          appendLine(randomItem([
            "Café virtuel prêt. Attention, il ne refroidit jamais.",
            "Café servi. Le mug est en lecture seule, comme tout le reste.",
            "Double espresso simulé. Votre processeur peut maintenant paniquer plus vite.",
            "Votre café est prêt. Le sucre est dans un fichier que nous n'avons pas les droits de lire."
          ]));
        },
        drink: function () {
          if (!workstation.classList.contains("coffee-served")) {
            appendLine("Aucune tasse de café n'attend sur le bureau.", "info");
            return;
          }
          workstation.classList.remove("coffee-served");
          appendLine(randomItem([
            "Café bu. Le mug disparaît du bureau; il avait rendez-vous avec /dev/null.",
            "Tasse vide. Le processeur réclame un remplissage de mémoire.",
            "Le café est bu; le mug se décompile en silence.",
            "La caféine est virtuelle. Le besoin d'une autre tasse, lui, persiste."
          ]), "success");
        },
        cowsay: function (args) {
          const message = (args.join(" ") || "la nuit est calme").slice(0, 58);
          const border = "-".repeat(message.length + 2);
          appendLines([" " + border, "< " + message + " >", " " + border, "        \\   ^__^", "         \\  (oo)\\_______", "            (__)\\       )\\/\\", "                ||----w |", "                ||     ||"]);
        },
        matrix: function () {
          appendLines(["01001000 01000101 01001100 01001100 01001111", "10110100 00101101 11001010 10010110 01100101", "00010111 11100010 01001001 01110000 10011010"], "success");
          appendLine(randomItem([
            "Le flux s'interrompt. Quelqu'un frappe de l'autre côté.",
            "01000011 01000001 01000110 01000101 — même la simulation réclame une pause.",
            "Le code vous propose une pilule rouge. La machine n'a que des pastilles menthe.",
            "Un caractère regarde dans votre direction, puis fait semblant de compiler.",
            "Connexion à la Matrice perdue. Le câble était branché sur le grille-pain.",
            "Le flux s'arrête. Il a atteint la limite de son forfait données."
          ]), "info");
        },
        sudo: function (args) {
          if (args.join(" ").toLowerCase() === "make me a sandwich") {
            appendLine("D'accord. Mais le pain est en lecture seule.", "success");
            return;
          }
          appendLine("guest n'est pas dans la liste des administrateurs.", "error");
          appendLine("Cet incident sera signalé au grille-pain.");
        },
        knock: function () {
          appendLine("TOC TOC.");
          appendLine(randomItem([
            "Le ventilateur : « Si c'est pour le réseau, il est toujours absent. »",
            "La machine : « Qui est là ? » Vous : « C'est moi. » La machine : « Commande inconnue. »",
            "Silence. Puis un petit clic. Le terminal prétend que c'était le clavier."
          ]), "info");
        },
        true: function () {
          consecutiveTrueCount++;
          if (consecutiveTrueCount >= 5) {
            consecutiveTrueCount = 0;
            showTestPattern("PLEASE STAND BY", "", 4200);
          }
        },
        whitenoise: function () { startWhiteNoiseMode(); },
        false: function () { appendLine("code de sortie : 1", "info"); },
        reboot: function () { reboot(); },
        exit: function () { powerOff(); }
      };

      function shuffleCipherWord(word) {
        const letters = word.split("");
        for (let i = letters.length - 1; i > 0; i--) {
          const index = Math.floor(Math.random() * (i + 1));
          [letters[i], letters[index]] = [letters[index], letters[i]];
        }
        const shuffled = letters.join("");
        const reversed = word.split("").reverse().join("");
        if (shuffled !== word && shuffled !== reversed) return shuffled;
        let fallback = word;
        for (let i = 0; i < word.length; i++) {
          for (let j = i + 1; j < word.length; j++) {
            const candidate = word.split("");
            [candidate[i], candidate[j]] = [candidate[j], candidate[i]];
            const mixed = candidate.join("");
            if (mixed !== word && mixed !== reversed) return mixed;
            if (mixed !== word) fallback = mixed;
          }
        }
        return fallback;
      }

      function shiftCipherWord(word) {
        return word.replace(/[A-Z]/g, function (letter) {
          return String.fromCharCode((letter.charCodeAt(0) - 65 + 1) % 26 + 65);
        });
      }

      const programHandlers = {
        echoes: function () {
          activeGame = {
            type: "echoes",
            sequence: Array.from({ length: 4 }, function () { return Math.floor(Math.random() * 4) + 1; }),
            attempts: 0
          };
          appendLine("MÉMOIRE AUDIO — écoutez les quatre tons.");
          if (soundEnabled) audioEngine.playEchoSequence(activeGame.sequence);
          else appendLine("Audio coupé; la séquence est : " + activeGame.sequence.join(" "), "info");
          appendLine("Tons de référence : tones joue les quatre notes; tones 1 à 4 joue une note précise.", "info");
          appendLine("Répondez avec guess N N N N. repeat seul rejoue les tons.", "success");
        },
        maze: function () {
          appendLines(["+-----+---+", "|     |   |", "| --- | | |", "|   |   | |", "+---+---+ +", "    |     |", "+---+-----+"]);
          appendLine(randomItem([
            "Sortie trouvée. Vous étiez déjà dehors.",
            "Labyrinthe résolu. Le mur avait oublié de se verrouiller.",
            "Vous êtes sorti. La machine, elle, est toujours coincée dans le terminal."
          ]), "info");
        },
        orbit: function () {
          appendLine("OBJET 01  rayon : 1.00 UA  vitesse : 29.8 km/s");
          appendLine("OBJET 02  rayon : 1.52 UA  vitesse : 24.1 km/s");
          appendLine("OBJET 03  trajectoire : inconnue", "success");
          appendLine(randomItem([
            "Aucune donnée astronomique réelle n'a été consultée.",
            "L'objet 03 a demandé à rester anonyme.",
            "Simulation terminée. Aucune planète n'a été déplacée pendant le calcul."
          ]), "info");
        },
        gta6: function () {
          appendLine([
            "+---------------------------+",
            "|         GTA   VI          |",
            "|      VESPER EDITION       |",
            "+---------------------------+",
            "| CHARGEMENT : [##########] |",
            "+---------------------------+"
          ].join("\n"), "success");
          const status = appendLine(randomItem([
            "Préparation de la ville... Le ventilateur cherche ses lunettes de soleil.",
            "Chargement des voitures... Le lecteur de disquettes demande un garage.",
            "Installation des palmiers... Merci de patienter jusqu'à la prochaine décennie.",
            "Connexion à la ville... Le modem essaie de démarrer sa voiture.",
            "Calcul des graphismes... Un pixel à la fois, on y croit."
          ]), "info");
          window.setTimeout(function () {
            if (!status.isConnected) return;
            status.textContent = "Erreur : " + randomItem([
              "cette machine a 64 Ko de RAM. Il manque juste... le reste de Vice City.",
              "la carte graphique a vu la configuration requise et a pris des vacances.",
              "la ville entière ne tient pas sur une disquette. Même en la pliant.",
              "le ventilateur refuse la course-poursuite : il est déjà à fond.",
              "la voiture a démarré, mais les graphismes attendent encore le bus.",
              "le téléchargement est presque terminé. Il reste environ une éternité."
            ]) + "\n";
            status.appendChild(createExternalLink(
              "https://store.rockstargames.com/game/buy-gta-vi",
              "Voir le vrai jeu sur le Rockstar Store"
            ));
            if (terminalWasAtBottom) scrollToBottom();
          }, 3500);
        },
        snake: function () {
          startSnakeGame();
        },
        tetris: function () {
          startTetrisGame();
        },
        minesweeper: function (args) {
          if (args.length > 1 || (args.length === 1 && !/^[1-3]$/.test(args[0]))) {
            appendLine("Utilisation : minesweeper.run [1|2|3]", "error");
            return;
          }
          startMinesweeperGame(args.length ? Number(args[0]) : 1);
        },
        hangman: function () {
          startHangmanGame();
        },
        pong: function () {
          startPongGame();
        },
        hotcold: function () {
          activeGame = { type: "hotcold", target: Math.floor(Math.random() * 50) + 1, attempts: 0 };
          appendLine("FRÉQUENCE CACHÉE — un entier de 1 à 50.");
          appendLine("La machine chauffe ou refroidit vos pistes. Huit essais avant l'amnésie.", "info");
          appendLine("Jouez avec : guess NOMBRE", "success");
        },
        cipher: function (args) {
          if (args.length > 1 || (args.length === 1 && !/^[1-5]$/.test(args[0]))) {
            appendLine("Utilisation : cipher.run [1|2|3|4|5]", "error");
            return;
          }
          const difficulty = args.length ? Number(args[0]) : 2;
          const puzzles = [
            { word: "PHOSPHORE", clue: "La matière qui donne au texte son humeur nocturne." },
            { word: "VENTILATEUR", clue: "La pièce qui travaille sans jamais demander de pause." },
            { word: "CATHODIQUE", clue: "La forme d'écran qui pèse autant qu'un petit meuble." },
            { word: "CLAVIER", clue: "Le tableau de touches qui reçoit vos commandes." },
            { word: "CASSETTE", clue: "Une bande magnétique rangée dans un boîtier." },
            { word: "MEMOIRE", clue: "Elle conserve les informations de la machine." },
            { word: "DISQUETTE", clue: "Un petit support souple pour transporter des fichiers." },
            { word: "TERMINAL", clue: "L'interface où vous saisissez vos commandes." },
            { word: "CIRCUIT", clue: "Un chemin par lequel circule le courant électrique." },
            { word: "TRANSISTOR", clue: "Un composant qui peut amplifier ou commuter un signal." },
            { word: "MICROPROCESSEUR", clue: "La puce qui exécute les instructions de la machine." },
            { word: "MONITEUR", clue: "Un autre nom pour l'écran de l'ordinateur." },
            { word: "MAGNETIQUE", clue: "Qualifie la bande qui conserve les données d'une cassette." },
            { word: "CARTOUCHE", clue: "Un boîtier contenant un jeu pour certaines consoles." },
            { word: "IMPRIMANTE", clue: "Elle transforme les documents numériques en feuilles de papier." },
            { word: "JOYSTICK", clue: "Un manche utilisé pour diriger les jeux d'arcade." },
            { word: "MODEM", clue: "Il permettait de transmettre des données par la ligne téléphonique." },
            { word: "MANETTE", clue: "On la tient en main pour contrôler un jeu vidéo." },
            { word: "ARCHIVE", clue: "Un ensemble de fichiers conservés pour plus tard." },
            { word: "PIXEL", clue: "Un minuscule point de l'écran." }
          ];
          const puzzle = randomItem(puzzles);
          const maxAttempts = [0, 7, 5, 3, 5, 3][difficulty];
          activeGame = { type: "cipher", word: puzzle.word, attempts: 0, maxAttempts: maxAttempts };
          if (difficulty <= 2) {
            appendLine("SIGNAL RETOURNÉ — " + puzzle.word.split("").reverse().join(""));
            appendLine("Indice : " + puzzle.clue, "info");
          } else if (difficulty === 3) {
            appendLine("SIGNAL CHIFFRÉ — " + shiftCipherWord(puzzle.word));
            appendLine("Chaque lettre a été décalée d'un rang dans l'alphabet (A devient B, Z devient A).", "info");
          } else if (difficulty === 4) {
            appendLine("SIGNAL MÉLANGÉ — " + shuffleCipherWord(puzzle.word));
            appendLine("Indice : " + puzzle.clue, "info");
          } else {
            appendLine("SIGNAL MÉLANGÉ ET CHIFFRÉ — " + shiftCipherWord(shuffleCipherWord(puzzle.word)));
            appendLine("Les lettres sont mélangées puis décalées d'un rang (A devient B, Z devient A).", "info");
          }
          appendLine("Niveau " + difficulty + "/5 — " + maxAttempts + " essais. Répondez avec guess MOT.", "success");
          appendLine("Choisissez un niveau avec cipher.run 1 à 5 ; sans argument, niveau 2.", "info");
        }
      };

      function initializeTerminal() {
        updatePrompt();
        appendLine("Session prête. Tapez « help » pour afficher les commandes disponibles.", "success");
        appendLine("Les jeux sont dans ~/games. Utilisez cd et ls pour les explorer; Tab complète aussi les chemins.", "info");
        appendSpacer();
      }

      function playArchiveEvent() {
        appendLine("[LECTURE D'UNE BANDE NON IDENTIFIÉE]", "info");
        appendLines(archiveRecording);
        appendLine("Désolé pour l'interruption ! Une vieille bande, sûrement. Enfin… je ne l'avais jamais entendue.", "info");
        appendLine("Il y a peut-être quelque chose à son sujet dans ~/docs/logbook.txt.", "info");
        scheduleArchiveEvent(180000);
      }

      function automaticEventDelay() {
        return Math.max(0, nextAutomaticEventAt - window.performance.now());
      }

      function spaceAutomaticEvents() {
        nextAutomaticEventAt = window.performance.now() + automaticEventSpacing;
      }

      function pauseAutomaticEvents() {
        if (pausedAutomaticEvents) return;
        const now = window.performance.now();
        pausedAutomaticEvents = {
          archive: archiveEventTimer === null ? null : Math.max(0, archiveEventAt - now),
          reception: receptionTimer === null ? null : Math.max(0, receptionEventAt - now),
          power: crtPowerEventTimer === null ? null : Math.max(0, crtPowerEventAt - now),
          spacing: Math.max(0, nextAutomaticEventAt - now)
        };
        if (archiveEventTimer !== null) window.clearTimeout(archiveEventTimer);
        if (receptionTimer !== null) window.clearTimeout(receptionTimer);
        if (crtPowerEventTimer !== null) window.clearTimeout(crtPowerEventTimer);
        archiveEventTimer = null;
        receptionTimer = null;
        crtPowerEventTimer = null;
      }

      function resumeAutomaticEvents() {
        if (!pausedAutomaticEvents) return;
        const paused = pausedAutomaticEvents;
        pausedAutomaticEvents = null;
        nextAutomaticEventAt = window.performance.now() + paused.spacing;
        if (paused.archive !== null) scheduleArchiveEvent(paused.archive);
        if (paused.reception !== null) scheduleReceptionEvent(paused.reception);
        if (paused.power !== null) scheduleCrtPowerEvent(paused.power);
      }

      function scheduleArchiveEvent(delay) {
        if (archiveEventTimer !== null) window.clearTimeout(archiveEventTimer);
        archiveEventTimer = null;
        if (archiveDiscovered || poweringOff || pausedAutomaticEvents) return;
        archiveEventAt = window.performance.now() + delay;
        archiveEventTimer = window.setTimeout(function () {
          archiveEventTimer = null;
          archiveEventAt = null;
          if (archiveDiscovered || poweringOff || !workstation.classList.contains("is-live")) return;
          if (document.hidden || activeGame || input.value.trim() || !terminalWasAtBottom ||
              crtTransitioning || crtPowerDisconnected || !crtPowerEvent.hidden || receptionActive || !crtTestPattern.hidden) {
            scheduleArchiveEvent(10000);
            return;
          }
          const remaining = automaticEventDelay();
          if (remaining > 0) {
            scheduleArchiveEvent(remaining);
            return;
          }
          if (document.body.classList.contains("crt-view")) spaceAutomaticEvents();
          playArchiveEvent();
          appendSpacer();
        }, delay);
      }

      function clearCrtPowerEventTimers() {
        if (crtPowerEventTimer !== null) window.clearTimeout(crtPowerEventTimer);
        if (crtPowerReconnectTimer !== null) window.clearTimeout(crtPowerReconnectTimer);
        if (crtPowerShutdownTimer !== null) window.clearTimeout(crtPowerShutdownTimer);
        crtPowerEventTimer = null;
        crtPowerReconnectTimer = null;
        crtPowerShutdownTimer = null;
      }

      function clearReception() {
        receptionMotionVersion++;
        receptionAnimations.forEach(function (animation) { animation.cancel(); });
        receptionAnimations = [];
        receptionMoving = false;
        if (receptionTimer !== null) window.clearTimeout(receptionTimer);
        if (receptionFinishTimer !== null) window.clearTimeout(receptionFinishTimer);
        receptionTimer = null;
        receptionFinishTimer = null;
        if (receptionActive) audioEngine.stopWhiteNoise();
        receptionActive = false;
        receptionEvent.hidden = true;
        receptionEvent.classList.remove("is-open");
        workstation.classList.remove("crt-interference", "reception-close", "reception-moving", "reception-returning");
        receptionApproach.disabled = false;
        receptionFrequency.disabled = false;
      }

      async function moveReceptionCamera(opening) {
        if (receptionMoving || !receptionActive) return false;
        receptionMoving = true;
        const motionVersion = ++receptionMotionVersion;
        receptionApproach.disabled = true;
        receptionFrequency.disabled = true;
        receptionApproach.hidden = false;
        receptionModule.hidden = false;
        if (!opening) receptionEvent.classList.remove("is-open");
        const miniature = receptionApproach.querySelector(".reception-approach-device").getBoundingClientRect();
        const module = receptionModule.getBoundingClientRect();
        const dx = miniature.left + miniature.width / 2 - module.left - module.width / 2;
        const dy = miniature.top + miniature.height / 2 - module.top - module.height / 2;
        const scale = miniature.width / module.width;
        const before = window.getComputedStyle(consoleFrame).transform;
        const floorBefore = window.getComputedStyle(workstation, "::after").transform;
        workstation.classList.add("reception-moving");
        workstation.classList.toggle("reception-close", opening);
        workstation.classList.toggle("reception-returning", !opening);
        const after = window.getComputedStyle(consoleFrame).transform;
        const floorAfter = window.getComputedStyle(workstation, "::after").transform;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!reducedMotion && typeof consoleFrame.animate === "function") {
          const options = { duration: 850, easing: "cubic-bezier(.45, 0, .2, 1)", fill: "both" };
          const farModule = "translate(-50%, -50%) translate(" + dx + "px, " + dy + "px) scale(" + scale + ")";
          const nearModule = "translate(-50%, -50%)";
          const farMiniature = "translate(0, 0) scale(1)";
          const nearMiniature = "translate(" + (-dx) + "px, " + (-dy) + "px) scale(" + (1 / scale) + ")";
          const farX = miniature.left + miniature.width / 2;
          const farY = miniature.top + miniature.height / 2;
          const nearX = module.left + module.width / 2;
          const nearY = module.top + module.height / 2;
          const lightAtFar = "translate(" + (farX - nearX * scale) + "px, " + (farY - nearY * scale) + "px) scale(" + scale + ")";
          const lightAtNear = "translate(" + (nearX - farX / scale) + "px, " + (nearY - farY / scale) + "px) scale(" + (1 / scale) + ")";
          const lightAtRest = "translate(0, 0) scale(1)";
          const frameAnimation = consoleFrame.animate([{ transform: before }, { transform: after }], options);
          const floorAnimation = workstation.animate([{ transform: floorBefore }, { transform: floorAfter }],
            { duration: options.duration, easing: options.easing, fill: options.fill, pseudoElement: "::after" });
          const moduleAnimation = receptionModule.animate(opening
            ? [{ transform: farModule, opacity: 0 }, { transform: nearModule, opacity: 1 }]
            : [{ transform: nearModule, opacity: 1 }, { transform: farModule, opacity: 0 }], options);
          const miniatureAnimation = receptionApproach.animate(opening
            ? [{ transform: farMiniature, opacity: 1 }, { transform: nearMiniature, opacity: 0 }]
            : [{ transform: nearMiniature, opacity: 0 }, { transform: farMiniature, opacity: 1 }], options);
          const farLightAnimation = receptionLightFar.animate(opening
            ? [{ transform: lightAtRest, opacity: 1 }, { transform: lightAtNear, opacity: 0 }]
            : [{ transform: lightAtNear, opacity: 0 }, { transform: lightAtRest, opacity: 1 }], options);
          const nearLightAnimation = receptionLightNear.animate(opening
            ? [{ transform: lightAtFar, opacity: 0 }, { transform: lightAtRest, opacity: 1 }]
            : [{ transform: lightAtRest, opacity: 1 }, { transform: lightAtFar, opacity: 0 }], options);
          receptionAnimations = [frameAnimation, floorAnimation, moduleAnimation, miniatureAnimation, farLightAnimation, nearLightAnimation];
          await Promise.allSettled(receptionAnimations.map(function (animation) { return animation.finished; }));
          if (motionVersion !== receptionMotionVersion) return false;
        }
        receptionEvent.classList.toggle("is-open", opening);
        receptionApproach.hidden = opening;
        receptionModule.hidden = !opening;
        receptionAnimations.forEach(function (animation) { animation.cancel(); });
        receptionAnimations = [];
        workstation.classList.remove("reception-moving");
        receptionMoving = false;
        receptionApproach.disabled = false;
        receptionFrequency.disabled = false;
        return true;
      }

      function receptionPath(frequency, distortion) {
        let path = "";
        for (let x = 0; x <= 240; x += 2) {
          const wave = Math.sin(x / 240 * Math.PI * 2 * frequency) * 24;
          const noise = Math.sin(x * 1.17) * distortion * 5 + Math.sin(x * .43) * distortion * 3;
          path += (x ? " L " : "M ") + x + " " + (45 + wave + noise).toFixed(2);
        }
        return path;
      }

      function updateReception() {
        const value = Number(receptionFrequency.value);
        if (receptionPreviousFrequency === value) return;
        const difference = Math.abs(value - receptionTarget);
        const aligned = difference <= 2;
        if (soundEnabled && receptionPreviousFrequency !== null) {
          audioEngine.setWhiteNoiseLevel(0.002 + 0.016 * Math.min(difference / 50, 1));
          const now = window.performance.now();
          if (now - receptionLastTick >= 80) {
            audioEngine.playReceptionTick();
            receptionLastTick = now;
          }
        }
        receptionPreviousFrequency = value;
        receptionReference.setAttribute("d", receptionPath(2 + receptionTarget / 14, 0));
        receptionWave.setAttribute("d", receptionPath(2 + (aligned ? receptionTarget : value) / 14, aligned ? 0 : difference / 50));
        receptionKnob.style.transform = "rotate(" + (-135 + value * 2.7) + "deg)";
        receptionFrequency.setAttribute("aria-valuetext", aligned ? "Signal aligné" :
          "Fréquence trop " + (value < receptionTarget ? "basse" : "haute") + ", écart " + difference);
        receptionLed.classList.toggle("is-aligned", aligned);
        if (receptionFinishTimer !== null) window.clearTimeout(receptionFinishTimer);
        receptionFinishTimer = null;
        if (aligned) {
          receptionFinishTimer = window.setTimeout(async function () {
            receptionFinishTimer = null;
            audioEngine.stopWhiteNoise();
            if (soundEnabled) audioEngine.playReceptionRestored();
            if (!await moveReceptionCamera(false)) return;
            clearReception();
            spaceAutomaticEvents();
            terminal.removeAttribute("aria-hidden");
            input.disabled = false;
            soundToggle.disabled = false;
            crtToggle.disabled = false;
            crtExitButton.disabled = false;
            crtSoundButton.disabled = false;
            document.getElementById("clear-button").disabled = false;
            appendLine("Réception rétablie. Session reprise.", "success");
            appendSpacer();
            input.focus();
          }, 1200);
        }
      }

      function triggerReceptionEvent() {
        if (!document.body.classList.contains("crt-view") ||
            !consoleFrame.classList.contains("crt-mode") ||
            !workstation.classList.contains("is-live") || poweringOff || crtTransitioning ||
            activeGame || !crtTestPattern.hidden || crtPowerDisconnected || !crtPowerEvent.hidden ||
            receptionActive || receptionTriggered || pausedAutomaticEvents) return false;
        if (receptionTimer !== null) window.clearTimeout(receptionTimer);
        receptionTimer = null;
        receptionActive = true;
        receptionTriggered = true;
        receptionTarget = 25 + Math.floor(Math.random() * 51);
        receptionFrequency.value = receptionTarget < 50 ? "100" : "0";
        receptionPreviousFrequency = null;
        receptionLastTick = -80;
        updateReception();
        receptionModule.hidden = true;
        receptionApproach.hidden = false;
        receptionEvent.hidden = false;
        workstation.classList.add("crt-interference");
        terminal.setAttribute("aria-hidden", "true");
        input.disabled = true;
        soundToggle.disabled = true;
        crtToggle.disabled = true;
        crtExitButton.disabled = true;
        crtSoundButton.disabled = true;
        document.getElementById("clear-button").disabled = true;
        if (soundEnabled) audioEngine.startWhiteNoise(0.002 + 0.016 *
          Math.min(Math.abs(Number(receptionFrequency.value) - receptionTarget) / 50, 1));
        receptionApproach.focus();
        return true;
      }

      function scheduleReceptionEvent(delay) {
        if (receptionTimer !== null) window.clearTimeout(receptionTimer);
        receptionTimer = null;
        if (!document.body.classList.contains("crt-view") || poweringOff || receptionTriggered || pausedAutomaticEvents) return;
        delay = delay === undefined ? 45000 + Math.random() * 75000 : delay;
        receptionEventAt = window.performance.now() + delay;
        receptionTimer = window.setTimeout(function () {
          receptionTimer = null;
          receptionEventAt = null;
          if (!document.body.classList.contains("crt-view") || poweringOff ||
              !workstation.classList.contains("is-live")) return;
          if (document.hidden || input.value.trim() || crtTransitioning || activeGame ||
              !crtTestPattern.hidden || crtPowerDisconnected || !crtPowerEvent.hidden) {
            scheduleReceptionEvent();
            return;
          }
          const remaining = automaticEventDelay();
          if (remaining > 0) {
            scheduleReceptionEvent(remaining);
            return;
          }
          triggerReceptionEvent();
        }, delay);
      }

      receptionApproach.addEventListener("click", async function () {
        if (!receptionActive || receptionMoving) return;
        if (soundEnabled) audioEngine.playReceptionApproach();
        if (await moveReceptionCamera(true)) receptionFrequency.focus();
      });
      receptionFrequency.addEventListener("input", updateReception);
      function turnReceptionKnob(event) {
        const bounds = receptionFrequency.getBoundingClientRect();
        const x = event.clientX - bounds.left - bounds.width / 2;
        const y = event.clientY - bounds.top - bounds.height / 2;
        if (Math.hypot(x, y) < 5) return;
        const angle = Math.atan2(x, -y) * 180 / Math.PI;
        receptionFrequency.value = String(Math.round((Math.max(-135, Math.min(135, angle)) + 135) / 2.7));
        updateReception();
      }
      receptionFrequency.addEventListener("pointerdown", function (event) {
        if (!event.isPrimary || event.button !== 0) return;
        event.preventDefault();
        receptionFrequency.focus();
        receptionFrequency.setPointerCapture(event.pointerId);
        turnReceptionKnob(event);
      });
      receptionFrequency.addEventListener("pointermove", function (event) {
        if (receptionFrequency.hasPointerCapture(event.pointerId)) turnReceptionKnob(event);
      });

      function updateCrtPowerCable() {
        const frameBounds = consoleFrame.getBoundingClientRect();
        const plugBounds = crtLoosePlugVisual.getBoundingClientRect();
        if (!frameBounds.width || !plugBounds.width) return;

        const socketBounds = crtWallSocket.getBoundingClientRect();
        const distance = Math.hypot(
          plugBounds.left + plugBounds.width / 2 - socketBounds.left - socketBounds.width / 2,
          plugBounds.top + plugBounds.height / 2 - socketBounds.top - socketBounds.height / 2
        );
        const proximity = Math.max(0, 1 - distance / (Math.max(socketBounds.width, socketBounds.height) * 1.3));

        const viewportWidth = Math.max(1, window.innerWidth);
        const viewportHeight = Math.max(1, window.innerHeight);
        const startX = Math.min(viewportWidth, frameBounds.left + frameBounds.width * .9);
        const startY = frameBounds.top + frameBounds.height * .76;
        const plugConnectionBounds = crtPlugCableAnchor.getBoundingClientRect();
        const endX = plugConnectionBounds.left + plugConnectionBounds.width / 2;
        const endY = plugConnectionBounds.top + plugConnectionBounds.height / 2;
        const deltaX = endX - startX;
        const sag = Math.max(28, Math.min(96, Math.abs(deltaX) * .12 + Math.abs(endY - startY) * .18));
        const path = "M " + startX + " " + startY +
          " C " + (startX + deltaX * .32) + " " + (startY + sag) +
          ", " + (endX - deltaX * .22) + " " + (endY + sag) +
          ", " + endX + " " + endY;

        crtWallSocket.style.setProperty("--socket-light", String(proximity * proximity));
        crtPowerCable.setAttribute("viewBox", "0 0 " + viewportWidth + " " + viewportHeight);
        [crtPowerCableLightGradient, crtPowerCableGlowGradient, crtPowerCableHighlightGradient].forEach(function (gradient) {
          gradient.setAttribute("x1", String(startX));
          gradient.setAttribute("y1", String(startY));
          gradient.setAttribute("x2", String(endX));
          gradient.setAttribute("y2", String(endY));
        });
        crtPowerCableGlow.setAttribute("d", path);
        crtPowerCableShadow.setAttribute("d", path);
        crtPowerCableCore.setAttribute("d", path);
        crtPowerCableHighlight.setAttribute("d", path);
      }

      function animateCrtPowerCable(duration) {
        const endTime = window.performance.now() + duration;

        function updateCableFrame() {
          updateCrtPowerCable();
          if (!crtPowerEvent.hidden && window.performance.now() < endTime) {
            window.requestAnimationFrame(updateCableFrame);
          } else if (!crtPowerEvent.hidden) {
            window.requestAnimationFrame(function () {
              if (!crtPowerEvent.hidden) updateCrtPowerCable();
            });
          }
        }

        window.requestAnimationFrame(updateCableFrame);
      }

      function triggerCrtPowerEvent() {
        if (!document.body.classList.contains("crt-view") ||
            !consoleFrame.classList.contains("crt-mode") ||
            !workstation.classList.contains("is-live") ||
            poweringOff || crtTransitioning || activeGame ||
            !crtTestPattern.hidden || crtPowerDisconnected || receptionActive || crtPowerEventTriggered || pausedAutomaticEvents) {
          return false;
        }

        if (crtPowerEventTimer !== null) window.clearTimeout(crtPowerEventTimer);
        crtPowerEventTimer = null;
        crtPowerEventTriggered = true;
        crtPowerDisconnected = true;
        crtPowerEvent.hidden = false;
        crtPowerControls.hidden = false;
        crtPowerMessage.textContent = "Écran hors tension. Faites glisser la fiche vers la prise.";
        workstation.classList.add("crt-power-outage");
        document.body.classList.add("crt-power-outage");
        terminal.setAttribute("aria-hidden", "true");
        input.disabled = true;
        soundToggle.disabled = true;
        crtToggle.disabled = true;
        crtExitButton.disabled = true;
        crtSoundButton.disabled = true;
        document.getElementById("clear-button").disabled = true;
        stopWhiteNoiseMode();
        if (soundEnabled) {
          if (archiveDiscovered && archiveVoiceCount < 2) {
            archiveVoiceCount++;
            if (saveProgress()) audioEngine.startArchiveVoice();
            else {
              archiveVoiceCount--;
              appendLine("Voix indisponible : impossible d'enregistrer sa progression.", "error");
              audioEngine.playUnplugSound();
            }
          } else audioEngine.playUnplugSound();
        }
        crtShutdownEffect.hidden = false;
        consoleFrame.classList.remove("screen-shutdown");
        consoleFrame.classList.add("screen-shutdown");
        crtLoosePlug.style.removeProperty("--drag-x");
        crtLoosePlug.style.removeProperty("--drag-y");
        crtLoosePlugVisual.style.removeProperty("--drag-x");
        crtLoosePlugVisual.style.removeProperty("--drag-y");
        crtPowerEvent.style.removeProperty("--drag-x");
        crtPowerEvent.style.removeProperty("--drag-y");
        updateCrtPowerCable();
        animateCrtPowerCable(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 360);
        crtLoosePlug.focus();

        const shutdownDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320;
        crtPowerShutdownTimer = window.setTimeout(function () {
          crtPowerShutdownTimer = null;
          if (crtPowerDisconnected) {
            updateCrtPowerCable();
            crtShutdownEffect.hidden = true;
          }
        }, shutdownDelay);
        return true;
      }

      function scheduleCrtPowerEvent(delay) {
        if (crtPowerEventTimer !== null) window.clearTimeout(crtPowerEventTimer);
        crtPowerEventTimer = null;
        if (!document.body.classList.contains("crt-view") ||
            poweringOff || crtPowerDisconnected || crtPowerEventTriggered || pausedAutomaticEvents) return;

        delay = delay === undefined ? 30000 + Math.random() * 60000 : delay;
        crtPowerEventAt = window.performance.now() + delay;
        crtPowerEventTimer = window.setTimeout(function () {
          crtPowerEventTimer = null;
          crtPowerEventAt = null;
          if (!document.body.classList.contains("crt-view") ||
              poweringOff || !workstation.classList.contains("is-live")) return;
          if (crtTransitioning || activeGame || receptionActive || !crtTestPattern.hidden) {
            scheduleCrtPowerEvent();
            return;
          }
          const remaining = automaticEventDelay();
          if (remaining > 0) {
            scheduleCrtPowerEvent(remaining);
            return;
          }

          triggerCrtPowerEvent();
        }, delay);
      }

      function tryReconnectCrtPower() {
        if (!crtPowerDisconnected) return false;
        const plugBounds = crtLoosePlug.getBoundingClientRect();
        const socketBounds = crtWallSocket.getBoundingClientRect();
        const plugCenterX = plugBounds.left + plugBounds.width / 2;
        const plugCenterY = plugBounds.top + plugBounds.height / 2;
        if (plugCenterX < socketBounds.left || plugCenterX > socketBounds.right ||
            plugCenterY < socketBounds.top || plugCenterY > socketBounds.bottom) {
          return false;
        }

        clearCrtPowerEventTimers();
        crtPowerDisconnected = false;
        audioEngine.stopArchiveVoice();
        if (soundEnabled) audioEngine.playReconnectSound();
        crtPowerControls.hidden = true;
        crtPowerEvent.classList.add("is-aligning-plug");
        crtLoosePlug.style.removeProperty("--drag-x");
        crtLoosePlug.style.removeProperty("--drag-y");
        crtLoosePlugVisual.style.removeProperty("--drag-x");
        crtLoosePlugVisual.style.removeProperty("--drag-y");
        crtPowerEvent.style.removeProperty("--drag-x");
        crtPowerEvent.style.removeProperty("--drag-y");
        const reconnectMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 360;
        animateCrtPowerCable(reconnectMotion * 2);
        crtPowerReconnectTimer = window.setTimeout(function () {
          crtPowerEvent.classList.replace("is-aligning-plug", "is-connected-preview");
          crtPowerReconnectTimer = window.setTimeout(function () {
            crtPowerReconnectTimer = null;
            finishCrtPowerReconnect();
          }, 850);
        }, reconnectMotion);
        return true;
      }

      function finishCrtPowerReconnect() {
        crtPowerEvent.hidden = true;
        spaceAutomaticEvents();
        crtPowerEvent.classList.remove("is-aligning-plug", "is-connected-preview");
        workstation.classList.remove("crt-power-outage");
        document.body.classList.remove("crt-power-outage");
        consoleFrame.classList.remove("screen-shutdown");
        crtShutdownEffect.hidden = true;
        terminal.removeAttribute("aria-hidden");
        input.disabled = false;
        soundToggle.disabled = false;
        crtToggle.disabled = false;
        crtExitButton.disabled = false;
        crtSoundButton.disabled = false;
        document.getElementById("clear-button").disabled = false;
        appendLine("Alimentation rétablie. Session reprise.", "success");
        appendLine(randomItem([
          "La prise promet de rester en place. Pour le moment.",
          "Le courant est revenu. Les électrons font comme si de rien n'était.",
          "Le moniteur remercie le service de dépannage improvisé."
        ]), "info");
        appendSpacer();
        input.focus();
      }

      function getCrtPlugOffset() {
        return {
          x: parseFloat(crtLoosePlug.style.getPropertyValue("--drag-x")) || 0,
          y: parseFloat(crtLoosePlug.style.getPropertyValue("--drag-y")) || 0
        };
      }

      function setCrtPlugOffset(x, y) {
        const offset = getCrtPlugOffset();
        const plug = crtLoosePlug.getBoundingClientRect();
        const plugShape = crtLoosePlugVisual.querySelector("svg").getBoundingClientRect();
        const frame = consoleFrame.getBoundingClientRect();
        const socket = crtWallSocket.getBoundingClientRect();
        const baseLeft = plug.left - offset.x;
        const baseTop = plug.top - offset.y;
        let minLeft = 0;
        let minTop = 0;
        const maxLeft = Math.max(0, window.innerWidth - plug.width);
        const maxTop = Math.max(0, window.innerHeight - plug.height);

        if (socket.left + socket.width / 2 >= frame.right + plug.width / 2) {
          const margin = Math.min(
            Math.max(4, plug.left - plugShape.left),
            socket.left + socket.width / 2 - frame.right - plug.width / 2
          );
          minLeft = Math.min(maxLeft, frame.right + margin);
        } else if (socket.top + socket.height / 2 >= frame.bottom + plug.height / 2) {
          const margin = Math.min(
            Math.max(4, plug.top - plugShape.top),
            socket.top + socket.height / 2 - frame.bottom - plug.height / 2
          );
          minTop = Math.min(maxTop, frame.bottom + margin);
        }

        x = Math.min(maxLeft, Math.max(minLeft, baseLeft + x)) - baseLeft;
        y = Math.min(maxTop, Math.max(minTop, baseTop + y)) - baseTop;
        crtLoosePlug.style.setProperty("--drag-x", x + "px");
        crtLoosePlug.style.setProperty("--drag-y", y + "px");
        crtLoosePlugVisual.style.setProperty("--drag-x", x + "px");
        crtLoosePlugVisual.style.setProperty("--drag-y", y + "px");
        crtPowerEvent.style.setProperty("--drag-x", x + "px");
        crtPowerEvent.style.setProperty("--drag-y", y + "px");
        if (crtPowerDisconnected) updateCrtPowerCable();
      }

      function resetSession(clearSavedData, freshDisk) {
        closeStationExplorer();
        returningToComputer = false;
        bootButton.setAttribute("aria-label", "Allumer la machine");
        bootButton.title = "Allumer la machine";
        clearCrtPowerEventTimers();
        clearReception();
        receptionTriggered = false;
        if (archiveEventTimer !== null) window.clearTimeout(archiveEventTimer);
        archiveEventTimer = null;
        if (clearSavedData) {
          archiveDiscovered = false;
          relayDiscovered = false;
          frequenciesDiscovered = false;
          stationUnlocked = false;
          stationRoom = "office";
          stationTapeHeard = false;
          stationDoorOpened = false;
          archiveVoiceCount = 0;
          resetTerminalColor();
          virtualDisk = freshDisk || createVirtualDisk();
          history.length = 0;
        }
        crtPowerEventTriggered = false;
        crtPowerDisconnected = false;
        crtPlugDrag = null;
        crtPowerEvent.classList.remove("is-aligning-plug", "is-connected-preview");
        crtPowerEvent.hidden = true;
        crtPowerControls.hidden = true;
        crtPowerMessage.textContent = "";
        workstation.classList.remove("crt-power-outage");
        document.body.classList.remove("crt-power-outage");
        crtLoosePlug.style.removeProperty("--drag-x");
        crtLoosePlug.style.removeProperty("--drag-y");
        crtLoosePlugVisual.style.removeProperty("--drag-x");
        crtLoosePlugVisual.style.removeProperty("--drag-y");
        crtPowerEvent.style.removeProperty("--drag-x");
        crtPowerEvent.style.removeProperty("--drag-y");
        terminal.removeAttribute("aria-hidden");
        consoleFrame.classList.remove("screen-shutdown");
        crtShutdownEffect.hidden = true;
        stopActiveGame();
        stopWhiteNoiseMode();
        hideTestPattern();
        consecutiveTrueCount = 0;
        input.disabled = false;
        soundToggle.disabled = false;
        crtToggle.disabled = false;
        crtExitButton.disabled = false;
        crtSoundButton.disabled = false;
        document.getElementById("clear-button").disabled = false;
        directoryStack.length = 0;
        historyIndex = history.length;
        currentPath = [];
        previousPath = [];
        bootTime = Date.now();
        input.value = "";
        commandMirror.replaceChildren();
        commandMirror.style.transform = "translateX(0px)";
        output.replaceChildren();
        terminal.scrollTop = 0;
        terminalWasAtBottom = true;
        workstation.classList.remove("coffee-served");
        setSound(false);
        consoleFrame.classList.remove("crt-mode");
        workstation.classList.remove("crt-view");
        document.body.classList.remove("crt-view");
        crtToggle.setAttribute("aria-pressed", "false");
        crtToggle.textContent = "CRT : OFF";
        initializeTerminal();
      }

      function playBootSequence() {
        if (savedCrt) applyCrtMode(true, true);
        if (soundEnabled) audioEngine.playBootSound();
        const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 70 : 340;
        let index = 0;

        function showNextMessage() {
          if (index < bootMessages.length) {
            const line = document.createElement("div");
            line.className = "boot-line";
            line.textContent = bootMessages[index];
            bootLog.appendChild(line);
            index++;
            window.setTimeout(showNextMessage, delay);
            return;
          }

          window.setTimeout(function () {
            workstation.hidden = false;
            workstation.classList.add("is-live");
            workstation.setAttribute("aria-hidden", "false");
            bootScreen.classList.add("is-dismissed");
            window.setTimeout(function () {
              bootScreen.hidden = true;
              terminal.scrollTop = terminal.scrollHeight;
              input.focus();
              scheduleArchiveEvent(60000);
              if (savedCrt) {
                scheduleCrtPowerEvent();
                scheduleReceptionEvent();
              }
            }, 600);
          }, 200);
        }

        showNextMessage();
      }

      function beginBoot(forceMemoryFault) {
        setSound(savedSound);
        if (!bootRepairReady && (forceMemoryFault || Math.random() < 0.1)) {
          bootScreen.classList.add("boot-fault");
          ["VESPER BIOS 4.27 .............. ERREUR", "MÉMOIRE NON DÉTECTÉE", "Vérifiez la trappe mémoire."].forEach(function (message) {
            const line = document.createElement("div");
            line.className = "boot-line";
            line.textContent = message;
            bootLog.appendChild(line);
          });
          if (soundEnabled) audioEngine.playBootError();
          bootHatchApproach.disabled = false;
          window.requestAnimationFrame(function () { bootHatchApproach.focus(); });
          return;
        }
        bootRepairReady = false;
        bootScreen.classList.remove("boot-fault");
        playBootSequence();
      }

      bootHatchApproach.addEventListener("click", function () {
        bootHatchApproach.disabled = true;
        bootRepair.hidden = false;
        bootHatch.disabled = true;
        if (soundEnabled) audioEngine.playReceptionApproach();
        window.requestAnimationFrame(function () {
          bootScreen.classList.add("is-approaching");
          const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 850;
          window.setTimeout(function () {
            bootHatchScrews.forEach(function (screw) { screw.disabled = false; });
            bootHatchScrews[0].focus();
          }, delay);
        });
      });

      bootHatchScrews.forEach(function (screw, index) {
        screw.addEventListener("click", function () {
          const loose = screw.classList.toggle("is-loose");
          screw.setAttribute("aria-label", (loose ? "Revisser" : "Dévisser") + " la vis " + (index === 0 ? "gauche" : "droite"));
          const allLoose = bootHatchScrews.every(function (item) { return item.classList.contains("is-loose"); });
          const allTight = bootHatchScrews.every(function (item) { return !item.classList.contains("is-loose"); });
          if (bootRepair.classList.contains("is-seated")) {
            bootRepairClose.disabled = !allTight;
            bootRepairHint.textContent = allTight
              ? "Trappe fixée. Vous pouvez revenir à l'ordinateur."
              : "Revissez les deux vis pour fixer la trappe.";
            if (allTight) bootRepairClose.focus();
          } else {
            bootHatch.disabled = !allLoose;
            bootRepairHint.textContent = allLoose
              ? "Les deux vis sont desserrées. Ouvrez la trappe pour vérifier la mémoire."
              : "Dévissez les deux vis pour ouvrir la trappe.";
            if (allLoose) bootHatch.focus();
          }
          if (soundEnabled) audioEngine.playReceptionTick();
        });
      });

      bootHatch.addEventListener("click", function () {
        bootHatch.disabled = true;
        bootHatchScrews.forEach(function (screw) { screw.disabled = true; });
        bootHatch.setAttribute("aria-expanded", "true");
        bootRepair.classList.add("is-open");
        bootMemory.disabled = false;
        bootRepairHint.textContent = "Enfoncez la barrette mémoire dans son connecteur.";
        if (soundEnabled) audioEngine.playReceptionTick();
        bootMemory.focus();
      });

      bootMemory.addEventListener("click", function () {
        bootMemory.disabled = true;
        bootRepair.classList.add("is-seated");
        bootRepairHint.textContent = "Barrette en place, attaches verrouillées. Refermez la trappe.";
        bootRepairClose.textContent = "Refermer la trappe";
        bootRepairClose.disabled = false;
        if (soundEnabled) audioEngine.playMemoryLatch(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.35);
        bootRepairClose.focus();
      });

      bootRepairClose.addEventListener("click", function () {
        bootRepairClose.disabled = true;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (bootRepair.classList.contains("is-open")) {
          bootHatch.setAttribute("aria-expanded", "false");
          bootRepair.classList.remove("is-open");
          bootRepairHint.textContent = "Revissez les deux vis pour fixer la trappe.";
          bootRepairClose.textContent = "Revenir à l'ordinateur";
          if (soundEnabled) audioEngine.playReceptionTick();
          window.setTimeout(function () {
            bootHatchScrews.forEach(function (screw) { screw.disabled = false; });
            bootHatchScrews[0].focus();
          }, reduced ? 0 : 550);
          return;
        }
        bootScreen.classList.remove("is-approaching");
        window.setTimeout(function () {
          bootRepair.hidden = true;
          bootRepair.classList.remove("is-seated");
          bootHatchScrews.forEach(function (screw) { screw.disabled = true; });
          bootRepairClose.textContent = "Refermer et revenir";
          bootRepairHint.textContent = "Dévissez les deux vis pour ouvrir la trappe.";
          bootRepairReady = true;
          bootLog.replaceChildren();
          const line = document.createElement("div");
          line.className = "boot-line";
          line.textContent = "MÉMOIRE REPLACÉE — RELANCEZ LA MACHINE";
          bootLog.appendChild(line);
          bootButton.disabled = false;
          spaceAutomaticEvents();
          bootButton.focus();
        }, reduced ? 0 : 850);
      });

      function reboot(forceMemoryFault) {
        workstation.hidden = true;
        resetSession();
        input.blur();
        workstation.classList.remove("is-live");
        workstation.setAttribute("aria-hidden", "true");
        bootScreen.hidden = false;
        bootButton.disabled = true;
        bootLog.replaceChildren();
        bootScreen.classList.add("booting", "is-dismissed");
        window.requestAnimationFrame(function () {
          bootScreen.classList.remove("is-dismissed");
          beginBoot(forceMemoryFault);
        });
      }

      function powerOff() {
        if (poweringOff) return;
        poweringOff = true;
        clearCrtPowerEventTimers();
        clearReception();
        if (archiveEventTimer !== null) window.clearTimeout(archiveEventTimer);
        archiveEventTimer = null;
        crtPowerDisconnected = false;
        crtPowerEvent.classList.remove("is-aligning-plug", "is-connected-preview");
        crtPowerEvent.hidden = true;
        crtPowerControls.hidden = true;
        workstation.classList.remove("crt-power-outage");
        document.body.classList.remove("crt-power-outage");
        terminal.removeAttribute("aria-hidden");
        const crtWasActive = consoleFrame.classList.contains("crt-mode");
        stopWhiteNoiseMode();
        hideTestPattern();
        input.disabled = true;
        soundToggle.disabled = true;
        crtToggle.disabled = true;
        crtExitButton.disabled = true;
        crtSoundButton.disabled = true;
        audioEngine.stopArchiveVoice();
        if (crtWasActive) crtShutdownEffect.hidden = false;
        consoleFrame.classList.add("screen-shutdown");

        const finishPowerOff = function () {
          workstation.hidden = true;
          workstation.classList.remove("is-live");
          workstation.setAttribute("aria-hidden", "true");
          consoleFrame.classList.remove("screen-shutdown");
          crtShutdownEffect.hidden = true;
          resetSession();
          poweringOff = false;
          input.blur();
          bootScreen.hidden = false;
          bootScreen.classList.remove("booting");
          bootButton.disabled = false;
          bootLog.replaceChildren();
          bootScreen.classList.add("is-dismissed");
          window.requestAnimationFrame(function () {
            bootScreen.classList.remove("is-dismissed");
            if (!bootButton.disabled) bootButton.focus();
          });
        };
        const shutdownDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : crtWasActive ? 320 : 560;
        if (shutdownDelay) window.setTimeout(finishPowerOff, shutdownDelay);
        else finishPowerOff();
      }

      function startBootSequence() {
        if (bootButton.disabled) return;
        if (returningToComputer) {
          returningToComputer = false;
          bootButton.setAttribute("aria-label", "Allumer la machine");
          bootButton.title = "Allumer la machine";
          bootScreen.hidden = true;
          workstation.hidden = false;
          workstation.classList.add("is-live");
          workstation.setAttribute("aria-hidden", "false");
          resumeAutomaticEvents();
          input.focus();
          return;
        }
        bootButton.disabled = true;
        bootScreen.hidden = false;
        bootScreen.classList.remove("is-dismissed");
        bootScreen.classList.add("booting");
        bootLog.replaceChildren();
        beginBoot();
      }

      bootButton.addEventListener("click", startBootSequence);

      stationReturn.addEventListener("click", closeStationExplorer);
      document.getElementById("station-office-exit").addEventListener("click", function () { moveStationRoom("hall"); });
      document.getElementById("station-terminal-return").addEventListener("click", returnToComputer);
      document.getElementById("station-hall-office").addEventListener("click", function () { moveStationRoom("office"); });
      document.getElementById("station-hall-instruments").addEventListener("click", function () { moveStationRoom("instruments"); });
      document.getElementById("station-hall-dark-door").addEventListener("click", openUnmarkedStationDoor);
      document.getElementById("station-instruments-hall").addEventListener("click", function () { moveStationRoom("hall"); });
      document.getElementById("station-recorder-inspect").addEventListener("click", function () {
        stationTapeConsole.hidden = false;
        stationTapePlay.focus();
      });
      stationTapeClose.addEventListener("click", function () {
        stationTapeConsole.hidden = true;
        document.getElementById("station-recorder-inspect").focus();
      });
      stationTapePosition.addEventListener("input", function () {
        stationTapeTime.textContent = "23:" + String(Number(stationTapePosition.value)).padStart(2, "0");
      });
      document.getElementById("station-tape-back").addEventListener("click", function () {
        stationTapePosition.value = String(Math.max(Number(stationTapePosition.min), Number(stationTapePosition.value) - 1));
        stationTapePosition.dispatchEvent(new Event("input", { bubbles: true }));
      });
      document.getElementById("station-tape-forward").addEventListener("click", function () {
        stationTapePosition.value = String(Math.min(Number(stationTapePosition.max), Number(stationTapePosition.value) + 1));
        stationTapePosition.dispatchEvent(new Event("input", { bubbles: true }));
      });
      stationTapePlay.addEventListener("click", playStationTape);
      document.addEventListener("keydown", function (event) {
        if (stationExplorer.hidden || event.key !== "Escape") return;
        event.preventDefault();
        if (!stationTapeConsole.hidden) {
          stationTapeConsole.hidden = true;
          document.getElementById("station-recorder-inspect").focus();
        } else closeStationExplorer();
      });
      document.addEventListener("visibilitychange", function () {
        if (stationExplorer.hidden) return;
        if (document.hidden) audioEngine.stopStationAmbience();
        else if (soundEnabled) audioEngine.startStationAmbience();
      });

      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const value = input.value;
        input.value = "";
        updateCommandMirror();
        runCommand(value);
        if (workstation.classList.contains("is-live") && !receptionActive && !crtPowerDisconnected && stationExplorer.hidden) input.focus();
      });

      document.addEventListener("keydown", function (event) {
        if (!whiteNoiseActive) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        stopWhiteNoiseMode();
        if (event.key === "Tab" && soundEnabled) audioEngine.playKeySound(event.key);
        updateCommandMirror();
        input.focus();
      }, true);

      input.addEventListener("keydown", function (event) {
        if (handleArcadeKey(event)) {
          if (soundEnabled && (event.key.length === 1 || event.key === "Backspace" || event.key === "Enter" || event.key === "Tab")) {
            audioEngine.playKeySound(event.key);
          }
          updateCommandMirror();
          return;
        }

        let refreshMirror = false;
        if (event.key === "ArrowUp") {
          event.preventDefault();
          if (historyIndex > 0) historyIndex--;
          input.value = history[historyIndex] || "";
          refreshMirror = true;
        } else if (event.key === "ArrowDown") {
          event.preventDefault();
          if (historyIndex < history.length) historyIndex++;
          input.value = history[historyIndex] || "";
          refreshMirror = true;
        } else if (event.key === "Tab" && !event.shiftKey) {
          event.preventDefault();
          refreshMirror = completeInput();
        }
        if (refreshMirror) {
          if (event.key !== "Tab") input.setSelectionRange(input.value.length, input.value.length);
          updateCommandMirror();
        }
        if (soundEnabled && (event.key.length === 1 || event.key === "Backspace" || event.key === "Enter" || event.key === "Tab")) {
          audioEngine.playKeySound(event.key);
        }
      });

      input.addEventListener("input", updateCommandMirror);
      input.addEventListener("select", updateCommandMirror);
      input.addEventListener("scroll", updateCommandMirror);
      input.addEventListener("focus", updateCommandMirror);
      input.addEventListener("blur", updateCommandMirror);
      input.addEventListener("keyup", function (event) {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight" ||
            event.key === "Home" || event.key === "End") {
          updateCommandMirror();
        }
      });

      terminal.addEventListener("click", function (event) {
        if (event.target.closest("button")) return;
        input.focus();
      });

      terminal.addEventListener("scroll", function () {
        terminalWasAtBottom = terminal.scrollHeight - terminal.scrollTop - terminal.clientHeight <= 3;
      });

      document.getElementById("clear-button").addEventListener("click", function () {
        clearTerminalOutput();
        input.focus();
      });

      soundToggle.addEventListener("click", function () {
        toggleSound();
        input.focus();
      });

      function toggleSound() {
        const enabled = !soundEnabled;
        setSound(enabled);
        savedSound = soundEnabled;
        saveProgress();
        if (enabled) audioEngine.playKeySound("Enter");
      }

      crtExitButton.addEventListener("click", powerOff);
      crtSoundButton.addEventListener("click", function () {
        toggleSound();
        crtSoundButton.focus();
      });

      crtLoosePlug.addEventListener("pointerdown", function (event) {
        if (!crtPowerDisconnected || !event.isPrimary || event.button !== 0) return;
        event.preventDefault();
        const offset = getCrtPlugOffset();
        crtPlugDrag = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          offsetX: offset.x,
          offsetY: offset.y
        };
        crtLoosePlug.classList.add("is-dragging");
        crtLoosePlugVisual.classList.add("is-dragging");
        crtLoosePlug.setPointerCapture(event.pointerId);
      });

      crtLoosePlug.addEventListener("pointermove", function (event) {
        if (!crtPlugDrag || event.pointerId !== crtPlugDrag.pointerId) return;
        setCrtPlugOffset(
          crtPlugDrag.offsetX + event.clientX - crtPlugDrag.startX,
          crtPlugDrag.offsetY + event.clientY - crtPlugDrag.startY
        );
      });

      function finishCrtPlugDrag(event) {
        if (!crtPlugDrag || event.pointerId !== crtPlugDrag.pointerId) return;
        crtPlugDrag = null;
        crtLoosePlug.classList.remove("is-dragging");
        crtLoosePlugVisual.classList.remove("is-dragging");
        if (!tryReconnectCrtPower()) {
          crtPowerMessage.textContent = "Glissez la fiche jusqu'au centre de la prise murale.";
        }
      }

      crtLoosePlug.addEventListener("pointerup", finishCrtPlugDrag);
      crtLoosePlug.addEventListener("pointercancel", function (event) {
        if (!crtPlugDrag || event.pointerId !== crtPlugDrag.pointerId) return;
        crtPlugDrag = null;
        crtLoosePlug.classList.remove("is-dragging");
        crtLoosePlugVisual.classList.remove("is-dragging");
      });

      crtLoosePlug.addEventListener("focus", function () {
        crtLoosePlugVisual.classList.add("is-focused");
      });

      crtLoosePlug.addEventListener("blur", function () {
        crtLoosePlugVisual.classList.remove("is-focused");
      });

      crtLoosePlug.addEventListener("keydown", function (event) {
        if (!crtPowerDisconnected) return;
        const directions = {
          ArrowUp: [0, -22],
          ArrowDown: [0, 22],
          ArrowLeft: [-22, 0],
          ArrowRight: [22, 0]
        };
        const direction = directions[event.key];
        if (!direction) return;
        event.preventDefault();
        const offset = getCrtPlugOffset();
        setCrtPlugOffset(offset.x + direction[0], offset.y + direction[1]);
        if (!tryReconnectCrtPower()) {
          crtPowerMessage.textContent = "Déplacez la fiche avec les flèches jusqu'à la prise murale.";
        }
      });

      crtLoosePlug.addEventListener("click", function (event) {
        if (event.detail !== 0 || !crtPowerDisconnected) return;
        if (!tryReconnectCrtPower()) {
          crtPowerMessage.textContent = "Déplacez la fiche avec les flèches jusqu'à la prise murale.";
        }
      });

      function applyCrtMode(enabled, keepBottom) {
        const wasEnabled = consoleFrame.classList.contains("crt-mode");
        if (!enabled) {
          clearReception();
          receptionTriggered = false;
          stopWhiteNoiseMode();
          hideTestPattern();
          if (crtPowerEventTimer !== null) window.clearTimeout(crtPowerEventTimer);
          crtPowerEventTimer = null;
          crtPowerEventTriggered = false;
        }
        consoleFrame.classList.toggle("crt-mode", enabled);
        workstation.classList.toggle("crt-view", enabled);
        document.body.classList.toggle("crt-view", enabled);
        crtToggle.setAttribute("aria-pressed", String(enabled));
        crtToggle.textContent = enabled ? "CRT : ON" : "CRT : OFF";
        savedCrt = enabled;
        saveProgress();
        if (enabled && !wasEnabled) {
          crtPowerEventTriggered = false;
          scheduleCrtPowerEvent();
          receptionTriggered = false;
          scheduleReceptionEvent();
        }
        if (enabled) {
          updateCommandMirror();
        } else {
          commandMirror.replaceChildren();
        }
        window.requestAnimationFrame(function () {
          if (keepBottom) scrollToBottom();
        });
      }

      async function transitionCrtMode(requestedMode) {
        if (crtTransitioning || poweringOff || crtPowerDisconnected || receptionActive) return;
        const enabled = typeof requestedMode === "boolean"
          ? requestedMode
          : crtToggle.getAttribute("aria-pressed") !== "true";
        if (enabled === consoleFrame.classList.contains("crt-mode")) return;
        const keepBottom = terminalWasAtBottom;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
            typeof workstation.animate !== "function") {
          applyCrtMode(enabled, keepBottom);
          input.focus();
          return;
        }

        crtTransitioning = true;
        crtToggle.disabled = true;
        crtExitButton.disabled = true;
        let outgoing;
        let incoming;
        try {
          const travel = Math.min(window.innerWidth * .56, 880);
          const exitDirection = enabled ? -1 : 1;
          const enterDirection = -exitDirection;
          outgoing = workstation.animate([
            { opacity: 1, transform: "translate3d(0, 0, 0) rotateY(0) scale(1)", filter: "blur(0)" },
            {
              opacity: .06,
              transform: "translate3d(" + exitDirection * travel + "px, 0, 0) rotateY(" + exitDirection * 8 + "deg) scale(.94)",
              filter: "blur(2px)"
            }
          ], { duration: 340, easing: "cubic-bezier(.55, 0, .8, .25)", fill: "forwards" });
          await outgoing.finished;
          if (poweringOff || !workstation.classList.contains("is-live")) return;

          applyCrtMode(enabled, keepBottom);
          outgoing.cancel();
          incoming = workstation.animate([
            {
              opacity: .06,
              transform: "translate3d(" + enterDirection * travel + "px, 0, 0) rotateY(" + enterDirection * 8 + "deg) scale(.94)",
              filter: "blur(3px)"
            },
            { opacity: 1, transform: "translate3d(0, 0, 0) rotateY(0) scale(1)", filter: "blur(0)" }
          ], { duration: 760, easing: "cubic-bezier(.16, .76, .25, 1)", fill: "forwards" });
          await incoming.finished;
        } finally {
          if (outgoing) outgoing.cancel();
          if (incoming) incoming.cancel();
          crtTransitioning = false;
          if (!poweringOff) {
            crtToggle.disabled = false;
            crtExitButton.disabled = false;
          }
          if (workstation.classList.contains("is-live")) input.focus();
        }
      }

      crtToggle.addEventListener("click", transitionCrtMode);

      function updateClock() {
        clock.textContent = new Date().toLocaleTimeString("fr-FR", { hour12: false });
      }
      window.addEventListener("resize", function () {
        const keepBottom = terminalWasAtBottom;
        if (keepBottom) window.requestAnimationFrame(scrollToBottom);
        if (crtPowerDisconnected) {
          const offset = getCrtPlugOffset();
          setCrtPlugOffset(offset.x, offset.y);
        }
      });
      updateClock();
      window.setInterval(updateClock, 1000);
      loadSave();
      initializeTerminal();
    }());