const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const mod = path.join(__dirname, "..");
const docs = path.join(mod, "../../docs/starcraft-wars");
const scripts = path.join(mod, "scripts");
const id = (name) => "SC_" + name.toUpperCase().replace(/[()]/g, "").replaceAll(" ", "_");
const matrix = (filename) => fs.readFileSync(path.join(docs, filename), "utf8").trim()
    .split(/\r?\n/).map((line) => line.split(","));
const air = new Set(["Banshee", "Viking (Fighter)", "Battlecruiser", "Observer", "Phoenix",
    "Arbiter", "Tempest", "Medivac", "Scout", "Warp Prism", "Overlord", "Overseer", "Mutalisk",
    "Corruptor", "Brood Lord", "Viper"]);

function load(context, name)
{
    const filename = path.join(scripts, name);
    vm.runInContext(fs.readFileSync(filename, "utf8"), context, {filename});
}

test("all 2,401 current entries match the playtest matrix, with only the approved Zergling buff", () =>
{
    const approved = "StarCraft_Wars_Damage_Matrix_v1.0_Kerrigan_Draft.csv";
    const release = "StarCraft_Wars_Damage_Matrix_v1.0.csv";
    assert.deepEqual(fs.readFileSync(path.join(docs, release)), fs.readFileSync(path.join(docs, approved)));
    const current = "StarCraft_Wars_Damage_Matrix_v1.1.6.csv";
    const baseline = matrix(release);
    const actual = matrix(current);
    assert.equal(baseline.length, 50);
    const row = baseline.findIndex((entry) => entry[0] === "Zergling");
    const column = baseline[0].indexOf("Zealot");
    assert.equal(baseline[row][column], "25");
    baseline[row][column] = "40";
    assert.deepEqual(actual, baseline);
    const [[, ...headings], ...rows] = actual;
    const [[, ...oldHeadings], ...oldRows] = matrix("StarCraft_Wars_Damage_Matrix_v0.8.csv");
    assert.equal(rows.length, 49);
    assert.equal(headings.length, 49);
    assert.deepEqual(rows.map((row) => row[0]), headings);
    assert.deepEqual(headings.slice(0, 30), oldHeadings);
    assert.deepEqual(rows.slice(0, 30).map((row) => row.slice(0, 31)), oldRows);

    const context = vm.createContext({WEAPON: {}, qsTr: (value) => value});
    for (const name of ["sc_research_status", "sc_weapon"]) load(context, "general/" + name + ".js");
    for (const name of fs.readdirSync(path.join(scripts, "weapons"))) load(context, "weapons/" + name);
    let legal = 0;
    for (const [attacker, ...values] of rows)
    {
        assert.equal(values.length, 49);
        const weapon = context["WEAPON_" + id(attacker)];
        if (weapon) assert.equal(Object.keys(weapon.damageTable).length, 49);
        for (const [index, defender] of headings.entries())
        {
            const value = values[index] === "—" ? -1 : Number(values[index]);
            if (value > 0) ++legal;
            const target = {getUnitDamageID: () => id(defender)};
            const label = attacker + " → " + defender;
            const usesMissiles = attacker === "Goliath" && air.has(defender);
            assert.equal(weapon?.getBaseDamage(target) ?? -1, usesMissiles ? -1 : value, label);
            if (attacker === "Goliath")
            {
                assert.equal(context.WEAPON_SC_GOLIATH_MISSILES.getBaseDamage(target), usesMissiles ? value : -1, label);
            }
        }
    }
    assert.equal(legal, 1312);
});

test("Kerrigan's native commander hooks isolate all ten purchases including Factory aircraft", () =>
{
    const context = vm.createContext({
        CO: {}, qsTr: (value) => value, SC_installZergHooks() {},
    });
    for (const name of ["sc_production", "sc_research"]) load(context, "general/" + name + ".js");
    load(context, "cos/co_sc_kerrigan.js");
    const kerrigan = context.CO_SC_KERRIGAN;
    const roster = {
        FACTORY: ["SC_ZERGLING", "SC_OVERLORD", "SC_ROACH", "SC_QUEEN", "SC_HYDRALISK", "SC_INFESTOR", "SC_ULTRALISK"],
        AIRPORT: ["SC_MUTALISK", "SC_VIPER", "SC_CORRUPTOR"], HARBOUR: [],
    };
    const units = Object.values(roster).flat().concat("SC_NYDUS_WORM", "SC_OBSERVER", "INFANTRY", "FIGHTER");
    for (const [building, expected] of Object.entries(roster))
    {
        const changes = Array.from(kerrigan.getCOUnits(null, {
            getBuildingID: () => building, getOwner: () => ({getBuildList: () => units}),
        }));
        assert.deepEqual(changes.filter((value) => !value.startsWith("-")), expected);
        assert.deepEqual(changes.filter((value) => value.startsWith("-")), units
            .filter((value) => !expected.includes(value)).map((value) => "-" + value));
    }
    const costs = [];
    kerrigan.init({setPowerStars: (value) => costs.push(value), setSuperpowerStars: (value) => costs.push(value)});
    assert.deepEqual(costs, [4, 2]);
});
