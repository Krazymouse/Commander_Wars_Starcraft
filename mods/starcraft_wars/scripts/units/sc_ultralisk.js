var SC_ULTRALISK = SC_createZergUnit({
    unitId: "SC_ULTRALISK",
    name: qsTr("Ultralisk"),
    description: qsTr("Heavy ground assault unit with an adjacent ground attack."),
    cost: 18000,
    movementType: "MOVE_TANK",
    movementPoints: 4,
    vision: 2,
    placeholder: MEGATANK,
    weapon: "WEAPON_SC_ULTRALISK",
    walk: SC_vehicleWalk("megatank+walk+mask", 1, "movetank.wav")
});
