var CO_SC_RAYNOR = Object.create(CO);
CO_SC_RAYNOR.gainPowerstar = function() { SC_gainPowerstar.apply(null, arguments); };


CO_SC_RAYNOR.init = function(co)
{
    co.setPowerStars(3);
    co.setSuperpowerStars(1);
};

CO_SC_RAYNOR.getName = function()
{
    return qsTr("Raynor");
};

CO_SC_RAYNOR.getCOArmy = function()
{
    return arguments.length ? "OS" : SC_COMMANDER_CATEGORY;
};

CO_SC_RAYNOR.loadCOMusic = function(co, map)
{
    SC_loadCommanderMusic(co, "raynor", 1200, 1500);
};

CO_SC_RAYNOR.getCODescription = function()
{
    return qsTr("Lucky Cowboy: Owned units gain +10 luck when global day-to-day abilities are enabled.");
};

// Match Nell's global day-to-day luck bonus, without importing her CO zone or powers.
CO_SC_RAYNOR.getBonusLuck = function(co, unit, posX, posY, map)
{
    if (!unit || unit.getOwner() !== co.getOwner() || !CO.isActive(co))
    {
        return 0;
    }
    if (map && (!map.getGameRules().getEnableDayToDayCoAbilities() ||
                !map.getGameRules().getCoGlobalD2D()))
    {
        return 0;
    }
    return 10;
};

CO_SC_RAYNOR.getPowerName = function()
{
    return qsTr("Orbital Command");
};

CO_SC_RAYNOR.getSuperPowerName = function()
{
    return qsTr("Stimpack");
};

CO_SC_RAYNOR.getSuperPowerDescription = function()
{
    return qsTr("Owned Marines, Firebats and Marauders above 2 HP lose 2 HP and can act again. Units in cargo or active Stasis are skipped for reactivation. Owned Marines, Firebats, Marauders, Ghosts and Reapers gain +30 firepower; other owned units gain +10 firepower. All owned units gain +10 defense until Raynor’s next turn.");
};

CO_SC_RAYNOR.getPowerDescription = function()
{
    return qsTr("Deploy a ready Marine on each empty Factory with an owner, subject to the unit limit. Gain 1,000 funds per deployment. Reveal the map and stealth until this turn ends. Owned units gain +10 firepower and +10 defense until Raynor’s next turn.");
};

CO_SC_RAYNOR.getPowerSentences = function()
{
    return [qsTr("Move out!")];
};

CO_SC_RAYNOR.getOffensiveBonus = function(co, attacker)
{
    var bonus = SC_getPowerCombatBonus(co, attacker);
    if (bonus && (co.getPowerMode() === GameEnums.PowerMode_Superpower ||
        co.getPowerMode() === GameEnums.PowerMode_Tagpower) &&
        ["SC_MARINE", "SC_FIREBAT", "SC_MARAUDER", "SC_GHOST", "SC_REAPER"].indexOf(attacker.getUnitID()) >= 0)
    {
        bonus += 20;
    }
    return bonus + (SC_coResearch(co, attacker, "MERCENARY") ? 15 : 0);
};

CO_SC_RAYNOR.getDeffensiveBonus = function(co, attacker, atkPosX, atkPosY, defender)
{
    return SC_getPowerCombatBonus(co, defender);
};

CO_SC_RAYNOR.activateSuperpower = function(co, powerMode, map)
{
    var owner = co.getOwner();
    var eligible = ["SC_MARINE", "SC_FIREBAT", "SC_MARAUDER"];
    for (var y = 0; y < map.getMapHeight(); ++y)
    {
        for (var x = 0; x < map.getMapWidth(); ++x)
        {
            var unit = map.getTerrain(x, y).getUnit();
            if (unit && unit.getOwner() === owner && eligible.indexOf(unit.getUnitID()) >= 0 &&
                !SC_isInStasis(unit) && unit.getHp() > 2)
            {
                unit.setHp(unit.getHp() - 2);
                unit.setHasMoved(false);
            }
        }
    }
    new DIALOG_ANIMATION_BUILDER(co, powerMode, map).displayAnimation();
};

CO_SC_RAYNOR.activatePower = function(co, map)
{
    var owner = co.getOwner();
    var deployed = 0;
    // A stable tile order also decides which Factories receive the last units at the native unit cap.
    for (var y = 0; y < map.getMapHeight(); ++y)
    {
        for (var x = 0; x < map.getMapWidth(); ++x)
        {
            var terrain = map.getTerrain(x, y);
            owner.addVisionField(x, y, 1, true);
            var building = terrain.getBuilding();
            if (building && building.getBuildingID() === "FACTORY" && building.getOwner() && !terrain.getUnit())
            {
                var marine = map.spawnUnit(x, y, "SC_MARINE", owner, 0);
                if (marine)
                {
                    marine.setHasMoved(false);
                    ++deployed;
                }
            }
        }
    }
    if (deployed > 0)
    {
        owner.addFunds(1000 * deployed);
    }
    new DIALOG_ANIMATION_BUILDER(co, GameEnums.PowerMode_Power, map).displayAnimation();
};

CO_SC_RAYNOR.getAdditionalBuildingActions = SC_researchBuildingActions;

CO_SC_RAYNOR.getFirerangeModifier = function(co, unit)
{
    if (unit.getUnitID() === "SC_GOLIATH" && unit.getOwner() === co.getOwner() &&
        SC_researchCommander(co.getOwner(), "CO_SC_RAYNOR") === co)
    {
        // Older saves restore the former base range of three after unit init.
        return 2 - unit.getBaseMaxRange() + (SC_unitResearch(unit, "ARES") ? 1 : 0);
    }
    return 0;
};

CO_SC_RAYNOR.getCOUnits = function(co, building)
{
    return SC_getProductionChanges(building, {
        FACTORY: ["SC_MARINE", "SC_FIREBAT", "SC_VULTURE", "SC_MEDIC", "SC_REAPER", "SC_MARAUDER",
                  "SC_GOLIATH", "SC_SIEGE_TANK_TANK", "SC_GHOST"],
        AIRPORT: ["SC_MEDIVAC", "SC_BANSHEE", "SC_VIKING_FIGHTER", "SC_BATTLECRUISER"]
    });
};
