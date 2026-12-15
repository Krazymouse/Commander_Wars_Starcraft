var SC_BROOD_LORD = SC_createZergUnit({
    unitId: "SC_BROOD_LORD",
    name: qsTr("Brood Lord"),
    description: qsTr("While stationary, deploys a Broodling within four tiles."),
    cost: 28000,
    movementType: "MOVE_AIR",
    movementPoints: 2,
    vision: 3,
    placeholder: BOMBER,
    abilities: ["ACTION_SC_SPAWN_BROODLING"],
    walk: SC_vehicleWalk("bomber+walk+mask", 2, "moveair.wav")
});
