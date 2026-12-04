var SC_DRAGOON = SC_createDirectUnit({
    name: qsTr("Dragoon"),
    description: qsTr("Walker that crosses forests efficiently and attacks ground and air units."),
    cost: 5000,
    movementType: "MOVE_SC_WALKER",
    movementPoints: 4,
    vision: 2,
    weapon: "WEAPON_SC_DRAGOON",
    placeholder: LIGHT_TANK,
    walk: SC_vehicleWalk("light_tank+walk+mask", 1, "movetank.wav")
});
