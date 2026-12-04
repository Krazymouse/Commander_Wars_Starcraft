var SC_ARCHON = SC_createDirectUnit({
    name: qsTr("Archon"),
    description: qsTr("Heavy ground unit that attacks both ground and air units."),
    cost: 16000,
    movementType: "MOVE_MECH",
    movementPoints: 5,
    vision: 2,
    weapon: "WEAPON_SC_ARCHON",
    placeholder: FLAK,
    walk: SC_vehicleWalk("flak+walk+mask", 1, "movetank.wav")
});
