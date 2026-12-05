var ACTION_SC_CREATE_SCARAB = SC_createUnitAction({
    unit: "SC_REAVER",
    name: qsTr("Create Scarab (250 funds)"),
    description: qsTr("Pay 250 funds to make one Scarab."),
    icon: "ration",
    ready: function(unit)
    {
        return unit.getAmmo1() < unit.getMaxAmmo1() && unit.getOwner().getFunds() >= 250;
    },
    apply: function(unit)
    {
        unit.getOwner().addFunds(-250);
        unit.setAmmo1(unit.getAmmo1() + 1);
    }
});
