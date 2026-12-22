var ACTION_SC_SPAWN_BROODLING = SC_createUnitAction({
    unit: "SC_BROOD_LORD", name: qsTr("Spawn Broodling"), icon: "build",
    description: qsTr("After moving or while stationary, spawn a Broodling within four tiles. It can attack immediately and loses 5 HP on each subsequent owner turn."),
    zeroEnergy: true,
    range: 4,
    target: function(caster, target, point, map)
    {
        return SC_emptyGround(caster, point, map) && SC_visibleTo(caster, point);
    },
    apply: function(caster, target, point, map, walking)
    {
        var spawned = map.spawnUnit(point.x, point.y, "SC_BROODLING", caster.getOwner(), 0, true);
        if (!spawned) { return false; }
        SC_setZergState(spawned, SC_BROODLING_SPAWN, 1);
        spawned.setBaseMovementPoints(0);
        spawned.setFuel(0);
        spawned.setHasMoved(false);
        SC_castArtwork(caster, map, walking, "spawn", 12, 90);
    }
});
