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
        var offsets = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
        for (var i = 0; i < offsets.length; ++i)
        {
            var x = center.x + offsets[i][0];
            var y = center.y + offsets[i][1];
            var affected = map.onMap(x, y) ? map.getTerrain(x, y).getUnit() : null;
            if (affected && affected.getHp() > 1)
            {
                affected.setHp(Math.max(1, affected.getHp() - 2));
            }
        }
    }
});
