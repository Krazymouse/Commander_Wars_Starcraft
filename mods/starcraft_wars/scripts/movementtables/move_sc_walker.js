var MOVE_SC_WALKER = Object.create(MOVE_CRAWLER);

MOVE_SC_WALKER.getName = function()
{
    return qsTr("Walker");
};

MOVE_SC_WALKER.getMovementpoints = function(terrain, unit, currentTerrain, trapChecking, map)
{
    var terrainId = terrain.getTerrainID();
    var blocked = ["MOUNTAIN", "SNOW_MOUNTAIN", "WASTE_MOUNTAIN",
                   "RIVER", "SEA", "LAKE", "ROUGH_SEA", "REAF", "FOG"];
    // Bridges and beaches can have a water base while offering a land surface.
    var crossing = ["BRIDGE", "BRIDGE1", "BRIDGE2", "BEACH"].indexOf(terrainId) >= 0;
    if (blocked.indexOf(terrainId) >= 0 ||
        (!crossing && blocked.indexOf(terrain.getBaseTerrainID()) >= 0))
    {
        return -1;
    }
    return MOVE_CRAWLER.getMovementpoints(terrain, unit, currentTerrain, trapChecking, map);
};
