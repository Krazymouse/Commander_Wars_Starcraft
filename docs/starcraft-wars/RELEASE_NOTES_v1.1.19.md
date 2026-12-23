# StarCraft Wars v1.1.19

## Installation

Quit Commander Wars. Move any previous `starcraft_wars` folder outside `mods`, then extract `StarCraft_Wars_v1.1.19.zip` into `mods`. Check that `mods/starcraft_wars/mod.txt` reports 1.1.19. Enable the mod and use the same version on both peers. The game supplies the stock WAV files and combat atlas.

## Battle presentation

This release updates 28 unit forms and retains the other 21. The [assignment manifest](BATTLE_AV_v1.1.19.csv) covers all 49 forms, with separate Goliath gun and missile rows. No production unit sheet, player mask, overworld effect, stock file, damage calculation, research, commander logic or unit statistic changed.

- Terran changes cover Firebat, Ghost, Vulture, Goliath, Viking Fighter, Banshee and Battlecruiser. Firebat uses a dedicated fixed red flame and silent air explosion. Vulture keeps the first tank hit and replaces the second sound. It has neither hit tint nor shake. Goliath uses four separate impacts for each weapon.
- Protoss changes cover Zealot, Adept, Sentry, Dragoon, Immortal, Reaver, Archon, Phoenix, Scout, Arbiter and Tempest. Sentry plays its launch sound at 700 ms. Reaver launches plasma and audio together at 1,200 ms. Arbiter retains its 600 ms launch sound and fires at 900 ms. Reaver and Tempest shake the battle view on impact.
- Zerg changes cover Zergling, Baneling, Roach, Ravager, Queen, Hydralisk, burrowed Lurker, Broodling, Mutalisk and Corruptor. Baneling's impact is silent. Roach uses the flying rocket sound at impact. Both fliers retain the selected color mask. The mobile Lurker stays unarmed.

## Resource corrections

| Review name | Stock name or source |
|---|---|
| mg_ipmact.wav | mg_impact.wav |
| combat_artillery_heavy_Hit | artillery_heavy_hit |
| terra/plasma | terrain/plasma/plasma.png |
| power 12-2.wav | power12_2.wav |
| Stealthfighter_fire.wav | stealthfighter_fire.wav |
| combat/cannon hit | cannon_hit |
| mapfx/hoelliuim_die+mask | animations/hoellium_die+mask.png |
| tank_hit.wavgar | tank_hit.wav |
| .wave | .wav |

The stock spelling `baazoka_fire.wav` is intentional. All requested identifiers resolved. Stock combat IDs are the registered file stems. Map and terrain sheets use battle-local `sc_fx_` aliases because the engine loads battle graphics from a separate atlas.

## Timing and scope

The CSV lists additional scripted effects and attack-relative milliseconds for a full-health attacker. A dash means no separate event. A slash gives the duration in milliseconds. Effects already painted into attack frames stay in those frames. A unit without a direct weapon has no battle firing events. The Explorer JSON includes the frame layers, counts, offsets, elevation variants and previous assignments. Its preview represents one model per side with an approximate palette and travel path. Use the official client for formation rendering and exact clipping.

- Battlecruiser charge, launch and hit occur at 0, 800 and 1,600 ms. Goliath impacts are 200 ms apart, beginning at 1,000 ms for guns and 1,200 ms for missiles. A 700 ms impact phase accommodates the last cue.
- Vulture preserves its 75 ms per-model stagger and both hit sound offsets. Its last projectile ends at the native fire boundary. The dust and hit pair use a 500 ms window.
- Zealot plays both stealth cues at 765 and 1,020 ms. Hydralisk preserves the two 510 and 765 ms poses. Queen launches at 765 ms and the burrowed Lurker at 480 ms. Its new impact uses a 400 ms phase.
- Ravager's original attack has no independent projectile resource. Eruption and sound share the dorsal firing pose at frame index 8, or 680 ms. Both hit cues use the 1,530 ms impact boundary. No unapproved projectile was added.
- The Firebat resource maps the six opaque green shades in terrain/fire.png to six reds through warm highlights. All original alpha values, transparent pixels and six frame boundaries are preserved.

## Validation

The 117 Node tests passed, including all 2,401 damage entries. The callback audit compared 49 forms with 5be2fe6 using level, uphill, downhill and air-target probes. These probes exercise presentation and do not grant weapon eligibility.

The official Linux Beta 40.1 Build 1 client completed 29 controlled battle scenes, including both Goliath weapons. All 28 edited forms reached fire and impact callbacks. Coverage included both player colors, plains and mountain targets, ground and air pairings, counterfire and lethal hits. The fixture uses the native battle factory with specified HP outcomes. A separate two-client Direct Host test used the normal Fire command. Both peers advanced to sync counter 1 and reported team 0 victory with zero animations remaining. A focused single-player save and reload retained HP, ammunition, target damage, creep and funds.

The client played through a virtual audio sink. Recorded samples confirmed separate Goliath impacts, the two Zealot cues, Battlecruiser charge and launch, and other selected WAVs. The timings in the manifest are scripted values. Scheduling and rendering can drift under load. The tests did not establish sample-accurate output at every speed, cover every matchup in the renderer or test every legacy save. The older multi-turn Meteor fixture timed out before saving, so the save check used a normal attack without editing turn state. The first guest lobby automation failed before play. A fresh connection using the lobby buttons completed the multiplayer test.

Every file in the 1,652-entry ZIP matched its tested runtime copy. SHA-256 is `19d2a855eef4c442f858b55ef9eef2bf161d0525d2e07847019511180f0b6fd4`.
