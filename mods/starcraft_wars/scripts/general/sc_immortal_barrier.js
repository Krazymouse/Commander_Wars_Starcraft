// Only spent barriers need save data. Loading a unit or starting a turn never refills it.
var SC_BARRIER_SPENT = "sc_immortal_barrier_spent";

function SC_hasBarrier(unit)
{
    return unit && unit.getUnitID() === "SC_IMMORTAL" &&
        !unit.getVariables().getVariable(SC_BARRIER_SPENT);
}

function SC_blockHit(unit)
{
    if (!SC_hasBarrier(unit)) { return false; }
    unit.getVariables().createVariable(SC_BARRIER_SPENT).writeDataInt32(1);
    unit.updateSprites(false);
    return true;
}

function SC_installBarrierHooks()
{
    if (typeof ACTION_FIRE === "undefined" || ACTION_FIRE.scBarrierHooks) { return; }
    ACTION_FIRE.scBarrierHooks = true;

    // Zero a legal strike before the other side calculates its return fire.
    // Preserve weapon selection and the engine's negative "no attack" sentinel.
    var strike = ACTION_FIRE.calcAttackerWeaponDamage;
    ACTION_FIRE.calcAttackerWeaponDamage = function(action, attacker, taken, pos, defender)
    {
        var result = strike.apply(this, arguments);
        if (result.x >= 0 && SC_hasBarrier(defender)) { result.x = 0; }
        return result;
    };
    var counter = ACTION_FIRE.calcDefenderWeaponDamage;
    ACTION_FIRE.calcDefenderWeaponDamage = function(action, attacker)
    {
        var result = counter.apply(this, arguments);
        if (result.width >= 0 && SC_hasBarrier(attacker)) { result.width = 0; }
        return result;
    };

    // Forecasts and AI simulations must never spend a charge.
    var battle = ACTION_FIRE.battle;
    ACTION_FIRE.battle = function(map, attacker, damage, weapon, x, y, retaliation, counterWeapon, dontKill, simulation)
    {
        var defender = map.getTerrain(x, y).getUnit();
        if (defender && !simulation)
        {
            if (damage >= 0 && SC_blockHit(defender)) { damage = 0; }
            if (retaliation >= 0 && SC_blockHit(attacker)) { retaliation = 0; }
        }
        return battle.call(this, map, attacker, damage, weapon, x, y, retaliation, counterWeapon, dontKill, simulation);
    };
}
