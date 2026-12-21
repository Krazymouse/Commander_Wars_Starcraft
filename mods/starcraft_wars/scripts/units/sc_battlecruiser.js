var SC_BATTLECRUISER = SC_createArmedUnit({
    name: qsTr("Battlecruiser"),
    description: qsTr("Heavy aircraft that attacks ground and air units at close range. Tactical Jump unlocks a visible-tile teleport and temporary invulnerability."),
    cost: 23000,
    movementType: "MOVE_AIR",
    movementPoints: 6,
    vision: 3,
    weapon: "WEAPON_SC_BATTLECRUISER",
    abilities: ["ACTION_SC_TACTICAL_JUMP"],
    placeholder: DUSTER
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
        if (unit.updateSprites) { unit.updateSprites(false); }
    }
};

var SC_describeBattlecruiser = SC_BATTLECRUISER.getDescription;
SC_BATTLECRUISER.getDescription = function(unit)
{
    var description = SC_describeBattlecruiser(unit);
    return SC_isJumpingIn(unit) ? description + "\n" + qsTr("Jumping In: Invulnerable until the next owner turn.") : description;
};

SC_BATTLECRUISER.beginJump = function(unit, x, y, map)
{
    var effect = SC_playVehiclePose(unit, map, "+jumpout", 12, "finishJump");
    if (!effect)
    {
        SC_jumpTo(unit, x, y, map);
        return;
    }
    effect.writeDataInt32(x);
    effect.writeDataInt32(y);
};

SC_BATTLECRUISER.finishJump = function(effect, map)
{
    effect.seekBuffer();
    var unit = map.getTerrain(effect.readDataInt32(), effect.readDataInt32()).getUnit();
    if (!unit || unit.getUnitID() !== "SC_BATTLECRUISER") { return; }
    SC_jumpTo(unit, effect.readDataInt32(), effect.readDataInt32(), map);
    if (!SC_isJumpingIn(unit) || !SC_playVehiclePose(unit, map, "+jumpin", 12, "restoreShield"))
    {
        unit.updateSprites(false);
    }
};

SC_BATTLECRUISER.restoreShield = function(effect, map)
{
    SC_restoreVehiclePose(effect, map, "SC_BATTLECRUISER");
};

SC_BATTLECRUISER.loadSprites = function(unit, map)
{
    if (!SC_isJumpingIn(unit)) { SC_loadUnitArtwork(unit, map); return; }
    unit.loadSpriteV2("sc_art_battlecruiser+shield+mask", GameEnums.Recoloring_Matrix, true, 100);
    unit.loadSpriteV2("sc_art_battlecruiser+shield", GameEnums.Recoloring_None, true, 100);
};
