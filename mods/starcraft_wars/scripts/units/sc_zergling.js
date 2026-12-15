var SC_ZERGLING = SC_createZergUnit({
    unitId: "SC_ZERGLING",
    name: qsTr("Zergling"),
    description: qsTr("Fast, inexpensive infantry that captures properties and morphs into a Baneling. Metabolic Boost increases its movement."),
    cost: 500,
    movementType: "MOVE_FEET",
    movementPoints: 3,
    vision: 2,
    placeholder: INFANTRY,
    weapon: "WEAPON_SC_ZERGLING",
    capture: true,
    actions: ["ACTION_SC_MORPH_BANELING"]
});
