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
    return qsTr("Raynor recruits Terran ground units at Factories and aircraft at Airports.");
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
    return qsTr("Unavailable in this version.");
};

// Native power eligibility reads the star meter directly. Keep combat from
// charging it while both powers are unfinished.
CO_SC_RAYNOR.gainPowerstar = function()
{
};

CO_SC_RAYNOR.getCOUnits = function(co, building)
{
    return SC_getProductionChanges(building, {
        FACTORY: ["SC_MARINE", "SC_FIREBAT", "SC_VULTURE", "SC_MEDIC", "SC_MARAUDER", "SC_SIEGE_TANK_TANK"],
        AIRPORT: ["SC_BANSHEE", "SC_VIKING_FIGHTER", "SC_BATTLECRUISER"]
    });
};
