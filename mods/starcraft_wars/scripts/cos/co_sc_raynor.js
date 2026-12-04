var CO_SC_RAYNOR = Object.create(CO);

CO_SC_RAYNOR.init = function(co)
{
    co.setPowerStars(4);
    co.setSuperpowerStars(2);
};

CO_SC_RAYNOR.getName = function()
{
    return qsTr("Raynor");
};

CO_SC_RAYNOR.getCOArmy = function()
{
    // Use an existing army group in the native commander selector.
    return "OS";
};

CO_SC_RAYNOR.getCODescription = function()
{
    return qsTr("Raynor recruits Marines at Factories.");
};

CO_SC_RAYNOR.getPowerName = function()
{
    return qsTr("Stimpack");
};

CO_SC_RAYNOR.getSuperPowerName = function()
{
    return qsTr("Orbital Command");
};

CO_SC_RAYNOR.getPowerDescription = CO_SC_RAYNOR.getSuperPowerDescription = function()
{
    return qsTr("Unavailable in Phase 1.");
};

// Native power eligibility reads the star meter directly. Keep combat from
// charging it while both powers are unfinished.
CO_SC_RAYNOR.gainPowerstar = function()
{
};

CO_SC_RAYNOR.getCOUnits = function(co, building)
{
    var isFactory = building.getBuildingID() === "FACTORY";
    var buildList = building.getOwner().getBuildList();
    var changes = isFactory ? ["SC_MARINE"] : [];

    // The engine applies these removals after all CO additions and then
    // intersects the result with this player's enabled build list.
    for (var i = 0; i < buildList.length; ++i)
    {
        if (!isFactory || buildList[i] !== "SC_MARINE")
        {
            changes.push("-" + buildList[i]);
        }
    }
    return changes;
};
