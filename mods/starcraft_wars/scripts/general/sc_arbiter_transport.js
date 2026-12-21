function SC_updateArbiterMovement(arbiter)
{
    arbiter.setBaseMovementPoints(arbiter.getLoadedUnitCount() > 0 ? 0 : 5);
}

function SC_installArbiterMovementHook()
{
    if (MOVE_AIR.scArbiterHook)
    {
        return;
    }
    var stockMovement = MOVE_AIR.getMovementpoints;
    MOVE_AIR.getMovementpoints = function(terrain, unit, currentTerrain, trapChecking, map)
    {
        // This also locks pre-update saves that stored a loaded Arbiter with five base points.
        if (unit && unit.getUnitID() === "SC_ARBITER" && unit.getLoadedUnitCount() > 0 &&
            terrain !== currentTerrain)
        {
            return -1;
        }
        return stockMovement.call(this, terrain, unit, currentTerrain, trapChecking, map);
    };
    MOVE_AIR.scArbiterHook = true;
}

function SC_getSiegeUnloadFields(action, cargo, map)
{
    // Stationary Siege form keeps its ID while being put down on a legal ground tile.
    var to = action.getActionTarget();
    var surface = map.getTerrain(to.x, to.y);
    var fields = [];
    if (MOVE_TANK.getMovementpoints(surface, cargo, surface, false, map) <= 0)
    {
        return fields;
    }
    for (var y = to.y - 1; y <= to.y + 1; ++y)
    {
        for (var x = to.x - 1; x <= to.x + 1; ++x)
        {
            var point = Qt.point(x, y);
            if (SC_distance(point, to) !== 1 || !map.onMap(x, y))
            {
                continue;
            }
            var terrain = map.getTerrain(x, y);
            var occupant = terrain.getUnit();
            if (MOVE_TANK.getMovementpoints(terrain, cargo, surface, false, map) > 0 &&
                (!occupant || occupant === action.getTargetUnit() || occupant.isStealthed(cargo.getOwner())))
            {
                fields.push(point);
            }
        }
    }
    return fields;
}

function SC_validateArbiterUnload(action, map, carrier)
{
    var steps = action.getInputStep();
    if (steps < 3 || steps % 2 !== 1 || steps > carrier.getLoadedUnitCount() * 2 + 1)
    {
        return false;
    }
    var selected = [];
    var destinations = [];
    action.startReading();
    for (var i = 1; i < steps; i += 2)
    {
        var key = action.readDataString();
        var index = Number(key);
        var x = action.readDataInt32();
        var y = action.readDataInt32();
        if (key !== String(index) || !Number.isInteger(index) || !carrier.getLoadedUnit(index) ||
            selected.indexOf(index) >= 0 || !map.onMap(x, y))
        {
            return false;
        }
        var tile = x + "," + y;
        var occupant = map.getTerrain(x, y).getUnit();
        if (destinations.indexOf(tile) >= 0 || (occupant && occupant !== carrier) ||
            !ACTION_UNLOAD.getUnloadFields(action, index, map).some(function(point)
            {
                return point.x === x && point.y === y;
            }))
        {
            return false;
        }
        selected.push(index);
        destinations.push(tile);
    }
    return action.readDataString() === "ACTION_WAIT";
}

function SC_installArbiterUnloadHook()
{
    if (typeof ACTION_UNLOAD === "undefined" || ACTION_UNLOAD.scArbiterHook)
    {
        return;
    }
    var stockFields = ACTION_UNLOAD.getUnloadFields;
    var stockPerform = ACTION_UNLOAD.perform;
    var stockPostAnimation = ACTION_UNLOAD.performPostAnimation;
    ACTION_UNLOAD.getUnloadFields = function(action, index, map)
    {
        var carrier = action.getTargetUnit();
        var cargo = carrier && carrier.getLoadedUnit(index);
        if (cargo && (carrier.getUnitID() === "SC_ARBITER" || carrier.getUnitID() === "SC_WARP_PRISM") && cargo.getUnitID() === "SC_SIEGE_TANK_SIEGE")
        {
            return SC_getSiegeUnloadFields(action, cargo, map);
        }
        return stockFields.call(this, action, index, map);
    };
    ACTION_UNLOAD.perform = function(action, map)
    {
        var carrier = action.getTargetUnit();
        if (carrier && (carrier.getUnitID() === "SC_ARBITER" || SC_isOrdinaryTransport(carrier)) &&
            (!SC_actionUnit(action, map, carrier.getUnitID(), true) || !SC_validateArbiterUnload(action, map, carrier)))
        {
            return;
        }
        stockPerform.call(this, action, map);
    };
    ACTION_UNLOAD.performPostAnimation = function(postAnimation, map)
    {
        var carrier = ACTION_UNLOAD.postAnimationUnit;
        if (!carrier || (carrier.getUnitID() !== "SC_ARBITER" && !SC_isOrdinaryTransport(carrier)))
        {
            stockPostAnimation.call(this, postAnimation, map);
            return;
        }
        var cargo = ACTION_UNLOAD.postAnimationTransportUnits.slice();
        var x = ACTION_UNLOAD.postAnimationTransportUnitsPosX.slice();
        var y = ACTION_UNLOAD.postAnimationTransportUnitsPosY.slice();
        stockPostAnimation.call(this, postAnimation, map);
        if (carrier.getUnitID() === "SC_MEDIVAC") { SC_MEDIVAC.showBay(carrier, map, "+unload"); }
        for (var i = 0; i < cargo.length; ++i)
        {
            if (map.getTerrain(x[i], y[i]).getUnit() === cargo[i])
            {
                var refresh = carrier.getUnitID() === "SC_MEDIVAC" && SC_unitResearch(carrier, "RAPID_DEPLOYMENT") &&
                    SC_INFANTRY_IDS.indexOf(cargo[i].getUnitID()) >= 0 && !SC_isInStasis(cargo[i]);
                SC_restoreUnitEnergy(cargo[i]);
                cargo[i].setHasMoved(!refresh);
            }
        }
        if (carrier.getUnitID() === "SC_ARBITER")
        {
            SC_updateArbiterMovement(carrier);
        }
    };
    ACTION_UNLOAD.scArbiterHook = true;
}
