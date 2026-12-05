var MOVE_SC_WALKER = Object.create(MOVE_CRAWLER);

MOVE_SC_WALKER.getName = function()
{
    return qsTr("Walker");
};

MOVE_SC_WALKER.getMovementpoints = function(terrain, unit, currentTerrain, trapChecking, map)
{
    if (SC_isWaterOrMountain(terrain))
    {
        return -1;
    }
    return MOVE_CRAWLER.getMovementpoints(terrain, unit, currentTerrain, trapChecking, map);
};
