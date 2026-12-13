var SC_STASIS = "sc_stasis";
var SC_STASIS_PENDING = 1;
var SC_STASIS_ACTIVE = 2;

function SC_getStasis(unit)
{
    var stasis = unit.getVariables().getVariable(SC_STASIS);
    return stasis ? stasis.readDataInt32() : 0;
}

function SC_isInStasis(unit)
{
    return (SC_getStasis(unit) & SC_STASIS_ACTIVE) !== 0;
}

function SC_scheduleStasis(unit)
{
    var state = SC_getStasis(unit) | SC_STASIS_PENDING;
    unit.getVariables().createVariable(SC_STASIS).writeDataInt32(state);
}

function SC_advanceStasis(unit, outgoing, incoming)
{
    var owner = unit.getOwner();
    if (owner === outgoing || owner === incoming)
    {
        var state = SC_getStasis(unit);
        if (owner === outgoing && (state & SC_STASIS_ACTIVE))
        {
            state &= ~SC_STASIS_ACTIVE;
            if (state)
            {
                unit.getVariables().createVariable(SC_STASIS).writeDataInt32(state);
            }
            else
            {
                unit.getVariables().deleteVariable(SC_STASIS);
            }
        }
        if (owner === incoming && (state & SC_STASIS_PENDING))
        {
            unit.getVariables().createVariable(SC_STASIS).writeDataInt32(SC_STASIS_ACTIVE);
            unit.setHasMoved(true);
        }
    }
    for (var i = 0; i < unit.getLoadedUnitCount(); ++i)
    {
        SC_advanceStasis(unit.getLoadedUnit(i), outgoing, incoming);
    }
}

function SC_installStasisTurnHook()
{
    if (typeof ACTION_NEXT_PLAYER === "undefined" || ACTION_NEXT_PLAYER.scStasisHook)
    {
        return;
    }
    var nextPlayer = ACTION_NEXT_PLAYER.perform;
    // Let the stock turn transition finish its resets before enforcing Stasis.
    // Scan all on-map units and their cargo so this also works for native targets.
    ACTION_NEXT_PLAYER.perform = function(action, map)
    {
        var outgoing = map.getCurrentPlayer();
        nextPlayer.call(this, action, map);
        var variables = map.getVariables();
        var stasis = variables.getVariable(SC_STASIS);
        var shells = variables.getVariable(SC_CONCUSSIVE);
        if (!stasis && !shells)
        {
            return;
        }
        var incoming = map.getCurrentPlayer();
        for (var y = 0; y < map.getMapHeight(); ++y)
        {
            for (var x = 0; x < map.getMapWidth(); ++x)
            {
                var unit = map.getTerrain(x, y).getUnit();
                if (unit)
                {
                    if (stasis) { SC_advanceStasis(unit, outgoing, incoming); }
                    if (shells) { SC_advanceConcussive(unit, outgoing, incoming); }
                }
            }
        }
    };
    ACTION_NEXT_PLAYER.scStasisHook = true;
}
