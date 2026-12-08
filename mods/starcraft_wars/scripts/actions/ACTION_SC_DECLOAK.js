var ACTION_SC_DECLOAK = SC_createUnitAction({
    unit: "SC_GHOST",
    name: qsTr("Decloak"),
    description: qsTr("Turn off Cloak and spend the Ghost's action."),
    icon: "stealth",
    ready: function(unit) { return SC_isGhostCloaked(unit); },
    apply: function(unit) { SC_setGhostCloak(unit, false); }
});
