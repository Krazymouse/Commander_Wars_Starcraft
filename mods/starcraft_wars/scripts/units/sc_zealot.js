var SC_ZEALOT = SC_createDirectUnit({
    name: qsTr("Zealot"),
    description: qsTr("Protoss infantry that attacks ground units and captures properties."),
    cost: 2000,
    movementType: "MOVE_FEET",
    movementPoints: 3,
    vision: 2,
    weapon: "WEAPON_SC_ZEALOT",
    capture: true,
    placeholder: INFANTRY
});
