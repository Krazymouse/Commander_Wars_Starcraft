# StarCraft Wars v1.1.3 — Zergling capture adjustment

**Historical: superseded by [v1.1.4](StarCraft_Wars_GDD_v1.1.4.md), which restores normal capture speed.**

This approved balance addendum supersedes only the Zergling capture rate in prior designs. All v1.1.2 features and all other unit mechanics remain unchanged.

- Zergling cost: 500 funds (unchanged).
- Captures at 75% of native rounded HP, rounded down to an integer; minimum one point for a living unit.
- Base contribution by rounded HP 1–10: 1, 1, 2, 3, 3, 4, 5, 6, 6, 7.
- Full-health Zergling captures a standard 20-point property in three actions rather than two, assuming no additional capture modifiers.
- Uses the native additive unit capture hook; other CO modifiers remain additive. Existing capture progress is not reset by the update.
- No changes to movement, Metabolic Boost, damage, morphs, or the capture rates of other units.

Implementation and test scope: [development status](DEVELOPMENT_STATUS.md). Install by replacing the previous `mods/starcraft_wars` folder from the v1.1.3 repository snapshot, using official Commander Wars Beta 40.1 Build 1. Use matching mod versions for multiplayer.
