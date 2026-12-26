var SC_NYDUS_WORM = SC_createZergUnit({
    unitId: "SC_NYDUS_WORM",
    name: qsTr("Nydus Worm"),
    description: qsTr("Ground units can travel between owned Nydus structures or unload beside this Worm or another owned exit. Only the passenger spends its action."),
    cost: 0,
    movementType: "MOVE_SC_STATIONARY",
    movementPoints: 0,
    vision: 1,
    placeholder: PIPERUNNER,
    abilities: ["ACTION_SC_NYDUS_UNLOAD"]
});

SC_bindCast(SC_NYDUS_WORM, "SC_NYDUS_WORM", "entrance", 32, 80);
SC_bindCast(SC_NYDUS_WORM, "SC_NYDUS_WORM", "travel", 12, 90);
