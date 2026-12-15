var ACTION_SC_TRANSFUSION = SC_createUnitAction({
    unit: "SC_QUEEN", name: qsTr("Transfusion (25 energy)"), icon: "repair",
    description: qsTr("Heal an adjacent friendly Zerg unit by up to 2 HP."),
    energy: 25, range: 1,
    target: function(caster, target)
    {
        return SC_isFriendly(caster, target) && SC_ZERG_UNITS.indexOf(target.getUnitID()) >= 0 && target.getHp() < 10;
    },
    apply: function(caster, target) { target.setHp(Math.min(10, target.getHp() + 2)); }
});
