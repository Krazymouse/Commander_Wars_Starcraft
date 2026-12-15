var SC_HYDRALISK = SC_createZergUnit({
    unitId: "SC_HYDRALISK",
    name: qsTr("Hydralisk"),
    description: qsTr("Captures properties, attacks ground and air, and morphs into a Lurker. Grooved Spines extends range and Muscular Augments increases movement."),
    cost: 8000,
    movementType: "MOVE_FEET",
    movementPoints: 3,
    vision: 2,
    placeholder: MECH,
    weapon: "WEAPON_SC_HYDRALISK",
    weaponType: GameEnums.WeaponType_Both,
    capture: true,
    actions: ["ACTION_SC_MORPH_LURKER"]
});
