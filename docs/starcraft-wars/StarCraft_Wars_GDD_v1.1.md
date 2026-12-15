# StarCraft Wars v1.1 design

Official Commander Wars Beta 40.1 Build 1, using the standalone StarCraft Wars mod. This update supersedes the energy and ability-interface sections of the v1.0 design. The original commander powers, unit roster, research prices and 49×49 damage matrix remain the baseline. [v1.0 design](StarCraft_Wars_GDD_v1.0_Approved_Design.md) · [Damage matrix](StarCraft_Wars_Damage_Matrix_v1.0.csv)

## Energy

Ordinary users start at 100 energy, regenerate 25 on each owner turn and cap at 200. Energy changes in steps of 25. The Khaydarin Amulet and Core upgrades give newly purchased High Templar and Arbiters 200 starting energy and increase their regeneration to 50. Buying an upgrade leaves current energy on existing units as it was. An Overseer starts at 100 when morphed. Consumption fills the Infestor to 200.

| Faction | Ability | Energy |
| --- | --- | ---: |
| Terran | Medic Heal, Medivac Heal, Resupply, Cloak activation, Cloak upkeep | 50 |
| Terran | Manual Decloak | 0 |
| Protoss | Psionic Storm, Guardian Shield, Force Field | 100 |
| Protoss | Recall | 150 |
| Protoss | Stasis Field | 200 |
| Zerg | Transfusion | 50 |
| Zerg | Fungal Growth, Abduct | 100 |
| Zerg | Contaminate | 150 |
| Zerg | Neural Parasite, Blinding Cloud, Spawn Nydus Worm | 200 |
| Zerg | Consumption, Spawn Broodling, Nydus Unload | 0 |

Cloak still requires Cloaking Field. It spends 50 after automatic regeneration. A full-energy activation leaves 150. Subsequent paid turns leave 125, 100, 75, 50, 25 and 0. The unit remains cloaked at zero. On the following owner turn it regenerates to 25 and automatically decloaks because it cannot pay. Manual Decloak spends the unit’s action. Detection, Ghost capture visibility and reveal rules retain their v1.0 behavior.

A Network starts at 200 and regenerates zero. Kerrigan’s four-star Nydus Network power places the initial structure under the existing HQ or City fallback rules, or restores the surviving Network to 200. Spawning a Worm spends all 200 and the action. Worms have no meter. Remote unloading and transport retain their existing rules.

## Presentation and actions

Nine rectangular native status icons display the eight purple energy segments, including an empty meter at zero. An anchor outside the four stock positions prevents corner-icon cycling from interrupting the meter. The native unit actor controls fog, stealth, and whether a unit is on the map. The energy display follows the same visibility. A visible opposing unit also displays its meter. Exact energy and regeneration are available through the native unit description. Networks also list their CO power recharge.

Special abilities use a compact native Abilities submenu across the three factions. Unavailable entries use the native disabled color. Normal Fire, Capture, Load, Unload, Wait, and paid morphs retain their existing action entries. Turning back uses the native cancel behavior, returning to movement selection. A selected ability uses its original move path, target filters, action costs and native field selection. Recall still leaves a legal Arbiter ready to unload after the cast.

## Saves

The versioned energy variable stores the new scale. For standard v1.0 energy, double the legacy value, clamp to 0–200, then round down to a multiple of 25. This preserves zero, full energy and affordability at the doubled thresholds. Old Nydus charge 0 becomes 0 and charge 1 becomes 200. The new key prevents repeated conversion after saving. Energy icons are rebuilt from serialized energy and excluded from gameplay data.

Use identical client and mod versions on all Direct Host peers. [Installation and verification](RELEASE_NOTES_v1.1.md) · [Research roster](RESEARCH.md)
