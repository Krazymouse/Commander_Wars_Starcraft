var SC_VIPER = SC_createZergUnit({
    unitId: "SC_VIPER",
    name: qsTr("Viper"),
    description: qsTr("Flying spellcaster. Abduct repositions enemies and Blinding Cloud stops a ground unit from attacking or counterattacking."),
    cost: 12000,
    movementType: "MOVE_AIR",
    movementPoints: 5,
    vision: 3,
    placeholder: STEALTHBOMBER,
    energy: true,
    abilities: ["ACTION_SC_ABDUCT", "ACTION_SC_BLINDING_CLOUD"],
    walk: SC_vehicleWalk("stealthbomber+walk+mask", 2, "moveair.wav")
});
