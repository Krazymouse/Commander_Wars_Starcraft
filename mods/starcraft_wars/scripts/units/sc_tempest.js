var SC_TEMPEST = SC_createArmedUnit({
    name: qsTr("Tempest"),
    description: qsTr("Aircraft that can move and fire indirectly at ground and air units. Tectonic Destabilizers reverses the target’s terrain defense."),
    cost: 22000,
    movementType: "MOVE_AIR",
    movementPoints: 2,
    vision: 3,
    minRange: 2,
    maxRange: 4,
    indirect: true,
    weapon: "WEAPON_SC_TEMPEST",
    placeholder: STEALTHBOMBER,
    walk: SC_vehicleWalk("stealthbomber+walk+mask", 1, "moveair.wav")
});

// The placeholder starts hidden when purchased. Keep the default unit hook.
SC_TEMPEST.buildedUnit = UNIT.buildedUnit;
