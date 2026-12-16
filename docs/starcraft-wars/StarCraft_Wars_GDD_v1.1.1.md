# StarCraft Wars v1.1.1 playtest art

This release assigns stock Commander Wars artwork to 49 StarCraft Wars unit forms. Raynor uses Orange Star designs, Artanis uses Black Hole designs, and Kerrigan uses Golden Sun designs where the table names a faction variant. The player palette supplies the team color. The unit ID fixes the artwork when a player's army selection changes or Neural Parasite transfers ownership.

The overworld uses the idle and directional rows from `resources/images/units/res.xml`. Mask layers use the native matrix palette. Golden Sun Infantry, Mech, Motorbike and Sniper, and Auto Tank also use their registered outline layers in both idle and movement. Force Field uses the stationary Watermine, which has no registered walking sheet. The original shapes and all game rules remain in effect, including Observer registration and its exclusion from production. [v1.1 energy design](StarCraft_Wars_GDD_v1.1.md)

## Terran

| Unit form | Unit ID | Overworld stem | Battle animation |
| --- | --- | --- | --- |
| Marine | `SC_MARINE` | `infantry+os` | `INFANTRY` (os) |
| Firebat | `SC_FIREBAT` | `commando` | `ZCOUNIT_COMMANDO` |
| Marauder | `SC_MARAUDER` | `mech+os` | `MECH` (os) |
| Medic | `SC_MEDIC` | `infantry+ac` | `INFANTRY` (ac) |
| Ghost | `SC_GHOST` | `sniper+os` | `SNIPER` (os) |
| Reaper | `SC_REAPER` | `ranger` | `ZCOUNIT_RANGER` |
| Vulture | `SC_VULTURE` | `motorbike+os` | `HOVERCRAFT` (os) |
| Goliath | `SC_GOLIATH` | `light_tank` | `LIGHT_TANK` (os) |
| Siege Tank (Tank) | `SC_SIEGE_TANK_TANK` | `heavy_tank` | `HEAVY_TANK` (os) |
| Siege Tank (Siege) | `SC_SIEGE_TANK_SIEGE` | `siege_cannon` | `ZCOUNIT_SIEGE_CANNON` |
| Viking (Assault) | `SC_VIKING_ASSAULT` | `flak` | `FLAK` (os) |
| Viking (Fighter) | `SC_VIKING_FIGHTER` | `fighter` | `FIGHTER` (os) |
| Banshee | `SC_BANSHEE` | `k_heli` | `K_HELI` (os) |
| Battlecruiser | `SC_BATTLECRUISER` | `bomber` | `BOMBER` (os) |
| Medivac | `SC_MEDIVAC` | `t_heli` | `T_HELI` (os) |

## Protoss

| Unit form | Unit ID | Overworld stem | Battle animation |
| --- | --- | --- | --- |
| Zealot | `SC_ZEALOT` | `infantry+bh` | `INFANTRY` (bh) |
| Adept | `SC_ADEPT` | `motorbike+bh` | `MOTORBIKE` (generic) |
| High Templar | `SC_HIGH_TEMPLAR` | `sniper+bh` | `SNIPER` (os) |
| Sentry | `SC_SENTRY` | `hot_tank` | `ZCOUNIT_HOT_TANK` |
| Dragoon | `SC_DRAGOON` | `mech+bh` | `MECH` (bh) |
| Immortal | `SC_IMMORTAL` | `neospider_tank` | `ZCOUNIT_NEOSPIDER_TANK` |
| Reaver | `SC_REAVER` | `piperunner` | `PIPERUNNER` |
| Archon | `SC_ARCHON` | `crystal_tank` | `ZCOUNIT_CRYSTAL_TANK` |
| Observer | `SC_OBSERVER` | `black_bomb` | `BLACK_BOMB` |
| Phoenix | `SC_PHOENIX` | `stealthbomber` | `STEALTHBOMBER` |
| Scout | `SC_SCOUT` | `waterplane` | `WATERPLANE` (bh) |
| Arbiter | `SC_ARBITER` | `cruiser` | `WATERPLANE` (bh) |
| Tempest | `SC_TEMPEST` | `battlecruiser` | `STEALTHBOMBER` |
| Warp Prism | `SC_WARP_PRISM` | `lander` | `TRANSPORTPLANE` |
| Force Field | `SC_FORCE_FIELD` | `watermine` | `APC` (bh) |

## Zerg

| Unit form | Unit ID | Overworld stem | Battle animation |
| --- | --- | --- | --- |
| Zergling | `SC_ZERGLING` | `infantry+gs` | `INFANTRY` (gs) |
| Baneling | `SC_BANELING` | `auto_tank` | `ZCOUNIT_AUTO_TANK` |
| Roach | `SC_ROACH` | `motorbike+gs` | `MOTORBIKE` (generic) |
| Ravager | `SC_RAVAGER` | `rocketthrower` | `ROCKETTHROWER` (os) |
| Queen | `SC_QUEEN` | `black_boat` | `FLAK` (os) |
| Hydralisk | `SC_HYDRALISK` | `mech+gs` | `MECH` (gs) |
| Lurker (Unburrowed) | `SC_LURKER_UNBURROWED` | `iron_shield_generator` | `ARTILLERY` (gs) |
| Lurker (Burrowed) | `SC_LURKER_BURROWED` | `missile_sub` | `ANTITANKCANNON` (os) |
| Infestor | `SC_INFESTOR` | `logi_truck` | `ZCOUNIT_LOGIC_TRUCK` |
| Ultralisk | `SC_ULTRALISK` | `megatank` | `MEGATANK` (gs) |
| Overlord | `SC_OVERLORD` | `zeppelin` | `ZCOUNIT_KIROV` |
| Overseer | `SC_OVERSEER` | `transportplane` | `TRANSPORTPLANE` |
| Mutalisk | `SC_MUTALISK` | `duster` | `DUSTER` (os) |
| Corruptor | `SC_CORRUPTOR` | `hoverflak` | `FIGHTER` (os) |
| Brood Lord | `SC_BROOD_LORD` | `aircraftcarrier` | `BOMBER` (os) |
| Broodling | `SC_BROODLING` | `sniper+gs` | `SNIPER` (os) |
| Viper | `SC_VIPER` | `destroyer` | `STEALTHBOMBER` |
| Nydus Network | `SC_NYDUS_NETWORK` | `intel_truck` | `ZCOUNIT_INTEL_TRUCK` |
| Nydus Worm | `SC_NYDUS_WORM` | `apc` | `APC` (gs) |

## Battle animation exceptions

- `SC_VULTURE`. Existing hovercraft battle art matches its gameplay domain.
- `SC_ADEPT`. Stock generic bike. The native battle registry has no Black Hole bike.
- `SC_ROACH`. Stock generic bike. The native battle registry has no Golden Sun bike.
- `SC_HIGH_TEMPLAR`. Stock Orange Star sniper. The native battle registry has no Black Hole sniper.
- `SC_BROODLING`. Stock Orange Star sniper. The native battle registry has no Golden Sun sniper.
- `SC_ARBITER`. Existing aircraft art keeps the aerial scene.
- `SC_TEMPEST`. Existing aircraft art keeps the aerial scene.
- `SC_WARP_PRISM`. Existing aircraft art keeps the aerial scene.
- `SC_FORCE_FIELD`. Existing ground art keeps the ground scene.
- `SC_QUEEN`. Existing ground art keeps the ground scene.
- `SC_LURKER_UNBURROWED`. The Iron Shield Generator battle script has no attack sequence. Existing artillery art provides one.
- `SC_LURKER_BURROWED`. Existing ground art keeps the ground scene.
- `SC_CORRUPTOR`. Existing fighter art keeps the aerial scene.
- `SC_BROOD_LORD`. Existing bomber art keeps the aerial scene.
- `SC_VIPER`. Existing aircraft art keeps the aerial scene.
- `SC_RAVAGER`. Stock Orange Star Rockets battle variant. The native Rockets battle script has no Golden Sun variant.
- `SC_MUTALISK`. Stock Orange Star Duster battle variant. The native Duster battle script has no Golden Sun variant.

Each sprite stem resolves to its `+mask` ID and `+walk+mask` ID where registered. The five layered designs also use the unsuffixed and `+walk` IDs. Size, direction, player palette, fog, and spent-unit rendering use the native sprite APIs. Energy meters and other indicators still use the v1.1 status positions.
