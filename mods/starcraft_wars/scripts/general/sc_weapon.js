function SC_createWeapon(name, damageTable, meteorDamage)
{
    var weapon = Object.create(WEAPON);
    weapon.getName = function() { return name; };
    // Terrain damage is a separate, opt-in channel. Keep the native invalid sentinel.
    weapon.getEnviromentDamage = function(id)
    {
        return id === "METEOR" && meteorDamage > 0 ? meteorDamage : -1;
    };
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
