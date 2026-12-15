var SC_QUEEN = SC_createZergUnit({
    unitId: "SC_QUEEN",
    name: qsTr("Queen"),
    description: qsTr("Attacks ground and air and heals adjacent friendly Zerg with Transfusion."),
    cost: 6000,
    movementType: "MOVE_TANK",
    movementPoints: 2,
    vision: 3,
    placeholder: FLAK,
    weapon: "WEAPON_SC_QUEEN",
    energy: true,
    abilities: ["ACTION_SC_TRANSFUSION"],
    walk: SC_vehicleWalk("flak+walk+mask", 1, "movetank.wav")
});
