import argparse
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "README.md"
DESTINATION = ROOT / "js" / "readme.js"


def main():
    parser = argparse.ArgumentParser(description="Synchronise le guide du terminal.")
    parser.add_argument("--check", action="store_true", help="Vérifie la copie sans la modifier.")
    args = parser.parse_args()

    readme = SOURCE.read_text(encoding="utf-8")
    lines = [
        "    " + json.dumps(line, ensure_ascii=True)
        for line in readme.split("\n")
    ]
    content = (
        '(function () {\n  "use strict";\n  window.VesperReadme = [\n'
        + ",\n".join(lines)
        + '\n  ].join("\\n");\n}());\n'
    )

    if args.check:
        if not DESTINATION.is_file() or DESTINATION.read_text(encoding="utf-8") != content:
            raise SystemExit("Le guide virtuel n'est pas synchronisé avec README.md.")
        print("Guide virtuel synchronisé.")
    else:
        with DESTINATION.open("w", encoding="utf-8", newline="\n") as destination:
            destination.write(content)
        print("Guide virtuel mis à jour.")


if __name__ == "__main__":
    main()
