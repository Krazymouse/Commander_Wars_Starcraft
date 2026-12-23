const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const mod = path.resolve(__dirname, "..");
const repo = process.env.STARCRAFT_WARS_SOURCE || path.resolve(mod, "../..");
const script = ["sc_immortal_barrier", "sc_guardian_shield", "sc_unit_artwork"].map(name =>
    fs.readFileSync(path.join(mod, "scripts/general", name + ".js"), "utf8")).join("\n");

test("all 49 unit forms load their approved map artwork layers", () =>
{
    const registryPath = process.env.STARCRAFT_WARS_UNIT_REGISTRY || path.join(repo, "resources/images/units/res.xml");
    const registry = fs.readFileSync(registryPath, "utf8");
    const registered = new Set(Array.from(registry.matchAll(/<image file="[^"]+\/([^/"]+)\.png"/g), (row) => row[1]));
    const design = fs.readFileSync(path.join(repo, "docs/starcraft-wars/StarCraft_Wars_GDD_v1.1.1.md"), "utf8");
    const approved = new Map(Array.from(design.matchAll(/^\| [^|]+ \| `(SC_[A-Z_]+)` \| `([^|]+)` \|/gm),
        ([, id, stem]) => [id, stem]));
    // The v1.1.1 table records the stock roster. Custom sprites ship in the mod atlas.
    approved.set("SC_MARINE", "sc_art_marine");
    approved.set("SC_FIREBAT", "sc_art_firebat");
    approved.set("SC_GOLIATH", "sc_art_goliath");
    approved.set("SC_BANSHEE", "sc_art_banshee");
    approved.set("SC_MEDIVAC", "sc_art_medivac");
    approved.set("SC_BATTLECRUISER", "sc_art_battlecruiser");
    approved.set("SC_MARAUDER", "sc_art_marauder");
    approved.set("SC_GHOST", "sc_art_ghost");
    approved.set("SC_MEDIC", "sc_art_medic");
    approved.set("SC_REAPER", "sc_art_reaper");
    approved.set("SC_VULTURE", "sc_art_vulture");
    approved.set("SC_VIKING_ASSAULT", "sc_art_viking_assault");
    approved.set("SC_VIKING_FIGHTER", "sc_art_viking_fighter");
    const idleMs = { zergling: 150, baneling: 150, siege_tank_tank: 130, siege_tank_siege: 130, warp_prism: 110, zealot: 150, adept: 150, sentry: 140, high_templar: 150, dragoon: 150, immortal: 150,
        roach: 150, ravager: 150, hydralisk: 150, ultralisk: 150, infestor: 150, queen: 150, broodling: 150,
        mutalisk: 110, corruptor: 110, brood_lord: 130, viper: 130, overlord: 130, overseer: 130,
        lurker_unburrowed: 150, lurker_burrowed: 150, nydus_network: 140, nydus_worm: 140,
        reaver: 150, archon: 120, arbiter: 120, tempest: 120, phoenix: 120, scout: 120, force_field: 160 };
    for (const key of Object.keys(idleMs)) approved.set("SC_" + key.toUpperCase(), "sc_art_" + key);
    const local = fs.readFileSync(path.join(mod, "images/units/res.xml"), "utf8");
    for (const [, name] of local.matchAll(/<image file="(sc_art_[^"]+)\.png"/g)) { registered.add(name); }
    const idle = [], walk = [], energy = [], sounds = [];
    const animation = { loadSpriteV2: (...args) => walk.push(args), setSound: (name) => sounds.push(name) };
    const context = vm.createContext({
        GameEnums: { Recoloring_Matrix: "matrix", Recoloring_None: "outline" },
        GameAnimationFactory: { createWalkingAnimation: () => animation },
        SC_isPrismPhased: () => false,
        SC_restoreUnitEnergy: (unit) => energy.push(unit.getUnitID()),
    });
    vm.runInContext(script, context);

    assert.equal(approved.size, 49);
    assert.deepEqual(Object.keys(context.SC_UNIT_ARTWORK).sort(), [...approved.keys()].sort());
    assert.equal(new Set(approved.values()).size, 49);
    assert.equal(fs.readdirSync(path.join(mod, "scripts/units")).filter((file) => file.endsWith(".js")).length, 49);

    for (const [id, base] of approved)
    {
        const stem = id === "SC_IMMORTAL" ? base + "+shield" : base;
        const unit = { getUnitID: () => id, getVariables: () => ({getVariable: () => null}), loadSpriteV2: (...args) => idle.push(args) };
        const map = {};
        const hasOutline = registered.has(stem);
        const hasWalk = registered.has(stem + "+walk+mask");
        context.SC_loadUnitArtwork(unit, map);
        assert.ok(registered.has(stem + (id === "SC_FORCE_FIELD" ? "" : "+mask")), id);
        const timing = idleMs[base.slice(7)] ? [true, idleMs[base.slice(7)]] : id === "SC_REAPER" ? [true, 130] : id === "SC_VULTURE" ? [true, 145] : ["SC_BANSHEE", "SC_MEDIVAC", "SC_BATTLECRUISER"].includes(id) ? [true, 120] : ["SC_GOLIATH", "SC_MARINE", "SC_FIREBAT", "SC_MARAUDER", "SC_MEDIC", "SC_GHOST", "SC_VIKING_ASSAULT", "SC_VIKING_FIGHTER"].includes(id) ? [true, 200] : [];
        const layers = id === "SC_FORCE_FIELD" ? [] : [[stem + "+mask", "matrix", ...timing]];
        if (hasOutline) { layers.push([stem, "outline", ...timing]); }
        assert.deepEqual(idle.splice(0), layers, id);
        assert.deepEqual(energy.splice(0), [id]);
        assert.equal(context.SC_walkUnitArtwork({ getTargetUnit: () => unit }, map), animation);
        const scale = context.SC_UNIT_ARTWORK[id][1];
        const expected = hasWalk ? [[stem + "+walk+mask", "matrix", scale]] : [];
        if (hasOutline && hasWalk)
        {
            assert.ok(registered.has(stem + "+walk"), id);
            expected.push([stem + "+walk", "outline", scale]);
        }
        if (id === "SC_LURKER_BURROWED" || id === "SC_SIEGE_TANK_SIEGE")
        {
            expected.push([stem + "+mask", "matrix", 0.5], [stem, "outline", 0.5]);
            assert.deepEqual(sounds, []);
        }
        assert.deepEqual(walk.splice(0), expected, id);
        if (id === "SC_REAPER")
        {
            assert.equal(scale, 0.5);
            assert.deepEqual(sounds, []);
        }
        sounds.length = 0;
        assert.equal(hasWalk, !["SC_FORCE_FIELD", "SC_SIEGE_TANK_SIEGE", "SC_LURKER_BURROWED", "SC_NYDUS_NETWORK", "SC_NYDUS_WORM"].includes(id));
    }
});

test("battle variant lookup leaves other native tables alone and restores the original on error", () =>
{
    const original = (player, table) => [player, table];
    const context = vm.createContext({ Global: { getArmyNameFromPlayerTable: original } });
    vm.runInContext(script, context);
    const armyData = [["os", "os"]];
    const other = [["bh", "bh"]];
    const player = {};
    const base = {
        armyData,
        loadStandingAnimation()
        {
            const lookup = context.Global.getArmyNameFromPlayerTable;
            assert.equal(lookup(player, armyData), "gs");
            assert.deepEqual(lookup(player, other), [player, other]);
            throw new Error("test native battle failure");
        },
    };
    const animation = context.SC_fixedBattleArmy(base, "gs");
    assert.throws(() => animation.loadStandingAnimation(), /test native battle failure/);
    assert.equal(context.Global.getArmyNameFromPlayerTable, original);
});

function checkSheets(stem, folder, cellSize, layouts, width = cellSize, walkWidth = cellSize)
{
    const dir = path.join(mod, "images", folder);
    const xml = fs.readFileSync(path.join(dir, "res.xml"), "utf8");
    for (const [pose, cols, rows] of layouts)
    {
        for (const layer of ["", "+mask"])
        {
            const file = stem + pose + layer + ".png";
            assert.ok(xml.includes(`file="${file}" cols="${cols}" rows="${rows}"`), file);
            const png = fs.readFileSync(path.join(dir, file));
            assert.equal(png.toString("ascii", 1, 4), "PNG", file);
            assert.equal(png.readUInt32BE(16), (pose.endsWith("+walk") ? walkWidth : width) * cols, file);
            assert.equal(png.readUInt32BE(20), cellSize * rows, file);
            assert.equal(png[25], 6, file); // RGBA
        }
    }
}

test("Marine A registers all 51 frames with matching fixed and team sheets", () =>
{
    checkSheets("sc_art_marine", "units", 64, [["", 4, 1], ["+walk", 4, 4]]);
    const poses = [["+dying", 1, 1]];
    for (const terrain of ["", "+river"])
    {
        poses.push([terrain, 1, 1], [terrain + "+walk", 6, 1]);
        for (const pose of ["+stop", "+fire", "+fire+up", "+fire+down"])
        {
            poses.push([terrain + pose, 2, 1]);
        }
    }
    checkSheets("sc_art_marine", "battleanimations", 32, poses);
});

test("Marauder registers all 57 frames with matching fixed and team sheets", () =>
{
    checkSheets("sc_art_marauder", "units", 64, [["", 4, 1], ["+walk", 4, 4]]);
    const poses = [["+dying", 1, 1]];
    for (const terrain of ["", "+river"])
    {
        poses.push([terrain, 1, 1], [terrain + "+walk", 6, 1], [terrain + "+stop", 2, 1]);
        for (const pose of ["+fire", "+fire+up", "+fire+down"])
        {
            poses.push([terrain + pose, 3, 1]);
        }
    }
    checkSheets("sc_art_marauder", "battleanimations", 32, poses, 33);
});

test("Marauder fire selects matching terrain and elevation on both layers", () =>
{
    const context = vm.createContext({
        Qt: { point: (x, y) => ({ x, y }) },
        GameEnums: { Recoloring_Matrix: "matrix", Recoloring_None: "fixed" },
        BATTLEANIMATION: {
            getRelativePosition: (unit, target) => target.height,
            loadSpotterOrCoMini() {},
        },
    });
    vm.runInContext(script, context);
    for (const file of [
        path.join(repo, "resources/scripts/battleanimations/BATTLEANIMATION_MECH.js"),
        path.join(mod, "scripts/battleanimations/battleanimation_sc_marauder.js"),
    ])
    {
        vm.runInContext(fs.readFileSync(file, "utf8"), context);
    }
    const layers = [];
    const sprite = {
        setUnitFrameDelay: (delay) => assert.equal(delay, 25),
        loadSpriteV2: (name, mode) => layers.push([name, mode]),
        loadMovingSprite() {}, loadSprite() {}, loadSound() {}, getUnitCount: () => 1,
    };
    for (const [id, suffix] of [["PLAINS", ""], ["RIVER", "+river"]])
    {
        const unit = { getTerrain: () => ({ getTerrainID: () => id }) };
        for (const [height, angle] of [[-2, "+down"], [0, ""], [2, "+up"]])
        {
            context.BATTLEANIMATION_SC_MARAUDER.loadFireAnimation(sprite, unit, { height });
            const stem = "sc_art_marauder" + suffix + "+fire" + angle;
            assert.deepEqual(layers.splice(0), [[stem + "+mask", "matrix"], [stem, "fixed"]]);
        }
    }
});

test("Medic registers 98 actor frames and 16 recipient effect frames", () =>
{
    checkSheets("sc_art_medic", "units", 64, [
        ["", 4, 1], ["+walk", 4, 4], ["+heal", 8, 1], ["+resupply", 8, 1],
    ]);
    for (const terrain of ["", "+river"])
    {
        checkSheets("sc_art_medic" + terrain, "battleanimations", 32, [
            ["", 4, 1], ["+walk", 6, 1], ["+stop", 4, 1],
            ["+guard", 6, 1], ["+hit", 5, 1], ["+dying", 6, 1],
        ]);
    }
    const dir = path.join(mod, "images/animations");
    const xml = fs.readFileSync(path.join(dir, "res.xml"), "utf8");
    for (const file of ["sc_medic_heal.png", "sc_medic_resupply.png"])
    {
        assert.ok(xml.includes(`file="${file}" cols="8" rows="1"`), file);
        const png = fs.readFileSync(path.join(dir, file));
        assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20), png[25]], [256, 32, 6]);
    }
});

test("Medic support respects visibility, queues after movement and restores idle sprites", () =>
{
    const map = { getCurrentViewPlayer: () => ({}) };
    const target = { getX: () => 3, getY: () => 4, isStealthed: () => false };
    const events = [];
    const effect = {
        addSprite: (id) => events.push(id),
        setEndOfAnimationCall: (unit, method) => { effect.finish = () => context[unit][method](); },
    };
    const context = vm.createContext({
        qsTr: (text) => text, INFANTRY: {}, SC_createUnit: () => ({}),
        GameEnums: { Recoloring_Matrix: "matrix", Recoloring_None: "fixed" },
        GameAnimationFactory: {
            createAnimation(m, x, y, ms)
            {
                assert.equal(m, map);
                assert.deepEqual([x, y, ms], [3, 4, 115]);
                return effect;
            },
        },
    });
    vm.runInContext(fs.readFileSync(path.join(mod, "scripts/units/sc_medic.js"), "utf8"), context);
    const caster = {
        isStealthed: () => false, resetSprites: () => events.push("reset"),
        loadSpriteV2: (...args) => events.push(args),
        updateSprites: (editor) => events.push(["restore", editor]),
    };
    const medic = context.SC_MEDIC;
    const hidden = { isStealthed: () => true };
    medic.showAid(hidden, target, map, null, "heal");
    medic.showAid(caster, hidden, map, null, "resupply");
    assert.deepEqual(events, []);
    const walking = { queueAnimation: (anim) => events.push(anim) };
    for (const [key, move] of [["heal", null], ["resupply", walking]])
    {
        medic.showAid(caster, target, map, move, key);
        const stem = "sc_art_medic+" + key;
        assert.deepEqual(events.splice(0), [
            "sc_medic_" + key, "reset", [stem + "+mask", "matrix", true, 115],
            [stem, "fixed", true, 115], ...(move ? [effect] : []),
        ]);
        effect.finish();
        assert.deepEqual(events.splice(0), [["restore", false]]);
        assert.equal(medic.aidActor, null);
    }
});

test("Reaper registers all 122 flight and battle frames with matching masks", () =>
{
    checkSheets("sc_art_reaper", "units", 64, [["", 8, 1], ["+walk", 4, 4]]);
    for (const terrain of ["", "+river"])
    {
        checkSheets("sc_art_reaper" + terrain, "battleanimations", 32, [
            ["", 4, 1], ["+walk", 6, 1], ["+stop", 4, 1], ["+hit", 5, 1], ["+dying", 6, 1],
            ["+fire", 8, 1], ["+fire+up", 8, 1], ["+fire+down", 8, 1],
        ]);
    }
});

test("Ghost registers all 134 frames including cloak and reveal", () =>
{
    checkSheets("sc_art_ghost", "units", 64, [
        ["", 4, 1], ["+walk", 4, 4], ["+cloak", 8, 1], ["+reveal", 8, 1],
    ]);
    for (const terrain of ["", "+river"])
    {
        checkSheets("sc_art_ghost" + terrain, "battleanimations", 32, [
            ["", 4, 1], ["+walk", 6, 1], ["+stop", 4, 1], ["+hit", 5, 1], ["+dying", 6, 1],
            ["+fire", 8, 1], ["+fire+up", 8, 1], ["+fire+down", 8, 1],
        ], 42, 42);
    }
});

test("Firebat registers 146 map and battle frames with room for both flame jets", () =>
{
    checkSheets("sc_art_firebat", "units", 64, [
        ["", 4, 1], ["+walk", 4, 4],
    ]);
    for (const terrain of ["", "+river"])
    {
        checkSheets("sc_art_firebat" + terrain, "battleanimations", 32, [
            ["", 4, 1], ["+walk", 6, 1], ["+stop", 4, 1], ["+hit", 5, 1], ["+dying", 8, 1],
            ["+fire", 12, 1], ["+fire+up", 12, 1], ["+fire+down", 12, 1],
        ], 64, 64);
    }
});

function checkBattleLayers(id)
{
    const context = vm.createContext({
        Qt: { point: (x, y) => ({ x, y }) },
        GameEnums: { Recoloring_Matrix: "matrix", Recoloring_None: "fixed" },
        BATTLEANIMATION_ZCOUNIT_RANGER: {}, BATTLEANIMATION_SNIPER: {}, BATTLEANIMATION_ZCOUNIT_COMMANDO: {},
        BATTLEANIMATION_FLAK: {}, BATTLEANIMATION_FIGHTER: {},
        BATTLEANIMATION_INFANTRY: { getRiverString: unit => unit.terrain },
        BATTLEANIMATION: { getRelativePosition: (unit, target) => target.height, loadSpotterOrCoMini() {} },
    });
    vm.runInContext(script, context);
    const file = path.join(mod, "scripts/battleanimations", "battleanimation_sc_" + id + ".js");
    vm.runInContext(fs.readFileSync(file, "utf8"), context);
    const animation = context["BATTLEANIMATION_SC_" + id.toUpperCase()];
    for (const terrain of ["", "+river"])
    {
        const calls = [];
        const load = (name, mode) => name.startsWith("sc_art_") && calls.push([name, mode]);
        const sprite = {
            loadSpriteV2: load, loadMovingSpriteV2: load, setUnitFrameDelay() {},
            loadSound() {}, loadDyingFadeOutAnimation() {}, getDyingEndHp: () => sprite.hp,
        };
        function check(pose)
        {
            const name = "sc_art_" + id + (id === "viking_fighter" ? "" : terrain) + pose;
            assert.deepEqual(calls.splice(0), [[name + "+mask", "matrix"], [name, "fixed"]]);
        }
        const unit = { terrain };
        animation.loadStandingAnimation(sprite, unit);
        check("");
        animation.loadMoveInAnimation(sprite, unit);
        check("+walk");
        animation.loadStopAnimation(sprite, unit);
        check("+stop");
        for (const [height, suffix] of [[0, ""], [1, "+up"], [-1, "+down"]])
        {
            animation.loadFireAnimation(sprite, unit, { height });
            check("+fire" + suffix);
        }
        for (const hp of [4, 0])
        {
            sprite.hp = hp;
            animation.loadDyingAnimation(sprite, unit);
            check(hp ? "+hit" : "+dying");
        }
    }
}

test("Reaper selects both flight, fire and damage layers on land and rivers", () => checkBattleLayers("reaper"));
test("Firebat selects both movement, fire and damage layers on land and rivers", () => checkBattleLayers("firebat"));
test("Ghost selects both movement, fire and damage layers on land and rivers", () => checkBattleLayers("ghost"));

test("Viking registers 229 map, transformation and battle frames for both forms", () =>
{
    const movement = [["", 6, 1], ["+walk", 4, 4]];
    checkSheets("sc_art_viking_assault", "units", 64, [...movement, ["+takeoff", 16, 1], ["+landing", 16, 1]]);
    checkSheets("sc_art_viking_fighter", "units", 64, movement);
    for (const form of ["assault", "assault+river", "fighter"])
    {
        checkSheets("sc_art_viking_" + form, "battleanimations", 32, [
            ["", 4, 1], ["+walk", 6, 1], ["+stop", 4, 1], ["+hit", 5, 1], ["+dying", 8, 1],
            ["+fire", 8, 1], ["+fire+up", 8, 1], ["+fire+down", 8, 1],
        ], 48, 48);
    }
    checkBattleLayers("viking_assault");
    checkBattleLayers("viking_fighter");
});

test("Terran vehicle atlases pair every map and battle pose with its team mask", () =>
{
    for (const [name, idle, actions, ready, stop, defeat, attacks] of [
        ["goliath", 4, {}, 4, 4, 10, {fire: 10, "fire+up": 10, "fire+down": 10, missile: 12}],
        ["banshee", 8, {cloak: 10, reveal: 10}, 8, 4, 12, {fire: 12, "fire+up": 12, "fire+down": 12}],
        ["medivac", 8, {load: 16, unload: 16}, 8, 6, 14, {}],
        ["battlecruiser", 8, {jumpout: 12, jumpin: 12, shield: 12}, 8, 6, 14, {fire: 16}],
    ])
    {
        const stem = "sc_art_" + name;
        const poses = (obj) => Object.entries(obj).map(([key, n]) => ["+" + key, n, 1]);
        checkSheets(stem, "units", 64, [["", idle, 1], ["+walk", 4, 4], ...poses(actions)]);
        const big = name === "medivac" || name === "battlecruiser";
        for (const suffix of name === "goliath" ? ["", "+river"] : [""])
        {
            checkSheets(stem + suffix, "battleanimations", big ? 104 : 32,
                [["", ready, 1], ...poses({walk: 8, stop, ...attacks, hit: 6, dying: defeat})],
                big ? 128 : 64, big ? 128 : 64);
        }
    }
});

test("vehicle battles select Goliath missiles, Banshee rockets and a single Yamato ship", () =>
{
    const c = vm.createContext({
        Qt: {point: (x, y) => ({x, y})},
        GameEnums: {Recoloring_Matrix: 1, Recoloring_None: 0, UnitType_Air: 2},
        BATTLEANIMATION: {loadSpotterOrCoMini() {}, getRelativePosition: (_, t) => t.dir},
        BATTLEANIMATION_INFANTRY: {getRiverString: () => "+river"},
        BATTLEANIMATION_LIGHT_TANK: {}, BATTLEANIMATION_K_HELI: {},
        BATTLEANIMATION_BOMBER: {}, BATTLEANIMATION_T_HELI: {},
    });
    vm.runInContext(script, c);
    for (const name of ["goliath", "banshee", "medivac", "battlecruiser"])
    {
        vm.runInContext(fs.readFileSync(path.join(mod, "scripts/battleanimations/battleanimation_sc_" + name + ".js"), "utf8"), c);
        const anim = c["BATTLEANIMATION_SC_" + name.toUpperCase()];
        const count = ["medivac", "battlecruiser"].includes(name) ? 1 : 5;
        assert.equal(anim.getMaxUnitCount(), count);
        const stem = "sc_art_" + name + (name === "goliath" ? "+river" : "");
        const calls = [];
        const load = (key, mode, n) => key.startsWith("sc_art_") && calls.push([key, mode, n]);
        const sprite = {loadSpriteV2: load, loadMovingSpriteV2: load, setUnitFrameDelay() {}, loadSound() {},
            getDyingEndHp: () => 0, loadDyingFadeOutAnimation() {}};
        function check(method, suffix, target, weapon = 0)
        {
            anim["load" + method + "Animation"](sprite, {}, target, weapon);
            assert.deepEqual(calls.splice(0), [[stem + suffix + "+mask", 1, count], [stem + suffix, 0, count]]);
        }
        check("Standing", "");
        check("MoveIn", "+walk");
        check("Stop", "+stop");
        check("Dying", "+dying");
        for (const dir of [-1, 0, 1])
        {
            const target = {dir, getUnitType: () => 1};
            const elevation = dir < 0 ? "+down" : dir > 0 ? "+up" : "";
            check("Fire", name === "medivac" ? "" : count === 1 ? "+fire" : "+fire" + elevation, target);
        }
        if (name === "goliath") check("Fire", "+missile", {getUnitType: () => 2}, 1);
        if (name === "battlecruiser")
        {
            check("Fire", "+fire", {getUnitType: () => 2, dir: 1});
            assert.equal(anim.getFireDurationMS(), 1600);
        }
    }
});

test("Immortal idle and walk bubbles are independent of Guardian Shield expiration", () =>
{
    const loads = [];
    const ctx = vm.createContext({
        GameEnums: { Recoloring_Matrix: 1, Recoloring_None: 0 },
        GameAnimationFactory: { createWalkingAnimation: () => ({loadSpriteV2: s => loads.push(s), setSound() {}}) },
        SC_restoreUnitEnergy() {}
    });
    vm.runInContext(script, ctx);
    const owner = { getPlayerID: () => 1 };
    for (const [name, variant] of [["sentry", "+guardian"], ["immortal", "+shield"]])
    {
        for (const [day, spent] of [[2, false], [3, false], [2, true], [3, true]])
        {
            const unit = {getUnitID: () => "SC_" + name.toUpperCase(), getOwner: () => owner,
                getVariables: () => ({getVariable: key => key === ctx.SC_GUARDIAN_UNTIL ?
                {readDataInt32: () => 3} : spent ? {readDataInt32: () => 1} : null}), loadSpriteV2: s => loads.push(s)};
            const map = {getCurrentDay: () => day, getCurrentPlayer: () => owner};
            ctx.SC_loadUnitArtwork(unit, map);
            ctx.SC_walkUnitArtwork({getTargetUnit: () => unit}, map);
            const stem = "sc_art_" + name + ((name === "sentry" ? day === 2 : !spent) ? variant : "");
            assert.deepEqual(loads.splice(0), [stem + "+mask", stem, stem + "+walk+mask", stem + "+walk"]);
            checkSheets(stem, "units", 64, [["",8,1],["+walk",4,4]]);
        }
    }
});

test("Protoss battle callbacks select matching terrain, team layers, elevation and casualty sheets", () =>
{
    const ctx = vm.createContext({
        Qt: { point: (x,y) => ({x,y}) }, GameEnums: {Recoloring_Matrix: 1, Recoloring_None: 0},
        BATTLEANIMATION: {getRelativePosition: (_,dir) => dir, loadSpotterOrCoMini() {}},
        BATTLEANIMATION_INFANTRY: {getRiverString: u => u.river},
    });
    vm.runInContext(script, ctx);
    const registry = fs.readFileSync(path.join(mod, "images/battleanimations/res.xml"), "utf8");
    const calls = [];
    const draw = (file,mode,n) => file.startsWith("sc_art_") && calls.push([file,mode,n]);
    const sprite = {loadSpriteV2: draw, loadMovingSpriteV2: draw, setUnitFrameDelay() {}, loadSound() {},
        getUnitCount: (n,hp) => Math.ceil(n*hp/10), getDyingStartHp: () => 10, getDyingEndHp: () => sprite.hp};
    for (const name of "archon zealot adept high_templar sentry dragoon immortal reaver phoenix scout tempest arbiter".split(" "))
    {
        const file = path.join(mod, "scripts/battleanimations/battleanimation_sc_" + name + ".js");
        const src = fs.readFileSync(file, "utf8");
        const base = src.match(/SC_protossBattle\((\w+)/)[1];
        ctx[base] ||= {};
        vm.runInContext(src, ctx);
        const a = ctx["BATTLEANIMATION_SC_" + name.toUpperCase()];
        const count = ["archon","immortal","reaver","tempest","arbiter"].includes(name) ? 1 : 5;
        assert.equal(a.getMaxUnitCount(), count);
        for (const river of ["", "+river"])
        {
            const stem = "sc_art_" + name + (["archon","phoenix","scout","tempest","arbiter"].includes(name) ? "" : river);
            function check(method,key,dir=0)
            {
                a["load"+method+"Animation"](sprite, {river}, dir);
                for (const [suffix,mode] of [["+mask",1],["",0]])
                {
                    const id = stem+key+suffix;
                    assert.deepEqual(calls.shift(), [id,mode,count]);
                    assert.ok(registry.includes('file="'+id+'.png"'), id);
                    assert.ok(fs.existsSync(path.join(mod,"images/battleanimations",id+".png")));
                }
                assert.equal(calls.length,0);
            }
            if (name === "tempest")
            {
                a.loadStandingAnimation(sprite, {river});
                assert.deepEqual(calls.splice(0).map(row => row[0]),
                    [stem+"+recharge+mask", stem+"+mask", stem+"+recharge", stem]);
            }
            else { check("Standing",""); }
            check("StandingFired",name==="tempest"?"+fired":"");
            check("MoveIn","+walk");
            check("Stop","+stop");
            for (const dir of [-1,0,1]) check("Fire",name==="high_templar"?"":"+fire"+(dir<0?"+down":dir?"+up":""),dir);
            sprite.hp=9;
            check("Dying","+hit");
            sprite.hp=0;
            check("Dying","+dying");
            assert.equal(a.getDyingDurationMS(sprite),1200);
        }
    }
    assert.ok(!registry.includes("sc_art_colossus"));
    assert.ok(!ctx.SC_UNIT_ARTWORK.SC_COLOSSUS);
    assert.ok(fs.existsSync(path.join(mod,"images/reserve/colossus/battleanimations/sc_art_colossus+dying.png")));
});

test("Caster and mode change art waits for movement, keeps its tile and restores idle", () =>
{
    const map = {getCurrentViewPlayer: () => ({}), getTerrain: (x,y) => ({getUnit: () => x === 3 && y === 6 ? unit : null})};
    const calls = [];
    function animation()
    {
        const data = [];
        let pos = 0;
        return {writeDataInt32: n => data.push(n), readDataInt32: () => data[pos++], seekBuffer: () => {pos = 0;},
            addTweenWait(ms) {this.delay = ms;},
            setEndOfAnimationCall(id, method) {this.end = () => ctx[id][method](this, map);}};
    }
    let effect;
    const ctx = vm.createContext({GameEnums: {Recoloring_Matrix:1, Recoloring_None:0},
        GameAnimationFactory:{createAnimation: () => (effect = animation())}});
    vm.runInContext(script, ctx);
    const unit = {getX: () => 3, getY: () => 6, getUnitID: () => unit.id, isStealthed: () => false,
        resetSprites() {}, updateSprites: () => calls.push("idle"), loadSpriteV2: (s,m,f,t) => calls.push([s,t])};
    for (const [key,name,n,ms,source] of [["cast","high_templar",16,80], ["recall","arbiter",16,100],
                                    ["stasis_field","arbiter",16,100], ["create_scarab","reaver",12,100],
                                    ["siege","siege_tank_siege",15,95,"siege_tank_tank"],
                                    ["unsiege","siege_tank_tank",15,95,"siege_tank_siege"],
                                    ["deploy","warp_prism",20,85], ["retract","warp_prism",20,85,"warp_prism+phase"],
                                    ["phase+warp_in","warp_prism",20,90]])
    {
        unit.id = "SC_" + name.toUpperCase();
        ctx.SC_bindCast(ctx[unit.id] = {}, unit.id, key, n, ms);
        const walk = animation();
        ctx.SC_castArtwork(unit,map,walk,key,n,ms);
        assert.equal(calls.length,0);
        walk.end();
        assert.equal(effect.delay,n*ms);
        effect.end();
        const stem = "sc_art_" + (source || name) + "+" + key;
        assert.deepEqual(calls.splice(0), [[stem+"+mask",ms],[stem,ms],"idle"]);
        checkSheets(stem, "units", 64, [["",n,1]]);
    }
});

test("Zerg squads, single tanks and both Prism forms use the approved attack and recovery clips", () =>
{
    const ctx = vm.createContext({
        Qt: {point: (x,y) => ({x,y})}, GameEnums: {Recoloring_Matrix: 1, Recoloring_None: 0},
        BATTLEANIMATION: {getRelativePosition: (_,dir) => dir, loadSpotterOrCoMini() {}},
        BATTLEANIMATION_INFANTRY: {getRiverString: u => u.river},
        BATTLEANIMATION_HEAVY_TANK: {}, BATTLEANIMATION_TRANSPORTPLANE: {},
        SC_isPrismPhased: u => u.phased,
    });
    vm.runInContext(script, ctx);
    const registry = fs.readFileSync(path.join(mod, "images/battleanimations/res.xml"), "utf8");
    const calls = [], sounds = [];
    const draw = (file,mode,n) => calls.push([file,mode,n]);
    const sprite = {loadSpriteV2: draw, loadMovingSpriteV2: draw, setUnitFrameDelay() {},
        loadSound: (sound, loops, ms) => sounds.push(ms),
        getUnitCount: (n,hp) => Math.ceil(n*hp/10), getDyingStartHp: () => 10, getDyingEndHp: () => sprite.hp};
    for (const [name, count, cues] of [
        ["zergling",5,[595,935]], ["baneling",5,[765]], ["siege_tank_tank",1,[255]],
        ["siege_tank_siege",1,[510]], ["warp_prism",1,[]]])
    {
        const id = "SC_" + name.toUpperCase();
        vm.runInContext(fs.readFileSync(path.join(mod, "scripts/battleanimations/battleanimation_sc_" + name + ".js"), "utf8"), ctx);
        const a = ctx["BATTLEANIMATION_" + id];
        assert.equal(a.getMaxUnitCount(), count);
        assert.equal(a.getFireDurationMS(), cues.length ? (count === 1 ? 1360 : 1530) : 0);
        for (const suffix of ["", name === "warp_prism" ? "+phase" : "+river"])
        {
            const unit = {getUnitID: () => id, phased: suffix === "+phase", river: suffix === "+river" ? suffix : ""};
            const stem = "sc_art_" + name + suffix;
            if (name === "warp_prism") assert.equal(ctx.SC_mapStem(unit, {}), stem);
            function check(method, key, dir)
            {
                a["load" + method + "Animation"](sprite, unit, dir);
                const file = stem + key;
                assert.deepEqual(calls.splice(0), [[file+"+mask",1,count],[file,0,count]]);
                for (const layer of [file, file+"+mask"])
                {
                    assert.ok(registry.includes('file="'+layer+'.png"'), layer);
                    assert.ok(fs.existsSync(path.join(mod,"images/battleanimations",layer+".png")));
                }
            }
            check("MoveIn","+walk");
            check("Stop","+stop");
            check("Standing","");
            for (const dir of [-1,0,1])
            {
                check("Fire",cues.length ? "+fire"+(dir<0?"+down":dir?"+up":"") : "",dir);
                assert.deepEqual(sounds.splice(0), cues);
            }
            if (name === "baneling")
            {
                a.loadStandingFiredAnimation(sprite,unit);
                assert.deepEqual(calls, []);
            }
            else { check("StandingFired",""); }
            sprite.hp=9;
            check("Dying","+hit");
            sprite.hp=0;
            check("Dying","+dying");
            assert.equal(a.getDyingDurationMS(sprite), count === 1 ? 1600 : 1200);
        }
    }
});

test("Zerg battle poses select matching masks, terrain and formation sizes", () =>
{
    const air = new Set(["brood_lord", "viper", "overlord", "overseer", "mutalisk", "corruptor"]);
    const defenders = new Set(["brood_lord", "viper", "overlord", "overseer", "infestor"]);
    const squads = new Set(["roach", "hydralisk", "ravager", "broodling", "mutalisk", "corruptor"]);
    const ctx = vm.createContext({
        Qt: {point: (x,y) => ({x,y})}, GameEnums: {Recoloring_Matrix: 1, Recoloring_None: 0},
        BATTLEANIMATION: {getRelativePosition: (_, dir) => dir, loadSpotterOrCoMini() {}},
        BATTLEANIMATION_INFANTRY: {getRiverString: unit => unit.river},
    });
    for (const base of ["MOTORBIKE","MECH","ROCKETTHROWER","FLAK","MEGATANK","ZCOUNIT_LOGIC_TRUCK",
        "DUSTER","FIGHTER","BOMBER","STEALTHBOMBER","TRANSPORTPLANE","ZCOUNIT_KIROV"])
    {
        ctx["BATTLEANIMATION_" + base] = {};
    }
    vm.runInContext(script, ctx);
    const dir = path.join(mod, "images/battleanimations");
    const xml = fs.readFileSync(path.join(dir, "res.xml"), "utf8");
    const calls = [];
    const draw = (file, mode, count) => file.startsWith("sc_art_") && calls.push([file, mode, count]);
    const sprite = {setUnitFrameDelay() {}, loadSound() {}, loadMovingSpriteV2: draw, loadSpriteV2: draw,
        getUnitCount: (n, hp) => Math.ceil(n * hp / 10), getDyingStartHp: () => 10, getDyingEndHp: () => sprite.hp};
    for (const name of [...squads, ...defenders, "queen", "ultralisk"])
    {
        const id = "SC_" + name.toUpperCase(), count = squads.has(name) ? 5 : 1;
        vm.runInContext(fs.readFileSync(path.join(mod, "scripts/battleanimations/battleanimation_sc_" + name + ".js"), "utf8"), ctx);
        const a = ctx["BATTLEANIMATION_" + id];
        assert.equal(a.getMaxUnitCount(), count, name);
        assert.equal(a.getFireDurationMS(), defenders.has(name) ? 0 : 1530, name);
        for (const river of air.has(name) ? [""] : ["", "+river"])
        {
            const unit = {getUnitID: () => id, river};
            function check(method, pose, angle)
            {
                const key = ctx.SC_UNIT_ARTWORK[id][0] + river + pose;
                a["load" + method + "Animation"](sprite, unit, angle);
                assert.deepEqual(calls.splice(0), [[key + "+mask", 1, count], [key, 0, count]], key);
                for (const file of [key + ".png", key + "+mask.png"])
                {
                    assert.ok(xml.includes('file="' + file + '"') && fs.existsSync(path.join(dir, file)), file);
                }
            }
            check("Standing", "");
            check("MoveIn", "+walk");
            check("Stop", "+stop");
            if (!defenders.has(name))
            {
                check("Fire", "+fire+up", 1);
                check("Fire", "+fire", 0);
                check("Fire", "+fire+down", -1);
            }
            check("StandingFired", "");
            sprite.hp = 9;
            check("Dying", "+hit");
            sprite.hp = 0;
            check("Dying", "+dying");
        }
    }
});

test("a successful Nydus spawn animates both endpoints independently and returns to idle", () =>
{
    const effects = [], layers = [], restored = [];
    const ids = ["SC_NYDUS_NETWORK", "SC_NYDUS_WORM"];
    const units = ids.map((id, x) => ({
        getUnitID: () => id, getOwner: () => 1, getX: () => x, getY: () => 0,
        isStealthed: () => false, resetSprites() {}, loadSpriteV2: (name, mode, loop, ms) => layers.push([name, ms]),
        updateSprites: () => restored.push(id)
    }));
    const ctx = vm.createContext({qsTr: s => s, NEOTANK: {}, PIPERUNNER: {}, SC_NYDUS_IDS: ids,
        SC_createZergUnit: spec => spec, SC_createUnitAction: spec => spec,
        GameEnums: {Recoloring_Matrix: 1, Recoloring_None: 0},
        GameAnimationFactory: {createAnimation() {
            const data = [];
            const effect = {writeDataInt32: n => data.push(n), readDataInt32: () => data.shift(), seekBuffer() {},
                addTweenWait(ms) { this.ms = ms; }, setEndOfAnimationCall(id, cb) { this.finish = () => ctx[id][cb](effect, map); }};
            effects.push(effect);
            return effect;
        }}});
    const map = {getCurrentViewPlayer: () => 1, spawnUnit: () => null, getTerrain: x => ({getUnit: () => units[x]})};
    vm.runInContext(script, ctx);
    for (const file of ["units/sc_nydus_network", "units/sc_nydus_worm", "actions/ACTION_SC_SPAWN_NYDUS_WORM", "general/sc_nydus_travel"])
    {
        vm.runInContext(fs.readFileSync(path.join(mod, "scripts", file + ".js"), "utf8"), ctx);
    }
    function check(keys, delays, durations)
    {
        const names = keys.map((k,i) => ctx.SC_UNIT_ARTWORK[ids[i]][0] + k);
        assert.deepEqual(layers.splice(0), names.flatMap((n,i) => [[n + "+mask",delays[i]], [n,delays[i]]]));
        assert.deepEqual(effects.map(e => e.ms), durations);
        effects.splice(0).reverse().forEach(e => e.finish());
        assert.deepEqual(restored.splice(0), [...ids].reverse());
    }
    const spawn = () => ctx.ACTION_SC_SPAWN_NYDUS_WORM.apply(units[0], null, {x:1,y:0}, map);
    assert.equal(spawn(), false);
    assert.equal(effects.length, 0);
    map.spawnUnit = () => units[1];
    assert.equal(spawn(), true);
    check(["+spawn", "+entrance"], [90,80], [1440,2560]);
    ctx.SC_nydusTravelArtwork(units[0], units[1], map);
    check(["+travel", "+travel"], [90,90], [1080,1080]);
});

test("Zerg support animations follow movement, restore idle and respect cargo changes", () =>
{
    const effects = [], layers = [];
    const unit = {getUnitID: () => unit.id, getX: () => 4, getY: () => 6, getLoadedUnitCount: () => unit.cargo,
        isStealthed: () => false, resetSprites() {}, loadSpriteV2: (name, mode, loop, ms) => layers.push([name,ms]),
        updateSprites: () => layers.push("idle"), cargo: 0};
    const map = {getCurrentViewPlayer: () => 1, getTerrain: (x,y) => ({getUnit: () => x === 4 && y === 6 ? unit : null})};
    function animation()
    {
        const data = [];
        return {writeDataInt32: n => data.push(n), readDataInt32: () => data.shift(), seekBuffer() {},
            addTweenWait(ms) { this.ms = ms; },
            setEndOfAnimationCall(id, cb) { this.finish = () => ctx[id][cb](this, map); }};
    }
    const ctx = vm.createContext({
        GameEnums: {Recoloring_Matrix: 1, Recoloring_None: 0},
        GameAnimationFactory: {createAnimation() { const e = animation(); effects.push(e); return e; }},
        qsTr: s => s, SC_createZergUnit: () => ({init() {}}), FLAK: {}, BOMBER: {}, DUSTER: {}, TRANSPORTPLANE: {}, STEALTHBOMBER: {},
        ACTION_LOAD: {postAnimationTargetUnit: unit, performPostAnimation() {unit.cargo = 1;}},
        ACTION_UNLOAD: {postAnimationUnit: unit, performPostAnimation() {unit.cargo = 0;}}
    });
    vm.runInContext(script, ctx);
    for (const name of ["queen", "overlord", "overseer", "viper", "brood_lord"])
    {
        vm.runInContext(fs.readFileSync(path.join(mod, "scripts/units/sc_" + name + ".js"), "utf8"), ctx);
    }
    function verify(key, duration, ms)
    {
        const stem = "sc_art_" + key;
        assert.equal(effects.length, 1);
        const effect = effects.shift();
        assert.equal(effect.ms, duration);
        effect.finish();
        assert.deepEqual(layers.splice(0), [[stem + "+mask",ms],[stem,ms],"idle"]);
    }
    for (const [name, key, frames, ms] of [["queen","transfusion",16,90], ["brood_lord","spawn",12,90],
        ["viper","cloud",12,90], ["overseer","contaminate",16,100], ["overseer","overlordCocoon",16,100]])
    {
        unit.id = "SC_" + name.toUpperCase();
        const walk = animation();
        ctx.SC_castArtwork(unit, map, walk, key, frames, ms);
        assert.equal(effects.length, 0);
        walk.finish();
        verify(key === "overlordCocoon" ? "overlord+morph" : name + "+" + key, frames * ms, ms);
    }
    unit.id = "SC_OVERLORD";
    ctx.SC_OVERLORD.init(unit);
    ctx.SC_OVERLORD.init(unit);
    ctx.ACTION_LOAD.performPostAnimation(null, map);
    verify("overlord+load", 1600, 100);
    ctx.ACTION_LOAD.performPostAnimation(null, map);
    assert.equal(effects.length, 0);
    ctx.ACTION_UNLOAD.performPostAnimation(null, map);
    verify("overlord+unload", 1600, 100);
});

test("Lurker transitions restore idle during the final two frames at every animation speed", () =>
{
    let speed, wait;
    const effect = {writeDataInt32() {}, setEndOfAnimationCall() {}, addTweenWait: ms => {wait = ms;}};
    const ctx = vm.createContext({
        GameEnums: { Recoloring_None: 0, Recoloring_Matrix: 1 },
        GameAnimationFactory: { createAnimation: () => effect },
        settings: { getAnimationSpeed: () => speed },
    });
    vm.runInContext(script, ctx);
    const map = {getCurrentViewPlayer: () => ({})};
    for (const [dest, key, sheet] of [
        ["SC_LURKER_BURROWED", "lurkerDig", "sc_art_lurker_unburrowed+burrow"],
        ["SC_LURKER_UNBURROWED", "lurkerEmerge", "sc_art_lurker_burrowed+unburrow"],
    ])
    {
        const layers = [];
        const unit = {getUnitID: () => dest, getX: () => 3, getY: () => 5, isStealthed: () => false,
            resetSprites() {}, loadSpriteV2: (name, mode, flip, ms) => layers.push([name, ms])};
        for (let setting = 1; setting <= 100; ++setting)
        {
            // Settings scales the end callback, while unit sprites use the supplied frame time directly.
            speed = 100 / (101 - setting);
            ctx.SC_castArtwork(unit, map, null, key, 16, 90);
            const frame = Math.max(1, Math.round(90 / speed));
            assert.deepEqual(layers.splice(0), [[sheet + "+mask", frame], [sheet, frame]]);
            const elapsed = Math.floor(wait / speed);
            assert.ok(elapsed >= 14 * frame && elapsed < 16 * frame, key + " at setting " + setting);
        }
    }
});

test("both Lurkers have complete paired atlases and one stationary attacker on land and river", () =>
{
    for (const mobile of [true, false])
    {
        const id = "sc_lurker_" + (mobile ? "unburrowed" : "burrowed");
        const stem = id.replace("sc_", "sc_art_");
        const atlas = (folder, suffix, cols, rows, w, h) =>
        {
            const base = path.join(mod, "images", folder);
            const xml = fs.readFileSync(path.join(base, "res.xml"), "utf8");
            for (const layer of ["", "+mask"])
            {
                const name = stem + suffix + layer + ".png";
                const entry = 'file="' + name + '" cols="' + cols + '" rows="' + rows + '"';
                assert.equal(xml.split(entry).length, 2, name);
                const image = fs.readFileSync(path.join(base, name));
                assert.equal(image.readUInt32BE(16), w * cols);
                assert.equal(image.readUInt32BE(20), h * rows);
            }
        };
        atlas("units", "", 8, 1, 64, 64);
        atlas("units", mobile ? "+walk" : "+fire", mobile ? 4 : 14, mobile ? 4 : 1, 64, 64);
        atlas("units", mobile ? "+burrow" : "+unburrow", 16, 1, 64, 64);
        const ctx = vm.createContext({
            BATTLEANIMATION_INFANTRY: { getRiverString: u => u.terrain },
            BATTLEANIMATION_ANTITANKCANNON: {}, BATTLEANIMATION_ARTILLERY: {},
            GameEnums: { Recoloring_None: 0, Recoloring_Matrix: 1 },
            BATTLEANIMATION: { loadSpotterOrCoMini() {} }, Qt: { point: (x, y) => [x, y] },
        });
        vm.runInContext(script, ctx);
        vm.runInContext(fs.readFileSync(path.join(mod, "scripts/battleanimations/battleanimation_" + id + ".js"), "utf8"), ctx);
        const battle = ctx["BATTLEANIMATION_" + id.toUpperCase()];
        assert.equal(battle.getMaxUnitCount(), 1);
        assert.equal(battle.hasMoveInAnimation(), mobile);
        assert.equal(battle.getFireDurationMS(), mobile ? 0 : 1120);
        for (const terrain of ["", "+river"])
        {
            const poses = [["", 8], ["+hit", 6], ["+dying", 12]];
            poses.push(...(mobile ? [["+walk", 8], ["+stop", 4]] : [["+fire", 14]]));
            for (const [name, count] of poses) atlas("battleanimations", terrain + name, count, 1, 120, 104);
            const calls = [];
            const sprite = { setUnitFrameDelay() {}, getAnimationUnitCount: () => 1, loadSound() {},
                loadSpriteV2: (...args) => calls.push(args) };
            battle.loadFireAnimation(sprite, { terrain }, null);
            battle.loadImpactAnimation(sprite);
            if (mobile) { assert.equal(calls.length, 0); continue; }
            assert.equal(calls.pop()[0], "sc_fx_talon+gun+hit");
            assert.deepEqual(calls.map(c => c[0]), [stem + terrain + "+fire+mask", stem + terrain + "+fire"]);
            assert.ok(calls.every(c => c[2] === 1 && c[3][0] === 3 && c[3][1] === 5 && c.at(-1) === 80));
        }
    }
});
