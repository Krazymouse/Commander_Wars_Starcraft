#!/usr/bin/env python3
"""Prepare a native combat profile or validate its official client log."""
import argparse
import csv
import json
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parents[3]
MATRIX = SOURCE / "docs/starcraft-wars/StarCraft_Wars_Damage_Matrix_v0.1.csv"
INDIRECT = {"SC_REAVER": (2, 3), "SC_TEMPEST": (2, 4), "SC_SIEGE_TANK_SIEGE": (3, 6)}
LIMITED = {"SC_MARAUDER", "SC_BANSHEE", "SC_VIKING_FIGHTER", "SC_VIKING_ASSAULT",
           "SC_SIEGE_TANK_TANK", "SC_SIEGE_TANK_SIEGE", "SC_REAVER"}


def unit_id(name):
    return "SC_" + name.upper().replace("(", "").replace(")", "").replace(" ", "_")


def scenarios():
    with MATRIX.open(encoding="utf-8-sig", newline="") as source:
        headings, *rows = csv.reader(source)
    cases = []
    for name, *values in rows:
        attacker = unit_id(name)
        minimum, maximum = INDIRECT.get(attacker, (1, 1))
        for heading, value in zip(headings[1:], values, strict=True):
            defender = unit_id(heading)
            base = int(value) if value.isdecimal() else -1
            variants = [("stationary", minimum), ("moved", minimum)]
            if base > 0 and attacker in INDIRECT:
                variants.extend([("maximum", maximum), ("too_close", minimum - 1)])
            if base > 0:
                variants.append(("too_far", maximum + 1))
                if attacker in LIMITED:
                    variants.append(("exhausted", minimum))
                if defender in LIMITED and attacker not in INDIRECT:
                    variants.append(("counter_exhausted", minimum))
                if defender == "SC_OBSERVER" and attacker in INDIRECT:
                    variants.append(("hidden", minimum))
            for label, distance in variants:
                moved = label == "moved"
                legal = (base > 0 and minimum <= distance <= maximum and label not in {"exhausted", "hidden"}
                         and (not moved or attacker != "SC_SIEGE_TANK_SIEGE"))
                cases.append({
                    "id": len(cases), "attacker": attacker, "defender": defender, "base": base,
                    "case": label, "distance": distance, "moved": moved, "revealed": (
                        defender == "SC_OBSERVER" and label != "hidden"),
                    "exhausted": label == "exhausted", "counterExhausted": label == "counter_exhausted",
                    "expected": legal,
                })
    return cases


def prepare(profile, map_name, smoke):
    profile = profile.resolve()
    map_directory = profile / "maps/2_player"
    map_directory.mkdir(parents=True, exist_ok=True)
    cases = scenarios()
    if smoke:
        pairs = {("SC_VULTURE", "SC_ARCHON"), ("SC_ZEALOT", "SC_MARINE"),
                 ("SC_VIKING_FIGHTER", "SC_PHOENIX"), ("SC_TEMPEST", "SC_OBSERVER"),
                 ("SC_MARINE", "SC_OBSERVER"), ("SC_VULTURE", "SC_PHOENIX")}
        cases = [item for item in cases if (item["attacker"], item["defender"]) in pairs]
    payload = {"mapDirectory": map_directory.as_posix() + "/", "mapName": map_name, "cases": cases}
    (profile / "init.js").write_text("var SC_AUDIT = " + json.dumps(payload) + ";\n" +
                                    (HERE / "combat.js").read_text(encoding="utf-8"), encoding="utf-8")


def report(log, destination):
    observed = {}
    for line in log.read_text(encoding="utf-8", errors="replace").splitlines():
        marker = re.search(r"SC_AUDIT result (\{.*\})", line)
        if marker:
            result = json.loads(marker[1])
            if result["id"] in observed:
                raise ValueError(f"Duplicate native result {result['id']}")
            observed[result["id"]] = result
    checks = []
    cases = scenarios()
    matrix = {(case["attacker"], case["defender"]): case["base"] for case in cases}
    for case in cases:
        actual = observed.get(case["id"])
        verdict = "missing"
        if actual:
            allowed = case["expected"]
            valid = (actual["baseDamage"] == case["base"] and not actual["secondaryWeapon"]
                     and actual["attackerDamageId"] == case["attacker"]
                     and actual["defenderDamageId"] == case["defender"]
                     and actual["fire"] == actual["executed"] == allowed)
            if actual["nativeEligible"] != allowed:
                valid &= case["moved"] and case["attacker"] == "SC_SIEGE_TANK_SIEGE"
            if case["case"] == "hidden":
                valid &= not actual["visible"]
            if case["revealed"]:
                valid &= actual["visible"]
            if allowed and actual["executed"]:
                valid &= (actual["fireChecked"] and actual["attackWeaponSlot"] == 0
                          and actual["attackDamage"] > 0 and actual["defenderHp"] < 10)
                if actual["attackerHp"] > 0:
                    decrement = 1 if case["attacker"] in LIMITED else 0
                    valid &= actual["spent"] and actual["ammoAfter"] == actual["ammoBefore"] - decrement
                if actual["defenderHp"] > 0:
                    counter = (case["distance"] == 1 and case["defender"] not in INDIRECT
                               and matrix[case["defender"], case["attacker"]] > 0
                               and not case["counterExhausted"])
                    valid &= (actual["counterDamage"] >= 0) == counter
                    valid &= actual["counterWeaponSlot"] == (0 if counter else -1)
                    valid &= (actual["attackerHp"] < 10) == (actual["counterDamage"] > 0)
                    decrement = 1 if counter and case["defender"] in LIMITED else 0
                    valid &= actual["counterAmmoAfter"] == actual["counterAmmoBefore"] - decrement
            verdict = "pass" if valid else "fail"
        checks.append({**case, "verdict": verdict, "actual": actual})
    with destination.open("w", encoding="utf-8") as output:
        for check in checks:
            output.write(json.dumps(check, separators=(",", ":")) + "\n")
    passes = sum(check["verdict"] == "pass" for check in checks)
    print(f"{passes}/{len(checks)} scenarios passed across {len(matrix)} matchups, {len(observed)} observed.")
    return passes == len(checks)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    setup = commands.add_parser("prepare")
    setup.add_argument("profile", type=Path)
    setup.add_argument("--map-name", default="CombatAudit.map")
    setup.add_argument("--smoke", action="store_true")
    results = commands.add_parser("report")
    results.add_argument("log", type=Path)
    results.add_argument("destination", type=Path)
    args = parser.parse_args()
    if args.command == "prepare":
        prepare(args.profile, args.map_name, args.smoke)
    else:
        raise SystemExit(0 if report(args.log, args.destination) else 1)
