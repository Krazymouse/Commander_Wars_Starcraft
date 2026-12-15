var ACTION_SC_SPAWN_NYDUS_WORM = SC_createUnitAction({
    unit: "SC_NYDUS_NETWORK", name: qsTr("Spawn Nydus Worm"), icon: "build",
    description: qsTr("Spend 200 energy and the Network’s action to spawn a Worm on a visible, vacant ground tile."),
    energy: 200, mapTiles: true,
    target: function(caster, target, point, map)
    {
        return SC_emptyGround(caster, point, map) && SC_visibleTo(caster, point);
    },
    apply: function(caster, target, point, map)
    {
        return !!map.spawnUnit(point.x, point.y, "SC_NYDUS_WORM", caster.getOwner(), 0, true);
    }
});
