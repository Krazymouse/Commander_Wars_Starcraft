var SC_BANELING = SC_createZergUnit({
    unitId: "SC_BANELING",
    name: qsTr("Baneling"),
    description: qsTr("Detonate against one ground unit or Meteor, then sacrifice this unit. Neither side counterattacks."),
    cost: 2000,
    movementType: "MOVE_FEET",
    movementPoints: 3,
    vision: 2,
    placeholder: MECH,
    weapon: "WEAPON_SC_BANELING"
});
