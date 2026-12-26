# StarCraft Wars Asset Explorer

This is a browser simulation for development. Build it from the repository root with Node 22 or later and Python 3. The optional baseline folder holds the old scripts. With the commands below, the roster and sandbox compare the approved 1.1.18 revision to the current tree.

```sh
mkdir -p work/previous
git archive 5be2fe692f1ac0f7a330da18b4a38303fa6c7ed4 mods/starcraft_wars/scripts | tar -x -C work/previous
node tools/starcraft-wars-explorer/build.cjs work/explorer work/previous/mods/starcraft_wars/scripts
python3 mods/starcraft_wars/package_mod.py --output-dir work/explorer
python3 -m http.server 3000 --bind 127.0.0.1 --directory work/explorer
```

Open http://127.0.0.1:3000/ in a browser. For the interactive Psionic Storm preview, open http://127.0.0.1:3000/#storm and click any tile to move the target. The preview uses the five in-game strips and simulates fog and boundary clipping. The page does not write game files. Review decisions use local storage. Export decisions before changing browser origins.

The build reads XML frame counts, PNG headers and WAV files. The callback recorder in `mods/starcraft_wars/tests/battle_manifest.cjs` executes the stock base scripts and mod overrides with full-health unit fixtures. It skips CO miniatures and uses a five-model target. The roster compares only direct attack assignments and separately lists map movement audio. The browser uses representative colors and a continuous path between the two sides. Its library includes both original sheets and local aliases. A preview without a recorded cue uses the 100 ms engine frame default. The simulation does not enforce target restrictions.

For a release, run `node --test mods/starcraft_wars/tests/*.cjs` and compare the exported CSV with the versioned manifest. To repeat the native suite, use the existing Meteor fixture to create CreepQA.map in a disposable profile. Prefix the fixture with its SC_AUDIT paths, append `tests/native/battle_v1119.js` and launch with the combined init script. Check for 29 completed scenes, all edited fire and impact callbacks, and no resource errors. The mod archive excludes the test and Explorer files.
