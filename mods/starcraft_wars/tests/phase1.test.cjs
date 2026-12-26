const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const mod = path.resolve(__dirname, "..");
const repo = process.env.STARCRAFT_WARS_SOURCE || path.resolve(mod, "../..");
const context = vm.createContext({
    ACTION: {},
    WEAPON: {},
    GameEnums: { UnitType_Infantry: 4, WeaponType_Direct: 0, Recoloring_Matrix: 1, Recoloring_None: 0 },
    Qt: { point: (x, y) => ({ x, y }) },
    qsTr: (text) => text,
});

function load(root, ...files)
{
    for (const file of files)
    {
        vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, { filename: file });
    }
}

load(path.join(repo, "resources/scripts"),
    "general/global.js", "general/co.js", "general/unit.js",
    "general/battleanimation.js", "units/infantry.js", "battleanimations/BATTLEANIMATION_INFANTRY.js",
    "actions/ACTION_ACTIVATE_POWER_CO_0.js", "actions/ACTION_ACTIVATE_SUPERPOWER_CO_0.js",
    "actions/ACTION_ACTIVATE_TAGPOWER.js");
load(path.join(mod, "scripts"),
    "general/sc_production.js", "general/sc_unit_artwork.js", "general/sc_research.js", "general/sc_research_status.js", "cos/co_sc_raynor.js", "units/sc_marine.js", "weapons/weapon_sc_marine.js",
    "battleanimations/battleanimation_sc_marine.js");

context.Global = context;

const { CO_SC_RAYNOR: raynor, SC_MARINE: marine, WEAPON_SC_MARINE: weapon, GameEnums } = context;

test("Marine uses native infantry movement, capture, direct fire and unlimited ammo settings", () =>
{
    const values = {};
    const unit = {
        getMaxFuel: () => values.MaxFuel,
    };
    for (const name of ["MaxAmmo1", "Weapon1ID", "Ammo1", "MaxAmmo2", "Weapon2ID", "Ammo2",
        "MaxFuel", "Fuel", "BaseMovementPoints", "Vision", "MinRange", "MaxRange"])
    {
        unit["set" + name] = (value) => { values[name] = value; };
    }

    marine.init(unit);
    assert.deepEqual(values, {
        MaxAmmo1: -1, Weapon1ID: "WEAPON_SC_MARINE", Ammo1: -1,
        MaxAmmo2: 0, Weapon2ID: "", Ammo2: 0, MaxFuel: 99, Fuel: 99,
        BaseMovementPoints: 3, Vision: 2, MinRange: 1, MaxRange: 1,
    });
    unit.setFuel(1);
    marine.startOfTurn(unit);
    assert.equal(values.Fuel, values.MaxFuel);
    assert.equal(marine.getBaseCost(), 1000);
    assert.equal(marine.getMovementType(), "MOVE_FEET");
    assert.equal(marine.getUnitType(), GameEnums.UnitType_Infantry);
    assert.equal(marine.getTypeOfWeapon1(), GameEnums.WeaponType_Direct);
    assert.equal(marine.canMoveAndFire(), true);
    assert.ok(marine.actionList.includes("ACTION_CAPTURE"));
    assert.ok(marine.actionList.includes("ACTION_FIRE"));
});

test("Marine rifle matches all 30 approved entries and rejects unknown targets", () =>
{
    const csv = fs.readFileSync(path.join(repo,
        "docs/starcraft-wars/StarCraft_Wars_Damage_Matrix_v1.1.21.csv"), "utf8");
    const [header, marineRow] = csv.trim().split(/\r?\n/);
    const columns = header.split(",").slice(1, 31);
    const [attacker, ...values] = marineRow.split(",").slice(0, 31);
    assert.equal(attacker, "Marine");
    assert.equal(columns.length, 30);
    assert.equal(values.length, columns.length);
    for (const [index, name] of columns.entries())
    {
        const id = "SC_" + name.toUpperCase().replace(/[()]/g, "").replaceAll(" ", "_");
        assert.equal(weapon.getBaseDamage({ getUnitDamageID: () => id }), Number(values[index]), name);
    }
    for (const id of ["INFANTRY", "FIGHTER", "UNKNOWN"])
    {
        assert.equal(weapon.getBaseDamage({ getUnitDamageID: () => id, getUnitDamage: () => 100 }), -1);
    }
});

test("Raynor's roster survives native add, remove and allow-list precedence", () =>
{
    const raynorRoster = ["SC_MARINE", "SC_FIREBAT", "SC_VULTURE", "SC_MEDIC", "SC_REAPER", "SC_MARAUDER", "SC_GOLIATH", "SC_SIEGE_TANK_TANK", "SC_GHOST"];
    const enabled = ["INFANTRY", "FIGHTER", "LANDER", "ZCOUNIT_REPAIR_TANK",
        "SC_ZEALOT", "SC_DRAGOON", "SC_IMMORTAL", "SC_ARCHON", "SC_PHOENIX", "SC_TEMPEST",
        "SC_MEDIVAC", "SC_BANSHEE", "SC_BATTLECRUISER", "SC_VIKING_FIGHTER", "SC_VIKING_ASSAULT",
        "SC_SIEGE_TANK_SIEGE", ...raynorRoster];
    const building = (id, buildList = enabled) => ({
        getBuildingID: () => id,
        getOwner: () => ({ getBuildList: () => buildList }),
    });
    // Mirrors Building::getConstructionList for scripts without map side effects.
    const construction = (base, changes, allowed = enabled, coUnits = true) =>
    {
        const additions = changes.filter((id) => !id.startsWith("-"));
        const removals = changes.filter((id) => id.startsWith("-")).map((id) => id.slice(1));
        return [...new Set([...base, ...additions])].filter((id) =>
            !removals.includes(id) && allowed.includes(id) &&
            (!id.startsWith("SC_") || coUnits));
    };

    const factory = raynor.getCOUnits(null, building("FACTORY"));
    assert.deepEqual(construction(["INFANTRY"], factory), raynorRoster);
    assert.deepEqual(construction(["INFANTRY"], [...factory, "ZCOUNIT_REPAIR_TANK", "SC_ZEALOT"]), raynorRoster);
    assert.deepEqual(construction(["INFANTRY"], []), ["INFANTRY"]);
    assert.deepEqual(construction(["INFANTRY"], factory, enabled, false), []);
    assert.deepEqual(construction(["INFANTRY"], factory, ["INFANTRY"]), []);
    const airport = raynor.getCOUnits(null, building("AIRPORT"));
    assert.deepEqual(construction(["FIGHTER"], airport), ["SC_MEDIVAC", "SC_BANSHEE", "SC_VIKING_FIGHTER", "SC_BATTLECRUISER"]);
    assert.deepEqual(construction(["FIGHTER"], [...airport, "SC_VIKING_ASSAULT", "SC_SIEGE_TANK_SIEGE"]),
        ["SC_MEDIVAC", "SC_BANSHEE", "SC_VIKING_FIGHTER", "SC_BATTLECRUISER"]);
    assert.deepEqual(construction(["FIGHTER"], airport, ["FIGHTER", "SC_BATTLECRUISER"]), ["SC_BATTLECRUISER"]);
    for (const id of ["HARBOUR", "AMPHIBIOUSFACTORY", "TEMPORARY_AIRPORT",
        "TEMPORARY_HARBOUR", "HQ", "TOWN", "FIELD_BASE"])
    {
        const changes = raynor.getCOUnits(null, building(id));
        assert.deepEqual(construction(["INFANTRY", "FIGHTER", "LANDER"],
            [...changes, "ZCOUNIT_REPAIR_TANK", "SC_MARINE"]), [], id);
    }
});

test("Raynor uses a native 3+1 star meter and custom charging", () =>
{
    const co = {
        stars: 0,
        setPowerStars(value) { this.normal = value; },
        setSuperpowerStars(value) { this.extra = value; },
        setPowerFilled(value) { this.stars = value; },
        canUsePower() { return this.stars >= this.normal; },
        canUseSuperpower() { return this.stars >= this.normal + this.extra; },
    };
    raynor.init(co);
    assert.equal(raynor.getPowerName(), "Orbital Command");
    assert.equal(raynor.getSuperPowerName(), "Stimpack");
    assert.equal(co.normal, 3);
    assert.equal(co.normal + co.extra, 4);
    assert.notEqual(raynor.gainPowerstar, context.CO.gainPowerstar);
    const map = { getCurrentPlayer: () => ({ getCO: (slot) => slot === 0 ? co : null }) };
    for (const [stars, normal, superpower] of [[0, false, false], [2, false, false], [3, true, false], [4, true, true]])
    {
        co.setPowerFilled(stars);
        assert.equal(context.ACTION_ACTIVATE_POWER_CO_0.canBePerformed(null, map), normal);
        assert.equal(context.ACTION_ACTIVATE_SUPERPOWER_CO_0.canBePerformed(null, map), superpower);
    }
    assert.equal(context.ACTION_ACTIVATE_TAGPOWER.canBePerformed(null, map), false);
});

test("Marine A loads its team and fixed layers without changing native infantry", () =>
{
    const sprites = [];
    const unit = {
        getUnitID: () => "SC_MARINE",
        getOwner: () => ({ getArmy: () => "BH" }),
        loadSpriteV2: (...args) => sprites.push(args),
    };
    const walk = {
        loadSpriteV2: (...args) => sprites.push(args),
        setSound: (sound) => assert.equal(sound, "movewalk.wav"),
    };
    context.GameAnimationFactory = { createWalkingAnimation: () => walk };
    marine.loadSprites(unit);
    assert.deepEqual(sprites, [
        ["sc_art_marine+mask", GameEnums.Recoloring_Matrix, true, 200],
        ["sc_art_marine", GameEnums.Recoloring_None, true, 200],
    ]);
    sprites.length = 0;
    assert.equal(marine.doWalkingAnimation({ getTargetUnit: () => unit }, {}), walk);
    assert.deepEqual(sprites, [
        ["sc_art_marine+walk+mask", GameEnums.Recoloring_Matrix, 0.5],
        ["sc_art_marine+walk", GameEnums.Recoloring_None, 0.5],
    ]);
    const originalLookup = context.getArmyNameFromPlayerTable;
    assert.equal(context.BATTLEANIMATION_SC_MARINE.getArmyName(unit), "os");
    assert.equal(context.BATTLEANIMATION_INFANTRY.getArmyName(unit), "bh");
    assert.equal(context.getArmyNameFromPlayerTable, originalLookup);
    assert.equal(typeof context.BATTLEANIMATION_SC_MARINE.loadFireAnimation, "function");
});

test("Marine battle entry keeps both layers in sync on land and in rivers", () =>
{
    const battle = context.BATTLEANIMATION_SC_MARINE;
    const moves = [];
    const sprite = {
        setUnitFrameDelay: (delay) => assert.equal(delay, 0),
        loadMovingSpriteV2: (...args) => moves.push(args),
        getUnitCount: () => 1,
        loadSound() {},
    };
    context.settings = { getUseCoMinis: () => false };
    for (const [id, stem] of [["PLAINS", "sc_art_marine+walk"], ["RIVER", "sc_art_marine+river+walk"]])
    {
        const terrain = { getTerrainID: () => id, getBaseTerrainID: () => id };
        battle.loadMoveInAnimation(sprite, { getTerrain: () => terrain });
        const motion = [5, { x: -75, y: 5 }, { x: 65, y: 0 }, 600, false, 1, 1];
        assert.deepEqual(moves.splice(0), [
            [stem + "+mask", GameEnums.Recoloring_Matrix, ...motion],
            [stem, GameEnums.Recoloring_None, ...motion],
        ]);
    }
});
