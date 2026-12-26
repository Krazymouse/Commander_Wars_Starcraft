"""Build an official-client init script in a disposable Commander Wars profile."""
import argparse
import csv
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
MATRIX = HERE.parents[3] / "docs/starcraft-wars/StarCraft_Wars_Damage_Matrix_v1.1.21.csv"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("profile", type=Path)
    parser.add_argument("--role", choices=["single", "host", "guest"], default="single")
    args = parser.parse_args()
    profile = args.profile.resolve()
    maps = profile / "maps/2_player"
    maps.mkdir(parents=True, exist_ok=True)
    (profile / "savegames").mkdir(exist_ok=True)
    with MATRIX.open(encoding="utf-8-sig", newline="") as source:
        rows = csv.reader(source)
        next(rows)
        matrix = []
        for name, *values in rows:
            unit = "SC_" + name.upper().replace("(", "").replace(")", "").replace(" ", "_")
            matrix.append([unit, *(-1 if v == "—" else int(v) for v in values)])
    config = dict(mapDirectory=maps.as_posix() + "/", mapName="Logistics.map",
                  saveName=(profile / "savegames/Check.sav").as_posix(), matrix=matrix)
    script = "var SC_AUDIT=" + json.dumps(config) + ";\n"
    script += (HERE / "logistics_v1121.js").read_text(encoding="utf8")
    if args.role != "single":
        script += "\nvar isHost=" + json.dumps(args.role == "host") + ";\n"
        script += (HERE / "logistics_direct_v1121.js").read_text(encoding="utf8")
    output = profile / "logistics.js"
    output.write_text(script, encoding="utf8")
    print(output)


if __name__ == "__main__":
    main()
