var CO_SC_KERRIGAN = Object.create(CO);
CO_SC_KERRIGAN.gainPowerstar = function() { SC_gainPowerstar.apply(null, arguments); };


CO_SC_KERRIGAN.init = function(co)
{
    co.setPowerStars(2);
    co.setSuperpowerStars(3);
    SC_installZergHooks();
    if (co.getMap && co.getMap()) { SC_installCloudWeaponHooks(co.getMap()); }
};
CO_SC_KERRIGAN.getName = function() { return qsTr("Kerrigan"); };
CO_SC_KERRIGAN.getCOArmy = function()
{
    return arguments.length ? "BH" : SC_COMMANDER_CATEGORY;
};
CO_SC_KERRIGAN.loadCOMusic = function(co, map)
{
    SC_loadCommanderMusic(co, "kerrigan", 1500, 1500);
};
CO_SC_KERRIGAN.getCODescription = function()
{
    return qsTr("Malignant Creep grants mobile ground units +1 movement if they start the turn on a friendly property or directly above, below, left or right of a friendly Overlord. This bonus does not stack. Units on friendly properties recover up to 3 HP for free instead of paid repairs.");
};
CO_SC_KERRIGAN.getAdditionalBuildingActions = SC_researchBuildingActions;
CO_SC_KERRIGAN.getCOUnits = function(co, building)
{
    return SC_getProductionChanges(building, {
        FACTORY: ["SC_ZERGLING", "SC_OVERLORD", "SC_ROACH", "SC_QUEEN", "SC_HYDRALISK", "SC_INFESTOR", "SC_ULTRALISK"],
        AIRPORT: ["SC_MUTALISK", "SC_VIPER", "SC_CORRUPTOR"]
    });
};
CO_SC_KERRIGAN.startOfTurn = function(co, map)
{
    var own = co.getOwner();
    if (SC_researchCommander(own, "CO_SC_KERRIGAN") !== co) { return; }
    var units = map.getUnits(own);
    var enabled = map.getGameRules().getEnableDayToDayCoAbilities();
    for (var i = 0; i < units.size(); ++i)
    {
        var unit = units.at(i);
        var building = unit.getTerrain().getBuilding();
        var owner = building && building.getOwner();
        var property = owner && (owner === own || own.isAlly(owner));
        var covered = SC_zergGround(unit) && (property || SC_nextToOverlord(unit, map));
        SC_setZergState(unit, SC_CREEP, covered ? own.getPlayerID() + 1 : 0);
        if (enabled && property && !SC_isContaminated(building) && unit.getHp() > 0 && unit.getHp() < 10)
        {
            unit.setHp(Math.min(10, unit.getHp() + 3));
        }
    }
};
CO_SC_KERRIGAN.getMovementpointModifier = function(co, unit, x, y, map)
{
    if (!unit || co.getOwner() !== unit.getOwner()) { return 0; }
    var bonus = SC_coResearch(co, unit, "GLIAL") || SC_coResearch(co, unit, "MUSCULAR") ? 1 : 0;
    if (SC_coResearch(co, unit, "METABOLIC") || SC_coResearch(co, unit, "PNEUMATIZED")) { bonus += 2; }
    if (map.getGameRules().getEnableDayToDayCoAbilities() && SC_zergGround(unit) &&
        SC_zergState(unit, SC_CREEP) === co.getOwner().getPlayerID() + 1 &&
        SC_researchCommander(unit.getOwner(), "CO_SC_KERRIGAN") === co)
    {
        bonus += 1;
    }
    return bonus;
};
var SC_calculatingFungalMovement = false;
CO_SC_KERRIGAN.getOtherMovementpointModifier = function(co, unit, x, y)
{
    var owner = co.getOwner();
    if (!unit || SC_calculatingFungalMovement || SC_zergState(unit, SC_FUNGAL) !== 2 ||
        SC_zergState(unit, SC_FUNGAL_CASTER) !== owner.getPlayerID() + 1 ||
        SC_researchCommander(owner, "CO_SC_KERRIGAN") !== co)
    {
        return 0;
    }
    // Sample the native movement modifiers with this adjustment disabled on the nested query.
    SC_calculatingFungalMovement = true;
    try
    {
        var movement = unit.getBaseMovementPoints() + unit.getBonusMovementpoints(Qt.point(x, y));
        return -Math.max(0, movement - 1);
    }
    finally { SC_calculatingFungalMovement = false; }
};
CO_SC_KERRIGAN.getFirerangeModifier = function(co, unit)
{
    return SC_coResearch(co, unit, "GROOVED") || SC_coResearch(co, unit, "SEISMIC") ? 1 : 0;
};
CO_SC_KERRIGAN.getIncomeReduction = function(co, building, income)
{
    return SC_isContaminated(building) ? income : 0;
};
CO_SC_KERRIGAN.getPowerName = function() { return qsTr("Nydus Network"); };
CO_SC_KERRIGAN.getPowerDescription = function()
{
    return qsTr("Create or recharge a Nydus Network. The Network spends 200 energy to spawn one Worm. Ground units can enter and emerge immediately next to another owned Nydus structure. Only the passenger spends its action. Gain +10 firepower and defence.");
};
CO_SC_KERRIGAN.getSuperPowerName = function() { return qsTr("Immobilization Wave"); };
CO_SC_KERRIGAN.getSuperPowerDescription = function()
{
    return qsTr("Deal 1 nonlethal HP to all enemy ground and air units and prevent their counterattacks until your next turn. Fully recharge your existing Nydus Network without restoring its action. Gain +10 firepower and defence.");
};
CO_SC_KERRIGAN.getPowerSentences = function() { return [qsTr("The Swarm endures.")]; };
CO_SC_KERRIGAN.getOffensiveBonus = function(co, attacker)
{
    return SC_getPowerCombatBonus(co, attacker);
};
CO_SC_KERRIGAN.getDeffensiveBonus = function(co, attacker, x, y, defender)
{
    return SC_getPowerCombatBonus(co, defender);
};
CO_SC_KERRIGAN.activatePower = function(co, map)
{
    var owner = co.getOwner();
    var units = map.getUnits(owner);
    var network = null;
    for (var i = 0; i < units.size(); ++i)
    {
        var unit = units.at(i);
        if (unit.getUnitID() === "SC_NYDUS_NETWORK") { network = unit; break; }
    }
    if (network) { SC_setEnergy(network, SC_ENERGY_MAX); }
    else
    {
        var hasHQ = false;
        var headquarters = null;
        var cities = [];
        SC_zergEachTile(map, function(terrain, x, y)
        {
            var building = terrain.getBuilding();
            if (!building || building.getOwner() !== owner) { return; }
            var id = building.getBuildingID();
            if (id === "HQ" || id === "FORTHQ")
            {
                hasHQ = true;
                if (!headquarters && !terrain.getUnit()) { headquarters = Qt.point(x, y); }
            }
            else if (id === "TOWN" && !terrain.getUnit()) { cities.push(Qt.point(x, y)); }
        });
        var point = hasHQ ? headquarters : cities.length ? cities[globals.randInt(0, cities.length - 1)] : null;
        if (point)
        {
            network = map.spawnUnit(point.x, point.y, "SC_NYDUS_NETWORK", owner, 0, true);
            if (network) { network.setHasMoved(false); }
        }
    }
    new DIALOG_ANIMATION_BUILDER(co, GameEnums.PowerMode_Power, map).displayAnimation();
};
CO_SC_KERRIGAN.activateSuperpower = function(co, powerMode, map)
{
    var owner = co.getOwner();
    SC_zergEachTile(map, function(terrain)
    {
        var unit = terrain.getUnit();
        if (unit && unit.getOwner() === owner && unit.getUnitID() === "SC_NYDUS_NETWORK")
        {
            SC_setEnergy(unit, SC_ENERGY_MAX);
        }
        else if (unit && owner.isEnemy(unit.getOwner()) && SC_isGroundOrAir(unit) && !SC_isJumpingIn(unit))
        {
            SC_zergDamage(unit);
            SC_setZergUnitStatus(unit, SC_WAVE, owner.getPlayerID() + 1, map);
        }
    });
    new DIALOG_ANIMATION_BUILDER(co, powerMode, map).displayAnimation();
};
