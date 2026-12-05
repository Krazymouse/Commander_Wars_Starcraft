function SC_getPowerCombatBonus(co, unit)
{
    return unit && unit.getOwner() === co.getOwner() && CO.isActive(co) &&
        co.getPowerMode() !== GameEnums.PowerMode_Off ? 10 : 0;
}
