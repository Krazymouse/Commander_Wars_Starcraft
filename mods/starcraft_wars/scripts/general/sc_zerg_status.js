var SC_FUNGAL = "sc_fungal";
var SC_FUNGAL_CASTER = "sc_fungal_caster";
var SC_FUNGAL_FUEL = "sc_fungal_fuel";
var SC_CLOUD = "sc_blinding_cloud";
var SC_WAVE = "sc_immobilization_wave";
var SC_NEURAL = "sc_neural_original_owner";
var SC_CONTAMINATE = "sc_contaminated_owner";
var SC_BROODLING_SPAWN = "sc_broodling_spawn";
var SC_CREEP = "sc_malignant_creep";

function SC_zergState(piece, key)
{
    var value = piece.getVariables().getVariable(key);
    return value ? value.readDataInt32() : 0;
}

function SC_setZergState(piece, key, value)
{
    if (value) { piece.getVariables().createVariable(key).writeDataInt32(value); }
    else { piece.getVariables().deleteVariable(key); }
}

function SC_setZergUnitStatus(unit, key, value, map)
{
    SC_setZergState(unit, key, value);
    unit.unloadIconAndDuration(key);
    if (value)
    {
        unit.loadIcon(key, map.getImageSize() / 2, map.getImageSize() / 2,
            9999, unit.getOwner().getPlayerID());
    }
}

function SC_refreshZergIcons(unit, map)
{
    [SC_FUNGAL, SC_CLOUD, SC_WAVE, SC_NEURAL].forEach(function(key)
    {
        var value = SC_zergState(unit, key);
        if (value) { SC_setZergUnitStatus(unit, key, value, map); }
    });
}

function SC_zergEachTile(map, visit)
{
    for (var y = 0; y < map.getMapHeight(); ++y)
    {
        for (var x = 0; x < map.getMapWidth(); ++x)
        {
            visit(map.getTerrain(x, y), x, y);
        }
    }
}

function SC_zergDamage(unit)
{
    if (!SC_isJumpingIn(unit) && !SC_blockHit(unit) && unit.getHp() > 1) { unit.setHp(Math.max(1, unit.getHp() - 1)); }
}

function SC_isContaminated(building)
{
    return !!building && building.getOwner() &&
        SC_zergState(building, SC_CONTAMINATE) === building.getOwner().getPlayerID() + 1;
}

// Evaluate the four neighbours once, at the same time as property creep.
function SC_nextToOverlord(unit, map)
{
    var x = unit.getX(), y = unit.getY();
    function generator(tx, ty)
    {
        if (!map.onMap(tx, ty)) { return false; }
        var other = map.getTerrain(tx, ty).getUnit();
        return other && other.getUnitID() === "SC_OVERLORD" && SC_isFriendly(unit, other);
    }
    return generator(x - 1, y) || generator(x + 1, y) || generator(x, y - 1) || generator(x, y + 1);
}

function SC_fungalCap(unit)
{
    // Native movement is capped by available fuel, independent of additive movement modifiers.
    // Retain the actual fuel separately and restore it when the affected turn ends.
    var fuel = unit.getFuel();
    if (!SC_zergState(unit, SC_FUNGAL_FUEL)) { SC_setZergState(unit, SC_FUNGAL_FUEL, fuel + 1); }
    unit.setFuel(Math.min(fuel, 1));
}

function SC_zergLeaveTurn(unit, outgoing, map)
{
    if (unit.getOwner() === outgoing)
    {
        if (SC_zergState(unit, SC_FUNGAL) === 2)
        {
            var stored = SC_zergState(unit, SC_FUNGAL_FUEL);
            if (stored)
            {
                unit.setFuel(Math.max(0, stored - 1 - (stored > 1 && unit.getFuel() === 0 ? 1 : 0)));
            }
            SC_setZergUnitStatus(unit, SC_FUNGAL, 0, map);
            SC_setZergState(unit, SC_FUNGAL_CASTER, 0);
            SC_setZergState(unit, SC_FUNGAL_FUEL, 0);
        }
        if (SC_zergState(unit, SC_CLOUD) === 2) { SC_setZergUnitStatus(unit, SC_CLOUD, 0, map); }
        var original = SC_zergState(unit, SC_NEURAL);
        if (original)
        {
            unit.setOwner(map.getPlayer(original - 1));
            SC_setZergUnitStatus(unit, SC_NEURAL, 0, map);
        }
    }
    for (var i = 0; i < unit.getLoadedUnitCount(); ++i)
    {
        SC_zergLeaveTurn(unit.getLoadedUnit(i), outgoing, map);
    }
}

function SC_zergEnterTurn(unit, incoming, map)
{
    if (unit.getOwner() === incoming)
    {
        if (SC_zergState(unit, SC_FUNGAL) === 1)
        {
            SC_setZergState(unit, SC_FUNGAL, 2);
            var caster = map.getPlayer(SC_zergState(unit, SC_FUNGAL_CASTER) - 1);
            if (!caster || !SC_researchCommander(caster, "CO_SC_KERRIGAN") ||
                !map.getGameRules().getEnableDayToDayCoAbilities())
            {
                SC_fungalCap(unit);
            }
        }
        if (SC_zergState(unit, SC_CLOUD) === 1) { SC_setZergState(unit, SC_CLOUD, 2); }
    }
    if (SC_zergState(unit, SC_WAVE) === incoming.getPlayerID() + 1) { SC_setZergUnitStatus(unit, SC_WAVE, 0, map); }
    for (var i = 0; i < unit.getLoadedUnitCount(); ++i)
    {
        SC_zergEnterTurn(unit.getLoadedUnit(i), incoming, map);
    }
}

function SC_limitZergAction(actionScript, valid)
{
    var canPerform = actionScript.canBePerformed;
    var perform = actionScript.perform;
    actionScript.canBePerformed = function(action, map)
    {
        return valid(action, map) && canPerform.call(this, action, map);
    };
    actionScript.perform = function(action, map)
    {
        if (valid(action, map)) { perform.call(this, action, map); }
    };
}

function SC_installCloudWeaponHooks(map)
{
    map.getAllUnitIDs().forEach(function(id)
    {
        var script = Global[id];
        if (!script || Object.prototype.hasOwnProperty.call(script, "scCloudWeaponHook")) { return; }
        var canUse = script.canUseWeapon;
        script.canUseWeapon = function(unit)
        {
            return !SC_zergState(unit, SC_CLOUD) && (!canUse || canUse.apply(this, arguments));
        };
        script.scCloudWeaponHook = true;
    });
}

function SC_keepBorrowedUnitsInVictoryCount(victoryRule, threshold)
{
    var check = victoryRule.checkDefeat;
    victoryRule.checkDefeat = function(rule, player, map)
    {
        var result = check.call(this, rule, player, map);
        if (result !== GameEnums.DefeatType_Defeated) { return result; }
        var owner = player.getPlayerID() + 1;
        var ignoreMines = victoryRule.getRuleValue(rule, 1, map);
        var borrowed = 0;
        SC_zergEachTile(map, function(terrain)
        {
            var unit = terrain.getUnit();
            if (unit && unit.getHp() > 0 && SC_zergState(unit, SC_NEURAL) === owner &&
                (!ignoreMines || unit.getUnitID() !== "WATERMINE"))
            {
                borrowed += 1;
            }
        });
        var count = player.getUnitCount() - (ignoreMines ? player.getUnitCount("WATERMINE") : 0);
        return borrowed && count + borrowed >= threshold(rule, map) ? GameEnums.DefeatType_Alive : result;
    };
}

function SC_installZergHooks()
{
    if (typeof ACTION_NEXT_PLAYER === "undefined" || ACTION_NEXT_PLAYER.scZergHooks) { return; }
    SC_installStasisTurnHook();
    var next = ACTION_NEXT_PLAYER.perform;
    ACTION_NEXT_PLAYER.perform = function(action, map)
    {
        var outgoing = map.getCurrentPlayer();
        SC_zergEachTile(map, function(terrain)
        {
            var unit = terrain.getUnit();
            var building = terrain.getBuilding();
            if (unit) { SC_zergLeaveTurn(unit, outgoing, map); }
            if (building && SC_zergState(building, SC_CONTAMINATE) === outgoing.getPlayerID() + 1)
            {
                SC_setZergState(building, SC_CONTAMINATE, 0);
            }
        });
        next.call(this, action, map);
        var incoming = map.getCurrentPlayer();
        SC_zergEachTile(map, function(terrain)
        {
            var unit = terrain.getUnit();
            if (unit) { SC_zergEnterTurn(unit, incoming, map); }
        });
    };
    ACTION_NEXT_PLAYER.scZergHooks = true;

    // A temporary owner change must not permanently defeat the original owner.
    // Preserve ordinary HQ/property victory and the native count thresholds.
    SC_keepBorrowedUnitsInVictoryCount(VICTORYRULE_NOUNITS, function() { return 1; });
    SC_keepBorrowedUnitsInVictoryCount(VICTORYRULE_UNITSDOMINATION, function(rule, map)
    {
        return VICTORYRULE_UNITSDOMINATION.getRuleValue(rule, 0, map);
    });

    var tireMovement = MOVE_TIRE_B.getMovementpoints;
    MOVE_TIRE_B.getMovementpoints = function(terrain, unit)
    {
        if (unit && SC_zergState(unit, SC_BROODLING_SPAWN)) { return -1; }
        return tireMovement.apply(this, arguments);
    };

    var counter = ACTION_FIRE.calcDefenderWeaponDamage;
    ACTION_FIRE.calcDefenderWeaponDamage = function(action, attacker, damage, position, defender,
                                                     x, y, taken, luck, result)
    {
        if (attacker.getUnitID() === "SC_BANELING" || defender.getUnitID() === "SC_BANELING" ||
            SC_zergState(defender, SC_CLOUD) || SC_zergState(defender, SC_WAVE))
        {
            return result;
        }
        return counter.apply(this, arguments);
    };
    var forecast = ACTION_FIRE.calcAttackerWeaponDamage;
    ACTION_FIRE.calcAttackerWeaponDamage = function(action, attacker, damage, position, defender,
                                                     x, y, taken, luck, result)
    {
        return SC_zergState(attacker, SC_CLOUD) ? result : forecast.apply(this, arguments);
    };
    var postBattle = ACTION_FIRE.performPostUnitAnimation;
    ACTION_FIRE.performPostUnitAnimation = function(animation, map)
    {
        var attacker = ACTION_FIRE.postUnitAnimationAttacker;
        var sacrifice = attacker && attacker.getUnitID() === "SC_BANELING" && attacker.getHp() > 0;
        postBattle.call(this, animation, map);
        if (sacrifice) { attacker.killUnit(); }
    };

    // Terrain combat has its own completion callback, separate from unit casualties.
    var finishTerrain = ACTION_FIRE.performPostBuildingAnimation;
    ACTION_FIRE.performPostBuildingAnimation = function(animation, map)
    {
        var terrain = ACTION_FIRE.postBuildingAnimationTerrain;
        var action = ACTION_FIRE.postAnimationAction;
        var attacker = null;
        if (terrain && terrain.getID() === "METEOR" && action)
        {
            var pos = action.getActionTarget();
            attacker = map.getTerrain(pos.x, pos.y).getUnit();
        }
        finishTerrain.call(this, animation, map);
        if (attacker && attacker.getUnitID() === "SC_BANELING" && attacker.getHp() > 0)
        {
            attacker.killUnit();
        }
    };

    function mayFire(action)
    {
        var unit = action.getTargetUnit();
        return !!unit && !SC_zergState(unit, SC_CLOUD);
    }
    SC_limitZergAction(ACTION_FIRE, mayFire);
    SC_limitZergAction(ACTION_SC_DETONATE, mayFire);
    SC_limitZergAction(ACTION_BUILD_UNITS, function(action)
    {
        return !SC_isContaminated(action.getTargetBuilding());
    });
    var finishCapture = ACTION_CAPTURE.performPostAnimation;
    ACTION_CAPTURE.performPostAnimation = function(animation, map)
    {
        var building = ACTION_CAPTURE.postAnimationBuilding;
        var marked = building && SC_zergState(building, SC_CONTAMINATE);
        var owner = marked && building.getOwner();
        finishCapture.call(this, animation, map);
        if (marked && owner !== building.getOwner())
        {
            SC_setZergState(building, SC_CONTAMINATE, 0);
        }
    };
    // Keep native property type/owner checks and refill amounts. Even a zero-HP
    // UNIT.repairUnit call rounds fractional HP, so bypass it for Malignant Creep.
    var repair = BUILDING.repairUnit;
    BUILDING.repairUnit = function(unit, x, y, map, health, fuel, ammo1, ammo2)
    {
        if (map.getGameRules().getEnableDayToDayCoAbilities() &&
            SC_researchCommander(unit.getOwner(), "CO_SC_KERRIGAN"))
        {
            var rule = map.getGameRules().getGameRule("GAMERULE_REFILL_MATERIAL");
            unit.refill(rule == null, fuel, ammo1, ammo2);
            return;
        }
        return repair.apply(this, arguments);
    };
    var replenish = BUILDING.replenishUnit;
    BUILDING.replenishUnit = function(building, map, health, fuel, ammo1, ammo2, always)
    {
        return replenish.call(this, building, map, SC_isContaminated(building) ? 0 : health,
            fuel, ammo1, ammo2, always);
    };
    function ownLogistics(action)
    {
        var source = action.getTargetUnit();
        var target = action.getMovementTarget();
        return !!source && !SC_zergState(source, SC_NEURAL) && (!target || !SC_zergState(target, SC_NEURAL));
    }
    SC_limitZergAction(ACTION_JOIN, ownLogistics);
    var loadEligibility = ACTION_LOAD.canBePerformed;
    SC_limitZergAction(ACTION_LOAD, function(action, map)
    {
        if (!ownLogistics(action)) { return false; }
        var carrier = action.getMovementTarget();
        if (!carrier || (carrier.getUnitID() !== "SC_OVERLORD" && SC_NYDUS_IDS.indexOf(carrier.getUnitID()) < 0))
        {
            return true;
        }
        return action.getTargetUnit().getLoadedUnitCount() === 0 && loadEligibility.call(ACTION_LOAD, action, map);
    });
    SC_installNydusLoadHook();
}
