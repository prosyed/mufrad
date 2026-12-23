"""Print metadata.status for each JSON file in one folder."""

import argparse
import json
from pathlib import Path


def read_status(path):
    try:
        with path.open(encoding="utf-8-sig") as file:
            data = json.load(file)
    except (ValueError, RecursionError):
        return "[invalid JSON]"
    except OSError as error:
        return f"[cannot read: {error.strerror}]"

    metadata = data.get("metadata") if isinstance(data, dict) else None
    if not isinstance(metadata, dict) or "status" not in metadata:
        return "[missing metadata.status]"

    status = metadata["status"]
    if isinstance(status, str):
        return status.strip() or "[empty status]"
    return json.dumps(status, ensure_ascii=False)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", nargs="?", type=Path,
                        default=Path(__file__).resolve().parent,
                        help="Folder to scan (default: script's folder)")
    folder = parser.parse_args().folder

    try:
        files = sorted(
            (p for p in folder.iterdir() if p.suffix.lower() == ".json" and p.is_file()),
            key=lambda p: p.name.casefold(),
        )
    except OSError as error:
        parser.error(f"{folder}: {error.strerror}")

    if not files:
        print(f"No JSON files found in {folder}")
        return

    width = max(len(p.name) for p in files)
    print(f"{'File':<{width}}  Status")
    for path in files:
        print(f"{path.name:<{width}}  {read_status(path)}")


if __name__ == "__main__":
    main()

input()
