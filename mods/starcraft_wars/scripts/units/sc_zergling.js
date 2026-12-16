var SC_ZERGLING = SC_createZergUnit({
    unitId: "SC_ZERGLING",
    name: qsTr("Zergling"),
    description: qsTr("Fast, inexpensive infantry that captures properties at 75% effectiveness (rounded down, minimum 1; 7 points at full health) and morphs into a Baneling. Metabolic Boost increases its movement."),
    cost: 500,
    movementType: "MOVE_FEET",
    movementPoints: 3,
    vision: 2,
    placeholder: INFANTRY,
    weapon: "WEAPON_SC_ZERGLING",
    capture: true,
    actions: ["ACTION_SC_MORPH_BANELING"]
});

// The native capture rate adds this modifier to the unit's rounded HP.
SC_ZERGLING.getCaptureBonus = function(unit)
{
    var hp = unit.getHpRounded();
    return Math.max(1, Math.floor(hp * 0.75)) - hp;
};
