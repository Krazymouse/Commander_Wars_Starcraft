# StarCraft Wars — Game Design Document

**Version:** 0.1 (revised) · **Date:** December 3, 2026 · **Status:** first playable build design baseline (not implemented or playtested)

**Target:** Commander Wars add-on, inspired by StarCraft II Co-op commanders. This replaces the old standalone browser-game design as the active design baseline; it does not modify the old project or the native game.

## 1. Product vision and scope

Create a StarCraft-themed Advance Wars experience using Commander Wars' native turn-based rules, maps, economy, combat, interface and multiplayer wherever possible. Add distinct commander-specific rosters and powers; avoid recreating the entire StarCraft simulation. The first vertical slice has two commanders, Raynor and Artanis, and supports trusted-group multiplayer. No anti-cheat work is required for that scope.

| Raynor | Artanis |
|---|---|
| Cheap infantry, combined arms and logistics | Elite units, mobile artillery and spellcasting |
| Transforming vehicles and stationary siege fire | Terrain-flexible walkers and strategic relocation |
| Healing, ammunition resupply and reinforcements | Stealth reconnaissance, paralysis and area damage |

### Vertical slice boundaries

- 19 purchasable units (Raynor 9, Artanis 10), 21 unit forms, 18 armed forms, 3 unarmed forms. No purchasable transformed forms.
- Each commander has a bespoke roster, with unique custom unit/weapon IDs. Preserve native units and weapons; no global balance edits or engine fork assumed.
- Native land and air combat; no new naval units. Arbiter is the sole custom transport in the slice.
- No day-to-day commander bonuses or penalties, research, universal veterancy, separate Protoss shield resource, second economy or new classification system.
- Native UI and existing game systems first; custom art, commander music and detailed battle animations can follow gameplay validation. Sentry, Force Field and Guardian Shell are shelved for a future commander, not implemented in this slice.
- Mirror matches and mixed-faction allies allowed. Balance with vanilla commanders/rosters is not yet a target or an approved restriction; interoperability must be tested before promising it.

## 2. Shared gameplay rules

| System | Design rule |
|---|---|
| Economy | One currency: funds. 1,000 funds per income property per turn. Native map economy and production. |
| Capture | 20 capture points; native capture rules, including HP-dependent progress. Only roster units explicitly marked as capturing can capture. |
| Production | Factories produce ground units; airports produce aircraft, including Observer. Only default forms are purchasable. Newly produced units normally act next turn. |
| Combat | Native damage calculation, HP scaling, terrain defense, luck, rounding, direct counterattacks and standard CO power combat bonuses. |
| Base modifiers | All units have 100% base attack and defense. Unit durability and matchup differences reside in the damage matrix, not an extra armor statistic. |
| Indirect attacks | No counterattack when initiating an indirect attack, and indirect-only units never counterattack, even if attacked from adjacent tiles. |
| Fixed damage | Psionic Storm and Orbital Strike ignore ordinary terrain and defense modifiers; nonlethal, minimum 1 HP. |
| Repair and supply | Native eligible property healing and ammunition resupply, including Reaver Scarabs. Medic adds active resupply but cannot restore Scarabs. |
| Fuel | No fuel logistics for StarCraft units. Implement effectively unlimited hidden native fuel so movement remains functional. Do not alter native units' fuel system. |
| Energy | Separate scripted resource, described in section 6; not native fuel or ammo. |
| Fog | Native fog of war and visibility, with explicit exceptions for area abilities and Observer stealth. |
| Veterancy | Disabled for the slice; possible commander-specific future feature. |

### Combat targeting and eligibility

Conventional attack eligibility is determined by the matrix and ground/air targeting. No biological/mechanical/psionic tags are required. Ability targeting uses native infantry eligibility or specific unit IDs/roster filters as needed. Medic healing is for friendly/allied infantry only, excluding the caster. The intended slice includes Marine, Firebat, Medic, Marauder, Zealot and High Templar; verify the exact native category mapping rather than equating all Mech movement with infantry (Archon must not be healable). No intrinsic class-based damage bonuses.

## 3. Movement

Use the native movement tables except for Walker. Do not change existing movement tables or other commanders' behavior. Native hovercraft navigation restrictions, weather, terrain effects and unit blocking remain in force. Air movement uses native aircraft rules.

### Custom Walker (`MOVE_SC_WALKER` — proposed implementation ID)

Derive from native Crawler: efficient forest traversal, but no mountain or water access. Walker applies to Dragoon and Immortal. Keep bridges traversable. Other valid land terrain costs inherit Crawler's values.

| Terrain | Walker cost |
|---|---:|
| Road, plains, desert, beach, bridges | 1 |
| Forest and forest variants (including snow) | 1 |
| Snow | 2 |
| Mountains and mountain variants | Impassable |
| Rivers, lakes, seas and water variants | Impassable |

Implementation reference: `extractedResources/resources/scripts/movementtables/move_crawler.js` in the user's extracted installation. Its table includes `MOUNTAIN`, `SNOW_MOUNTAIN`, `WASTE_MOUNTAIN`, `RIVER`, and a dry-river terrain (`DESERT_TRY_RIVER`). Dry-river, marshland, desert rock and any unusual custom terrain need an explicit terrain-ID audit to distinguish dry land from excluded water/mountains. Do not infer restrictions from string matching alone. Exact edge terrain handling is pending; standard movement costs above are approved.

## 4. Unit roster and statistics

All prices and current movement assignments are the balance baseline. Range, vision and other unchanged working statistics from the unit reviews are carried forward for implementation, subject to verification. Ammo ∞ means no conventional ammunition limit; — means unarmed. Targets G = ground, A = air. Capture is an explicit capability, not inferred from movement. All forms start at native full HP. Both transformation forms share their purchase cost, HP and ammo.

### 4.1 Raynor

| Unit / form | Funds | Move type | MP | Vision | Range | Ammo | Targets | Capture |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Marine | 1,000 | Infantry | 3 | 2 | 1 | ∞ | G+A | Yes |
| Firebat | 3,000 | Mech | 2 | 2 | 1 | ∞ | G | Yes |
| Vulture | 4,000 | Hovercraft | 6 | 5 | 1 | ∞ | G | No |
| Medic | 5,000 | Mech | 3 | 2 | — | — | — | Yes |
| Marauder | 6,000 | Mech | 3 | 2 | 1 | 5 | G | Yes |
| Banshee | 12,000 | Air | 5 | 3 | 1 | 6 | G | No |
| Viking (Fighter) | 16,000 | Air | 9 | 3 | 1 | 6 shared | A | No |
| Viking (Assault) | 16,000 | Tire B | 3 | 2 | 1 | 6 shared | G | No |
| Siege Tank (Tank) | 14,000 | Treads | 5 | 2 | 1 | 6 shared | G | No |
| Siege Tank (Siege) | 14,000 | Stationary | 0 | 2 | 3–6 | 6 shared | G | No |
| Battlecruiser | 25,000 | Air | 5 | 3 | 1 | ∞ | G+A | No |

**Roles:** Marine — cheap capturing generalist and anti-air support. Firebat — anti-infantry, toughest infantry but moderate armor overall. Vulture — fast, fragile reconnaissance and harassment. Medic — healing and logistics. Marauder — armored anti-vehicle infantry, weak against mass light infantry. Banshee — ground-attack aircraft. Viking — air superiority with weak ground conversion. Siege Tank — high-range artillery, relatively fragile for price. Battlecruiser — heavy armored general-purpose capital ship.

### 4.2 Artanis

| Unit / form | Funds | Move type | MP | Vision | Range | Ammo | Targets | Capture |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Zealot | 2,000 | Infantry | 3 | 2 | 1 | ∞ | G | Yes |
| Observer | 3,000 | Air | 4 | 5 | — | — | — | No |
| Dragoon | 5,000 | Walker | 4 | 2 | 1 | ∞ | G+A | No |
| High Templar | 8,000 | Mech | 2 | 2 | — | — | — | Yes |
| Phoenix | 14,000 | Air | 8 | 3 | 1 | ∞ | A | No |
| Immortal | 10,000 | Walker | 4 | 2 | 1 | ∞ | G | No |
| Reaver | 13,000 | Treads | 3 | 2 | 2–3 | 2 | G | No |
| Archon | 16,000 | Mech | 5 | 2 | 1 | ∞ | G+A | No |
| Arbiter | 20,000 | Air | 5 | 3 | 1 | ∞ | G+A | No |
| Tempest | 22,000 | Air | 2 | 3 | 2–4 | ∞ | G+A | No |

**Roles:** Zealot — durable frontline infantry, no anti-air. Observer — permanent-stealth scout. Dragoon — fragile but versatile glass cannon. High Templar — fixed area damage. Phoenix — dedicated air superiority. Immortal — heavy anti-armor specialist. Reaver — fragile mobile artillery. Archon — extremely durable frontline unit with moderate damage, not a high-damage assault unit. Arbiter — vulnerable strategic support aircraft with weak weaponry. Tempest — costly mobile aerial artillery, durable in absolute terms but fragile for its cost.

## 5. Unit-specific mechanics

### 5.1 Viking transformation

Default purchase form: Fighter. Fighter attacks air; Assault attacks ground. Both share six ammo and current HP. Transformations cost no funds or energy. Use valid destination terrain and normal occupancy rules; no extra movement or repeated transformations after conversion.

| Action | Effect |
|---|---|
| Land | Move in Fighter form, land on valid ground, end action. |
| Take Off | Move in Assault form, transform into Fighter; ends action, no air attack that turn. |

Only Fighter is purchased. Land and Take Off are standard actions; neither allows another attack or movement after transformation. Preserve HP and shared remaining ammo exactly.

### 5.2 Siege Tank transformation

Default Tank form is a direct-fire ground vehicle. It may move and then Siege, transforming into a stationary indirect unit with range 3–6. Sieging ends the action; no artillery shot that turn. Un-Siege consumes the action, so no additional movement or attack on that turn. Both forms share HP and six ammo. Siege Mode cannot counterattack or fire after moving/transforming.

### 5.3 Reaver Scarabs

Reaver starts with 2 Scarabs; maximum 2. It may move and fire indirectly (range 2–3), consuming one Scarab per conventional attack. No conventional counterattacks and no splash damage. **Create Scarab** restores one ammo for 250 funds, consumes the action, and may follow movement. Disabled when full or funds are insufficient. Eligible properties restore Scarabs normally and retain normal healing. Medic Resupply remains excluded. Cargo refill behavior is not newly specified.

### 5.4 Observer stealth

Permanent native stealth with no upkeep or activation. Enemy units on orthogonally adjacent tiles reveal the Observer (ground or air); diagonals do not count. Stealth returns when no qualifying enemy detector remains adjacent, except when a native direct-vision flag reveals the tile. Compatible anti-air weapons may attack an Observer revealed to their owner, including indirect weapons in legal range. Ground-only weapons cannot attack it. Area abilities can damage the Observer even when hidden. Banshee and Arbiter have no cloak in the slice. Verify behavior with fog on/off, team vision and moving adjacent units.

### 5.5 Tempest

Air unit with 2 movement, indirect range 2–4, unlimited ammo and ground/air targeting. Can move and fire in the same turn. Maximum unobstructed threat distance is 6 tiles. **Never counterattacks, even when attacked from an adjacent tile.** No counterattack against its initiated indirect attack either.

## 6. Energy and active abilities

Medic, High Templar and Arbiter share a common energy framework (separate pools per unit).

| Attribute | Value |
|---|---|
| Maximum energy | 100 |
| Starting energy | 50 |
| Regeneration | +10 at start of owner's turn, capped at 100 |
| Resupply and powers | Properties, Medic Resupply and CO powers do not restore energy |
| Damage | Receiving damage does not reduce energy |
| Action | Move and cast allowed; successful cast consumes unit action |
| Display | Show energy in place of fuel for spellcasters, if UI implementation permits; hide fuel logistics for custom units |

### 6.1 Medic

| Ability | Energy | Range | Effect |
|---|---:|---|---|
| Heal | 25 | Adjacent (1) | Restore 2 HP, capped at full, to friendly/allied eligible infantry; cannot heal self. |
| Resupply | 25 | Adjacent (1) | Fully replenish conventional limited ammunition of friendly/allied units, including ground vehicles and aircraft. Excludes Reaver Scarabs; does not restore energy. |

Both are free of funds cost, manual, and consume action. Do not heal mechanical vehicles, aircraft or Archons. Eligibility must be implemented without a new global unit taxonomy.

### 6.2 High Templar

**Psionic Storm — 50 energy.** Select a center tile at range 1–3 (Manhattan distance). Affects the center plus four orthogonal neighbors, including ground, air, friendly, allied and the caster if inside the affected area. Each affected unit loses 2 HP, ignoring terrain and defense, but cannot be killed (minimum 1 HP). Can target through fog. Move and cast; consumes the action. Maximum center reach after movement is 5 tiles and outer effect reach is 6 tiles on unobstructed terrain.

### 6.3 Arbiter

**Recall — 75 energy per unit.** Global targeting, one owned ground or air unit anywhere on the map, loads it directly into the Arbiter's cargo. May target units already acted or newly produced. No HP restriction. May not Recall itself or another Arbiter; no nested Arbiters. Capacity 2. An empty Arbiter has 5 movement points and can move before Recall. Recall costs no normal action and cannot target a unit in active Stasis. A loaded Arbiter cannot move. It may unload at its current location into legal adjacent tiles on the same turn. Unloading spends its action and leaves unloaded units spent until their next turn. The Arbiter regains its movement allowance when empty, with its spent action unchanged. If Arbiter is destroyed, cargo is destroyed. No cargo healing; energy regeneration in cargo follows native turn behavior where possible (verify custom energy interaction). Reject invalid/full-cargo targets without charging energy. No teleportation straight onto neighboring tiles: target enters cargo first.

**Stasis Field — 100 energy.** Range 1–3; single target tile; one turn of paralysis (target misses its next turn of normal actions). Affects ground or air, including friendly/allied units if targeted. No damage or invulnerability; affected units still counterattack normally. Move and cast, consumes action. Use native paralysis/acted-state mechanics if they reliably enforce the intended duration; confirm multiplayer turn-reset behavior. Empty-tile, hidden-target and self-target UI behavior must be validated, not silently added as new rules.

## 7. Commanders and powers

No day-to-day modifiers for either commander. All CO powers activate automatically, using the native one-click power workflow with no manual targeting. Native power charge and normal power bonuses remain active. Powers are not energy abilities. Charge thresholds use native star semantics; verify charge accrual and funds-to-charge mapping in-game rather than importing the old browser game's charge formula.

### 7.1 Raynor

**CO Power: Stimpack — 4 stars.** Refresh owned Marines, Firebats and Marauders at the cost of 2 HP each. Units with 2 HP or less are skipped entirely. Eligible already-acted units can act again; new units may be refreshed; double capture is intentionally allowed. Standard native power modifiers apply. No Medic or vehicle refresh.

**Super CO Power: Orbital Command — 6 stars.** Automatically spawn one free, permanent, full-HP Marine belonging to the activating Raynor on every empty controlled Factory on the entire map, including owned, allied and enemy Factories. Neutral or occupied Factories spawn nothing. Airports and Harbours do not qualify. All successfully spawned Marines are immediately ready to move and act. Raynor gains **1,000 funds per Marine actually spawned**; failed spawns grant no funds. No five-Marine cap, no scan, and no manual targeting. Factory ownership is unchanged until captured normally. Verify native unit-limit behavior rather than silently bypassing it.

### 7.2 Artanis

**CO Power: Orbital Strike — 6 stars.** Automatically launch three strikes using Rachel's native missile targeting system, in order: `RocketTarget_HpLowMoney` (HP damage weighted toward inexpensive units), `RocketTarget_HpHighMoney` (HP damage weighted toward more expensive units), and `RocketTarget_Money` (funds-value damage). Select all three centers at activation before applying any impact, as Rachel does; use native friendly-unit scoring penalty (1.2) and native tie selection, with synchronized RNG verified in multiplayer. Each strike affects a five-tile cross (radius 1, center plus four orthogonal neighbors), deals fixed 3 HP damage to all units in the area including allies and own units, ignores terrain and ordinary defense, and is nonlethal (minimum 1 HP under the GDD). Hidden units can be hit. Overlap is allowed, up to 9 HP removed from a healthy unit. Standard native power modifiers apply. No manual targeting. Native source scores inexpensive/expensive unit HP rather than literally filtering infantry/all unit HP; this is the intended reuse of Rachel's system, not a separate custom scoring algorithm.

**Super CO Power: Shield Overcharge — 8 stars.** Artanis's owned units only gain +30 percentage points of regular defense until the start of Artanis's next turn, including all intervening enemy turns. Allied units receive no bonus. This is additional to standard native power bonuses, not terrain stars or a separate HP shield. Implement through native CO power-mode defense modifiers; verify expiry and stacking.

## 8. Complete damage matrix

All conventional damage values below reflect the latest approved revisions. Rows are attackers; columns are targets. Numbers are base damage percentages (e.g. 55 means 55% at full strength before native modifiers); — means prohibited/no weapon, not a zero-damage attack. The full 21×21 matrix includes unarmed rows. Both target tables must be read together. Transformations are separate forms for damage purposes.

**Matrix validation:** 441 entries, 280 permitted conventional attack matchups, 161 prohibited entries, 48 permitted matchups with base damage ≥100%. Values above 100% are legal; actual kills depend on native calculations.

### 8.1 Abbreviation key

| Code | Unit form |
| --- | ---: |
| MAR | Marine |
| FIR | Firebat |
| VUL | Vulture |
| MED | Medic |
| MAU | Marauder |
| BAN | Banshee |
| V-F | Viking (Fighter) |
| V-A | Viking (Assault) |
| S-T | Siege Tank (Tank) |
| S-S | Siege Tank (Siege) |
| BC | Battlecruiser |
| ZEA | Zealot |
| OBS | Observer |
| DRA | Dragoon |
| HT | High Templar |
| PHX | Phoenix |
| IMM | Immortal |
| REV | Reaver |
| ARC | Archon |
| ARB | Arbiter |
| TEM | Tempest |

### 8.2 Terran target columns

| Attacker | MAR | FIR | VUL | MED | MAU | BAN | V-F | V-A | S-T | S-S | BC |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MAR | 55 | 25 | 45 | 65 | 30 | 25 | 20 | 20 | 20 | 20 | 5 |
| FIR | 105 | 45 | 65 | 110 | 40 | — | — | 25 | 15 | 15 | — |
| VUL | 85 | 30 | 75 | 95 | 35 | — | — | 30 | 20 | 20 | — |
| MED | — | — | — | — | — | — | — | — | — | — | — |
| MAU | 40 | 60 | 105 | 45 | 55 | — | — | 80 | 75 | 75 | — |
| BAN | 65 | 65 | 100 | 75 | 70 | — | — | 80 | 80 | 80 | — |
| V-F | — | — | — | — | — | 90 | 55 | — | — | — | 55 |
| V-A | 60 | 30 | 55 | 70 | 35 | — | — | 30 | 25 | 25 | — |
| S-T | 55 | 75 | 80 | 60 | 70 | — | — | 60 | 65 | 65 | — |
| S-S | 90 | 85 | 115 | 100 | 90 | — | — | 85 | 80 | 80 | — |
| BC | 115 | 105 | 140 | 130 | 100 | 90 | 55 | 100 | 90 | 90 | 50 |
| ZEA | 70 | 35 | 60 | 85 | 55 | — | — | 35 | 35 | 35 | — |
| OBS | — | — | — | — | — | — | — | — | — | — | — |
| DRA | 65 | 40 | 90 | 75 | 50 | 65 | 45 | 65 | 40 | 40 | 20 |
| HT | — | — | — | — | — | — | — | — | — | — | — |
| PHX | — | — | — | — | — | 85 | 75 | — | — | — | 40 |
| IMM | 40 | 65 | 110 | 50 | 85 | — | — | 105 | 100 | 100 | — |
| REV | 130 | 105 | 140 | 140 | 110 | — | — | 95 | 85 | 85 | — |
| ARC | 80 | 65 | 95 | 90 | 65 | 60 | 45 | 65 | 50 | 50 | 25 |
| ARB | 30 | 15 | 30 | 40 | 15 | 20 | 15 | 15 | 10 | 10 | 5 |
| TEM | 100 | 95 | 125 | 110 | 90 | 110 | 70 | 95 | 100 | 100 | 75 |

### 8.3 Protoss target columns

| Attacker | ZEA | OBS | DRA | HT | PHX | IMM | REV | ARC | ARB | TEM |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MAR | 35 | 55 | 30 | 65 | 25 | 10 | 30 | 10 | 40 | 10 |
| FIR | 85 | — | 30 | 110 | — | 5 | 35 | 10 | — | — |
| VUL | 65 | — | 35 | 95 | — | 5 | 40 | 5 | — | — |
| MED | — | — | — | — | — | — | — | — | — | — |
| MAU | 30 | — | 75 | 60 | — | 45 | 95 | 25 | — | — |
| BAN | 55 | — | 80 | 80 | — | 45 | 90 | 30 | — | — |
| V-F | — | 140 | — | — | 65 | — | — | — | 110 | 85 |
| V-A | 60 | — | 45 | 75 | — | 15 | 40 | 15 | — | — |
| S-T | 35 | — | 70 | 60 | — | 30 | 90 | 25 | — | — |
| S-S | 75 | — | 120 | 105 | — | 45 | 160 | 45 | — | — |
| BC | 95 | 140 | 110 | 120 | 65 | 65 | 130 | 55 | 90 | 80 |
| ZEA | 55 | — | 55 | 85 | — | 20 | 50 | 10 | — | — |
| OBS | — | — | — | — | — | — | — | — | — | — |
| DRA | 50 | 90 | 75 | 80 | 45 | 25 | 80 | 20 | 45 | 30 |
| HT | — | — | — | — | — | — | — | — | — | — |
| PHX | — | 150 | — | — | 55 | — | — | — | 85 | 70 |
| IMM | 30 | — | 120 | 55 | — | 55 | 120 | 40 | — | — |
| REV | 120 | — | 130 | 140 | — | 55 | 135 | 45 | — | — |
| ARC | 75 | 95 | 80 | 95 | 45 | 35 | 85 | 35 | 50 | 35 |
| ARB | 25 | 40 | 20 | 40 | 15 | 5 | 25 | 5 | 15 | 10 |
| TEM | 85 | 120 | 120 | 140 | 90 | 40 | 130 | 55 | 90 | 80 |

## 9. UI, presentation and assets

- Preserve Commander Wars' menus, unit purchasing, movement selection, native terrain/map tiles and general UI. Add custom actions and descriptions with costs, targeting and effects; no new independent gameplay interface unless required.
- Show custom units' ammo and spellcaster energy clearly; avoid exposing misleading fuel values. Ability menus must disable invalid actions and distinguish Land, Take Off, Siege, Un-Siege, Create Scarab, Heal, Resupply, Psionic Storm, Recall and Stasis Field.
- Use native placeholder sprites/effects first. Later use custom StarCraft-themed map sprites, directional movement animations, commander portraits, ability icons, soundtracks, then detailed battle animations.
- Use the extracted installed-version resources as the implementation and art reference, especially `resources/scripts/units/`, `weapons/`, `actions/`, `cos/`, `movementtables/`, and `resources/images/units/`, `battleanimations/`, `colortables/`, `animations/` (paths relative to extractedResources). Match existing sprite XML definitions and team-color palette/mask pipeline. Do not redistribute the complete extracted resources archive or assume rights to Blizzard assets.
- Native commander music can be integrated later, using existing music-loading conventions after verification.

## 10. Implementation priorities and verification gates

This is a design baseline, not evidence that custom scripts already work. The intent is to reuse the native JS mod interfaces and preserve the vanilla game. Use the installed resource archive and corresponding engine revision as the technical reference. Suggested implementation order (not additional gameplay rules):

1. Set up an isolated add-on with custom commander/unit/weapon IDs and native placeholders. Confirm native coexistence and load order. Implement roster-restricted factory/airport menus and both commanders with no day-to-day modifier.
2. Populate unit stats and all damage values from the matrix, including separate form IDs, prohibited targets and unarmed units. Test native damage, counterattacks and purchase eligibility.
3. Implement Walker, effectively unlimited hidden fuel, spellcaster energy storage and turn regeneration. Test every terrain variant and native movement restrictions.
4. Implement standard-action Viking and Siege Tank transformations, preserving HP/ammo/action status. Verify movement paths, legal terrain and no attack or extra movement after conversion.
5. Implement Medic actions, Reaver manufacturing, Observer stealth, mobile indirect fire, Psionic Storm, Recall and paralysis. Reuse native actions where feasible.
6. Implement automatic CO powers using native activation; validate charge, refresh, double capture, factory spawning and funds, Rachel-style automatic strike targeting, owned-only defense and turn expiration.
7. Test multiplayer synchronization, saves/reloads, fog and allied interactions before replacing placeholder art. Trusted-group multiplayer does not remove the need for deterministic state transitions.

### Acceptance tests

| Area | Expected test outcome |
|---|---|
| Matrix | Every allowed attacker/target pair matches its base value; prohibited attacks cannot be selected. No vanilla weapon values modified. |
| Movement | Walker traverses forests at 1 MP, cannot enter mountains or water, uses bridges; Vulture MP 6, Dragoon MP 4, Tempest MP 2. |
| Transformations | Correct default purchase forms; HP and ammo persist; no extra movement/actions; All transformations consume the action; no combined transformation and attack. |
| Indirect fire | Siege form stationary; Reaver/Tempest move and fire; none of the three counterattack, including adjacency. |
| Logistics | Fuel never restricts custom unit movement in ordinary play. Eligible property ammo supply includes Reaver, whose cap is 2 Scarabs. Medic resupplies conventional ammo without energy refill or non-infantry healing. |
| Energy | Start 50, +10 per owner turn, cap 100; ability costs exact; invalid actions do not drain energy. Test persistence on save/load and cargo. |
| Recall | Move, Recall without spending an action, then unload on the same turn. Check zero loaded movement, active Stasis rejection, global owned targeting, capacity 2, no nested Arbiters, cargo state, and cargo loss on destruction. Unload spends the carrier and cargo. |
| Paralysis | Single target misses next normal turn of actions but can counterattack and take damage; correct duration in team games. |
| Observer | Orthogonal detection enables compatible direct and indirect anti-air attacks. Test diagonal separation, withdrawal, fog on/off and the native direct-vision exception. |
| Storm / Strike | Cross coverage, friendly fire, hidden target damage, nonlethality and correct overlap. |
| CO powers | Stim skips ≤2 HP, refreshes valid infantry incl. newly built, permits double capture; Orbital Command spawns ready full-HP Marines on empty controlled Factories, awards 1,000 funds per successful spawn, skips neutral and occupied Factories; Orbital Strike chooses three Rachel-style centers before impacts and uses radius 1 with overlap and nonlethality; Shield Overcharge gives owned units +30 regular defense, no bonus to allies, and expires at Artanis's next turn. |
| Multiplayer | Both players see identical results for transformations, cargo, fog, energy, powers, and saves; no accidental vanilla unit edits. |

## 11. Balance baseline and playtesting

The approved damage table and current unit costs are locked as the first-playtest baseline, not a claim of competitive balance. Do not automatically apply earlier audit suggestions.

Watch Marine spam and early capture snowballing; Dragoon value and forest traversal; Vulture harassment; Banshee viability at 12,000; Tempest mobile anti-air artillery at 2 movement; Arbiter survivability and energy economy; Orbital Strike overlap at 6 stars; Orbital Command's uncapped Factory scaling, immediate captures and funds generation at 6 stars. Test small urban, forest/mountain, river-heavy, open artillery, airport-heavy, high-income, fog and team maps. Swap factions/starting positions. Record purchases, first captures, funds, trades, power timings, ability uses and match outcomes. No automatic nerfs until playtesting supports them.

## 12. Decision log and remaining implementation questions

### Latest decisions that supersede earlier proposals

| Item | Final baseline |
|---|---|
| Roster | Arbiter retained; Sentry and Force Field excluded. |
| Aircraft prices | Banshee 12,000; Viking 16,000; Phoenix 14,000; Arbiter 20,000; Tempest 22,000. |
| Ground movement | Viking Assault Tire B; Vulture Hovercraft 6; Dragoon and Immortal Walker 4 each. |
| Tempest | MP 2; no counterattack under any circumstances. |
| Marine damage (v0.7.2) | Banshee 20%, both Viking forms 15%, Dragoon 25%, Reaver 25%, Archon 5%, and Tempest 5%. The approved CSV records all 21 values. |
| Dragoon damage | Siege Tank both forms 40%; Tempest 30%. |
| Siege damage | Tank Mode to Immortal 30%; Siege Mode to Dragoon 120%, Immortal 45%, Reaver 160%. |
| Immortal damage | Archon 40%, not the earlier 49% entry. |
| Arbiter incoming | Marine 40%, Viking Fighter 110%, Battlecruiser 90%; vulnerability intentional. |
| Medic | 5,000; infantry-only Heal; active Resupply 25 energy. |
| Viking transformation | Standard Land/Take Off only; combined attack removed. |
| Reaver ammunition | 2 starting/max Scarabs; normal eligible property resupply. |
| CO power targeting | All automatic; no manual targeting. |
| Orbital Command | 6 stars; full-HP ready Marine on every empty controlled Factory and 1,000 funds per successful spawn, no cap or scan. |
| Orbital Strike | 6 stars; Rachel's native three targeting modes (low-cost HP, high-cost HP, funds damage); centers selected at activation; radius 1, 3 HP each. |
| Shield Overcharge | 8 stars; owned units only gain +30 regular defense until Artanis's next turn; no allied protection. |
| Research | Deferred until after slice; future design intent: player-specific permanent nonrepeatable funds purchases via relevant structures' purchase menus. Details pending. |
| Unit classifications | Withdrawn; no biological/mechanical/psionic framework. |

### Open technical details (not additional approved rules)

- Native unit category versus explicit infantry allowlist, especially cross-faction healing; vanilla compatibility remains undecided.
- Exact Walker edge terrain mapping; native stealth adjacency and fog-off behavior; effectively unlimited fuel and energy UI presentation.
- Cargo energy timing and native unload action rules; prevent Recall nesting with native transports if mixed-roster matches become supported.
- Targeting/validation of multi-step actions; paralysis persistence across turn reset; save/load and multiplayer determinism.
- Verify native charge scale, synchronized rocket target tie selection, and power-mode defense stacking/expiration. The targeting algorithm and owned-only Shield Overcharge scope are settled.
- Placeholder asset mapping, custom art and music, distribution rights, and implementation testing remain open.

### Consolidation notes

Compiled from the design decisions in the StarCraft Wars project conversation, not the retired browser-game GDD. Latest explicit revisions take precedence; approvals of entire rows preserve all unmentioned values. The last full Reaver proposal (130 Marine / 105 Firebat / 55 Immortal / 135 Reaver, etc.) was used because it is the version explicitly followed by approval. Earlier draft tables were not silently averaged. Movement, vision and other carried-forward baseline values are not all separately voted on; they are the working statistics used in the approved roster reviews. The matrix is structurally checked for 21×21 dimensions, exact targeting coverage and three all-prohibited unarmed rows; this does not establish in-engine correctness. This document is maintained in the development branch.
