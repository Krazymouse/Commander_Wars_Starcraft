var SC_SIEGE_TANK_SIEGE = SC_createArmedUnit({
    name: qsTr("Siege Tank (Siege)"),
    description: qsTr("Stationary indirect ground artillery that can return to Tank form."),
    cost: 14000,
    movementType: "MOVE_SC_STATIONARY",
    movementPoints: 0,
    vision: 2,
    weapon: "WEAPON_SC_SIEGE_TANK_SIEGE",
    ammo: 6,
    minRange: 3,
    maxRange: 6,
    indirect: true,
    moveAndFire: false,
    transformAction: "ACTION_SC_UNSIEGE",
    placeholder: ARTILLERY
});
SC_bindCast(SC_SIEGE_TANK_SIEGE, "SC_SIEGE_TANK_SIEGE", "siege", 15, 95);
