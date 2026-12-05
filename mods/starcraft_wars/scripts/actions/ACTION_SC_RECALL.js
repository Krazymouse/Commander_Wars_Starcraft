var ACTION_SC_RECALL = SC_createUnitAction({
    unit: "SC_ARBITER",
    name: qsTr("Recall (75 energy)"),
    description: qsTr("Load one owned ground or air unit from anywhere on the map. Cannot Recall another Arbiter."),
    icon: "load",
    energy: 75,
    global: true,
    ready: function(caster) { return caster.getLoadedUnitCount() < caster.getLoadingPlace(); },
    target: function(caster, target)
    {
        return target && target.getOwner() === caster.getOwner() && SC_isGroundOrAir(target) &&
            !SC_containsArbiter(target);
    },
    apply: function(caster, target)
    {
        caster.loadUnit(target);
        target.setHasMoved(true);
    }
});
