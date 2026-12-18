# StarCraft Wars v1.1.15

## Artanis

| Power | Meter | Effect |
| --- | ---: | --- |
| Swift Retribution | 4 stars | After activation, units purchased at a Factory or Airport or through Warp In can act immediately. |
| Orbital Strikes | 7 total stars | Launches the three existing automatically targeted strikes and also grants Swift Retribution’s production effect. Each strike deals 3 nonlethal HP damage in a five-tile cross and can hit friendly or hidden units. |

Both powers give owned units +10 firepower and +10 defense under the native power rules. Shield Overcharge and its extra defense bonus have been removed. Guardian Shield still grants +10 defense to owned units at 4 HP or below. The 2.5× charge rate and power music are unchanged.

Units purchased before activation and other existing units keep their readiness. Warp In spends the Prism’s action and still charges the normal unit price. The purchase hook applies researched starting energy and Scarab ammunition to eligible units before setting readiness. Immediate production ends with Artanis’s turn.

## Research prices

All 23 upgrades use the final prices in the [research table](RESEARCH.md). Buying every upgrade costs 57,000 for Raynor, 72,000 for Artanis, or 46,000 for Kerrigan. Research effects, unit prices, morph fees and all 2,401 entries in the [v1.1.14 damage matrix](StarCraft_Wars_Damage_Matrix_v1.1.14.csv) carry forward.

## Install and verify

Use the official Commander Wars Beta 40.1 Build 1 client. Close the game, back up or move the previous `starcraft_wars` folder outside the game’s `mods` directory, and extract the ZIP into `mods`. Verify that `mods/starcraft_wars/mod.txt` reports `version=1.1.15`. Enable StarCraft Wars in the game’s Mods menu and restart when prompted. For Direct Host, both players should use the same version.

For a local or Direct Host check, start a match with Artanis on a map with multiple Factories and Airports and an owned Harbour. Phase a Warp Prism on a prior turn. Buy a unit before activating a power and confirm that it is spent. Activate Swift Retribution at four stars or Orbital Strikes at seven, then purchase units at a Factory and Airport and through Warp In. Confirm that only the new purchases can act, the Prism is spent, and the three strikes occur only with the superpower. Research Khaydarin Amulet and confirm that a purchased High Templar starts with 200 energy. Save and reload during a power, then end the turn and verify that the next ordinary purchases are spent. In Direct Host, compare the clients’ funds, power mode, strike damage, unit readiness and active player after each action.

The scripted native checks use disposable profiles. For the local run, copy `mods/starcraft_wars/tests/native/artanis_v1115.js` into the profile as `init.js`, prepend `var SC_PROFILE = "/absolute/path/to/profile";`, and start the official client with that profile and the packaged mod enabled. The fixture reports `SC1115` checkpoints in the console log. For loopback Direct Host, append `artanis_direct_host_v1115.js` to each profile’s copy and also set `var isHost = true;` for the host and `var isHost = false;` for the guest. Use the same Direct Host port and wait for `SC1115_NET host_ready` before starting the guest. Start the match from the host lobby after the guest is ready. Compare corresponding `SC1115_NET` snapshots.
