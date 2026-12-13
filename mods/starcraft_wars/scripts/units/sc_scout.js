var SC_SCOUT = SC_createUnit({
    name: qsTr("Scout"),
    description: qsTr("Aircraft interceptor with a secondary ground attack. Apial Sensors increases vision to 5."),
    cost: 11000,
    movementType: "MOVE_AIR",
    movementPoints: 7,
    vision: 3,
    placeholder: FIGHTER,
    weapon: "WEAPON_SC_SCOUT",
    walk: SC_vehicleWalk("fighter+walk+mask", 1, "moveair.wav")
});
