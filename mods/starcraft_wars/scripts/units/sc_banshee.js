var SC_BANSHEE = SC_createDirectUnit({
    name: qsTr("Banshee"),
    description: qsTr("Aircraft that attacks ground units."),
    cost: 12000,
    movementType: "MOVE_AIR",
    movementPoints: 5,
    vision: 3,
    weapon: "WEAPON_SC_BANSHEE",
    ammo: 6,
    placeholder: BOMBER,
    walk: SC_vehicleWalk("bomber+walk+mask", 1, "moveair.wav")
});
