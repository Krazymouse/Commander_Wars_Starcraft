var SC_OBSERVER = SC_createUnit({
    name: qsTr("Observer"),
    description: qsTr("Unarmed scout with permanent native stealth."),
    cost: 3000,
    movementType: "MOVE_AIR",
    movementPoints: 4,
    vision: 5,
    hidden: true,
    placeholder: BLACK_BOMB,
    walk: SC_vehicleWalk("black_bomb+walk+mask", 1, "moveair.wav")
});
