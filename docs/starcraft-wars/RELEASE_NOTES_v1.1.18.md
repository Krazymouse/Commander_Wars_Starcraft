# StarCraft Wars v1.1.18

## Installation

Exit Commander Wars. Move the previous starcraft_wars folder outside the mods directory, then extract StarCraft_Wars_v1.1.18.zip into mods. Check that mods/starcraft_wars/mod.txt is one folder below mods. Enable StarCraft Wars and restart the client. Both players should use the same version.

## Changes

- Both Lurker forms use the approved map and battle artwork. The unburrowed form walks and digs. The burrowed form sits partially exposed in soil and attacks with an in-place thrust. Each battle shows one Lurker. This package also includes the other approved Zerg sprites and animations.
- 32 of the 49 forms can strike native Meteors. Damage scales with health and firepower. Original range, movement and ammunition rules apply. Goliaths use adjacent ground autocannons. Banelings are consumed on a hit even if the Meteor survives. The native destruction routine removes connected Plasma and restores terrain.
- Kerrigan's mobile ground units gain one movement point when starting a turn on friendly property or directly north, east, south or west of a friendly Overlord. Overlapping sources give one bonus. Overseers generate no creep.
- Kerrigan's units on friendly properties recover up to 3 HP for free, capped at 10. This replaces paid repairs while retaining resupply. Overlord coverage alone grants movement only.
- The unit damage matrix, research prices, 2,000-mineral Overlord, commander powers and star costs are unchanged. See the [design update](StarCraft_Wars_GDD_v1.1.18.md) and [balance table](BALANCE_v1.1.18.md).

## Verification

- All 110 automated tests passed with zero skipped. These include all 49 Meteor eligibility and base damage checks, all 2,401 unit damage entries, native script combat with simulated engine objects, movement snapshots, allied coverage, repair and resupply, state replay and artwork checks.
- The official Linux Commander Wars Beta 40.1 Build 1 client reported 11 passing single-player checks. The four cardinal units had 4 movement each and the diagonal unit had 3. A property unit went from 4 to 7 HP, received full ammo and retained the full turn income. An adjacent unit off property stayed at 5 HP.
- A full-health Marauder spent one round to reduce a Meteor from 100 to 40 HP without retaliation. Save and reload preserved health, ammo, creep, funds and Meteor damage. A Goliath cleared the Meteor and both connected Plasma tiles while retaining six missiles. The restored tiles were traversable. Both a wounded Baneling dealing 50 damage and a moving Baneling delivering the lethal hit were consumed. Both Lurker transitions and a 60-damage burrowed shot at range two passed.
- All 1,638 ZIP entries matched the runtime files. The previous approved Zerg package's PNG and OGG files were retained byte for byte. The 48 Lurker sheets and both battle scripts matched the approved source packages. The map and battle atlases reference 291 and 1,070 assets respectively.
