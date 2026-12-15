var SC_ADEPT = SC_createUnit({
    name: qsTr("Adept"),
    description: qsTr("Teleports up to three tiles after moving and immediately begins capturing a legal property on landing."),
    cost: 3000,
    movementType: "MOVE_FEET",
    movementPoints: 4,
    vision: 3,
    placeholder: INFANTRY,
    weapon: "WEAPON_SC_ADEPT",
    capture: true,
    abilities: ["ACTION_SC_TRANSFER"]
});
