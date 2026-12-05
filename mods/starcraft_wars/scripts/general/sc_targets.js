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
