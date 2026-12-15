function SC_isGroundOrAir(unit)
{
    var type = unit.getUnitType();
    return type === GameEnums.UnitType_Infantry || type === GameEnums.UnitType_Ground ||
        type === GameEnums.UnitType_Hovercraft || type === GameEnums.UnitType_Air;
}

function SC_isFriendly(caster, target)
{
    var owner = caster.getOwner();
    return target && target !== caster &&
        (target.getOwner() === owner || owner.isAlly(target.getOwner()));
}

function SC_hasConventionalAmmo(unit)
{
    return (unit.getWeapon1ID() && unit.getMaxAmmo1() > 0 && unit.getAmmo1() < unit.getMaxAmmo1()) ||
        (unit.getWeapon2ID() && unit.getMaxAmmo2() > 0 && unit.getAmmo2() < unit.getMaxAmmo2());
}

function SC_containsArbiter(unit)
{
    if (unit.getUnitID() === "SC_ARBITER")
    {
        return true;
    }
    for (var i = 0; i < unit.getLoadedUnitCount(); ++i)
    {
        if (SC_containsArbiter(unit.getLoadedUnit(i)))
        {
            return true;
        }
    }
    return false;
}

// Keep existing infantry compatibility with vanilla units and decouple custom
// infantry eligibility from movement table choice.
var SC_INFANTRY_IDS = ["SC_MARINE", "SC_FIREBAT", "SC_MEDIC", "SC_MARAUDER",
                       "SC_GHOST", "SC_REAPER", "SC_ZEALOT", "SC_ADEPT", "SC_HIGH_TEMPLAR",
                       "SC_ZERGLING", "SC_BANELING", "SC_HYDRALISK"];

function SC_canHealInfantry(caster, target)
{
    return SC_isFriendly(caster, target) && target.getUnitType() === GameEnums.UnitType_Infantry &&
        target.getHp() < 10;
}

var SC_HEAVY_CARGO_IDS = SC_INFANTRY_IDS.concat([
    "SC_VULTURE", "SC_GOLIATH", "SC_SIEGE_TANK_TANK", "SC_SIEGE_TANK_SIEGE",
    "SC_VIKING_ASSAULT", "SC_DRAGOON", "SC_SENTRY", "SC_IMMORTAL", "SC_REAVER", "SC_ARCHON",
    "SC_ROACH", "SC_QUEEN", "SC_RAVAGER", "SC_LURKER_UNBURROWED", "SC_LURKER_BURROWED",
    "SC_INFESTOR", "SC_ULTRALISK", "SC_BROODLING"
]);

function SC_isOrdinaryTransport(unit)
{
    return unit.getUnitID() === "SC_MEDIVAC" || unit.getUnitID() === "SC_WARP_PRISM" ||
        unit.getUnitID() === "SC_OVERLORD";
}
