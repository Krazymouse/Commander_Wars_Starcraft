var ACTION_SC_DECLOAK = SC_createUnitAction({
    unit: ["SC_GHOST", "SC_BANSHEE"],
    name: qsTr("Decloak"),
    description: qsTr("Turn off Cloak and spend this unit’s action."),
    zeroEnergy: true,
    icon: "stealth",
    ready: function(unit) { return SC_isGhostCloaked(unit); },
    apply: function(unit, target, point, map, walking) { SC_setGhostCloak(unit, false, map, walking); }
});
