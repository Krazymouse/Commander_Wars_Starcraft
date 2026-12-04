# StarCraft Wars development status

## Phase 1.5 stabilization

The supported runtime is official Commander Wars Beta 40.1 Build 1. Phase 1.5 used the published Linux x64 AppImage and verified its SHA-256 against the release asset digest. Install StarCraft Wars 0.1.0 as a gameplay mod for that release. [Official release](https://github.com/Robosturm/Commander_Wars/releases/tag/Beta_40_1_Build1)

| Check | Evidence and result |
| --- | --- |
| Base weapon script | Extracted `resources/scripts/general/weapon.js` directly from the AppImage's embedded Qt resources. It was byte-for-byte identical to the [fork copy](https://github.com/Krazymouse/Commander_Wars_Starcraft/blob/76a6ccd2085f13bfe6c1c2803024905196629ea2/resources/scripts/general/weapon.js), the [upstream release-tag copy](https://github.com/Robosturm/Commander_Wars/blob/b80b83a69e1385d4d5c6cbc585529980d0f48df7/resources/scripts/general/weapon.js), and upstream `master` at the time of comparison (Git blob `472d82787699f634dd18b68159671b86cb9c5450`). Node 24 rejects the object initializer `damageTable = []`. The official client's JavaScript engine evaluated the same initializer to an array and exposed `WEAPON.damageTable` and `WEAPON.calculateDamage` at runtime. The client resolved and applied Marine and Infantry damage in actual matches. The discrepancy is between the two parsers. |
| Native multiplayer | Two official Linux clients with separate data directories played Raynor versus Raynor over the built-in Direct Host/Join Address flow on loopback. Native input drove both sides. Read-only logging through the startup script captured game state after each action. All 11 post-start action snapshots and sync counters matched across clients. The logs contained no out-of-sync reports. |
| Vanilla gameplay | Played the same Andy mirror fixture on the official client with StarCraft Wars disabled and enabled. Both Factory menus had the same stock entries, including Infantry at 1,000 funds, and excluded the Marine. In both runs, buying Infantry deducted 1,000 funds and produced a spent unit. A predeployed Infantry moved two tiles, fired, and received a counterattack. Both runs showed identical damage forecasts, 55% base damage, 9/10 ammo on both combatants, and 98/100 fuel on the attacker. Actual damage varied within the forecast under the independent matches' native luck rolls. |
| Fuel display | The in-game sidebar reads `getFuel()` and `getMaxFuel()` directly, as do the native unit list and wiki. Those renderers show a placeholder for nonpositive maximum fuel, which also prevents a unit from maintaining the positive current fuel required by the movement clamp. The scripting interfaces expose fuel and movement-cost hooks. A sidebar script override would affect one view and require maintaining a replacement for a shared resource. Cosmetic suppression is deferred until there is a per-unit UI hook. [Sidebar](../../resources/ui/game/ingameInfoBar.js) · [Unit list](../../objects/dialogs/ingame/dialogunitinfo.cpp) · [Wiki](../../wiki/unitinfo.cpp) · [Fuel and movement](../../game/unit.cpp) |
| Mod regression tests | All five existing checks passed with Node 24. The four mod gameplay scripts also passed `node --check`. These script checks use mocks for native state and do not serve as evidence of multiplayer or vanilla gameplay. |

The multiplayer run covered two 1,000-fund purchases, owner-turn income and action availability, a guest move from (9,3) to (8,3), and the host's move onto the neutral Town followed by two Capture actions. Combat left the attacker at 7.5 HP and the defender at 4.4 HP on both clients. Firing and counterattacking kept ammo unlimited, and both clients recorded the same native negative ammo values after resupply. The Town's resistance fell from 20 to 10 and ownership transferred to the host after the second Capture. Both clients advanced to the guest's Day 3 turn with 11,000 host funds and 5,000 guest funds.

The native run covered Linux x64 and two clients on one machine. Separate machines, dedicated or public servers, other OS packages, and later roster matchups were outside this run. The fork's source build and the engine's separate CTest suite were outside the release smoke tests. The environment had neither CMake/CTest nor the Qt development SDK or prebuilt engine test executables.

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
- The Phase 1 Node syntax error in the base `weapon.js` is explained by the parser comparison above. The tested release loads the same bytes, and no weapon or engine patch is needed.

## Install and play

1. Install the official [Commander Wars Beta 40.1 Build 1 release](https://github.com/Robosturm/Commander_Wars/releases/tag/Beta_40_1_Build1). The tested package was the Linux x64 AppImage.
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
6. **Multiplayer.** Repeat the Direct Host checklist below.

### Reproduce the Direct Host mirror

1. Start two copies of the supported client with distinct usernames and the same StarCraft Wars version enabled. Use separate user-data directories if both processes run on one machine. Keep the other gameplay mods disabled and set the same **Game Port** in both clients (9001 by default).
2. On the host, choose **Multiplayer → Direct Host**. Select a two-player map with a Factory and HQ per side, a neutral Town next to the host Factory, and two adjacent full-HP predeployed Marines on Plains. In a 0-based map editor layout, the tested Factory tiles were (2,3) and (9,3), the Town was (3,3), and the Marines were at (5,5) and (6,5). The two HQs were at (1,3) and (10,3), and the host also owned an Airport and Harbour at (2,2) and (2,1). Leave player 2 **Open** and **CO Units** enabled.
3. On the second client, choose **Multiplayer → Join Address** and enter the host's LAN address, or `127.0.0.1` when both clients run on one machine. Use Raynor in both slots, one CO per player. Verify both build lists allow Marine. The guest selects **Ready**, then the host selects **Start Game**.
4. On Day 1, buy a Marine for 1,000 funds on the host and attack with the predeployed Marine. Confirm both clients show the same HP loss to the defender and the same HP loss to the attacker from the counterattack, with unlimited ammo still shown on both. End the host turn. Buy a Marine for 1,000 funds on the guest and end the guest turn.
5. On Day 2, move the purchased host Marine onto the neutral Town and select **Capture**. Check that resistance is 10 on both clients and that the Town is still neutral. End the host turn. Move the purchased guest Marine one tile west and select **Wait**, then end the guest turn.
6. On Day 3, capture a second time with the host Marine, then end the host turn. Check the Town belongs to the host and both clients show Day 3, player 2 active, and the same funds, unit locations, HP and unlimited ammo. For the exact layout above with zero starting funds and default income, the ending funds are 11,000 for the host and 5,000 for the guest.

## Verification record

- **Script checks.** Run `node mods/starcraft_wars/tests/phase1.test.cjs` from the source checkout with Node.js 18 or later. Five checks passed. The test compares the complete Marine row against the CSV and uses mocked native state for roster and power eligibility. The manifest and portrait aliases also passed structural checks.
- **Native test infrastructure.** Commander Wars' `tests/` CTest suite covers framework lifetime and matchmaking logic. The gameplay smoke test used the game's `init.js` startup hook, as demonstrated by `_test/init.js`, and the official Linux client.
- **Native startup and rules.** The client loaded all four custom scripts and all four Raynor portrait assets. Native checks found the CO in the selection registry, returned only `SC_MARINE` for Raynor's Factory, returned empty lists for Raynor's Airport and Harbour, and preserved vanilla Infantry in Andy's Factory with no Marine entry. The client reported the expected unit stats and capture action, 55% mirror base damage, an invalid vanilla target, unlimited ammo through shot deduction and refill, fuel refresh, and a 4+2-star meter with neither activation eligible after a simulated combat charge.
- **Local hotseat match.** Both players used Raynor. A Factory purchase deducted 1,000 funds and the Marine became ready on its next owner turn. A mirror attack on plains with native terrain and luck ran the Infantry battle animation and left the attacker at 8 displayed HP and the defender at 5, confirming a counterattack. The purchased Marine moved to a neutral town and reduced resistance from 20 to 10. Quicksave and reload preserved both commanders, funds, day, active player, unit HP and position, and the capturer's acted state, fuel, unlimited ammo and capture progress. Another turn cycle refreshed its fuel, and a second Capture transferred the town and increased Raynor's income by 1,000.
- **Follow-up.** Phase 1.5 completed the local two-client synchronization and vanilla gameplay checks. Air combat against future roster entries remains outside the prototype.

## Phase 2

- Keep the official release as the baseline and rerun the multiplayer checklist whenever the roster or the supported release changes.
- Add Artanis and a small second roster increment. Verify Factory and Airport isolation, an approved air target, and each new damage row in-engine before expanding to all forms.
- Establish expected behavior for mixed CO slots, pre-deployed vanilla armies and custom map rules. Revisit a fuel visibility hook only if a later UI requirement needs it.
