function SC_upgrade(key, commander, name, cost, description, units)
{
    return {id: "SC_RESEARCH_" + key, commander: commander, name: name, cost: cost,
        description: description, units: units};
}

var SC_RESEARCH = [
    SC_upgrade("CONCUSSIVE", "CO_SC_RAYNOR", qsTr("Concussive Shells"), 4000,
        qsTr("Marauder hits reduce enemy movement by 1 during the target’s next turn. Does not stack."), ["SC_MARAUDER"]),
    SC_upgrade("COMBAT_DRUGS", "CO_SC_RAYNOR", qsTr("Combat Drugs"), 8000,
        qsTr("Reapers heal 1 HP at the start of each owner turn."), ["SC_REAPER"]),
    SC_upgrade("RAPID_DEPLOYMENT", "CO_SC_RAYNOR", qsTr("Rapid Deployment"), 10000,
        qsTr("Infantry unloaded from your Medivacs are ready to act."), ["SC_MEDIVAC"]),
    SC_upgrade("ARES", "CO_SC_RAYNOR", qsTr("Ares-Class Targeting"), 10000,
        qsTr("Goliath anti-air missiles gain range 3. Ground cannon range is unchanged."), ["SC_GOLIATH"]),
    SC_upgrade("MERCENARY", "CO_SC_RAYNOR", qsTr("Mercenary Munitions"), 12000,
        qsTr("Marines, Firebats, Marauders, Reapers and Ghosts gain +15 firepower."), ["SC_MARINE", "SC_FIREBAT", "SC_MARAUDER", "SC_REAPER", "SC_GHOST"]),
    SC_upgrade("CLOAKING", "CO_SC_RAYNOR", qsTr("Cloaking Field"), 18000,
        qsTr("Ghosts and Banshees can cloak for 25 energy with 20 energy upkeep each owner turn."), ["SC_GHOST", "SC_BANSHEE"]),
    SC_upgrade("TACTICAL_JUMP", "CO_SC_RAYNOR", qsTr("Tactical Jump"), 28000,
        qsTr("Battlecruisers can jump to visible vacant tiles and are invulnerable until their next turn."), ["SC_BATTLECRUISER"]),
    SC_upgrade("CHARGE", "CO_SC_ARTANIS", qsTr("Charge"), 5000,
        qsTr("Owned Zealots gain +1 movement."), ["SC_ZEALOT"]),
    SC_upgrade("APIAL", "CO_SC_ARTANIS", qsTr("Apial Sensors"), 7000,
        qsTr("Scouts gain +2 vision."), ["SC_SCOUT"]),
    SC_upgrade("AMULET", "CO_SC_ARTANIS", qsTr("Khaydarin Amulet"), 9000,
        qsTr("High Templars regenerate 20 energy per turn. New High Templars start at 100."), ["SC_HIGH_TEMPLAR"]),
    SC_upgrade("REAVER_CAPACITY", "CO_SC_ARTANIS", qsTr("Reaver Capacity"), 10000,
        qsTr("Reavers can hold 3 Scarabs. New Reavers start full. Existing Reavers keep their current ammunition."), ["SC_REAVER"]),
    SC_upgrade("ANION", "CO_SC_ARTANIS", qsTr("Anion Pulse Crystals"), 13000,
        qsTr("Phoenixes gain +20 firepower against aircraft."), ["SC_PHOENIX"]),
    SC_upgrade("SINGULARITY", "CO_SC_ARTANIS", qsTr("Singularity Charge"), 14000,
        qsTr("Dragoons gain range 2 against ground and air."), ["SC_DRAGOON"]),
    SC_upgrade("CORE", "CO_SC_ARTANIS", qsTr("Khaydarin Core"), 18000,
        qsTr("Arbiters regenerate 20 energy per turn. New Arbiters start at 100."), ["SC_ARBITER"]),
    SC_upgrade("TECTONIC", "CO_SC_ARTANIS", qsTr("Tectonic Destabilizers"), 24000,
        qsTr("Tempest attacks reverse the target’s terrain defense stars. Regular defense is unchanged."), ["SC_TEMPEST"])
];

var SC_RESEARCH_BY_ID = {};
SC_RESEARCH.forEach(function(upgrade) { SC_RESEARCH_BY_ID[upgrade.id] = upgrade; });

function SC_researchCommander(player, id)
{
    for (var slot = 0; slot < 2; ++slot)
    {
        var co = player.getCO(slot);
        if (co && co.getCoID() === id)
        {
            return co;
        }
    }
    return null;
}

function SC_researchFor(player)
{
    return SC_RESEARCH.filter(function(upgrade) { return !!SC_researchCommander(player, upgrade.commander); });
}

function SC_hasResearch(player, upgrade)
{
    var value = player.getVariables().getVariable(upgrade.id);
    return !!value && value.readDataInt32() === 1;
}

function SC_unitResearch(unit, key)
{
    var upgrade = SC_RESEARCH_BY_ID["SC_RESEARCH_" + key];
    return upgrade.units.indexOf(unit.getUnitID()) >= 0 &&
        SC_hasResearch(unit.getOwner(), upgrade);
}

function SC_coResearch(co, unit, key)
{
    var upgrade = SC_RESEARCH_BY_ID["SC_RESEARCH_" + key];
    return unit && unit.getOwner() === co.getOwner() && SC_unitResearch(unit, key) &&
        SC_researchCommander(co.getOwner(), upgrade.commander) === co;
}

function SC_researchBuildingActions(co, building)
{
    return building.getOwner() === co.getOwner() && building.getBuildingID() === "HARBOUR" &&
        SC_researchFor(co.getOwner()).length > 0 ? ["ACTION_SC_RESEARCH"] : [];
}

function SC_researchProduced(unit)
{
    if (SC_unitResearch(unit, "AMULET") || SC_unitResearch(unit, "CORE"))
    {
        SC_setEnergy(unit, 100);
    }
    if (SC_unitResearch(unit, "REAVER_CAPACITY"))
    {
        unit.setMaxAmmo1(3);
        unit.setAmmo1(3);
    }
}

function SC_completeResearch(player, upgrade, map)
{
    player.getVariables().createVariable(upgrade.id).writeDataInt32(1);
    if (upgrade.id === "SC_RESEARCH_REAVER_CAPACITY")
    {
        // Include cargo. Changing capacity leaves current ammo and readiness alone.
        var units = map.getUnits(player);
        for (var i = 0; i < units.size(); ++i)
        {
            SC_updateReaverCapacity(units.at(i));
        }
    }
}

function SC_updateReaverCapacity(unit)
{
    if (SC_unitResearch(unit, "REAVER_CAPACITY"))
    {
        unit.setMaxAmmo1(3);
    }
    for (var i = 0; i < unit.getLoadedUnitCount(); ++i)
    {
        SC_updateReaverCapacity(unit.getLoadedUnit(i));
    }
}
