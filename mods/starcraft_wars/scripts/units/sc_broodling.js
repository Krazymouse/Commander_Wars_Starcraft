var SC_BROODLING = SC_createZergUnit({
    unitId: "SC_BROODLING",
    name: qsTr("Broodling"),
    description: qsTr("Can attack on its spawn turn. Movement unlocks next turn. Loses 5 HP at the start of each subsequent owner turn."),
    cost: 0,
    movementType: "MOVE_TIRE_B",
    movementPoints: 4,
    vision: 1,
    placeholder: RECON,
    weapon: "WEAPON_SC_BROODLING",
    walk: SC_vehicleWalk("recon+walk+mask", 1, "movetank.wav")
});

var SC_startBroodlingTurn = SC_BROODLING.startOfTurn;
SC_BROODLING.startOfTurn = function(unit, map)
{
    SC_startBroodlingTurn(unit, map);
    SC_setZergState(unit, SC_BROODLING_SPAWN, 0);
    unit.setBaseMovementPoints(4);
    unit.setHp(unit.getHp() - 5);
    if (unit.getHp() <= 0) { unit.killUnit(); }
};
