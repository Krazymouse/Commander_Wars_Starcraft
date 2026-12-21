var ACTION_SC_HEAL = SC_createUnitAction({
    unit: "SC_MEDIC",
    name: qsTr("Heal"),
    description: qsTr("Restore 2 HP to an adjacent friendly infantry unit."),
    icon: "repair",
    energy: 50,
    range: 1,
    target: function(caster, target)
    {
        return SC_canHealInfantry(caster, target);
    },
    apply: function(caster, target, point, map, walking)
    {
        SC_MEDIC.showAid(caster, target, map, walking, "heal");
        target.setHp(Math.min(10, target.getHp() + 2));
    }
});
