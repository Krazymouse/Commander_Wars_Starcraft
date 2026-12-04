var SC_VULTURE = SC_createGroundUnit({
    name: qsTr("Vulture"),
    description: qsTr("Fast hovercraft with long vision and a ground-only attack."),
    cost: 4000,
    movementType: "MOVE_HOVERCRAFT",
    movementPoints: 6,
    vision: 5,
    weapon: "WEAPON_SC_VULTURE",
    placeholder: HOVERCRAFT,
    walk: SC_vehicleWalk("hovercraft+walk+mask", 2, "movehovercraft.wav")
});
