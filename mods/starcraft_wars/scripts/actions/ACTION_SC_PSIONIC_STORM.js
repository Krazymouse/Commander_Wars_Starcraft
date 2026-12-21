var ACTION_SC_PSIONIC_STORM = SC_createUnitAction({
    unit: "SC_HIGH_TEMPLAR",
    name: qsTr("Psionic Storm"),
    description: qsTr("Deal 2 nonlethal HP damage to all units in the five-tile cross. Can target through fog."),
    icon: "missile_icon",
    energy: 100,
    range: 3,
    target: function() { return true; },
    apply: function(caster, target, center, map, walking)
    {
        SC_damageCross(map, center, 2);
        SC_castArtwork(caster, map, walking, "cast", 16, 80);
    }
});
