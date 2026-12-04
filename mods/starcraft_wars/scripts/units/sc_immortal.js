var SC_IMMORTAL = SC_createDirectUnit({
    name: qsTr("Immortal"),
    description: qsTr("Heavy Walker that attacks ground units."),
    cost: 10000,
    movementType: "MOVE_SC_WALKER",
    movementPoints: 4,
    vision: 2,
    weapon: "WEAPON_SC_IMMORTAL",
    placeholder: HEAVY_TANK,
    walk: SC_vehicleWalk("heavy_tank+walk+mask", 1, "moveheavytank.wav")
});
