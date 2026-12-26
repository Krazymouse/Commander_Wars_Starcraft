# StarCraft Wars v1.1.20 design update

This revision supersedes the earlier Psionic Storm damage and Adept movement values. It builds on the [v1.1.18 gameplay rules](StarCraft_Wars_GDD_v1.1.18.md) and [v1.1.19 battle presentation](RELEASE_NOTES_v1.1.19.md).

## High Templar — Psionic Storm

A successful cast spends 100 energy and the Templar’s action. Select a tile within the existing range of three from the end of movement. Empty tiles and tiles in fog remain valid targets.

Deal **3 HP of fixed damage** to each eligible unit on the selected tile and its four cardinal neighbors. A unit with 3 HP or less is destroyed. A unit with 3.5 HP survives with 0.5 HP. Resolve against actual HP before any display rounding. Ignore diagonal and off-map tiles.

- The cross affects friendly, allied, enemy and hidden units, including the caster if in the cross.
- An available Immortal Barrier absorbs the hit. Battlecruisers jumping in remain protected.
- Artanis’s Orbital Strikes keep their existing nonlethal damage rule.

The High Templar retains the existing casting gesture. Lightning begins 240 ms into the gesture and plays once for 12 frames at 80 ms each. Five synchronized 64 × 64 source tiles occupy a three-by-three map area. Render only visible, in-bounds tiles, independently of unit presence. Hidden casualties receive no visible or audible destruction cue.

## Adept

| Attribute | v1.1.20 |
| --- | --- |
| Base movement | 3, up from 2 |
| Movement type | Infantry |
| Vision | 3 |
| Cost | 4,000 funds |
| Psionic Transfer | Up to 2 tiles from the end of movement, zero energy |
| Maximum unmodified reach with Transfer | 5 tiles on open ground |

Transfer still spends the action and begins capture on a legal property. All other statistics, abilities, artwork and [weapon matchups](StarCraft_Wars_Damage_Matrix_v1.1.17.csv) remain unchanged.
