var SC_NYDUS_NETWORK = SC_createZergUnit({
    unitId: "SC_NYDUS_NETWORK",
    name: qsTr("Nydus Network"),
    description: qsTr("Ground units can enter and immediately emerge next to another owned Nydus structure without spending either structure’s action. Spend 200 energy and the Network’s action to spawn a Worm."),
    cost: 0,
    movementType: "MOVE_SC_STATIONARY",
    movementPoints: 0,
    vision: 2,
    placeholder: NEOTANK,
    energy: true,
    abilities: ["ACTION_SC_SPAWN_NYDUS_WORM", "ACTION_SC_NYDUS_UNLOAD"]
});
