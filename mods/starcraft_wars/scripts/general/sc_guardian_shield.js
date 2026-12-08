var SC_GUARDIAN_UNTIL = "sc_guardian_until";

function SC_guardianDefense(unit, x, y, attacker, ax, ay, isAttacker, action, luckMode, map)
{
    var expiry = unit.getVariables().getVariable(SC_GUARDIAN_UNTIL);
    if (!expiry || !map)
    {
        return 0;
    }
    var day = map.getCurrentDay();
    var until = expiry.readDataInt32();
    return day < until || (day === until &&
        map.getCurrentPlayer().getPlayerID() < unit.getOwner().getPlayerID()) ? 20 : 0;
}
