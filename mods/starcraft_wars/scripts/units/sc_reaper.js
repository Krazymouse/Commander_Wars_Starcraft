var SC_REAPER = SC_createUnit({
    name: qsTr("Reaper"),
    description: qsTr("Fast infantry scout. Ground attack and capture."),
    cost: 5000,
    movementType: "MOVE_CRAWLER",
    movementPoints: 5,
    vision: 4,
    placeholder: INFANTRY,
    weapon: "WEAPON_SC_REAPER",
    capture: true
});
