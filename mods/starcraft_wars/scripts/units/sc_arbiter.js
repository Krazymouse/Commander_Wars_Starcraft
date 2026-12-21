var SC_ARBITER = SC_createUnit({
    name: qsTr("Arbiter"),
    description: qsTr("Support aircraft. Recall costs 150 energy and leaves the Arbiter ready to unload. Cannot move while carrying units. Stasis Field costs 200 energy. Khaydarin Core improves energy regeneration and starting energy."),
    cost: 20000,
    movementType: "MOVE_AIR",
    movementPoints: 5,
    vision: 3,
    weapon: "WEAPON_SC_ARBITER",
    energy: true,
    abilities: ["ACTION_SC_RECALL", "ACTION_SC_STASIS_FIELD"],
    actions: ["ACTION_UNLOAD"],
    placeholder: WATERPLANE
});

SC_ARBITER.getLoadingPlace = function() { return 2; };
SC_ARBITER.getTransportUnits = UNIT.getTransportUnits;
SC_ARBITER.transportList = [];

var SC_initArbiter = SC_ARBITER.init;
SC_ARBITER.init = function(unit, map)
{
    SC_initArbiter(unit, map);
    SC_installStasisTurnHook();
    SC_installArbiterUnloadHook();
    SC_installArbiterMovementHook();
};

var SC_startArbiterTurn = SC_ARBITER.startOfTurn;
SC_ARBITER.startOfTurn = function(unit, map)
{
    SC_startArbiterTurn(unit, map);
    SC_updateArbiterMovement(unit);
};

SC_bindCast(SC_ARBITER, "SC_ARBITER", "recall", 16, 100);
SC_bindCast(SC_ARBITER, "SC_ARBITER", "stasis_field", 16, 100);
