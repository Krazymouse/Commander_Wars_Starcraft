# StarCraft Wars development status

## v1.1.21 Archon, morph costs and Nydus logistics

The [design update](StarCraft_Wars_GDD_v1.1.21.md), [damage matrix](StarCraft_Wars_Damage_Matrix_v1.1.21.csv) and [release notes](RELEASE_NOTES_v1.1.21.md) cover the Archon buff, paid morph labels, Immobilization Wave recharge and local or remote unloading from spent structures. All 126 automated checks passed. The official client completed the save/reload scenario and two local peers produced matching action records.

## v1.1.20 Psionic Storm and Adept movement

The [design update](StarCraft_Wars_GDD_v1.1.20.md) and [release notes](RELEASE_NOTES_v1.1.20.md) cover lethal 3 HP Storm damage, the five-tile lightning animation and Adept base movement of 3. The [battle manifest](BATTLE_AV_v1.1.19.csv) and [damage matrix](StarCraft_Wars_Damage_Matrix_v1.1.17.csv) remain unchanged.

All 122 automated tests passed. Coverage includes fractional HP, friendly fire, fatal self-hits after movement, barrier absorption, hidden casualties, all 32 cross visibility masks and the nonlethal floor for Orbital Strikes. The official Linux client reported 3 base movement for the Adept. Storm removed units at 3 HP or less and left a 3.5 HP target at 0.5 HP. In a local two-client match, both peers logged a single Storm, three unit removals, identical survivor HP and 25 remaining energy. The Explorer preview is available at `#storm`.

## v1.1.19 Battle effects and audio

The [release notes](RELEASE_NOTES_v1.1.19.md) cover the 28 updated forms, asset corrections, native playback checks and remaining coverage limits. The [49-form manifest](BATTLE_AV_v1.1.19.csv) records attack-relative timings. The [Explorer build guide](../../tools/starcraft-wars-explorer/README.md) explains how to compare the mod against 5be2fe6. All 117 automated tests passed, including the unchanged damage matrix. Gameplay and save formats remain at v1.1.18.

## v1.1.18 Zerg artwork, Meteors and Malignant Creep

Both Lurker forms and the other approved Zerg animations are included. See the [design update](StarCraft_Wars_GDD_v1.1.18.md), [balance table](BALANCE_v1.1.18.md) and [release notes and test results](RELEASE_NOTES_v1.1.18.md). All 110 automated tests and the official Linux single-player gameplay scenario passed. The [unit damage matrix](StarCraft_Wars_Damage_Matrix_v1.1.17.csv) is unchanged.

## v1.1.17 Reaper balance

Reaper base damage against Marauders is reduced from 45% to 30%. The [current damage matrix](StarCraft_Wars_Damage_Matrix_v1.1.17.csv) changes exactly one entry; all art and other gameplay remains unchanged. See the [release notes](RELEASE_NOTES_v1.1.17.md). 71 script tests passed, including all 2,401 damage values. Asset-dependent checks and the native client were not run.


## v1.1.16 Marine A artwork

Raynor’s Marine now uses the approved custom map and battle animations. The [release notes](RELEASE_NOTES_v1.1.16.md) include installation and playtest steps. Gameplay and the other 48 forms keep their v1.1.15 behavior.

All 74 script tests passed, including the 2,401 damage entries, map layers and land and river battle movement. The official Linux Beta 40.1 Build 1 client loaded the standalone ZIP in a clean profile. Two player colors appeared at both map zoom levels. The scenario completed movement in all four directions, combat on plains, an attack from a river against elevated terrain and a lethal attack. Sampled battle-entry frames on both terrain types matched the approved sprites pixel for pixel. Windows and Direct Host were outside this run.

## v1.1.15 Artanis rework and research economy

Artanis uses Swift Retribution at 4 stars and Orbital Strikes at 7 total stars. The native purchase callback sets readiness only for purchases made by the active Artanis player while the power is active on their turn. Factories, Airports and Warp In use the same callback. Warp In still spends the Prism’s action. Orbital Strikes reuses the existing targeting, damage and animation sequence. Both powers grant the standard +10 firepower and defense, and Guardian Shield remains unchanged.

The [research table](RESEARCH.md) records the 23 final prices and the [release notes](RELEASE_NOTES_v1.1.15.md) include installation and playtest steps. The [current damage matrix](StarCraft_Wars_Damage_Matrix_v1.1.14.csv) is byte-for-byte identical to v1.1.14.

The full 72-test script suite passed. The checks cover both native meter settings, purchase readiness and resource upgrades, unchanged strike targeting and damage, the standard power bonuses, all research prices and all 2,401 base damage values.

The official Linux Beta 40.1 Build 1 client loaded the standalone ZIP. The local scenario verified both power thresholds, spent purchases before activation and after expiry, immediate Factory, Airport and Warp In production under both powers, the Prism’s spent action, a same-turn move and capture, upgraded starting energy, nonlethal strike damage, and save/reload during Swift Retribution.

Two official Linux Direct Host clients agreed on six snapshots through a Khaydarin Amulet purchase, Orbital Strikes, a Factory and an Airport purchase, and Warp In. The peers agreed on funds, power mode, HP, readiness, the Prism’s spent action and the High Templar’s 200 starting energy. The fixture seeded identical starting funds and charge on both peers and the actions after research were driven through the host UI. The host run timed out after the Warp In checkpoint. Multiplayer turn handoff, Swift Retribution activation and save/rejoin remain unverified in this release. Windows was outside these runs.

## v1.1.14 Logistics and CO power balance

Approved economy, Dragoon, Warp Prism, Nydus and CO charge adjustments are recorded in [release notes](RELEASE_NOTES_v1.1.14.md). The [current damage matrix](StarCraft_Wars_Damage_Matrix_v1.1.14.csv) replaces only the 48 ordinary Dragoon damage entries. 66 script tests passed; asset checks and the native game client remain unverified.

## v1.1.13 Lucky Cowboy

Raynor gains Nell's global day-to-day +10 luck for owned units, through the native getBonusLuck hook. The bonus respects global day-to-day settings and CO activation, remains +10 during Raynor's own powers, and does not import Nell's CO zone or power-specific luck. Orbital Command, Stimpack, research, unit stats, music and the v1.1.12 damage matrix remain unchanged. Added regression coverage for ownership, rules, CO activity and power modes. Full suite and native client not run.

## v1.1.12 playtest balance

Approved commander, unit, research and damage changes are recorded in [release notes](RELEASE_NOTES_v1.1.12.md). The [current matrix](StarCraft_Wars_Damage_Matrix_v1.1.12.csv) changes 42 entries from v1.1.11. Historical matrices are preserved. Updated regression expectations; full suite and official client not run.

## v1.1.11 Goliath anti-ground balance

Reduce Goliath Twin Autocannons damage against 32 ordinary ground targets by 25% (multiply by 0.75 and round to the nearest integer, half up). Preserve the special Force Field damage of 500, all prohibited targets, and all 16 anti-air missile matchups. Hydralisk incoming Goliath damage falls from 55 to 41; Hydralisk outgoing damage against Goliath remains 59. Both Lurker forms take 60 instead of 80. Cost, movement, weapon ranges, ammunition, research, music and other combat rows are unchanged. The [current matrix](StarCraft_Wars_Damage_Matrix_v1.1.11.csv) preserves 2,369 entries from v1.1.10 and changes only the Goliath ground row. Historical matrices remain intact. Updated automated expectations for the original and full roster, plus native audit expectations. Source comparisons performed; full tests and native client not run for this patch.

## v1.1.10 Hydralisk balance

Increase Hydralisk outgoing base damage against both Siege Tank forms from 25 to 33 and Goliath from 45 to 59 (approximately 30% relative increase, rounded to the nearest integer). No incoming damage or other matchups change. All other gameplay, action menu ordering and music remain unchanged. The [current matrix](StarCraft_Wars_Damage_Matrix_v1.1.10.csv) supersedes v1.1.7 for live balance; all 2,398 other entries are retained. Update the full-roster automated and native audit expectations. Source comparison completed; the full automated suite and native client have not been run for this patch.

## v1.1.9 action menu priority

Move all five Zerg morph actions, both Lurker burrow transitions, and all four Siege Tank/Viking transformations behind Wait and other ordinary actions in the shared unit constructor. The native human action menu preserves the order of available actions, so Wait is listed before any form change; Fire, Capture, Join, Load and Unload retain their relative order. No action eligibility, cost, readiness, gameplay, music or damage values change. Update existing action-list expectations and add a regression covering all eleven affected forms. Source-level review completed; official client and full test suite not run for this update.

## v1.1.8 commander music

The three commanders use separate native normal and power playlists. Each commander uses one power track for both power tiers. Raynor’s normal track and Artanis’s previous theme retain their original Vorbis files. The other four tracks use stereo 48 kHz Vorbis with matched loudness and crossfaded loop points. The package requires all six Ogg files. [Theme assignments, installation and audio preparation](RELEASE_NOTES_v1.1.8.md)

The 62 automated tests passed, including the current 2,401-cell matrix and the approved Adept and Zergling balance. Each soundtrack is selected through the stock music and power hooks.

On the official Linux client, all six power activations and all six active-power reloads passed. Captured audio matched the six themes, stock power activation cues and Andy’s stock normal theme. Normal music returned on later turns with Continue CO Music enabled. A separate native playback probe crossed the six configured loop points. The mixer captured silence during mute and the expected gain change on the same music passage at two volume settings. Two Linux Direct Host clients played Kerrigan’s normal theme, switched to his power theme, and played Raynor’s normal theme after the turn handoff. Their game snapshots matched at all three checkpoints.

## v1.1.7 Zergling offensive balance

Implement the approved 30-entry Zergling outgoing-damage revision from playtesting, generally increasing damage by about 30–40% with rounding and larger targeted increases against Siege Tank (Tank) 15→45, Siege Tank (Siege) 15→55, and Immortal 5→40. Medic, Ghost, Force Field and all non-targetable matchups are unchanged. The Zergling mirror increases 55→75; no other incoming damage is modified. Cost (500), capture speed, movement, health and abilities are unchanged. Adept changes from v1.1.6 remain intact. The [current matrix](StarCraft_Wars_Damage_Matrix_v1.1.7.csv) preserves all 2,371 other entries relative to v1.1.6. Historical matrices remain unchanged. Automated matrix expectations and the native full-roster audit (--v10) now use v1.1.7. Source comparisons were performed; the full automated suite and native client have not been run for this patch. See [design addendum](StarCraft_Wars_GDD_v1.1.7.md).

## v1.1.6 playtest economy and Zergling combat

Adept cost increases from 3,000 to 4,000 funds, base movement returns from two to three, and Psionic Transfer stays at two tiles (maximum unmodified reach five). All other Adept mechanics and Swift Retribution are unchanged. Zergling base damage against Zealot increases from 25 to 40 after playtesting identified inadequate offensive effectiveness. This is the only changed damage entry; Zealot damage against Zergling remains 100, and Zergling cost and normal capture speed remain unchanged. The original v1.0 matrix and approved draft are preserved byte-for-byte; the [current matrix](StarCraft_Wars_Damage_Matrix_v1.1.6.csv) supersedes them for live balance. Automated stat and matrix checks are updated, including an exact comparison against the historical matrix with only this one cell changed. The native full-roster audit (--v10) now reads the current matrix. Tests and the native client have not been run for this patch. See [design addendum](StarCraft_Wars_GDD_v1.1.6.md).

## v1.1.5 Adept mobility balance

Playtesting identified the Adept's combination of immediate deployment, four base movement and three-tile Psionic Transfer as too strong. Reduce base movement to two and Transfer range to two (Manhattan distance from the movement destination), for a maximum unmodified reach of four tiles instead of seven. Both unit and ability descriptions reflect the new range. The Adept retains automatic capture on a legal landing tile, zero-energy Transfer, its 3,000-fund price and all other mechanics. Swift Retribution is unchanged. Zerglings retain normal capture speed from v1.1.4. Updated the automated stat and Transfer expectations, including rejection at range three, and the native movement/Transfer fixture. The full regression suite and official client have not been run for this patch. See [v1.1.5 design addendum](StarCraft_Wars_GDD_v1.1.5.md).

## v1.1.4 playtest balance correction

Playtesting found that Zerglings' weak offensive performance justifies their normal capture speed. Restore the pre-v1.1.3 Zergling script byte-for-byte, including its description, removing the special negative capture modifier. The native base capture rate is once again rounded HP (10 points at full health, two actions for a standard property), with any ordinary CO bonuses unchanged. Price remains 500 funds; other mechanics remain unchanged. Existing progress is not reset.

Two focused Node tests passed in an isolated mock of the native capture calculation. The full regression suite, official client and multiplayer were not run for this update. Artanis's Swift Retribution was identified as too strong in playtesting; no change to it is included pending approval of a replacement design. The v1.1.3 capture penalty below is historical and superseded.

## v1.1.3 Zergling capture balance

Zerglings retain their 500-fund cost and capture eligibility, but their base capture contribution is now 75% of native rounded HP, rounded down with a minimum of one point for living units. At full health the contribution is seven points per action, requiring three actions to capture a standard 20-point property (7, 14, completion). All other units retain their previous capture rates. The implementation uses the existing per-unit `getCaptureBonus` hook and preserves separately applied native CO capture modifiers. No engine changes or damage matrix changes. Existing capture progress is retained; the new rate applies to subsequent capture actions.

Two focused Node tests passed in an isolated harness loading the updated Zergling script and modeling the native additive capture calculation, covering every rounded HP value from 1 to 10 and the three-action capture. The full mod regression suite, official client, packaging, and multiplayer were not rerun for this patch. Verify native capture forecasts, property ownership after the third action, damaged Zerglings and multiplayer synchronization during playtesting. See [v1.1.3 design addendum](StarCraft_Wars_GDD_v1.1.3.md).

## v1.1.2 commander selection

The native commander picker has a **StarCraft Wars** tab for Raynor, Artanis, and Kerrigan. The game also shows the category in its named commander groups. The mod registers the `SCW` banner and icon in its own game atlas and extends `PLAYER.getArmies()` and `PLAYER.getArmyNames()`. Native commander filtering discovers the members directly.

For each future StarCraft Wars commander, return `SC_COMMANDER_CATEGORY` from `getCOArmy()` when the picker calls it without arguments. Return the commander’s stock army when the engine passes a map argument. The test suite checks this category membership for every `co_sc_*.js` definition. Match army identities and team colors continue through the native paths. The native army dropdown may also list the registered category because it uses the same army registry.

Install by replacing the previous `mods/starcraft_wars` directory with the folder from `StarCraft_Wars_v1.1.2.zip` in official Commander Wars Beta 40.1 Build 1. Open a commander slot and select the **StarCraft Wars** tab at the end of the banner row.

All 60 automated tests passed. On the official Linux client, the picker showed all three commanders together and kept the 13 stock banners. A local match accepted a green team color for Raynor and started with Raynor and Kerrigan under their original match army IDs. A v1.1.1 save opened with its saved commanders and colors intact. Two Linux Direct Host clients agreed at match start and after the first turn handoff after Artanis was selected through the new tab. The comparison covered commander IDs, army IDs, team colors, and unit state.

## v1.1.1 playtest sprite update

The 49 unit forms now use the approved idle and directional art from the stock registry, including all five layered designs. Explicit sprite IDs fix the design even when the player changes army or Neural Parasite changes the owner. The engine still supplies the palette, HP and spent overlays, capture and cargo icons, stealth visibility, and fog. Purple energy meters use the same status hook as v1.1. [All 49 assignments and battle exceptions](StarCraft_Wars_GDD_v1.1.1.md) · [Installation and test steps](RELEASE_NOTES_v1.1.1.md)

The artwork uses native asset IDs without packaging copies of the base game's sprites. The existing class and terrain hooks still select the battle backgrounds. Naval or hovercraft art on units with a different gameplay domain keeps the corresponding safe battle animation. There is no directional Watermine sheet and Force Field is stationary. The native close-up registry has fewer faction variants than the overworld registry and uses documented fallbacks.

The 59 automated tests passed. They check every registered assignment and applicable layer, the fixed battle lookup, the existing unit statistics and production rules, and all 2,401 matrix entries. A pixel comparison verified 49 distinct first idle frames with the native palette.

The official Linux client passed 29 artwork fixture checks. It rendered all three complete faction rosters, played four directional movements with layered and cross-domain designs, and redrew a borrowed Marine using the temporary owner’s palette. Viking, Siege Tank and Lurker redraws worked in both directions, and all five permanent Zerg morphs redrew immediately. The fixture reloaded the post-morph save and completed an animated Marine-versus-Zealot battle. A separate v1.1 save loaded with all ten sampled energy values intact. In vanilla smoke games, Andy’s 18-unit roster, 55 base Infantry damage, move-and-fire, counterattack and ammunition consumption agreed with the mod enabled and disabled.

Two official Linux Direct Host clients agreed on five snapshots through a paid Baneling morph, Neural Parasite, the borrowed Queen’s return, and the next turn’s regeneration. Windows, separate-machine multiplayer and Direct Host save/rejoin were outside these runs. Close-up animation playback was sampled in one native matchup.

The official client passed all 6,413 native Fire scenarios across 2,401 matchups with battle animations disabled. The audit covers prohibited targets, attacks after moving and counterattacks. The standalone ZIP was reproduced byte-for-byte and exercised from disposable profiles.

## v1.1 energy and interface

Twelve unit forms use the shared 0–200 energy system. Nine static purple meters show the stored value in 25-point steps. The native unit information panel gives the exact value, maximum and regeneration. Special actions use the native Abilities submenu and retain their existing targeting and action rules. Kerrigan’s Network uses the common meter with no passive regeneration, and a full charge funds one Worm spawn. Both Khaydarin upgrades and Cloak use the approved regeneration, costs and upkeep. [Design and costs](StarCraft_Wars_GDD_v1.1.md) · [Install and test](RELEASE_NOTES_v1.1.md) · [Research](RESEARCH.md)

Standard v1.0 energy is doubled, clamped and rounded down to a multiple of 25. The old Nydus charge maps directly to 0 or 200. The serialized v1.1 key makes the conversion one-time, including for cargo and temporarily controlled units. The icon is reconstructed from that value after native sprite loading.

The meter uses a fixed native icon offset to keep it outside the stock status positions. Map readability improves when players zoom in. Unit information uses the stock text color. Press the native Back control to return from ability targeting to unit movement selection.

### Verification

- **Automated.** 57 Node tests passed, including every energy user, nine meter assets, the complete Cloak sequence, research regeneration, the binary charge migration, submenu payload validation and all 2,401 damage values. The authoritative CSVs, original 900 values, commander portraits and music remain byte-identical to v1.0.
- **Official Linux client, combat.** All 6,413 native Fire scenarios passed across the 2,401 matchups. The audit exercises moved fire, range and research variants, prohibited targets, and damaged and ammunition-exhausted counterattacks. It runs with battle animations disabled.
- **Official Linux client, local.** The energy and interface fixture passed 26 checks, including the complete Cloak sequence through upkeep at zero and automatic decloak. The Kerrigan fixture passed 36 checks, including two-step ability targeting, all five paid morphs, Neural ownership restoration, and Nydus creation, depletion, power recharge and remote unloading. A separate fixture loaded a real v1.0 match and then saved and reloaded the migrated match. Standard values, Nydus state, the exact cargo unit, temporary ownership and Contaminate survived both loads.
- **Official Linux client, regressions.** The 43-check research fixture passed, including both Khaydarin production and regeneration paths, Banshee Cloak, Goliath and Dragoon range, and Tempest terrain defense. The 35-check mechanics fixture passed, including Orbital Command, Stimpack, Guardian Shield, Force Field, Ghost capture visibility and native transport. Andy had the same 18-unit production roster and 55 base Infantry damage with the mod enabled and disabled. Both vanilla smoke games completed a moved attack and counterattack with native ammo consumption and luck.
- **Official Linux client, Direct Host.** Two loopback clients agreed on 16 snapshots over two matches. The first covered a Harbour purchase, a paid morph, Neural Parasite, Kerrigan’s power, a Worm spawn, turn handoffs and Ghost Cloak. Neural ownership reverted at turn end. The Network went from 0 to 200 to 0, while the Infestor regenerated from 0 to 25 on its next owner turn. Both clients recorded the Ghost at 150 after activation and 125 after its first upkeep. In the second match, both clients tracked the same damaged Queen from Network cargo to the tile beside the Worm. It deployed at 7 HP and 75 energy. Both the Queen and the Network had spent their actions, and the Network remained at zero energy.
- **Open coverage.** Windows, separate-machine multiplayer and Direct Host save/rejoin remain open. A future 64×64 custom sprite has yet to be exercised visually on the released client.

## v1.0 Kerrigan expansion

Kerrigan adds ten purchases, 19 registered forms, eight Harbour upgrades and two commander powers. The mod now has 36 purchases, 49 forms and 23 research upgrades. The released 49×49 matrix is byte-for-byte identical to the approved input. All 900 original damage entries and the original CSV remain unchanged. Observer remains registered, retains permanent stealth and its original matchups, and stays out of Artanis’s production list. The ZIP includes the existing Raynor and Artanis portraits and music. Kerrigan uses built-in portrait and unit placeholders. [Approved design](StarCraft_Wars_GDD_v1.0_Approved_Design.md) · [Released matrix](StarCraft_Wars_Damage_Matrix_v1.0.csv) · [Research](RESEARCH.md) · [Installation and tests](RELEASE_NOTES_v1.0.md)

### Native integration and limits

- Paid morphs reuse the original unit identity and native movement, retaining HP and compatible serialized state. Baneling Detonate uses native combat and suppresses both counterattack roles. Its sacrifice resolves after the battle animation. Lurker uses native stealth and its visibility exceptions.
- Malignant Creep snapshots owned and allied properties at turn start. In the supported ruleset, Fungal caps effective native movement through Kerrigan’s opposing-CO movement hook, so additive movement bonuses and resupply cannot increase it. A fuel cap is the fallback if the casting commander hook is absent or day-to-day abilities are disabled. Mid-turn direct fuel writes can lift that fallback until the status clears.
- Contaminate suppresses income through the native hostile CO income hook. Its scope is supported Kerrigan matches with day-to-day abilities enabled. Vanilla property repair retains ordinary supply. A native capture ends Contaminate on that property. Map scripts that change ownership directly bypass the capture callback. The serialized marker is effective only while the marked owner owns the property and is removed at the end of that owner’s turn.
- Native ownership transfer cascades into transported units and strips a deployed commander’s unit rank. Neural therefore excludes loaded carriers and deployed CO units, and blocks joining, loading and Recall while a unit is borrowed. With the standard No Units and Unit Domination rules, temporarily borrowed units still count toward their original owner’s defeat threshold. Custom rules that count live army strength may still see the temporary owner. Abduct uses native relocation, which clears capture progress when a unit leaves its tile.
- An occupied HQ is never displaced by Nydus placement. When all owned HQ tiles are occupied, the activation waits for a later valid activation. If the player owns no HQ, the native synchronized RNG chooses a vacant owned City. Each Nydus structure holds distinct native cargo. Exit and deployment tile are validated in separate native field steps.
- The native research action menu can render no rows if the widest label exceeds the viewport. Compact labels keep the existing purchase action and funds validation. Full effects remain in the research guide and the registry. The native disabled color indicates unaffordable and completed choices.
- Stock or third-party scripts can still write HP directly or apply their own visibility and win conditions. Day-to-day commander abilities should be enabled for the supported research and production hooks.

### Verification

- **Automated.** 52 Node tests pass, including all 2,401 matrix cells, both Goliath weapon tables, the original 900 entries, the 23 research prices and commander eligibility, narrow research menus, and Kerrigan’s exact purchase lists.
- **Official Linux client.** The native Fire audit passed 6,413 scenarios across all 2,401 matchups. It covers prohibited targets, moved fire, range and research variants, Baneling sacrifice, and damaged or ammo-exhausted counterattacks. This fixture uses the native action and battle plumbing with battle animations disabled. Vanilla smoke games with v1.0 enabled and disabled preserved stock Andy’s roster, 55 base Infantry damage, movement, Fire, counters and ammo consumption. Luck was active in those smoke games.
- **Official Linux mechanics.** The final local fixture passed 33 checks. It exercised all five paid morphs, Lurker Burrow and Unburrow, Factory aircraft, Harbour research, Malignant Creep, the two commander power thresholds, timed statuses, Nydus creation and remote deployment, and Broodling decay. Native save/reload retained research, temporary ownership, Fungal, Cloud, Contaminate and the exact Nydus cargo. The last-unit scenario verified that the original owner stays in the match and receives its unit back after the caster ends the turn. The separate Windows client, non-loopback multiplayer, multiplayer save/rejoin, and exhaustive animation and special-case terrain checks remain open.

- **Official Linux Direct Host.** The two loopback clients agreed on the starting state, a 10,000-fund research debit, a move-and-morph with unchanged unit ID and HP, and temporary ownership, action state and energy after Neural. The first match revealed an immediate victory when borrowing the only enemy unit. The release build fixes that case and the local fixture verifies return at turn end. Both Direct Host peers matched on the final ZIP’s starting state and the 10,000-fund purchase made through the compact menu. A complete post-fix Direct Host handoff and Nydus/Power synchronization remain open.

## v0.9 research expansion

Both commanders have Harbour research. Seven Raynor upgrades cost 90,000 funds in total and eight Artanis upgrades cost 100,000. Charge retains its v0.8.1 ID and saved state. There are now 26 purchasable units, 30 registered forms, and 900 unchanged matrix entries. Observer remains registered and retains permanent stealth. Commander artwork and music are unchanged. [Design](StarCraft_Wars_GDD_v0.9.md) · [Research roster](RESEARCH.md) · [Release and installation](RELEASE_NOTES_v0.9.md)

### Native implementation and limits

- Jumping In conditionally rejects the ship in the mod and native weapon lookup hooks and blocks the ship’s weapon use. Its library ID, base matrix and native visibility are unchanged. The status and the native Iron Shield icon are serialized. The official unit sprite hook has no per-sprite opacity or tint parameter, so the mod uses that icon and a Jumping In unit-information line. Normal targeting and the normal icon set return at the next owner turn.
- Both StarCraft area powers use the same guarded damage routine, and Stasis and Concussive Shells explicitly exclude Jumping In. A third-party or stock special effect which writes HP directly can bypass the weapon or StarCraft ability hooks. Beta 40.1 does not expose a general script hook for vetoing native HP writes. Mixed-roster games with arbitrary vanilla damage and status abilities were outside the verified immunity surface.
- The native terrain-star API floors at zero. Tectonic Destabilizers uses the attacker's native signed defense reduction to account for only the defender’s terrain contribution. The reduction accounts for native integer truncation on fractional HP-scaled terrain. Regular defense and forecasts still run through the native calculation.
- The v0.8.1 Goliath base range is serialized in older saves. Raynor’s native range hook compensates immediately for that value and the unit normalizes its saved base value to two on its next turn. An already cloaked Ghost from an older save without Cloaking Field loses concealment at its next owner turn.
- Rapid Deployment preserves the native same-owner, capacity, and readiness requirements for loading. It can let infantry act again if a sequence of carriers and Stimpack can legally ready and reload the unit. Each carrier spends its action. The repeat-action interaction is retained for playtesting.
- The existing Force Field limitation remains. Hostile aircraft detour around a visible field in the official engine.

### Verification

- **Automated.** 49 scripted tests passed. They check every research ID and cost, eligibility and repeated buying, side-specific persistence logic, resource upgrades, cloak and status rules, firepower stacking, terrain rounding and all 900 base damage values.
- **Native Linux combat.** The 2,728-scenario audit passed all 900 base matchups and the added Ares and Singularity attack and range controls. Vanilla smoke matches passed with v0.9 enabled and disabled.
- **Native Linux mechanics.** The upgrade fixture passed 43 checks and the prior mechanics fixture passed 35. They exercised the Tactical Jump purchase, Orbital reveal synergy, visibility and occupied-tile checks, attack and Stasis exclusion, Storm protection, turn expiration, research range and firepower, Shells attacks and counters, Reaper healing, Medivac unloading, Banshee cloak upkeep, Scout vision, resource regeneration, the stock Reaver Factory refill, upgraded starting energy and Scarabs, and paid creation of a third Scarab. The fixture bought Tactical Jump and Arbiter from native menus, seeded other upgrades for effect tests, and invoked the stock build action for additional unit types. Save/reload preserved Jumping In and pending Shells. A focused rerun from that save verified the final weapon gates and the unchanged Battlecruiser damage ID both during protection and after expiry. The legacy fixture loaded a real v0.8.1 save and verified the Observer’s ID, 10 HP, stealth, four movement and five vision.
- **Native Linux Direct Host.** Two clients agreed on a Charge purchase and the resulting 5,000 debit, host movement of four and opponent movement of three. A second pair agreed on the jumped ship’s ID, position, HP, occupied tile, spent state, visibility and Jumping In flag. The status duration was verified in a local game. Windows, separate-machine networking and multiplayer save/rejoin were outside these runs.

### Reproduce

1. Run `node --test --test-isolation=none mods/starcraft_wars/tests/*.cjs`. Build with `python3 mods/starcraft_wars/package_mod.py`.
2. Extract the ZIP into a disposable profile’s `mods` folder. Run `python3 mods/starcraft_wars/tests/native/combat_audit.py prepare /path/to/profile --upgrades`. Start the official client with `--userPath /path/to/profile --mods mods/starcraft_wars --noAudio --debugLevel 1`. The fixture logs `SC09 PASS` checks and the result. Use `--mechanics` to repeat the previous abilities and powers, `--research` for the baseline purchase and save fixture, or `--v09` for the combat audit. Validate the latter using `python3 mods/starcraft_wars/tests/native/combat_audit.py report client.log results.jsonl --v09`.
3. For native Direct Host, run the two clients with matching mod builds, purchase any visible upgrade, and compare funds and the affected units on each side. For a loopback fixture, see `research_direct_host.js` in the mod’s native tests. The `jump_direct_host.js` fixture is available for the initial synchronized jump. To test duration, put an enemy anti-air unit adjacent to a visible empty destination. Perform Jump, verify both clients see an occupied protected tile without a Fire target, end both turns, and verify the armor icon clears and the target is legal again.

## v0.8.1 commander rebalance and research

Zealot costs 1,500 and retains three base movement points. Artanis gains Swift Retribution through the native purchase callback, with normal funds, occupancy and unit limits. Raynor’s native meter is 3+1 stars. The regular power is Orbital Command and the superpower is Stimpack. Transfer uses the stock capture eligibility check and capture completion routine at the landed tile. Harbour research is available to Artanis and uses serialized player data. Charge permanently adds one effective movement point to the buyer’s Zealots. [Design addendum](StarCraft_Wars_GDD_v0.8.1.md) · [Research guide](RESEARCH.md) · [Release notes](RELEASE_NOTES_v0.8.1.md)

### Verification

- **Automated.** 42 Node tests passed, including all 900 matrix cells and transaction validation for invalid IDs, costs, owners, duplicate or unaffordable purchases, and commander isolation. Engine and asset files are unchanged.
- **Official Linux client combat.** All 2,668 v0.8 native combat scenarios passed again against all 900 matrix entries, including the moved attacks and damaged-defender counterattacks.
- **Official Linux client research and production.** The 23-check research fixture completed. The native menu showed unaffordable and completed options disabled. A valid purchase deducted 5,000, left spent units spent, and gave current and later purchased Zealots four movement. A second Artanis stayed at three. Both Factory and Airport allowed repeated purchases after the tile cleared and honored the native unit cap. Charge persisted after simulated loss of the only Harbour and a save/reload. The Harbour’s new owner retained independent research. Stock Andy had no Harbour research and his normally purchased Infantry started spent.
- **Official Linux client commander powers.** The 35-check mechanics fixture completed. Raynor had neither power at two stars, unlocked only Orbital Command at three, produced ready Marines, received the funds, and lost the scan at turn end. A normal Raynor purchase started spent. Stimpack activated at four stars, refreshed the purchased and moved Marines, and deducted two HP from each.
- **Official Linux client Adept.** One native action moved, teleported, and began capture. A full-health Adept used Transfer on its purchase turn and applied 10 capture points on neutral property. A damaged Adept at 4.5 HP applied five against an enemy. The action spent the unit and left an owned town unaffected. A normal subsequent capture completed the neutral property’s ownership transfer.
- **Official Linux two-client Direct Host.** After the host bought Charge for 5,000, the guest and host both showed 3,000 remaining funds, the host at four movement, and the other Artanis at three with no unlock. Separate-machine networking, Windows and multiplayer save/rejoin remain unverified.

The official client gives units priority when selecting occupied Harbours. Move the unit off the Harbour to open Research. Matches need the native day-to-day commander abilities setting enabled for Artanis's commander hooks. The existing hostile-air Force Field pathfinding limitation still applies. The player’s latest playtest reported that the original attack and counterattack failures no longer occur. They are provisionally resolved, and the original cause remains unidentified.

### Reproduce

1. Run `node --test --test-isolation=none mods/starcraft_wars/tests/*.cjs` from the branch checkout. Build the standalone ZIP with `python3 mods/starcraft_wars/package_mod.py`.
2. Extract the standalone ZIP into a disposable profile’s `mods` folder. Use `python3 mods/starcraft_wars/tests/native/combat_audit.py prepare /path/to/profile --research` for the local research, production and Adept checks, or `--mechanics` for the powers and prior unit abilities. Launch the official client with `--userPath /path/to/profile --mods mods/starcraft_wars --noAudio --debugLevel 1`. Look for the `SC081` or `SC08` result markers. To run the matrix again, prepare a separate profile with `--v08` and use `python3 mods/starcraft_wars/tests/native/combat_audit.py report client.log combat-audit-v0.8.1.jsonl --v08` after completion.
3. For Direct Host, use two matching installs and start an Artanis mirror with an owned Harbour, one Zealot per side and at least 5,000 funds for the host. Buy Charge on the host. Check the 5,000 deduction and the two Zealots’ movement on both clients. The scripted fixture is in `mods/starcraft_wars/tests/native/research_direct_host.js`. For loopback automation, copy it to each profile’s `init.js`, prepend `var isHost = true;` or `false` and `var netPath = "/path/to/profile/maps/2_player/";`, and set the same Direct Host port in both profiles. Start the host first and wait for `SC081_NET host_ready` before starting the guest.

## v0.8 roster expansion

The mod implements the eight new purchases and the temporary Force Field from the [v0.8 design](StarCraft_Wars_GDD_v0.8.md). Raynor and Artanis have 27 purchases across four rosters (9/4 and 8/6 at Factories/Airports), 30 distinct forms and 900 ordered matchups. New units use native placeholder sprites and battle animations. The supplied commander portraits and music are carried forward byte for byte. Official Commander Wars Beta 40.1 Build 1 remains the supported runtime. See [release notes and installation](RELEASE_NOTES_v0.8.md).

### Implementation decisions and native limits

- Ghost uses the provisional 25 energy to cloak and pays 20 at the start of its turn after the usual +10 regeneration. Insufficient energy ends cloak. Manual decloak is free in energy and spends the unit's action after any chosen movement. Capture suppresses concealment while progress is nonzero. Native adjacent detection and direct-vision exceptions still apply.
- Psionic Transfer spends the Adept's action and resolves after native walking finishes. This avoids the native walk animation reattaching the Adept to its previous tile after the teleport. Goliath uses separate native weapon slots for the unlimited ground cannon and six anti-air rounds.
- Force Field is attackable and stationary. Its serialized owner-turn expiry is independent of the Sentry. The mod blocks ground pass-through using movement-table hooks. A visible hostile Force Field blocks an aircraft's direct path in the official build because the pathfinder checks enemy occupancy before calling the movement table. Friendly aircraft can cross. Avoiding the hostile collision would require a per-occupant engine hook. The generic engine collision bypass would also allow crossing other enemies. Native single occupancy prohibits ending on the tile. The Field uses the ordinary native unit cap and combat resolution. Terrain, attacker HP and defense can affect whether 500% base damage destroys it in a single hit. [Native pathfinder](../../game/unitpathfindingsystem.cpp)
- Orbital Command grants temporary direct vision through native fog fields. The activating player gets the reveal through their current turn, and the engine governs allied vision sharing. The enemy gets no scan from the power.
- The original Windows multiplayer targeting report remains open from v0.7.2. No new reproduction evidence accompanied v0.8, so this release runs ordinary regressions without speculative changes to weapon resolution.

### Verification

- **Automated.** 37 Node regression tests cover the approved matrix, unit stats and rosters, prior powers and abilities, and new scripted behavior. Two ZIP builds produced identical files. ZIP integrity verified 130 files under one `starcraft_wars/` root with a longest path of 78 characters.
- **Native combat on Linux.** All 2,668 scenarios passed. The audit exercised all 900 ordered pairings through native Fire eligibility, including 560 legal stationary attacks and 340 prohibited pairings. It also ran 540 move-and-fire cases, 298 damaged and spent direct counterattack cases, 60 empty counterattack controls and range and ammo variants. Goliath’s ground weapon remained available with empty missiles. The report records the actual attack and counterattack weapon slots. [Machine-readable results](combat-audit-v0.8.jsonl)
- **Native local mechanics on Linux.** The ability fixture exercised both production rosters per commander and the Phoenix price, Ghost move-and-Cloak and capture exposure, Medivac Heal and move-and-unload, Warp Prism heavy cargo, Adept move-and-Transfer, Guardian Shield and Force Field. A save/reload preserved Cloak, Guardian Shield, Force Field expiry, the relocated Adept and Warp Prism cargo. An enemy Ghost could target the capturing Ghost without an adjacent detector, and the capturing Ghost recloaked on completion. Guardian Shield expired at the start of its owner’s next turn. The Force Field survived the Sentry and expired at the end of that owner turn. Orbital Command made a previously hidden Observer eligible for native fire, left opposing vision alone and expired at the end of Raynor’s turn.
- **Native commander powers on Linux.** A separate local fixture activated Stimpack, Orbital Strike, Orbital Command and Shield Overcharge from the ordinary action menu. Both commanders spent the expected charge. Orbital Command also granted funds for deployments.
- **Native vanilla on Linux.** The same stock Commander Wars match passed with v0.8 enabled and disabled. Andy's Factory offered the same 18 vanilla units. Infantry had 55% base damage and both units spent one round during a moved attack and counterattack. Normal combat luck produced different HP values in the two matches.
- **Native Direct Host on Linux.** Two independent official clients played Raynor versus Artanis over loopback. Both observed the same Ghost move and Cloak, including unit ID, position, 10 HP, unlimited ammo, 98 fuel, 45 remaining energy, hidden flag and spent action. This was a focused sync check. Windows, separate-machine networking and multiplayer save/rejoin remain unverified.

### Reproduce

1. Run `node --test --test-isolation=none mods/starcraft_wars/tests/*.cjs` from the branch checkout.
2. Extract the standalone archive into a disposable profile's `mods` folder. From the checkout run `python3 mods/starcraft_wars/tests/native/combat_audit.py prepare /path/to/profile --v08`. Launch the official client with `--userPath /path/to/profile --mods mods/starcraft_wars --noAudio --debugLevel 1` and capture its log. The test profile drives native human input and Fire menus. Once the log shows `SC_AUDIT done`, run `python3 mods/starcraft_wars/tests/native/combat_audit.py report client.log results.jsonl --v08`. Use a separate profile prepared with `--mechanics` for the local ability and save/load fixture. Its log uses the `SC08 PASS`, `SC08 FAIL` and `SC08 DONE` markers.
3. For Direct Host, use matching ZIPs and official clients. Put one Ghost and one Sentry on a test map. With a ready Ghost and at least 25 energy, move it one tile and select **Cloak**. Compare the destination, unit ID, HP, ammunition, fuel, energy, concealment and readiness on both clients. For more playtest coverage, repeat with Guardian Shield, Force Field, the two transports and Orbital Command. End turns to check owner-based expiry and compare the two clients again.

## v0.7.2 follow-up on shared attack and counterattack eligibility

The playtest reported that affected units could neither open fire nor return fire. Native Fire and counterattack forecasting both call `Unit::isAttackable`. They share hostility, weapon ID resolution, ammunition, range and the positive base-damage threshold. Counterattacks use the reverse matrix entry, bypass ordinary fog visibility for the attacking unit, and additionally require an eligible counter range. A defender that survives can return fire even after spending its action. A legal counter can deal zero HP damage after health, terrain and luck are applied, so the audit records the serialized weapon slot and counter damage as well as HP and ammo. [Native eligibility and save fields](../../game/unit.cpp) · [Native Fire action](../../resources/scripts/actions/ACTION_FIRE.js) · [Weapon resolution](../../resource_management/weaponmanager.cpp)

The engine uses the target's live damage ID to resolve the matrix entry. An empty or unregistered weapon ID cannot produce a positive base value. Unlimited weapons use a negative **maximum** ammo field and remain eligible without a positive current ammo count. A finite weapon at zero ammunition cannot fire or counter. Native save loading initializes the unit, then restores serialized weapon IDs and maximum ammunition over those defaults. A stale saved weapon or ammo field can therefore outlive a restart. A normal save/reload test is needed to distinguish that from an invalid state that was already present before saving.

### Official client results

- **Counterattack matrix.** All 305 cases passed in official Beta 40.1 Build 1 on Linux. The 134 ordered matchups cover every pairing in which both direct weapons permit the other target. One-way entries cannot produce a conventional counter if the opener cannot hit that defender. For each mutual pairing, a weak opener kept both a full-health defender and a damaged defender alive through the opening shot. The damaged defender had already acted and the opener moved before firing. The run included 194 unlimited-ammo cases, 37 last-round counters, and 37 exhausted-weapon controls. [Counterattack audit](counterattack-audit-v0.7.2.jsonl)
- **Match and save persistence.** A Raynor-versus-Artanis game used the reported units bought through the native menus. Archon and Phoenix attacked and received Vulture and Viking Fighter counters on day one. The save captured damage and the Viking Fighter at 5/6 ammo. Reload preserved IDs, weapons, current and maximum ammo, health, acted state, funds, and turn. The same Vulture and Viking Fighter then initiated attacks on day two. Zealot returned fire against a Marine and initiated fire on its owner turn.
- **Synthetic save controls.** Three deliberately seeded states survived a native save and reload and blocked the shared eligibility gate in both directions. An unregistered Vulture weapon resolved to −1 despite unlimited ammo. Zealot had zero current and maximum ammo with a valid 70% entry. Viking Fighter had zero of six rounds with a valid 65% entry. The synthetic controls call the native eligibility gate directly. Normal purchases and saves did not produce these states, apart from the documented possibility of ordinary finite-ammo exhaustion.
- The previous 1,431-scenario native report still passes the updated validator, and all 32 Node tests pass. Six actual counters in the previous report selected the primary weapon and dealt zero damage. The game scripts and supported runtime are unchanged.

The reported failure remains unconfirmed in a normal match. The shared failed states are runtime mechanisms, with no evidence that any one occurred in the playtest. A save or replay from the failing point is still needed to check weapon, ammunition, range and target identity under the original conditions.

### Repeat the follow-up

1. Prepare an isolated profile with v0.7.2 enabled, using the same official client as the playtest. Run `python3 mods/starcraft_wars/tests/native/combat_audit.py prepare /path/to/profile --counter`. Launch with `--userPath /path/to/profile --mods mods/starcraft_wars --noAudio --debugLevel 1` and capture the client log. When it prints `SC_AUDIT done 305`, run `python3 mods/starcraft_wars/tests/native/combat_audit.py report client.log counterattack-audit.jsonl --counter`.
2. Use another disposable profile with `prepare /path/to/profile --persistent` to play the purchase, attack, counterattack, turn and save/reload sequence. Look for `SC_PERSIST done true` and compare `before_save` with `after_load`. Add `--controls` to demonstrate synthetic invalid saved state in a separate test save after the normal sequence.
3. For a failing match, preserve the original save or replay and record which unit was unable to fire, the target, the mod version, and whether the unit had been purchased, transformed, supplied or loaded from a prior save. Use the original save to inspect the live weapon ID, current and maximum ammo, target damage ID and native range checks.

## v0.7.2 gameplay stabilization

The supported runtime is official Commander Wars Beta 40.1 Build 1. The release revises Marine damage, enables compatible indirect fire against revealed Observers, and adds same-turn Move → Recall → Unload. The two commander portrait sets and themes carry forward from v0.7.1.

### Combat reports and resolutions

| Windows playtest report | Investigation in the official Linux client |
| --- | --- |
| Vulture could not attack Archon | v0.7.1 offered and executed Fire both stationary and after moving. Its registered weapon used the Archon damage ID, accepted unlimited ammo and returned the approved 5% base damage. The native eligibility threshold is positive **base** damage. The Windows failure was not reproduced. |
| Zealot could not attack | v0.7.1 offered and executed Fire against Marine both stationary and after moving. v0.7.2 verified all 14 legal Zealot targets. The Windows failure was not reproduced. |
| Viking Fighter could not attack Phoenix | v0.7.1 offered and executed Fire stationary and after moving with the approved 65% base damage and a loaded primary weapon. The Windows failure was not reproduced. |
| Revealed Observer could not be attacked | v0.7.1 reproduced this with Tempest and a separate adjacent detector. The Observer was visible to its opponent, but `Unit::isAttackable` also asks whether the weapon may attack a unit with the hidden status. The stock rule rejected the indirect weapon. Custom weapons now pass the second check for a revealed Observer. The engine still enforces visibility, hostility, range, ammunition and positive base damage. |

Native stealth still hides an Observer when its orthogonal detector leaves and ordinary vision applies. A native direct-vision flag can reveal the Observer without an adjacent detector. The engine checks that flag before stealth, including movement-vision trails and direct reveals. The mod preserves that exception. A stricter rule for both rendering and firing would require an engine visibility hook. Ground-only weapons continue to reject the Observer.

### Recall and movement

Choose the Arbiter's destination and **Recall** in the same native action menu. Recall spends 75 energy, moves the original target into cargo and leaves the Arbiter ready with zero movement. Choose **Unload** from the Arbiter's current tile. Unloading spends its normal action and leaves deployed cargo spent. An empty Arbiter regains five base movement points without refreshing its action. Recall rejects active Stasis on the caster or target, and pending Stasis on carried units remains in effect. A loaded Arbiter from an older save is already blocked by the movement table. Its serialized base movement value is normalized when that unit starts a turn or unloads.

### Verification

- **Native combat on Linux.** The official client ran 1,431 cases for all 441 matchups from a profile with the standalone ZIP extracted. All 280 approved stationary matchups executed through native Fire, and all 161 prohibited pairings withheld Fire. The moved cases executed 266 attacks, with the 14 otherwise permitted Siege-form pairings staying stationary-only. The run also checked 280 out-of-range cases, 98 indirect range edges, 91 empty attacking weapons, 79 empty counterattacking weapons and a hidden Observer. All 1,431 passed. The report records native menu eligibility, whether Fire executed, serialized attack and counter damage, and resulting HP and ammo. [Machine-readable results](combat-audit-v0.7.2.jsonl)
- **Native local Recall.** The Arbiter moved a tile and recalled the damaged Marauder with two rounds left, spent 75 energy, and remained ready with zero movement. Save and reload reproduced the same unit ID and exact state. Stationary unload spent both units, preserved the Marauder's HP and ammunition, and restored the Arbiter's five base movement points.
- **Native two-client Direct Host on Linux.** Both loopback clients agreed on the moved Arbiter, the identical recalled unit, zero movement while loaded, and the 75-energy cost. Both showed the same deployed Marauder after stationary Unload and agreed on the empty, spent Arbiter with five movement points. Both accepted end-turn actions through the start of day two.
- **Native vanilla on Linux.** Both the mod-enabled and mod-disabled games gave Andy the same 18-unit Factory roster and 55% Infantry base damage. A two-tile move, attack and legal counterattack left the attacker with 98 fuel and both units with nine rounds in each run.
- **Native visibility and assets on Linux.** With fog off and with Fog of War, a diagonal Vulture left the Observer hidden, orthogonal adjacency revealed it to the Tempest, and withdrawing the detector hid it again. A native direct-vision flag revealed it without adjacency. Vulture remained unable to attack it. The official client loaded all eight custom portraits from the ZIP profile and played both commander themes across a turn change into a virtual audio sink.
- **Native roster and abilities on Linux.** Both commanders' Factory and Airport rosters contained the expected 19 purchases. Local play exercised all six special abilities across the roster and Recall fixtures, including Heal, full conventional Resupply, Psionic Storm, paid Scarab production and Stasis activation at the next owner turn. Viking Land and Tank Siege executed and both forms persisted across turn changes.
- **Native commander powers on Linux.** All four powers activated from the normal action menu in a local fixture that seeded the native meters. Both players spent the expected charge. Orbital Strike resolved three crosses, Orbital Command credited its deployments, and Shield Overcharge entered superpower mode.
- **Automated and package checks.** All 32 Node regression tests passed. Two package builds produced identical bytes. The ZIP contains one `starcraft_wars/` folder with 98 files, including all eight portraits and both themes. The longest entry path is 78 characters. No source checkout is needed to load the shipped mod.

Windows execution remains unverified. If one of the three unreproduced failures recurs with this ZIP, preserve the match save or replay plus the client build, enabled mods, position, terrain, current HP, ammo, and acted state. The native tests use fresh units and valid target selection in controlled encounters. Separate-machine multiplayer, live multiplayer save/rejoin and save/reload of the transformed forms were outside this pass.

### Install or update on Windows

1. Install official Commander Wars Beta 40.1 Build 1 and close the game.
2. Open the game's active user-data folder and find or create `mods`. For a custom profile, use the folder supplied through `--userPath`.
3. Move the previous `starcraft_wars` mod folder outside `mods` as a backup. Extract `StarCraft_Wars_v0.7.2.zip` into `mods`. The manifest should be at `mods\starcraft_wars\mod.txt`. Keep savegames in the user-data folder.
4. Enable **StarCraft Wars** under Mods and restart if prompted. Use the same version and official client on both multiplayer peers.

From the branch checkout, run `python3 mods/starcraft_wars/package_mod.py`. The default output is `dist/StarCraft_Wars_v0.7.2.zip`. The optional manual Actions workflow stages an artifact after asset distribution has been confirmed. Distribution of the supplied artwork and music remains subject to the applicable permissions.

### Reproduce the native tests

1. Use a disposable user profile with the standalone ZIP extracted in its `mods` directory. Run `python3 mods/starcraft_wars/tests/native/combat_audit.py prepare /path/to/profile`. Launch the official client with `--userPath /path/to/profile --mods mods/starcraft_wars --noAudio --debugLevel 1` and capture its log. The test profile's `init.js` builds a map, configures a local match and drives the native human input and Fire menus. It changes settings for the test profile and disables battle animations for the matrix pass.
2. After `SC_AUDIT done 1431`, run `python3 mods/starcraft_wars/tests/native/combat_audit.py report client.log combat-audit.jsonl`. The command fails on a missing or incorrect case. Add `--smoke` to the preparation command for the focused reported matchups and inspect that smaller run's log.
3. For Recall, place an Arbiter and a damaged, partly depleted friendly Marauder several tiles apart. Charge the Arbiter to at least 75 energy. Select the Arbiter, move one tile, choose **Recall**, and target the Marauder. Verify zero movement, a ready carrier, and the exact cargo. Save and reload, then choose **Unload** at the current tile and select an adjacent legal tile. Verify the carrier and Marauder are spent and the now-empty Arbiter shows five base movement points.
4. Repeat Recall and Unload in a **Direct Host** match. Compare the active side, Arbiter position, fuel, energy and cargo with both clients after Recall. Compare the Marauder's location, unit ID, HP, ammo and spent flag after Unload. End both turns and check readiness on the next owner turn.

## v0.7.1 commander music

On official Commander Wars Beta 40.1 Build 1, Raynor and Artanis each register one theme through the native `loadCOMusic(co, map)` hook. The same file plays during normal turns, CO Powers and Super CO Powers. The native mixer handles music volume, mute and activation sound effects. The tracks live under `mods/starcraft_wars/music/cos/starcraft_wars/` and have no effect on the stock playlist entries used by vanilla commanders.

**Power activation restarts the theme on this client.** The native power animation clears the playlist, calls the CO hook and starts playback from the beginning. **Continue CO Music** resumes each commander's cached position on ordinary turn changes. The power animation does not use that setting, and the script hook cannot change its playback position. [Native power animation](../../game/gameanimation/gameanimationpower.cpp) · [Native audio manager](../../coreengine/audiomanager.cpp)

### Prepare a theme for a future commander

1. Put the encoded OGG in the mod's `music/cos/starcraft_wars/` directory. Use a unique, lowercase filename. The existing tracks use stereo, 48 kHz Ogg Vorbis at quality 4 (`ffmpeg -i prepared.wav -ar 48000 -ac 2 -c:a libvorbis -q:a 4 theme.ogg`).
2. Trim any silence or fade at the ends that interrupts the loop. For these tracks, the first 1.2 seconds remain intact for the opening play. Over the last 1.2 seconds, mix the tail into those opening samples with equal-power cosine and sine fades. Set the native loop point to 1,200 ms so repeats pick up immediately after the overlap. Check the decoded waveform on both sides of the seam after encoding.
3. Compare the encoded mix with stock themes using `ffmpeg -i theme.ogg -af ebur128=peak=true -f null -`. These themes measure about −17.1 LUFS integrated, compared with −15.7 for Andy and −16.2 for Olaf. The source trims and gains used here are listed below.
4. In the new CO's `loadCOMusic(co, map)` hook, guard registration with `CO.isActive(co)` and call `audio.addMusic("resources/music/cos/starcraft_wars/theme.ogg", 1200)` for a 1.2-second loop point. Use the virtual `resources/` path and register the same track in every power mode. The native code handles playlist selection and playback.

| Theme | Source trim in seconds | Applied gain | Encoded duration | True peak |
| --- | ---: | ---: | ---: | ---: |
| Raynor | 0.120–296.800 | −3.93 dB | 296.680 s | −3.3 dBTP |
| Artanis | 0.480–221.650 | −4.47 dB | 221.170 s | −3.5 dBTP |

### Verification

| Evidence | Result |
| --- | --- |
| Official Linux client, local hotseat | A Raynor-versus-Artanis match loaded both tracks on the correct turns. All four powers played the correct commander theme from the beginning. Captured client audio matched both supplied themes and the stock normal and superpower activation sounds. Native music volume changed mixer gain, and the capture went silent during mute and resumed on unmute. Andy resumed his stock theme with the mod enabled. |
| Official Linux client, two-client Direct Host | On loopback, both clients selected Raynor's theme, restarted it for Stimpack, switched to Artanis's theme, restarted it for Shield Overcharge and returned to Raynor's theme. Both reached sync counter 5. Each client loaded its own local copy of each track. |
| Static audio and mocked scripts | Both complete OGG files decoded as stereo Vorbis. The decoded sample discontinuity at the loop boundary was below 0.006 of full scale in both tracks. Thirty Node tests passed, including registration across power modes and the inactive CO guard. Mod script syntax checks passed. |

Audio was captured from a virtual sink. Physical speaker playback and a complete in-client pass through the end of each track remain unchecked.

### Reproduce the music tests

1. Follow **Install and play** below with 0.7.1. Start a human-versus-human game with Raynor and Artanis on a map without a map-specific soundtrack. Enable **Continue CO Music**, allow CO powers and leave sound effects audible. Leave each turn active for several seconds before ending it. Verify both theme changes and then confirm that Raynor resumes where he left off.
2. Charge each CO's meter through combat and activate both powers from the empty-tile action menu. Listen for the stock cues and the same theme restarting. Open audio options to change music volume, toggle mute and restore the settings. Repeat with Andy to hear his stock theme. To hear a loop seam, leave the same player active without a power activation for at least the track duration.
3. Repeat the turn changes and activations in Direct Host using the same official client and mod version on both peers. Each peer should hear the current CO's theme and native activation cues. Run `node --test mods/starcraft_wars/tests/*.cjs` from the full source checkout for regression coverage.

## v0.7.0 commander powers

StarCraft Wars 0.7.0 uses the official Commander Wars Beta 40.1 Build 1 client. Raynor and Artanis charge their native meters through combat. Select their powers from the normal action menu on an empty tile. Both commanders give owned units +10 firepower and +10 regular defense while a power is active. Native combat and power modes apply the bonuses on both attack and defense. The engine consumes charge, enforces the **No Power** rule and clears active modes when their owner next starts a turn. Day-to-day stats, production, and the damage matrix retain their approved values.

| Commander | Power | Stars | Effect |
| --- | --- | ---: | --- |
| Raynor | Stimpack | 4 | Refreshes deployed, owned Marines, Firebats, and Marauders above 2 HP for exactly 2 HP each. Active Stasis and cargo are skipped. Ready units pay the same HP cost. Newly purchased units can move afterward, and a unit can capture twice. |
| Raynor | Orbital Command | 6 total | Places a full-HP, ready Marine on each empty owned, allied, or enemy Factory. Each successful placement adds 1,000 funds. Neutral or occupied Factories and other buildings are skipped. The native unit limit applies. |
| Artanis | Orbital Strike | 6 | Targets three five-tile crosses in native low-cost HP, high-cost HP, and funds damage order. Picks all centers before impact. Each strike deals 3 nonlethal HP to all units in its cross, including friendly and hidden units. |
| Artanis | Shield Overcharge | 8 total | Adds 30 points of regular defense for owned units, for a total of +40 while active. The bonus persists through intervening turns and uses the native power-mode expiration. |

The mod uses the native activation dialog and missile animations. Stimpack uses Eagle's native acted-flag refresh on eligible deployed units. Orbital Command calls the native exact-tile spawn function and checks its return before crediting funds. Factories are attempted from top to bottom and left to right, which decides the order when a unit limit allows only a subset of the deployments. Orbital Strike calls native `getRockettarget(1, 3, 1.2, mode)`, whose tie choices use the action's seeded RNG, and shares the nonlethal damage routine with Psionic Storm. Damage resolves in the action itself so it has no timing dependency on animation callbacks.

### v0.7.0 verification

| Evidence | Result |
| --- | --- |
| Node regression and syntax | 29 tests across five suites passed. The new suite uses the mod scripts and native JavaScript charging logic with mocked engine objects. It checks standard firepower and defense, Stimpack ownership, acted state and HP, cargo, Stasis, successful-only payouts, unavailable targets, native targeting arguments and order, overlap, the damage floor, and allied defense exclusion. Existing checks still cover the 21 forms and compare all 378 armed entries with the CSV. All mod scripts passed syntax checks. |
| Official client, roster and charge | All 21 native stat lines, 441 damage lookups, four production rosters and the empty Harbour list matched. An actual Marauder attack and Immortal counterattack charged both commanders from zero. The native No Power rule blocked charge. Native eligibility was false just below the tested normal and superpower thresholds. Stimpack consumed four of five stars in a seeded local fixture. |
| Official client, native Stimpack sequence | A newly bought Marine went from full HP and spent to 8 HP and ready. A Marauder fired twice on the same turn and retained its remaining ammunition through activation. The Town went from 20 resistance to 10 and then 2 during the same turn. Native combat queries measured the ordinary +10 firepower and +10 defense while active. In a separate prepared attack, Shield Overcharge was active on the Immortal when it took a direct hit and returned fire. |
| Official client, local edge cases | Stimpack refreshed a spent 6.3-HP Marine to 4.3 HP, skipped an exact-2-HP Marine and a spent Stasis target, and left cargo, energy and ammo intact. Orbital Command deployed on a Fog of War Factory outside Raynor’s vision and on a separate allied Factory. It paid nothing when no Factory qualified. The native unit limit permitted one deployment and a single 1,000-fund credit while rejecting the later two Factories. Native defense rose by 40 for Artanis's unit and by zero for the ally. A local save and reload reproduced both active superpower modes, exact unit state and the same 50-point total defense on plains. This fixture used direct native calls to set up the edge cases. |
| Official client, two-client Direct Host | Two Linux clients activated all four powers through their normal menus. The fixture seeded charge at each activation threshold on turn entry. Their ordered strike centers were identical at (3,6), (4,3) and (6,6), with identical exact HP afterward. The strikes affected ground and air, including an Observer. Orbital Command deployed three ready, full-HP Marines and credited 3,000 funds. The Marine on Artanis's Factory immediately began capture, then took ownership with the next capture. Shield Overcharge remained active during Raynor's Day 3 turn and expired on Artanis's Day 3 turn. The clients agreed through sync counter 14. Matching snapshots included funds, building owners, unit IDs, HP, ammo, energy, cargo, captures, acted state, power charge and mode, and active side. |
| Official client, mirrors and vanilla | Local Raynor and Artanis mirror matches activated Stimpack and Shield Overcharge respectively. The opposing Raynor Marine retained its HP and the opposing Artanis unit gained zero defense. Both stock Andy runs had the same 18 Factory choices and 55% Infantry base damage. Each resolved a two-tile move, attack and counterattack, with the attacker at 98 fuel and both sides at 9 ammo. Fractional HP varied with native luck. |

### Reproduce the power tests

1. Follow **Install and play** below. Use a 20×20 plains map, two human players, one CO per side, **CO Units** enabled, **No Power** unchecked, no unit ranks or CO perks, and 40,000 starting funds. For fast meter tests use native global HP-based charge and raise Power Gain Speed in the match rules. Keep the supported client and mod version identical across peers.
2. For Stimpack, place a full-HP Raynor Marine at a neutral Town on (3,3), a second Marine at 2 HP on (3,2), a damaged Marine off any property, and a Marauder at (5,3) adjacent to a durable enemy Immortal at (5,2). Buy another Marine at the owned Factory on (2,3). Capture with the predeployed Marine and attack with the Marauder. Select Raynor's power once at or above 4 stars. Check the purchased Marine can act, compare exact HP and ammo, and repeat the capture and attack. A full-HP capturer taking Stimpack between captures brings a standard Town from 20 resistance to 10 and then to 2 on the same turn. Repeat with an active Stasis target, a carried infantry unit and an ally. A pending Stasis status should still apply next turn.
3. For Orbital Command, keep an owned Factory empty at (2,2) and an enemy Factory empty at (11,2). Leave another enemy Factory occupied on (9,3), a neutral Factory at (11,3), and an Airport and Harbour nearby. At 6 stars select Raynor's superpower. Check spawn count against eligible tiles, readiness, and the 1,000-fund credit per Marine. Start capturing the enemy Factory with its new Marine. Repeat with fog, an allied Factory, all Factories ineligible and with a unit limit one above Raynor's current unit count.
4. For Orbital Strike, put several expensive Raynor units next to a map edge, with a cheap target, an Observer and a durable friendly or allied unit adjacent to the concentration. Activate at 6 stars. Record all three missile centers in order. Check the cross at the edge, overlapping damage, friendly fire, and units at and below 1 HP. Repeat on both peers in a Direct Host match and compare centers, exact HP and unit identity.
5. For Shield Overcharge, compare the same direct matchup before and after activation at 8 stars. On a three- or four-player map, include an allied unit of the same type on matching terrain. Check the ally receives no extra defense, then attack Artanis from an enemy turn and check damage and the counterattack. Quicksave and load while the power is active. End all intervening turns and verify it expires when Artanis starts the next turn.
6. Repeat with Raynor versus Raynor and Artanis versus Artanis to check each power against the opposite owner. Repeat the vanilla Andy purchase and Infantry combat with the mod enabled and disabled. From the full source checkout run `node --test mods/starcraft_wars/tests/*.cjs`. For a detached mod folder, set `STARCRAFT_WARS_SOURCE` to a checkout containing the approved CSV and native scripts.

### Outstanding checks and full-match integration recommendations

- The loopback match covered enemy Factory deployment and consecutive owner turns. The combined Orbital Strike edge, overlap, friendly-fire and sub-1-HP scenarios have automated coverage and still need an official-client full-match pass. Team orders with three or more players, multi-CO rulesets and the engine source-build CTest suite remain unverified.
- Run complete mirrored and mixed matches on open, urban, river-heavy, airport-heavy and team maps. Swap starting positions and record the activation turn, property and funds changes, placements, and strike overlaps. Use native default meter settings for balance comparisons.
- Repeat on separate machines and include multiplayer save, rejoin and replay with an active power and pending Stasis. Keep the documented native direct-vision exception for Observer stealth and the deferred fuel display in the test baseline.

## v0.6.0 complete unit roster and special abilities

StarCraft Wars has 19 purchasable units, 21 distinct forms, 18 armed forms and three unarmed forms on official Commander Wars Beta 40.1 Build 1. The new weapon rows reproduce the approved CSV. Medic, High Templar and Observer have no conventional weapon or Fire action. Active CO powers remain disabled.

| New unit | Cost | Movement | Vision | Attack | Native placeholder |
| --- | ---: | --- | ---: | --- | --- |
| Medic | 5,000 | Mech 3 | 2 | Unarmed | Infantry |
| Observer | 3,000 | Air 4 | 5 | Unarmed | Black Bomb |
| High Templar | 8,000 | Mech 2 | 2 | Unarmed | Mech |
| Reaver | 13,000 | Treads 3 | 2 | Mobile indirect, ground, range 2–3, 2 Scarabs | Artillery |
| Arbiter | 20,000 | Air 5 | 3 | Direct, ground and air, range 1, unlimited ammo | Waterplane |

| Commander | Factory | Airport |
| --- | --- | --- |
| Raynor | Marine, Firebat, Vulture, Medic, Marauder, Siege Tank Tank | Banshee, Viking Fighter, Battlecruiser |
| Artanis | Zealot, Dragoon, High Templar, Immortal, Reaver, Archon | Observer, Phoenix, Arbiter, Tempest |

### Native integration

- Create Scarab costs 250 funds and adds one round. Reaver spends Scarabs through native Fire and refills at eligible properties.
- Medic, High Templar and Arbiter store energy on each unit. A purchase initializes 50 energy. Owner-turn regeneration adds 10 up to 100, including for spellcasters inside native cargo. Ability costs appear in action menus. Live unit descriptions expose current energy through the native description hook. The standard battlefield panel still shows native fuel.
- Heal targets damaged friendly infantry by native infantry classification. Resupply targets friendly units with missing conventional ammunition and excludes Reaver Scarabs. Both spend 25 energy. Storm spends 50 and processes the five-tile cross after movement, including occupied tiles hidden from the caster. It leaves a unit already below 1 HP at its existing HP.
- Recall spends 75 and uses the native two-slot cargo list. It preserves the existing unit object, including its ID, damage, ammo, energy and variables, and sets it spent for unloading. The mod reuses the native Unload menu and action, checks the selected coordinates again at execution and uses Treads terrain costs for deploying stationary Siege cargo while preserving its form. Cargo uses native owner-turn hooks and is lost if its transport is destroyed.
- Stasis costs 100. It accepts visible ground and air units including friends and allies. Empty tiles, hidden units and the caster's own destination are ineligible under the native field selection rules and the approved minimum range. A pending per-unit flag becomes active after the target's next turn starts and is cleared when that turn ends. A narrowly scoped hook runs after the stock Next Player action's reset. It also checks cargo, retains native counterattack calculations and keeps the ordinary turn flow for maps without Stasis.
- Observer starts with native permanent stealth, with no upkeep or manual toggle. Native direct-vision flags override stealth independently of adjacency. The official client reproduced this with fog on and off. The engine evaluates direct vision before the hidden flag in C++. A script can set the unit-wide hidden flag, while blocking only the Fire action would leave the Observer visible in the map and minimap. Strict adjacency is verified under ordinary visibility, with direct reveal effects and movement-vision trails remaining a native exception.

### v0.6.0 verification

| Evidence | Result |
| --- | --- |
| Node regression suite | 22 checks pass across the roster, CSV, production, transformations and ability suites. Assertions cover 441 matrix cells including the 63 prohibited cells for unarmed forms, and compare all 378 armed entries directly with the CSV. Ability tests use real mod scripts with mocked game objects. |
| Official client, native queries and fixtures | All 21 forms, 441 native base-damage lookups and all four construction lists matched. The three unarmed forms exposed no weapons. Native Observer checks passed for adjacency in both directions, diagonal separation, owner and allied views, and both fog modes in normal visibility. Separate probes confirmed the direct-vision exception, actual cargo destruction and Factory refill of a zero-ammo Reaver to 2/2 with normal healing. In a Fog of War fixture, a native Storm action damaged a hidden Observer from 2.5 to 1 HP and left another hidden Observer at its existing 0.7 HP. |
| Official client, local match | Move-and-heal increased a Marine from 6.3 to 8.3 HP. Move-and-Storm damaged the casting Templar, friendly and opposing units. Global Recall loaded a Templar from eight tiles away and preserved its 7.3 HP and 70 energy. Quicksave and reload reproduced the exact snapshot containing damaged cargo, energy, two stealthed Observers and pending Stasis. |
| Official client, two-client Direct Host | Thirteen synchronized actions matched on both clients after the starting snapshot. The run covered Heal, ordinary combat, Resupply, move-and-Storm, Recall, Stasis, move-and-fire Reaver, Observer movement, paid Scarab creation, and native unloading. An Observer disappeared from Raynor's perspective after moving away and remained visible to Artanis. Stasis held the Marine spent through its next turn and then cleared. A damaged Templar regenerated 10 energy in cargo and unloaded spent at unchanged HP. The 250-fund deduction, positions, IDs, exact HP, ammo, fuel, energy, cargo, Stasis, acted state, active side and day matched. |
| Official client, vanilla smoke | With the mod enabled and disabled, Andy had the same 18 Factory choices and bought Infantry for 1,000. Both stock mirror battles used the same 55% base damage and two-tile movement. The attacker spent two fuel and both combatants spent one round, including the counterattack. |

### Reproduce the roster and ability tests

1. Follow **Install and play** below with 0.6.0. Enable **CO Units** and all 21 forms in the build lists. Use a fresh map or enable all `ACTION_SC_*` IDs in a carried-over action list. Use one CO per side, two human players and clear weather. Enable detailed battle animations. Begin with fog off, then repeat visibility and Storm checks with Fog of War. Set starting funds to 40,000 if testing several purchases at once.
2. Check both base and airport menus against the table above. Use an empty Factory and Airport for each owner. Compare unarmed Unit Info and capturers. On Raynor's opening turn, shoot an adjacent Immortal from a Marauder. Move a Medic adjacent to the damaged Marauder and use **Resupply**. Confirm one round is restored, with the Marauder's HP and fuel unchanged and Medic energy reduced by 25. Repeat with a Banshee. In a separate action, heal an adjacent damaged Marine. Try an allied Zealot, an Archon and an exhausted Reaver to check Heal eligibility and the Scarab exclusion.
3. Deploy a Reaver at (9,7) and a target at (5,9) on clear terrain. Move the Reaver to (8,9) and fire at range 3. Confirm 1/2 ammo and no counterattack. On different owner turns, fire again to exhaust it, create one Scarab for 250, and end a turn on an eligible Factory to refill normally. Try the action at full ammo and with 249 funds.
4. Use a Templar at (8,6), allied Archon at (7,5), enemy aircraft at (6,5), and another aircraft at (7,6). Move to (8,5), Storm at (7,5), and compare exact HP across the cross. For stealth and fog, use an enemy Observer at the edge of the three-tile casting range and keep all friendly units off its adjacent tiles. Compare the owner and opponent views with an opposing ground unit diagonally adjacent, then orthogonally adjacent, then withdrawn. Repeat with an aircraft and verify an eligible anti-air unit can attack the revealed Observer. Test a Storm center through fog and use a target at or below 1 HP to verify the damage floor.
5. Start an Arbiter at (9,6) and a damaged, already-acted or newly purchased owned spellcaster at (14,8). Move the Arbiter to (8,6) and select **Recall** after regenerating at least 75 energy. Confirm the target is now cargo and check its state. Over later turns fill the two slots and test rejection of a third unit, another Arbiter and an ally. Check cargo energy on the next owner turn, then use **Unload** to put it down on an empty adjacent tile. Confirm the unit stays spent until its next turn. Include Siege form as cargo on plains to check deployment without converting its form. For cargo destruction, let an opposing aircraft destroy an Arbiter carrying a damaged unit and confirm the unit is gone.
6. With another Arbiter at (7,4), cast **Stasis Field** on a Marine at (4,4) with 100 energy. Save while the status is pending. Reload, end the turn and check the Marine is spent when its owner next starts. Check the status clears on that owner's turn end. Repeat with friendly and allied targets and verify direct counterattacks during intervening enemy actions. Include a transition in which a target is recalled before its next turn.
7. Run a **Direct Host** and **Join Address** match using the layout above. Compare the full state on both clients after each action and compare Observer visibility from each player's perspective. Repeat the vanilla Andy mirror with 0.6.0 enabled and disabled and run `node --test mods/starcraft_wars/tests/*.cjs` from the full checkout.

### Outstanding checks and CO power recommendations

- Built-in direct vision can reveal an Observer without adjacency. Use the stock behavior with the documented exception on Beta 40.1 Build 1. A future strict implementation needs a per-unit visibility hook in the engine.
- The multiplayer test used two Linux clients on loopback. Separate machines, live multiplayer save/rejoin and the engine source-build CTest suite remain unverified. The Reaver exhaustion fixture started at zero ammo. Repeated fire to exhaustion, a Storm centered on a shrouded tile, and return fire by an adjacent revealed Observer or a Stasis target still need full-match checks. Cargo capacity, Siege-form deployment and same-owner or allied Stasis sequencing have automated coverage and remain unverified in a full match.
- For Stimpack, reuse native owner filtering and check the 2 HP exclusion before applying damage and refresh. Test already-spent units, newly purchased infantry, double capture and interactions with Stasis. For Orbital Command, use exact Factory coordinates, skip neutral and occupied properties, and award 1,000 only after each successful spawn.
- For Orbital Strike, collect Rachel's three native target choices before applying any damage. Reuse the Storm cross and nonlethal floor, and compare target tie-breaking across clients. Implement Shield Overcharge through Artanis's native owner-scoped defense hook and verify duration through intervening turns, stacking with ordinary power bonuses and the absence of allied defense.

## Phase 3A Viking and Siege Tank transformations

StarCraft Wars 0.5.0 supports the official Commander Wars Beta 40.1 Build 1 client. Raynor can buy Viking Fighter for 16,000 at an Airport and Siege Tank Tank for 14,000 at a Factory. Viking Assault and Siege Tank Siege are alternate forms and are unavailable for purchase. All four forms carry up to six rounds, use the existing start-of-turn fuel refresh, and cannot capture. Each has a distinct unit ID, damage ID and complete approved weapon row.

| Form | Movement | MP | Vision | Range | Attack type and targets | Native placeholder |
| --- | --- | ---: | ---: | --- | --- | --- |
| Viking Fighter | Air | 9 | 3 | 1 | Direct, air only | Fighter |
| Viking Assault | Tire B | 3 | 2 | 1 | Direct, ground only | Recon |
| Siege Tank Tank | Treads | 5 | 2 | 1 | Direct, ground only | Light Tank |
| Siege Tank Siege | Stationary | 0 | 2 | 3–6 | Indirect, ground only | Artillery |

| Commander | Factory | Airport |
| --- | --- | --- |
| Raynor | Marine, Firebat, Vulture, Marauder, Siege Tank Tank | Banshee, Viking Fighter, Battlecruiser |
| Artanis | Zealot, Dragoon, Immortal, Archon | Phoenix, Tempest |

Land, Take Off and Siege use the original form's native movement path and fuel cost. Un-Siege is available on the unit's current tile. Each action uses the native serialized action ID, origin and path, and calls `Unit::transformUnit` on the same object. The script restores exact HP, remaining ammo and post-movement fuel, then marks the unit as acted. Owner, identity and existing persistent state stay with the unit. The Land menu checks the destination against the native Tire B table and excludes water and mountains under eligible-looking properties. Bridges and beaches use the surface's Tire B cost. Execution rechecks destination legality and tile occupancy. The shared armed-unit setup resets native high vision when a Viking changes between air and ground. No engine or vanilla resource changes were needed. [Transformation actions](../../mods/starcraft_wars/scripts/actions) · [Native Unit implementation](../../game/unit.cpp)

### Phase 3A verification

| Evidence | Result |
| --- | --- |
| Official client, native rule queries | A client-side test fixture queried all 16 forms, all 256 implemented damage pairings, the four construction lists, and both commanders' empty Harbour lists. The native weapon check allowed Siege distances 3–6 and rejected 1, 2 and 7. The stationary movement table rejected movement and Siege had no direct weapon or move-and-fire. Native weapon checks confirmed exhaustion, consumption and refill for the four new forms. |
| Official client, local play | Raynor bought Fighter and Tank for 16,000 and 14,000. A moving Fighter landed with 7.3 HP, 2/6 ammo, 98/99 fuel and its nickname. A Tank moved and sieged with 8.7 HP, 0/6 ammo and 98/99 fuel. Both were spent. Quicksave and reload reproduced the entire post-Siege snapshot, including the unit IDs, native unique IDs and acted flags. A stationary Siege Tank fired at range 3, used one round and remained at full HP. An adjacent Archon attacked a separate loaded Siege Tank, kept full HP, and left the Siege Tank at 4.6 HP with all six rounds. |
| Official client, terrain, ammo and animations | Sea offered Fire and Wait without Land. An empty Fighter selected Wait over Mountain and remained airborne. A zero-ammo Tank beside a Zealot could Siege on its Factory and refilled to 6/6 on its next owner turn. An exhausted Viking landed and took off at its Airport. It stayed at 0/6 as Assault, kept 0/6 on Take Off, and refilled to 6/6 at the start of its next turn as Fighter. Detailed native battles ran with all four placeholders. The Assault form and the mobile Tank both took legal direct counterattacks. |
| Official client, two-client Direct Host | Raynor landed a Fighter and moved and sieged a Tank on Day 1. After both players ended their turns, the same units took off after moving and un-sieged in place on Day 2. Raynor also fired a Siege shot at range 6. Both clients agreed on seven action snapshots and sync counters 0–7. The range-six shot reduced its target to 5.1 HP and used one round, while the Siege Tank remained at full HP. Comparisons covered unit IDs, owners, locations, exact HP, ammunition, fuel, acted flags, funds, active player and day. |
| Official client, vanilla comparison | Andy had the same 18 stock Factory choices with the mod enabled and disabled. Both runs bought Infantry for 1,000 and resolved a two-tile move-and-fire attack with a counterattack. Base damage was 55%, both units ended at 9/10 ammo, and the attacker spent two fuel. Fractional damage varied within native luck. |
| Node regression tests and syntax checks | Fifteen tests passed. The CSV checks covered 336 approved entries, including future unit IDs. The transformation tests mock the engine's action and unit objects and execute the real mod scripts, native action helper and stock Tire B table. They cover all four actions, state preservation including zero ammo, movement and occupancy guards, terrain eligibility, one action consumed, and the production exclusions. All gameplay scripts passed the Node syntax check. |

### Reproduce the Phase 3A checks

1. Follow **Install and play** below. Use a fresh map or rules preset with all four `ACTION_SC_*` IDs enabled, the 16 custom forms in the player build lists and **CO Units** enabled. Enable detailed battle animations and disable fog, perks and ranks. Use clear weather and at least 35,000 starting funds. Use the same client and mod version on both sides.
2. Use the Phase 2C editor layout below. Keep Raynor's Factory at (2,3), Airport at (4,2), and the road at (3,2). Deploy a Viking Fighter at (4,3) next to the Town (3,3), Sea (5,3) and Mountain (6,3). Deploy a Siege Tank Tank at (5,6), a Siege Tank Siege at (5,9), and opposing Archons at (8,9) and (11,9). Coordinates are zero-based.
3. Open the Factory and Airport menus and buy the two new units. Inspect both alternate forms in the editor or via transformation. With the deployed Fighter, choose Sea, Mountain and an occupied destination and confirm **Land** is absent. Choose the empty Town and select **Land**. The new Assault form is spent. With the Tank, move to (6,6) and choose **Siege**. Check the fuel cost, remaining ammo and spent status. Save and reload while both units are spent.
4. Attack the Archons from (5,9) at ranges 3 and 6 over consecutive Raynor turns. Place additional ground targets at distances 1, 2 and 7 and check they are absent from the target picker. Compare forecasts and HP before and after each shot. To check the reverse matchup, attack a deployed Siege Tank with an adjacent ground unit and confirm the Siege Tank cannot return fire. For the Fighter, Assault and Tank placeholder animations, fire at a Phoenix, Zealot and Zealot respectively.
5. To exercise depleted state without test tooling, fire with either form until six rounds have been used, keeping it away from properties and resupply units. Transform the damaged or depleted unit and verify exact remaining ammo, with no Fire action at zero. End a turn with Fighter on an owned Airport or either ground form on an owned Factory. Check that the eligible native property refills the magazine on the next owner turn.
6. For multiplayer, use the **Direct Host** setup below with Raynor versus Artanis. Raynor lands at (3,3) and sieges at (6,6) on Day 1. End both sides' turns. Raynor moves the Assault form to (3,2) and selects **Take Off** on Day 2, then un-sieges the Tank on (6,6). Check both clients after each action. A unit that has just transformed should remain spent even if its new form could otherwise move further or fire.
7. From the repository root, run `node --test mods/starcraft_wars/tests/*.cjs`. For a detached mod directory, set `STARCRAFT_WARS_SOURCE` to a full checkout containing the approved CSV and native movement scripts.

### Limitations and Phase 3B recommendations

- Native fuel counters remain visible. The network test used two Linux processes on loopback. Separate machines and multiplayer save/rejoin remain unverified.
- Use the existing pattern of querying native rules, then exercising the dedicated action on two clients for the next approved specialist. Specify save/rejoin state and synchronize any new counters before extending the next roster increment.

## Phase 2C capital ships and mobile indirect combat

StarCraft Wars 0.4.0 runs on official Commander Wars Beta 40.1 Build 1. Both new units use Air movement, 3 vision, unlimited ammunition, and 99 fuel refreshed on their owner's turn. Neither can capture. Their weapon scripts contain the complete approved CSV rows. Existing units, weapons, and inactive CO powers retain their rules.

| Unit | Commander | Cost | MP | Range | Attack type | Targets | Native placeholder |
| --- | --- | ---: | ---: | --- | --- | --- | --- |
| Battlecruiser | Raynor | 25,000 | 5 | 1 | Direct | Ground and air | Duster |
| Tempest | Artanis | 22,000 | 2 | 2–4 | Mobile indirect | Ground and air | Stealthbomber |

| Commander | Factory | Airport |
| --- | --- | --- |
| Raynor | Marine, Firebat, Vulture, Marauder | Banshee, Battlecruiser |
| Artanis | Zealot, Dragoon, Immortal, Archon | Phoenix, Tempest |

Other owned production facilities remain empty for both commanders. Tempest reuses Stealthbomber's sprites and air/ground-aware battle animations and uses the default purchase hook, so newly bought Tempests are visible.

The stock Artillerycraft exposes the indirect weapon type and minimum and maximum ranges. The stock Aircraft Carrier demonstrates that this weapon type supports move-and-fire through `canMoveAndFire`. Tempest combines those native hooks with a single weapon. The native Fire action uses the destination for target selection, and its preview gives legal distances 2–4 from that tile. Maximum geometric reach is six tiles with an unobstructed two-tile movement path. The native counterattack path requires a legal weapon at the firing distance. Adjacent attackers are inside Tempest's minimum range, and the implemented Tempest has no ranged-counter hook. [Native Fire action](../../resources/scripts/actions/ACTION_FIRE.js) · [Native unit combat rules](../../game/unit.cpp)

### Phase 2C verification

| Evidence | Result |
| --- | --- |
| Official Linux AppImage, native rules | Native unit queries matched all 12 stat lines, all 144 base-damage pairings, all four production rosters, and empty Harbours. The native Tempest range check permitted 2, 3, and 4 tiles and rejected 1, 5, and 6 from the firing tile. Its native direct-weapon flag was false. |
| Official client, local play | Purchased Battlecruiser and Tempest at their listed prices. Both were visible, began spent, and had unlimited ammunition. An adjacent Marine attacked a Tempest and took no counterattack damage. Quicksave and reload reproduced that post-combat snapshot, including the damaged Tempest at 8.2 HP, both aircraft types, funds, positions, fuel, ammunition, and acted flags. |
| Official client, two-client Direct Host | Both clients agreed on seven post-start snapshots and sync counters through 7. Battlecruiser attacked Phoenix and received a legal counterattack, then moved and fired at Immortal on its next turn. Two Tempests each moved two tiles and fired in one action. One fired at Firebat from a mountain tile at range 4. The other fired at Battlecruiser at range 2. Their origin-to-destination paths and target forecasts were visible in the native preview. Neither Tempest took counterattack damage. Both used 2 fuel, kept unlimited ammo, and returned to 99 fuel on the next Artanis turn. Detailed battle animations ran on both clients. The comparison included positions, HP, ammunition, fuel, acted flags, day, funds, property owner, and active player. |
| Official client, vanilla comparison | Andy's 18 Factory entries matched with the mod enabled and disabled. Both runs bought Infantry for 1,000, previewed the same two-tile move-and-fire attack, and resolved a counterattack. Both sides ended at 9/10 ammo and the attacker at 98/100 fuel. The 55% base matchup and identical forecasts were preserved. Fractional HP varied within native luck. |
| Node regression tests | Eleven tests passed. CSV assertions checked all 252 weapon entries, including future targets, and the scripts rejected unknown vanilla IDs. Mocked unit, aircraft, production, and animation-dispatch tests exercised the configuration that the native runtime consumes. Every mod script passed `node --check`. |

### Reproduce the Phase 2C checks

1. Follow **Install and play** below with version 0.4.0. Use one CO per side, **CO Units** enabled, all 12 units enabled in the build lists, and detailed battle animations. Use clear weather, fog off, no ranks, and no perks. Use official Beta 40.1 Build 1 for both clients.
2. In a two-player map at least 14 tiles wide by 10 tall, put the neutral Town at (3,3), sea at (5,3), and mountain at (6,3). Coordinates are zero-based. Give Raynor an HQ at (1,3), Factory at (2,3), and Airport at (4,2). Give Artanis an HQ at (10,3), Factory at (9,3), Airport at (9,2), and Harbour at (12,2). For the recorded income, also give Artanis an Oilrig at (2,12) on a map tall enough to hold it.
3. Deploy Raynor's Marine at (4,4), Firebat at (4,5), and Battlecruiser at (7,7). Deploy Artanis's Phoenix at (8,7), Immortal at (5,7), and Tempests at (5,4) and (10,8). For the full 12-unit check, also place Raynor's Vulture at (2,6), Marauder at (4,7), and Banshee at (6,5), and Artanis's Zealot at (10,4), Dragoon at (9,5), and Archon at (7,5). Check both COs' construction lists. In a separate local match, set starting funds to 30,000 per player and buy the two capital ships from their Airports.
4. For local save/load, attack the first Tempest with the adjacent Marine. Confirm the forecast has no counterattack and the Marine remains at full HP. Save after the shot, reload, and compare the damaged Tempest and other units' state. To check the minimum and maximum range visually, select a Tempest and choose its destination. The native inner and outer outlines on the projected destination mark the excluded adjacent tiles and the outer distance of four.
5. For multiplayer, use **Direct Host** and **Join Address** as described below. On Raynor's Day 1 turn fire from Battlecruiser at Phoenix, then pass to Artanis. Move the first Tempest from (5,4) to (6,3) and select **Fire** on Firebat at (4,5). Move the second Tempest from (10,8) to (8,8) and fire on Battlecruiser at (7,7). Pass the turn. If Battlecruiser survives, move it to (6,7) and fire on Immortal. Pass back to Artanis and check both Tempests' refreshed fuel. Compare positions, HP, ammo, fuel, acted flags, funds, day, and active player on both clients after each action.
6. For an unmodified base lookup, call `attacker.getBaseDamage(defender)` on the native units from the map and compare it with the approved CSV. The UI damage forecast includes current HP, terrain, and luck. For the Node checks, run `node mods/starcraft_wars/tests/phase1.test.cjs` and `node mods/starcraft_wars/tests/phase2a.test.cjs` from the source checkout. Repeat the Andy mirror below once with the mod enabled and once with it disabled.

### Outstanding limitations and Phase 3 recommendations

- The stock fuel display remains visible. No engine or vanilla resource patch was required.
- Multiplayer coverage is Linux loopback with standard Raynor and Artanis rules. Multiplayer save/rejoin, separate-machine networking, mixed CO slots, nonstandard ranged-counter rules, and the engine source-build CTest suite were outside this run.
- Add each approved Phase 3 mechanic behind its own native action and verification fixture. When Reaver is added, reuse the verified mobile indirect path and separately check Scarab consumption, property resupply, and paid creation. For transformations, verify legal landing terrain, a single consumed action, and exact HP and ammo persistence through save/load and two-client play.

## Phase 2B air combat and heavy ground units

StarCraft Wars 0.3.0 runs on official Commander Wars Beta 40.1 Build 1. Raynor's Factory builds Marine, Firebat, Vulture, and Marauder. His Airport builds Banshee. Artanis's Factory builds Zealot, Dragoon, Immortal, and Archon. His Airport builds Phoenix. The two COs have empty rosters at other facilities. The mod keeps the existing CO and unit IDs, damage values, and inactive powers.

| New unit | Cost | Movement | MP | Vision | Ammo | Targets | Capture | Native placeholder |
| --- | ---: | --- | ---: | ---: | ---: | --- | --- | --- |
| Marauder | 6,000 | Mech | 3 | 2 | 5 | Ground | Yes | Mech |
| Immortal | 10,000 | Walker | 4 | 2 | Unlimited | Ground | No | Heavy Tank |
| Archon | 16,000 | Mech | 5 | 2 | Unlimited | Ground and air | No | Anti Air |
| Banshee | 12,000 | Air | 5 | 3 | 6 | Ground | No | Bomber |
| Phoenix | 14,000 | Air | 8 | 3 | Unlimited | Air | No | Fighter |

All five have direct-fire range 1. Marauder and Banshee each have one weapon with a finite magazine. Ordinary turns preserve remaining rounds. Native attacks and eligible counters consume one round, and owned eligible properties replenish it. Immortal uses the same Walker table as Dragoon. Archon uses the native ground category so that Mech movement does not classify it as infantry. The aircraft inherit native Air classification, visibility, terrain defense, and battle backgrounds. Their turn-start hook resets fuel to 99 before the engine checks for fuel destruction. Native movement still deducts fuel within a turn. The stock info panel still displays fuel.

### Phase 2B verification

| Evidence | Result |
| --- | --- |
| Official Linux AppImage, native rules | Native queries matched all ten stat lines, all four Factory and Airport rosters, empty Harbours, and all 100 implemented attacker–defender pairings. The engine returned −1 for prohibited entries. Immortal's Walker costs and Banshee's Air costs matched expectations across 29 terrain variants. Walker cost queries also covered an Oilrig, a bridge, and a beach over sea. |
| Official client, combat and animations | Played Marine versus Phoenix, Banshee versus Archon, Phoenix versus Banshee, and Marauder versus Immortal in the native match. The client ran detailed battle-animation frames. Archon countered Banshee, Immortal and Marauder countered when eligible, and the air-only and ground-only restrictions prevented the inappropriate counters. Phoenix flew six movement points and ended on a sea tile. |
| Official client, limited ammunition | Banshee fired from 6 to 5 and Marauder fired from 5 to 4, then spent another round counterattacking. In a separate local match, prepared one-round Banshee and Marauder units reached zero after an attack and a counterattack, respectively. The native attackability check rejected both at zero with no secondary weapon. The native Airport and Factory start-of-turn handlers refilled separate zero-round units to 6 and 5. During the multiplayer match, the damaged Banshee landed at its Airport with 5/6 ammo and 94/99 fuel, then began its next turn with 6/6 ammo and 99/99 fuel. The field Marauder retained 3/5 over successive turns. |
| Official client, save and reload | A local quicksave after the Banshee–Archon fight restored the complete observed snapshot, including both COs, funds, positions, HP, ammo, fuel, property ownership, acted flags, and the active player. The saved Banshee had 5.8 HP and 5/6 rounds. |
| Official client, two-client Direct Host | Separate Raynor and Artanis profiles played over loopback. All 17 post-start action snapshots and sync counters matched. Comparisons covered all unit IDs and owners, positions, HP, current and maximum ammo, fuel, capture progress, acted flags, both players' funds, Town ownership, day and active player. The sequence included five combats, three purchases including a Phoenix from the Airport, air movement, Banshee resupply, and a two-action Town capture. The match reached Artanis's Day 3 turn with 5,600 Raynor funds and 2,000 Artanis funds after the Phoenix purchase. |
| Official client, vanilla comparison | Andy's stock Factory offered the same 18 units with the mod enabled and disabled. Both runs bought Infantry for 1,000, moved a stock Infantry two tiles and resolved a native Infantry fight with a counterattack. Both used the stock 55% base damage, and the defender spent one round. Fractional HP varied within native luck. |
| Node regression tests | Ten tests passed. The tests compare all 210 weapon entries directly with the approved CSV and reject unknown vanilla targets. Production isolation, aircraft prototype and animation delegation, unit setup, and start-turn fuel are covered with mocked engine objects. Every mod gameplay script passed `node --check`. |

### Reproduce the Phase 2B checks

1. Follow **Install and play** below. Use one CO per side, enable **CO Units**, allow all ten units in each enabled build list, and enable detailed battle animations. Use clear weather, no ranks, no fog, and no perks for the test. Use separate profiles with the same mod version and port for a Direct Host match.
2. Make a two-player plains map at least 14 tiles wide by 10 tiles high. Using zero-based editor coordinates, place Raynor's HQ at (1,3), Factory at (2,3), and Airport at (4,2). Place Artanis's HQ at (10,3), Factory at (9,3), Airport at (9,2), and Harbour at (12,2). For the income in the verified network run place an Artanis Oilrig over sea at (2,12) on a taller map. Place a neutral Town at (3,3), Sea at (5,3), and Mountain at (6,3).
3. Deploy Raynor's Marine at (4,4), Firebat at (4,5), Vulture at (2,6), Marauder at (4,7), and Banshees at (6,5) and (9,6). Deploy Artanis's Zealot at (10,4), Dragoon at (9,5), Immortal at (5,7), Archon at (7,5), and Phoenix at (5,4). Compare unit information, capture action eligibility, and the four production rosters. To test both Airport purchases immediately, set starting funds to at least 16,000 per player and keep the Airports empty. Check that a Walker can use ordinary land and bridges, while sea, river and mountain tiles are impassable. An aircraft can end on an empty sea tile. Check that it cannot occupy a tile already occupied by another unit.
4. On Raynor's first turn, fire at Phoenix with Marine, at Archon with the adjacent Banshee, and at Immortal with Marauder. Buy a Marine. On Artanis's first turn, move Phoenix from (5,4) to (8,6) and fire on the Banshee at (9,6). Buy Dragoon and attack Marauder with the surviving Immortal. Watch the animations and compare the two clients after each action. Forecasts include native luck, terrain and current HP. Compare base damage separately using the approved CSV or the engine's `attacker.getBaseDamage(defender)` for any pair of deployed units.
5. On Raynor's next turn move the purchased Marine to the neutral Town and select **Capture**. Move the damaged Banshee from (6,5) to the Airport and select **Wait**. Move Phoenix to the sea at (5,3) on Artanis's next turn. Start Raynor's Day 3 and check the Banshee's full ammunition and fuel, then complete the capture. On Artanis's Day 3, buy Phoenix if funds permit. Compare positions, HP, ammo, fuel, funds, Town ownership, acted state and active player on both displays.
6. In local play, save after Banshee fires and takes damage. Reload with the same mod and compare unit, ammo, fuel and turn state. To test exhaustion without changing the scripts, keep Marauder and Banshee off supply properties and use a line of replacement targets until they spend their five and six rounds. Then check that **Fire** is absent and that they cannot counter a survivable eligible attack. End an owner turn with each exhausted unit on its owned Factory or Airport and confirm their ammunition after the next owner turn.
7. Repeat the Andy mirror described below with 0.3.0 enabled and disabled. Run `node mods/starcraft_wars/tests/phase1.test.cjs` and `node mods/starcraft_wars/tests/phase2a.test.cjs` from the source checkout. These suites include the Phase 2B assertions. If the mod is installed separately, set `STARCRAFT_WARS_SOURCE` to the checkout containing the native scripts and CSV.

### Outstanding limitations and Phase 2C recommendations

- The native fuel readout remains visible. Keep its cosmetic suppression deferred while the stock panels lack a per-unit display hook.
- The multiplayer run used two Linux clients on one machine. Multiplayer save/rejoin, separate machines, mixed CO slots, and the engine source-build CTest suite remain unverified in Phase 2B. Vanilla regression covered stock ground gameplay. The mod adds no matchup values against vanilla units.
- For the next approved roster increment, exercise both sides of each affected air and ground matchup. If transformations are next, verify shared HP and remaining ammo, explicit destination legality, one action consumed per transformation, save/load, and two-client synchronization before extending production to more forms.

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
4. Start a local match with two human players. Choose **Raynor** under **Orange Star** and **Artanis** under **Blue Moon**, with one CO per player. Leave **CO Units** enabled and allow the 21 custom forms in the player build lists. If a saved map or rules preset supplies its own build list, update it in the player setup. Use clear weather, fog off, no CO perks, and disable unit ranks for the combat check.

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

