var ACTION_SC_HEAL = SC_createUnitAction({
    unit: "SC_MEDIC",
    name: qsTr("Heal (25 energy)"),
    description: qsTr("Restore 2 HP to an adjacent friendly infantry unit."),
    icon: "repair",
    energy: 25,
    range: 1,
    target: function(caster, target)
    {
        return SC_isFriendly(caster, target) && target.getUnitType() === GameEnums.UnitType_Infantry &&
            target.getHp() < 10;
    },
    apply: function(caster, target)
    {
        target.setHp(Math.min(10, target.getHp() + 2));
    }
});
