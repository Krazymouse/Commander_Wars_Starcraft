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
    placeholder: RECON
});

// Play the shared transition on the destination unit after any movement.
SC_VIKING_ASSAULT.showTransition = function(unit, map, walking, clip)
{
    var viewer = map.getCurrentViewPlayer();
    if (!viewer || unit.isStealthed(viewer)) { return; }
    var effect = GameAnimationFactory.createAnimation(map, unit.getX(), unit.getY(), 115);
    if (!effect) { return; }
    effect.writeDataInt32(unit.getX());
    effect.writeDataInt32(unit.getY());
    effect.writeDataInt32(clip === "takeoff" ? 1 : 0);
    // Allow for callback latency before the looping sprite returns to frame one.
    effect.addTweenWait(13 * 115);
    effect.setStartOfAnimationCall("SC_VIKING_ASSAULT", "beginTransition");
    effect.setEndOfAnimationCall("SC_VIKING_ASSAULT", "endTransition");
    if (walking) { walking.queueAnimation(effect); }
};

SC_VIKING_ASSAULT.transitionActor = function(effect, map)
{
    effect.seekBuffer();
    var unit = map.getTerrain(effect.readDataInt32(), effect.readDataInt32()).getUnit();
    var expected = effect.readDataInt32() ? "SC_VIKING_FIGHTER" : "SC_VIKING_ASSAULT";
    return unit && unit.getUnitID() === expected ? unit : null;
};

SC_VIKING_ASSAULT.beginTransition = function(effect, map)
{
    var unit = SC_VIKING_ASSAULT.transitionActor(effect, map);
    var viewer = map.getCurrentViewPlayer();
    if (!unit || !viewer || unit.isStealthed(viewer)) { return; }
    var stem = "sc_art_viking_assault+" + (unit.getUnitID() === "SC_VIKING_FIGHTER" ? "takeoff" : "landing");
    unit.resetSprites();
    unit.loadSpriteV2(stem + "+mask", GameEnums.Recoloring_Matrix, true, 115);
    unit.loadSpriteV2(stem, GameEnums.Recoloring_None, true, 115);
};

SC_VIKING_ASSAULT.endTransition = function(effect, map)
{
    var unit = SC_VIKING_ASSAULT.transitionActor(effect, map);
    if (unit) { unit.updateSprites(false); }
};
