var SC_WARP_PRISM = SC_createUnit({
    name: qsTr("Warp Prism"),
    description: qsTr("Carries two ground units including heavy vehicles. Phase Mode is stationary and can warp in one purchased Protoss ground unit per action."),
    cost: 7000,
    movementType: "MOVE_AIR",
    movementPoints: 7,
    vision: 3,
    placeholder: TRANSPORTPLANE,
    actions: ["ACTION_UNLOAD", "ACTION_SC_WARP_IN"]
});

var SC_PRISM_PHASE = "sc_prism_phase";

function SC_isPrismPhased(unit)
{
    return !!unit && typeof unit.getUnitID === "function" && unit.getUnitID() === "SC_WARP_PRISM" &&
        !!unit.getVariables().getVariable(SC_PRISM_PHASE);
}

function SC_setPrismMode(unit, phased)
{
    if (phased) { unit.getVariables().createVariable(SC_PRISM_PHASE).writeDataInt32(1); }
    else { unit.getVariables().deleteVariable(SC_PRISM_PHASE); }
    unit.setBaseMovementPoints(phased ? 0 : 7);
}

function SC_installPrismMovementHook()
{
    if (MOVE_AIR.scPrismHook) { return; }
    var stockMovement = MOVE_AIR.getMovementpoints;
    MOVE_AIR.getMovementpoints = function(terrain, unit, currentTerrain, trapChecking, map)
    {
        if (SC_isPrismPhased(unit) && terrain !== currentTerrain) { return -1; }
        return stockMovement.call(this, terrain, unit, currentTerrain, trapChecking, map);
    };
    MOVE_AIR.scPrismHook = true;
}

SC_WARP_PRISM.getName = function(unit)
{
    return SC_isPrismPhased(unit) ? qsTr("Warp Prism (Phase Mode)") : qsTr("Warp Prism");
};
SC_WARP_PRISM.getLoadingPlace = function() { return 2; };
SC_WARP_PRISM.getTransportUnits = function() { return SC_HEAVY_CARGO_IDS; };
SC_WARP_PRISM.actionList = SC_WARP_PRISM.actionList.concat(["ACTION_SC_PRISM_PHASE", "ACTION_SC_PRISM_TRANSPORT"]);
var SC_initWarpPrism = SC_WARP_PRISM.init;
SC_WARP_PRISM.init = function(unit)
{
    SC_initWarpPrism(unit);
    SC_installArbiterUnloadHook();
    SC_installPrismMovementHook();
};
var SC_prismStartTurn = SC_WARP_PRISM.startOfTurn;
SC_WARP_PRISM.startOfTurn = function(unit, map)
{
    SC_prismStartTurn(unit, map);
    unit.setBaseMovementPoints(SC_isPrismPhased(unit) ? 0 : 7);
};
SC_bindCast(SC_WARP_PRISM, "SC_WARP_PRISM", "deploy", 20, 85);
SC_bindCast(SC_WARP_PRISM, "SC_WARP_PRISM", "retract", 20, 85);
