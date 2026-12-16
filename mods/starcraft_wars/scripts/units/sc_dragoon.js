var SC_DRAGOON = SC_createArmedUnit({
    name: qsTr("Dragoon"),
    description: qsTr("Walker that crosses forests efficiently and attacks ground and air units. Singularity Charge grants range 2."),
    cost: 6000,
    movementType: "MOVE_SC_WALKER",
    movementPoints: 3,
    vision: 2,
    weaponType: GameEnums.WeaponType_Both,
    weapon: "WEAPON_SC_DRAGOON",
    placeholder: LIGHT_TANK
});

var SC_dragoonStartTurn = SC_DRAGOON.startOfTurn;
SC_DRAGOON.startOfTurn = function(unit, map)
{
    SC_dragoonStartTurn(unit, map);
    unit.setBaseMovementPoints(3);
};
