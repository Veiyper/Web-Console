(function () {
      "use strict";

      const { aliases, bootMessages, commandCatalog, commandNames, createVirtualDisk, pathCompletionCommands } = window.VesperData;
      const terminal = document.getElementById("terminal");
      const output = document.getElementById("output");
      const form = document.getElementById("command-form");
      const input = document.getElementById("command-input");
      const commandMirror = document.getElementById("command-mirror");
      const promptLabel = document.getElementById("prompt-label");
      const cwdStatus = document.getElementById("cwd-status");
      const soundToggle = document.getElementById("sound-toggle");
      const crtToggle = document.getElementById("crt-toggle");
      const consoleFrame = document.getElementById("console-frame");
      const workstation = document.getElementById("workstation");
      const bootScreen = document.getElementById("boot-screen");
      const bootButton = document.getElementById("boot-button");
      const bootLog = document.getElementById("boot-log");
      const soundStatus = document.getElementById("sound-status");
      const clock = document.getElementById("clock");
      let virtualDisk = createVirtualDisk();

      const history = [];
      const directoryStack = [];
      let historyIndex = 0;
      let currentPath = [];
      let previousPath = [];
      let bootTime = Date.now();
      let soundEnabled = false;
      let activeGame = null;
      let terminalWasAtBottom = true;
      const audioEngine = window.VesperAudio.create(
        function () { appendLine("Audio indisponible dans ce navigateur.", "error"); },
        function (error) {
          if (!soundEnabled) return;
          soundEnabled = false;
          soundToggle.setAttribute("aria-pressed", "false");
          soundToggle.textContent = "SON : OFF";
          soundStatus.textContent = "AUDIO BLOQUÉ";
          audioEngine.stopAmbient();
          appendLine("Le navigateur a bloqué l'audio : " + error.message, "error");
        }
      );

      function currentPrompt() {
        return "guest@vesper:" + formatPath(currentPath) + "$ ";
      }

      function updatePrompt() {
        promptLabel.textContent = currentPrompt();
        cwdStatus.textContent = formatPath(currentPath) + (currentPath.length === 0 ? "/" : "");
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

      function getNode(path) {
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
          .filter(function (name) { return showHidden || name.charAt(0) !== "."; })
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
        let names = commandNames.concat(Object.keys(aliases));
        if (includePrograms) {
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

        if (!command) {
          matches = getCommandCompletions(typed, true);
        } else if (["help", "man", "which"].indexOf(command) !== -1 && precedingArguments.length === 0) {
          matches = getCommandCompletions(typed, false);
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
          appendLine(matches.map(function (match) { return match.label; }).join("    "), "info");
          appendSpacer();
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

      function appendSpacer() {
        const spacer = document.createElement("div");
        spacer.className = "output-line spacer";
        spacer.setAttribute("aria-hidden", "true");
        appendMarkup(spacer);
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

      function wildcardMatch(name, pattern) {
        const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".");
        return new RegExp("^" + escaped + "$", "i").test(name);
      }

      function collectFindResults(node, path, pattern, results) {
        if (!node || node.type !== "directory") return;
        Object.keys(node.children).sort().forEach(function (name) {
          const childPath = path.concat(name);
          if (wildcardMatch(name, pattern)) results.push(formatPath(childPath));
          if (node.children[name].type === "directory") {
            collectFindResults(node.children[name], childPath, pattern, results);
          }
        });
      }

      function writeVirtualFile(path, contents) {
        if (!path.length) return "Un nom de fichier est requis.";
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
        soundStatus.textContent = enabled ? "AUDIO ACTIVÉ" : "AUDIO DÉSACTIVÉ";
        if (enabled) {
          if (!audioEngine.start()) {
            soundEnabled = false;
            soundToggle.setAttribute("aria-pressed", "false");
            soundToggle.textContent = "SON : OFF";
            soundStatus.textContent = "AUDIO INDISPONIBLE";
            return;
          }
          audioEngine.startAmbient();
        } else {
          audioEngine.stopAmbient();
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
        appendLine(currentPrompt() + trimmed, "command-line");

        const entered = parseArguments(trimmed);
        const typedCommand = (entered.shift() || "").toLowerCase();
        const expanded = aliases[typedCommand]
          ? parseArguments(aliases[typedCommand]).concat(entered)
          : [typedCommand].concat(entered);
        const command = (expanded.shift() || "").toLowerCase();
        const handler = handlers[command];
        if (handler) handler(expanded);
        else {
          const programPath = command.indexOf("/") === -1
            ? currentPath.concat(command)
            : resolvePath(command);
          const node = getNode(programPath);
          if (node && node.type === "program") launchProgram(node, expanded);
          else appendLine(command + ": commande inconnue. Essayez « help ».", "error");
        }
        if (workstation.classList.contains("is-live")) appendSpacer();
      }

      function launchProgram(node, args) {
        const runner = programHandlers[node.command];
        if (!runner) {
          appendLine("Le programme est illisible : " + node.command, "error");
          return;
        }
        runner(args);
      }

      const handlers = {
        help: function (args) { showHelp(args[0]); },
        man: function (args) { args[0] ? manual(args[0]) : appendLine("Utilisation : man COMMANDE", "error"); },
        ls: function (args) { listDirectory(args); },
        cd: function (args) {
          const next = !args[0] ? [] : args[0] === "-" ? previousPath.slice() : resolvePath(args[0]);
          const node = getNode(next);
          if (!node || node.type !== "directory") {
            appendLine("cd: dossier introuvable : " + args[0], "error");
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
          if (node.type === "directory") collectFindResults(node, path, pattern, results);
          else if (wildcardMatch(path[path.length - 1], pattern)) results.push(formatPath(path));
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
            const parentInfo = getParent(path);
            const parent = getNode(parentInfo.path);
            if (parents) {
              let cursor = [];
              let failed = false;
              path.forEach(function (segment) {
                cursor.push(segment);
                const existing = getNode(cursor);
                if (existing) {
                  if (existing.type !== "directory") failed = true;
                } else {
                  const parentNode = getNode(cursor.slice(0, -1));
                  if (!parentNode || parentNode.type !== "directory") failed = true;
                  else parentNode.children[segment] = directory({});
                }
              });
              if (failed) appendLine("mkdir: impossible de créer " + name, "error");
            } else if (getNode(path)) appendLine("mkdir: existe déjà : " + name, "error");
            else if (!path.length || !parent || parent.type !== "directory") appendLine("mkdir: dossier parent introuvable : " + name, "error");
            else parent.children[parentInfo.name] = directory({});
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
        clear: function () { output.replaceChildren(); },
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
          appendLine(randomItem([
            "Température du terminal : 19 °C. Probabilité de café : élevée.",
            "Le vent souffle du ventilateur vers le dossier docs.",
            "Indice UV : nul. Le soleil n'a pas trouvé le sous-sol.",
            "Risque de précipitations : 80 %, surtout si vous renversez votre café."
          ]), "info");
        },
        guess: function (args) {
          if (!activeGame || activeGame.type !== "hotcold") {
            appendLine("Aucune fréquence à deviner. Lancez hotcold.run dans ~/games/arcade.", "info");
            return;
          }
          const value = Number(args[0]);
          if (!Number.isInteger(value) || value < 1 || value > 50) {
            appendLine("Proposez un entier entre 1 et 50 : guess NOMBRE", "error");
            return;
          }
          activeGame.attempts++;
          if (value === activeGame.target) {
            appendLine("Fréquence trouvée en " + activeGame.attempts + " tentative(s). Le ventilateur applaudit en silence.", "success");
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
            appendLine("Utilisation : answer MOT", "error");
            return;
          }
          activeGame.attempts++;
          if (answer === activeGame.word.toLowerCase()) {
            appendLine("Déchiffré : " + activeGame.word + ". La machine retrouve un peu de confiance.", "success");
            activeGame = null;
          } else if (activeGame.attempts >= 5) {
            appendLine("La mémoire s'efface. Le mot était « " + activeGame.word + " ». Même le ventilateur avait oublié.", "info");
            activeGame = null;
          } else {
            appendLine("Ce n'est pas le mot. Le signal résiste (" + activeGame.attempts + "/5).", "error");
          }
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
            appendLine("Utilisation : repeat N N N N (quatre numéros entre 1 et 4)", "error");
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
        crt: function () {
          const enabled = consoleFrame.classList.contains("crt-mode");
          appendLine("ÉCRAN : " + (enabled ? "CRT incurvé actif" : "plat") + "  |  AUDIO : " + (soundEnabled ? "activé" : "désactivé"));
          appendLine("Les boutons CRT et SON dans la barre supérieure règlent les effets.", "info");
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
          appendLines([" ( (", "  ) )", "........", "|      |]", "|      |", "\\______/ "]);
          appendLine(randomItem([
            "Café virtuel prêt. Attention, il ne refroidit jamais.",
            "Café servi. Le mug est en lecture seule, comme tout le reste.",
            "Double espresso simulé. Votre processeur peut maintenant paniquer plus vite.",
            "Votre café est prêt. Le sucre est dans un fichier que nous n'avons pas les droits de lire."
          ]));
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
        true: function () {},
        false: function () { appendLine("code de sortie : 1", "info"); },
        reboot: function () { reboot(); },
        exit: function () { powerOff(); }
      };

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
          appendLine("Répétez avec repeat N N N N. repeat seul rejoue les tons.", "success");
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
        snake: function () {
          appendLines(["+----------+", "|  @~~~    |", "|      *   |", "|   o      |", "+----------+"]);
          appendLine(randomItem([
            "La démo est terminée. Le serpent a gardé le dernier pixel.",
            "Le serpent a mangé un pixel. Il regrette, c'était le curseur.",
            "Partie finie. Le serpent réclame un clavier plus long."
          ]), "info");
        },
        tetris: function () {
          appendLines(["+----------+", "|    []    |", "|    [][]  |", "|      []  |", "|  [][]    |", "+----------+"]);
          appendLine(randomItem([
            "Partie simulée. Aucun bloc n'a été blessé.",
            "Une ligne a disparu. Le terminal nie toute implication.",
            "Les blocs sont rangés. Pour une fois, les dossiers aussi."
          ]));
        },
        hotcold: function () {
          activeGame = { type: "hotcold", target: Math.floor(Math.random() * 50) + 1, attempts: 0 };
          appendLine("FRÉQUENCE CACHÉE — un entier de 1 à 50.");
          appendLine("La machine chauffe ou refroidit vos pistes. Huit essais avant l'amnésie.", "info");
          appendLine("Jouez avec : guess NOMBRE", "success");
        },
        cipher: function () {
          const puzzles = [
            { word: "PHOSPHORE", clue: "La matière qui donne au texte son humeur nocturne." },
            { word: "VENTILATEUR", clue: "La pièce qui travaille sans jamais demander de pause." },
            { word: "CATHODIQUE", clue: "La forme d'écran qui pèse autant qu'un petit meuble." }
          ];
          const puzzle = puzzles[Math.floor(Math.random() * puzzles.length)];
          activeGame = { type: "cipher", word: puzzle.word, attempts: 0 };
          appendLine("SIGNAL RETOURNÉ — " + puzzle.word.split("").reverse().join(""));
          appendLine("Indice : " + puzzle.clue, "info");
          appendLine("Cinq essais avant que la mémoire ne s'efface : answer MOT", "success");
        }
      };

      function initializeTerminal() {
        updatePrompt();
        appendLine("Session prête. Tapez « help » pour afficher les commandes disponibles.", "success");
        appendLine("Les jeux sont dans ~/games. Utilisez cd et ls pour les explorer; Tab complète aussi les chemins.", "info");
        appendSpacer();
      }

      function resetSession() {
        virtualDisk = createVirtualDisk();
        activeGame = null;
        history.length = 0;
        directoryStack.length = 0;
        historyIndex = 0;
        currentPath = [];
        previousPath = [];
        bootTime = Date.now();
        input.value = "";
        commandMirror.replaceChildren();
        commandMirror.style.transform = "translateX(0px)";
        output.replaceChildren();
        terminal.scrollTop = 0;
        terminalWasAtBottom = true;
        setSound(false);
        consoleFrame.classList.remove("crt-mode");
        workstation.classList.remove("crt-view");
        document.body.classList.remove("crt-view");
        crtToggle.setAttribute("aria-pressed", "false");
        crtToggle.textContent = "CRT : OFF";
        initializeTerminal();
      }

      function playBootSequence() {
        setSound(true);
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
            workstation.classList.add("is-live");
            workstation.setAttribute("aria-hidden", "false");
            bootScreen.classList.add("is-dismissed");
            window.setTimeout(function () {
              bootScreen.hidden = true;
              terminal.scrollTop = terminal.scrollHeight;
              input.focus();
            }, 600);
          }, 200);
        }

        showNextMessage();
      }

      function reboot() {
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
          playBootSequence();
        });
      }

      function powerOff() {
        resetSession();
        input.blur();
        workstation.classList.remove("is-live");
        workstation.setAttribute("aria-hidden", "true");
        bootScreen.hidden = false;
        bootScreen.classList.remove("booting");
        bootButton.disabled = false;
        bootLog.replaceChildren();
        bootScreen.classList.add("is-dismissed");
        window.requestAnimationFrame(function () {
          bootScreen.classList.remove("is-dismissed");
          bootButton.focus();
        });
      }

      function startBootSequence() {
        if (bootButton.disabled) return;
        bootButton.disabled = true;
        bootScreen.hidden = false;
        bootScreen.classList.remove("is-dismissed");
        bootScreen.classList.add("booting");
        bootLog.replaceChildren();
        playBootSequence();
      }

      bootButton.addEventListener("click", startBootSequence);

      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const value = input.value;
        input.value = "";
        updateCommandMirror();
        runCommand(value);
        if (workstation.classList.contains("is-live")) input.focus();
      });

      input.addEventListener("keydown", function (event) {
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
        } else if (event.key === "Tab") {
          event.preventDefault();
          refreshMirror = completeInput();
        }
        if (refreshMirror) {
          if (event.key !== "Tab") input.setSelectionRange(input.value.length, input.value.length);
          updateCommandMirror();
        }
        if (soundEnabled && (event.key.length === 1 || event.key === "Backspace" || event.key === "Enter")) {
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
        output.replaceChildren();
        input.focus();
      });

      soundToggle.addEventListener("click", function () {
        const enabled = !soundEnabled;
        setSound(enabled);
        if (enabled) audioEngine.playKeySound("Enter");
        input.focus();
      });

      crtToggle.addEventListener("click", function () {
        const enabled = crtToggle.getAttribute("aria-pressed") !== "true";
        const keepBottom = terminalWasAtBottom;
        consoleFrame.classList.toggle("crt-mode", enabled);
        workstation.classList.toggle("crt-view", enabled);
        document.body.classList.toggle("crt-view", enabled);
        crtToggle.setAttribute("aria-pressed", String(enabled));
        crtToggle.textContent = enabled ? "CRT : ON" : "CRT : OFF";
        if (enabled) {
          updateCommandMirror();
        } else {
          commandMirror.replaceChildren();
        }
        window.requestAnimationFrame(function () {
          if (keepBottom) scrollToBottom();
        });
        input.focus();
      });

      function updateClock() {
        clock.textContent = new Date().toLocaleTimeString("fr-FR", { hour12: false });
      }
      window.addEventListener("resize", function () {
        const keepBottom = terminalWasAtBottom;
        if (keepBottom) window.requestAnimationFrame(scrollToBottom);
      });
      updateClock();
      window.setInterval(updateClock, 1000);
      initializeTerminal();
    }());