var ACTION_SC_PRISM_PHASE = SC_createUnitAction({
    unit: "SC_WARP_PRISM", name: qsTr("Phase Mode"), icon: "wait",
    description: qsTr("Deploy after moving. The Prism becomes stationary and may warp in purchased ground units on subsequent turns. Cargo is retained."),
    ready: function(unit) { return !SC_isPrismPhased(unit); },
    apply: function(unit, target, point, map, walking)
    {
        SC_setPrismMode(unit, true);
        SC_castArtwork(unit, map, walking, "deploy", 20, 85);
    }
});
