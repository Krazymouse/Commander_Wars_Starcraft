var SC_FORCE_FIELD = SC_createUnit({
    name: qsTr("Force Field"),
    description: qsTr("Temporary ground blocker. Expires at the end of its owner’s next turn."),
    cost: 0,
    movementType: "MOVE_SC_STATIONARY",
    movementPoints: 0,
    vision: 0,
    placeholder: APC,
    walk: SC_vehicleWalk("apc+walk+mask", 1, "movetank.wav")
});

var SC_FORCE_FIELD_EXPIRY = "sc_force_field_expiry";

SC_FORCE_FIELD.actionList = [];
SC_FORCE_FIELD.getShowInEditor = function() { return false; };
SC_FORCE_FIELD.getLoadingPlace = function() { return 0; };

function SC_blockGroundMovement(table)
{
    if (!table || table.scForceFieldBlock)
    {
        return;
    }
    var stock = table.getMovementpoints;
    table.getMovementpoints = function(terrain, mover, currentTerrain, trapChecking, map)
    {
        var occupant = mover && terrain.getUnit();
        if (occupant && occupant !== mover && occupant.getUnitID() === "SC_FORCE_FIELD" &&
            mover.getUnitType() !== GameEnums.UnitType_Air)
        {
            return -1;
        }
        return stock.call(this, terrain, mover, currentTerrain, trapChecking, map);
    };
    table.scForceFieldBlock = true;
}

var SC_initForceField = SC_FORCE_FIELD.init;
SC_FORCE_FIELD.init = function(unit)
{
    SC_initForceField(unit);
    ["MOVE_FEET", "MOVE_MECH", "MOVE_CRAWLER", "MOVE_HOVERCRAFT", "MOVE_TANK",
     "MOVE_TIRE_A", "MOVE_TIRE_B", "MOVE_SC_WALKER", "MOVE_HOELLIUM", "MOVE_PIPERUNNER"]
        .forEach(function(id) { SC_blockGroundMovement(Global[id]); });
};

SC_FORCE_FIELD.endOfTurn = function(unit, map)
{
    var expiry = unit.getVariables().getVariable(SC_FORCE_FIELD_EXPIRY);
    if (expiry && map.getCurrentDay() >= expiry.readDataInt32())
    {
        unit.removeUnit(false);
    }
};
