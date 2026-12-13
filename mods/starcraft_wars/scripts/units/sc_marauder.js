var SC_MARAUDER = SC_createArmedUnit({
    name: qsTr("Marauder"),
    description: qsTr("Armored infantry that captures properties and attacks ground units. Concussive Shells slows enemies on their next turn. Mercenary Munitions increases firepower."),
    cost: 6000,
    movementType: "MOVE_MECH",
    movementPoints: 3,
    vision: 2,
    weapon: "WEAPON_SC_MARAUDER",
    ammo: 5,
    capture: true,
    placeholder: MECH
});


SC_MARAUDER.postBattleActions = function(unit, damage, target, gotAttacked, weapon, action, map)
{
    if (!gotAttacked && weapon >= 0 && damage >= 0 && action && action.getActionID() === "ACTION_FIRE" &&
        target && target.getHp() > 0 && !SC_isFriendly(unit, target) && !SC_isJumpingIn(target) &&
        SC_unitResearch(unit, "CONCUSSIVE"))
    {
        SC_markConcussive(target, map);
    }
};
