var SC_MEDIC = SC_createUnit({
    name: qsTr("Medic"),
    description: qsTr("Unarmed infantry. Heal and Resupply each cost 25 energy."),
    cost: 5000,
    movementType: "MOVE_MECH",
    movementPoints: 3,
    vision: 2,
    capture: true,
    energy: true,
    actions: ["ACTION_SC_HEAL", "ACTION_SC_RESUPPLY"],
    placeholder: INFANTRY
});
