var ACTION_SC_PRISM_TRANSPORT = SC_createUnitAction({
    unit: "SC_WARP_PRISM", name: qsTr("Transport Mode"), icon: "wait",
    description: qsTr("Return to Transport Mode. The Prism may move again next turn. Cargo is retained."),
    stationary: true,
    ready: function(unit) { return SC_isPrismPhased(unit); },
    apply: function(unit, target, point, map, walking)
    {
        SC_setPrismMode(unit, false);
        SC_castArtwork(unit, map, walking, "retract", 20, 85);
    }
});
