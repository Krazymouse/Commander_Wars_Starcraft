var ACTION_SC_TRANSFER = SC_createUnitAction({
    unit: "SC_ADEPT",
    name: qsTr("Psionic Transfer"),
    description: qsTr("Teleport to an empty infantry-passable tile within two spaces after moving. Automatically captures a legal property on landing. Spends the Adept’s action."),
    zeroEnergy: true,
    icon: "wait",
    range: 2,
    consumesAction: false,
    target: function(unit, target, point, map, action)
    {
        var terrain = map.getTerrain(point.x, point.y);
        return !target && MOVE_FEET.getMovementpoints(terrain, unit,
            map.getTerrain(action.getActionTarget().x, action.getActionTarget().y), false, map) > 0;
    },
    apply: function(unit, target, point, map, walking)
    {
        if (!walking)
        {
            SC_ADEPT.beginShade(unit, point, map);
            return;
        }
        // Native walking reattaches a unit at the end of its path if the tile is empty.
        // Transfer only after that step, including when movement animations are skipped.
        walking.writeDataInt32(unit.getX());
        walking.writeDataInt32(unit.getY());
        walking.writeDataInt32(point.x);
        walking.writeDataInt32(point.y);
        walking.setEndOfAnimationCall("ACTION_SC_TRANSFER", "performPostAnimation");
    }
});

ACTION_SC_TRANSFER.performPostAnimation = function(animation, map)
{
    animation.seekBuffer();
    var fromX = animation.readDataInt32();
    var fromY = animation.readDataInt32();
    var toX = animation.readDataInt32();
    var toY = animation.readDataInt32();
    var unit = map.getTerrain(fromX, fromY).getUnit();
    if (unit && unit.getUnitID() === "SC_ADEPT" && !map.getTerrain(toX, toY).getUnit())
    {
        SC_ADEPT.beginShade(unit, Qt.point(toX, toY), map);
    }
};


function SC_landAdept(unit, point, map)
{
    unit.moveUnitToField(point.x, point.y);
    var building = map.getTerrain(point.x, point.y).getBuilding();
    // Evaluate stock capture eligibility from the landing tile, then run its
    // completion routine within Transfer's native action and animation sequence.
    if (building && ACTION_CAPTURE.canBePerformed({
        getTargetUnit: function() { return unit; },
        getTarget: function() { return point; },
        getActionTarget: function() { return point; },
        getMovementBuilding: function() { return building; }
    }, map))
    {
        ACTION_CAPTURE.postAnimationUnit = unit;
        ACTION_CAPTURE.postAnimationBuilding = building;
        ACTION_CAPTURE.postAnimationTarget = point;
        ACTION_CAPTURE.performPostAnimation(null, map);
    }
    else
    {
        unit.setHasMoved(true);
    }
}
