var ACTION_SC_PSIONIC_STORM = SC_createUnitAction({
    unit: "SC_HIGH_TEMPLAR",
    name: qsTr("Psionic Storm (50 energy)"),
    description: qsTr("Deal 2 nonlethal HP damage to all units in the five-tile cross. Can target through fog."),
    icon: "missile_icon",
    energy: 50,
    range: 3,
    target: function() { return true; },
    apply: function(caster, target, center, map)
    {
        SC_damageCross(map, center, 2);
    }
});
