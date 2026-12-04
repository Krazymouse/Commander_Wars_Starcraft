var SC_MARAUDER = SC_createDirectUnit({
    name: qsTr("Marauder"),
    description: qsTr("Armored infantry that captures properties and attacks ground units."),
    cost: 6000,
    movementType: "MOVE_MECH",
    movementPoints: 3,
    vision: 2,
    weapon: "WEAPON_SC_MARAUDER",
    ammo: 5,
    capture: true,
    placeholder: MECH
});
