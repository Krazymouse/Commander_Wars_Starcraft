var SC_LURKER_BURROWED = SC_createZergUnit({
    unitId: "SC_LURKER_BURROWED",
    name: qsTr("Lurker (Burrowed)"),
    description: qsTr("Stationary stealth unit with a range 1–2 ground attack. Seismic Spines extends range to 3."),
    cost: 15000,
    movementType: "MOVE_SC_STATIONARY",
    movementPoints: 0,
    vision: 2,
    placeholder: ANTITANKCANNON,
    weapon: "WEAPON_SC_LURKER_BURROWED",
    maxRange: 2,
    weaponType: GameEnums.WeaponType_Both,
    hidden: true,
    actions: ["ACTION_SC_UNBURROW"]
});

SC_bindCast(SC_LURKER_BURROWED, "SC_LURKER_BURROWED", "lurkerDig", 16, 90);
