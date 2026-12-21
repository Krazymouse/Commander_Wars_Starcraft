var SC_GHOST_CLOAK = "sc_ghost_cloak";

function SC_isGhostCloaked(unit)
{
    var cloak = unit.getVariables().getVariable(SC_GHOST_CLOAK);
    return !!cloak && cloak.readDataInt32() === 1;
}

function SC_updateGhostVisibility(unit)
{
    unit.setHidden(SC_isGhostCloaked(unit) && unit.getCapturePoints() === 0);
}

function SC_setGhostCloak(unit, active, map, walking)
{
    var variables = unit.getVariables();
    if (active)
    {
        variables.createVariable(SC_GHOST_CLOAK).writeDataInt32(1);
    }
    else
    {
        variables.deleteVariable(SC_GHOST_CLOAK);
    }
    SC_updateGhostVisibility(unit);
    if (map && (unit.getUnitID() === "SC_GHOST" || unit.getUnitID() === "SC_BANSHEE"))
    {
        SC_GHOST.showCloak(unit, map, walking);
    }
}

function SC_installCloak(script)
{
    script.abilities = ["ACTION_SC_CLOAK", "ACTION_SC_DECLOAK"];
    script.actionList.push("ACTION_SC_ABILITIES");
    var startTurn = script.startOfTurn;
    script.startOfTurn = function(unit, map)
    {
        startTurn(unit, map);
        SC_tickCloak(unit, map);
    };
    script.postAction = SC_updateGhostVisibility;
    var describe = script.getDescription;
    script.getDescription = function(unit)
    {
        var description = describe(unit);
        if (unit && SC_isGhostCloaked(unit))
        {
            return description + "\n" + (unit.getCapturePoints() > 0 ?
                qsTr("Cloaked, exposed during capture") : qsTr("Cloaked"));
        }
        return description;
    };
}

function SC_tickCloak(unit, map)
{
    if (unit.getOwner() === map.getCurrentPlayer() && SC_isGhostCloaked(unit))
    {
        if (SC_unitResearch(unit, "CLOAKING") && SC_getEnergy(unit) >= 50)
        {
            SC_setEnergy(unit, SC_getEnergy(unit) - 50);
        }
        else
        {
            SC_setGhostCloak(unit, false, map);
        }
    }
    SC_updateGhostVisibility(unit);
}
