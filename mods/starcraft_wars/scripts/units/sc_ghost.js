var SC_GHOST = SC_createUnit({
    name: qsTr("Ghost"),
    description: qsTr("Mobile range 1–4 against ground and air. Cloaking Field unlocks Cloak. Capturing exposes the Ghost."),
    cost: 18000,
    movementType: "MOVE_FEET",
    movementPoints: 3,
    vision: 3,
    placeholder: SNIPER,
    weapon: "WEAPON_SC_GHOST",
    energy: true,
    maxRange: 4,
    weaponType: GameEnums.WeaponType_Both,
    capture: true
});

SC_installCloak(SC_GHOST);
