var ACTION_SC_GUARDIAN_SHIELD = SC_createUnitAction({
    unit: "SC_SENTRY",
    name: qsTr("Guardian Shield"),
    description: qsTr("Give this Sentry and orthogonally adjacent owned units +20 defense until the next owner turn. Does not stack."),
    icon: "repair",
    energy: 100,
    apply: function(caster, target, point, map)
    {
        var origin = caster.getPosition();
        var offsets = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
        offsets.forEach(function(offset)
        {
            var x = origin.x + offset[0], y = origin.y + offset[1];
            var unit = map.onMap(x, y) && map.getTerrain(x, y).getUnit();
            if (unit && unit.getOwner() === caster.getOwner() && unit.getUnitID() !== "SC_FORCE_FIELD")
            {
                // Custom units use the serialized expiry hook. Stock units can use their native, one-turn bonus.
                if (unit.getUnitID().indexOf("SC_") !== 0 &&
                    !SC_guardianDefense(unit, x, y, null, 0, 0, false, null, 0, map))
                {
                    unit.addDefensiveBonus(20, 1);
                }
                unit.getVariables().createVariable(SC_GUARDIAN_UNTIL).writeDataInt32(map.getCurrentDay() + 1);
                if ((unit.getUnitID() === "SC_SENTRY" || unit.getUnitID() === "SC_IMMORTAL") && unit.updateSprites)
                {
                    unit.updateSprites(false);
                }
            }
        });
    }
});
