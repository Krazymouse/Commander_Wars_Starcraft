#!/usr/bin/env python3
"""Prepare a native combat profile or validate its official client log."""
import argparse
import csv
import json
from math import isclose
from pathlib import Path
import re
from uuid import uuid4

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parents[3]
MATRIX = SOURCE / "docs/starcraft-wars/StarCraft_Wars_Damage_Matrix_v0.1.csv"
MATRIX_V08 = SOURCE / "docs/starcraft-wars/StarCraft_Wars_Damage_Matrix_v0.8.csv"
MATRIX_V10 = SOURCE / "docs/starcraft-wars/StarCraft_Wars_Damage_Matrix_v1.1.12.csv"  # Current full-roster balance
INDIRECT = {"SC_REAVER": (2, 3), "SC_TEMPEST": (2, 4), "SC_SIEGE_TANK_SIEGE": (3, 6), "SC_RAVAGER": (3, 5)}
AIR = {"SC_BANSHEE", "SC_VIKING_FIGHTER", "SC_BATTLECRUISER", "SC_OBSERVER", "SC_PHOENIX",
       "SC_ARBITER", "SC_TEMPEST", "SC_MEDIVAC", "SC_SCOUT", "SC_WARP_PRISM"}
AIR |= {"SC_OVERLORD", "SC_OVERSEER", "SC_MUTALISK", "SC_CORRUPTOR", "SC_BROOD_LORD", "SC_VIPER"}
LIMITED = {"SC_MARAUDER": 5, "SC_BANSHEE": 6, "SC_VIKING_FIGHTER": 6,
           "SC_VIKING_ASSAULT": 6, "SC_SIEGE_TANK_TANK": 6,
           "SC_SIEGE_TANK_SIEGE": 6, "SC_REAVER": 2}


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


def counter_scenarios():
    stationary = [case for case in scenarios() if case["case"] == "stationary"]
    matrix = {(case["attacker"], case["defender"]): case["base"] for case in stationary}
    cases = []
    for case in stationary:
        attacker, defender = case["attacker"], case["defender"]
        reverse = matrix[defender, attacker]
        if case["base"] <= 0 or reverse <= 0 or attacker in INDIRECT or defender in INDIRECT:
            continue
        for label in ("counter_full", "counter_damaged_spent", "counter_empty"):
            if label == "counter_empty" and defender not in LIMITED:
                continue
            # A one-HP opener ensures even the damaged defender has a chance to respond.
            spent = label == "counter_damaged_spent"
            empty = label == "counter_empty"
            ammo = LIMITED.get(defender, -1)
            cases.append({**case, "id": len(cases), "case": label, "reverseBase": reverse,
                          "counterExpected": not empty, "moved": spent,
                          "counterExhausted": empty, "attackerHpBefore": 1,
                          "defenderHpBefore": 10 if label == "counter_full" else 4.5,
                          "defenderSpent": spent, "counterAmmo": 0 if empty else (1 if spent and ammo > 0 else ammo)})
    return cases


def scenarios_v08(v09=False, v10=False):
    with MATRIX_V10.open(encoding="utf-8-sig", newline="") as source:
        headings, *rows = csv.reader(source)
    if not v10:
        # Exercise only the original roster, using current balance values.
        headings = headings[:31]
        rows = [row[:31] for row in rows[:30]]
    cases = []
    matrix = {(unit_id(name), unit_id(heading)): int(value) if value.isdecimal() else -1
              for name, *values in rows for heading, value in zip(headings[1:], values, strict=True)}
    for (attacker, defender), base in matrix.items():
        researched = {"SC_HYDRALISK": "SC_RESEARCH_GROOVED", "SC_LURKER_BURROWED": "SC_RESEARCH_SEISMIC"}
        stationary = attacker in {"SC_SIEGE_TANK_SIEGE", "SC_LURKER_BURROWED"}
        missiles = attacker == "SC_GOLIATH" and defender in AIR
        minimum, maximum = INDIRECT.get(attacker, (1, 4 if attacker == "SC_GHOST" else (2 if v09 else 3) if missiles else 1))
        if attacker == "SC_LURKER_BURROWED":
            maximum = 2
        variants = [("stationary", minimum)]
        if base > 0:
            if not stationary:
                variants.append(("moved", maximum))
            variants.append(("too_far", maximum + 1))
            if attacker in INDIRECT:
                variants += [("maximum", maximum), ("too_close", minimum - 1)]
            if attacker in LIMITED:
                variants.append(("exhausted", minimum))
            if attacker == "SC_GOLIATH":
                variants.append(("missiles_empty", minimum))
                if missiles:
                    variants.append(("middle_range", 2))
            if attacker in researched:
                variants.append(("researched_stationary" if stationary else "researched_moved", maximum + 1))
            if v09 and (missiles or attacker == "SC_DRAGOON"):
                variants.append(("researched_moved", maximum + 1))
            if v09 and attacker == "SC_GOLIATH" and not missiles:
                variants.append(("researched_ground_too_far", 2))
            if (minimum == 1 and defender not in INDIRECT and "SC_BANELING" not in (attacker, defender)
                    and matrix[defender, attacker] > 0):
                variants.append(("damaged_counter", 1))
                if defender in LIMITED or (defender == "SC_GOLIATH" and attacker in AIR):
                    variants.append(("empty_counter", 1))
        for label, distance in variants:
            empty = label == "missiles_empty"
            counter_probe = label in {"damaged_counter", "empty_counter"}
            cases.append({"id": len(cases), "attacker": attacker, "defender": defender, "base": base,
                          "case": label, "moved": label in {"moved", "researched_moved"}, "distance": distance,
                          "revealed": defender in {"SC_OBSERVER", "SC_LURKER_BURROWED"}, "v08": True,
                          "attackSlot": int(missiles), "missilesEmpty": empty,
                          "exhausted": label == "exhausted",
                          "counterExhausted": label == "empty_counter",
                          "counterMissilesEmpty": label == "empty_counter" and defender == "SC_GOLIATH",
                          "damagedCounter": counter_probe,
                          "rangeResearch": ("SC_RESEARCH_ARES" if attacker == "SC_GOLIATH"
                                            else researched.get(attacker, "SC_RESEARCH_SINGULARITY")) if label.startswith("researched_") else "",
                          "expected": base > 0 and minimum <= distance <= maximum
                          and label != "exhausted" and not (empty and missiles) or label in {"researched_moved", "researched_stationary"}})
    return cases


def prepare(profile, map_name, smoke, counter, persistent, controls, v08, mechanics, research, v09, upgrades, v10=False, kerrigan=False, energy=False):
    profile = profile.resolve()
    map_directory = profile / "maps/2_player"
    map_directory.mkdir(parents=True, exist_ok=True)
    cases = scenarios_v08(v09 or v10, v10) if v08 or v09 or v10 else counter_scenarios() if counter else scenarios()
    if smoke:
        pairs = {("SC_VULTURE", "SC_ARCHON"), ("SC_ZEALOT", "SC_MARINE"),
                 ("SC_VIKING_FIGHTER", "SC_PHOENIX"), ("SC_TEMPEST", "SC_OBSERVER"),
                 ("SC_MARINE", "SC_OBSERVER"), ("SC_VULTURE", "SC_PHOENIX")}
        cases = [item for item in cases if (item["attacker"], item["defender"]) in pairs]
    payload = {"mapDirectory": map_directory.as_posix() + "/", "mapName": map_name, "cases": cases}
    script = "combat.js"
    if persistent or mechanics or research or upgrades or kerrigan or energy:
        saves = profile / "savegames"
        saves.mkdir(exist_ok=True)
        token = uuid4().hex
        payload = {"mapDirectory": payload["mapDirectory"], "mapName": map_name, "profile": str(profile),
                   "saveName": (saves / f"combat-persistence-{token}.sav").as_posix()}
        if controls:
            payload["controlSaveName"] = (saves / f"combat-controls-{token}.sav").as_posix()
        script = ("energy_v11.js" if energy else "kerrigan_v10.js" if kerrigan else "upgrade_v09.js" if upgrades else "research_v081.js" if research else "mechanics_v08.js" if mechanics
                  else "persistent_combat.js")
    (profile / "init.js").write_text("var SC_AUDIT = " + json.dumps(payload) + ";\n" +
                                    (HERE / script).read_text(encoding="utf-8"), encoding="utf-8")


def valid_counter(case, actual):
    attacker, defender = case["attacker"], case["defender"]
    counter = case["counterExpected"]
    ammo = case["counterAmmo"]
    return (actual["baseDamage"] == case["base"] and actual["reverseBaseDamage"] == case["reverseBase"]
            and actual["attackerDamageId"] == attacker and actual["defenderDamageId"] == defender
            and actual["weapon"] == "WEAPON_" + attacker and actual["counterWeapon"] == "WEAPON_" + defender
            and not actual["secondaryWeapon"] and not actual["counterSecondaryWeapon"]
            and actual["maxAmmo"] == LIMITED.get(attacker, -1)
            and actual["counterMaxAmmo"] == LIMITED.get(defender, -1)
            and actual["hasCounterAmmo"] == actual["reverseEligible"] == counter
            and actual["defenderSpentBefore"] == actual["defenderSpentAfter"] == case["defenderSpent"]
            and actual["attackerHpBefore"] == case["attackerHpBefore"]
            and actual["defenderHpBefore"] == case["defenderHpBefore"]
            and actual["nativeEligible"] and actual["fireChecked"] and actual["fire"] and actual["executed"]
            and actual["attackWeaponSlot"] == 0 and actual["defenderHp"] > 0
            and actual["counterWeaponSlot"] == (0 if counter else -1)
            and (actual["counterDamage"] >= 0) == counter
            and actual["counterAmmoBefore"] == ammo
            and actual["counterAmmoAfter"] == ammo - int(counter and ammo > 0)
            and isclose(actual["attackerHp"], max(0, case["attackerHpBefore"] -
                                                  max(0, actual["counterDamage"]) / 10), abs_tol=0.051))


def valid_v08(case, actual, matrix):
    attacker, defender = case["attacker"], case["defender"]
    if (actual["attackerDamageId"] != attacker or actual["defenderDamageId"] != defender
            or actual["baseDamage"] != case["base"]
            or actual["nativeEligible"] != case["expected"]
            or actual["fire"] != case["expected"] or actual["executed"] != case["expected"]):
        return False
    if not actual["executed"]:
        return True
    slot = case["attackSlot"]
    defender_slot = int(defender == "SC_GOLIATH" and attacker in AIR)
    counter = (case["distance"] == 1 and defender not in INDIRECT and matrix[defender, attacker] > 0
               and "SC_BANELING" not in (attacker, defender) and not case["counterExhausted"])
    valid = actual["fireChecked"] and actual["attackWeaponSlot"] == slot and actual["attackDamage"] >= 0
    if actual["attackerHp"] > 0:
        valid &= actual["spent"]
        valid &= actual["ammoAfter"] == actual["ammoBefore"] - int(attacker in LIMITED)
        valid &= actual["ammo2After"] == actual["ammo2Before"] - slot
    if attacker == "SC_BANELING":
        valid &= actual["attackerHp"] == 0
    if case["damagedCounter"]:
        valid &= actual["defenderHp"] > 0
    if actual["defenderHp"] > 0:
        valid &= (actual["counterDamage"] >= 0) == counter
        valid &= actual["counterWeaponSlot"] == (defender_slot if counter else -1)
        valid &= actual["counterAmmoAfter"] == actual["counterAmmoBefore"] - int(counter and defender in LIMITED)
        valid &= actual["counterAmmo2After"] == actual["counterAmmo2Before"] - int(counter and defender_slot)
    return valid


def report(log, destination, counter, v08, v09, v10=False):
    observed = {}
    for line in log.read_text(encoding="utf-8", errors="replace").splitlines():
        marker = re.search(r"SC_AUDIT result (\{.*\})", line)
        if marker:
            result = json.loads(marker[1])
            if result["id"] in observed:
                raise ValueError(f"Duplicate native result {result['id']}")
            observed[result["id"]] = result
    checks = []
    cases = scenarios_v08(v09 or v10, v10) if v08 or v09 or v10 else counter_scenarios() if counter else scenarios()
    matrix = {(case["attacker"], case["defender"]): case["base"] for case in cases}
    for case in cases:
        actual = observed.get(case["id"])
        verdict = "missing"
        if actual and (v08 or v09 or v10):
            verdict = "pass" if valid_v08(case, actual, matrix) else "fail"
        elif actual and counter:
            verdict = "pass" if actual["executed"] and valid_counter(case, actual) else "fail"
        elif actual:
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
                    can_counter = (case["distance"] == 1 and case["defender"] not in INDIRECT
                                   and matrix[case["defender"], case["attacker"]] > 0
                                   and not case["counterExhausted"])
                    valid &= (actual["counterDamage"] >= 0) == can_counter
                    valid &= actual["counterWeaponSlot"] == (0 if can_counter else -1)
                    valid &= (actual["attackerHp"] < 10) == (actual["counterDamage"] > 0)
                    decrement = 1 if can_counter and case["defender"] in LIMITED else 0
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
    mode = setup.add_mutually_exclusive_group()
    mode.add_argument("--counter", action="store_true")
    mode.add_argument("--persistent", action="store_true")
    mode.add_argument("--v08", action="store_true")
    mode.add_argument("--v09", action="store_true")
    mode.add_argument("--v10", action="store_true")
    mode.add_argument("--kerrigan", action="store_true")
    mode.add_argument("--energy", action="store_true")
    mode.add_argument("--mechanics", action="store_true")
    mode.add_argument("--research", action="store_true")
    mode.add_argument("--upgrades", action="store_true")
    setup.add_argument("--controls", action="store_true", help="Also exercise synthetic save-state controls")
    results = commands.add_parser("report")
    results.add_argument("log", type=Path)
    results.add_argument("destination", type=Path)
    results.add_argument("--counter", action="store_true")
    results.add_argument("--v08", action="store_true")
    results.add_argument("--v09", action="store_true")
    results.add_argument("--v10", action="store_true")
    args = parser.parse_args()
    if args.command == "prepare":
        if args.controls and not args.persistent:
            parser.error("--controls requires --persistent")
        prepare(args.profile, args.map_name, args.smoke, args.counter, args.persistent, args.controls,
                args.v08, args.mechanics, args.research, args.v09, args.upgrades, args.v10, args.kerrigan, args.energy)
    else:
        raise SystemExit(0 if report(args.log, args.destination, args.counter, args.v08, args.v09, args.v10) else 1)
