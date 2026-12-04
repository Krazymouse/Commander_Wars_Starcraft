function SC_createWeapon(name, damageTable)
{
    var weapon = Object.create(WEAPON);
    weapon.getName = function() { return name; };
    weapon.damageTable = damageTable;
    weapon.getBaseDamage = function(unit)
    {
        var damage = damageTable[unit.getUnitDamageID()];
        return typeof damage === "number" ? damage : -1;
    };
    return weapon;
}
