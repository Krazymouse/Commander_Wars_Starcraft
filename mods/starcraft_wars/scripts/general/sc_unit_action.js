function SC_actionUnit(action, map, unitId, executing, nydusUnload = false)
{
    var unit = action.getTargetUnit();
    var from = action.getTarget();
    var to = action.getActionTarget();
    if (!unit || (Array.isArray(unitId) ? unitId.indexOf(unit.getUnitID()) < 0 : unit.getUnitID() !== unitId) || unit.getOwner() !== map.getCurrentPlayer() ||
        SC_isInStasis(unit) || !map.onMap(to.x, to.y) ||
        (unitId === "SC_ARBITER" && unit.getLoadedUnitCount() > 0 && SC_distance(from, to) !== 0) ||
        (unit.getUnitID() === "SC_WARP_PRISM" && SC_isPrismPhased(unit) && SC_distance(from, to) !== 0) ||
        !(nydusUnload && SC_NYDUS_IDS.indexOf(unit.getUnitID()) >= 0 && SC_distance(from, to) === 0) &&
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
    script.getDescription = function()
    {
        return spec.energy === undefined && !spec.zeroEnergy ? spec.description : spec.description + "\n" +
            qsTr("Energy cost: %1").replace("%1", spec.energy || 0);
    };
    script.getIcon = function() { return spec.icon; };
    script.getAbilityLabel = function()
    {
        return spec.energy === undefined && !spec.zeroEnergy ? spec.name :
            qsTr("%1 (%2)").replace("%1", spec.name).replace("%2", spec.energy || 0);
    };

    // A stationary Nydus unload can use the source as its exit, even after spawning.
    // Other casts still treat the original tile as vacated.
    function castTarget(action, map, point)
    {
        return spec.nydusUnload && SC_distance(point, action.getTarget()) === 0 ?
            action.getTargetUnit() : SC_castTarget(action, map, point);
    }

    function eligible(unit)
    {
        return (spec.energy === undefined || SC_getEnergy(unit) >= spec.energy) && (!spec.ready || spec.ready(unit));
    }

    function findLanding(unit, action, map, point, visit)
    {
        var center = spec.landingCenter(action, point);
        return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function(offset)
        {
            var tile = Qt.point(center.x + offset[0], center.y + offset[1]);
            return map.onMap(tile.x, tile.y) && spec.landing(unit, action, map, point, tile) && visit(tile);
        });
    }

    function accepts(unit, action, map, point)
    {
        return map.onMap(point.x, point.y) && (!spec.range ||
            (SC_distance(action.getActionTarget(), point) >= 1 &&
             SC_distance(action.getActionTarget(), point) <= spec.range)) &&
            spec.target(unit, castTarget(action, map, point), point, map, action) &&
            (!spec.landing || findLanding(unit, action, map, point, function() { return true; }));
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
        var minY = spec.mapTiles ? 0 : to.y - spec.range;
        var minX = spec.mapTiles ? 0 : to.x - spec.range;
        var maxY = spec.mapTiles ? map.getMapHeight() - 1 : to.y + spec.range;
        var maxX = spec.mapTiles ? map.getMapWidth() - 1 : to.x + spec.range;
        for (var y = minY; y <= maxY; ++y)
        {
            for (var x = minX; x <= maxX; ++x)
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
        var unit = SC_actionUnit(action, map, spec.unit, false, spec.nydusUnload);
        return !!unit && eligible(unit) &&
            (!spec.stationary || SC_distance(action.getTarget(), action.getActionTarget()) === 0) &&
            (!spec.target ||
            findTargets(unit, action, map, function() { return true; }));
    };

    script.isFinalStep = function(action, map, stepOffset = 0)
    {
        return action.getInputStep() - stepOffset === (spec.target ? (spec.landing ? 2 : 1) : 0);
    };

    if (spec.target)
    {
        script.getStepInputType = function() { return "FIELD"; };
        script.getStepData = function(action, data, map, stepOffset = 0)
        {
            var unit = SC_actionUnit(action, map, spec.unit, false, spec.nydusUnload);
            data.setColor("#C800FFFF");
            if (unit && eligible(unit))
            {
                if (spec.landing && action.getInputStep() - stepOffset === 1)
                {
                    SC_readAbilityPayload(action, stepOffset);
                    var point = Qt.point(action.readDataInt32(), action.readDataInt32());
                    if (accepts(unit, action, map, point))
                    {
                        findLanding(unit, action, map, point, function(tile) { data.addPoint(tile); return false; });
                    }
                }
                else { findTargets(unit, action, map, function(point) { data.addPoint(point); return false; }); }
            }
        };
    }

    script.perform = function(action, map, stepOffset = 0)
    {
        var unit = SC_actionUnit(action, map, spec.unit, true, spec.nydusUnload);
        if (!unit || !eligible(unit) || !script.isFinalStep(action, map, stepOffset) ||
            (spec.stationary && SC_distance(action.getTarget(), action.getActionTarget()) !== 0))
        {
            return;
        }
        var point = null;
        var target = null;
        var landing = null;
        if (spec.target)
        {
            SC_readAbilityPayload(action, stepOffset);
            point = Qt.point(action.readDataInt32(), action.readDataInt32());
            if (!accepts(unit, action, map, point))
            {
                return;
            }
            target = castTarget(action, map, point);
            if (spec.landing)
            {
                landing = Qt.point(action.readDataInt32(), action.readDataInt32());
                if (!findLanding(unit, action, map, point, function(tile) { return SC_distance(tile, landing) === 0; }))
                {
                    return;
                }
            }
        }
        var walking = spec.nydusUnload ? null : SC_moveForAction(unit, action, map);
        if (spec.apply(unit, target, point, map, walking, landing) === false)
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

function SC_readAbilityPayload(action, stepOffset)
{
    action.startReading();
    if (stepOffset) { action.readDataString(); }
}
