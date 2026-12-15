var ACTION_SC_BLINDING_CLOUD = SC_createUnitAction({
    unit: "SC_VIPER", name: qsTr("Blinding Cloud (100 energy)"), icon: "wait",
    description: qsTr("One enemy ground unit cannot fire or counterattack through the end of its next turn."),
    energy: 100, range: 3,
    target: function(caster, target, point)
    {
        return SC_zergEnemy(caster, target, point) && target.getUnitType() !== GameEnums.UnitType_Air;
    },
    apply: function(caster, target, point, map)
    {
        SC_installCloudWeaponHooks(map);
        SC_setZergUnitStatus(target, SC_CLOUD, 1, map);
    }
});
