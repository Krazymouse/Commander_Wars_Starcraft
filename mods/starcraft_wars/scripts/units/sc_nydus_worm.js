var SC_NYDUS_WORM = SC_createZergUnit({
    unitId: "SC_NYDUS_WORM",
    name: qsTr("Nydus Worm"),
    description: qsTr("Stationary transport entrance with one ground cargo slot. Deploy cargo next to another owned Nydus structure."),
    cost: 0,
    movementType: "MOVE_SC_STATIONARY",
    movementPoints: 0,
    vision: 1,
    placeholder: PIPERUNNER,
    abilities: ["ACTION_SC_NYDUS_UNLOAD"],
    walk: SC_vehicleWalk("piperunner+walk+mask", 1, "movetank.wav")
});
