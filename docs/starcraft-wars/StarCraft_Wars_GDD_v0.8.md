# StarCraft Wars — Game Design Document

**Version:** 0.8 · **Date:** December 8, 2026  
**Status:** Consolidated design for implementation; new mechanics and balance values not yet playtested.  
**Runtime:** Official Commander Wars Beta 40.1 Build 1.  
**Repository:** `Krazymouse/Commander_Wars_Starcraft`, branch `starcraft-wars`.  
**Companion source of truth:** `StarCraft_Wars_Damage_Matrix_v0.8.csv`.

This supersedes the previous design baseline for v0.8. Preserve existing v0.7.2 behavior unless explicitly changed here. The existing CSV (not stale tables inside the old GDD) is the baseline for unchanged matchups. Do not implement earlier draft proposals or automatically rebalance approved values.

See the [v0.8.1 design addendum](StarCraft_Wars_GDD_v0.8.1.md) for the approved changes to Zealot, Artanis, Raynor, Psionic Transfer, and research.

## 1. Vision and scope

A StarCraft-inspired Advance Wars game using Commander Wars' native turn-based combat, economy, maps, menus, and multiplayer. Raynor emphasizes combined arms, logistics, ranged suppression and infiltration; Artanis emphasizes elite units, mobility tricks, positional control and spellcasting. Trusted-group multiplayer is the target. No anti-cheat expansion is required.

- 27 purchasable units: 13 Raynor and 14 Artanis; 29 ordinary forms including the two transformations, plus one temporary Force Field = 30 damage IDs. 24 armed and 6 unarmed forms.
- Keep native game behavior and vanilla unit/weapon balance isolated. Prefer standalone JS mod scripts, no engine fork unless a demonstrated blocker warrants a separate decision.
- No workers, naval roster, research, second currency, separate Protoss shields, global biological/mechanical/psionic taxonomy, or universal veterancy.
- No day-to-day CO modifiers or asymmetric starting funds. Keep Marine at 1,000 and Zealot at 2,000. Artanis starting-money compensation is explicitly deferred.
- Mirror matches and mixed-faction allies remain supported design cases. Competitive balance with vanilla COs is not a goal of this pass.

## 2. Shared rules

| System | Rule |
|---|---|
| Economy | Funds; 1,000 per income property per turn by default; native map starting funds and rules unchanged. |
| Capture | Native 20 capture points, HP-dependent progress; only listed capturers. |
| Production | Ground units at Factory, air units at Airport; only default forms purchasable; purchased units normally start spent. Harbours empty. |
| Combat | Native HP scaling, terrain defense, luck, rounding, counterattacks and CO bonuses. All base attack/defense modifiers 100%; durability expressed by the matrix. |
| Health | Native 10 HP. Damage values are base percentages, not fixed HP. |
| Range | Orthogonal/Manhattan tile distance. Direct fire at range 1; no normal counterattack at range 2+. Existing indirect-only Reaver, Tempest and Siege form never counterattack. |
| Fuel | Existing 99 fuel refresh per owner turn for custom units; native movement consumes fuel within a turn. Fuel display still native. |
| Supply | Native eligible property healing and ammo refill; Medic Resupply restores conventional limited ammo but not Scarabs or energy. |
| Visibility | Native fog and stealth; explicit Ghost capture reveal and Orbital Command scan described below. |
| Fixed damage | Storm and Orbital Strike ignore regular defense/terrain; nonlethal, with existing sub-1-HP behavior preserved. |

### Movement

Reuse existing native movement types, including Crawler for Reaper. Walker is the existing custom land-only Crawler-derived table used by Dragoon and Immortal and now Goliath and Sentry: 1 MP on roads, plains, desert, bridges, beaches and forests; 2 on snow; no mountains or water. Preserve the implemented edge-terrain handling in v0.7.2 (including dry river and desert rock). No change to native Crawler or Hovercraft. Capture and infantry classification must not be inferred from movement type alone.

## 3. Complete roster

**Legend:** G = ground; A = air; ∞ = unlimited conventional ammo; — = unarmed/not applicable. MP = movement points. All attack ranges below are from the firing tile. Transformed forms cannot be purchased.

### Raynor

| Unit / form | Funds | Move type | MP | Vision | Range | Ammo | Targets | Capture | Production |
|---|---:|---|---:|---:|---|---|---|---|---|
| Marine | 1,000 | Infantry | 3 | 2 | 1 | ∞ | G+A | Yes | Factory |
| Firebat | 3,000 | Mech | 2 | 2 | 1 | ∞ | G | Yes | Factory |
| Vulture | 4,000 | Hovercraft | 6 | 5 | 1 | ∞ | G | No | Factory |
| Medic | 5,000 | Mech | 3 | 2 | — | — | — | Yes | Factory |
| Reaper | 5,000 | Crawler | 5 | 4 | 1 | ∞ | G | Yes | Factory |
| Marauder | 6,000 | Mech | 3 | 2 | 1 | 5 | G | Yes | Factory |
| Goliath | 9,000 | Walker | 4 | 2 | G: 1; A: 1–3 | G: ∞; A: 6 | G+A | No | Factory |
| Medivac | 11,000 | Air | 6 | 3 | — | — | — | No | Airport |
| Banshee | 12,000 | Air | 5 | 3 | 1 | 6 | G | No | Airport |
| Siege Tank (Tank) | 14,000 | Treads | 5 | 2 | 1 | 6 shared | G | No | Factory |
| Siege Tank (Siege) | 14,000 | Stationary | 0 | 2 | 3–6 | 6 shared | G | No | Transform only |
| Viking (Fighter) | 16,000 | Air | 9 | 3 | 1 | 6 shared | A | No | Airport |
| Viking (Assault) | 16,000 | Tire B | 3 | 2 | 1 | 6 shared | G | No | Transform only |
| Ghost | 18,000 | Infantry | 3 | 3 | 1–4 | ∞ | G+A | Yes | Factory |
| Battlecruiser | 25,000 | Air | 5 | 3 | 1 | ∞ | G+A | No | Airport |

### Artanis

| Unit / form | Funds | Move type | MP | Vision | Range | Ammo | Targets | Capture | Production |
|---|---:|---|---:|---:|---|---|---|---|---|
| Zealot | 2,000 | Infantry | 3 | 2 | 1 | ∞ | G | Yes | Factory |
| Observer | 3,000 | Air | 4 | 5 | — | — | — | No | Airport |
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
| Force Field | — | Stationary | 0 | — | — | — | — | No | Sentry ability only |

**Production counts:** Raynor 9 Factory / 4 Airport; Artanis 8 Factory / 6 Airport. No transformed form or Force Field appears in purchase menus.

## 4. New unit mechanics

### 4.1 Goliath — mobile anti-air platform

Two conventional weapon slots: ground autocannon (range 1, unlimited ammo) and air-only missile launcher (range 1–3, 6 starting/max ammo). May move and fire either weapon. At distance 1 allow normal legal counterattacks; at distances 2–3 no standard counterattack. The missile slot may counter an adjacent aircraft and consumes one round for each eligible shot or counter. No missile ammo expenditure for ground attacks. At zero missiles, ground weapon remains functional. Existing Medic Resupply and eligible property supply restore missiles normally. Maximum unobstructed anti-air reach 7 tiles. Target class and weapon eligibility must work identically in preview, execution and counterattack. Native direct and indirect/both weapon types appear suitable; verify on the supported release rather than assuming branch hooks match binary behavior.

### 4.2 Ghost — mobile cloaked sniper

Move and fire at range 1–4 against ground or air, unlimited ammo. Standard adjacent legal counterattack is the working interpretation; no ranged counterattack. Captures normally. Maximum unobstructed threat reach 7.

- **Cloak:** working cost 25 energy to activate, 20 per owner turn to maintain, with ordinary +10 regeneration (net −10 while sustainable). Automatically decloak when upkeep cannot be paid; attack while cloaked. Costs were proposed and carried forward, explicitly marked provisional during review. No Snipe or EMP.
- Revealed by orthogonal enemy adjacency under existing Observer-style rules (including native direct-vision exception). Revealed Ghost must be attackable by compatible direct and ranged weapons in range.
- **Capture reveal (approved):** while a capture is in progress, the Ghost is visible to enemies, including between turns. Concealment resumes on completion or abandonment if cloak remains active. Energy upkeep continues while exposed. This reveal must cover actual visibility and targeting, not merely the Fire menu.
- Working default: cloak activation is a move-and-cast action that spends readiness, consistent with shared ability rules. Exact decloak menu/action consumption and upkeep ordering at the 100/0 boundaries are not separately approved; see open decisions. Do not invent extra free attacks or permanent stealth.

### 4.3 Reaper — fast capturer / recon

Native Crawler, 5 MP, 4 vision, ground direct fire, unlimited ammo. Infantry classification despite Crawler movement, eligible for capture. No special cliff-jump action or other ability. Its durability and anti-infantry damage are in the CSV.

### 4.4 Medivac — flying infantry logistics

Unarmed; capacity 2 infantry; move type Air. Reuse native transport load/unload as far as possible. **Heal** costs 25 energy; adjacent friendly/allied eligible infantry recover 2 HP capped at 10. Move and cast, consumes action. No Resupply, no passive cargo healing, no nested transports. Transport destruction destroys cargo; unloaded units are spent. Use a separate action for Heal and unloading, not both in the same action.

Working infantry allowlist for Medic/Medivac Heal and infantry cargo: Marine, Firebat, Medic, Marauder, Ghost, Reaper, Zealot, Adept, High Templar. Preserve existing allied Heal behavior; transport ownership follows native loading rules. Archon and Sentry excluded. Confirm exact native category or implement explicit scoped IDs; do not introduce a universal new classification system. No changes to Stimpack eligibility.

### 4.5 Sentry — battlefield control

Weak direct attacks on ground and air, with energy-based defensive abilities.

**Guardian Shield — 50 energy.** Move and cast; consumes action. Sentry and owned units on four orthogonally adjacent tiles when cast gain +20 percentage points of regular defense until start of owner's next turn. Snapshot recipients rather than moving aura (the working design from the accepted proposal). No stacking with other Guardian Shields. Normal defense/power stacking otherwise follows existing combat rules; not a separate shield HP pool.

**Force Field — 50 energy.** Move and cast; consumes action. Select one empty, valid ground tile orthogonally adjacent to Sentry's post-movement position. Create a stationary, unarmed, attackable 10-HP temporary ground blocker.

- Both friendly and enemy ground units must be unable to cross or occupy the tile. Aircraft may fly over it but cannot share an occupied tile under native single occupancy.
- Lasts **until the END of the caster owner's next turn**, even if the Sentry dies. Example: cast Artanis day 1, survives Raynor day 1 and all Artanis day 2, expires during Artanis day 2 end-turn transition before Raynor's next turn. If killed earlier, disappears immediately.
- Cannot move, attack, counterattack, capture or be purchased. Not a normal army unit for healing, transport or Recall; these exclusions are implementation guard proposals to preserve its temporary-blocker role (not separately voted).
- Every conventional ground-capable weapon deals 500% base damage to the Force Field. Air-only weapons and unarmed units are prohibited. No change to Archon durability. It is intended to cost an opponent one action to remove, not act as a tank. Native HP scaling, terrain and defense can prevent a literal one-hit kill from very weak attackers; do not silently implement instant kill unless approved.
- No bypass via friendly-unit pass-through, teleport landing, native unloading or spawning on its occupied tile. Use existing legal occupancy and movement hooks. Air traversal, temporary expiration and owner-specific persistence require real-client tests. Unit count, CO charge, repair and area-spell interaction are open technical/balance questions, not permission to choose extra benefits.

### 4.6 Scout — heavy aircraft interceptor

11,000; ground and air direct fire. Stronger against heavy aircraft (Battlecruiser 70, Arbiter 110, Tempest 85); secondary ground attack deliberately weak. No special ability. Phoenix remains faster and cheaper at 9,000; all its revised matchups are in CSV. No other existing aircraft costs change.

### 4.7 Adept — capture / scouting / infiltration

**Psionic Transfer:** after ordinary movement (or with zero movement), teleport 1–3 tiles from the destination. Ignores intermediate terrain and units; destination must be empty, traversable ground, with normal capture and occupancy restrictions. No energy cost. **Consumes the unit action** (not the entire player's turn); no move, attack or capture afterward. No chaining or second teleport until next ready turn. Max geometric reach 7 tiles. No new form or shade unit. Damage is intentionally moderate against infantry and weak against armor.

### 4.8 Warp Prism — heavy transport

Unarmed flying transport, capacity 2 ground units including infantry and armored vehicles, unlike Medivac's infantry-only cargo. Native load/unload; deployed cargo stays spent; destruction destroys cargo. No healing, no energy, no forward production. No nested transport or Force Field cargo (working guard). Preserve exact unit state and form in cargo. A deployed Siege form can unload onto legal Treads terrain without changing form, following existing Arbiter precedent; validate this edge case. Both ordinary transports can move while loaded, unlike the special Recall Arbiter.

## 5. Existing unit mechanics (unchanged)

- **Viking:** default Fighter air-only, Assault ground-only. Land after Fighter movement onto valid Tire B terrain; Take Off after Assault movement; each transformation consumes action. Preserve exact HP, owner, ID, nickname, remaining shared 6 ammo and post-movement fuel. Reject illegal terrain and occupied destinations.
- **Siege Tank:** Tank can move and Siege; stationary Siege can Un-Siege on its current tile; consumes action, no same-turn attack. Shared 6 ammo, exact state preserved. Siege range 3–6, ground-only indirect, stationary and never counters.
- **Reaver:** move-and-fire ground indirect at range 2–3, 2 Scarabs, no counters. Create Scarab restores one round for 250 funds, consumes action and can follow movement. Reject when full or insufficient funds. Eligible properties refill; Medic Resupply cannot.
- **Observer:** permanent native stealth, no upkeep; enemy orthogonal adjacency reveals, diagonal does not. Native direct-vision flag exception preserved. Compatible ranged anti-air can attack revealed Observers; ground weapons cannot. Area damage may hit hidden units.
- **Tempest:** Air MP 2, move-and-fire indirect range 2–4, unlimited ammo, ground/air. Never counterattacks. No other change except matrix revisions involving new units and Phoenix.

## 6. Energy and existing spells

Energy users: Medic, High Templar, Arbiter, Ghost, Medivac, Sentry. Each starts with 50, cap 100, +10 at owner turn start (including cargo according to existing native behavior). Ordinary supply, repair, damage and powers do not restore/remove energy. Valid spells generally consume action and may follow movement. Invalid action must not consume energy. Keep existing energy description/UI behavior; standard fuel panel is a known limitation.

- **Medic Heal (25):** adjacent friendly/allied eligible infantry +2 HP, capped at full, excludes caster. **Resupply (25):** adjacent friendly/allied unit with missing conventional ammo, full refill; excludes Reaver Scarabs and does not refill energy. Goliath missile refill must work without touching unlimited ground ammo.
- **High Templar Psionic Storm (50):** center at range 1–3, affects center and four orthogonal neighbors, ground/air/friend/foe/caster/hidden. 2 fixed nonlethal HP damage; preserve already-sub-1-HP units. Can target through fog. Move and cast; consumes action.
- **Arbiter Recall (75 per unit):** global owned unit targeted into capacity-2 cargo; may target spent or newly purchased units. Reject self, other Arbiter, nested transport and active Stasis; preserve original legal targeting behavior except expressly excluding temporary Force Fields as a proposed guard. Empty Arbiter may move first; Recall does not spend action. Loaded Arbiter cannot move, may unload immediately at current tile. Unload consumes action and leaves cargo spent; empty Arbiter returns to 5 base MP without refreshing action. Preserve exact ID/HP/ammo/energy/status; cargo lost on destruction.
- **Arbiter Stasis Field (100):** range 1–3, visible single ground/air target (including friend/allied). Pending flag becomes active at target owner's next start; skips that turn's normal actions; clears at its end. Can take damage and counterattack. No damage/invulnerability. Retain existing validation, cargo and turn-reset behavior.

## 7. Commander powers

Native one-click automatic activation. No manual targeting. No permanent stat modifiers. While active, both COs retain standard +10 firepower and +10 regular defense; native charge/expiration and No Power rule unchanged.

| Commander | Power | Stars | Effect |
|---|---|---:|---|
| Raynor | Stimpack | 4 | Refresh owned deployed Marines, Firebats and Marauders above 2 HP at exactly 2 HP cost. Skip active Stasis/cargo; ready units pay same HP; newly bought units and double capture allowed. Ghost/Reaper not added to eligibility. |
| Raynor | Orbital Command | 6 total | Existing Factory deployment + funds, plus new full map reveal. |
| Artanis | Orbital Strike | 6 | Three native Rachel-style five-tile crosses; 3 fixed nonlethal HP each, friendly fire and overlap allowed. |
| Artanis | Shield Overcharge | 8 total | +30 regular defense to owned units only (total +40 including standard power bonus) until start of Artanis's next turn. |

### Orbital Command — revised

Spawn one full-HP, ready, permanent owned Marine on each empty controlled Factory anywhere (owned, allied, enemy). Neutral/occupied Factories excluded. Grant 1,000 funds per actual successful spawn; no cap except native unit limit. Do not change Factory ownership until capture. Preserve native placement order and eligibility, no manual targeting.

**New global Scanner Sweep:** reveal the entire map to activating Raynor, including cloaked Ghosts and Observers, in addition to the existing effects. Working duration approved by continuation of design: from activation until end of Raynor's current turn; all units entering or appearing during that interval also visible. Temporary only; restore normal fog/stealth behavior when expired. No permanent reveal or free repeated scan. Verify actual attacks can target revealed stealth units, not just rendering, and avoid granting enemy-wide visibility. Allied sharing follows native vision unless a distinct rule is approved. If native APIs cannot implement temporary full-map reveal cleanly, report the blocker before changing gameplay or engine.

### Orbital Strike details

Select all three centers before impact using existing native Rachel target modes, in order `RocketTarget_HpLowMoney`, `RocketTarget_HpHighMoney`, `RocketTarget_Money`; existing 1.2 friendly-unit scoring penalty and synchronized RNG. Each cross center + 4 neighbors; affects air, ground, hidden, allies and own units. 3 HP fixed nonlethal each, overlaps allowed (up to 9 HP from full). Preserve existing behavior and animations.

## 8. Damage matrix and change control

The companion CSV is authoritative: rows attackers, columns defenders, base percentage; `—` = prohibited, not zero. UTF-8 BOM and original 21-unit order retained; new entries appended. All 30 forms included; split Goliath row into two weapon scripts according to target type without changing its values. Ghost and Goliath need special range behavior, not duplicate damage IDs for separate weapon slots.

**Verified:** 900 entries; 560 permitted and 340 prohibited; 121 permitted entries ≥100%; 22 entries of 500% all against Force Field; 6 completely unarmed rows. Existing 21×21 block preserves 427 of 441 cells; the only 14 changes are Phoenix-related. All new damage entries use latest accepted values. No stale draft averaging. No unapproved change to Archon damage taken from existing units except the Phoenix-related constraint (Phoenix cannot hit ground); new weapons have their own approved Archon values.

### Changes to existing 21×21 matrix

| Attacker | Target | v0.7.2 | v0.8 |
|---|---|---:|---:|
| Marine | Phoenix | 25 | 40 |
| Viking (Fighter) | Phoenix | 65 | 100 |
| Battlecruiser | Phoenix | 65 | 105 |
| Dragoon | Phoenix | 45 | 65 |
| Phoenix | Banshee | 85 | 75 |
| Phoenix | Viking (Fighter) | 75 | 65 |
| Phoenix | Battlecruiser | 40 | 20 |
| Phoenix | Observer | 150 | 130 |
| Phoenix | Phoenix | 55 | 65 |
| Phoenix | Arbiter | 85 | 45 |
| Phoenix | Tempest | 70 | 35 |
| Archon | Phoenix | 45 | 65 |
| Arbiter | Phoenix | 15 | 25 |
| Tempest | Phoenix | 90 | 110 |

### Late-revision audit checkpoints

| Matchup | Final % |
|---|---:|
| Tempest → Goliath | 95 |
| Goliath → Phoenix / Medivac / Sentry | 120 / 95 / 70 |
| Ghost → Firebat / Marauder / Sentry / Archon / Observer / Phoenix | 95 / 80 / 130 / 45 / 120 / 65 |
| Immortal → Ghost; Marauder → Ghost | 30; 40 |
| Banshee → Reaper | 80 |
| Viking Fighter → Medivac; Phoenix → Medivac; Archon → Medivac | 100; 80; 80 |
| Sentry → Archon / Ghost / Goliath / Reaper / Medivac | 2 / 15 / 10 / 20 / 20 |
| Reaper → Sentry; Scout → Sentry | 85; 20 |
| Scout → Marine / Zealot / Battlecruiser / Tempest / Phoenix / Adept | 25 / 15 / 70 / 85 / 75 / 20 |
| Adept → Marine / Ghost / Reaper | 75 / 70 / 85 |
| Marauder → Adept | 30 |
| Phoenix → Phoenix / Scout / Warp Prism | 65 / 70 / 100 |
| All ground-capable weapons → Force Field | 500 |

The Sentry incoming +20 revision was later superseded by Scout's ground damage reduction where those decisions intersect. Adept and Phoenix changes likewise supersede earlier approvals of incoming columns. Use the CSV, not older individual unit tables.

## 9. Presentation and assets

Preserve native menus, map/terrain artwork, unit info, damage forecasts, custom commander portraits and music, and existing ability presentation. Introduce clear range labels for dual-weapon Goliath and long-range Ghost. Show energy, cloak/exposed state, Guardian Shield recipients, Force Field expiry and transport capacity in existing UI hooks where feasible. Display legal teleport and Force Field placements; invalid destinations must be rejected at execution as well as selection. Use native placeholder sprites and effects for new units until custom art work is approved; do not replace existing artwork or soundtracks. Custom art planning is separate from this gameplay release. Asset distribution remains subject to applicable permissions.

## 10. Implementation and acceptance criteria for Codex

Start from current `starcraft-wars` branch and inspect the v0.7.2 implementation, development status and native tests. Treat this as a mod expansion, not a rewrite. Work in small stages; keep regression coverage running and update build/action allowlists, tests and packaging. Do not mutate historical design/verification evidence or present planned functionality as implemented. Keep old saves only where demonstrably compatible; do not silently migrate incompatible weapon state. Preserve a failing playtest save/replay for diagnosis if available.

| Area | Acceptance gate |
|---|---|
| Roster | Exact stats and 27 purchases; four production lists 9/4/8/6; no alternate/temporary purchases; native category matches capture, damage and heal restrictions. |
| Matrix | All 900 native base damage lookups match CSV; actual Fire offered/executed for legal pairings, withheld for prohibited. Verify move-and-fire, out-of-range, ammo exhaustion and counterattack reverse matchups. Preserve vanilla baseline. |
| Goliath | Ground at 1 only; air at 1,2,3; reject 4; move then both types of fire; correct forecast and weapon slot; ammo spent only by missiles, including adjacent counters; empty missiles leave ground fire functional. |
| Ghost | Fire both types at 1–4 after movement; reject 5; compatible revealed stealth targets; cloak payment, upkeep and auto-decloak; capture visibility across turns, completion, abandonment, both fog modes, save/reload and multiplayer. |
| Reaper | Native Crawler terrain, 5 MP, 4 vision; capture and infantry heal/cargo eligibility independent of movement. |
| Medivac / Warp Prism | Correct capacity and cargo eligibility, legal loading/unloading, no extra actions, no nesting, loss on destruction, exact ID/form/HP/ammo/energy/status across save/load, loaded movement. Medivac Heal only; Warp Prism no heal. |
| Sentry | Guardian Shield +20, owned-only snapshot, nonstacking, expiration; Force Field adjacent placement after movement, 50 energy, invalid tile no cost, blockers for both sides, air traversal, attack/destroy, end of following owner turn expiry even after caster death. Test same-owner mirror and team order. |
| Adept | Normal move + 1–3 teleport, no intermediate path requirement, legal empty landing, no energy cost, no attack/capture/extra move after teleport; no chaining. Test fog, occupancy and serialized state. |
| Phoenix | Price 9,000 and exact revised row/column. All other existing costs and unrelated damage match v0.7.2. |
| Orbital Command | All prior Factory spawn/payout/charge behavior retained; full map reveal includes cloaked targets and new arrivals until expiry, restores ordinary fog, no enemy visibility leak. |
| Regression | Native Observer stealth and ranged Fire, Medic actions, Reaver ammo, transformations, Recall, Stasis, all 4 powers, saves and native vanilla game still work. |
| Multiplayer | Two native Direct Host clients synchronize actions, state, energy, ammo, HP, visibility, statuses, cargo, unique IDs, turn transitions and RNG. Verify save/load and rejoin as supported; distinguish loopback from separate machine testing. |
| Packaging | Standalone ZIP with namespaced mod files, correct version and manifest; existing artwork/music intact; repeatable package. Record tests run and blockers honestly. |

Prior verification includes 1,431 native combat scenarios and a 305-case counterattack audit on Linux, plus 32 automated regression tests; do not describe these as validation of new v0.8 mechanics. Original reported Windows failures (Vulture vs Archon, Zealot vs Marine, Viking Fighter vs Phoenix) were not reproduced in Linux; preserve investigation status. Run supported Windows playtest if possible. Include final native test counts rather than assuming an old number still applies.

## 11. Playtest focus

Track initial property race (Artanis has no 1,000 unit), first captures, build orders, funds, trades and CO activation. In particular, test Goliath 7-tile mobile AA threat, Ghost long-range stealth, Reaper and Adept opening mobility, Scout/Phoenix division of labor, Sentry blocker spam, Shield Overcharge interactions, transport drops of heavy units, and Orbital Command scaling with scan. Use open, urban, chokepoint, river-heavy, airport-heavy, fog and team maps; swap sides. No automatic balance changes without another design decision.

## 12. Open details / implementation defaults requiring care

These are transparent defaults or technical questions, not new explicit user approvals. If a choice changes gameplay materially, surface it before implementing rather than silently changing the design.

- Ghost cloak activation/upkeep amounts (25/20) were explicitly called provisional. Confirm exact energy ordering and manual decloak action behavior; capture reveal and long range are settled.
- Guardian Shield snapshot, owned-only targeting, +20 regular defense, duration and nonstacking carry forward the accepted proposal. Standard adjacency counter behavior for Ghost/Goliath is the working convention; verify native implementation rather than adding ranged counters.
- Medivac/Medic infantry eligibility and no Force Field cargo/healing are carried-forward or necessary scoped integration defaults; do not change existing legal vanilla/mixed-roster behavior unnecessarily. Native loading timing and allied cargo rules should remain native, not custom instant transport.
- Force Field may need a mod-specific movement/occupancy override because ordinary friendly units can be traversed. Verify air transit without landing and exact end-of-next-owner-turn removal. Decide whether temporary units count toward unit cap, CO charge, vision, property repair, area-spell targets or CO defensive modifiers if native defaults materially conflict with blocker intent; no bonus income, purchases or farming mechanic has been approved.
- 500% is base damage, not unconditional kill. If one-hit behavior fails against damaged attackers, report it for design review instead of adding a special damage formula.
- Global scan scope is activating Raynor with end-of-current-turn expiry as proposed; validate native team vision and stealth flags. Exact hooks, no engine changes assumed.
- Commander-specific starting funds, workers, Ghost EMP/Snipe, Reaper custom jumping, Warp Prism forward production, and extra research are deferred/excluded. No changes to Stimpack roster or existing prices except Phoenix.

## Sources and consolidation method

- Existing baseline: [GDD v0.1](https://github.com/Krazymouse/Commander_Wars_Starcraft/blob/starcraft-wars/docs/starcraft-wars/StarCraft_Wars_GDD_v0.1.md), blob `b20a6be8414b1013d1e1e23ef3d6547fdc25246d`.
- Existing approved damage CSV: [matrix v0.1](https://github.com/Krazymouse/Commander_Wars_Starcraft/blob/starcraft-wars/docs/starcraft-wars/StarCraft_Wars_Damage_Matrix_v0.1.csv), blob `0dde2b2c8f5f1970d42b30dc12ecbe87d1bc7fc1`.
- [Development status](https://github.com/Krazymouse/Commander_Wars_Starcraft/blob/starcraft-wars/docs/starcraft-wars/DEVELOPMENT_STATUS.md) for implemented v0.7.2 behaviors and known limitations.
- Latest unit-by-unit decisions in the v0.8 roster expansion conversation; later revisions take precedence. CSV verified structurally and against existing baseline changes, not executed in native game. GDD and matrix are local deliverables; no repository edits made by this consolidation.
