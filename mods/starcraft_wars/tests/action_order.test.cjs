const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const forms = {
    ZERGLING: "ACTION_SC_MORPH_BANELING",
    ROACH: "ACTION_SC_MORPH_RAVAGER",
    HYDRALISK: "ACTION_SC_MORPH_LURKER",
    CORRUPTOR: "ACTION_SC_MORPH_BROOD_LORD",
    OVERLORD: "ACTION_SC_MORPH_OVERSEER",
    LURKER_UNBURROWED: "ACTION_SC_BURROW",
    LURKER_BURROWED: "ACTION_SC_UNBURROW",
    SIEGE_TANK_TANK: "ACTION_SC_SIEGE",
    SIEGE_TANK_SIEGE: "ACTION_SC_UNSIEGE",
    VIKING_ASSAULT: "ACTION_SC_TAKE_OFF",
    VIKING_FIGHTER: "ACTION_SC_LAND",
};

test("all eleven morph and transformation forms offer Wait before the form change", () =>
{
    const context = vm.createContext({
        qsTr: text => text, GameEnums: { WeaponType_Both: 2 },
        UNIT: {}, SC_loadUnitArtwork() {}, SC_walkUnitArtwork() {},
        INFANTRY: {}, PIPERUNNER: {}, MECH: {}, FIGHTER: {},
        TRANSPORTPLANE: {}, ARTILLERY: {}, ANTITANKCANNON: {},
        LIGHT_TANK: {}, RECON: {},
    });
    const load = file => vm.runInContext(fs.readFileSync(path.join(__dirname, "../scripts", file), "utf8"), context);
    load("general/sc_unit_artwork.js");
    load("general/sc_armed_unit.js");
    load("general/sc_zerg_units.js");
    for (const [unit, form] of Object.entries(forms))
    {
        load("units/sc_" + unit.toLowerCase() + ".js");
        const actions = Array.from(context["SC_" + unit].actionList);
        assert.equal(actions.filter(action => action === form).length, 1, unit);
        assert.ok(actions.includes("ACTION_WAIT"), unit);
        assert.equal(actions.at(-1), form, unit);
        // Model the native menu's filtering when only Wait and a form change are legal.
        assert.deepEqual(actions.filter(action => action === "ACTION_WAIT" || action === form),
            ["ACTION_WAIT", form], unit);
        for (const action of ["ACTION_FIRE", "ACTION_CAPTURE"])
        {
            if (actions.includes(action)) assert.ok(actions.indexOf(action) < actions.indexOf("ACTION_WAIT"), unit);
        }
    }
    assert.ok(context.SC_OVERLORD.actionList.indexOf("ACTION_UNLOAD") < context.SC_OVERLORD.actionList.indexOf("ACTION_WAIT"));
});
