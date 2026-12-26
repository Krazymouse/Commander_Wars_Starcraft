# StarCraft Wars v1.1.21

## Gameplay

- Archon base damage increases by 25% before rounding to the nearest five, with ties rounded up. The mirror is now 45%. Force Field stays at 500% and Meteor at 65%. See the [damage matrix](StarCraft_Wars_Damage_Matrix_v1.1.21.csv).
- All five paid morph actions display their configured mineral costs. Affordability, deductions, animations and action use are unchanged.
- Immobilization Wave fills Kerrigan’s existing Nydus Network to 200 energy. It never creates one or restores an action. Other players’ Networks and all Worms receive no energy.
- Loaded Networks and Worms can deploy a passenger beside themselves or another owned endpoint. Select the structure directly, confirm its tile, choose **Abilities → Nydus Unload**, then select the exit structure and landing tile. Even a lone Network can unload.
- Logistics leave endpoint readiness and energy unchanged. After spawning a Worm you can still load, unload and travel repeatedly. Spawning costs 200 energy and the Network’s action. Only the passenger becomes spent on deployment.

The [design update](StarCraft_Wars_GDD_v1.1.21.md) details eligibility and landing rules. No engine, save format, artwork, battle presentation or sound files changed. Install the packaged `starcraft_wars` directory under `mods`, replacing the previous version. All players should use the same build.

## Verification

- All 126 checks passed with `node --test mods/starcraft_wars/tests/*.cjs`. The matrix regression independently derives the 48 changed entries and compares the full table, including 2,352 unchanged non-Archon entries. The suite checks funds at and below the required price, cargo retention on invalidated exits, ownership, status and action restrictions.
- The official Linux Commander Wars 0.40.1 client checked all 2,401 unit matchups and Meteor. Its single-player fixture passed 27 assertions including all five paid morph labels, deductions and spent states, Wave with and without a Network, a blocked map corner, local deployment without a Worm, post-spawn loading, save/reload, remote and local deployment, and repeated instant travel.
- In a local direct-host match with two official clients, the 15 logged action records matched, including nested Load events. The host used the live menus to spawn, unload locally, unload in both directions, travel twice, morph a Baneling and activate Wave. Both peers showed 48,500 minerals, 200 energy on the spent Network, 25 on the enemy Network and 9 HP on the enemy Marine. Final board positions were checked on both displays. This was a loopback test with human players and accelerated animations.

## Reproducing the client checks

Use a disposable profile with the mod installed. From the repository root run `python3 mods/starcraft_wars/tests/native/logistics_v1121.py PROFILE`. Start the official client with absolute paths in `--userPath PROFILE --mods mods/starcraft_wars --initScript PROFILE/logistics.js --debugLevel 2 --noAudio --spawnAiProcess 0`. The fixture creates Logistics.map, saves Check.sav and reports SC21 PASS followed by SC21 DONE. SC21 ERROR indicates failure.

For multiplayer, copy the map into maps/2_player in two separate test profiles with distinct player names and the same direct-host port. Generate each script with the same command plus `--role host` or `--role guest`. Launch the host first, then the guest after SC21 HOST READY. Ready the guest and start on the host. Use the host’s menus and compare SC21 SYNC records from both logs. The observer records action execution before queued animations finish, so also inspect the settled board.

The release sequence used the Network at (0,0) and a Worm at (7,3). Load from (0,1) and unload locally. Load from (1,1) and deploy to (6,3). Travel from (2,1) to (8,3). Load from (0,3) and deploy to (7,2). Morph the Zergling at (1,0) after moving to (2,0). Load the Worm from (7,4) and deploy at (1,0). Activate Wave, then travel from (0,2) to (7,4).
