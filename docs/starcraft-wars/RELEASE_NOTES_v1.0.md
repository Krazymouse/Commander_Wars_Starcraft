# StarCraft Wars v1.0

This release adds Kerrigan, a 10-unit Zerg purchase roster, 19 registered Zerg forms and eight Harbour upgrades. Kerrigan’s kit includes Malignant Creep, Nydus Network and Immobilization Wave. The Zerg roster adds paid morphs, reversible Lurker Burrow, single-target Baneling Detonate, temporary Broodlings, native Overlord cargo, remote Nydus unloading and six energy abilities plus Consumption.

The mod now has 36 purchasable units, 49 registered forms and 23 research upgrades. The 2,401 base matchups include all 900 original entries unchanged. Raynor and Artanis retain their production and research. Observer remains in the unit library with its v0.9 behavior and remains unavailable for purchase by Artanis. Existing Raynor and Artanis artwork and music are included in the ZIP. Kerrigan uses native placeholder portraits and sprites. [Approved design](StarCraft_Wars_GDD_v1.0_Approved_Design.md) · [Damage matrix](StarCraft_Wars_Damage_Matrix_v1.0.csv) · [Harbour research](RESEARCH.md) · [Test results and limitations](DEVELOPMENT_STATUS.md)

## Install or update

1. Install official Commander Wars Beta 40.1 Build 1 and close the game. [Official client](https://github.com/Robosturm/Commander_Wars/releases/tag/Beta_40_1_Build1)
2. Move the old `starcraft_wars` folder out of the client’s active `mods` directory. Extract `StarCraft_Wars_v1.0.zip` into that directory. Confirm `mods/starcraft_wars/mod.txt` is present.
3. Enable **StarCraft Wars** in the game’s Mods menu and restart if prompted. Leave day-to-day CO abilities enabled. For Direct Host, install the identical ZIP and official client on every machine.

The ZIP contains the mod only. On Windows, use a short game path such as `C:\Games\CommanderWars`. Retain copies of older saves and the matching mod version until you have verified the saves you intend to continue.

## Reproduce the tests

- Run `node --test --test-isolation=none mods/starcraft_wars/tests/*.cjs` in the repository.
- Build the ZIP with `python3 mods/starcraft_wars/package_mod.py --output-dir dist`. Extract it into an isolated game profile’s `mods` directory.
- Prepare the combat fixture with `python3 mods/starcraft_wars/tests/native/combat_audit.py prepare /path/to/profile --v10`. Run the official client with `--userPath /path/to/profile --mods mods/starcraft_wars --noAudio --debugLevel 1` and capture its output to `client.log`. Validate the results with `python3 mods/starcraft_wars/tests/native/combat_audit.py report client.log results.jsonl --v10`.
- Use `--kerrigan --map-name KerriganAudit.map` in the prepare command for the native mechanics and save/reload fixture. Look for `SC10 PASS` and `SC10 DONE`. The fixture seeds energy and funds where needed, and drives purchases and targeted abilities via the game’s native human input.
- For Direct Host, install on both peers, host a Harbour map with Kerrigan against Raynor, buy Metabolic Boost, move and morph a Zergling, cast Neural Parasite and hand over the turn. Compare the units’ identities, coordinates, owners, HP, ammunition, energy, action flags, property ownership and both players’ funds. Then exercise Nydus placement, cargo unloading and Wave expiry on both peers. The repository’s `kerrigan_direct_host.js` runs the first sequence on two Linux loopback clients in disposable profiles. Prefix it with `var isHost = true;` for the host or `false` for the guest, and define `netPath` as the profile’s `maps/2_player/` directory, including its trailing slash. Save the resulting script as `init.js` in each profile and start the host first. Once the guest is ready, click **Start Game** on the host. Compare the `SC10_NET` JSON snapshots by label.
