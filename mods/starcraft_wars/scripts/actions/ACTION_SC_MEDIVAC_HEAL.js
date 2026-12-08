var ACTION_SC_MEDIVAC_HEAL = SC_createUnitAction({
    unit: "SC_MEDIVAC",
    name: qsTr("Heal (25 energy)"),
    description: qsTr("Restore 2 HP to an adjacent friendly infantry unit."),
    icon: "repair",
    energy: 25,
    range: 1,
    target: function(caster, target)
    {
        return SC_canHealInfantry(caster, target);
    },
    apply: function(caster, target)
    {
        target.setHp(Math.min(10, target.getHp() + 2));
    }
});
