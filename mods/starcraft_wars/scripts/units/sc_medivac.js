var SC_MEDIVAC = SC_createUnit({
    name: qsTr("Medivac"),
    description: qsTr("Carries two infantry. Adjacent allied Heal costs 50 energy. Rapid Deployment readies infantry after unloading."),
    cost: 11000,
    movementType: "MOVE_AIR",
    movementPoints: 6,
    vision: 3,
    placeholder: TRANSPORTPLANE,
    energy: true,
    abilities: ["ACTION_SC_MEDIVAC_HEAL"],
    actions: ["ACTION_UNLOAD"],
    walk: SC_vehicleWalk("transportplane+walk+mask", 2, "moveair.wav")
});

SC_MEDIVAC.getLoadingPlace = function() { return 2; };
SC_MEDIVAC.getTransportUnits = function() { return SC_INFANTRY_IDS; };
var SC_initMedivac = SC_MEDIVAC.init;
SC_MEDIVAC.init = function(unit)
{
    SC_initMedivac(unit);
    SC_installArbiterUnloadHook();
};
