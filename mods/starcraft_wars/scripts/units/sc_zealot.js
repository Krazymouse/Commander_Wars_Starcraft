var SC_ZEALOT = SC_createArmedUnit({
    name: qsTr("Zealot"),
    description: qsTr("Protoss infantry that attacks ground units and captures properties. Charge research grants +1 movement."),
    cost: 1500,
    movementType: "MOVE_FEET",
    movementPoints: 3,
    vision: 2,
    weapon: "WEAPON_SC_ZEALOT",
    capture: true,
    placeholder: INFANTRY
});
