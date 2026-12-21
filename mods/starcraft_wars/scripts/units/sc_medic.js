var SC_MEDIC = SC_createUnit({
    name: qsTr("Medic"),
    description: qsTr("Unarmed infantry. Heal and Resupply each cost 50 energy."),
    cost: 5000,
    movementType: "MOVE_MECH",
    movementPoints: 3,
    vision: 2,
    capture: true,
    energy: true,
    abilities: ["ACTION_SC_HEAL", "ACTION_SC_RESUPPLY"],
    placeholder: INFANTRY
});

// Play the gesture on the caster and the one-shot effect on the recipient.
SC_MEDIC.showAid = function(caster, target, map, walking, key)
{
    var viewer = map.getCurrentViewPlayer();
    if (!viewer || caster.isStealthed(viewer) || target.isStealthed(viewer)) { return; }

    var effect = GameAnimationFactory.createAnimation(map, target.getX(), target.getY(), 115);
    if (!effect) { return; }
    effect.addSprite("sc_medic_" + key, 0, 0, 0, 1);
    SC_MEDIC.aidActor = caster;
    caster.resetSprites();
    var stem = "sc_art_medic+" + key;
    caster.loadSpriteV2(stem + "+mask", GameEnums.Recoloring_Matrix, true, 115);
    caster.loadSpriteV2(stem, GameEnums.Recoloring_None, true, 115);
    effect.setEndOfAnimationCall("SC_MEDIC", "endAid");
    if (walking) { walking.queueAnimation(effect); }
};

SC_MEDIC.endAid = function()
{
    var actor = SC_MEDIC.aidActor;
    SC_MEDIC.aidActor = null;
    if (actor) { actor.updateSprites(false); }
};
