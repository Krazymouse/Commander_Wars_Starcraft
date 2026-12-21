var ACTION_SC_RECALL = SC_createUnitAction({
    unit: "SC_ARBITER",
    name: qsTr("Recall"),
    description: qsTr("Load an owned ground or air unit from anywhere on the map without spending the Arbiter's action. A loaded Arbiter cannot move."),
    icon: "load",
    energy: 150,
    global: true,
    consumesAction: false,
    ready: function(caster) { return !SC_zergState(caster, SC_NEURAL) && caster.getLoadedUnitCount() < caster.getLoadingPlace(); },
    target: function(caster, target)
    {
        return target && target.getOwner() === caster.getOwner() && SC_isGroundOrAir(target) &&
            !SC_zergState(target, SC_NEURAL) && !SC_containsArbiter(target) && !SC_isOrdinaryTransport(target) &&
            target.getUnitID() !== "SC_FORCE_FIELD" && SC_NYDUS_IDS.indexOf(target.getUnitID()) === -1 && !SC_isInStasis(target);
    },
    apply: function(caster, target, point, map, walking)
    {
        SC_restoreUnitEnergy(target);
        caster.loadUnit(target);
        SC_updateArbiterMovement(caster);
        target.setHasMoved(true);
        SC_castArtwork(caster, map, walking, "recall", 16, 100);
    }
});
