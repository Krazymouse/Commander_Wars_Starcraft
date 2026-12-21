function SC_createUnit(spec)
{
    var aircraft = spec.movementType === "MOVE_AIR";
    // Keep native aircraft visibility, terrain defense, and animation backgrounds.
    var unitScript = Object.create(aircraft ? spec.placeholder : UNIT);
    var ammo = spec.weapon ? (spec.ammo === undefined ? -1 : spec.ammo) : 0;
    unitScript.init = function(unit)
    {
        unit.setMaxAmmo1(ammo);
        unit.setWeapon1ID(spec.weapon || "");
        unit.setAmmo1(ammo);
        unit.setMaxAmmo2(spec.ammo2 || 0);
        unit.setWeapon2ID(spec.weapon2 || "");
        unit.setAmmo2(spec.ammo2 || 0);
        unit.setMaxFuel(99);
        unit.setFuel(unit.getMaxFuel());
        unit.setBaseMovementPoints(spec.movementPoints);
        unit.setVision(spec.vision);
        unit.setVisionHigh(aircraft ? 999 : -1);
        unit.setMinRange(spec.weapon ? spec.minRange || 1 : 0);
        unit.setMaxRange(spec.weapon ? spec.maxRange || 1 : 0);
        if (spec.energy)
        {
            SC_initEnergy(unit);
        }
        if (spec.hidden)
        {
            unit.setHidden(true);
        }
    };
    unitScript.startOfTurn = function(unit, map)
    {
        unit.setFuel(unit.getMaxFuel());
        if ((unit.getUnitID() === "SC_SENTRY" || unit.getUnitID() === "SC_IMMORTAL") &&
            unit.getOwner() === map.getCurrentPlayer() && unit.updateSprites &&
            unit.getVariables().getVariable(SC_GUARDIAN_UNTIL))
        {
            unit.updateSprites(false);
        }
        if (spec.energy && unit.getOwner() === map.getCurrentPlayer())
        {
            var regen = SC_energyRegeneration(unit);
            if (regen) { SC_setEnergy(unit, SC_getEnergy(unit) + regen); }
        }
    };
    unitScript.getName = function() { return spec.name; };
    unitScript.getDescription = function(unit)
    {
        return spec.energy && unit ? spec.description + "\n" +
            SC_energyInformation(unit) : spec.description;
    };
    unitScript.getBaseCost = function() { return spec.cost; };
    unitScript.getMovementType = function() { return spec.movementType; };
    unitScript.getUnitType = function()
    {
        return spec.unitType === undefined ? spec.placeholder.getUnitType() : spec.unitType;
    };
    unitScript.getCOSpecificUnit = function() { return true; };
    unitScript.getTypeOfWeapon1 = function()
    {
        return spec.weaponType === undefined ?
            (spec.weapon && !spec.indirect ? GameEnums.WeaponType_Direct : GameEnums.WeaponType_Indirect) :
            spec.weaponType;
    };
    if (spec.weapon2)
    {
        unitScript.getTypeOfWeapon2 = function() { return GameEnums.WeaponType_Both; };
    }
    unitScript.getBonusDefensive = function() { return SC_guardianDefense.apply(null, arguments); };
    unitScript.canMoveAndFire = function() { return !!spec.weapon && spec.moveAndFire !== false; };
    if (spec.weapon)
    {
        unitScript.canAttackStealthedUnit = function(attacker, defender, map)
        {
            // The engine already checks visibility, then separately checks weapon access to hidden units.
            // Allow a revealed Observer through that second check, even for indirect weapons.
            return defender.getUnitID() === "SC_OBSERVER" || defender.getUnitID() === "SC_GHOST" ||
                defender.getUnitID() === "SC_BANSHEE" || defender.getUnitID() === "SC_LURKER_BURROWED" ||
                (spec.placeholder.canAttackStealthedUnit || UNIT.canAttackStealthedUnit)(attacker, defender, map);
        };
    }
    unitScript.actionList = spec.weapon ? ["ACTION_FIRE"] : [];
    if (spec.capture)
    {
        unitScript.actionList.push("ACTION_CAPTURE");
    }
    unitScript.abilities = spec.abilities || [];
    if (unitScript.abilities.length) { unitScript.actionList.push("ACTION_SC_ABILITIES"); }
    // Native menus preserve action-list order. Keep irreversible morphs and
    // reversible form changes below ordinary actions, especially Wait.
    var formChanges = spec.transformAction ? [spec.transformAction] : [];
    var ordinaryActions = (spec.actions || []).filter(function(action)
    {
        if (action.indexOf("ACTION_SC_MORPH_") === 0 ||
            action === "ACTION_SC_BURROW" || action === "ACTION_SC_UNBURROW")
        {
            formChanges.push(action);
            return false;
        }
        return true;
    });
    unitScript.actionList = unitScript.actionList.concat(ordinaryActions, ["ACTION_JOIN", "ACTION_WAIT"]);
    if (!aircraft && spec.movementPoints > 0)
    {
        unitScript.actionList.push("ACTION_LOAD");
    }
    unitScript.actionList = unitScript.actionList.concat(formChanges);
    unitScript.loadSprites = SC_loadUnitArtwork;
    unitScript.doWalkingAnimation = SC_walkUnitArtwork;
    unitScript.getEditorPlacementSound = spec.placeholder.getEditorPlacementSound;
    return unitScript;
}

var SC_createArmedUnit = SC_createUnit;
