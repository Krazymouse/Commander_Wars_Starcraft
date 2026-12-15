var SC_RAVAGER = SC_createZergUnit({
    unitId: "SC_RAVAGER",
    name: qsTr("Ravager"),
    description: qsTr("Mobile ground artillery. Fires after moving at range 3–5 and cannot counterattack."),
    cost: 10000,
    movementType: "MOVE_TANK",
    movementPoints: 3,
    vision: 2,
    placeholder: ROCKETTHROWER,
    weapon: "WEAPON_SC_RAVAGER",
    minRange: 3,
    indirect: true,
    maxRange: 5,
    walk: SC_vehicleWalk("rocketthrower+walk+mask", 1, "movetank.wav")
});
