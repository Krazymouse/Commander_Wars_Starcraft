var SC_MARINE = Object.create(UNIT);

SC_MARINE.init = function(unit)
{
    unit.setMaxAmmo1(-1);
    unit.setWeapon1ID("WEAPON_SC_MARINE");
    unit.setAmmo1(-1);
    unit.setMaxAmmo2(0);
    unit.setWeapon2ID("");
    unit.setAmmo2(0);

    unit.setMaxFuel(99);
    unit.setFuel(unit.getMaxFuel());
    unit.setBaseMovementPoints(3);
    unit.setVision(2);
    unit.setMinRange(1);
    unit.setMaxRange(1);
};

SC_MARINE.startOfTurn = function(unit)
{
    unit.setFuel(unit.getMaxFuel());
};

SC_MARINE.getName = function()
{
    return qsTr("Marine");
};

SC_MARINE.getDescription = function()
{
    return qsTr("Infantry with unlimited ammunition. Can capture properties and fire at ground and air targets listed in the StarCraft Wars damage matrix. Mercenary Munitions increases firepower.");
};

SC_MARINE.getBaseCost = function()
{
    return 1000;
};

SC_MARINE.getUnitType = function()
{
    return GameEnums.UnitType_Infantry;
};

SC_MARINE.getMovementType = function()
{
    return "MOVE_FEET";
};

SC_MARINE.getCOSpecificUnit = function()
{
    return true;
};

SC_MARINE.getTypeOfWeapon1 = function()
{
    return GameEnums.WeaponType_Direct;
};

SC_MARINE.canMoveAndFire = function()
{
    return true;
};

SC_MARINE.actionList = ["ACTION_FIRE", "ACTION_CAPTURE", "ACTION_JOIN", "ACTION_LOAD", "ACTION_WAIT"];

SC_MARINE.loadSprites = function(unit, map)
{
    INFANTRY.loadSprites(unit, map);
};

SC_MARINE.doWalkingAnimation = function(action, map)
{
    return INFANTRY.doWalkingAnimation(action, map);
};

SC_MARINE.getEditorPlacementSound = function()
{
    return INFANTRY.getEditorPlacementSound();
};

SC_MARINE.getBonusDefensive = function() { return SC_guardianDefense.apply(null, arguments); };
