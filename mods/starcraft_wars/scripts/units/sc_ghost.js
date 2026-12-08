var SC_GHOST = SC_createUnit({
    name: qsTr("Ghost"),
    description: qsTr("Mobile range 1–4 against ground and air. Cloak uses energy and is suppressed while capturing."),
    cost: 18000,
    movementType: "MOVE_FEET",
    movementPoints: 3,
    vision: 3,
    placeholder: SNIPER,
    weapon: "WEAPON_SC_GHOST",
    energy: true,
    maxRange: 4,
    weaponType: GameEnums.WeaponType_Both,
    capture: true,
    actions: ["ACTION_SC_CLOAK"]
});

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

function SC_setGhostCloak(unit, active)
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
}

SC_GHOST.actionList.push("ACTION_SC_DECLOAK");
var SC_startGhostTurn = SC_GHOST.startOfTurn;
SC_GHOST.startOfTurn = function(unit, map)
{
    SC_startGhostTurn(unit, map);
    if (unit.getOwner() === map.getCurrentPlayer() && SC_isGhostCloaked(unit))
    {
        if (SC_getEnergy(unit) >= 20)
        {
            SC_setEnergy(unit, SC_getEnergy(unit) - 20);
        }
        else
        {
            SC_setGhostCloak(unit, false);
        }
    }
    SC_updateGhostVisibility(unit);
};

SC_GHOST.postAction = function(unit)
{
    SC_updateGhostVisibility(unit);
};

var SC_describeGhost = SC_GHOST.getDescription;
SC_GHOST.getDescription = function(unit)
{
    var description = SC_describeGhost(unit);
    if (unit && SC_isGhostCloaked(unit))
    {
        return description + "\n" + (unit.getCapturePoints() > 0 ? qsTr("Cloaked, exposed during capture") : qsTr("Cloaked"));
    }
    return description;
};
