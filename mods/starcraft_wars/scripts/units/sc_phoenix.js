var SC_PHOENIX = SC_createDirectUnit({
    name: qsTr("Phoenix"),
    description: qsTr("Aircraft that attacks air units."),
    cost: 14000,
    movementType: "MOVE_AIR",
    movementPoints: 8,
    vision: 3,
    weapon: "WEAPON_SC_PHOENIX",
    placeholder: FIGHTER,
    walk: SC_vehicleWalk("fighter+walk+mask", 1, "moveair.wav")
});
