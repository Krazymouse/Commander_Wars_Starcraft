function SC_createArmedUnit(spec)
{
    var aircraft = spec.movementType === "MOVE_AIR";
    // Keep native aircraft visibility, terrain defense, and animation backgrounds.
    var unitScript = Object.create(aircraft ? spec.placeholder : UNIT);
    var ammo = spec.ammo === undefined ? -1 : spec.ammo;
    unitScript.init = function(unit)
    {
        unit.setMaxAmmo1(ammo);
        unit.setWeapon1ID(spec.weapon);
        unit.setAmmo1(ammo);
        unit.setMaxAmmo2(0);
        unit.setWeapon2ID("");
        unit.setAmmo2(0);
        unit.setMaxFuel(99);
        unit.setFuel(unit.getMaxFuel());
        unit.setBaseMovementPoints(spec.movementPoints);
        unit.setVision(spec.vision);
        unit.setVisionHigh(aircraft ? 999 : -1);
        unit.setMinRange(spec.minRange || 1);
        unit.setMaxRange(spec.maxRange || 1);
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
    unitScript.getTypeOfWeapon1 = function()
    {
        return spec.indirect ? GameEnums.WeaponType_Indirect : GameEnums.WeaponType_Direct;
    };
    unitScript.canMoveAndFire = function() { return spec.moveAndFire !== false; };
    unitScript.actionList = ["ACTION_FIRE", "ACTION_JOIN", "ACTION_WAIT"];
    if (spec.capture)
    {
        unitScript.actionList.splice(1, 0, "ACTION_CAPTURE");
    }
    if (spec.transformAction)
    {
        unitScript.actionList.splice(1, 0, spec.transformAction);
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
