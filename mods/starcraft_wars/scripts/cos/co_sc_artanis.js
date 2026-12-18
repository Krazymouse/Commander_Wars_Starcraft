var CO_SC_ARTANIS = Object.create(CO);
CO_SC_ARTANIS.gainPowerstar = function() { SC_gainPowerstar.apply(null, arguments); };


CO_SC_ARTANIS.init = function(co)
{
    co.setPowerStars(4);
    co.setSuperpowerStars(3);
};

CO_SC_ARTANIS.getName = function()
{
    return qsTr("Artanis");
};

CO_SC_ARTANIS.getCOArmy = function()
{
    return arguments.length ? "BM" : SC_COMMANDER_CATEGORY;
};

CO_SC_ARTANIS.loadCOMusic = function(co, map)
{
    SC_loadCommanderMusic(co, "artanis", 1500, 1200);
};

CO_SC_ARTANIS.getCODescription = function()
{
    return qsTr("Guardian Shield: Owned units at 4 HP or below gain +10 defense.");
};

CO_SC_ARTANIS.buildedUnit = function(co, unit)
{
    if (unit.getOwner() === co.getOwner())
    {
        SC_researchProduced(unit);
        var map = co.getMap();
        // The native power mode remains active on other players' turns for combat bonuses.
        if (map && map.getCurrentPlayer() === co.getOwner() &&
            co.getPowerMode() !== GameEnums.PowerMode_Off && CO.isActive(co))
        {
            unit.setHasMoved(false);
        }
    }
};

CO_SC_ARTANIS.getAdditionalBuildingActions = SC_researchBuildingActions;

CO_SC_ARTANIS.getMovementpointModifier = function(co, unit)
{
    return SC_coResearch(co, unit, "CHARGE") ? 1 : 0;
};

CO_SC_ARTANIS.getVisionrangeModifier = function(co, unit)
{
    return SC_coResearch(co, unit, "APIAL") ? 2 : 0;
};

CO_SC_ARTANIS.getFirerangeModifier = function(co, unit)
{
    return SC_coResearch(co, unit, "SINGULARITY") ? 1 : 0;
};

CO_SC_ARTANIS.getDeffensiveReduction = function(co, attacker, ax, ay, defender, dx, dy,
                                                isAttacker, action, luckMode, map)
{
    if (!isAttacker && defender && SC_coResearch(co, attacker, "TECTONIC"))
    {
        var rules = map.getGameRules();
        var terrain = defender.getTerrainDefense(dx, dy) * rules.getTerrainDefense();
        var scale = rules.getHpDefenseReduction() ? defender.getHpRounded() / 10 : 1;
        // Preserve the native truncation even if HP scaling leaves a fraction.
        // Subtracting floor + ceil puts +terrain and -terrain in the same integer interval.
        var contribution = terrain * scale;
        return Math.floor(contribution) + Math.ceil(contribution);
    }
    return 0;
};

CO_SC_ARTANIS.getPowerName = function()
{
    return qsTr("Swift Retribution");
};

CO_SC_ARTANIS.getSuperPowerName = function()
{
    return qsTr("Orbital Strikes");
};

CO_SC_ARTANIS.getPowerDescription = function()
{
    return qsTr("Units purchased at Factories, Airports or through Warp In after activation are ready to act this turn. The Warp Prism still spends its action. Owned units gain +10 firepower and +10 defense until Artanis’s next turn.");
};

CO_SC_ARTANIS.getSuperPowerDescription = function()
{
    return qsTr("Launch three automatically targeted strikes. Each deals 3 nonlethal HP damage in a five-tile cross, including to friendly and hidden units. Swift Retribution readies units purchased after activation this turn. Owned units gain +10 firepower and +10 defense until Artanis’s next turn.");
};

CO_SC_ARTANIS.getPowerSentences = function()
{
    return [qsTr("For Aiur!")];
};

CO_SC_ARTANIS.getOffensiveBonus = function(co, attacker)
{
    return SC_getPowerCombatBonus(co, attacker) + (SC_coResearch(co, attacker, "ANION") ? 20 : 0);
};

CO_SC_ARTANIS.getDeffensiveBonus = function(co, attacker, atkPosX, atkPosY, defender)
{
    var bonus = SC_getPowerCombatBonus(co, defender);

    if (defender && defender.getOwner() === co.getOwner() && defender.getHp() <= 4 &&
        CO.isActive(co) && co.getMap() && co.getMap().getGameRules().getEnableDayToDayCoAbilities())
    {
        bonus += 10;
    }
    return bonus;
};

CO_SC_ARTANIS.activatePower = function(co, map)
{
    new DIALOG_ANIMATION_BUILDER(co, GameEnums.PowerMode_Power, map).displayAnimation();
};

CO_SC_ARTANIS.activateSuperpower = function(co, powerMode, map)
{
    var owner = co.getOwner();
    var modes = [GameEnums.RocketTarget_HpLowMoney, GameEnums.RocketTarget_HpHighMoney, GameEnums.RocketTarget_Money];
    // Use the action’s seeded native RNG and choose all centers from the same pre-impact state.
    var centers = modes.map(function(mode) { return owner.getRockettarget(1, 3, 1.2, mode); });
    var dialog = new DIALOG_ANIMATION_BUILDER(co, powerMode, map);
    var parent = dialog;
    for (var i = 0; i < centers.length; ++i)
    {
        var center = centers[i];
        if (center && map.onMap(center.x, center.y))
        {
            SC_damageCross(map, center, 3);
            var missile = new MISSILE_ANIMATION_BUILDER(center.x, center.y, map);
            parent.queueAnimationBuilder(missile);
            parent = missile;
        }
    }
    dialog.displayAnimation();
};

CO_SC_ARTANIS.getCOUnits = function(co, building)
{
    return SC_getProductionChanges(building, {
        FACTORY: SC_PROTOSS_GROUND_ROSTER,
        AIRPORT: ["SC_WARP_PRISM", "SC_PHOENIX", "SC_SCOUT", "SC_ARBITER", "SC_TEMPEST"]
    });
};
