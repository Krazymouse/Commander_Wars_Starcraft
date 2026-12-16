function SC_getPowerCombatBonus(co, unit)
{
    return unit && unit.getOwner() === co.getOwner() && CO.isActive(co) &&
        co.getPowerMode() !== GameEnums.PowerMode_Off ? 10 : 0;
}

// Keep native gain rules, zone modifiers, bonuses and activation scaling.
function SC_gainPowerstar(co, fundsDamage, x, y, hpDamage, defender, counterAttack, map)
{
    var gain = CO.getStarGain(co, fundsDamage, x, y, hpDamage, defender, counterAttack, map);
    co.setPowerFilled(co.getPowerFilled() + 2.5 * gain);
}
