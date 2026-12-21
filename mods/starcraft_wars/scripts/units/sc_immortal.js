var SC_IMMORTAL = SC_createArmedUnit({
    name: qsTr("Immortal"),
    description: qsTr("Heavy Walker. Its single-use barrier absorbs the first combat hit or damaging spell. It can still counterattack."),
    cost: 10000,
    movementType: "MOVE_SC_WALKER",
    movementPoints: 4,
    vision: 2,
    weapon: "WEAPON_SC_IMMORTAL",
    placeholder: HEAVY_TANK
});

var SC_initImmortal = SC_IMMORTAL.init;
SC_IMMORTAL.init = function(unit, map)
{
    SC_initImmortal(unit, map);
    SC_installBarrierHooks();
};
