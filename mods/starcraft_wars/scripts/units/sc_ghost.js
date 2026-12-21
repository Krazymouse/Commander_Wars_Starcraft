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

// Store the destination on each animation so simultaneous upkeep reveals
// restore the right unit. The existing stealth rules control visibility.
SC_GHOST.showCloak = function(unit, map, walking)
{
    if (!map.getCurrentViewPlayer) { return; }
    var viewer = map.getCurrentViewPlayer();
    if (!viewer || unit.isStealthed(viewer)) { return; }
    var effect = GameAnimationFactory.createAnimation(map, unit.getX(), unit.getY(), 115);
    if (!effect) { return; }
    effect.writeDataInt32(unit.getX());
    effect.writeDataInt32(unit.getY());
    effect.addTweenWait((unit.getUnitID() === "SC_BANSHEE" ? 10 : 8) * 115);
    effect.setStartOfAnimationCall("SC_GHOST", "beginCloak");
    effect.setEndOfAnimationCall("SC_GHOST", "endCloak");
    if (walking) { walking.queueAnimation(effect); }
};

SC_GHOST.cloakActor = function(effect, map)
{
    effect.seekBuffer();
    var unit = map.getTerrain(effect.readDataInt32(), effect.readDataInt32()).getUnit();
    return unit && (unit.getUnitID() === "SC_GHOST" || unit.getUnitID() === "SC_BANSHEE") ? unit : null;
};

SC_GHOST.beginCloak = function(effect, map)
{
    var unit = SC_GHOST.cloakActor(effect, map);
    if (!map.getCurrentViewPlayer) { return; }
    var viewer = map.getCurrentViewPlayer();
    if (!unit || !viewer || unit.isStealthed(viewer)) { return; }
    var base = unit.getUnitID() === "SC_BANSHEE" ? "sc_art_banshee" : "sc_art_ghost";
    var stem = base + (SC_isGhostCloaked(unit) ? "+cloak" : "+reveal");
    unit.resetSprites();
    unit.loadSpriteV2(stem + "+mask", GameEnums.Recoloring_Matrix, true, 115);
    unit.loadSpriteV2(stem, GameEnums.Recoloring_None, true, 115);
};

SC_GHOST.endCloak = function(effect, map)
{
    var unit = SC_GHOST.cloakActor(effect, map);
    if (unit) { unit.updateSprites(false); }
};
