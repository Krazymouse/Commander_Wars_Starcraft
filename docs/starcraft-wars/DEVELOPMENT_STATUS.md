# StarCraft Wars development status

## Phase 2A ground roster

StarCraft Wars 0.2.0 supports the official Commander Wars Beta 40.1 Build 1 release. Raynor recruits Marines, Firebats and Vultures. Artanis recruits Zealots and Dragoons. Both use native Factory purchases. Both COs have neutral day-to-day modifiers and inactive powers. Artanis uses Olaf's placeholder portraits under Blue Moon and has a 6+2-star meter.

| Unit | Native placeholder | Cost | Movement | MP | Vision | Targets | Capture |
| --- | --- | ---: | --- | ---: | ---: | --- | --- |
| Marine | Infantry | 1,000 | Infantry | 3 | 2 | Ground and air | Yes |
| Firebat | Mech | 3,000 | Mech | 2 | 2 | Ground | Yes |
| Vulture | Hovercraft | 4,000 | Hovercraft | 6 | 5 | Ground | No |
| Zealot | Infantry | 2,000 | Infantry | 3 | 2 | Ground | Yes |
| Dragoon | Light Tank | 5,000 | Walker | 4 | 2 | Ground and air | No |

All are direct-fire range 1 with unlimited ammunition and 99 fuel refreshed at the start of each owner turn. Each new weapon contains the complete approved CSV row, and the Marine rifle retains its Phase 1 row. Prohibited and unknown targets return the native invalid-damage value of −1. Each new unit maps its namespaced ID to native map, walking and battle-animation assets.

Walker uses the native Crawler table for eligible land and bridges. It returns impassable for mountain variants and for water, including rivers, lakes, rough seas, reefs, sea fog and properties built over water. Bridges and beaches remain eligible when the base tile is water. Dry River and Desert Rock are native land tiles and cost 1 and 2 MP respectively. Clear snow costs 2, and all tested forest variants cost 1. The stock `MARSHLAND` Crawler entry costs 1 in the script table. The supported release has no registered stock terrain with that ID, so that entry was checked with a terrain stub. The mod leaves the native Crawler table intact.

### Phase 2A verification

| Evidence | Result |
| --- | --- |
| Official Linux client, native setup and rules | Both COs registered and loaded in the match, with the intended star meters. Native Factory menus showed exactly the three Raynor and two Artanis entries at their approved prices. Construction-list checks returned empty Airports and Harbours for both COs. Native unit queries confirmed all five stat lines, capture eligibility, unlimited ammunition through shot deduction and resupply, and fuel refresh. |
| Official Linux client, base damage and terrain | All 25 ordered ground pairings matched the approved CSV through the engine's `Unit.getBaseDamage` interface. The engine returned the expected Dragoon costs for 29 terrain variants, plus an Oilrig over sea, a bridge over sea and a beach over sea. |
| Official Linux client, Direct Host multiplayer | Raynor and Artanis played using separate client profiles on loopback. All nine post-start action snapshots matched, as did native sync counters through 9. The match covered Marine and Dragoon purchases, Dragoon movement, two attacks with counterattacks and native animation frames, a two-turn Marine capture, income, fuel, ammunition and the start of Day 2. Both clients showed Raynor owning the Town, Raynor at 5,000 funds and Artanis at 1,000. |
| Official Linux client, local save and reload | A hotseat quicksave taken after a Firebat purchase and Marine capture attempt restored the five unit types, both COs, funds, active player, spent units, and the Marine on the neutral Town with 10 resistance, unlimited ammo and 96/99 fuel. |
| Official Linux client, vanilla comparison | Andy's 18 Factory entries and their prices matched in two runs with the mod enabled and disabled. Both runs bought Infantry for 1,000 funds and moved existing Infantry two tiles to fire on an enemy Infantry. They had identical damage forecasts and a 55% base matchup. Both runs showed a counterattack, 9/10 ammo on both combatants and 98/100 fuel on the attacker. Fractional HP differed within the native luck range. |
| Node regression tests | Nine tests passed across Phase 1 and Phase 2A, and all mod scripts passed `node --check`. CSV assertions cover 105 cells across the five weapons, including future units, all approved air entries and invalid targets. Unit lifecycle, production, power eligibility and special terrain assertions use mocked engine objects. |

The engine's CTest suite requires a source build and was outside the release-client test run. Full air combat, multiplayer save/rejoin, mixed CO slots and LAN/WAN behavior beyond loopback remain unverified in Phase 2A. Fuel stays visible through the stock info panel. Phase 2A needed no engine or vanilla resource patches.

### Reproduce the Phase 2A checks

1. Follow **Install and play** below. Select Raynor under **Orange Star** and Artanis under **Blue Moon**. Use one CO per side, enable **CO Units**, leave all five custom units enabled in the player build lists, and enable detailed battle animations. Turn off fog and unit ranks. Use clear weather and no perks.
2. In the map editor, start with a plains map at least 18 by 14. At zero-based coordinates, give Raynor an HQ at (1,3), Factory at (2,3), and Airport at (2,2). Give Artanis an HQ at (10,3), Factory at (9,3), Harbour at (9,2), and Oilrig on sea at (2,12). Place a neutral Town at (3,3). Deploy Marine, Firebat and Vulture at (4,5), (5,5) and (8,5), and Zealot and Dragoon at (6,5) and (9,5). With default property income and zero starting funds, Raynor opens with 3,000 and Artanis gets 6,000 on the first turn.
3. Start in local hotseat. Compare both Factory menus and unit info with the table above. Check eligible units by opening their action menu on a neutral property. The Marine, Firebat and Zealot should offer **Capture**. For Walker, place a Dragoon next to plains, road, forest, snow, a bridge, mountain, river and sea. Inspect the movement overlay and the terrain panel's **Walker** entry. Arrange water as a barrier with a bridge to check that the route crosses at the bridge. Try a shore with an Oilrig over water and inspect the alternate terrain variants listed above.
4. For a UI combat check, attack Dragoon with the adjacent Vulture, then attack Zealot with the adjacent Firebat. Watch the native battle animations and check HP on all four survivors. The displayed forecast includes terrain, luck and counterattack scaling. Use the base table or the Node CSV checks to compare unmodified values. Check that ammunition still displays `-/-` on both sides. Move Marine to the Town, select **Capture**, and buy Firebat before saving locally. Reload and confirm all five unit types, funds, active player, the Factory purchase, and 10 resistance and 96/99 fuel on the Marine's Town tile.
5. Repeat the same fixture via **Direct Host** and **Join Address** as described below, with Raynor hosting and Artanis joining. On Day 1 Raynor makes the two attacks above, buys a Marine and moves the pre-deployed Marine to capture the Town. Artanis buys a Dragoon and moves the pre-deployed Dragoon south one tile with **Wait**. End both turns and complete the second capture on Day 2. Compare each side's day, active player, funds, Town owner, locations, HP, acted state, fuel and ammo on both clients.
6. For the vanilla comparison, use the same game and rules with an Andy mirror. Place stock Infantry at (5,5) and (6,5). In separate runs with the mod enabled and disabled, buy Infantry for 1,000, then move the pre-deployed Infantry to (6,4) and fire. Check the menu, price, forecast, counterattack, fuel and ammo in both runs.
7. From a source checkout, run `node mods/starcraft_wars/tests/phase1.test.cjs` and `node mods/starcraft_wars/tests/phase2a.test.cjs`. If running the tests with a detached mod folder, point `STARCRAFT_WARS_SOURCE` at a source checkout containing the approved CSV and native scripts.

### Phase 2B recommendations

- Validate the first aircraft against both sides' ground-only and air-capable weapons with native selection, counterattacks and animations. Keep the CSV as the damage source of truth.
- Check placement, purchases and resupply at additional production facilities as their first eligible units are added. Run the same save/load and Direct Host checks with the new units.
- Define mixed CO-slot behavior before testing multi-CO rulesets. Native production applies both COs' removals to the same construction list, which makes the current Factory rosters intersect if Raynor and Artanis share a player.

## Phase 1.5 stabilization

Phase 1.5 established official Commander Wars Beta 40.1 Build 1 as the supported runtime for StarCraft Wars 0.1.0. Testing used the published Linux x64 AppImage and verified its SHA-256 against the release asset digest. [Official release](https://github.com/Robosturm/Commander_Wars/releases/tag/Beta_40_1_Build1)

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
4. Start a local match with two human players. Choose **Raynor** under **Orange Star** and **Artanis** under **Blue Moon**, with one CO per player. Leave **CO Units** enabled and allow the five custom units in the player build lists. If a saved map or rules preset supplies its own build list, update it in the player setup. Use clear weather, fog off, no CO perks, and disable unit ranks for the combat check.

## Reproduce the Phase 1 checks

Use StarCraft Wars 0.1.0 to reproduce the original Marine-only roster. Select Raynor for both players. Use a two-player map with an owned Factory and HQ for each side, a neutral town within three clear movement points of the first Factory, and enough starting funds or property income for purchases. Use the map editor to make this layout if needed. Place parallel routes from the two Factories to adjacent road tiles for the mirror combat check.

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

