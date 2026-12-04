function SC_createGroundUnit(spec)
{
    var unitScript = Object.create(UNIT);
    unitScript.init = function(unit)
    {
        unit.setMaxAmmo1(-1);
        unit.setWeapon1ID(spec.weapon);
        unit.setAmmo1(-1);
        unit.setMaxAmmo2(0);
        unit.setWeapon2ID("");
        unit.setAmmo2(0);
        unit.setMaxFuel(99);
        unit.setFuel(unit.getMaxFuel());
        unit.setBaseMovementPoints(spec.movementPoints);
        unit.setVision(spec.vision);
        unit.setMinRange(1);
        unit.setMaxRange(1);
    };
    unitScript.startOfTurn = function(unit)
    {
        unit.setFuel(unit.getMaxFuel());
    };
    unitScript.getName = function() { return spec.name; };
    unitScript.getDescription = function() { return spec.description; };
    unitScript.getBaseCost = function() { return spec.cost; };
    unitScript.getMovementType = function() { return spec.movementType; };
    unitScript.getUnitType = function() { return spec.placeholder.getUnitType(); };
    unitScript.getCOSpecificUnit = function() { return true; };
    unitScript.getTypeOfWeapon1 = function() { return GameEnums.WeaponType_Direct; };
    unitScript.canMoveAndFire = function() { return true; };
    unitScript.actionList = ["ACTION_FIRE", "ACTION_JOIN", "ACTION_WAIT"];
    if (spec.capture)
    {
        unitScript.actionList.splice(1, 0, "ACTION_CAPTURE");
    }

    unitScript.loadSprites = spec.placeholder.loadSprites;
    unitScript.doWalkingAnimation = spec.walk || spec.placeholder.doWalkingAnimation;
    unitScript.getEditorPlacementSound = spec.placeholder.getEditorPlacementSound;
    return unitScript;
}

function SC_vehicleWalk(sprite, scale, sound)
{
    return function(action, map)
    {
        var animation = GameAnimationFactory.createWalkingAnimation(map, action.getTargetUnit(), action);
        animation.loadSpriteV2(sprite, GameEnums.Recoloring_Matrix, scale);
        animation.setSound(sound, -2);
        return animation;
    };
}
