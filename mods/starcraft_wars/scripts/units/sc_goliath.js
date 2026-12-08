var SC_GOLIATH = SC_createUnit({
    name: qsTr("Goliath"),
    description: qsTr("Ground autocannons at range 1 and six anti-air missiles at range 1–3."),
    cost: 9000,
    movementType: "MOVE_SC_WALKER",
    movementPoints: 4,
    vision: 2,
    placeholder: FLAK,
    weapon: "WEAPON_SC_GOLIATH",
    maxRange: 3,
    weapon2: "WEAPON_SC_GOLIATH_MISSILES",
    ammo2: 6,
    walk: SC_vehicleWalk("flak+walk+mask", 1, "movetank.wav")
});
