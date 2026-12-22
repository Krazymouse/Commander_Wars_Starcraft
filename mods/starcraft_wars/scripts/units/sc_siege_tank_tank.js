var SC_SIEGE_TANK_TANK = SC_createArmedUnit({
    name: qsTr("Siege Tank (Tank)"),
    description: qsTr("Mobile ground attack vehicle that can deploy in Siege form."),
    cost: 14000,
    movementType: "MOVE_TANK",
    movementPoints: 5,
    vision: 2,
    weapon: "WEAPON_SC_SIEGE_TANK_TANK",
    ammo: 6,
    transformAction: "ACTION_SC_SIEGE",
    placeholder: LIGHT_TANK
});
SC_bindCast(SC_SIEGE_TANK_TANK, "SC_SIEGE_TANK_TANK", "unsiege", 15, 95);
