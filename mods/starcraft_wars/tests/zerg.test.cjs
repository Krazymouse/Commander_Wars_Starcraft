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

test("all 2,401 current entries match the approved v1.1.21 balance matrix", () =>
{
    const approved = "StarCraft_Wars_Damage_Matrix_v1.0_Kerrigan_Draft.csv";
    const release = "StarCraft_Wars_Damage_Matrix_v1.0.csv";
    assert.deepEqual(fs.readFileSync(path.join(docs, release)), fs.readFileSync(path.join(docs, approved)));
    const previous = matrix("StarCraft_Wars_Damage_Matrix_v1.1.6.csv");
    const original = matrix(release);
    const originalRow = original.findIndex((entry) => entry[0] === "Zergling");
    const zealotColumn = original[0].indexOf("Zealot");
    assert.equal(original[originalRow][zealotColumn], "25");
    original[originalRow][zealotColumn] = "40";
    assert.deepEqual(previous, original);
    const zerglingBalance = matrix("StarCraft_Wars_Damage_Matrix_v1.1.7.csv");
    assert.equal(previous.length, 50);
    const row = previous.findIndex((entry) => entry[0] === "Zergling");
    const approvedChanges = [
        ["Marine", 40, 55],
        ["Firebat", 20, 25],
        ["Marauder", 20, 25],
        ["Reaper", 50, 70],
        ["Vulture", 30, 40],
        ["Goliath", 15, 20],
        ["Siege Tank (Tank)", 15, 45],
        ["Siege Tank (Siege)", 15, 55],
        ["Viking (Assault)", 15, 20],
        ["Zealot", 40, 55],
        ["Adept", 35, 50],
        ["Sentry", 35, 50],
        ["High Templar", 55, 75],
        ["Dragoon", 20, 25],
        ["Immortal", 5, 40],
        ["Reaver", 25, 35],
        ["Archon", 10, 15],
        ["Zergling", 55, 75],
        ["Baneling", 50, 70],
        ["Roach", 15, 20],
        ["Queen", 25, 35],
        ["Hydralisk", 35, 50],
        ["Ravager", 20, 25],
        ["Lurker (Unburrowed)", 55, 75],
        ["Lurker (Burrowed)", 55, 75],
        ["Infestor", 45, 60],
        ["Ultralisk", 5, 7],
        ["Broodling", 80, 110],
        ["Nydus Network", 5, 7],
        ["Nydus Worm", 25, 35],
    ];
    assert.equal(approvedChanges.length, 30);
    for (const [target, before, after] of approvedChanges)
    {
        const column = previous[0].indexOf(target);
        assert.ok(column > 0, target);
        assert.equal(previous[row][column], String(before), target);
        previous[row][column] = String(after);
    }
    assert.deepEqual(zerglingBalance, previous);
    const hydraliskRow = previous.findIndex((entry) => entry[0] === "Hydralisk");
    assert.ok(hydraliskRow > 0);
    for (const [target, before, after] of [
        ["Siege Tank (Tank)", 25, 33],
        ["Siege Tank (Siege)", 25, 33],
        ["Goliath", 45, 59],
    ])
    {
        const column = previous[0].indexOf(target);
        assert.ok(column > 0, target);
        assert.equal(previous[hydraliskRow][column], String(before), target);
        previous[hydraliskRow][column] = String(after);
    }
    const hydraliskBalance = matrix("StarCraft_Wars_Damage_Matrix_v1.1.10.csv");
    assert.deepEqual(hydraliskBalance, previous);
    const goliathRow = previous.findIndex(entry => entry[0] === "Goliath");
    assert.ok(goliathRow > 0);
    const goliathChanges = [
        ["Marine", 45, 34],
        ["Firebat", 35, 26],
        ["Vulture", 65, 49],
        ["Medic", 55, 41],
        ["Marauder", 40, 30],
        ["Viking (Assault)", 45, 34],
        ["Siege Tank (Tank)", 30, 23],
        ["Siege Tank (Siege)", 30, 23],
        ["Zealot", 35, 26],
        ["Dragoon", 50, 38],
        ["High Templar", 60, 45],
        ["Immortal", 15, 11],
        ["Reaver", 60, 45],
        ["Archon", 10, 8],
        ["Goliath", 45, 34],
        ["Ghost", 40, 30],
        ["Reaper", 45, 34],
        ["Sentry", 70, 53],
        ["Adept", 40, 30],
        ["Zergling", 60, 45],
        ["Baneling", 55, 41],
        ["Roach", 35, 26],
        ["Queen", 50, 38],
        ["Hydralisk", 55, 41],
        ["Ravager", 45, 34],
        ["Lurker (Unburrowed)", 80, 60],
        ["Lurker (Burrowed)", 80, 60],
        ["Infestor", 55, 41],
        ["Ultralisk", 5, 4],
        ["Broodling", 85, 64],
        ["Nydus Network", 8, 6],
        ["Nydus Worm", 65, 49],
    ];
    assert.equal(goliathChanges.length, 32);
    for (const [target, before, after] of goliathChanges)
    {
        const column = previous[0].indexOf(target);
        assert.ok(column > 0, target);
        assert.equal(previous[goliathRow][column], String(before), target);
        previous[goliathRow][column] = String(after);
    }
    const goliathBalance = matrix("StarCraft_Wars_Damage_Matrix_v1.1.11.csv");
    assert.deepEqual(goliathBalance, previous);
    const approvedV112 = [
        ["Marine","Zealot",35,45],
        ["Firebat","Zealot",85,106],
        ["Vulture","Zealot",65,81],
        ["Marauder","Zealot",30,40],
        ["Banshee","Zealot",55,69],
        ["Viking (Fighter)","Battlecruiser",55,35],
        ["Viking (Assault)","Zealot",60,75],
        ["Siege Tank (Tank)","Zealot",35,45],
        ["Siege Tank (Siege)","Zealot",75,94],
        ["Battlecruiser","Battlecruiser",50,45],
        ["Battlecruiser","Zealot",95,119],
        ["Zealot","Zealot",55,69],
        ["Dragoon","Battlecruiser",20,15],
        ["Dragoon","Zealot",50,63],
        ["Immortal","Zealot",30,38],
        ["Reaver","Zealot",120,150],
        ["Archon","Zealot",75,94],
        ["Arbiter","Zealot",25,31],
        ["Tempest","Battlecruiser",75,50],
        ["Tempest","Zealot",85,106],
        ["Goliath","Battlecruiser",35,25],
        ["Goliath","Zealot",26,33],
        ["Ghost","Zealot",100,125],
        ["Reaper","Zealot",75,94],
        ["Sentry","Battlecruiser",5,2],
        ["Sentry","Zealot",15,19],
        ["Scout","Battlecruiser",70,35],
        ["Scout","Zealot",15,19],
        ["Adept","Zealot",55,69],
        ["Zergling","Zealot",55,70],
        ["Baneling","Zealot",150,188],
        ["Roach","Zealot",40,50],
        ["Queen","Battlecruiser",10,5],
        ["Queen","Zealot",25,31],
        ["Hydralisk","Battlecruiser",35,20],
        ["Hydralisk","Zealot",65,85],
        ["Ravager","Zealot",40,50],
        ["Lurker (Burrowed)","Zealot",100,125],
        ["Ultralisk","Zealot",175,219],
        ["Mutalisk","Zealot",60,75],
        ["Corruptor","Battlecruiser",75,40],
        ["Broodling","Zealot",40,50],
    ];
    assert.equal(approvedV112.length, 42);
    for (const [attacker, target, before, after] of approvedV112)
    {
        const row = previous.findIndex(entry => entry[0] === attacker);
        const column = previous[0].indexOf(target);
        assert.ok(row > 0 && column > 0, attacker + " → " + target);
        assert.equal(previous[row][column], String(before));
        previous[row][column] = String(after);
    }
    assert.deepEqual(matrix("StarCraft_Wars_Damage_Matrix_v1.1.12.csv"), previous);
    const dragoonRow = previous.findIndex((row) => row[0] === "Dragoon");
    for (let col = 1; col < previous[0].length; ++col)
    {
        if (previous[0][col] !== "Force Field")
            previous[dragoonRow][col] = String(Math.round(Number(previous[dragoonRow][col]) * 0.75 / 5) * 5);
    }
    assert.deepEqual(matrix("StarCraft_Wars_Damage_Matrix_v1.1.14.csv"), previous);
    const reaperRow = previous.findIndex((row) => row[0] === "Reaper");
    const marauderColumn = previous[0].indexOf("Marauder");
    assert.ok(reaperRow > 0 && marauderColumn > 0);
    assert.equal(previous[reaperRow][marauderColumn], "45");
    previous[reaperRow][marauderColumn] = "30";
    assert.deepEqual(matrix("StarCraft_Wars_Damage_Matrix_v1.1.17.csv"), previous);
    const archon = previous.find(([name]) => name === "Archon");
    for (let col = 1; col < archon.length; ++col)
    {
        if (previous[0][col] === "Force Field") { assert.equal(archon[col], "500"); continue; }
        archon[col] = String(Math.round(Number(archon[col]) * 1.25 / 5) * 5);
    }
    const actual = matrix("StarCraft_Wars_Damage_Matrix_v1.1.21.csv");
    assert.deepEqual(actual, previous);
    const [[, ...headings], ...rows] = actual;
    const [[, ...oldHeadings], ...oldRows] = matrix("StarCraft_Wars_Damage_Matrix_v0.8.csv");
    assert.equal(rows.length, 49);
    assert.equal(headings.length, 49);
    assert.deepEqual(rows.map((row) => row[0]), headings);
    assert.deepEqual(headings.slice(0, 30), oldHeadings);
    assert.deepEqual(hydraliskBalance.slice(1, 31).map((row) => row.slice(0, 31)), oldRows);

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
    assert.deepEqual(costs, [2, 3]);
});
