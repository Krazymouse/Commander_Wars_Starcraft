var SC_OVERSEER = SC_createZergUnit({
    unitId: "SC_OVERSEER",
    name: qsTr("Overseer"),
    description: qsTr("Aerial scout. Contaminate temporarily disables enemy property services. Pneumatized Carapace increases mobility."),
    cost: 7000,
    movementType: "MOVE_AIR",
    movementPoints: 3,
    vision: 4,
    placeholder: DUSTER,
    energy: true,
    abilities: ["ACTION_SC_CONTAMINATE"]
});

SC_bindCast(SC_OVERSEER, "SC_OVERSEER", "overlordCocoon", 16, 100);

SC_bindCast(SC_OVERSEER, "SC_OVERSEER", "contaminate", 16, 100);
