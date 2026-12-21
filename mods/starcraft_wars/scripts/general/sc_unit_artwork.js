// Sprite stem, walking scale, movement sound, optional fixed layer and optional idle frame time (ms).
var SC_UNIT_ARTWORK = {
    // Terran
    SC_MARINE: ["sc_art_marine", 0.5, "movewalk.wav", true, 200],
    SC_FIREBAT: ["commando", 2, "moveboots.wav"],
    SC_MARAUDER: ["sc_art_marauder", 0.5, "moveboots.wav", true, 200],
    SC_MEDIC: ["sc_art_medic", 0.5, "movewalk.wav", true, 200],
    SC_GHOST: ["sc_art_ghost", 0.5, "movewalk.wav", true, 200],
    SC_REAPER: ["sc_art_reaper", 0.5, null, true, 130],
    SC_VULTURE: ["sc_art_vulture", 0.5, "movehovercraft.wav", true, 145],
    SC_GOLIATH: ["light_tank", 1, "movetank.wav"],
    SC_SIEGE_TANK_TANK: ["heavy_tank", 1, "movetank.wav"],
    SC_SIEGE_TANK_SIEGE: ["siege_cannon", 2, "movetank.wav"],
    SC_VIKING_ASSAULT: ["flak", 1, "movetire.wav"],
    SC_VIKING_FIGHTER: ["fighter", 1, "moveair.wav"],
    SC_BANSHEE: ["k_heli", 1, "moveair.wav"],
    SC_BATTLECRUISER: ["bomber", 1, "moveplane.wav"],
    SC_MEDIVAC: ["t_heli", 1, "moveair.wav"],
    // Protoss
    SC_ZEALOT: ["infantry+bh", 1, "movewalk.wav"],
    SC_ADEPT: ["motorbike+bh", 2, "movewalk.wav"],
    SC_HIGH_TEMPLAR: ["sniper+bh", 2, "moveboots.wav"],
    SC_SENTRY: ["hot_tank", 2, "movetank.wav"],
    SC_DRAGOON: ["mech+bh", 1, "movetank.wav"],
    SC_IMMORTAL: ["neospider_tank", 2, "moveheavytank.wav"],
    SC_REAVER: ["piperunner", 1, "movetank.wav"],
    SC_ARCHON: ["crystal_tank", 2, "movetank.wav"],
    SC_OBSERVER: ["black_bomb", 1, "moveair.wav"],
    SC_PHOENIX: ["stealthbomber", 1, "moveair.wav"],
    SC_SCOUT: ["waterplane", 1.5, "moveair.wav"],
    SC_ARBITER: ["cruiser", 1, "moveair.wav"],
    SC_TEMPEST: ["battlecruiser", 1, "moveair.wav"],
    SC_WARP_PRISM: ["lander", 1, "moveair.wav"],
    SC_FORCE_FIELD: ["watermine", 0, "movetank.wav"],
    // Zerg
    SC_ZERGLING: ["infantry+gs", 2, "movewalk.wav", true],
    SC_BANELING: ["auto_tank", 2, "moveboots.wav", true],
    SC_ROACH: ["motorbike+gs", 2, "movetank.wav", true],
    SC_RAVAGER: ["rocketthrower", 1, "movetank.wav"],
    SC_QUEEN: ["black_boat", 1, "movetank.wav"],
    SC_HYDRALISK: ["mech+gs", 2, "moveboots.wav", true],
    SC_LURKER_UNBURROWED: ["iron_shield_generator", 2, "movetank.wav"],
    SC_LURKER_BURROWED: ["missile_sub", 2, "movetank.wav"],
    SC_INFESTOR: ["logi_truck", 2, "movetank.wav"],
    SC_ULTRALISK: ["megatank", 1, "movetank.wav"],
    SC_OVERLORD: ["zeppelin", 2, "moveair.wav"],
    SC_OVERSEER: ["transportplane", 2, "moveair.wav"],
    SC_MUTALISK: ["duster", 1.5, "moveair.wav"],
    SC_CORRUPTOR: ["hoverflak", 2, "moveair.wav"],
    SC_BROOD_LORD: ["aircraftcarrier", 1, "moveair.wav"],
    SC_BROODLING: ["sniper+gs", 2, "movetank.wav", true],
    SC_VIPER: ["destroyer", 1, "moveair.wav"],
    SC_NYDUS_NETWORK: ["intel_truck", 2, "movetank.wav"],
    SC_NYDUS_WORM: ["apc", 1, "movetank.wav"],
};

function SC_loadUnitArtwork(unit, map)
{
    var artwork = SC_UNIT_ARTWORK[unit.getUnitID()];
    function loadLayer(stem, mode)
    {
        if (artwork[4]) { unit.loadSpriteV2(stem, mode, true, artwork[4]); }
        else { unit.loadSpriteV2(stem, mode); }
    }
    loadLayer(artwork[0] + "+mask", GameEnums.Recoloring_Matrix);
    if (artwork[3]) { loadLayer(artwork[0], GameEnums.Recoloring_None); }
    if (map) { SC_restoreUnitEnergy(unit); }
}

function SC_walkUnitArtwork(action, map)
{
    var unit = action.getTargetUnit();
    var artwork = SC_UNIT_ARTWORK[unit.getUnitID()];
    var animation = GameAnimationFactory.createWalkingAnimation(map, unit, action);
    if (artwork[1])
    {
        var stem = artwork[0] + "+walk";
        animation.loadSpriteV2(stem + "+mask", GameEnums.Recoloring_Matrix, artwork[1]);
        if (artwork[3]) { animation.loadSpriteV2(stem, GameEnums.Recoloring_None, artwork[1]); }
        if (artwork[2]) { animation.setSound(artwork[2], -2); }
    }
    return animation;
}

// Stock battle scripts call their base object's helpers directly. Pin their
// artwork lookup during each call, while keeping the real owner and palette.
function SC_fixedBattleArmy(base, army)
{
    var animation = Object.create(base);
    Object.keys(base).forEach(function(name)
    {
        var method = base[name];
        if (typeof method !== "function") { return; }
        animation[name] = function()
        {
            var nativeLookup = Global.getArmyNameFromPlayerTable;
            Global.getArmyNameFromPlayerTable = function(player, table)
            {
                return table === base.armyData ? army : nativeLookup.call(Global, player, table);
            };
            try { return method.apply(this, arguments); }
            finally { Global.getArmyNameFromPlayerTable = nativeLookup; }
        };
    });
    return animation;
}
