#!/usr/bin/env python3
"""Build and validate the standalone Commander Wars mod archive."""
import argparse
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

MOD = Path(__file__).resolve().parent
ASSETS = {
    *(f"images/co/co_sc_{co}+{sheet}.png"
      for co in ("raynor", "artanis", "kerrigan") for sheet in ("nrm", "face", "mini", "info")),
    *(f"music/cos/starcraft_wars/{co}{suffix}.ogg"
      for co in ("raynor", "artanis", "kerrigan") for suffix in ("", "_power")),
}


def package(output_dir):
    manifest = MOD / "mod.txt"
    version = re.search(r"^version=(\d+\.\d+(?:\.\d+)?)$", manifest.read_text(), re.MULTILINE)
    if not version:
        raise ValueError("mod.txt must contain a two- or three-part version")

    sources = [manifest]
    for directory in ("images", "music", "scripts"):
        root = MOD / directory
        if not root.is_dir() or root.is_symlink():
            raise ValueError(f"Missing runtime directory {root}")
        for path in root.rglob("*"):
            if path.is_symlink():
                raise ValueError(f"Runtime files must be regular files: {path}")
            if path.is_file() and not any(part.startswith(".") for part in path.relative_to(root).parts):
                sources.append(path)

    files = {path.relative_to(MOD).as_posix(): path for path in sources}
    missing = ASSETS.difference(files)
    if missing:
        raise ValueError(f"Required commander assets missing: {sorted(missing)}")
    entries = {f"starcraft_wars/{name}": path for name, path in files.items()}
    if len(entries) != len({name.casefold() for name in entries}) or max(map(len, entries)) > 120:
        raise ValueError("Archive contains case-insensitive collisions or long Windows paths")

    name = f"StarCraft_Wars_v{version.group(1)}.zip"
    output_dir.mkdir(parents=True, exist_ok=True)
    destination = output_dir / name
    with TemporaryDirectory(dir=output_dir) as work:
        pending = Path(work) / name
        with ZipFile(pending, "w") as archive:
            for entry, path in sorted(entries.items()):
                info = ZipInfo(entry, date_time=(1980, 1, 1, 0, 0, 0))
                info.external_attr = 0o100644 << 16
                archive.writestr(info, path.read_bytes(), ZIP_DEFLATED, compresslevel=9)
        with ZipFile(pending) as archive:
            if sorted(archive.namelist()) != sorted(entries) or archive.testzip() is not None:
                raise ValueError("Archive validation failed")
            for entry, path in entries.items():
                if archive.read(entry) != path.read_bytes():
                    raise ValueError(f"Archive data differs from source: {entry}")
        pending.replace(destination)
    return destination


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=Path("dist"))
    print(package(parser.parse_args().output_dir))
