function SC_actionUnit(action, map, unitId, executing)
{
    var unit = action.getTargetUnit();
    var from = action.getTarget();
    var to = action.getActionTarget();
    if (!unit || unit.getUnitID() !== unitId || unit.getOwner() !== map.getCurrentPlayer() ||
        SC_isInStasis(unit) || !map.onMap(to.x, to.y) ||
        (unitId === "SC_ARBITER" && unit.getLoadedUnitCount() > 0 && SC_distance(from, to) !== 0) ||
        !ACTION.isEmptyFieldAndHasNotMoved(action, unit, to, from, map))
    {
        return null;
    }
    if (executing && (from.x !== to.x || from.y !== to.y) && map.getTerrain(to.x, to.y).getUnit())
    {
        return null;
    }
    return unit;
}

function SC_moveForAction(unit, action, map)
{
    var from = action.getTarget();
    var to = action.getActionTarget();
    var animation = null;
    if (from.x !== to.x || from.y !== to.y)
    {
        animation = Global[unit.getUnitID()].doWalkingAnimation(action, map);
    }
    UNIT.moveUnit(unit, action, map);
    return animation;
}

function SC_distance(a, b)
{
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function SC_castTarget(action, map, point)
{
    // The caster has already left this tile when the ability resolves.
    return map.onMap(point.x, point.y) && SC_distance(point, action.getTarget()) !== 0 ?
        map.getTerrain(point.x, point.y).getUnit() : null;
}

function SC_createUnitAction(spec)
{
    var script = Object.create(ACTION);
    script.getActionText = script.getName = function() { return spec.name; };
    script.getDescription = function() { return spec.description; };
    script.getIcon = function() { return spec.icon; };

    function eligible(unit)
    {
        return (spec.energy === undefined || SC_getEnergy(unit) >= spec.energy) && (!spec.ready || spec.ready(unit));
    }

    function accepts(unit, action, map, point)
    {
        return map.onMap(point.x, point.y) && (!spec.range ||
            (SC_distance(action.getActionTarget(), point) >= 1 &&
             SC_distance(action.getActionTarget(), point) <= spec.range)) &&
            spec.target(unit, SC_castTarget(action, map, point), point, map, action);
    }

    function findTargets(unit, action, map, visit)
    {
        if (spec.global)
        {
            var units = map.getUnits(unit.getOwner());
            for (var i = 0; i < units.size(); ++i)
            {
                var point = units.at(i).getPosition();
                if (accepts(unit, action, map, point) && visit(point))
                {
                    return true;
                }
            }
            return false;
        }
        var to = action.getActionTarget();
        for (var y = to.y - spec.range; y <= to.y + spec.range; ++y)
        {
            for (var x = to.x - spec.range; x <= to.x + spec.range; ++x)
            {
                var point = Qt.point(x, y);
                if (accepts(unit, action, map, point) && visit(point))
                {
                    return true;
                }
            }
        }
        return false;
    }

    script.canBePerformed = function(action, map)
    {
        var unit = SC_actionUnit(action, map, spec.unit, false);
        return !!unit && eligible(unit) && (!spec.target ||
            findTargets(unit, action, map, function() { return true; }));
    };

    script.isFinalStep = function(action)
    {
        return !spec.target || action.getInputStep() === 1;
    };

    if (spec.target)
    {
        script.getStepInputType = function() { return "FIELD"; };
        script.getStepData = function(action, data, map)
        {
            var unit = SC_actionUnit(action, map, spec.unit, false);
            data.setColor("#C800FFFF");
            if (unit && eligible(unit))
            {
                findTargets(unit, action, map, function(point) { data.addPoint(point); return false; });
            }
        };
    }

    script.perform = function(action, map)
    {
        var unit = SC_actionUnit(action, map, spec.unit, true);
        if (!unit || !eligible(unit))
        {
            return;
        }
        var point = null;
        var target = null;
        if (spec.target)
        {
            if (action.getInputStep() !== 1)
            {
                return;
            }
            action.startReading();
            point = Qt.point(action.readDataInt32(), action.readDataInt32());
            if (!accepts(unit, action, map, point))
            {
                return;
            }
            target = SC_castTarget(action, map, point);
        }
        var walking = SC_moveForAction(unit, action, map);
        if (spec.apply(unit, target, point, map, walking) === false)
        {
            return;
        }
        if (spec.energy !== undefined)
        {
            SC_setEnergy(unit, SC_getEnergy(unit) - spec.energy);
        }
        if (spec.consumesAction !== false)
        {
            unit.setHasMoved(true);
        }
    };
    return script;
}
