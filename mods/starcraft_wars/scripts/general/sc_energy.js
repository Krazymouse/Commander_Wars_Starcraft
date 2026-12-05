var SC_ENERGY = "sc_energy";

function SC_initEnergy(unit)
{
    var variables = unit.getVariables();
    if (!variables.getVariable(SC_ENERGY))
    {
        variables.createVariable(SC_ENERGY).writeDataInt32(50);
    }
}

function SC_getEnergy(unit)
{
    var energy = unit.getVariables().getVariable(SC_ENERGY);
    return energy ? energy.readDataInt32() : 50;
}

function SC_setEnergy(unit, value)
{
    unit.getVariables().createVariable(SC_ENERGY).writeDataInt32(Math.max(0, Math.min(100, value)));
}
