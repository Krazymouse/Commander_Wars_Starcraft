var ACTION_SC_RESUPPLY = SC_createUnitAction({
    unit: "SC_MEDIC",
    name: qsTr("Resupply (25 energy)"),
    description: qsTr("Replenish conventional ammunition for an adjacent friendly unit. Does not restore Scarabs."),
    icon: "ration",
    energy: 25,
    range: 1,
    target: function(caster, target)
    {
        return SC_isFriendly(caster, target) &&
            target.getUnitID() !== "SC_REAVER" && SC_hasConventionalAmmo(target);
    },
    apply: function(caster, target)
    {
        if (target.getWeapon1ID() && target.getMaxAmmo1() > 0)
        {
            target.setAmmo1(target.getMaxAmmo1());
        }
        if (target.getWeapon2ID() && target.getMaxAmmo2() > 0)
        {
            target.setAmmo2(target.getMaxAmmo2());
        }
    }
});
