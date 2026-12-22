function SC_createTransformAction(spec)
{
    var script = Object.create(ACTION);
    script.getActionText = script.getName = function() { return spec.name; };
    script.getDescription = function() { return spec.description; };
    script.getIcon = function() { return spec.icon; };
    script.isFinalStep = function() { return true; };

    script.canBePerformed = function(action, map)
    {
        var unit = SC_actionUnit(action, map, spec.from, false);
        if (!unit)
        {
            return false;
        }
        var origin = action.getTarget();
        var destination = action.getActionTarget();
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
        var unit = SC_actionUnit(action, map, spec.from, true);
        if (!unit || !script.canBePerformed(action, map))
        {
            return;
        }
        var walking = SC_moveForAction(unit, action, map);
        var hp = unit.getHp();
        var ammo = unit.getAmmo1();
        var fuel = unit.getFuel();
        unit.transformUnit(spec.to);
        unit.setHp(hp);
        unit.setAmmo1(ammo);
        unit.setFuel(fuel);
        SC_refreshZergIcons(unit, map);
        unit.setHasMoved(true);
        if (spec.tankPose)
        {
            SC_castArtwork(unit, map, walking, spec.tankPose, 15, 95);
        }
        if (spec.transition)
        {
            SC_VIKING_ASSAULT.showTransition(unit, map, walking, spec.transition);
        }
    };
    return script;
}
