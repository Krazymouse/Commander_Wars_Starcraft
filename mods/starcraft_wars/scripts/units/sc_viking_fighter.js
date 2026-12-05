var SC_VIKING_FIGHTER = SC_createArmedUnit({
    name: qsTr("Viking (Fighter)"),
    description: qsTr("Air superiority fighter that can land as Viking Assault."),
    cost: 16000,
    movementType: "MOVE_AIR",
    movementPoints: 9,
    vision: 3,
    weapon: "WEAPON_SC_VIKING_FIGHTER",
    ammo: 6,
    transformAction: "ACTION_SC_LAND",
    placeholder: FIGHTER,
    walk: SC_vehicleWalk("fighter+walk+mask", 1, "moveair.wav")
});
