var SC_VIKING_ASSAULT = SC_createArmedUnit({
    name: qsTr("Viking (Assault)"),
    description: qsTr("Ground attack vehicle that can take off as Viking Fighter."),
    cost: 16000,
    movementType: "MOVE_TIRE_B",
    movementPoints: 3,
    vision: 2,
    weapon: "WEAPON_SC_VIKING_ASSAULT",
    ammo: 6,
    transformAction: "ACTION_SC_TAKE_OFF",
    placeholder: RECON,
    walk: SC_vehicleWalk("recon+walk+mask", 1, "movetire.wav")
});
