var SC_ROACH = SC_createZergUnit({
    unitId: "SC_ROACH",
    name: qsTr("Roach"),
    description: qsTr("Crawler that can capture properties and morph into a Ravager. Glial Reconstitution increases movement."),
    cost: 5000,
    movementType: "MOVE_CRAWLER",
    movementPoints: 3,
    vision: 2,
    placeholder: PIPERUNNER,
    weapon: "WEAPON_SC_ROACH",
    capture: true,
    actions: ["ACTION_SC_MORPH_RAVAGER"],
    walk: SC_vehicleWalk("piperunner+walk+mask", 1, "movetank.wav")
});
