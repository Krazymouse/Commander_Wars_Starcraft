var SC_CORRUPTOR = SC_createZergUnit({
    unitId: "SC_CORRUPTOR",
    name: qsTr("Corruptor"),
    description: qsTr("Heavy anti-air aircraft that can morph into an unarmed Brood Lord."),
    cost: 16000,
    movementType: "MOVE_AIR",
    movementPoints: 5,
    vision: 3,
    placeholder: FIGHTER,
    weapon: "WEAPON_SC_CORRUPTOR",
    actions: ["ACTION_SC_MORPH_BROOD_LORD"],
    walk: SC_vehicleWalk("fighter+walk+mask", 2, "moveair.wav")
});
