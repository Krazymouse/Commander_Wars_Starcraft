function SC_createTransformAction(spec)
{
    var script = Object.create(ACTION);
    script.getActionText = script.getName = function() { return spec.name; };
    script.getDescription = function() { return spec.description; };
    script.getIcon = function() { return spec.icon; };
    script.isFinalStep = function() { return true; };

    script.canBePerformed = function(action, map)
    {
        var unit = action.getTargetUnit();
        var origin = action.getTarget();
        var destination = action.getActionTarget();
        if (!unit || unit.getUnitID() !== spec.from || !map.onMap(destination.x, destination.y) ||
            !ACTION.isEmptyFieldAndHasNotMoved(action, unit, destination, origin, map))
        {
            return false;
        }
        if (spec.stationary && (origin.x !== destination.x || origin.y !== destination.y))
        {
            return false;
        }
        if (spec.landing)
        {
            var terrain = map.getTerrain(destination.x, destination.y);
            return !SC_isWaterOrMountain(terrain) && MOVE_TIRE_B.getMovementpoints(terrain, unit, terrain, false, map) > 0;
        }
        return true;
    };

    script.perform = function(action, map)
    {
        if (!script.canBePerformed(action, map))
        {
            return;
        }
        var unit = action.getTargetUnit();
        var origin = action.getTarget();
        var destination = action.getActionTarget();
        var terrain = map.getTerrain(destination.x, destination.y);
        // Native menu targeting hides stealthed occupants. Recheck the real tile on execution.
        if (origin.x !== destination.x || origin.y !== destination.y)
        {
            if (terrain.getUnit())
            {
                return;
            }
            Global[spec.from].doWalkingAnimation(action, map);
        }
        UNIT.moveUnit(unit, action, map);
        var hp = unit.getHp();
        var ammo = unit.getAmmo1();
        var fuel = unit.getFuel();
        unit.transformUnit(spec.to);
        unit.setHp(hp);
        unit.setAmmo1(ammo);
        unit.setFuel(fuel);
        unit.setHasMoved(true);
    };
    return script;
}
