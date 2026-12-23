// Sprite stem, walking scale, movement sound, optional fixed layer and optional idle frame time (ms).
var SC_UNIT_ARTWORK = {
    // Terran
    SC_MARINE: ["sc_art_marine", 0.5, "movewalk.wav", true, 200],
    SC_FIREBAT: ["sc_art_firebat", 0.5, "moveboots.wav", true, 200],
    SC_MARAUDER: ["sc_art_marauder", 0.5, "moveboots.wav", true, 200],
    SC_MEDIC: ["sc_art_medic", 0.5, "movewalk.wav", true, 200],
    SC_GHOST: ["sc_art_ghost", 0.5, "movewalk.wav", true, 200],
    SC_REAPER: ["sc_art_reaper", 0.5, null, true, 130],
    SC_VULTURE: ["sc_art_vulture", 0.5, "movehovercraft.wav", true, 145],
    SC_GOLIATH: ["sc_art_goliath", 0.5, "movetank.wav", true, 200],
    SC_SIEGE_TANK_TANK: ["sc_art_siege_tank_tank", 0.5, "movetank.wav", true, 130],
    SC_SIEGE_TANK_SIEGE: ["sc_art_siege_tank_siege", 0, null, true, 130],
    SC_VIKING_ASSAULT: ["sc_art_viking_assault", 0.5, "movetire.wav", true, 200],
    SC_VIKING_FIGHTER: ["sc_art_viking_fighter", 0.5, "moveair.wav", true, 200],
    SC_BANSHEE: ["sc_art_banshee", 0.5, "moveair.wav", true, 120],
    SC_BATTLECRUISER: ["sc_art_battlecruiser", 0.5, "moveplane.wav", true, 120],
    SC_MEDIVAC: ["sc_art_medivac", 0.5, "moveair.wav", true, 120],
    // Protoss
    SC_ZEALOT: ["sc_art_zealot", 0.5, "movewalk.wav", true, 150],
    SC_ADEPT: ["sc_art_adept", 0.5, "movewalk.wav", true, 150],
    SC_HIGH_TEMPLAR: ["sc_art_high_templar", 0.5, "movehovercraft.wav", true, 150],
    SC_SENTRY: ["sc_art_sentry", 0.5, "movehovercraft.wav", true, 140],
    SC_DRAGOON: ["sc_art_dragoon", 0.5, "movetank.wav", true, 150],
    SC_IMMORTAL: ["sc_art_immortal", 0.5, "movetank.wav", true, 150],
    SC_REAVER: ["sc_art_reaver", 0.5, "movehovercraft.wav", true, 150],
    SC_ARCHON: ["sc_art_archon", 0.5, "movehovercraft.wav", true, 120],
    SC_OBSERVER: ["black_bomb", 1, "moveair.wav"],
    SC_PHOENIX: ["sc_art_phoenix", 0.5, "moveair.wav", true, 120],
    SC_SCOUT: ["sc_art_scout", 0.5, "moveair.wav", true, 120],
    SC_ARBITER: ["sc_art_arbiter", 0.5, "moveair.wav", true, 120],
    SC_TEMPEST: ["sc_art_tempest", 0.5, "moveair.wav", true, 120],
    SC_WARP_PRISM: ["sc_art_warp_prism", 0.5, "moveair.wav", true, 110],
    SC_FORCE_FIELD: ["sc_art_force_field", 0, null, true, 160],
    // Zerg
    SC_ZERGLING: ["sc_art_zergling", 0.5, "movewalk.wav", true, 150],
    SC_BANELING: ["sc_art_baneling", 0.5, "moveboots.wav", true, 150],
    SC_ROACH: ["sc_art_roach", 0.5, "movetank.wav", true, 150],
    SC_RAVAGER: ["sc_art_ravager", 0.5, "movetank.wav", true, 150],
    SC_QUEEN: ["sc_art_queen", 0.5, "movetank.wav", true, 150],
    SC_HYDRALISK: ["sc_art_hydralisk", 0.5, "moveboots.wav", true, 150],
    SC_LURKER_UNBURROWED: ["sc_art_lurker_unburrowed", 0.5, "movetank.wav", true, 150],
    SC_LURKER_BURROWED: ["sc_art_lurker_burrowed", 0, null, true, 150],
    SC_INFESTOR: ["sc_art_infestor", 0.5, "movetank.wav", true, 150],
    SC_ULTRALISK: ["sc_art_ultralisk", 0.5, "movetank.wav", true, 150],
    SC_OVERLORD: ["sc_art_overlord", 0.5, "moveair.wav", true, 130],
    SC_OVERSEER: ["sc_art_overseer", 0.5, "moveair.wav", true, 130],
    SC_MUTALISK: ["sc_art_mutalisk", 0.5, "moveair.wav", true, 110],
    SC_CORRUPTOR: ["sc_art_corruptor", 0.5, "moveair.wav", true, 110],
    SC_BROOD_LORD: ["sc_art_brood_lord", 0.5, "moveair.wav", true, 130],
    SC_BROODLING: ["sc_art_broodling", 0.5, "movewalk.wav", true, 150],
    SC_VIPER: ["sc_art_viper", 0.5, "moveair.wav", true, 130],
    SC_NYDUS_NETWORK: ["sc_art_nydus_network", 0, null, true, 140],
    SC_NYDUS_WORM: ["sc_art_nydus_worm", 0, null, true, 140],
};

function SC_mapStem(unit, map)
{
    var id = unit.getUnitID();
    var stem = SC_UNIT_ARTWORK[id][0];
    if (id === "SC_WARP_PRISM" && SC_isPrismPhased(unit)) { return stem + "+phase"; }
    if (id === "SC_IMMORTAL" && SC_hasBarrier(unit)) { return stem + "+shield"; }
    if (id === "SC_SENTRY" && map && unit.getVariables &&
        SC_guardianDefense(unit, 0, 0, null, 0, 0, false, null, 0, map))
    {
        stem += "+guardian";
    }
    return stem;
}

function SC_loadUnitArtwork(unit, map)
{
    var artwork = SC_UNIT_ARTWORK[unit.getUnitID()];
    function loadLayer(stem, mode)
    {
        if (artwork[4]) { unit.loadSpriteV2(stem, mode, true, artwork[4]); }
        else { unit.loadSpriteV2(stem, mode); }
    }
    var stem = SC_mapStem(unit, map);
    if (unit.getUnitID() !== "SC_FORCE_FIELD") { loadLayer(stem + "+mask", GameEnums.Recoloring_Matrix); }
    if (artwork[3]) { loadLayer(stem, GameEnums.Recoloring_None); }
    if (map) { SC_restoreUnitEnergy(unit); }
}

function SC_walkUnitArtwork(action, map)
{
    var unit = action.getTargetUnit();
    var artwork = SC_UNIT_ARTWORK[unit.getUnitID()];
    var animation = GameAnimationFactory.createWalkingAnimation(map, unit, action);
    if (artwork[1] && !(unit.getUnitID() === "SC_WARP_PRISM" && SC_isPrismPhased(unit)))
    {
        var stem = SC_mapStem(unit, map) + "+walk";
        animation.loadSpriteV2(stem + "+mask", GameEnums.Recoloring_Matrix, artwork[1]);
        if (artwork[3]) { animation.loadSpriteV2(stem, GameEnums.Recoloring_None, artwork[1]); }
        if (artwork[2]) { animation.setSound(artwork[2], -2); }
    }
    else if (unit.getUnitID() === "SC_LURKER_BURROWED" || unit.getUnitID() === "SC_SIEGE_TANK_SIEGE")
    {
        // Fire requests a walk even for an empty path. The native walk only
        // queues its completion callback when at least one sprite is loaded.
        animation.loadSpriteV2(artwork[0] + "+mask", GameEnums.Recoloring_Matrix, 0.5);
        animation.loadSpriteV2(artwork[0], GameEnums.Recoloring_None, 0.5);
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

// Absolute cues are relative to fire start. Impact is a separate native phase.
// Use the same formation and frame queue as the firing pose, including counters.
function SC_flash(s, name, x, y, delay, ms)
{
    s.loadSpriteV2(name, GameEnums.Recoloring_None, 5, Qt.point(x, y), 1, 1, 10, delay, false, true, ms);
}

function SC_travel(s, name, count, x, y, dx, direction, delay, duration, ms, mask)
{
    // Native Y is height above ground. The battle panes are clipped at the seam.
    s.loadMovingSpriteV2(name, mask ? GameEnums.Recoloring_Mask : GameEnums.Recoloring_None,
        count, Qt.point(x, y), Qt.point(dx, direction * 22), duration, true, -1, 1, 10, delay, false, ms);
}

// Each entry specifies the frame width, height and playback interval in ms.
// Fit the complete strip into the impact phase, even against a single survivor.
var SC_hitSheets = {
    unit_explosion_air: [64, 64, 50], light_shot: [24, 16, 60], vehicle_dust: [32, 32, 50],
    artillery_heavy_hit: [64, 64, 65], sc_fx_power4: [61, 61, 50], sc_fx_power13: [61, 61, 50],
    cannon_heavy_hit: [48, 48, 100], "sc_fx_explosion+land": [32, 32, 44],
    "mg_shot_air+flak": [16, 6, 50], artillery_hit: [32, 32, 44],
    sc_fx_volcan_hit: [32, 40, 100], cannon_hit: [32, 32, 100],
    "sc_fx_talon+gun+hit": [64, 64, 40], "mg_shot_air+flak+single": [16, 6, 100]
};

function SC_hit(s, name)
{
    var sheet = SC_hitSheets[name];
    // During impact getMaxUnitCount() is borrowed from the attacker.
    var count = s.getAnimationUnitCount();
    var x = count === 1 ? 64 : 20;
    var y = count === 1 ? 66 : 23;
    s.setUnitFrameDelay(0);
    s.loadSpriteV2(name, GameEnums.Recoloring_None, count,
        Qt.point(x - Math.floor(sheet[0] / 2), y - Math.floor(sheet[1] / 2)),
        1, 1, 10, 0, true, true, sheet[2]);
}

// Omitted sound fields retain the original cue. Null explicitly mutes it.
var SC_spriteCues = {
    SC_ZEALOT: { launch: "stealth.wav", travel: "stealth.wav", impact: "talongunhit.wav" },
    SC_ADEPT: { launch: "stealthfighter_fire.wav", hit: "sc_fx_power4", impact: "tank_hit.wav" },
    SC_SENTRY: { launch: "power10_1.wav", at: 700 },
    SC_DRAGOON: { launch: "flare_launch.wav", hit: "sc_fx_power13" },
    SC_IMMORTAL: { launch: "cannon_weapon_fire.wav", hit: "cannon_heavy_hit" },
    SC_REAVER: { launch: "anti_air_gun_fire.wav", at: 1200, hit: "sc_fx_explosion+land", shake: true },
    SC_ARCHON: { launch: "power4.wav", impact: "talongunhit.wav" },
    SC_PHOENIX: { launch: "power12_2.wav", impact: "tank_hit.wav" },
    SC_SCOUT: { launch: "mg_weapon_fire.wav", hit: "mg_shot_air+flak", impact: "mg_impact.wav" },
    SC_ARBITER: { launch: "flare_launch.wav", impact: "mg_impact.wav" },
    SC_TEMPEST: { launch: "missile_launch.wav", hit: "artillery_hit", shake: true },
    SC_ZERGLING: { impact: "unstealth.wav" },
    SC_BANELING: { launch: "blackcanon_shot.wav", impact: null },
    SC_ROACH: { launch: "rocket_launch.wav", impact: "rocket_flying.wav" },
    SC_RAVAGER: { launch: "volcan_eruption.wav", hit: "sc_fx_volcan_hit", impact: "volcan_hit.wav" },
    SC_HYDRALISK: { launch: "talongunhit.wav", hit: "cannon_hit", impact: "mg_impact.wav" },
    SC_BROODLING: { impact: "unstealth.wav" },
    SC_MUTALISK: { launch: "missile_weapon_fire.wav", at: 680, hit: "mg_shot_air+flak+single", impact: "hoellium_move.wav" },
    SC_CORRUPTOR: { launch: "baazoka_fire.wav", at: 680 }
};

function SC_spriteLaunch(s, id, direction, at, end)
{
    switch (id)
    {
    case "SC_RAVAGER": SC_flash(s, "sc_fx_volcan_eruption", 2, 23, at, 85); break;
    case "SC_HYDRALISK": SC_flash(s, "flak_shot", 26, 14 + direction * 6, at, 40); break;
    case "SC_SCOUT": SC_flash(s, "mg_shot_air", 32, 18 + direction * 6, at, 80); break;
    case "SC_REAVER": SC_travel(s, "sc_fx_plasma", 1, 81, 46, 34, direction, at, end - at, 55); break;
    case "SC_ARBITER": SC_travel(s, "sc_fx_dive", 1, 76, 81, 35, direction, 900, end - 900, 37); break;
    case "SC_PHOENIX": SC_travel(s, "sc_fx_dive", 5, 21, 10, 80, direction, at, end - at, 75); break;
    case "SC_CORRUPTOR":
    case "SC_MUTALISK": SC_travel(s, "sc_fx_hoellium_die+mask", 5, 29, 15, 80, direction, at, end - at, 94, true); break;
    }
}


// Both Viking forms use the same battle grid. Only the walker has river poses.
function SC_vikingBattle(base, stem, airborne)
{
    var animation = SC_fixedBattleArmy(base, "os");
    function layers(unit, key, load)
    {
        var name = stem + (airborne ? "" : BATTLEANIMATION_INFANTRY.getRiverString(unit)) + key;
        load(name + "+mask", GameEnums.Recoloring_Matrix);
        load(name, GameEnums.Recoloring_None);
    }
    function pose(sprite, unit, key, loops)
    {
        sprite.setUnitFrameDelay(0);
        layers(unit, key, function(name, mode) {
            sprite.loadSpriteV2(name, mode, 5, Qt.point(-10, 5), loops);
        });
        BATTLEANIMATION.loadSpotterOrCoMini(sprite, unit, false);
    }
    animation.loadStandingAnimation = function(s, u) { pose(s, u, "", -1); };
    animation.loadStandingFiredAnimation = animation.loadStandingAnimation;
    animation.hasMoveInAnimation = animation.hasDyingAnimation = function() { return true; };
    animation.getFireDurationMS = animation.getDyingDurationMS = function() { return 800; };
    animation.getMoveInDurationMS = function() { return 910; };
    animation.getStopDurationMS = function() { return 400; };
    animation.loadMoveInAnimation = function(s, u)
    {
        s.setUnitFrameDelay(0);
        layers(u, "+walk", function(name, mode) {
            s.loadMovingSpriteV2(name, mode, 5, Qt.point(-75, 5), Qt.point(65, 0), 600, false, 1, 1);
        });
        BATTLEANIMATION.loadSpotterOrCoMini(s, u, false);
    };
    animation.loadStopAnimation = function(s, u) { pose(s, u, "+stop", 1); };
    animation.loadFireAnimation = function(s, u, target)
    {
        var dir = BATTLEANIMATION.getRelativePosition(u, target);
        pose(s, u, dir > 0 ? "+fire+up" : dir < 0 ? "+fire+down" : "+fire", 1);
        if (airborne)
        {
            SC_flash(s, "medium_shot", 22, 6 + dir * 6, 100, 100);
            s.loadSound("missile_weapon_fire.wav", 1, 100);
        }
        else
        {
            for (var i = 1; i < 7; i++) { s.loadSound("mg_weapon_fire.wav", 1, i * 100, 1, true); }
        }
    };
    animation.loadDyingAnimation = function(s, u)
    {
        pose(s, u, s.getDyingEndHp() <= 0 ? "+dying" : "+hit", 1);
        s.loadDyingFadeOutAnimation(800);
    };
    return animation;
}

// The small 64x32 cells use the engine's squad layout. A 128x104 cell
// already contains the entire aircraft, including its weapon effects.
function SC_vehicleBattle(base, id, options)
{
    var animation = SC_fixedBattleArmy(base, "os");
    var stem = SC_UNIT_ARTWORK[id][0];
    var count = options.large ? 1 : 5;
    var x = options.large ? 0 : -10;
    var y = options.large ? 40 : 5;
    function pose(sprite, unit, key, loops)
    {
        var river = options.walker ? BATTLEANIMATION_INFANTRY.getRiverString(unit) : "";
        var name = stem + river + key;
        function layer(file, mode)
        {
            if (key === "+walk")
            {
                sprite.loadMovingSpriteV2(file, mode, count, Qt.point(x - 65, y), Qt.point(65, 0), 800, false, 1, 1);
            }
            else { sprite.loadSpriteV2(file, mode, count, Qt.point(x, y), loops); }
        }
        sprite.setUnitFrameDelay(0);
        layer(name + "+mask", GameEnums.Recoloring_Matrix);
        layer(name, GameEnums.Recoloring_None);
        BATTLEANIMATION.loadSpotterOrCoMini(sprite, unit, false);
    }
    animation.getMaxUnitCount = function() { return count; };
    animation.hasMoveInAnimation = animation.hasDyingAnimation = function() { return true; };
    animation.loadStandingAnimation = function(s, u) { pose(s, u, "", -1); };
    animation.loadStandingFiredAnimation = animation.loadStandingAnimation;
    animation.getMoveInDurationMS = function() { return 800; };
    animation.loadMoveInAnimation = function(s, u) { pose(s, u, "+walk", 1); };
    animation.getStopDurationMS = function() { return options.large ? 600 : 400; };
    animation.loadStopAnimation = function(s, u) { pose(s, u, "+stop", 1); };
    animation.getDyingDurationMS = function() { return options.defeat; };
    animation.loadDyingAnimation = function(s, u)
    {
        pose(s, u, s.getDyingEndHp() <= 0 ? "+dying" : "+hit", 1);
        s.loadDyingFadeOutAnimation(options.defeat);
    };
    function attack(target, weapon)
    {
        if (options.walker && (weapon === 1 || (target && target.getUnitType() === GameEnums.UnitType_Air)))
        {
            return "missile";
        }
        return options.weapon;
    }
    animation.getFireDurationMS = function(s, u, target, weapon)
    {
        var key = attack(target, weapon);
        return key === "yamato" ? 1600 : key === "guns" ? 1000 : key ? 1200 : 0;
    };
    animation.loadFireAnimation = function(s, u, target, weapon)
    {
        var key = attack(target, weapon);
        if (!key) { pose(s, u, "", -1); return; }
        if (key === "yamato")
        {
            pose(s, u, "+fire", 1);
            s.loadSound("oozium_move.wav", 1, 0);
            s.loadSound("blackcanon_shot.wav", 1, 800);
            return;
        }
        if (key === "missile") { pose(s, u, "+missile", 1); }
        else
        {
            var dir = BATTLEANIMATION.getRelativePosition(u, target);
            pose(s, u, dir > 0 ? "+fire+up" : dir < 0 ? "+fire+down" : "+fire", 1);
        }
        if (key === "guns")
        {
            for (var i = 1; i < 9; i += 2) { s.loadSound("mg_weapon_fire.wav", 1, i * 100, 1, true); }
        }
        else
        {
            if (id === "SC_BANSHEE")
            {
                SC_flash(s, "rocket_launch+1", 19, 1, 100, 100);
                SC_travel(s, "rocket_down", 5, 26, 10, 75, dir || -1, 100, 1100, 80);
            }
            s.loadSound("missile_weapon_fire.wav", 1, 100);
        }
    };
    // Replace the inherited bomber bomb drop and stock aircraft volleys.
    animation.loadImpactUnitOverlayAnimation = function(s) { s.loadColorOverlayForLastLoadedFrame("#969696", 300, 1, 0); };
    animation.getImpactDurationMS = function() { return id === "SC_GOLIATH" ? 700 : 400; };
    animation.loadImpactAnimation = function(s, u, target, weapon)
    {
        var key = attack(target, weapon);
        if (!key) { return; }
        if (key === "yamato")
        {
            SC_hit(s, "artillery_heavy_hit");
            s.loadSound("explosion+land.wav", 1, 0);
            return;
        }
        var hit = key === "guns" ? "mg_hit" : "rocket_hit";
        s.loadSprite(hit, false, s.getMaxUnitCount(), Qt.point(0, 20), 1, 1, 0, 0, true);
        if (id === "SC_GOLIATH")
        {
            for (var i = 0; i < 4; ++i) { s.loadSound("mg_impact.wav", 1, i * 200, 1, true); }
        }
        else { s.loadSound("impact_explosion.wav", 1, 0); }
    };
    return animation;
}

// Each one-shot carries its own tile so independent actions never share a callback target.
function SC_playVehiclePose(unit, map, key, frames, callback, ms)
{
    ms = ms || 100;
    if (!map.getCurrentViewPlayer || typeof GameAnimationFactory === "undefined") { return null; }
    var viewer = map.getCurrentViewPlayer();
    if (!viewer || unit.isStealthed(viewer)) { return null; }
    var effect = GameAnimationFactory.createAnimation(map, unit.getX(), unit.getY(), ms);
    if (!effect) { return null; }
    var id = unit.getUnitID();
    // Gameplay has already switched forms. Transition sheets belong to the starting form.
    var source = key === "+siege" ? "SC_SIEGE_TANK_TANK" : key === "+unsiege" ? "SC_SIEGE_TANK_SIEGE" : id;
    if (id === "SC_WARP_PRISM" && key === "+retract") { key = "+phase+retract"; }
    if (id === "SC_OVERSEER" && key === "+overlordCocoon") { source = "SC_OVERLORD"; key = "+morph"; }
    if (id === "SC_LURKER_BURROWED" && key === "+lurkerDig") { source = "SC_LURKER_UNBURROWED"; key = "+burrow"; }
    if (id === "SC_LURKER_UNBURROWED" && key === "+lurkerEmerge") { source = "SC_LURKER_BURROWED"; key = "+unburrow"; }
    var name = SC_UNIT_ARTWORK[source][0] + key;
    effect.writeDataInt32(unit.getX());
    effect.writeDataInt32(unit.getY());
    // Unit sprite loops run on the unscaled clock. The completion tween uses animation speed.
    // Both Lurker strips hold the destination on their last two cells. Restore during that hold.
    var wait = frames * ms;
    if ((key === "+burrow" && source === "SC_LURKER_UNBURROWED") ||
        (key === "+unburrow" && source === "SC_LURKER_BURROWED"))
    {
        var speed = typeof settings !== "undefined" && settings.getAnimationSpeed ? settings.getAnimationSpeed() : 1;
        if (speed > 0)
        {
            ms = Math.max(1, Math.round(ms / speed));
            wait = Math.round((frames - 0.75) * ms * speed);
        }
    }
    effect.addTweenWait(wait);
    effect.setEndOfAnimationCall(id, callback);
    unit.resetSprites();
    unit.loadSpriteV2(name + "+mask", GameEnums.Recoloring_Matrix, true, ms);
    unit.loadSpriteV2(name, GameEnums.Recoloring_None, true, ms);
    return effect;
}

function SC_restoreVehiclePose(effect, map, id)
{
    effect.seekBuffer();
    var unit = map.getTerrain(effect.readDataInt32(), effect.readDataInt32()).getUnit();
    if (unit && unit.getUnitID() === id) { unit.updateSprites(false); }
}

// Additional cues layer over the approved fixed and team-color sheets.
// Use the native casualty selector for squads so survivors keep their armor.
function SC_protossBattle(base, id, art)
{
    return SC_spriteBattle(base, id, art);
}

function SC_spriteBattle(base, id, art)
{
    var animation = SC_fixedBattleArmy(base, "os");
    var stem = SC_UNIT_ARTWORK[id][0];
    var count = art.single ? 1 : 5;
    var x = art.single ? 0 : -10;
    var y = art.height || 5;
    var cue = SC_spriteCues[id] || {};
    var fireMs = art.fireMs || (art.frames === 18 ? 85 : 100);
    function layers(s, u, draw)
    {
        var name = id === "SC_WARP_PRISM" && SC_isPrismPhased(u) ? stem + "+phase" : stem;
        name += (art.river ? BATTLEANIMATION_INFANTRY.getRiverString(u) : "");
        s.setUnitFrameDelay(0);
        draw(name, "+mask", GameEnums.Recoloring_Matrix);
        draw(name, "", GameEnums.Recoloring_None);
        BATTLEANIMATION.loadSpotterOrCoMini(s, u, false);
    }
    function pose(s, u, key, loops, ms)
    {
        layers(s, u, function(name, suffix, mode)
        {
            s.loadSpriteV2(name + key + suffix, mode, count, Qt.point(x, y), loops, 1, 0, 0, false, false, ms || 100);
        });
    }
    animation.getMaxUnitCount = function() { return count; };
    animation.hasMoveInAnimation = animation.hasDyingAnimation = function() { return true; };
    animation.getMoveInDurationMS = function() { return 800; };
    animation.getStopDurationMS = function() { return id === "SC_SENTRY" ? 800 : 400; };
    animation.loadMoveInAnimation = function(s, u)
    {
        layers(s, u, function(name, suffix, mode)
        {
            s.loadMovingSpriteV2(name + "+walk" + suffix, mode, count, Qt.point(x - 65, y),
                                 Qt.point(65, 0), 800, false, 1, 1, 0, 0, false, 100);
        });
    };
    animation.loadStopAnimation = function(s, u) { pose(s, u, "+stop", 1); };
    animation.loadStandingAnimation = function(s, u)
    {
        if (id !== "SC_TEMPEST") { pose(s, u, "", -1); return; }
        // Form the orb on entering a fresh ready state. Never re-form it in
        // the fired idle while the opponent is taking damage or responding.
        layers(s, u, function(name, suffix, mode)
        {
            s.loadSpriteV2(name + "+recharge" + suffix, mode, count, Qt.point(x, y), 1, 1, 0, 0, false, true, 100);
            s.loadSpriteV2(name + suffix, mode, count, Qt.point(x, y), -1, 1, 0, 400, false, false, 100);
        });
    };
    animation.loadStandingFiredAnimation = function(s, u)
    {
        if (art.consumed) { return; }
        pose(s, u, id === "SC_TEMPEST" ? "+fired" : "", -1);
    };
    animation.getFireDurationMS = function() { return art.frames * fireMs; };
    animation.getFiredDurationMS = function() { return -1; };
    animation.loadFireAnimation = function(s, u, target)
    {
        if (!art.frames) { pose(s, u, "", -1); return; }
        var direction = BATTLEANIMATION.getRelativePosition(u, target);
        pose(s, u, direction > 0 ? "+fire+up" : direction < 0 ? "+fire+down" : "+fire", 1, fireMs);
        var frames = art.cues || [Math.floor(art.frames / 2)];
        var times = cue.at !== undefined ? [cue.at] : frames.map(function(frame) { return frame * fireMs; });
        times.forEach(function(at) {
            s.loadSound(cue.launch || art.sound || "laserFire.wav", 1, at);
            SC_spriteLaunch(s, id, direction, at, art.frames * fireMs);
        });
        if (cue.travel) { s.loadSound(cue.travel, 1, 12 * fireMs); }
    };
    animation.getImpactDurationMS = function() { return 400; };
    animation.loadImpactUnitOverlayAnimation = function(s) { s.loadColorOverlayForLastLoadedFrame("#89dcff", 250, 1, 0); };
    animation.loadImpactAnimation = function(s)
    {
        if (!art.frames) { return; }
        if (cue.hit) { SC_hit(s, cue.hit); }
        if (cue.shake) { s.addBattleViewScreenshake(8, 0.95, 400, 0); }
        if (cue.impact !== null) { s.loadSound(cue.impact || "impact_explosion.wav", 1, 0); }
    };
    function losses(s)
    {
        return s.getUnitCount(count, Math.ceil(s.getDyingStartHp())) > s.getUnitCount(count, Math.ceil(s.getDyingEndHp()));
    }
    animation.getDyingDurationMS = function(s)
    {
        return losses(s) ? (art.defeat || 1200) : (id === "SC_SENTRY" || id === "SC_HIGH_TEMPLAR" ? 800 : 600);
    };
    animation.loadDyingAnimation = function(s, u)
    {
        if (!losses(s)) { pose(s, u, "+hit", 1); return; }
        if (count === 1 || s.getDyingEndHp() <= 0) { pose(s, u, "+dying", 1); return; }
        layers(s, u, function(name, suffix, mode)
        {
            s.loadDyingMovingSprite(name + suffix, name + "+dying" + suffix, mode,
                                    Qt.point(x, y), Qt.point(0, 0), 0, 0, 0, 0, count);
        });
    };
    return animation;
}

// Defer only the artwork until the native walking animation releases the unit.
// Store coordinates on that walk so two simultaneous casts stay independent.
function SC_castArtwork(unit, map, walking, key, frames, ms)
{
    if (!map.getCurrentViewPlayer || typeof GameAnimationFactory === "undefined") { return; }
    if (walking)
    {
        walking.writeDataInt32(unit.getX());
        walking.writeDataInt32(unit.getY());
        walking.setEndOfAnimationCall(unit.getUnitID(), key);
    }
    else { SC_playVehiclePose(unit, map, "+" + key, frames, "restoreArtwork", ms); }
}

function SC_bindCast(script, id, key, frames, ms)
{
    script[key] = function(walk, map)
    {
        walk.seekBuffer();
        var unit = map.getTerrain(walk.readDataInt32(), walk.readDataInt32()).getUnit();
        if (unit && unit.getUnitID() === id) { SC_castArtwork(unit, map, null, key, frames, ms); }
    };
    script.restoreArtwork = function(effect, map) { SC_restoreVehiclePose(effect, map, id); };
}
