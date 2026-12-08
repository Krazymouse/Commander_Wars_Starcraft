var ACTION_SC_CLOAK = SC_createUnitAction({
    unit: "SC_GHOST",
    name: qsTr("Cloak (25 energy)"),
    description: qsTr("Cloak until turned off or unable to pay 20 energy at the start of a turn. Capturing exposes the Ghost."),
    icon: "stealth",
    energy: 25,
    ready: function(unit) { return !SC_isGhostCloaked(unit); },
    apply: function(unit) { SC_setGhostCloak(unit, true); }
});
