var SC_WARP_PRISM = SC_createUnit({
    name: qsTr("Warp Prism"),
    description: qsTr("Carries two ground units including heavy vehicles."),
    cost: 7000,
    movementType: "MOVE_AIR",
    movementPoints: 7,
    vision: 3,
    placeholder: TRANSPORTPLANE,
    actions: ["ACTION_UNLOAD"],
    walk: SC_vehicleWalk("transportplane+walk+mask", 2, "moveair.wav")
});

SC_WARP_PRISM.getLoadingPlace = function() { return 2; };
SC_WARP_PRISM.getTransportUnits = function() { return SC_HEAVY_CARGO_IDS; };
var SC_initWarpPrism = SC_WARP_PRISM.init;
SC_WARP_PRISM.init = function(unit)
{
    SC_initWarpPrism(unit);
    SC_installArbiterUnloadHook();
};
