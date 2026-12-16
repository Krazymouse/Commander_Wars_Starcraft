# StarCraft Wars v1.1.12 — playtest balance update

## Commander balance

- Artanis: remove Swift Retribution instant deployment. Guardian Shield gives all owned units with actual HP at or below 4 a +10 defense bonus while day-to-day abilities are enabled. It stacks with power defense (Shield Overcharge totals +50). Normal purchase readiness is preserved; research production bonuses remain.
- Raynor: Stimpack grants +30 firepower total to Marines, Firebats, Marauders, Ghosts and Reapers; Mercenary Munitions stacks for +45. Other units retain +10 firepower; +10 defense and existing 2 HP reactivation rules remain.

## Unit and research changes

| Change | Previous | New |
| --- | ---: | ---: |
| Battlecruiser cost | 25000 | 23000 |
| Battlecruiser movement | 5 | 6 |
| Tactical Jump | 28000 | 13000 |
| Adept movement | 3 | 2 |
| Psionic Transfer | 2 | 2 |
| Hydralisk cost | 8000 | 7000 |
| Dragoon cost | 5000 | 6000 |
| Singularity Charge | 14000 | 16000 |
| Scout cost | 11000 | 15000 |
| Roach cost | 5000 | 4000 |
| Brood Lord morph cost | 12000 | 8000 |
| Brood Lord total cost | 28000 | 24000 |
| Ultralisk cost | 18000 | 16000 |
| Ultralisk movement | 4 | 5 |
| Glial Reconstitution | 8000 | 6000 |
| Metabolic Boost | 10000 | 8000 |
| Grooved Spines | 12000 | 10000 |
| Muscular Augments | 14000 | 10000 |

Brood Lord may spawn a ready Broodling within 4 tiles of the movement destination; spawn count, lifetime, targeting and action cost are unchanged. Roach and Hydralisk morph fees are unchanged.

## Damage changes

Ten approved incoming Battlecruiser adjustments and 32 Zealot incoming adjustments. The seven specified Zealot changes are exact, other positive incoming entries are multiplied by 1.25 and rounded half up; prohibited matchups remain prohibited. See [current matrix](StarCraft_Wars_Damage_Matrix_v1.1.12.csv).

| Attacker | Defender | Previous | New |
| --- | --- | ---: | ---: |
| Marine | Zealot | 35 | 45 |
| Firebat | Zealot | 85 | 106 |
| Vulture | Zealot | 65 | 81 |
| Marauder | Zealot | 30 | 40 |
| Banshee | Zealot | 55 | 69 |
| Viking (Fighter) | Battlecruiser | 55 | 35 |
| Viking (Assault) | Zealot | 60 | 75 |
| Siege Tank (Tank) | Zealot | 35 | 45 |
| Siege Tank (Siege) | Zealot | 75 | 94 |
| Battlecruiser | Battlecruiser | 50 | 45 |
| Battlecruiser | Zealot | 95 | 119 |
| Zealot | Zealot | 55 | 69 |
| Dragoon | Battlecruiser | 20 | 15 |
| Dragoon | Zealot | 50 | 63 |
| Immortal | Zealot | 30 | 38 |
| Reaver | Zealot | 120 | 150 |
| Archon | Zealot | 75 | 94 |
| Arbiter | Zealot | 25 | 31 |
| Tempest | Battlecruiser | 75 | 50 |
| Tempest | Zealot | 85 | 106 |
| Goliath | Battlecruiser | 35 | 25 |
| Goliath | Zealot | 26 | 33 |
| Ghost | Zealot | 100 | 125 |
| Reaper | Zealot | 75 | 94 |
| Sentry | Battlecruiser | 5 | 2 |
| Sentry | Zealot | 15 | 19 |
| Scout | Battlecruiser | 70 | 35 |
| Scout | Zealot | 15 | 19 |
| Adept | Zealot | 55 | 69 |
| Zergling | Zealot | 55 | 70 |
| Baneling | Zealot | 150 | 188 |
| Roach | Zealot | 40 | 50 |
| Queen | Battlecruiser | 10 | 5 |
| Queen | Zealot | 25 | 31 |
| Hydralisk | Battlecruiser | 35 | 20 |
| Hydralisk | Zealot | 65 | 85 |
| Ravager | Zealot | 40 | 50 |
| Lurker (Burrowed) | Zealot | 100 | 125 |
| Ultralisk | Zealot | 175 | 219 |
| Mutalisk | Zealot | 60 | 75 |
| Corruptor | Battlecruiser | 75 | 40 |
| Broodling | Zealot | 40 | 50 |

All other damage entries and six music tracks remain unchanged. Updated automated and native fixtures. This commit has not been run in the official client or through the full regression suite.
