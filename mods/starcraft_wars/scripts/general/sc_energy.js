var SC_ENERGY = "sc_energy_v11";
var SC_LEGACY_ENERGY = "sc_energy";
var SC_ENERGY_MAX = 200;
var SC_ENERGY_STEP = 25;

var SC_ENERGY_UNITS = ["SC_MEDIC", "SC_MEDIVAC", "SC_GHOST", "SC_BANSHEE", "SC_SENTRY",
    "SC_HIGH_TEMPLAR", "SC_ARBITER", "SC_QUEEN", "SC_INFESTOR", "SC_VIPER", "SC_OVERSEER",
    "SC_NYDUS_NETWORK"];

function SC_normalizeEnergy(value)
{
    return Math.floor(Math.max(0, Math.min(SC_ENERGY_MAX, value)) / SC_ENERGY_STEP) * SC_ENERGY_STEP;
}

function SC_getEnergy(unit)
{
    var variables = unit.getVariables();
    var current = variables.getVariable(SC_ENERGY);
    if (current) { return current.readDataInt32(); }

    var network = unit.getUnitID() === "SC_NYDUS_NETWORK";
    var legacy = variables.getVariable(SC_LEGACY_ENERGY);
    if (!legacy) { return network ? SC_ENERGY_MAX : 100; }
    var previous = legacy.readDataInt32();
    return network ? (previous > 0 ? SC_ENERGY_MAX : 0) : SC_normalizeEnergy(previous * 2);
}

function SC_initEnergy(unit)
{
    var variables = unit.getVariables();
    if (!variables.getVariable(SC_ENERGY))
    {
        var value = SC_getEnergy(unit);
        variables.createVariable(SC_ENERGY).writeDataInt32(value);
        variables.deleteVariable(SC_LEGACY_ENERGY);
    }
}

function SC_setEnergy(unit, value)
{
    var variables = unit.getVariables();
    var data = variables.getVariable(SC_ENERGY);
    var previous = data ? data.readDataInt32() : null;
    var energy = SC_normalizeEnergy(value);
    if (previous !== energy)
    {
        variables.createVariable(SC_ENERGY).writeDataInt32(energy);
        if (!data) { variables.deleteVariable(SC_LEGACY_ENERGY); }
        SC_refreshEnergyIcon(unit, previous);
    }
}

function SC_refreshEnergyIcon(unit, previous)
{
    var map = unit.getMap();
    if (!map) { return; }
    if (typeof previous === "number")
    {
        unit.unloadIcon("sc_energy_" + previous / SC_ENERGY_STEP);
    }
    else
    {
        for (var state = 0; state <= SC_ENERGY_MAX / SC_ENERGY_STEP; ++state)
        {
            unit.unloadIcon("sc_energy_" + state);
        }
    }
    unit.loadIcon("sc_energy_" + SC_getEnergy(unit) / SC_ENERGY_STEP, map.getImageSize() / 4, 2);
}

function SC_restoreUnitEnergy(unit)
{
    if (SC_ENERGY_UNITS.indexOf(unit.getUnitID()) !== -1)
    {
        SC_initEnergy(unit);
        SC_refreshEnergyIcon(unit);
    }
    for (var i = 0; i < unit.getLoadedUnitCount(); ++i)
    {
        SC_restoreUnitEnergy(unit.getLoadedUnit(i));
    }
}

function SC_energyRegeneration(unit)
{
    var id = unit.getUnitID();
    if (id === "SC_NYDUS_NETWORK") { return 0; }
    return ((id === "SC_HIGH_TEMPLAR" && SC_unitResearch(unit, "AMULET")) ||
        (id === "SC_ARBITER" && SC_unitResearch(unit, "CORE"))) ? 50 : 25;
}

function SC_energyInformation(unit)
{
    var regen = SC_energyRegeneration(unit);
    var energy = qsTr("Energy: %1/%2").replace("%1", SC_getEnergy(unit)).replace("%2", SC_ENERGY_MAX);
    return energy + "\n" + (regen ? qsTr("Regeneration: +%1/turn").replace("%1", regen) :
        qsTr("Regeneration: None") + "\n" + qsTr("Recharge: Nydus Network CO Power"));
}
