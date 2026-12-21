var ACTION_SC_RESUPPLY = SC_createUnitAction({
    unit: "SC_MEDIC",
    name: qsTr("Resupply"),
    description: qsTr("Replenish conventional ammunition for an adjacent friendly unit. Does not restore Scarabs."),
    icon: "ration",
    energy: 50,
    range: 1,
    target: function(caster, target)
    {
        return SC_isFriendly(caster, target) &&
            target.getUnitID() !== "SC_REAVER" && SC_hasConventionalAmmo(target);
    },
    apply: function(caster, target, point, map, walking)
    {
        SC_MEDIC.showAid(caster, target, map, walking, "resupply");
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
