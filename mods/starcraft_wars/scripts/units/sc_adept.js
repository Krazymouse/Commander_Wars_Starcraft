var SC_ADEPT = SC_createUnit({
    name: qsTr("Adept"),
    description: qsTr("Teleports up to two tiles after moving and immediately begins capturing a legal property on landing."),
    cost: 4000,
    movementType: "MOVE_FEET",
    movementPoints: 2,
    vision: 3,
    placeholder: INFANTRY,
    weapon: "WEAPON_SC_ADEPT",
    capture: true,
    abilities: ["ACTION_SC_TRANSFER"]
});
