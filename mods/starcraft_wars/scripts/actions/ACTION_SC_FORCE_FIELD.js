var ACTION_SC_FORCE_FIELD = SC_createUnitAction({
    unit: "SC_SENTRY",
    name: qsTr("Force Field (50 energy)"),
    description: qsTr("Place a temporary ground blocker on an empty neighboring land tile. Lasts until the end of your next turn."),
    icon: "wait",
    energy: 50,
    range: 1,
    target: function(unit, target, point, map)
    {
        var terrain = map.getTerrain(point.x, point.y);
        var limit = map.getGameRules().getUnitLimit();
        return !target && !SC_isWaterOrMountain(terrain) &&
            (limit <= 0 || unit.getOwner().getUnitCount() < limit);
    },
    apply: function(caster, target, point, map)
    {
        var field = map.spawnUnit(point.x, point.y, "SC_FORCE_FIELD", caster.getOwner(), 0, true);
        if (!field)
        {
            return false;
        }
        field.getVariables().createVariable(SC_FORCE_FIELD_EXPIRY).writeDataInt32(map.getCurrentDay() + 1);
        field.setHasMoved(true);
        return true;
    }
});
