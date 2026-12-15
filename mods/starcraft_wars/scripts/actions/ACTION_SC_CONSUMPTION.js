var ACTION_SC_CONSUMPTION = SC_createUnitAction({
    unit: "SC_INFESTOR", name: qsTr("Consumption"), icon: "repair",
    description: qsTr("Sacrifice an adjacent owned Zerg unit to refill this Infestor’s energy."),
    range: 1,
    ready: function(unit) { return SC_unitResearch(unit, "CONSUMPTION"); },
    target: function(caster, target)
    {
        return target && target.getOwner() === caster.getOwner() &&
            SC_ZERG_UNITS.indexOf(target.getUnitID()) >= 0 && target.getUnitID() !== "SC_BROODLING" &&
            !SC_zergState(target, SC_NEURAL);
    },
    apply: function(caster, target)
    {
        target.killUnit();
        SC_setEnergy(caster, 100);
    }
});
