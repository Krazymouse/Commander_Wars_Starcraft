var ACTION_SC_FUNGAL_GROWTH = SC_createUnitAction({
    unit: "SC_INFESTOR", name: qsTr("Fungal Growth (50 energy)"), icon: "icon_fire",
    description: qsTr("Enemy units in a five-tile cross take 1 nonlethal HP damage and have at most 1 movement on their next turn."),
    energy: 50, range: 3,
    target: function(caster, target, point) { return SC_visibleTo(caster, point); },
    apply: function(caster, target, point, map)
    {
        [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function(offset)
        {
            var x = point.x + offset[0], y = point.y + offset[1];
            var unit = map.onMap(x, y) ? map.getTerrain(x, y).getUnit() : null;
            if (unit && caster.getOwner().isEnemy(unit.getOwner()) && SC_isGroundOrAir(unit) && !SC_isJumpingIn(unit))
            {
                SC_zergDamage(unit);
                SC_setZergState(unit, SC_FUNGAL_CASTER, caster.getOwner().getPlayerID() + 1);
                SC_setZergUnitStatus(unit, SC_FUNGAL, 1, map);
            }
        });
    }
});
