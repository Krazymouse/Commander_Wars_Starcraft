var SC_OVERLORD = SC_createZergUnit({
    unitId: "SC_OVERLORD",
    name: qsTr("Overlord"),
    description: qsTr("Factory aircraft. Ventral Sacs unlocks two ground cargo slots. An empty Overlord can morph into an Overseer."),
    cost: 2000,
    movementType: "MOVE_AIR",
    movementPoints: 2,
    vision: 3,
    placeholder: TRANSPORTPLANE,
    actions: ["ACTION_SC_MORPH_OVERSEER", "ACTION_UNLOAD"]
});

// Install after the native transport checks so only completed cargo transfers animate.
var SC_overlordInit = SC_OVERLORD.init;
SC_OVERLORD.init = function(unit)
{
    SC_overlordInit.call(this, unit);
    function hook(action, slot, key)
    {
        if (!action || action.scOverlordArt) { return; }
        var previous = action.performPostAnimation;
        if (typeof previous !== "function") { return; }
        action.performPostAnimation = function(animation, map)
        {
            var carrier = action[slot];
            var mine = carrier && carrier.getUnitID() === "SC_OVERLORD";
            var before = mine ? carrier.getLoadedUnitCount() : 0;
            var result = previous.call(this, animation, map);
            if (mine && before !== carrier.getLoadedUnitCount())
            {
                SC_playVehiclePose(carrier, map, key, 16, "restoreTransportArt", 100);
            }
            return result;
        };
        action.scOverlordArt = true;
    }
    if (typeof ACTION_LOAD !== "undefined") { hook(ACTION_LOAD, "postAnimationTargetUnit", "+load"); }
    if (typeof ACTION_UNLOAD !== "undefined") { hook(ACTION_UNLOAD, "postAnimationUnit", "+unload"); }
};
SC_OVERLORD.restoreTransportArt = function(effect, map)
{
    SC_restoreVehiclePose(effect, map, "SC_OVERLORD");
};
