const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const mod = path.resolve(__dirname, "..");
const repo = process.env.STARCRAFT_WARS_SOURCE || path.resolve(mod, "../..");
const context = vm.createContext({
    CO: {},
    UNIT: {},
    WEAPON: {},
    GameEnums: { WeaponType_Direct: 0, Recoloring_Matrix: 1 },
    qsTr: (text) => text,
    MOVEMENTTABLE: {
        getMovementpointsFromTable: (terrain, table) =>
            table.find(([id]) => id === terrain.getID())?.[1] ?? -1,
    },
    INFANTRY: { getUnitType: () => "infantry" },
    MECH: { getUnitType: () => "infantry" },
    HOVERCRAFT: { getUnitType: () => "hovercraft" },
    LIGHT_TANK: { getUnitType: () => "ground" },
});

function load(file)
{
    vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
}

const unitSpecs = [
    ["Firebat", 3000, "MOVE_MECH", 2, 2, "infantry", true],
    ["Vulture", 4000, "MOVE_HOVERCRAFT", 6, 5, "hovercraft", false],
    ["Zealot", 2000, "MOVE_FEET", 3, 2, "infantry", true],
    ["Dragoon", 5000, "MOVE_SC_WALKER", 4, 2, "ground", false],
];

function unitId(name)
{
    return "SC_" + name.toUpperCase().replace(/[()]/g, "").replaceAll(" ", "_");
}

load(path.join(repo, "resources/scripts/movementtables/move_crawler.js"));
for (const file of ["general/sc_factory_roster.js", "general/sc_ground_unit.js", "general/sc_weapon.js",
    "cos/co_sc_artanis.js", "movementtables/move_sc_walker.js"])
{
    load(path.join(mod, "scripts", file));
}
for (const [name] of unitSpecs)
{
    const id = unitId(name).toLowerCase();
    load(path.join(mod, "scripts", "units", id + ".js"));
    load(path.join(mod, "scripts", "weapons", "weapon_" + id + ".js"));
}

test("All four new weapon rows, including future units and prohibited targets, match the CSV", () =>
{
    const [header, ...rows] = fs.readFileSync(path.join(repo,
        "docs/starcraft-wars/StarCraft_Wars_Damage_Matrix_v0.1.csv"), "utf8")
        .trim().split(/\r?\n/).map((line) => line.split(","));
    const targets = header.slice(1);
    const airIds = ["Banshee", "Viking (Fighter)", "Battlecruiser", "Observer", "Phoenix", "Arbiter", "Tempest"]
        .map(unitId);
    assert.equal(targets.length, 21);
    for (const [name] of unitSpecs)
    {
        const weapon = context["WEAPON_" + unitId(name)];
        const [, ...row] = rows.find(([attacker]) => attacker === name);
        assert.equal(row.length, targets.length);
        assert.equal(Object.keys(weapon.damageTable).length, targets.length);
        targets.forEach((target, index) =>
        {
            const expected = row[index] === "—" ? -1 : Number(row[index]);
            assert.equal(weapon.getBaseDamage({ getUnitDamageID: () => unitId(target) }),
                expected, name + " → " + target);
        });
        for (const id of airIds)
        {
            const damage = weapon.getBaseDamage({ getUnitDamageID: () => id });
            assert.ok(name === "Dragoon" ? damage > 0 : damage === -1, name + " → " + id);
        }
        assert.equal(weapon.getBaseDamage({ getUnitDamageID: () => "FIGHTER" }), -1);
        assert.equal(weapon.getBaseDamage({ getUnitDamageID: () => "INFANTRY" }), -1);
    }
});

test("Ground unit scripts apply approved stats, capture eligibility, and fuel refresh", () =>
{
    for (const [name, cost, type, mp, vision, category, capture] of unitSpecs)
    {
        const id = unitId(name);
        const script = context[id];
        const values = {};
        const unit = { getMaxFuel: () => values.MaxFuel };
        for (const property of ["MaxAmmo1", "Ammo1", "Weapon1ID", "MaxAmmo2", "Ammo2", "Weapon2ID",
            "MaxFuel", "Fuel", "BaseMovementPoints", "Vision", "MinRange", "MaxRange"])
        {
            unit["set" + property] = (value) => { values[property] = value; };
        }
        script.init(unit);
        assert.deepEqual(values, {
            MaxAmmo1: -1, Ammo1: -1, Weapon1ID: "WEAPON_" + id,
            MaxAmmo2: 0, Ammo2: 0, Weapon2ID: "",
            MaxFuel: 99, Fuel: 99, BaseMovementPoints: mp, Vision: vision, MinRange: 1, MaxRange: 1,
        }, name);
        unit.setFuel(1);
        script.startOfTurn(unit);
        assert.equal(values.Fuel, 99, name);
        assert.equal(script.getBaseCost(), cost, name);
        assert.equal(script.getMovementType(), type, name);
        assert.equal(script.getUnitType(), category, name);
        assert.equal(script.actionList.includes("ACTION_CAPTURE"), capture, name);
        assert.ok(script.actionList.includes("ACTION_FIRE") && script.getCOSpecificUnit());
    }
});

test("Artanis only adds Zealot and Dragoon at Factories and keeps powers inactive", () =>
{
    const artanis = context.CO_SC_ARTANIS;
    const stars = [];
    artanis.init({ setPowerStars: (n) => stars.push(n), setSuperpowerStars: (n) => stars.push(n) });
    assert.deepEqual(stars, [6, 2]);
    artanis.gainPowerstar({ setPowerFilled: () => assert.fail("unexpected charge") });
    assert.equal(artanis.activatePower, context.CO.activatePower);
    assert.equal(artanis.activateSuperpower, context.CO.activateSuperpower);
    const buildList = ["INFANTRY", "SC_MARINE", "SC_FIREBAT", "SC_VULTURE", "SC_ZEALOT", "SC_DRAGOON"];
    const building = (id) => ({
        getBuildingID: () => id,
        getOwner: () => ({ getBuildList: () => buildList }),
    });
    assert.deepEqual(Array.from(artanis.getCOUnits(null, building("FACTORY"))),
        ["SC_ZEALOT", "SC_DRAGOON", "-INFANTRY", "-SC_MARINE", "-SC_FIREBAT", "-SC_VULTURE"]);
    for (const id of ["AIRPORT", "HARBOUR", "AMPHIBIOUSFACTORY", "FIELD_BASE"])
    {
        assert.deepEqual(Array.from(artanis.getCOUnits(null, building(id))), buildList.map((u) => "-" + u));
    }
});

test("Walker blocks mountains and water beneath properties while retaining native land costs", () =>
{
    const cost = (table, top, base = top, id = top, unit = null) => table.getMovementpoints({
        getTerrainID: () => top, getBaseTerrainID: () => base, getID: () => id,
        getBuilding: () => ({ getOwner: () => "ally" }),
    }, unit);
    const walker = context.MOVE_SC_WALKER;
    const crawler = context.MOVE_CRAWLER;
    for (const id of ["MOUNTAIN", "SNOW_MOUNTAIN", "WASTE_MOUNTAIN", "RIVER", "SEA",
        "LAKE", "ROUGH_SEA", "REAF", "FOG"])
    {
        assert.equal(cost(walker, id), -1, id);
        assert.equal(cost(walker, id, id, "FACTORY"), -1, id + " + Factory");
    }
    assert.equal(cost(walker, "TELEPORTTILE", "SEA"), -1);
    for (const id of ["BRIDGE", "BRIDGE1", "BRIDGE2", "BEACH"])
    {
        assert.equal(cost(walker, id, "SEA"), 1, id);
    }
    for (const id of ["STREET", "PLAINS", "DESERT", "FOREST", "FOREST1", "SNOW_FOREST",
        "WASTE_FOREST", "DESERT_TRY_RIVER", "DESERT_ROCK", "SNOW", "MARSHLAND"])
    {
        assert.equal(cost(walker, id), cost(crawler, id), id);
    }
    assert.equal(cost(walker, "PLAINS", "PLAINS", "ZGATE_E_W"), -1);
    assert.equal(cost(walker, "PLAINS", "PLAINS", "ZGATE_E_W",
        { getOwner: () => ({ isAlly: (owner) => owner === "ally" }) }), 1);
    assert.equal(cost(crawler, "RIVER"), 2);
    assert.equal(cost(crawler, "SNOW_MOUNTAIN"), 3);
});
