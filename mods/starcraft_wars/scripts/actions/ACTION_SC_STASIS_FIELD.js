var ACTION_SC_STASIS_FIELD = SC_createUnitAction({
    unit: "SC_ARBITER",
    name: qsTr("Stasis Field"),
    description: qsTr("A visible ground or air unit skips its next turn of normal actions and can still counterattack."),
    icon: "wait",
    energy: 200,
    range: 3,
    target: function(caster, target)
    {
        return target && !SC_isJumpingIn(target) && SC_isGroundOrAir(target) && !target.isStealthed(caster.getOwner());
    },
    apply: function(caster, target, point, map, walking)
    {
        SC_scheduleStasis(target);
        SC_castArtwork(caster, map, walking, "stasis_field", 16, 100);
        map.getVariables().createVariable(SC_STASIS).writeDataInt32(1);
    }
});

SC_installStasisTurnHook();
