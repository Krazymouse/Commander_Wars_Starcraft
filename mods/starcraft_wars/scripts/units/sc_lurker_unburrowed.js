var SC_LURKER_UNBURROWED = SC_createZergUnit({
    unitId: "SC_LURKER_UNBURROWED",
    name: qsTr("Lurker (Unburrowed)"),
    description: qsTr("Unarmed mobile Lurker. Move and burrow in one action to become a stationary stealth unit."),
    cost: 15000,
    movementType: "MOVE_TANK",
    movementPoints: 3,
    vision: 2,
    placeholder: ARTILLERY,
    actions: ["ACTION_SC_BURROW"],
    walk: SC_vehicleWalk("artillery+walk+mask", 1, "movetank.wav")
});
