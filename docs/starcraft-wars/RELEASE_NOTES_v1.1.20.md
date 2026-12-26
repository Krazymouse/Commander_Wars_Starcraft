# StarCraft Wars v1.1.20

## Gameplay

- **High Templar** — Psionic Storm now deals 3 HP per unit, up from 2. It can destroy units, including friendly units and the caster. The five-tile cross, range of 3, 100 energy cost, fog targeting and existing protections remain unchanged.
- **Adept** — Base movement increases from 2 to 3. Psionic Transfer still reaches two tiles after moving, for up to five tiles of combined reach on open ground. All other Adept statistics and abilities are unchanged.

## Presentation

Psionic Storm now plays a single 12-frame lightning discharge over the target cross. It follows the existing cast gesture, clips at map edges and respects fog of war. The [Asset Explorer](../../tools/starcraft-wars-explorer/README.md) includes an interactive Storm preview. The [49-form battle effects and sound assignments](BATTLE_AV_v1.1.19.csv) and existing artwork are unchanged.

## Installation

Close Commander Wars. Move the old `starcraft_wars` folder outside `mods`, then extract `StarCraft_Wars_v1.1.20.zip` into `mods`. Confirm that `mods/starcraft_wars/mod.txt` shows `version=1.1.20`. Enable StarCraft Wars and use the same release on every multiplayer client. Commander Wars supplies the stock sounds and effects.

See the [design update](StarCraft_Wars_GDD_v1.1.20.md) for exact damage and movement rules.
