var SC_ZERG_UNITS = ["SC_ZERGLING", "SC_BANELING", "SC_ROACH", "SC_QUEEN",
    "SC_HYDRALISK", "SC_RAVAGER", "SC_LURKER_UNBURROWED", "SC_LURKER_BURROWED",
    "SC_INFESTOR", "SC_ULTRALISK", "SC_OVERLORD", "SC_OVERSEER", "SC_MUTALISK",
    "SC_CORRUPTOR", "SC_BROOD_LORD", "SC_BROODLING", "SC_VIPER", "SC_NYDUS_NETWORK",
    "SC_NYDUS_WORM"];

var SC_NYDUS_IDS = ["SC_NYDUS_NETWORK", "SC_NYDUS_WORM"];

function SC_zergGround(unit)
{
    return SC_isGroundOrAir(unit) && unit.getUnitType() !== GameEnums.UnitType_Air &&
        unit.getMovementType() !== "MOVE_SC_STATIONARY";
}

function SC_zergCargo()
{
    return SC_HEAVY_CARGO_IDS.concat(["SC_ROACH", "SC_QUEEN", "SC_RAVAGER",
        "SC_LURKER_UNBURROWED", "SC_LURKER_BURROWED", "SC_INFESTOR", "SC_ULTRALISK",
        "SC_BROODLING", "INFANTRY", "MECH", "MOTORBIKE", "RECON", "FLAK", "FLARE",
        "LIGHT_TANK", "HEAVY_TANK", "MEGATANK", "NEOTANK", "ARTILLERY",
        "ROCKETTHROWER", "ANTITANKCANNON", "MISSILE", "HOVERCRAFT", "HOVERFLAK"]);
}

function SC_createZergUnit(spec)
{
    var script = SC_createUnit(spec);
    var id = spec.unitId;
    var init = script.init;
    script.init = function(unit)
    {
        init(unit);
        SC_installZergHooks();
        if (id === "SC_OVERLORD") { SC_installArbiterUnloadHook(); }
    };
    if (id === "SC_NYDUS_NETWORK")
    {
        script.getDescription = function(unit)
        {
            return spec.description + (unit ? "\n" + qsTr("Energy: %1/1").replace("%1", SC_getEnergy(unit)) : "");
        };
        script.init = function(unit)
        {
            init(unit);
            SC_installZergHooks();
            if (!unit.getVariables().getVariable(SC_ENERGY)) { SC_setEnergy(unit, 1); }
        };
    }
    if (id === "SC_OVERLORD" || SC_NYDUS_IDS.indexOf(id) >= 0)
    {
        script.getLoadingPlace = function(unit)
        {
            return id === "SC_OVERLORD" ? (SC_unitResearch(unit, "VENTRAL_SACS") ? 2 : 0) : 1;
        };
        script.getTransportUnits = SC_zergCargo;
    }
    if (id === "SC_VIPER") { script.buildedUnit = UNIT.buildedUnit; }
    if (id === "SC_BANELING")
    {
        script.actionList[0] = "ACTION_SC_DETONATE";
    }
    if (spec.movementPoints === 0)
    {
        script.actionList = script.actionList.filter(function(action) { return action !== "ACTION_JOIN"; });
    }
    return script;
}
