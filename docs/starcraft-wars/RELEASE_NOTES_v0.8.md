# StarCraft Wars v0.8

StarCraft Wars now has 27 purchasable units and 30 distinct forms, including the temporary Force Field. The updated combat matrix defines all 900 ordered matchups.

- Raynor can build Reaper, Goliath and Ghost at Factories and Medivac at Airports. Goliath has separate ground and anti-air weapons. Ghost can cloak, but enemies can see it during a capture. Medivac carries two eligible infantry and can Heal.
- Artanis can build Adept and Sentry at Factories and Warp Prism and Scout at Airports. Adept can move and then use Psionic Transfer. Sentry can cast Guardian Shield or place a temporary Force Field. Warp Prism carries up to two eligible ground units, including heavy units.
- Phoenix costs 9,000 funds and uses its approved interceptor damage values. Raynor's Orbital Command temporarily reveals the map and stealthed enemies while retaining its Marine and funds effects.
- The official engine treats a visible hostile Force Field like any other enemy occupant during aircraft pathfinding. Friendly aircraft can fly over it, and hostile aircraft can route around it. No aircraft can end its move on the occupied tile.

## Install or update

Use the official Commander Wars Beta 40.1 Build 1 release. [Official client download](https://github.com/Robosturm/Commander_Wars/releases/tag/Beta_40_1_Build1)

1. Close Commander Wars Beta 40.1 Build 1. Open its active user-data folder, or the folder set with `--userPath`.
2. Back up any old `starcraft_wars` folder outside `mods`. Extract `StarCraft_Wars_v0.8.zip` into `mods`. On Windows, the manifest should be at `mods\starcraft_wars\mod.txt`.
3. Enable **StarCraft Wars** in the game's Mods menu. Restart if prompted. Every Direct Host player should use the same ZIP and official client build.

The ZIP includes the mod's commander portraits and music. From a branch checkout, run `python3 mods/starcraft_wars/package_mod.py` to rebuild it in `dist/`. The GitHub Actions packaging workflow requires confirmation of permission to distribute the included assets.

See [development status](DEVELOPMENT_STATUS.md) for native test results and reproduction steps.
