var SC_BATTLECRUISER = SC_createArmedUnit({
    name: qsTr("Battlecruiser"),
    description: qsTr("Heavy aircraft that attacks ground and air units at close range."),
    cost: 25000,
    movementType: "MOVE_AIR",
    movementPoints: 5,
    vision: 3,
    weapon: "WEAPON_SC_BATTLECRUISER",
    placeholder: DUSTER,
    walk: SC_vehicleWalk("duster+walk+mask", 1.5, "moveplane.wav")
});
