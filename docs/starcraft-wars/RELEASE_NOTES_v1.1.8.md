# StarCraft Wars v1.1.8

Raynor, Artanis, and Kerrigan each have a normal theme and a shared CO Power and Super CO Power theme. The release builds on the v1.1.7 Adept and Zergling balance. [Current balance and damage matrix](StarCraft_Wars_GDD_v1.1.7.md)

| Commander | Normal theme | CO Power and Super CO Power |
| --- | --- | --- |
| Raynor | Existing Raynor theme | Supplied Raynor COP Theme |
| Artanis | Supplied Artanis Theme | Artanis’s previous normal theme |
| Kerrigan | Supplied Kerrigan Theme | Supplied Kerrigan COP Theme |

## Audio preparation

All six files are stereo 48 kHz Ogg Vorbis in `mods/starcraft_wars/music/cos/starcraft_wars/`. Raynor’s normal theme and Artanis’s previous theme retain their original encoding and 1.2-second loop points. The four new files use Vorbis quality 4 and measure −17.1 to −17.2 LUFS integrated, matching the two existing tracks at −17.1 LUFS. The new files trim quiet padding, blend the last 1.5 seconds into the opening with a raised-cosine crossfade, and loop to the 1.5-second mark. Playback still begins at the opening on first use.

The native `loadCOMusic` hook queues the normal track in `PowerMode_Off` and the power track in active modes. The official client starts the power track from its opening at activation, including when **Continue CO Music** is on. The setting resumes cached track positions on ordinary turn changes. Native audio settings and activation cues continue through the existing mixer and animation paths.

## Install and verify

1. Close official Commander Wars Beta 40.1 Build 1 and move the previous `starcraft_wars` folder out of the active `mods` directory.
2. Extract `StarCraft_Wars_v1.1.8.zip` into `mods`. The manifest should be at `mods/starcraft_wars/mod.txt`. Use the same mod version on both Direct Host clients.
3. From a source checkout, run `node --test --test-isolation=none mods/starcraft_wars/tests/*.cjs`. Build with `python3 mods/starcraft_wars/package_mod.py`. The packager requires all six tracks.
4. In the official client, play a match with each commander and activate both powers. Compare the theme on the normal turn, during the power, after reloading an active-power save, and on the next ordinary owner turn. Repeat a turn handoff and a power activation in Direct Host. Use the native audio options to check volume, mute, and **Continue CO Music**.

The local native fixture is `mods/starcraft_wars/tests/native/music_v118.js` in the source checkout. Prefix it with `var SC_MUSIC_PROFILE = "/absolute/path/to/profile";` and install it as the disposable profile’s `init.js`. Save a two-player editor map named `PowersQA.map` under the profile’s `maps/2_player/` folder. Give both sides an HQ and several spaced-out units, and leave (0, 0) empty. Run with audio enabled and compare the `SC118` log entries with playback or a recording of the client output.
