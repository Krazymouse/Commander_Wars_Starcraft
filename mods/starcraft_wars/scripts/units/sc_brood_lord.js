var SC_BROOD_LORD = SC_createZergUnit({
    unitId: "SC_BROOD_LORD",
    name: qsTr("Brood Lord"),
    description: qsTr("Deploys a Broodling within four tiles after moving or while stationary."),
    cost: 24000,
    movementType: "MOVE_AIR",
    movementPoints: 2,
    vision: 3,
    placeholder: BOMBER,
    abilities: ["ACTION_SC_SPAWN_BROODLING"]
});

SC_bindCast(SC_BROOD_LORD, "SC_BROOD_LORD", "spawn", 12, 90);
