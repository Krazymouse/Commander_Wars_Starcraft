function SC_upgrade(key, commander, name, cost, description, units, summary)
{
    return {id: "SC_RESEARCH_" + key, commander: commander, name: name, cost: cost,
        description: description, units: units, summary: summary};
}

var SC_RESEARCH = [
    SC_upgrade("CONCUSSIVE", "CO_SC_RAYNOR", qsTr("Concussive Shells"), 4000,
        qsTr("Marauder hits reduce enemy movement by 1 during the target’s next turn. Does not stack."), ["SC_MARAUDER"], qsTr("Marauder slows targets")),
    SC_upgrade("COMBAT_DRUGS", "CO_SC_RAYNOR", qsTr("Combat Drugs"), 8000,
        qsTr("Reapers heal 1 HP at the start of each owner turn."), ["SC_REAPER"], qsTr("Reaper heals 1 HP")),
    SC_upgrade("RAPID_DEPLOYMENT", "CO_SC_RAYNOR", qsTr("Rapid Deployment"), 10000,
        qsTr("Infantry unloaded from your Medivacs are ready to act."), ["SC_MEDIVAC"], qsTr("Medivac readies cargo")),
    SC_upgrade("ARES", "CO_SC_RAYNOR", qsTr("Ares-Class Targeting"), 10000,
        qsTr("Goliath anti-air missiles gain range 3. Ground cannon range is unchanged."), ["SC_GOLIATH"], qsTr("Goliath AA range 3")),
    SC_upgrade("MERCENARY", "CO_SC_RAYNOR", qsTr("Mercenary Munitions"), 12000,
        qsTr("Marines, Firebats, Marauders, Reapers and Ghosts gain +15 firepower."), ["SC_MARINE", "SC_FIREBAT", "SC_MARAUDER", "SC_REAPER", "SC_GHOST"], qsTr("Infantry firepower +15")),
    SC_upgrade("CLOAKING", "CO_SC_RAYNOR", qsTr("Cloaking Field"), 18000,
        qsTr("Ghosts and Banshees can cloak for 50 energy with 50 energy upkeep each owner turn."), ["SC_GHOST", "SC_BANSHEE"], qsTr("Ghost/Banshee Cloak")),
    SC_upgrade("TACTICAL_JUMP", "CO_SC_RAYNOR", qsTr("Tactical Jump"), 28000,
        qsTr("Battlecruisers can jump to visible vacant tiles and are invulnerable until their next turn."), ["SC_BATTLECRUISER"], qsTr("Battlecruiser Jump")),
    SC_upgrade("CHARGE", "CO_SC_ARTANIS", qsTr("Charge"), 5000,
        qsTr("Owned Zealots gain +1 movement."), ["SC_ZEALOT"], qsTr("Zealot move +1")),
    SC_upgrade("APIAL", "CO_SC_ARTANIS", qsTr("Apial Sensors"), 7000,
        qsTr("Scouts gain +2 vision."), ["SC_SCOUT"], qsTr("Scout sight +2")),
    SC_upgrade("AMULET", "CO_SC_ARTANIS", qsTr("Khaydarin Amulet"), 9000,
        qsTr("High Templars regenerate 50 energy per turn. New High Templars start at 200."), ["SC_HIGH_TEMPLAR"], qsTr("Templar energy boost")),
    SC_upgrade("REAVER_CAPACITY", "CO_SC_ARTANIS", qsTr("Reaver Capacity"), 10000,
        qsTr("Reavers can hold 3 Scarabs. New Reavers start full. Existing Reavers keep their current ammunition."), ["SC_REAVER"], qsTr("Reaver holds 3 Scarabs")),
    SC_upgrade("ANION", "CO_SC_ARTANIS", qsTr("Anion Pulse Crystals"), 13000,
        qsTr("Phoenixes gain +20 firepower against aircraft."), ["SC_PHOENIX"], qsTr("Phoenix firepower +20")),
    SC_upgrade("SINGULARITY", "CO_SC_ARTANIS", qsTr("Singularity Charge"), 14000,
        qsTr("Dragoons gain range 2 against ground and air."), ["SC_DRAGOON"], qsTr("Dragoon range 2")),
    SC_upgrade("CORE", "CO_SC_ARTANIS", qsTr("Khaydarin Core"), 18000,
        qsTr("Arbiters regenerate 50 energy per turn. New Arbiters start at 200."), ["SC_ARBITER"], qsTr("Arbiter energy boost")),
    SC_upgrade("TECTONIC", "CO_SC_ARTANIS", qsTr("Tectonic Destabilizers"), 24000,
        qsTr("Tempest attacks reverse the target’s terrain defense stars. Regular defense is unchanged."), ["SC_TEMPEST"], qsTr("Tempest flips terrain defence")),
    SC_upgrade("GLIAL", "CO_SC_KERRIGAN", qsTr("Glial Reconstitution"), 8000,
        qsTr("Roaches gain +1 movement."), ["SC_ROACH"], qsTr("Roach move +1")),
    SC_upgrade("VENTRAL_SACS", "CO_SC_KERRIGAN", qsTr("Ventral Sacs"), 8000,
        qsTr("Overlords can transport two ground units."), ["SC_OVERLORD"], qsTr("Overlord holds 2")),
    SC_upgrade("PNEUMATIZED", "CO_SC_KERRIGAN", qsTr("Pneumatized Carapace"), 8000,
        qsTr("Overlords and Overseers gain +2 movement."), ["SC_OVERLORD", "SC_OVERSEER"], qsTr("Overlord/Overseer move +2")),
    SC_upgrade("CONSUMPTION", "CO_SC_KERRIGAN", qsTr("Consumption"), 9000,
        qsTr("Infestors can sacrifice adjacent owned Zerg units to refill energy."), ["SC_INFESTOR"], qsTr("Infestor refills energy")),
    SC_upgrade("METABOLIC", "CO_SC_KERRIGAN", qsTr("Metabolic Boost"), 10000,
        qsTr("Zerglings gain +2 movement."), ["SC_ZERGLING"], qsTr("Zergling move +2")),
    SC_upgrade("SEISMIC", "CO_SC_KERRIGAN", qsTr("Seismic Spines"), 10000,
        qsTr("Burrowed Lurkers gain range 3 against ground units."), ["SC_LURKER_BURROWED"], qsTr("Burrowed Lurker range 3")),
    SC_upgrade("GROOVED", "CO_SC_KERRIGAN", qsTr("Grooved Spines"), 12000,
        qsTr("Hydralisks gain range 2 against ground and air units."), ["SC_HYDRALISK"], qsTr("Hydralisk range 2")),
    SC_upgrade("MUSCULAR", "CO_SC_KERRIGAN", qsTr("Muscular Augments"), 14000,
        qsTr("Hydralisks gain +1 movement."), ["SC_HYDRALISK"], qsTr("Hydralisk move +1"))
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
        SC_setEnergy(unit, SC_ENERGY_MAX);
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
