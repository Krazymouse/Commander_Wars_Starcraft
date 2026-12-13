var SC_CONCUSSIVE = "sc_concussive";
var SC_CONCUSSIVE_PENDING = 1;
var SC_CONCUSSIVE_ACTIVE = 2;
var SC_JUMPING_IN = "sc_jumping_in";

function SC_markConcussive(unit, map)
{
    var variables = unit.getVariables();
    var flag = variables.getVariable(SC_CONCUSSIVE);
    var state = flag ? flag.readDataInt32() : 0;
    variables.createVariable(SC_CONCUSSIVE).writeDataInt32(state | SC_CONCUSSIVE_PENDING);
    map.getVariables().createVariable(SC_CONCUSSIVE).writeDataInt32(1);
    SC_installStasisTurnHook();
}

function SC_advanceConcussive(unit, outgoing, incoming)
{
    var variables = unit.getVariables();
    var flag = variables.getVariable(SC_CONCUSSIVE);
    if (flag)
    {
        var state = flag.readDataInt32();
        if (unit.getOwner() === outgoing && (state & SC_CONCUSSIVE_ACTIVE))
        {
            // Cancel the modifier now. Both native bonuses expire together.
            unit.addMovementBonus(1, 1);
            state &= ~SC_CONCUSSIVE_ACTIVE;
        }
        if (unit.getOwner() === incoming && (state & SC_CONCUSSIVE_PENDING))
        {
            unit.addMovementBonus(-1, 1);
            state = SC_CONCUSSIVE_ACTIVE;
        }
        if (state)
        {
            flag.writeDataInt32(state);
        }
        else
        {
            variables.deleteVariable(SC_CONCUSSIVE);
        }
    }
    for (var i = 0; i < unit.getLoadedUnitCount(); ++i)
    {
        SC_advanceConcussive(unit.getLoadedUnit(i), outgoing, incoming);
    }
}

function SC_isJumpingIn(unit)
{
    return !!unit && typeof unit.getUnitID === "function" && unit.getUnitID() === "SC_BATTLECRUISER" &&
        !!unit.getVariables().getVariable(SC_JUMPING_IN);
}

function SC_jumpTo(unit, x, y, map)
{
    if (map.getTerrain(x, y).getUnit())
    {
        return;
    }
    unit.moveUnitToField(x, y);
    unit.getVariables().createVariable(SC_JUMPING_IN).writeDataInt32(1);
    unit.loadIcon("iron_shield", map.getImageSize() / 2, map.getImageSize() / 2,
        1, unit.getOwner().getPlayerID());
}
