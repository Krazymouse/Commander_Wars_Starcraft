var ACTION_SC_NYDUS_UNLOAD = SC_createUnitAction({
    unit: SC_NYDUS_IDS, name: qsTr("Nydus Unload"), icon: "unload",
    description: qsTr("Deploy this structure’s cargo next to another owned Nydus structure. Both cargo and source spend their action."),
    zeroEnergy: true,
    global: true,
    ready: function(unit) { return unit.getLoadedUnitCount() === 1 && !SC_zergState(unit, SC_NEURAL); },
    target: function(caster, target)
    {
        return target && target !== caster && SC_NYDUS_IDS.indexOf(target.getUnitID()) >= 0 &&
            target.getOwner() === caster.getOwner() && !SC_zergState(target, SC_NEURAL);
    },
    landingCenter: function(action, point) { return point; },
    landing: function(caster, action, map, point, tile)
    {
        return !map.getTerrain(tile.x, tile.y).getUnit() &&
            caster.getLoadedUnit(0).getBaseMovementCosts(tile.x, tile.y, point.x, point.y) > 0;
    },
    apply: function(caster, target, point, map, walking, landing)
    {
        var cargo = caster.getLoadedUnit(0);
        caster.unloadUnit(cargo, landing);
        SC_restoreUnitEnergy(cargo);
        cargo.setHasMoved(true);
    }
});
