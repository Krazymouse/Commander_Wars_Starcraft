// Instant travel reuses native Load animation, then unloads in the same
// action. Ordinary Load is still available for stored cargo. The entrance
// and exit may already have acted.
function SC_nydusEntrance(action)
{
    var carrier = action.getMovementTarget();
    return carrier && SC_NYDUS_IDS.indexOf(carrier.getUnitID()) >= 0 ? carrier : null;
}

function SC_nydusLanding(cargo, center, tile, map)
{
    return map.onMap(tile.x, tile.y) && !map.getTerrain(tile.x, tile.y).getUnit() &&
        cargo.getBaseMovementCosts(tile.x, tile.y, center.x, center.y) > 0;
}

function SC_nydusExitTiles(cargo, entrance, point, map)
{
    if (!map.onMap(point.x, point.y)) { return []; }
    var exit = map.getTerrain(point.x, point.y).getUnit();
    if (!exit || exit === entrance || SC_NYDUS_IDS.indexOf(exit.getUnitID()) < 0 ||
        exit.getOwner() !== entrance.getOwner() || SC_zergState(exit, SC_NEURAL))
    {
        return [];
    }
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(function(offset)
    {
        return Qt.point(point.x + offset[0], point.y + offset[1]);
    }).filter(function(tile) { return SC_nydusLanding(cargo, point, tile, map); });
}

function SC_nydusExits(cargo, entrance, map)
{
    var units = map.getUnits(entrance.getOwner());
    var exits = [];
    for (var i = 0; i < units.size(); ++i)
    {
        var point = units.at(i).getPosition();
        if (SC_nydusExitTiles(cargo, entrance, point, map).length) { exits.push(point); }
    }
    return exits;
}

function SC_installNydusLoadHook()
{
    if (ACTION_LOAD.scNydusHook) { return; }
    var nativeActions = UNIT.getActions;
    UNIT.getActions = function(unit, map)
    {
        var actions = nativeActions.call(this, unit, map);
        // Native cargo compatibility and movement rules still decide whether
        // the added option is legal at the chosen destination.
        if (typeof actions === "string") { actions = actions.split(","); }
        return actions.indexOf("ACTION_LOAD") >= 0 ?
            actions.concat(["ACTION_SC_NYDUS_TRAVEL"]) : actions;
    };
    var nativePost = ACTION_LOAD.performPostAnimation;
    ACTION_LOAD.performPostAnimation = function(animation, map)
    {
        var travel = ACTION_SC_NYDUS_TRAVEL.pending;
        ACTION_SC_NYDUS_TRAVEL.pending = null;
        nativePost.call(this, animation, map);
        if (travel && travel.entrance.getLoadedUnit(0) === travel.cargo &&
            SC_nydusExitTiles(travel.cargo, travel.entrance, travel.exit, map).some(function(tile)
                { return SC_distance(tile, travel.tile) === 0; }))
        {
            travel.entrance.unloadUnit(travel.cargo, travel.tile);
            SC_restoreUnitEnergy(travel.cargo);
            travel.cargo.setHasMoved(true);
            SC_nydusTravelArtwork(travel.entrance, map.getTerrain(travel.exit.x, travel.exit.y).getUnit(), map);
        }
    };
    ACTION_LOAD.scNydusHook = true;
}

function SC_nydusTravelArtwork(entrance, exit, map)
{
    var structures = entrance === exit ? [entrance] : [entrance, exit];
    structures.forEach(function(unit)
    {
        if (unit && SC_NYDUS_IDS.indexOf(unit.getUnitID()) >= 0)
        {
            SC_castArtwork(unit, map, null, "travel", 12, 90);
        }
    });
}
