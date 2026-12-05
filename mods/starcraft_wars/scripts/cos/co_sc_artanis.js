var CO_SC_ARTANIS = Object.create(CO);

CO_SC_ARTANIS.init = function(co)
{
    co.setPowerStars(6);
    co.setSuperpowerStars(2);
};

CO_SC_ARTANIS.getName = function()
{
    return qsTr("Artanis");
};

CO_SC_ARTANIS.getCOArmy = function()
{
    return "BM";
};

CO_SC_ARTANIS.getCODescription = function()
{
    return qsTr("Artanis recruits Protoss ground units at Factories and Protoss aircraft at Airports.");
};

CO_SC_ARTANIS.getPowerName = function()
{
    return qsTr("Orbital Strike");
};

CO_SC_ARTANIS.getSuperPowerName = function()
{
    return qsTr("Shield Overcharge");
};

CO_SC_ARTANIS.getPowerDescription = CO_SC_ARTANIS.getSuperPowerDescription = function()
{
    return qsTr("Unavailable in this version.");
};

CO_SC_ARTANIS.gainPowerstar = function()
{
};

CO_SC_ARTANIS.getCOUnits = function(co, building)
{
    return SC_getProductionChanges(building, {
        FACTORY: ["SC_ZEALOT", "SC_DRAGOON", "SC_HIGH_TEMPLAR", "SC_IMMORTAL", "SC_REAVER", "SC_ARCHON"],
        AIRPORT: ["SC_OBSERVER", "SC_PHOENIX", "SC_ARBITER", "SC_TEMPEST"]
    });
};
