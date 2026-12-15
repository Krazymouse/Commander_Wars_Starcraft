var SC_SENTRY = SC_createUnit({
    name: qsTr("Sentry"),
    description: qsTr("Energy-based Guardian Shield and Force Field. Weak direct fire."),
    cost: 6000,
    movementType: "MOVE_SC_WALKER",
    movementPoints: 4,
    vision: 2,
    placeholder: LIGHT_TANK,
    weapon: "WEAPON_SC_SENTRY",
    energy: true,
    abilities: ["ACTION_SC_GUARDIAN_SHIELD", "ACTION_SC_FORCE_FIELD"],
    walk: SC_vehicleWalk("light_tank+walk+mask", 1, "movetank.wav")
});
