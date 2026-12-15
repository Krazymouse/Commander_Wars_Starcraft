var SC_MUTALISK = SC_createZergUnit({
    unitId: "SC_MUTALISK",
    name: qsTr("Mutalisk"),
    description: qsTr("Fast aircraft that attacks ground and air at range 1."),
    cost: 9000,
    movementType: "MOVE_AIR",
    movementPoints: 6,
    vision: 3,
    placeholder: K_HELI,
    weapon: "WEAPON_SC_MUTALISK",
    walk: SC_vehicleWalk("k_heli+walk+mask", 2, "moveair.wav")
});
