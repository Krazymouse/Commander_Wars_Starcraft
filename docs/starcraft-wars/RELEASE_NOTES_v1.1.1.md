# StarCraft Wars v1.1.1

All 49 overworld unit forms use the approved Commander Wars playtest sprites. Each retains its assigned design when team colors or temporary ownership change. The roster includes predeployed Observer, alternate forms and spawned units. Naval and hovercraft artwork on ground units or aircraft is intentional. [Complete mapping and battle exceptions](StarCraft_Wars_GDD_v1.1.1.md)

## Install or update

1. Close Commander Wars and move the previous `starcraft_wars` folder out of the active `mods` directory.
2. Extract `StarCraft_Wars_v1.1.1.zip` and check that the result is `mods/starcraft_wars/mod.txt`.
3. Enable StarCraft Wars in official Commander Wars Beta 40.1 Build 1. Use the same release of the client and mod on all Direct Host peers.

## Reproduce

- Run `node --test --test-isolation=none mods/starcraft_wars/tests/*.cjs`. Build the ZIP with `python3 mods/starcraft_wars/package_mod.py`.
- Prepare a disposable native profile with the extracted mod. Prefix the checkout’s `mods/starcraft_wars/tests/native/artwork_v111.js` with `var SC_ART_PROFILE = "/absolute/path/to/profile";` and save it as that profile’s `init.js`. The fixture opens the roster map, logs frame markers for each faction and Neural Parasite, then exercises four movement directions, form changes, a save round trip, and an animated battle. Use a fresh profile or check that its `Commander_Wars.ini` points to the same profile path.
- Prepare another profile with `python3 mods/starcraft_wars/tests/native/combat_audit.py prepare /path/to/profile --v10`. Launch the official client with `--userPath /path/to/profile --mods mods/starcraft_wars --noAudio --debugLevel 1`. Run `python3 mods/starcraft_wars/tests/native/combat_audit.py report client.log results.jsonl --v10` to validate the combat log.
- See the [v1.1 release instructions](RELEASE_NOTES_v1.1.md) for the Direct Host fixture, the earlier abilities and the vanilla smoke test.
