var ACTION_SC_TACTICAL_JUMP = SC_createUnitAction({
    unit: "SC_BATTLECRUISER",
    name: qsTr("Tactical Jump"),
    description: qsTr("Jump to a visible empty tile. The Battlecruiser is invulnerable until its next turn and spends its action."),
    zeroEnergy: true,
    icon: "wait",
    mapTiles: true,
    ready: function(unit) { return SC_unitResearch(unit, "TACTICAL_JUMP") && !SC_isJumpingIn(unit); },
    target: function(unit, target, point, map, action)
    {
        var origin = action.getActionTarget();
        return SC_distance(origin, point) > 0 &&
            unit.getOwner().getFieldVisibleType(point.x, point.y) === GameEnums.VisionType_Clear &&
            !map.getTerrain(point.x, point.y).getUnit() &&
            unit.getBaseMovementCosts(point.x, point.y, origin.x, origin.y) > 0;
    },
    apply: function(unit, target, point, map, walking)
    {
        if (!walking)
        {
            SC_BATTLECRUISER.beginJump(unit, point.x, point.y, map);
            return;
        }
        walking.writeDataInt32(unit.getX());
        walking.writeDataInt32(unit.getY());
        walking.writeDataInt32(point.x);
        walking.writeDataInt32(point.y);
        walking.setEndOfAnimationCall("ACTION_SC_TACTICAL_JUMP", "performPostAnimation");
    }
});

ACTION_SC_TACTICAL_JUMP.performPostAnimation = function(animation, map)
{
    animation.seekBuffer();
    var fromX = animation.readDataInt32();
    var fromY = animation.readDataInt32();
    var toX = animation.readDataInt32();
    var toY = animation.readDataInt32();
    var unit = map.getTerrain(fromX, fromY).getUnit();
    if (unit && unit.getUnitID() === "SC_BATTLECRUISER")
    {
        SC_BATTLECRUISER.beginJump(unit, toX, toY, map);
    }
};
