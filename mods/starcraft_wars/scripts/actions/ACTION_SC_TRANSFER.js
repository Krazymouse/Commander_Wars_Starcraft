var ACTION_SC_TRANSFER = SC_createUnitAction({
    unit: "SC_ADEPT",
    name: qsTr("Psionic Transfer"),
    description: qsTr("Teleport to an empty infantry-passable tile within three spaces after moving. Spends the Adept's action."),
    icon: "wait",
    range: 3,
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
            unit.moveUnitToField(point.x, point.y);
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
        unit.moveUnitToField(toX, toY);
    }
};
