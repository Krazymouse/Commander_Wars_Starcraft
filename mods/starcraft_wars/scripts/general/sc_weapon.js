function SC_createWeapon(name, damageTable)
{
    var weapon = Object.create(WEAPON);
    weapon.getName = function() { return name; };
    weapon.damageTable = damageTable;
    weapon.getBaseDamage = function(unit)
    {
        if (SC_isJumpingIn(unit)) { return -1; }
        var damage = damageTable[unit.getUnitDamageID()];
        return typeof damage === "number" ? damage : -1;
    };
    return weapon;
}


function SC_installJumpWeaponHook()
{
    if (WEAPON.scJumpWeaponHook || typeof WEAPON.getDamageFromTable !== "function")
    {
        return;
    }
    var stock = WEAPON.getDamageFromTable;
    WEAPON.getDamageFromTable = function(unit, damageTable, weaponId)
    {
        return SC_isJumpingIn(unit) ? -1 : stock.call(this, unit, damageTable, weaponId);
    };
    WEAPON.scJumpWeaponHook = true;
}
