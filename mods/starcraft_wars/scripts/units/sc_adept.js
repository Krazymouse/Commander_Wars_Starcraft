var SC_ADEPT = SC_createUnit({
    name: qsTr("Adept"),
    description: qsTr("Captures properties and can teleport up to three tiles after moving."),
    cost: 3000,
    movementType: "MOVE_FEET",
    movementPoints: 4,
    vision: 3,
    placeholder: INFANTRY,
    weapon: "WEAPON_SC_ADEPT",
    capture: true,
    actions: ["ACTION_SC_TRANSFER"]
});
