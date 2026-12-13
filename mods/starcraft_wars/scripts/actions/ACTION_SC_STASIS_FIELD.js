var ACTION_SC_STASIS_FIELD = SC_createUnitAction({
    unit: "SC_ARBITER",
    name: qsTr("Stasis Field (100 energy)"),
    description: qsTr("A visible ground or air unit skips its next turn of normal actions and can still counterattack."),
    icon: "wait",
    energy: 100,
    range: 3,
    target: function(caster, target)
    {
        return target && !SC_isJumpingIn(target) && SC_isGroundOrAir(target) && !target.isStealthed(caster.getOwner());
    },
    apply: function(caster, target, point, map)
    {
        SC_scheduleStasis(target);
        map.getVariables().createVariable(SC_STASIS).writeDataInt32(1);
    }
});

SC_installStasisTurnHook();
