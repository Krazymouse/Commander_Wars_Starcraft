var SC_NYDUS_NETWORK = SC_createZergUnit({
    unitId: "SC_NYDUS_NETWORK",
    name: qsTr("Nydus Network"),
    description: qsTr("Stationary transport entrance with one ground cargo slot. Spend 200 energy to spawn a Worm."),
    cost: 0,
    movementType: "MOVE_SC_STATIONARY",
    movementPoints: 0,
    vision: 2,
    placeholder: NEOTANK,
    energy: true,
    abilities: ["ACTION_SC_SPAWN_NYDUS_WORM", "ACTION_SC_NYDUS_UNLOAD"],
    walk: SC_vehicleWalk("neotank+walk+mask", 1, "movetank.wav")
});
