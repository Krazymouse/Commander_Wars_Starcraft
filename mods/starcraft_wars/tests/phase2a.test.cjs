const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const mod = path.resolve(__dirname, "..");
const repo = process.env.STARCRAFT_WARS_SOURCE || path.resolve(mod, "../..");
const context = vm.createContext({
    CO: {},
    Global: {},
    APC: { getUnitType: () => "ground" },
    SNIPER: { getUnitType: () => "infantry" },
    TRANSPORTPLANE: { getUnitType: () => "air" },
    SC_installStasisTurnHook: () => {},
    UNIT: { buildedUnit: null, canAttackStealthedUnit: () => false },
    WEAPON: {},
    GameEnums: { WeaponType_Direct: 0, WeaponType_Indirect: 1, WeaponType_Both: 2, Recoloring_Matrix: 1 },
    qsTr: (text) => text,
    MOVEMENTTABLE: {
        getMovementpointsFromTable: (terrain, table) =>
            table.find(([id]) => id === terrain.getID())?.[1] ?? -1,
    },
    INFANTRY: { getUnitType: () => "infantry" },
    MECH: { getUnitType: () => "infantry" },
    HOVERCRAFT: { getUnitType: () => "hovercraft" },
    LIGHT_TANK: { getUnitType: () => "ground" },
    HEAVY_TANK: { getUnitType: () => "ground" },
    FLAK: { getUnitType: () => "ground" },
    RECON: { getUnitType: () => "ground" },
    BLACK_BOMB: { getUnitType: () => "air", useTerrainDefense: () => false, useTerrainHide: () => false },
    WATERPLANE: { getUnitType: () => "air", useTerrainDefense: () => false, useTerrainHide: () => false },
    ARTILLERY: { getUnitType: () => "ground" },
    BOMBER: { getUnitType: () => "air", useTerrainDefense: () => false, useTerrainHide: () => false },
    FIGHTER: { getUnitType: () => "air", useTerrainDefense: () => false, useTerrainHide: () => false },
    DUSTER: { getUnitType: () => "air", useTerrainDefense: () => false, useTerrainHide: () => false },
    STEALTHBOMBER: {
        getUnitType: () => "air", useTerrainDefense: () => false, useTerrainHide: () => false,
        buildedUnit: (unit) => unit.setHidden(true),
    },
});

function load(file)
{
    vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
}

const unitSpecs = [
    ["Firebat", 3000, "MOVE_MECH", 2, 2, "infantry", true, -1],
    ["Vulture", 4000, "MOVE_HOVERCRAFT", 6, 5, "hovercraft", false, -1],
    ["Zealot", 1500, "MOVE_FEET", 3, 2, "infantry", true, -1],
    ["Dragoon", 6000, "MOVE_SC_WALKER", 3, 2, "ground", false, -1, 1, 1, "WeaponType_Both"],
    ["Marauder", 6000, "MOVE_MECH", 3, 2, "infantry", true, 5],
    ["Immortal", 10000, "MOVE_SC_WALKER", 4, 2, "ground", false, -1],
    ["Archon", 16000, "MOVE_MECH", 5, 2, "ground", false, -1],
    ["Banshee", 12000, "MOVE_AIR", 5, 3, "air", false, 6],
    ["Phoenix", 9000, "MOVE_AIR", 8, 3, "air", false, -1],
    ["Battlecruiser", 23000, "MOVE_AIR", 6, 3, "air", false, -1],
    ["Tempest", 22000, "MOVE_AIR", 2, 3, "air", false, -1, 2, 4, "WeaponType_Indirect"],
    ["Viking (Fighter)", 16000, "MOVE_AIR", 9, 3, "air", false, 6],
    ["Viking (Assault)", 16000, "MOVE_TIRE_B", 3, 2, "ground", false, 6],
    ["Siege Tank (Tank)", 14000, "MOVE_TANK", 5, 2, "ground", false, 6],
    ["Siege Tank (Siege)", 14000, "MOVE_SC_STATIONARY", 0, 2, "ground", false, 6, 3, 6, "WeaponType_Indirect", false],
    ["Reaver", 13000, "MOVE_TANK", 3, 2, "ground", false, 2, 2, 3, "WeaponType_Indirect"],
    ["Arbiter", 20000, "MOVE_AIR", 5, 3, "air", false, -1],
    ["Observer", 3000, "MOVE_AIR", 4, 5, "air", false, 0, 0, 0, "WeaponType_Indirect", false],
    ["Medic", 5000, "MOVE_MECH", 3, 2, "infantry", true, 0, 0, 0, "WeaponType_Indirect", false],
    ["High Templar", 8000, "MOVE_MECH", 2, 2, "infantry", true, 0, 0, 0, "WeaponType_Indirect", false],
    ["Reaper", 5000, "MOVE_CRAWLER", 5, 4, "infantry", true, -1],
    ["Goliath", 9000, "MOVE_SC_WALKER", 4, 2, "ground", false, -1, 1, 2],
    ["Ghost", 18000, "MOVE_FEET", 3, 3, "infantry", true, -1, 1, 4, "WeaponType_Both"],
    ["Medivac", 11000, "MOVE_AIR", 6, 3, "air", false, 0, 0, 0, "WeaponType_Indirect", false],
    ["Adept", 4000, "MOVE_FEET", 2, 3, "infantry", true, -1],
    ["Sentry", 6000, "MOVE_SC_WALKER", 4, 2, "ground", false, -1],
    ["Scout", 15000, "MOVE_AIR", 7, 3, "air", false, -1],
    ["Warp Prism", 7000, "MOVE_AIR", 7, 3, "air", false, 0, 0, 0, "WeaponType_Indirect", false],
    ["Force Field", 0, "MOVE_SC_STATIONARY", 0, 0, "ground", false, 0, 0, 0, "WeaponType_Indirect", false],
];

function unitId(name)
{
    return "SC_" + name.toUpperCase().replace(/[()]/g, "").replaceAll(" ", "_");
}

load(path.join(repo, "resources/scripts/movementtables/move_crawler.js"));
load(path.join(repo, "resources/scripts/movementtables/move_air.js"));
for (const file of ["general/sc_production.js", "general/sc_unit_artwork.js", "general/sc_immortal_barrier.js", "general/sc_armed_unit.js", "general/sc_weapon.js", "general/sc_terrain.js", "general/sc_energy.js",
    "general/sc_arbiter_transport.js", "general/sc_research.js", "general/sc_research_status.js", "general/sc_cloak.js",
    "cos/co_sc_artanis.js", "movementtables/move_sc_walker.js"])
{
    load(path.join(mod, "scripts", file));
}
for (const [name, , , , , , , ammo] of unitSpecs)
{
    const id = unitId(name).toLowerCase();
    load(path.join(mod, "scripts", "units", id + ".js"));
    if (ammo !== 0) load(path.join(mod, "scripts", "weapons", "weapon_" + id + ".js"));
}
load(path.join(mod, "scripts", "weapons", "weapon_sc_marine.js"));
load(path.join(mod, "scripts", "weapons", "weapon_sc_goliath_missiles.js"));

test("All 900 original-roster matchups agree with the current full-roster CSV", () =>
{
    const [header, ...fullRows] = fs.readFileSync(path.join(repo,
        "docs/starcraft-wars/StarCraft_Wars_Damage_Matrix_v1.1.14.csv"), "utf8")
        .trim().split(/\r?\n/).map((line) => line.split(","));
    const rows = fullRows.slice(0, 30).map(row => row.slice(0, 31));
    const targets = header.slice(1, 31);
    const airIds = ["Banshee", "Viking (Fighter)", "Battlecruiser", "Observer", "Phoenix", "Arbiter", "Tempest", "Scout", "Medivac", "Warp Prism"]
        .map(unitId);
    assert.equal(targets.length, 30);
    const groundAndAir = ["Marine", "Dragoon", "Archon", "Battlecruiser", "Tempest", "Arbiter", "Goliath", "Ghost", "Sentry", "Scout"];
    const airOnly = ["Phoenix", "Viking (Fighter)"];
    assert.equal(rows.length * targets.length, 900);
    const armed = ["Marine", ...unitSpecs.filter((spec) => spec[7] !== 0).map(([name]) => name)];
    assert.equal(armed.length * targets.length, 720);
    for (const [name, ...row] of rows)
    {
        const weapon = context["WEAPON_" + unitId(name)];
        assert.equal(row.length, targets.length);
        if (!armed.includes(name))
        {
            assert.equal(weapon, undefined);
            assert.ok(row.every((value) => value === "—"), name);
            continue;
        }
        targets.forEach((target, index) =>
        {
            const expected = row[index] === "—" ? -1 : Number(row[index]);
            const targetUnit = { getUnitDamageID: () => unitId(target) };
            if (name === "Goliath")
            {
                const airborne = airIds.includes(unitId(target));
                assert.equal(weapon.getBaseDamage(targetUnit), airborne ? -1 : expected, target);
                assert.equal(context.WEAPON_SC_GOLIATH_MISSILES.getBaseDamage(targetUnit),
                    airborne ? expected : -1, target);
            }
            else
            {
                assert.equal(weapon.getBaseDamage(targetUnit), expected, name + " → " + target);
            }
        });
        for (const target of targets)
        {
            if (name === "Goliath") continue;
            const id = unitId(target);
            const damage = weapon.getBaseDamage({ getUnitDamageID: () => id });
            const permitsAir = groundAndAir.includes(name) || airOnly.includes(name);
            const permitted = airIds.includes(id) ? permitsAir : !airOnly.includes(name);
            assert.ok(permitted ? damage > 0 : damage === -1, name + " → " + id);
        }
        assert.equal(weapon.getBaseDamage({ getUnitDamageID: () => "FIGHTER" }), -1);
        assert.equal(weapon.getBaseDamage({ getUnitDamageID: () => "INFANTRY" }), -1);
    }
});

test("Units apply approved stats, weapon types, and fuel refresh without restoring ammo", () =>
{
    for (const [name, cost, type, mp, vision, category, capture, ammo, min = 1, max = 1,
        weaponType = "WeaponType_Direct", moveAndFire = true] of unitSpecs)
    {
        const id = unitId(name);
        const script = context[id];
        const values = {};
        const variables = new Map();
        const owner = {getVariables: () => ({getVariable: () => null})};
        const unit = {
            getMaxFuel: () => values.MaxFuel,
            getUnitID: () => id,
            getMap: () => null,
            getOwner: () => owner,
            getLoadedUnitCount: () => 0,
            getCapturePoints: () => 0,
            getVariables: () => ({
                getVariable: (key) => variables.get(key),
                deleteVariable: (key) => variables.delete(key),
                createVariable: (key) => {
                    if (!variables.has(key)) {
                        let data;
                        variables.set(key, { writeDataInt32: (value) => { data = value; }, readDataInt32: () => data });
                    }
                    return variables.get(key);
                },
            }),
        };
        for (const property of ["MaxAmmo1", "Ammo1", "Weapon1ID", "MaxAmmo2", "Ammo2", "Weapon2ID",
            "MaxFuel", "Fuel", "BaseMovementPoints", "Vision", "VisionHigh", "MinRange", "MaxRange", "Hidden"])
        {
            unit["set" + property] = (value) => { values[property] = value; };
        }
        script.init(unit);
        assert.deepEqual(values, {
            MaxAmmo1: ammo, Ammo1: ammo, Weapon1ID: ammo === 0 ? "" : "WEAPON_" + id,
            MaxAmmo2: name === "Goliath" ? 6 : 0, Ammo2: name === "Goliath" ? 6 : 0,
            Weapon2ID: name === "Goliath" ? "WEAPON_SC_GOLIATH_MISSILES" : "",
            MaxFuel: 99, Fuel: 99, BaseMovementPoints: mp, Vision: vision, MinRange: min, MaxRange: max,
            VisionHigh: category === "air" ? 999 : -1,
            ...(name === "Observer" ? { Hidden: true } : {}),
        }, name);
        unit.setFuel(-1);
        unit.setAmmo1(ammo > 0 ? ammo - 1 : ammo);
        script.startOfTurn(unit, { getCurrentPlayer: () => owner });
        assert.equal(values.Fuel, 99, name);
        assert.equal(values.Ammo1, ammo > 0 ? ammo - 1 : ammo, name);
        assert.equal(script.getBaseCost(), cost, name);
        assert.equal(script.getMovementType(), type, name);
        assert.equal(script.getUnitType(), category, name);
        assert.equal(script.getTypeOfWeapon1(), context.GameEnums[weaponType], name);
        assert.equal(script.canMoveAndFire(), moveAndFire, name);
        assert.equal(script.actionList.includes("ACTION_CAPTURE"), capture, name);
        assert.equal(script.actionList.includes("ACTION_FIRE"), ammo !== 0, name);
        assert.equal(script.getCOSpecificUnit(), true, name);
    }
});

test("Aircraft retain stock classification and use independent artwork", () =>
{
    const aircraft = [["Banshee", "BOMBER", "sc_art_banshee", "K_HELI", "moveair.wav"],
        ["Phoenix", "FIGHTER", "sc_art_phoenix", "STEALTHBOMBER", "moveair.wav"],
        ["Battlecruiser", "DUSTER", "sc_art_battlecruiser", "BOMBER", "moveplane.wav"],
        ["Tempest", "STEALTHBOMBER", "sc_art_tempest", "STEALTHBOMBER", "moveair.wav"],
        ["Viking (Fighter)", "FIGHTER", "sc_art_viking_fighter", "FIGHTER", "moveair.wav"],
        ["Observer", "BLACK_BOMB", "black_bomb", "BLACK_BOMB", "moveair.wav"],
        ["Arbiter", "WATERPLANE", "sc_art_arbiter", "WATERPLANE", "moveair.wav"]];
    for (const [name, placeholder, stem, battle, sound] of aircraft)
    {
        const id = unitId(name);
        const script = context[id];
        assert.equal(Object.getPrototypeOf(script), context[placeholder]);
        assert.equal(script.useTerrainDefense(), false);
        assert.equal(script.useTerrainHide(), false);
        const actions = ["ACTION_FIRE", "ACTION_JOIN", "ACTION_WAIT"];
        if (name === "Viking (Fighter)") actions.push("ACTION_SC_LAND");
        if (name === "Observer") actions.shift();
        if (name === "Banshee") actions.push("ACTION_SC_ABILITIES");
        if (name === "Battlecruiser") actions.splice(1, 0, "ACTION_SC_ABILITIES");
        if (name === "Arbiter") actions.splice(1, 0, "ACTION_SC_ABILITIES", "ACTION_UNLOAD");
        assert.deepEqual(Array.from(script.actionList), actions);

        const sprites = [];
        const walk = {
            loadSpriteV2: (key) => sprites.push(key),
            setSound: (key) => assert.equal(key, sound),
        };
        context.GameAnimationFactory = { createWalkingAnimation: () => walk };
        assert.equal(script.doWalkingAnimation({ getTargetUnit: () => ({ getUnitID: () => id }) }, {}), walk);
        const expected = [stem + "+walk+mask"];
        if (stem.startsWith("sc_art_")) expected.push(stem + "+walk");
        assert.deepEqual(sprites, expected);

        const nativeAnimation = { loadFireAnimation() {} };
        context["BATTLEANIMATION_" + battle] = nativeAnimation;
        load(path.join(mod, "scripts", "battleanimations", "battleanimation_" + id.toLowerCase() + ".js"));
        assert.equal(Object.getPrototypeOf(context["BATTLEANIMATION_" + id]), nativeAnimation);
    }
});

test("Observer weapon exception preserves the stock result for other targets", () =>
{
    const attacker = {};
    const observer = { getUnitID: () => "SC_OBSERVER" };
    const other = { getUnitID: () => "SC_VULTURE" };
    assert.equal(context.SC_TEMPEST.canAttackStealthedUnit(attacker, observer), true);
    assert.equal(context.SC_TEMPEST.canAttackStealthedUnit(attacker, other), false);
});

test("Each new form exposes only its own transformation and Siege uses a stationary table", () =>
{
    const forms = {
        SC_VIKING_FIGHTER: "ACTION_SC_LAND",
        SC_VIKING_ASSAULT: "ACTION_SC_TAKE_OFF",
        SC_SIEGE_TANK_TANK: "ACTION_SC_SIEGE",
        SC_SIEGE_TANK_SIEGE: "ACTION_SC_UNSIEGE",
    };
    for (const [id, transformation] of Object.entries(forms))
    {
        assert.deepEqual(Array.from(context[id].actionList), ["ACTION_FIRE", "ACTION_JOIN", "ACTION_WAIT",
            ...(["SC_VIKING_ASSAULT", "SC_SIEGE_TANK_TANK"].includes(id) ? ["ACTION_LOAD"] : []), transformation]);
    }
    for (const [id, placeholder] of [["SC_VIKING_ASSAULT", "FLAK"],
        ["SC_SIEGE_TANK_TANK", "HEAVY_TANK"], ["SC_SIEGE_TANK_SIEGE", "ZCOUNIT_SIEGE_CANNON"]])
    {
        const nativeAnimation = { loadFireAnimation() {} };
        context["BATTLEANIMATION_" + placeholder] = nativeAnimation;
        load(path.join(mod, "scripts", "battleanimations", "battleanimation_" + id.toLowerCase() + ".js"));
        assert.equal(Object.getPrototypeOf(context["BATTLEANIMATION_" + id]), nativeAnimation);
    }
    load(path.join(mod, "scripts", "movementtables", "move_sc_stationary.js"));
    assert.equal(context.MOVE_SC_STATIONARY.getMovementpoints(), -1);
});

test("Tempest does not inherit the stock purchase stealth or a ranged-counter hook", () =>
{
    assert.equal(context.SC_TEMPEST.buildedUnit, context.UNIT.buildedUnit);
    assert.equal(context.SC_TEMPEST.canCounterOnRangeAttacks, context.UNIT.canCounterOnRangeAttacks);
});

test("Artanis isolates Factory and Airport production and retains a native 4+3 star meter", () =>
{
    const artanis = context.CO_SC_ARTANIS;
    const stars = [];
    artanis.init({ setPowerStars: (n) => stars.push(n), setSuperpowerStars: (n) => stars.push(n) });
    assert.deepEqual(stars, [4, 3]);
    assert.equal(typeof artanis.gainPowerstar, "function");
    const buildList = ["INFANTRY", "FIGHTER", "LANDER", "SC_MARINE", ...unitSpecs.map(([name]) => unitId(name))];
    const building = (id) => ({
        getBuildingID: () => id,
        getOwner: () => ({ getBuildList: () => buildList }),
    });
    const expected = {
        FACTORY: ["SC_ZEALOT", "SC_ADEPT", "SC_DRAGOON", "SC_SENTRY", "SC_HIGH_TEMPLAR", "SC_IMMORTAL", "SC_REAVER", "SC_ARCHON"],
        AIRPORT: [ "SC_WARP_PRISM", "SC_PHOENIX", "SC_SCOUT", "SC_ARBITER", "SC_TEMPEST"],
        HARBOUR: [],
        AMPHIBIOUSFACTORY: [],
        TEMPORARY_AIRPORT: [],
        FIELD_BASE: [],
    };
    for (const [id, roster] of Object.entries(expected))
    {
        assert.deepEqual(Array.from(artanis.getCOUnits(null, building(id))),
            [...roster, ...buildList.filter((unit) => !roster.includes(unit)).map((unit) => "-" + unit)], id);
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
