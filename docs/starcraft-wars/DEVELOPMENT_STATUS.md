# StarCraft Wars development status

## Phase 1

Version 0.1.0 implements Raynor and the Marine in the native Commander Wars mod system. Gameplay follows the [GDD](StarCraft_Wars_GDD_v0.1.md) and [damage matrix](StarCraft_Wars_Damage_Matrix_v0.1.csv). The implementation was checked against branch revision `5841eefe5655a5349ce35e6e78bf9c0a0bb99cad` and the [technical audit](TECHNICAL_AUDIT_v0.1.md).

| File under `mods/starcraft_wars/` | Purpose |
| --- | --- |
| `mod.txt` | Registers a gameplay mod with version 0.1.0. |
| `scripts/cos/co_sc_raynor.js` | Registers Raynor in the Orange Star selector, supplies the Factory roster and configures the 4+2-star meter. |
| `scripts/units/sc_marine.js` | Registers a 1,000-fund Infantry unit with 3 movement, 2 vision, range 1, unlimited ammo and native capture. |
| `scripts/weapons/weapon_sc_marine.js` | Stores all 21 approved Marine damage entries, including air targets. Marine versus Marine is 55% base damage. Unknown targets return the native invalid-target value. |
| `scripts/battleanimations/battleanimation_sc_marine.js` | Maps the Marine ID to native Infantry battle animations. |
| `images/co/res.xml` | Maps Raynor's portrait and animation IDs to native Andy images. |
| `tests/phase1.test.cjs` | Checks unit setup, damage data, roster precedence, power gating and sprite delegation. |

Future content can use `CO_SC_<name>`, `SC_<unit>[_<form>]`, `WEAPON_SC_<unit>[_<form>]` and `ACTION_SC_<name>`. Each resource script's filename stem maps to its uppercase global. Battle animations use the native `BATTLEANIMATION_<unit ID>` convention. Keep registered IDs stable across saves and multiplayer builds.

## Native integration and audit findings

- The [worker](../../coreengine/workerObject.cpp) loads general script definitions before the building, commander, action, unit, weapon and battle-animation managers. [Resource discovery](../../resource_management/ressourcemanagement.h) visits base scripts before enabled mod scripts within each category. The mod uses native global definitions and looks up unit assets through the Infantry handlers.
- [Building production](../../game/building.cpp) appends CO entries, applies all prefixed removals, and then filters against the player's enabled build list and CO-unit rule. Raynor removes every enabled unit other than the Marine at a Factory, and every enabled unit at other properties. This covers contributions from a second CO through that same path. The [native build action](../../resources/scripts/actions/ACTION_BUILD_UNITS.js) handles costs, unit limits, spawning and the newly purchased unit's acted state.
- [CO power eligibility](../../game/co.cpp) reads the meter directly. Raynor has the approved four normal and two additional superpower stars, and his combat-charge hook is inert in Phase 1. Use ordinary maps for this test. For maps or rules that explicitly fill meters, enable the native **No Powers** rule. Scripted direct calls to native activation are outside this prototype's match setup.
- [Unit movement](../../game/unit.cpp) clamps movement to current fuel. Marine uses 99 native fuel, refilled at the start of its owner's turn. The native unit information panel still displays fuel. Native resupply can move current ammo from −1 to −2 by adding the negative maximum. The engine treats those values as unlimited and suppresses the low-ammo indicator. Detailed battle animation dispatch derives its script name from the Marine ID, so it needs the separate Infantry animation alias.
- The reviewed fork's base `resources/scripts/general/weapon.js` has an object initializer at line 3 that fails `node --check`. The shipped Beta 40.1 Build 1 runtime initialized the native `WEAPON` object and loaded the mod successfully. The fork itself was reviewed statically. Its base scripts were left as supplied.

## Install and play

1. Use the regular Commander Wars client. Runtime testing used the official [Beta 40.1 Build 1 Linux release](https://github.com/Robosturm/Commander_Wars/releases/tag/Beta_40_1_Build1).
2. Copy this repository's `mods/starcraft_wars` folder into the client data directory's `mods` folder. The game should find `mods/starcraft_wars/mod.txt`. Use the active Commander Wars user-data directory on packaged installs. Desktop clients support launching with `--userPath /path/to/game-data` to select an explicit directory.
3. Open **Options → Mods**, enable **StarCraft Wars**, apply the change and restart the game. For the first test, use StarCraft Wars as the only gameplay mod. On the tested release, `--mods mods/starcraft_wars` also enables the mod at launch.
4. Start a local match with two human players. Choose **Raynor** under **Orange Star** for both players, with one CO per player. Leave **CO Units** enabled and make sure **Marine** is enabled in both players' unit build lists. If a saved map or rules preset supplies its own build list, update it in the player setup. Use clear weather, fog off, no CO perks, and disable unit ranks for the combat check.

## Reproduce the Phase 1 checks

Use a two-player map with an owned Factory and HQ for each side, a neutral town within three clear movement points of the first Factory, and enough starting funds or property income for purchases. Use the map editor to make this layout if needed. Place parallel routes from the two Factories to adjacent road tiles for the mirror combat check.

1. **Registration and production.** Check Raynor's portrait and 4+2-star meter. Open an empty owned Factory (labeled **Base** in the client) with at least 1,000 funds. The menu should list Marine for 1,000 funds. Buy one and verify the funds deduction and that the Marine becomes available to act on the next owner turn. With Raynor, check any Airport, Harbour or Amphibious Factory owned by that player for an empty roster.
2. **Movement and capture.** Move the Marine across up to three 1-cost tiles. Move onto the neutral town and select **Capture**. With full HP, capture on two owner turns and check property ownership. Confirm the Marine keeps its normal movement range over subsequent turns without refuelling.
3. **Mirror combat and ammo.** Place two full-HP enemy Marines adjacent on roads with ranks, perks and CO bonuses off. Check the matchup's 55% base damage using the native damage table, or compare the preview's damage range against that base and the selected native luck rules. Fire and verify the defender counters if it survives. Native combat applies remaining defender HP, terrain, luck and rounding. Check there is no ammo consumption or low-ammo indicator, including after a second round of attacks or property resupply.
4. **Turns and persistence.** End both players' turns and verify income and action availability. Save during a match with a damaged Marine and a partially captured town. Reload with the same mod enabled and check commander, funds, HP, unlimited ammo, capture progress, active player and acted status.
5. **Vanilla regression.** Start a separate match with stock COs while the mod is enabled. Check that Andy can still purchase normal Factory units and that Marine never appears in his menu. Verify a vanilla Infantry purchase, move and attack, then repeat with StarCraft Wars disabled.
6. **Multiplayer.** Use two trusted clients with the same game build, StarCraft Wars version, map and gameplay mod setup. Host a native multiplayer match and join with the second client. Repeat purchase, movement, capture, mirror combat and end turn. Compare the active player, funds, positions, HP, property ownership and ammo on each client after every action. If testing a dedicated server, install the same mod on the server as well.

## Verification record

- **Script checks.** Run `node mods/starcraft_wars/tests/phase1.test.cjs` from the source checkout with Node.js 18 or later. Five checks passed. The test compares the complete Marine row against the CSV and uses mocked native state for roster and power eligibility. The manifest and portrait aliases also passed structural checks.
- **Native test infrastructure.** Commander Wars' `tests/` CTest suite covers framework lifetime and matchmaking logic. The gameplay smoke test used the game's `init.js` startup hook, as demonstrated by `_test/init.js`, and the official Linux client.
- **Native startup and rules.** The client loaded all four custom scripts and all four Raynor portrait assets. Native checks found the CO in the selection registry, returned only `SC_MARINE` for Raynor's Factory, returned empty lists for Raynor's Airport and Harbour, and preserved vanilla Infantry in Andy's Factory with no Marine entry. The client reported the expected unit stats and capture action, 55% mirror base damage, an invalid vanilla target, unlimited ammo through shot deduction and refill, fuel refresh, and a 4+2-star meter with neither activation eligible after a simulated combat charge.
- **Local hotseat match.** Both players used Raynor. A Factory purchase deducted 1,000 funds and the Marine became ready on its next owner turn. A mirror attack on plains with native terrain and luck ran the Infantry battle animation and left the attacker at 8 displayed HP and the defender at 5, confirming a counterattack. The purchased Marine moved to a neutral town and reduced resistance from 20 to 10. Quicksave and reload preserved both commanders, funds, day, active player, unit HP and position, and the capturer's acted state, fuel, unlimited ammo and capture progress. Another turn cycle refreshed its fuel, and a second Capture transferred the town and increased Raynor's income by 1,000.
- **Pending.** Two-client multiplayer synchronization, a full vanilla match regression, air combat against future roster entries, and an in-engine run of the fork build. The native CTest suite was inspected and the gameplay checks above used the shipped client.

## Phase 2

- Resolve the fork's base weapon script discrepancy and run the smoke checks on the exact runtime intended for distribution. Repeat the match on two multiplayer clients with identical builds before expanding the roster.
- Add Artanis and a small second roster increment. Verify Factory and Airport isolation, an approved air target, and each new damage row in-engine before expanding to all forms.
- Establish expected behavior for mixed CO slots, pre-deployed vanilla armies and custom map rules. Confirm whether a future engine UI hook can suppress fuel display for custom units while keeping the native movement clamp.
