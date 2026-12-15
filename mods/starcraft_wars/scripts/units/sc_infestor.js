var SC_INFESTOR = SC_createZergUnit({
    unitId: "SC_INFESTOR",
    name: qsTr("Infestor"),
    description: qsTr("Captures properties and casts Fungal Growth or Neural Parasite. Research Consumption to sacrifice a Zerg unit for energy."),
    cost: 13000,
    movementType: "MOVE_TANK",
    movementPoints: 3,
    vision: 2,
    placeholder: APC,
    unitType: GameEnums.UnitType_Ground,
    capture: true,
    energy: true,
    abilities: ["ACTION_SC_FUNGAL_GROWTH", "ACTION_SC_NEURAL_PARASITE", "ACTION_SC_CONSUMPTION"],
    walk: SC_vehicleWalk("apc+walk+mask", 1, "movetank.wav")
});
