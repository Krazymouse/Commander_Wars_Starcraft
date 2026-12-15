var SC_BATTLECRUISER = SC_createArmedUnit({
    name: qsTr("Battlecruiser"),
    description: qsTr("Heavy aircraft that attacks ground and air units at close range. Tactical Jump unlocks a visible-tile teleport and temporary invulnerability."),
    cost: 25000,
    movementType: "MOVE_AIR",
    movementPoints: 5,
    vision: 3,
    weapon: "WEAPON_SC_BATTLECRUISER",
    abilities: ["ACTION_SC_TACTICAL_JUMP"],
    placeholder: DUSTER,
    walk: SC_vehicleWalk("duster+walk+mask", 1.5, "moveplane.wav")
});


var SC_initBattlecruiser = SC_BATTLECRUISER.init;
SC_BATTLECRUISER.init = function(unit, map)
{
    SC_initBattlecruiser(unit, map);
    SC_installJumpWeaponHook();
};

SC_BATTLECRUISER.canUseWeapon = function(unit)
{
    return !SC_isJumpingIn(unit);
};

var SC_startBattlecruiserTurn = SC_BATTLECRUISER.startOfTurn;
SC_BATTLECRUISER.startOfTurn = function(unit, map)
{
    SC_startBattlecruiserTurn(unit, map);
    if (unit.getOwner() === map.getCurrentPlayer() && SC_isJumpingIn(unit))
    {
        unit.getVariables().deleteVariable(SC_JUMPING_IN);
        unit.unloadIconAndDuration("iron_shield");
    }
};

var SC_describeBattlecruiser = SC_BATTLECRUISER.getDescription;
SC_BATTLECRUISER.getDescription = function(unit)
{
    var description = SC_describeBattlecruiser(unit);
    return SC_isJumpingIn(unit) ? description + "\n" + qsTr("Jumping In: Invulnerable until the next owner turn.") : description;
};
