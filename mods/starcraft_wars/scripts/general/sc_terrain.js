function SC_isWaterOrMountain(terrain)
{
    var terrainId = terrain.getTerrainID();
    var blocked = ["MOUNTAIN", "SNOW_MOUNTAIN", "WASTE_MOUNTAIN",
                   "RIVER", "SEA", "LAKE", "ROUGH_SEA", "REAF", "FOG"];
    // Bridges and beaches can have a water base while offering a land surface.
    var crossing = ["BRIDGE", "BRIDGE1", "BRIDGE2", "BEACH"].indexOf(terrainId) >= 0;
    return blocked.indexOf(terrainId) >= 0 ||
           (!crossing && blocked.indexOf(terrain.getBaseTerrainID()) >= 0);
}
