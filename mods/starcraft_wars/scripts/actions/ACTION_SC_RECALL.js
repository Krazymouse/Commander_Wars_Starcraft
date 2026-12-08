var ACTION_SC_RECALL = SC_createUnitAction({
    unit: "SC_ARBITER",
    name: qsTr("Recall (75 energy)"),
    description: qsTr("Load an owned ground or air unit from anywhere on the map without spending the Arbiter's action. A loaded Arbiter cannot move."),
    icon: "load",
    energy: 75,
    global: true,
    consumesAction: false,
    ready: function(caster) { return caster.getLoadedUnitCount() < caster.getLoadingPlace(); },
    target: function(caster, target)
    {
        return target && target.getOwner() === caster.getOwner() && SC_isGroundOrAir(target) &&
            !SC_containsArbiter(target) && !SC_isOrdinaryTransport(target) &&
            target.getUnitID() !== "SC_FORCE_FIELD" && !SC_isInStasis(target);
    },
    apply: function(caster, target)
    {
        caster.loadUnit(target);
        SC_updateArbiterMovement(caster);
        target.setHasMoved(true);
    }
});
