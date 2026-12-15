var SC_OVERLORD = SC_createZergUnit({
    unitId: "SC_OVERLORD",
    name: qsTr("Overlord"),
    description: qsTr("Factory aircraft. Ventral Sacs unlocks two ground cargo slots. An empty Overlord can morph into an Overseer."),
    cost: 4000,
    movementType: "MOVE_AIR",
    movementPoints: 2,
    vision: 3,
    placeholder: TRANSPORTPLANE,
    actions: ["ACTION_SC_MORPH_OVERSEER", "ACTION_UNLOAD"],
    walk: SC_vehicleWalk("transportplane+walk+mask", 2, "moveair.wav")
});
