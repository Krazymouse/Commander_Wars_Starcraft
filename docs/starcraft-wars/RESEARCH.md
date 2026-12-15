# Harbour research

Select a vacant owned Harbour as Raynor, Artanis or Kerrigan. When Research is the only building action, the official client opens the upgrade choices directly. The menu shows costs and completion, uses the native disabled color for unavailable choices, and includes a short effect summary when there is room. The tables below give every full effect and eligible unit list. Purchases use normal funds and take effect immediately. Several different upgrades can be purchased per turn. Research is permanent, player-specific and saved. It persists without a Harbour and stays with the researcher when ownership changes. Maps without Harbours offer no research. Native day-to-day commander abilities should be enabled.

## Raynor · 90,000 funds total

| Upgrade | Funds | Eligible units | Effect |
| --- | ---: | --- | --- |
| Concussive Shells | 4,000 | Marauder | Attacks and counters that hit a surviving enemy reduce its movement by 1 on its next owner turn. The penalty does not stack and expires at the end of that turn. Movement floors at zero. |
| Combat Drugs | 8,000 | Reaper | Heals 1 HP at each owner turn start, in addition to ordinary property healing, capped at 10 HP. |
| Rapid Deployment | 10,000 | Medivac | Readies eligible infantry when unloaded. The Medivac spends its action. Native cargo and loading rules still apply. |
| Ares-Class Targeting | 10,000 | Goliath | Extends anti-air range from 1–2 to 1–3. The cannon stays at range 1 with unlimited ammo, and the missiles still hold six rounds. |
| Mercenary Munitions | 12,000 | Marine, Firebat, Marauder, Reaper, Ghost | Adds 15 regular firepower on attacks and counterattacks against compatible targets and stacks with native CO power modifiers. |
| Cloaking Field | 18,000 | Ghost, Banshee | Unlocks Cloak. Activation costs 25 energy and upkeep costs 20 after regeneration. Energy starts at 50, regenerates by 10 per owner turn, and caps at 100. Manual decloak spends an action and costs no energy. Insufficient energy ends cloak. Ghosts are exposed while capturing. Adjacency and Orbital Command can reveal either cloaked unit. |
| Tactical Jump | 28,000 | Battlecruiser | After optional movement, jump to any visible empty legal tile and spend the action. Jumping In protects the ship until its next owner turn and displays the native shield icon. Orbital Command can reveal distant landing tiles. |

Rapid Deployment intentionally refreshes a unit even if it had already acted before being carried. Native loading still requires a ready infantry unit, and each unloading Medivac still spends its own action. Stimpack can ready qualifying infantry to load again. If several Medivacs can take turns unloading, they can potentially extend the same infantry unit’s actions. This interaction is retained for playtesting. The scripted fixture exercises two carriers and preserves active Stasis on cargo.

## Artanis · 100,000 funds total

| Upgrade | Funds | Eligible units | Effect |
| --- | ---: | --- | --- |
| Charge | 5,000 | Zealot | Increases effective movement from 3 to 4. Cost remains 1,500. |
| Apial Sensors | 7,000 | Scout | Increases vision from 3 to 5. |
| Khaydarin Amulet | 9,000 | High Templar | Regenerates 20 energy per owner turn. Purchases start at 100. Existing energy is unchanged when research completes. |
| Reaver Capacity | 10,000 | Reaver | Capacity increases from 2 to 3 Scarabs. Purchases start full. Existing units keep their current ammo. Native eligible resupply and paid 250-fund Scarab creation respect the new capacity. Medic Resupply excludes Scarabs. |
| Anion Pulse Crystals | 13,000 | Phoenix | Adds 20 regular firepower on attacks and counterattacks against aircraft. Stacks with CO power modifiers. Price remains 9,000. |
| Singularity Charge | 14,000 | Dragoon | Adds range 2 against ground and air after movement. Adjacent counters remain possible. Fire at range 2 does not provoke a conventional counter. |
| Khaydarin Core | 18,000 | Arbiter | Regenerates 20 energy per owner turn. Purchases start at 100. Existing energy is unchanged when research completes. Recall and Stasis Field retain existing rules. |
| Tectonic Destabilizers | 24,000 | Tempest | Inverts the applicable terrain defense contribution when attacking. Regular defense, luck and native damage scaling remain in effect. |

## Kerrigan · 79,000 funds total

| Upgrade | Funds | Eligible units | Effect |
| --- | ---: | --- | --- |
| Glial Reconstitution | 8,000 | Roach | Increases movement from 3 to 4. |
| Ventral Sacs | 8,000 | Overlord | Unlocks two ground cargo slots, including heavy ground units. The Overlord must empty its cargo before morphing. |
| Pneumatized Carapace | 8,000 | Overlord, Overseer | Adds two movement to both forms. Overlord moves four and Overseer moves five. |
| Consumption | 9,000 | Infestor | Sacrifice an adjacent owned Zerg unit to refill to 100 energy. Broodlings and units controlled by Neural Parasite are excluded. |
| Metabolic Boost | 10,000 | Zergling | Increases movement from 3 to 5. |
| Seismic Spines | 10,000 | Lurker (Burrowed) | Extends the ground attack from range 1–2 to 1–3. Adjacent counters still use native combat. |
| Grooved Spines | 12,000 | Hydralisk | Extends its move-and-fire attack from range 1 to 1–2 against ground and air. |
| Muscular Augments | 14,000 | Hydralisk | Increases movement from 3 to 4. |

Malignant Creep adds one movement to eligible ground units that start their turn on friendly properties. Compatible research stacks with that bonus. Source-form upgrades stay specific to the original form. Pneumatized Carapace applies to both Overlord and Overseer.

## Extend the registry

Register a stable namespaced ID, commander ID, translated name and effect, cost and explicit eligible-unit list in `scripts/general/sc_research.js`. Use the same ID to query research from the native combat, production, action, or turn hook that applies its effect. Distinct commanders may research different upgrades for the same unit type. Purchase eligibility is determined by the commander and completed state belongs to the paying player. Do not rename a shipped ID.

Eligible COs expose `ACTION_SC_RESEARCH` through their owned Harbours. The synchronized action independently rechecks funds, cost, ownership, commander and duplicate purchases. The native save writes completed research as namespaced player variables. Temporary statuses use serialized unit variables and native duration or turn hooks.
