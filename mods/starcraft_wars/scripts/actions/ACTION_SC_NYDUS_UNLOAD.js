var ACTION_SC_NYDUS_UNLOAD = SC_createUnitAction({
    unit: SC_NYDUS_IDS, name: qsTr("Nydus Unload"), icon: "unload",
    description: qsTr("Deploy this structure’s cargo beside this or another owned Nydus structure. Only the cargo spends its action."),
    zeroEnergy: true,
    consumesAction: false,
    stationary: true,
    nydusUnload: true,
    global: true,
    ready: function(unit) { return unit.getLoadedUnitCount() === 1 && !SC_zergState(unit, SC_NEURAL); },
    target: function(caster, target)
    {
        return target && SC_NYDUS_IDS.indexOf(target.getUnitID()) >= 0 &&
            target.getOwner() === caster.getOwner() && !SC_zergState(target, SC_NEURAL);
    },
    landingCenter: function(action, point) { return point; },
    landing: function(caster, action, map, point, tile)
    {
        return SC_nydusLanding(caster.getLoadedUnit(0), point, tile, map);
    },
    apply: function(caster, target, point, map, walking, landing)
    {
        var cargo = caster.getLoadedUnit(0);
        caster.unloadUnit(cargo, landing);
        SC_restoreUnitEnergy(cargo);
        cargo.setHasMoved(true);
        SC_nydusTravelArtwork(caster, target, map);
    }
});
