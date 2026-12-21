var ACTION_SC_CLOAK = SC_createUnitAction({
    unit: ["SC_GHOST", "SC_BANSHEE"],
    name: qsTr("Cloak"),
    description: qsTr("Cloak until turned off or unable to pay 50 energy at the start of a turn. Capturing exposes the Ghost."),
    icon: "stealth",
    energy: 50,
    ready: function(unit) { return SC_unitResearch(unit, "CLOAKING") && !SC_isGhostCloaked(unit); },
    apply: function(unit, target, point, map, walking) { SC_setGhostCloak(unit, true, map, walking); }
});
