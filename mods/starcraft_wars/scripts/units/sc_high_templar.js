var SC_HIGH_TEMPLAR = SC_createUnit({
    name: qsTr("High Templar"),
    description: qsTr("Unarmed infantry. Psionic Storm costs 100 energy and deals 3 HP damage in a five-tile cross. It can destroy friendly and enemy units. Khaydarin Amulet improves energy regeneration and starting energy."),
    cost: 8000,
    movementType: "MOVE_MECH",
    movementPoints: 2,
    vision: 2,
    capture: true,
    energy: true,
    abilities: ["ACTION_SC_PSIONIC_STORM"],
    placeholder: MECH
});

SC_bindCast(SC_HIGH_TEMPLAR, "SC_HIGH_TEMPLAR", "cast", 16, 80);
