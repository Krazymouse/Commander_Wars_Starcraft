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
    actions: ["ACTION_UNLOAD"]
});

SC_MEDIVAC.getLoadingPlace = function() { return 2; };
SC_MEDIVAC.getTransportUnits = function() { return SC_INFANTRY_IDS; };
var SC_initMedivac = SC_MEDIVAC.init;
SC_MEDIVAC.init = function(unit)
{
    SC_initMedivac(unit);
    SC_installArbiterUnloadHook();
    SC_MEDIVAC.installLoadHook();
};

// Capture the carrier before the native load callback clears its references.
SC_MEDIVAC.installLoadHook = function()
{
    if (typeof ACTION_LOAD === "undefined" || ACTION_LOAD.scMedivacHook) { return; }
    var perform = ACTION_LOAD.performPostAnimation;
    ACTION_LOAD.performPostAnimation = function(animation, map)
    {
        var carrier = ACTION_LOAD.postAnimationTargetUnit;
        perform.call(this, animation, map);
        if (carrier && carrier.getUnitID() === "SC_MEDIVAC") { SC_MEDIVAC.showBay(carrier, map, "+load"); }
    };
    ACTION_LOAD.scMedivacHook = true;
};

SC_MEDIVAC.showBay = function(unit, map, key)
{
    SC_playVehiclePose(unit, map, key, 16, "restoreBay");
};

SC_MEDIVAC.restoreBay = function(effect, map)
{
    SC_restoreVehiclePose(effect, map, "SC_MEDIVAC");
};
