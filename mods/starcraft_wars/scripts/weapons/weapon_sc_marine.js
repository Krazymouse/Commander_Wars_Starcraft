var WEAPON_SC_MARINE = Object.create(WEAPON);

WEAPON_SC_MARINE.getName = function()
{
    return qsTr("Marine Rifle");
};

// Approved Marine row from the v1.0 damage matrix.
WEAPON_SC_MARINE.damageTable = {
    SC_MARINE: 55,
    SC_FIREBAT: 25,
    SC_VULTURE: 45,
    SC_MEDIC: 65,
    SC_MARAUDER: 30,
    SC_BANSHEE: 20,
    SC_VIKING_FIGHTER: 15,
    SC_VIKING_ASSAULT: 15,
    SC_SIEGE_TANK_TANK: 20,
    SC_SIEGE_TANK_SIEGE: 20,
    SC_BATTLECRUISER: 5,
    SC_ZEALOT: 45,
    SC_OBSERVER: 55,
    SC_DRAGOON: 25,
    SC_HIGH_TEMPLAR: 65,
    SC_PHOENIX: 40,
    SC_IMMORTAL: 10,
    SC_REAVER: 25,
    SC_ARCHON: 5,
    SC_ARBITER: 40,
    SC_TEMPEST: 5,
    SC_GOLIATH: 20,
    SC_GHOST: 55,
    SC_REAPER: 65,
    SC_MEDIVAC: 35,
    SC_SENTRY: 65,
    SC_SCOUT: 20,
    SC_ADEPT: 45,
    SC_WARP_PRISM: 45,
    SC_FORCE_FIELD: 500,
    SC_ZERGLING: 70,
    SC_BANELING: 65,
    SC_ROACH: 25,
    SC_QUEEN: 45,
    SC_HYDRALISK: 50,
    SC_RAVAGER: 35,
    SC_LURKER_UNBURROWED: 80,
    SC_LURKER_BURROWED: 80,
    SC_INFESTOR: 55,
    SC_ULTRALISK: 2,
    SC_OVERLORD: 45,
    SC_OVERSEER: 45,
    SC_MUTALISK: 25,
    SC_CORRUPTOR: 8,
    SC_BROOD_LORD: 5,
    SC_BROODLING: 95,
    SC_VIPER: 20,
    SC_NYDUS_NETWORK: 3,
    SC_NYDUS_WORM: 45
};

WEAPON_SC_MARINE.getBaseDamage = function(unit)
{
    var damage = WEAPON_SC_MARINE.damageTable[unit.getUnitDamageID()];
    // Avoid the native table helper's fallback to the defender's damage hook.
    return typeof damage === "number" ? damage : -1;
};

WEAPON_SC_MARINE.getEnviromentDamage = function(id)
{
    return id === "METEOR" ? 15 : -1;
};
