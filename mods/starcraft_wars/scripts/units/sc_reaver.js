var SC_REAVER = SC_createUnit({
    name: qsTr("Reaver"),
    description: qsTr("Mobile ground artillery. Create Scarab costs 250 funds. Reaver Capacity adds a third Scarab slot."),
    cost: 13000,
    movementType: "MOVE_TANK",
    movementPoints: 3,
    vision: 2,
    minRange: 2,
    maxRange: 3,
    indirect: true,
    weapon: "WEAPON_SC_REAVER",
    ammo: 2,
    abilities: ["ACTION_SC_CREATE_SCARAB"],
    placeholder: ARTILLERY,
    walk: SC_vehicleWalk("artillery+walk+mask", 1, "movetank.wav")
});
