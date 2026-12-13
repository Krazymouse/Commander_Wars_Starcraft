var SC_FIREBAT = SC_createArmedUnit({
    name: qsTr("Firebat"),
    description: qsTr("Close-range infantry that attacks ground units and captures properties. Mercenary Munitions increases firepower."),
    cost: 3000,
    movementType: "MOVE_MECH",
    movementPoints: 2,
    vision: 2,
    weapon: "WEAPON_SC_FIREBAT",
    capture: true,
    placeholder: MECH
});
