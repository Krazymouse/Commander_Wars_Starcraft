# StarCraft Wars — Game Design Document v0.9

**Status:** Approved design snapshot; v0.9 implementation and native verification pending.  
**Implementation baseline:** v0.8.1, commit `3f0ec9b64a6e65ea87c5ad79f8174ae73c826da0`.  
**Target:** Official Commander Wars Beta 40.1 Build 1; standalone mod, trusted-group Direct Host multiplayer.  
**Authoritative base damage:** [StarCraft_Wars_Damage_Matrix_v0.8.csv](StarCraft_Wars_Damage_Matrix_v0.8.csv), blob `a74a0bd55e19cde95a33a8134d93605f4b196a6d`. Preserve this file and all 900 values.

This document consolidates the latest approved designs through the v0.9 research expansion, superseding conflicting gameplay text in the historical [v0.8 GDD](StarCraft_Wars_GDD_v0.8.md) and [v0.8.1 addendum](StarCraft_Wars_GDD_v0.8.1.md). It is a design reference, not a claim that the v0.9 implementation is finished. The versioned release GDD and development status may separately record actual implementation and test evidence. Later explicit user decisions take precedence.

## 1. Vision and scope

StarCraft-inspired Advance Wars gameplay using Commander Wars' native map, economy, combat, interface and multiplayer. High-powered asymmetric commanders with meaningful counterplay are intentional. Raynor fields inexpensive infantry, combined arms, sustained production, siege lines and frequent powers. Artanis excels at immediate deployment, mobility, advanced spellcasting and positional manipulation. Balance by actual playtests rather than homogenizing the two commanders or applying unsolicited nerfs.

- 26 purchases (13 per commander); 30 registered unit forms, including Observer, two alternate transformation forms and temporary Force Field. 24 armed and six unarmed forms. Observer is reserved for future commanders, not deleted.
- 15 approved research upgrades (seven Raynor, eight Artanis); Charge already implemented in v0.8.1, 14 new for v0.9.
- Shared reusable unit library, commander-specific production and research lists. Future commanders may reuse existing units.
- One currency (funds), native properties, no naval army, workers, second currency, separate Protoss shields, universal veterancy, global unit taxonomy or asymmetric starting funds.
- Preserve vanilla Commander Wars outside the mod; favor native JS hooks rather than an engine fork. Trusted multiplayer does not require new anti-cheat work.
- Custom artwork and mobile support are separate future work. Preserve current portraits, music and placeholder sprites. Android compatibility remains untested for this mod.

## 2. Shared gameplay

| System | Approved rule |
|---|---|
| Economy | Native funds and starting-fund settings; default income 1,000 per owned income property per turn. |
| Capture | Native 20 capture points, HP-based progress, legal neutral/enemy properties; only explicitly eligible units capture. |
| Production | Ground units at Factories, air at Airports; only default forms are purchasable. Normally purchased units start spent; Artanis exception below. |
| Combat | Native health (10 HP), HP scaling, damage forecasts, luck, rounding, terrain defense and counterattacks. Base attack/defense 100%; conditional research and power modifiers apply on top. |
| Range | Manhattan distance; conventional adjacent direct attacks can counter; attacks at 2+ do not provoke ordinary counters. Indirect-only Siege form, Reaver and Tempest never counter. |
| Fuel | Existing custom-unit 99 fuel refresh each owner turn; native movement fuel use within a turn. No fuel logistics expansion. |
| Supply | Native eligible property healing and ammunition refill; Medic Resupply excludes Scarabs and energy. |
| Visibility | Native fog/stealth; adjacency detection, Ghost capture reveal and Orbital Command exceptions as specified. |
| Fixed damage | Storm and Orbital Strike ignore ordinary defense/terrain and are nonlethal; preserve implemented sub-1-HP behavior. Jumping In is immune. |
| Research | Vacant owned Harbours provide immediate permanent commander-specific upgrades (section 7). |

Movement uses native tables except existing Walker: Crawler-derived, 1 MP on road, plains, desert, bridges, beaches, forests; 2 on snow; no mountains or water. Preserve implemented edge terrain handling. Reaper uses native Crawler. Capture and infantry eligibility do not follow movement type alone.

## 3. Unit library and production

All values below are **unresearched base** stats. G = ground; A = air; infinity = unlimited conventional ammo; dash = unarmed/not applicable. All unit HP starts at native full HP. Transformed forms share purchase cost, HP and ammo with their default form; alternate forms are not purchasable.

### Raynor (9 Factory / 4 Airport)

| Unit/form | Funds | Move type | MP | Vision | Range | Ammo | Targets | Capture | Production |
|---|---:|---|---:|---:|---|---|---|---|---|
| Marine | 1,000 | Infantry | 3 | 2 | 1 | ∞ | G+A | Yes | Factory |
| Firebat | 3,000 | Mech | 2 | 2 | 1 | ∞ | G | Yes | Factory |
| Vulture | 4,000 | Hovercraft | 6 | 5 | 1 | ∞ | G | No | Factory |
| Medic | 5,000 | Mech | 3 | 2 | — | — | — | Yes | Factory |
| Reaper | 5,000 | Crawler | 5 | 4 | 1 | ∞ | G | Yes | Factory |
| Marauder | 6,000 | Mech | 3 | 2 | 1 | 5 | G | Yes | Factory |
| Goliath | 9,000 | Walker | 4 | 2 | G: 1; A: 1–2 | G: ∞; A: 6 | G+A | No | Factory |
| Medivac | 11,000 | Air | 6 | 3 | — | — | — | No | Airport |
| Banshee | 12,000 | Air | 5 | 3 | 1 | 6 | G | No | Airport |
| Siege Tank (Tank) | 14,000 | Treads | 5 | 2 | 1 | 6 shared | G | No | Factory |
| Siege Tank (Siege) | 14,000 | Stationary | 0 | 2 | 3–6 | 6 shared | G | No | Transform only |
| Viking (Fighter) | 16,000 | Air | 9 | 3 | 1 | 6 shared | A | No | Airport |
| Viking (Assault) | 16,000 | Tire B | 3 | 2 | 1 | 6 shared | G | No | Transform only |
| Ghost | 18,000 | Infantry | 3 | 3 | 1–4 | ∞ | G+A | Yes | Factory |
| Battlecruiser | 25,000 | Air | 5 | 3 | 1 | ∞ | G+A | No | Airport |

### Artanis (8 Factory / 5 Airport) and reserved Protoss forms

| Unit/form | Funds | Move type | MP | Vision | Range | Ammo | Targets | Capture | Production |
|---|---:|---|---:|---:|---|---|---|---|---|
| Zealot | 1,500 | Infantry | 3 | 2 | 1 | ∞ | G | Yes | Factory |
| Adept | 3,000 | Infantry | 4 | 3 | 1 | ∞ | G | Yes | Factory |
| Dragoon | 5,000 | Walker | 4 | 2 | 1 | ∞ | G+A | No | Factory |
| Sentry | 6,000 | Walker | 4 | 2 | 1 | ∞ | G+A | No | Factory |
| Warp Prism | 7,000 | Air | 7 | 3 | — | — | — | No | Airport |
| High Templar | 8,000 | Mech | 2 | 2 | — | — | — | Yes | Factory |
| Phoenix | 9,000 | Air | 8 | 3 | 1 | ∞ | A | No | Airport |
| Immortal | 10,000 | Walker | 4 | 2 | 1 | ∞ | G | No | Factory |
| Scout | 11,000 | Air | 7 | 3 | 1 | ∞ | G+A | No | Airport |
| Reaver | 13,000 | Treads | 3 | 2 | 2–3 | 2 | G | No | Factory |
| Archon | 16,000 | Mech | 5 | 2 | 1 | ∞ | G+A | No | Factory |
| Arbiter | 20,000 | Air | 5 | 3 | 1 | ∞ | G+A | No | Airport |
| Tempest | 22,000 | Air | 2 | 3 | 2–4 | ∞ | G+A | No | Airport |
| Observer | 3,000 | Air | 4 | 5 | — | — | — | No | Reserved; not purchasable by Artanis |
| Force Field | — | Stationary | 0 | — | — | — | — | No | Sentry ability only |

**Observer preservation is mandatory:** remove only its entry in Artanis's Airport list. Keep ID, definition, all stats, sprites, animations, permanent stealth, detection, damage interactions and all matrix cells. Keep functioning in predeployed maps, old saves containing it (subject to general save compatibility), Orbital Command reveals and combat regression tests. Scout becomes Artanis's purchasable reconnaissance unit; Observer is available for a future Protoss commander.

## 4. Commander identities and powers

### Raynor

No separate day-to-day passive. Marine remains 1,000; its spam, blocking and economic efficiency are intentional.

- **CO Power — Orbital Command (3 stars):** automatic full-HP, ready, permanent owned Marine on every empty Factory with an owner (including allied and enemy Factories). Neutral and occupied Factories excluded. Subject to native unit cap. Gain 1,000 funds per successful spawn; no payout for failures. Factory ownership is unchanged until normally captured. Global map and stealth reveal for activating Raynor until end of current turn, including Ghosts, Banshees, Observers and new arrivals. Restore normal visibility after expiration. No manual targeting.
- **Super CO Power — Stimpack (4 total stars):** refresh owned deployed Marines, Firebats and Marauders above 2 HP, costing each eligible unit exactly 2 HP. Skip cargo and active Stasis. Already-ready eligible units pay the same cost; double capture allowed. No Ghost or Reaper eligibility. Preserve behavior pending playtest; no new Stimpack changes in v0.9.

### Artanis

- **Day-to-day — Swift Retribution:** every newly purchased unit spawns ready to act; can move, attack, capture and use abilities as applicable. Factories and Airports can produce again as soon as vacant, limited only by funds, occupancy and configured global unit cap. Applies every turn, not just turn one. Native day-to-day abilities setting must be enabled. No production limit of one per property per turn. Zealot price 1,500, base movement 3. No capture-speed, survival or passive regeneration bonus.
- **CO Power — Orbital Strike (6 stars):** automatic three Rachel-style target centers selected before impacts in order RocketTarget_HpLowMoney, RocketTarget_HpHighMoney, RocketTarget_Money; existing 1.2 friendly scoring penalty and synchronized native RNG. Each five-tile cross (center plus orthogonal neighbors) deals 3 fixed nonlethal HP to friend, foe, air, ground and hidden units, with overlap allowed. Jumping In targets are protected.
- **Super CO Power — Shield Overcharge (8 total stars):** owned units gain +30 regular defense in addition to normal power bonus (total +40 defense) until start of Artanis's next turn. No bonus to allies.

Both commanders' powers retain native one-click activation, standard +10 firepower and +10 regular defense while active, native charging and expiration. Preserve native No Power setting. No generic stat boosts beyond approved research and powers.

## 5. Base unit mechanics and abilities

### Conventional and transformation units

- **Marine:** inexpensive capturing ground/air direct-fire generalist. **Firebat:** anti-infantry capturing Mech. **Vulture:** fast ground harassment/recon, no capture. **Marauder:** capturing armored anti-vehicle infantry, five ammo. **Reaper:** fast capturing Crawler infantry; no special cliff-jump action. **Zealot:** ground assault and capture. **Dragoon:** ground/air Walker. **Immortal:** ground anti-armor Walker. **Archon:** durable direct-fire frontline unit; not a healable infantry unit. No unrelated changes to stats or damage.
- **Goliath:** separate unlimited ground autocannon (range 1) and six-round air missile weapon (base 1–2, researched 1–3). Both move and fire, normal adjacent counterattacks; missiles spent only on air attacks/counters. Ground weapon remains functional with zero missiles. Native resupply and forecast behavior preserved.
- **Ghost:** range 1–4 ground/air, mobile fire, unlimited ammo, adjacent legal counters, no ranged counters, normal capture. Cloak locked until Cloaking Field; no EMP/Snipe. While capturing, visible to enemies even if cloaked, including between turns; cloak resumes upon completion/abandonment if still active. Energy upkeep continues.
- **Banshee:** ground-only direct air attack, six ammo. Cloak locked until Cloaking Field. **Battlecruiser:** generalist capital ship; Tactical Jump locked until researched.
- **Viking:** Fighter default; Land after movement onto legal Tire B tile; Assault may move then Take Off. Both consume action, no attack afterward. Share six ammo and exact HP/owner/ID/state; preserve fuel rules and occupancy.
- **Siege Tank:** Tank may move then Siege; Siege stationary range 3–6 indirect ground fire, never counters. Un-Siege consumes action; no attack or further move on transformation turn. Share six ammo and exact HP/state. No splash damage or research upgrades.
- **Reaver:** mobile ground indirect 2–3, never counters, two Scarabs base. Create Scarab restores one for 250 funds, may follow movement and spends action; disabled if full or unaffordable. Eligible properties refill, Medic Resupply does not. Research increases capacity to three.
- **Phoenix:** cheap fast air-only interceptor, 9,000. **Scout:** stronger heavy-air interceptor, deliberately weak ground damage, no base ability. **Tempest:** mobile indirect 2–4 ground/air, 2 MP, unlimited ammo, never counters.
- **Observer (reserved):** permanent stealth, no energy or upkeep. Enemy orthogonal adjacency reveals; diagonals do not. Preserve native direct-vision exception. Compatible anti-air can attack revealed Observer (including legal indirect attacks); ground-only cannot. Hidden Observer can take area damage.

### Adept — Psionic Transfer

After normal movement (or zero movement), teleport one to three Manhattan tiles to an empty infantry-passable ground tile, ignoring intervening units and terrain. No funds or energy. If landing on a legally capturable neutral or enemy property, automatically perform normal HP-based capture, including ownership change and victory checks as appropriate. Other legal tiles spend action without capturing. Teleport plus capture is one action, no further movement, attacks or separate capture. No chaining. Geometric maximum reach seven tiles.

### Transport and infantry eligibility

- **Medivac:** unarmed Air, capacity two eligible infantry. Adjacent Heal for 25 energy restores 2 HP; no Resupply or passive cargo healing. Normal native movement loaded, load/unload, occupancy and cargo loss on destruction. Unloading spends Medivac action and normally leaves cargo spent; Rapid Deployment changes cargo readiness only. No nesting.
- **Warp Prism:** unarmed Air, capacity two eligible ground units including heavy units. No energy, healing or forward production. Normal loaded movement and spent cargo on unload; loss on destruction. No nesting or Force Field cargo. Preserve exact state/form; legal deployment of Siege form uses existing transport terrain behavior.
- **Infantry scope:** Marine, Firebat, Medic, Marauder, Ghost, Reaper, Zealot, Adept, High Templar are the carried-forward explicit eligible infantry IDs for relevant Heal and infantry cargo, subject to native loading ownership. Archon, Sentry, vehicles and aircraft excluded. Medic/Medivac Heal includes friendly/allied eligible infantry; native cargo rules govern loading. Do not equate movement class with infantry or change Stimpack scope.
- **Arbiter Recall:** described below; unlike normal transports it cannot move while loaded.

### Sentry

**Guardian Shield (50 energy):** move and cast, consumes action. Snapshot self and owned units on four orthogonal adjacent tiles at cast. +20 percentage points regular defense until start of caster owner's next turn. Nonstacking across Guardian Shields; no ally bonus, no moving aura, no separate shield HP.

**Force Field (50 energy):** move and cast, consumes action. Create stationary, unarmed, attackable 10-HP temporary blocker on one empty valid orthogonal adjacent ground tile. Blocks friendly and enemy ground traversal/occupancy. Intended air traversal without landing; known official-client limitation is that hostile aircraft detour around visible Force Fields while friendly air can cross. Accepted for now without engine fork. No aircraft may land on occupied tile. Expires at **end of caster owner's next turn**, even if caster dies; destruction removes sooner. Cannot attack, counter, capture, move, purchase, transport or Recall. Every compatible ground-capable conventional weapon deals 500% base damage; air-only and unarmed prohibited. This is base damage, not unconditional instant kill. Preserve existing implemented repair, unit-limit and power interactions rather than inventing benefits.

## 6. Energy and spells

Common pool: starts 50, maximum 100, +10 at beginning of owner turn, including cargo following existing behavior. Energy not ammo/fuel; ordinary supply, repair, damage and powers do not refill it. Valid move-and-cast generally spends unit action; invalid actions do not spend energy. Energy users are Medic, Medivac, Sentry, Ghost, High Templar, Arbiter; Banshee joins the framework for Cloaking Field. Research exceptions in section 7.

- **Medic Heal (25):** adjacent eligible friendly/allied infantry, +2 HP capped at full, excludes caster. **Resupply (25):** adjacent friendly/allied unit with missing conventional ammo, full refill including Goliath missiles, excludes Reaver Scarabs and energy. Both may follow movement and consume action.
- **Medivac Heal (25):** adjacent eligible friendly/allied infantry, +2 HP capped at full; may follow movement, consumes action. No ammo resupply.
- **Cloak (researched Ghost/Banshee):** 25 energy activation, move-and-cast spends action; upkeep 20 each owner turn after +10 regeneration (net −10 while sustained). Auto-decloak if upkeep cannot be paid. Manual decloak costs no energy but spends action. Attack while cloaked. Enemy orthogonal adjacency/native direct vision reveal; Ghost capture reveal as above; Orbital Command detects both. These are the provisional costs carried forward into the approved v0.9 implementation spec; retain until changed explicitly.
- **High Templar Psionic Storm (50):** center range 1–3, five-tile cross, 2 fixed nonlethal HP to all ordinary units (including friend, foe, caster, hidden, ground and air), can target through fog. Move/cast spends action. Skip Jumping In units.
- **Arbiter Recall (75 per unit):** target one owned ground or air unit anywhere, including spent/newly produced, load into cargo capacity two. Reject self, other Arbiters, nesting, Force Field and active Stasis. Can move first when empty. Recall itself does not spend action; loaded Arbiter cannot move, may unload at current location immediately. Unloading spends Arbiter action, deployed cargo spent; normal five MP returns when empty without refreshing. Preserve exact ID/HP/ammo/energy/status; cargo lost on destruction.
- **Arbiter Stasis Field (100):** range 1–3, visible single legal target (including friend/allied), ground/air. Pending becomes active next target-owner turn; skips normal actions that turn, clears at end. No damage or invulnerability; target can take damage and counter. Jumping In is immune to hostile status effects. Preserve existing legal targeting and native timing.

## 7. Research system

Research at vacant **owned Harbours**, via existing Research action/menu; no separate tech tree or resource. Immediate purchase using normal funds, permanent player-specific state, once per upgrade per match. Existing and future eligible units affected; starting-resource bonuses only for newly produced units. Multiple distinct upgrades can be bought same turn. Research persists after losing all Harbours; captured facilities never transfer research. No ally sharing; independent in mirrors. No refresh of spent units merely by purchasing research. Harbours retain native income/capture; maps without Harbours have no research access. Show name, cost, affected units, effect, affordability and completion; reject invalid/duplicate purchases. Native serialized player state and synchronized action validation; stable namespaced IDs and commander eligibility. See [RESEARCH.md](RESEARCH.md) for implementation framework; this snapshot governs planned v0.9 gameplay.

### Raynor — 7 upgrades, 90,000 funds

| Research | Funds | Affected units | Effect |
|---|---:|---|---|
| Concussive Shells | 4,000 | Marauder | Enemies hit lose 1 MP during their next owner turn. |
| Combat Drugs | 8,000 | Reaper | Free +1 HP at start of owner turn, capped at full. |
| Rapid Deployment | 10,000 | Medivac / eligible infantry cargo | Unloaded infantry become ready to act. |
| Ares-Class Targeting | 10,000 | Goliath | Anti-air range 1–2 → 1–3. |
| Mercenary Munitions | 12,000 | Marine, Firebat, Marauder, Reaper, Ghost | +15 percentage points regular firepower. |
| Cloaking Field | 18,000 | Ghost, Banshee | Unlock Cloak and Decloak. |
| Tactical Jump | 28,000 | Battlecruiser | Global visible-tile teleport and Jumping In. |

**Concussive Shells:** applies to attacks and counters against enemies hit; nonstacking, movement minimum zero, expires after affected unit's next owner turn. No extra damage or ammo. Serialize timed state; test application timing for attacks and counters and immunity while Jumping In.

**Combat Drugs:** additive to ordinary eligible property healing, free, max 10 HP. Reaper still costs 5,000.

**Rapid Deployment:** infantry unloaded from researched owner's Medivacs are immediately ready to move, attack, capture and cast. Medivac itself spent; same capacity/eligibility and loading rules. Intentional cargo refresh; investigate/document repeated-action interactions with previously acted infantry, multiple Medivacs and Stimpack, without silently imposing new restrictions.

**Ares-Class Targeting:** base anti-air range now 1–2; researched 1–3 only for missile slot. Ground range 1; independent ammo and move/fire unchanged.

**Mercenary Munitions:** explicit five armed infantry IDs, +15 percentage points regular firepower on attacks/counters, including legal air targets. Stacks with power bonuses. No base matrix edits.

**Cloaking Field:** locks default Ghost cloak for Raynor; unlocks for both Ghost and Banshee, existing and future. Common energy pool, activation/upkeep and visibility rules in section 6. No permanent stealth. Observer stealth unchanged.

**Tactical Jump:** after normal movement or without moving, teleport Battlecruiser to any currently visible, vacant, legally accessible tile, unlimited distance; no energy cost; ends unit action. No further movement/attack that turn. Orbital Command enables global destinations when revealed. Fog-hidden and occupied destinations invalid. On landing, enter **Jumping In** until beginning of owner's next turn:
- Visible under ordinary fog; still occupies tile normally. Not stealth.
- Cannot be selected as target of conventional attacks or hostile targeted abilities.
- Immune to conventional and ability damage including Psionic Storm and Orbital Strike, and hostile statuses including Stasis and Concussive Shells.
- Cannot act or counterattack while protected. Area attacks can still affect other eligible units.
- True targeting exclusion, not zero-damage combat or large defense bonus. Normal eligibility returns at expiration.
- Prefer approximately 50% translucent sprite with subtle blue tint and clear Jumping In indicator; fallback distinct sprite/icon if native transparency unavailable. Restore normal visuals on expiry; serialize status and reconstruct visuals after reload. Exact presentation is implementation-dependent.

### Artanis — 8 upgrades, 100,000 funds

| Research | Funds | Affected unit | Effect |
|---|---:|---|---|
| Charge | 5,000 | Zealot | MP 3 → 4. Already implemented. |
| Apial Sensors | 7,000 | Scout | Vision 3 → 5. |
| Khaydarin Amulet | 9,000 | High Templar | Starting energy 50 → 100; regen 10 → 20. |
| Reaver Capacity | 10,000 | Reaver | Max Scarabs 2 → 3; new units fully loaded. |
| Anion Pulse Crystals | 13,000 | Phoenix | +20 percentage points regular firepower. |
| Singularity Charge | 14,000 | Dragoon | Range 1 → 1–2 ground and air. |
| Khaydarin Core | 18,000 | Arbiter | Starting energy 50 → 100; regen 10 → 20. |
| Tectonic Destabilizers | 24,000 | Tempest | Invert applicable terrain-defense stars for its attacks. |

**Charge:** native +1 MP, does not refresh spent Zealots; price remains 1,500.
**Apial Sensors:** vision only, no other changes. Name spelling as approved.
**Khaydarin Amulet / Khaydarin Core:** respective existing units gain improved regen immediately but no automatic refill at purchase. Newly produced units start 100 energy, cap remains 100. All spell costs/behavior unchanged. Works with Swift Retribution; no extra actions.
**Reaver Capacity:** existing Reavers gain max ammo three but keep current ammo at research purchase. New Reavers start with three. Create Scarab remains 250 funds per round, native property resupply fills to upgraded max, Medic cannot resupply Scarabs.
**Anion Pulse Crystals:** +20 percentage points regular firepower on Phoenix attacks/counters, stacks with power bonus, no matrix/range/targeting change.
**Singularity Charge:** move and fire at range 1 or 2 against ground/air; adjacent conventional counters only, range 2 no normal counters. Unlimited ammo; no other stat changes.
**Tectonic Destabilizers:** when Tempest attacks, reverse defender's actual applicable terrain star contribution: 0→0, +1→−1, +2→−2, +3→−3, +4→−4, etc. Terrain giving no defense to the target remains zero. Do not invert regular defense (Guardian Shield, Shield Overcharge, other modifiers), alter terrain definitions, HP scaling or other attackers. Forecast and execution must agree. If native signed stars clamp, an equivalent conditional calculation is acceptable only if it reproduces intended terrain contribution; no flat attack bonus. Native feasibility pending.

Total investment for all upgrades across both commanders is 190,000. All research prices are in funds, not new unit costs.

## 8. Damage matrix, assets and change control

The 30×30 CSV remains the single source of truth for conventional base damage, including all Observer matchups and prohibited cells. Rows attackers, columns targets, numbers base percentages, em dash prohibited rather than zero-damage attack. All 900 entries retained (560 legal, 340 prohibited; six unarmed rows; 22 compatible 500% Force Field entries). No new unit or weapon damage IDs for research. Use modifiers and conditional state, not edits to base values. Preserve Phoenix v0.8 rebalance and all Archon matchups. Goliath slots share row identity but independently enforce range/ammo and target class.

Use existing native UI, sprites, menus, commander art/music and battle animations. Research descriptions must identify affected units. Show energy, ammo, state and action eligibility where supported; forecasts must match execution. No custom art expansion or engine fork. Preserve namespaced mod isolation and asset distribution permissions.

## 9. Acceptance gates and playtest plan

- Registry and menu: all 15 costs/effects, ownership, funds, duplicate rejection, mirrors, current/future units, loss of Harbour, occupied Harbour, saves and Direct Host synchronization.
- Roster: four purchase lists 9/4/8/5; 30 registered forms. Observer remains fully functional and predeployable with all damage values. No changes to vanilla.
- Combat: all 900 base lookups and legal/prohibited Fire, movement, ammo, adjacent and indirect counters, power stacking, upgraded Goliath/Dragoon ranges and forecasts, Concussive timing, Tempest actual terrain inversion with regular defense untouched.
- Resources and utility: healing cap, no extra refill at research, new full energy/ammo, upgraded property refill and Create Scarab, cloak gating and upkeep/detection/capture, Rapid Deployment and repeated-action interactions.
- Jump: visibility/occupancy, global reveal, move and jump, spent state, conventional targeting exclusion, damage and status immunity (including area powers), exact owner-turn expiry, visual persistence, save/load and synchronization.
- Existing features: Swift Retribution repeat purchase, Adept automatic capture, powers, transport cargo, Stasis/Recall, Force Field timing and known hostile aircraft pathfinding limitation.
- Test official client where possible; distinguish native, automated and multiplayer evidence. Windows, separate-machine networking and multiplayer save/rejoin remain unverified in the v0.8.1 baseline. Do not claim v0.9 validation until actual tests. Previous Windows targeting bug provisionally resolved by player report, cause unidentified; no new diagnostic system or speculative fix requested.
- Playtest research value, map-dependent Harbour access, Marine infantry spam, Artanis production bursts, rapid drops, upgraded Dragoons, capital-ship arrival plus reveal, late-game terrain reversal and energy tempo. Keep high power level until evidence warrants specific changes. Stimpack unchanged until player testing.
- Package standalone versioned ZIP, document limitations and update release notes/development status. Preserve historical verification records; no silently substituted mechanics.

## 10. Decisions and deferred work

**Superseded / rejected:** 1,000 or 2,000 Zealot final price (now 1,500); innate +1 Zealot movement (research only); first-turn-only readiness (now all turns); one production per facility per turn; 150% capture rate; Guardian Shell death prevention; passive Artanis regeneration; alternate passive name Warp Gate Technology; Ghost default cloak; Goliath default 1–3 AA; deletion of Observer or 29×29 matrix; further Stimpack changes. Do not revive these without approval.

**Deferred:** additional research beyond these 15, new commanders and races, workers/naval roster, additional Siege Tank upgrades, EMP/Snipe, custom artwork/animation expansion, mobile installation/testing and new diagnostic features.

**Technical unknowns:** true invulnerability/target exclusion through native hooks, accurate signed terrain defense, conditional weapon-specific range, Concussive counter timing, cargo refresh interactions, visual effect and compatibility. If a native limitation prevents an approved mechanic, investigate and document rather than silently redesign it. The snapshot records intended gameplay, not implementation shortcuts.

**References:** [v0.8 GDD](StarCraft_Wars_GDD_v0.8.md), [v0.8.1 addendum](StarCraft_Wars_GDD_v0.8.1.md), [research framework](RESEARCH.md), [damage CSV](StarCraft_Wars_Damage_Matrix_v0.8.csv), [development status](DEVELOPMENT_STATUS.md). Compiled from the approved v0.9 design conversation and the existing v0.8.1 baseline. Latest Observer correction preserves the entire unit library. No game code or matrix edits are part of this snapshot.
