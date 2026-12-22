# StarCraft Wars v1.1.17 — Reaper balance

Reaper base damage against Marauders is reduced from 45% to 30%, a reduction of 15 percentage points (one-third of the previous value).

The [current damage matrix](StarCraft_Wars_Damage_Matrix_v1.1.17.csv) changes exactly one of 2,401 entries relative to v1.1.14, which remained current through v1.1.16. All other unit statistics, research prices, commander powers, artwork and animations are unchanged.

## Validation

71 script tests passed, including the complete 49-by-49 damage matrix and original-roster combat regression. Asset-dependent checks and the artwork suite were not run because this workspace contains only source snapshots rather than the complete binary assets. The official client and Direct Host were not run for this balance-only patch.

Install by replacing the prior `starcraft_wars` mod folder with v1.1.17. Use the same mod version on both multiplayer clients.
