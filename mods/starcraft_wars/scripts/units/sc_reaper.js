var SC_REAPER = SC_createUnit({
    name: qsTr("Reaper"),
    description: qsTr("Fast infantry scout. Ground attack and capture. Combat Drugs heals 1 HP per owner turn. Mercenary Munitions increases firepower."),
    cost: 5000,
    movementType: "MOVE_CRAWLER",
    movementPoints: 5,
    vision: 4,
    placeholder: INFANTRY,
    weapon: "WEAPON_SC_REAPER",
    capture: true
});


var SC_startReaperTurn = SC_REAPER.startOfTurn;
SC_REAPER.startOfTurn = function(unit, map)
{
    SC_startReaperTurn(unit, map);
    if (unit.getOwner() === map.getCurrentPlayer() && SC_unitResearch(unit, "COMBAT_DRUGS"))
    {
        unit.setHp(Math.min(10, unit.getHp() + 1));
    }
};
