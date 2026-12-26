# StarCraft Wars v1.1.21 design update

These rules extend [v1.1.20](StarCraft_Wars_GDD_v1.1.20.md). The [49-form matrix](StarCraft_Wars_Damage_Matrix_v1.1.21.csv) gives base damage percentages with attackers in rows and defenders in columns.

## Archon

Multiply each normal outgoing base value from v1.1.17 by 1.25 and round once to the closest multiple of five, with ties going up. Equivalently, use `5 × floor(old / 4 + 0.5)`. This applies to 48 matchups including the mirror. Force Field stays at 500% and Meteor at 65%. Incoming values from every other attacker stay unchanged. The Archon still costs 16,000 minerals and keeps its movement, range and vision.

| Defender | Previous | Current |
|---|---:|---:|
| Marine | 80 | 100 |
| Marauder | 65 | 80 |
| Siege Tank | 50 | 65 |
| Immortal | 35 | 45 |
| Hydralisk | 95 | 120 |
| Ultralisk | 30 | 40 |
| Archon | 35 | 45 |

## Morph menus

The action label formats the same mineral cost used for eligibility and payment. Free form changes keep their existing names. A successful morph still spends the unit’s action.

| Source | Menu label |
|---|---|
| Zergling | Morph Baneling (1,500) |
| Overlord | Morph Overseer (3,000) |
| Roach | Morph Ravager (5,000) |
| Hydralisk | Morph Lurker (7,000) |
| Corruptor | Morph Brood Lord (8,000) |

## Kerrigan · Immobilization Wave

Activating the superpower fills Kerrigan’s existing Nydus Network to its normal 200 energy cap. A spent Network stays spent. The refill creates nothing and excludes allied and enemy structures and all Worms. Existing enemy damage, counterattack suppression, combat bonuses and star thresholds still apply.

## Nydus logistics

- **Store cargo.** Move an eligible passenger onto an owned Network or Worm and choose Load. Capacity remains one. Existing ownership, cargo and status checks apply.
- **Unload.** Select the loaded structure directly, select its tile again and choose Abilities → Nydus Unload. Pick that same structure for a local exit or another owned Nydus structure for a remote exit. Select a vacant, traversable cardinal neighbor of the exit within the map. A lone Network can unload this way.
- **Travel immediately.** Use Nydus Travel when entering a structure to exit through a different owned structure in one order. Repeat with additional passengers while legal exits remain.
- **Action economy.** Only the deployed passenger becomes spent. Logistics preserve both structures’ energy and current action state, including after a Worm spawn. Spawning still costs 200 energy and spends the Network’s action. Recharging a spent Network does not allow another spawn that turn.
- **Failed deployment.** The menu offers only exits with a legal landing. The action checks eligibility and the landing again at execution. If blocked, the passenger stays inside.
