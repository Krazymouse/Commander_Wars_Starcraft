var ACTION_SC_NEURAL_PARASITE = SC_createUnitAction({
    unit: "SC_INFESTOR", name: qsTr("Neural Parasite (100 energy)"), icon: "wait",
    description: qsTr("Control and refresh an adjacent enemy until the end of your turn. Units with cargo and deployed CO units are ineligible."),
    energy: 100, range: 1,
    target: function(caster, target, point)
    {
        return SC_zergEnemy(caster, target, point) && !SC_isInStasis(target) &&
            !SC_zergState(target, SC_NEURAL) && !target.getLoadedUnitCount() &&
            target.getUnitRank() !== GameEnums.UnitRank_CO0 && target.getUnitRank() !== GameEnums.UnitRank_CO1;
    },
    apply: function(caster, target, point, map)
    {
        var capture = target.getCapturePoints();
        var original = target.getOwner().getPlayerID() + 1;
        target.setOwner(caster.getOwner());
        SC_setZergUnitStatus(target, SC_NEURAL, original, map);
        target.setCapturePoints(capture);
        target.setHasMoved(false);
    }
});
